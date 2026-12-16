import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const load=f=>JSON.parse(readFileSync(new URL(f,root),'utf8'));
const rows=load('docs/gys-k900/pasif.json').items;
const gate=data=>JSON.parse(execFileSync(process.execPath,['scripts/gys-k900/check.mjs'],{cwd:root,input:JSON.stringify(data)}));
const code=r=>r.id.split('-').at(-2);
const by=(k,n)=>rows.find(r=>r.sourceKind===k&&code(r)===n);
test('K900 | 50 ayrı pasif kimlik ve aktif havuzla sıfır kesişim',()=>{
 const src=new Map(load('src/data/gys-sorular-eski-havuz-imported.json').map(x=>[x.id,x]));
 const live=new Set(load('public/dosyalar/gys-sorular-havuz.json').map(x=>x.id));
 assert.equal(rows.length,50);
 assert.equal(new Set(rows.map(r=>r.id)).size,50);
 for(const r of rows){
  assert.equal(src.get(r.id)?.pasif,true);
  assert(!live.has(r.id));assert.equal(r.pasif,true);assert.equal(r.approval,null);
  assert.equal(r.rights,'DISCOVERY_ONLY');assert.match(r.reviewHash,/^[a-f0-9]{64}$/);
 }
});
test('K900 | gerçek ağaç ve K17 düzeltmeleri geçer, eski 50 yanlış yaprak reddedilir',()=>{
 assert.deepEqual(gate(rows),Array(50).fill(true));
 assert.deepEqual(gate(rows.map(x=>({...x,bolum:x.oldCategory}))),Array(50).fill(false));
 const mixed=structuredClone(by('5271','0412'));
 mixed.maddeler.push({kanun:'5237',madde:'314'});
 assert.deepEqual(gate([mixed,{...rows[0],pasif:false},{...by('TDK','0236'),maddeler:[{kanun:'5302',madde:''}]}]),[false,false,false]);
});
test('K900 | TDK, temel haklar, organlar ve CMK, kanun atıfları tekil',()=>{
 for(const [k,n] of Object.entries({'ortak:turkce-yazisma':22,'anayasa:temel':10,'anayasa:organlar':14,'5271:yazi-isleri-kapsam':4}))
  assert.equal(rows.filter(x=>x.bolum===k).length,n);
 for(const r of rows){
  assert.equal(r.maddeler.length,new Set(r.maddeler.map(x=>JSON.stringify(x))).size);
  if(r.sourceKind==='TDK'){assert.equal(r.maddeler.length,0);continue}
  for(const m of [...r.maddeler,...r.crossRefs]){
   const law=load('public/dosyalar/gys-mevzuat/'+(m.kanun==='anayasa'?'2709':m.kanun)+'.json');
   const article=law.maddeler.find(x=>x.no===m.madde);
   assert(article);if(r.state!=='QUARANTINE')assert(!article.fikralar[0].startsWith('(Mülga:'));
  }
 }
 assert.deepEqual(by('5271','0412').crossRefs.map(m=>[m.kanun,m.madde]),[['5237','220'],['5237','314']]);
});
test('K900 | 46 yeni sürüm harf bağımsız, 1+4 ve açıklamalı',()=>{
 const drafts=rows.filter(r=>r.state==='HOLD');assert.equal(drafts.length,46);
 assert.equal(new Set(drafts.map(r=>r.draft.question)).size,46);
 for(const {draft:d} of drafts){
  assert.equal(d.choices.length,5);assert.equal(new Set(d.choices).size,5);assert(d.choices[d.correct]);
  assert(d.explanation.length>30);assert.doesNotMatch(d.explanation,/\b[A-E](?:\)|\.| şıkkı| seçeneği)/);
 }
});
test('K900 | mülga madde ve yetki sınırı karantinası ile iki tekrar korunur',()=>{
 for(const n of ['0468','0508']){
  const q=by('2709',n);assert.equal(q.state,'QUARANTINE');assert(!q.draft);assert.equal(q.priorDecision,'quarantine');
 }
 for(const [n,other] of [['0328','0310'],['0329','0311']]){
  const q=by('TDK',n);assert.equal(q.alias,by('TDK',other).id);assert(!q.draft);
 }
});
test('K900 | sürümü sabitlenen mevzuat kaynakları değişmemiş',()=>{
 const hashes=load('docs/gys-k900/pasif.json').sources;
 for(const law of ['2709','5237','5271']){
  const name=law+'.json';
  assert.equal(createHash('sha256').update(readFileSync(new URL('public/dosyalar/gys-mevzuat/'+name,root))).digest('hex'),hashes[name]);
 }
});
