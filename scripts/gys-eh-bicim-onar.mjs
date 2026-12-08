import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular-eh-.*\.json$/.test(name));

let soruIsareti = 0;
let boslukIsareti = 0;
let aciklamaBasligi = 0;
for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;

  for (const question of questions) {
    const oldExplanation = String(question.aciklama || '');
    const newExplanation = oldExplanation
      .replace(/\s*(Hükmün özü:)/gu, '\n$1')
      .replace(/\s*(Neden doğru:)/gu, '\n$1')
      .replace(/\s*(Nerede karışır:)/gu, '\n$1')
      .replace(/\s*(Aklında kalsın:)/gu, '\n$1')
      .replace(/^\s+|\s+$/g, '')
      .replace(/\n{3,}/g, '\n\n');
    if (newExplanation !== oldExplanation) {
      question.aciklama = newExplanation;
      aciklamaBasligi += 1;
      changed = true;
    }

    if (!question.pasif || question.pasifNeden !== 'guven-esigi-altinda') continue;
    const oldStem = String(question.soru || '');
    const fixedBlank = oldStem
      .replace(/\[_{2,}\]/g, '- - - -')
      .replace(/_{3,}/g, '- - - -');
    if (fixedBlank !== oldStem) {
      question.soru = fixedBlank;
      boslukIsareti += 1;
      changed = true;
    }
    const stem = String(question.soru || '').trim();
    if (stem && !/[?]\s*(?:\*\*|__)?\s*$/u.test(stem)
      && !/(getirilmelidir|yazılmalıdır|tamamlanmalıdır)\s*$/iu.test(stem)) {
      question.soru = `${stem.replace(/[.;:]\s*$/u, '')}?`;
      soruIsareti += 1;
      changed = true;
    }
  }

  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ soruIsareti, boslukIsareti, aciklamaBasligi }, null, 2));
