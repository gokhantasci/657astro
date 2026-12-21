import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {kapsamIhlalleri} from '../scripts/gys-kapsam-denetim.mjs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const sha=s=>createHash('sha256').update(s).digest('hex');
const bytes=read('docs/gys-k899-aday.json');
const patch=JSON.parse(bytes);
const proof=JSON.parse(read('docs/gys-k899-kanit.json'));
const source=read('src/data/gys-sorular-eh-ortak.json');
const rows=JSON.parse(source);
const target=Array.from({length:13},(_,i)=>'eh-adl-0'+(7355+i));
const allowed=['soru','aciklama','guven','denetimDurumu','maddeler'];
const applied=patch.changes.every(({id,delta})=>{
  const row=rows.find(x=>x.id===id);
  return row && Object.entries(delta).every(([k,v])=>JSON.stringify(row[k])===JSON.stringify(v));
});
function stage(original,p){
  assert.equal(p.state,'REVIEW_ONLY');
  assert.equal(p.file,'gys-sorular-eh-ortak.json');
  assert.deepEqual(p.changes.map(x=>x.id).sort(),target);
  const changes=new Map(p.changes.map(x=>[x.id,x]));
  const result=original.map(q=>{
    const entry=changes.get(q.id);
    if(!entry)return q;
    assert(!q.pasif);
    // K-1155 yalnızca 07362'nin revizyon 3 açıklamasını devraldı.
    // Anahtar dahil kalan alanlar, daha önce ölçülen tam satırla birebir aynı olmalı.
    if(q.id==='eh-adl-07362' && q.aciklama===entry.delta.aciklama){
      assert.equal(sha(JSON.stringify(q)),'8e9dfa5d4e91c54ce5e180664dbac4a4f0caf5cdbd0e255d88ec57eed91cb6a7','kaynak değişti');
    }else{
      assert.equal(sha(JSON.stringify(q)),entry.precondition,'kaynak değişti');
    }
    for(const k of Object.keys(entry.delta))assert(allowed.includes(k),'izinsiz alan');
    const updated={...q,...entry.delta};
    assert.deepEqual(kapsamIhlalleri({...updated,havuz:'gys'}),[]);
    assert(updated.guven>=85 && updated.denetimDurumu==='onayli');
    for(const snapshot of proof.snapshots){
      const check=snapshot.checks.find(x=>x.id===q.id);
      assert.equal(entry.revision,check.apiRevision);
      assert.equal(sha(updated.aciklama),check.apiExplanation);
    }
    changes.delete(q.id);
    return updated;
  });
  assert.equal(changes.size,0);
  return result;
}
test('K-899 | iki ölçüm ve kaynağa bağlı 13 değişiklik yalnız bellekte uygulanır',()=>{
  assert.equal(sha(bytes),proof.patchHash);
  if(applied){
    for(const id of target){
      const current=rows.find(q=>q.id===id);
      assert.equal(sha(current.aciklama),proof.snapshots[1].checks.find(q=>q.id===id).apiExplanation);
    }
    return;
  }
  assert.equal(proof.snapshots.length,2);
  assert.notEqual(proof.snapshots[0].at,proof.snapshots[1].at);
  const next=stage(rows,patch);
  assert.deepEqual(next.filter((q,i)=>q!==rows[i]).map(q=>q.id).sort(),target);
  assert.match(next.find(q=>q.id==='eh-adl-07362').aciklama,/33\/5.*çalışma grupları.*2023\/180/);
  assert.equal(read('src/data/gys-sorular-eh-ortak.json'),source);
});
test('K-899 | onay sonrası değişen kaynak ve cevap anahtarına müdahale engellenir',()=>{
  const stale=structuredClone(rows);
  stale.find(q=>q.id===target[0]).aciklama+='!';
  assert.throws(()=>stage(stale,patch),/kaynak değişti/);
  const changed=structuredClone(patch);
  changed.changes[0].delta.dogru=['test'];
  if(applied)changed.changes[0].precondition=sha(JSON.stringify(rows.find(q=>q.id===changed.changes[0].id)));
  assert.throws(()=>stage(rows,changed),/izinsiz alan/);
});

test('K-1155 | açıklama eşleşse bile 07362 anahtarının değişmesi kabul edilmez',()=>{
  const stale=structuredClone(rows);
  const row=stale.find(q=>q.id==='eh-adl-07362');
  row.dogru=[row.yanlis[0]];
  assert.throws(()=>stage(stale,patch),/kaynak değişti/);
});
