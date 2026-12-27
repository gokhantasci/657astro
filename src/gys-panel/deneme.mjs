import {resmiDenemePlani} from '../lib/gys-motor.ts'

// A complete allocation is a local exercise, not an independent content approval.
export function examPlan(n,pool){
 if(!n?.ilanSurumu||!n.sinavSoruSayisi||!n.sinavSureDk||!n.gecmePuani||!n.resmiEk2Url)return null
 const areas=n.cocuklar||[]
 if(areas.length!==2||areas[0].soruKotasi!==n.ortakKota||areas[1].soruKotasi!==n.alanKota)return null
 if(n.ortakKota+n.alanKota!==n.sinavSoruSayisi)return null
 const eligible=pool.filter(q=>q.dogru.length===1&&new Set([...q.dogru,...q.yanlis.slice(0,4)].map(t=>t.trim())).size===5)
 const plan=resmiDenemePlani(n,eligible,Math.random)
 const missing=plan.tabakalar.filter(x=>x.secilen<x.kota).map(x=>({name:x.ad,missing:x.kota-x.secilen}))
 const seq=plan.sorular.map(q=>q.id)
 return {title:n.id,version:n.ilanSurumu,total:plan.resmiAdet,minutes:n.sinavSureDk,threshold:n.gecmePuani,
  areas:areas.map(a=>({name:a.ad,count:a.soruKotasi})),missing,
  seq:plan.tam&&!missing.length&&new Set(seq).size===plan.resmiAdet?seq:[]}
}
