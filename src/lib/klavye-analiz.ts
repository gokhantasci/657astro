export type KlavyeDuzeni = 'f' | 'q' | 'e';

export const E_KLAVYE_BILGI = {
  standart: 'TSE TS 13771 (E Klavye)',
  ozet: 'Boğaziçi Üni. Prof. Dr. Mahmut Ekşioğlu liderliğinde geliştirilen, 2017’de TSE TS 13771 koduyla tescillenen bilimsel Türkçe klavyedir. Tüm sesli harfler sol elde (orta sıra: E, A, İ, I), en sık kullanılan sessiz harfler sağ el orta sıradadır (Ğ, L, N, R, D, V).',
  uyari: 'Resmî TSE TS 13771 düzeni (Üst: Q J Ü O F C T M K B S P · Orta: E A İ I G Ğ L N R D V · Alt: X W Ö U H Z Ç Y Ş).',
} as const;

export interface TusTanim {
  ch: string;
  label?: string;
  parmak: number;
  genis?: boolean;
}

export interface TusVurusu {
  key: string;
  dtMs: number;
  sn: number;
  beklenen?: string;
  dogru?: boolean;
}

export interface ZamanOrnegi {
  sn: number;
  netDbk: number;
  hamDbk: number;
  hata: number;
}

export interface TusIstatistik {
  tus: string;
  etiket: string;
  vurus: number;
  toplamMs: number;
  ortMs: number;
}

export interface ParmakIstatistik {
  parmak: number;
  ad: string;
  kisaAd: string;
  el: 'sol' | 'basparmak' | 'sag';
  vurus: number;
  toplamMs: number;
  ortMs: number;
  harfler: string[];
}

export interface GecisGrubuIstatistik {
  adet: number;
  toplamMs: number;
  ortMs: number;
}

export interface IkiliOrnek {
  cift: string;
  ortMs: number;
  adet: number;
  tur: 'ayniParmak' | 'ayniEl' | 'elDegisimi';
}

export interface KlavyeAnalizSonucu {
  duzen: KlavyeDuzeni;
  toplamOlculenVurus: number;
  minMs: number;
  maxMs: number;
  tuslar: Record<string, TusIstatistik>;
  enYavasHarfler: TusIstatistik[];
  parmaklar: ParmakIstatistik[];
  enHizliParmak: ParmakIstatistik | null;
  enYavasParmak: ParmakIstatistik | null;
  ikili: {
    ayniParmak: GecisGrubuIstatistik;
    ayniEl: GecisGrubuIstatistik;
    elDegisimi: GecisGrubuIstatistik;
    enYavaslar: IkiliOrnek[];
  };
}

export interface IsiRenkPaleti {
  bg: string;
  border: string;
  fg: string;
  oran: number;
}

// Türkçe F ve Q klavye düzenleri + parmak numaraları (1: Sol Serçe .. 4: Sol İşaret, 5: Başparmak, 6: Sağ İşaret .. 9: Sağ Serçe)
export const KLAVYE_F: TusTanim[][] = [
  [
    { ch: '1', parmak: 1 },
    { ch: '2', parmak: 2 },
    { ch: '3', parmak: 3 },
    { ch: '4', parmak: 4 },
    { ch: '5', parmak: 4 },
    { ch: '6', parmak: 6 },
    { ch: '7', parmak: 6 },
    { ch: '8', parmak: 7 },
    { ch: '9', parmak: 8 },
    { ch: '0', parmak: 9 },
    { ch: 'backspace', label: 'Backspace', parmak: 9, genis: true },
  ],
  [
    { ch: 'f', parmak: 1 },
    { ch: 'g', parmak: 2 },
    { ch: 'ğ', parmak: 3 },
    { ch: 'ı', parmak: 4 },
    { ch: 'o', parmak: 4 },
    { ch: 'd', parmak: 6 },
    { ch: 'r', parmak: 6 },
    { ch: 'n', parmak: 7 },
    { ch: 'h', parmak: 8 },
    { ch: 'p', parmak: 9 },
    { ch: 'q', parmak: 9 },
    { ch: 'w', parmak: 9 },
  ],
  [
    { ch: 'u', parmak: 1 },
    { ch: 'i', parmak: 2 },
    { ch: 'e', parmak: 3 },
    { ch: 'a', parmak: 4 },
    { ch: 'ü', parmak: 4 },
    { ch: 't', parmak: 6 },
    { ch: 'k', parmak: 6 },
    { ch: 'm', parmak: 7 },
    { ch: 'l', parmak: 8 },
    { ch: 'y', parmak: 9 },
    { ch: 'ş', parmak: 9 },
    { ch: 'x', parmak: 9 },
  ],
  [
    { ch: 'j', parmak: 1 },
    { ch: 'ö', parmak: 2 },
    { ch: 'v', parmak: 3 },
    { ch: 'c', parmak: 4 },
    { ch: 'ç', parmak: 4 },
    { ch: 'z', parmak: 6 },
    { ch: 's', parmak: 6 },
    { ch: 'b', parmak: 7 },
    { ch: '.', parmak: 8 },
    { ch: ',', parmak: 9 },
  ],
  [{ ch: ' ', label: 'Boşluk', parmak: 5, genis: true }],
];

