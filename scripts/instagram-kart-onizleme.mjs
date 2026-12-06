// Haber kartı şablonunun tüm temalarını örnek metinle üretir; hiçbir şey göndermez.
//   node scripts/instagram-kart-onizleme.mjs <cikti-klasoru>
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { arkaSvg, kartSvg, TEMALAR, kapakHazirla, KAPAK } from './instagram-kart-sablon.mjs';

const cikti = process.argv[2] || 'local-inceleme/ig-kart-onizleme';
mkdirSync(cikti, { recursive: true });
const ornekler = [
  { title: '2026 CTE Sözleşmeli Personel Alımı Sonuçları: İl ve Komisyon Bazında Durum Tablosu', description: "Ceza ve Tevkifevleri Genel Müdürlüğünün 5.766 pozisyonluk alımında 117 komisyonun 116'sında sonuç duyurusu tespit edildi.", kategori: ['Personel', 'Haberler'], date: '2026-12-06' },
  { title: 'HSK duyurdu', description: 'Kısa açıklama.', kategori: ['Haberler'], date: '2026-12-06' },
];
const kapak = process.argv[3];   // isteğe bağlı: kapak görseli yolu
for (let ti = 0; ti < TEMALAR.length; ti++) for (let oi = 0; oi < ornekler.length; oi++) for (const kapakVar of kapak && oi === 0 ? [true, false] : [false]) {
  const t = TEMALAR[ti], h = ornekler[oi];
  const kat = [{ input: Buffer.from(arkaSvg(t, kapakVar)), top: 0, left: 0 }];
  if (kapakVar) kat.push({ input: await kapakHazirla(sharp, kapak), top: KAPAK.y, left: KAPAK.x });
  kat.push({ input: Buffer.from(kartSvg(h, kapakVar, t)), top: 0, left: 0 });
  await sharp({ create: { width: 1080, height: 1350, channels: 3, background: t.zemin1 } }).composite(kat).jpeg({ quality: 88 }).toFile(`${cikti}/${ti}-${t.ad}-o${oi}-${kapakVar ? 'kapakli' : 'kapaksiz'}.jpg`);
}
console.log('Önizlemeler:', cikti);
