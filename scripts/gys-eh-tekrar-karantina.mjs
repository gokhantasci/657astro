import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const denetimPath = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');
const normalize = (value) => String(value || '')
  .toLocaleLowerCase('tr-TR')
  // Arşiv üretimindeki "varyant 2/3/..." eki aynı soru kökünü yapay olarak
  // farklı göstermemelidir. İçerik aynıysa yalnız ilk kayıt aktif kalır.
  .replace(/\bvaryant\s+\d+\b/giu, ' ')
  .replace(/[.,;:!?()"'’“”–—-]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const files = fs.readdirSync(dataDir)
  .filter((name) => /^gys-sorular.*\.json$/.test(name))
  .sort();
const ehFiles = files.filter((name) => name.startsWith('gys-sorular-eh-'));
const importedFile = 'gys-sorular-eski-havuz-imported.json';
const seen = new Map();

for (const file of files.filter((name) => !name.startsWith('gys-sorular-eh-') && name !== importedFile)) {
  for (const question of JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'))) {
    if (!question.pasif) seen.set(normalize(question.soru), question.id);
  }
}

const duplicateArchiveIds = new Set();
let pasiflestirilen = 0;
if (files.includes(importedFile)) {
  const filePath = path.join(dataDir, importedFile);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    if (question.pasif) continue;
    const stem = normalize(question.soru);
    const previousId = seen.get(stem);
    if (!previousId) {
      seen.set(stem, question.id);
      continue;
    }
    question.pasif = true;
    question.guven = Math.min(Number(question.guven) || 0, 70);
    question.pasifNeden = 'sistemde-tekrar';
    question.denetimDurumu = `ayni-kok:${previousId}`;
    pasiflestirilen += 1;
    changed = true;
  }
  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

for (const file of ehFiles) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    if (question.pasif) continue;
    const stem = normalize(question.soru);
    const previousId = seen.get(stem);
    if (!previousId || (question.tur === 'cikmis' && String(previousId).startsWith('cikmis-'))) {
      seen.set(stem, question.id);
      continue;
    }
    question.pasif = true;
    question.guven = Math.min(Number(question.guven) || 0, 70);
    question.pasifNeden = 'sistemde-tekrar';
    question.denetimDurumu = `ayni-kok:${previousId}`;
    if (question.arsivSoruId) duplicateArchiveIds.add(question.arsivSoruId);
    pasiflestirilen += 1;
    changed = true;
  }
  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

let denetimGuncellenen = 0;
if (fs.existsSync(denetimPath)) {
  const denetim = JSON.parse(fs.readFileSync(denetimPath, 'utf8'));
  for (const item of denetim.adaylar || []) {
    if (!duplicateArchiveIds.has(item.id)) continue;
    item.durum = 'sistemde-tekrar';
    item.sorunlar = [...new Set([...(item.sorunlar || []), 'ayni-soru-koku'])];
    delete item.aktifSoru;
    denetimGuncellenen += 1;
  }
  denetim.ozet.durumlar = (denetim.adaylar || []).reduce((acc, item) => {
    acc[item.durum] = (acc[item.durum] || 0) + 1;
    return acc;
  }, {});
  fs.writeFileSync(denetimPath, `${JSON.stringify(denetim, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ pasiflestirilen, denetimGuncellenen }, null, 2));
