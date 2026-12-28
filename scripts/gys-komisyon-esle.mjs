// PGM 20.08.2025, Ek-2/A–I ve K, göreve özel 2. konu. Ortak 9. konunun
// genel havuzu farklıdır. Yalnız YİM'deki aynı iki yönetmelik alt dalı ortaktır.
// Çalıştırma: node scripts/gys-komisyon-esle.mjs [--yaz]
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ilanSurumuneUygun} from '../src/lib/gys-motor.ts'

const text=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')
const source='src/data/gys-agac.json', panel='src/gys-panel/agac.json', catalog='src/gys-panel/katalog.json'
const tree=JSON.parse(text(source)), nodes=JSON.parse(text(panel)), data=JSON.parse(text(catalog))
const [,profiles,,refs]=data
const questions=fs.readdirSync('src/data').filter(f=>/^gys-sorular.*\.json$/.test(f)).sort()
 .flatMap(f=>JSON.parse(text('src/data/'+f))).filter(q=>!q.pasif)
const date='2025-08-20'
const walk=n=>[n,...(n.cocuklar||[]).flatMap(walk)]
const roots=new Map(walk(tree.kok).filter(x=>x.ilanSurumu===date).map(x=>[x.id,x]))
const area=n=>walk(n).find(x=>x.id.endsWith('-komisyon-yapisi'))
const template=area(nodes['yazi-isleri-muduru']).cocuklar
const fmt=o=>JSON.stringify(o,null,2)
const changes=new Map()
function patch(n,replacement){
 const old=fmt(n), updated=fmt(replacement)
 if(old!==updated)changes.set(n.id,{old,updated})
}
function group(name,ids){
 // Ortak dizinler başka konular tarafından da paylaşılabilir.
 let index=refs.findIndex(v=>v.length===ids.length&&v.every((id,i)=>id===ids[i]))
 if(index<0)index=refs.push(ids)-1
 return [name,null,index]
}
function eligible(q,scope,p){
 if(q.haricSinavIdleri?.includes(p.id)||!ilanSurumuneUygun(q,p.date)||!q.maddeler?.length)return false
 const inside=n=>/^\d+$/.test(n)&&scope.maddeAraliklari.some(([a,b])=>Number(n)>=a&&Number(n)<=b)
 if(!q.maddeler.every(m=>m.kanun===scope.kod&&inside(m.madde)))return false
 // Eski kayıtlarda birden çok madde yalnız etiket veya alıntıda geçebiliyor.
 const extra=[...(q.madde||'').split(/m\.\s*/i).slice(1).join(' ').matchAll(/\d+/g)].map(m=>m[0])
 for(const m of (q.mevzuatAlinti||'').matchAll(/\bmadde\s+(\d+)/gi))extra.push(m[1])
 return extra.every(inside)
}
let count=0
for(const p of profiles){
 const unit=p.units.find(u=>u[4].endsWith('-komisyon-yapisi'))
 if(!unit||p.date!==date||p.exam!=='adalet-pgm-gys')continue
 const root=roots.get(p.id), n=area(root)
 assert.equal(n.id,unit[4])
 assert.equal(n.soruKotasi,1)
 const prefix=n.id.split('-')[0]
 const children=template.map(t=>{
  const scope=t.mevzuatKapsami
  const ids=questions.filter(q=>eligible(q,scope,p)).map(q=>q.id).sort()
  assert(ids.length>0&&ids.length===new Set(ids).size)
  return {...t,id:prefix+'-alan-komisyon-'+scope.kod,soruKimlikleri:ids}
 })
 const all=children.flatMap(c=>c.soruKimlikleri)
 const updated={id:n.id,ad:n.ad,tur:n.tur,soruKotasi:1,cocuklar:children}
 if(n.aciklama)updated.aciklama=n.aciklama
 patch(n,updated)
 const dest=area(nodes[p.id])
 delete dest.bolumler
 Object.assign(dest,updated)
 unit[3]=group('',all)[2]
 unit[5]=children.map(c=>group(c.ad,c.soruKimlikleri))
 if(p.id==='yazi-isleri-muduru'){
  const common=p.units.find(u=>u[4]===p.id+'-ortak-komisyon')
  for(const [i,c] of children.entries()){
   const id=c.id.replace('-alan-','-ortak-')
   const leaf=walk(root).find(x=>x.id===id)
   assert.deepEqual(leaf.mevzuatKapsami,c.mevzuatKapsami)
   patch(leaf,{...leaf,soruKimlikleri:c.soruKimlikleri})
   walk(nodes[p.id]).find(x=>x.id===id).soruKimlikleri=c.soruKimlikleri
   const item=common[5].find(l=>l[0].slice(3)===c.ad.slice(3))
   assert(item,id)
   item[2]=unit[5][i][2]
  }
  const merged=[...new Set(common[5].flatMap(l=>refs[l[2]]))]
  assert(refs[common[3]].every(id=>merged.includes(id)))
  common[3]=group('',merged)[2]
 }
 count++
 console.log(p.id,children.map(c=>c.soruKimlikleri.length).join('+'),all.length)
}
assert.equal(count,10)
let next=text(source)
for(const [id,change]of changes){
 const i=next.indexOf('"id": "'+id+'"')
 const start=next.lastIndexOf('{',i)
 const indent=next.slice(next.lastIndexOf('\n',start)+1,start)
 const wrap=s=>s.replaceAll('\n','\n'+indent)
 const old=wrap(change.old)
 assert(next.startsWith(old,start),id)
 next=next.slice(0,start)+wrap(change.updated)+next.slice(start+old.length)
}
JSON.parse(next)
for(const [f,content] of [[source,next],[panel,JSON.stringify(nodes)+'\n'],[catalog,JSON.stringify(data)+'\n']]){
 if(text(f)===content)continue
 if(!process.argv.includes('--yaz'))throw Error(f+' güncel değil; --yaz ile eşleştirin')
 fs.writeFileSync(f,content)
}
