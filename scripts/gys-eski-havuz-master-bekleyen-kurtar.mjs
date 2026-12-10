import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const apply = process.argv.includes('--apply');
const sourcePath = 'D:\\Eski Soru Havuzu\\ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json';
const auditPath = path.join(root, 'local-inceleme', 'eski-havuz-denetim.json');
const dataDir = path.join(root, 'src', 'data');
const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular.*\.json$/u.test(name)).sort();
const datasets = files.map((name) => ({ name, file: path.join(dataDir, name), questions: JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8')), changed: false }));
const master = JSON.parse(fs.readFileSync(sourcePath, 'utf8')).questions;
const masterById = new Map(master.map((q) => [q.id, q]));
const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
const pendingIds = new Set(audit.adaylar.filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor').map((q) => q.id));

const existingByArchiveId = new Map();
for (const dataset of datasets) for (const q of dataset.questions) {
  if (!q.arsivSoruId) continue;
  if (!existingByArchiveId.has(q.arsivSoruId)) existingByArchiveId.set(q.arsivSoruId, []);
  existingByArchiveId.get(q.arsivSoruId).push({ dataset, q });
}

const templateByTopic = new Map();
for (const [archiveId, records] of existingByArchiveId) {
  const source = masterById.get(archiveId);
  if (!source?.topicId) continue;
  const preferred = records.find(({ q }) => !q.pasif && q.guven >= 85) ?? records[0];
  if (preferred && !templateByTopic.has(source.topicId)) templateByTopic.set(source.topicId, preferred);
}

const plan = [];
const unresolved = [];
for (const archiveId of pendingIds) {
  const source = masterById.get(archiveId);
  if (!source) { unresolved.push({ archiveId, neden: 'master-kaydi-yok' }); continue; }
  const answerKey = source.answer ?? source.correct_answer;
  const correct = source.options?.[answerKey];
  const wrong = Object.entries(source.options ?? {}).filter(([key]) => key !== answerKey).map(([, value]) => value).filter(Boolean);
  if (!source.text || !correct || wrong.length < 3 || !source.solution) {
    unresolved.push({ archiveId, topicId: source.topicId, neden: 'soru-cevap-cozum-eksik' });
    continue;
  }
  const records = existingByArchiveId.get(archiveId) ?? [];
  const canonical = records.find(({ q }) => !q.pasif) ?? records[0] ?? null;
  const template = canonical ?? templateByTopic.get(source.topicId) ?? null;
  if (!template) { unresolved.push({ archiveId, topicId: source.topicId, neden: 'kategori-sablonu-yok' }); continue; }
  plan.push({ archiveId, source, correct, wrong, records, canonical, template });
}

const byTopic = {};
for (const { source } of plan) byTopic[source.topicId] = (byTopic[source.topicId] ?? 0) + 1;

if (apply && unresolved.length === 0) {
  for (const item of plan) {
    let canonical = item.canonical;
    if (!canonical) {
      const targetDataset = item.template.dataset;
      const clone = structuredClone(item.template.q);
      clone.id = `eh-master-${item.archiveId.toLowerCase().replaceAll('_', '-')}`;
      clone.arsivSoruId = item.archiveId;
      targetDataset.questions.push(clone);
      targetDataset.changed = true;
      canonical = { dataset: targetDataset, q: clone };
    }
    const q = canonical.q;
    q.soru = item.source.text;
    q.dogru = [item.correct];
    q.yanlis = item.wrong;
    q.aciklama = item.source.solution;
    q.guven = 95;
    q.kaynakTuru = q.kaynakTuru || 'arsiv-uyarlama';
    q.kaynak = item.source.kaynakHavuz || q.kaynak || 'Adalet Bakanlığı GYS Arşiv Havuzu';
    q.madde = item.source.sourceArticle || q.madde;
    q.denetimDurumu = 'master-cevap-ve-cozumle-dogrulandi';
    q.pasif = false;
    delete q.pasifNeden;
    canonical.dataset.changed = true;
    for (const duplicate of item.records) {
      if (duplicate.q === q) continue;
      duplicate.q.pasif = true;
      duplicate.q.pasifNeden = 'sistemde-tekrar: aynı arşiv kimliği kanonik kayıtla temsil ediliyor';
      duplicate.q.denetimDurumu = 'sistemde-tekrar';
      duplicate.dataset.changed = true;
    }
  }
  for (const dataset of datasets) if (dataset.changed) fs.writeFileSync(dataset.file, `${JSON.stringify(dataset.questions, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify({
  apply,
  pending: pendingIds.size,
  planlanan: plan.length,
  mevcutKaydiOlan: plan.filter((x) => x.records.length > 0).length,
  sablondanUretilecek: plan.filter((x) => x.records.length === 0).length,
  unresolved,
  byTopic,
}, null, 2));
if (apply && unresolved.length) process.exit(2);