export const KLAVYE_Q: TusTanim[][] = [
  [
    { ch: '1', parmak: 1 },
    { ch: '2', parmak: 2 },
    { ch: '3', parmak: 3 },
    { ch: '4', parmak: 4 },
    { ch: '5', parmak: 4 },
    { ch: '6', parmak: 6 },
    { ch: '7', parmak: 6 },
    { ch: '8', parmak: 7 },
    { ch: '9', parmak: 8 },
    { ch: '0', parmak: 9 },
    { ch: 'backspace', label: 'Backspace', parmak: 9, genis: true },
  ],
  [
    { ch: 'q', parmak: 1 },
    { ch: 'w', parmak: 2 },
    { ch: 'e', parmak: 3 },
    { ch: 'r', parmak: 4 },
    { ch: 't', parmak: 4 },
    { ch: 'y', parmak: 6 },
    { ch: 'u', parmak: 6 },
    { ch: 'ı', parmak: 7 },
    { ch: 'o', parmak: 8 },
    { ch: 'p', parmak: 9 },
    { ch: 'ğ', parmak: 9 },
    { ch: 'ü', parmak: 9 },
  ],
  [
    { ch: 'a', parmak: 1 },
    { ch: 's', parmak: 2 },
    { ch: 'd', parmak: 3 },
    { ch: 'f', parmak: 4 },
    { ch: 'g', parmak: 4 },
    { ch: 'h', parmak: 6 },
    { ch: 'j', parmak: 6 },
    { ch: 'k', parmak: 7 },
    { ch: 'l', parmak: 8 },
    { ch: 'ş', parmak: 9 },
    { ch: 'i', parmak: 9 },
    { ch: ',', parmak: 9 },
  ],
  [
    { ch: 'z', parmak: 1 },
    { ch: 'x', parmak: 2 },
    { ch: 'c', parmak: 3 },
    { ch: 'v', parmak: 4 },
    { ch: 'b', parmak: 4 },
    { ch: 'n', parmak: 6 },
    { ch: 'm', parmak: 6 },
    { ch: 'ö', parmak: 7 },
    { ch: 'ç', parmak: 8 },
    { ch: '.', parmak: 9 },
  ],
  [{ ch: ' ', label: 'Boşluk', parmak: 5, genis: true }],
];

export const PARMAK_ADLARI: Record<number, string> = {
  1: 'Sol Serçe',
  2: 'Sol Yüzük',
  3: 'Sol Orta',
  4: 'Sol İşaret',
  5: 'Başparmak',
  6: 'Sağ İşaret',
  7: 'Sağ Orta',
  8: 'Sağ Yüzük',
  9: 'Sağ Serçe',
};

