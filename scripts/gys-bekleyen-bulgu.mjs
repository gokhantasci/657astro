import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const topic = process.argv[2] || '';
const report = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const normalize = (value) => String(value || '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9çğıöşü]+/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const pendingIds = new Set((report.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && (!topic || item.konu === topic))
  .map((item) => item.id));
const pendingStems = new Set(master.filter((item) => pendingIds.has(item.id)).map((item) => normalize(item.text)));
const { loadAllRecords } = await import(`file://${path.join(root, 'local-inceleme', 'kayitlar.mjs')}`);
const { denetle } = await import(`file://${path.join(root, 'local-inceleme', 'kurallar.mjs')}`);
const rows = loadAllRecords().filter((row) => row.dosya === 'gys-sorular-eski-havuz-imported.json'
  && pendingStems.has(normalize(row.soru)));
const ruleCounts = {};
const scores = {};
const examples = [];
for (const row of rows) {
  const result = denetle(row, { soruSayac: new Map() });
  scores[result.guven] = (scores[result.guven] || 0) + 1;
  for (const finding of result.bulgular) {
    const key = `${finding.seviye}:${finding.kural}`;
    ruleCounts[key] = (ruleCounts[key] || 0) + 1;
  }
  if (examples.length < 40 && result.guven < 85) examples.push({
    id: row.id,
    guven: result.guven,
    soru: row.soru,
    madde: row.madde,
    bulgular: result.bulgular.map((finding) => `${finding.seviye}:${finding.kural}:${finding.mesaj}`),
  });
}

console.log(JSON.stringify({ topic, pendingIds: pendingIds.size, bulunan: rows.length, scores, ruleCounts, examples }, null, 2));
