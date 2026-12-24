import test from 'node:test';
import assert from 'node:assert/strict';
import { haberTemizle, yedekSorunu } from '../scripts/duyuru-yedegi-al.mjs';

const simdi = Date.parse('2026-12-25T01:00:00Z');
const kur = (t, n = 10, basarili = true) => ({
  haberler: Array(n).fill({}), 'personel-kaynaklari': { kontrolTarihi: t, dizinler: [1, 2, 3] },
  'haber-akisi': { kontrolTarihi: t, haberler: Array(n).fill({}), kaynaklar: ['a', 'b'].map(x => ({ url: `https://${x}.tr/`, basarili })) },
  'duyuru-ozeti': { kontrolTarihi: t, haberler: [] },
});
const eski = kur('2026-12-23T10:00:00Z');
const T = '2026-12-25T00:50:00Z';

test('güncel ve tam sunucu kopyası kabul edilir', () => assert.equal(yedekSorunu(kur(T), eski, simdi), null));
test('eski, eksik, uyumsuz ve başarısız kopya yazılmaz', () => {
  assert.match(yedekSorunu(kur('2026-12-24T20:00:00Z'), eski, simdi), /güncel değil/);
  assert.match(yedekSorunu(kur('bozuk'), eski, simdi), /güncel değil/);
  assert.match(yedekSorunu(kur(T, 5), eski, simdi), /liste eksik/);
  assert.match(yedekSorunu(kur(T, 10, false), eski, simdi), /kaynak başarısı/);
  assert.match(yedekSorunu(kur(T), kur('2026-12-25T00:55:00Z'), simdi), /daha yeni/);
  assert.match(yedekSorunu({ ...kur(T), 'personel-kaynaklari': { kontrolTarihi: T, dizinler: [1] } }, eski, simdi), /kurum listesi/);
  assert.match(yedekSorunu({ ...kur(T), 'duyuru-ozeti': { kontrolTarihi: '2026-12-25T00:40:00Z', haberler: [] } }, eski, simdi), /ayrı turlardan/);
  assert.match(yedekSorunu({}, eski, simdi), /alanlar/);
});
test('haber kaydı: bilinmeyen alan düşer, güvensiz adres ve resmî olmayan personel bağlantısı reddedilir', () => {
  const h = { source: 'Personel', title: 'Duyuru', date: '2026-12-24', url: 'https://corum.adalet.gov.tr/a', personel: true, tags: ['x'] };
  assert.deepEqual(haberTemizle({ ...h, onclick: 'x' }), h);
  for (const kotu of [{ url: 'javascript:alert(1)' }, { url: 'https://adalet.gov.tr.ornek.com/a' }, { media: 'data:text/html,x' }, { title: 5 }, { date: 'dün' }])
    assert.throws(() => haberTemizle({ ...h, ...kotu }));
});
