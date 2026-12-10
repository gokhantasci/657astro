// Parçaları mulakat.json ve mulakat-celdiriciler.json içine işler. Kullanım: node scripts/mulakat-yeniden/birlestir.mjs
import fs from 'node:fs';
const dizin = 'scripts/mulakat-yeniden';
const mp = 'src/data/mulakat.json';
const cp = 'src/data/mulakat-celdiriciler.json';
const ham = JSON.parse(fs.readFileSync(mp, 'utf8'));
const cel = JSON.parse(fs.readFileSync(cp, 'utf8'));
const girdi = new Map();
for (const f of fs.readdirSync(dizin).filter((x) => /^parca-\d+\.json$/.test(x))) {
  for (const k of JSON.parse(fs.readFileSync(`${dizin}/${f}`, 'utf8'))) girdi.set(k.slug, k);
}
let uygulanan = 0, sorunlu = 0, eksik = 0;
const sorunluListe = [];
for (const s of ham) {
  const k = girdi.get(s.slug);
  if (!k) { eksik++; continue; }
  if (k.sorunlu) { sorunlu++; sorunluListe.push({ slug: s.slug, neden: k.sorunlu }); continue; }
  s.soru = k.soru.trim();
  s.cevap = k.cevap.trim();
  s.kisa = k.kisa.map((x) => x.trim());
  delete s.aciklama;
  cel[s.slug] = k.y.map((x) => x.trim());
  uygulanan++;
}
fs.writeFileSync(mp, JSON.stringify(ham, null, 2) + '\n');
fs.writeFileSync(cp, JSON.stringify(cel, null, 2) + '\n');
fs.writeFileSync(`${dizin}/sorunlu.json`, JSON.stringify(sorunluListe, null, 2) + '\n');
console.log({ uygulanan, sorunlu, eksik, toplam: ham.length });
