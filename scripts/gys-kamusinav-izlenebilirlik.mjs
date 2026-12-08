import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourcePath = 'D:/Eski Soru Havuzu/kamusinav_sorular.txt';
const normalize = (value) => String(value || '')
  .normalize('NFKC')
  .toLocaleLowerCase('tr-TR')
  .replace(/<[^>]+>/g, ' ')
  .replace(/[^a-z0-9çğıöşü]+/giu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const rows = fs.readFileSync(sourcePath, 'utf8').split(/={20,}/u).map((block) => {
  const id = block.match(/SORU ID:\s*(\d+)/u)?.[1];
  const lines = block.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  const idIndex = lines.findIndex((line) => /SORU ID:/u.test(line));
  return id && idIndex >= 0 ? { id, soru: lines[idIndex + 1] || '' } : null;
}).filter(Boolean);

const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular.*\.json$/.test(name)).sort();
const questionsByStem = new Map();
const fileData = new Map();
for (const file of files) {
  const questions = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
  fileData.set(file, questions);
  questions.forEach((question, index) => {
    if (question.pasif) return;
    const stem = normalize(question.soru);
    if (!questionsByStem.has(stem)) questionsByStem.set(stem, []);
    questionsByStem.get(stem).push({ file, index, question });
  });
}

let baglananKimlik = 0;
let baglananSoru = 0;
let belirsiz = 0;
const changedFiles = new Set();
const grouped = Map.groupBy(rows, (row) => normalize(row.soru));
for (const [stem, sourceRows] of grouped) {
  const targets = questionsByStem.get(stem) || [];
  if (!targets.length) continue;
  if (targets.length !== 1) {
    belirsiz += sourceRows.length;
    continue;
  }
  const target = targets[0];
  const existing = new Set((target.question.kaynakSoruIds || []).map(String));
  if (/^\d+$/u.test(String(target.question.kaynakSoruId || ''))) existing.add(String(target.question.kaynakSoruId));
  const before = existing.size;
  for (const row of sourceRows) existing.add(row.id);
  target.question.kaynakSoruIds = [...existing].sort((a, b) => Number(a) - Number(b));
  target.question.kaynakHavuzlari = [...new Set([...(target.question.kaynakHavuzlari || []), 'kamusinav_sorular.txt'])];
  baglananKimlik += existing.size - before;
  baglananSoru += 1;
  changedFiles.add(target.file);
}

for (const file of changedFiles) {
  fs.writeFileSync(path.join(dataDir, file), `${JSON.stringify(fileData.get(file), null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ baglananKimlik, baglananSoru, belirsiz, degisenDosya: changedFiles.size }, null, 2));
