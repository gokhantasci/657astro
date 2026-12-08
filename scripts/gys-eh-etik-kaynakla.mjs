import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const masterById = new Map(master.map((question) => [question.id, question]));
const pendingIds = new Set(report.adaylar
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor'
    && item.konu === 'adalet_etik_davranis_ilkeleri')
  .map((item) => item.id));
const sources = ['5176', '5176-kanun'].map((code) => ({
  code,
  file: `public/dosyalar/gys-mevzuat/${code}.json`,
  data: JSON.parse(fs.readFileSync(path.join(sourceDir, `${code}.json`), 'utf8')),
}));
const dryRun = process.argv.includes('--dry-run');
const manualMappings = new Map();
const mapIds = (code, article, ids) => ids.forEach((id) => manualMappings.set(id, { code, article }));
const idRange = (first, last) => Array.from({ length: last - first + 1 }, (_, index) => `ADL_${String(first + index).padStart(5, '0')}`);

mapIds('5176', '5', ['ADL_08936', 'ADL_08937', 'ADL_08946', 'ADL_08959', 'ADL_08964', 'ADL_08974']);
mapIds('5176', '25', ['ADL_08938', 'ADL_08939', 'ADL_08950', 'ADL_09003']);
mapIds('5176-kanun', '1', ['ADL_08940', 'ADL_08952', ...idRange(9015, 9016), ...idRange(9018, 9020)]);
mapIds('5176-kanun', '2', ['ADL_08943', ...idRange(9021, 9037)]);
mapIds('5176-kanun', '3', ['ADL_08942', 'ADL_08944', 'ADL_08945', 'ADL_08953', ...idRange(9038, 9040)]);
mapIds('5176', '20', ['ADL_08947', 'ADL_08958', 'ADL_08963', 'ADL_08970']);
mapIds('5176', '9', ['ADL_08949', ...idRange(8956, 8957), ...idRange(8961, 8962)]);
mapIds('5176', '10', ['ADL_08951']);
mapIds('5176', '19', ['ADL_08955', 'ADL_08960', ...idRange(8995, 8996), 'ADL_09012']);
mapIds('5176', '6', ['ADL_08965', 'ADL_08971']);
mapIds('5176', '7', [...idRange(8967, 8968)]);
mapIds('5176', '8', ['ADL_08969']);
mapIds('5176', '13', idRange(8975, 8978));
mapIds('5176', '15', [...idRange(8979, 8982), 'ADL_08992']);
mapIds('5176', '14', idRange(8983, 8985));
mapIds('5176', '16', [...idRange(8986, 8987), 'ADL_08990', 'ADL_08993']);
mapIds('5176', '17', idRange(8988, 8989));
mapIds('5176', '18', idRange(8997, 8998));
mapIds('5176', '22', [...idRange(8999, 9000), ...idRange(9041, 9042)]);
mapIds('5176', '23', idRange(9001, 9002));
mapIds('5176-kanun', '4', ['ADL_09004', ...idRange(9044, 9049)]);
mapIds('5176-kanun', '5', ['ADL_09005', 'ADL_09011', ...idRange(9050, 9051)]);
mapIds('5176', '35', ['ADL_09006']);
mapIds('5176-kanun', '6', ['ADL_09007', 'ADL_09052']);
mapIds('5176', '29', idRange(9009, 9010));
mapIds('5176-kanun', '7', ['ADL_09053']);
const excludedIds = new Set(['ADL_09017']);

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
const lowerInitial = (value) => {
  const text = String(value || '');
  return text ? `${text[0].toLocaleLowerCase('tr-TR')}${text.slice(1)}` : text;
};

const candidates = sources.flatMap((source) => source.data.maddeler.flatMap((article) =>
  (article.fikralar || []).map((text, index) => ({
    source,
    article,
    index,
    text: String(text).trim(),
    tokens: tokens(text),
  })).filter((item) => item.text)));

const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular-eh-.*\.json$/u.test(name));
let incelenen = 0;
let kaynaklanan = 0;
const kaynaklar = {};
const ornekler = [];

