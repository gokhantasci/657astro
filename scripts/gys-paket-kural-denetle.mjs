import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dosya = process.argv[2];
if (!dosya) throw new Error('Kullanım: node scripts/gys-paket-kural-denetle.mjs <src/data içindeki dosya>');
const tamYol = path.join(root, 'src', 'data', path.basename(dosya));
const sorular = JSON.parse(fs.readFileSync(tamYol, 'utf8'));
const { denetle } = await import(`file://${path.join(root, 'local-inceleme', 'kurallar.mjs')}`);
const dagilim = {};
const kurallar = {};
const sorunlu = [];
for (const soru of sorular) {
  const sonuc = denetle({ ...soru, havuz: 'gys' }, { soruSayac: new Map() });
  dagilim[sonuc.guven] = (dagilim[sonuc.guven] || 0) + 1;
  for (const bulgu of sonuc.bulgular) kurallar[`${bulgu.seviye}:${bulgu.kural}`] = (kurallar[`${bulgu.seviye}:${bulgu.kural}`] || 0) + 1;
  if (sonuc.guven < 85 || sonuc.bulgular.some((b) => b.seviye === 'hata')) sorunlu.push({ id: soru.id, guven: sonuc.guven, bulgular: sonuc.bulgular });
}
console.log(JSON.stringify({ dosya: path.basename(dosya), toplam: sorular.length, dagilim, kurallar, sorunlu }, null, 2));
if (sorunlu.length) process.exitCode = 1;
