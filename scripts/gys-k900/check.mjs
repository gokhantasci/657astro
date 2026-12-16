import {readFileSync} from 'node:fs';
import {kapsamIhlalleri} from '../gys-kapsam-denetim.mjs';
const tree=JSON.parse(readFileSync('src/data/gys-agac.json','utf8'));
const units=new Map();
function walk(x){
 if(!x||typeof x!=='object')return;
 if(x.tur==='unite')for(const b of x.bolumler??[])units.set(b,x.id);
 Object.values(x).forEach(walk);
}
walk(tree);
const rows=JSON.parse(readFileSync(0,'utf8'));
console.log(JSON.stringify(rows.map(r=>{
 if(!units.has(r.bolum)||!r.pasif)return false;
 if(r.sourceKind==='TDK')return r.bolum==='ortak:turkce-yazisma' && !r.maddeler.length && r.url.startsWith('https://yazim.tdk.gov.tr/content/');
 const law=r.sourceKind==='2709'?'anayasa':'5271';
 if(!r.maddeler.length||!r.maddeler.every(x=>x.kanun===law&&/^\d+$/.test(x.madde)))return false;
 if(law==='5271'&&r.bolum!=='5271:yazi-isleri-kapsam')return false;
 if(law==='anayasa'&&!r.maddeler.every(x=>r.bolum===(Number(x.madde)<75?'anayasa:temel':'anayasa:organlar')))return false;
 return kapsamIhlalleri({...r,havuz:'gys'}).length===0;
})));
