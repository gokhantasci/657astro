// node scripts/gys-adalet-deneme-denetim.mjs [çıktı.csv]
// Kullanıcı ekranıyla aynı profil, konu üyeliği, seçenek filtresi ve seçim yolu.
import {readFileSync, writeFileSync} from 'node:fs';
import {examPlan} from '../src/gys-panel/deneme.mjs';

const oku = ad => JSON.parse(readFileSync(new URL('../' + ad, import.meta.url), 'utf8'));
const agac = oku('src/gys-panel/agac.json');
const banka = new Map(oku('public/dosyalar/gys-sorular-havuz.json').map(q => [q.id,q]));
const [,profiller,,refs] = oku('src/gys-panel/katalog.json');
const satirlar = [['Profil','Unvan','Hedef','Katalog','Panel','Eksik','Karar','Eksik konular']];
const say = {};
for (const p of profiller) {
  const ids = new Set(p.units.flatMap(u => refs[u[3]]));
  const pool = Array.from(ids, id => banka.get(id)).filter(Boolean);
  const plan = p.target && p.planAvailable ? examPlan(agac[p.id],pool) : null;
  const eksik = plan ? plan.missing.reduce((s,t) => s+t.missing,0) : null;
  const durum = !p.target ? 'Arşiv' : !p.planAvailable ? 'Plan yok' :
    !plan ? 'Geçersiz plan' : plan.total !== p.target ? 'Hedef uyuşmuyor' :
    eksik ? 'Eksik' : plan.seq.length === p.target ? 'Kota dolu' : 'Seçim başarısız';
  say[durum] = (say[durum] ?? 0) + 1;
  const adet = plan ? (eksik ? plan.total-eksik : plan.seq.length) : null;
  satirlar.push([p.id,p.name,p.target,p.filled,adet,eksik, durum,
    plan?.missing.map(t => t.name+' −'+t.missing).join(' | ')]);
}
const alan = x => '"' + String(x ?? '').replaceAll('"','""') + '"';
const csv = satirlar.map(r => r.map(alan).join(';')).join('\r\n');
if (process.argv[2]) writeFileSync(process.argv[2], '\ufeff'+csv+'\r\n');
console.log(say);
for (const [id,,hedef,katalog,panel,eksik,karar] of satirlar.slice(1)) {
  if (eksik || (panel != null && panel !== katalog) || !['Kota dolu','Plan yok','Arşiv'].includes(karar))
    console.log(id,{hedef,katalog,panel,eksik,karar});
}
