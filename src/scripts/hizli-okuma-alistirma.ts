import { okumaAraclari } from '../lib/hizli-okuma/rehber';
import { okumaMetinleri } from '../lib/hizli-okuma/metinler';
import { bloklar, karsilastirmaMetni } from '../lib/hizli-okuma/hesap';
import { sekilBoyutu, takipNoktalari, turSorusu } from '../lib/hizli-okuma/egzersiz';
import { aracSonucu } from './arac-kullanim';

const root=document.querySelector<HTMLElement>('[data-okuma-alistirma]');
const arac=okumaAraclari.find(a=>a.id===root?.dataset.okumaAlistirma);
if(root&&arac){
  const bul=<T extends HTMLElement>(ad:string)=>root.querySelector<T>('[data-alistirma-'+ad+']')!;
  const sahne=bul('sahne'), bilgi=bul('bilgi'), saat=bul('saat');
  const ayarlar=bul<HTMLFieldSetElement>('ayar');
  const basla=bul<HTMLButtonElement>('basla'),ara=bul<HTMLButtonElement>('ara');
  const sonraki=bul<HTMLButtonElement>('adim'),dur=bul<HTMLButtonElement>('dur');
  const yanit=bul('yanit');
  const cevap=yanit.querySelector<HTMLInputElement>('input')!;
  const kisa=arac.tur==='okuma'&&arac.kip==='takistoskop';
  const hareket=arac.tur==='takip'||arac.tur==='sekil';
  const azaltilmisHareket=matchMedia('(prefers-reduced-motion: reduce)');
  const ifadeler=['duruşma tutanağı','açık pencere','kıyı haritası','arşiv kutusu','sessiz sokak','bahçe duvarı','gölgedeki ağaç','masa lambası'];

  let durum:'hazir'|'aktif'|'ara'|'yanit'='hazir';
  let timer=0, baslangic=0, biriken=0, hedefSure=0, sonrakiZaman=0, adim=0, oturum=0;
  let gruplar:string[][]=[], gosterilen:string[]=[];
  let aralik=0, kelimeSuresi=0, dogru=0, yanlis=0, tur=0;
  let ifade='', oncekiIfade='';

  function eleman<K extends keyof HTMLElementTagNameMap>(tag:K,text='',sinif=''){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(sinif)el.className=sinif;
    return el;
  }
  const deger=(ad:string)=>bul<HTMLSelectElement>(ad).value;
  const sure=()=>biriken+(durum==='aktif'?performance.now()-baslangic:0);
  const elle=()=>hareket&&aralik===0;

  function durumuGoster(mesaj:string){
    basla.hidden=durum!=='hazir';
    ara.hidden=kisa||(durum!=='aktif'&&durum!=='ara');
    ara.textContent=durum==='ara'?'Sürdür':'Duraklat';
    dur.hidden=durum==='hazir';
    sonraki.hidden=durum!=='aktif'||!elle();
    ayarlar.disabled=durum!=='hazir';
    sahne.hidden=durum!=='aktif';
    yanit.hidden=durum!=='yanit';
    bilgi.textContent=mesaj;
  }

  function bitir(mesaj:string){
    window.clearTimeout(timer);
    durum='hazir';
    sahne.replaceChildren();
    saat.textContent='';
    durumuGoster(mesaj);
  }

  function zaman(){
    if(durum!=='aktif')return;
    const gecen=sure();
    if(hedefSure){
      const kalan=Math.max(0,Math.ceil((hedefSure-gecen)/1000));
      saat.textContent=kalan+' sn';
      if(kalan===0){
        bitir(arac!.tur==='secim'?`Süre doldu. ${dogru} doğru, ${yanlis} yanlış seçim.`:'Egzersiz tamamlandı.');
        if(document.visibilityState==='visible')basla.focus();
        return;
      }
    }
    if(gecen>=sonrakiZaman){
      if(kisa){
        durum='yanit';
        sahne.replaceChildren();
        durumuGoster('Gördüğünüz ifadeyi yazın.');
        if(!document.hidden)cevap.focus();
        return;
      }
      if(hareket&&!elle()){
        takipGoster();
        sonrakiZaman=gecen+aralik;
      }else if(arac!.tur==='okuma'){
        if(adim>=gruplar.length){
          bitir('Okuma çalışması tamamlandı.');
          if(document.visibilityState==='visible')basla.focus();
          return;
        }
        okumaGoster();
        sonrakiZaman=gecen+gruplar[adim-1].length*kelimeSuresi;
      }
    }
    timer=window.setTimeout(zaman,Math.min(100,Math.max(16,sonrakiZaman-gecen)));
  }

  function takipGoster(){
    if(arac!.tur==='takip'){
      const sec=takipNoktalari(arac!.kip,adim++);
      const noktalar=sec.map(([x,y,glyph])=>{
        const n=eleman('span',glyph??'','okuma-nokta'+(glyph?' okuma-harf':''));
        n.style.setProperty('--iz-x',x+'%');
        n.style.setProperty('--iz-y',y+'%');
        return n;
      });
      sahne.replaceChildren(...noktalar);
    }else if(arac!.tur==='sekil'){
      const sekil=eleman('span','','okuma-sekil');
      sekil.dataset.sekil=arac!.kip;
      sekil.style.setProperty('--iz-boyut',sekilBoyutu(adim++)+'%');
      sahne.replaceChildren(sekil);
    }
  }

  function secimGoster(odakla=false){
    if(arac!.tur!=='secim')return;
    const soru=turSorusu(arac!.kip,tur++);
    let kalan=soru.secenekler.filter(s=>s.dogru).length;
    const istem=eleman('p',soru.istem,'okuma-istem');
    const secenekler=eleman('div','','okuma-secenekler');
    if(soru.harfler){
      const [a,b]=soru.harfler;
      const panel=eleman('div','','okuma-harf-kare');
      panel.append(eleman('span',a),eleman('span',b));
      sahne.replaceChildren(istem,panel,secenekler);
    }else sahne.replaceChildren(istem,secenekler);
    soru.secenekler.forEach(({metin,dogru:dogruMu})=>{
      const btn=eleman('button',metin,'btn btn--quiet');
      btn.type='button';
      btn.addEventListener('click',()=>{
        if(durum!=='aktif'||btn.dataset.secildi)return;
        if(dogruMu){dogru++;kalan--;}else yanlis++;
        bilgi.textContent=`${dogruMu?'Doğru':'Yanlış'} · ${dogru} doğru, ${yanlis} yanlış seçim.`;
        if(kalan===0||(!dogruMu&&(arac!.kip==='parite'||arac!.kip==='harf')))secimGoster(true);
        else{
          btn.dataset.secildi='1';
          btn.setAttribute('aria-disabled','true');
          btn.classList.add('okuma-secildi');
        }
      });
      secenekler.append(btn);
    });
    if(odakla)secenekler.querySelector('button')?.focus({preventScroll:true});
  }

  function okumaGoster(){
    const index=adim++;
    if(arac!.kip==='blok'){sahne.replaceChildren(eleman('p',gruplar[index].join(' '),'okuma-istem'));return;}
    const ilk=Math.floor(index/24)*24;
    const grup=eleman('div','','okuma-gruplar');
    gosterilen=gruplar.slice(ilk,ilk+24).map((parca,i)=>arac!.kip==='grup'&&ilk+i>index?'—':parca.join(' '));
    grup.append(...gosterilen.map((metin,i)=>eleman('span',metin,ilk+i===index?'okuma-etkin':'')));
    sahne.replaceChildren(grup);
    saat.textContent=adim+' / '+gruplar.length;
  }

  function duraklat(){
    if(durum!=='aktif'||kisa)return;
    biriken=sure();
    window.clearTimeout(timer);
    durum='ara';
    durumuGoster('Duraklatıldı.');
  }

  basla.addEventListener('click',()=>{
    durum='aktif';
    biriken=0;
    baslangic=performance.now();
    hedefSure=arac.tur==='okuma'?0:Number(deger('sure'))*1000;
    sonrakiZaman=Infinity;
    adim=0;dogru=0;yanlis=0;tur=0;
    let mesaj='Egzersiz başladı.';
    if(hareket){
      aralik=Number(deger('aralik'));
      takipGoster();
      if(!elle())sonrakiZaman=aralik;
      if(elle())mesaj='Her yeni konum için Sonraki adım düğmesini kullanın.';
    }else if(arac.tur==='secim'){
      secimGoster();
      mesaj='Seçim yaparak başlayın.';
    }else if(kisa){
      const secenekler=ifadeler.filter(x=>x!==oncekiIfade);
      ifade=secenekler[Math.floor(Math.random()*secenekler.length)];
      oncekiIfade=ifade;
      cevap.value='';
      sahne.replaceChildren(eleman('p',ifade,'okuma-istem'));
      sonrakiZaman=Number(deger('gosterim'));
      mesaj='İfadeyi okuyun.';
    }else{
      const metin=bul<HTMLTextAreaElement>('ozel').value.trim()||okumaMetinleri.find(m=>m.id===deger('metin'))!.metin;
      gruplar=bloklar(metin,Number(deger('boyut')));
      kelimeSuresi=60000/Number(deger('hiz'));
      okumaGoster();
      sonrakiZaman=gruplar[0].length*kelimeSuresi;
      mesaj='Okuma çalışması başladı.';
    }
    durumuGoster(mesaj);
    if(!kisa)(elle()?sonraki:ara).focus({preventScroll:true});
    else dur.focus({preventScroll:true});
    aracSonucu(root,++oturum);
    zaman();
  });

  ara.addEventListener('click',()=>{
    if(durum==='ara'){
      durum='aktif';baslangic=performance.now();durumuGoster('Sürdürülüyor.');zaman();
    }else duraklat();
  });
  sonraki.addEventListener('click',()=>{if(durum==='aktif'&&elle())takipGoster();});
  dur.addEventListener('click',()=>{
    bitir(arac.tur==='secim'?`Tur durdu. ${dogru} doğru, ${yanlis} yanlış seçim.`:'Alıştırma durduruldu.');
    basla.focus();
  });
  yanit.querySelector('form')!.addEventListener('submit',e=>{
    e.preventDefault();
    if(durum!=='yanit')return;
    const eslesti=karsilastirmaMetni(cevap.value)===karsilastirmaMetni(ifade);
    bitir(eslesti?'Doğru: '+ifade:'Gösterilen ifade: '+ifade);
    basla.focus();
  });

  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||durum!=='aktif')return;
    if(kisa){
      window.clearTimeout(timer);
      durum='yanit';
      sahne.replaceChildren();
      durumuGoster('Gördüğünüz ifadeyi yazın.');
    }else duraklat();
  });

  if(hareket&&azaltilmisHareket.matches)bul<HTMLSelectElement>('aralik').value='0';
  ayarlar.disabled=false;
  basla.disabled=false;
}
