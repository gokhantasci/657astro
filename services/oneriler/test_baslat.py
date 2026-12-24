import tempfile
import unittest
import uuid
from pathlib import Path
from unittest.mock import patch

from app import create_app

A, B, C = (f'kurulum-kimligi-{h * 8}' for h in 'abc')


class Ortak(unittest.TestCase):
    ek = {}

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.app = create_app(dict(TESTING=True, BASLAT_ISTEK=True, SECRET_KEY='test-secret', LOCAL=True, SESSION_COOKIE_SECURE=False, TURNSTILE_REQUIRED=False,
                                   DATABASE=str(Path(self.tmp.name) / 'db.sqlite3'), **self.ek))
        self.c = self.app.test_client()

    def tearDown(self):
        self.tmp.cleanup()


class IstekTesti(Ortak):
    def yaz(self, yol, kisi=A, **veri):
        return self.c.post('/api/istekler' + yol, json=veri, headers={'X-657-Kimlik': kisi})

    def liste(self, kisi=A):
        return self.c.get('/api/istekler', headers={'X-657-Kimlik': kisi}).json['istekler']

    def ekle(self, **ek):
        return self.yaz('', **{**dict(anahtar=str(uuid.uuid4()), uygulama='genel', baslik='Yazı tipi büyüsün', metin='Yazılar küçük kalıyor.\nBüyütülebilir mi?'), **ek})

    def panel(self, yol, **veri):
        self.c.get('/istekler')
        with self.c.session_transaction() as s:
            csrf = s['csrf']
        return self.c.post('/istekler/' + yol, data={'csrf': csrf, **veri})

    def test_akis(self):
        key = str(uuid.uuid4())
        r = self.ekle(anahtar=key)
        self.assertEqual(r.status_code, 201)
        i = r.json['id']
        self.assertEqual(self.ekle(anahtar=key).json['id'], i)  # yeniden gönderim çoğaltmaz
        self.assertTrue(self.liste()[0]['bekliyor'])
        self.assertEqual(self.liste(B), [])  # onaysız metni başkası görmez
        self.assertEqual(self.yaz(f'/{i}/katil', B, katil=True).status_code, 404)
        self.assertEqual(self.panel(f'{i}/durum', durum='planda').status_code, 409)  # durum, onaysız metni yayımlamaz
        self.assertEqual(self.liste(B), [])
        self.assertEqual(self.panel(f'{i}/onayla').status_code, 302)
        self.assertEqual(self.yaz(f'/{i}/katil', B, katil=True).json['katilan'], 2)
        self.assertEqual(self.yaz(f'/{i}/katil', B, katil=True).json['katilan'], 2)
        self.assertEqual(self.yaz(f'/{i}/yorum', B, anahtar=str(uuid.uuid4()), metin='Bende de aynı').status_code, 201)
        self.assertEqual(len(self.liste(B)[0]['yorumlar']), 1)
        self.assertEqual(self.liste(A)[0]['yorumlar'], [])
        self.panel(f'{i}/yorum-onayla', yorum=1)
        self.panel(f'{i}/durum', durum='planda')
        self.panel(f'{i}/not', metin='1.3.0 ile gelecek')
        s = self.liste(C)[0]
        self.assertEqual((s['durum'], s['katilan'], [y['operator'] for y in s['yorumlar']]), ('planda', 2, [False, True]))
        self.assertIn('\n', s['metin'])
        self.assertEqual(self.yaz(f'/{i}/sil', B).status_code, 404)  # başkasının kaydı silinemez
        self.assertEqual(self.yaz(f'/{i}/sil', A).status_code, 200)
        self.assertEqual(self.liste(C), [])

    def test_sinirlar(self):
        self.assertEqual(self.ekle(metin='Sicilim ve kimliğim 12345678901 olarak kayıtlı').status_code, 400)
        self.assertEqual(self.ekle(uygulama='yok').status_code, 400)
        self.assertEqual(self.ekle(baslik='a').status_code, 400)
        self.assertEqual(self.c.get('/api/istekler').status_code, 400)
        self.assertEqual(self.c.get('/api/istekler', headers={'X-657-Kimlik': A, 'Origin': 'https://657.com.tr'}).status_code, 403)
        for _ in range(5):
            self.assertEqual(self.ekle(kisi=B).status_code, 201)
        self.assertEqual(self.ekle(kisi=B).status_code, 429)
        self.assertEqual(self.ekle(kisi=C).status_code, 201)  # aynı ağdaki başka kişi engellenmez

    def test_panel_metni_kacislar_ve_csrf(self):
        self.ekle(baslik='<script>alert(1)</script>')
        html = self.c.get('/istekler').text
        self.assertNotIn('<script>alert', html)
        self.assertIn('&lt;script&gt;', html)
        self.assertEqual(self.c.post('/istekler/1/onayla').status_code, 403)


