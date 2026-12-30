import type { GecmisKayit } from '../lib/onparmak-gecmis-yedek';
import { kartCiz, kartPaketle, type KartVeri } from '../lib/onparmak-kart';
import { PAYLAS_ADRESI } from '../lib/onparmak-aktarim';
import { karekod, karekodCiz } from '../lib/onparmak-karekod';
import { TERCIH_KEY } from '../lib/onparmak-depo';

const gun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' });
const ort = (d: number[]) => d.reduce((a,b) => a+b, 0) / d.length;

function kayitZamani(tarih: string) {
  const tr = /^(\d{2})[./](\d{2})[./](\d{4})(?:[, ]+(\d{2}:\d{2})(?::(\d{2}))?)?/.exec(tarih);
  return Date.parse(tr ? tr[3]+'-'+tr[2]+'-'+tr[1]+'T'+(tr[4] || '00:00')+':'+(tr[5] || '00')+'+03:00' : tarih);
}

function kartKlavyesi(liste: GecmisKayit[]): { k:'f'|'q'|'e'; ad:string } | null {
  try {
    const k: unknown = JSON.parse(localStorage.getItem(TERCIH_KEY) || '{}').klavye;
    if (k==='f'||k==='q'||k==='e') return { k, ad:'Klavye tercihim' };
  } catch { /* Kayıtlı tercih yoksa özetteki gerçek kullanımı göster. */ }
  const adet = { f:0, q:0, e:0 };
  for (const r of liste) if (r.klavye) adet[r.klavye]++;
  const k = (['f','q','e'] as const).filter(d => adet[d] && adet[d] === Math.max(...Object.values(adet)));
  return k.length === 1 ? { k:k[0], ad:'En çok kullandığım' } : null;
}

function kartVerisi(liste: GecmisKayit[], net: boolean, filtre: string): KartVeri {
  const kelime = liste.map(r => net ? r.net : r.yazilanKelime ?? r.dogru + r.hatali);
  const hizlar = liste.map(r => r.dks);
  // Tüm kayıtları sırayla, uzun serileri en çok 40 eşit aralığın ortalamasıyla çiz.
  const n = Math.min(40,hizlar.length);
  return {
    net, filtre, kb: kartKlavyesi(liste),
    toplam: kelime.reduce((a,b) => a+b, 0),
    // Süreler farklı olduğundan karşılaştırma hep dakikadaki hızla yapılır.
    uc: [Math.min(...hizlar), ort(hizlar), Math.max(...hizlar)],
    ortHiz: ort(hizlar),
    adet: liste.length,
    aktif: new Set(liste.map(r => gun.format(new Date(r.tarih)))).size,
    ilk: Date.parse(liste[0].tarih),
    son: Date.parse(liste[liste.length-1].tarih),
    seri: Array.from({length:n},(_,i) => ort(hizlar.slice(Math.floor(i*hizlar.length/n),Math.floor((i+1)*hizlar.length/n)))),
  };
}

