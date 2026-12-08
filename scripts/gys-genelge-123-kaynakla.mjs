import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const filePath = path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json');
const source = JSON.parse(fs.readFileSync(path.join(root, 'public', 'dosyalar', 'gys-mevzuat', 'bigm-123.json'), 'utf8'));
const articles = new Map(source.maddeler.map((article) => [String(article.no), article]));
const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));

let incelenen = 0;
let kaynaklanan = 0;
let maddeBulunamadi = 0;
for (const question of questions) {
  if (!question.pasif || question.pasifNeden !== 'guven-esigi-altinda') continue;
  const context = `${question.arsivSoruId || ''}\n${question.soru || ''}\n${question.madde || ''}\n${question.aciklama || ''}`;
  if (!/(?:123\s*sayılı|GEN123_|123\s*s\.\s*Genelge)/iu.test(context) || /124/iu.test(context)) continue;
  incelenen += 1;
  const number = question.madde?.match(/(?:m\.|madde|genelge\s*[—-]?\s*)(\d{1,2})\b/iu)?.[1]
    || question.aciklama?.match(/123[^\n]*?[—-]\s*(\d{1,2})\b/iu)?.[1];
  const article = number && articles.get(number);
  if (!article) {
    maddeBulunamadi += 1;
    continue;
  }
  question.madde = `123 sayılı Genelge eki Talimat, hüküm ${number}`;
  question.maddeler = [{ kanun: 'bigm', madde: number }];
  question.kaynak = source.mevzuatUrl;
  question.mevzuatUrl = source.mevzuatUrl;
  question.mevzuatAlinti = article.fikralar.join('\n');
  question.mevzuatAlintiKaynak = 'public/dosyalar/gys-mevzuat/bigm-123.json';
  question.mevzuatAlintiSurum = source.surum;
  question.kaynakTuru = 'arsiv-uyarlama-resmi-genelge';
  kaynaklanan += 1;
}

fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ incelenen, kaynaklanan, maddeBulunamadi }, null, 2));
