import type { CalismaYontemi } from './klavye-calisma-modlari';
import { HEDEF_EGZERSIZLER, hedefEgzersizMi, metinIdUret } from './klavye-calisma-modlari';
import type { YazimModu } from './klavye-degerlendirme';

export type PaylasilanEkranModu =
  | 'klasik'
  | 'akis'
  | 'satirici'
  | 'tek-kelime'
  | 'kayan-satir'
  | 'rehberli'
  | 'kor'
  | 'zen';
export type PaylasilanOturumModu = 'calisma' | 'sinav';

export interface PaylasimAyarlari {
  grupId: string;
  metinIdx: number;
  sureSaniye: number;
  yazimModu: YazimModu;
  calismaYontemi: CalismaYontemi;
  ekranModu: PaylasilanEkranModu;
  klavyeDuzeni: 'f' | 'q' | 'e';
  oturumModu: PaylasilanOturumModu;
  tempoDbk: number;
  silmeKilidi: boolean;
}

const SURE_GECERLI = new Set([30, 60, 120, 180, 240, 300, 600]);
const YAZIM_GECERLI = new Set<YazimModu>(['imlasiz', 'imlasiz-ozel', 'imlali']);
const YONTEM_GECERLI = new Set<CalismaYontemi>([
  'standart',
  'tamamla',
  'blok',
  'zor',
  'hatasiz',
  'dikte',
  'sik-kelime',
  'zayif-tus',
  'yavas-harf',
  'hece',
  'hatali-kelimeler',
  'en-sik-200',
  'en-zor-karma',
  'zayif-ikili',
  'adaptif-koc',
]);
const EKRAN_GECERLI = new Set<PaylasilanEkranModu>([
  'klasik',
  'akis',
  'satirici',
  'tek-kelime',
  'kayan-satir',
  'rehberli',
  'kor',
  'zen',
]);

const YAZIM_KISA_AD: Record<YazimModu, string> = {
  imlasiz: 'İmlasız / Noktalamasız',
  'imlasiz-ozel': 'Noktalamasız (Büyük Harfli)',
  imlali: 'İmlalı (Noktalamalı)',
};

const YONTEM_KISA_AD: Record<Exclude<CalismaYontemi, keyof typeof HEDEF_EGZERSIZLER>, string> = {
  standart: 'Süreli Deneme',
  tamamla: 'Metni Bitirme',
  blok: 'Parça Parça (15)',
  zor: 'Zor Kelimeler',
  hatasiz: 'Hatasız Ritim',
  dikte: 'Sesli Dikte',
  'sik-kelime': 'Sık Kelime Akışı',
  'zayif-tus': 'Zayıf Tuşlarım',
  'yavas-harf': 'Yavaş Harflerim',
  hece: 'Hece & Ritim',
  'hatali-kelimeler': 'Hatalı Kelimelerim',
  'en-sik-200': 'En Sık 200 Kelime',
  'en-zor-karma': 'En Zor Karma Metin',
  'zayif-ikili': 'Zayıf İkililer (Bigram)',
  'adaptif-koc': 'Adaptif Koç (Harf + İkili)',
};

/** URL'deki `sure` parametresini (ör. `180`, `3dk`, `30sn`) desteklenen saniyeye çevirir. */
export function sureParamCoz(raw: string | null): number | null {
  if (!raw) return null;
  const temiz = raw.trim().toLocaleLowerCase('tr-TR');
  const dkM = temiz.match(/^(\d+)\s*dk$/);
  const sn = dkM ? Number(dkM[1]) * 60 : Number(temiz.replace(/sn$/, ''));
  return SURE_GECERLI.has(sn) ? sn : null;
}

/** URL'deki `mod` parametresini (`noktalamasiz`, `imlasiz`, `imlali` vb.) çözer. */
export function yazimModuParamCoz(raw: string | null): YazimModu | null {
  if (!raw) return null;
  const temiz = raw.trim().toLocaleLowerCase('tr-TR');
  if (temiz === 'noktalamasiz' || temiz === 'kucuk') return 'imlasiz';
  if (temiz === 'noktalamali') return 'imlali';
  return YAZIM_GECERLI.has(temiz as YazimModu) ? (temiz as YazimModu) : null;
}

