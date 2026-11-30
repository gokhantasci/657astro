import { aracSonucu } from './arac-kullanim';
import { kelimeler, karsilastirmaMetni } from '../lib/hizli-okuma/hesap';
import { okumaMetinleri } from '../lib/hizli-okuma/metinler';

const root=document.querySelector<HTMLElement>('[data-hizli-okuma]');
if(root){
  const bul=<T extends HTMLElement>(ad:string)=>root.querySelector<T>('[data-ho-'+ad+']')!;
  const tabs=[...root.querySelectorAll<HTMLButtonElement>('[data-ho-tab]')];
  const panels=[...root.querySelectorAll<HTMLElement>('[data-ho-panel]')];
  const elRsvpHiz=bul<HTMLInputElement>('rsvp-hiz'), rsvpMetin=bul<HTMLTextAreaElement>('rsvp-metin');
  const rsvpEkran=bul('rsvp-ekran'), rsvpBaslat=bul<HTMLButtonElement>('rsvp-baslat'), rsvpDur=bul<HTMLButtonElement>('rsvp-dur');
  const rsvpGrup=bul<HTMLSelectElement>('rsvp-grup');
  const schBoy=bul<HTMLSelectElement>('sch-boy'), schYeni=bul<HTMLButtonElement>('sch-yeni');
  const schGrid=bul('sch-grid'), schDurum=bul('sch-durum');
  const takBasla=bul<HTMLButtonElement>('tak-baslat'), takSure=bul<HTMLSelectElement>('tak-sure');
  const takEkran=bul('tak-ekran'), takCevap=bul<HTMLInputElement>('tak-cevap');
  const takKontrol=bul<HTMLButtonElement>('tak-kontrol'), takSonuc=bul('tak-sonuc');

  let rsvpTimer=0,rsvpIndis=0,rsvpBekleme=0,rsvpSayac=0;
  let rsvpKelimeler:string[]=[];
  rsvpMetin.value=okumaMetinleri[0].metin;
  const ayarlar=()=>[elRsvpHiz,rsvpMetin,rsvpGrup];
  elRsvpHiz.addEventListener('input',()=>{bul('rsvp-hiz-val').textContent=elRsvpHiz.value+' KDD';});

  function rsvpDuraklat(){
    if(!rsvpTimer)return;
    window.clearTimeout(rsvpTimer);
    rsvpTimer=0;
    rsvpBaslat.disabled=false;
    rsvpBaslat.textContent='Sürdür';
    rsvpDur.disabled=true;
  }
  function rsvpSifirla(){
    rsvpDuraklat();
    rsvpKelimeler=[];
    rsvpIndis=0;
    rsvpEkran.textContent='Hazır';
    rsvpBaslat.textContent='Başlat';
    rsvpBaslat.disabled=false;
    ayarlar().forEach(el=>el.disabled=false);
  }
  function rsvpGoster(parca:string[]){
    if(parca.length!==1){rsvpEkran.textContent=parca.join(' ');return;}
    const harfler=Array.from(parca[0]);
    const hedef=Math.floor((harfler.length-1)*.35);
    const pivot=document.createElement('span');
    pivot.className='ho-orp';pivot.textContent=harfler[hedef];
    const kelime=document.createElement('span');
    kelime.append(harfler.slice(0,hedef).join(''),pivot,harfler.slice(hedef+1).join(''));
    rsvpEkran.replaceChildren(kelime);
  }

  rsvpBaslat.addEventListener('click',()=>{
    const grup=Number(rsvpGrup.value),kdd=Number(elRsvpHiz.value);
    const ilk=rsvpKelimeler.length===0;
    if(ilk){
      rsvpKelimeler=kelimeler(rsvpMetin.value);
      if(!rsvpKelimeler.length){rsvpEkran.textContent='Okunacak bir metin girin.';return;}
      aracSonucu(root!,['rsvp',++rsvpSayac]);
    }
    ayarlar().forEach(el=>el.disabled=true);
    rsvpBaslat.disabled=true;
    rsvpDur.disabled=false;
    function adim(){
      if(rsvpIndis>=rsvpKelimeler.length){
        rsvpSifirla();
        rsvpEkran.textContent='Tamamlandı';
        return;
      }
      const parca=rsvpKelimeler.slice(rsvpIndis,rsvpIndis+grup);
      rsvpGoster(parca);
      rsvpIndis+=parca.length;
      rsvpBekleme=Math.max(60,60000/kdd*parca.length);
      rsvpTimer=window.setTimeout(adim,rsvpBekleme);
    }
    if(ilk)adim();else rsvpTimer=window.setTimeout(adim,rsvpBekleme);
    rsvpDur.focus({preventScroll:true});
  });
  rsvpDur.addEventListener('click',()=>{rsvpDuraklat();rsvpBaslat.focus({preventScroll:true});});
  bul('rsvp-sifirla').addEventListener('click',()=>{rsvpSifirla();rsvpBaslat.focus({preventScroll:true});});
  rsvpSifirla();

  function schulteOlustur(){
    const n=Number(schBoy.value),toplam=n*n;
    let siradaki=1,baslangic=0;
    const sayilar=Array.from({length:toplam},(_,i)=>i+1);
    for(let i=sayilar.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sayilar[i],sayilar[j]]=[sayilar[j],sayilar[i]];}
    schGrid.style.gridTemplateColumns=`repeat(${n}, minmax(0, 1fr))`;
    schGrid.replaceChildren();
    schDurum.textContent=`1’den ${toplam}’e kadar sayıları sırayla seçin.`;
    const bicim=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2});
    for(const s of sayilar){
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='ho-sch__cell num';
      btn.textContent=String(s);
      btn.addEventListener('click',()=>{
        if(s!==siradaki){schDurum.textContent='Sıradaki sayı: '+siradaki;return;}
        if(!baslangic)baslangic=performance.now();
        btn.classList.add('is-hit');
        btn.setAttribute('aria-pressed','true');
        siradaki++;
        if(siradaki>toplam){
          schDurum.textContent=`Tablo ${bicim.format((performance.now()-baslangic)/1000)} saniyede tamamlandı.`;
          aracSonucu(root!,['schulte',baslangic]);
        }else schDurum.textContent='Sıradaki sayı: '+siradaki;
      });
      btn.setAttribute('aria-pressed','false');
      schGrid.append(btn);
    }
  }
  schBoy.addEventListener('change',schulteOlustur);
  schYeni.addEventListener('click',schulteOlustur);
  schulteOlustur();

  const ifadeler=['anayasa mahkemesi','kesinleşme şerhi','yargılama gideri','mahkeme bağımsızlığı','tebligat mazbatası','istinaf başvurusu','bilirkişi raporu','duruşma tutanağı','hukuk devleti','idari yargılama','icra takibi','temyiz incelemesi'];
  let takTimer=0,takIfade='',takSayac=0;
  function takTemizle(){
    window.clearTimeout(takTimer);
    takIfade='';
    takCevap.value='';
    takCevap.disabled=true;
    takKontrol.disabled=true;
    takEkran.textContent='Hazır';
  }
  takBasla.addEventListener('click',()=>{
    takTemizle();
    takIfade=ifadeler[Math.floor(Math.random()*ifadeler.length)];
    takSonuc.textContent='';
    takEkran.textContent=takIfade;
    aracSonucu(root,['takistoskop',++takSayac]);
    takTimer=window.setTimeout(()=>{
      takEkran.textContent='İfadeyi yazın';
      takCevap.disabled=false;
      takKontrol.disabled=false;
      takCevap.focus();
    },Number(takSure.value));
  });
  takKontrol.addEventListener('click',()=>{
    if(!takIfade||!takCevap.value.trim())return;
    const ifade=takIfade;
    const dogru=karsilastirmaMetni(takCevap.value)===karsilastirmaMetni(ifade);
    takTemizle();
    takSonuc.textContent=(dogru?'Doğru: ':'Gösterilen ifade: ')+ifade;
    takBasla.focus();
  });
  takCevap.addEventListener('keydown',e=>{if(e.key==='Enter')takKontrol.click();});
  takTemizle();

  function sekmeAc(index:number,odakla:boolean){
    const acilan=tabs[index].dataset.hoTab;
    if(acilan!=='rsvp')rsvpDuraklat();
    if(acilan!=='takistoskop')takTemizle();
    if(acilan!=='test')root!.querySelector('[data-okuma-test]')?.dispatchEvent(new Event('okuma-gizlendi'));
    tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
    panels.forEach(p=>p.hidden=p.dataset.hoPanel!==acilan);
    if(odakla)tabs[index].focus();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>sekmeAc(i,false));
    tab.addEventListener('keydown',e=>{
      const hedef=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;
      if(hedef<0)return;
      e.preventDefault();
      sekmeAc(hedef,true);
    });
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){rsvpDuraklat();takTemizle();}});
}
