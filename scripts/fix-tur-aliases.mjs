import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join('src', 'data');
let total = 0;

for (const f of fs.readdirSync(DATA_DIR).filter(f => /^gys-sorular.*\.json$/.test(f))) {
  const p = path.join(DATA_DIR, f);
  const questions = JSON.parse(fs.readFileSync(p, 'utf8'));
  let changed = false;
  for (const question of questions) {
    if (['calisma-uyarlanmis', 'arsivden-uyarlanmis', 'cikmis-uyarlanmis'].includes(question.tur)) {
      question.tur = 'cikmis-benzeri';
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(p, JSON.stringify(questions, null, 2) + '\n', 'utf8');
    total++;
    console.log('fixed:', f);
  }
}
console.log('total fixed:', total);
