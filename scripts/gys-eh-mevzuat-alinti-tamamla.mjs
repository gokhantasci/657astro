import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const mevzuatDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const dizin = JSON.parse(fs.readFileSync(path.join(mevzuatDir, 'dizin.json'), 'utf8'));
const denetim = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const denetimMap = new Map((denetim.adaylar || []).map((item) => [item.id, item]));

const aliases = new Map([
  ['anayasa', '2709'],
  ['1cbk', '1-cbk'],
  ['1-cbk', '1-cbk'],
  ['tebligat', '7201'],
  ['yazi-isleri-adli', 'adli-yazi'],
  ['yazi-isleri-idari', 'idari-yazi'],
]);

const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();
const words = (value) => normalize(value).split(' ').filter((word) => word.length >= 4);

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
  const file = path.join(mevzuatDir, `${code}.json`);
  const value = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  sourceCache.set(code, value);
  return value;
};

const deriveRefs = (question) => {
  if (question.maddeler?.some((item) => item?.madde)) return question.maddeler;
  const baslikAtfi = denetimMap.get(question.arsivSoruId)?.baslikAtfi;
  if (baslikAtfi?.madde && baslikAtfi?.kanun) {
    return [{ kanun: baslikAtfi.kanun, madde: baslikAtfi.madde }];
  }
  const context = `${question.aciklama || ''}\n${question.soru || ''}`;
  const match = context.match(/İlgili madde:\s*(?:Madde\s*)?(\d+(?:\s*(?:,|ve)\s*\d+)*)/iu);
  if (!match) return [];
  return [...match[1].matchAll(/\d+/g)].map((item) => ({ kanun: question.kanun, madde: item[0] }));
};

const selectParagraphs = (article, question, ref) => {
  const paragraphs = (article.fikralar || []).map((text, index) => ({ text: String(text).trim(), index })).filter((x) => x.text);
  if (!paragraphs.length) return [];
  const query = new Set(words(`${question.soru}\n${(question.dogru || []).join(' ')}\n${question.aciklama || ''}`));
  const suffix = String(ref.madde || '').split('/').slice(1).join('/').toLocaleLowerCase('tr-TR');
  const ranked = paragraphs.map((paragraph) => {
    const paragraphWords = new Set(words(paragraph.text));
    const overlap = [...paragraphWords].filter((word) => query.has(word)).length;
    const suffixBoost = suffix && normalize(paragraph.text).startsWith(normalize(suffix)) ? 5 : 0;
    return { ...paragraph, score: overlap + suffixBoost };
  }).filter((paragraph) => paragraph.score >= 2)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3)
    .sort((a, b) => a.index - b.index);
  if (!ranked.length) return [];
  const header = paragraphs[0];
  return [...new Map([header, ...ranked].map((item) => [item.index, item])).values()]
    .sort((a, b) => a.index - b.index)
    .map((item) => item.text);
};

const files = fs.readdirSync(dataDir).filter((name) =>
  /^gys-sorular-eh-.*\.json$/.test(name)
  || name === 'gys-sorular-eski-havuz-imported.json');
let incelenen = 0;
let tamamlanan = 0;
let maddeTuretilen = 0;
const kaynakSayilari = {};

for (const file of files) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;
  for (const question of questions) {
    const hamMaster = question.pasifNeden === 'ham-kaynak-resmi-dogrulama-bekliyor';
    if (!question.pasif
      || (!hamMaster && question.pasifNeden !== 'guven-esigi-altinda')
      || (!hamMaster && question.mevzuatAlinti)) continue;
    if (hamMaster && !['5271', '6100', '657', '5442', '5302', '5393', '63', '5275', '5237', '4721', '1136', '2709', '2802', 'cocuk-teslim-yon', '2577', '2576', '5235', '5395', '5070', '7201', '3071', '5018', '6245', '4734', '492', '2828', '3717', '5510', '4787', '4787-6284', '1-cbk', 'adalet-gys', 'adalet-atama', 'adalet-disiplin', 'adli-destek-yon', 'uets-yon', 'tebligat-yon', 'idari-yazi', 'adli-yazi', 'uyap-hukuk-ceza'].includes(String(question.kanun))) continue;
    incelenen += 1;
    const refs = deriveRefs(question);
    const compoundBases = new Set(refs
      .filter((ref) => /^[a-z]$/iu.test(String(ref.fikra || '').trim()) || /\//u.test(String(ref.madde || '')))
      .map((ref) => String(ref.madde || '').match(/^\d+/)?.[0])
      .filter(Boolean));
    const excerpts = [];
    const resolvedRefs = [];
    let source = null;
    let code = '';
    for (const ref of refs) {
      const preliminaryBase = String(ref.madde || '').match(/^\d+/)?.[0];
      if (!ref.fikra && !/\//u.test(String(ref.madde || '')) && compoundBases.has(preliminaryBase)) continue;
      code = sourceCode(question, ref);
      source = loadSource(code);
      if (!source) continue;
      const rawArticle = String(ref.madde || '').trim();
      const baseArticle = rawArticle.match(/^\d+/)?.[0];
      const letterSuffix = /^[a-z]$/iu.test(String(ref.fikra || '').trim())
        ? String(ref.fikra).trim().toLocaleUpperCase('tr-TR')
        : '';
      const compoundArticle = letterSuffix ? `${baseArticle}/${letterSuffix}` : '';
      const article = source.maddeler?.find((item) => String(item.no) === compoundArticle)
        || source.maddeler?.find((item) => String(item.no) === rawArticle)
        || source.maddeler?.find((item) => String(item.no) === baseArticle);
      if (!article) continue;
      const selected = selectParagraphs(article, question, ref);
      if (selected.length) {
        excerpts.push(...selected);
        resolvedRefs.push({
          kanun: code,
          madde: String(article.no),
          ...(!compoundArticle && ref.fikra ? { fikra: ref.fikra } : {}),
        });
      }
    }
    if (!excerpts.length || !source) continue;

    question.mevzuatAlinti = [...new Set(excerpts)].join('\n').slice(0, 3000);
    question.mevzuatAlintiKaynak = `public/dosyalar/gys-mevzuat/${code}.json`;
    question.mevzuatAlintiSurum = dizin.guncelleme;
    question.mevzuatUrl = source.mevzuatUrl || question.mevzuatUrl || question.kaynak;
    question.kaynak = question.mevzuatUrl || question.kaynak;
    if (!question.maddeler?.length) {
      maddeTuretilen += 1;
    }
    question.maddeler = [...new Map(resolvedRefs.map((ref) => [`${ref.kanun}:${ref.madde}:${ref.fikra || ''}`, ref])).values()];
    question.madde = question.maddeler.map((ref) => `${ref.kanun || question.kanun} m. ${ref.madde}${ref.fikra ? `/${ref.fikra}` : ''}`).join('; ');
    kaynakSayilari[code] = (kaynakSayilari[code] || 0) + 1;
    tamamlanan += 1;
    changed = true;
  }
  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ incelenen, tamamlanan, maddeTuretilen, kaynakSayilari }, null, 2));
