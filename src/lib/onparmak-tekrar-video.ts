// Denemenin tekrarı: ekranda izlenen kare ile paylaşılan video aynı 1080×1920 çizimdir.
import type { KlavyeDuzeni } from './klavye-analiz';
import { hedefPoz, pozKaydir, sahneCiz, temaSec, type Poz } from './onparmak-sahne';

/** h: hedef metin o anda değiştiyse (blok, tekrar turu) ekranda oynatma için saklanır. */
export interface Kare { t: number; v: string; h?: string }
/** Denemeyi yazıldığı ekranda, o an yazılıyormuş gibi yeniden oynatan sayfa kancası. */
export interface Ekran { ac: () => void; ciz: (kare: Kare) => void; kapat: () => void; sessiz?: () => boolean }
/** Denemenin tamamının özeti; telefona yalnız ilk bölümün vuruşlarıyla birlikte bu gider. */
export interface Ozet { sure: number; karakter: number; dogruKelime: number; yanlisKelime: number; egri: number[] }
export interface Tekrar { kayit: Kare[]; hedef: string; duzen: KlavyeDuzeni; wpm: number; dogruluk: number | null; ozet?: Ozet; net?: number; gun?: GunSirasi; tema?: string }
/** Denemenin son 24 saat sıralamasındaki yeri. */
export interface GunSirasi { sira: number; toplam: number }

// Reels her zaman 30 saniyedir: denemenin başı, sona sarma efekti, sonuç.
const REELS = 30_000;
export const REELS_BASLANGIC = 22_000;
const GECIS = 2000;
const KUYRUK = 4500; // Ekrandaki oynatmada son saniyelerde sonuç kartı görünür.
const EGRI_NOKTA = 60;
const sonu = (d: Tekrar) => d.ozet?.sure ?? (d.kayit.length ? d.kayit[d.kayit.length - 1].t : 0);
export const videoSuresi = (d: Tekrar, reels = false) => reels ? REELS : sonu(d) + KUYRUK;

/**
 * Yazılanı hedefle kelime kelime karşılaştırır: atlanan bir harf sonraki kelimeleri yanlış göstermez.
 * durum: hedefin her karakteri için 0 yazılmadı, 1 doğru, 2 yanlış.
 */
export function hizala(hedef: string, yazilan: string) {
  const h = hedef.split(' '), y = yazilan.split(' ');
  const durum = new Uint8Array(hedef.length);
  let bas = 0, imlec = 0, dogru = 0, yanlis = 0, dogruKelime = 0, yanlisKelime = 0;
  h.forEach((k, w) => {
    const t = yazilan ? y[w] : undefined;
    if (t !== undefined) {
      const bitti = w < y.length - 1;
      // İmleç her tuşta ilerler; hatalı harfte yerinde saymaz, geri gitmez. Atlanan harf,
      // sonraki harf de tutunca anlaşılır ve imleç yalnız ileri sıçrar.
      let n = 0;
      for (let j = 0; j < t.length && n < k.length; j++) {
        const atlandi = t[j] !== k[n] && t[j] === k[n + 1] && (t[j + 1] === undefined ? bitti && n + 2 === k.length : t[j + 1] === k[n + 2]);
        if (atlandi) durum[bas + n++] = 2;
        durum[bas + n] = t[j] === k[n] ? 1 : 2;
        n++;
      }
      const yazildigi = n;
      if (bitti) while (n < k.length) durum[bas + n++] = 2;
      if (bitti && t.length > k.length && k) durum[bas + k.length - 1] = 2;
      if (bitti && bas + k.length < hedef.length) durum[bas + k.length] = 1;
      if (t === k) dogruKelime++;
      else if (bitti) yanlisKelime++;
      if (w === y.length - 1) imlec = bas + yazildigi;
    }
    bas += k.length + 1;
  });
  for (const d of durum) { if (d === 1) dogru++; else if (d === 2) yanlis++; }
  return { durum, imlec, dogru, yanlis, dogruKelime, yanlisKelime };
}

