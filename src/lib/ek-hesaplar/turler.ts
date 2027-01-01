import ayarlar from '../../data/ayarlar.json' with { type: 'json' };
import { guncelAsgari } from '../asgari-ucret.ts';
import vergi2026 from '../../data/vergi-arsivleri/2026.json' with { type: 'json' };
import { gunEkle, ayEkle, gunFarki, isoTarihDogrula, yilAyGunFarki } from '../kamu-hesaplar.ts';

export { gunEkle, ayEkle, gunFarki, isoTarihDogrula, yilAyGunFarki };

export interface EkAlan {
  id: string;
  label: string;
  tip: 'number' | 'select' | 'date' | 'text';
  varsayilan: string;
  options?: [string, string][];
  placeholder?: string;
  ipucu?: string;
  istegeBagli?: boolean;
}

export interface EkSonuc {
  ana: string;
  etiket?: string;
  not?: string;
  satirlar?: [string, string][];
}

export interface EkHesapTanim {
  id: string;
  yol: string;
  baslik: string;
  kisa: string;
  aciklama: string;
  yontem: string;
  ornek: string;
  sinir: string;
  dayanak: string;
  kaynakUrl: string;
  kaynakEtiket: string;
  category: 'maas' | 'yargi' | 'hukuk' | 'kaynak';
  hedefAnahtarlar: [string, string, string];
  keywords: string;
  alanlar: EkAlan[];
  hesapla: (v: Record<string, string>) => EkSonuc;
}

const sonDonem = [...ayarlar.donemler].sort((a, b) => a.baslangic.localeCompare(b.baslangic)).at(-1)!;

const mp = ayarlar.maas_parametreleri;

export const SABIT_2026 = {
  aylikKatsayi: sonDonem.memur_maas_aylik_katsayi,
  katsayiFmt: sonDonem.memur_maas_aylik_katsayi.toFixed(6).replace('.', ','),
  tabanKatsayi: sonDonem.taban_aylik_katsayi,
  yanOdemeKatsayi: sonDonem.yan_odeme_katsayi,
  asgariNet: guncelAsgari.net,
  asgariBrut: guncelAsgari.brut,
  asgariYil: guncelAsgari.yil,
  damgaBinde: vergi2026.damgaOrani,
  damgaBindeFmt: String(vergi2026.damgaOrani).replace('.', ','),
  damgaIstisna: sonDonem.damga_vergisi_istisna,
  gvIstisna: sonDonem.gelir_vergisi_istisna,
  maasGosterge: mp.maas_hesaplama_gosterge,
  tabanGosterge: mp.taban_ayligi_gosterge,
  kidemGosterge: mp.kidem_ayligi_gosterge,
  seyyanenGosterge: ayarlar.sabitler.seyyanen_zam_gosterge,
  tayinGosterge: mp.memur_tayin_bedeli_gosterge,
  ucretDilimleri: vergi2026.dilimler,
  ucretDisiDilimleri: vergi2026.dilimler.map(d => d.oran === 27 ? { ...d, sinir: 1_000_000 } : d),
  enYuksekMemur: mp.maas_hesaplama_gosterge * sonDonem.memur_maas_aylik_katsayi,
};

export const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
export const tl = (n: number): string =>
  n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
export const sayi = (n: number, hane = 2): string =>
  n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: hane });
export const yuzde = (n: number, hane = 2): string => `%${sayi(n, hane)}`;

export const tarihTr = (iso: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
};

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const gunAdi = (iso: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  return GUNLER[new Date(iso + 'T00:00:00Z').getUTCDay()] ?? '';
};

export function trSayiOku(raw: string | undefined, varsayilan = 0): number {
  const s = (raw ?? '').trim().replace(/\s+/g, '');
  if (!s) return varsayilan;
  // Hem 12.500,45 hem 12500.45 biçimini doğru yorumla
  const normalized = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  const n = Number(normalized);
  if (!Number.isFinite(n)) throw new RangeError(`Geçerli bir sayı girin: "${raw}"`);
  return n;
}

export function tamSayiOku(raw: string | undefined, min: number, max: number, ad: string): number {
  const n = Math.trunc(trSayiOku(raw, NaN));
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new RangeError(`${ad} ${min} ile ${max} arasında olmalıdır.`);
  }
  return n;
}

export function aralikOku(raw: string | undefined, min: number, max: number, ad: string, varsayilan = 0): number {
  const n = trSayiOku(raw, varsayilan);
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new RangeError(`${ad} ${sayi(min)} ile ${sayi(max)} arasında olmalıdır.`);
  }
  return n;
}

export function dilimliGelirVergisi(matrah: number, dilimler: { sinir: number | null; oran: number }[]): number {
  if (matrah <= 0) return 0;
  let kalan = matrah;
  let alt = 0;
  let toplam = 0;
  for (const d of dilimler) {
    const ust = d.sinir ?? Infinity;
    const parca = Math.min(kalan, ust - alt);
    if (parca > 0) {
      toplam += parca * (d.oran / 100);
      kalan -= parca;
    }
    alt = ust;
    if (kalan <= 0) break;
  }
  return r2(toplam);
}

export const numAlan = (id: string, label: string, varsayilan: string | number, ipucu?: string, istegeBagli = false): EkAlan => ({
  id, label, tip: 'number', varsayilan: String(varsayilan), ipucu, istegeBagli,
});

export const secAlan = (id: string, label: string, options: [string, string][], varsayilan?: string, ipucu?: string): EkAlan => ({
  id, label, tip: 'select', varsayilan: varsayilan ?? options[0][0], options, ipucu,
});

export const tarihAlan = (id: string, label: string, varsayilan: string, ipucu?: string): EkAlan => ({
  id, label, tip: 'date', varsayilan, ipucu,
});

export const metinAlan = (id: string, label: string, varsayilan: string, placeholder?: string, ipucu?: string, istegeBagli = false): EkAlan => ({
  id, label, tip: 'text', varsayilan, placeholder, ipucu, istegeBagli,
});
