import type {Tarife} from '../lib/tarife-arsivi';
import {gun} from '../lib/bicim';
const raw=document.querySelector('#tarife-veri')?.textContent;
if(raw){
 const t:Tarife=JSON.parse(raw),year=document.querySelector<HTMLSelectElement>('[data-tarife-yil]')!,item=document.querySelector<HTMLSelectElement>('[data-tarife-kalem]')!;
 const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 // lib/tarife-arsivi.ts içindeki tarifeTutar ile aynı biçim; o dosya bütün arşivi taşıdığı için buraya alınmaz.
 const tutar=(k:Tarife['kayitlar'][number]['kalemler'][number])=>k.tutar.toLocaleString('tr-TR',{minimumFractionDigits:k.birim==='TL'&&!Number.isInteger(k.tutar)?2:0,maximumFractionDigits:3})+' '+esc(k.birim);
 const dahaSarici=document.querySelector<HTMLElement>('[data-tarife-daha-sarici]');
 const dahaBtn=document.querySelector<HTMLButtonElement>('[data-tarife-daha]');
 const ozetPanel=document.querySelector<HTMLElement>('[data-tarife-ozet]');
 const kartlarSarici=document.querySelector<HTMLElement>('[data-tarife-kartlar]');
 let gosterilenEski=0;
 let sonGorunum='';
 function render(){
  const y=year.value,key=JSON.stringify([y,item.value,gosterilenEski]);
  if(key===sonGorunum)return;
  const ad=item.selectedOptions[0]?.textContent??item.value;
  const ozet=document.querySelector('[data-tarife-secili]');if(ozet)ozet.textContent='Gösterilen kalem: '+ad;
  const kartlar=[...document.querySelectorAll<HTMLElement>('[data-tarife-kayit]')];
  const hepsiModu=y==='hepsi';
  if(ozetPanel)ozetPanel.hidden=!hepsiModu;
  let eslesen=0,eskiToplam=0,gorunenEski=0;
  kartlar.forEach((el,i)=>{
   if(hepsiModu){
    if(i<3){el.hidden=true;return;}
    eskiToplam++;
    const gizle=eskiToplam>gosterilenEski;
    el.hidden=gizle;
    if(!gizle)gorunenEski++;
    eslesen++;
    return;
   }
   const uyar=el.dataset.baslangic!<=`${y}-12-31`&&(!el.dataset.bitis||el.dataset.bitis>=`${y}-01-01`);
   el.hidden=!uyar;
   if(uyar)eslesen++;
  });
  if(kartlarSarici)kartlarSarici.hidden=hepsiModu?gorunenEski===0:eslesen===0;
  if(dahaSarici&&dahaBtn){
   const kalan=eskiToplam-gorunenEski;
   dahaSarici.hidden=!hepsiModu||kalan<=0;
   if(kalan>0)dahaBtn.textContent=`Daha eski yılları göster (${kalan} dönem daha)`;
  }
  document.querySelector<HTMLElement>('[data-tarife-yok]')!.hidden=hepsiModu||eslesen>0;
  const all=t.kayitlar.map(r=>({...r,k:r.kalemler.find(k=>k.ad===item.value)}));
  const records=all.filter(r=>y==='hepsi'||r.baslangic<=`${y}-12-31`&&(!r.bitis||r.bitis>=`${y}-01-01`));
  const tersRecords=[...records].reverse();
  const max=Math.max(1,...records.map(r=>r.k?.tutar??0));
  document.querySelector('[data-tarife-grafik]')!.innerHTML=tersRecords.map(r=>`<div class="tarife-cubuk"><span>${gun(r.baslangic)}</span><span class="tarife-cubuk__iz"><span class="tarife-cubuk__dolgu" style="width:${(r.k?.tutar??0)/max*100}%"></span></span><span class="num">${r.k?tutar(r.k):'Kayıt yok'}</span></div>`).join('');
  document.querySelector('[data-tarife-grafik]')!.setAttribute('aria-label',ad+'; '+tersRecords.map(r=>gun(r.baslangic)+': '+(r.k?.tutar??'kayıt yok')).join('; '));
  document.querySelector('[data-tarife-karsilastirma]')!.innerHTML=tersRecords.map(r=>{const idx=all.indexOf(r),prev=all[idx-1]?.k;const change=r.k&&prev&&prev.tutar>0&&prev.birim===r.k.birim?(r.k.tutar/prev.tutar-1)*100:null;return `<tr><th scope="row">${gun(r.baslangic)}</th><td>${r.k?tutar(r.k):'Kayıt yok'}</td><td>${change===null?'—':(change>0?'+':'')+change.toLocaleString('tr-TR',{maximumFractionDigits:2})+'%'}</td></tr>`;}).join('');
  const url=new URL(location.href);url.searchParams.set('yil',y);
  if(item.selectedIndex>0)url.searchParams.set('kalem',item.value);else url.searchParams.delete('kalem');
  history.replaceState(null,'',url);sonGorunum=key;
 }
 dahaBtn?.addEventListener('click',()=>{gosterilenEski+=6;render();});
 const params=new URL(location.href).searchParams;
 const y=params.get('yil');if(y&&[...year.options].some(o=>o.value===y))year.value=y;
 const k=params.get('kalem');if(k&&[...item.options].some(o=>o.value===k))item.value=k;
 for(const select of [year,item]){select.addEventListener('input',()=>{gosterilenEski=0;render();});select.addEventListener('change',()=>{gosterilenEski=0;render();});}render();
}
