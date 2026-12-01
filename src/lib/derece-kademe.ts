import {
  memurMaas,
  unvanEkGostergesi,
  type DereceSatiri,
  type MaasGirdi,
  type MaasKatsayilari,
  type MaasParametreleri,
} from './memur-maas';

export interface OgrenimDurumu {
  id: string;
  ad: string;
  giris: readonly [number, number];
  tavan: number;
  duzey: 'ilk' | 'orta' | 'lise' | 'yuksek';
  sure?: number;
}

export interface GorevGrubu {
  id: string;
  ad: string;
  dayanak: string | null;
  kosul?: (o: OgrenimDurumu) => boolean;
  ek?: (o: OgrenimDurumu) => { derece?: number; kademe?: number };
  yeterlik?: boolean;
  hafiz?: boolean;
  kariyer?: boolean;
}

export interface OncekiHizmetTanimi {
  id: string;
  ad: string;
  oran: number;
  ozel?: boolean;
  azamiYil?: number;
  dayanak: string;
}

export interface OncekiHizmetGirdisi {
  tur: string;
  yil: number;
  ay: number;
  gun: number;
}

export interface SureParcasi {
  yil: number;
  ay: number;
  gun: number;
}

export interface IlaveDereceKanunu {
  tarih: string;
  kod: '2182' | '458' | '5289' | '2016-tis';
  kisaAd: string;
  ad: string;
  dayanak: string;
}

export type KadroyaGecisDayanakKodu = '7433' | '3arti1' | '6495' | '632' | 'diger';

export interface KadroyaGecisDayanagi {
  id: KadroyaGecisDayanakKodu;
  ad: string;
  kisaAd: string;
  dayanak: string;
}

export interface KadroyaGecisOzeti {
  sozlesmeliBaslamaTarihi: string;
  kadroyaGecisTarihi: string;
  dayanakKodu: KadroyaGecisDayanakKodu;
  dayanakEtiketi: string;
  sozlesmeliSure: SureParcasi;
  gecisDerece: number;
  gecisKademe: number;
  gecisGosterge: number;
  ilaveDereceDurumu: 'uygulandi' | 'sozlesmeli-kapsam-disi' | 'mukerrer-engellendi' | 'tarih-sonrasi';
  ilaveDereceAciklama: string;
  gecici52Uygulandi: boolean;
}

export interface YukseltmeOnerisi {
  id: string;
  baslik: string;
  dayanak: string;
  kazanim: string;
  mevcutDereceKademe: string;
  yeniDereceKademe: string;
  mevcutGosterge: number;
  yeniGosterge: number;
  mevcutEkGosterge: number | null;
  yeniEkGosterge: number | null;
  mevcutTavan: number;
  yeniTavan: number;
  aylikKatki: number | null;
  yillikKatki: number | null;
  aciklama: string;
  uyari?: string;
}

export interface DereceKademeGirdisi {
  calismaTuru?: 'kadrolu' | 'sozlesmeli-kadro';
  sozlesmeliBaslamaTarihi?: string;
  kadroyaGecisDayanagi?: KadroyaGecisDayanakKodu;
  sozlesmeliBosluk?: { ay: number; gun: number };
  ogrenim: string;
  baslamaTarihi: string;
  hesapTarihi: string;
  ustOgrenimMemuriyette?: boolean;
  ilkOgrenim?: string;
  ustBitirmeTarihi?: string;
  altMezuniyetYili?: number;
  lisansustu?: 'yok' | 'yuksek-lisans' | 'doktora';
  meslek?: string;
  ogretmenKariyer?: 'yok' | 'uzman' | 'bas';
  yeterlik?: boolean;
  hafiz?: boolean;
  askerlik?: { ay: number; gun: number };
  oncekiHizmetler?: OncekiHizmetGirdisi[];
  ayliksizIzin?: { ay: number; gun: number };
  durdurmaYili?: number;
  sonCezaTarihi?: string;
  birDerece?: 'otomatik' | 'once-aldi' | 'yok' | 'hayir';
  disiplinKademesi?: boolean;
  disiplinKademesiModu?: 'tumu' | 'yalniz-kadrolu' | 'kapali';
  ilkDonemYili?: number;
  oncelikliYoreYili?: number;
  fazlaOgrenimYili?: number;
  digerKademe?: number;
}

export interface TerfiSatiri {
  tarih: string;
  derece: number;
  kademe: number;
  gosterge: number;
  aciklama: string;
  gelecek: boolean;
}

export interface HesapAdimi {
  baslik: string;
  deger: string;
  dayanak: string;
  aciklama: string;
}

export interface EmsalYolOzeti {
  derece: number;
  kademe: number;
  gosterge: number;
  esasTarih: string;
  sayilanYil: number;
}

export interface EmsalAnalizi {
  uygulandi: boolean;
  emsalTarihi: string;
  kendiEsasTarih: string;
  durum: 'emsale-takildi' | 'emsale-takilmadi' | 'eski-ogrenim-korundu' | 'henuz-bitmedi';
  kesilenSure: SureParcasi;
  kayipKademe: number;
  eskiOgrenim: EmsalYolOzeti;
  emsalsizUst: EmsalYolOzeti;
  emsalliUst: EmsalYolOzeti;
  askerlikEmsalNotu: boolean;
  ozetMetin: string;
}

export interface DereceAsamasi {
  anahtar: 'oncekiDerece' | 'oncekiKademe' | 'mevcut' | 'sonrakiKademe' | 'sonrakiDerece';
  etiket: string;
  derece: number;
  kademe: number;
  dereceKademe: string;
  gosterge: number;
}

export interface DereceKademeSonucu {
  hata: string | null;
  hatalar: string[];
  derece: number;
  kademe: number;
  gosterge: number;
  giris: { derece: number; kademe: number };
  ogrenimGirisi: { derece: number; kademe: number };
  tavan: { derece: number; kademe: number };
  ogrenimTavani: number;
  ogrenimAdi: string;
  tavandaMi: boolean;
  ekler: { ad: string; pozisyon: number; dayanak: string | null }[];
  birDereceTarihi: string | null;
  ilaveDereceKanunu: IlaveDereceKanunu | null;
  kadroyaGecisOzeti: KadroyaGecisOzeti | null;
  disiplinKademesi: number;
  m37: boolean;
  esasTarih: string;
  emsalTarihi: string | null;
  sayilanYil: number;
  memuriyetSuresi: SureParcasi;
  sayilanHizmet: SureParcasi;
  sureDuzeltmeleri: {
    kalemler: { ad: string; girilen: SureParcasi; sayilan: SureParcasi; dayanak: string }[];
    sayilan: SureParcasi;
    sayilmayan: SureParcasi;
    ayliksizIzin: SureParcasi;
    durdurma: SureParcasi;
    ozelSiniraTakildi: boolean;
  };
  sonrakiDegisim: TerfiSatiri | null;
  sonrakiDerece: TerfiSatiri | null;
  tavanTarihi: string | null;
  tavanSonu: { derece: number; kademe: number };
  gecmis: TerfiSatiri[];
  gelecek: TerfiSatiri[];
  notlar: string[];
  emsalAnalizi: EmsalAnalizi | null;
  adimlar: HesapAdimi[];
  asamaMatrisi: DereceAsamasi[];
  ozetMetin: string;
}

export interface UnvanMaasFarkSatiri {
  anahtar: DereceAsamasi['anahtar'];
  etiket: string;
  dereceKademe: string;
  gosterge: number;
  ekGosterge: number | null;
  ozelHizmetOrani: string | null;
  ekOdemeOrani: string | null;
  netMaas: number | null;
  aylikFark: number | null;
  yillikFark: number | null;
  eksikNedeni?: string;
  hesapHref: string;
}

/** 657 sayılı DMK m. 36/A öğrenim durumlarına göre memuriyete giriş ve yükselinebilecek dereceler. */
export const OGRENIM_DURUMLARI: readonly OgrenimDurumu[] = [
  { id: 'ilkokul', ad: 'İlkokul', giris: [15, 1], tavan: 7, duzey: 'ilk' },
  { id: 'ortaokul', ad: 'Ortaokul', giris: [14, 2], tavan: 5, duzey: 'orta' },
  { id: 'ortaokul-mesleki', ad: 'Ortaokul dengi mesleki veya teknik öğrenim', giris: [14, 3], tavan: 5, duzey: 'orta' },
  { id: 'ortaokul-ustu-1', ad: 'Ortaokul üstü 1 yıl mesleki veya teknik öğrenim', giris: [13, 1], tavan: 4, duzey: 'orta' },
  { id: 'ortaokul-ustu-2', ad: 'Ortaokul üstü 2 yıl mesleki veya teknik öğrenim', giris: [13, 2], tavan: 4, duzey: 'orta' },
  { id: 'lise', ad: 'Lise', giris: [13, 3], tavan: 3, duzey: 'lise' },
  { id: 'lise-mesleki', ad: 'Lise dengi mesleki veya teknik öğrenim (meslek lisesi)', giris: [12, 2], tavan: 3, duzey: 'lise' },
  { id: 'lise-ustu-1', ad: 'Lise üstü 1 yıl mesleki veya teknik öğrenim', giris: [11, 1], tavan: 2, duzey: 'lise' },
  { id: 'lise-ustu-2', ad: 'Lise üstü 2 yıl veya ortaokul üstü en az 5 yıl mesleki veya teknik öğrenim', giris: [10, 1], tavan: 2, duzey: 'lise' },
  { id: 'lise-ustu-3', ad: 'Lise üstü 3 yıl mesleki veya teknik öğrenim', giris: [10, 2], tavan: 2, duzey: 'lise' },
  { id: 'yuksek-2', ad: '2 yıl süreli yükseköğrenim (ön lisans)', giris: [10, 2], tavan: 1, duzey: 'yuksek', sure: 2 },
  { id: 'yuksek-3', ad: '3 yıl süreli yükseköğrenim', giris: [10, 3], tavan: 1, duzey: 'yuksek', sure: 3 },
  { id: 'yuksek-4', ad: '4 yıl süreli yükseköğrenim (lisans)', giris: [9, 1], tavan: 1, duzey: 'yuksek', sure: 4 },
  { id: 'yuksek-5', ad: '5 yıl süreli yükseköğrenim', giris: [9, 2], tavan: 1, duzey: 'yuksek', sure: 5 },
  { id: 'yuksek-6', ad: '6 yıl süreli yükseköğrenim', giris: [9, 3], tavan: 1, duzey: 'yuksek', sure: 6 },
];

/** 657 sayılı DMK m. 43 (I Numaralı Cetvel) resmî Aylık Gösterge Tablosu. */
export const AYLIK_GOSTERGE_TABLOSU: Readonly<Record<number, readonly number[]>> = {
  1: [1320, 1380, 1440, 1500],
  2: [1155, 1210, 1265, 1320, 1380, 1440],
  3: [1020, 1065, 1110, 1155, 1210, 1265, 1320, 1380],
  4: [915, 950, 985, 1020, 1065, 1110, 1155, 1210, 1265],
  5: [835, 865, 895, 915, 950, 985, 1020, 1065, 1110],
  6: [760, 785, 810, 835, 865, 895, 915, 950, 985],
  7: [705, 720, 740, 760, 785, 810, 835, 865, 895],
  8: [660, 675, 690, 705, 720, 740, 760, 785, 810],
  9: [620, 630, 645, 660, 675, 690, 705, 720, 740],
  10: [590, 600, 610, 620, 630, 645, 660, 675, 690],
  11: [560, 570, 580, 590, 600, 610, 620, 630, 645],
  12: [545, 550, 555, 560, 570, 580, 590, 600, 610],
  13: [530, 535, 540, 545, 550, 555, 560, 570, 580],
  14: [515, 520, 525, 530, 535, 540, 545, 550, 555],
  15: [500, 505, 510, 515, 520, 525, 530, 535, 540],
};

