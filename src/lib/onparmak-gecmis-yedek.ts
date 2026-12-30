import type { KlavyeDuzeni } from './klavye-analiz';

export interface GecmisKayit {
  tarih: string;
  gecenSn?: number;
  grup: string;
  grupId?: string;
  metinIdx?: number;
  metin: string;
  sure: number;
  net: number;
  dogru: number;
  hatali: number;
  atlanan: number;
  dks: number;
  dogruluk: number;
  hataOrani?: number;
  basarili: boolean;
  klavye?: KlavyeDuzeni;
  stil?: string;
  tur?: string;
  imla?: string;
  yontem?: string;
  hataliKelimeler?: { beklenen: string; yazilan: string }[];
  rawWpm?: number;
  cpm?: number;
  dogruKrk?: number;
  hataliKrk?: number;
  geriSilme?: number;
  tutarlilik?: number | null;
  patlamaDks?: number;
  yazilanKelime?: number;
  gunlukOlcumeEklendi?: boolean;
}

export const GECMIS_KAYIT_SINIRI = 500;
export const GECMIS_YEDEK_BOYUTU = 16 * 1024 * 1024;
const YEDEK_TURU = '657:onparmak:gecmis';
const ZORUNLU_SAYILAR = ['sure', 'net', 'dogru', 'hatali', 'atlanan', 'dks'] as const;
const EK_SAYILAR = ['metinIdx', 'rawWpm', 'cpm', 'dogruKrk', 'hataliKrk', 'geriSilme', 'patlamaDks', 'yazilanKelime'] as const;
const KLAVYELER = ['f', 'q', 'e'] as const;
const TURLER = ['calisma', 'sinav', 'hiz', 'ders', 'oyun', 'duello'] as const;
const YAZIM_MODLARI = ['imlasiz', 'imlasiz-ozel', 'imlali'] as const;
const STILLER = ['klasik', 'satirici', 'akis', 'kayan-satir', 'tek-kelime', 'rehberli', 'kor', 'zen'] as const;

function nesne(deger: unknown): deger is Record<string, unknown> {
  return deger !== null && typeof deger === 'object' && !Array.isArray(deger);
}

function yazim(deger: unknown): deger is string {
  return typeof deger === 'string' && deger.length <= 4096;
}

function sayi(deger: unknown, ust = Number.MAX_SAFE_INTEGER): deger is number {
  return typeof deger === 'number' && Number.isFinite(deger) && deger >= 0 && deger <= ust;
}

function tercih(deger: unknown, degerler: readonly string[]): deger is string | undefined {
  return deger === undefined || (typeof deger === 'string' && degerler.includes(deger));
}

function tarihGecerli(deger: unknown): deger is string {
  if (typeof deger !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(deger)) return false;
  const gun = deger.slice(0, 10);
  const gunUtc = new Date(gun + 'T00:00:00.000Z');
  return Number.isFinite(Date.parse(deger)) && Number.isFinite(gunUtc.getTime()) && gunUtc.toISOString().startsWith(gun);
}

function kayitOku(deger: unknown): GecmisKayit {
  if (!nesne(deger) || !tarihGecerli(deger.tarih) || !yazim(deger.metin) || !deger.metin.trim()
      || (deger.grup !== undefined && !yazim(deger.grup)) || ZORUNLU_SAYILAR.some(alan => !sayi(deger[alan]))
      || !sayi(deger.dogruluk, 100) || typeof deger.basarili !== 'boolean'
      || !tercih(deger.klavye, KLAVYELER) || !tercih(deger.tur, TURLER)
      || !tercih(deger.imla, YAZIM_MODLARI) || !tercih(deger.stil, STILLER)) {
    throw new Error('Geçersiz OnParmak geçmiş kaydı.');
  }
  const kayit: GecmisKayit = {
    tarih: deger.tarih,
    metin: deger.metin,
    grup: typeof deger.grup === 'string' ? deger.grup : '',
    sure: deger.sure as number,
    net: deger.net as number,
    dogru: deger.dogru as number,
    hatali: deger.hatali as number,
    atlanan: deger.atlanan as number,
    dks: deger.dks as number,
    dogruluk: deger.dogruluk,
    basarili: deger.basarili,
    klavye: deger.klavye as KlavyeDuzeni | undefined,
    tur: deger.tur,
    imla: deger.imla,
    stil: deger.stil,
  };
  for (const alan of EK_SAYILAR) {
    const girdi = deger[alan];
    if (girdi === undefined) continue;
    if (!sayi(girdi) || (alan === 'metinIdx' && !Number.isSafeInteger(girdi))) throw new Error('Geçersiz OnParmak geçmiş ölçümü.');
    kayit[alan] = girdi;
  }
  for (const alan of ['grupId', 'yontem'] as const) {
    const girdi = deger[alan];
    if (girdi === undefined) continue;
    if (!yazim(girdi)) throw new Error('Geçersiz OnParmak geçmiş metni.');
    kayit[alan] = girdi;
  }
  if (deger.hataOrani !== undefined) {
    // Fazla boşluk hataları kelime hatalarına eklenir; oran %100'ü aşabilir.
    if (!sayi(deger.hataOrani)) throw new Error('Geçersiz OnParmak hata oranı.');
    kayit.hataOrani = deger.hataOrani;
  }
  if (deger.tutarlilik !== undefined) {
    if (deger.tutarlilik !== null && !sayi(deger.tutarlilik, 100)) throw new Error('Geçersiz OnParmak tutarlılık ölçümü.');
    kayit.tutarlilik = deger.tutarlilik;
  }
  if (deger.hataliKelimeler !== undefined) {
    if (!Array.isArray(deger.hataliKelimeler) || deger.hataliKelimeler.length > 1000) throw new Error('Geçersiz OnParmak kelime listesi.');
    kayit.hataliKelimeler = deger.hataliKelimeler.map(kelime => {
      if (!nesne(kelime) || !yazim(kelime.beklenen) || !yazim(kelime.yazilan)) throw new Error('Geçersiz OnParmak kelimesi.');
      return { beklenen: kelime.beklenen, yazilan: kelime.yazilan };
    });
  }
  return kayit;
}

export function gecmisYedegiOlustur(kayitlar: GecmisKayit[]): string {
  return JSON.stringify({ tur: YEDEK_TURU, surum: 1, kayitlar: kayitlar.map(kayitOku) }, null, 2);
}

export function gecmisYedegiOku(metin: string): GecmisKayit[] {
  const deger: unknown = JSON.parse(metin);
  const kayitlar = Array.isArray(deger)
    ? deger
    : nesne(deger) && deger.tur === YEDEK_TURU && deger.surum === 1 ? deger.kayitlar : undefined;
  if (!Array.isArray(kayitlar) || kayitlar.length > 5000) throw new Error('Desteklenmeyen OnParmak yedeği.');
  return kayitlar.map(kayitOku);
}

export function yeniGecmisKayitlari(mevcut: GecmisKayit[], yedek: GecmisKayit[]): GecmisKayit[] {
  const anahtar = ({ tarih, metin, dks }: GecmisKayit) => JSON.stringify([Date.parse(tarih), metin, dks]);
  const gorulen = new Set(mevcut.filter(nesne).map(anahtar));
  return yedek.filter(kayit => {
    const kimlik = anahtar(kayit);
    if (gorulen.has(kimlik)) return false;
    gorulen.add(kimlik);
    return true;
  });
}
