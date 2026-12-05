import test from 'node:test';
import assert from 'node:assert/strict';
import { ayristir } from '../scripts/haberler.mjs';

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