export function calismaOzeti(root: HTMLElement) {
  const panel = root.querySelector<HTMLDetailsElement>('[data-recap]')!;
  const donem = panel.querySelector<HTMLSelectElement>('[data-recap-donem]')!;
  const olcu = panel.querySelector<HTMLSelectElement>('[data-recap-olcu]')!;
  const bicim = panel.querySelector<HTMLSelectElement>('[data-recap-bicim]')!;
  const bilgi = panel.querySelector<HTMLElement>('[data-recap-bilgi]')!;
  const durum = panel.querySelector<HTMLElement>('[data-recap-durum]')!;
  const basla = panel.querySelector<HTMLAnchorElement>('[data-recap-basla]')!;
  if (location.pathname.startsWith('/on-parmak-app/')) basla.href='/on-parmak-app/sinav/';
  let ilkCalisma = false;
  const kart = panel.querySelector<HTMLCanvasElement>('[data-recap-kart]')!;
  const indir = panel.querySelector<HTMLButtonElement>('[data-recap-indir]')!;
  const paylas = panel.querySelector<HTMLButtonElement>('[data-recap-paylas]')!;
  let kayitlar: GecmisKayit[] = [];
  let filtre = '';
  let dosya: File | undefined;
  let surum = 0;
  let veri: KartVeri | undefined;
  const telefon = panel.querySelector<HTMLButtonElement>('[data-recap-telefon]')!;
  const alan = panel.querySelector<HTMLElement>('[data-recap-karekod]')!;
  const telefonVar = !matchMedia('(pointer: coarse)').matches && typeof CompressionStream !== 'undefined';
  function yenile() {
    const s = ++surum;
    dosya = undefined;
    paylas.disabled = indir.disabled = true;
    durum.textContent = '';
    kart.hidden = true;
    telefon.hidden = alan.hidden = true;
    telefon.setAttribute('aria-expanded', 'false');
    if (!panel.open) return;
    basla.hidden = !ilkCalisma;
    if (ilkCalisma) {
      bilgi.textContent='Bu tarayıcıda henüz tamamlanmış bir yazma çalışması yok. İlk sonucunuzu kaydettiğinizde grafiğiniz otomatik hazırlanacak.';
      return;
    }
    const bugun = gun.format(new Date());
    const bas = Number(donem.value) ? new Date(Date.parse(bugun) - (Number(donem.value)-1)*86400000).toISOString().slice(0,10) : '';
    const liste = kayitlar.flatMap(r => {
      // Dersler beş vuruşu bir kelime sayar. Bazı oyunlarda ölçü tek harftir.
      if (r.tur === 'ders' || r.tur === 'oyun') return [];
      const zaman = kayitZamani(r.tarih);
      const adet = olcu.value === 'net' ? r.net : r.yazilanKelime ?? r.dogru + r.hatali;
      if (![zaman, r.dks, adet].every(Number.isFinite)) return [];
      const g = gun.format(zaman);
      return g >= bas && g <= bugun ? [{...r,tarih:new Date(zaman).toISOString()}] : [];
    }).sort((a,b)=>a.tarih.localeCompare(b.tarih));
    if (!liste.length) {
      bilgi.textContent='Bu seçimde kayıt yok. Dönemi genişletin veya klavye ve çalışma türü filtrelerini değiştirin.';
      return;
    }
    const hikaye = bicim.value==='hikaye';
    kart.height = hikaye ? 1920 : 1350;
    veri = kartVerisi(liste,olcu.value==='net',filtre);
    bilgi.textContent = kartCiz(kart,veri);
    kart.hidden = false;
    telefon.hidden = !telefonVar;
    kart.toBlob(blob=>{
      if(s!==surum) return;
      if(!blob){durum.textContent='Görsel hazırlanamadı. Tekrar deneyin.';return}
      dosya=new File([blob], 'onparmak-'+bicim.value+'-'+bugun+'.png', {type:'image/png'});
      indir.disabled=false;
      paylas.hidden=!navigator.canShare?.({files:[dosya]});
      paylas.disabled=paylas.hidden;
      if(paylas.hidden) durum.textContent='Bu tarayıcıda paylaşmak için PNG’yi indirip gönderin.';
    });
  }
  panel.addEventListener('toggle',yenile);
  panel.addEventListener('change',yenile);
  telefon.addEventListener('click',async()=>{
    if(!alan.hidden){alan.hidden=true;telefon.setAttribute('aria-expanded','false');return}
    if(!veri)return;
    const s=surum;
    const m=karekod(PAYLAS_ADRESI+'#k='+await kartPaketle(veri,bicim.value));
    if(s!==surum)return;
    alan.hidden=false;
    telefon.setAttribute('aria-expanded','true');
    if(!m){alan.textContent='Karekod hazırlanamadı. PNG olarak indirip telefonunuza gönderin.';return}
    alan.innerHTML='<canvas role="img" aria-label="Telefonla okutulacak karekod"></canvas><p>Telefonun kamerasıyla okutun, açılan sayfada Paylaş’a basıp Instagram’ı seçin.</p>';
    karekodCiz(alan.querySelector('canvas')!,m);
    alan.scrollIntoView({block:'nearest'});
  });
  indir.addEventListener('click',()=>{
    if(!dosya)return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(dosya);
    a.download=dosya.name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  });
  paylas.addEventListener('click',async()=>{
    if(!dosya)return;
    try { await navigator.share({files:[dosya]}); }
    catch(e){if((e as Error).name!=='AbortError')durum.textContent='Paylaşım açılamadı. PNG olarak indirip paylaşabilirsiniz.'}
  });
  return (liste:GecmisKayit[], secim:string, bos:boolean) => { kayitlar=liste;filtre=secim;ilkCalisma=bos;yenile() };
}