/** Dakikada doğru yazılan gerçek kelime sayısı. */
export const netHiz = (dogruKelime: number, sureMs: number) => Math.round(dogruKelime * 60000 / Math.max(1000, sureMs));
export const standartNotu = (wpm: number) => `(5 vuruş = 1 kelime standardına göre ${wpm})`;
/** Çağıranın kendi süresiyle hesapladığı net hız; yoksa kayıttan. */
const netSayisi = (d: Tekrar, o: Ozet) => d.net ?? netHiz(o.dogruKelime, o.sure);

/** Özet: süre, sayılar ve son 3 saniyedeki ilerlemeden eşit aralıklı hız eğrisi (karakter/dk). */
export function ozetle(d: Tekrar): Ozet {
  if (d.ozet) return d.ozet;
  const sure = sonu(d), yazilan = d.kayit[d.kayit.length - 1]?.v ?? '';
  const s = hizala(d.hedef || yazilan, yazilan);
  let i = 0;
  const uzunluk: number[] = d.kayit.map(k => k.v.length);
  const anda = (t: number) => { while (i + 1 < d.kayit.length && d.kayit[i + 1].t <= t) i++; while (i > 0 && d.kayit[i].t > t) i--; return d.kayit[i] && d.kayit[i].t <= t ? uzunluk[i] : 0; };
  const egri = Array.from({ length: EGRI_NOKTA }, (_, n) => {
    const an = sure * n / (EGRI_NOKTA - 1), pencere = Math.min(3000, Math.max(1500, an));
    const sonraki = anda(an), onceki = anda(an - pencere);
    return n ? Math.max(0, Math.round((sonraki - onceki) * (60000 / pencere))) : 0;
  });
  return { sure, karakter: yazilan.length, dogruKelime: s.dogruKelime, yanlisKelime: s.yanlisKelime, egri };
}

/** Videonun içindeki grafik: hıza göre yükselip alçalan tek çizgi; ucundaki nokta soldan sağa ilerler. */
function grafikCiz(c: CanvasRenderingContext2D, o: Ozet, tema: ReturnType<typeof temaSec>, x: number, y: number, w: number, h: number, t: number) {
  const tavan = Math.max(100, ...o.egri);
  const son = o.egri.length - 1;
  const px = (n: number) => x + (n / son) * w;
  const py = (kdk: number) => y + h - (kdk / tavan) * (h - 34);
  // Örnekler arasında doğrusal geçiş: nokta sıçramadan akar.
  const yer = Math.max(0, Math.min(1, t / Math.max(1, o.sure))) * son;
  const i = Math.floor(yer);
  const simdi = o.egri[i] + ((o.egri[i + 1] ?? o.egri[i]) - o.egri[i]) * (yer - i);
  const yol = new Path2D();
  yol.moveTo(px(0), py(o.egri[0]));
  for (let n = 1; n <= i; n++) yol.lineTo(px(n), py(o.egri[n]));
  yol.lineTo(px(yer), py(simdi));
  const alan = new Path2D(yol);
  alan.lineTo(px(yer), y + h); alan.lineTo(x, y + h); alan.closePath();
  c.save();
  c.strokeStyle = tema.soluk; c.globalAlpha = 0.3; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.stroke();
  c.globalAlpha = 0.14; c.fillStyle = tema.vurgu; c.fill(alan);
  c.globalAlpha = 1; c.strokeStyle = tema.vurgu; c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round';
  c.stroke(yol);
  c.fillStyle = tema.vurgu; c.shadowColor = tema.vurgu; c.shadowBlur = 18;
  c.beginPath(); c.arc(px(yer), py(simdi), 12, 0, Math.PI * 2); c.fill();
  c.shadowBlur = 0; c.fillStyle = tema.yazi; c.font = '700 28px "Red Hat Text", system-ui, sans-serif';
  c.textAlign = px(yer) > x + w - 130 ? 'right' : px(yer) < x + 130 ? 'left' : 'center';
  c.fillText(`${Math.round(simdi)} karakter/dk`, px(yer), y + 14);
  c.restore();
}

