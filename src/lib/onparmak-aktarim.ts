// Denemenin tekrarını telefona taşır: tuş zamanları bağlantının # bölümünde gider, sunucuya hiç gönderilmez.
import { ozetle, REELS_BASLANGIC, type Kare, type Tekrar } from './onparmak-tekrar-video';

export const PAYLAS_ADRESI = 'https://onparmak.657.com.tr/paylas/';

export const akit = async (veri: Uint8Array<ArrayBuffer>, donustur: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([veri]).stream().pipeThrough(donustur)).arrayBuffer());

// Karekod seyrek kalsın diye her işlem iki karakterdir: yazılan harf (ya da silme) ve öncesindeki bekleme.
const SILME = '\b';
const BIRIM = 30; // ms
const BOSLUK_KODU = 35; // bekleme 0..90 birim, yazdırılabilir karakter olarak

export async function paketle(d: Tekrar): Promise<string> {
  let metin = '', an = 0, enUzun = 0, islemler = '', beklemeler = '';
  const o = ozetle(d);
  // Telefonda 30 saniyelik Reels hazırlanır: ilk bölümün vuruşları ve tüm denemenin özeti yeter.
  for (const k of d.kayit) {
    if (k.t > REELS_BASLANGIC) break;
    let ortak = 0;
    while (ortak < metin.length && metin[ortak] === k.v[ortak]) ortak++;
    const yeni = SILME.repeat(metin.length - ortak) + k.v.slice(ortak);
    const ara = Math.max(0, Math.min(90, Math.round((k.t - an) / BIRIM)));
    for (let n = 0; n < yeni.length; n++) beklemeler += String.fromCharCode(BOSLUK_KODU + (n ? 0 : ara));
    islemler += yeni;
    an += ara * BIRIM; metin = k.v; enUzun = Math.max(enUzun, k.v.length);
  }
  // Videoda yazılanın birkaç satır ilerisi görünür; metnin kalanı taşınmaz.
  const json = JSON.stringify([d.duzen, d.wpm, d.dogruluk, d.hedef.slice(0, enUzun + 60), islemler, beklemeler, [Math.round(o.sure), o.karakter, o.dogruKelime, o.yanlisKelime, o.egri, d.net ?? null, d.gun ? [d.gun.sira, d.gun.toplam] : null], document.documentElement.dataset.theme ?? null]);
  const ham = await akit(new TextEncoder().encode(json), new CompressionStream('deflate-raw'));
  return btoa(Array.from(ham, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function paketiAc(paket: string): Promise<Tekrar | null> {
  try {
    if (paket.length > 8000) return null;
    const ham = Uint8Array.from(atob(paket.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const acik = await akit(ham, new DecompressionStream('deflate-raw'));
    if (acik.length > 200_000) return null;
    const [duzen, wpm, dogruluk, hedef, islemler, beklemeler, o, tema] = JSON.parse(new TextDecoder().decode(acik));
    if (!['f', 'q', 'e'].includes(duzen) || typeof hedef !== 'string' || typeof islemler !== 'string' || typeof beklemeler !== 'string' || islemler.length > 8000) return null;
    let metin = '', an = 0;
    const kayit: Kare[] = [...islemler].map((h, n) => {
      an += Math.max(0, (beklemeler.charCodeAt(n) || BOSLUK_KODU) - BOSLUK_KODU) * BIRIM;
      metin = h === SILME ? metin.slice(0, -1) : metin + h;
      return { t: an, v: metin };
    });
    if (kayit.length < 2 || an > 600_000 || !Array.isArray(o) || !Array.isArray(o[4]) || o[4].length < 2 || o[4].length > 200) return null;
    const sayi = (x: unknown, tavan: number) => Math.max(0, Math.min(tavan, Math.round(Number(x) || 0)));
    const ozet = { sure: sayi(o[0], 3_600_000), karakter: sayi(o[1], 100_000), dogruKelime: sayi(o[2], 20_000), yanlisKelime: sayi(o[3], 20_000), egri: o[4].map((x: unknown) => sayi(x, 5000)) };
    return { kayit, hedef, duzen, wpm: sayi(wpm, 999), dogruluk: dogruluk === null ? null : sayi(dogruluk, 100), ozet, ...(typeof o[5] === 'number' ? { net: sayi(o[5], 999) } : {}), ...(Array.isArray(o[6]) ? { gun: { sira: sayi(o[6][0], 1e6), toplam: sayi(o[6][1], 1e6) } } : {}), ...(['light', 'dark', 'nord'].includes(tema) ? { tema } : {}) };
  } catch {
    return null;
  }
}
