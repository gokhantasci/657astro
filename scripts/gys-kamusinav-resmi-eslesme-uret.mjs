import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const sourceDir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const inputPath = 'D:/Eski Soru Havuzu/kamusinav_sorular.txt';
const outputPath = path.join(dataDir, 'gys-sorular-kamusinav-resmi-eslesme.json');

const tokenSet = (value) => new Set(String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .split(' ')
  .filter((word) => word.length >= 3));
const normalize = (value) => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const cosine = (left, right) => [...left].filter((word) => right.has(word)).length
  / Math.sqrt(Math.max(1, left.size * right.size));
const clean = (value) => String(value || '')
  .replace(/\s+([,.;:?])/g, '$1')
  .replace(/;\s*(?=[A-ZÇĞİÖŞÜ])/g, ', ')
  .replace(/\s+/g, ' ')
  .trim()
  .replace(/\s*\?\s*$/u, '?');

const parseRows = () => fs.readFileSync(inputPath, 'utf8').split(/={20,}/u).map((block) => {
  const id = block.match(/SORU ID:\s*(\d+)/u)?.[1];
  const lines = block.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  const idIndex = lines.findIndex((line) => /SORU ID:/u.test(line));
  const options = lines.slice(idIndex + 2)
    .map((line) => line.match(/^([A-E])\)\s*(.+)$/u))
    .filter(Boolean)
    .map((match) => ({ key: match[1], value: clean(match[2]) }));
  return id && idIndex >= 0 && options.length >= 5 ? { id, soru: clean(lines[idIndex + 1]), options } : null;
}).filter(Boolean);

const sourceAliases = new Map([['2709', '2709'], ['5176', '5176-kanun']]);
const sourceCache = new Map();
const loadSource = (law) => {
  const code = sourceAliases.get(law) || law;
  if (sourceCache.has(code)) return sourceCache.get(code);
  const file = path.join(sourceDir, `${code}.json`);
  if (!fs.existsSync(file)) {
    sourceCache.set(code, null);
    return null;
  }
  const source = JSON.parse(fs.readFileSync(file, 'utf8'));
  const paragraphs = source.maddeler.flatMap((article) => (article.fikralar || []).map((text) => ({
    article,
    text: String(text),
    tokens: tokenSet(text),
  })));
  const result = { code, source, paragraphs };
  sourceCache.set(code, result);
  return result;
};

const category = (law, article) => {
  const no = Number(String(article).match(/^\d+/u)?.[0]);
  const direct = {
    '2576': ['2576', '2576:bim-idare-vergi'],
    '3071': ['3071', '3071:dilekce'],
    '4734': ['4734', '4734:kamu-ihale'],
    '4735': ['4734', '4735:ihale-sozlesme'],
    '4982': ['4982', '4982:bilgi-edinme'],
    '5018': ['5018', '5018:mali'],
    '5070': ['5070', '5070:e-imza'],
    '5176': ['ortak', 'ortak:etik'],
    '5235': ['5235', '5235:adli-yargi'],
    '5302': ['ortak', 'ortak:5302-il-ozel'],
    '5393': ['ortak', 'ortak:5393-belediye'],
    '5395': ['magdur-cocuk-aile', '5395:cocuk-koruma'],
    '5442': ['ortak', 'ortak:5442-il-idaresi'],
    '6245': ['4734', '6245:harcirah'],
    '6331': ['uds', 'uds:isg'],
    '7201': ['7201', no >= 52 && no <= 57 ? '7201:cezai' : '7201:genel'],
  };
  if (direct[law]) return direct[law];
  if (law === '657') return ['657', no >= 124 && no <= 136 ? '657:disiplin' : '657:temel'];
  if (law === '2577') return ['2577', no <= 31 ? '2577:birinci-bolum' : '2577:ikinci-ucuncu-bolum'];
  if (law === '2709') return ['anayasa', no <= 11 ? 'anayasa:genel-esaslar' : no <= 74 ? 'anayasa:temel' : 'anayasa:organlar'];
  if (law === '4721') {
    if (no >= 1 && no <= 39) return ['4721', '4721:baslangic-kisiler'];
    if (no >= 683 && no <= 687) return ['4721', '4721:mulkiyet-683-687'];
    return null;
  }
  if (law === '5237') return no >= 1 && no <= 75 ? ['5237', '5237:birinci-kitap'] : null;
  if (law === '5271') return ['5271', '5271:yazi-isleri-kapsam'];
  if (law === '5275') return (no >= 1 && no <= 22) || (no >= 92 && no <= 101) ? ['5275', '5275:infaz'] : null;
  if (law === '5510') return no >= 102 && no <= 103 ? ['5510', '5510:idari-para-cezalari'] : null;
  if (law === '6100') return ['6100', '6100:usul'];
  if (law === '492') return ['492', '492:harclar'];
  return null;
};

