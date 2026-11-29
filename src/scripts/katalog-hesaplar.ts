import { katalogHesaplari } from '../lib/katalog-hesaplar';
import type { Sonuc } from '../lib/katalog-hesaplar/turler';
import { aracSonucu } from './arac-kullanim';

const root = document.querySelector<HTMLElement>('[data-katalog-hesap]');
const hesap = katalogHesaplari.find(a=>a.id===root?.dataset.katalogHesap);
if (root && hesap) {
  const form=root.querySelector<HTMLFormElement>('form')!;
  const deger=root.querySelector<HTMLElement>('[data-katalog-ana]')!;
  const satirlar=root.querySelector<HTMLDListElement>('[data-katalog-satirlar]')!;
  const durum=root.querySelector<HTMLElement>('[data-katalog-durum]')!;
  const tabloPanel=root.querySelector<HTMLElement>('[data-katalog-tablo]')!;
  let girdiSurumu=0;

  function temizle() {
    deger.hidden=true;
    deger.textContent='';
    satirlar.hidden=true;
    satirlar.replaceChildren();
    tabloPanel.hidden=true;
    tabloPanel.replaceChildren();
    durum.hidden=false;
    durum.textContent='Hesapladığınızda sonuç burada gösterilir.';
  }

  function yaz<K extends keyof HTMLElementTagNameMap>(tag:K,metin:string) {
    const el=document.createElement(tag);
    el.textContent=metin;
    return el;
  }

  function tabloGoster(sonuc:NonNullable<Sonuc['tablo']>) {
    const bolge=document.createElement('div');
    bolge.className='katalog-tablo-bolgesi';
    bolge.tabIndex=0;
    bolge.setAttribute('role','region');
    bolge.setAttribute('aria-labelledby','katalog-tablo-baslik');
    const tablo=document.createElement('table');
    const baslik=tablo.createCaption();
    baslik.id='katalog-tablo-baslik';
    baslik.textContent=sonuc.baslik;
    const kolonlar=tablo.createTHead().insertRow();
    for(const ad of sonuc.sutunlar) {
      const th=yaz('th',ad);
      th.scope='col';
      kolonlar.append(th);
    }
    const govde=tablo.createTBody();
    for(const [ilk,...diger] of sonuc.satirlar) {
      const satir=govde.insertRow();
      const th=yaz('th',ilk);
      th.scope='row';
      satir.append(th,...diger.map(v=>yaz('td',v)));
    }
    bolge.append(tablo);
    tabloPanel.replaceChildren(bolge);
    tabloPanel.hidden=false;
  }

  form.addEventListener('submit',event=>{
    event.preventDefault();
    temizle();
    const girdiler=Object.fromEntries(new FormData(form).entries()) as Record<string,string>;
    try{
      const r=hesap.hesapla(girdiler);
      deger.hidden=false;
      deger.textContent=r.ana;
      durum.hidden=true;
      for(const [ad,v] of r.satirlar??[]){
        const satir=document.createElement('div');
        satir.append(yaz('dt',ad),yaz('dd',v));
        satirlar.append(satir);
      }
      satirlar.hidden=!satirlar.childElementCount;
      if(r.tablo)tabloGoster(r.tablo);
      aracSonucu(root,girdiSurumu);
    } catch(error){
      durum.textContent=error instanceof RangeError?error.message:'Hesaplama tamamlanamadı.';
    }
  });
  function girdiDegisti(){girdiSurumu++;temizle();}
  form.addEventListener('input',girdiDegisti);
  form.addEventListener('change',girdiDegisti);
  form.addEventListener('reset',girdiDegisti);
  form.querySelector('fieldset')!.disabled=false;
}
