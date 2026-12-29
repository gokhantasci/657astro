// Denemenin tekrarı: ekranda izlenen kare ile paylaşılan video aynı 1080×1920 çizimdir.
import type { KlavyeDuzeni } from './klavye-analiz';
import { hedefPoz, pozKaydir, sahneCiz, temaSec, type Poz } from './onparmak-sahne';

export interface Kare { t: number; v: string }
export interface Tekrar { kayit: Kare[]; hedef: string; duzen: KlavyeDuzeni; wpm: number; dogruluk: number | null }

const EN_UZUN = 85_000; // Reels sınırının altında kalmak için uzun denemeler hızlandırılır.
const KUYRUK = 2000;
const sonu = (d: Tekrar) => d.kayit.length ? d.kayit[d.kayit.length - 1].t : 0;
export const hizKati = (d: Tekrar) => Math.max(1, sonu(d) / EN_UZUN);
export const videoSuresi = (d: Tekrar) => sonu(d) / hizKati(d) + KUYRUK;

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

export function tekrarCizici(tuval: HTMLCanvasElement, d: Tekrar) {
  tuval.width = 1080; tuval.height = 1920;
  const c = tuval.getContext('2d')!;
  const tema = temaSec();
  let poz: Poz = hedefPoz(d.duzen, '');
  return (an: number) => {
    const t = an * hizKati(d);
    let i = -1;
    while (i + 1 < d.kayit.length && d.kayit[i + 1].t <= t) i++;
    const yazilan = i < 0 ? '' : d.kayit[i].v;
    const onceki = i < 1 ? '' : d.kayit[i - 1].v;
    const ch = i < 0 ? '' : yazilan.length < onceki.length ? 'Backspace' : yazilan.slice(-1);
    const hatali = ch !== 'Backspace' && yazilan.length > 0 && !!d.hedef && yazilan[yazilan.length - 1] !== d.hedef[yazilan.length - 1];
    const bitti = t > sonu(d) + 400;
    poz = pozKaydir(poz, hedefPoz(d.duzen, bitti ? '' : ch), 0.5);

    c.fillStyle = tema.kagit; c.fillRect(0, 0, 1080, 1920);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = tema.vurgu; c.font = '800 54px "Segoe UI", system-ui, sans-serif';
    c.fillText('OnParmak', 70, 150);
    c.fillStyle = tema.soluk; c.font = '600 34px "Segoe UI", system-ui, sans-serif';
    c.textAlign = 'right';
    c.fillText(`${d.duzen.toLocaleUpperCase('tr-TR')} klavye${hizKati(d) > 1.01 ? ` · ${hizKati(d).toFixed(1).replace('.', ',')}× hızlı` : ''}`, 1010, 150);

    const gecen = Math.max(1000, Math.min(t, sonu(d)));
    const dks = bitti ? d.wpm : Math.round((yazilan.length / 5) / (gecen / 60000));
    let hata = 0;
    for (let n = 0; n < yazilan.length; n++) if (d.hedef && yazilan[n] !== d.hedef[n]) hata++;
    const dogruluk = bitti && d.dogruluk !== null ? d.dogruluk : yazilan.length ? Math.round(100 * (1 - hata / yazilan.length)) : 100;
    c.textAlign = 'center';
    [[String(dks), 'kelime/dk', 270], [`%${dogruluk}`, 'doğruluk', 810]].forEach(([deger, ad, x]) => {
      c.fillStyle = tema.yazi; c.font = '800 140px "Segoe UI", system-ui, sans-serif'; c.fillText(String(deger), Number(x), 360);
      c.fillStyle = tema.soluk; c.font = '600 36px "Segoe UI", system-ui, sans-serif'; c.fillText(String(ad), Number(x), 420);
    });

    c.textAlign = 'left';
    c.font = '500 46px Consolas, "Cascadia Mono", monospace';
    const en = Math.floor(940 / c.measureText('m').width);
    const metin = d.hedef || yazilan;
    const tum = satirlar(metin, en);
    let imlec = tum.findIndex(([a, b]) => yazilan.length >= a && yazilan.length < b);
    if (imlec < 0) imlec = Math.max(0, tum.length - 1);
    const ilk = Math.max(0, imlec - 2);
    tum.slice(ilk, ilk + 6).forEach(([a, b], s) => {
      const y = 560 + s * 78;
      for (let n = a; n < b; n++) {
        const x = 70 + c.measureText(metin.slice(a, n)).width;
        const harf = metin[n];
        const g = c.measureText(harf).width;
        const yazildi = n < yazilan.length;
        const yanlis = yazildi && !!d.hedef && yazilan[n] !== d.hedef[n];
        if (yanlis) { c.globalAlpha = 0.22; c.fillStyle = tema.yanlis; c.fillRect(x, y - 48, g, 62); c.globalAlpha = 1; }
        if (n === yazilan.length) { c.fillStyle = tema.vurgu; c.fillRect(x, y + 14, g, 6); }
        c.fillStyle = yanlis ? tema.yanlis : yazildi ? tema.dogru : tema.soluk;
        c.fillText(harf, x, y);
      }
    });

    sahneCiz(c, 30, 960, 1020, { duzen: d.duzen, ch: bitti ? '' : ch, poz, tema, hatali });

    c.textAlign = 'center'; c.fillStyle = tema.kagit; c.fillRect(0, 1700, 1080, 220);
    c.fillStyle = tema.yazi; c.font = '700 44px "Segoe UI", system-ui, sans-serif';
    c.fillText(bitti ? 'Sen kaç yazarsın?' : '', 540, 1760);
    c.fillStyle = tema.vurgu; c.font = '700 40px "Segoe UI", system-ui, sans-serif';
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
  return ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) ?? '';
}

