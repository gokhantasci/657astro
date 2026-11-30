// On Parmak Klavye Sınavı alternatif metin çalışma yöntemleri için saf yardımcı fonksiyonlar.

export type CalismaYontemi =
  | 'standart'
  | 'tamamla'
  | 'blok'
  | 'zor'
  | 'hatasiz'
  | 'dikte';

export interface MetinGrupOzet {
  id: string;
  ogeler: { ad: string; t: number; k: number }[];
}

/** Seçilen ham metni 15 kelimelik odak bloklarına ayırır (Parça Parça Odak modu). */
export function bloklaraBol(metin: string, blokKelimeSayisi = 15): string[] {
  const kelimeler = metin.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!kelimeler.length) return [];
  const adim = Math.max(5, blokKelimeSayisi);
  const bloklar: string[] = [];
  for (let i = 0; i < kelimeler.length; i += adim) {
    bloklar.push(kelimeler.slice(i, i + adim).join(' '));
  }
  return bloklar;
}

/**
 * Seçili sınav metnindeki uzun (>= 8 harf) veya özel Türkçe harfli (ğ, ç, ş, ö, ü, j, f)
 * kelimeleri ayıklayarak hedefli hız kampı metni oluşturur.
 */
export function zorKelimelerCikar(metin: string, hedefAdet = 90): string {
  const kelimeler = metin
    .toLocaleLowerCase('tr-TR')
    .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  if (!kelimeler.length) return metin;

  const puanla = (w: string): number => {
    const ozel = (w.match(/[ğçşöüjf]/g) ?? []).length;
    return w.length * 2 + ozel * 5 + (w.length >= 10 ? 8 : 0);
  };

  const adaylar = [...new Set(kelimeler)]
    .map((w) => ({ w, p: puanla(w) }))
    .sort((a, b) => b.p - a.p || b.w.length - a.w.length);

  const havuz = adaylar.slice(0, Math.min(24, adaylar.length)).map((x) => x.w);
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(havuz[(i * 5) % havuz.length]);
  }
  return sonuc.join(' ');
}

/** Hedef DBK (dakika başına kelime) temposuna göre şu an ulaşılması gereken kelime indeksi. */
export function tempoHedefKelimeIdx(gecenMs: number, hedefDbk: number, toplamKelime: number): number {
  if (hedefDbk <= 0 || gecenMs <= 0 || toplamKelime <= 0) return -1;
  const idx = Math.floor((gecenMs / 60000) * hedefDbk);
  return Math.min(toplamKelime - 1, Math.max(0, idx));
}

/**
 * URL `?id=...` parametresini grup ID + 0-tabanlı metin indeksine çözer.
 * Örn: "zabit-katibi-2022-19" -> pgm-2022 / 18; "cte-2026-5" -> cte-2026 / 4; "hsk-2022-3" -> hsk-2022 / 2
 */
export function metinIdCoz(
  rawId: string | null,
  gruplar: MetinGrupOzet[]
): { grupId: string; idx: number } | null {
  if (!rawId) return null;
  const temiz = rawId.trim().toLocaleLowerCase('tr-TR');
  const dogrudan = temiz.match(/^([a-z0-9-]+?)-(\d+)$/);
  if (dogrudan) {
    const [, onEk, noStr] = dogrudan;
    const adayIdx = Math.max(0, Number(noStr) - 1);
    const exact = gruplar.find((g) => g.id === onEk);
    if (exact) {
      return { grupId: exact.id, idx: Math.min(adayIdx, Math.max(0, exact.ogeler.length - 1)) };
    }
    // Alias: zabit-katibi-YYYY -> pgm-YYYY
    const katipM = onEk.match(/^zabit-katibi-(\d{4})$/);
    if (katipM) {
      const hedef = `pgm-${katipM[1]}`;
      const g = gruplar.find((x) => x.id === hedef);
      if (g) return { grupId: g.id, idx: Math.min(adayIdx, Math.max(0, g.ogeler.length - 1)) };
    }
    const cteM = onEk.match(/^(?:cte|infaz)-(\d{4})$/);
    if (cteM) {
      const hedef = `cte-${cteM[1]}`;
      const g = gruplar.find((x) => x.id.startsWith(hedef));
      if (g) return { grupId: g.id, idx: Math.min(adayIdx, Math.max(0, g.ogeler.length - 1)) };
    }
  }
  return null;
}
