// Özgün el + klavye çizimi. Canlı yazım, tekrar oynatma ve video aynı çizimi kullanır.
import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, type KlavyeDuzeni } from './klavye-analiz';

export interface Tema { kagit: string; tus: string; cizgi: string; yazi: string; vurgu: string; el: string; dogru: string; yanlis: string; soluk: string }
export const TEMA_ACIK: Tema = { kagit: '#fbf8f4', tus: '#ffffff', cizgi: '#d8cfc4', yazi: '#2b2622', vurgu: '#a51236', el: '#f2d9c6', dogru: '#1d7a52', yanlis: '#c0223f', soluk: '#9a918a' };
export const TEMA_KOYU: Tema = { kagit: '#000000', tus: '#111111', cizgi: '#333333', yazi: '#f1ece6', vurgu: '#e0506e', el: '#5b463c', dogru: '#79e0ac', yanlis: '#ff8096', soluk: '#77706a' };
export const temaSec = () => document.documentElement.dataset.theme === 'dark' ? TEMA_KOYU : TEMA_ACIK;

/** Klavye 13 birim genişlik, 5 birim yükseklik; eller bunun altına 2,6 birim taşar. */
export const SAHNE_ORANI = 13 / 7.6;
const KAYMA = [0, 0.5, 0.8, 1.3];

interface Tus { ch: string; parmak: number; x: number; y: number; w: number }
export function tusYerlesimi(duzen: KlavyeDuzeni): Tus[] {
  const satirlar = duzen === 'q' ? KLAVYE_Q : duzen === 'e' ? KLAVYE_E : KLAVYE_F;
  return satirlar.flatMap((satir, y) => {
    if (satir.some(t => t.ch === ' ')) return [{ ch: ' ', parmak: 5, x: 3.4, y, w: 5.6 }];
    let x = KAYMA[y] ?? 0;
    return satir.map(t => { const w = t.ch === 'backspace' ? 1.8 : 1; const tus = { ch: t.ch, parmak: t.parmak, x, y, w }; x += w; return tus; });
  });
}

const KOK: Record<number, [number, number]> = { 1: [1.5, 5.3], 2: [2.3, 4.85], 3: [3.2, 4.7], 4: [4.1, 4.95], 6: [8.4, 4.95], 7: [9.3, 4.7], 8: [10.2, 4.85], 9: [11, 5.3] };
const BAS: [[number, number], [number, number]] = [[4.9, 6.1], [7.6, 6.1]];

export interface Poz { uclar: Record<number, [number, number]>; }
const merkez = (t: Tus): [number, number] => [t.x + t.w / 2, t.y + 0.5];

export function tusBul(duzen: KlavyeDuzeni, ch: string): Tus | undefined {
  const k = ch === 'Backspace' ? 'backspace' : ch.toLocaleLowerCase('tr-TR');
  const temel = ({ ':': '.', ';': ',', '!': '1', "'": '2', '(': '8', ')': '9', '=': '0' } as Record<string, string>)[k] ?? k;
  return tusYerlesimi(duzen).find(t => t.ch === temel);
}

/** Verilen karakter için parmak uçlarının hedef konumu; diğerleri temel sırada bekler. */
export function hedefPoz(duzen: KlavyeDuzeni, ch: string): Poz {
  const tuslar = tusYerlesimi(duzen);
  const temel = tuslar.filter(t => t.y === 2);
  const sutun: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 6: 6, 7: 7, 8: 8, 9: 9 };
  const uclar: Record<number, [number, number]> = { 5: [5.2, 4.55], 10: [7.2, 4.55] };
  for (const [no, i] of Object.entries(sutun)) uclar[Number(no)] = merkez(temel[i]);
  const t = ch ? tusBul(duzen, ch) : undefined;
  if (t) {
    if (t.ch === ' ') uclar[5] = [5.6, 4.5];
    else uclar[t.parmak] = merkez(t);
  }
  return { uclar };
}

export function pozKaydir(a: Poz, b: Poz, oran: number): Poz {
  const uclar: Poz['uclar'] = {};
  for (const k of Object.keys(b.uclar)) {
    const n = Number(k), p = a.uclar[n] ?? b.uclar[n], q = b.uclar[n];
    uclar[n] = [p[0] + (q[0] - p[0]) * oran, p[1] + (q[1] - p[1]) * oran];
  }
  return { uclar };
}

