import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const bytes=f=>readFileSync(new URL(f,root));
const load=f=>JSON.parse(bytes(f));
const pkg=load('docs/gys-k900/devam.json');
const rows=pkg.items;
const all=[...load('docs/gys-k900/pasif.json').items,...rows];
const drafts=rows.filter(x=>x.state==='HOLD');
const by=p=>rows.find(x=>x.id.startsWith(p));
const gate=data=>JSON.parse(execFileSync(process.execPath,['scripts/gys-k900/matrix.mjs'],{cwd:root,input:JSON.stringify(data)}));
test('K900 | dört Dot partisi 200 ayrı kimlik, kaynakta pasif ve yayında yok',()=>{
 assert.equal(all.length,200);assert.equal(new Set(all.map(x=>x.id)).size,200);
 const active=new Set(load('public/dosyalar/gys-sorular-havuz.json').map(x=>x.id));
 for(const f of new Set(rows.map(x=>x.sourceFile))){
  const src=new Map(load('src/data/'+f).map(q=>[q.id,q]));
  for(const r of rows.filter(x=>x.sourceFile===f)){
   assert.equal(src.get(r.id)?.pasif,true,r.id);assert(!active.has(r.id));assert.equal(r.pasif,true);
   assert.equal(r.approval,null);assert.equal(r.newScore,null);assert.equal(r.rights,'DISCOVERY_ONLY');
   assert.match(r.apiHash,/^[a-f0-9]{64}$/);assert.match(r.reviewHash,/^[a-f0-9]{64}$/);
  }
 }
});
test('K900 | 12, 16, 20 listeleri ve 32 karantina korunur',()=>{
 for(const [hour,count] of [[12,6],[16,7],[20,19]]){
  const group=rows.filter(x=>x.hour===hour);
  assert.equal(group.length,50);assert.equal(group.filter(x=>x.state==='QUARANTINE').length,count);
  for(const r of group)assert.equal(r.priorDecision==='quarantine',r.state==='QUARANTINE');
 }
 assert.match(by('7201-cezai-0064').reason,/3220\/21/);
 assert.equal(by('uyap-ortak-0046').state,'CONFLICT');
 assert.equal(by('md-0202').state,'ARCHIVE');
 assert.equal(rows.filter(x=>x.state==='NEEDS_SOURCE').length,3);
 for(const r of rows.filter(x=>x.state!=='HOLD'))assert(!r.draft);
});
test('K900 | on bir yakın tekrar mevcut tek köke bağlanır',()=>{
 const aliases=rows.filter(x=>x.state==='DUPLICATE');
 assert.equal(aliases.length,11);
 for(const r of aliases){
  const ref=all.find(x=>x.id===r.alias);
  assert.equal(ref.state,'HOLD');assert.equal(ref.bolum,r.bolum);assert.deepEqual(ref.maddeler,r.maddeler);
 }
});
test('K900 | 102 düzeltme ayrı kök, beş seçenek ve harfsiz açıklama içerir',()=>{
 assert.equal(drafts.length,102);
 const stems=all.filter(x=>x.draft).map(x=>x.draft.question);
 assert.equal(new Set(stems).size,148);
 for(const {draft:d,id} of drafts){
  // Ay adının büyük harfle yazımı bu sorunun ölçtüğü kurallardan biri.
  const caseSensitive=id==='ortak-5302ilozel-0384-516feab4';
  if(caseSensitive) assert.match(d.explanation,/büyük harfle/);
  assert.equal(d.choices.length,5);
  assert.equal(new Set(d.choices.map(s=>caseSensitive?s.trim():s.trim().toLocaleLowerCase('tr-TR'))).size,5,id);
  assert(d.choices.every(x=>x.trim().length>1));assert(Number.isInteger(d.correct)&&d.choices[d.correct]);
  assert(d.question.endsWith('?'));assert.doesNotMatch(d.explanation,/\b[A-E](?:[).]| şıkkı| seçeneği)/);
 }
});
test('K900 | kategori ve kaynak geçişleri, olumsuz örnekler',()=>{
 const staged=rows.filter(x=>x.state==='DUPLICATE'||x.state==='HOLD');
 assert.deepEqual(gate(staged),Array(113).fill(true));
 const changed=staged.filter(r=>r.oldCategory!==r.bolum);
 assert(changed.length>80);
 assert.deepEqual(gate(changed.map(x=>({...x,bolum:x.oldCategory}))),Array(changed.length).fill(false));
 const wrong=[{...by('mu-055'),targetUnits:['admm-4787','hayali']},{...by('md-1301'),sourceKind:'5188'},
  {...by('ks-sem-40812'),maddeler:[{kanun:'4734',madde:'43'}]},{...by('md-1255'),pasif:false}];
 assert.deepEqual(gate(wrong),wrong.map(()=>false));
});
test('K900 | her mevzuat bağı gerçek maddeye ve yerel sürüme işaret eder',()=>{
 const laws=new Map();
 for(const [file,hash] of Object.entries(pkg.sources)){
  if(!file.endsWith('.json'))continue;
  const f='public/dosyalar/gys-mevzuat/'+file;
  assert.equal(createHash('sha256').update(bytes(f)).digest('hex'),hash);
  laws.set(file.slice(0,-5),load(f));
 }
 for(const r of drafts){
  assert.match(r.url,/^https:\/\/[a-z.]+\.gov\.tr\//);
  if(r.sourceKind==='TDK'){assert.equal(r.maddeler.length,0);continue}
  assert.equal(laws.get(r.sourceKind).surum,r.version);
  for(const m of [...r.maddeler,...r.crossRefs]){
   const article=laws.get(m.kanun==='anayasa'?'2709':m.kanun).maddeler.find(x=>x.no===m.madde);
   assert(article,r.id);assert.doesNotMatch(article.fikralar[0],/^.{0,40}\(Mülga:/);
  }
 }
});
test('K900 | kritik süreler, yanlış kanun bağları ve UYAP yetki ayrımı',()=>{
 const answer=p=>{const d=by(p).draft;return d.choices[d.correct]};
 assert.match(answer('md-1255'),/Üç ay.*başkanın/);
 assert.match(answer('md-1266'),/Bildirimi izleyen on beş gün.*Resmî Gazete/);
 assert.match(answer('uyap-ortak-0009'),/savcısı.*yetkili kişi.*mühürler/);
 assert.equal(by('7201-cezai-0035').bolum,'7201:usul');
 assert.deepEqual(by('5275-infaz-0070').crossRefs.map(m=>[m.kanun,m.madde]),[['5271','280'],['5271','306']]);
 assert.equal(by('ks-sem-71754').sourceKind,'6245');
});
