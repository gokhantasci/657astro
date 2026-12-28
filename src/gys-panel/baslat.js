import { aciklamaHtml } from '../lib/gys-aciklama'
import script from './calisma.js?url&no-inline'
import katalog from './katalog.json?url&no-inline'
import { gysHavuzKur } from '../scripts/gys-havuz'

async function json(path) {
  const r=await fetch(path,{signal:AbortSignal.timeout(12000)})
  if(!r.ok)throw Error(path)
  return r.json()
}
const reply=value=>({ok:value!=null,json:async()=>value})
const ids=p=>Array.from(new Set(p.units.flatMap(u=>u[3])))

export async function baslat(){
  const [[orgs,all,events,refs],{surum}]=await Promise.all([
    json(katalog),json('/veri/gys-etkin-surum.json')
  ])
  if(!surum || !all.length)throw Error('Katalog yok')
  const store=new Map(),pool=gysHavuzKur(surum,store)
  for(const p of all)for(const u of p.units){
    u[3]=refs[u[3]].slice()
    for(const leaf of u[5])leaf[2]=refs[leaf[2]].slice()
  }
  const active=await pool.dizin()
  const coverage=new Set()
  for(const p of all){
    for(const u of p.units){
      u[3]=u[3].filter(id=>Object.hasOwn(active,id))
      for(const leaf of u[5])leaf[2]=leaf[2].filter(id=>Object.hasOwn(active,id))
      u[3].forEach(id=>coverage.add(id))
    }
    p.count=ids(p).length
  }
  if(!coverage.size)throw Error('Sürüm uyuşmazlığı')
  async function load(keys){
    await pool.sorulariAl(keys)
    return keys.map(k=>{
      const q=store.get(k)
      if(!q||q.pasif||!q.dogru.length||q.yanlis.length<4)throw Error('Geçersiz soru')
      return q
    })
  }
  async function resources(path){
    const url=new URL(path,location.origin)
    const p=all.find(x=>x.id===url.searchParams.get('title'))
    const u=p?.units.find(x=>x[4]===url.searchParams.get('unit'))
    if(!u)throw Error('Konu bulunamadı')
    const [lib,questions]=await Promise.all([import('./belgeler.js'),load(u[3])])
    return lib.documentFor(url,p,questions)
  }
  const url=new URL(location.href)
  const params=url.searchParams
  if(params.has('klasik')){
    params.delete('klasik')
    history.replaceState(history.state,'',url)
  }
  // Eski QR ve ders bağlantılarında yalnız etkin havuzdaki kimlikleri kullan.
  let linked=[]
  if(params.has('soru')){
    const id=params.get('soru')
    if(Object.hasOwn(active,id))linked=[id]
  }else if(params.has('konu')||params.has('ders')){
    const topic=params.get('konu')
    const unit=topic?(await import('../data/gys-konular.json')).default.find(k=>k.id===topic):null
    const sections=unit?await pool.bolumDizini():null
    const course=params.get('ders')
    linked=Object.keys(active).filter(id=>unit?unit.bolumler.includes(sections[id]):active[id]===course)
  }
  window.gysPanel={
    linked,
    data:[orgs,all,events,{examples:{},questions:coverage.size,hold:[],poolVersion:surum}],
    async questions(p){
      const rows=await load(ids(p))
      return reply(Object.fromEntries(rows.map(q=>[q.id,[q.soru,q.dogru[0],...q.yanlis.slice(0,4),
        q.aciklama||'',String(q.madde||''),q.mevzuatUrl||'',q.mevzuatAlinti||'',q.sayfaYolu||'']])))
    },
    explain(text,order=[]){
      const key='ABCDE'[order.indexOf(1)]
      // Geçmişte seçenek sırası saklanmamışsa özgün şık harfini gösterme.
      if(key)return aciklamaHtml(text,key)
      return aciklamaHtml(String(text||'').replace(/(?:Doğru (?:cevap|seçenek|yanıt|şık):?\s*)[A-E](?![\p{L}\d])[. ]*/giu,''),'Doğru')
    },
    async articles(id){
      const refs=store.get(id)?.maddeler||[]
      const pending=new Map(),seen=new Set()
      const parts=[]
      for(const {kanun:raw,madde} of refs){
        const kanun=raw==='anayasa'?'2709':raw
        if(!/^[a-z0-9-]+$/.test(kanun)||!madde)continue
        const key=kanun+':'+String(madde).trim().toLocaleLowerCase('tr')
        if(seen.has(key))continue
        seen.add(key)
        if(!pending.has(kanun))pending.set(kanun,json('/veri/gys-panel-mevzuat/'+kanun+'.json'))
        parts.push(pending.get(kanun).then(data=>{
          const article=data.maddeler.find(m=>kanun+':'+String(m.no).trim().toLocaleLowerCase('tr')===key)
          return article?.fikralar?.length?{article,law:kanun==='7201'?'7201 sayılı Tebligat Kanunu':data.ad,version:data.surum}:null
        }).catch(()=>null))
      }
      return Promise.all(parts)
    },
    async exam(p){
      const [{examPlan},{default:nodes},rows]=await Promise.all([import('./deneme.mjs'),import('./agac.json'),load(ids(p))])
      return reply(examPlan(nodes[p.id],rows))
    },
    async interview(p){
      const rows=await json('/veri/gys-mulakat.json')
      const normalize=s=>s.trim().toLocaleLowerCase('tr').normalize('NFC')
      const list=[]
      for(const x of rows){
        if(!x.m||!x.y||!x.u?.includes(p.id))continue
        const valid=x.k?.length?x.k:[x.c]
        const used=new Set([...valid,x.c].map(normalize))
        const distractors=x.y.filter(v=>{
          const key=normalize(v)
          if(!key||used.has(key))return false
          used.add(key)
          return true
        })
        if(distractors.length>=4)list.push({id:x.id,question:x.s,answer:x.c,correct:valid[0],distractors,specific:x.u.length===1})
      }
      return reply(list.sort((a,b)=>Number(b.specific)-Number(a.specific)))
    },
    async totals(){
      const response=await fetch('/_657-servis/api/platform-sayac',{cache:'no-store',signal:AbortSignal.timeout(6000)})
      const result=await response.json()
      return reply({...result.gys,stamp:response.headers.get('date')})
    },
    answer(soruId,dogru){
      if(!store.has(soruId)||typeof dogru!=='boolean'||location.hostname!=='gys.657.com.tr')return
      fetch('/_657-servis/api/gys/soru',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({istekId:crypto.randomUUID(),soruId,dogru,surum}),keepalive:true,signal:AbortSignal.timeout(5000)}).catch(()=>{})
    },
    resource:async path=>reply(await resources(path)),
    async previewBook(frame,html){
      const {kitapOnizle,kitapMi}=await import('../scripts/gys-kitap-sayfa')
      if(!kitapMi(html))throw Error('Kitap sayfaları oluşturulamadı')
      return kitapOnizle(frame,html)
    },
    document:resources
  }
  const js=document.createElement('script')
  js.src=script
  const ready=new Promise((resolve,reject)=>{
    js.onload=()=>window.gysPanel.started?resolve():reject(Error('Panel başlatılamadı'))
    js.onerror=reject
  })
  document.body.append(js)
  await ready
  document.getElementById('main').removeAttribute('aria-busy')
  document.querySelectorAll('header[inert],footer[inert]').forEach(el=>el.inert=false)
}
