import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const denetimPath = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');

// Arşiv cevabından anlamca ayrışan mevzuat soruları. Türkçe/yazım sorularındaki
// örnek değiştirmeler bu listeye özellikle alınmadı.
const karantina = new Set([
  'eh-adl-00325', 'eh-adl-00398',
  'eh-adl-04793', 'eh-adl-04818', 'eh-adl-04906', 'eh-adl-06747', 'eh-adl-06835',
  'eh-adl-bam-uyap5-det-0088', 'eh-adl-bam-uyap5-det-0089',
  'eh-adl-00056', 'eh-adl-00063', 'eh-adl-00069', 'eh-adl-00659',
  'eh-adl-01666', 'eh-adl-01670', 'eh-adl-02076', 'eh-adl-02086', 'eh-adl-02250',
]);

const files = fs.readdirSync(dataDir)
  .filter((name) => /^gys-sorular-eh-.*\.json$/.test(name));

let karantinayaAlinan = 0;
let pasifNedeniEklenen = 0;
const arsivIds = new Set();
for (const file of files) {
  const fullPath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  let changed = false;

  for (const question of questions) {
    if (karantina.has(question.id)) {
      if (question.arsivSoruId) arsivIds.add(question.arsivSoruId);
      question.pasif = true;
      question.guven = Math.min(Number(question.guven) || 0, 70);
      question.pasifNeden = 'kaynak-cevap-anlam-denetimi-bekliyor';
      question.denetimDurumu = 'resmi-kaynakla-yeniden-dogrulanacak';
      karantinayaAlinan += 1;
      changed = true;
    } else if (question.pasif && !question.pasifNeden) {
      question.pasifNeden = Number(question.guven) < 85
        ? 'guven-esigi-altinda'
        : 'kaynak-ve-icerik-denetimi-bekliyor';
      pasifNedeniEklenen += 1;
      changed = true;
    }
  }

  if (changed) fs.writeFileSync(fullPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

const bulunamayan = [...karantina].filter((id) => !files.some((file) => {
  const rows = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
  return rows.some((row) => row.id === id);
}));

let denetimGuncellenen = 0;
if (fs.existsSync(denetimPath)) {
  const denetim = JSON.parse(fs.readFileSync(denetimPath, 'utf8'));
  for (const aday of denetim.adaylar || []) {
    if (!arsivIds.has(aday.id)) continue;
    aday.durum = 'kaynak-ve-icerik-denetimi-bekliyor';
    aday.sorunlar = [...new Set([...(aday.sorunlar || []), 'kaynak-cevap-anlam-denetimi'])];
    delete aday.aktifSoru;
    denetimGuncellenen += 1;
  }
  denetim.ozet.durumlar = (denetim.adaylar || []).reduce((acc, aday) => {
    acc[aday.durum] = (acc[aday.durum] || 0) + 1;
    return acc;
  }, {});
  fs.writeFileSync(denetimPath, `${JSON.stringify(denetim, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ karantinayaAlinan, pasifNedeniEklenen, denetimGuncellenen, bulunamayan }, null, 2));
if (bulunamayan.length) process.exitCode = 1;
