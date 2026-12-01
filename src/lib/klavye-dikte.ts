export type DikteTempoModu = 'otomatik' | '20' | '30' | '40' | '55' | '70';

export interface DikteAyar {
  tempo: DikteTempoModu;
  sesHizi: number;
}

export const DIKTE_AYAR_KEY = '657:onparmak:dikte-ayar';
const GECERLI_TEMPOLAR: readonly DikteTempoModu[] = ['otomatik', '20', '30', '40', '55', '70'];
const VARSAYILAN_DIKTE: DikteAyar = { tempo: 'otomatik', sesHizi: 0.85 };

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function dikteAyarOku(storage?: Pick<Storage, 'getItem'> | null): DikteAyar {
  if (!storage) return { ...VARSAYILAN_DIKTE };
  try {
    const raw = JSON.parse(storage.getItem(DIKTE_AYAR_KEY) || 'null') as { tempo?: unknown; sesHizi?: unknown } | null;
    if (!raw || typeof raw !== 'object') return { ...VARSAYILAN_DIKTE };
    const tempo = GECERLI_TEMPOLAR.includes(raw.tempo as DikteTempoModu)
      ? (raw.tempo as DikteTempoModu)
      : VARSAYILAN_DIKTE.tempo;
    const hizNum = Number(raw.sesHizi);
    const sesHizi = Number.isFinite(hizNum) && hizNum > 0 ? clamp(hizNum, 0.5, 1.5) : VARSAYILAN_DIKTE.sesHizi;
    return { tempo, sesHizi };
  } catch {
    return { ...VARSAYILAN_DIKTE };
  }
}

export function dikteAyarKaydet(storage: Pick<Storage, 'setItem'> | null | undefined, ayar: DikteAyar): void {
  if (!storage) return;
  try {
    storage.setItem(DIKTE_AYAR_KEY, JSON.stringify(ayar));
  } catch {
    /* özel gezinti */
  }
}

export function dikteSonrakiParca(
  kelimeler: readonly string[],
  baslangicIdx: number,
  hedefDbk: number
): { metin: string; sonrakiIdx: number; kelimeAdedi: number } {
  const start = Math.max(0, baslangicIdx);
  if (start >= kelimeler.length) {
    return { metin: '', sonrakiIdx: kelimeler.length, kelimeAdedi: 0 };
  }
  const hedefAdet = hedefDbk <= 30 ? 2 : hedefDbk <= 55 ? 3 : 4;
  const parca: string[] = [];
  let idx = start;
  while (idx < kelimeler.length && parca.length < hedefAdet) {
    const k = kelimeler[idx];
    parca.push(k);
    idx++;
    if (parca.length >= 2 && /[.,;:?!]$/.test(k)) {
      break;
    }
  }
  return {
    metin: parca.join(' '),
    sonrakiIdx: idx,
    kelimeAdedi: parca.length,
  };
}

export function hesaplaDikteTempo(
  ayar: DikteAyar,
  canliDks: number
): {
  hedefDbk: number;
  sesHizi: number;
  parcaArasiMs: (kelimeAdedi: number) => number;
} {
  const hedefDbk =
    ayar.tempo === 'otomatik'
      ? canliDks >= 5
        ? clamp(Math.round(canliDks * 1.05), 18, 85)
        : 28
      : Number(ayar.tempo) || 30;

  const sesHizi =
    ayar.tempo === 'otomatik'
      ? clamp(
          Number((ayar.sesHizi * (hedefDbk < 30 ? 0.94 : hedefDbk > 55 ? 1.06 : 1)).toFixed(2)),
          0.6,
          1.2
        )
      : clamp(ayar.sesHizi, 0.5, 1.5);

  const parcaArasiMs = (kelimeAdedi: number) =>
    Math.round(clamp((Math.max(1, kelimeAdedi) / hedefDbk) * 60_000, 600, 9000));

  return { hedefDbk, sesHizi, parcaArasiMs };
}

export function dikteIlerleyebilirMi(
  yazilanKelimeSayisi: number,
  dikteOkunanIdx: number,
  tempo: DikteTempoModu
): boolean {
  if (tempo === 'otomatik') {
    return dikteOkunanIdx === 0 || yazilanKelimeSayisi >= dikteOkunanIdx - 1;
  }
  return dikteOkunanIdx - yazilanKelimeSayisi < 5;
}
