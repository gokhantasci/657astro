import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const evidence=JSON.parse(read('docs/gys-k899-prova.json'));
const reference=JSON.parse(read('docs/gys-k899-kanit.json'));
const patch=read('docs/gys-k899-aday.json');
const sha=s=>createHash('sha256').update(s).digest('hex');

function checkPassive(rows,bank){
  const ids=new Set(rows.map(([id])=>id));
  assert.equal(rows.length,452);
  assert.equal(ids.size,452);
  assert(rows.every(([id,v])=>typeof id==='string'&&id.length&&Number.isInteger(v)&&v>0));
  assert(reference.passive.every(id=>ids.has(id)));
  assert(!bank.some(q=>ids.has(q.id)));
}
test('K-899 | tüm 452 pasif kimlik ve revizyon, 40 kontrol dahil',()=>{
  checkPassive(evidence.passive,JSON.parse(read('public/dosyalar/gys-sorular-havuz.json')));
});
test('K-899 | eksik, yinelenen, sürümsüz ve yayına sızan kimlikler reddedilir',()=>{
  const [one,...rest]=evidence.passive;
  assert.throws(()=>checkPassive(rest,[]));
  assert.throws(()=>checkPassive([rest[0],...rest],[]));
  assert.throws(()=>checkPassive([[one[0],null],...rest],[]));
  assert.throws(()=>checkPassive(evidence.passive,[{id:one[0]}]));
});
test('K-899 | izole derleme iki canlı okumadan ayrılır, onaylı fark ve kitapçık kapsamı sabit',()=>{
  assert.equal(evidence.patchHash,sha(patch));
  assert.deepEqual(evidence.changed,JSON.parse(patch).changes.map(q=>q.id).sort());
  assert.equal(evidence.changed.length,13);
  assert.deepEqual(evidence.snapshots,reference.snapshots.map(({at,hash,build})=>({at,hash,build})));
  assert(evidence.snapshots.every(s=>s.hash===evidence.originalHash&&s.build!==evidence.candidateBuild));
  assert.notEqual(evidence.originalHash,evidence.candidateHash);
  assert.equal(evidence.passiveOverlap,0);
  assert.equal(evidence.seeds,100);
  assert.equal(evidence.items,13*evidence.seeds);
  assert.equal(evidence.questions,18227);
});
