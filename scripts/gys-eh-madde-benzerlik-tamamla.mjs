import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const sourceBySection = new Map([
  ['ortak:5442-il-idaresi', '5442'],
  ['657:temel', '657'],
  ['6100:usul', '6100'],
  ['7201:genel', '7201'],
  ['5271:yazi-isleri-kapsam', '5271'],
  ['3071:dilekce', '3071'],
]);

const tokenSet = (value) => new Set(String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .split(' ')
  .filter((word) => word.length >= 4));
const cosine = (left, right) => {
  const overlap = [...left].filter((word) => right.has(word)).length;
  return overlap / Math.sqrt(Math.max(1, left.size * right.size));
};

const sourceCache = new Map();
const loadSource = (code) => {
  if (!sourceCache.has(code)) {
    sourceCache.set(code, JSON.parse(fs.readFileSync(path.join(sourceDir, `${code}.json`), 'utf8')));
  }
  return sourceCache.get(code);
};

const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular-eh-.*\.json$/.test(name));
let incelenen = 0;
let tamamlanan = 0;
const bolumler = {};

for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    const code = sourceBySection.get(question.bolum);
    if (!code || !question.pasif || question.pasifNeden !== 'guven-esigi-altinda' || question.mevzuatAlinti) continue;
    incelenen += 1;
    const source = loadSource(code);
    const query = tokenSet(`${question.soru}\n${(question.dogru || []).join(' ')}\n${question.aciklama || ''}`);
    const ranked = source.maddeler
      .filter((article) => !String(article.no).startsWith('Geçici'))
      .map((article) => {
        const paragraphs = (article.fikralar || []).map((text) => ({ text: String(text), score: cosine(query, tokenSet(text)) }));
        const score = Math.max(0, ...paragraphs.map((item) => item.score));
        return { article, paragraphs, score };
      })
      .sort((a, b) => b.score - a.score);
    const best = ranked[0];
    const margin = best.score - (ranked[1]?.score || 0);
    if (best.score < 0.35 || margin < 0.15) continue;

    const selected = best.paragraphs
      .filter((item) => item.score >= Math.max(0.18, best.score * 0.55))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.text);
    const header = String(best.article.fikralar?.[0] || '').trim();
    question.mevzuatAlinti = [...new Set([header, ...selected].filter(Boolean))].join('\n').slice(0, 3000);
    question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/${code}.json`;
    question.mevzuatAlintiSurum = source.surum;
    question.maddeEslemeYontemi = 'resmi-metin-paragraf-benzerligi';
    question.maddeEslemeSkoru = Number(best.score.toFixed(3));
    question.maddeEslemeFarki = Number(margin.toFixed(3));
    question.madde = `${code} m. ${best.article.no}`;
    question.maddeler = [{ kanun: code, madde: String(best.article.no) }];
    question.kaynak = source.mevzuatUrl;
    question.mevzuatUrl = source.mevzuatUrl;
    tamamlanan += 1;
    bolumler[question.bolum] = (bolumler[question.bolum] || 0) + 1;
    changed = true;
  }
  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ incelenen, tamamlanan, bolumler }, null, 2));
