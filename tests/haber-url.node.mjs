import test from 'node:test';
import assert from 'node:assert/strict';
import { ayristir, BBK_KURULLARI, KAYNAKLAR } from '../scripts/haberler.mjs';

const hsk = { ad: 'HSK', url: 'https://hsk.gov.tr/Arsiv/tumu', ayristirici: 'hsk' };
const sayfa = h => `<div class=arsivlist>${h.map(([t, d, u]) => `<a href="${u}"><div class=baslik>${t}</div><span>${d}</span></a>`).join('')}</div>`;

test('HSK "//Eklentiler/…" ekleri sunucu adı sayılmaz, hsk.gov.tr altına bağlanır', () => {
  const r = ayristir(sayfa([['Karar', '03.12.2026', '//Eklentiler/03122026-2331pdf.pdf'], ['Duyuru', '04.12.2026', '/duyuru-x']]), hsk);
  assert.equal(r[0].url, 'https://hsk.gov.tr/Eklentiler/03122026-2331pdf.pdf');
  assert.equal(r[1].url, 'https://hsk.gov.tr/duyuru-x');
});

test('noktalı sunucu adı olan protokol-bağıl bağlantılar değişmez', () => {
  const r = ayristir(sayfa([['Dış', '03.12.2026', '//cdn.ornek.gov.tr/a.pdf']]), hsk);
  assert.equal(r[0].url, 'https://cdn.ornek.gov.tr/a.pdf');
});

test('18 bilirkişilik bölge kurulunun tamamı BBK kaynağı olarak tanımlıdır', () => {
  const kaynaklar = KAYNAKLAR.filter(k => k.ad === 'BBK');
  assert.equal(BBK_KURULLARI.length, 18);
  assert.equal(kaynaklar.length, 18);
  assert.ok(kaynaklar.every(k => k.kurum.endsWith(' Bilirkişilik Bölge Kurulu')));
  assert.ok(kaynaklar.every(k => /^https:\/\/[a-z]+bbk\.adalet\.gov\.tr\/Arsiv\/duyuru$/.test(k.url)));
});

test('BBK duyurusu kurul adıyla kaydedilir', () => {
  const bbk = KAYNAKLAR.find(k => k.kurum === 'Sakarya Bilirkişilik Bölge Kurulu');
  const [r] = ayristir(sayfa([['2026 yılı bilirkişi listesi', '06.11.2026', '/liste']]), bbk);
  assert.equal(r.source, 'BBK');
  assert.equal(r.institution, 'Sakarya Bilirkişilik Bölge Kurulu');
  assert.equal(r.url, 'https://sakaryabbk.adalet.gov.tr/liste');
});
