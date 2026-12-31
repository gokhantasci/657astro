import tempfile
import random
import unittest
import json
from pathlib import Path
from unittest.mock import patch

from app import create_app
from klavye_yaris import insan_yazimi
from klavye_yaris import puanla
from klavye_yaris import kopya_kayit


def _b36(n):
    s = ''
    while n:
        n, r = divmod(n, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s or '0'

ORIGIN = 'http://127.0.0.1:4322'
KIMLIK = 'test-kimlik-0000000001'


class KlavyeYarisTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        app = create_app(dict(TESTING=True, LOCAL=True, SECRET_KEY='test-fixture',
                              DATABASE=str(Path(temp.name) / 'k.sqlite3'), ORIGINS=[ORIGIN], KLAVYE_AKIS_ZORUNLU=False))
        self.client = app.test_client()
        self.headers = {'Origin': ORIGIN}

    def test_metin_bitince_bastan_yazilan_bolum_de_sayilir(self):
        metin = [f'kelime{i}' for i in range(120)]
        self.assertEqual(puanla(' '.join(metin), ' '.join(metin + metin + metin[:40])), (280, 0))
        yazilan = metin + metin + metin[:40]
        yazilan[20] = yazilan[60] = 'yanlis'
        del yazilan[90]
        self.assertEqual(puanla(' '.join(metin), ' '.join(yazilan)), (277, 2))

    def test_siralama_adi_sablondan_secilir(self):
        ilk = self.post('ad', 1000).get_json()
        self.assertIn('Şaşkın', ilk['sifatlar'])
        self.assertIn('Serçe', ilk['isimler'])
        for liste in (ilk['sifatlar'], ilk['isimler']):
            self.assertGreaterEqual(len(liste), 100)
            self.assertEqual(len(liste), len(set(liste)))
        self.assertFalse([x for x in ilk['sifatlar'] if ' ' in x])  # sayfa ilk sözcüğü sıfat sayar
        r = self.post('ad', 1000, sifat='Şaşkın', isim='Serçe', numara='139329')
        self.assertEqual((r.status_code, r.get_json()['ad']), (200, 'Şaşkın Serçe 139329'))
        self.assertFalse(set(ilk['isimler']) & set(ilk['unvanlar']))
        self.assertEqual(self.post('ad', 1000, sifat='Usta', isim='Zabıt Kâtibi', numara='5').get_json()['ad'], 'Usta Zabıt Kâtibi 5')
        self.post('ad', 1000, sifat='Şaşkın', isim='Serçe', numara='139329')
        # Seçilen ad her yerde görünür ve sonradan değiştirilebilir.
        self.assertEqual(self.post('yaris/basla', 1000).get_json()['ad'], 'Şaşkın Serçe 139329')
        self.assertEqual(self.post('ad', 1000, sifat='Usta', isim='Uğur Böceği', numara='').get_json()['ad'], 'Usta Uğur Böceği')
        self.assertEqual(self.post('ad', 1000).get_json()['ad'], 'Usta Uğur Böceği')

    def test_siralama_adi_serbest_metin_ve_yinelenen_ad_almaz(self):
        for sifat, isim, numara in (('Kötü', 'Serçe', '1'), ('Usta', '<b>', '1'), ('Usta', 'Serçe', '1234567'),
                                    ('Usta', 'Serçe', '12a'), ('Usta', 'Serçe', 12), ('Usta', 'Serçe', '１２'), ([], 'Serçe', '')):
            self.assertEqual(self.post('ad', 1000, sifat=sifat, isim=isim, numara=numara).status_code, 400)
        self.assertEqual(self.post('ad', 1000, sifat='Usta', isim='Serçe', numara='7').status_code, 200)
        r = self.client.post('/api/klavye/ad', headers=self.headers,
                             json=dict(kimlik='baska-kimlik-000000001', sifat='Usta', isim='Serçe', numara='7'))
        self.assertEqual(r.status_code, 409)

    def post(self, path, at, **veri):
        with patch('klavye_yaris.time.time', return_value=at):
            return self.client.post('/api/klavye/' + path, json={'kimlik': KIMLIK, **veri}, headers=self.headers)

    def liste(self, at, donem='gun'):
        with patch('klavye_yaris.time.time', return_value=at):
            return self.client.get('/api/klavye/liderlik?donem=' + donem).get_json()['liste']

    def test_rastgele_bot_ve_kopya_zamanlama_taninir(self):
        rng = random.Random(7)
        yazi = 'a' * 300
        akis = lambda d: {'k': yazi, 'd': ','.join(map(_b36, d)), 'duzen': 'f'}
        for d in ([0] + [max(30, int(rng.gauss(120, 40))) for _ in range(299)], [0] + [rng.randint(60, 190) for _ in range(299)]):
            self.assertFalse(insan_yazimi(akis(d), yazi, 80))
        kurban = [0] + [int(rng.lognormvariate(5, 0.5)) for _ in range(299)]
        baska = [0] + [int(rng.lognormvariate(5, 0.5)) for _ in range(299)]
        self.assertTrue(insan_yazimi(akis(kurban), yazi, 80))
        self.assertFalse(kopya_kayit(baska, [kurban]))
        for kopya in (kurban, [int(x * rng.uniform(0.85, 1.15)) for x in kurban], kurban[5:] + kurban[1:6],
                      [0] + rng.sample(kurban[1:], 299)):
            self.assertTrue(kopya_kayit(kopya, [kurban]))

    def test_skipped_word_does_not_spoil_the_rest(self):
        self.assertEqual(puanla('a b c d e', 'a c d x'), (3, 1))

    def test_server_scores_and_lists_a_full_length_run(self):
        yaris = self.post('yaris/basla', 1_800_000_000).get_json()
        yazilan = ' '.join(yaris['metin'].split()[:40])
        sonuc = self.post('yaris/bitir', 1_800_000_180, id=yaris['id'], yazilan=yazilan, puan=9999).get_json()
        self.assertEqual((sonuc['dogru'], sonuc['yanlis'], sonuc['listede']), (40, 0, True))
        self.assertEqual(self.liste(1_800_000_200), [{'ad': sonuc['ad'], 'dogru': 40, 'yanlis': 0}])
        self.assertEqual(self.liste(1_800_000_000 + 40 * 86400, 'gun'), [])

    def test_daily_list_is_the_last_24_hours_and_the_finisher_gets_a_rank(self):
        yaris = self.post('yaris/basla', 1_800_000_000).get_json()
        yazilan = ' '.join(yaris['metin'].split()[:40])
        sonuc = self.post('yaris/bitir', 1_800_000_180, id=yaris['id'], yazilan=yazilan).get_json()
        self.assertEqual(sonuc['gunSira'], {'sira': 1, 'toplam': 1})
        self.assertEqual(len(self.liste(1_800_000_180 + 86_000)), 1)  # gece yarısı geçse de listede
        self.assertEqual(self.liste(1_800_000_180 + 86_401), [])

    def test_every_duration_is_its_own_ranking(self):
        for sure, adet in ((180, 40), (60, 15)):
            yaris = self.post('yaris/basla', 1_800_000_000, sure=sure).get_json()
            yazilan = ' '.join(yaris['metin'].split()[:adet])
            sonuc = self.post('yaris/bitir', 1_800_000_000 + sure, id=yaris['id'], yazilan=yazilan).get_json()
            self.assertEqual((sonuc['sure'], sonuc['listede'], sonuc['gunSira']), (sure, True, {'sira': 1, 'toplam': 1}))
        self.assertEqual([x['dogru'] for x in self.liste(1_800_000_200)], [40])
        self.assertEqual(self.post('yaris/basla', 1_800_000_300, sure=45).status_code, 400)

    def test_text_runs_get_an_overall_daily_rank_and_average(self):
        for kimlik, idx, adet in (('a' * 32, 0, 30), ('b' * 32, 1, 20)):
            yaris = self.post('yaris/basla', 1_800_000_000, kimlik=kimlik, sure=60, metinIdx=idx).get_json()
            yazilan = ' '.join(yaris['metin'].split()[:adet])
            sonuc = self.post('yaris/bitir', 1_800_000_060, kimlik=kimlik, id=yaris['id'], yazilan=yazilan).get_json()
        self.assertEqual(sonuc['genel'], {'sira': 2, 'toplam': 2, 'ortalama': 25})

    def test_early_finish_replay_and_foreign_origin_are_rejected(self):
        yaris = self.post('yaris/basla', 1_800_000_000).get_json()
        metin = ' '.join(yaris['metin'].split()[:20])
        self.assertEqual(self.post('yaris/bitir', 1_800_000_030, id=yaris['id'], yazilan=metin).status_code, 409)
        self.assertEqual(self.post('yaris/bitir', 1_800_000_180, id=yaris['id'], yazilan=metin).status_code, 200)
        self.assertEqual(self.post('yaris/bitir', 1_800_000_181, id=yaris['id'], yazilan=metin).status_code, 409)
        self.headers = {'Origin': 'https://example.invalid'}
        self.assertEqual(self.post('yaris/basla', 1_800_000_200).status_code, 403)

    def test_text_run_is_compared_in_official_form_and_early_finish_is_scaled(self):
        with tempfile.TemporaryDirectory() as tmp:
            hedef = ' '.join(['Şeyh İsmail, "Kâğıt" verdi.'] * 8)  # 32 kelime
            katalog = Path(tmp) / 'metinler.json'
            katalog.write_text(json.dumps({'metinler': [hedef]}), encoding='utf-8')
            with patch.dict('os.environ', {'ONERI_KLAVYE_METINLERI': str(katalog)}):
                self.client = create_app(dict(TESTING=True, LOCAL=True, SECRET_KEY='test-fixture',
                    DATABASE=str(Path(tmp) / 'erken.sqlite3'), ORIGINS=[ORIGIN], KLAVYE_AKIS_ZORUNLU=False)).test_client()
            tam = ' '.join(['şeyh ismail kağıt verdi'] * 8)
            t0 = 1_800_000_000
            # Yarım kalan metin erken gönderilemez.
            y = self.post('yaris/basla', t0, metinIdx=0).get_json()
            yarim = ' '.join(tam.split()[:20])
            self.assertEqual(self.post('yaris/bitir', t0 + 60, id=y['id'], yazilan=yarim, sure=60).status_code, 409)
            # Tamamı 60 saniyede biten metin 3 dakikalık eşdeğerine çevrilir.
            s = self.post('yaris/bitir', t0 + 60, id=y['id'], yazilan=tam, sure=60).get_json()
            self.assertEqual((s['dogru'], s['yanlis'], s['listede']), (96, 0, True))
            # Bildirilen uzun süre puanı yalnız düşürür; insan üstü hız reddedilir.
            y = self.post('yaris/basla', t0 + 300, metinIdx=0).get_json()
            s = self.post('yaris/bitir', t0 + 330, id=y['id'], yazilan=tam, sure=90).get_json()
            self.assertEqual(s['dogru'], 64)
            y = self.post('yaris/basla', t0 + 600, metinIdx=0).get_json()
            self.assertEqual(self.post('yaris/bitir', t0 + 606, id=y['id'], yazilan=tam, sure=6).status_code, 409)

    def test_ilk_on_tekrari_izlenir_ve_yanlis_harf_saklanmaz(self):
        metin = self.client.application.config['KLAVYE_METINLERI'][0]
        yazilan = metin[:200]
        oturum = self.post('yaris/basla', 1000, metinIdx=0).get_json()['id']
        tuslar = 'Ş\b' + yazilan  # ilk harf yanlış basılıp silinir
        akis = {'k': tuslar, 'd': ','.join(['2s'] * len(tuslar)), 'duzen': 'q'}
        self.assertTrue(self.post('yaris/bitir', 1180, id=oturum, yazilan=yazilan, sure=180, tekrar=akis).get_json()['listede'])
        with patch('klavye_yaris.time.time', return_value=1200):
            lider = self.client.get('/api/klavye/metin-liderlik?metinIdx=0').get_json()['donemler']['tum'][0]
        kayit = self.client.get('/api/klavye/tekrar?id=' + lider['tekrar']).get_json()
        self.assertEqual(kayit['k'], '·\b' + yazilan)
        self.assertNotIn('kimlik', kayit)
        self.assertEqual(self.client.get('/api/klavye/tekrar?id=yok').status_code, 404)

    def test_puanlanan_yaziyla_uyusmayan_akis_izletilmez(self):
        metin = self.client.application.config['KLAVYE_METINLERI'][0]
        yazilan = metin[:200]
        for tuslar, sure in (('x' * 200, '2s'), (yazilan, '0'), (yazilan, 'zzz'), ('·' * 200, '2s')):
            oturum = self.post('yaris/basla', 1000, metinIdx=0).get_json()['id']
            akis = {'k': tuslar, 'd': ','.join([sure] * len(tuslar)), 'duzen': 'q'}
            self.post('yaris/bitir', 1180, id=oturum, yazilan=yazilan, sure=180, tekrar=akis)
        with patch('klavye_yaris.time.time', return_value=1200):
            lider = self.client.get('/api/klavye/metin-liderlik?metinIdx=0').get_json()['donemler']['tum'][0]
        self.assertNotIn('tekrar', lider)

    def test_active_count_expires(self):
        self.assertEqual(self.post('nabiz', 1_800_000_000).get_json()['aktif'], 1)
        with patch('klavye_yaris.time.time', return_value=1_800_000_200):
            self.assertEqual(self.client.get('/api/klavye/nabiz').get_json()['aktif'], 0)

    def test_text_leaders_merge_duplicate_content_and_notify_only_the_top_ten(self):
        with tempfile.TemporaryDirectory() as tmp:
            hedef = ' '.join(f'kelime{i}' for i in range(70))
            katalog = Path(tmp) / 'metinler.json'
            katalog.write_text(json.dumps({'metinler': [hedef, '  ' + hedef.replace(' ', '\n'), 'Başka metin']}), encoding='utf-8')
            with patch.dict('os.environ', {'ONERI_KLAVYE_METINLERI': str(katalog)}):
                self.client = create_app(dict(TESTING=True, LOCAL=True, SECRET_KEY='test-fixture',
                    DATABASE=str(Path(tmp) / 'text.sqlite3'), ORIGINS=[ORIGIN], KLAVYE_AKIS_ZORUNLU=False)).test_client()
            simdi = 1_800_000_000
            for i in range(11):
                kimlik = f'fixture-kimlik-{i:04d}'
                yaris = self.post('yaris/basla', simdi, kimlik=kimlik, metinIdx=i % 2).get_json()
                sonuc = self.post('yaris/bitir', simdi + 180, kimlik=kimlik, id=yaris['id'],
                                  yazilan=' '.join(hedef.split()[:40 - i])).get_json()
                self.assertEqual(len(sonuc['ilk10']), 4 if i < 10 else 0)
            kendi = self.post('metin-liderlik/ben', simdi + 200, kimlik='fixture-kimlik-0010', metinIdx=1)
            self.assertEqual(kendi.status_code, 200)
            self.assertIn('no-store', kendi.headers['Cache-Control'])
            self.assertEqual(kendi.get_json()['siralar']['tum'], {'sira': 11, 'dogru': 30})
            bos = self.post('metin-liderlik/ben', simdi + 200, metinIdx=1).get_json()
            self.assertTrue(all(sira is None for sira in bos['siralar'].values()))
            with patch('klavye_yaris.time.time', return_value=simdi + 200):
                a = self.client.get('/api/klavye/metin-liderlik?metinIdx=0').get_json()['donemler']
                b = self.client.get('/api/klavye/metin-liderlik?metinIdx=1').get_json()['donemler']
                c = self.client.get('/api/klavye/metin-liderlik?metinIdx=2').get_json()['donemler']
                self.assertEqual(a, b)
                self.assertTrue(all(not liste for liste in c.values()))
                self.assertEqual([x['dogru'] for x in a['tum']], [40, 39, 38])
            with patch('klavye_yaris.time.time', return_value=simdi + 90 * 86400):
                d = self.client.get('/api/klavye/metin-liderlik?metinIdx=0').get_json()['donemler']
                self.assertEqual(d['gun'], [])
                self.assertEqual(d['tum'], a['tum'])


class InsanYazimiTest(unittest.TestCase):
    METIN = ('mahkemece gereği düşünüldü ve duruşmanın ertelenmesine karar verildi ' * 3).strip()

    @staticmethod
    def akis(metin, araliklar):
        rakam = '0123456789abcdefghijklmnopqrstuvwxyz'
        taban36 = lambda n: rakam[n] if n < 36 else rakam[n // 36] + rakam[n % 36]
        return {'duzen': 'f', 'k': metin, 'd': ','.join(taban36(a) for a in araliklar)}

    def test_yalniz_insan_gibi_yazim_listeye_girer(self):
        zar = random.Random(1)
        n = len(self.METIN)
        insan = [0] + [min(int(zar.lognormvariate(5, 0.5)), 1200) for _ in range(n - 1)]  # elle yazım sağa çarpıktır
        self.assertTrue(insan_yazimi(self.akis(self.METIN, insan), self.METIN, sum(insan) / 1000 + 1))
        for bot in ([0] + [100] * (n - 1), [0] * n, [0] + [zar.randint(5, 30) for _ in range(n - 1)]):
            self.assertFalse(insan_yazimi(self.akis(self.METIN, bot), self.METIN, 600))
        self.assertFalse(insan_yazimi(self.akis(self.METIN, insan), 'başka bir yazı', 600))
        self.assertFalse(insan_yazimi(self.akis(self.METIN, insan), self.METIN, 3))  # sunucu süresine sığmıyor
        self.assertFalse(insan_yazimi(None, self.METIN, 600))


if __name__ == '__main__':
    unittest.main()
