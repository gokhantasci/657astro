import {questionLines} from './satir.mjs'
import {formatExam,prepareIndex} from './kitap.mjs'
import {karistir,soruyuHazirla,resmiDenemeyeUygun} from '../lib/gys-motor'
import * as book from '../lib/gys-belge-uretici'
import bwip from '@bwip-js/browser'
import nodes from './agac.json'
import times from '../data/gys-sureler.json'
import penalties from '../data/gys-cezalar.json'
import cards from '../data/gys-kartlar.json'
import registry from '../data/gys-ilanlar-mevzuat.json'
const laws=registry.mevzuatlar
const articleKey=x=>String(x).normalize('NFC').trim().toLocaleUpperCase('tr')
function* tree(n){yield n;for(const child of n.cocuklar||[])yield* tree(child)}
export async function documentFor(url,p,pool){
 const get=k=>url.searchParams.get(k),title=nodes[p.id]
 const unit=[...tree(title)].find(n=>n.tur==='unite'&&n.id===get('unit'))
 if(!unit)throw Error('Konu bulunamadı')
 const date=p.date
 const sections=new Set([...tree(unit)].flatMap(n=>n.scopeSections??n.bolumler??[n.bolum]).filter(Boolean))
 const matches=x=>!x.pasif&&(x.bolumler||[x.bolum]).some(b=>sections.has(b))
 const sureler=book.surelerTariheGore(times.filter(matches),date),cezalar=penalties.filter(matches),kartlar=cards.filter(matches).flatMap(c=>{
  if(c.id!=='krt-adalet-gys-baraj')return [c]
  if(!title.interview?.extra)return []
  return [{...c,baslik:'Adalet Bakanlığı · 2025 sınav aşamaları',ipucu:'GYS ve ÜDS için yazılı ve sözlü sınav',acilim:title.interview.summary,sinir:'2025 PGM ilanı kapsamındadır.',kaynak:'Personel Genel Müdürlüğü · Sözlü sınav duyurusu',mevzuatUrl:title.interview.extra}]
 })
 const subs=unit.cocuklar||[]
 const rawScope=unit.mevzuatKapsami??(subs.length&&subs.every(c=>c.mevzuatKapsami)
  ?subs.flatMap(c=>c.mevzuatKapsami):undefined)
 const scope=rawScope && !Array.isArray(rawScope)?[rawScope]:rawScope

 const list=laws.filter(x=>!x.pasif&&(scope?scope.some(s=>s.kod===x.kod):matches(x)))
 const questions=pool.filter(resmiDenemeyeUygun)
 const size=Math.min(16,Math.max(8,Number(get('size'))||11))
 const options={yaziBoyutuPt:size,yaziTipi:book.kitapFontu(get('font')).id,kategoriAd:unit.ad,kategoriYol:title.ad+' / '+unit.ad,mevzuatTarihi:date,surumNotu:'657 GYS kaynak arşivi',ek:{sureler,cezalar,kartlar}}
 const type=get('type')

 if(!type)return {questions:questions.length,fonts:book.KITAP_FONTLARI,sureler,cezalar,kartlar,
  laws:list.map(x=>({name:x.ad,version:x.surum,limited:!!scope?.find(s=>s.kod===x.kod)?.maddeAraliklari}))}
 let html
 if(type==='deneme'&&questions.length){
  let seed=Number(get('seed'))>>>0
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const n=Math.max(1,Math.min(100,Math.floor(Number(get('amount'))||10)))
  const items=karistir(questions,rng).slice(0,n).map(q=>soruyuHazirla(q,'klasik',rng))
  // A legacy explanation may refer to its pre-shuffle choice letter.
  for(const item of items){
   item.soru={...item.soru,soru:questionLines(item.soru.soru)}
   const text=item.soru.aciklama
   if(text)item.soru={...item.soru,aciklama:text
    .replace(/(Neden Bu Şık Doğru|Doğru (?:cevap|yanıt|seçenek|şık))\s*\([A-E]\)/giu,'$1')
    .replace(/(Doğru (?:cevap|yanıt|seçenek|şık)\s*:\s*)[A-E](?=\s|[.,;]|$)/giu,(_,label)=>label+item.dogruHarfler.join(','))}
  }
  const testUrl='https://gys.657.com.tr/?secim='+encodeURIComponent(unit.id)+'&baslat=1'
  const qrSvg=bwip.toSVG({bcid:'qrcode',text:testUrl,scale:4,eclevel:'M',paddingwidth:2,paddingheight:2})
  const area=title.cocuklar?.find(c=>c.tur==='alan'&&[...tree(c)].includes(unit))
  const clean=s=>s?.replace(/^(?:Ek-\S+\s*·|\d+\.)\s*/,'').replace(/\s*\(\d+ soru\)$/i,'')
  const baslik=clean(unit.ad)
  const yol=[title.institution,clean(title.ad),clean(area?.ad),baslik].filter(Boolean).join(' › ')
  const sureDk=Math.max(5,Math.ceil(items.length*1.25))
  const tarih=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})
  const dersler=[...new Set(items.map(i=>i.soru.kanun))].map(kanun=>({kanun,ad:baslik}))
  html=book.denemeKitapcigiHtml(items,{baslik,yol,tarih,sureDk,dersler,qrSvg,testUrl})
  const font=get('font')==='public'?'Public, Arial, sans-serif':book.kitapFontu(get('font')||'arial').yigin
  html=formatExam(html,{baslik,count:items.length,sureDk,font,size:get('size')?size:10,layout:get('layout'),sheet:get('sheet')==='1'})
  // Freeze the exact print order. The preview already includes the answer key.
  {
   const rows=book.denemeSorulariniSirala(items,dersler).map(({soru:q,siklar})=>{
    const correct=siklar.findIndex(s=>s.dogru)
    const opts=siklar.map(s=>s.metin)
    const order=opts.map((_,i)=>i+1)
    if(correct<0)throw Error('Geçersiz cevap anahtarı')
    // The study engine uses slot 1 for the correct answer.
    ;[order[0],order[correct]]=[order[correct],order[0]]
    ;[opts[0],opts[correct]]=[opts[correct],opts[0]]
    return [q.id,order,[q.soru,...opts,...Array(5-opts.length).fill(''),q.aciklama||'',q.madde||'',q.mevzuatUrl||'','',q.sayfaYolu||'']]
   })
   const json=JSON.stringify({rows,sureDk}).replaceAll('<','\\u003c')
   html=html.replace('</body>',()=>'<script type="application/json" id="paperData">'+json+'</script></body>')
  }
 }else if(type==='kitap'||type==='okuma'){
  const testUrl='https://gys.657.com.tr/?secim='+encodeURIComponent(unit.id)+'&baslat=1'
  options.kapak={soruKotasi:unit.soruKotasi,toplamSoru:title.sinavSoruSayisi,testUrl,qrSvg:bwip.toSVG({bcid:'qrcode',text:testUrl,scale:4,eclevel:'M',paddingwidth:2,paddingheight:2})}

  const texts=(await Promise.all(list.map(async x=>{
   const r=await fetch('/veri/gys-panel-mevzuat/'+encodeURIComponent(x.kod)+'.json')
   if(!r.ok)throw Error('Mevzuat alınamadı')
   const src=await r.json(),ranges=scope?.find(s=>s.kod===x.kod)?.maddeAraliklari
   const maddeler=book.maddeBasliklariniDuzelt(src.maddeler).filter(m=>!ranges||ranges.some(([a,b])=>/^\d+(?:\/[a-z])?$/i.test(String(m.no).trim())&&parseInt(m.no)>=a&&parseInt(m.no)<=b))
   return {...x,ad:x.ad+' · '+(ranges?'Seçili maddeler':'Arşiv metni')+' · '+x.surum,maddeler,maddeSayisi:maddeler.length,mevzuatUrl:src.mevzuatUrl||x.url}

  }))).filter(x=>x.maddeler.length)
  if(type==='okuma'){
   const refs=new Map()
   for(const q of pool){
    if(q.dogru.length!==1)continue
    for(const m of q.maddeler||[]){
     if(m.ambiguous||m.role==='explanation')continue
     const code=m.kanun==='anayasa'?'2709':String(m.kanun)
     const id=code+':'+articleKey(m.madde)
     if(!refs.has(id))refs.set(id,new Set())
     refs.get(id).add(q.id)
    }
   }
   const reading=texts.map(law=>({
    code:law.kod,name:law.ad,url:law.mevzuatUrl,version:law.surum,
    articles:law.maddeler.map(m=>({id:m.id,no:m.no,title:m.baslik,section:m.kapsam,lines:m.fikralar,
     questions:[...(refs.get(law.kod+':'+articleKey(m.no))||[])]}))
   }))

   return reading
  }
  if(texts.length){
   const count=texts.reduce((n,x)=>n+x.maddeler.length,0)
   const note='Bu kitapta '+(texts.length===1?'':texts.length+' mevzuat metninden ')+count+' madde yer alır. Sorumlu olduğunuz maddeleri sınav ilanından, güncel metni mevzuat.gov.tr üzerinden kontrol edin.'
   html=book.mevzuatKitapcikHtml(texts,options).replace(/<p class="mk-not">.*?<\/p>/s,
    '<p class="mk-not" data-ozet="'+texts.length+' mevzuat · '+count+' madde">'+note+'</p>')
  }
 }else if(type==='sureler'&&sureler.length)html=book.surelerTablosuHtml(sureler,options)
 else if(type==='cezalar'&&cezalar.length)html=book.cezalarTablosuHtml(cezalar,options)
 else if(type==='kartlar'&&kartlar.length)html=book.kartlarKitapcikHtml(kartlar,options)

 if(!html)throw Error('Kaynak bulunamadı')
 if(type==='kitap'||type==='deneme')html=prepareIndex(html)
 return html.includes('window.print()')?html:html.replace(/<body[^>]*>/,'$&<style>@media print{.printDoc{display:none}}</style><button class="printDoc" onclick="window.print()">Yazdır / PDF</button>')
}
