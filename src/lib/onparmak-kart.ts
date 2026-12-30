// Çalışma özeti kartı: geçmiş sayfasında hazırlanır, karekodla telefona taşınıp orada da aynı çizilir.
import { KLAVYE_E, KLAVYE_F, KLAVYE_Q } from './klavye-analiz';
import { akit } from './onparmak-aktarim';

export type KartVeri = {
  net: boolean;
  filtre: string;
  kb: { k: 'f' | 'q' | 'e'; ad: string } | null;
  toplam: number;
  /** Dakikadaki kelime: en az, ortalama, en fazla. */
  uc: number[];
  ortHiz: number;
  adet: number;
  aktif: number;
  ilk: number;
  son: number;
  /** En çok 40 noktalı hız eğrisi. */
  seri: number[];
};

const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul' });

// Karekoda yalnız karttaki sayılar girer; metinler ve sıralama adı taşınmaz.
export async function kartPaketle(v: KartVeri, bicim: string): Promise<string> {
  const yuvarla = (n: number) => Math.round(n * 10) / 10;
  const json = JSON.stringify([bicim === 'hikaye' ? 1 : 0, v.net ? 1 : 0, v.filtre, v.kb?.k ?? '', v.kb?.ad ?? '',
    v.toplam, v.uc.map(yuvarla), yuvarla(v.ortHiz), v.adet, v.aktif, v.ilk, v.son, v.seri.map(yuvarla)]);
  const ham = await akit(new TextEncoder().encode(json), new CompressionStream('deflate-raw'));
  return btoa(String.fromCharCode(...ham)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function kartAc(paket: string): Promise<{ veri: KartVeri; hikaye: boolean } | null> {
  try {
    if (paket.length > 2000) return null;
    const ham = Uint8Array.from(atob(paket.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const acik = await akit(ham, new DecompressionStream('deflate-raw'));
    if (acik.length > 10_000) return null;
    const [hikaye, net, filtre, k, ad, toplam, uc, ortHiz, adet, aktif, ilk, son, seri] = JSON.parse(new TextDecoder().decode(acik));
    const say = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
    if (![toplam, ortHiz, adet, aktif, ilk, son].every(say) || !Array.isArray(uc) || uc.length !== 3 || !uc.every(say)
      || !Array.isArray(seri) || !seri.length || seri.length > 40 || !seri.every(say)) return null;
    return {
      hikaye: hikaye === 1,
      veri: { net: net === 1, filtre: String(filtre).slice(0, 60), toplam, uc, ortHiz, adet, aktif, ilk, son, seri,
        kb: k === 'f' || k === 'q' || k === 'e' ? { k, ad: String(ad).slice(0, 30) } : null },
    };
  } catch {
    return null;
  }
}

export function kartCiz(kart: HTMLCanvasElement, v: KartVeri) {
  const c = kart.getContext('2d')!;
  const { net, filtre, kb, adet, aktif, seri } = v;
  const toplam = sayi.format(v.toplam);
  const birim = net ? 'net kelime' : 'kelime';
  const degerler = v.uc.map((n) => sayi.format(n));
  const ilk = tarih.format(v.ilk);
  const son = tarih.format(v.son);
  const aralik = ilk === son ? ilk : ilk + ' – ' + son;
  const tercih = kb ? kb.k.toUpperCase() + ' klavye' : '';
  const ozet = (kb ? kb.ad+' '+tercih+'. ' : '') + aralik + ' · ' + filtre + '. ' + adet + ' çalışmada toplam ' + toplam + ' ' + birim +
    '. Dakikada kelime: en az ' + degerler[0] + ', ortalama ' + degerler[1] + ', en fazla ' + degerler[2] + '.';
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
  yazi('Dakikada kelime',70,563,37,700);
  ['En az','Ortalama','En fazla'].forEach((ad,i)=>{
    const x=70+325*i;
    yazi(ad,x,632,32,500,gri);
    yazi(degerler[i],x,710,70,700,i===1?bordo:koyu,'left',275);
  });
  kutu(70,754,940,2,'#d2c8bf');
  yazi('Yazma hızım',70,824,39,700);
  yazi('Ort. ' + sayi.format(v.ortHiz) + ' kelime/dk',1010,824,32,600,bordo,'right',550);
  const n = seri.length;
  const tavan = Math.max(10, Math.ceil(Math.max(...seri)/10)*10);
  for(let i=0;i<=2;i++){
    const y=888+i*91;
    kutu(151,y,858,2,'#e4d8cf');
    yazi(String(tavan*(2-i)/2),131,y+9,26,600,gri,'right',65);
  }
  // Kesikli çizgi dakikadaki ortalamadır.
  c.save();
  c.setLineDash([18,14]);
  c.lineWidth=3;
  c.strokeStyle=gri;
  c.beginPath();
  c.moveTo(151,1070-182*v.ortHiz/tavan);
  c.lineTo(1009,1070-182*v.ortHiz/tavan);
  c.stroke();
  c.restore();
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
  yazi(n===1?'Tek çalışma':n<adet?'İlk çalışmadan son çalışmaya · 40 grup ortalaması':'İlk çalışmadan son çalışmaya',151,1120,26,500,gri);
  yazi(aktif+' gün  ·  '+adet+' çalışma',70,1206,35,700,koyu,'left',490);
  yazi(filtre,1010,1206,31,600,gri,'right',430);
  kutu(0,1252,1080,98,koyu);
  yazi('onparmak.657.com.tr',70,1315,34,700,kagit);
  yazi('Sen de hızını ölç',1010,1315,31,600,mercan,'right');
  c.restore();
  return ozet;
}
