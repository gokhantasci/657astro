// Aynı soru/kart/süre/ceza dosyaları iki yerde değiştiğinde (ör. yerel çalışma ve botlar ya da başka oturum)
// git birleştirmesi çakışırsa kayıt (id) ve alan düzeyinde üç yönlü birleştirir.
// Kullanım (çakışmalı `git merge` sonrası):  node scripts/gys-kayit-birlestir.mjs <dosya>...
//   base: merge-base, ours: :2, theirs: :3. İki taraf aynı alanı değiştirdiyse OURS_ALAN alanlarında bizimki, diğerlerinde karşı tarafın değeri kazanır.
// Ardından: kural denetimi + havuz eşitleme + `node scripts/gys-paketle.mjs`, sonra `git add` ve commit.
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const OURS_ALAN = new Set(['maddeler', 'pasif', 'pasifNeden', 'kanun', 'bolum', 'guven', 'bolumler']);
const git = (a) => execSync('git ' + a, { maxBuffer: 1 << 29, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
const oku = (ref, f) => { try { return JSON.parse(git(`show ${ref}:${f}`)); } catch { return null; } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const dosyalar = process.argv.slice(2);
if (!dosyalar.length) { console.error('Dosya verin.'); process.exit(2); }

let mb = '';
try { mb = git('merge-base HEAD MERGE_HEAD').trim(); } catch { console.error('Birleştirme sürmüyor (MERGE_HEAD yok).'); process.exit(2); }

for (const f of dosyalar) {
  const b = new Map((oku(mb, f) ?? []).map((x) => [x.id, x]));
  const O = new Map((oku(':2', f) ?? []).map((x) => [x.id, x]));
  const T = new Map((oku(':3', f) ?? []).map((x) => [x.id, x]));
  const cikti = [];
  let alanCakisma = 0;
  for (const id of [...O.keys(), ...[...T.keys()].filter((k) => !O.has(k))]) {
    const bb = b.get(id), o = O.get(id), t = T.get(id);
    if (!o) { if (!(bb && eq(bb, t))) cikti.push(t); continue; }
    if (!t) { if (!(bb && eq(bb, o))) cikti.push(o); continue; }
    if (!bb) { cikti.push(eq(o, t) ? o : { ...t, ...Object.fromEntries(Object.entries(o).filter(([k]) => OURS_ALAN.has(k))) }); continue; }
    if (eq(o, bb)) { cikti.push(t); continue; }
    if (eq(t, bb)) { cikti.push(o); continue; }
    const r = {};
    for (const k of new Set([...Object.keys(o), ...Object.keys(t)])) {
      if (eq(o[k], bb[k])) r[k] = t[k];
      else if (eq(t[k], bb[k]) || eq(o[k], t[k])) r[k] = o[k];
      else { alanCakisma++; r[k] = OURS_ALAN.has(k) ? o[k] : t[k]; }
      if (r[k] === undefined) delete r[k];
    }
    cikti.push(r);
  }
  fs.writeFileSync(f, JSON.stringify(cikti, null, 2) + '\n');
  console.log(`${f}: ${cikti.length} kayıt, iki tarafta da değişen alan ${alanCakisma}`);
}
