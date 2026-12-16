// Instagram haber kartı şablonu (1080×1350), haber sitesi görünümü: gazete künyesi, serif başlık, kırmızı/lacivert palet.
// instagram-paylas.mjs yalnız arkaSvg/kartSvg/temaSec/kapakHazirla'yı çağırır; görünüm değişikliği burada yapılır.
// Tema, haber kimliğinden (sha1 kısaltması) türetilir: haberler arasında rastgele dağılır ama aynı haber
// her derlemede aynı kartı üretir (Instagram'a giden görsel ile sitedeki kart tutarlı kalır).
import { satirlaraBol, sigacakPunto, kirp } from './instagram-yazi-olcu.mjs';

const SANS = 'DejaVu Sans, Arial, Helvetica, sans-serif';
const SERIF = 'DejaVu Serif, Georgia, Times New Roman, serif';
export const W = 1080, H = 1350;
// Kapak görselleri 2:1 ve üzerinde yazı içerir; kırpılmaz. Kapaksız haberde bu alan başlığa ayrılır.
export const KAPAK = { x: 56, y: 162, w: 968, h: 484, r: 4 };
export async function kapakHazirla(sharp, dosya) {
  const maske = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${KAPAK.w}" height="${KAPAK.h}"><rect width="${KAPAK.w}" height="${KAPAK.h}" rx="${KAPAK.r}" fill="#fff"/></svg>`);
  return sharp(dosya).resize(KAPAK.w, KAPAK.h, { fit: 'cover', position: 'attention' }).composite([{ input: maske, blend: 'dest-in' }]).png().toBuffer();
}

// panel hikâye/gönderi kartları; ikinci rozet ve vurgulu tutarlar (ikinciUstu üzerindeki yazı). zemin1 üst, zemin2 alt; vurgu etiket/çizgi/düğme; vurguUstu vurgunun üstündeki yazı; yazi başlık; soluk açıklama; cizgi ince ayraçlar.
export const TEMALAR = [
  { ad: 'gazete-krem', zemin1: '#f7f3ea', zemin2: '#efe9da', vurgu: '#c8102e', vurguUstu: '#ffffff', yazi: '#111111', soluk: '#4f4f4f', cizgi: '#111111', panel: '#ffffff', ikinci: '#111111', ikinciUstu: '#ffffff' },
  { ad: 'haber-beyaz', zemin1: '#ffffff', zemin2: '#eef1f5', vurgu: '#c8102e', vurguUstu: '#ffffff', yazi: '#0d1b2e', soluk: '#4a5568', cizgi: '#0d1b2e', panel: '#ffffff', ikinci: '#0d1b2e', ikinciUstu: '#ffffff' },
  { ad: 'lacivert-haber', zemin1: '#0b1a2f', zemin2: '#12294a', vurgu: '#e63946', vurguUstu: '#ffffff', yazi: '#ffffff', soluk: '#b8c4d8', cizgi: '#ffffff', panel: '#1b3558', ikinci: '#ffd23f', ikinciUstu: '#0b1a2f' },
  { ad: 'koyu-gazete', zemin1: '#121212', zemin2: '#1e1e1e', vurgu: '#d62828', vurguUstu: '#ffffff', yazi: '#ffffff', soluk: '#b9b9b9', cizgi: '#ffffff', panel: '#2a2a2a', ikinci: '#ffd23f', ikinciUstu: '#111111' },
  { ad: 'mavi-bulten', zemin1: '#0a3d91', zemin2: '#0a2c6b', vurgu: '#ffd23f', vurguUstu: '#0b1a2f', yazi: '#ffffff', soluk: '#c6d4f0', cizgi: '#ffffff', panel: '#1456b8', ikinci: '#ffffff', ikinciUstu: '#0a3d91' },
  { ad: 'son-dakika-kirmizi', zemin1: '#b30f22', zemin2: '#85091a', vurgu: '#ffffff', vurguUstu: '#b30f22', yazi: '#ffffff', soluk: '#f6cdd2', cizgi: '#ffffff', panel: '#9c0c1e', ikinci: '#ffffff', ikinciUstu: '#b30f22' },
  { ad: 'zumrut-bulten', zemin1: '#062c22', zemin2: '#0b3d30', vurgu: '#fbbf24', vurguUstu: '#062c22', yazi: '#ffffff', soluk: '#b7dfd2', cizgi: '#ffffff', panel: '#114b3c', ikinci: '#fbbf24', ikinciUstu: '#062c22' },
  { ad: 'petrol-gece', zemin1: '#0a2533', zemin2: '#10384c', vurgu: '#f59e0b', vurguUstu: '#0a2533', yazi: '#ffffff', soluk: '#b9d4e3', cizgi: '#ffffff', panel: '#174860', ikinci: '#fbbf24', ikinciUstu: '#0a2533' },
  { ad: 'bordo-manset', zemin1: '#4a0b1b', zemin2: '#681127', vurgu: '#ffd23f', vurguUstu: '#4a0b1b', yazi: '#ffffff', soluk: '#f0c5d0', cizgi: '#ffffff', panel: '#791730', ikinci: '#ffd23f', ikinciUstu: '#4a0b1b' },
  { ad: 'antrasit-kehribar', zemin1: '#1b2028', zemin2: '#272e3a', vurgu: '#f59e0b', vurguUstu: '#1b2028', yazi: '#ffffff', soluk: '#c6cdd8', cizgi: '#ffffff', panel: '#313a48', ikinci: '#f59e0b', ikinciUstu: '#1b2028' },
  { ad: 'kum-acik', zemin1: '#f4efe6', zemin2: '#e7dfd1', vurgu: '#172d4b', vurguUstu: '#ffffff', yazi: '#141c27', soluk: '#4b5563', cizgi: '#172d4b', panel: '#ffffff', ikinci: '#172d4b', ikinciUstu: '#ffffff' },
  { ad: 'buz-mavi', zemin1: '#eef4fb', zemin2: '#dde8f6', vurgu: '#0f3a7d', vurguUstu: '#ffffff', yazi: '#0d1b2e', soluk: '#475569', cizgi: '#0f3a7d', panel: '#ffffff', ikinci: '#0f3a7d', ikinciUstu: '#ffffff' },
];

