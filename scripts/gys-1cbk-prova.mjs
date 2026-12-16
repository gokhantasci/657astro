// K-899. Isolated build of the real source packages and both Astro data routes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,copyFileSync,readdirSync,rmSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {build} from 'vite';
import {kapsamIhlalleri} from './gys-kapsam-denetim.mjs';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(join(root,p),'utf8').replace(/^\uFEFF/,'');
const load=p=>JSON.parse(read(p));
const sha=s=>createHash('sha256').update(s).digest('hex');
const patch=load('docs/gys-k899-aday.json'),proof=load('docs/gys-k899-kanit.json');
assert.equal(sha(read('docs/gys-k899-aday.json')),proof.patchHash);
assert.equal(patch.state,'REVIEW_ONLY');
assert.equal(patch.file,'gys-sorular-eh-ortak.json');
const targets=Array.from({length:13},(_,i)=>'eh-adl-0'+(7355+i));
assert.deepEqual(patch.changes.map(x=>x.id).sort(),targets);
const bank='public/dosyalar/gys-sorular-havuz.json';
const original=read(bank),base=JSON.parse(original);
const passes=['a','b'].map((name,i)=>{
  const dir='.astro/k899/'+name+'/';
  const api=load(dir+'api.json'),snapshot=proof.snapshots[i];
  assert.equal(api.at,snapshot.at);
  assert.equal(sha(original),snapshot.hash);
  for(const path of ['gys-soru-havuzu.json','gys-sorular-havuz.json'])assert.equal(sha(read(dir+path)),snapshot.hash);
  const ids=load(dir+'kimlik.json'),chunk=load(dir+'ders-ortak.json');
  assert.equal(ids.surum,snapshot.build);assert.equal(chunk.surum,ids.surum);
  const passive=api.questions.filter(q=>q.pasif===true).map(q=>[q.id,q.revision]).sort(([a],[b])=>a<b?-1:a>b?1:0);
  const blocked=new Set(passive.map(([id])=>id));
  assert.equal(blocked.size,452);assert.equal(passive.length,blocked.size);
  assert(passive.every(([id,v])=>Number.isInteger(v)&&v>0&&!Object.hasOwn(ids.veri,id)));
  for(const q of [...base,...chunk.veri])assert(!blocked.has(q.id),q.id);
  for(const id of proof.passive)assert(blocked.has(id));
  return {passive,api:new Map(api.questions.map(q=>[q.id,q]))};
});
assert.deepEqual(passes[0].passive,passes[1].passive);
const passive=passes[0].passive;
const source='src/data/'+patch.file;
assert.equal(sha(read(source)),patch.sourceHash);
const staging=mkdtempSync(join(root,'.astro/k899/dry-'));
try {
  const files=readdirSync(join(root,'src/data')).filter(f=>/^gys-sorular.*\.json$/.test(f)).sort();
  const inputs={};
  for(const p of ['scripts/gys-paketle.mjs',...files.map(f=>'src/data/'+f),
    ...['agac','konular','mufredat','resmi-kitapciklar','resmi-soru-dogrulama','resmi-arsiv-metinleri'].map(n=>'src/data/gys-'+n+'.json'),
    ...['motor.ts','yayin.ts','havuz-yayini.ts','resmi-arsiv.ts','profil-yolu.mjs','kaynak-kabul.mjs','soru-kalite.mjs'].map(f=>'src/lib/gys-'+f),
    'src/pages/veri/gys-havuz/[parca].json.ts','src/pages/veri/gys-soru-havuzu.json.ts']){
    const dest=join(staging,p);
    mkdirSync(dirname(dest),{recursive:true});
    copyFileSync(join(root,p),dest);
    inputs[p]=sha(readFileSync(dest));
  }
  assert.equal(inputs[source],patch.sourceHash);
  const pack=()=>{execFileSync(process.execPath,['scripts/gys-paketle.mjs'],{cwd:staging});return readFileSync(join(staging,bank),'utf8')};
  assert.equal(sha(pack()),sha(original),'baseline source drift');
  const rows=load(source);
  for(const {id,revision,precondition,delta} of patch.changes){
    const q=rows.find(x=>x.id===id);
    assert.equal(sha(JSON.stringify(q)),precondition);
    assert(Object.keys(delta).every(k=>['soru','aciklama','maddeler','guven','denetimDurumu'].includes(k)));
    Object.assign(q,delta);
    assert.deepEqual(kapsamIhlalleri({...q,havuz:'gys'}),[]);
    for(const {api} of passes){
      const approved=api.get(id);
      assert.equal(approved.revision,revision);assert.equal(approved.pasif,false);
      assert.equal(approved.denetimDurumu,'onayli');assert(approved.guven>=85);
      for(const key of [...Object.keys(delta),'dogru','yanlis','soru','aciklama','bolum','maddeler'])assert.deepEqual(q[key],approved[key],id+' '+key);
    }
  }
  writeFileSync(join(staging,source),JSON.stringify(rows));
  const packed=pack(),next=JSON.parse(packed);
  assert.deepEqual(next.map(q=>q.id),base.map(q=>q.id));
  assert.deepEqual(next.filter((q,i)=>JSON.stringify(q)!==JSON.stringify(base[i])).map(q=>q.id).sort(),targets);
  const entry=join(staging,'routes.ts');
  writeFileSync(entry, [
    "export * as full from './src/pages/veri/gys-soru-havuzu.json.ts';",
    "export * as parts from './src/pages/veri/gys-havuz/[parca].json.ts';",
    "export {kitapcikOlustur} from './src/lib/gys-motor';",
  ].join('\n'));
  await build({configFile:false,root:staging,logLevel:'error',build:{ssr:entry,minify:false,rollupOptions:{output:{entryFileNames:'routes.mjs'}}}});
  const {full,parts,kitapcikOlustur}=await import(pathToFileURL(join(staging,'dist/routes.mjs')));
  assert.equal(sha(await full.GET().text()),sha(packed));
  const paths=parts.getStaticPaths(),versions=new Set(),index=new Map(),blocked=new Set(passive.map(([id])=>id));
  for(const path of paths){
    const {surum,veri}=await parts.GET(path).json();
    versions.add(surum);
    if(path.params.parca==='kimlik'){
      assert.deepEqual(veri,Object.fromEntries(next.map(q=>[q.id,q.kanun])));
    }else for(const q of veri){
      assert(!blocked.has(q.id),q.id);
      if(path.params.parca.startsWith('ders-')){assert(!index.has(q.id));index.set(q.id,q)}
    }
  }
  assert(paths.some(p=>p.params.parca==='kimlik'));
  assert.equal(versions.size,1);assert(!versions.has(proof.snapshots[0].build));
  assert.equal(index.size,next.length);
  for(const q of next)assert.deepEqual(index.get(q.id),q);
  const profile=load('src/data/gys-mufredat.json').unvanlar.find(u=>u.id==='sube-muduru-merkez');
  const pool=targets.map(id=>index.get(id));
  for(let seed=1;seed<=100;seed++){
    let state=seed;
    const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/2**32);
    const book=kitapcikOlustur(profile,pool,{mod:'klasik',toplamSoru:13,rng});
    assert.deepEqual(book.map(x=>x.soru.id).sort(),targets);
    for(const x of book){
      assert.equal(new Set(x.siklar.map(s=>s.metin)).size,5);
      assert.deepEqual(x.siklar.filter(s=>s.dogru).map(s=>s.harf),[x.dogruHarf]);
      assert(x.soru.dogru.includes(x.siklar.find(s=>s.harf===x.dogruHarf).metin));
    }
  }
  for(const [p,h] of Object.entries(inputs))assert.equal(sha(readFileSync(join(root,p))),h,p);
  assert.equal(sha(read(bank)),sha(original));
  const evidence={scope:'REVIEW_ONLY / isolated Vite SSR data routes and targeted booklets',inputsHash:sha(JSON.stringify(inputs)),
    snapshots:proof.snapshots.map(({at,hash,build})=>({at,hash,build})),patchHash:proof.patchHash,
    packages:files.length,changed:targets,originalHash:sha(original),candidateHash:sha(packed),candidateBuild:[...versions][0],
    questions:next.length,parts:paths.length,profile:profile.id,seeds:100,items:1300,passiveOverlap:0,passive};
  const bytes=JSON.stringify(evidence,null,2)+'\n';
  writeFileSync(join(root,'docs/gys-k899-prova.json'),bytes);
  console.log(sha(bytes),evidence.candidateBuild,paths.length,passive.length);
}finally{
  assert.equal(dirname(staging),join(root,'.astro/k899'));
  rmSync(staging,{recursive:true,force:true});
}