for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    if (!pendingIds.has(question.arsivSoruId)
      || excludedIds.has(question.arsivSoruId)
      || !question.pasif
      || question.pasifNeden !== 'guven-esigi-altinda') continue;
    incelenen += 1;
    const masterQuestion = masterById.get(question.arsivSoruId);
    const essence = String(question.aciklama || '').match(/(?:Hükmün özü|Kural):\s*([^\n]+)/iu)?.[1] || '';
    const correctAnswers = Array.isArray(question.dogru) ? question.dogru.join('\n') : '';
    const query = tokens(`${question.soru}\n${correctAnswers}\n${essence}`);
    const manual = manualMappings.get(question.arsivSoruId);
    if (question.mevzuatAlinti && !manual) continue;
    const ranked = candidates.map((candidate) => ({
      ...candidate,
      score: manual && candidate.source.code === manual.code
        && String(candidate.article.no) === manual.article
        ? 1 + cosine(query, candidate.tokens)
        : cosine(query, candidate.tokens),
    })).sort((left, right) => right.score - left.score);
    const best = ranked[0];
    const nextDistinctArticle = ranked.find((item) => item.source.code !== best.source.code
      || String(item.article.no) !== String(best.article.no));
    const margin = best.score - (nextDistinctArticle?.score || 0);
    if (!manual && (best.score < 0.30 || margin < 0.12)) continue;

    const articleParagraphs = (best.article.fikralar || []).map((text, index) => ({
      text: String(text).trim(),
      index,
      score: cosine(query, tokens(text)),
    })).filter((item) => item.text).sort((left, right) => right.score - left.score);
    const evidenceScore = manual ? best.score - 1 : best.score;
    const selectedCandidates = articleParagraphs
      .filter((paragraph) => paragraph.score >= Math.max(0.10, evidenceScore * 0.55));
    const selected = (selectedCandidates.length ? selectedCandidates : articleParagraphs.slice(0, 1))
      .slice(0, 4)
      .sort((left, right) => left.index - right.index)
      .map((paragraph) => paragraph.text);
    const header = String(best.article.fikralar?.[0] || '').trim();
    const articleCode = best.source.code === '5176-kanun' ? '5176 sayılı Kanun' : 'Etik Davranış İlkeleri Yönetmeliği';

    if (!dryRun) {
      if (!/(?:5176|kanun|yönetmelik)/iu.test(question.soru)) {
        const legalContext = best.source.code === '5176-kanun'
          ? '5176 sayılı Kanuna'
          : 'Kamu Görevlileri Etik Davranış İlkeleri Yönetmeliğine';
        question.soru = `${legalContext} göre, ${lowerInitial(question.soru)}`;
      }
      question.madde = `${articleCode} m. ${best.article.no}`;
      question.maddeler = [{ kanun: articleCode, madde: String(best.article.no) }];
      question.kaynak = best.source.data.mevzuatUrl;
      question.mevzuatUrl = best.source.data.mevzuatUrl;
      question.mevzuatAlinti = [...new Set([header, ...selected].filter(Boolean))].join('\n').slice(0, 5000);
      question.mevzuatAlintiKaynak = best.source.file;
      question.mevzuatAlintiSurum = best.source.data.surum;
      question.etikSemantikEslemeSkoru = Number(evidenceScore.toFixed(3));
      question.etikSemantikEslemeFarki = Number(margin.toFixed(3));
      question.kaynakTuru = manual
        ? 'arsiv-uyarlama-resmi-etik-mevzuati-madde-haritasi'
        : 'arsiv-uyarlama-resmi-etik-mevzuati-semantik-eslesme';
    }
    kaynaklanan += 1;
    kaynaklar[best.source.code] = (kaynaklar[best.source.code] || 0) + 1;
    if (ornekler.length < 200) ornekler.push({
      id: question.arsivSoruId,
      soru: question.soru,
      kaynak: best.source.code,
      madde: best.article.no,
      baslik: best.article.baslik,
      skor: Number(evidenceScore.toFixed(3)),
      fark: Number(margin.toFixed(3)),
    });
    changed = true;
  }
  if (changed && !dryRun) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ dryRun, incelenen, kaynaklanan, kaynaklar, ornekler }, null, 2));