const PARMAK_KISA_ADLARI: Record<number, string> = {
  1: 'Serçe',
  2: 'Yüzük',
  3: 'Orta',
  4: 'İşaret',
  5: 'Başparmak',
  6: 'İşaret',
  7: 'Orta',
  8: 'Yüzük',
  9: 'Serçe',
};

const SHIFT_ESLEME: Record<string, string> = {
  '!': '1',
  "'": '2',
  '^': '3',
  '+': '4',
  '%': '5',
  '&': '6',
  '/': '7',
  '(': '8',
  ')': '9',
  '=': '0',
  ':': '.',
  ';': ',',
};

const KONTROL_TUSLARI = new Set(['backspace', 'tab', 'enter']);
const HARF_REGEX = /^\p{L}$/u;

export function klavyeTusunuNormalizeEt(rawKey: string): string {
  if (!rawKey) return '';
  if (rawKey === ' ') return ' ';
  const lower = rawKey.toLocaleLowerCase('tr-TR');
  if (lower === 'backspace' || lower === 'tab' || lower === 'enter') return lower;
  if (SHIFT_ESLEME[rawKey]) return SHIFT_ESLEME[rawKey];
  if (rawKey.length === 1) return lower;
  return '';
}

function tusEtiketi(tus: string): string {
  if (tus === ' ') return 'Boşluk';
  if (tus === 'backspace') return 'Backspace';
  return tus.toLocaleUpperCase('tr-TR');
}

export const KLAVYE_E: TusTanim[][] = [
  [
    { ch: '1', parmak: 1 },
    { ch: '2', parmak: 2 },
    { ch: '3', parmak: 3 },
    { ch: '4', parmak: 4 },
    { ch: '5', parmak: 4 },
    { ch: '6', parmak: 6 },
    { ch: '7', parmak: 6 },
    { ch: '8', parmak: 7 },
    { ch: '9', parmak: 8 },
    { ch: '0', parmak: 9 },
    { ch: 'backspace', label: 'Backspace', parmak: 9, genis: true },
  ],
  [
    { ch: 'q', parmak: 1 },
    { ch: 'j', parmak: 2 },
    { ch: 'ü', parmak: 3 },
    { ch: 'o', parmak: 4 },
    { ch: 'f', parmak: 4 },
    { ch: 'c', parmak: 6 },
    { ch: 't', parmak: 6 },
    { ch: 'm', parmak: 7 },
    { ch: 'k', parmak: 8 },
    { ch: 'b', parmak: 9 },
    { ch: 's', parmak: 9 },
    { ch: 'p', parmak: 9 },
  ],
  [
    { ch: 'e', parmak: 1 },
    { ch: 'a', parmak: 2 },
    { ch: 'i', label: 'İ', parmak: 3 },
    { ch: 'ı', label: 'I', parmak: 4 },
    { ch: 'g', parmak: 4 },
    { ch: 'ğ', parmak: 6 },
    { ch: 'l', parmak: 6 },
    { ch: 'n', parmak: 7 },
    { ch: 'r', parmak: 8 },
    { ch: 'd', parmak: 9 },
    { ch: 'v', parmak: 9 },
    { ch: ',', parmak: 9 },
  ],
  [
    { ch: 'x', parmak: 1 },
    { ch: 'w', parmak: 2 },
    { ch: 'ö', parmak: 3 },
    { ch: 'u', parmak: 4 },
    { ch: 'h', parmak: 4 },
    { ch: 'z', parmak: 6 },
    { ch: 'ç', parmak: 6 },
    { ch: 'y', parmak: 7 },
    { ch: 'ş', parmak: 8 },
    { ch: '.', parmak: 9 },
  ],
  [{ ch: ' ', label: 'Boşluk', parmak: 5, genis: true }],
];

function parmakHaritasiniKur(duzen: KlavyeDuzeni): {
  parmakByTus: Map<string, number>;
  harflerByParmak: Map<number, string[]>;
} {
  const satirlar = duzen === 'q' ? KLAVYE_Q : duzen === 'e' ? KLAVYE_E : KLAVYE_F;
  const parmakByTus = new Map<string, number>();
  const harflerByParmak = new Map<number, string[]>();
  for (let p = 1; p <= 9; p++) harflerByParmak.set(p, []);

  for (const satir of satirlar) {
    for (const tus of satir) {
      parmakByTus.set(tus.ch, tus.parmak);
      if (HARF_REGEX.test(tus.ch)) {
        harflerByParmak.get(tus.parmak)?.push(tus.ch);
      }
    }
  }
  return { parmakByTus, harflerByParmak };
}

