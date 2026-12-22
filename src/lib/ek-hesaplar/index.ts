import { SGK_SOSYAL_HESAPLARI } from './sgk-sosyal.ts';
import { VERGI_ARAC_FINANS_HESAPLARI } from './vergi-arac-finans.ts';
import { KAMU_EGITIM_TATIL_HESAPLARI } from './kamu-egitim-tatil.ts';
import { HUKUK_EK_HESAPLARI } from './hukuk-ek.ts';
import type { EkHesapTanim } from './turler.ts';

export type { EkHesapTanim, EkAlan, EkSonuc } from './turler.ts';

export const EK_HESAPLAR: EkHesapTanim[] = [
  ...SGK_SOSYAL_HESAPLARI,
  ...VERGI_ARAC_FINANS_HESAPLARI,
  ...KAMU_EGITIM_TATIL_HESAPLARI,
  ...HUKUK_EK_HESAPLARI,
];

const MAP = new Map<string, EkHesapTanim>(EK_HESAPLAR.map(x => [x.id, x]));

export const ekHesapBul = (id: string): EkHesapTanim | undefined => MAP.get(id);
