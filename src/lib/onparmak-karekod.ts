// QR Code Model 2 (ISO/IEC 18004), yalnız bayt kipi ve L düzeltme düzeyi: ekrandan telefona bağlantı taşımak için.
const EC = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
const BLOK = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];

const hamModul = (s: number) => {
  let n = (16 * s + 128) * s + 64;
  if (s >= 2) {
    const h = Math.floor(s / 7) + 2;
    n -= (25 * h - 10) * h - 55;
    if (s >= 7) n -= 36;
  }
  return Math.floor(n / 8);
};
const carp = (a: number, b: number) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a; }
  return z;
};
function bolen(derece: number) {
  const s = Array<number>(derece).fill(0);
  s[derece - 1] = 1;
  let kok = 1;
  for (let i = 0; i < derece; i++) {
    for (let j = 0; j < derece; j++) { s[j] = carp(s[j], kok); if (j + 1 < derece) s[j] ^= s[j + 1]; }
    kok = carp(kok, 2);
  }
  return s;
}
const kalan = (veri: number[], b: number[]) => veri.reduce((r, x) => {
  const k = x ^ r.shift()!;
  r.push(0);
  b.forEach((c, i) => { r[i] ^= carp(c, k); });
  return r;
}, b.map(() => 0));

/** true = koyu modül. Sığmazsa null. */
export function karekod(metin: string): boolean[][] | null {
  const bayt = [...new TextEncoder().encode(metin)];
  let s = 0, kapasite = 0;
  for (let v = 1; v <= 40; v++) {
    const k = hamModul(v) - EC[v - 1] * BLOK[v - 1];
    if (4 + (v < 10 ? 8 : 16) + 8 * bayt.length <= k * 8) { s = v; kapasite = k; break; }
  }
  if (!s) return null;
  const bit: number[] = [];
  const ekle = (deger: number, n: number) => { for (let i = n - 1; i >= 0; i--) bit.push((deger >>> i) & 1); };
  ekle(4, 4); ekle(bayt.length, s < 10 ? 8 : 16); bayt.forEach((b) => ekle(b, 8));
  ekle(0, Math.min(4, kapasite * 8 - bit.length));
  ekle(0, (8 - (bit.length % 8)) % 8);
  const veri: number[] = [];
  for (let i = 0; i < bit.length; i += 8) veri.push(bit.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  for (let p = 0xec; veri.length < kapasite; p ^= 0xec ^ 0x11) veri.push(p);

  // Bloklara ayır, hata düzeltme ekle, sütun sütun harmanla.
  const blok = BLOK[s - 1], ec = EC[s - 1], ham = hamModul(s);
  const kisa = blok - (ham % blok), kisaBoy = Math.floor(ham / blok), g = bolen(ec);
  const bloklar: number[][] = [];
  for (let i = 0, k = 0; i < blok; i++) {
    const d = veri.slice(k, k + kisaBoy - ec + (i < kisa ? 0 : 1));
    k += d.length;
    const e = kalan(d, g);
    if (i < kisa) d.push(-1);
    bloklar.push([...d, ...e]);
  }
  const sira: number[] = [];
  for (let i = 0; i < bloklar[0].length; i++) for (const b of bloklar) if (b[i] >= 0) sira.push(b[i]);

  const n = s * 4 + 17;
  const m = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const sabit = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const koy = (x: number, y: number, koyu: boolean) => { m[y][x] = koyu; sabit[y][x] = true; };
  for (let i = 0; i < n; i++) { koy(6, i, i % 2 === 0); koy(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const u = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < n && y >= 0 && y < n) koy(x, y, u !== 2 && u !== 4);
    }
  }
  if (s > 1) {
    const adet = Math.floor(s / 7) + 2;
    const adim = s === 32 ? 26 : Math.ceil((s * 4 + 4) / (adet * 2 - 2)) * 2;
    const yer = [6];
    for (let p = n - 7; yer.length < adet; p -= adim) yer.splice(1, 0, p);
    yer.forEach((cx, i) => yer.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === adet - 1) || (i === adet - 1 && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) koy(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
  }
  const bicimYaz = (maske: number) => {
    const d = (1 << 3) | maske; // L = 01
    let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412;
    const al = (i: number) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) koy(8, i, al(i));
    koy(8, 7, al(6)); koy(8, 8, al(7)); koy(7, 8, al(8));
    for (let i = 9; i < 15; i++) koy(14 - i, 8, al(i));
    for (let i = 0; i < 8; i++) koy(n - 1 - i, 8, al(i));
    for (let i = 8; i < 15; i++) koy(8, n - 15 + i, al(i));
    koy(8, n - 8, true);
  };
  bicimYaz(0);
  if (s >= 7) {
    let r = s;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (s << 12) | r;
    for (let i = 0; i < 18; i++) {
      const koyu = ((b >>> i) & 1) === 1, a = n - 11 + (i % 3), c = Math.floor(i / 3);
      koy(a, c, koyu); koy(c, a, koyu);
    }
  }
  // Veriyi sağ alttan zikzak yerleştir, ardından sabit olmayan modülleri maskele (maske 0 her kod için geçerlidir).
  let i = 0;
  for (let sag = n - 1; sag >= 1; sag -= 2) {
    if (sag === 6) sag = 5;
    for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++) {
      const x = sag - j, y = ((sag + 1) & 2) === 0 ? n - 1 - v : v;
      if (!sabit[y][x] && i < sira.length * 8) { m[y][x] = ((sira[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!sabit[y][x] && (x + y) % 2 === 0) m[y][x] = !m[y][x];
  return m;
}

/** Modül başına tam sayı piksel: kesirli küçültme karekodu okunmaz yapar. */
export function karekodCiz(k: HTMLCanvasElement, m: boolean[][]) {
  const kare = 4, n = m.length + 8, c = k.getContext('2d')!;
  k.width = k.height = n * kare;
  k.style.cssText = `width:${n * Math.max(2, Math.floor(420 / n))}px;max-width:100%;height:auto;image-rendering:pixelated`;
  c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height);
  c.fillStyle = '#000';
  m.forEach((satir, y) => satir.forEach((koyu, x) => { if (koyu) c.fillRect((x + 4) * kare, (y + 4) * kare, kare, kare); }));
}
