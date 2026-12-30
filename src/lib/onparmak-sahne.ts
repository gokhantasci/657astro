// Özgün el + klavye çizimi. Canlı yazım, tekrar oynatma ve video aynı çizimi kullanır.
import { yuzenKlavye } from './onparmak-yuzen-klavye';
import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, type KlavyeDuzeni } from './klavye-analiz';

export interface Tema { kagit: string; tus: string; cizgi: string; yazi: string; vurgu: string; vurguAcik: string; el: string; el2: string; kontur: string; dogru: string; yanlis: string; yanlisAcik: string; soluk: string }
export const TEMA_ACIK: Tema = { kagit: '#fbfaf8', tus: '#ffffff', cizgi: '#2e2b29', yazi: '#232120', vurgu: '#a51236', vurguAcik: '#eec3cc', el: 'rgba(212,210,207,.80)', el2: 'rgba(233,231,228,.74)', kontur: '#2e2b29', dogru: '#1d7a52', yanlis: '#c0223f', yanlisAcik: '#ff9db0', soluk: '#9a918a' };
export const TEMA_KOYU: Tema = { kagit: '#000000', tus: '#0c0c0c', cizgi: '#8d8884', yazi: '#eae6e1', vurgu: '#e0506e', vurguAcik: '#57202d', el: 'rgba(84,82,80,.80)', el2: 'rgba(62,60,59,.76)', kontur: '#d9d4ce', dogru: '#79e0ac', yanlis: '#ff8096', yanlisAcik: '#70303c', soluk: '#77706a' };
export const TEMA_NORD: Tema = { kagit: '#2e3440', tus: '#3b4252', cizgi: '#81899b', yazi: '#eceff4', vurgu: '#88c0d0', vurguAcik: '#4c566a', el: 'rgba(129,137,155,.80)', el2: 'rgba(106,114,133,.76)', kontur: '#e5e9f0', dogru: '#a3be8c', yanlis: '#e8848d', yanlisAcik: '#6b3b45', soluk: '#8b94a8' };
export const temaSec = () => ({ dark: TEMA_KOYU, nord: TEMA_NORD } as Record<string, Tema>)[document.documentElement.dataset.theme ?? ''] ?? TEMA_ACIK;

