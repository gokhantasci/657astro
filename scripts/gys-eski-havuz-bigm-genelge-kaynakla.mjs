import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const dryRun = process.argv.includes('--dry-run');
const topicCode = new Map([
  ['adalet_genelge_123', '123'],
  ['adalet_genelge_124_1', '124-1'],
  ['adalet_genelge_125', '125'],
  ['adalet_genelge_145', '145'],
  ['adalet_genelge_150', '150'],
]);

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
const coverage = (needle, haystack) => needle.size
  ? [...needle].filter((word) => haystack.has(word)).length / needle.size
  : 0;

const pendingById = new Map((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && topicCode.has(item.konu))
  .map((item) => [item.id, item]));
const masterByStem = new Map(master
  .filter((item) => pendingById.has(item.id))
  .map((item) => [normalize(item.text), item]));
const configs = new Map([...new Set(topicCode.values())].map((code) => {
  const source = JSON.parse(fs.readFileSync(path.join(sourceDir, `bigm-${code}.json`), 'utf8'));
  return [code, { source, articles: new Map(source.maddeler.map((article) => [String(article.no), article])) }];
}));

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
const map125 = (sourceArticle) => {
  const value = String(sourceArticle || '').toLocaleLowerCase('tr-TR');
  if (/yazılım kurulumu/u.test(value)) return '2';
  if (/garanti arızası|arıza müdahalesi/u.test(value)) return '6';
  if (/kabinet çevresi|anahtar güvenliği|fiziksel erişim|kabinet odaları/u.test(value)) return '13';
  if (/ulaşılabilirlik/u.test(value)) return '1';
  if (/eksiklik bildirimi/u.test(value)) return '17';
  return null;
};

const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
let incelenen = 0;
let kaynaklanan = 0;
let esikAlti = 0;
const kodlar = {};
const examples = [];

for (const question of questions) {
  const alreadyOfficial = /^public\/dosyalar\/gys-mevzuat\/bigm-(?:123|124-1|125|145|150)\.json$/u
    .test(String(question.mevzuatAlintiKaynak || ''));
  if (!question.pasif || alreadyOfficial) continue;
  const masterQuestion = masterByStem.get(normalize(question.soru));
  const audit = masterQuestion && pendingById.get(masterQuestion.id);
  const code = audit && topicCode.get(audit.konu);
  if (!code) continue;
  incelenen += 1;
  const config = configs.get(code);
  const sourceArticle = masterQuestion.sourceArticle || '';
  const direct = code === '150'
    ? map150(sourceArticle)
    : code === '125' ? map125(sourceArticle)
    : (sourceArticle.match(/(?:hüküm|bent|talimat|madde)\s*([A-Z]|\d{1,2})\b/iu)?.[1]
      || sourceArticle.match(/[—-]\s*(\d{1,2})\s*[—-]/u)?.[1])?.toUpperCase();
  let selected = direct ? config.articles.get(direct) : null;
  let selectedScore = selected ? 1 : 0;
  let selectedMargin = selected ? 1 : 0;
  let answerCoverage = selected ? 1 : 0;

  if (!selected) {
    const essence = String(question.aciklama || '').match(/(?:Hükmün özü|Kural):\s*([^\n<]+)/iu)?.[1] || '';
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
    selectedMargin = selectedScore - (ranked[1]?.score || 0);
    answerCoverage = ranked[0]?.answerMatch || 0;
  }

  const safeSemantic = !direct && (
    code !== '125' && answerCoverage >= 0.5 && selectedScore >= 0.1 && selectedMargin >= 0.025
  );
  if (!selected || (!direct && !safeSemantic)) {
    esikAlti += 1;
    continue;
  }
  if (!dryRun) {
    question.madde = `${code.replace('-', '/')} sayılı Genelge, hüküm ${selected.no}`;
    question.maddeler = [{ kanun: 'bigm', madde: String(selected.no) }];
    question.kaynak = config.source.mevzuatUrl;
    question.mevzuatUrl = config.source.mevzuatUrl;
    question.mevzuatAlinti = selected.fikralar.join('\n');
    question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/bigm-${code}.json`;
    question.mevzuatAlintiSurum = config.source.surum;
    question.kaynakTuru = 'arsiv-uyarlama-resmi-genelge-ocr-dogrulamali';
    question.genelgeEslemeSkoru = Number(selectedScore.toFixed(3));
    question.genelgeEslemeFarki = Number(selectedMargin.toFixed(3));
    question.genelgeCevapKapsami = Number(answerCoverage.toFixed(3));
  }
  kaynaklanan += 1;
  kodlar[code] = (kodlar[code] || 0) + 1;
  if (examples.length < 80) examples.push({
    id: masterQuestion.id,
    code,
    soru: question.soru,
    madde: selected.no,
    direct: Boolean(direct),
    skor: Number(selectedScore.toFixed(3)),
    fark: Number(selectedMargin.toFixed(3)),
    cevapKapsami: Number(answerCoverage.toFixed(3)),
  });
}

if (!dryRun) fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ dryRun, incelenen, kaynaklanan, esikAlti, kodlar, examples }, null, 2));
