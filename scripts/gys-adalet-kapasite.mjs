// Sadece dağılımı kayıtlı derslerin tekil soru kapasitesini ölçer. Deneme açmaz.
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function kapasite(profile, refs, bank) {
  const units = profile.units;
  if (!units.length || units.some(u => !Number.isInteger(u[2]) || u[2] <= 0)
      || units.reduce((s,u) => s + u[2], 0) !== profile.target) return null;
  const ids = units.map(u => refs[u[3]].filter(id => {
    const q = bank.get(id);
    if (!q || q.pasif || q.dogru.length !== 1 || q.yanlis.length < 4) return false;
    const options = [...q.dogru, ...q.yanlis.slice(0,4)].map(s => s.trim());
    return options.every(Boolean) && new Set(options).size === 5;
  }));
  // Aynı soruyu paylaşan dersler için daha önce ayrılan soruyu gerekirse değiştir.
  const used = new Map();
  function assign(i, seen) {
    if (seen.has(i)) return false;
    seen.add(i);
    for (const id of ids[i]) {
      if (!used.has(id) || assign(used.get(id), seen)) {
        used.set(id, i);
        return true;
      }
    }
    return false;
  }
  const missing = [];
  for (const [i,unit] of units.entries()) {
    let left = unit[2];
    while (left && assign(i, new Set())) left--;
    if (left) missing.push({ders:unit[0],eksik:left});
  }
  return {adet:used.size, eksikler:missing};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = s => JSON.parse(readFileSync(new URL('../'+s, import.meta.url),'utf8'));
  const [,profiles,,refs] = read('src/gys-panel/katalog.json');
  const bank = new Map(read('public/dosyalar/gys-sorular-havuz.json').map(q=>[q.id,q]));
  const report = profiles.filter(p => p.target && !p.planAvailable).map(p => ({
    id:p.id, kaynak:p.sourceUrl, hedef:p.target, kapasite:kapasite(p,refs,bank)
  }));
  const counted = report.filter(p=>p.kapasite);
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(report,null,2)+'\n');
  console.log({incelenen:report.length, dagilimEksik:report.length-counted.length,
    olculen:counted.length, dolu:counted.filter(p=>p.hedef===p.kapasite.adet).length,
    acik:counted.reduce((n,p)=>n+p.hedef-p.kapasite.adet,0)});
}