export const GOREV_GRUPLARI: readonly GorevGrubu[] = [
  { id: 'yok', ad: 'Memur, VHKİ, zabıt kâtibi, mübaşir, İKM, din görevlisi ve diğerleri (ek derece yok)', dayanak: null, yeterlik: true, hafiz: true },
  { id: 'ogretmen', ad: 'Öğretmen', dayanak: null, kariyer: true },
  { id: 'muhendis', ad: 'Mühendis, yüksek mühendis, mimar, yüksek mimar', dayanak: '657 m. 36/A-2 ve A-3', kosul: o => o.duzey === 'yuksek' && (o.sure ?? 0) >= 4, ek: () => ({ derece: 1 }), yeterlik: true },
  { id: 'teknik', ad: 'Teknik hizmetler sınıfında tekniker, yüksek tekniker, fen memuru, kimyager, fizikçi, matematikçi, istatistikçi, jeolog ve benzeri', dayanak: '657 m. 36/A-4', ek: () => ({ derece: 1 }), yeterlik: true },
  { id: 'saglik', ad: 'Tabip, diş tabibi, veteriner hekim, eczacı ve sağlık bilimleri lisansiyeri (4 yıllık hemşire, ebe, fizyoterapist, diyetisyen vb.)', dayanak: '657 m. 36/A-5', kosul: o => o.duzey === 'yuksek' && (o.sure ?? 0) >= 4, ek: () => ({ derece: 1 }), yeterlik: true },
  { id: 'emniyet', ad: 'Emniyet hizmetleri sınıfı', dayanak: '657 m. 36/A-8-a', ek: o => (o.duzey === 'ilk' || o.duzey === 'orta' ? { derece: 2 } : o.duzey === 'lise' ? { derece: 1, kademe: 1 } : { derece: 1 }) },
  { id: 'muhafaza', ad: 'Orman muhafaza memuru, gümrük muhafaza memuru veya amiri', dayanak: '657 m. 36/A-8-b', kosul: o => o.duzey !== 'yuksek', ek: () => ({ derece: 1 }) },
  { id: 'avukat-acikta', ad: 'Avukat (stajını memuriyete girmeden önce yapan)', dayanak: '657 m. 36/A-1', kosul: o => o.duzey === 'yuksek' && (o.sure ?? 0) >= 4, ek: () => ({ kademe: 2 }) },
  { id: 'avukat-memuriyette', ad: 'Avukat (stajını memurken yapan)', dayanak: '657 m. 36/A-1', kosul: o => o.duzey === 'yuksek' && (o.sure ?? 0) >= 4, ek: () => ({ kademe: 1 }) },
];

export const LISANSUSTU_SECENEKLERI = [
  { id: 'yok', ad: 'Yok', pozisyon: 0 },
  { id: 'yuksek-lisans', ad: 'Yüksek lisans (1 kademe)', pozisyon: 1 },
  { id: 'doktora', ad: 'Doktora veya tıpta uzmanlık (1 derece)', pozisyon: 3 },
] as const;

export const OGRETMEN_KARIYER_SECENEKLERI = [
  { id: 'yok', ad: 'Öğretmen (unvan almadım)', pozisyon: 0 },
  { id: 'uzman', ad: 'Uzman öğretmen (1 derece)', pozisyon: 3 },
  { id: 'bas', ad: 'Başöğretmen (2 derece)', pozisyon: 6 },
] as const;

export const ONCEKI_HIZMET_TURLERI: readonly OncekiHizmetTanimi[] = [
  { id: 'sozlesmeli', ad: 'Kamuda sözleşmeli personel (4/B ve benzeri)', oran: 1, dayanak: '657 m. 36/C-6' },
  { id: 'kamu', ad: 'Mesleğiyle ilgili kamu kurumu hizmeti (teknik, sağlık)', oran: 1, dayanak: '657 m. 36/C-1, C-2' },
  { id: 'teknik-ozel', ad: 'Teknik hizmetler: özel sektör veya serbest çalışma', oran: 3 / 4, ozel: true, dayanak: '657 m. 36/C-1' },
  { id: 'saglik-ozel', ad: 'Sağlık hizmetleri: özel sektör veya serbest çalışma', oran: 3 / 4, ozel: true, dayanak: '657 m. 36/C-2' },
  { id: 'avukatlik', ad: 'Serbest avukatlık', oran: 3 / 4, ozel: true, dayanak: '657 m. 36/C-3' },
  { id: 'gazetecilik', ad: 'Basın kartlı gazetecilik', oran: 3 / 4, ozel: true, dayanak: '657 m. 36/C-4' },
  { id: 'ozel-okul', ad: 'Özel okulda öğretmenlik veya yöneticilik', oran: 2 / 3, ozel: true, dayanak: '657 m. 36/C-5' },
  { id: 'kooperatif', ad: 'Tarım kredi veya tarım satış kooperatifi', oran: 1, azamiYil: 12, dayanak: '657 m. 36/C-7' },
];

export const KADROYA_GECIS_DAYANAKLARI: readonly KadroyaGecisDayanagi[] = [
  { id: '7433', ad: '7433 sayılı Kanun (657 Geçici m. 48 · 2023 kadro düzenlemesi)', kisaAd: '7433 s.K. (Geçici m. 48)', dayanak: '657 Geçici m. 48' },
  { id: '3arti1', ad: '657 m. 4/B (3+1 yıl sonunda memur kadrosuna atanma)', kisaAd: '657 m. 4/B (3+1)', dayanak: '657 m. 4/B' },
  { id: '6495', ad: '6495 sayılı Kanun (657 Geçici m. 41 · 2013 kadro düzenlemesi)', kisaAd: '6495 s.K. (Geçici m. 41)', dayanak: '657 Geçici m. 41' },
  { id: '632', ad: '632 sayılı KHK (657 Geçici m. 37 · 2011 kadro düzenlemesi)', kisaAd: '632 s. KHK (Geçici m. 37)', dayanak: '657 Geçici m. 37' },
  { id: 'diger', ad: 'Diğer / Açıktan KPSS ile kadroya atanma (657 m. 36/C-6)', kisaAd: 'Açıktan atama (m. 36/C-6)', dayanak: '657 m. 36/C-6' },
];

export const ILAVE_DERECE_KANUNLARI: readonly IlaveDereceKanunu[] = [
  { tarih: '1979-03-01', kod: '2182', kisaAd: '2182 s.K.', ad: '2182 sayılı Kanun (1979)', dayanak: '2182 sayılı Kanun m. 1' },
  { tarih: '1991-09-22', kod: '458', kisaAd: '458 s. KHK', ad: '458 sayılı KHK (22.09.1991)', dayanak: '458 sayılı KHK' },
  { tarih: '2005-01-15', kod: '5289', kisaAd: '5289 s.K.', ad: '5289 sayılı Kanun (15.01.2005)', dayanak: '5289 sayılı Kanun m. 1' },
  { tarih: '2016-01-15', kod: '2016-tis', kisaAd: '3. Dönem TİS m. 28', ad: '3. Dönem Toplu Sözleşme m. 28 (15.01.2016)', dayanak: '3. Dönem Toplu Sözleşme m. 28' },
];

const DISIPLIN_BASLANGIC = '2011-02-25';
const GECICI_52_TARIHI = '2024-12-27';

function tarihParcala(s: string | undefined): { y: number; a: number; g: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const y = +m[1], a = +m[2], g = +m[3];
  const d = new Date(Date.UTC(y, a - 1, g));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
  return { y, a, g };
}

const isoTarih = (y: number, a: number, g: number) =>
  `${String(y).padStart(4, '0')}-${String(a).padStart(2, '0')}-${String(g).padStart(2, '0')}`;

export function tarihTr(iso: string | undefined): string {
  const p = tarihParcala(iso);
  return p ? `${String(p.g).padStart(2, '0')}.${String(p.a).padStart(2, '0')}.${p.y}` : '';
}

function tarihEkle(iso: string, fark: { yil?: number; ay?: number; gun?: number }): string {
  const s = tarihParcala(iso)!;
  const toplamAy = 12 * s.y + (s.a - 1) + 12 * (fark.yil ?? 0) + (fark.ay ?? 0);
  const y = Math.floor(toplamAy / 12);
  const a = ((toplamAy % 12) + 12) % 12 + 1;
  const aySonu = new Date(Date.UTC(y, a, 0)).getUTCDate();
  const o = new Date(Date.UTC(y, a - 1, Math.min(s.g, aySonu) + (fark.gun ?? 0)));
  return isoTarih(o.getUTCFullYear(), o.getUTCMonth() + 1, o.getUTCDate());
}

function tamYil(bas: string, son: string): number {
  if (son < bas) return 0;
  let yil = tarihParcala(son)!.y - tarihParcala(bas)!.y;
  if (tarihEkle(bas, { yil }) > son) yil -= 1;
  return Math.max(0, yil);
}

export function sureFarki(bas: string, son: string): SureParcasi {
  if (son <= bas) return { yil: 0, ay: 0, gun: 0 };
  const yil = tamYil(bas, son);
  let ay = 0;
  while (ay < 11 && tarihEkle(bas, { yil, ay: ay + 1 }) <= son) ay += 1;
  const sinir = tarihEkle(bas, { yil, ay });
  const gun = Math.round((Date.parse(son) - Date.parse(sinir)) / 86_400_000);
  return { yil, ay, gun };
}

export function sureMetni(s: SureParcasi): string {
  const p: string[] = [];
  if (s.yil) p.push(`${s.yil} yıl`);
  if (s.ay) p.push(`${s.ay} ay`);
  if (s.gun || !p.length) p.push(`${s.gun} gün`);
  return p.join(' ');
}

const gunSay = (s?: Partial<SureParcasi>) => 360 * (Number(s?.yil) || 0) + 30 * (Number(s?.ay) || 0) + (Number(s?.gun) || 0);
const gunToSure = (gunler: number): SureParcasi => {
  const t = Math.max(0, Math.round(gunler));
  return { yil: Math.floor(t / 360), ay: Math.floor((t % 360) / 30), gun: t % 30 };
};

export const dereceSonKademe = (derece: number) => AYLIK_GOSTERGE_TABLOSU[derece]?.length ?? 4;
const pozisyonHesapla = (derece: number, kademe: number) => (15 - derece) * 3 + (kademe - 1);
const tavanPozisyonu = (tavanDerece: number) => pozisyonHesapla(tavanDerece, dereceSonKademe(tavanDerece));

function pozisyondanDerece(pozisyon: number, tavanDerece: number) {
  const sinirli = Math.max(0, Math.min(pozisyon, tavanPozisyonu(tavanDerece)));
  const derece = Math.max(tavanDerece, 15 - Math.floor(sinirli / 3));
  const kademe = sinirli - (15 - derece) * 3 + 1;
  return {
    p: sinirli,
    derece,
    kademe,
    gosterge: AYLIK_GOSTERGE_TABLOSU[derece][kademe - 1],
  };
}

