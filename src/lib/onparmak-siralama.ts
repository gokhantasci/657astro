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
  /** 'dogrulanmadi': tuş akışı elle yazıma benzemediği için listeye alınmadı. */
  neden?: 'dogrulanmadi' | null;
};
export const DOGRULANMADI = 'Bu deneme elle yazım olarak doğrulanamadığı için sıralamaya alınmadı. Toplu metin ekleme ve otomatik yazım araçları listeye girmez.';

// Betikle üretilen olaylar ve otomasyon tarayıcısı sunucuya bildirilir; bu denemeler listeye alınmaz.
let yapayOlay = false;
if (typeof document !== 'undefined') for (const tur of ['keydown', 'input'])
  document.addEventListener(tur, (e) => { if (!e.isTrusted) yapayOlay = true; }, true);

/** Zaman damgalı yazı kayıtlarından sunucunun doğruladığı tuş akışı. */
export function tusAkisi(kayit: { t: number; v: string }[], duzen: string) {
  let tuslar = '', onceki = '', an = -1;
  const sureler: string[] = [];
  for (const { t, v } of kayit) {
    let ortak = 0;
    while (ortak < onceki.length && ortak < v.length && onceki[ortak] === v[ortak]) ortak++;
    for (const harf of '\b'.repeat(onceki.length - ortak) + v.slice(ortak)) {
      tuslar += harf;
      sureler.push(Math.max(0, Math.round(an < 0 ? 0 : t - an)).toString(36));
      an = t;
    }
    onceki = v;
  }
  return { k: tuslar, d: sureler.join(','), duzen };
}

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
    // Sunucu çok büyük isteği reddeder; on dakikalık akış bu sınırın altındadır.
    const akis = tekrar && new Blob([JSON.stringify({ ...govde, tekrar })]).size < 100_000 ? tekrar : undefined;
    return await gonder('bitir', { ...govde, tekrar: akis, otomasyon: navigator.webdriver || yapayOlay });
  } catch {
    return null;
  }
}
