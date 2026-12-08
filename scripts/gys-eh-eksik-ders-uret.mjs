import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const masterPath = 'D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json';
const outputPath = path.join(dataDir, 'gys-sorular-eh-eksik-dersler.json');

const topicMap = new Map([
  ['adalet_tck_birinci_kitap', { kanun: '5237', bolum: '5237:birinci-kitap', min: 1, max: 75 }],
  ['adalet_1136_onikinci_kisim', { kanun: '1136', bolum: '1136:adli-yardim', min: 176, max: 181 }],
  ['adalet_2828_dorduncu_bolum', { kanun: '2828', bolum: '2828:dorduncu-bolum', min: 21, max: 27 }],
  ['adalet_5510_madde_102_103', { kanun: '5510', bolum: '5510:idari-para-cezalari', min: 102, max: 103 }],
  ['adalet_tmk_baslangic_kisiler', { kanun: '4721', bolum: '4721:baslangic-kisiler', min: 1, max: 39 }],
  ['adalet_tmk_mulkiyet_683_687', { kanun: '4721', bolum: '4721:mulkiyet-683-687', min: 683, max: 687 }],
  ['adalet_3717_yol_gideri_tazminat', { kanun: '3717', bolum: '3717:yol-gideri-tazminat', min: 1, max: 5 }],
]);