/** 142 Seri No'lu DMK Genel Tebliği: yükseköğrenim emsalleri 31 Temmuz, ortaöğrenim emsalleri 30 Haziran. */
export function emsalBitirmeTarihi(ustOgrenim: OgrenimDurumu, altMezuniyetYili: number): string | null {
  const y = Math.floor(Number(altMezuniyetYili));
  if (!(y > 1900)) return null;
  if (ustOgrenim.duzey === 'yuksek') return isoTarih(y + (ustOgrenim.sure ?? 2), 7, 31);
  const sure = ustOgrenim.duzey === 'lise' && y >= 2005 ? 4 : 3;
  return isoTarih(y + sure, 6, 30);
}

/** Girilen derece ve kademe çerçevesinde önceki/sonraki kademe ve derece aşamalarını döndürür. */
export function oncekiVeSonrakiAsamalar(derece: number, kademe: number, tavanDerece: number): DereceAsamasi[] {
  const poz = pozisyonHesapla(derece, kademe);
  const tavanPoz = tavanPozisyonu(tavanDerece);
  const ham: { anahtar: DereceAsamasi['anahtar']; etiket: string; p: number; d?: number; k?: number }[] = [];

  if (derece < 15) {
    const od = derece + 1;
    const ok = Math.min(kademe, dereceSonKademe(od));
    ham.push({ anahtar: 'oncekiDerece', etiket: 'Önceki derece', p: pozisyonHesapla(od, ok), d: od, k: ok });
  }
  if (poz > 0) {
    const okPoz = poz - 1;
    const od = pozisyondanDerece(okPoz, 1);
    ham.push({ anahtar: 'oncekiKademe', etiket: 'Önceki kademe', p: okPoz, d: od.derece, k: od.kademe });
  }
  ham.push({ anahtar: 'mevcut', etiket: 'Mevcut durum', p: poz, d: derece, k: kademe });
  if (poz < tavanPoz) {
    const skPoz = poz + 1;
    const sd = pozisyondanDerece(skPoz, tavanDerece);
    ham.push({ anahtar: 'sonrakiKademe', etiket: 'Sonraki kademe', p: skPoz, d: sd.derece, k: sd.kademe });
  }
  if (derece > tavanDerece) {
    const sd = derece - 1;
    const sk = Math.min(kademe, dereceSonKademe(sd));
    ham.push({ anahtar: 'sonrakiDerece', etiket: 'Sonraki derece', p: pozisyonHesapla(sd, sk), d: sd, k: sk });
  }

  return ham.map(item => {
    const d = item.d!;
    const k = item.k!;
    return {
      anahtar: item.anahtar,
      etiket: item.etiket,
      derece: d,
      kademe: k,
      dereceKademe: `${d}/${k}`,
      gosterge: AYLIK_GOSTERGE_TABLOSU[d][k - 1],
    };
  });
}

function bosHataSonucu(hatalar: string[]): DereceKademeSonucu {
  return {
    hata: hatalar.join(' '),
    hatalar,
    derece: 9,
    kademe: 1,
    gosterge: 620,
    giris: { derece: 9, kademe: 1 },
    ogrenimGirisi: { derece: 9, kademe: 1 },
    tavan: { derece: 1, kademe: 4 },
    ogrenimTavani: 1,
    ogrenimAdi: '',
    tavandaMi: false,
    ekler: [],
    birDereceTarihi: null,
    ilaveDereceKanunu: null,
    kadroyaGecisOzeti: null,
    disiplinKademesi: 0,
    m37: false,
    esasTarih: '',
    emsalTarihi: null,
    sayilanYil: 0,
    memuriyetSuresi: { yil: 0, ay: 0, gun: 0 },
    sayilanHizmet: { yil: 0, ay: 0, gun: 0 },
    sureDuzeltmeleri: {
      kalemler: [],
      sayilan: { yil: 0, ay: 0, gun: 0 },
      sayilmayan: { yil: 0, ay: 0, gun: 0 },
      ayliksizIzin: { yil: 0, ay: 0, gun: 0 },
      durdurma: { yil: 0, ay: 0, gun: 0 },
      ozelSiniraTakildi: false,
    },
    sonrakiDegisim: null,
    sonrakiDerece: null,
    tavanTarihi: null,
    tavanSonu: { derece: 1, kademe: 4 },
    gecmis: [],
    gelecek: [],
    notlar: [],
    emsalAnalizi: null,
    adimlar: [],
    asamaMatrisi: [],
    ozetMetin: '',
  };
}

