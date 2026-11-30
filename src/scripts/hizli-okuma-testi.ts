import { okumaMetinleri } from '../lib/hizli-okuma/metinler';
import { kelimeler, okumaSonucu } from '../lib/hizli-okuma/hesap';
import { aracSonucu } from './arac-kullanim';

const root=document.querySelector<HTMLElement>('[data-okuma-test]');
if(root){
  const sec=root.querySelector<HTMLSelectElement>('[data-okuma-sec]')!;
  const basla=root.querySelector<HTMLButtonElement>('[data-okuma-basla]')!;
  const ara=root.querySelector<HTMLButtonElement>('[data-okuma-ara]')!;
  const bitir=root.querySelector<HTMLButtonElement>('[data-okuma-bitir]')!;
  const sifirla=root.querySelector<HTMLButtonElement>('[data-okuma-sifirla]')!;
  const sure=root.querySelector<HTMLElement>('[data-okuma-sure]')!;
  const bilgi=root.querySelector<HTMLElement>('[data-okuma-bilgi]')!;
  const makale=root.querySelector<HTMLElement>('[data-okuma-metin]')!;
  const quiz=root.querySelector<HTMLFormElement>('[data-okuma-sorular]')!;
  const sonuc=root.querySelector<HTMLElement>('[data-okuma-sonuc]')!;

  let metin=okumaMetinleri[0];
  let durum:'hazir'|'okuyor'|'durdu'|'quiz'|'sonuc'='hazir';
  let biriken=0, baslangic=0, zamanlayici=0;
  let oturum=0;
  const format=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1});

  function eleman<K extends keyof HTMLElementTagNameMap>(tag:K,metin:string){
    const el=document.createElement(tag);
    el.textContent=metin;
    return el;
  }

  function saatiGoster(){
    const sn=Math.floor((biriken+(durum==='okuyor'?performance.now()-baslangic:0))/1000);
    sure.textContent=[Math.floor(sn/60),sn%60].map(n=>String(n).padStart(2,'0')).join(':');
  }

  function durumGoster(mesaj:string){
    basla.hidden=durum!=='hazir';
    ara.hidden=durum!=='okuyor'&&durum!=='durdu';
    ara.textContent=durum==='durdu'?'Sürdür':'Duraklat';
    bitir.hidden=durum!=='okuyor'&&durum!=='durdu';
    sifirla.hidden=durum==='hazir';
    sec.disabled=durum!=='hazir';
    makale.hidden=durum!=='okuyor';
    quiz.hidden=durum!=='quiz';
    sonuc.hidden=durum!=='sonuc';
    bilgi.textContent=mesaj;
    saatiGoster();
  }

  function sayaciDurdur(){
    if(durum==='okuyor')biriken+=performance.now()-baslangic;
    window.clearInterval(zamanlayici);
  }

  function baslat(){
    durum='okuyor';
    baslangic=performance.now();
    zamanlayici=window.setInterval(saatiGoster,250);
    durumGoster('Metni bitirince Okumayı bitir düğmesini kullanın.');
    makale.focus();
  }

  function duraklat(){
    if(durum!=='okuyor')return;
    const metneOdakli=document.activeElement===makale;
    sayaciDurdur();
    durum='durdu';
    durumGoster('Süre duraklatıldı.');
    if(metneOdakli)ara.focus();
  }

  basla.addEventListener('click',()=>{
    metin=okumaMetinleri.find(m=>m.id===sec.value)??okumaMetinleri[0];
    makale.textContent=metin.metin;
    oturum++;
    baslat();
  });
  ara.addEventListener('click',()=>{if(durum==='durdu')baslat();else duraklat();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)duraklat();});
  root.addEventListener('okuma-gizlendi',duraklat);

  bitir.addEventListener('click',()=>{
    sayaciDurdur();
    const h=eleman('h3','Anlama soruları');
    h.tabIndex=-1;
    quiz.replaceChildren(h);
    metin.sorular.forEach(({soru,secenekler},i)=>{
      const grup=eleman('fieldset','');
      grup.append(eleman('legend',`${i+1}. ${soru}`));
      secenekler.forEach((metin,j)=>{
        const label=eleman('label','');
        const input=document.createElement('input');
        input.type='radio';
        input.name='soru-'+i;
        input.value=String(j);
        input.required=true;
        label.append(input,document.createTextNode(metin));
        grup.append(label);
      });
      quiz.append(grup);
    });
    const hesapla=eleman('button','Sonucu göster');
    hesapla.type='submit';
    hesapla.className='btn';
    quiz.append(hesapla);
    durum='quiz';
    durumGoster('Süre durdu. Anlama sorularının tamamını yanıtlayın.');
    h.focus();
  });
  quiz.addEventListener('submit',event=>{
    event.preventDefault();
    const secimler=new FormData(quiz);
    const dogru=metin.sorular.filter((s,i)=>secimler.get('soru-'+i)===String(s.dogru)).length;
    const kelime=kelimeler(metin.metin).length;
    const r=okumaSonucu(kelime,biriken,dogru,metin.sorular.length);
    const h=eleman('h3','Test sonucu');
    h.tabIndex=-1;
    const cevaplar=eleman('details','');
    const liste=eleman('ol','');
    metin.sorular.forEach(s=>liste.append(eleman('li',s.soru+' '+s.secenekler[s.dogru])));
    cevaplar.append(eleman('summary','Doğru cevapları göster'),liste);
    sonuc.replaceChildren(h,
      eleman('p',`${format.format(r.saniye)} saniye · ${kelime} kelime`),
      eleman('p',`Okuma hızı ${r.hiz} kelime/dakika · Anlama %${r.anlama} (${dogru}/${metin.sorular.length})`),
      eleman('p',`Anlama oranıyla düzeltilmiş hız ${r.etkin} kelime/dakika`),
      cevaplar);
    durum='sonuc';
    durumGoster('');
    h.focus();
    aracSonucu(root,oturum);
  });

  sifirla.addEventListener('click',()=>{
    sayaciDurdur();
    biriken=0;
    durum='hazir';
    makale.textContent='';
    quiz.replaceChildren();
    sonuc.replaceChildren();
    durumGoster('Metni seçin. Okuma süresi, başlatınca ölçülür.');
    basla.focus();
  });

  sec.disabled=false;
  basla.disabled=false;
}
