import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const dryRun = process.argv.includes('--dry-run');
const refresh = process.argv.includes('--refresh');
const onlyCode = process.argv.find((arg) => arg.startsWith('--code='))?.slice('--code='.length) || '';
const topicCode = new Map([
  ['adalet_genelge_25_1', '25-1'],
  ['adalet_genelge_79', '79'],
  ['adalet_genelge_127', '127'],
  ['adalet_genelge_128_1', '128-1'],
  ['adalet_genelge_129', '129'],
  ['adalet_genelge_138_1', '138-1'],
  ['adalet_genelge_168', '168'],
  ['adalet_genelge_170_1', '170-1'],
  ['adalet_genelge_154_2', '154-2'],
  ['adalet_genelge_176', '176'],
  ['adalet_genelge_2012_20', '2012-20'],
  ['adalet_genelge_149', '149'],
  ['adalet_genelge_123', '123'],
  ['adalet_genelge_124_1', '124-1'],
]);
const normalize = (value) => String(value || '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[ıİ]/g, 'i').replace(/[şŞ]/g, 's').replace(/[ğĞ]/g, 'g')
  .toLocaleLowerCase('tr-TR').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
const tokens = (value) => new Set(normalize(value).split(' ').filter((word) => word.length >= 4));
const cosine = (left, right) => [...left].filter((word) => right.has(word)).length
  / Math.sqrt(Math.max(1, left.size * right.size));
const coverage = (needle, haystack) => needle.size
  ? [...needle].filter((word) => haystack.has(word)).length / needle.size
  : 0;

const pendingById = new Map((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && topicCode.has(item.konu))
  .map((item) => [item.id, item]));
const masterByStem = new Map(master.filter((item) => pendingById.has(item.id))
  .map((item) => [normalize(item.text), item]));
const sources = new Map([...new Set(topicCode.values())].map((code) => [code,
  JSON.parse(fs.readFileSync(path.join(sourceDir, `adalet-genelge-${code}.json`), 'utf8'))]));
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
let incelenen = 0;
let kaynaklanan = 0;
const kodlar = {};
const examples = [];

for (const question of questions) {
  const currentCode = String(question.kanun || '').replace(/^adalet-genelge-/u, '');
  if (!question.pasif || (!refresh && /^public\/dosyalar\/gys-mevzuat\/adalet-genelge-/u.test(String(question.mevzuatAlintiKaynak || '')))) continue;
  const masterQuestion = masterByStem.get(normalize(question.soru));
  const audit = masterQuestion && pendingById.get(masterQuestion.id);
  const code = audit && topicCode.get(audit.konu) || (refresh && topicCode.has(`adalet_genelge_${currentCode.replaceAll('-', '_')}`) ? currentCode : '');
  if (!code || (onlyCode && code !== onlyCode)) continue;
  incelenen += 1;
  const source = sources.get(code);
  const answer = tokens(question.dogru?.join(' '));
  const essence = String(question.aciklama || '').match(/(?:Hükmün özü|Kural):\s*([^\n<]+)/iu)?.[1] || '';
  const query = tokens(`${masterQuestion?.sourceArticle || ''}\n${question.soru}\n${essence}`);
  const negativeRoot = /yanlış|değildir|aykırı|söylenemez|yer almaz|hariç|yapılamaz|bulunmaz/iu.test(question.soru || '');
  const ranked = source.maddeler.map((article) => {
    const sourceTokens = tokens(article.fikralar.join('\n'));
    const answerMatch = coverage(answer, sourceTokens);
    const score = cosine(query, sourceTokens) * (negativeRoot ? 1 : 0.78) + (negativeRoot ? 0 : answerMatch * 0.22);
    return { article, score, answerMatch };
  }).sort((left, right) => right.score - left.score);
  const best = ranked[0];
  const margin = best.score - (ranked[1]?.score || 0);
  const strong = best.score >= 0.15 && margin >= 0.03
    || (!negativeRoot && best.answerMatch >= 0.7 && best.score >= 0.1 && margin >= 0.02);
  if (!strong) continue;
  if (!dryRun) {
    question.kanun = `adalet-genelge-${code}`;
    if (masterQuestion?.id) question.arsivSoruId = masterQuestion.id;
    question.madde = `${code.replace('-', '/')} sayılı Genelge, ${best.article.no}`;
    question.maddeler = [{ kanun: `adalet-genelge-${code}`, madde: String(best.article.no) }];
    question.kaynak = source.mevzuatUrl;
    question.mevzuatUrl = source.mevzuatUrl;
    question.mevzuatAlinti = best.article.fikralar.join('\n').slice(0, 10000);
    question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/adalet-genelge-${code}.json`;
    question.mevzuatAlintiSurum = source.surum;
    question.kaynakTuru = 'arsiv-uyarlama-resmi-genelge-sayfa-dogrulamali';
    question.genelgeEslemeSkoru = Number(best.score.toFixed(3));
    question.genelgeEslemeFarki = Number(margin.toFixed(3));
    question.genelgeCevapKapsami = Number(best.answerMatch.toFixed(3));
    question.pasifNeden = 'ham-kaynak-resmi-dogrulama-bekliyor';
    question.denetimDurumu = 'kaynak-ve-icerik-denetimi-bekliyor';
  }
  kaynaklanan += 1;
  kodlar[code] = (kodlar[code] || 0) + 1;
  if (examples.length < 80) examples.push({ id: masterQuestion?.id || question.id, code, soru: question.soru, sayfa: best.article.no,
    skor: Number(best.score.toFixed(3)), fark: Number(margin.toFixed(3)), cevapKapsami: Number(best.answerMatch.toFixed(3)) });
}

if (!dryRun) fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ dryRun, incelenen, kaynaklanan, kodlar, examples }, null, 2));
