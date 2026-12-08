import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const denetimPath = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');
const normalize = (value) => String(value || '')
  .toLocaleLowerCase('tr-TR')
  .replace(/[^a-z0-9çğıöşü]+/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const denetim = JSON.parse(fs.readFileSync(denetimPath, 'utf8'));
const master = JSON.parse(fs.readFileSync('D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json', 'utf8')).questions;
const pendingIds = new Set((denetim.adaylar || [])
  .filter((item) => item.durum === 'kaynak-ve-icerik-denetimi-bekliyor')
  .map((item) => item.id));
const pendingMasterStems = new Set(master
  .filter((item) => pendingIds.has(item.id))
  .map((item) => normalize(item.text)));

const { loadAllRecords } = await import(`file://${path.join(root, 'local-inceleme', 'kayitlar.mjs')}`);
const { denetle } = await import(`file://${path.join(root, 'local-inceleme', 'kurallar.mjs')}`);

const records = loadAllRecords().filter((row) =>
  row.dosya.startsWith('gys-sorular-eh-')
  || row.dosya === 'gys-sorular-eski-havuz-imported.json'
  || row.dosya === 'gys-sorular-kamusinav-resmi-eslesme.json');
const byFile = new Map();
for (const row of records) {
  if (!byFile.has(row.dosya)) byFile.set(row.dosya, []);
  byFile.get(row.dosya).push(row);
}

const promotedByArchiveId = new Map();
let aday = 0;
let etkinlestirilen = 0;
let bekleyen = 0;

for (const [file, rows] of byFile) {
  const filePath = path.join(dataDir, file);
  const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let changed = false;

  for (const row of rows) {
    const question = questions[row.index];
    const hamMaster = question?.pasifNeden === 'ham-kaynak-resmi-dogrulama-bekliyor';
    if (!question?.pasif
      || (!hamMaster && question.pasifNeden !== 'guven-esigi-altinda')
      || (hamMaster && !question.mevzuatAlintiKaynak)
      || (file === 'gys-sorular-eski-havuz-imported.json'
        && !pendingIds.has(question.arsivSoruId)
        && !pendingMasterStems.has(normalize(question.soru)))) continue;
    aday += 1;

    const result = denetle(row, { soruSayac: new Map() });
    question.guven = result.guven;
    changed = true;
    if (result.guven < 85) {
      bekleyen += 1;
      continue;
    }

    delete question.pasif;
    delete question.pasifNeden;
    delete question.denetimDurumu;
    etkinlestirilen += 1;
    if (question.arsivSoruId) promotedByArchiveId.set(question.arsivSoruId, question);
  }

  if (changed) fs.writeFileSync(filePath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

let denetimGuncellenen = 0;
if (fs.existsSync(denetimPath)) {
  const denetim = JSON.parse(fs.readFileSync(denetimPath, 'utf8'));
  for (const adayKaydi of denetim.adaylar || []) {
    const question = promotedByArchiveId.get(adayKaydi.id);
    if (!question) continue;
    adayKaydi.durum = 'aktif-havuza-aktarildi';
    adayKaydi.sorunlar = (adayKaydi.sorunlar || []).filter((x) => x !== 'guven-esigi-altinda');
    adayKaydi.aktifSoru = {
      id: question.id,
      bolum: question.bolum,
      maddeler: question.maddeler || [],
      kaynak: question.kaynak || question.mevzuatUrl || '',
    };
    denetimGuncellenen += 1;
  }
  denetim.ozet.durumlar = (denetim.adaylar || []).reduce((acc, item) => {
    acc[item.durum] = (acc[item.durum] || 0) + 1;
    return acc;
  }, {});
  fs.writeFileSync(denetimPath, `${JSON.stringify(denetim, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({ aday, etkinlestirilen, bekleyen, denetimGuncellenen }, null, 2));
