// Haftanın sınavı: aynı unvandaki herkese aynı hafta içinde aynı sorular gelir. Sunucu gerekmez; sorular hafta
// numarasından türeyen sabit bir sırayla seçilir. Hafta pazartesi 00.00'da (Türkiye saati) değişir.

export interface SinavHaftasi {
  /** ISO 8601 hafta numarası ve yılı. */
  no: number;
  yil: number;
  /** Sıradaki haftanın başlangıcı. */
  bitis: Date;
}

const GUN = 86_400_000;
const TR = 3 * 3_600_000;

export function sinavHaftasi(an: Date = new Date()): SinavHaftasi {
  // Türkiye saatindeki gün, UTC alanlarında tutulur.
  const yerel = new Date(an.getTime() + TR);
  const gun = Date.UTC(yerel.getUTCFullYear(), yerel.getUTCMonth(), yerel.getUTCDate());
  const pazartesi = gun - ((yerel.getUTCDay() + 6) % 7) * GUN;
  const yil = new Date(pazartesi + 3 * GUN).getUTCFullYear();
  const dortOcak = Date.UTC(yil, 0, 4);
  const ilkPazartesi = dortOcak - ((new Date(dortOcak).getUTCDay() + 6) % 7) * GUN;
  return { no: Math.round((pazartesi - ilkPazartesi) / (7 * GUN)) + 1, yil, bitis: new Date(pazartesi + 7 * GUN - TR) };
}

/** Son `adet` hafta, eskiden yeniye; içinde bulunulan hafta sonuncudur. */
export const sonHaftalar = (adet: number, an: Date = new Date()): SinavHaftasi[] =>
  Array.from({ length: adet }, (_, i) => sinavHaftasi(new Date(an.getTime() - (adet - 1 - i) * 7 * GUN)));

export const haftaSinavAdi = (unvan: string, h: SinavHaftasi) => `${unvan}, ${h.yil} yılı ${h.no}. hafta sınavı`;

/** Metinden türeyen sabit rastgele sayı dizisi: aynı metin her cihazda aynı soruları seçer. */
export function tohumluRastgele(tohum: string): () => number {
  let a = 2166136261;
  for (let i = 0; i < tohum.length; i++) a = Math.imul(a ^ tohum.charCodeAt(i), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** "3 gün 4 saat", "5 saat 12 dakika", "12 dakika". */
export function kalanSure(ms: number): string {
  const dk = Math.max(0, Math.ceil(ms / 60_000));
  const g = Math.floor(dk / 1440);
  const s = Math.floor((dk % 1440) / 60);
  const d = dk % 60;
  return g ? `${g} gün${s ? ` ${s} saat` : ''}` : s ? `${s} saat${d ? ` ${d} dakika` : ''}` : `${d} dakika`;
}