/** Video bitince metin ve klavyenin yerini alan sonuç kartı; "giris" 0..1 arasında büyüyerek gelir. */
function sonucCiz(c: CanvasRenderingContext2D, d: Tekrar, o: Ozet, tema: ReturnType<typeof temaSec>, giris: number) {
  c.save();
  c.globalAlpha = giris;
  c.translate(540, 1100); c.scale(0.85 + 0.15 * giris, 0.85 + 0.15 * giris); c.translate(-540, -1100);
  c.textAlign = 'center';
  c.fillStyle = tema.soluk; c.font = '700 40px "Red Hat Text", system-ui, sans-serif';
  c.fillText('SONUÇ', 540, 700);
  c.fillStyle = tema.vurgu; c.font = '800 260px "Red Hat Text", system-ui, sans-serif';
  const sn = Math.round(o.sure / 1000);
  // Büyük sayı gerçekten doğru yazılan kelimedir; 5 vuruş standardı altında küçük verilir.
  c.fillText(String(netSayisi(d, o)), 540, 960);
  c.fillStyle = tema.yazi; c.font = '600 46px "Red Hat Text", system-ui, sans-serif';
  c.fillText('net kelime/dk', 540, 1030);
  c.fillStyle = tema.soluk; c.font = '600 32px "Red Hat Text", system-ui, sans-serif';
  if (d.wpm !== netSayisi(d, o)) c.fillText(standartNotu(d.wpm), 540, 1085);
  const satir: [string, string][] = [
    ['Doğru kelime', String(o.dogruKelime)],
    ['Yanlış kelime', String(o.yanlisKelime)],
    ['En yüksek hız', `${Math.max(0, ...o.egri)} karakter/dk`],
    ['Süre', sn < 60 ? `${sn} sn` : `${Math.floor(sn / 60)} dk ${sn % 60} sn`],
  ];
  if (d.gun) satir.push(['Günlük sıralama', `${d.gun.sira}. / ${d.gun.toplam} kişi`]);
  satir.forEach(([ad, deger], n) => {
    const y = 1180 + n * 100;
    c.textAlign = 'left'; c.fillStyle = tema.soluk; c.font = '600 44px "Red Hat Text", system-ui, sans-serif'; c.fillText(ad, 150, y);
    c.textAlign = 'right'; c.fillStyle = tema.yazi; c.font = '800 48px "Red Hat Text", system-ui, sans-serif'; c.fillText(deger, 930, y);
  });
  c.restore();
}

/** Her vuruş için sentezlenmiş tuş sesi; vuruşlar kayıttaki anlarda çaldığından tempo yazma hızını izler. */
export function sesKur(d: Tekrar, kayda = false, sinir = Infinity) {
  const ctx = new AudioContext();
  const cikis = kayda ? ctx.createMediaStreamDestination() : null;
  const gurultu = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.035), ctx.sampleRate);
  const veri = gurultu.getChannelData(0);
  for (let i = 0; i < veri.length; i++) veri[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / veri.length, 4);
  const bas = ctx.currentTime + 0.05;
  let onceki = '', sonAn = -1000;
  for (const k of d.kayit) {
    const an = k.t, ara = an - sonAn;
    if (an > sinir) break;
    const kaynak = ctx.createBufferSource(), suzgec = ctx.createBiquadFilter(), ses = ctx.createGain();
    kaynak.buffer = gurultu;
    suzgec.type = 'bandpass'; suzgec.Q.value = 0.9;
    // Boşluk ve silme daha tok; hızlı vuruşlar biraz daha ince ve hafif.
    const tok = k.v.length < onceki.length || k.v.endsWith(' ');
    suzgec.frequency.value = (tok ? 1100 : 2300 + Math.random() * 500) * (ara < 120 ? 1.18 : 1);
    ses.gain.value = ara < 120 ? 0.7 : 0.95;
    kaynak.connect(suzgec).connect(ses).connect(cikis ?? ctx.destination);
    kaynak.start(bas + an / 1000);
    onceki = k.v; sonAn = an;
  }
  return { akis: cikis?.stream ?? null, durdur: () => { if (ctx.state !== 'closed') void ctx.close(); } };
}