class KapaliDuello(Ortak):
    def test_varsayilan_kapali(self):
        self.assertEqual(self.c.post('/api/adliye/durum', json=dict(kimlik=A, alan='adalet.gov.tr')).status_code, 404)
        self.assertEqual(self.c.get('/api/adliye/liderler').status_code, 404)


class DuelloTesti(Ortak):
    ek = dict(ADLIYE_DUELLO=True, ADLIYE_AGLARI='127.0.0.1/32')

    def setUp(self):
        super().setUp()
        self.simdi = 1_800_000_000.0
        self.p = patch('adliye_duello.time.time', lambda: self.simdi)
        self.p.start()

    def tearDown(self):
        self.p.stop()
        super().tearDown()

    def g(self, uc, kisi=A, **veri):
        return self.c.post('/api/adliye/' + uc, json=dict(dict(kimlik=kisi, alan='sakarya.adalet.gov.tr'), **veri))

    def kaydol(self):
        for k, s, il in ((A, '123456', 'Sakarya'), (B, '654321', 'Ankara')):
            self.assertEqual(self.g('kayit', k, sicil=s, sehir=il, riza=True).status_code, 200)

    def test_kapilar(self):
        for alan in ('ornek.com', 'adalet.gov.tr.ornek.com', 'sahteadalet.gov.tr', ''):
            self.assertEqual(self.g('durum', alan=alan).status_code, 403, alan)
        self.assertEqual(self.c.post('/api/adliye/durum', json=dict(kimlik=A, alan='adalet.gov.tr'), headers={'Origin': 'https://657.com.tr'}).status_code, 403)
        self.app.config['ADLIYE_AGLARI'] = ''
        self.assertEqual(self.g('durum').status_code, 403)  # ağ listesi yoksa kapalı
        self.app.config['ADLIYE_AGLARI'] = '10.0.0.0/8'
        self.assertEqual(self.g('durum').status_code, 403)
        self.app.config['ADLIYE_AGLARI'] = '10.0.0.0/8, 127.0.0.1/32'
        self.assertEqual(self.g('durum').status_code, 200)

    def test_kayit_ve_silme(self):
        self.assertEqual(self.g('kayit', sicil='123456', sehir='Sakarya').status_code, 400)  # rıza yok
        self.assertEqual(self.g('kayit', sicil='12', sehir='Sakarya', riza=True).status_code, 400)
        self.assertEqual(self.g('ac', metin=0, sure=60).status_code, 401)
        self.kaydol()
        self.assertEqual(self.g('kayit', C, sicil='123456', sehir='Sakarya', riza=True).status_code, 409)
        with self.app.app_context():
            ham = Path(self.app.config['DATABASE']).read_bytes()
        self.assertNotIn(b'123456', ham)  # açık sicil diske yazılmaz
        self.assertEqual(self.g('durum').json['kayit']['sicil'], '••••56')
        self.g('sil')
        self.assertIsNone(self.g('durum').json['kayit'])
        self.assertEqual(self.g('kayit', C, sicil='123456', sehir='Sakarya', riza=True).status_code, 200)

    def test_duello(self):
        self.kaydol()
        d = self.g('ac', metin=0, sure=60).json['id']
        acik = self.g('durum', B).json['acik']
        self.assertEqual([(a['id'], a['sehir'], a['benim']) for a in acik], [(d, 'Sakarya', False)])
        self.assertEqual(self.g('katil', A, id=d).status_code, 409)  # kendi düellosuna katılamaz
        self.assertEqual(self.g('katil', B, id=d).status_code, 200)
        self.assertEqual(self.g('katil', C, id=d).status_code, 401)
        r = self.g('izle', id=d).json
        self.assertEqual(r['durum'], 'basliyor')
        self.assertNotIn('metin', r)
        self.assertEqual(self.g('bitir', id=d, yazilan='x').status_code, 409)
        self.simdi += 8 + 20
        r = self.g('izle', id=d, kelime=12).json
        self.assertEqual((r['durum'], [o['kelime'] for o in r['oyuncular']]), ('yarista', [12, 0]))
        kelimeler = r['metin'].split()
        self.simdi += 40
        self.assertEqual(self.g('bitir', id=d, yazilan=' '.join(kelimeler[:40])).json['hiz'], 40.0)
        self.assertEqual(self.g('izle', id=d).json['durum'], 'yarista')
        self.assertEqual(self.g('bitir', B, id=d, yazilan=' '.join(kelimeler[:30]) + ' zzz').json['yanlis'], 1)
        self.assertEqual(self.g('izle', id=d).json['durum'], 'bitti')
        v = self.g('durum').json
        for donem in ('gun', 'hafta', 'ay', 'yil'):
            self.assertEqual([(s['sehir'], s['hiz']) for s in v['liderler'][donem]], [('Sakarya', 40.0), ('Ankara', 30.0)])
        self.assertEqual(v['acik'], [])
        self.assertNotIn('sicil', self.c.get('/api/adliye/liderler').json['gun'][0])
        self.g('sil')
        self.assertEqual([s['sehir'] for s in self.g('durum', B).json['liderler']['gun']], ['Ankara'])

    def test_kayitsiza_kisi_verisi_yok(self):
        self.kaydol()
        self.g('ac', metin=0, sure=60)
        self.assertEqual(set(self.g('durum', C).json), {'kayit', 'iller'})
        self.assertIn('acik', self.g('durum', A).json)

    def test_kayit_denemesi_agda_sinirli(self):
        kodlar = [self.g('kayit', f'kurulum-kimligi-{i:08d}', sicil=str(700000 + i), sehir='Sakarya', riza=True).status_code for i in range(601)]
        self.assertEqual(kodlar[599:], [200, 429])

    def test_baskasinin_sicili_denemesi_daha_dar_sinirli(self):
        dolu = self.g('kayit', 'kurulum-kimligi-ilk00001', sicil='700001', sehir='Sakarya', riza=True).status_code
        kodlar = [self.g('kayit', f'kurulum-kimligi-{i:08d}', sicil='700001', sehir='Sakarya', riza=True).status_code for i in range(61)]
        self.assertEqual((dolu, kodlar[0], kodlar[59], kodlar[60]), (200, 409, 409, 429))
        bos = self.g('kayit', 'kurulum-kimligi-bos00001', sicil='700002', sehir='Sakarya', riza=True).status_code
        self.assertEqual(bos, 429)  # kayıtlı olmayan sicil de ayırt edilemez

    def test_erken_birakan_yuksek_hiz_alamaz(self):
        self.kaydol()
        d = self.g('ac', metin=0, sure=60).json['id']
        self.g('katil', B, id=d)
        self.simdi += 18
        metin = self.g('izle', id=d).json['metin'].split()
        self.assertEqual(self.g('bitir', id=d, yazilan=' '.join(metin[:15])).json['hiz'], 15.0)
        self.assertEqual(self.g('bitir', B, id=d, yazilan='a' * 500).status_code, 409)

    def test_sahipsiz_duello_kapanir(self):
        self.kaydol()
        self.g('ac', metin=0, sure=60)
        self.simdi += 46
        self.assertEqual(self.g('durum', B).json['acik'], [])


if __name__ == '__main__':
    unittest.main()