/** 657 sayılı Devlet Memurları Kanunu'na göre derece, kademe, 4/B → 4/A geçişi, emsal intibakı ve terfi takvimi hesaplar. */
export function hesaplaDereceKademe(girdi: DereceKademeGirdisi): DereceKademeSonucu {
  const hatalar: string[] = [];
  const sozlesmeliGecis = girdi.calismaTuru === 'sozlesmeli-kadro';
  const gecisDayanagi = KADROYA_GECIS_DAYANAKLARI.find(d => d.id === girdi.kadroyaGecisDayanagi) ?? KADROYA_GECIS_DAYANAKLARI[0];
  const ogrenim = OGRENIM_DURUMLARI.find(o => o.id === girdi.ogrenim);
  if (!ogrenim) hatalar.push('Öğrenim durumunu seçin.');
  if (!tarihParcala(girdi.baslamaTarihi)) {
    hatalar.push(sozlesmeliGecis ? 'Kadroya (4/A) geçiş tarihini girin.' : 'Memuriyete başlama tarihini girin.');
  }
  if (!tarihParcala(girdi.hesapTarihi)) hatalar.push('Hesap tarihini girin.');
  if (!hatalar.length && girdi.hesapTarihi < girdi.baslamaTarihi) {
    hatalar.push(
      sozlesmeliGecis
        ? 'Hesap tarihi, kadroya geçiş tarihinden önce olamaz.'
        : 'Hesap tarihi, memuriyete başlama tarihinden önce olamaz.',
    );
  }
  if (!hatalar.length && girdi.baslamaTarihi < '1950-01-01') {
    hatalar.push('Memuriyete başlama tarihi 1950 yılından önce olamaz.');
  }

  if (sozlesmeliGecis) {
    if (!tarihParcala(girdi.sozlesmeliBaslamaTarihi)) {
      hatalar.push('Sözleşmeli (4/B) göreve başlama tarihini girin.');
    } else if (girdi.sozlesmeliBaslamaTarihi! < '1950-01-01') {
      hatalar.push('Sözleşmeli başlama tarihi 1950 yılından önce olamaz.');
    } else if (tarihParcala(girdi.baslamaTarihi) && girdi.sozlesmeliBaslamaTarihi! > girdi.baslamaTarihi) {
      hatalar.push('Sözleşmeli başlama tarihi, kadroya geçiş tarihinden sonra olamaz.');
    }
  }

  const ustVar = Boolean(girdi.ustOgrenimMemuriyette);
  const ilkOgrenim = ustVar ? OGRENIM_DURUMLARI.find(o => o.id === girdi.ilkOgrenim) ?? null : null;
  let emsalTarihi: string | null = null;
  const referansIlkBaslama = sozlesmeliGecis ? girdi.sozlesmeliBaslamaTarihi! : girdi.baslamaTarihi;

  if (ustVar && !hatalar.length && ogrenim) {
    if (!ilkOgrenim) {
      hatalar.push('Memuriyete girerken sahip olduğunuz öğrenimi seçin.');
    } else if (pozisyonHesapla(...ilkOgrenim.giris) >= pozisyonHesapla(...ogrenim.giris)) {
      hatalar.push('Memuriyete giriş öğrenimi, sonradan bitirilen öğrenimden düşük olmalıdır.');
    }
    if (!tarihParcala(girdi.ustBitirmeTarihi)) {
      hatalar.push('Üst öğrenimi bitirdiğiniz tarihi girin.');
    } else if (girdi.ustBitirmeTarihi! < referansIlkBaslama) {
      hatalar.push('Üst öğrenimi göreve başlamadan önce bitirdiyseniz "Memuriyete girmeden önce" seçeneğini seçin.');
    }
    emsalTarihi = emsalBitirmeTarihi(ogrenim, girdi.altMezuniyetYili ?? 0);
    if (!emsalTarihi) {
      hatalar.push('Bir alt öğrenimi (örneğin liseyi) bitirdiğiniz yılı girin.');
    }
  }

  if (hatalar.length || !ogrenim) return bosHataSonucu(hatalar);

  // Önceki hizmetler (4/B geçiş + manuel kalemler), askerlik, aylıksız izin ve durdurma cezası
  const kalemler: DereceKademeSonucu['sureDuzeltmeleri']['kalemler'] = [];
  let digerSayilanGun = 0;
  let ozelKalanGun = 4320; // 12 yıl (657 m. 36/C özel sektör sınırı)
  let ozelSiniraTakildi = false;

  let netBaslangic4b = girdi.baslamaTarihi;
  let sozlesmeliSure: SureParcasi = { yil: 0, ay: 0, gun: 0 };
  if (sozlesmeliGecis) {
    const sozBas = girdi.sozlesmeliBaslamaTarihi!;
    const boslukAy = Math.max(0, Math.floor(Number(girdi.sozlesmeliBosluk?.ay) || 0));
    const boslukGun = Math.max(0, Math.floor(Number(girdi.sozlesmeliBosluk?.gun) || 0));
    const rawNet4b = tarihEkle(sozBas, { ay: boslukAy, gun: boslukGun });
    netBaslangic4b = rawNet4b < girdi.baslamaTarihi ? rawNet4b : girdi.baslamaTarihi;
    const brut4b = sureFarki(sozBas, girdi.baslamaTarihi);
    sozlesmeliSure = netBaslangic4b < girdi.baslamaTarihi ? sureFarki(netBaslangic4b, girdi.baslamaTarihi) : { yil: 0, ay: 0, gun: 0 };
    if (gunSay(brut4b) > 0) {
      kalemler.push({
        ad: `Sözleşmeli (4/B) hizmet süresi (${gecisDayanagi.kisaAd})`,
        girilen: brut4b,
        sayilan: sozlesmeliSure,
        dayanak: gecisDayanagi.dayanak,
      });
    }
  }

  for (const h of girdi.oncekiHizmetler ?? []) {
    const tanim = ONCEKI_HIZMET_TURLERI.find(t => t.id === h.tur);
    const g = gunSay(h);
    if (!tanim || g <= 0) continue;
    let esas = g;
    if (tanim.ozel) {
      esas = Math.min(g, ozelKalanGun);
      if (esas < g) ozelSiniraTakildi = true;
      ozelKalanGun -= esas;
    }
    if (tanim.azamiYil) {
      esas = Math.min(esas, 360 * tanim.azamiYil);
    }
    const eklenen = Math.floor(esas * tanim.oran);
    digerSayilanGun += eklenen;
    kalemler.push({ ad: tanim.ad, girilen: gunToSure(g), sayilan: gunToSure(eklenen), dayanak: tanim.dayanak });
  }

  const askerlikGun = gunSay(girdi.askerlik);
  if (askerlikGun > 0) {
    digerSayilanGun += askerlikGun;
    kalemler.push({
      ad: 'Memuriyetten önce yapılan askerlik',
      girilen: gunToSure(askerlikGun),
      sayilan: gunToSure(askerlikGun),
      dayanak: '657 m. 84',
    });
  }

  const izinGun = gunSay(girdi.ayliksizIzin);
  const durdurmaGun = 360 * Math.max(0, Math.floor(Number(girdi.durdurmaYili) || 0));
  const digerSayilanSure = gunToSure(digerSayilanGun);
  const toplamSayilanSure = gunToSure(gunSay(sozlesmeliSure) + digerSayilanGun);
  const sureDuzeltmeleri = {
    kalemler,
    sayilan: toplamSayilanSure,
    sayilmayan: gunToSure(izinGun + durdurmaGun),
    ayliksizIzin: gunToSure(izinGun),
    durdurma: gunToSure(durdurmaGun),
    ozelSiniraTakildi,
  };

  const esasBazTarih = sozlesmeliGecis ? netBaslangic4b : girdi.baslamaTarihi;
  let kendiEsasTarih = tarihEkle(esasBazTarih, {
    yil: -digerSayilanSure.yil,
    ay: -digerSayilanSure.ay,
  });
  kendiEsasTarih = tarihEkle(kendiEsasTarih, { gun: -digerSayilanSure.gun });
  kendiEsasTarih = tarihEkle(kendiEsasTarih, {
    yil: sureDuzeltmeleri.sayilmayan.yil,
    ay: sureDuzeltmeleri.sayilmayan.ay,
  });
  kendiEsasTarih = tarihEkle(kendiEsasTarih, { gun: sureDuzeltmeleri.sayilmayan.gun });

  const birDereceDevreDisi =
    girdi.birDerece === 'yok' || girdi.birDerece === 'once-aldi' || girdi.birDerece === 'hayir';
  const ilaveDereceKanunu = birDereceDevreDisi
    ? null
    : ILAVE_DERECE_KANUNLARI.find(k => girdi.baslamaTarihi <= k.tarih) ?? null;
  const birDereceTarihi = ilaveDereceKanunu?.tarih ?? null;

  const disiplinModu: 'tumu' | 'yalniz-kadrolu' | 'kapali' =
    girdi.disiplinKademesi === false || girdi.disiplinKademesiModu === 'kapali'
      ? 'kapali'
      : girdi.disiplinKademesiModu === 'yalniz-kadrolu'
        ? 'yalniz-kadrolu'
        : 'tumu';
  const gecici52Etkin = sozlesmeliGecis && disiplinModu === 'tumu' && gecisDayanagi.id !== 'diger';

  const disiplinTarihleri = (hedefTarih: string): string[] => {
    if (disiplinModu === 'kapali') return [];
    const hamBas = gecici52Etkin ? netBaslangic4b : girdi.baslamaTarihi;
    const bas = hamBas > DISIPLIN_BASLANGIC ? hamBas : DISIPLIN_BASLANGIC;
    const ilkDonem = Number(girdi.ilkDonemYili);
    const adim1 = hamBas < DISIPLIN_BASLANGIC && ilkDonem >= 3 && ilkDonem <= 7 ? ilkDonem : 8;
    const sonCeza = tarihParcala(girdi.sonCezaTarihi) && girdi.sonCezaTarihi! > bas ? girdi.sonCezaTarihi! : null;
    const kadroSekiz = tarihEkle(girdi.baslamaTarihi, { yil: 8 });
    const geciciSinir = girdi.baslamaTarihi > GECICI_52_TARIHI ? girdi.baslamaTarihi : GECICI_52_TARIHI;

    const sonuc: string[] = [];
    const tarihEkleDisiplin = (hamTarih: string) => {
      const etkili =
        gecici52Etkin && hamTarih < kadroSekiz && hamTarih < geciciSinir ? geciciSinir : hamTarih;
      if (etkili <= hedefTarih) sonuc.push(etkili);
    };

    let t = tarihEkle(bas, { yil: adim1 });
    while (t <= hedefTarih && (!sonCeza || t <= sonCeza)) {
      tarihEkleDisiplin(t);
      t = tarihEkle(t, { yil: 8 });
    }
    if (sonCeza) {
      t = tarihEkle(sonCeza, { yil: 8 });
      while (t <= hedefTarih) {
        tarihEkleDisiplin(t);
        t = tarihEkle(t, { yil: 8 });
      }
    }
    return sonuc;
  };

  const ekHesapla = (o: OgrenimDurumu) => {
    const liste: { ad: string; pozisyon: number; dayanak: string | null }[] = [];
    const ekle = (ad: string, pozisyon: number, dayanak: string | null) => {
      if (pozisyon > 0) liste.push({ ad, pozisyon, dayanak });
    };
    const dortYil = o.duzey === 'yuksek' && (o.sure ?? 0) >= 4;
    const gorev = GOREV_GRUPLARI.find(m => m.id === girdi.meslek) ?? GOREV_GRUPLARI[0];
    if (gorev.ek && (!gorev.kosul || gorev.kosul(o))) {
      const r = gorev.ek(o);
      ekle(gorev.ad, 3 * (r.derece ?? 0) + (r.kademe ?? 0), gorev.dayanak);
    }
    const luSec = LISANSUSTU_SECENEKLERI.find(x => x.id === girdi.lisansustu);
    const luPoz = dortYil ? luSec?.pozisyon ?? 0 : 0;
    const hafizPoz = girdi.hafiz && gorev.hafiz ? 3 : 0;
    if (hafizPoz >= luPoz && hafizPoz > 0) {
      ekle('Hafızlık (Diyanet İşleri Başkanlığı personeli)', hafizPoz, '657 m. 36/A-7-b');
    } else if (luPoz > 0 && luSec) {
      ekle(luSec.ad, luPoz, '657 m. 36/A-9');
    }
    if (girdi.yeterlik && gorev.yeterlik && dortYil) {
      ekle('Özel yarışma sınavıyla yeterlik (müfettiş, uzman, kaymakam vb.)', 3, '657 m. 36/A-11');
    }
    const karSec = OGRETMEN_KARIYER_SECENEKLERI.find(x => x.id === girdi.ogretmenKariyer);
    const karPoz = gorev.kariyer ? karSec?.pozisyon ?? 0 : 0;
    if (karPoz > 0 && karSec) {
      ekle(karSec.ad, karPoz, '7528 sayılı Kanun m. 20/6');
    }
    const fazla = Math.max(0, Math.floor(Number(girdi.fazlaOgrenimYili) || 0));
    if (fazla > 0 && o.duzey !== 'yuksek' && o.duzey !== 'ilk') {
      ekle('Ortaokul veya lisede normal süreden fazla okunan yıl', fazla, '657 m. 36/A-6-b');
    }
    ekle(
      'Kalkınmada öncelikli yörede zorunlu hizmet (her 2 yıl = 1 kademe)',
      Math.floor(Math.max(0, Number(girdi.oncelikliYoreYili) || 0) / 2),
      '657 m. 64/3',
    );
    ekle('Diğer ilave kademeler', Math.max(0, Math.floor(Number(girdi.digerKademe) || 0)), null);
    return { kalemler: liste, toplam: liste.reduce((acc, x) => acc + x.pozisyon, 0) };
  };

  interface YolTanimi {
    ogrenim: OgrenimDurumu;
    esas: string;
    gecerli: string;
    ek: ReturnType<typeof ekHesapla>;
    taban: number;
  }

  const yolKur = (o: OgrenimDurumu, esas: string, gecerli: string): YolTanimi => {
    const ek = ekHesapla(o);
    return { ogrenim: o, esas, gecerli, ek, taban: pozisyonHesapla(...o.giris) + ek.toplam };
  };

  const yolDegerlendir = (yol: YolTanimi, tarih: string) => {
    const bd = birDereceTarihi && tarih >= birDereceTarihi ? 1 : 0;
    const dTarihler = disiplinTarihleri(tarih);
    const disiplin = dTarihler.length;
    const yil = tamYil(yol.esas, tarih);
    const ham = yol.taban + yil + 3 * bd + disiplin;
    let tavan = yol.ogrenim.tavan;
    const cezasizSekizYil = gecici52Etkin
      ? dTarihler.length > 0 && !(tarihParcala(girdi.sonCezaTarihi) && tarih < tarihEkle(girdi.sonCezaTarihi!, { yil: 8 }))
      : !(tarih < tarihEkle(girdi.baslamaTarihi, { yil: 8 }) || (tarihParcala(girdi.sonCezaTarihi) && tarih < tarihEkle(girdi.sonCezaTarihi!, { yil: 8 })));
    const m37 = !bd && tavan > 1 && ham >= pozisyonHesapla(tavan, 4) && cezasizSekizYil;
    if (bd || m37) tavan = Math.max(1, tavan - 1);
    const pData = pozisyondanDerece(ham, tavan);
    return { ...pData, ham, tavan, yil, bd, disiplin, m37, yol };
  };

  const yollar: YolTanimi[] = ustVar && ilkOgrenim && emsalTarihi
    ? [
        yolKur(ilkOgrenim, kendiEsasTarih, girdi.baslamaTarihi),
        yolKur(ogrenim, emsalTarihi > kendiEsasTarih ? emsalTarihi : kendiEsasTarih, girdi.ustBitirmeTarihi!),
      ]
    : [yolKur(ogrenim, kendiEsasTarih, girdi.baslamaTarihi)];

  const tarihteDurum = (tarih: string) => {
    let enIyi: (ReturnType<typeof yolDegerlendir> & { yolNo: number }) | null = null;
    yollar.forEach((y, yolNo) => {
      if (tarih < y.gecerli) return;
      const d = yolDegerlendir(y, tarih);
      if (!enIyi || d.p > enIyi.p) enIyi = { ...d, yolNo };
    });
    return enIyi!;
  };

  // Kronolojik ilerleme takvimi (hesap tarihinden +45 yıl sonrasına kadar)
  const ufuk = tarihEkle(girdi.hesapTarihi, { yil: 45 });
  const olaylar = new Map<string, string[]>();
  const olayEkle = (t: string, etiket: string) => {
    if (t < girdi.baslamaTarihi || t > ufuk) return;
    if (!olaylar.has(t)) olaylar.set(t, []);
    olaylar.get(t)!.push(etiket);
  };

  olayEkle(girdi.baslamaTarihi, 'baslama');
  for (const y of yollar) {
    if (y.gecerli > girdi.baslamaTarihi) olayEkle(y.gecerli, 'ust-ogrenim');
    let kademeYil = Math.max(1, tamYil(y.esas, girdi.baslamaTarihi));
    let t = tarihEkle(y.esas, { yil: kademeYil });
    while (t <= ufuk) {
      olayEkle(t, 'yil');
      kademeYil += 1;
      t = tarihEkle(y.esas, { yil: kademeYil });
    }
  }
  if (birDereceTarihi) olayEkle(birDereceTarihi, 'bir-derece');
  for (const t of disiplinTarihleri(ufuk)) olayEkle(t, 'disiplin');
  const m37BasReferans = gecici52Etkin
    ? netBaslangic4b > DISIPLIN_BASLANGIC
      ? netBaslangic4b
      : DISIPLIN_BASLANGIC
    : girdi.baslamaTarihi;
  for (const b of [m37BasReferans, tarihParcala(girdi.sonCezaTarihi) ? girdi.sonCezaTarihi! : null]) {
    if (b) {
      const m37Tarihi = tarihEkle(b, { yil: 8 });
      const sinir = gecici52Etkin ? (girdi.baslamaTarihi > GECICI_52_TARIHI ? girdi.baslamaTarihi : GECICI_52_TARIHI) : girdi.baslamaTarihi;
      olayEkle(m37Tarihi < sinir ? sinir : m37Tarihi, 'm37');
    }
  }

  const etiketAdlari: Record<string, string> = {
    'ust-ogrenim': 'Üst öğrenim intibakı (657 m. 36/A-12-d)',
    'bir-derece': ilaveDereceKanunu ? `İlave 1 derece (${ilaveDereceKanunu.kisaAd})` : 'İlave 1 derece verilmesi',
    disiplin: gecici52Etkin
      ? '8 yıl disiplin cezası almama kademesi (657 m. 64/4 · 7537 Geçici m. 52)'
      : '8 yıl disiplin cezası almama kademesi (657 m. 64/4)',
  };

  const takvim: TerfiSatiri[] = [];
  let onceki: ReturnType<typeof tarihteDurum> | null = null;
  for (const t of [...olaylar.keys()].sort()) {
    const simdi = tarihteDurum(t);
    if (!simdi || (onceki && simdi.p === onceki.p && simdi.derece === onceki.derece)) continue;
    const turler = olaylar.get(t)!;
    let aciklama: string;
    if (!onceki) {
      aciklama = sozlesmeliGecis ? `Kadroya geçiş (${gecisDayanagi.kisaAd}, 4/B süreleri dahil)` : 'Göreve başlama';
    } else {
      const ozel = turler.map(x => etiketAdlari[x]).filter(Boolean);
      const m37Yeni = simdi.m37 && !onceki.m37;
      const yilMetni = turler.includes('yil') ? 'Yıllık kademe ilerlemesi' : null;
      if (ozel.length) {
        aciklama = [yilMetni, ...ozel].filter(Boolean).join(' ve ');
      } else if (m37Yeni) {
        aciklama = 'Yükselinebilecek derecenin üstüne yükselme (657 m. 37)';
      } else if (simdi.derece < onceki.derece) {
        aciklama = 'Derece yükselmesi';
      } else {
        aciklama = 'Kademe ilerlemesi';
      }
      if (ozel.length && m37Yeni) aciklama += ' · m. 37 uygulandı';
    }
    takvim.push({
      tarih: t,
      derece: simdi.derece,
      kademe: simdi.kademe,
      gosterge: simdi.gosterge,
      aciklama,
      gelecek: t > girdi.hesapTarihi,
    });
    onceki = simdi;
  }

  const mevcut = tarihteDurum(girdi.hesapTarihi);
  const baslangicDurum = tarihteDurum(girdi.baslamaTarihi);
  const gecmis = takvim.filter(x => !x.gelecek);
  const gelecek = takvim.filter(x => x.gelecek);
  const tavanSonuRef = takvim[takvim.length - 1];
  const tavandaMi = gelecek.length === 0;
  const aktifYol = mevcut.yol;

  let kadroyaGecisOzeti: KadroyaGecisOzeti | null = null;
  if (sozlesmeliGecis) {
    const kacirilanKanun = ILAVE_DERECE_KANUNLARI.find(
      k => girdi.sozlesmeliBaslamaTarihi! <= k.tarih && girdi.baslamaTarihi > k.tarih,
    );
    let ilaveDereceDurumu: KadroyaGecisOzeti['ilaveDereceDurumu'];
    let ilaveDereceAciklama: string;
    if (girdi.birDerece === 'once-aldi') {
      ilaveDereceDurumu = 'mukerrer-engellendi';
      ilaveDereceAciklama = 'Daha önce başka bir kanun/KHK ilave derecesinden yararlanıldığı için mükerrer uygulanmadı.';
    } else if (ilaveDereceKanunu && mevcut.bd) {
      ilaveDereceDurumu = 'uygulandi';
      ilaveDereceAciklama = `${tarihTr(ilaveDereceKanunu.tarih)} tarihinde kadrolu statüde olunduğundan ${ilaveDereceKanunu.ad} bir defaya mahsus uygulandı.`;
    } else if (ilaveDereceKanunu) {
      ilaveDereceDurumu = 'tarih-sonrasi';
      ilaveDereceAciklama = `${ilaveDereceKanunu.ad} ilave derecesi ${tarihTr(ilaveDereceKanunu.tarih)} tarihindeki geçişle uygulanır.`;
    } else if (kacirilanKanun) {
      ilaveDereceDurumu = 'sozlesmeli-kapsam-disi';
      ilaveDereceAciklama = `${tarihTr(kacirilanKanun.tarih)} tarihinde 4/B sözleşmeli statüde bulunduğunuzdan ${kacirilanKanun.ad} uygulanmadı (Danıştay İDDK içtihadı).`;
    } else {
      ilaveDereceDurumu = 'tarih-sonrasi';
      ilaveDereceAciklama = '15.01.2016 sonrası kadroya geçişlerde yürürlükte genel ilave 1 derece düzenlemesi yoktur.';
    }
    const kadroSekizTarihi = tarihEkle(girdi.baslamaTarihi, { yil: 8 });
    const dTarihList = disiplinTarihleri(girdi.hesapTarihi);
    const gecici52Uygulandi = gecici52Etkin && (dTarihList.length > 0 || girdi.hesapTarihi >= GECICI_52_TARIHI);

    kadroyaGecisOzeti = {
      sozlesmeliBaslamaTarihi: girdi.sozlesmeliBaslamaTarihi!,
      kadroyaGecisTarihi: girdi.baslamaTarihi,
      dayanakKodu: gecisDayanagi.id,
      dayanakEtiketi: gecisDayanagi.ad,
      sozlesmeliSure,
      gecisDerece: baslangicDurum.derece,
      gecisKademe: baslangicDurum.kademe,
      gecisGosterge: baslangicDurum.gosterge,
      ilaveDereceDurumu,
      ilaveDereceAciklama,
      gecici52Uygulandi: gecici52Uygulandi && (girdi.hesapTarihi < kadroSekizTarihi || dTarihList.length > 0),
    };
  }

  // Emsale takılma analizi
  let emsalAnalizi: EmsalAnalizi | null = null;
  if (ustVar && ilkOgrenim && emsalTarihi) {
    const eski = yolDegerlendir(yollar[0], girdi.hesapTarihi);
    const emsalsizYol = yolKur(ogrenim, kendiEsasTarih, girdi.ustBitirmeTarihi!);
    const emsalsiz = yolDegerlendir(emsalsizYol, girdi.hesapTarihi);
    const emsalli = yolDegerlendir(yollar[1], girdi.hesapTarihi);

    let durum: EmsalAnalizi['durum'];
    let ozetMetin: string;
    const kesilenSure = kendiEsasTarih < emsalTarihi ? sureFarki(kendiEsasTarih, emsalTarihi) : { yil: 0, ay: 0, gun: 0 };
    const kayipKademe = Math.max(0, emsalsiz.p - emsalli.p);

    if (girdi.hesapTarihi < girdi.ustBitirmeTarihi!) {
      durum = 'henuz-bitmedi';
      ozetMetin = `Üst öğrenim bitirme tarihi (${tarihTr(girdi.ustBitirmeTarihi)}) seçili hesap tarihinden sonra olduğu için henüz intibak uygulanmadı.`;
    } else if (mevcut.yolNo === 0) {
      durum = 'eski-ogrenim-korundu';
      ozetMetin = `Üst öğrenime göre emsal sınırlı intibak (${emsalli.derece}/${emsalli.kademe}), önceki öğreniminizle ulaştığınız ${eski.derece}/${eski.kademe} seviyesini geçmediği için kazanılmış hakkınız korundu.`;
    } else if (kayipKademe > 0) {
      durum = 'emsale-takildi';
      ozetMetin = `Emsale takılma tespit edildi: Kendi hizmet sürenizle üst öğrenim ${emsalsiz.derece}/${emsalsiz.kademe} olurken, emsal başlangıç tarihi (${tarihTr(emsalTarihi)}) nedeniyle ${sureMetni(kesilenSure)} süre (${kayipKademe} kademe) kısıtlandı ve nihai sonuç ${emsalli.derece}/${emsalli.kademe} olarak belirlendi.`;
    } else {
      durum = 'emsale-takilmadi';
      ozetMetin = `Emsale takılmadınız: Emsalinizin başlama tarihi (${tarihTr(emsalTarihi)}) kendi hizmet esas tarihinizden (${tarihTr(kendiEsasTarih)}) önce olduğu için tüm hizmetiniz üst öğrenim intibakına tam sayıldı.`;
    }

    emsalAnalizi = {
      uygulandi: durum !== 'henuz-bitmedi',
      emsalTarihi,
      kendiEsasTarih,
      durum,
      kesilenSure,
      kayipKademe,
      eskiOgrenim: {
        derece: eski.derece,
        kademe: eski.kademe,
        gosterge: eski.gosterge,
        esasTarih: yollar[0].esas,
        sayilanYil: eski.yil,
      },
      emsalsizUst: {
        derece: emsalsiz.derece,
        kademe: emsalsiz.kademe,
        gosterge: emsalsiz.gosterge,
        esasTarih: emsalsizYol.esas,
        sayilanYil: emsalsiz.yil,
      },
      emsalliUst: {
        derece: emsalli.derece,
        kademe: emsalli.kademe,
        gosterge: emsalli.gosterge,
        esasTarih: yollar[1].esas,
        sayilanYil: emsalli.yil,
      },
      askerlikEmsalNotu: durum === 'emsale-takildi' && askerlikGun > 0,
      ozetMetin,
    };
  }

  // Adım adım şeffaf hesap dökümü
  const adimlar: HesapAdimi[] = [
    {
      baslik: '1. Öğrenim giriş derece/kademesi',
      deger: `${aktifYol.ogrenim.giris[0]}/${aktifYol.ogrenim.giris[1]}`,
      dayanak: '657 m. 36/A',
      aciklama: `${aktifYol.ogrenim.ad} (genel tavan: ${aktifYol.ogrenim.tavan}. derece)`,
    },
    ...(aktifYol.ek.kalemler.length
      ? [
          {
            baslik: '2. Görev / ek derece ve kademe hakları',
            deger: `+${aktifYol.ek.toplam} kademe`,
            dayanak: aktifYol.ek.kalemler.map(k => k.dayanak).filter(Boolean).join(', ') || 'Özel ek',
            aciklama: aktifYol.ek.kalemler.map(k => `${k.ad} (+${k.pozisyon})`).join('; '),
          },
        ]
      : []),
    {
      baslik: sozlesmeliGecis ? 'Kadroya geçiş sonrası fiilî memuriyet' : 'Fiilî memuriyet süresi',
      deger: sureMetni(sureFarki(girdi.baslamaTarihi, girdi.hesapTarihi)),
      dayanak: sozlesmeliGecis ? 'Kadroya geçiş → Hesap' : 'Başlama → Hesap',
      aciklama: `${tarihTr(girdi.baslamaTarihi)} – ${tarihTr(girdi.hesapTarihi)}`,
    },
    ...(kadroyaGecisOzeti
      ? [
          {
            baslik: 'Kadroya geçiş anındaki başlangıç intibakı',
            deger: `${kadroyaGecisOzeti.gecisDerece}/${kadroyaGecisOzeti.gecisKademe} · Gösterge ${kadroyaGecisOzeti.gecisGosterge}`,
            dayanak: gecisDayanagi.dayanak,
            aciklama: `${tarihTr(kadroyaGecisOzeti.kadroyaGecisTarihi)} geçiş tarihinde ${sureMetni(kadroyaGecisOzeti.sozlesmeliSure)} 4/B süresi sayılarak.`,
          },
        ]
      : []),
    ...(sureDuzeltmeleri.kalemler.length
      ? [
          {
            baslik: 'Memuriyet öncesi sayılan hizmetler',
            deger: `+${sureMetni(sureDuzeltmeleri.sayilan)}`,
            dayanak: sureDuzeltmeleri.kalemler.map(k => k.dayanak).join(', '),
            aciklama: sureDuzeltmeleri.kalemler.map(k => `${k.ad}: ${sureMetni(k.sayilan)}`).join('; '),
          },
        ]
      : []),
    ...(gunSay(sureDuzeltmeleri.sayilmayan) > 0
      ? [
          {
            baslik: 'Düşülen süreler (aylıksız izin / ceza)',
            deger: `−${sureMetni(sureDuzeltmeleri.sayilmayan)}`,
            dayanak: '657 m. 108 / m. 125/D',
            aciklama: 'Aylıksız izin ve kademe durdurma süreleri ilerlemede sayılmaz.',
          },
        ]
      : []),
    ...(emsalAnalizi
      ? [
          {
            baslik: 'Emsal tarih karşılaştırması',
            deger: emsalAnalizi.durum === 'emsale-takildi' ? `Emsale takıldı (−${emsalAnalizi.kayipKademe} kademe)` : `Esas: ${tarihTr(aktifYol.esas)}`,
            dayanak: '657 m. 36/A-12-d · 142 Tebliğ',
            aciklama: `Emsal başlangıcı: ${tarihTr(emsalAnalizi.emsalTarihi)} · Kendi esas tarihiniz: ${tarihTr(emsalAnalizi.kendiEsasTarih)}`,
          },
        ]
      : []),
    {
      baslik: 'Değerlendirilen yıllık terfi adedi',
      deger: `+${mevcut.yil} yıl (${Math.floor(mevcut.yil / 3)} derece, ${mevcut.yil % 3} kademe)`,
      dayanak: '657 m. 64 & 68',
      aciklama: `Esas tarihten (${tarihTr(aktifYol.esas)}) hesap tarihine tam yıl ilerlemesi`,
    },
    ...(mevcut.bd && ilaveDereceKanunu
      ? [
          {
            baslik: 'İlave 1 derece uygulaması (bir defaya mahsus)',
            deger: '+1 derece (+3 kademe)',
            dayanak: ilaveDereceKanunu.dayanak,
            aciklama: `${tarihTr(ilaveDereceKanunu.tarih)} tarihinde görevde olduğunuz için bir kez uygulandı (tavan da 1 derece açılır).`,
          },
        ]
      : []),
    ...(girdi.birDerece === 'once-aldi'
      ? [
          {
            baslik: 'İlave 1 derece (mükerrer yararlanma yasağı)',
            deger: 'Uygulanmadı',
            dayanak: '5289 s.K. / 2016 TİS m. 28',
            aciklama: 'Daha önce benzer düzenlemeden bir kez yararlanıldığı için mükerrer ilave derece verilmez.',
          },
        ]
      : []),
    ...(mevcut.disiplin > 0
      ? [
          {
            baslik: '8 yıl disiplin cezası almama hakkı',
            deger: `+${mevcut.disiplin} kademe`,
            dayanak: gecici52Etkin ? '657 m. 64/4 · 7537 Geçici m. 52' : '657 m. 64/4',
            aciklama: gecici52Etkin
              ? '4/B sözleşmeli ve kadrolu toplam 8 yıllık cezasız hizmet üzerinden (27.12.2024 Geçici m. 52 dahil).'
              : 'Son 8 yıllık dönemlerde disiplin cezası alınmaması nedeniyle.',
          },
        ]
      : []),
    ...(mevcut.m37
      ? [
          {
            baslik: 'Tavanın 4. kademesinden üst dereceye yükselme',
            deger: `${mevcut.tavan}. dereceye yükseltildi`,
            dayanak: '657 m. 37',
            aciklama: 'Öğrenim tavanının 4. kademesinde 8 yıl cezasız hizmet tamamlandı.',
          },
        ]
      : []),
    {
      baslik: 'Nihai Kazanılmış Hak Aylığı & Gösterge',
      deger: `${mevcut.derece}/${mevcut.kademe} · Gösterge ${mevcut.gosterge}`,
      dayanak: '657 m. 43 (I Cetvel)',
      aciklama: `Uygulanabilir tavan: ${mevcut.tavan}/${dereceSonKademe(mevcut.tavan)}`,
    },
  ];

  // Notlar
  const notlar: string[] = [];
  if (emsalAnalizi?.ozetMetin) notlar.push(emsalAnalizi.ozetMetin);
  if (emsalAnalizi?.askerlikEmsalNotu) {
    notlar.push(
      'Danıştay İdari Dava Daireleri Kurulu ve 12. Daire içtihatlarında, memuriyetten önce yapılan askerlik süresinin 657 m. 84 uyarınca emsal intibak hesabında da dikkate alınması gerektiği yönünde kararlar bulunmaktadır; idare emsal tarihini askerliksiz hesaplayıp kesinti yaptıysa yargısal değerlendirme konusu olabilir.',
    );
  }
  if (kadroyaGecisOzeti) {
    notlar.push(
      `Sözleşmeli (4/B) dönemdeki ${sureMetni(kadroyaGecisOzeti.sozlesmeliSure)} hizmetiniz ${gecisDayanagi.kisaAd} uyarınca 1/1 oranında sayılarak kadroya geçiş (${tarihTr(kadroyaGecisOzeti.kadroyaGecisTarihi)}) başlangıcınız ${kadroyaGecisOzeti.gecisDerece}/${kadroyaGecisOzeti.gecisKademe} olarak hesaplandı.`,
    );
    if (kadroyaGecisOzeti.ilaveDereceDurumu === 'sozlesmeli-kapsam-disi') {
      notlar.push(kadroyaGecisOzeti.ilaveDereceAciklama);
    }
    if (disiplinModu === 'yalniz-kadrolu' || gecisDayanagi.id === 'diger') {
      notlar.push(
        '8 yıl disiplin kademesinde yalnız kadrolu süre seçildi (veya açıktan atama seçildi). 7537 sayılı Kanun Geçici m. 52 (27.12.2024) ile 657 geçici maddeleri kapsamında kadroya geçenlerin 4/B süreleri de 8 yıl hesabına dâhil edilmiştir.',
      );
    }
  }
  if (girdi.birDerece === 'once-aldi') {
    notlar.push('Daha önce 2182 s.K., 458 KHK veya 5289 s.K. ilave 1 dereceden yararlanıldığı seçildiği için mükerrer yararlanma yasağı gereğince yeniden ilave derece uygulanmadı.');
  } else if (mevcut.bd && ilaveDereceKanunu) {
    notlar.push(
      `${tarihTr(ilaveDereceKanunu.tarih)} tarihinde kadrolu görevde olduğunuz için 1 derece eklendi (${ilaveDereceKanunu.ad}; bir defaya mahsus). Bu derece öğrenim tavanını da 1 derece yukarı taşır.`,
    );
  }
  if (mevcut.disiplin) {
    notlar.push(
      gecici52Etkin
        ? `7537 sayılı Kanun Geçici m. 52 ve 657 m. 64/4 kapsamında (4/B + 4/A toplam) cezasız 8 yıl nedeniyle ${mevcut.disiplin} kademe eklendi.`
        : `Son 8 yılda disiplin cezası almama koşuluyla ${mevcut.disiplin} kademe eklendi (657 m. 64/4). Kurumunuz henüz işlemediyse sonuç ${mevcut.disiplin} kademe düşük görünebilir.`,
    );
  }
  if (mevcut.m37) {
    notlar.push('Yükselinebilecek derecenin 4. kademesine ulaştığınız ve son 8 yılda disiplin cezası almadığınız için kazanılmış hak aylığınız kadro şartı aranmaksızın 1 üst dereceye yükseltildi (657 m. 37).');
  }
  if (ozelSiniraTakildi) {
    notlar.push('Özel sektörde geçen hizmet sürelerinin en fazla 12 yılı değerlendirmeye alınır (657 m. 36/C). 12 yılı aşan kısım hesaba katılmadı.');
  }
  if ((Number(girdi.fazlaOgrenimYili) || 0) > 0 && aktifYol.ogrenim.duzey === 'yuksek') {
    notlar.push('Yükseköğrenim mezunlarına lisede okunan hazırlık sınıfı kademesinin verilip verilmeyeceği yargı kararlarında tartışmalıdır; genel hesapta eklenmedi.');
  }
  const seciliGorev = GOREV_GRUPLARI.find(m => m.id === girdi.meslek);
  if (seciliGorev?.ek && seciliGorev.kosul && !seciliGorev.kosul(aktifYol.ogrenim)) {
    notlar.push('Seçtiğiniz görev grubu için öngörülen ek derece, seçili öğrenim düzeyi şartı sağlamadığı için uygulanmadı.');
  }
  if (girdi.meslek === 'emniyet') {
    notlar.push('Emniyet hizmetleri sınıfında yükselinebilecek derece rütbeye göre ayrıca belirlenir (657 m. 36/B-3).');
  }
  if (girdi.hesapTarihi < tarihEkle(girdi.baslamaTarihi, { yil: 1 }) && kalemler.length > 0) {
    notlar.push('Memuriyet öncesi askerlik ve önceki hizmetler adaylık süresi tamamlanıp asalet tasdik edildikten sonra kademe/dereceye işlenir (657 m. 84).');
  }
  if (tavandaMi) {
    notlar.push(`Bu öğrenim durumu ve haklarla yükselebileceğiniz son derece ve kademeye (${mevcut.derece}/${mevcut.kademe}) ulaşılmıştır.`);
  }

  const gelecekIlk = gelecek[0] ?? null;
  const gelecekDerece = gelecek.find(x => x.derece < mevcut.derece) ?? null;
  const asamaMatrisi = oncekiVeSonrakiAsamalar(mevcut.derece, mevcut.kademe, mevcut.tavan);

  const ozetMetin = kadroyaGecisOzeti
    ? `${tarihTr(kadroyaGecisOzeti.sozlesmeliBaslamaTarihi)} tarihinde 4/B sözleşmeli olarak başlayıp ${tarihTr(kadroyaGecisOzeti.kadroyaGecisTarihi)} tarihinde ${gecisDayanagi.kisaAd} ile kadroya (${kadroyaGecisOzeti.gecisDerece}/${kadroyaGecisOzeti.gecisKademe}) geçen ${aktifYol.ogrenim.ad.toLocaleLowerCase('tr-TR')} mezunu personel, ${tarihTr(girdi.hesapTarihi)} itibarıyla ${mevcut.yil} tam hizmet yılı üzerinden ${mevcut.derece}. derece ${mevcut.kademe}. kademeye (aylık gösterge ${mevcut.gosterge}) ulaşır.${gelecekIlk ? ` Bir sonraki terfi tarihi ${tarihTr(gelecekIlk.tarih)} (${gelecekIlk.derece}/${gelecekIlk.kademe}).` : ' Öğrenim tavanına ulaşılmıştır.'}`
    : `${tarihTr(girdi.baslamaTarihi)} tarihinde göreve başlayan ${aktifYol.ogrenim.ad.toLocaleLowerCase('tr-TR')} mezunu bir memur, ${tarihTr(girdi.hesapTarihi)} itibarıyla ${mevcut.yil} tam hizmet yılı üzerinden ${mevcut.derece}. derece ${mevcut.kademe}. kademeye (aylık gösterge ${mevcut.gosterge}) ulaşır.${gelecekIlk ? ` Bir sonraki terfi tarihi ${tarihTr(gelecekIlk.tarih)} (${gelecekIlk.derece}/${gelecekIlk.kademe}).` : ' Öğrenim tavanına ulaşılmıştır.'}`;

  return {
    hata: null,
    hatalar: [],
    derece: mevcut.derece,
    kademe: mevcut.kademe,
    gosterge: mevcut.gosterge,
    giris: { derece: baslangicDurum.derece, kademe: baslangicDurum.kademe },
    ogrenimGirisi: { derece: aktifYol.ogrenim.giris[0], kademe: aktifYol.ogrenim.giris[1] },
    tavan: { derece: mevcut.tavan, kademe: dereceSonKademe(mevcut.tavan) },
    ogrenimTavani: aktifYol.ogrenim.tavan,
    ogrenimAdi: aktifYol.ogrenim.ad,
    tavandaMi,
    ekler: aktifYol.ek.kalemler,
    birDereceTarihi: mevcut.bd ? birDereceTarihi : null,
    ilaveDereceKanunu: mevcut.bd ? ilaveDereceKanunu : null,
    kadroyaGecisOzeti,
    disiplinKademesi: mevcut.disiplin,
    m37: mevcut.m37,
    esasTarih: aktifYol.esas,
    emsalTarihi: ustVar ? emsalTarihi : null,
    sayilanYil: mevcut.yil,
    memuriyetSuresi: sureFarki(girdi.baslamaTarihi, girdi.hesapTarihi),
    sayilanHizmet: sureFarki(aktifYol.esas, girdi.hesapTarihi),
    sureDuzeltmeleri,
    sonrakiDegisim: gelecekIlk,
    sonrakiDerece: gelecekDerece,
    tavanTarihi: tavandaMi ? null : tavanSonuRef.tarih,
    tavanSonu: { derece: tavanSonuRef.derece, kademe: tavanSonuRef.kademe },
    gecmis,
    gelecek,
    notlar,
    emsalAnalizi,
    adimlar,
    asamaMatrisi,
    ozetMetin,
  };
}

