import type { GecmisKayit } from '../lib/onparmak-gecmis-yedek';
import { KLAVYE_E, KLAVYE_F, KLAVYE_Q } from '../lib/klavye-analiz';
import { TERCIH_KEY } from '../lib/onparmak-depo';

const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul' });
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

function kartCiz(kart: HTMLCanvasElement, liste: GecmisKayit[], net: boolean, filtre: string) {
  const c = kart.getContext('2d')!;
  const kb = kartKlavyesi(liste);
  const kelime = liste.map(r => net ? r.net : r.yazilanKelime ?? r.dogru + r.hatali);
  const toplam = sayi.format(kelime.reduce((a,b) => a+b, 0));
  const birim = net ? 'net kelime' : 'kelime';
  const degerler = [Math.min(...kelime), ort(kelime), Math.max(...kelime)].map(n => sayi.format(n));
  const hizlar = liste.map(r => r.dks);
  const ilk = tarih.format(new Date(liste[0].tarih));
  const son = tarih.format(new Date(liste[liste.length-1].tarih));
  const aralik = ilk === son ? ilk : ilk + ' – ' + son;
  const aktif = new Set(liste.map(r => gun.format(new Date(r.tarih)))).size;
  const tercih = kb ? kb.k.toUpperCase() + ' klavye' : '';
  const ozet = (kb ? kb.ad+' '+tercih+'. ' : '') + aralik + ' · ' + filtre + '. ' + liste.length + ' çalışmada toplam ' + toplam + ' ' + birim +
    '. En az ' + degerler[0] + ', ortalama ' + degerler[1] + ', en fazla ' + degerler[2] +
    '. Ortalama hız ' + sayi.format(ort(hizlar)) + ' kelime/dk.';
  kart.setAttribute('aria-label', ozet);
  const bordo='#911539', kagit='#fffaf1', koyu='#251e28', gri='#685b61', mercan='#ffb49e';
  function yazi(metin:string,x:number,y:number,px:number,agirlik=600,renk=koyu,hiza:CanvasTextAlign='left',en=940) {
    c.fillStyle=renk;
    c.font=agirlik+' '+px+'px "Segoe UI", Arial, sans-serif';
    c.textAlign=hiza;
    c.fillText(metin,x,y,en);
  }
  function kutu(x:number,y:number,w:number,h:number,renk:string,r=0) {
    c.fillStyle=renk;
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fill();
  }
  const bosluk = (kart.height-1350)/2;
  c.save();
  kutu(0,0,1080,kart.height,koyu);
  kutu(0,0,1080,bosluk+1,bordo);
  c.translate(0,bosluk);
  kutu(0,0,1080,1350,kagit);
  kutu(0,0,1080,492,bordo);
  kutu(70,59,97,57,kagit,12);
  yazi('657',118,100,37,800,bordo,'center');
  yazi('onparmak',184,101,40,700,kagit);
  if (!kb) yazi('Çalışma özetim',1010,100,34,500,kagit,'right');
  if (kb) {
    yazi(kb.ad,806,98,28,600,kagit,'right',215);
    kutu(826,57,184,62,kagit,12);
    yazi(tercih,918,100,35,800,bordo,'center',164);
  }
  kutu(70,153,940,2,'#ba5167');
  yazi(aralik,70,213,34,600,kagit);
  yazi(toplam,64,362,150,800,kagit,'left',610);
  yazi(net ? 'toplam net kelime' : 'kelime yazdım',72,432,46,600,mercan);
  // Klavyedeki çapraz tuş sıraları
  c.save();
  c.translate(738,271);
  c.rotate(-0.15);
  const tuslar = { f:KLAVYE_F, q:KLAVYE_Q, e:KLAVYE_E }[kb?.k ?? 'q'];
  tuslar.slice(2,4).forEach((s,j) => s.slice(0,4).forEach(({ch},i) => {
    const x=i*68+j*29, y=j*70;
    const vurgu = i===1 && !j;
    kutu(x,y,60,60,vurgu?mercan:'#ad3856',11);
    yazi(ch.toLocaleUpperCase('tr-TR'),x+30,y+41,31,700,vurgu?bordo:kagit,'center');
  }));
  kutu(61,141,239,40,'#ad3856',10);
  c.restore();
  yazi('Çalışma başına ' + birim,70,563,37,700);
  ['En az','Ortalama','En fazla'].forEach((ad,i)=>{
    const x=70+325*i;
    yazi(ad,x,632,32,500,gri);
    yazi(degerler[i],x,710,70,700,i===1?bordo:koyu,'left',275);
  });
  kutu(70,754,940,2,'#d2c8bf');
  yazi('Yazma hızım',70,824,39,700);
  yazi('Ort. ' + sayi.format(ort(hizlar)) + ' kelime/dk',1010,824,32,600,bordo,'right',550);
  // Tüm kayıtları sırayla, uzun serileri en çok 40 eşit aralığın ortalamasıyla çiz.
  const n = Math.min(40,hizlar.length);
  const seri = Array.from({length:n},(_,i) => ort(hizlar.slice(Math.floor(i*hizlar.length/n),Math.floor((i+1)*hizlar.length/n))));
  const tavan = Math.max(10, Math.ceil(Math.max(...seri)/10)*10);
  for(let i=0;i<=2;i++){
    const y=888+i*91;
    kutu(151,y,858,2,'#e4d8cf');
    yazi(String(tavan*(2-i)/2),131,y+9,26,600,gri,'right',65);
  }
  const nokta = seri.map((v,i)=>({x:n===1?580:164+832*i/(n-1),y:1070-182*v/tavan}));
  c.lineWidth=7;
  c.strokeStyle=bordo;
  c.lineJoin='round';
  c.beginPath();
  nokta.forEach(({x,y})=>c.lineTo(x,y));
  c.stroke();
  for(const {x,y} of nokta) {
    kutu(x-8,y-8,16,16,bordo,8);
  }
  yazi(n===1?'Tek çalışma':n<hizlar.length?'İlk çalışmadan son çalışmaya · 40 grup ortalaması':'İlk çalışmadan son çalışmaya',151,1120,26,500,gri);
  yazi(aktif+' gün  ·  '+liste.length+' çalışma',70,1206,35,700,koyu,'left',490);
  yazi(filtre,1010,1206,31,600,gri,'right',430);
  kutu(0,1252,1080,98,koyu);
  yazi('onparmak.657.com.tr',70,1315,34,700,kagit);
  yazi('Sen de hızını ölç',1010,1315,31,600,mercan,'right');
  c.restore();
  return ozet;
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
  function yenile() {
    const s = ++surum;
    dosya = undefined;
    paylas.disabled = indir.disabled = true;
    durum.textContent = '';
    kart.hidden = true;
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
    bilgi.textContent = kartCiz(kart,liste,olcu.value==='net',filtre);
    kart.hidden = false;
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
