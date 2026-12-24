// Bir sınav metninin başka sınavlarda da sorulup sorulmadığını bulur → src/data/onparmak-tekrar.json
// Aynı metin sayılma ölçüsü: art arda dört kelimelik dizilerin en az %90'ı ortak ve uzunluklar yakın (küçük yazım düzeltmeleri ayrı metin saymaz).
import { readFileSync, writeFileSync } from 'node:fs';

const veri = JSON.parse(readFileSync(new URL('../public/veri/klavye-metinleri.json', import.meta.url), 'utf8'));
const SINAV = new Set(['PGM', 'CTE', 'HSK']);
const kelimeler = (m) => m.toLocaleLowerCase('tr-TR').match(/[\p{L}\p{N}]+/gu) ?? [];
const dizi = veri.metinler.map((m) => {
  const w = kelimeler(m);
  return { n: w.length, s: new Set(w.slice(3).map((_, i) => w.slice(i, i + 4).join(' '))) };
});
const kok = veri.metinler.map((_, i) => i);
const bul = (i) => (kok[i] === i ? i : (kok[i] = bul(kok[i])));
const indeks = new Map();
dizi.forEach(({ s }, i) => s.forEach((h) => indeks.set(h, [...(indeks.get(h) ?? []), i])));
dizi.forEach(({ n, s }, i) => {
  const ortak = new Map();
  s.forEach((h) => indeks.get(h).forEach((j) => j > i && ortak.set(j, (ortak.get(j) ?? 0) + 1)));
  ortak.forEach((k, j) => {
    const kucuk = Math.min(s.size, dizi[j].s.size);
    if (k / kucuk >= 0.9 && Math.min(n, dizi[j].n) / Math.max(n, dizi[j].n) >= 0.85) kok[bul(j)] = bul(i);
  });
});

const sinavGruplari = veri.gruplar.filter((g) => SINAV.has(g.kurum)).sort((a, b) => b.tarih.localeCompare(a.tarih));
const kumeler = new Map();
for (const g of sinavGruplari)
  g.ogeler.forEach((o, i) => {
    const k = bul(o.t);
    const l = kumeler.get(k) ?? [];
    if (!l.some(([id]) => id === g.id)) l.push([g.id, i + 1]);
    kumeler.set(k, l);
  });
const tekrar = [...kumeler.values()].filter((l) => l.length > 1).sort((a, b) => b.length - a.length);
const cikti = { tekilSinavMetni: kumeler.size, kumeler: tekrar };
writeFileSync(new URL('../src/data/onparmak-tekrar.json', import.meta.url), JSON.stringify(cikti) + '\n');
console.log(`[klavye-tekrar] ${kumeler.size} tekil sınav metninin ${tekrar.length} tanesi birden fazla sınavda.`);
for (const g of sinavGruplari) console.log(g.id, g.ogeler.length, tekrar.filter((l) => l.some(([id]) => id === g.id)).length);