const stripHtml = (value) => String(value || '')
  .replace(/<br\s*\/?>/giu, '\n')
  .replace(/<\/p>/giu, '\n')
  .replace(/<[^>]+>/gu, '')
  .replace(/&nbsp;/giu, ' ')
  .replace(/&quot;/giu, '"')
  .replace(/&#39;/giu, "'")
  .replace(/&amp;/giu, '&')
  .replace(/\r/g, '')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();
const formatExplanation = (value) => stripHtml(value)
  .replace(/\s*(Hükmün özü:)/giu, '\n$1')
  .replace(/\s*(Doğru cevap:)/giu, '\n$1')
  .replace(/\s*(Neden doğru:)/giu, '\n$1')
  .replace(/\s*(Çeldirici analizi:)/giu, '\n$1')
  .replace(/\s*(Nerede karışır:)/giu, '\n$1')
  .replace(/\s*(Aklında kalsın:)/giu, '\n$1')
  .replace(/\s*(Soru tekniği:)/giu, '\n$1')
  .replace(/\n{3,}/g, '\n\n')
  .trim();
const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();
const words = (value) => normalize(value).split(' ').filter((word) => word.length >= 4);
const slug = (value) => normalize(value).replace(/\s+/g, '-').slice(0, 72);

const sourceCache = new Map();
const loadSource = (kanun) => {
  if (!sourceCache.has(kanun)) {
    sourceCache.set(kanun, JSON.parse(fs.readFileSync(path.join(sourceDir, `${kanun}.json`), 'utf8')));
  }
  return sourceCache.get(kanun);
};

const parseRefs = (question, config) => {
  const raw = `${question.sourceArticle || ''} ${stripHtml(question.solution || '')}`;
  const temporary = [...raw.matchAll(/geçici(?:\s+madde)?\s*(\d+)/giu)]
    .map((match) => `Geçici Madde ${match[1]}`);
  const numeric = [...raw.matchAll(/\b(\d{1,4})(?:\s*\/\s*([A-Za-zÇĞİÖŞÜçğıöşü]))?/gu)]
    .map((match) => ({ base: Number(match[1]), value: `${match[1]}${match[2] ? `/${match[2].toLocaleUpperCase('tr-TR')}` : ''}` }))
    .filter((item) => item.base >= config.min && item.base <= config.max)
    .map((item) => item.value);
  return [...new Set([...temporary, ...numeric])].slice(0, 6);
};

const selectArticle = (source, ref) => {
  if (/^Geçici Madde/iu.test(ref)) return source.maddeler.find((item) => normalize(item.no) === normalize(ref));
  const base = ref.match(/^\d+/u)?.[0];
  return source.maddeler.find((item) => String(item.no) === base);
};

const selectParagraphs = (article, question) => {
  const paragraphs = (article?.fikralar || []).map((text, index) => ({ text: String(text).trim(), index })).filter((item) => item.text);
  if (!paragraphs.length) return [];
  const query = new Set(words(`${question.text}\n${Object.values(question.options || {}).join(' ')}\n${stripHtml(question.solution)}`));
  const ranked = paragraphs.map((paragraph) => {
    const overlap = [...new Set(words(paragraph.text))].filter((word) => query.has(word)).length;
    return { ...paragraph, overlap };
  }).filter((paragraph) => paragraph.overlap >= 2)
    .sort((a, b) => b.overlap - a.overlap || a.index - b.index)
    .slice(0, 3)
    .sort((a, b) => a.index - b.index);
  if (!ranked.length) return [];
  return [...new Map([paragraphs[0], ...ranked].map((item) => [item.index, item])).values()]
    .sort((a, b) => a.index - b.index)
    .map((item) => item.text);
};

const master = JSON.parse(fs.readFileSync(masterPath, 'utf8')).questions;
const allExisting = fs.readdirSync(dataDir)
  .filter((name) => /^gys-sorular.*\.json$/.test(name))
  .flatMap((name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8')));
const existingArchiveIds = new Set(allExisting.map((question) => question.arsivSoruId).filter(Boolean));
const existingOutput = fs.existsSync(outputPath) ? JSON.parse(fs.readFileSync(outputPath, 'utf8')) : [];
const output = [...existingOutput];

let aday = 0;
let uretilen = 0;
let kaynakli = 0;
let geciciMadde = 0;
for (const question of master) {
  const config = topicMap.get(question.topicId);
  if (!config || existingArchiveIds.has(question.id)) continue;
  aday += 1;
  const source = loadSource(config.kanun);
  const refs = parseRefs(question, config);
  const excerpts = refs.flatMap((ref) => selectParagraphs(selectArticle(source, ref), question));
  const hasTemporary = refs.some((ref) => /^Geçici Madde/iu.test(ref));
  const answer = stripHtml(question.options?.[question.answer || question.correct_answer]);
  const wrong = Object.entries(question.options || {})
    .filter(([key]) => key !== (question.answer || question.correct_answer))
    .map(([, value]) => stripHtml(value))
    .filter(Boolean);
  if (!answer || wrong.length < 4) continue;

  const record = {
    id: `eh-ek-${slug(question.id)}`,
    arsivSoruId: question.id,
    kaynakKonuId: question.topicId,
    kaynakProfilleri: question.profiles || [],
    kaynakHavuz: question.kaynakHavuz || question.sourceProfiles?.join(', ') || '',
    kanun: config.kanun,
    bolum: config.bolum,
    seviye: question.difficulty?.toLocaleLowerCase('tr-TR') || 'orta',
    tur: 'madde',
    surum: '2026-12-08',
    kaynakTuru: 'arsiv-uyarlama',
    madde: refs.length ? `${config.kanun} m. ${refs.join(', ')}` : '',
    maddeler: refs.map((ref) => ({ kanun: config.kanun, madde: ref })),
    kaynak: source.mevzuatUrl,
    mevzuatUrl: source.mevzuatUrl,
    ...(excerpts.length ? {
      mevzuatAlinti: [...new Set(excerpts)].join('\n').slice(0, 3500),
      mevzuatAlintiKaynak: `public/dosyalar/gys-mevzuat/${config.kanun}.json`,
      mevzuatAlintiSurum: source.surum,
    } : {}),
    soru: stripHtml(question.text).replace(/\s*\?\s*$/u, '?'),
    dogru: [answer],
    yanlis: [...new Set(wrong)].filter((item) => item !== answer),
    aciklama: formatExplanation(question.solution),
    guven: 70,
    pasif: true,
    pasifNeden: hasTemporary
      ? 'gecici-madde-guncellik-denetimi-bekliyor'
      : excerpts.length && refs.length
        ? 'guven-esigi-altinda'
        : 'resmi-madde-eslesmesi-bekliyor',
  };
  if (hasTemporary) geciciMadde += 1;
  if (excerpts.length && refs.length) kaynakli += 1;
  output.push(record);
  existingArchiveIds.add(question.id);
  uretilen += 1;
}

fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ aday, uretilen, kaynakli, geciciMadde, toplamPaket: output.length }, null, 2));
