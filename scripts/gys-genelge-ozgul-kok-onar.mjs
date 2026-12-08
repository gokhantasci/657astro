import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const pendingIds = new Set((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^adalet_genelge_/u.test(item.konu))
  .map((item) => item.id));
const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular-eh-.*\.json$/u.test(name));

let duzeltilen = 0;
const dosyalar = {};
for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    if (!question.pasif
      || !pendingIds.has(question.arsivSoruId)
      || !question.mevzuatAlinti) continue;
    let rewritten = false;
    if (/aşağıdaki ifadelerden hangisi\s+__yanlıştır\?__/iu.test(question.soru)) {
      const heading = String(question.aciklama || '').match(/(?:Talimatı|Genelgesi)\s*[—-]\s*[^\n(]*\(([^)]+)\)/iu)?.[1]?.trim();
      if (!heading || heading.length < 3 || heading.length > 120) continue;
      const replacement = `${heading[0].toLocaleLowerCase('tr-TR')}${heading.slice(1)} konusunda aşağıdaki ifadelerden hangisi __yanlıştır?__`;
      question.soru = question.soru.replace(/aşağıdaki ifadelerden hangisi\s+__yanlıştır\?__/iu, replacement);
      rewritten = true;
    } else if (/aşağıdaki\s+[^?]*eşleştirmelerinden hangisi doğrudur\?/iu.test(question.soru)) {
      const labels = String(question.dogru?.[0] || '').split(/\s*\/\s*/u)
        .map((part) => part.split(':')[0]?.trim())
        .filter((label) => label && label.length >= 3 && label.length <= 90);
      if (!labels.length) continue;
      const subject = labels.join(' ile ');
      const replacement = `${subject[0].toLocaleLowerCase('tr-TR')}${subject.slice(1)} bakımından aşağıdaki eşleştirmelerden hangisi doğrudur?`;
      question.soru = question.soru.replace(/aşağıdaki\s+[^?]*eşleştirmelerinden hangisi doğrudur\?/iu, replacement);
      rewritten = true;
    }
    if (!rewritten) continue;
    if (question.pasifNeden === 'sistemde-tekrar') {
      question.pasifNeden = 'guven-esigi-altinda';
      delete question.denetimDurumu;
    }
    duzeltilen += 1;
    dosyalar[file] = (dosyalar[file] || 0) + 1;
    changed = true;
  }
  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ duzeltilen, dosyalar }, null, 2));
