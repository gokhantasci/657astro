import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const kaynakYolu = 'D:/Eski Soru Havuzu/kamusinav_sorular.txt';
const masterYolu = 'D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json';
const uygula = process.argv.includes('--apply');

const norm = (deger) => String(deger || '')
  .normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('tr-TR')
  .replace(/<[^>]+>/gu, ' ').replace(/[^a-z0-9çğıöşü]+/gu, ' ')
  .replace(/\s+/gu, ' ').trim();
const token = (deger) => new Set(norm(deger).split(' ').filter((x) => x.length > 2));
const jaccard = (a, b) => {
  const ortak = [...a].filter((x) => b.has(x)).length;
  return ortak / Math.max(1, a.size + b.size - ortak);
};

const kamusinav = fs.readFileSync(kaynakYolu, 'utf8').split(/={20,}/u).map((blok) => {
  const id = blok.match(/SORU ID:\s*(\d+)/u)?.[1];
  const satirlar = blok.split(/\r?\n/u).map((x) => x.trim()).filter(Boolean);
  const sira = satirlar.findIndex((x) => /SORU ID:/u.test(x));
  const secenekler = satirlar.slice(sira + 2).map((x) => x.match(/^[A-E]\)\s*(.+)$/u)?.[1]).filter(Boolean);
  return id && sira >= 0 && secenekler.length >= 4 ? { id, soru: satirlar[sira + 1], secenekler } : null;
}).filter(Boolean);
const master = JSON.parse(fs.readFileSync(masterYolu, 'utf8')).questions.map((q) => ({
  id: q.id,
  soru: q.text,
  secenekler: Object.values(q.options || {}),
  dogru: q.options?.[q.answer || q.correct_answer],
})).filter((q) => q.dogru && q.secenekler.length >= 4);

const secenekIndeksi = new Map();
for (let i = 0; i < master.length; i += 1) for (const secenek of new Set(master[i].secenekler.map(norm))) {
  if (!secenekIndeksi.has(secenek)) secenekIndeksi.set(secenek, []);
  secenekIndeksi.get(secenek).push(i);
}

const dosyalar = fs.readdirSync(dataDir).filter((x) => /^gys-sorular.*\.json$/u.test(x)).sort();
const veriler = new Map(dosyalar.map((dosya) => [dosya, JSON.parse(fs.readFileSync(path.join(dataDir, dosya), 'utf8'))]));
const aktifMaster = new Map();
const bagli = new Set();
for (const [dosya, sorular] of veriler) for (const q of sorular) {
  for (const id of [q.kaynakSoruId, ...(q.kaynakSoruIds || [])]) if (/^\d+$/u.test(String(id || ''))) bagli.add(String(id));
  if (!q.pasif && q.arsivSoruId && !aktifMaster.has(q.arsivSoruId)) aktifMaster.set(q.arsivSoruId, { dosya, q });
}

const degisen = new Set();
const sayac = { kaynak: kamusinav.length, zatenBagli: 0, tamBesSecenek: 0, dortSecenekVeKok: 0, eslestiAktifYok: 0, yeniBaglanan: 0, belirsiz: 0 };
const ornekler = [];
for (const k of kamusinav) {
  if (bagli.has(k.id)) { sayac.zatenBagli += 1; continue; }
  const kSec = new Set(k.secenekler.map(norm));
  const adaySay = new Map();
  for (const sec of kSec) for (const i of secenekIndeksi.get(sec) || []) adaySay.set(i, (adaySay.get(i) || 0) + 1);
  const adaylar = [...adaySay].filter(([, ortak]) => ortak >= 4).map(([i, ortak]) => {
    const m = master[i];
    return { m, ortak, kok: jaccard(token(k.soru), token(m.soru)) };
  // Aynı beş seçenek, özellikle süre ve kurum sorularında farklı köklerde de
  // tekrar edebilir. Seçenek örtüşmesi tek başına kimlik kanıtı değildir.
  }).filter((x) => x.kok >= 0.70)
    .sort((a, b) => b.ortak - a.ortak || b.kok - a.kok);
  if (!adaylar.length || (adaylar[1] && adaylar[0].ortak === adaylar[1].ortak && Math.abs(adaylar[0].kok - adaylar[1].kok) < 0.03)) {
    if (adaylar.length) sayac.belirsiz += 1;
    continue;
  }
  const enIyi = adaylar[0];
  if (enIyi.ortak === 5) sayac.tamBesSecenek += 1; else sayac.dortSecenekVeKok += 1;
  const hedef = aktifMaster.get(enIyi.m.id);
  if (!hedef) { sayac.eslestiAktifYok += 1; continue; }
  const dogruKaynakta = k.secenekler.some((x) => norm(x) === norm(enIyi.m.dogru));
  if (!dogruKaynakta) { sayac.belirsiz += 1; continue; }
  const kimlikler = new Set([hedef.q.kaynakSoruId, ...(hedef.q.kaynakSoruIds || [])].map(String).filter((x) => /^\d+$/u.test(x)));
  kimlikler.add(k.id);
  hedef.q.kaynakSoruIds = [...kimlikler].sort((a, b) => Number(a) - Number(b));
  hedef.q.kaynakHavuzlari = [...new Set([...(hedef.q.kaynakHavuzlari || []), 'kamusinav_sorular.txt'])];
  degisen.add(hedef.dosya);
  sayac.yeniBaglanan += 1;
  if (ornekler.length < 12) ornekler.push({
    id: k.id, arsivSoruId: enIyi.m.id, ortakSecenek: enIyi.ortak,
    kokBenzerligi: Number(enIyi.kok.toFixed(3)), kaynakKok: k.soru,
    masterKok: enIyi.m.soru, dogru: enIyi.m.dogru,
  });
}

if (uygula) for (const dosya of degisen) fs.writeFileSync(path.join(dataDir, dosya), `${JSON.stringify(veriler.get(dosya), null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ uygula, ...sayac, degisenDosya: degisen.size, ornekler }, null, 2));
