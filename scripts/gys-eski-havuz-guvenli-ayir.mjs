import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'src', 'data');
const POOL = 'D:\\Eski Soru Havuzu';
const RAW = path.join(DATA, 'gys-sorular-eski-havuz-imported.json');
const INVENTORY = path.join(ROOT, 'docs', 'gys-eski-soru-havuzu-envanteri.json');

const read = (file) => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const json = (file) => JSON.parse(read(file));
const sha256 = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const normalize = (value) => String(value || '')
  .normalize('NFKC')
  .toLocaleLowerCase('tr-TR')
  .replace(/<[^>]*>/g, ' ')
  .replace(/[^a-z0-9çğıöşü]+/giu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const masterFile = path.join(POOL, 'ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json');
const contentFile = path.join(POOL, 'ADALET_BAKANLIGI_MASTER_ICERIK_DRIVE_WORDPRESS_YENIDEN_TARAMA_2026-10-04.json');
const kamusinavFile = path.join(POOL, 'kamusinav_sorular.txt');
const sorularFile = path.join(POOL, 'sorular.txt');

for (const file of [masterFile, contentFile, kamusinavFile, sorularFile, RAW]) {
  if (!fs.existsSync(file)) throw new Error(`Eksik kaynak: ${file}`);
}

// Ham master aktarımı asla doğrulanmış soru gibi yayımlanmaz. Kayıtlar
// kaybolmadan inceleme adayı olarak korunur; ayrı, özgün paket onaylandığında
// arsivSoruId ile izlenir.
const rawQuestions = json(RAW).map((question) => ({
  ...question,
  guven: Math.min(Number.isFinite(question.guven) ? question.guven : 70, 70),
  pasif: true,
  pasifNeden: 'ham-kaynak-resmi-dogrulama-bekliyor',
  denetimDurumu: 'kaynak-ve-icerik-denetimi-bekliyor',
}));
fs.writeFileSync(RAW, JSON.stringify(rawQuestions, null, 2) + '\n', 'utf8');

// Kılavuzun zorunlu alanlarını daha önce onaylanmış uyarlamalarda da
// tamamla. 85'in altındaki eski kayıtlar aktif bırakılmaz.
const surumVarsayimlari = new Map([
  ['gys-sorular-eski-havuz-denetlenen.json', '2026-12-05'],
  ['gys-sorular-meb8-inkilap-uyarlanmis.json', '2024-01-01'],
]);
for (const [fileName, defaultVersion] of surumVarsayimlari) {
  const file = path.join(DATA, fileName);
  const questions = json(file).map((question) => ({
    ...question,
    ...(!question.surum ? { surum: defaultVersion } : {}),
  }));
  fs.writeFileSync(file, JSON.stringify(questions, null, 2) + '\n', 'utf8');
}

for (const fileName of fs.readdirSync(DATA).filter((name) => /^gys-sorular.*\.json$/u.test(name))) {
  const file = path.join(DATA, fileName);
  const questions = json(file);
  let changed = false;
  const safeQuestions = questions.map((question) => {
    if (!question.pasif && typeof question.guven === 'number' && question.guven < 85) {
      changed = true;
      return {
        ...question,
        pasif: true,
        pasifNeden: 'guven-esigi-altinda',
        denetimDurumu: 'ajan-kuyruk',
      };
    }
    return question;
  });
  if (changed) fs.writeFileSync(file, JSON.stringify(safeQuestions, null, 2) + '\n', 'utf8');
}

const master = json(masterFile);
const masterStems = new Set(master.questions.map((q) => normalize(q.text)));

const kamusinavRows = read(kamusinavFile)
  .split('======================================================================')
  .map((block) => {
    const id = block.match(/SORU ID:\s*(\d+)/u)?.[1];
    const lines = block.split(/\r?\n/u).map((x) => x.trim()).filter(Boolean);
    return id ? { id, stem: lines[1] || '' } : null;
  })
  .filter(Boolean);

const soruRows = read(sorularFile)
  .split('============================================================')
  .map((block) => {
    const id = block.match(/SORU NO:\s*(\d+)/u)?.[1];
    const lines = block.split(/\r?\n/u).map((x) => x.trim()).filter(Boolean);
    return id ? { id, stem: lines.at(-1) || '' } : null;
  })
  .filter(Boolean);

const summarizeText = (rows) => {
  const normalized = rows.map((row) => normalize(row.stem));
  return {
    kayit: rows.length,
    benzersizKok: new Set(normalized).size,
    yinelenenSatir: rows.length - new Set(normalized).size,
    masterIleTamKokEslesmesi: normalized.filter((stem) => masterStems.has(stem)).length,
  };
};

const inventory = {
  uretilmeTarihi: '2026-12-06',
  politika: 'Ham kaynaklar yayina girmez. Yalniz resmi kaynakla dogrulanmis, ozgunlestirilmis ve guven puani en az 85 olan ayri paketler aktif olur.',
  kaynaklar: [masterFile, contentFile, kamusinavFile, sorularFile].map((file) => ({
    dosya: file,
    bayt: fs.statSync(file).size,
    sha256: sha256(file),
  })),
  master: {
    soru: master.questions.length,
    konu: Object.keys(master.topics || {}).length,
    profil: Object.keys(master.profiles || {}).length,
  },
  kamusinav: summarizeText(kamusinavRows),
  sadeceSorular: summarizeText(soruRows),
  hamAktarim: {
    soru: rawQuestions.length,
    aktif: rawQuestions.filter((q) => !q.pasif).length,
    pasif: rawQuestions.filter((q) => q.pasif).length,
  },
};

fs.writeFileSync(INVENTORY, JSON.stringify(inventory, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(inventory, null, 2));
