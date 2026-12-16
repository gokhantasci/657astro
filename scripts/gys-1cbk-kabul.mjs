// Reads snapshots only. Writes a reviewable set of field changes, never the live bank.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {kapsamIhlalleri} from './gys-kapsam-denetim.mjs';
const read=p=>readFileSync(p,'utf8').replace(/^\uFEFF/,'');
const load=p=>JSON.parse(read(p));
const sha=s=>createHash('sha256').update(s).digest('hex');
const map=a=>{const m=new Map(a.map(x=>[x.id,x]));assert.equal(m.size,a.length);return m};
const target='eh-adl-07362',file='gys-sorular-eh-ortak.json';
const src=map(load('src/data/'+file));
const passive=read('tests/gys-paket1-mevzuat-senkron.test.mjs').split('const PASSIVE_40_IDS = [')[1].split('];')[0].match(/(?:eh-adl|akdeniz-657)-\d+/g);
assert.equal(new Set(passive).size,40);
const refs=[7300,7314,...Array.from({length:13},(_,i)=>7355+i)].map(n=>'eh-adl-0'+n);
const fields=['soru','aciklama','maddeler','guven','denetimDurumu'];
const snapshots=[],proposals=[];
function scan(slot){
 const dir='.astro/k899/'+slot+'/';
 const raw=load(dir+'api.json'),api=map(raw.questions);
 const full=read(dir+'gys-sorular-havuz.json'),live=map(JSON.parse(full));
 const ids=load(dir+'kimlik.json'),common=load(dir+'ders-ortak.json');
 const chunk=map(common.veri);
 assert.equal(sha(full),sha(read(dir+'gys-soru-havuzu.json')));
 assert.equal(sha(full),sha(read('public/dosyalar/gys-sorular-havuz.json')));
 assert.equal(ids.surum,common.surum);
 assert.deepEqual(Object.keys(ids.veri).sort(),[...live.keys()].sort());
 for(const id of passive)assert.equal(api.get(id)?.pasif,true,id);
 const blocked=raw.questions.filter(x=>x.pasif).map(x=>x.id);
 for(const id of blocked)assert(!live.has(id)&&!chunk.has(id)&&!(id in ids.veri),id);
 const center=blocked.filter(k=>/^1cbk-adaletmerkez-/.test(k)&&+k.split('-')[2]>=304&&+k.split('-')[2]<=354);
 assert.deepEqual(center.map(k=>+k.split('-')[2]).sort(),Array.from({length:51},(_,i)=>304+i).filter(n=>n!==343));
 const changes=[],checks=[];
 for(const id of refs){
  const q=api.get(id),base=live.get(id);
  assert(src.has(id));assert.equal(raw.detail.fileName,file);assert.equal(q.pasif,false);
  assert.equal(q.denetimDurumu,'onayli');assert(q.guven>=85);
  assert.deepEqual(base,chunk.get(id));assert.equal(ids.veri[id],'ortak');
  const html=read(dir+id+'.html');
  const quiz=Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),m=>JSON.parse(m[1])).find(x=>x['@type']==='Quiz');
  const item=[quiz.hasPart].flat()[0];
  assert.equal(item.acceptedAnswer.answerExplanation.text,base.aciklama);
  assert(html.includes('/soru/'+id+'/'));
  for(const f of ['dogru','yanlis','mevzuatUrl','mevzuatAlinti','bolum','kanun','madde','surum','kaynak']){
   assert.deepEqual(q[f],base[f],id+' '+f);
  }
  const delta={};
  for(const field of fields){
   assert.deepEqual(src.get(id)[field],base[field]);
   if(JSON.stringify(q[field])!==JSON.stringify(base[field]))delta[field]=q[field];
  }
  const staged={...src.get(id),...delta};
  assert.deepEqual(kapsamIhlalleri({...staged,havuz:'gys'}),[]);
  assert.equal(staged.bolum,'ortak:1-cbk-devlet');
  assert(staged.maddeler.every(m=>m.kanun==='1-cbk'));
  if(id===target){
   assert.equal(raw.detail.aciklama,q.aciklama);assert.equal(raw.detail.revision,q.revision);
   assert.equal(raw.score,97);assert.match(staged.aciklama,/33\/5.*çalışma grupları.*33\/3.*2023\/180/s);
  }
  if([refs[0],refs[1]].includes(id))assert.deepEqual(delta,{});
  if(Object.keys(delta).length)changes.push({id,revision:q.revision,precondition:sha(JSON.stringify(src.get(id))),delta});
  checks.push({id,apiRevision:q.revision,fields:Object.keys(delta),liveExplanation:sha(base.aciklama),apiExplanation:sha(q.aciklama),html:sha(html)});
 }
 proposals.push(changes);
 snapshots.push({at:raw.at,apiDirtyCount:raw.count,passiveExcluded:blocked.length,center:center.length,live:live.size,build:ids.surum,hash:sha(full),checks});
}
scan('a');scan('b');
assert.notEqual(snapshots[0].at,snapshots[1].at);
assert.equal(snapshots[0].hash,snapshots[1].hash);
assert.equal(snapshots[0].build,snapshots[1].build);
assert.deepEqual(proposals[0],proposals[1]);
const patch={state:'REVIEW_ONLY',file,sourceHash:sha(read('src/data/'+file)),changes:proposals[0]};
const out=process.argv.includes('--record-initial')?'docs/gys-k899-':'.astro/k899/result-';
if(process.argv.includes('--record-initial'))assert.equal(snapshots[0].at,'2026-12-16T18:24:09.0991094+00:00');
writeFileSync(out+'aday.json',JSON.stringify(patch,null,2)+'\n');
writeFileSync(out+'kanit.json',JSON.stringify({snapshots,passive,patchHash:sha(read(out+'aday.json'))},null,2)+'\n');
console.log(snapshots.map(({checks,...r})=>r),Object.fromEntries(fields.map(f=>[f,patch.changes.filter(x=>f in x.delta).length])));
if(process.argv.includes('--require-live')&&patch.changes.length)process.exitCode=1;
