import tempfile
import unittest
from pathlib import Path

from app import create_app

ORIGIN = 'http://127.0.0.1:4322'


class KayipSayfaTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        app = create_app(dict(TESTING=True, LOCAL=True, SECRET_KEY='test-fixture',
                              DATABASE=str(Path(temp.name) / 'k.sqlite3'), ORIGINS=[ORIGIN]))
        self.client = app.test_client()

    def bildir(self, yol, kaynak='', origin=ORIGIN):
        return self.client.post('/api/kayip-sayfa', json={'yol': yol, 'kaynak': kaynak},
                                headers={'Origin': origin}).status_code

    def test_report_groups_paths_and_drops_personal_parts(self):
        self.assertEqual(self.bildir('/eski-sayfa/?tc=12345678901', ORIGIN + '/yazilar/?q=x'), 204)
        self.assertEqual(self.bildir('/eski-sayfa/', 'https://www.google.com/search?q=gizli'), 204)
        self.assertEqual(self.bildir('/ara/kisi@ornek.com/12345678901'), 204)
        sayfa = self.client.get('/kayip-sayfalar').get_data(as_text=True)
        self.assertIn('<td>/eski-sayfa/</td><td>2</td>', sayfa)
        self.assertIn('/yazilar/ (1)', sayfa)
        self.assertIn('www.google.com (1)', sayfa)
        self.assertIn('/ara/…/…', sayfa)
        for gizli in ('gizli', '12345678901', 'kisi@'):
            self.assertNotIn(gizli, sayfa)

    def test_foreign_origin_and_bad_path_are_rejected(self):
        self.assertEqual(self.bildir('/x', origin='https://example.invalid'), 403)
        self.assertEqual(self.bildir('https://example.invalid/x'), 400)


if __name__ == '__main__':
    unittest.main()
