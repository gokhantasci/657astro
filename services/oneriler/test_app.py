import base64
import json
import re
import tempfile
import unittest
import uuid
import subprocess
from pathlib import Path
from unittest.mock import MagicMock, patch

from app import create_app, github_publish


class OneriTest(unittest.TestCase):
    def test_tum_arac_sayaclari_tekil_ve_tekrar(self):
        registry = json.loads(Path(__file__).with_name('arac-sayaclari.json').read_text(encoding='utf8'))
        keys = [item['anahtar'] for item in registry]
        endpoint = '/api/hesaplama'
        self.assertEqual(len(keys), len(set(keys)))
        self.assertIn('kurban-bayrami-tatili', keys)
        initial = self.client.get(endpoint).get_json()
        self.assertEqual(set(initial['sayaclar']), set(keys))
        for index, key in enumerate(keys):
            with self.subTest(tur=key):
                body = {'tur':key, 'istekId':str(uuid.uuid4())}
                for _ in range(2):
                    r = self.client.post(endpoint, json=body,
                        headers={'Origin':'http://127.0.0.1:4322'},
                        environ_overrides={'REMOTE_ADDR':f'192.0.2.{1+index//50}'})
                    self.assertEqual(r.status_code, 200)
                    result = r.get_json()
                    for field in ('bugun','buHafta','buYil','toplam'):
                        self.assertEqual(result['sayaclar'][key][field], initial['sayaclar'][key][field]+1)
                    self.assertEqual(result['toplam'], initial['toplam']+index+1)
        final = self.client.get(endpoint).get_json()
        for key in keys:
            self.assertEqual(final['sayaclar'][key]['toplam'], initial['sayaclar'][key]['toplam']+1)

    def test_son_24_saat_sinir_ve_kimlik(self):
        import sqlite3
        import time
        now = time.time()
        from contextlib import closing
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn, conn:
            for i, age in enumerate((10, 86399, 86400, 90000, -60)):
                conn.execute('INSERT INTO hesaplama_istek VALUES (?,?,?)', (str(i), 'maas', now-age))
                conn.execute('INSERT INTO okunma_istek VALUES (?,?,?)', ('ozel-id-'+str(i), '/haber/', now-age))
        with patch('app.time.time', return_value=now):
            result = self.client.get('/api/okunma/siralama?donem=24saat')
        self.assertEqual(result.json['araclar'], {'maas': 2})
        self.assertEqual(result.json['okunmalar'], [{'path':'/haber/', 'sayi':2}])
        self.assertNotIn('ozel-id',result.get_data(as_text=True))

    def test_source_pdf_is_same_origin_immutable_and_supports_ranges(self):
        import hashlib
        folder=Path(self.tmp.name)/'belgeler';folder.mkdir()
        body=b'%PDF-1.4\n657 source document\n%%EOF';sha=hashlib.sha256(body).hexdigest();(folder/(sha+'.pdf')).write_bytes(body)
        app=create_app({**self.config,'BELGE_KLASORU':str(folder)});client=app.test_client()
        response=client.get('/belgeler/'+sha+'.pdf')
        self.assertEqual(response.data,body);self.assertEqual(response.headers['X-Frame-Options'],'SAMEORIGIN')
        self.assertIn('immutable',response.headers['Cache-Control'])
        part=client.get('/belgeler/'+sha+'.pdf',headers={'Range':'bytes=0-4'})
        self.assertEqual((part.status_code,part.data),(206,b'%PDF-'))
        self.assertEqual(client.get('/belgeler/other.pdf').status_code,404)
        response.close();part.close()

    def test_public_statistics_and_lifetime_rankings_are_read_only(self):
        import sqlite3
        from contextlib import closing
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            conn.execute('INSERT INTO okunma VALUES (?,?)',('/kelime/ornek/',42))
            conn.execute('INSERT INTO hesaplama_gunluk VALUES (?,?,?)',('maas','2026-01-01',7));conn.commit()
        for _ in range(2):
            ranking=self.client.get('/api/okunma/siralama?donem=toplam')
            self.assertEqual(ranking.json['okunmalar'],[{'path':'/kelime/ornek/','sayi':42}])
            stats=self.client.get('/api/istatistik')
            self.assertEqual((stats.json['goruntulenme'],stats.json['kullanim']),(42,7))
            self.assertEqual(stats.headers['Cache-Control'],'no-store')

    def test_period_read_counts_use_daily_records_and_istanbul_calendar(self):
        import sqlite3
        from datetime import datetime, timezone
        from contextlib import closing
        class Clock(datetime):
            @classmethod
            def now(cls,tz=None):return datetime(2026,11,8,21,1,tzinfo=timezone.utc).astimezone(tz)
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            conn.execute('INSERT INTO okunma VALUES (?,?)',('/arsiv/',999999))
            conn.executemany('INSERT INTO okunma_gunluk VALUES (?,?,?)',[
                ('/ornek/','2025-12-31',100),('/ornek/','2026-01-01',8),
                ('/ornek/','2026-10-31',4),('/ornek/','2026-11-08',2),
                ('/ornek/','2026-11-09',1),('/ornek/','2026-11-10',200)])
            conn.commit()
        with patch('app.datetime',Clock):
            for period,start,count in [('bugun','2026-11-09',1),('hafta','2026-11-09',1),('ay','2026-11-01',3),('yil','2026-01-01',15)]:
                response=self.client.get('/api/okunma/siralama',query_string={'donem':period})
                self.assertEqual(response.status_code,200)
                self.assertEqual(response.json['ilkGun'],start)
                self.assertEqual(response.json['sonGun'],'2026-11-09')
                self.assertEqual(response.json['okunmalar'],[{'path':'/ornek/','sayi':count}])
                self.assertEqual(response.headers['Cache-Control'],'no-store')
            self.assertEqual(self.client.get('/api/okunma/siralama?donem=eski').status_code,400)

    def test_dictionary_summary_includes_term_views_and_preserves_usage_counts(self):
        import sqlite3
        from contextlib import closing
        from datetime import datetime, timezone

        class Clock(datetime):
            @classmethod
            def now(cls, tz=None):
                return datetime(2026,11,25,12,tzinfo=timezone.utc).astimezone(tz)

        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            conn.execute('INSERT INTO okunma VALUES (?,?)', ('/kelime/eski/', 40))
            conn.executemany('INSERT INTO okunma_gunluk VALUES (?,?,?)', [
                ('/kelime/eski/', '2026-01-01', 3),
                ('/kelime/eski/', '2026-11-23', 2),
                ('/kelime/eski/', '2026-11-26', 101),
            ])
            conn.commit()

        endpoint = '/api/hesaplama?kapsam=sozluk'
        headers = {'Origin': 'http://127.0.0.1:4322'}
        with patch('app.datetime', Clock):
            before = self.client.get(endpoint).json['sozlukGoruntulenme']
            self.assertEqual((before['bugun'], before['buHafta'], before['buYil'], before['toplam']), (0,2,5,40))
            for path in ['/kelime/ornek/', '/kelime/baska/', '/hukuk-sozlugu/', '/kelime/sahte/alt/', '/ornek-yazi/']:
                event = {'path': path, 'istekId': str(uuid.uuid4())}
                for _ in range(2):
                    self.assertEqual(self.client.post('/api/okunma', json=event, headers=headers).status_code, 200)
            event = {'tur': 'hukuk-sozlugu', 'istekId': str(uuid.uuid4())}
            changed = self.client.post(endpoint, json=event, headers=headers).json
            self.assertEqual(changed['sayaclar']['hukuk-sozlugu'], dict(bugun=1, buHafta=1, buYil=1, toplam=1))
            self.assertEqual(changed['sozlukGoruntulenme'], dict(bugun=2, buHafta=4, buYil=7, toplam=42, baslangic=before['baslangic']))
            self.assertEqual(self.client.get(endpoint).json, changed)
            self.assertEqual(self.client.get(endpoint).headers['Cache-Control'], 'no-store')
            self.assertEqual(self.client.get('/api/istatistik').json['kullanim'], 1)
            self.assertNotIn('sozlukGoruntulenme', self.client.get('/api/hesaplama').json)

    def test_adli_cevre_summary_and_rankings_include_only_place_pages(self):
        headers = {'Origin': 'http://127.0.0.1:4322'}
        for path in ['/adlicevre/', '/adlicevre/adana/', '/adlicevre/ankara/', '/adlicevre/ankara/alt/', '/kelime/terim/']:
            event = {'path': path, 'istekId': str(uuid.uuid4())}
            for _ in range(2):
                self.assertEqual(self.client.post('/api/okunma', json=event, headers=headers).status_code, 200)
        self.client.post('/api/hesaplama', json={'tur':'adli-cevre', 'istekId': str(uuid.uuid4())}, headers=headers)
        summary = self.client.get('/api/hesaplama?kapsam=adlicevre').json
        self.assertEqual(summary['sayaclar']['adli-cevre']['toplam'], 1)
        self.assertEqual({k: summary['adliCevreGoruntulenme'][k] for k in ('bugun','buHafta','buYil','toplam')},
                         dict(bugun=2, buHafta=2, buYil=2, toplam=2))
        self.assertNotIn('sozlukGoruntulenme', summary)
        for period in ('toplam', 'bugun'):
            ranking = self.client.get('/api/okunma/siralama?donem='+period+'&kapsam=adlicevre')
            self.assertEqual(ranking.json['okunmalar'],
                             [dict(path='/adlicevre/adana/', sayi=1), dict(path='/adlicevre/ankara/', sayi=1)])
        self.assertEqual(len(self.client.get('/api/okunma/siralama?donem=toplam').json['okunmalar']), 5)

    def test_interview_summary_matches_only_public_question_paths(self):
        headers = {'Origin': 'http://127.0.0.1:4322'}
        for path in ['/ilk-soru/', '/diger-kart/', '/cikmis-mulakat-sorulari/', '/baska-yazi/', '/kelime/terim/']:
            event = {'path': path, 'istekId': str(uuid.uuid4())}
            for _ in range(2):
                self.assertEqual(self.client.post('/api/okunma', json=event, headers=headers).status_code, 200)
        endpoint = '/api/hesaplama?kapsam=mulakat'
        with patch('app.mulakat_soru_adresleri', return_value=json.dumps(['/ilk-soru/', '/diger-kart/'])) as catalog:
            first = self.client.get(endpoint).json
            activity = {'tur':'mulakat', 'istekId': str(uuid.uuid4())}
            second = self.client.post(endpoint, json=activity, headers=headers).json
            self.assertEqual(first['sayaclar']['mulakat']['toplam'], 0)
            self.assertEqual(second['sayaclar']['mulakat']['toplam'], 1)
            views = first['mulakatGoruntulenme']
            self.assertEqual({k: views[k] for k in ('bugun','buHafta','buYil','toplam')},
                             dict(bugun=2, buHafta=2, buYil=2, toplam=2))
            self.assertEqual(second['mulakatGoruntulenme'], views)
            self.assertNotIn('mulakatGoruntulenme', self.client.get('/api/hesaplama').json)
            catalog.assert_called_once()

    def test_interview_sitemap_addresses_exclude_directories_and_other_origins(self):
        from io import BytesIO
        from app import mulakat_soru_adresleri
        xml = b'''<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://657.com.tr/ilk-soru/</loc></url>
        <url><loc>https://657.com.tr/ilk-soru/</loc></url>
        <url><loc>https://657.com.tr/200%E2%82%BA-sorusu/</loc></url>
        <url><loc>https://657.com.tr/cikmis-mulakat-sorulari/</loc></url>
        <url><loc>https://657.com.tr/cikmis-mulakat-sorulari/sayfa/2/</loc></url>
        <url><loc>https://gys.657.com.tr/ikinci-soru/</loc></url>
        </urlset>'''
        with patch('app.urllib.request.urlopen', return_value=BytesIO(xml)):
            self.assertEqual(json.loads(mulakat_soru_adresleri()), ['/200%E2%82%BA-sorusu/', '/ilk-soru/'])

    def test_all_tool_counters_are_isolated_and_durable(self):
        from app import ARAC_SAYACLARI
        endpoint='/api/hesaplama'
        self.assertEqual(set(self.client.get(endpoint).json['sayaclar']),set(ARAC_SAYACLARI))
        for i,tur in enumerate(ARAC_SAYACLARI):
            body={'tur':tur,'istekId':str(uuid.uuid4())}
            for _ in range(2):
                r=self.client.post(endpoint,json=body,headers={'Origin':'http://127.0.0.1:4322'},environ_base={'REMOTE_ADDR':f'192.0.2.{i+1}'})
                self.assertEqual(r.status_code,200)
                self.assertEqual(r.json['sayaclar'][tur]['toplam'],1)
        data=self.client.get(endpoint).json
        self.assertEqual(data['toplam'],len(ARAC_SAYACLARI))
        self.assertEqual(create_app(self.config).test_client().get(endpoint).json,data)
        self.assertEqual(set(data['baslangiclar']),set(ARAC_SAYACLARI))
        self.assertEqual(self.client.post(endpoint,json={'tur':'bilinmeyen','istekId':str(uuid.uuid4())},headers={'Origin':'http://127.0.0.1:4322'}).status_code,400)

    def test_usage_registry_matches_published_catalog(self):
        registry=json.loads(Path(__file__).with_name('arac-sayaclari.json').read_text(encoding='utf-8'))
        catalog=json.loads((Path(__file__).resolve().parents[2]/'src/data/araclar.json').read_text(encoding='utf-8'))
        self.assertEqual(
            {r['id'] for r in registry},
            {t['id'] for t in catalog['araclar'] if (t.get('tasindi') and t.get('path')) or str(t.get('url','')).startswith(('https://gys.657.com.tr','https://onparmak.657.com.tr'))},
        )

    def test_homepage_view_counter(self):
        endpoint='/api/okunma'
        event={'path':'/','istekId':str(uuid.uuid4())}
        self.assertEqual(self.client.get(endpoint,query_string={'path':'/'}).json['sayi'],0)
        for _ in range(2):
            r=self.client.post(endpoint,json=event,headers={'Origin':'http://127.0.0.1:4322'})
            self.assertEqual(r.status_code,200)
            self.assertEqual((r.json['sayi'],r.json['bugun']),(1,1))
        self.assertEqual(self.client.get(endpoint,query_string={'path':'/'}).json['sayi'],1)
        for invalid in ['', '/?secim=1', '/#alan', '/../gizli/', 'https://example.com/']:
            self.assertEqual(self.client.get(endpoint,query_string={'path':invalid}).status_code,400)

    def test_read_counter_preserves_totals_and_deduplicates_retries(self):
        import sqlite3
        from contextlib import closing
        path='/kelime/tuzuk-ne-demek/'
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            conn.execute('INSERT INTO okunma VALUES (?,?)',(path,12));conn.commit()
        endpoint='/api/okunma'
        old=self.client.get(endpoint,query_string={'path':path})
        self.assertEqual((old.json['sayi'],old.json['bugun']),(12,0))
        self.assertEqual(old.headers['Cache-Control'],'no-store')
        event={'path':path,'istekId':str(uuid.uuid4())}
        for _ in range(2):
            r=self.client.post(endpoint,json=event,headers={'Origin':'http://127.0.0.1:4322'})
            self.assertEqual((r.json['sayi'],r.json['bugun']),(13,1))
        self.assertEqual(self.client.post(endpoint,json={**event,'path':'/baska/'},headers={'Origin':'http://127.0.0.1:4322'}).status_code,409)
        restarted=create_app(self.config).test_client().get(endpoint,query_string={'path':path}).json
        self.assertEqual(restarted,r.json)
        self.assertEqual(restarted['baslangic'],old.json['baslangic'])
        self.assertEqual(self.client.get(endpoint,query_string={'path':'/../yanlis/'}).status_code,400)
        self.assertEqual(self.client.get(endpoint,query_string={'path':'/yeni/'}).json['bugun'],0)

    def test_deprem_endpoint_validates_and_normalizes(self):
        self.assertEqual(self.client.get('/api/deprem?kaynak=hatali').status_code, 400)
        self.assertEqual(self.client.get('/api/deprem?kaynak=afad&saat=12').status_code, 400)
        sample_afad = json.dumps([{
            'eventID': '999001',
            'date': '2026-12-21T12:40:36',
            'latitude': '38.97083',
            'longitude': '43.70767',
            'depth': '13.73',
            'magnitude': '5.4',
            'type': 'MW',
            'location': 'Muradiye (Van)',
            'province': 'Van',
            'district': 'Muradiye',
        }]).encode('utf-8')
        mock_resp = MagicMock()
        mock_resp.__enter__.return_value.read.return_value = sample_afad
        with patch('app.urllib.request.urlopen', return_value=mock_resp):
            r = self.client.get('/api/deprem?kaynak=afad&saat=24')
            self.assertEqual(r.status_code, 200)
            self.assertEqual(r.json['kaynak'], 'AFAD')
            self.assertEqual(len(r.json['kayitlar']), 1)
            ev = r.json['kayitlar'][0]
            self.assertEqual((ev['id'], ev['il'], ev['buyukluk']), ('afad-999001', 'Van', 5.4))
            self.assertEqual(ev['tarih'], '2026-12-21T12:40:36Z')

    def test_read_counter_istanbul_midnight(self):
        from datetime import datetime, timezone
        endpoint='/api/okunma'
        path='/soru/'
        class Before(datetime):
            @classmethod
            def now(cls,tz=None):return datetime(2026,11,5,20,59,tzinfo=timezone.utc).astimezone(tz)
        class After(datetime):
            @classmethod
            def now(cls,tz=None):return datetime(2026,11,5,21,1,tzinfo=timezone.utc).astimezone(tz)
        with patch('app.datetime',Before):
            r=self.client.post(endpoint,json={'path':path},headers={'Origin':'http://127.0.0.1:4322'})
            self.assertEqual(r.json['gun'],'2026-11-05')
        with patch('app.datetime',After):
            r=self.client.get(endpoint,query_string={'path':path})
            self.assertEqual((r.json['sayi'],r.json['bugun'],r.json['gun']),(1,0,'2026-11-06'))
            r=self.client.post(endpoint,json={'path':path},headers={'Origin':'http://127.0.0.1:4322'})
            self.assertEqual((r.json['sayi'],r.json['bugun']),(2,1))

    def test_calculation_counter_persistence_and_idempotency(self):
        endpoint='/api/hesaplama'
        self.assertEqual(self.client.get(endpoint).json['toplam'],0)
        event={'tur':'enflasyon','istekId':str(uuid.uuid4())}
        headers={'Origin':'http://127.0.0.1:4322'}
        for _ in range(2):
            r=self.client.post(endpoint,json=event,headers=headers)
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.json['sayaclar']['enflasyon'],dict(bugun=1,buHafta=1,buYil=1,toplam=1))
        restarted=create_app(self.config).test_client()
        self.assertEqual(restarted.get(endpoint).json['toplam'],1)
        self.assertEqual(self.client.post(endpoint,json={**event,'tur':'maas'},headers=headers).status_code,409)
        self.assertEqual(self.client.post(endpoint,json=event,headers={'Origin':'https://other.invalid'}).status_code,403)
        self.assertEqual(self.client.post(endpoint,json={'tur':'maas'},headers=headers).status_code,400)

    def test_asistan_yanit_endpoint(self):
        headers = {'Origin': 'http://127.0.0.1:4322'}
        self.assertEqual(self.client.post('/api/asistan/yanit', json={'query': 'test'}, headers=headers).status_code, 503)
        app_with_key = create_app({**self.config, 'FREEAI_API_KEY': 'fai_test_123'}).test_client()
        self.assertEqual(app_with_key.post('/api/asistan/yanit', json={'query': 'test'}, headers={'Origin': 'https://evil.example'}).status_code, 403)
        self.assertEqual(app_with_key.post('/api/asistan/yanit', json={'query': ''}, headers=headers).status_code, 400)
        class FakeResp:
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def read(self, *_): return json.dumps({'model': 'auto/chat:free', 'choices': [{'message': {'content': 'Kısa net yanıt.'}}]}).encode('utf-8')
        with patch('urllib.request.urlopen', return_value=FakeResp()):
            r = app_with_key.post('/api/asistan/yanit', json={'query': 'Memur izin süresi nedir?', 'context': '657 DMK m.102'}, headers=headers)
            self.assertEqual(r.status_code, 200)
            self.assertEqual(r.json['answer'], 'Kısa net yanıt.')

    def test_asistan_gemini_once_sonra_yedek(self):
        import urllib.error
        headers = {'Origin': 'http://127.0.0.1:4322'}
        istekler = []
        class Yanit:
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def read(self, *_): return json.dumps({'choices': [{'message': {'content': 'Yanıt.'}}]}).encode('utf-8')
        def ac(req, timeout):
            istekler.append((req.full_url, json.loads(req.data)))
            if len(istekler) < 3:
                raise urllib.error.HTTPError(req.full_url, 429, 'kota', {}, None)
            return Yanit()
        app = create_app({**self.config, 'GEMINI_API_KEY': 'g-test', 'FREEAI_API_KEY': 'f-test'}).test_client()
        soru = 'Ali 10000000146, 0532 111 22 33, a@b.com, 2026/123 E. dosyası için 2026/2 dönem maaş 45.000,50 TL mi?'
        with patch('urllib.request.urlopen', side_effect=ac):
            r = app.post('/api/asistan/yanit', json={'query': soru}, headers=headers)
        self.assertEqual((r.status_code, r.json['answer']), (200, 'Yanıt.'))
        self.assertEqual([u.split('/')[2] for u, _ in istekler], ['generativelanguage.googleapis.com'] * 2 + ['www.freeai.com'])
        giden = istekler[0][1]['messages'][1]['content']
        for gizli in ('10000000146', '0532', 'a@b.com', '2026/123'):
            self.assertNotIn(gizli, giden)
        for kalan in ('2026/2 dönem', '45.000,50'):
            self.assertIn(kalan, giden)

    def test_kisisel_maskele_bicimleri(self):
        from app import kisisel_maskele
        for metin in ('100 000 001 46', '100-000-001-46', 'TR33 0006 1005 1978 6457 8413 26', 'TR33-0006-1005-1978-6457-8413-26',
                      '0312 417 77 70', '+90 (532) 111 22 33', 'Esas No: 2026/123', 'E. 2026/123', 'soruşturma no 2026 / 4567',
                      '2026/45 D.İş', '2026/12 numaralı', '2026/123 E. 2026/456 K.', '2026/123 Esas 2026/456 Karar', 'E. 2026/123 K. 2026/456', 'Karar numarası 2025/9'):
            sonuc = kisisel_maskele(f'Şu kayıt {metin} hakkında')
            self.assertNotRegex(sonuc, r'\d{2}', metin)
        for metin in ('2026/2 dönem maaşı 45.000,50 TL', '1.250.000 TL alacak', '01.01.2027 tarihi', '657 sayılı Kanun m. 104', '3/1 derece'):
            self.assertEqual(kisisel_maskele(metin), metin)

    def test_platform_sayac_endpoint(self):
        r = self.client.get('/api/platform-sayac')
        self.assertEqual(r.status_code, 200)
        self.assertIn('gys', r.json)
        self.assertIn('onparmak', r.json)
        self.assertEqual(r.json['saatDilimi'], 'Europe/Istanbul')
        for k in ('bugun', 'buHafta', 'buAy', 'buYil', 'toplam'):
            self.assertIsInstance(r.json['gys'][k], int)
            self.assertIsInstance(r.json['onparmak'][k], int)

    def test_platform_sayac_gys_includes_historical_stats_total(self):
        import sqlite3
        from contextlib import closing
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            conn.execute("INSERT INTO gys_soru_stats VALUES ('q-hist-1', 12, 10, 2)")
            conn.commit()
        r = self.client.get('/api/platform-sayac')
        self.assertEqual(r.status_code, 200)
        self.assertGreaterEqual(r.json['gys']['toplam'], 12)

    def test_calculation_counter_istanbul_periods(self):
        import sqlite3
        from contextlib import closing
        from datetime import datetime, timezone
        class Frozen(datetime):
            @classmethod
            def now(cls,tz=None):
                return datetime(2027,1,3,22,0,tzinfo=timezone.utc).astimezone(tz)
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            conn.executemany('INSERT INTO hesaplama_gunluk VALUES (?,?,?)',
                             [('maas','2026-12-31',4),('maas','2027-01-01',3),('maas','2027-01-03',2),('maas','2027-01-04',1)])
            conn.commit()
        with patch('app.datetime',Frozen):
            data=self.client.get('/api/hesaplama').json
        self.assertEqual(data['sayaclar']['maas'],dict(bugun=1,buHafta=1,buYil=6,toplam=10))
        self.assertEqual(data['saatDilimi'],'Europe/Istanbul')

    def test_udf_metrics_are_numeric_deduplicated_and_reject_document_content(self):
        headers={'Origin':'https://udf.657.com.tr'}
        endpoint='/api/udf-kullanim'
        body={'istekId':str(uuid.uuid4()),'metrics':{'documents':1,'words':25,'characters':200,'lines':3}}
        for _ in range(2):
            response=self.client.post(endpoint,json=body,headers=headers)
            self.assertEqual(response.status_code,200)
            self.assertEqual(response.json['metrics']['documents'],1)
            self.assertEqual(response.json['metrics']['words'],25)
        self.assertEqual(self.client.post(endpoint,json={**body,'document':'private'},headers=headers).status_code,400)
        self.assertEqual(self.client.post(endpoint,json={'istekId':str(uuid.uuid4()),'metrics':{'words':'private'}},headers=headers).status_code,400)
        self.assertEqual(self.client.post(endpoint,json=body,headers={'Origin':'https://other.invalid'}).status_code,403)
        self.assertEqual(self.client.get(endpoint).json['metrics']['characters'],200)

    def test_klavye_metrics_tracks_periods_and_hardest_texts(self):
        headers={'Origin':'http://127.0.0.1:4322'}
        endpoint='/api/klavye-istatistik'
        b1={'istekId':str(uuid.uuid4()),'metinId':'pgm-2026:1','hataOrani':18.5,'net':82,'basarili':False}
        for _ in range(2):
            r=self.client.post(endpoint,json=b1,headers=headers)
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.json['toplamYazim'],1)
        b2={'istekId':str(uuid.uuid4()),'metinId':'pgm-2026:2','hataOrani':4.0,'net':115,'basarili':True}
        self.assertEqual(self.client.post(endpoint,json=b2,headers=headers).status_code,200)
        res=self.client.get(endpoint,query_string={'metinId':'pgm-2026:1'}).json
        self.assertEqual((res['secili']['bugun'],res['secili']['buHafta'],res['secili']['buAy'],res['secili']['buYil'],res['secili']['toplam']),(1,1,1,1,1))
        self.assertEqual(res['enZorMetinler'][0]['metinId'],'pgm-2026:1')
        self.assertEqual(self.client.post(endpoint,json={'istekId':str(uuid.uuid4()),'metinId':'../bad'},headers=headers).status_code,400)

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.published = []
        def publish(record, config):
            self.published.append(record)
            return 'https://github.com/gokhantasci/657astro/blob/main/test.json'
        self.config = dict(TESTING=True, SECRET_KEY='test-secret', LOCAL=True, SESSION_COOKIE_SECURE=False, TURNSTILE_REQUIRED=False,
                           DATABASE=str(Path(self.tmp.name)/'db.sqlite3'), PUBLISHER=publish, GITHUB_TOKEN='test-only',
                           GYS_KAYITLARI={'surum': 'a1b2c3d4e5f6', 'sorular': ['t7201-01', 't7201-02'], 'bolumler': ['7201:genel']})
        self.app = create_app(self.config)
        self.client = self.app.test_client()
        self.data = dict(tur='mulakat', baslik='Örnek soru?', aciklama='Örnek cevap.', kaynak='2026 sınavı', ad='Özel isim', requestKey=str(uuid.uuid4()))

    def tearDown(self):
        self.tmp.cleanup()

    def test_gys_daily_question_counts_use_istanbul_day_and_deduplicate(self):
        from datetime import datetime, timezone

        class Clock(datetime):
            instant = datetime(2026, 12, 1, 20, 59, tzinfo=timezone.utc)

            @classmethod
            def now(cls, tz):
                return cls.instant.astimezone(tz)

        endpoint = '/api/gys/soru'
        headers = {'Origin': 'http://127.0.0.1:4321'}
        body = dict(istekId=str(uuid.uuid4()), soruId='t7201-01', dogru=True, surum='a1b2c3d4e5f6')
        with patch('gys_metrics.datetime', Clock):
            for _ in range(2):
                result = self.client.post(endpoint, json=body, headers=headers).json
                self.assertEqual((result['soruId'], result['cozum']), ('t7201-01', 1))
            gunluk = self.client.get(endpoint).json
            self.assertEqual((gunluk['gun'], gunluk['bugun']), ('2026-12-01', {'t7201-01': 1}))

            Clock.instant = datetime(2026, 12, 1, 21, 0, tzinfo=timezone.utc)
            next_day = self.client.get(endpoint).json
            self.assertEqual((next_day['gun'], next_day['bugun'], next_day['toplamCozum']),
                             ('2026-12-02', {}, 1))
            other = dict(body, istekId=str(uuid.uuid4()), soruId='t7201-02')
            self.assertEqual(self.client.post(endpoint, json=other, headers=headers).json['cozum'], 1)
            result = self.client.get(endpoint).json
            self.assertEqual((result['bugun'], result['toplamCozum']), ({'t7201-02': 1}, 2))

    def test_gys_yearly_and_alltime_stats_with_istanbul_year_boundary(self):
        import sqlite3
        from contextlib import closing
        from datetime import datetime, timezone

        class Clock(datetime):
            instant = datetime(2025, 12, 31, 20, 59, tzinfo=timezone.utc)

            @classmethod
            def now(cls, tz):
                return cls.instant.astimezone(tz)

        headers = {'Origin': 'http://127.0.0.1:4321'}
        # 60 geçmiş yıl cevabı (36 doğru, 24 yanlış) doğrudan önceki yıl kayıtları + 5 önceki yıl TSİ 23:59 + 2 yeni yıl TSİ 00:00 ayrımı
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn, conn:
            conn.execute('INSERT INTO gys_soru_stats VALUES (?, ?, ?, ?)', ('t7201-01', 60, 36, 24))
            conn.execute('INSERT INTO gys_soru_gunluk VALUES (?, ?, ?)', ('2025-11-15', 't7201-01', 60))
            conn.execute('INSERT INTO gys_soru_gunluk_dogruluk VALUES (?, ?, ?, ?)', ('2025-11-15', 't7201-01', 36, 60))

        with patch('gys_metrics.datetime', Clock), patch('app.datetime', Clock):
            # 2026 yılına geçiş (2025-12-31T21:00Z = 2026-01-01T00:00+03:00 Europe/Istanbul)
            Clock.instant = datetime(2025, 12, 31, 21, 0, tzinfo=timezone.utc)
            for idx, ok in enumerate([True, True, True, True, False]):
                res = self.client.post(
                    '/api/gys/soru',
                    json=dict(istekId=str(uuid.uuid4()), soruId='t7201-01' if idx < 4 else 't7201-02', dogru=ok, surum='a1b2c3d4e5f6'),
                    headers=headers,
                )
                self.assertEqual(res.status_code, 200)

            ps = self.client.get('/api/platform-sayac').json['gys']
            self.assertEqual(ps['yil'], 2026)
            self.assertEqual(ps['buYil'], 5)
            self.assertEqual(ps['buYilDogru'], 4)
            self.assertEqual(ps['buYilOran'], 80.0)
            self.assertEqual(ps['toplam'], 65)
            self.assertEqual(ps['toplamDogru'], 40)
            self.assertEqual(ps['toplamOran'], round(40 * 100.0 / 65, 1))

            soru_resp = self.client.get('/api/gys/soru').json
            self.assertEqual(soru_resp['yil'], 2026)
            self.assertEqual(soru_resp['saatDilimi'], 'Europe/Istanbul')
            self.assertEqual(soru_resp['buYilToplamCozum'], 5)
            self.assertEqual(soru_resp['toplamCozum'], 65)
            self.assertEqual(soru_resp['buYilSorular']['t7201-01']['cozum'], 4)
            self.assertEqual(soru_resp['buYilSorular']['t7201-01']['dogru'], 4)
            self.assertEqual(soru_resp['buYilSorular']['t7201-02']['cozum'], 1)
            self.assertEqual(soru_resp['buYilSorular']['t7201-02']['dogru'], 0)

    def test_gys_upgrade_preserves_old_counts_without_inventing_accuracy(self):
        import sqlite3
        from contextlib import closing
        from datetime import datetime, timezone

        class Clock(datetime):
            @classmethod
            def now(cls, tz):
                return datetime(2026, 12, 17, 10, tzinfo=timezone.utc).astimezone(tz)

        headers = {'Origin': 'http://127.0.0.1:4321'}
        for ara_surum in (False, True):
            with self.subTest(ara_surum=ara_surum), patch('gys_metrics.datetime', Clock), patch('app.datetime', Clock):
                db_file = Path(self.tmp.name) / f'migration-{ara_surum}.sqlite'
                with closing(sqlite3.connect(db_file)) as conn, conn:
                    dogru_sutunu = ', dogru INTEGER NOT NULL DEFAULT 0' if ara_surum else ''
                    conn.execute(
                        'CREATE TABLE gys_soru_gunluk(gun TEXT NOT NULL, soru_id TEXT NOT NULL, '
                        f'cozum INTEGER NOT NULL{dogru_sutunu}, PRIMARY KEY (gun, soru_id))'
                    )
                    degerler = ('2026-12-17', 't7201-01', 50, 30) if ara_surum else ('2026-12-17', 't7201-01', 50)
                    conn.execute(f'INSERT INTO gys_soru_gunluk VALUES ({",".join("?" for _ in degerler)})', degerler)
                    conn.execute('CREATE TABLE gys_soru_stats(soru_id TEXT PRIMARY KEY, cozum INTEGER, dogru INTEGER, yanlis INTEGER)')
                    conn.execute('INSERT INTO gys_soru_stats VALUES (?, ?, ?, ?)', ('t7201-01', 50, 32, 18))
                config = {**self.config, 'DATABASE': str(db_file)}
                client = create_app(config).test_client()
                for dogru in (True, False):
                    olay = dict(istekId=str(uuid.uuid4()), soruId='t7201-01', dogru=dogru, surum='a1b2c3d4e5f6')
                    for _ in range(2):
                        self.assertEqual(client.post('/api/gys/soru', json=olay, headers=headers).status_code, 200)

                client = create_app(config).test_client()
                soru = client.get('/api/gys/soru').json
                bilinen_dogru, bilinmeyen = (31, 20) if ara_surum else (1, 50)
                self.assertEqual(soru['buYilSorular']['t7201-01'], {
                    'cozum': 52, 'dogru': bilinen_dogru, 'yanlis': 1,
                    'sonucuBilinmeyen': bilinmeyen, 'oran': None,
                })
                self.assertEqual(soru['toplamCozum'], 52)
                self.assertEqual(soru['sorular']['t7201-01']['dogru'], 33)
                platform = client.get('/api/platform-sayac').json['gys']
                self.assertEqual((platform['buYil'], platform['buYilDogru'], platform['buYilSonucuBilinmeyen'],
                                  platform['buYilOran'], platform['toplamOran']),
                                 (52, bilinen_dogru, bilinmeyen, None, 63.5))
                if not ara_surum:
                    with closing(sqlite3.connect(db_file)) as conn, conn:
                        # Canlı öncesi Flask sürümünün sütun isimleri kullanılmayan INSERT'i.
                        conn.execute('''
                            INSERT INTO gys_soru_gunluk VALUES (?, ?, 1)
                            ON CONFLICT(gun, soru_id) DO UPDATE SET cozum = cozum + 1
                        ''', ('2026-12-17', 't7201-01'))
                        conn.execute("UPDATE gys_soru_stats SET cozum = cozum + 1, yanlis = yanlis + 1 WHERE soru_id = 't7201-01'")
                    son = create_app(config).test_client().get('/api/gys/soru').json['buYilSorular']['t7201-01']
                    self.assertEqual(son, {
                        'cozum': 53, 'dogru': 1, 'yanlis': 1, 'sonucuBilinmeyen': 51, 'oran': None,
                    })
                with closing(sqlite3.connect(db_file)) as conn, conn:
                    conn.execute('DELETE FROM gys_soru_stats')
                platform = client.get('/api/platform-sayac').json['gys']
                self.assertEqual(platform['toplam'], 52 if ara_surum else 53)
                self.assertIsNone(platform['toplamOran'])

    def test_gys_utc_vs_istanbul_year_boundary_5_prev_2_curr(self):
        from datetime import datetime, timezone

        class Clock(datetime):
            instant = datetime(2025, 12, 31, 20, 55, tzinfo=timezone.utc)

            @classmethod
            def now(cls, tz):
                return cls.instant.astimezone(tz)

        headers = {'Origin': 'http://127.0.0.1:4321'}
        with patch('gys_metrics.datetime', Clock), patch('app.datetime', Clock):
            for _ in range(5):
                self.assertEqual(
                    self.client.post('/api/gys/soru', json=dict(istekId=str(uuid.uuid4()), soruId='t7201-01', dogru=True, surum='a1b2c3d4e5f6'), headers=headers).status_code,
                    200,
                )
            # UTC hâlâ 2025-12-31 21:05 iken Europe/Istanbul 2026-01-01 00:05
            Clock.instant = datetime(2025, 12, 31, 21, 5, tzinfo=timezone.utc)
            for ok in (True, False):
                self.assertEqual(
                    self.client.post('/api/gys/soru', json=dict(istekId=str(uuid.uuid4()), soruId='t7201-01', dogru=ok, surum='a1b2c3d4e5f6'), headers=headers).status_code,
                    200,
                )
            ps = self.client.get('/api/platform-sayac').json['gys']
            self.assertEqual((ps['yil'], ps['buYil'], ps['buYilDogru'], ps['buYilOran'], ps['toplam'], ps['toplamDogru']),
                             (2026, 2, 1, 50.0, 7, 6))

    def test_gys_option_stats_count_first_answers_by_option_text(self):
        endpoint='/api/gys/sik';headers={'Origin':'http://127.0.0.1:4321'}
        empty=self.client.get(endpoint,query_string={'soruId':'t7201-01'}).json
        self.assertEqual((empty['ilkCevap'],empty['dogru'],empty['siklar']),(0,0,{}))
        body=dict(istekId=str(uuid.uuid4()),soruId='t7201-01',gosterilen=['0000000a','0000000b','0000000c'],secilen=['0000000b'],dogru=True,surum='a1b2c3d4e5f6')
        first=self.client.post(endpoint,json=body,headers=headers).json
        self.assertEqual((first['ilkCevap'],first['dogru']),(1,1))
        self.assertEqual(first['siklar']['0000000b'],{'gosterim':1,'secim':1})
        self.assertEqual(first['siklar']['0000000a'],{'gosterim':1,'secim':0})
        # Aynı istek kimliği ikinci kez sayılmaz.
        self.assertEqual(self.client.post(endpoint,json=body,headers=headers).json['ilkCevap'],1)
        other=dict(body,istekId=str(uuid.uuid4()),gosterilen=['0000000a','0000000d'],secilen=['0000000a'],dogru=False)
        res=self.client.post(endpoint,json=other,headers=headers).json
        self.assertEqual((res['ilkCevap'],res['dogru']),(2,1))
        self.assertEqual(res['siklar']['0000000a'],{'gosterim':2,'secim':1})
        for bad in (dict(body,secilen=['ffffffff']),dict(body,gosterilen=['xyz']),dict(body,soruId='../x'),{**body,'fazla':1}):
            self.assertEqual(self.client.post(endpoint,json=dict(bad,istekId=str(uuid.uuid4())),headers=headers).status_code,400)
        self.assertEqual(self.client.post(endpoint,json=dict(body,istekId=str(uuid.uuid4())),headers={'Origin':'https://kotu.example'}).status_code,403)

    def test_gys_version_schema_editorial_review_and_retention(self):
        import sqlite3
        from contextlib import closing
        from time import time

        headers = {'Origin': 'http://127.0.0.1:4321'}
        ver = 'a1b2c3d4e5f6'
        first = dict(istekId=str(uuid.uuid4()), soruId='t7201-01', dogru=True, surum=ver)
        for body, status in [(dict(first, dogru='true'), 400), (dict(first, soruId='fixture-yok'), 404), (dict(first, surum='eski'), 409)]:
            response = self.client.post('/api/gys/soru', json=body, headers=headers)
            self.assertEqual(response.status_code, status)
            self.assertEqual(response.headers['Cache-Control'], 'no-store')

        oneri = dict(istekId=str(uuid.uuid4()), surum=ver, kanun='7201', bolum='7201:genel', seviye='orta',
                     soru='Yapay fixture sorusunda doğru cevap hangisidir?', kaynak='Fixture kaynağı',
                     aciklama='Bu kayıt moderasyon testi için üretildi.', dogru=['Doğru'], yanlis=['Yanlış A', 'Yanlış B', 'Yanlış C', 'Yanlış D'])
        response = self.client.post('/api/gys/onerilen', json=oneri, headers=headers)
        self.assertEqual(response.status_code, 201)
        qid = response.json['id']
        self.assertEqual(self.client.post('/api/gys/onerilen', json=oneri, headers=headers).json['id'], qid)
        for _ in range(6):
            result = self.client.post('/api/gys/oyla', json=dict(istekId=str(uuid.uuid4()), soruId=qid, onay=True), headers=headers)
            self.assertEqual(result.json['durum'], 'bekliyor')
        self.assertEqual(self.client.get('/api/gys/onerilen?durum=onayli').json['toplam'], 0)

        admin_url = '/yonetim/gys-moderasyon'
        self.assertEqual(self.client.get(admin_url).status_code, 200)
        with self.client.session_transaction() as session:
            csrf = session['csrf']
        secim = dict(soruId=qid, karar='onayli', gerekce='Kaynak ve seçenekler editörce incelendi.')
        self.assertEqual(self.client.post(admin_url, data=secim).status_code, 403)
        self.assertEqual(self.client.post(admin_url, data=dict(secim, csrf=csrf)).status_code, 303)
        self.assertEqual(self.client.get('/api/gys/onerilen?durum=onayli').json['sorular'][0]['id'], qid)
        self.assertEqual(self.client.post(admin_url, data=dict(secim, csrf=csrf, karar='reddedildi')).status_code, 303)
        self.assertEqual(self.client.get('/api/gys/onerilen?durum=onayli').json['toplam'], 0)

        with closing(sqlite3.connect(self.config['DATABASE'])) as conn, conn:
            conn.execute('INSERT INTO gys_reports VALUES (?,?,?,?,?)', ('rep-fixture', 't7201-01', 'hata', 'Eski fixture', time()-181*86400))
        self.assertEqual(self.client.post('/api/gys/bildir', json=dict(soruId='t7201-01', tur='hata', aciklama='Yeni fixture açıklaması.', surum=ver), headers=headers).status_code, 201)
        with closing(sqlite3.connect(self.config['DATABASE'])) as conn:
            self.assertEqual(conn.execute('SELECT count(*) FROM gys_moderasyon').fetchone()[0], 2)
            self.assertEqual(conn.execute('SELECT count(*) FROM gys_reports WHERE id=?', ('rep-fixture',)).fetchone()[0], 0)

    def test_download_receipt_counts_once_and_preserves_launcher(self):
        key = 'dikte-657-masaustu-uygulamasi'
        read = '/api/indirme?id=' + key
        delivery = '/api/indirme/teslim'
        receipt = {'id': key, 'makbuz': str(uuid.uuid4())}
        issuer = {'Authorization': 'Bearer test-receipt-key'}
        web = {'Origin': 'http://127.0.0.1:4322', 'Sec-Fetch-Site': 'same-origin'}
        launcher = {'Origin': 'http://127.0.0.1:4322'}
        with patch.dict('os.environ', {'INDIRME_MAKBUZ_ANAHTARI': 'test-receipt-key', 'INDIRME_AKIS_AKTIF': '0'}):
            self.assertEqual(self.client.post(delivery, json=receipt, headers=issuer).status_code, 204)
            self.assertEqual(self.client.get(read).json, {'sayi': 0, 'aktarim': False})
        with patch.dict('os.environ', {'INDIRME_MAKBUZ_ANAHTARI': 'test-receipt-key', 'INDIRME_AKIS_AKTIF': '1'}):
            self.assertEqual(self.client.get(read).json, {'sayi': 0, 'aktarim': True})
            self.assertEqual(self.client.post(delivery, json=receipt).status_code, 403)
            self.assertEqual(self.client.post(delivery, json={**receipt, 'makbuz': 'bad'}, headers=issuer).status_code, 400)
            self.assertEqual(self.client.post(delivery, json={**receipt, 'id': 'unknown-asset'}, headers=issuer).status_code, 400)
            for _ in range(2):
                self.assertEqual(self.client.post(delivery, json=receipt, headers=issuer).status_code, 204)
            self.assertEqual(self.client.post('/api/indirme', json={'id': key}, headers=web).json['sayi'], 1)
            self.assertEqual(self.client.post('/api/indirme', json={'id': key}, headers=launcher).json['sayi'], 2)
            direct = {**receipt, 'makbuz': str(uuid.uuid4())}
            self.assertEqual(self.client.post(delivery, json=direct, headers=issuer).status_code, 204)
            self.assertEqual(self.client.get(read).json, {'sayi': 3, 'aktarim': True})

    def test_download_counter(self):
        key='kesinlesme-hesaplama'
        self.assertEqual(self.client.get('/api/indirme?id='+key).json['sayi'],0)
        public=self.client.get('/api/indirme?id='+key,headers={'Origin':'http://127.0.0.1:4322'})
        self.assertEqual(public.headers['Access-Control-Allow-Origin'],'*')
        for n in [1,2]:
            r=self.client.post('/api/indirme',json={'id':key},headers={'Origin':'http://127.0.0.1:4322'})
            self.assertEqual(r.status_code,200);self.assertEqual(r.json['sayi'],n)
        self.assertEqual(self.client.get('/api/indirme?id='+key).json['sayi'],2)
        self.assertEqual(self.client.post('/api/indirme',json={'id':key},headers={'Origin':'https://other.invalid'}).status_code,403)
        self.assertEqual(self.client.get('/api/indirme?id=unknown').status_code,404)
        self.assertEqual(self.client.get('/api/indirme?id=dosya-'+'a'*32).status_code,200)

    def submit(self, data=None):
        return self.client.post('/api/oneriler', json=data or self.data, headers={'Origin':'http://127.0.0.1:4322'})

    def csrf(self):
        self.client.get('/')
        with self.client.session_transaction() as s:
            return s['csrf']

    def test_queue_edit_approve_private_and_idempotent(self):
        first = self.submit()
        self.assertEqual(first.status_code, 201)
        ident = first.json['id']
        self.assertEqual(self.submit().json['id'], ident)
        self.assertEqual(self.published, [])
        result = self.client.post(f'/oneri/{ident}/onayla', data=dict(csrf=self.csrf(), tur='mulakat', baslik='Düzeltilmiş soru?', aciklama='Doğrulanan cevap', kaynak='Kaynak'))
        self.assertEqual(result.status_code, 302)
        self.assertEqual(len(self.published), 1)
        record = self.published[0]
        self.assertEqual(record['baslik'], 'Düzeltilmiş soru?')
        self.assertNotIn('ad', record)
        self.assertNotIn('Özel isim', json.dumps(record))
        self.client.post(f'/oneri/{ident}/onayla', data=dict(csrf=self.csrf()))
        self.assertEqual(len(self.published), 1)
        self.assertNotIn('Özel isim', self.client.get('/').text)

    def test_csrf_origin_validation_and_no_public_list(self):
        ident = self.submit().json['id']
        self.assertEqual(self.client.post(f'/oneri/{ident}/reddet').status_code, 403)
        self.assertEqual(self.client.post('/api/oneriler',json=self.data,headers={'Origin':'https://evil.example'}).status_code,403)
        self.assertEqual(self.submit(dict(self.data, baslik='')).status_code,400)
        self.assertEqual(self.client.get('/api/oneriler').status_code,405)
        self.assertEqual(self.client.get('/',headers={'Host':'evil.example'}).status_code,403)
        self.assertEqual(self.client.post(f'/oneri/{ident}/reddet',data=dict(csrf=self.csrf())).status_code,302)
        self.assertEqual(self.published,[])

    def test_turnstile_fails_closed_and_checks_hostname_action(self):
        import io
        self.app.config.update(TURNSTILE_REQUIRED=True, TURNSTILE_SECRET='test-secret')
        self.assertEqual(self.submit().status_code,400)
        for result, status in [({'success':False},400),
                ({'success':True,'hostname':'evil.example','action':'proposal'},400),
                ({'success':True,'hostname':'657.com.tr','action':'login'},400),
                ({'success':True,'hostname':'657.com.tr','action':'proposal'},201)]:
            with patch('urllib.request.urlopen',return_value=io.BytesIO(json.dumps(result).encode())):
                self.assertEqual(self.submit(dict(self.data,turnstileToken='test-token')).status_code,status)

    def test_global_views_increment_and_reject_invalid_origin_or_path(self):
        headers={'Origin':'http://127.0.0.1:4322'}
        for n in [1,2,3]:
            r=self.client.post('/api/okunma',json={'path':'/kelime/tuzuk-ne-demek/'},headers=headers)
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.json['sayi'],n)
        self.assertEqual(self.client.post('/api/okunma',json={'path':'/../private/'},headers=headers).status_code,400)
        self.assertEqual(self.client.post('/api/okunma',json={'path':'/ornek/'},headers={'Origin':'https://evil.example'}).status_code,403)

    def test_rate_limit_and_xss_escape(self):
        self.data['baslik'] = '<script>alert(1)</script>'
        for i in range(5):
            self.assertEqual(self.submit(dict(self.data,requestKey=str(uuid.uuid4()))).status_code,201)
        self.assertEqual(self.submit(dict(self.data,requestKey=str(uuid.uuid4()))).status_code,429)
        page = self.client.get('/').text
        self.assertNotIn('<script>alert',page)
        self.assertIn('&lt;script&gt;',page)

    def test_failed_publish_preserves_and_retries_same_payload(self):
        ident=self.submit().json['id']
        self.app.config['PUBLISHER']=lambda *_: (_ for _ in ()).throw(RuntimeError('Geçici hata'))
        form=dict(csrf=self.csrf(),**{k:v for k,v in self.data.items() if k!='requestKey'})
        self.client.post(f'/oneri/{ident}/onayla',data=form)
        self.assertIn('yayin_hatasi',self.client.get('/').text)
        self.app.config['PUBLISHER']=self.config['PUBLISHER']
        self.client.post(f'/oneri/{ident}/onayla',data=dict(form,baslik='Sonradan değişti'))
        self.assertEqual(self.published[0]['baslik'],self.data['baslik'])

    def test_production_requires_login(self):
        from werkzeug.security import generate_password_hash
        app=create_app(dict(self.config,LOCAL=False,ADMIN_PASSWORD_HASH=generate_password_hash('long-test-password')))
        client=app.test_client()
        self.assertEqual(client.get('/').status_code,302)
        client.get('/giris')
        with client.session_transaction() as s: token=s['csrf']
        client.post('/giris',data=dict(csrf=token,parola='long-test-password'))
        self.assertEqual(client.get('/').status_code,200)

    def test_github_only_writes_one_approved_file_and_retries(self):
        record={'id':str(uuid.uuid4()),'tur':'mulakat','baslik':'Soru','aciklama':'Cevap','kaynak':'','tarih':'2026-10-29','slug':'soru-oneri-abcd1234'}
        class Response:
            def __init__(self,value): self.value=value
            def __enter__(self):return self
            def __exit__(self,*_):pass
            def read(self):return json.dumps(self.value).encode()
        from urllib.error import HTTPError
        calls=[]
        def network(req,**kwargs):
            calls.append(req)
            if req.method=='GET':raise HTTPError(req.full_url,404,'missing',{},None)
            body=json.loads(req.data)
            self.assertEqual(json.loads(base64.b64decode(body['content'])),record)
            self.assertEqual(body['branch'],'main')
            return Response({'content':{'html_url':'https://github.com/test/file'}})
        with patch('app.urllib.request.urlopen',network):
            self.assertEqual(github_publish(record,self.app.config),'https://github.com/test/file')
        self.assertIn('/contents/src/data/onayli-oneriler/',calls[1].full_url)
        existing={'content':base64.b64encode(json.dumps(record).encode()).decode(),'html_url':'https://github.com/test/file'}
        with patch('app.urllib.request.urlopen',return_value=Response(existing)) as mocked:
            github_publish(record,self.app.config)
            self.assertEqual(mocked.call_count,1)

    def test_panel_links_and_redirects_support_proxy_prefix(self):
        app=create_app(dict(self.config,LOCAL=False,ADMIN_PASSWORD_HASH='not-a-password'))
        client=app.test_client()
        env={'SCRIPT_NAME':'/_657-servis'}
        self.assertEqual(client.get('/',environ_overrides=env).headers['Location'],'/_657-servis/giris')
        html=client.get('/giris',environ_overrides=env).text
        self.assertIn('/_657-servis/static/panel.css',html)

    def test_git_publisher_scoped_file_idempotence_and_conflict(self):
        from git_yayin import git_publish
        root=Path(self.tmp.name)
        remote=root/'remote.git';seed=root/'seed';cache=root/'publish.git'
        def git(cwd,*args):
            return subprocess.run(['git',*args],cwd=cwd,check=True,capture_output=True,text=True,encoding='utf-8').stdout.strip()
        git(root,'init','--bare',str(remote));git(root,'init','-b','main',str(seed))
        (seed/'base.txt').write_text('korunacak',encoding='utf-8')
        git(seed,'add','.');git(seed,'-c','user.name=Test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-m','Initial')
        git(seed,'remote','add','origin',str(remote));git(seed,'push','origin','main')
        config=dict(self.app.config,GIT_DATABASE=str(cache),GIT_REMOTE=str(remote),GIT_KEY=None)
        record={'id':str(uuid.uuid4()),'tur':'mulakat','baslik':'Sentetik soru','aciklama':'Sentetik cevap','kaynak':'','tarih':'2026-10-30','slug':'sentetik'}
        before=git(remote,'rev-parse','refs/heads/main')
        link=git_publish(record,config);after=git(remote,'rev-parse','refs/heads/main')
        path='src/data/onayli-oneriler/'+record['id']+'.json'
        self.assertEqual(git(remote,'diff-tree','--no-commit-id','--name-only','-r',after),path)
        self.assertNotEqual(before,after);self.assertEqual(json.loads(git(remote,'show','main:'+path)),record)
        self.assertTrue(link.endswith(path));git_publish(dict(record,tarih='2026-10-31'),config)
        self.assertEqual(git(remote,'rev-parse','refs/heads/main'),after)
        with self.assertRaises(RuntimeError):git_publish(dict(record,baslik='Farklı içerik'),config)
        self.assertEqual(git(remote,'rev-parse','refs/heads/main'),after)

    def test_mevzuat_cek_validates_params_and_fetches_official_iframe(self):
        self.assertEqual(self.client.get('/api/mevzuat/cek?no=abc').status_code, 400)
        self.assertEqual(self.client.get('/api/mevzuat/cek?no=5237&tur=9').status_code, 400)
        class FakeResp:
            def __enter__(self): return self
            def __exit__(self, *a): return False
            def read(self): return '<p>Madde 1- (1) Test hükmü.</p>'.encode('utf-8')
        with patch('app.urllib.request.urlopen', return_value=FakeResp()) as mocked:
            resp = self.client.get('/api/mevzuat/cek?no=5237&tur=1&tertip=5')
            self.assertEqual(resp.status_code, 200)
            self.assertEqual(resp.headers['Access-Control-Allow-Origin'], '*')
            self.assertEqual(resp.json['no'], '5237')
            self.assertIn('Madde 1-', resp.json['html'])
            req_url = mocked.call_args[0][0].full_url
            self.assertEqual(req_url, 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=5237&MevzuatTertip=5')


if __name__=='__main__':unittest.main()
