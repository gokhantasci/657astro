// Kapsamdaki her madde için aktif GYS sorusu sayısını raporlar (soru üretim önceliği).
import fs from 'node:fs';
import path from 'node:path';
import { kapsamIhlalleri } from './gys-kapsam-denetim.mjs';
const root = path.resolve(import.meta.dirname, '..');
const dir = path.join(root, 'public', 'dosyalar', 'gys-mevzuat');
const sayac = new Map();
for (const f of fs.readdirSync(path.join(root, 'src', 'data')).filter((x) => /^gys-sorular.*\.json$/.test(x))) {
  const j = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', f), 'utf8'));
  for (const q of Array.isArray(j) ? j : j.sorular) {
    if (q.pasif) continue;
    for (const m of q.maddeler || []) { const k = `${m.kanun}:${m.madde}`; sayac.set(k, (sayac.get(k) || 0) + 1); }
  }
}
const rapor = [];
for (const f of fs.readdirSync(dir).filter((x) => /^\d+\.json$/.test(x))) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  let kapsamda = 0, ornekli = 0, yetersiz = [];
  for (const md of d.maddeler) {
    if (/_\d+$/.test(md.id) || !md.fikralar?.length) continue;
    const b = (d.bolumler || []).find((x) => !kapsamIhlalleri({ havuz: 'gys', bolum: x, tur: 'madde', maddeler: [{ kanun: d.kod, madde: md.no }] }).length);
    if (!b) continue;
    kapsamda++;
    const n = sayac.get(`${d.kod}:${md.no}`) || 0;
    if (n > 0) ornekli++; else yetersiz.push(md.no);
  }
  rapor.push({ kod: d.kod, kapsamda, ornekli, eksik: kapsamda - ornekli, eksikMaddeler: yetersiz });
}
rapor.sort((a, b) => b.eksik - a.eksik);
fs.writeFileSync(path.join(root, 'docs', 'gys-madde-kapsama.json'), JSON.stringify(rapor, null, 1));
for (const r of rapor.slice(0, 25)) console.log(r.kod, `kapsamda ${r.kapsamda}`, `sorulu ${r.ornekli}`, `eksik ${r.eksik}`);
console.log('toplam eksik', rapor.reduce((s, r) => s + r.eksik, 0));
