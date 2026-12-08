import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const { kapsamIhlalleri } = await import(`file://${path.join(root, 'scripts', 'gys-kapsam-denetim.mjs')}`);

const normalize = (value) => String(value || '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9çğıöşü]+/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const pendingById = new Map((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor')
  .map((item) => [item.id, item]));
const masterByStem = new Map(master
  .filter((item) => pendingById.has(item.id))
  .map((item) => [normalize(item.text), item]));
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

let kimlikEklenen = 0;
let bolumDuzeltilen = 0;
let onculDuzeltilen = 0;
const bolumler = {};

for (const question of questions) {
  if (!question.pasif || !['5271', '6100', '657', '5442', '5302', '5393', '63', '5275', '5237', '4721', '1136', '2709', '2802', 'cocuk-teslim-yon', '2577', '2576', '5235', '5395', '5070', '7201', '3071', '5018', '6245', '4734', '492', '2828', '3717', '5510', '4787', '4787-6284', '1-cbk', 'adalet-gys', 'adalet-atama', 'adalet-disiplin', 'adli-destek-yon', 'uets-yon', 'tebligat-yon', 'idari-yazi', 'adli-yazi', 'uyap-hukuk-ceza'].includes(String(question.kanun))) continue;
  const masterQuestion = masterByStem.get(normalize(question.soru));
  if (!masterQuestion) continue;
  const audit = pendingById.get(masterQuestion.id);
  if (!question.arsivSoruId) {
    question.arsivSoruId = masterQuestion.id;
    kimlikEklenen += 1;
  }

  const candidates = [question.bolum, ...(audit?.bolumAdaylari || [])].filter(Boolean);
  if (kapsamIhlalleri({ ...question, havuz: 'gys' }).length) {
    const valid = [...new Set(candidates)].find((bolum) =>
      kapsamIhlalleri({ ...question, bolum, havuz: 'gys' }).length === 0);
    if (valid && valid !== question.bolum) {
      question.bolum = valid;
      bolumDuzeltilen += 1;
      bolumler[valid] = (bolumler[valid] || 0) + 1;
    }
  }

  const match = String(question.soru).match(/^([^\n]+\?)\s*\n(I\.\s[\s\S]+)$/u);
  if (match) {
    question.soru = `${match[2].trim()}\n\n${match[1].trim()}`;
    onculDuzeltilen += 1;
  }
}

fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ kimlikEklenen, bolumDuzeltilen, onculDuzeltilen, bolumler }, null, 2));