export interface UnvanFarkSecenekleri {
  donemBaslangic: string;
  unvanKod: number;
  unvanKosulu?: string;
  mezuniyet: 1 | 2;
  kanun: 5510 | 5434;
  gorevYeri: 'istanbul' | 'buyuksehir' | 'diger';
  evliAile?: boolean;
  hizmetYili: number;
  derece: number;
  kademe: number;
  tavanDerece: number;
  ogretmenKariyer?: 1 | 2 | 3;
  k: MaasKatsayilari;
  p: MaasParametreleri;
  dereceler: DereceSatiri[];
}

function tekDurumMaas(
  opt: Pick<UnvanFarkSecenekleri, 'donemBaslangic' | 'unvanKod' | 'unvanKosulu' | 'mezuniyet' | 'kanun' | 'gorevYeri' | 'evliAile' | 'hizmetYili' | 'k' | 'p' | 'dereceler'> & {
    dereceKademe: string;
    ogretmenKariyer?: 1 | 2 | 3;
  },
) {
  const aile = opt.evliAile
    ? { esCalismiyor: true, cocuk: { kucuk: 1, buyuk: 1, engelliKucuk: 0, engelliBuyuk: 0 }, sendika: true }
    : { esCalismiyor: false, cocuk: { kucuk: 0, buyuk: 0, engelliKucuk: 0, engelliBuyuk: 0 }, sendika: false };

  const g: MaasGirdi = {
    kip: 'maas',
    ay: 7,
    unvan: opt.unvanKod,
    unvanKosulu: opt.unvanKosulu || undefined,
    derece: opt.dereceKademe,
    hizmetYili: opt.hizmetYili,
    mezuniyet: opt.mezuniyet,
    ...aile,
    polsan: false,
    ilksan: false,
    tasinirYetkili: false,
    bes: false,
    gorevYeri: opt.gorevYeri,
    yabanciDil: '',
    kanun: opt.kanun,
    haciz: 0,
    oncekiMatrah: 0,
    kullanilanGvIstisna: 0,
    kullanilanDvIstisna: 0,
    ogretmen: { kariyer: opt.ogretmenKariyer ?? 1, belletici: false, altGorev: 0, alan: 0 },
  };

  const ekGosterge = unvanEkGostergesi(g, opt.p, opt.dereceler);
  const r = memurMaas(g, opt.k, opt.p, opt.dereceler);
  const q = new URLSearchParams({
    donem: opt.donemBaslangic,
    unvan: String(opt.unvanKod),
    derece: opt.dereceKademe,
    hizmetYili: String(opt.hizmetYili),
    mezuniyet: String(opt.mezuniyet),
    kanun: String(opt.kanun),
    esCalismiyor: aile.esCalismiyor ? '1' : '0',
    kucuk: String(aile.cocuk.kucuk),
    buyuk: String(aile.cocuk.buyuk),
    sendika: aile.sendika ? '1' : '0',
    bes: '0',
  });
  if (opt.unvanKosulu) q.set('unvanKosulu', opt.unvanKosulu);

  if (r.eksik) {
    return {
      ekGosterge,
      ozelHizmetOrani: null,
      ekOdemeOrani: null,
      netMaas: null,
      eksikNedeni: r.eksikNedeni,
      hesapHref: `/memur-maas-hesaplama/?${q.toString()}`,
    };
  }

  const ozSatir = r.gelirler.find(s => s.ad.includes('Özel hizmet'));
  const ekSatir = r.gelirler.find(s => s.ad.includes('Ek ödeme'));

  return {
    ekGosterge,
    ozelHizmetOrani: ozSatir?.oran ?? null,
    ekOdemeOrani: ekSatir?.oran ?? null,
    netMaas: Math.round(r.net * 100) / 100,
    eksikNedeni: undefined,
    hesapHref: `/memur-maas-hesaplama/?${q.toString()}`,
  };
}