export function temaSec(id, zorla) {
  if (Number.isInteger(zorla) && TEMALAR[zorla]) return TEMALAR[zorla];
  const sayi = parseInt(String(id).slice(0, 8), 16);
  return TEMALAR[(Number.isFinite(sayi) ? sayi : 0) % TEMALAR.length];
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarihUzun = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${AYLAR[m - 1]} ${y}`; };

// DejaVu için ihtiyatlı genişlik tahmini (yedek fontlar daha dar çıkar, taşma olmaz).
const gw = (c, p, kalin) => p * (/[A-ZÇĞİÖŞÜ]/.test(c) ? (kalin ? 0.82 : 0.72) : /[0-9]/.test(c) ? (kalin ? 0.72 : 0.64) : /[ıilIjtf.,:;()'\- ]/.test(c) ? (kalin ? 0.4 : 0.34) : /[mwMW]/.test(c) ? (kalin ? 1.0 : 0.9) : (kalin ? 0.68 : 0.58));
function sar(metin, genislik, punto, kalin, enFazla) {
  // Kalın metin serif başlıktır: fontun gerçek harf genişlikleriyle kırılır.
  if (kalin) return kirp(satirlaraBol(metin, genislik, punto), enFazla || Infinity, genislik, punto);
  const out = []; let satir = '', w = 0;
  for (const k of String(metin).split(/\s+/).filter(Boolean)) {
    const kw = [...k].reduce((a, c) => a + gw(c, punto, kalin), 0), b = satir ? gw(' ', punto, kalin) : 0;
    if (satir && w + b + kw > genislik) { out.push(satir); satir = k; w = kw; } else { satir = satir ? satir + ' ' + k : k; w += b + kw; }
  }
  if (satir) out.push(satir);
  if (enFazla && out.length > enFazla) {
    const kes = out.slice(0, enFazla);
    kes[enFazla - 1] = kes[enFazla - 1].replace(/[\s.,;:]*\S*$/, '') + '…';
    return kes;
  }
  return out;
}

const yazi = (x, y, s, boy, renk, agirlik = 400, ek = '', font = SANS) => `<text x="${x}" y="${y}" font-family="${font}" font-size="${boy}" font-weight="${agirlik}" fill="${renk}" ${ek}>${esc(s)}</text>`;

function kategoriEtiketi(kategori) {
  const k = (Array.isArray(kategori) ? kategori : []).find(x => x && x !== 'Haberler');
  return String(k || 'Haber').toLocaleUpperCase('tr-TR');
}

// Zemin: düz renkten hafif geçiş. Kapak bu katmanın üstüne yerleştirilir.
export function arkaSvg(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.zemin1}"/><stop offset="1" stop-color="${t.zemin2}"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#z)"/>
</svg>`;
}

