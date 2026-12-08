import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const hedef = path.join(root, 'src', 'data', 'gys-sorular-kamusinav-semantik.json');
const sorular = JSON.parse(fs.readFileSync(hedef, 'utf8'));

let degisen = 0;
for (const soru of sorular) {
  if (!soru.pasif || soru.pasifNeden !== 'semantik-cevap-dogrulamasi-bekliyor' || soru.guven > 70) {
    degisen += 1;
  }
  soru.pasif = true;
  soru.guven = Math.min(Number(soru.guven) || 0, 70);
  soru.pasifNeden = 'semantik-cevap-dogrulamasi-bekliyor';
  soru.denetimDurumu = 'dogru-cevap-ve-madde-baglami-yeniden-incelenecek';
}

fs.writeFileSync(hedef, `${JSON.stringify(sorular, null, 2)}\n`, 'utf8');
console.log(`[gys-semantik-karantina] ${sorular.length} kayıt pasif, ${degisen} kayıt güncellendi.`);
