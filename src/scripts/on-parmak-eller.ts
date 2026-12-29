import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, PARMAK_ADLARI, type KlavyeDuzeni } from '../lib/klavye-analiz';

const tuslar = { f: KLAVYE_F.flat(), q: KLAVYE_Q.flat(), e: KLAVYE_E.flat() };
const ayar = '657:onparmak:eller';
function parmak(tus: string, duzen: KlavyeDuzeni) {
  const harf = tus.toLocaleLowerCase('tr-TR');
  const temel = ({ ':': '.', ';': ',', '!': '1', "'": '2', '(': '8', ')': '9', '=': '0' } as Record<string,string>)[harf] ?? harf;
  return tuslar[duzen].find(t => t.ch === temel)?.parmak;
}

type Giris = HTMLTextAreaElement | HTMLInputElement;
export function elRehberi(sahne: HTMLElement, giris: Giris | (()=>Giris|null)) {
  const dugme = sahne.querySelector<HTMLButtonElement>('[data-op-eller]')!;
  const eller = [...sahne.querySelectorAll<HTMLElement>('[data-op-el]')];
  const parmaklar = eller.flatMap(el => [...el.querySelectorAll<SVGGElement>('[data-parmak]')]);
  const sayac = Array.from({length:10}, () => ({ adet:0, dogru:0, olculen:0 }));
  let acik = false;
  try { acik = localStorage.getItem(ayar) === '1'; } catch {}
  const alan=()=>typeof giris==='function' ? giris() : giris;
  const kenar=sahne.closest('.container') ?? sahne;
  function yerlestir() {
    const tam = document.fullscreenElement === sahne || sahne.classList.contains('is-tamekran');
    const kutu = sahne.getBoundingClientRect();
    const genislik = kenar.getBoundingClientRect();
    const gen = document.documentElement.clientWidth;
    const yuk = window.innerHeight;
    const pay = tam ? Math.min((gen - 940) / 2, 540) : Math.min(genislik.left, gen - genislik.right);
    const boy = Math.floor(Math.min(pay - 38, 492, (yuk - 115) * 404 / 492));
    const uygun = boy >= 290 && !!alan() && sahne.dataset.oturumModu !== 'sinav';
    dugme.hidden = !uygun;
    dugme.setAttribute('aria-pressed', String(acik));
    const yazi = acik ? 'Eller: Açık' : 'Eller: Kapalı';
    if (dugme.textContent !== yazi) dugme.textContent = yazi;
    if (tam && uygun && acik) sahne.style.setProperty('--el-pay', pay + 'px');
    else sahne.style.removeProperty('--el-pay');
    const alt = Math.min(kutu.bottom, yuk);
    const ust = Math.max(kutu.top, tam ? 0 : 64);
    const h = boy * 492 / 404;
    const hedef = tam ? sahne : document.body;
    eller.forEach((el,i) => {
      if (el.parentElement!==hedef) hedef.append(el);
      el.hidden = !uygun || !acik || alt-ust < Math.min(250,h) || !dugme.isConnected;
      if (el.hidden) return;
      el.style.width = boy+'px';
      el.style.top = Math.max(tam?0:64,Math.min(yuk-h,ust + (alt-ust-h)/2))+'px';
      el.style[i ? 'right':'left'] = ((pay-boy)/2)+'px';
    });
  }
  let istek=0;
  function yenile() {
    if (!istek) istek=requestAnimationFrame(()=>{istek=0;yerlestir()});
  }
  new ResizeObserver(yenile).observe(sahne);
  window.addEventListener('resize', yenile);
  window.addEventListener('scroll', yenile, {passive:true});
  document.addEventListener('fullscreenchange', yenile);
  window.addEventListener('storage',e=>{if(e.key===ayar){acik=e.newValue==='1';yenile()}});
  dugme.addEventListener('mousedown',e=>{
    if (document.activeElement===alan()) e.preventDefault();
  });
  dugme.addEventListener('click',()=>{
    acik=!acik;
    try {localStorage.setItem(ayar,acik?'1':'0')} catch {}
    yerlestir();
  });
  function yaz(no: number) {
    const s=sayac[no];
    const oran=s.olculen ? Math.round(100*s.dogru/s.olculen) : 0;
    for(const g of parmaklar) if (Number(g.dataset.parmak)===no) {
      g.querySelector('.el-sayi')!.textContent=String(s.adet);
      g.querySelector('.el-dogru')!.textContent=s.olculen?'%'+oran:'—';
      g.querySelector('.el-yanlis')!.textContent=s.olculen?'%'+(100-oran):'—';
    }
  }
  yenile();
  let sonTus = '', sonDuzen: KlavyeDuzeni | undefined;
  return {
    yenile, dugme,
    sifirla() {
      for(let n=1;n<=9;n++){sayac[n]={adet:0,dogru:0,olculen:0};yaz(n)}
    },
    say(tus:string,dogru:unknown,duzen:KlavyeDuzeni) {
      const no=parmak(tus,duzen);
      if(!no || tus.length!==1) return;
      sayac[no].adet++;
      if(typeof dogru==='boolean') sayac[no].olculen++;
      if(dogru===true) sayac[no].dogru++;
      yaz(no);
    },
    goster(tus:string,duzen:KlavyeDuzeni) {
      if (sonTus===tus && sonDuzen===duzen) return;
      sonTus=tus;
      sonDuzen=duzen;
      const no=parmak(tus,duzen);
      const etiket=tus===' '?'␣':tus.toLocaleUpperCase('tr-TR');
      for(const g of parmaklar) {
        const aktif=Number(g.dataset.parmak)===no;
        g.classList.toggle('aktif',aktif);
        g.querySelector('.el-tus')!.textContent=aktif?etiket:'';
      }
      eller.forEach((el,i)=>{
        el.querySelector('.el-yon')!.textContent=no===5?'Boşluk · ortak':no && (i?no>5:no<5)?PARMAK_ADLARI[no]+' · '+etiket:'';
      });
    }
  };
}