function satirlar(metin: string, en: number) {
  const out: [number, number][] = [];
  let bas = 0;
  while (bas < metin.length) {
    let son = Math.min(metin.length, bas + en);
    if (son < metin.length) { const bosluk = metin.lastIndexOf(' ', son); if (bosluk > bas) son = bosluk + 1; }
    out.push([bas, son]);
    bas = son;
  }
  return out;
}

export function tekrarCizici(tuval: HTMLCanvasElement, d: Tekrar, reels = false) {
  tuval.width = 1080; tuval.height = 1920;
  const c = tuval.getContext('2d')!;
  const tema = temaSec();
  let poz: Poz = hedefPoz(d.duzen, '');
  const o = ozetle(d);
  const bas = Math.min(REELS_BASLANGIC, o.sure);
  return (an: number) => {
    // Reels: ilk bölüm gerçek hızda, sonra kalan süre iki saniyede sarılır.
    const sarma = reels ? Math.max(0, Math.min(1, (an - bas) / GECIS)) : 0;
    const t = !reels || an < bas ? an : sarma < 1 ? bas + (o.sure - bas) * sarma * sarma * (3 - 2 * sarma) : o.sure + 1000;
    const sonucAni = reels ? bas + GECIS : o.sure + 900;
    let i = -1;
    while (i + 1 < d.kayit.length && d.kayit[i + 1].t <= t) i++;
    const yazilan = i < 0 ? '' : d.kayit[i].v;
    const onceki = i < 1 ? '' : d.kayit[i - 1].v;
    const ch = i < 0 ? '' : yazilan.length < onceki.length ? 'Backspace' : yazilan.slice(-1);
    const metin = d.hedef || yazilan;
    const s = hizala(metin, yazilan);
    const hatali = ch !== 'Backspace' && ch !== ' ' && s.imlec > 0 && s.durum[s.imlec - 1] === 2;
    const bitti = t > o.sure + 400;
    const sonuc = an >= sonucAni;
    poz = pozKaydir(poz, hedefPoz(d.duzen, bitti ? '' : ch), 0.5);

    c.fillStyle = tema.kagit; c.fillRect(0, 0, 1080, 1920);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = tema.vurgu; c.font = '800 54px "Red Hat Text", system-ui, sans-serif';
    c.fillText('OnParmak', 70, 150);
    c.fillStyle = tema.soluk; c.font = '600 34px "Red Hat Text", system-ui, sans-serif';
    c.textAlign = 'right';
    c.fillText(`${d.duzen.toLocaleUpperCase('tr-TR')} klavye`, 1010, 150);

    const anlik = s.dogru + s.yanlis ? Math.round(100 * s.dogru / (s.dogru + s.yanlis)) : 100;
    const oran = bitti ? 1 : sarma;
    const karakter = Math.round(yazilan.length + (o.karakter - yazilan.length) * oran);
    const dogruluk = bitti && d.dogruluk !== null ? d.dogruluk : anlik;
    c.textAlign = 'center';
    [[String(karakter), 'karakter', 270], [`%${dogruluk}`, 'doğruluk', 810]].forEach(([deger, ad, x]) => {
      c.fillStyle = tema.yazi; c.font = '800 140px "Red Hat Text", system-ui, sans-serif'; c.fillText(String(deger), Number(x), 360);
      c.fillStyle = tema.soluk; c.font = '600 36px "Red Hat Text", system-ui, sans-serif'; c.fillText(String(ad), Number(x), 420);
    });

    grafikCiz(c, o, tema, 70, 440, 940, 130, t);

    if (sonuc) sonucCiz(c, d, o, tema, Math.min(1, (an - sonucAni) / 500));
    else {
      c.textAlign = 'left';
      c.font = '500 46px Consolas, "Cascadia Mono", monospace';
      const en = Math.floor(940 / c.measureText('m').width);
      const tum = satirlar(metin, en);
      let imlec = tum.findIndex(([a, b]) => s.imlec >= a && s.imlec < b);
      if (imlec < 0) imlec = Math.max(0, tum.length - 1);
      const ilk = Math.max(0, imlec - 2);
      tum.slice(ilk, ilk + 5).forEach(([a, b], sira) => {
        const y = 660 + sira * 70;
        for (let n = a; n < b; n++) {
          const x = 70 + c.measureText(metin.slice(a, n)).width;
          const harf = metin[n];
          const g = c.measureText(harf).width;
          const yanlis = s.durum[n] === 2;
          if (yanlis) { c.globalAlpha = 0.22; c.fillStyle = tema.yanlis; c.fillRect(x, y - 48, g, 62); c.globalAlpha = 1; }
          if (n === s.imlec) { c.fillStyle = tema.vurgu; c.fillRect(x, y + 14, g, 6); }
          c.fillStyle = yanlis ? tema.yanlis : s.durum[n] === 1 ? tema.dogru : tema.soluk;
          c.fillText(harf, x, y);
        }
      });
      sahneCiz(c, 30, 1000, 1020, { duzen: d.duzen, ch: bitti ? '' : ch, poz, tema, hatali });
      if (sarma > 0) {
        // Sona sarma efekti: sahne silinir, ortada ileri işareti, sonunda kısa bir parlama.
        c.save();
        c.globalAlpha = Math.min(0.92, sarma * 3); c.fillStyle = tema.kagit; c.fillRect(0, 600, 1080, 1100);
        c.globalAlpha = 1; c.textAlign = 'center'; c.fillStyle = tema.vurgu;
        for (let n = 0; n < 3; n++) {
          const x = 390 + n * 110 + 40 * ((sarma * 4) % 1);
          c.globalAlpha = 0.35 + 0.65 * ((n + Math.floor(sarma * 9)) % 3) / 2;
          c.beginPath(); c.moveTo(x, 960); c.lineTo(x + 90, 1030); c.lineTo(x, 1100); c.closePath(); c.fill();
        }
        c.globalAlpha = 1; c.font = '700 48px "Red Hat Text", system-ui, sans-serif'; c.fillText('sona sarılıyor', 540, 1210);
        if (sarma > 0.8) { c.globalAlpha = (sarma - 0.8) * 5; c.fillStyle = '#fff'; c.fillRect(0, 0, 1080, 1920); }
        c.restore();
      }
    }

    c.textAlign = 'center'; c.fillStyle = tema.kagit; c.fillRect(0, 1700, 1080, 220);
    c.fillStyle = tema.yazi; c.font = '700 44px "Red Hat Text", system-ui, sans-serif';
    c.fillText(bitti ? 'Sen kaç yazarsın?' : '', 540, 1760);
    c.fillStyle = tema.vurgu; c.font = '700 40px "Red Hat Text", system-ui, sans-serif';
    c.fillText('onparmak.657.com.tr', 540, 1830);
  };
}

