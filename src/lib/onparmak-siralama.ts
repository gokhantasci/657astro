import { klavyeKimligi, KLAVYE_SERVIS } from './klavye-kimlik';

/**
 * Normal 3 dakikalık çalışmayı metin sıralamasına kendiliğinden işler.
 * Çalışma başlarken sunucuda deneme açılır (süreyi sunucu tutar), bitince yazılan gönderilir
 * ve puanı sunucu hesaplar. Kullanıcının ayrıca bir şey yapması gerekmez.
 */
export const SIRALAMA_SURESI = 180;

export type SiralamaDenemesi = {
  idx: number;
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

export function siralamaDenemesiAc(idx: number): SiralamaDenemesi {
  return {
    idx,
    acildi: gonder('basla', { metinIdx: idx }).then(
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
  if (gecenSn >= SIRALAMA_SURESI) {
    const kalan = acik.alindi + (SIRALAMA_SURESI - 3) * 1000 - performance.now();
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