/**
 * Mevcut çalışma ayarlarından doğrudan arkadaşla paylaşılabilecek temiz URL sorgusu üretir.
 * Örn: ?id=zabit-katibi-2022-19&sure=180&mod=imlasiz
 */
export function paylasimSorgusuOlustur(ayar: PaylasimAyarlari): string {
  const params = new URLSearchParams();
  params.set('id', metinIdUret(ayar.grupId, ayar.metinIdx));
  params.set('sure', String(ayar.sureSaniye));
  params.set('mod', ayar.yazimModu);
  if (ayar.calismaYontemi !== 'standart') params.set('yontem', ayar.calismaYontemi);
  if (ayar.ekranModu !== 'klasik') params.set('ekran', ayar.ekranModu);
  if (ayar.klavyeDuzeni !== 'f') params.set('klavye', ayar.klavyeDuzeni);
  if (ayar.oturumModu !== 'calisma') params.set('oturum', ayar.oturumModu);
  if (ayar.tempoDbk > 0) params.set('tempo', String(ayar.tempoDbk));
  if (ayar.silmeKilidi) params.set('silme', '1');
  return `?${params.toString()}`;
}

/** Kullanıcı paylaşım bağlantısı açtığında üst bilgi çubuğu için okunaklı özet döndürür. */
export function paylasimOzeti(ayar: PaylasimAyarlari, metinBaslik: string): string {
  const dk = Math.floor(ayar.sureSaniye / 60);
  const sn = ayar.sureSaniye % 60;
  const sureStr = ayar.calismaYontemi === 'tamamla'
    ? 'Metni Bitirme'
    : dk > 0
      ? sn > 0 ? `${dk} dk ${sn} sn` : `${dk} dk`
      : `${sn} sn`;
  return [
    metinBaslik,
    sureStr,
    YAZIM_KISA_AD[ayar.yazimModu],
    ayar.calismaYontemi === 'standart' ? '' : hedefEgzersizMi(ayar.calismaYontemi)
      ? HEDEF_EGZERSIZLER[ayar.calismaYontemi].ad : YONTEM_KISA_AD[ayar.calismaYontemi],
    ayar.klavyeDuzeni === 'q' ? 'Q Klavye' : ayar.klavyeDuzeni === 'e' ? 'E Klavye' : 'F Klavye',
    ayar.oturumModu === 'sinav' ? 'Sınav Modu' : '',
    ayar.silmeKilidi ? 'Silme Kilitli' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** URLSearchParams içindeki tüm çalışma ayarlarını güvenli biçimde çözer. */
export function paylasimParamsOku(params: URLSearchParams) {
  const sure = sureParamCoz(params.get('sure'));
  const mod = yazimModuParamCoz(params.get('mod'));
  const rawYontem = params.get('yontem') as CalismaYontemi | null;
  const yontem = rawYontem && (YONTEM_GECERLI.has(rawYontem) || hedefEgzersizMi(rawYontem)) ? rawYontem : null;
  const rawEkran = params.get('ekran') as PaylasilanEkranModu | null;
  const ekran = rawEkran && EKRAN_GECERLI.has(rawEkran) ? rawEkran : null;
  const rawKlavye = params.get('klavye')?.toLocaleLowerCase('tr-TR');
  const klavye =
    rawKlavye === 'f' || rawKlavye === 'q' || rawKlavye === 'e'
      ? (rawKlavye as 'f' | 'q' | 'e')
      : null;
  const rawOturum = params.get('oturum')?.toLocaleLowerCase('tr-TR');
  const oturum = rawOturum === 'calisma' || rawOturum === 'sinav' ? (rawOturum as PaylasilanOturumModu) : null;
  const rawTempo = Number(params.get('tempo'));
  const tempo = [0, 30, 40, 50].includes(rawTempo) ? rawTempo : null;
  const rawSilme = params.get('silme');
  const silme = rawSilme === '1' || rawSilme === 'true' ? true : rawSilme === '0' ? false : null;

  return { sure, mod, yontem, ekran, klavye, oturum, tempo, silme };
}
