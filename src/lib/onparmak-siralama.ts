import { klavyeKimligi, KLAVYE_SERVIS } from './klavye-kimlik';

/**
 * Normal süreli çalışmayı, kendi süre kategorisinin metin sıralamasına kendiliğinden işler.
 * Çalışma başlarken sunucuda deneme açılır (süreyi sunucu tutar), bitince yazılan gönderilir
 * ve puanı sunucu hesaplar. Kullanıcının ayrıca bir şey yapması gerekmez.
 */
export const SIRALAMA_SURELERI = [30, 60, 120, 180, 240, 300, 600];
export const sureAdi = (sn: number) => (sn < 60 ? `${sn} saniye` : `${sn / 60} dakika`);
/** Sayfada seçili süre; sıralama listeleri bu kategoriyi gösterir. */
export function siralamaSuresiniSec(sn: number) {
  if (!SIRALAMA_SURELERI.includes(sn) || document.documentElement.dataset.siralamaSure === String(sn)) return;
  document.documentElement.dataset.siralamaSure = String(sn);
  document.dispatchEvent(new CustomEvent('op:siralama-sure', { detail: sn }));
}

export type SiralamaDenemesi = {
  idx: number;
  sure: number;
  /** Sunucu yanıtının geldiği an; sunucudaki başlangıç bundan önce olamaz. */
  acildi: Promise<{ id: string; alindi: number; tekrar: boolean } | null>;
};

export type SiralamaSonucu = {
  dogru: number;
  yanlis: number;
  listede: boolean;
  ad: string;
  /** Bu denemenin son 24 saatteki yeri; eski sunucu göndermez. */
  gunSira?: { sira: number; toplam: number } | null;
  /** Aynı süreyi son 24 saatte deneyen herkes; ortalama dakikada doğru kelime. */
  genel?: { sira: number | null; toplam: number; ortalama: number } | null;
  ilk10: { donem: 'gun' | 'hafta' | 'ay' | 'tum'; sira: number }[];
};

async function gonder(yol: string, veri: object) {
  const yanit = await fetch(`${KLAVYE_SERVIS}/yaris/${yol}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kimlik: klavyeKimligi(), ...veri }),
  });
  if (!yanit.ok) throw new Error(String(yanit.status));
  return yanit.json();
}

export function siralamaDenemesiAc(idx: number, sure: number): SiralamaDenemesi {
  return {
    idx,
    sure,
    acildi: gonder('basla', { metinIdx: idx, sure }).then(
      (y: { id: string; tekrar?: boolean }) => ({ id: y.id, alindi: performance.now(), tekrar: y.tekrar === true }),
      () => null,
    ),
  };
}

export async function siralamaDenemesiGonder(
  deneme: SiralamaDenemesi,
  yazilan: string,
  gecenSn: number,
  /** Metin birden çok kez yazıldıysa yalnız ilk tur. */
  ilkTur?: string,
  tekrar?: { k: string; d: string; duzen: string },
): Promise<SiralamaSonucu | null> {
  const acik = await deneme.acildi;
  if (!acik) return null;
  // Süre dolunca gönderirken sunucu 177 saniyeden kısa süreyi reddeder; yavaş bağlantıda kısa bir süre beklenir.
  if (gecenSn >= deneme.sure) {
    const kalan = acik.alindi + (deneme.sure - 3) * 1000 - performance.now();
    if (kalan > 0) await new Promise((r) => setTimeout(r, kalan));
  }
  try {
    const govde = { id: acik.id, yazilan: acik.tekrar ? yazilan : ilkTur ?? yazilan, sure: gecenSn };
    // Sunucu 16 KB üstünü reddeder; sığmayan akış gönderilmez, puan yine işlenir.
    const akis = tekrar && new Blob([JSON.stringify({ ...govde, tekrar })]).size < 15000 ? tekrar : undefined;
    return await gonder('bitir', { ...govde, tekrar: akis });
  } catch {
    return null;
  }
}
