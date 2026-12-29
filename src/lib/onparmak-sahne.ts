// Özgün el + klavye çizimi. Canlı yazım, tekrar oynatma ve video aynı çizimi kullanır.
import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, type KlavyeDuzeni } from './klavye-analiz';

export interface Tema { kagit: string; tus: string; cizgi: string; yazi: string; vurgu: string; vurguAcik: string; el: string; el2: string; kontur: string; dogru: string; yanlis: string; yanlisAcik: string; soluk: string }
export const TEMA_ACIK: Tema = { kagit: '#fbfaf8', tus: '#ffffff', cizgi: '#2e2b29', yazi: '#232120', vurgu: '#a51236', vurguAcik: '#eec3cc', el: 'rgba(212,210,207,.80)', el2: 'rgba(233,231,228,.74)', kontur: '#2e2b29', dogru: '#1d7a52', yanlis: '#c0223f', yanlisAcik: '#ff9db0', soluk: '#9a918a' };
export const TEMA_KOYU: Tema = { kagit: '#000000', tus: '#0c0c0c', cizgi: '#8d8884', yazi: '#eae6e1', vurgu: '#e0506e', vurguAcik: '#57202d', el: 'rgba(84,82,80,.80)', el2: 'rgba(62,60,59,.76)', kontur: '#d9d4ce', dogru: '#79e0ac', yanlis: '#ff8096', yanlisAcik: '#70303c', soluk: '#77706a' };
export const temaSec = () => document.documentElement.dataset.theme === 'dark' ? TEMA_KOYU : TEMA_ACIK;

/** Dizüstü klavyesi ölçüsünde: 14,5 tuş genişliği, 5 satır; eller altına taşar. */
const GENISLIK = 14.5, YUKSEKLIK = 8.3;
export const SAHNE_ORANI = (GENISLIK + 0.5) / (YUKSEKLIK + 0.3);

/** ek: yalnız çizilen tuş (sekme, büyük harf kilidi…); yazı eşleştirmesine girmez. */
interface Tus { ch: string; parmak: number; x: number; y: number; w: number; ek?: boolean }
const ek = (ch: string, x: number, y: number, w: number): Tus => ({ ch, parmak: 0, x, y, w, ek: true });

export function tusYerlesimi(duzen: KlavyeDuzeni): Tus[] {
  const satirlar = duzen === 'q' ? KLAVYE_Q : duzen === 'e' ? KLAVYE_E : KLAVYE_F;
  const bas = [1, 1.5, 1.75, 2.25];
  const harfler = satirlar.filter(s => !s.some(t => t.ch === ' ')).flatMap((satir, y) =>
    satir.filter(t => t.ch !== 'backspace').map((t, i) => ({ ch: t.ch, parmak: t.parmak, x: bas[y] + i, y, w: 1 })));
  const son = (y: number) => Math.max(...harfler.filter(t => t.y === y).map(t => t.x + t.w));
  return [
    ek('"', 0, 0, 1), ...harfler,
    ek('*', 11, 0, 1), ek('-', 12, 0, 1), { ch: 'backspace', parmak: 9, x: 13, y: 0, w: 1.5 },
    ek('tab', 0, 1, 1.5), ...(son(1) < GENISLIK ? [ek('', son(1), 1, GENISLIK - son(1))] : []),
    ek('caps lock', 0, 2, 1.75), ek('enter', son(2), 2, GENISLIK - son(2)),
    ek('shift', 0, 3, 2.25), ek('shift ', son(3), 3, GENISLIK - son(3)),
    ek('fn', 0, 4, 1), ek('ctrl', 1, 4, 1), ek('alt', 2, 4, 1), ek('cmd', 3, 4, 1.25),
    { ch: ' ', parmak: 5, x: 4.25, y: 4, w: 5 },
    ek('cmd', 9.25, 4, 1.25), ek('alt gr', 10.5, 4, 1), ek('◀', 11.5, 4, 1), ek('▼', 12.5, 4, 1), ek('▶', 13.5, 4, 1),
  ];
}

export interface Poz { uclar: Record<number, [number, number]>; }
const merkez = (t: Tus): [number, number] => [t.x + t.w / 2, t.y + 0.5];

