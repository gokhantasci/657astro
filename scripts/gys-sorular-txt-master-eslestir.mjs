import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const kaynakYolu = 'D:/Eski Soru Havuzu/sorular.txt';
const masterYolu = 'D:/Eski Soru Havuzu/ADALET_BAKANLIGI_MASTER_SORULAR_FINAL_SORU_URETIMI_TAMAMLANDI.json';
const uygula = process.argv.includes('--apply');

const norm = (deger) => String(deger || '').normalize('NFKD').replace(/\p{M}/gu, '')
  .toLocaleLowerCase('tr-TR').replace(/<[^>]+>/gu, ' ').replace(/[^a-z0-9çğıöşü]+/gu, ' ')
  .replace(/\s+/gu, ' ').trim();
const token = (deger) => new Set(norm(deger).split(' ').filter((x) => x.length > 2));
const jaccard = (a, b) => {
  const ortak = [...a].filter((x) => b.has(x)).length;
  return ortak / Math.max(1, a.size + b.size - ortak);
};
const yasaKodlari = (deger) => new Set([...String(deger || '').matchAll(/\b(2709|657|1136|2576|2577|2828|3071|3717|4734|4735|4787|492|4982|5018|5070|5176|5235|5237|5271|5275|5302|5393|5395|5442|5510|6100|6245|6284|7201)\b/gu)].map((m) => m[1]));

const kaynak = [...fs.readFileSync(kaynakYolu, 'utf8').matchAll(/SORU NO:\s*(\d+)\s*\r?\nBildirilen soru #[^·\r\n]*·\s*([^\r\n]+)\s*\r?\n([\s\S]*?)(?=\r?\n={10,}|$)/gu)]
  .map((m) => ({ id: m[1], kategori: m[2].trim(), soru: m[3].trim() }));
const master = JSON.parse(fs.readFileSync(masterYolu, 'utf8')).questions.map((q) => ({
  id: q.id, soru: q.text, tokens: token(q.text), kodlar: yasaKodlari(`${q.text} ${q.solution || ''}`),
}));

const tokenBelge = new Map();
for (let i = 0; i < master.length; i += 1) for (const t of master[i].tokens) {
  if (!tokenBelge.has(t)) tokenBelge.set(t, []);
  tokenBelge.get(t).push(i);
}

const dosyalar = fs.readdirSync(dataDir).filter((x) => /^gys-sorular.*\.json$/u.test(x)).sort();
const veriler = new Map(dosyalar.map((dosya) => [dosya, JSON.parse(fs.readFileSync(path.join(dataDir, dosya), 'utf8'))]));
const aktifMaster = new Map();
const bagli = new Set();
for (const [dosya, sorular] of veriler) for (const q of sorular) {
  for (const id of q.kaynakSorularTxtIds || []) bagli.add(String(id));
  if (!q.pasif && q.arsivSoruId && !aktifMaster.has(q.arsivSoruId)) aktifMaster.set(q.arsivSoruId, { dosya, q });
}

const gruplar = Map.groupBy(kaynak.filter((q) => !bagli.has(q.id)), (q) => norm(q.soru));
const degisen = new Set();
const sayac = { satir: kaynak.length, tekilAday: gruplar.size, zatenBagli: bagli.size, eslesenKok: 0, yeniBaglananKimlik: 0, aktifHedefYok: 0, belirsiz: 0 };
const ornekler = [];
for (const aynilar of gruplar.values()) {
  const k = aynilar[0];
  const kt = token(k.soru);
  if (kt.size < 5) continue;
  const nadir = [...kt].map((t) => [t, tokenBelge.get(t) || []]).filter(([, ids]) => ids.length)
    .sort((a, b) => a[1].length - b[1].length).slice(0, 5);
  const adayIds = new Set(nadir.flatMap(([, ids]) => ids));
  const kKod = yasaKodlari(`${k.kategori} ${k.soru}`);
  const adaylar = [...adayIds].map((i) => ({ m: master[i], skor: jaccard(kt, master[i].tokens) }))
    .filter(({ m, skor }) => {
      if (skor < 0.80) return false;
      if (!kKod.size || !m.kodlar.size) return true;
      return [...kKod].some((x) => m.kodlar.has(x));
    }).sort((a, b) => b.skor - a.skor);
  if (!adaylar.length) continue;
  if (adaylar[1] && Math.abs(adaylar[0].skor - adaylar[1].skor) < 0.02) { sayac.belirsiz += aynilar.length; continue; }
  const enIyi = adaylar[0];
  const hedef = aktifMaster.get(enIyi.m.id);
  if (!hedef) { sayac.aktifHedefYok += aynilar.length; continue; }
  const ids = new Set((hedef.q.kaynakSorularTxtIds || []).map(String));
  for (const q of aynilar) ids.add(q.id);
  hedef.q.kaynakSorularTxtIds = [...ids].sort((a, b) => Number(a) - Number(b));
  hedef.q.kaynakHavuzlari = [...new Set([...(hedef.q.kaynakHavuzlari || []), 'sorular.txt'])];
  degisen.add(hedef.dosya);
  sayac.eslesenKok += 1;
  sayac.yeniBaglananKimlik += aynilar.length;
  if (ornekler.length < 15) ornekler.push({ ids: aynilar.map((x) => x.id), kategori: k.kategori, skor: Number(enIyi.skor.toFixed(3)), kaynakKok: k.soru, masterId: enIyi.m.id, masterKok: enIyi.m.soru });
}

if (uygula) for (const dosya of degisen) fs.writeFileSync(path.join(dataDir, dosya), `${JSON.stringify(veriler.get(dosya), null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ uygula, ...sayac, degisenDosya: degisen.size, ornekler }, null, 2));
