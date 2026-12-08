import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const index = JSON.parse(fs.readFileSync(path.join(sourceDir, 'dizin.json'), 'utf8'));

const aliases = new Map([
  ['anayasa', '2709'],
  ['1cbk', '1-cbk'],
  ['1-cbk', '1-cbk'],
  ['tebligat', '7201'],
  ['yazi-isleri-adli', 'adli-yazi'],
  ['yazi-isleri-idari', 'idari-yazi'],
  ['5176', '5176-kanun'],
]);

const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const tokens = (value) => [...new Set(normalize(value).split(' ').filter((word) => word.length >= 4))];
const coverage = (needle, haystack) => {
  const wanted = tokens(needle);
  if (!wanted.length) return 1;
  const text = normalize(haystack);
  return wanted.filter((word) => text.includes(word.slice(0, Math.max(4, word.length - 2)))).length / wanted.length;
};

const sourceCache = new Map();
const sourceCode = (question, ref) => {
  const raw = String(ref?.kanun || question.kanun || '').trim();
  if (aliases.has(raw)) return aliases.get(raw);
  if (question.bolum?.startsWith('adli:yazi-isleri')) return 'adli-yazi';
  if (question.bolum?.startsWith('idari:yazi-isleri')) return 'idari-yazi';
  return raw;
};
const loadSource = (code) => {
  if (sourceCache.has(code)) return sourceCache.get(code);
  const file = path.join(sourceDir, `${code}.json`);
  const source = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  sourceCache.set(code, source);
  return source;
};

const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular-eh-.*\.json$/u.test(name));
let incelenen = 0;
let iyilestirilen = 0;
let kaynakYok = 0;
let maddeYok = 0;
let mulga = 0;
const kaynaklar = {};

for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;

  for (const question of questions) {
    if (!question.pasif || question.pasifNeden !== 'guven-esigi-altinda' || !question.maddeler?.length || !question.dogru?.length) continue;
    incelenen += 1;
    const selected = [];
    let selectedSource = null;
    let selectedCode = '';

    for (const ref of question.maddeler) {
      const code = sourceCode(question, ref);
      const source = loadSource(code);
      if (!source) {
        kaynakYok += 1;
        continue;
      }
      const articleNo = String(ref.madde || '').match(/^\d+/u)?.[0];
      const article = source.maddeler?.find((item) => String(item.no).match(/^\d+/u)?.[0] === articleNo);
      if (!article) {
        maddeYok += 1;
        continue;
      }
      const fullArticle = (article.fikralar || []).join('\n');
      if (/\b(?:mülga|iptal)\b/iu.test(fullArticle)) {
        mulga += 1;
        continue;
      }
      const query = `${question.soru}\n${question.dogru.join(' ')}\n${question.aciklama || ''}`;
      const ranked = (article.fikralar || []).map((text, paragraphIndex) => ({
        text: String(text).trim(),
        paragraphIndex,
        answerCoverage: Math.max(...question.dogru.map((answer) => coverage(answer, text))),
        queryCoverage: coverage(query, text),
      })).filter((item) => item.text)
        .sort((left, right) => right.answerCoverage - left.answerCoverage
          || right.queryCoverage - left.queryCoverage
          || left.paragraphIndex - right.paragraphIndex)
        .slice(0, 4)
        .sort((left, right) => left.paragraphIndex - right.paragraphIndex);
      if (!ranked.length) continue;
      const header = String(article.fikralar?.[0] || '').trim();
      selected.push(header, ...ranked.map((item) => item.text));
      selectedSource = source;
      selectedCode = code;
    }

    if (!selected.length || !selectedSource) continue;
    const newQuote = [...new Set(selected.filter(Boolean))].join('\n').slice(0, 5000);
    const oldCoverage = Math.max(...question.dogru.map((answer) => coverage(answer, question.mevzuatAlinti || '')));
    const newCoverage = Math.max(...question.dogru.map((answer) => coverage(answer, newQuote)));
    if (newCoverage < 0.35 || newCoverage <= oldCoverage + 0.05) continue;

    question.mevzuatAlinti = newQuote;
    question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/${selectedCode}.json`;
    question.mevzuatAlintiSurum = index.guncelleme || selectedSource.surum;
    question.mevzuatUrl = selectedSource.mevzuatUrl || question.mevzuatUrl || question.kaynak;
    question.kaynak = question.mevzuatUrl || question.kaynak;
    question.alintiKapsamEski = Number(oldCoverage.toFixed(3));
    question.alintiKapsamYeni = Number(newCoverage.toFixed(3));
    question.alintiOnarimYontemi = 'resmi-madde-dogru-cevap-fikra-eslesmesi';
    kaynaklar[selectedCode] = (kaynaklar[selectedCode] || 0) + 1;
    iyilestirilen += 1;
    changed = true;
  }

  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ incelenen, iyilestirilen, kaynakYok, maddeYok, mulga, kaynaklar }, null, 2));