/** Seçili ünvan için önceki/mevcut/sonraki derece ve kademeler arası net maaş, gösterge ve ek gösterge farklarını hesaplar. */
export function unvanAsamaMaasFarklari(opt: UnvanFarkSecenekleri): UnvanMaasFarkSatiri[] {
  const asamalar = oncekiVeSonrakiAsamalar(opt.derece, opt.kademe, opt.tavanDerece);
  const sonuclar = asamalar.map(a => {
    const m = tekDurumMaas({ ...opt, dereceKademe: a.dereceKademe });
    return {
      anahtar: a.anahtar,
      etiket: a.etiket,
      dereceKademe: a.dereceKademe,
      gosterge: a.gosterge,
      ...m,
    };
  });

  const mevcutNet = sonuclar.find(x => x.anahtar === 'mevcut')?.netMaas ?? null;
  return sonuclar.map(s => {
    const aylikFark = s.netMaas !== null && mevcutNet !== null ? Math.round((s.netMaas - mevcutNet) * 100) / 100 : null;
    const yillikFark = aylikFark !== null ? Math.round(aylikFark * 12 * 100) / 100 : null;
    return { ...s, aylikFark, yillikFark };
  });
}

export type OneriMaasSecenekleri =
  | (Omit<UnvanFarkSecenekleri, 'derece' | 'kademe' | 'tavanDerece' | 'hizmetYili'> & { unvanAd?: string })
  | null;

