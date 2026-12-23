import {tarihMetni} from '../lib/tarih-metni';
import {gun,tarihSaat} from '../lib/bicim';
import {yerelYol} from '../lib/site-yolu';
import {yayinDisi} from '../lib/yayin-filtresi';
import { kaynakSinifi, personelEtiketle } from '../lib/personel-etiket';
import { haberTekillestir } from '../lib/haber-kaynagi';
type Haber={source:string;date:string;title:string;url:string;institution?:string;personel?:boolean;tags?:string[]};
const panel=document.querySelector<HTMLElement>('[data-news]');
if(panel){
 const searchInput=panel.querySelector<HTMLInputElement>('[data-news-search]');
 const radios=[...panel.querySelectorAll<HTMLInputElement>('[data-news-filter] input')];
 const tagBtns=[...panel.querySelectorAll<HTMLButtonElement>('[data-news-tag]')];
 const prev=panel.querySelector<HTMLButtonElement>('[data-news-prev]')!,next=panel.querySelector<HTMLButtonElement>('[data-news-next]')!;
 const pager=panel.querySelector<HTMLElement>('[data-news-pager]')!,status=panel.querySelector<HTMLElement>('[data-news-status]')!;
 const kontrol=panel.querySelector<HTMLElement>('[data-news-kontrol]')!,personelBilgi=panel.querySelector<HTMLElement>('[data-news-personel-bilgi]');
 const liste=panel.querySelector<HTMLUListElement>('ul.news')!,archive=panel.querySelector<HTMLAnchorElement>('a[data-news-arsiv]');
 // Tam akış bellekte tutulur; DOM'a yalnız geçerli sayfanın satırları yazılır.
 let records:Haber[]=[...liste.querySelectorAll<HTMLElement>('[data-kaynak]')].map(li=>{
  const title=li.querySelector('.news__title')!.textContent!;
  const source=li.dataset.kaynak!;
  const meta=personelEtiketle(title,source);
  return {
   source,
   date:li.querySelector('time')!.dateTime,
   title,
   url:li.querySelector('a')!.href,
   ...(li.querySelector('[data-news-kurum]')?{institution:li.querySelector('[data-news-kurum]')!.textContent!}:{}),
   personel:li.dataset.personel==='1'||meta.personel,
   tags:li.dataset.tags?li.dataset.tags.split('|'):meta.tags,
  };
 });
 let sayfa=1,mesgul=false,tamAkis=false,aktifEtiket='',sonKontrol=Date.parse(panel.dataset.newsKontrol||'')||0;
 const boyu=Number(panel.dataset.newsBoyu)||5;
 const gecerli=(h:unknown):h is Haber=>{
  if(!h||typeof h!=='object')return false;const x=h as Haber;
  if(typeof x.title!=='string'||!x.title.trim()||!radios.some(r=>r.value===x.source)||typeof x.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date))||typeof x.url!=='string'||(x.source!=='Personel'&&yayinDisi(x.title)))return false;
  if(x.source==='Personel'&&(typeof x.institution!=='string'||!x.institution.trim()))return false;
  try{const u=new URL(x.url);return u.protocol==='https:'&&['adalet.gov.tr','hsk.gov.tr','uyap.gov.tr','resmigazete.gov.tr','atk.gov.tr','taa.gov.tr'].some(host=>u.hostname===host||u.hostname.endsWith('.'+host));}catch{return false;}
 };
 const zenginlestir=(h:Haber):Haber=>{
  const meta=personelEtiketle(h.title,h.source);
  return { ...h, personel: Boolean(h.personel || meta.personel), tags: h.tags?.length ? h.tags : meta.tags };
 };
 const satir=(h:Haber)=>{
  const li=document.createElement('li');li.dataset.kaynak=h.source;
  if(h.personel)li.dataset.personel='1';
  if(h.tags?.length)li.dataset.tags=h.tags.join('|');
  const a=document.createElement('a');a.href=h.url;a.target='_blank';a.rel='noopener noreferrer';
  const meta=document.createElement('span');meta.className='news__meta';
  const chip=document.createElement('span');chip.className=`chip chip--${kaynakSinifi(h.source)}`;chip.textContent=h.source;
  const time=document.createElement('time');time.dateTime=h.date;time.textContent=gun(h.date);
  const title=document.createElement('span');title.className='news__title';title.textContent=tarihMetni(h.title);
  const dis=document.createElement('span');dis.className='visually-hidden';dis.textContent=' (resmî kaynak, yeni sekmede açılır)';
  meta.append(chip);if(h.institution){const kurum=document.createElement('span');kurum.textContent=h.institution;kurum.dataset.newsKurum='';meta.append(kurum);}meta.append(time);
  for(const t of h.tags ?? []){const tagEl=document.createElement('span');tagEl.className='news-tag';tagEl.textContent=t;meta.append(tagEl);}
  a.append(meta,title,dis);li.append(a);return li;
 };
 const uygula=()=>{
  const radio=radios.find(r=>r.checked),kaynak=radio?.value||'';
  const q=searchInput?.value.trim().toLocaleLowerCase('tr-TR')||'';
  const secili=records.filter(h=>{
   if(kaynak){
    if(kaynak==='Personel'){if(h.source!=='Personel'&&!h.personel)return false;}
    else if(h.source!==kaynak)return false;
   }
   if(aktifEtiket&&!(h.tags??[]).includes(aktifEtiket))return false;
   if(q){
    const t=h.title.toLocaleLowerCase('tr-TR');
    const inst=(h.institution||'').toLocaleLowerCase('tr-TR');
    const src=h.source.toLocaleLowerCase('tr-TR');
    const tg=(h.tags??[]).join(' ').toLocaleLowerCase('tr-TR');
    if(!t.includes(q)&&!inst.includes(q)&&!src.includes(q)&&!tg.includes(q))return false;
   }
   return true;
  });
  if(personelBilgi)personelBilgi.hidden=kaynak!=='Personel';if(archive)archive.href=radio?.dataset.newsArsiv||'/kurum-haberleri/';
  const toplam=Math.max(1,Math.ceil(secili.length/boyu));sayfa=Math.min(sayfa,toplam);
  if(!secili.length){
   const emptyLi=document.createElement('li');
   emptyLi.className='news__bos';
   emptyLi.textContent=q||aktifEtiket?'Aramanıza uygun haber bulunamadı.':'Bu kaynakta henüz haber bulunmuyor.';
   liste.replaceChildren(emptyLi);
  }else{
   liste.replaceChildren(...secili.slice((sayfa-1)*boyu,sayfa*boyu).map(satir));
  }
  status.textContent=secili.length?`${sayfa} / ${toplam} · ${secili.length} haber`:'0 haber';prev.disabled=sayfa===1;next.disabled=sayfa===toplam;pager.hidden=toplam<=1||!secili.length;
 };
 searchInput?.addEventListener('input',()=>{sayfa=1;uygula();});
 radios.forEach(r=>r.addEventListener('change',()=>{sayfa=1;uygula();}));
 tagBtns.forEach(btn=>btn.addEventListener('click',()=>{
  const deger=btn.dataset.newsTag||'';
  aktifEtiket=aktifEtiket===deger?'':deger;
  tagBtns.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.newsTag||'')===aktifEtiket)));
  sayfa=1;uygula();
 }));
 prev.addEventListener('click',()=>{sayfa--;uygula();});next.addEventListener('click',()=>{sayfa++;uygula();});uygula();
 const yenileBtn=panel.querySelector<HTMLButtonElement>('[data-news-yenile]');
 async function yenile(elle=false){
  if(mesgul)return;mesgul=true;
  if(elle&&yenileBtn){yenileBtn.disabled=true;yenileBtn.textContent='Yenileniyor…';yenileBtn.setAttribute('aria-busy','true');kontrol.textContent='Kaynaklar kontrol ediliyor…';}
  try{
   const tur=elle?Date.now():Math.floor(Date.now()/120000),urls=[yerelYol(`/_657-servis/veri/haber-akisi.json?v=${tur}`),`https://raw.githubusercontent.com/gokhantasci/657astro/main/src/data/haber-akisi.json?v=${tur}`,yerelYol(`/haber-akisi.json?v=${tur}`)];let ok=false,yeniGeldi=false;
   for(const url of urls)try{
    const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)continue;
    const data=await r.json(),tarih=Date.parse(data.kontrolTarihi);if(!Number.isFinite(tarih)||!Array.isArray(data.haberler)||tarih<sonKontrol)continue;
    if (!Array.isArray(data.kaynaklar) || !data.kaynaklar.length ||
        data.kaynaklar.filter((k:{basarili:boolean;hata?:string})=>k.basarili&&!k.hata).length*100 < data.kaynaklar.length*95) continue;
    const tekil=haberTekillestir((data.haberler.filter(gecerli).map(zenginlestir) as Haber[]));
    if(!tekil.length)continue;
    if(personelBilgi&&Array.isArray(data.kaynaklar)){const kaynaklar=data.kaynaklar.filter((k:{kaynak?:string})=>k.kaynak==='Personel'),basarili=kaynaklar.filter((k:{basarili:boolean})=>k.basarili).length;personelBilgi.textContent=`${kaynaklar.length} kurum izleniyor · ${basarili} kaynağa ulaşıldı${basarili<kaynaklar.length?` · ${kaynaklar.length-basarili} kaynak yeniden denenecek`:''}. Sınav, mülakat, sözlü, sonuç ve aday duyuruları.`;}
    if(tarih>sonKontrol||!tamAkis){yeniGeldi=tarih>sonKontrol;records=tekil;sonKontrol=tarih;tamAkis=true;uygula();}
    const eksik=Array.isArray(data.kaynaklar)&&data.kaynaklar.some((k:{basarili:boolean})=>!k.basarili);
    const saat=new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
    const elleNot=elle?(yeniGeldi?' · Yeni duyurular yüklendi.':` · Güncel (${saat} itibarıyla yeni duyuru yok).`):'';
    kontrol.textContent=`Son kaynak kontrolü: ${tarihSaat(tarih)}${elleNot}${eksik?' · Bazı kaynakların önceki haberleri korunuyor.':''}${Date.now()-tarih>7200000?' · Güncelleme gecikmiş olabilir.':''}`;ok=true;break;
   }catch{/* Yerel kaynağı dene; kayıtlı haberleri koru. */}
   if(!ok)kontrol.textContent='Güncel akışa ulaşılamadı; son kaydedilen haberler gösteriliyor.';
  }finally{
   mesgul=false;
   if(yenileBtn){yenileBtn.disabled=false;yenileBtn.textContent='Yenile';yenileBtn.removeAttribute('aria-busy');}
  }
 }
 yenileBtn?.addEventListener('click',()=>void yenile(true));
 // Akış dosyası büyük; sayfadaki liste zaten derlemeyle gelir, tam akış panele yaklaşılınca indirilir.
 let yakin=false;const goz=new IntersectionObserver(k=>{if(k.some(x=>x.isIntersecting)){goz.disconnect();yakin=true;void yenile(false);}},{rootMargin:'600px'});goz.observe(panel);
 setInterval(()=>{if(yakin&&!document.hidden)void yenile();},300000);document.addEventListener('visibilitychange',()=>{if(yakin&&!document.hidden)void yenile();});
}
