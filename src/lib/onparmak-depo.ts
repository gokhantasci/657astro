export type OnParmakTema = 'light' | 'dark' | 'nord';
export type YaziTipiTercihi = 'sans' | 'mono';
export type ImlecBicimi = 'line' | 'block' | 'underline';

export interface GorunumAyarlari {
  fontFamily: YaziTipiTercihi;
  cursorStyle: ImlecBicimi;
  errStyle: 'bg' | 'underline' | 'color';
}

export const GORUNUM_AYAR_KEY = '657:onparmak:gorunum-ayar';
export const ZAYIF_TUS_V2_KEY = '657:onparmak:zayif-tuslar:v2';
export const TERCIH_KEY = '657:onparmak:tercihler:v1';
export const SUB_TEMA_KEY = '657:sub-tema';

export interface OnParmakTercihler {
  klavye: 'f' | 'q' | 'e';
  sure: number;
  imla: 'imlasiz' | 'imlasiz-ozel' | 'imlali';
  stil: 'klasik' | 'satirici' | 'akis' | 'kayan-satir' | 'tek-kelime' | 'rehberli' | 'kor' | 'zen';
  grupId: string;
  metinIdx: number;
  boyut: 'kucuk' | 'orta' | 'buyuk';
  kaydirma: 'optimize' | 'minimum' | 'yok';
  ses: boolean;
  kronometreSesi: boolean;
  sanalKlavye: boolean;
  hizMod: 'time' | 'count' | 'grup' | 'quotes' | 'text' | 'custom' | 'free';
  hizGrup: string;
  hizSure: string;
  hizZorluk: 'temel' | 'karma' | 'zor';
  hizVk: 'auto' | 'always' | 'off';
  /** Tuş sesi basan elin kulağından gelir. */
  stereo: boolean;
  /** Kendinle yarışta hayaletin metindeki yeri gösterilir. */
  hayalet: boolean;
  kySure: number;
  kyGrup: string;
}

export const VARSAYILAN_TERCIHLER: OnParmakTercihler = {
  klavye: 'f',
  sure: 180,
  imla: 'imlasiz',
  stil: 'klasik',
  grupId: 'pgm-2026',
  metinIdx: 0,
  boyut: 'orta',
  kaydirma: 'optimize',
  ses: false,
  kronometreSesi: true,
  sanalKlavye: true,
  hizMod: 'time',
  hizGrup: 'hukuk',
  hizSure: '60',
  hizZorluk: 'karma',
  hizVk: 'auto',
  stereo: true,
  hayalet: true,
  kySure: 60,
  kyGrup: '',
};

const GECERLI_STILLER = new Set([
  'klasik',
  'satirici',
  'akis',
  'kayan-satir',
  'tek-kelime',
  'rehberli',
  'kor',
  'zen',
]);

export function tercihOku(storage?: Storage | null): OnParmakTercihler {
  try {
    const st = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const raw = st ? JSON.parse(st.getItem(TERCIH_KEY) || '{}') : {};
    return {
      klavye: raw?.klavye === 'q' || raw?.klavye === 'e' ? raw.klavye : 'f',
      sure: Number.isFinite(Number(raw?.sure)) && Number(raw?.sure) >= 15 && Number(raw?.sure) <= 1800
        ? Number(raw.sure)
        : VARSAYILAN_TERCIHLER.sure,
      imla:
        raw?.imla === 'imlasiz-ozel' || raw?.imla === 'imlali' ? raw.imla : 'imlasiz',
      stil: GECERLI_STILLER.has(raw?.stil) ? raw.stil : 'klasik',
      grupId: typeof raw?.grupId === 'string' && raw.grupId ? raw.grupId : VARSAYILAN_TERCIHLER.grupId,
      metinIdx: Number.isInteger(raw?.metinIdx) && raw.metinIdx >= 0 ? raw.metinIdx : 0,
      boyut: raw?.boyut === 'kucuk' || raw?.boyut === 'buyuk' ? raw.boyut : 'orta',
      kaydirma: raw?.kaydirma === 'minimum' || raw?.kaydirma === 'yok' ? raw.kaydirma : 'optimize',
      ses: Boolean(raw?.ses),
      kronometreSesi: raw?.kronometreSesi === false ? false : true,
      sanalKlavye: raw?.sanalKlavye === false ? false : true,
      hizGrup: typeof raw?.hizGrup === 'string' && raw.hizGrup ? raw.hizGrup : 'hukuk',
      hizMod: ['time', 'count', 'grup', 'quotes', 'text', 'custom', 'free'].includes(raw?.hizMod)
        ? raw.hizMod
        : 'time',
      hizSure: typeof raw?.hizSure === 'string' && raw.hizSure ? raw.hizSure : '60',
      hizZorluk: raw?.hizZorluk === 'temel' || raw?.hizZorluk === 'zor' ? raw.hizZorluk : 'karma',
      hizVk: raw?.hizVk === 'always' || raw?.hizVk === 'off' ? raw.hizVk : 'auto',
      stereo: raw?.stereo !== false,
      hayalet: raw?.hayalet !== false,
      kySure: [30, 60, 180].includes(raw?.kySure) ? raw.kySure : 60,
      kyGrup: typeof raw?.kyGrup === 'string' ? raw.kyGrup : '',
    };
  } catch {
    return { ...VARSAYILAN_TERCIHLER };
  }
}