/** Kareyi oynatır; dönen işlev durdurur. */
export function oynat(ciz: (an: number) => void, sure: number, bitince: () => void) {
  let istek = 0;
  const bas = performance.now();
  const adim = () => {
    const an = performance.now() - bas;
    ciz(Math.min(an, sure));
    if (an < sure) istek = requestAnimationFrame(adim); else bitince();
  };
  adim();
  return () => cancelAnimationFrame(istek);
}

export function videoTuru() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) ?? '';
}

export function videoKaydet(tuval: HTMLCanvasElement, ciz: (an: number) => void, sure: number, d?: Tekrar, sinir?: number): Promise<File> {
  const tur = videoTuru();
  const akis = tuval.captureStream(30);
  let ses: ReturnType<typeof sesKur> | null = null;
  if (d) { ses = sesKur(d, true, sinir); ses.akis?.getAudioTracks().forEach(iz => akis.addTrack(iz)); }
  const kayitci = new MediaRecorder(akis, { mimeType: tur, videoBitsPerSecond: 6_000_000 });
  const parcalar: Blob[] = [];
  kayitci.ondataavailable = e => { if (e.data.size) parcalar.push(e.data); };
  return new Promise((coz, red) => {
    kayitci.onerror = () => red(new Error('Video kaydedilemedi.'));
    kayitci.onstop = () => {
      akis.getTracks().forEach(t => t.stop());
      ses?.durdur();
      const mp4 = tur.startsWith('video/mp4');
      coz(new File(parcalar, `onparmak-tekrar.${mp4 ? 'mp4' : 'webm'}`, { type: mp4 ? 'video/mp4' : 'video/webm' }));
    };
    ciz(0);
    kayitci.start(500);
    oynat(ciz, sure, () => kayitci.stop());
  });
}

