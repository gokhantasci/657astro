import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = [
  'gys-sorular-eski-havuz-imported.json',
  'gys-sorular-eh-genelge.json',
];
const combinations = [
  'Yalnız I', 'Yalnız II', 'Yalnız III',
  'I ve II', 'I ve III', 'II ve III', 'I, II ve III',
];
const normalize = (value) => String(value || '')
  .toLocaleLowerCase('tr-TR')
  .replace(/\s+/gu, ' ')
  .trim();

let duzeltilen = 0;
const dosyalar = {};
for (const file of files) {
  const filePath = path.join(root, 'src', 'data', file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let fileCount = 0;
  for (const question of questions) {
    if (!question.pasif || !question.mevzuatAlintiKaynak || !Array.isArray(question.yanlis)) continue;
    const used = new Set([...(question.dogru || []), ...question.yanlis]
      .filter((option) => !/\b(?:hepsi|hiçbiri)\b/iu.test(String(option)))
      .map(normalize));
    question.yanlis = question.yanlis.map((option) => {
      if (!/\b(?:hepsi|hiçbiri)\b/iu.test(String(option))) return option;
      const replacement = combinations.find((candidate) => !used.has(normalize(candidate)));
      if (!replacement) return option;
      used.add(normalize(replacement));
      duzeltilen += 1;
      fileCount += 1;
      return replacement;
    });
  }
  if (fileCount) {
    fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
    dosyalar[file] = fileCount;
  }
}

console.log(JSON.stringify({ duzeltilen, dosyalar }, null, 2));