export function tercihKaydet(
  parca: Partial<OnParmakTercihler>,
  storage?: Storage | null
): OnParmakTercihler {
  const st = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
  const guncel: OnParmakTercihler = { ...tercihOku(st), ...parca };
  try {
    st?.setItem(TERCIH_KEY, JSON.stringify(guncel));
  } catch {
    /* depolama doluysa geç */
  }
  return guncel;
}

export function tercihSifirla(storage?: Storage | null): OnParmakTercihler {
  const st = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
  try {
    st?.removeItem(TERCIH_KEY);
  } catch {
    /* geç */
  }
  return { ...VARSAYILAN_TERCIHLER };
}

const VARSAYILAN_GORUNUM: GorunumAyarlari = {
  fontFamily: 'sans',
  cursorStyle: 'line',
  errStyle: 'bg',
};

export function gorunumAyarOku(storage: Storage): GorunumAyarlari {
  try {
    const raw = JSON.parse(storage.getItem(GORUNUM_AYAR_KEY) || '{}');
    return {
      fontFamily: raw?.fontFamily === 'mono' ? 'mono' : 'sans',
      cursorStyle:
        raw?.cursorStyle === 'block' || raw?.cursorStyle === 'underline'
          ? raw.cursorStyle
          : 'line',
      errStyle:
        raw?.errStyle === 'underline' || raw?.errStyle === 'color'
          ? raw.errStyle
          : 'bg',
    };
  } catch {
    return { ...VARSAYILAN_GORUNUM };
  }
}

export function gorunumAyarKaydet(storage: Storage, ayar: GorunumAyarlari): void {
  try {
    storage.setItem(GORUNUM_AYAR_KEY, JSON.stringify(ayar));
  } catch {
    /* depolama doluysa geç */
  }
}

export function gorunumAyarUygula(ayar: GorunumAyarlari): void {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.dataset.opFont = ayar.fontFamily;
  html.dataset.opCursor = ayar.cursorStyle;
  html.dataset.opErr = ayar.errStyle;
}

export function temaUygula(tema: OnParmakTema): void {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.dataset.theme = tema;
  const mc = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (mc) mc.content = tema === 'light' ? 'light' : 'dark';
  try {
    localStorage.setItem(SUB_TEMA_KEY, tema);
  } catch {
    /* geç */
  }
}

export function aktifTemaOku(): OnParmakTema {
  if (typeof document === 'undefined') return 'light';
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || t === 'nord' ? t : 'light';
}

export function zayifTuslarV2Oku(storage: Storage, duzen: 'f' | 'q' | 'e'): Record<string, number> {
  try {
    const v2 = JSON.parse(storage.getItem(ZAYIF_TUS_V2_KEY) || '{}');
    if (v2 && typeof v2[duzen] === 'object' && v2[duzen] !== null) {
      return v2[duzen];
    }
    if (duzen === 'f') {
      const v1 = JSON.parse(storage.getItem('657:onparmak:zayif-tuslar') || '{}');
      if (v1 && typeof v1 === 'object') return v1;
    }
    return {};
  } catch {
    return {};
  }
}

export function zayifTuslarV2Kaydet(
  storage: Storage,
  duzen: 'f' | 'q' | 'e',
  yeni: { tus: string; hata: number }[]
): Record<string, number> {
  const mevcut = zayifTuslarV2Oku(storage, duzen);
  for (const item of yeni) {
    mevcut[item.tus] = (mevcut[item.tus] ?? 0) + item.hata;
  }
  const sirali = Object.entries(mevcut)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24);
  const guncel = Object.fromEntries(sirali);
  try {
    const v2 = JSON.parse(storage.getItem(ZAYIF_TUS_V2_KEY) || '{}');
    v2[duzen] = guncel;
    storage.setItem(ZAYIF_TUS_V2_KEY, JSON.stringify(v2));
    if (duzen === 'f') {
      storage.setItem('657:onparmak:zayif-tuslar', JSON.stringify(guncel));
    }
  } catch {
    /* geç */
  }
  return guncel;
}
