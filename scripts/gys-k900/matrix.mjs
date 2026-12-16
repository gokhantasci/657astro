import {readFileSync} from 'node:fs';
import {kapsamIhlalleri} from '../gys-kapsam-denetim.mjs';
const data=f=>JSON.parse(readFileSync(f,'utf8'));
const units=new Set(),laws=new Map(),explicit=new Set();
function walk(x){
 if(!x||typeof x!=='object')return;
 if(x.tur==='unite')for(const b of x.bolumler??[])units.add(b);
 if(x.tur==='unite'&&x.ad?.startsWith('4787 sayılı Aile Mahkemeleri')&&x.soruKimlikleri?.length)explicit.add(x.id);
 Object.values(x).forEach(walk);
}
walk(data('src/data/gys-agac.json'));
for(const m of data('public/dosyalar/gys-mevzuat/dizin.json').mevzuatlar)laws.set(m.kod,m.bolumler);
const rows=data(0);
console.log(JSON.stringify(rows.map(r=>{
 const proposal=r.sourceKind==='4787'&&r.bolum==='4787:aile-mahkemeleri'&&r.assignment==='PROPOSED_ONLY'
   &&r.targetUnits?.length===2&&new Set(r.targetUnits).size===2&&r.targetUnits.every(id=>explicit.has(id));
 if((!units.has(r.bolum)&&!proposal)||r.pasif!==true||!['HOLD','DUPLICATE'].includes(r.state))return false;
 if(r.sourceKind==='TDK')return r.bolum==='ortak:turkce-yazisma' && !r.maddeler.length && r.url.startsWith('https://yazim.tdk.gov.tr/content/');
 const law=r.sourceKind==='2709'?'anayasa':r.sourceKind;
 if(!laws.get(r.sourceKind)?.includes(r.bolum)||!r.maddeler.length||!r.maddeler.every(x=>x.kanun===law&&/^\d+(?:\/[A-Z])?$/.test(x.madde)))return false;
 if(law==='7201'&&r.maddeler.some(m=>m.madde==='26/A')&&r.bolum!=='7201:usul')return false;
 if(law==='5271'&&r.bolum!=='5271:yazi-isleri-kapsam')return false;
 if(law==='anayasa'&&!r.maddeler.every(x=>r.bolum===(Number(x.madde)<75?'anayasa:temel':'anayasa:organlar')))return false;
 return kapsamIhlalleri({...r,havuz:'gys'}).length===0;
})));
