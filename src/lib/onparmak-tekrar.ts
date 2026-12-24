import tekrar from '../data/onparmak-tekrar.json';

/** Metin başına sorulduğu sınavlar, yeniden eskiye. Veri: `node scripts/klavye-tekrar.mjs`. */
type Yer = [grup: string, no: number];
const KUMELER = tekrar.kumeler as Yer[][];
const KISA_AD: Record<string, string> = {
  'pgm-2025-gys': 'PGM 2025 görevde yükselme',
  'cte-2021-nisan': 'CTE Nisan 2021',
  'cte-2021-mart': 'CTE Mart 2021',
};

export const TEKIL_SINAV_METNI = tekrar.tekilSinavMetni;
export const TEKRAR_EDEN_METIN = KUMELER.length;
export const tekrarKumeleri = () => KUMELER;

export function sinavKisaAd(grup: string): string {
  const [kurum, yil] = grup.split('-');
  return KISA_AD[grup] ?? `${kurum.toLocaleUpperCase('tr-TR')} ${yil}`;
}

const dizin = new Map(KUMELER.flatMap((k) => k.map(([g, n]) => [`${g}:${n}`, k] as const)));

/** Aynı metnin çıktığı öteki sınavlar. */
export function digerSinavlar(grup: string, no: number): Yer[] {
  return (dizin.get(`${grup}:${no}`) ?? []).filter(([g]) => g !== grup);
}

/** "CTE 2026, PGM 2023, CTE 2023 sınavlarında da çıktı" ya da boş metin. */
export function tekrarYazisi(grup: string, no: number): string {
  const l = digerSinavlar(grup, no).map(([g]) => sinavKisaAd(g));
  return l.length ? `${l.join(', ')} ${l.length > 1 ? 'sınavlarında' : 'sınavında'} da çıktı` : '';
}
