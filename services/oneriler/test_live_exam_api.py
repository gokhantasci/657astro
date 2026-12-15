import os
import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

from app import create_app


BASE = '/api/canli-sinav'
ORIGIN = 'http://127.0.0.1:4322'
PAST = '2025-01-01T10:00:00+03:00'
PAST_END = '2025-01-01T11:00:00+03:00'
FUTURE = '2099-01-01T11:00:00+03:00'


class LiveExamTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.database = str(Path(temp.name) / 'canli.sqlite3')
        app = create_app(dict(TESTING=True, LOCAL=True, SECRET_KEY='test-fixture', DATABASE=self.database, ORIGINS=[ORIGIN]))
        self.app = app
        self.client = app.test_client()
        self.headers = {'Origin': ORIGIN}

    def fixture(self, exam_id, kind, end=PAST_END, verified_count=0):
        with closing(sqlite3.connect(self.database)) as conn, conn:
            conn.execute('INSERT INTO canli_sinavlar VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                         (exam_id, kind, 'Örnek etkinlik', '', PAST, end, '{}', 100))
            conn.executemany('INSERT INTO canli_gys_dogrulanmis VALUES (?, ?, ?)',
                             [(exam_id, f'fixture-{i}', 60 + i) for i in range(verified_count)])
            conn.execute('INSERT INTO canli_sinav_sonuclar VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                         ('eski-' + exam_id, exam_id, 'Test Rumuz', 90, 9, 1, 100, 'Test ayrıntı', 100))

    def listed(self, kind, exam_id):
        response = self.client.get(BASE, query_string={'tur': kind})
        self.assertEqual(response.headers['Cache-Control'], 'no-store')
        return next(entry for entry in response.json['sinavlar'] if entry['id'] == exam_id)

    def test_management_requires_dedicated_configuration_and_authorization(self):
        payload = dict(tur='gys', baslik='Yalıtılmış deneme', baslangic=PAST, bitis=FUTURE)
        with patch.dict(os.environ, {'LIVE_EXAM_ADMIN_KEY': '', 'ONERI_ADMIN_PASS': 'fixture-other-role'}):
            unavailable = self.client.post(BASE + '/olustur', json=payload, headers=self.headers)
            self.assertEqual(unavailable.status_code, 503)
            self.assertEqual(unavailable.headers['Cache-Control'], 'no-store')
        with patch.dict(os.environ, {'LIVE_EXAM_ADMIN_KEY': 'fixture-dedicated-admin'}):
            self.assertEqual(self.client.post(BASE + '/olustur', json=payload, headers=self.headers).status_code, 401)
            with self.assertLogs(self.app.logger, level='INFO') as logs:
                created = self.client.post(BASE + '/olustur', json=payload,
                                           headers={**self.headers, 'X-Admin-Key': 'fixture-dedicated-admin'})
            self.assertEqual(created.status_code, 201)
            self.assertIn('role=canli_sinav_yonetici', logs.output[0])
            self.assertEqual(created.json['sinav']['dagilim'], None)
        options = self.client.options(BASE + '/olustur', headers=self.headers)
        self.assertIn('X-Admin-Key', options.headers['Access-Control-Allow-Headers'])

    def test_gys_result_contract_suppresses_small_or_open_groups(self):
        self.fixture('gys-kucuk', 'gys', verified_count=9)
        self.fixture('gys-kapali', 'gys', verified_count=10)
        self.fixture('gys-acik', 'gys', end=FUTURE, verified_count=10)
        allowed = {'id', 'tur', 'baslik', 'aciklama', 'baslangic', 'bitis', 'durum', 'dagilim'}
        for exam_id in ['gys-kucuk', 'gys-acik']:
            row = self.listed('gys', exam_id)
            self.assertEqual(set(row), allowed)
            self.assertIsNone(row['dagilim'])
        row = self.listed('gys', 'gys-kapali')
        self.assertEqual(set(row), allowed)
        self.assertEqual(row['dagilim'], {'katilimci': 10, 'ortalamaPuan': 65})

    def test_on_parmak_ranking_and_event_window_remain_available(self):
        self.fixture('klavye-kapali', 'klavye')
        self.fixture('klavye-acik', 'klavye', end=FUTURE)
        row = self.listed('klavye', 'klavye-kapali')
        self.assertEqual((row['durum'], row['katilimci']), ('bitti', 1))
        self.assertEqual(row['liderlik'][0]['rumuz'], 'Test Rumuz')
        self.assertEqual(row['liderlik'][0]['skor'], 90)
        payload = dict(rumuz='Test Deneme', skor=92, dogru=92, yanlis=2, sureSn=180)
        denied = self.client.post(BASE + '/sonuc', headers=self.headers, json={**payload, 'sinavId': 'klavye-kapali'})
        self.assertEqual(denied.status_code, 403)
        accepted = self.client.post(BASE + '/sonuc', headers=self.headers, json={**payload, 'sinavId': 'klavye-acik'})
        self.assertEqual(accepted.status_code, 201)
        self.assertEqual(accepted.json['sinav']['liderlik'][0]['skor'], 92)

    def test_gys_personal_summaries_cannot_be_submitted_as_event_results(self):
        self.fixture('gys-ozet-acik', 'gys', end=FUTURE)
        self.fixture('gys-ozet-kapali', 'gys')
        payload = dict(rumuz='Sentetik kayıt', skor=80, dogru=8, yanlis=2, sureSn=100)
        for exam_id, status in [('gys-ozet-acik', 409), ('gys-ozet-acik', 409), ('gys-ozet-kapali', 403), ('gys-olmayan', 404)]:
            response = self.client.post(BASE + '/sonuc', headers=self.headers, json={**payload, 'sinavId': exam_id})
            self.assertEqual(response.status_code, status)
        with closing(sqlite3.connect(self.database)) as conn:
            self.assertEqual(conn.execute('SELECT COUNT(*) FROM canli_sinav_sonuclar WHERE sinav_id LIKE ?', ('gys-ozet-%',)).fetchone()[0], 2)
            self.assertEqual(conn.execute('SELECT COUNT(*) FROM canli_gys_dogrulanmis').fetchone()[0], 0)


if __name__ == '__main__':
    unittest.main()
