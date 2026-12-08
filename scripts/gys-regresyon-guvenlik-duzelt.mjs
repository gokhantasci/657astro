import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const data = path.join(root, 'src', 'data');

const pasifKimlikler = new Set([
  'eh-adl-bam-uyap5-det-0062',
  'eh-adl-bam-uyap5-det-0064',
  'eh-adl-bam-uyap5-det-0069',
  'eh-adl-bam-uyap5-det-0071',
  'eh-adl-bam-uyap5-det-0075',
  'eh-adl-bam-uyap5-det-0077',
  'eh-adl-bim-uyap5-det-0036',
  'eh-adl-bim-uyap5-det-0039',
  'eh-adl-bim-uyap5-det-0044',
  'eh-adl-bim-uyap5-det-0045',
  'md-1232',
  'md-1234',
  'md-1236',
  'md-1238',
  'md-1240',
  'md-1242',
  'md-1246',
  'md-1250',
]);

let pasif = 0;
let secenek = 0;
for (const dosya of fs.readdirSync(data).filter((f) => /^gys-sorular.*\.json$/.test(f))) {
  const yol = path.join(data, dosya);
  const sorular = JSON.parse(fs.readFileSync(yol, 'utf8'));
  let degisti = false;
  for (const soru of sorular) {
    if (pasifKimlikler.has(soru.id)) {
      soru.pasif = true;
      soru.guven = Math.min(Number(soru.guven) || 0, 70);
      soru.pasifNeden = soru.id.startsWith('md-')
        ? 'konu-siniri-ve-kaynak-atfi-duzeltmesi-bekliyor'
        : 'mukerrer-soru-koku-yeniden-yazim-bekliyor';
      soru.denetimDurumu = 'yeniden-yazim-bekliyor';
      degisti = true;
      pasif += 1;
    }
    if (soru.id === 'eh-adl-06814' && soru.yanlis?.length === 3) {
      soru.yanlis.push('Geçici iş göremezlik');
      degisti = true;
      secenek += 1;
    }
  }
  if (degisti) fs.writeFileSync(yol, `${JSON.stringify(sorular, null, 2)}\n`, 'utf8');
}

console.log(`[gys-regresyon-guvenlik-duzelt] ${pasif} kayıt pasif, ${secenek} eksik çeldirici tamamlandı.`);
