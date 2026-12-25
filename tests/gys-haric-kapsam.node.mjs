// Üst düğümde hariç tutulan soru, aynı bölümü taşıyan alt konu seçilince de gelmemeli.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const veri = new URL('../src/data/', import.meta.url);
const oku = (ad) => JSON.parse(readFileSync(new URL(ad, veri), 'utf8'));
const dugumler = [];
(function gez(d) {
  if (Array.isArray(d)) return d.forEach(gez);
  if (!d || typeof d !== 'object') return;
  if (d.id) dugumler.push(d);
  Object.values(d).forEach(gez);
})(oku('gys-agac.json'));
const altlar = (d) => (d.cocuklar ?? []).flatMap((c) => [c, ...altlar(c)]);

test('haricSinavIdleri alt düğümleri de kapsar', () => {
  const eksik = [];
  for (const dosya of readdirSync(veri).filter((a) => /^gys-sorular.*\.json$/.test(a))) {
    const icerik = oku(dosya);
    for (const s of Array.isArray(icerik) ? icerik : icerik.sorular ?? []) {
      for (const haric of s.haricSinavIdleri ?? []) {
        for (const d of dugumler.filter((x) => x.id === haric).flatMap(altlar)) {
          if ([d, ...altlar(d)].some((x) => x.bolumler?.includes(s.bolum)) && !s.haricSinavIdleri.includes(d.id)) eksik.push(`${s.id} → ${d.id}`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(eksik)], []);
});