// Tema düğmesine basılınca çizili klavyeler de hemen yenilenir.
let temaIzleniyor = false;
function temayiIzle() {
  if (temaIzleniyor) return;
  temaIzleniyor = true;
  new MutationObserver(() => document.dispatchEvent(new CustomEvent('op:eller'))).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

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

/** Harfi basan parmağın rengi; klavyede olmayan karakterde boş döner. */
export function harfRengi(duzen: KlavyeDuzeni, ch: string): string {
  const tus = tusBul(duzen, ch);
  return tus ? parmakTemasi(temaSec(), tus.parmak).vurgu : '';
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
const AYNA = 13.5;
const sinirla = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Tuşun üstünde kıvrılan parmak. Uzak tuşta orta eklem açılır, uç yastığı tuşun üzerinde kalır. */
function parmakNoktalari(sol: N, sag: N, uc: N, kavis: number) {
  const en = (sag[0] - sol[0]) / 2;
  const x = sol[0] + en, y = (sol[1] + sag[1]) / 2, [tx, ty] = uc;
  const dx = tx - x, dy = ty - y;
  const boy = Math.hypot(dx, dy);
  // Birinci boğum tuşa doğru yükselir, ikinci boğumdan sonra uç aşağı kıvrılır.
  const bukum = sinirla((3.45 - boy) / 1.65, 0, 1) * kavis;
  const yon = Math.atan2(dy, dx) + bukum * 0.95;
  const tx1 = Math.cos(yon), ty1 = Math.sin(yon);
  const nokta = (yan: number, ileri = 0): N => [
    tx + en * (ileri * tx1 - yan * ty1),
    ty + en * (ileri * ty1 + yan * tx1),
  ];
  const aci = Math.atan2(dy, dx) - 0.17 * bukum;
  const kx = x + dx * 0.38 - 0.16 * bukum;
  const ky = y + dy * 0.56 - 0.24 * bukum;
  const eklem = (yan: number, ileri = 0): N => [
    kx - en * yan * Math.sin(aci) + ileri * Math.cos(aci),
    ky + en * yan * Math.cos(aci) + ileri * Math.sin(aci),
  ];
  const d = boy * 0.16;
  const yol = new Path2D();
  yol.moveTo(...sol);
  yol.bezierCurveTo(x - en + dx * 0.05, y + dy * 0.28, ...eklem(-1, -d), ...eklem(-1));
  yol.bezierCurveTo(...eklem(-1, d), ...nokta(-0.88, -boy * 0.45), ...nokta(-0.78));
  yol.bezierCurveTo(...nokta(-0.76, 0.99), ...nokta(0.76, 0.99), ...nokta(0.78));
  yol.bezierCurveTo(...nokta(0.74, -boy * 0.32), ...eklem(0.93, d), ...eklem(0.93));
  yol.bezierCurveTo(...eklem(0.93, -d), x + en + dx * 0.04, y + dy * 0.17, ...sag);
  const kivrim = new Path2D();
  kivrim.moveTo(...eklem(-0.42));
  kivrim.quadraticCurveTo(...eklem(-0.13, 0.06), ...eklem(0.24, 0.01));
  return { yol, kivrim };
}

function elCiz(ctx: CanvasRenderingContext2D, u: number, poz: Poz, sag: boolean, aktif: number, tema: Tema, hatali: boolean) {
  const nolar = sag ? [9, 8, 7, 6] : [1, 2, 3, 4];
  const yerel = (no: number): N => {
    const [x, y] = poz.uclar[no];
    return [sag ? AYNA - x : x, y];
  };
  const uclar = nolar.map(yerel);
  // Parmak hedefleri arasında geçiş yaparken bileği de kesintisiz kaydır.
  let dx = 0, dy = 0;
  uclar.forEach(([x, y], i) => { dx += x - 2.25 - i; dy += y - 2.5; });
  dx = sinirla(dx * 0.29, -0.52, 0.47);
  dy = sinirla(dy * 0.32, -0.48, 0.32);
  ctx.save();
  ctx.translate((sag ? AYNA - dx : dx) * u, dy * u);
  ctx.scale(sag ? -u : u, u);
  // Komşu parmaklar aynı noktada birleşir; elin dışı bileğe doğru genişler.
  const kokler: N[] = [[1.14, 4.26], [1.81, 4.09], [2.6, 3.9], [3.43, 4.06], [4.3, 4.35]];
  const yukseklik = [0.12, -0.02, -0.13, 0.03];
  const kavis = [0.77, 1, 1.09, 0.78];
  const parmaklar = uclar.map(([x, y], i) =>
    parmakNoktalari(kokler[i], kokler[i+1], [x - dx, y - dy + yukseklik[i]], kavis[i]));

  // Başparmağın kısa uç boğumunu, tabandaki geniş yastıktan ayrı hareket ettir.
  const [bx, by] = yerel(sag ? 10 : 5);
  const x = bx - dx * 0.56 - 0.25, y = by - dy * 0.47 + (sag ? 0.32 : 0.06);
  const bas = new Path2D();
  bas.moveTo(4.43, 6.39);
  bas.bezierCurveTo(4.63, 6.07, x - 1.12, y + 0.82, x - 0.8, y + 0.75);
  bas.bezierCurveTo(x - 0.7, y + 0.34, x - 0.38, y - 0.18, x, y - 0.23);
  bas.bezierCurveTo(x + 0.27, y - 0.31, x + 0.44, y - 0.1, x + 0.32, y + 0.22);
  bas.bezierCurveTo(x + 0.13, y + 0.61, x + 0.22, y + 0.91, x + 0.04, y + 1.16);
  const avuc = new Path2D();
  avuc.moveTo(x + 0.04, y + 1.16);
  avuc.bezierCurveTo(x - 0.38, y + 1.74, 5.53, 7.08, 4.86, 7.78);
  avuc.bezierCurveTo(4.58, 8.07, 4.29, 8.45, 4.13, 9.2);
  avuc.lineTo(0.57, 9.2);
  avuc.bezierCurveTo(0.73, 7.89, 1.02, 7.15, 0.99, 6.27);
  avuc.bezierCurveTo(0.96, 5.52, 1.08, 4.84, ...kokler[0]);
  const icKenar = (p: Path2D) => p.bezierCurveTo(4.42, 4.88, 4.28, 5.62, 4.43, 6.39);
  const ic = new Path2D();
  ic.moveTo(...kokler[4]);
  icKenar(ic);
  ic.quadraticCurveTo(4.51, 6.74, 4.44, 7.13);
  // Aynı yöndeki alt yolları tek seferde doldur ki kesişen bölgeler koyulaşmasın.
  const dolgu = new Path2D(avuc);
  for (const kok of kokler.slice(1)) dolgu.lineTo(...kok);
  icKenar(dolgu);
  dolgu.addPath(bas);
  for (const p of parmaklar) dolgu.addPath(p.yol);
  ctx.lineCap = ctx.lineJoin = 'round';
  const kalinlik = Math.max(0.86 / u, 0.043);
  ctx.lineWidth = kalinlik;
  ctx.globalAlpha *= 0.76;
  ctx.fillStyle = sag ? tema.el2 : tema.el;
  ctx.fill(dolgu);
  ctx.strokeStyle = tema.kontur;
  ctx.stroke(avuc);
  ctx.stroke(ic);
  // Parmak aralarındaki kısa kıvrımlar.
  for (let i = 0; i < 3; i++) {
    const [a, b] = kokler[i + 1];
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.quadraticCurveTo(a - 0.04, b + 0.3, a - 0.02, b + [0.82, 0.44, 0.69][i]);
    ctx.lineWidth = kalinlik * 0.86;
    ctx.stroke();
  }
  const vurgu = hatali ? tema.yanlis : tema.vurgu;
  const ciz = (yol: Path2D, secili: boolean) => {
    ctx.lineWidth = secili ? 1.16 * kalinlik : kalinlik;
    ctx.strokeStyle = secili ? vurgu : tema.kontur;
    ctx.stroke(yol);
  };
  ciz(bas, !sag && aktif === 5);
  // Öndeki parmak alttaki çizgiyi örter. Tuşa basan parmak her zaman üsttedir.
  for (let i = 0; i < 4; i++) {
    ctx.save();
    for (const j of [i - 1, i + 1]) {
      if (!parmaklar[j] || (j < i && nolar[j] !== aktif) || nolar[i] === aktif) continue;
      const kes = new Path2D(parmaklar[j].yol);
      kes.rect(-4, -2, 16, 13);
      ctx.clip(kes, 'evenodd');
    }
    ciz(parmaklar[i].yol, nolar[i] === aktif);
    ctx.globalAlpha *= 0.42;
    ctx.lineWidth = kalinlik * 0.6;
    ctx.stroke(parmaklar[i].kivrim);
    ctx.restore();
  }
  ctx.restore();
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

// Her parmağın sabit rengi (sol ve sağ aynı). Koyu temanın mavisizlik kuralı arka plan içindir; vurgu mavi olabilir.
const PARMAK_RENGI: Record<string, [string, string]> = {
  serce: ['#7b3fbf', '#b58cf0'], yuzuk: ['#c2610f', '#f0a054'], orta: ['#1d7a52', '#79e0ac'],
  isaret: ['#1f5fbf', '#6ea8ff'], bas: ['#6f6863', '#a8a19b'],
};
export function parmakTemasi(tema: Tema, parmak: number): Tema {
  const ad = ['', 'serce', 'yuzuk', 'orta', 'isaret', 'bas', 'isaret', 'orta', 'yuzuk', 'serce'][parmak];
  if (!ad) return tema;
  const vurgu = PARMAK_RENGI[ad][tema === TEMA_ACIK ? 0 : 1];
  return { ...tema, vurgu, vurguAcik: vurgu + '55' };
}

export function sahneCiz(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, o: { duzen: KlavyeDuzeni; ch: string; poz: Poz; tema: Tema; hatali?: boolean; elsiz?: boolean; yalnizTus?: boolean }) {
  const u = w / (GENISLIK + 0.5);
  const aktif = o.ch ? tusBul(o.duzen, o.ch) : undefined;
  ctx.save();
  ctx.translate(x + u * 0.25, y + u * 0.2);
  ctx.beginPath(); ctx.rect(-u * 0.25, -u * 0.2, w, u * (YUKSEKLIK + 0.3)); ctx.clip();
  const tema = parmakTemasi(o.tema, aktif?.parmak ?? 0);
  klavyeCiz(ctx, u, o.duzen, aktif, tema, !!o.hatali);
  const parmak = aktif && !o.yalnizTus ? aktif.parmak : 0;
  if (!o.elsiz) {
    elCiz(ctx, u, o.poz, false, parmak, tema, !!o.hatali);
    elCiz(ctx, u, o.poz, true, parmak, tema, !!o.hatali);
  }
  ctx.restore();
}

/** Canlı yazım sırasında gösterilen klavye; parmak sıradaki tuşa süzülür. */
export function sahneOlustur(kap: HTMLElement, duzen: KlavyeDuzeni) {
  const tuval = document.createElement('canvas');
  tuval.style.cssText = 'display:block;width:100%;max-width:min(780px,72vh);margin:12px auto 0';
  tuval.setAttribute('aria-hidden', 'true');
  tuval.dataset.elTuval = '';
  kap.replaceChildren(tuval);
  temayiIzle();
  yuzenKlavye(kap);
  requestAnimationFrame(() => document.dispatchEvent(new CustomEvent('op:eller'))); // Eller düğmesi görünsün.
  let ch = '', poz = hedefPoz(duzen, ''), istek = 0, yalnizTus = false;
  function ciz() {
    const w = tuval.clientWidth || 640, dpr = Math.min(2, window.devicePixelRatio || 1);
    // Eller kapalıyken tuval klavyenin bittiği yerde biter; altında boşluk kalmaz.
    const h = ellerAcik() ? w / SAHNE_ORANI : (w / (GENISLIK + 0.5)) * 5.45;
    if (tuval.width !== Math.round(w * dpr) || tuval.height !== Math.round(h * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    const c = tuval.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    sahneCiz(c, 0, 0, w, { duzen, ch, poz, tema: temaSec(), elsiz: !ellerAcik(), yalnizTus });
  }
  const yeniden = () => { if (tuval.isConnected) ciz(); else document.removeEventListener('op:eller', yeniden); };
  document.addEventListener('op:eller', yeniden);
  function adim() {
    const hedef = hedefPoz(duzen, yalnizTus ? '' : ch);
    const az = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    poz = pozKaydir(poz, hedef, az ? 1 : 0.45);
    ciz();
    const uzak = Object.keys(hedef.uclar).some(k => Math.abs(hedef.uclar[+k][0] - poz.uclar[+k][0]) + Math.abs(hedef.uclar[+k][1] - poz.uclar[+k][1]) > 0.02);
    istek = uzak ? requestAnimationFrame(adim) : 0;
  }
  return {
    goster(yeni: string, parmaksiz = false) {
      ch = yeni;
      yalnizTus = parmaksiz;
      if (!istek) istek = requestAnimationFrame(adim);
    },
  };
}