const allQuestions = fs.readdirSync(dataDir)
  .filter((name) => /^gys-sorular.*\.json$/.test(name)
    && name !== path.basename(outputPath))
  .flatMap((name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8')));
const linkedIds = new Set(allQuestions.flatMap((question) => [
  question.kaynakSoruId,
  ...(question.kaynakSoruIds || []),
]).map(String).filter((id) => /^\d+$/u.test(id)));
const activeStems = new Set(allQuestions.filter((question) => !question.pasif).map((question) => normalize(question.soru)));
const output = [];

const groups = Map.groupBy(parseRows().filter((row) => !linkedIds.has(row.id)), (row) => normalize(row.soru));
let incelenen = 0;
let uretilen = 0;
let kategoriDisi = 0;
for (const [stem, duplicates] of groups) {
  const row = duplicates[0];
  if (activeStems.has(stem)) continue;
  if (/yanlı|değildir|değil|yer almaz|sayılmam|hangisi yok|hariç|dışında|\b[a-zçğıöşü]+m[ae]z\b|\b[a-zçğıöşü]+(?:madığı|mediği|mayacağı|meyeceği)\b/iu.test(row.soru)) continue;
  const law = row.soru.slice(0, 180).match(/^.{0,60}?\b(\d{3,4})\s*sayılı[^?]{0,100}?(?:kanun|kanunu|kanununa|kanununa göre)/iu)?.[1];
  const loaded = law && loadSource(law);
  if (!loaded) continue;
  incelenen += 1;
  const query = tokenSet(row.soru);
  const optionScores = row.options.map((option) => {
    const optionTokens = tokenSet(option.value);
    if (optionTokens.size < 3) return { ...option, score: 0, coverage: 0, match: null };
    let best = { score: 0, coverage: 0, match: null };
    for (const paragraph of loaded.paragraphs) {
      const coverage = [...optionTokens].filter((word) => paragraph.tokens.has(word)).length / optionTokens.size;
      if (coverage < 0.95) continue;
      const score = cosine(query, paragraph.tokens);
      if (score > best.score) best = { score, coverage, match: paragraph };
    }
    return { ...option, ...best };
  }).sort((a, b) => b.score - a.score);
  const best = optionScores[0];
  const margin = best.score - optionScores[1].score;
  if (!best.match || best.coverage < 0.95 || best.score < 0.4 || margin < 0.2) continue;
  if (/\b(?:Mülga|İptal)\b/iu.test((best.match.article.fikralar || []).join(' '))) continue;
  const place = category(law, best.match.article.no);
  if (!place) {
    kategoriDisi += 1;
    continue;
  }
  const [kanun, bolum] = place;
  const sourceIds = duplicates.map((item) => item.id).sort((a, b) => Number(a) - Number(b));
  const wrong = row.options.filter((option) => option.key !== best.key).map((option) => option.value);
  const header = String(best.match.article.fikralar?.[0] || '').trim();
  output.push({
    id: `ks-resmi-${sourceIds[0]}`,
    kaynakSoruId: sourceIds[0],
    kaynakSoruIds: sourceIds,
    kaynakHavuzlari: ['kamusinav_sorular.txt'],
    kanun,
    bolum,
    seviye: 'orta',
    tur: 'cikmis-benzeri',
    surum: '2026-12-08',
    kaynakTuru: 'kamusinav-resmi-metin-eslesmesi',
    madde: `${law} m. ${best.match.article.no}`,
    maddeler: [{ kanun: law, madde: String(best.match.article.no) }],
    kaynak: loaded.source.mevzuatUrl,
    mevzuatUrl: loaded.source.mevzuatUrl,
    mevzuatAlinti: [...new Set([header, best.match.text].filter(Boolean))].join('\n').slice(0, 3000),
    mevzuatAlintiKaynak: `public/dosyalar/gys-mevzuat/${loaded.code}.json`,
    mevzuatAlintiSurum: loaded.source.surum,
    soru: row.soru,
    dogru: [best.value],
    yanlis: wrong,
    aciklama: `İlgili madde: ${law} m. ${best.match.article.no}.\nHükmün özü: ${best.match.text}\nNeden doğru: Doğru seçenek, yürürlükteki resmî madde metnindeki hükümle örtüşmektedir.\nNerede karışır: Diğer seçenekler aynı alandaki yakın kavram, merci veya süreleri değiştirerek kurulmuştur.\nAklında kalsın: Sorudaki işlem ile resmî hükmün özne, koşul ve sonucunu birlikte eşleştir.`,
    guven: 70,
    pasif: true,
    pasifNeden: 'guven-esigi-altinda',
    cevapEslemeSkoru: Number(best.score.toFixed(3)),
    cevapEslemeFarki: Number(margin.toFixed(3)),
  });
  for (const id of sourceIds) linkedIds.add(id);
  activeStems.add(stem);
  uretilen += 1;
}

fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ incelenen, uretilen, kategoriDisi, toplamPaket: output.length }, null, 2));