export function isiRengi(ortMs: number, minMs: number, maxMs: number): IsiRenkPaleti {
  if (ortMs <= 0) {
    return {
      bg: 'rgba(148, 163, 184, 0.14)',
      border: 'rgba(148, 163, 184, 0.35)',
      fg: 'inherit',
      oran: 0,
    };
  }
  const ham = maxMs > minMs ? (ortMs - minMs) / (maxMs - minMs) : 0.4;
  const oran = Math.max(0, Math.min(1, ham));
  // Hızlı tuşlarda açık sarı (#fef08a), ortada altın kehribar (#fbbf24), yavaşta koyu turuncu (#ea580c)
  const hue = Math.round(49 - oran * 27); // 49 -> 22
  const sat = Math.round(94 - oran * 6); // 94% -> 88%
  const light = Math.round(80 - oran * 32); // 80% -> 48%
  const borderLight = Math.max(30, light - 16);
  return {
    bg: `hsl(${hue}, ${sat}%, ${light}%)`,
    border: `hsl(${hue}, ${sat}%, ${borderLight}%)`,
    fg: oran > 0.72 ? '#ffffff' : '#1c1917',
    oran,
  };
}

export function tusAnaliziHesapla(
  vuruslar: TusVurusu[],
  duzen: KlavyeDuzeni
): KlavyeAnalizSonucu {
  const { parmakByTus, harflerByParmak } = parmakHaritasiniKur(duzen);
  const tusMap = new Map<string, { vurus: number; toplamMs: number }>();
  const parmakMap = new Map<number, { vurus: number; toplamMs: number }>();
  for (let p = 1; p <= 9; p++) parmakMap.set(p, { vurus: 0, toplamMs: 0 });

  const gecisSayac = {
    ayniParmak: { adet: 0, toplamMs: 0 },
    ayniEl: { adet: 0, toplamMs: 0 },
    elDegisimi: { adet: 0, toplamMs: 0 },
  };
  const ikiliMap = new Map<
    string,
    { adet: number; toplamMs: number; tur: 'ayniParmak' | 'ayniEl' | 'elDegisimi' }
  >();

  let onceki: { tus: string; parmak: number } | null = null;
  let toplamOlculenVurus = 0;

  for (const v of vuruslar) {
    if (!Number.isFinite(v.dtMs) || v.dtMs < 15 || v.dtMs > 2000) {
      onceki = null;
      continue;
    }
    const tus = klavyeTusunuNormalizeEt(v.key);
    if (!tus) {
      onceki = null;
      continue;
    }

    toplamOlculenVurus++;
    const mevcutTus = tusMap.get(tus) ?? { vurus: 0, toplamMs: 0 };
    mevcutTus.vurus++;
    mevcutTus.toplamMs += v.dtMs;
    tusMap.set(tus, mevcutTus);

    if (KONTROL_TUSLARI.has(tus)) {
      onceki = null;
      continue;
    }

    const parmak = parmakByTus.get(tus);
    if (!parmak) {
      onceki = null;
      continue;
    }

    const mevcutParmak = parmakMap.get(parmak)!;
    mevcutParmak.vurus++;
    mevcutParmak.toplamMs += v.dtMs;

    if (onceki) {
      const p1 = onceki.parmak;
      const p2 = parmak;
      let tur: 'ayniParmak' | 'ayniEl' | 'elDegisimi';
      if (p1 === p2) {
        tur = 'ayniParmak';
      } else if ((p1 <= 4 && p2 <= 4) || (p1 >= 6 && p2 >= 6)) {
        tur = 'ayniEl';
      } else {
        tur = 'elDegisimi';
      }

      gecisSayac[tur].adet++;
      gecisSayac[tur].toplamMs += v.dtMs;

      if (onceki.tus !== ' ' && tus !== ' ') {
        const cift = `${onceki.tus.toLocaleUpperCase('tr-TR')}→${tus.toLocaleUpperCase('tr-TR')}`;
        const mevcutCift = ikiliMap.get(cift) ?? { adet: 0, toplamMs: 0, tur };
        mevcutCift.adet++;
        mevcutCift.toplamMs += v.dtMs;
        ikiliMap.set(cift, mevcutCift);
      }
    }

    onceki = { tus, parmak };
  }

  const tuslar: Record<string, TusIstatistik> = {};
  let minMs = Infinity;
  let maxMs = 0;

  for (const [tus, veri] of tusMap.entries()) {
    const ortMs = Math.round(veri.toplamMs / veri.vurus);
    tuslar[tus] = {
      tus,
      etiket: tusEtiketi(tus),
      vurus: veri.vurus,
      toplamMs: Math.round(veri.toplamMs),
      ortMs,
    };
    if (ortMs < minMs) minMs = ortMs;
    if (ortMs > maxMs) maxMs = ortMs;
  }

  if (!Number.isFinite(minMs)) minMs = 0;

  const enYavasHarfler = Object.values(tuslar)
    .filter((t) => HARF_REGEX.test(t.tus))
    .sort((a, b) => b.ortMs - a.ortMs || b.vurus - a.vurus)
    .slice(0, 3);

  const parmaklar: ParmakIstatistik[] = [];
  for (let p = 1; p <= 9; p++) {
    const veri = parmakMap.get(p)!;
    const el: 'sol' | 'basparmak' | 'sag' = p <= 4 ? 'sol' : p === 5 ? 'basparmak' : 'sag';
    parmaklar.push({
      parmak: p,
      ad: PARMAK_ADLARI[p],
      kisaAd: PARMAK_KISA_ADLARI[p],
      el,
      vurus: veri.vurus,
      toplamMs: Math.round(veri.toplamMs),
      ortMs: veri.vurus > 0 ? Math.round(veri.toplamMs / veri.vurus) : 0,
      harfler: harflerByParmak.get(p) ?? [],
    });
  }

  const parmakAdaylari3 = parmaklar.filter((p) => p.parmak !== 5 && p.vurus >= 3);
  const parmakAdaylari =
    parmakAdaylari3.length >= 2
      ? parmakAdaylari3
      : parmaklar.filter((p) => p.parmak !== 5 && p.vurus > 0);

  const siraliParmaklar = [...parmakAdaylari].sort((a, b) => a.ortMs - b.ortMs);
  const enHizliParmak = siraliParmaklar[0] ?? null;
  const enYavasParmak =
    siraliParmaklar.length > 0 ? siraliParmaklar[siraliParmaklar.length - 1] : null;

  const gecisOzet = (g: { adet: number; toplamMs: number }): GecisGrubuIstatistik => ({
    adet: g.adet,
    toplamMs: Math.round(g.toplamMs),
    ortMs: g.adet > 0 ? Math.round(g.toplamMs / g.adet) : 0,
  });

  const enYavaslar: IkiliOrnek[] = [...ikiliMap.entries()]
    .map(([cift, v]) => ({
      cift,
      ortMs: Math.round(v.toplamMs / v.adet),
      adet: v.adet,
      tur: v.tur,
    }))
    .sort((a, b) => b.ortMs - a.ortMs || b.adet - a.adet)
    .slice(0, 6);

  return {
    duzen,
    toplamOlculenVurus,
    minMs,
    maxMs,
    tuslar,
    enYavasHarfler,
    parmaklar,
    enHizliParmak,
    enYavasParmak,
    ikili: {
      ayniParmak: gecisOzet(gecisSayac.ayniParmak),
      ayniEl: gecisOzet(gecisSayac.ayniEl),
      elDegisimi: gecisOzet(gecisSayac.elDegisimi),
      enYavaslar,
    },
  };
}
