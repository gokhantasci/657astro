import {cpSync,existsSync,mkdirSync,readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const here=fileURLToPath(new URL('.',import.meta.url));
const repo=join(here,'../..'),dest=join(here,'.yerel');
if(existsSync(dest))throw new Error('Kurulum var. Mevcut verilerin üzerine yazılmadı.');
for(const name of ['ultrahtml','parse5'])await import(name);
const copy=(s,t)=>{mkdirSync(dirname(t),{recursive:true});cpSync(s,t,{errorOnExist:true,force:false})};
for(const f of ['kontrol.mjs','kontrol.test.mjs','kur.ps1','calistir.ps1'])copy(join(here,f),join(dest,f));
for(const f of ['scripts/haberler.mjs','scripts/personel-haberleri.mjs','scripts/x-haberler.mjs','scripts/haber-tarama.mjs','src/lib/personel-etiket.ts','src/lib/haber-kaynagi.ts','src/data/x-kaynaklari.json'])copy(join(repo,f),join(dest,f));
for(const f of ['haberler.json','haber-akisi.json','duyuru-ozeti.json','personel-kaynaklari.json'])copy(join(repo,'src/data',f),join(dest,'temel',f));
const {validate}=await import('./.yerel/kontrol.mjs');
const stat=validate(['duyuru-ozeti','haber-akisi','haberler','personel-kaynaklari'].map(n=>JSON.parse(readFileSync(join(dest,'temel',n+'.json')))));
assert(stat.haber>=5);
console.log(stat);
