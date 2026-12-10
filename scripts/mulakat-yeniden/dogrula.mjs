// Parça doğrulama: node scripts/mulakat-yeniden/dogrula.mjs parca-NN.json
import fs from 'node:fs';
const f = process.argv[2];
const ham = JSON.parse(fs.readFileSync('src/data/mulakat.json', 'utf8'));
const slugs = new Set(ham.map((x) => x.slug));
const p = JSON.parse(fs.readFileSync(f, 'utf8'));
const hata = [];
const gor = new Set();
let sorunlu = 0;
const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
for (const k of p) {
  if (!slugs.has(k.slug)) { hata.push(`${k.slug}: slug yok`); continue; }
  if (gor.has(k.slug)) hata.push(`${k.slug}: yinelenen`);
  gor.add(k.slug);
  if (k.sorunlu) { sorunlu++; continue; }
  const e = (m) => hata.push(`${k.slug}: ${m}`);
  if (!k.soru || k.soru.length < 10) e('soru kısa');
  if (/\*\*/.test(k.soru)) e('soruda ** var');
  if (/—/.test(JSON.stringify(k))) e('uzun tire');
  if (!Array.isArray(k.kisa) || !k.kisa.length) e('kisa boş');
  if (!k.cevap) e('cevap boş');
  if (!Array.isArray(k.y) || k.y.length < 5) e('y en az 5');
  const kisa = (k.kisa || []).map(norm);
  for (const x of k.kisa || []) if (String(x).length > 80) e(`kisa uzun: ${String(x).slice(0, 40)}`);
  const y = (k.y || []).map(norm);
  if (new Set(y).size !== y.length) e('yinelenen yanlış');
  for (const a of y) { if (kisa.includes(a)) e('yanlış = doğru'); if (a.length > 90) e('yanlış uzun'); }
}
console.log(`${p.length} kayıt, ${sorunlu} sorunlu, ${hata.length} hata`);
hata.slice(0, 40).forEach((h) => console.log(' -', h));
process.exit(hata.length ? 1 : 0);