/** Kişinin mevcut durumuna göre üst öğrenim, lisansüstü, görev ve kariyer yükseltme önerilerini yıllık/aylık maaş katkısıyla hesaplar. */
export function hesaplaYukseltmeOnerileri(
  girdi: DereceKademeGirdisi,
  mevcutSonuc: DereceKademeSonucu,
  maasOpt: OneriMaasSecenekleri,
): YukseltmeOnerisi[] {
  if (mevcutSonuc.hata) return [];
  const aktifOgr = OGRENIM_DURUMLARI.find(o => o.id === girdi.ogrenim);
  if (!aktifOgr) return [];

  const mevcutKariyer: 1 | 2 | 3 =
    girdi.meslek === 'ogretmen'
      ? girdi.ogretmenKariyer === 'bas'
        ? 3
        : girdi.ogretmenKariyer === 'uzman'
          ? 2
          : 1
      : 1;
  const mevcutMaas = maasOpt
    ? tekDurumMaas({
        ...maasOpt,
        hizmetYili: mevcutSonuc.sayilanYil,
        dereceKademe: `${mevcutSonuc.derece}/${mevcutSonuc.kademe}`,
        ogretmenKariyer: maasOpt.ogretmenKariyer ?? mevcutKariyer,
      })
    : null;

  const oneriler: YukseltmeOnerisi[] = [];
  const dortYil = aktifOgr.duzey === 'yuksek' && (aktifOgr.sure ?? 0) >= 4;
  const mevcutPoz = pozisyonHesapla(mevcutSonuc.derece, mevcutSonuc.kademe);
  const gorev = GOREV_GRUPLARI.find(m => m.id === girdi.meslek) ?? GOREV_GRUPLARI[0];

  const adayEkle = (opt: {
    id: string;
    baslik: string;
    dayanak: string;
    adayGirdi: DereceKademeGirdisi;
    adayOgretmenKariyer?: 1 | 2 | 3;
    aciklama: string;
    uyari?: string;
    sadecePozisyonFarkiZorunlu?: boolean;
  }) => {
    const r = hesaplaDereceKademe(opt.adayGirdi);
    if (r.hata) return;
    const yeniPoz = pozisyonHesapla(r.derece, r.kademe);
    const kademeKazanci = yeniPoz - mevcutPoz;
    const tavanKazanci = mevcutSonuc.tavan.derece - r.tavan.derece;
    const adayOgr = OGRENIM_DURUMLARI.find(o => o.id === opt.adayGirdi.ogrenim);
    const yeniMezuniyet: 1 | 2 = adayOgr?.duzey === 'yuksek' ? 1 : 2;

    const adayMaas = maasOpt
      ? tekDurumMaas({
          ...maasOpt,
          mezuniyet: yeniMezuniyet,
          hizmetYili: r.sayilanYil,
          dereceKademe: `${r.derece}/${r.kademe}`,
          ogretmenKariyer: opt.adayOgretmenKariyer ?? mevcutKariyer,
        })
      : null;

    const aylikKatki =
      adayMaas?.netMaas !== null && adayMaas?.netMaas !== undefined && mevcutMaas?.netMaas !== null && mevcutMaas?.netMaas !== undefined
        ? Math.round((adayMaas.netMaas - mevcutMaas.netMaas) * 100) / 100
        : null;
    const yillikKatki = aylikKatki !== null ? Math.round(aylikKatki * 12 * 100) / 100 : null;
    const ekGostergeFark =
      adayMaas?.ekGosterge !== null && adayMaas?.ekGosterge !== undefined && mevcutMaas?.ekGosterge !== null && mevcutMaas?.ekGosterge !== undefined
        ? adayMaas.ekGosterge - mevcutMaas.ekGosterge
        : 0;

    if (kademeKazanci <= 0 && tavanKazanci <= 0 && (aylikKatki ?? 0) <= 0 && ekGostergeFark <= 0) return;
    if (opt.sadecePozisyonFarkiZorunlu && kademeKazanci <= 0 && (aylikKatki ?? 0) <= 0) return;

    const parcalar: string[] = [];
    if (kademeKazanci > 0) {
      const der = Math.floor(kademeKazanci / 3);
      const kad = kademeKazanci % 3;
      const netEtki = [der ? `+${der} derece` : '', kad ? `+${kad} kademe` : ''].filter(Boolean).join(' ');
      if (netEtki) parcalar.push(netEtki);
    }
    if (tavanKazanci > 0) parcalar.push(`tavan ${r.tavan.derece}. dereceye çıkar`);
    if (ekGostergeFark > 0) parcalar.push(`+${ekGostergeFark} ek gösterge`);
    if (!parcalar.length && (aylikKatki ?? 0) > 0) parcalar.push('ek tazminat artışı');

    oneriler.push({
      id: opt.id,
      baslik: opt.baslik,
      dayanak: opt.dayanak,
      kazanim: parcalar.join(' · '),
      mevcutDereceKademe: `${mevcutSonuc.derece}/${mevcutSonuc.kademe}`,
      yeniDereceKademe: `${r.derece}/${r.kademe}`,
      mevcutGosterge: mevcutSonuc.gosterge,
      yeniGosterge: r.gosterge,
      mevcutEkGosterge: mevcutMaas?.ekGosterge ?? null,
      yeniEkGosterge: adayMaas?.ekGosterge ?? null,
      mevcutTavan: mevcutSonuc.tavan.derece,
      yeniTavan: r.tavan.derece,
      aylikKatki,
      yillikKatki,
      aciklama: opt.aciklama,
      uyari: opt.uyari,
    });
  };

  // 1. Ön lisans / Lisans tamamlama önerileri
  if (aktifOgr.duzey !== 'yuksek') {
    adayEkle({
      id: 'on-lisans',
      baslik: '2 yıllık yükseköğrenim (Ön Lisans) bitirme',
      dayanak: '657 m. 36/A & m. 36/A-12-d',
      adayGirdi: { ...girdi, ogrenim: 'yuksek-2', ustOgrenimMemuriyette: false },
      aciklama: `Giriş derecenizi ${aktifOgr.giris[0]}/${aktifOgr.giris[1]} yerine 10/2 seviyesine çeker; yükselinebilecek tavanı 1. dereceye açar.`,
      uyari: 'Memurken bitirirseniz 657 m. 36/A-12-d emsal sınırı ayrıca kontrol edilir.',
    });
  }
  if (aktifOgr.duzey !== 'yuksek' || (aktifOgr.sure ?? 0) < 4) {
    adayEkle({
      id: 'lisans',
      baslik: aktifOgr.duzey === 'yuksek' ? '4 yıllık lisans (Lisans Tamamlama) bitirme' : '4 yıllık yükseköğrenim (Lisans) bitirme',
      dayanak: '657 m. 36/A & m. 36/A-12-d',
      adayGirdi: { ...girdi, ogrenim: 'yuksek-4', ustOgrenimMemuriyette: false },
      aciklama: `Giriş seviyenizi 9/1'e ve yükselinebilecek tavanı 1. dereceye taşır; ileride yüksek lisans (+1 kademe) ve doktora (+1 derece) hakkı açar.`,
      uyari: 'Memurken bitirirseniz 142 Seri No’lu Tebliğ gereği emsal (31 Temmuz) sınırı uygulanır.',
    });
  }

  // 2. Lisansüstü eğitim (4+ yıl yükseköğrenim için)
  if (dortYil && !girdi.hafiz && girdi.lisansustu !== 'yuksek-lisans' && girdi.lisansustu !== 'doktora') {
    adayEkle({
      id: 'yuksek-lisans',
      baslik: 'Tezli / Tezsiz Yüksek Lisans tamamlama',
      dayanak: '657 m. 36/A-9',
      adayGirdi: { ...girdi, lisansustu: 'yuksek-lisans' },
      aciklama: 'Mesleğinizle ilgili veya genel yüksek lisans diploması ibraz edildiğinde kazanılmış hak aylığınıza +1 kademe eklenir.',
    });
  }
  if (dortYil && !girdi.hafiz && girdi.lisansustu !== 'doktora') {
    adayEkle({
      id: 'doktora',
      baslik: 'Doktora veya tıpta uzmanlık tamamlama',
      dayanak: '657 m. 36/A-9',
      adayGirdi: { ...girdi, lisansustu: 'doktora' },
      aciklama:
        girdi.lisansustu === 'yuksek-lisans'
          ? 'Yüksek lisans için alınan +1 kademe üzerine toplam 1 dereceye tamamlanacak şekilde +2 kademe daha eklenir.'
          : 'Kazanılmış hak aylığınıza öğrenim tavanı içinde +1 derece (+3 kademe) eklenir.',
    });
  }

  // 3. Yarışma sınavıyla yeterlik (m. 36/A-11)
  if (dortYil && !girdi.yeterlik && gorev.yeterlik) {
    adayEkle({
      id: 'yeterlik',
      baslik: 'Özel yarışma sınavıyla yeterlik (Uzman / Müfettiş / Denetçi)',
      dayanak: '657 m. 36/A-11',
      adayGirdi: { ...girdi, yeterlik: true },
      aciklama: 'Sayılan merkez/taşra kariyer mesleklerinde yardımcılık sonrası yeterlik sınavını geçerek atananlara bir defaya mahsus +1 derece verilir.',
    });
  }

  const meslekId = girdi.meslek ?? 'yok';

  // 4. Teknik Hizmetler / Mühendislik sınıfı geçişi (m. 36/A-2, A-4)
  if (meslekId === 'yok') {
    if (dortYil) {
      adayEkle({
        id: 'muhendis-sinif',
        baslik: 'Mühendislik / Mimarlık veya Sağlık Lisansiyeri unvanına atanma',
        dayanak: '657 m. 36/A-2, A-5',
        adayGirdi: { ...girdi, meslek: 'muhendis' },
        aciklama: '4+ yıllık teknik veya sağlık yükseköğrenimi bitirilip ilgili sınıfta kadroya atandığınızda girişe +1 derece eklenir.',
        uyari: 'Yalnız mezuniyet yeterli değildir; ilgili kadroya (THS/SHS) atanma şartı aranır.',
      });
    } else if (aktifOgr.duzey !== 'yuksek' || (aktifOgr.sure ?? 0) === 2) {
      adayEkle({
        id: 'teknik-hizmetler',
        baslik: '2 yıllık Teknikerlik bitirip Teknik Hizmetler kadrosuna atanma',
        dayanak: '657 m. 36/A-4',
        adayGirdi: { ...girdi, ogrenim: 'yuksek-2', ustOgrenimMemuriyette: false, meslek: 'teknik' },
        aciklama: 'Teknik Hizmetler sınıfı kadroya atandığınızda 10/2 üzerine +1 derece ilave edilir (9/2).',
        uyari: 'Teknik Hizmetler Sınıfı kadrosunda görev yapma şartı vardır.',
      });
    }
  }

  // 5. Öğretmenlik kariyer basamakları (7528 s.K. m. 20/6)
  const ogretmenMi = girdi.meslek === 'ogretmen' || Boolean(maasOpt?.unvanAd?.toLocaleLowerCase('tr-TR').includes('öğretmen'));
  if (ogretmenMi) {
    if (girdi.ogretmenKariyer !== 'uzman' && girdi.ogretmenKariyer !== 'bas') {
      adayEkle({
        id: 'uzman-ogretmen',
        baslik: 'Uzman Öğretmen unvanı alma',
        dayanak: '7528 s.K. m. 20/6',
        adayGirdi: { ...girdi, meslek: 'ogretmen', ogretmenKariyer: 'uzman' },
        adayOgretmenKariyer: 2,
        aciklama: '10 yıl öğretmenlik hizmeti ve şartların tamamlanmasıyla +1 derece ile uzman öğretmen eğitim-öğretim tazminatı sağlar.',
      });
    }
    if (girdi.ogretmenKariyer !== 'bas') {
      adayEkle({
        id: 'bas-ogretmen',
        baslik: 'Başöğretmen unvanı alma',
        dayanak: '7528 s.K. m. 20/6',
        adayGirdi: { ...girdi, meslek: 'ogretmen', ogretmenKariyer: 'bas' },
        adayOgretmenKariyer: 3,
        aciklama: 'Toplam 2 derece ilerleme (uzmanlıkta 10 yıl dahil) ve başöğretmen eğitim-öğretim tazminatı artışı sağlar.',
      });
    }
  }

  // 6. Avukatlık stajı (m. 36/A-1)
  if (meslekId === 'yok' && maasOpt?.unvanAd?.toLocaleLowerCase('tr-TR').includes('avukat')) {
    adayEkle({
      id: 'avukat-staj',
      baslik: 'Avukatlık ruhsatı / stajı saydırma',
      dayanak: '657 m. 36/A-1',
      adayGirdi: { ...girdi, ogrenim: dortYil ? girdi.ogrenim : 'yuksek-4', ustOgrenimMemuriyette: false, meslek: 'avukat-memuriyette' },
      aciklama: 'Avukatlık stajının memurken yapılması hâlinde +1 kademe, memuriyetten önce yapılması hâlinde +2 kademe eklenir.',
    });
  }

  // 7. Yaklaşan sonraki kademe / derece adımının bugünkü katkısı
  const sonrakiAdim = mevcutSonuc.gelecek[0];
  if (sonrakiAdim && !mevcutSonuc.tavandaMi) {
    const stepPozFark = pozisyonHesapla(sonrakiAdim.derece, sonrakiAdim.kademe) - mevcutPoz;
    const stepMaas = maasOpt
      ? tekDurumMaas({
          ...maasOpt,
          hizmetYili: mevcutSonuc.sayilanYil,
          dereceKademe: `${sonrakiAdim.derece}/${sonrakiAdim.kademe}`,
          ogretmenKariyer: maasOpt.ogretmenKariyer ?? mevcutKariyer,
        })
      : null;
    const aylik =
      stepMaas?.netMaas !== null && stepMaas?.netMaas !== undefined && mevcutMaas?.netMaas !== null && mevcutMaas?.netMaas !== undefined
        ? Math.round((stepMaas.netMaas - mevcutMaas.netMaas) * 100) / 100
        : null;
    const yillik = aylik !== null ? Math.round(aylik * 12 * 100) / 100 : null;
    const ekFark =
      stepMaas?.ekGosterge !== null && stepMaas?.ekGosterge !== undefined && mevcutMaas?.ekGosterge !== null && mevcutMaas?.ekGosterge !== undefined
        ? stepMaas.ekGosterge - mevcutMaas.ekGosterge
        : 0;
    if (stepPozFark > 0 || (aylik ?? 0) > 0 || ekFark > 0) {
      oneriler.push({
        id: 'yaklasan-terfi',
        baslik: `Sıradaki olağan terfi (${tarihTr(sonrakiAdim.tarih)})`,
        dayanak: '657 m. 64 & 68',
        kazanim: `+${stepPozFark} kademe${ekFark > 0 ? ` · +${ekFark} ek gösterge` : ''}`,
        mevcutDereceKademe: `${mevcutSonuc.derece}/${mevcutSonuc.kademe}`,
        yeniDereceKademe: `${sonrakiAdim.derece}/${sonrakiAdim.kademe}`,
        mevcutGosterge: mevcutSonuc.gosterge,
        yeniGosterge: sonrakiAdim.gosterge,
        mevcutEkGosterge: mevcutMaas?.ekGosterge ?? null,
        yeniEkGosterge: stepMaas?.ekGosterge ?? null,
        mevcutTavan: mevcutSonuc.tavan.derece,
        yeniTavan: mevcutSonuc.tavan.derece,
        aylikKatki: aylik,
        yillikKatki: yillik,
        aciklama: `${tarihTr(sonrakiAdim.tarih)} tarihinde "${sonrakiAdim.aciklama}" ile bugünkü katsayılar üzerinden maaşa beklenen etkisi.`,
      });
    }
  }

  return oneriler.sort((a, b) => {
    const af = a.yillikKatki ?? -1;
    const bf = b.yillikKatki ?? -1;
    if (bf !== af) return bf - af;
    return a.yeniTavan - b.yeniTavan;
  });
}
