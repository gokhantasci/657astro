import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataFile = path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const masterFile = 'D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json';
const masterById = new Map(JSON.parse(fs.readFileSync(masterFile, 'utf8')).questions.map((question) => [question.id, question]));
const configs = new Map(['125', '145', '150'].map((code) => {
  const source = JSON.parse(fs.readFileSync(path.join(sourceDir, `bigm-${code}.json`), 'utf8'));
  return [code, { source, articles: new Map(source.maddeler.map((article) => [String(article.no), article])) }];
}));

const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[ıİ]/g, 'i')
  .replace(/[şŞ]/g, 's')
  .replace(/[ğĞ]/g, 'g')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const tokens = (value) => new Set(normalize(value).split(' ').filter((word) => word.length >= 4));
const cosine = (left, right) => [...left].filter((word) => right.has(word)).length
  / Math.sqrt(Math.max(1, left.size * right.size));
const coverage = (needle, haystack) => {
  if (!needle.size) return 1;
  return [...needle].filter((word) => haystack.has(word)).length / needle.size;
};
const map150 = (sourceArticle) => {
  const value = String(sourceArticle || '').toLocaleLowerCase('tr-TR');
  if (/segbis amacı/u.test(value)) return 'A';
  if (/amaç ve gerekçe/u.test(value)) return 'B';
  if (/ihtiyari|zorunlu/u.test(value)) return '1';
  if (/istinabe/u.test(value)) return '2';
  if (/yakalama süreci|24 saat/u.test(value)) return '3';
  if (/farklı yargı çevresi|karar aktarımı/u.test(value)) return '4';
  if (/kimlik tespiti|dinlemede hazır bulunma/u.test(value)) return '5';
  if (/hazır bulunacak görevli|tutanak aktarımı|tutanak imzası|tutanak içeriği|tutanak saklama|üst yazı/u.test(value)) return '6';
  if (/imza akışı/u.test(value)) return '7';
  if (/kanun yolu|kayıt saklama/u.test(value)) return '8';
  if (/sistem işletimi/u.test(value)) return '9';
  if (/sorun bildirimi/u.test(value)) return '10';
  return null;
};

const questions = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
let incelenen = 0;
let kaynaklanan = 0;
let esikAlti = 0;
const kodlar = {};

for (const question of questions) {
  if (!question.pasif || question.pasifNeden !== 'guven-esigi-altinda') continue;
  const code = question.arsivSoruId?.match(/GEN(125|145|150)/u)?.[1];
  if (!code) continue;
  incelenen += 1;
  const config = configs.get(code);
  if (question.kaynakTuru === 'arsiv-uyarlama-resmi-genelge-ocr-dogrulamali') {
    delete question.maddeler;
    delete question.mevzuatAlinti;
    delete question.mevzuatAlintiKaynak;
    delete question.mevzuatAlintiSurum;
    delete question.genelgeEslemeSkoru;
    delete question.genelgeEslemeFarki;
    delete question.genelgeCevapKapsami;
    question.kaynakTuru = 'arsiv-uyarlama';
    question.madde = `${code} sayılı Genelge`;
    question.kaynak = config.source.mevzuatUrl;
    question.mevzuatUrl = config.source.mevzuatUrl;
  }
  const master = masterById.get(question.arsivSoruId);
  const sourceArticle = master?.sourceArticle || '';
  const directNumber = code === '145'
    ? sourceArticle.match(/Bent\s+(\d{1,2})\b/iu)?.[1]
    : code === '150' ? map150(sourceArticle) : null;
  const is125Intro = code === '125' && /kuruluş gerekçesi|teknik birim yapısı/iu.test(sourceArticle);
  let selected = directNumber ? config.articles.get(directNumber) : is125Intro ? config.articles.get('0') : null;
  let selectedScore = selected ? 1 : 0;
  let answerCoverage = selected ? 1 : 0;
  let selectedMargin = selected ? 1 : 0;

  if (!selected) {
    const essence = String(question.aciklama || '').match(/Hükmün özü:\s*([^\n]+)/iu)?.[1] || '';
    const query = tokens(`${sourceArticle}\n${question.soru}\n${essence}`);
    const answer = tokens(question.dogru?.join(' '));
    const negativeRoot = /yanlış|değildir|aykırı|söylenemez|yer almaz|hariç|yapılamaz|bulunmaz/iu.test(question.soru || '');
    const answerWeight = !negativeRoot && answer.size >= 3 ? 0.2 : 0;
    const ranked = config.source.maddeler.map((article) => {
      const sourceTokens = tokens(article.fikralar.join('\n'));
      const answerMatch = coverage(answer, sourceTokens);
      const score = cosine(query, sourceTokens) * (1 - answerWeight) + answerMatch * answerWeight;
      return { article, score, answerMatch };
    }).sort((left, right) => right.score - left.score);
    selected = ranked[0]?.article;
    selectedScore = ranked[0]?.score || 0;
    answerCoverage = ranked[0]?.answerMatch || 0;
    selectedMargin = selectedScore - (ranked[1]?.score || 0);
  }

  if (!selected || (!directNumber && !is125Intro && (selectedScore < 0.08 || selectedMargin < 0.025))) {
    esikAlti += 1;
    continue;
  }
  question.maddeler = [{ kanun: 'bigm', madde: String(selected.no) }];
  question.madde = `${code} sayılı Genelge, hüküm ${selected.no}`;
  question.kaynak = config.source.mevzuatUrl;
  question.mevzuatUrl = config.source.mevzuatUrl;
  question.mevzuatAlinti = selected.fikralar.join('\n');
  question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/bigm-${code}.json`;
  question.mevzuatAlintiSurum = config.source.surum;
  question.kaynakTuru = 'arsiv-uyarlama-resmi-genelge-ocr-dogrulamali';
  question.genelgeEslemeSkoru = Number(selectedScore.toFixed(3));
  question.genelgeEslemeFarki = Number(selectedMargin.toFixed(3));
  question.genelgeCevapKapsami = Number(answerCoverage.toFixed(3));
  kaynaklanan += 1;
  kodlar[code] = (kodlar[code] || 0) + 1;
}

fs.writeFileSync(dataFile, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ incelenen, kaynaklanan, esikAlti, kodlar }, null, 2));
