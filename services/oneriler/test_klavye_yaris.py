import tempfile
import unittest
import json
from pathlib import Path
from unittest.mock import patch

from app import create_app
from klavye_yaris import puanla

ORIGIN = 'http://127.0.0.1:4322'
KIMLIK = 'test-kimlik-0000000001'


class KlavyeYarisTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        app = create_app(dict(TESTING=True, LOCAL=True, SECRET_KEY='test-fixture',
                              DATABASE=str(Path(temp.name) / 'k.sqlite3'), ORIGINS=[ORIGIN]))
        self.client = app.test_client()
        self.headers = {'Origin': ORIGIN}

    def post(self, path, at, **veri):
        with patch('klavye_yaris.time.time', return_value=at):
            return self.client.post('/api/klavye/' + path, json={'kimlik': KIMLIK, **veri}, headers=self.headers)

    def liste(self, at, donem='gun'):
        with patch('klavye_yaris.time.time', return_value=at):
            return self.client.get('/api/klavye/liderlik?donem=' + donem).get_json()['liste']

    def test_skipped_word_does_not_spoil_the_rest(self):
        self.assertEqual(puanla('a b c d e', 'a c d x'), (3, 1))

    def test_server_scores_and_lists_a_full_length_run(self):
        yaris = self.post('yaris/basla', 1_800_000_000).get_json()
        yazilan = ' '.join(yaris['metin'].split()[:40])
        sonuc = self.post('yaris/bitir', 1_800_000_180, id=yaris['id'], yazilan=yazilan, puan=9999).get_json()
        self.assertEqual((sonuc['dogru'], sonuc['yanlis'], sonuc['listede']), (40, 0, True))
        self.assertEqual(self.liste(1_800_000_200), [{'ad': sonuc['ad'], 'dogru': 40, 'yanlis': 0}])
        self.assertEqual(self.liste(1_800_000_000 + 40 * 86400, 'gun'), [])

    def test_early_finish_replay_and_foreign_origin_are_rejected(self):
        yaris = self.post('yaris/basla', 1_800_000_000).get_json()
        metin = ' '.join(yaris['metin'].split()[:20])
        self.assertEqual(self.post('yaris/bitir', 1_800_000_030, id=yaris['id'], yazilan=metin).status_code, 409)
        self.assertEqual(self.post('yaris/bitir', 1_800_000_180, id=yaris['id'], yazilan=metin).status_code, 200)
        self.assertEqual(self.post('yaris/bitir', 1_800_000_181, id=yaris['id'], yazilan=metin).status_code, 409)
        self.headers = {'Origin': 'https://example.invalid'}
        self.assertEqual(self.post('yaris/basla', 1_800_000_200).status_code, 403)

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
                    DATABASE=str(Path(tmp) / 'text.sqlite3'), ORIGINS=[ORIGIN])).test_client()
            simdi = 1_800_000_000
            for i in range(11):
                kimlik = f'fixture-kimlik-{i:04d}'
                yaris = self.post('yaris/basla', simdi, kimlik=kimlik, metinIdx=i % 2).get_json()
                sonuc = self.post('yaris/bitir', simdi + 180, kimlik=kimlik, id=yaris['id'],
                                  yazilan=' '.join(hedef.split()[:40 - i])).get_json()
                self.assertEqual(len(sonuc['ilk10']), 4 if i < 10 else 0)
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


if __name__ == '__main__':
    unittest.main()
