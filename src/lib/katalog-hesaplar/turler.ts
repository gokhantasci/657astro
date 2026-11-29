export type Sonuc = {
  ana: string;
  satirlar?: [string, string][];
  tablo?: { baslik: string; sutunlar: string[]; satirlar: string[][] };
};

export type Alan = { id: string; ad: string } & (
  | { tip: 'number'; min?: number; max?: number; adim?: number; deger?: number; istegeBagli?: boolean }
  | { tip: 'date'; min?: string; max?: string }
  | { tip: 'secim'; secenekler: [string, string][] }
  | { tip: 'textarea'; yardim: string }
);

export type KatalogHesabi = {
  id: string;
  baslik: string;
  aciklama: string;
  yontem: string;
  ornek: string;
  sinir?: string;
  kaynaklar?: [string, string][];
  alanlar: Alan[];
  hesapla: (values: Record<string, string>) => Sonuc;
};

export const sayi = (id: string, ad: string, min?: number, max?: number, deger?: number, adim?: number): Alan =>
  ({ id, ad, tip:'number', min, max, deger, adim });
export const secim = (id: string, ad: string, secenekler: [string, string][]): Alan =>
  ({ id, ad, tip: 'secim', secenekler });
export const tarih = (id: string, ad: string): Alan =>
  ({ id, ad, tip: 'date', min: '1900-01-01', max: '2100-12-31' });
export const metin = (id: string, ad: string, yardim: string): Alan =>
  ({ id, ad, tip: 'textarea', yardim });

export const bicim = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 8 });
export const tl = new Intl.NumberFormat('tr-TR', { style:'currency', currency:'TRY' });
export function goster(ana: number | string | bigint, birim = '', satirlar?: [string, string][]): Sonuc {
  if (typeof ana === 'number' && !Number.isFinite(ana)) throw new RangeError('Sonuç hesaplama aralığının dışında.');
  return { ana: (typeof ana === 'string' ? ana : typeof ana === 'number' && Math.abs(ana) > 0 && Math.abs(ana) < 1e-8 ? ana.toExponential(7) : bicim.format(ana)) + birim, satirlar };
}
