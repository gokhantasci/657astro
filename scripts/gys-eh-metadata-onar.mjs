import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular-eh-.*\.json$/.test(name));

let maddeTamamlanan = 0;
let urlTamamlanan = 0;
for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;

  for (const question of questions) {
    if (!question.pasif || question.pasifNeden !== 'guven-esigi-altinda') continue;
    if (!String(question.madde || '').trim() && question.maddeler?.[0]?.madde) {
      const refs = question.maddeler
        .filter((item) => item?.madde)
        .map((item) => `${item.kanun || question.kanun} m. ${item.madde}${item.fikra ? `/${item.fikra}` : ''}`);
      question.madde = refs.join('; ');
      maddeTamamlanan += 1;
      changed = true;
    }
    if (!String(question.mevzuatUrl || '').trim()
      && /(?:mevzuat\.gov\.tr|adalet\.gov\.tr)/i.test(String(question.kaynak || ''))) {
      question.mevzuatUrl = question.kaynak;
      urlTamamlanan += 1;
      changed = true;
    }
  }

  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ maddeTamamlanan, urlTamamlanan }, null, 2));