// Ön katman: künye, etiket, başlık, açıklama, alt bilgi. Arka plan saydamdır.
export function kartSvg(h, kapakVar, t) {
  const kategori = kategoriEtiketi(h.kategori);
  const etW = Math.round(kategori.length * 23 + 54);
  const GEN = 968;
  const beyazVurgu = t.vurgu === '#ffffff';
  // Künye (masthead): 657 kutusu + alan adı, sağda tarih; altında ince çizgi ve kalın vurgu parçası.
  const kunye = `
<rect x="56" y="46" width="118" height="68" fill="${beyazVurgu ? '#ffffff' : '#c8102e'}"/>
${yazi(115, 96, '657', 42, beyazVurgu ? '#b30f22' : '#ffffff', 700, 'text-anchor="middle"')}
${yazi(190, 97, '.com.tr', 42, t.yazi, 700)}
${yazi(1024, 94, tarihUzun(h.date), 30, t.soluk, 400, 'text-anchor="end"')}
<rect x="56" y="130" width="${GEN}" height="2" fill="${t.cizgi}" opacity=".35"/>
<rect x="56" y="128" width="190" height="6" fill="${t.vurgu}"/>`;

  let govde;
  if (kapakVar) {
    let boy = sigacakPunto(h.title, GEN, 58), s = sar(h.title, GEN, boy, true);
    for (const b of [54, 50, 46]) { if (s.length <= 4) break; boy = Math.min(boy, b); s = sar(h.title, GEN, b, true); }
    s = sar(h.title, GEN, boy, true, 4);
    const adim = Math.round(boy * 1.24), y0 = 770, son = y0 + (s.length - 1) * adim;
    const acik = sar(h.description || '', GEN, 32, false, 2), ay = son + 62;
    govde = `
<rect x="${KAPAK.x}" y="${KAPAK.y + KAPAK.h}" width="${etW}" height="54" fill="${t.vurgu}"/>
${yazi(KAPAK.x + etW / 2, KAPAK.y + KAPAK.h + 37, kategori, 26, t.vurguUstu, 700, 'text-anchor="middle" letter-spacing="2"')}
${s.map((x, i) => yazi(56, y0 + i * adim, x, boy, t.yazi, 700, '', SERIF)).join('\n')}
${acik.map((x, i) => yazi(56, ay + i * 44, x, 32, t.soluk, 400)).join('\n')}`;
  } else {
    let boy = sigacakPunto(h.title, GEN, 84), s = sar(h.title, GEN, boy, true);
    for (const b of [76, 68, 62, 56, 52]) { if (s.length <= 5) break; boy = Math.min(boy, b); s = sar(h.title, GEN, b, true); }
    s = sar(h.title, GEN, boy, true, 6);
    const adim = Math.round(boy * 1.22), y0 = 300, son = y0 + (s.length - 1) * adim;
    const acik = sar(h.description || '', GEN, 34, false, 3), ay = son + 100;
    govde = `
<rect x="56" y="178" width="${etW}" height="54" fill="${t.vurgu}"/>
${yazi(56 + etW / 2, 215, kategori, 26, t.vurguUstu, 700, 'text-anchor="middle" letter-spacing="2"')}
${s.map((x, i) => yazi(56, y0 + i * adim, x, boy, t.yazi, 700, '', SERIF)).join('\n')}
<rect x="56" y="${son + 36}" width="120" height="8" fill="${t.vurgu}"/>
${acik.map((x, i) => yazi(56, ay + i * 46, x, 34, t.soluk, 400)).join('\n')}`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${kapakVar ? `<rect x="${KAPAK.x}" y="${KAPAK.y}" width="${KAPAK.w}" height="${KAPAK.h}" rx="${KAPAK.r}" fill="none" stroke="${t.cizgi}" stroke-opacity=".25" stroke-width="2"/>` : ''}
${kunye}
${govde}
<rect x="56" y="1204" width="${GEN}" height="2" fill="${t.cizgi}" opacity=".35"/>
${yazi(56, 1258, 'HABERİN TAMAMI İÇİN', 24, t.soluk, 700, 'letter-spacing="3"')}
${yazi(56, 1306, '657.com.tr', 42, t.yazi, 700)}
<rect x="940" y="1226" width="84" height="84" fill="${t.vurgu}"/>
<path d="M962 1268 H1002 M986 1250 L1004 1268 L986 1286" fill="none" stroke="${t.vurguUstu}" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter"/>
<rect y="${H - 14}" width="${W}" height="14" fill="${t.vurgu}"/>
</svg>`;
}