function elCiz(ctx: CanvasRenderingContext2D, u: number, poz: Poz, sag: boolean, aktifParmak: number, tema: Tema) {
  const nolar = sag ? [9, 8, 7, 6] : [1, 2, 3, 4];
  const basparmak = sag ? 10 : 5;
  const taban = BAS[sag ? 1 : 0];
  const kokler = nolar.map(n => KOK[n]);
  const parcalar: { no: number; yol: Path2D; en: number }[] = nolar.map(n => {
    const [kx, ky] = KOK[n], [ux, uy] = poz.uclar[n];
    const yol = new Path2D();
    yol.moveTo(kx * u, ky * u);
    yol.quadraticCurveTo(((kx + ux) / 2) * u, ((ky + uy) / 2 + 0.25) * u, ux * u, uy * u);
    return { no: n, yol, en: (n === 1 || n === 9 ? 0.56 : 0.66) * u };
  });
  const [bx, by] = poz.uclar[basparmak], yon = sag ? -1 : 1;
  const bas = new Path2D();
  bas.moveTo((taban[0] - yon * 1.1) * u, (taban[1] + 0.5) * u);
  bas.quadraticCurveTo((bx - yon * 0.1) * u, (by + 1.2) * u, bx * u, by * u);
  parcalar.push({ no: 5, yol: bas, en: 0.8 * u });

  const avuc = new Path2D();
  const sirali = [...kokler].sort((a, b) => a[0] - b[0]);
  avuc.moveTo((sirali[0][0] - 0.3) * u, sirali[0][1] * u);
  for (const [x, y] of sirali) avuc.lineTo(x * u, (y - 0.05) * u);
  const sonx = sirali[sirali.length - 1][0];
  avuc.lineTo((sonx + 0.3) * u, sirali[sirali.length - 1][1] * u);
  avuc.quadraticCurveTo((sonx + (sag ? 0.35 : 0.5)) * u, 6.6 * u, (taban[0] + 0.85) * u, 8 * u);
  avuc.lineTo((taban[0] - 0.95) * u, 8 * u);
  avuc.quadraticCurveTo((sirali[0][0] - (sag ? 0.5 : 0.35)) * u, 6.6 * u, (sirali[0][0] - 0.3) * u, sirali[0][1] * u);
  avuc.closePath();

  ctx.lineCap = ctx.lineJoin = 'round';
  // Önce bütün dış çizgiler, sonra dolgular: parçalar tek siluet olarak birleşir.
  ctx.strokeStyle = tema.yazi;
  ctx.lineWidth = u * 0.07;
  ctx.stroke(avuc);
  for (const p of parcalar) { ctx.lineWidth = p.en + u * 0.07; ctx.stroke(p.yol); }
  ctx.fillStyle = tema.el;
  ctx.fill(avuc);
  for (const p of parcalar) {
    ctx.strokeStyle = tema.el; ctx.lineWidth = p.en; ctx.stroke(p.yol);
  }
  for (const n of [...nolar, basparmak]) {
    const [x, y] = poz.uclar[n];
    const aktif = n === aktifParmak || (aktifParmak === 5 && n === 5);
    ctx.beginPath();
    ctx.ellipse(x * u, (y - 0.02) * u, u * 0.17, u * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = aktif ? tema.vurgu : tema.tus;
    ctx.fill();
    ctx.strokeStyle = tema.yazi; ctx.lineWidth = u * 0.035; ctx.stroke();
  }
}

export function sahneCiz(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, o: { duzen: KlavyeDuzeni; ch: string; poz: Poz; tema: Tema; hatali?: boolean }) {
  const u = w / 13;
  const aktif = o.ch ? tusBul(o.duzen, o.ch) : undefined;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.rect(-u * 0.2, -u * 0.2, w + u * 0.4, u * 7.8); ctx.clip();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of tusYerlesimi(o.duzen)) {
    const secili = t === aktif || (aktif && t.ch === aktif.ch);
    ctx.beginPath();
    ctx.roundRect(t.x * u + u * 0.05, t.y * u + u * 0.05, t.w * u - u * 0.1, u * 0.9, u * 0.18);
    ctx.fillStyle = secili ? (o.hatali ? o.tema.yanlis : o.tema.vurgu) : o.tema.tus;
    ctx.fill();
    ctx.strokeStyle = o.tema.cizgi; ctx.lineWidth = Math.max(1, u * 0.03); ctx.stroke();
    ctx.fillStyle = secili ? '#fff' : o.tema.yazi;
    ctx.font = `600 ${u * 0.38}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(t.ch === 'backspace' ? '⌫' : t.ch === ' ' ? '' : t.ch.toLocaleUpperCase('tr-TR'), (t.x + t.w / 2) * u, (t.y + 0.52) * u);
  }
  ctx.globalAlpha = 0.66;
  // Yarı saydam eller için ayrı katman: üst üste binen parçalar koyulaşmasın.
  const katman = document.createElement('canvas');
  const olcek = ctx.getTransform().a || 1;
  katman.width = Math.ceil(w * olcek); katman.height = Math.ceil(u * 7.6 * olcek);
  const k = katman.getContext('2d')!;
  k.scale(olcek, olcek);
  const parmak = aktif ? aktif.parmak : 0;
  elCiz(k, u, o.poz, false, parmak, o.tema);
  elCiz(k, u, o.poz, true, parmak, o.tema);
  ctx.drawImage(katman, 0, 0, w, u * 7.6);
  ctx.restore();
}

/** Canlı yazım sırasında gösterilen klavye; parmak sıradaki tuşa süzülür. */
export function sahneOlustur(kap: HTMLElement, duzen: KlavyeDuzeni) {
  const tuval = document.createElement('canvas');
  tuval.style.cssText = 'display:block;width:100%;max-width:720px;margin:12px auto 0';
  tuval.setAttribute('aria-hidden', 'true');
  kap.replaceChildren(tuval);
  let ch = '', poz = hedefPoz(duzen, ''), istek = 0;
  function ciz() {
    const w = tuval.clientWidth || 640, dpr = Math.min(2, window.devicePixelRatio || 1);
    const h = w / SAHNE_ORANI;
    if (tuval.width !== Math.round(w * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    const c = tuval.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    sahneCiz(c, w * 0.015, 3, w * 0.97, { duzen, ch, poz, tema: temaSec() });
  }
  function adim() {
    const hedef = hedefPoz(duzen, ch);
    const az = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    poz = pozKaydir(poz, hedef, az ? 1 : 0.45);
    ciz();
    const uzak = Object.keys(hedef.uclar).some(k => Math.abs(hedef.uclar[+k][0] - poz.uclar[+k][0]) + Math.abs(hedef.uclar[+k][1] - poz.uclar[+k][1]) > 0.02);
    istek = uzak ? requestAnimationFrame(adim) : 0;
  }
  return {
    goster(yeni: string) {
      ch = yeni;
      if (!istek) istek = requestAnimationFrame(adim);
    },
  };
}
