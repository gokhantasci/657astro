import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';

const { kok } = JSON.parse(readFileSync(new URL('../src/data/gys-agac.json', import.meta.url), 'utf8'));
function rows(n) { return [n, ...(n.cocuklar ?? []).flatMap(rows)]; }
const all = rows(kok);
const ids = new Map(all.map(n => [n.id,n]));
assert.equal(ids.size, all.length, 'Yinelenen kategori kimliği');
const titles = n => rows(n).filter(x => x.tur === 'unvan');
const leaves = n => rows(n).filter(x => !x.cocuklar?.length);
const sum = a => a.reduce((s,x) => s + (x.soruKotasi ?? 0),0);
for (const [id,count] of Object.entries({
  'adalet-bakanligi':22, 'cte-genel-mudurlugu':20, 'sgk':2, 'tkgm':3, 'gsb':21,
  'kurum-uludag-uni-gys-uds':22, 'kurum-gazi-uni-gys-uds':47, 'icisleri-bakanligi':21
})) assert.equal(titles(ids.get(id)).length, count, id);
assert.equal(titles(ids.get('adalet-bakanligi')).filter(x=>x.sinavSureDk===80).length,12);
for (const t of titles(kok)) {
  assert.ok(leaves(t).every(x=>x.tur==='unite' || x.tur==='konu'), t.id);
  if (t.sinavSoruSayisi && t.cocuklar.every(c=>c.soruKotasi)) {
    assert.equal(sum(t.cocuklar),t.sinavSoruSayisi,t.id);
  }
}
for (const [id,n,q] of [
  ['hmgs',20,120],['iyos',20,120],['arabuluculuk-sinavi',13,60],
  ['mtsk-esina',4,50],['uzlastirmaci-sinavi',7,100],['sgk-sef-2027',20,100],['sgk-memur-2027',11,100],
  ['tkgm-gys-2027',19,50],['tkgm-tekniker-merkez',27,50],['tkgm-tekniker-tasra',27,50]
]) {
  const exam=ids.get(id);
  assert.equal(leaves(exam).length,n,id);
  assert.equal(exam.sinavSoruSayisi,q,id);
  assert.match(exam.kapsamKaynakUrl ?? exam.resmiEk2Url,/^https:\/\/[a-z0-9.-]+\.gov\.tr\//i);
  if (id!=='uzlastirmaci-sinavi') assert.equal(sum(exam.cocuklar),q,id);
}
assert.deepEqual(leaves(ids.get('mtsk-esina')).map(x=>x.soruKotasi),[12,23,9,6]);
assert.deepEqual(ids.get('arabuluculuk-sinavi').cocuklar.map(x=>x.soruKotasi),[8,14,36,2]);
for(const x of [...titles(ids.get('sgk')),...titles(ids.get('uludag-uni-gys-uds-gys'))]) {
  assert.equal(sum(leaves(x)),x.sinavSoruSayisi,x.id);
}
assert.ok(!leaves(ids.get('sgk-memur-2027')).some(x=>x.ad.includes('5018')));
const result = { roots: kok.cocuklar.length, paths: titles(kok).length, nodes: all.length };
if(process.argv[2]) {
  const {ozet}=JSON.parse(readFileSync(process.argv[2],'utf8'));
  for(const t of titles(kok)) {
    const summary=ozet[t.id];
    assert.ok(summary,t.id);
    if(t.sadeceCalisma) assert.ok(!summary.deneme?.tam,t.id);
  }
  for(const id of ['arabuluculuk-sinavi','mtsk-esina']) assert.equal(ozet[id].adet,0,id);
  assert.equal(ozet['uzlastirmaci-sinavi'].adet,25);
  result.full = titles(kok).filter(t=>ozet[t.id].deneme?.tam).length;
  assert.equal(result.full,15);
}
const tic=ids.get('ticaret-gys');
assert.deepEqual(tic.cocuklar.map(n=>titles(n).length),[41,19,3]);
assert.deepEqual([tic.sinavSoruSayisi,tic.sinavSureDk,tic.sadeceCalisma],[80,120,true]);
for(const group of tic.cocuklar){
  assert.equal(new Set(group.cocuklar.map(v=>v.ad)).size,group.cocuklar.length);
  for(const v of group.cocuklar){
    assert.deepEqual(v.cocuklar.map(c=>c.soruKotasi),[32,48]);
    assert.equal(v.cocuklar[0].cocuklar.length,20);
    assert.ok(v.cocuklar[1].cocuklar.length>=13 && v.sadeceCalisma);
    assert.equal(new URL(v.kapsamKaynakUrl).hostname,'personel.ticaret.gov.tr');
  }
}
assert.equal(new Set(titles(tic).map(v=>JSON.stringify(v.cocuklar[1].cocuklar.map(x=>x.ad)))).size,27);
const vhki = ids.get('gib-vhki-gys');
assert.deepEqual(vhki.cocuklar.map(n=>leaves(n).length),[5,3]);
assert.ok(vhki.profilSayfasi && vhki.sadeceCalisma && !vhki.sinavSoruSayisi && !vhki.sinavSureDk);
assert.deepEqual(leaves(vhki).flatMap(v=>v.bolumler??[]),['657:temel','657:disiplin']);
if(process.argv[2]){
  const {ozet}=JSON.parse(readFileSync(process.argv[2],'utf8'));
  assert.equal(ozet[tic.id].deneme.tam,false);
  for(const v of titles(tic)){
    assert.equal(ozet[v.id].adet,ozet[v.cocuklar[0].id].adet);
    assert.equal(ozet[v.cocuklar[1].id].adet,0);
  }
}
console.log(JSON.stringify(result));
