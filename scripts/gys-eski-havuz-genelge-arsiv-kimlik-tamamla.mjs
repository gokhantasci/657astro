import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const masterPath = 'D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json';
const dryRun = process.argv.includes('--dry-run');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const master = JSON.parse(fs.readFileSync(masterPath, 'utf8')).questions;

const normalize = (value) => String(value || '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[ıİ]/g, 'i').replace(/[şŞ]/g, 's').replace(/[ğĞ]/g, 'g')
  .toLocaleLowerCase('tr-TR').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
const topicCode = (topic) => String(topic || '').match(/^adalet_genelge_(.+)$/u)?.[1]?.replaceAll('_', '-') || '';
const masterByCodeAndStem = new Map();
for (const item of master) {
  const code = topicCode(item.topicId);
  if (!code) continue;
  const key = `${code}\0${normalize(item.text)}`;
  if (!masterByCodeAndStem.has(key)) masterByCodeAndStem.set(key, []);
  masterByCodeAndStem.get(key).push(item.id);
}

const exactEdited = new Map([
  ['genelge-bigmgenelgeler-0369-76a47808', 'ADL_GEN2012_20_CKKSTD40_0059'],
  ['genelge-bigmgenelgeler-0370-e030c633', 'ADL_GEN2012_20_CKKSTD40_0060'],
  ['genelge-bigmgenelgeler-0371-c88d19c2', 'ADL_GEN2012_20_CKKSTD40_0061'],
  ['genelge-bigmgenelgeler-0372-7528b98e', 'ADL_GEN2012_20_CKKSTD40_0062'],
  ['genelge-bigmgenelgeler-0373-dd58c2a0', 'ADL_GEN2012_20_CKKSTD40_0063'],
  ['genelge-bigmgenelgeler-0374-1518a76e', 'ADL_GEN2012_20_CKKSTD40_0064'],
  ['genelge-bigmgenelgeler-0375-5058d5d8', 'ADL_GEN2012_20_CKKSTD40_0065'],
  ['genelge-bigmgenelgeler-0376-e044f6fd', 'ADL_GEN2012_20_CKKSTD40_0066'],
  ['genelge-bigmgenelgeler-0377-ce1a8b70', 'ADL_GEN2012_20_CKKSTD40_0067'],
  ['genelge-bigmgenelgeler-0378-96f9f93f', 'ADL_GEN2012_20_CKKSTD40_0068'],
  ['genelge-bigmgenelgeler-0379-788adbb0', 'ADL_GEN2012_20_CKKSTD40_0069'],
  ['genelge-bigmgenelgeler-0380-b68e5128', 'ADL_GEN2012_20_CKKSTD40_0070'],
  ['genelge-bigmgenelgeler-0381-65e23d2d', 'ADL_GEN2012_20_CKKSTD40_0071'],
  ['genelge-bigmgenelgeler-0384-b0f6713f', 'ADL_GEN2012_20_CKKSTD40_0074'],
]);
const masterIds = new Set(master.map((item) => item.id));
let exact = 0;
let edited = 0;
let ambiguous = 0;
const byCode = {};

for (const question of questions) {
  if (question.arsivSoruId) continue;
  const code = String(question.kanun || '').match(/^adalet-genelge-(.+)$/u)?.[1] || '';
  if (!code) continue;
  let id = exactEdited.get(question.id);
  if (id) edited += 1;
  else {
    const ids = masterByCodeAndStem.get(`${code}\0${normalize(question.soru)}`) || [];
    if (ids.length > 1) {
      ambiguous += 1;
      continue;
    }
    id = ids[0];
    if (id) exact += 1;
  }
  if (!id || !masterIds.has(id)) continue;
  if (!dryRun) question.arsivSoruId = id;
  byCode[code] = (byCode[code] || 0) + 1;
}

if (!dryRun) fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ dryRun, exact, edited, ambiguous, toplam: exact + edited, byCode }, null, 2));