export function videoKaydet(tuval: HTMLCanvasElement, ciz: (an: number) => void, sure: number): Promise<File> {
  const tur = videoTuru();
  const akis = tuval.captureStream(30);
  const kayitci = new MediaRecorder(akis, { mimeType: tur, videoBitsPerSecond: 6_000_000 });
  const parcalar: Blob[] = [];
  kayitci.ondataavailable = e => { if (e.data.size) parcalar.push(e.data); };
  return new Promise((coz, red) => {
    kayitci.onerror = () => red(new Error('Video kaydedilemedi.'));
    kayitci.onstop = () => {
      akis.getTracks().forEach(t => t.stop());
      const mp4 = tur.startsWith('video/mp4');
      coz(new File(parcalar, `onparmak-tekrar.${mp4 ? 'mp4' : 'webm'}`, { type: mp4 ? 'video/mp4' : 'video/webm' }));
    };
    ciz(0);
    kayitci.start(500);
    oynat(ciz, sure, () => kayitci.stop());
  });
}

/** Sonuç ekranına "Tekrarı izle" bölümünü kurar. */
export function tekrarBolumu(kap: HTMLElement, d: Tekrar) {
  if (d.kayit.length < 2) return;
  kap.innerHTML = `
    <h3 style="margin:0 0 8px">Tekrarını izle</h3>
    <canvas style="display:block;width:100%;max-width:320px;margin:0 auto;border:1px solid var(--op-line);border-radius:12px" role="img" aria-label="Denemenin klavye üzerinde tekrarı"></canvas>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
      <button type="button" class="op-btn-primary" data-tk="oynat">▶ Oynat</button>
      <button type="button" class="op-kb-btn" data-tk="video">Reels videosu hazırla</button>
      <button type="button" class="op-kb-btn" data-tk="paylas" hidden>Paylaş (Instagram Reels vb.)</button>
      <a class="op-kb-btn" data-tk="indir" hidden style="text-decoration:none">Videoyu indir</a>
    </div>
    <p data-tk="durum" role="status" style="text-align:center;font-size:13px;color:var(--op-muted);margin:8px 0 0">Video cihazınızda hazırlanır; siz paylaşmadıkça hiçbir yere gönderilmez.</p>`;
  const tuval = kap.querySelector('canvas')!;
  const q = <T extends HTMLElement>(ad: string) => kap.querySelector<T>(`[data-tk="${ad}"]`)!;
  const oynatDug = q<HTMLButtonElement>('oynat'), videoDug = q<HTMLButtonElement>('video'), paylas = q<HTMLButtonElement>('paylas'), indir = q<HTMLAnchorElement>('indir'), durum = q('durum');
  let durdur = () => {}, dosya: File | null = null;
  const yeni = () => tekrarCizici(tuval, d);
  yeni()(videoSuresi(d));
  oynatDug.onclick = () => { durdur(); durdur = oynat(yeni(), videoSuresi(d), () => {}); };
  if (!videoTuru() || !tuval.captureStream) { videoDug.hidden = true; durum.textContent = 'Bu tarayıcı video kaydını desteklemiyor.'; }
  videoDug.onclick = async () => {
    durdur();
    videoDug.disabled = oynatDug.disabled = true;
    durum.textContent = `Video hazırlanıyor (${Math.ceil(videoSuresi(d) / 1000)} sn). Sekmeyi açık tutun.`;
    try {
      dosya = await videoKaydet(tuval, yeni(), videoSuresi(d));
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
  paylas.onclick = async () => {
    if (!dosya) return;
    try { await navigator.share({ files: [dosya], text: `${d.wpm} kelime/dk · onparmak.657.com.tr` }); } catch { /* kullanıcı vazgeçti */ }
  };
}