export function tusBul(duzen: KlavyeDuzeni, ch: string): Tus | undefined {
  const k = ch === 'Backspace' ? 'backspace' : ch.toLocaleLowerCase('tr-TR');
  const temel = ({ ':': '.', ';': ',', '!': '1', "'": '2', '(': '8', ')': '9', '=': '0' } as Record<string, string>)[k] ?? k;
  return tusYerlesimi(duzen).find(t => !t.ek && t.ch === temel);
}

/** Verilen karakter için parmak uçlarının hedef konumu; diğerleri temel sırada bekler. */
export function hedefPoz(duzen: KlavyeDuzeni, ch: string): Poz {
  const temel = tusYerlesimi(duzen).filter(t => !t.ek && t.y === 2);
  const sutun: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 6: 6, 7: 7, 8: 8, 9: 9 };
  const uclar: Record<number, [number, number]> = { 5: [6.4, 4.6], 10: [7.25, 4.6] };
  for (const [no, i] of Object.entries(sutun)) uclar[Number(no)] = merkez(temel[i]);
  const t = ch ? tusBul(duzen, ch) : undefined;
  if (t) {
    if (t.ch === ' ') uclar[5] = [6.55, 4.45];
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

type N = [number, number];
const ara = (a: N, b: N, t: number): N => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Noktalardan geçen yumuşak eğri (Catmull-Rom); elin tek parça dış çizgisi bununla çizilir. */
function egri(yol: Path2D, n: N[], basla = true) {
  if (basla) yol.moveTo(...n[0]);
  for (let i = 0; i < n.length - 1; i++) {
    const a = n[i - 1] ?? n[i], b = n[i], c = n[i + 1], d = n[i + 2] ?? c;
    yol.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
}

/** Bir parmağın iki yanı ve yuvarlak ucu. Boğumlar hafif şişkin, uç daralır. */
function parmakNoktalari(kok: N, uc: N, en: number, kavis: number) {
  const dx = uc[0] - kok[0], dy = uc[1] - kok[1], boy = Math.hypot(dx, dy) || 1;
  const yon: N = [dx / boy, dy / boy], dik: N = [-yon[1], yon[0]]; // yukarı giden parmakta sağa bakar; eksi yan soldur
  const nokta = (t: number, yan: number, ileri = 0): N => {
    const m = ara(kok, uc, t), yay = Math.sin(Math.PI * t) * kavis;
    return [m[0] + dik[0] * (yan * en + yay) + yon[0] * ileri, m[1] + dik[1] * (yan * en + yay) + yon[1] * ileri];
  };
  const sol: N[] = [nokta(0.14, -1.06), nokta(0.42, -0.98), nokta(0.56, -1.02), nokta(0.76, -0.92), nokta(0.96, -0.86)];
  const tepe: N[] = [nokta(1, -0.55, en * 0.62), nokta(1, 0, en * 0.9), nokta(1, 0.55, en * 0.62)];
  const sag: N[] = [nokta(0.96, 0.86), nokta(0.76, 0.92), nokta(0.56, 1.02), nokta(0.42, 0.98), nokta(0.14, 1.06)];
  return { sol, tepe, sag, nokta };
}

// Sol elin eklem yerleri (tuş birimi); sağ el aynanın ta kendisidir.
const AYNA = 13.5; // A ile K tuşlarının orta ekseninin iki katı
const KOKLER: N[] = [[2.75, 4.95], [3.55, 4.55], [4.4, 4.45], [5.2, 4.7]];
const EN = [0.29, 0.34, 0.36, 0.37];
const KAVIS = [-0.1, -0.06, 0.02, 0.08];

function elCiz(ctx: CanvasRenderingContext2D, u: number, poz: Poz, sag: boolean, aktif: number, tema: Tema, hatali: boolean) {
  const nolar = sag ? [9, 8, 7, 6] : [1, 2, 3, 4], bas = sag ? 10 : 5;
  const ic = (p: N): N => sag ? [AYNA - p[0], p[1]] : p;
  const uclar = nolar.map(n => ic(poz.uclar[n]));
  const basUc = ic(poz.uclar[bas]);
  // Uzak tuşa giderken el de o yöne kayar.
  const evX = [2.25, 3.25, 4.25, 5.25];
  let kx = 0, ky = 0;
  uclar.forEach((p, i) => { const sapx = p[0] - evX[i], sapy = p[1] - 2.5; if (Math.abs(sapx) + Math.abs(sapy) > Math.abs(kx) + Math.abs(ky)) { kx = sapx; ky = sapy; } });
  kx *= 0.45; ky *= 0.4;
  const O = ([x, y]: N): N => [x + kx, y + ky];
  const ekrana = ([x, y]: N): N => [(sag ? AYNA - x : x) * u, y * u];

  const parmaklar = uclar.map((uc, i) => parmakNoktalari(O(KOKLER[i]), [uc[0], uc[1] + 0.02], EN[i], KAVIS[i]));
  const basKok = O([5.15, 6.95]);
  const bp = parmakNoktalari(basKok, [basUc[0], basUc[1] + 0.05], 0.44, -0.12);
  const perde = (i: number): N => { const a = KOKLER[i], b = KOKLER[i + 1]; return O([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05]); };

  const dis: N[] = [O([3.15, 8.7]), O([2.95, 7.2]), O([2.45, 6.05]), O([2.35, 5.35])];
  parmaklar.forEach((p, i) => {
    dis.push(...p.sol, ...p.tepe, ...p.sag);
    if (i < 3) dis.push(perde(i));
  });
  // İşaret parmağından başparmağa inen yumuşak açıklık.
  dis.push(O([5.55, 5.5]), ...bp.sol.slice(3), ...bp.tepe, ...bp.sag.slice(0, 4), bp.nokta(0.16, 1.15), O([5.3, 7.5]), O([5.15, 8.7]));

  const yol = new Path2D();
  egri(yol, dis.map(ekrana));
  ctx.fillStyle = sag ? tema.el2 : tema.el;
  ctx.fill(yol);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = tema.kontur; ctx.lineWidth = Math.max(1, u * 0.032);
  ctx.stroke(yol);

  const cizgi = (n: N[]) => { const y = new Path2D(); egri(y, n.map(ekrana)); ctx.stroke(y); };
  const aktifSira = nolar.indexOf(aktif);
  const secili = aktifSira >= 0 ? parmaklar[aktifSira] : aktif === 5 && !sag ? bp : undefined;
  if (secili) {
    const y = new Path2D();
    egri(y, [...secili.sol, ...secili.tepe, ...secili.sag].map(ekrana));
    ctx.fillStyle = hatali ? tema.yanlisAcik : tema.vurguAcik;
    ctx.globalAlpha *= 0.55; ctx.fill(y); ctx.globalAlpha /= 0.55;
    ctx.strokeStyle = hatali ? tema.yanlis : tema.vurgu; ctx.lineWidth = u * 0.055;
    ctx.stroke(y);
    ctx.strokeStyle = tema.kontur;
  }
  // Boğum çizgileri, tırnak ve el sırtındaki kiriş izleri.
  ctx.lineWidth = Math.max(0.8, u * 0.022);
  const parmakHepsi = [...parmaklar, bp];
  ctx.globalAlpha *= 0.5;
  for (const p of parmakHepsi) cizgi([p.nokta(0.52, -0.36), p.nokta(0.5, 0), p.nokta(0.52, 0.36)]);
  ctx.globalAlpha /= 0.5;
  // Tırnak: ucun içinde kapalı, oval.
  for (const p of parmakHepsi) cizgi([p.nokta(0.84, 0), p.nokta(0.87, -0.42), p.nokta(0.97, -0.4), p.nokta(1.03, 0), p.nokta(0.97, 0.4), p.nokta(0.87, 0.42), p.nokta(0.84, 0)]);
  ctx.globalAlpha *= 0.45;
  for (let i = 1; i < 4; i++) cizgi([O([KOKLER[i][0] - 0.05, KOKLER[i][1] + 0.35]), O([KOKLER[i][0] - 0.12 * i + 0.1, KOKLER[i][1] + 1.25])]);
  ctx.globalAlpha /= 0.45;
}

function klavyeCiz(ctx: CanvasRenderingContext2D, u: number, duzen: KlavyeDuzeni, aktif: Tus | undefined, tema: Tema, hatali: boolean) {
  ctx.lineWidth = Math.max(1, u * 0.028); ctx.strokeStyle = tema.cizgi;
  ctx.fillStyle = tema.tus;
  ctx.beginPath(); ctx.roundRect(-u * 0.16, -u * 0.16, (GENISLIK + 0.32) * u, 5.32 * u, u * 0.28); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle';
  for (const t of tusYerlesimi(duzen)) {
    const secili = !t.ek && aktif?.ch === t.ch;
    ctx.beginPath();
    ctx.roundRect(t.x * u + u * 0.07, t.y * u + u * 0.07, t.w * u - u * 0.14, u * 0.86, u * 0.13);
    ctx.fillStyle = secili ? (hatali ? tema.yanlisAcik : tema.vurguAcik) : tema.tus;
    ctx.fill();
    ctx.strokeStyle = secili ? (hatali ? tema.yanlis : tema.vurgu) : tema.cizgi;
    ctx.stroke();
    ctx.fillStyle = tema.yazi;
    const orta = (t.x + t.w / 2) * u, y = t.y * u;
    const ad = t.ch.trim();
    if (ad.length > 1 && t.ch !== 'backspace') { // değiştirici tuş adı alt köşede küçük durur
      const sagda = ad === 'enter' || t.ch === 'shift ';
      ctx.textAlign = sagda ? 'right' : 'left';
      ctx.font = `400 ${u * 0.22}px "Helvetica Neue", "Segoe UI", sans-serif`;
      ctx.fillText(ad, (sagda ? t.x + t.w - 0.18 : t.x + 0.18) * u, y + u * 0.72);
    } else if (ad) {
      ctx.textAlign = 'center';
      ctx.font = `400 ${u * (t.ch === 'backspace' ? 0.34 : 0.36)}px "Helvetica Neue", "Segoe UI", sans-serif`;
      ctx.fillText(t.ch === 'backspace' ? '⌫' : ad.toLocaleUpperCase('tr-TR'), orta, y + u * 0.52);
    }
  }
}

export const ELLER_AYAR = '657:onparmak:eller';
export function ellerAcik() { try { return localStorage.getItem(ELLER_AYAR) !== '0'; } catch { return true; } }

export function sahneCiz(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, o: { duzen: KlavyeDuzeni; ch: string; poz: Poz; tema: Tema; hatali?: boolean; elsiz?: boolean }) {
  const u = w / (GENISLIK + 0.5);
  const aktif = o.ch ? tusBul(o.duzen, o.ch) : undefined;
  ctx.save();
  ctx.translate(x + u * 0.25, y + u * 0.2);
  ctx.beginPath(); ctx.rect(-u * 0.25, -u * 0.2, w, u * (YUKSEKLIK + 0.3)); ctx.clip();
  klavyeCiz(ctx, u, o.duzen, aktif, o.tema, !!o.hatali);
  const parmak = aktif ? aktif.parmak : 0;
  if (!o.elsiz) {
    elCiz(ctx, u, o.poz, false, parmak, o.tema, !!o.hatali);
    elCiz(ctx, u, o.poz, true, parmak, o.tema, !!o.hatali);
  }
  ctx.restore();
}

/** Canlı yazım sırasında gösterilen klavye; parmak sıradaki tuşa süzülür. */
export function sahneOlustur(kap: HTMLElement, duzen: KlavyeDuzeni) {
  const tuval = document.createElement('canvas');
  tuval.style.cssText = 'display:block;width:100%;max-width:780px;margin:12px auto 0';
  tuval.setAttribute('aria-hidden', 'true');
  tuval.dataset.opSahne = '';
  kap.replaceChildren(tuval);
  requestAnimationFrame(() => document.dispatchEvent(new CustomEvent('op:eller'))); // Eller düğmesi görünsün.
  let ch = '', poz = hedefPoz(duzen, ''), istek = 0;
  function ciz() {
    const w = tuval.clientWidth || 640, dpr = Math.min(2, window.devicePixelRatio || 1);
    const h = w / SAHNE_ORANI;
    if (tuval.width !== Math.round(w * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    const c = tuval.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    sahneCiz(c, 0, 0, w, { duzen, ch, poz, tema: temaSec(), elsiz: !ellerAcik() });
  }
  document.addEventListener('op:eller', () => { if (tuval.isConnected) ciz(); });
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
