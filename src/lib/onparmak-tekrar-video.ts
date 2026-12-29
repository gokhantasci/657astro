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

/** EKG benzeri hız eğrisi: son 1 saniyedeki ilerlemeden, sık aralıklarla örneklenen kelime/dk. */
export function hizEgrisi(d: Tekrar): { t: number; dks: number }[] {
  const son = sonu(d), adim = Math.max(100, son / 240);
  const uzunluk = (t: number) => { let n = 0; for (const k of d.kayit) { if (k.t > t) break; n = k.v.length; } return n; };
  const out = [{ t: 0, dks: 0 }];
  for (let t = adim; t < son + adim; t += adim) {
    const an = Math.min(t, son), pencere = 1000;
    out.push({ t: an, dks: Math.max(0, Math.round((uzunluk(an) - uzunluk(an - pencere)) / 5 * (60000 / pencere))) });
  }
  return out;
}

/**
 * Videonun içindeki EKG: her vuruş bir atım, yüksekliği o andaki hıza bağlı.
 * Yazarken son 4 saniye akar; bitince denemenin tamamı tek şeritte kalır.
 */
function ekgCiz(c: CanvasRenderingContext2D, d: Tekrar, egri: { t: number; dks: number }[], tema: ReturnType<typeof temaSec>, x: number, y: number, w: number, h: number, t: number, bitti: boolean) {
  const son = sonu(d);
  const tavan = Math.max(20, ...egri.map(e => e.dks));
  const pencere = bitti ? Math.max(1000, son) : 4000;
  const ucu = bitti ? son : Math.min(t, son + 200);
  const bas = bitti ? 0 : ucu - pencere;
  const hiz = (an: number) => { let v = 0; for (const e of egri) { if (e.t > an) break; v = e.dks; } return v; };
  const atimlar = d.kayit.filter(k => k.t >= bas - 200 && k.t <= ucu).map(k => ({ t: k.t, boy: 0.3 + 0.7 * Math.min(1, hiz(k.t) / tavan) }));
  // Atım biçimi: küçük çukur, sivri tepe, derin çukur, taban.
  const bicim: [number, number][] = [[-0.022, 0], [-0.013, -0.14], [0, 1], [0.012, -0.36], [0.022, 0]];
  const taban = y + h * 0.72;
  const px = (an: number) => x + ((an - bas) / pencere) * w;
  const yol = new Path2D();
  yol.moveTo(x, taban);
  let sonX = x;
  for (const a of atimlar) for (const [kay, oran] of bicim) {
    const nx = Math.max(sonX, Math.min(px(Math.min(ucu, a.t + kay * pencere * 0.6)), px(ucu)));
    yol.lineTo(nx, taban - oran * a.boy * h * 0.7);
    sonX = nx;
  }
  yol.lineTo(Math.max(sonX, px(ucu)), taban);
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  const iz = c.createLinearGradient(x, 0, x + w, 0);
  iz.addColorStop(0, 'rgba(165,18,54,0.15)'); iz.addColorStop(0.45, tema.vurgu); iz.addColorStop(1, tema.vurgu);
  c.strokeStyle = bitti ? tema.vurgu : iz; c.lineWidth = bitti ? 3 : 5;
  c.shadowColor = tema.vurgu; c.shadowBlur = 14;
  c.stroke(yol);
  if (!bitti) {
    const sonAtim = atimlar[atimlar.length - 1];
    const nabiz = sonAtim ? Math.max(0, 1 - (ucu - sonAtim.t) / 180) : 0;
    c.fillStyle = tema.vurgu; c.beginPath(); c.arc(px(ucu), taban, 8 + 8 * nabiz, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

/** Her vuruş için sentezlenmiş tuş sesi; vuruşlar kayıttaki anlarda çaldığından tempo yazma hızını izler. */
export function sesKur(d: Tekrar, kayda = false) {
  const ctx = new AudioContext();
  const cikis = kayda ? ctx.createMediaStreamDestination() : null;
  const gurultu = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.035), ctx.sampleRate);
  const veri = gurultu.getChannelData(0);
  for (let i = 0; i < veri.length; i++) veri[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / veri.length, 4);
  const bas = ctx.currentTime + 0.05;
  let onceki = '', sonAn = -1000;
  for (const k of d.kayit) {
    const an = k.t / hizKati(d), ara = an - sonAn;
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

export function tekrarCizici(tuval: HTMLCanvasElement, d: Tekrar) {
  tuval.width = 1080; tuval.height = 1920;
  const c = tuval.getContext('2d')!;
  const tema = temaSec();
  let poz: Poz = hedefPoz(d.duzen, '');
  const egri = hizEgrisi(d);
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

    ekgCiz(c, d, egri, tema, 70, 450, 940, 120, t, bitti);

    c.textAlign = 'left';
    c.font = '500 46px Consolas, "Cascadia Mono", monospace';
    const en = Math.floor(940 / c.measureText('m').width);
    const metin = d.hedef || yazilan;
    const tum = satirlar(metin, en);
    let imlec = tum.findIndex(([a, b]) => yazilan.length >= a && yazilan.length < b);
    if (imlec < 0) imlec = Math.max(0, tum.length - 1);
    const ilk = Math.max(0, imlec - 2);
    tum.slice(ilk, ilk + 5).forEach(([a, b], s) => {
      const y = 620 + s * 76;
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
  return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) ?? '';
}

export function videoKaydet(tuval: HTMLCanvasElement, ciz: (an: number) => void, sure: number, d?: Tekrar): Promise<File> {
  const tur = videoTuru();
  const akis = tuval.captureStream(30);
  let ses: ReturnType<typeof sesKur> | null = null;
  if (d) { ses = sesKur(d, true); ses.akis?.getAudioTracks().forEach(iz => akis.addTrack(iz)); }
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
export function tekrarBolumu(kap: HTMLElement, d: Tekrar) {
  if (d.kayit.length < 2) return;
  kap.innerHTML = `
    <h3 style="margin:0 0 8px">Tekrarını izle</h3>
    <canvas style="display:block;width:100%;max-width:320px;margin:0 auto;border:1px solid var(--op-line);border-radius:12px" role="img" aria-label="Denemenin klavye üzerinde tekrarı"></canvas>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
      <button type="button" class="op-btn-primary" data-tk="oynat">▶ Oynat</button>
      <button type="button" class="op-kb-btn" data-tk="ses" aria-pressed="true">Ses: Açık</button>
      <button type="button" class="op-kb-btn" data-tk="video">Reels videosu hazırla</button>
      <button type="button" class="op-kb-btn" data-tk="paylas" hidden>Paylaş (Instagram Reels vb.)</button>
      <a class="op-kb-btn" data-tk="indir" hidden style="text-decoration:none">Videoyu indir</a>
    </div>
    <p data-tk="durum" role="status" style="text-align:center;font-size:13px;color:var(--op-muted);margin:8px 0 0">Video cihazınızda hazırlanır; siz paylaşmadıkça hiçbir yere gönderilmez.</p>`;
  const tuval = kap.querySelector<HTMLCanvasElement>('canvas')!;
  const q = <T extends HTMLElement>(ad: string) => kap.querySelector<T>(`[data-tk="${ad}"]`)!;
  const oynatDug = q<HTMLButtonElement>('oynat'), videoDug = q<HTMLButtonElement>('video'), paylas = q<HTMLButtonElement>('paylas'), indir = q<HTMLAnchorElement>('indir'), durum = q('durum');
  let durdur = () => {}, dosya: File | null = null, sesli = true;
  const sesDug = q<HTMLButtonElement>('ses');
  sesDug.onclick = () => {
    sesli = !sesli;
    sesDug.textContent = sesli ? 'Ses: Açık' : 'Ses: Kapalı';
    sesDug.setAttribute('aria-pressed', String(sesli));
    durdur();
  };
  const yeni = () => tekrarCizici(tuval, d);
  yeni()(videoSuresi(d));
  oynatDug.onclick = () => {
    durdur();
    const ses = sesli ? sesKur(d) : null;
    const dur = oynat(yeni(), videoSuresi(d), () => ses?.durdur());
    durdur = () => { dur(); ses?.durdur(); };
  };
  if (!videoTuru() || !tuval.captureStream) { videoDug.hidden = true; durum.textContent = 'Bu tarayıcı video kaydını desteklemiyor.'; }
  videoDug.onclick = async () => {
    durdur();
    videoDug.disabled = oynatDug.disabled = true;
    durum.textContent = `Video hazırlanıyor (${Math.ceil(videoSuresi(d) / 1000)} sn). Sekmeyi açık tutun.`;
    try {
      dosya = await videoKaydet(tuval, yeni(), videoSuresi(d), sesli ? d : undefined);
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