/** Sonuç ekranına "Tekrarı izle" bölümünü kurar. */
export function tekrarBolumu(kap: HTMLElement, d: Tekrar, secenek: { karekodsuz?: boolean; ekran?: Ekran; gunSirasi?: Promise<GunSirasi | null> } = {}) {
  if (d.kayit.length < 2) return;
  kap.innerHTML = `
    <h3 style="margin:0 0 8px">Tekrarını izle</h3>
    <canvas style="display:block;width:100%;max-width:320px;margin:0 auto;border:1px solid var(--op-line);border-radius:12px" role="img" aria-label="Denemenin klavye üzerinde tekrarı"></canvas>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
      <button type="button" class="btn btn--kucuk" data-tk="ekranda" hidden>▶ Yazdığımı ekranda oynat</button>
      <button type="button" class="btn btn--kucuk" data-tk="oynat">▶ Oynat</button>
      <button type="button" class="btn btn--quiet btn--kucuk" data-tk="ses" aria-pressed="true">Ses: Açık</button>
      <button type="button" class="btn btn--quiet btn--kucuk" data-tk="video">30 sn Reels videosu hazırla</button>
      <button type="button" class="btn btn--quiet btn--kucuk" data-tk="paylas" hidden>Paylaş (Instagram Reels vb.)</button>
      <a class="btn btn--quiet btn--kucuk" data-tk="indir" hidden style="text-decoration:none">Videoyu indir</a>
      <button type="button" class="btn btn--quiet btn--kucuk" data-tk="telefon" aria-expanded="false" hidden>📱 Telefondan paylaş</button>
    </div>
    <div data-tk="karekod" hidden style="text-align:center;margin-top:10px"></div>
    <p data-tk="durum" role="status" style="text-align:center;font-size:13px;color:var(--op-muted);margin:8px 0 0">Video cihazınızda hazırlanır; siz paylaşmadıkça hiçbir yere gönderilmez.</p>`;
  const tuval = kap.querySelector<HTMLCanvasElement>('canvas')!;
  const q = <T extends HTMLElement>(ad: string) => kap.querySelector<T>(`[data-tk="${ad}"]`)!;
  const oynatDug = q<HTMLButtonElement>('oynat'), videoDug = q<HTMLButtonElement>('video'), paylas = q<HTMLButtonElement>('paylas'), indir = q<HTMLAnchorElement>('indir'), durum = q('durum');
  let durdur = () => {}, dosya: File | null = null, sesli = !secenek.ekran?.sessiz?.();
  const sesDug = q<HTMLButtonElement>('ses');
  if (!sesli) { sesDug.textContent = 'Ses: Kapalı'; sesDug.setAttribute('aria-pressed', 'false'); }
  sesDug.onclick = () => {
    sesli = !sesli;
    sesDug.textContent = sesli ? 'Ses: Açık' : 'Ses: Kapalı';
    sesDug.setAttribute('aria-pressed', String(sesli));
    durdur();
  };
  // Telefona gelen denemede yalnız ilk bölümün vuruşları vardır; ekranda da Reels kurgusu oynar.
  const kisaKayit = !!d.ozet;
  const yeni = (reels = kisaKayit) => tekrarCizici(tuval, d, reels);
  yeni()(videoSuresi(d, kisaKayit));
  // Sıra sunucudan sonradan gelir; bekleyen son kare yeniden çizilir.
  let oynadi = false;
  void secenek.gunSirasi?.then((g) => {
    if (!g) return;
    d.gun = g;
    if (!oynadi) yeni()(videoSuresi(d, kisaKayit));
  });
  oynatDug.onclick = () => {
    oynadi = true;
    durdur();
    const ses = sesli ? sesKur(d) : null;
    const dur = oynat(yeni(), videoSuresi(d, kisaKayit), () => ses?.durdur());
    durdur = () => { dur(); ses?.durdur(); };
  };
  if (!videoTuru() || !tuval.captureStream) { videoDug.hidden = true; durum.textContent = 'Bu tarayıcı video kaydını desteklemiyor.'; }
  videoDug.onclick = async () => {
    durdur();
    videoDug.disabled = oynatDug.disabled = true;
    durum.textContent = 'Video hazırlanıyor (30 sn). Sekmeyi açık tutun.';
    try {
      dosya = await videoKaydet(tuval, yeni(true), REELS, sesli ? d : undefined, REELS_BASLANGIC);
      if (indir.href) URL.revokeObjectURL(indir.href);
      indir.href = URL.createObjectURL(dosya);
      indir.download = dosya.name;
      indir.hidden = false;
      paylas.hidden = !navigator.canShare?.({ files: [dosya] });
      durum.textContent = dosya.type === 'video/mp4'
        ? (paylas.hidden ? 'Video hazır. İndirip Instagram’da Reels olarak yükleyin.' : 'Video hazır. Paylaş’a basıp Instagram’ı seçin.')
        : 'Video WebM biçiminde hazır. Instagram bu biçimi kabul etmeyebilir; Chrome veya Safari’nin güncel sürümü MP4 üretir.';
    } catch {
      durum.textContent = 'Video hazırlanamadı. Yeniden deneyin.';
    }
    videoDug.disabled = oynatDug.disabled = false;
  };
  // Zaten telefondaysa karekoda gerek yok; doğrudan paylaşılır.
  const telefon = q<HTMLButtonElement>('telefon'), alan = q('karekod');
  telefon.hidden = !!secenek.karekodsuz || matchMedia('(pointer: coarse)').matches || typeof CompressionStream === 'undefined';
  telefon.onclick = async () => {
    if (!alan.hidden) { alan.hidden = true; telefon.setAttribute('aria-expanded', 'false'); return; }
    const [{ paketle, PAYLAS_ADRESI }, { karekod, karekodCiz }] = await Promise.all([import('./onparmak-aktarim'), import('./onparmak-karekod')]);
    const adres = `${PAYLAS_ADRESI}#${await paketle(d)}`;
    const m = adres.length <= 1500 ? karekod(adres) : null;
    alan.hidden = false;
    telefon.setAttribute('aria-expanded', 'true');
    if (!m) { alan.textContent = 'Bu deneme karekoda sığmayacak kadar uzun. Videoyu hazırlayıp indirin ya da 1 dakikalık bir deneme yapın.'; return; }
    alan.innerHTML = '<canvas role="img" aria-label="Telefonla okutulacak karekod"></canvas><p style="font-size:13px;margin:6px 0 0">Telefonun kamerasıyla okutun; video telefonda hazırlanır, oradan Instagram’da paylaşırsınız.</p>';
    karekodCiz(alan.querySelector('canvas')!, m);
  };
  const ekranda = q<HTMLButtonElement>('ekranda'), ekran = secenek.ekran;
  if (ekran) {
    ekranda.hidden = false;
    // Yanında video önizlemesi de durduğundan onun düğmesi adını söyler.
    oynatDug.textContent = '▶ Video önizle';
    oynatDug.className = 'btn btn--quiet btn--kucuk';
    let bitir: (() => void) | null = null;
    // Sayfada başka bir düğmeye, seçime ya da tuşa dokunmak oynatmayı önce durdurur ve ekranı eski hâline
    // getirir; yakalama aşamasında olduğundan o işlem temiz ekran üzerinde çalışır.
    const kes = (olay: Event) => {
      const hedef = olay.target instanceof Element ? olay.target : null;
      // Durdur düğmesinin kendisine tıklama ve Enter/Boşluk, onun kendi işlevine bırakılır.
      // Klavyeyi taşımak ya da boyutlamak oynatmayı kesmez.
      if (hedef?.closest('[data-yuzen-arac]')) return;
      if (hedef && ekranda.contains(hedef) && (!(olay instanceof KeyboardEvent) || /^(Enter| |Tab)$/.test(olay.key))) return;
      if (olay instanceof KeyboardEvent ? /^(Shift|Control|Alt|Meta|Arrow|Page|Home|End)/.test(olay.key)
        : !hedef?.closest('button,a,input,select,textarea,summary,label,[role="button"]')) return;
      bitir?.();
    };
    const KESENLER = ['click', 'change', 'keydown'] as const;
    const yuzen = document.createElement('button');
    yuzen.type = 'button';
    yuzen.textContent = '⏹ Oynatmayı durdur';
    yuzen.dataset.tk = 'yuzen';
    yuzen.className = 'btn btn--kucuk';
    yuzen.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;box-shadow:0 6px 24px rgba(0,0,0,.3)';
    ekranda.onclick = () => {
      if (bitir) { bitir(); return; }
      durdur();
      const ses = sesli ? sesKur(d) : null;
      let istek = 0, i = 0;
      const bas = performance.now(), son = d.kayit[d.kayit.length - 1].t;
      ekran.ac();
      ekran.ciz({ t: 0, v: '', h: d.kayit[0].h });
      bitir = () => {
        cancelAnimationFrame(istek); ses?.durdur(); bitir = null;
        KESENLER.forEach(ad => document.removeEventListener(ad, kes, true));
        yuzen.remove();
        ekran.kapat();
        ekranda.textContent = '▶ Yazdığımı ekranda oynat';
      };
      KESENLER.forEach(ad => document.addEventListener(ad, kes, true));
      // Tam ekrandaki sayfada gövdeye eklenen öğe görünmez.
      (document.fullscreenElement ?? document.body).append(yuzen);
      ekranda.textContent = '⏹ Durdur';
      const adim = () => {
        if (!kap.isConnected) { bitir?.(); return; }
        const an = performance.now() - bas;
        while (i < d.kayit.length && d.kayit[i].t <= an) ekran.ciz(d.kayit[i++]);
        if (an < son + 1500) istek = requestAnimationFrame(adim); else bitir?.();
      };
      istek = requestAnimationFrame(adim);
    };
    durdur = () => bitir?.();
  }
  paylas.onclick = async () => {
    if (!dosya) return;
    try { await navigator.share({ files: [dosya], text: `${netSayisi(d, ozetle(d))} net kelime/dk${d.wpm === netSayisi(d, ozetle(d)) ? '' : ` ${standartNotu(d.wpm)}`}${d.gun ? ` · günlük sıralamada ${d.gun.sira}.` : ''} · onparmak.657.com.tr` }); } catch { /* kullanıcı vazgeçti */ }
  };
}
