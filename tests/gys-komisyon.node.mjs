import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {dugumSorulari,resmiDenemePlani} from '../src/lib/gys-motor.ts'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const questions=readdirSync('src/data').filter(f=>/^gys-sorular.*\.json$/.test(f)).flatMap(f=>read('src/data/'+f))
const [,profiles,,refs]=read('src/gys-panel/katalog.json')
const panel=read('src/gys-panel/agac.json')
const walk=n=>[n,...(n.cocuklar??[]).flatMap(walk)]
const source=walk(read('src/data/gys-agac.json').kok)
const ids=rows=>new Set(rows.map(q=>q.id))
const retired=ids(questions.filter(q=>q.pasif))
const match=m=>/^\d+$/.test(m.madde)&&(m.kanun==='adli-yazi'?
  (m.madde>=70&&m.madde<=88)||(m.madde>=221&&m.madde<=228):
  m.kanun==='idari-yazi'&&m.madde>=15&&m.madde<=20)
const list=profiles.filter(p=>p.exam==='adalet-pgm-gys'&&p.date==='2025-08-20'&&p.units.some(u=>u[4].endsWith('-komisyon-yapisi')))
assert.equal(list.length,10)
for(const p of list)test(p.id+' Ek-2 komisyon konusu, kaynak ve deneme kotası',()=>{
 const unit=p.units.find(u=>u[4].endsWith('-komisyon-yapisi'))
 const expected=ids(questions.filter(q=>!q.pasif&&!q.haricSinavIdleri?.includes(p.id)&&
   (!q.mevzuatDegisiklikTarihi||q.mevzuatDegisiklikTarihi<=p.date)&&q.maddeler?.length&&q.maddeler.every(match)))
 // 01.01.2027: komisyon soruları eski yönetmeliğe dayandığı için pasife alındı.
 // Yeni yönetmelikten onaylı soru eklenene kadar konu boştur ve deneme "eksik" görünür.
 assert.equal(expected.size,0)
 assert.equal(unit[2],1)
 assert(refs[unit[3]].length>=198&&refs[unit[3]].every(id=>retired.has(id)))
 const area=walk(panel[p.id]).find(n=>n.id===unit[4])
 assert.deepEqual(area,source.find(n=>n.id===unit[4]))
 assert.deepEqual(ids(dugumSorulari(area,questions)),expected)
 assert.deepEqual(area.cocuklar.map(c=>c.mevzuatKapsami),[
  {kod:'adli-yazi',maddeAraliklari:[[70,88],[221,228]]},{kod:'idari-yazi',maddeAraliklari:[[15,20]]}])
 const selected=new Set(p.units.flatMap(u=>refs[u[3]]))
 const pool=questions.filter(q=>selected.has(q.id)&&q.dogru.length===1)
 const plan=resmiDenemePlani(panel[p.id],pool)
 assert.equal(plan.tabakalar.find(t=>t.id===unit[4])?.secilen,0)
 assert.equal(ids(plan.sorular).size,plan.sorular.length)
 assert.equal(plan.tam,false)
})
