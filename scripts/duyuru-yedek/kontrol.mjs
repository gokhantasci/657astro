import {readFileSync,writeFileSync,renameSync,copyFileSync,mkdirSync,existsSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createServer} from 'node:net';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {kaynakKontrol} from './scripts/haber-tarama.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const names=['duyuru-ozeti','haber-akisi','haberler','personel-kaynaklari'];
const remote='https://raw.githubusercontent.com/gokhantasci/657astro/main/src/data/';
const minute=60000;
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const time=x=>Date.parse(x.kontrolTarihi);
const file=(dir,n)=>join(dir,n+'.json');
function put(p,x){
 writeFileSync(p+'.tmp',JSON.stringify(x,null,2)+'\n');
 renameSync(p+'.tmp',p);
}
export function summary(x,now=Date.now()){
 assert(Number.isSafeInteger(x.adet)&&Number.isSafeInteger(x.toplam)&&x.toplam>=297);
 assert(x.uygun===true&&x.adet<=x.toplam&&100*x.adet>=95*x.toplam);
 assert(Array.isArray(x.haberler)&&x.haberler.length===5);
 assert(Number.isFinite(time(x))&&time(x)<=now+minute);
 return x;
}
export function validate([s,a,h,k],prior,now=Date.now()){
 summary(s,now);
 assert.equal(a.kontrolTarihi,s.kontrolTarihi);
 assert.deepEqual(h,a.haberler);
 assert.deepEqual(h.slice(0,5),s.haberler);
 assert.equal(new Set(h.map(x=>x.url)).size,h.length);
 for(const x of h){
  const url=new URL(x.url);
  assert(x.title?.trim()&&x.source?.trim()&&/^\d{4}-\d\d-\d\d$/.test(x.date));
  assert(url.protocol==='https:'&&!url.username&&!url.password);
  assert(url.hostname.endsWith('.gov.tr')||['x.com','www.x.com'].includes(url.hostname));
 }
 assert(h.every((x,i)=>i===0||h[i-1].date>=x.date));
 assert(new Set(k.kurumlar.map(x=>x.url)).size>=Math.max(203,prior?.[3].kurumlar.length??0));
 const result=kaynakKontrol(a.kaynaklar,prior?.[1].kaynaklar??a.kaynaklar);
 assert(result.uygun&&result.toplam===s.toplam&&result.adet===s.adet);
 if(prior){
  assert(time(s)>time(prior[0]),'Daha eski veya eşit tarama');
  assert(h.length>=prior[2].length*.95,'Olağandışı kayıt kaybı');
  assert(!prior[1].xHaberleri?.length||a.xHaberleri?.length,'X haberleri kayboldu');
 }
 return {kontrolTarihi:s.kontrolTarihi,adet:s.adet,toplam:s.toplam,haber:h.length,sonGun:h[0].date,sonGunAdet:h.filter(x=>x.date===h[0].date).length};
}
export function gerekli(live,local,now=Date.now()){
 return (!live||now-time(live)>=45*minute)&&(!local||now-time(local)>=30*minute);
}
const load=dir=>names.map(n=>read(file(dir,n)));
function copy(a,b){
 mkdirSync(b,{recursive:true});
 for(const n of names)copyFileSync(file(a,n),file(b,n));
}
async function get(name){
 const r=await fetch(remote+name+'.json?t='+Math.floor(Date.now()/minute),{signal:AbortSignal.timeout(20000),redirect:'error'});
 assert(r.ok,'HTTP '+r.status);
 return r.json();
}
async function liveCheck(){
 for(let i=0;i<2;i++){
  try{return summary(await get('duyuru-ozeti'))}
  catch{if(!i)await new Promise(r=>setTimeout(r,1500))}
 }
 return null;
}
export function save(root,src,prior,oldSlot,live){
 const candidate=load(src);
 const stat=validate(candidate,prior);
 if(live&&time(live)>=time(candidate[0]))return {durum:'CANLI_DAHA_YENI'};
 const saved=existsSync(file(root,'aday'))?read(file(root,'aday')):null;
 if(saved&&time(saved)>=time(candidate[0]))return {durum:'YEREL_ADAY_GUNCEL'};
 const slot=(saved?.slot??oldSlot)===1?0:1;
 const dest=join(root,'aday-'+slot);
 copy(src,dest);
 validate(load(dest),prior);
 const sha256=Object.fromEntries(names.map(n=>[n,createHash('sha256').update(readFileSync(file(dest,n))).digest('hex')]));
 const receipt={slot,...stat,sha256};
 put(file(root,'aday'),receipt);
 return {durum:'YEREL_INCELEME',...receipt};
}
async function run(){
 const live=await liveCheck();
 const current=existsSync(file(root,'aday'))?read(file(root,'aday')):null;
 const status={canli:live?.kontrolTarihi??null,olcum:new Date().toISOString(),yayin:false};
 if(!gerekli(live,current))return {...status,durum:live&&Date.now()-time(live)<45*minute?'CANLI_GUNCEL':'YEREL_ADAY_GUNCEL'};
 const last=current?join(root,'aday-'+current.slot):join(root,'temel');
 const base=load(last);
 validate(base);
 const stage=join(root,'src/data');
 copy(last,stage);
 // Uzak içerikten yalnız veri okunur. Çalışan kod ve hedef kurum listesi yerelde sabittir.
 if(live&&time(live)>time(base[0])){
  const raw=await get('haber-akisi');
  validate([live,raw,raw.haberler,base[3]],base);
  for(const [i,x] of [live,raw,raw.haberler].entries())put(file(stage,names[i]),x);
 }
 // X haberleri olmayan eski yerel taban, ana daldaki son listeyle tamamlanır.
 const akis=read(file(stage,'haber-akisi'));
 if(!akis.xHaberleri?.length){
  const uzak=await get('haber-akisi').catch(()=>null);
  if(uzak?.xHaberleri?.length)put(file(stage,'haber-akisi'),{...akis,xHaberleri:uzak.xHaberleri});
 }
 const prior=load(stage);
 await promisify(execFile)(process.execPath,['scripts/haberler.mjs'],{
  cwd:root,windowsHide:true,timeout:12*minute,maxBuffer:1024*1024,
  env:{...process.env,X_HABER_FEED_URL:'https://kickhex.net/657-x-feed.json'}
 });
 const check=await liveCheck();
 return {...status,canli:check?.kontrolTarihi??null,...save(root,stage,prior,current?.slot,check??live)};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const lock=createServer();
 lock.on('error',e=>{process.exitCode=e.code==='EADDRINUSE'?0:1;console.log(e.code)});
 lock.listen('\\\\.\\pipe\\657-k1157-duyuru-kontrol',async()=>{
  try{
   const result=await run();
   put(file(root,'durum'),result);
   console.log(result.durum);
  }catch(e){
   put(file(root,'durum'),{olcum:new Date().toISOString(),durum:'KORUNDU',hata:String(e.code??e.name).slice(0,60),yayin:false});
   process.exitCode=1;
  }finally{lock.close()}
 });
}
