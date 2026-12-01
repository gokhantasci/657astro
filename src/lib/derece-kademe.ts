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

export interface DereceKademeGirdisi {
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
  birDerece?: 'otomatik' | 'yok';
  disiplinKademesi?: boolean;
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

const DISIPLIN_BASLANGIC = '2011-02-25';
const BIR_DERECE_TARIHLERI = ['2005-01-15', '2016-01-15'] as const;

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

/** 657 sayılı Devlet Memurları Kanunu'na göre derece, kademe, emsal intibakı ve terfi takvimi hesaplar. */
export function hesaplaDereceKademe(girdi: DereceKademeGirdisi): DereceKademeSonucu {
  const hatalar: string[] = [];
  const ogrenim = OGRENIM_DURUMLARI.find(o => o.id === girdi.ogrenim);
  if (!ogrenim) hatalar.push('Öğrenim durumunu seçin.');
  if (!tarihParcala(girdi.baslamaTarihi)) hatalar.push('Memuriyete başlama tarihini girin.');
  if (!tarihParcala(girdi.hesapTarihi)) hatalar.push('Hesap tarihini girin.');
  if (!hatalar.length && girdi.hesapTarihi < girdi.baslamaTarihi) {
    hatalar.push('Hesap tarihi, memuriyete başlama tarihinden önce olamaz.');
  }
  if (!hatalar.length && girdi.baslamaTarihi < '1950-01-01') {
    hatalar.push('Memuriyete başlama tarihi 1950 yılından önce olamaz.');
  }

  const ustVar = Boolean(girdi.ustOgrenimMemuriyette);
  const ilkOgrenim = ustVar ? OGRENIM_DURUMLARI.find(o => o.id === girdi.ilkOgrenim) ?? null : null;
  let emsalTarihi: string | null = null;

  if (ustVar && !hatalar.length && ogrenim) {
    if (!ilkOgrenim) {
      hatalar.push('Memuriyete girerken sahip olduğunuz öğrenimi seçin.');
    } else if (pozisyonHesapla(...ilkOgrenim.giris) >= pozisyonHesapla(...ogrenim.giris)) {
      hatalar.push('Memuriyete giriş öğrenimi, sonradan bitirilen öğrenimden düşük olmalıdır.');
    }
    if (!tarihParcala(girdi.ustBitirmeTarihi)) {
      hatalar.push('Üst öğrenimi bitirdiğiniz tarihi girin.');
    } else if (girdi.ustBitirmeTarihi! < girdi.baslamaTarihi) {
      hatalar.push('Üst öğrenimi memuriyete başlamadan önce bitirdiyseniz "Memuriyete girmeden önce" seçeneğini seçin.');
    }
    emsalTarihi = emsalBitirmeTarihi(ogrenim, girdi.altMezuniyetYili ?? 0);
    if (!emsalTarihi) {
      hatalar.push('Bir alt öğrenimi (örneğin liseyi) bitirdiğiniz yılı girin.');
    }
  }

  if (hatalar.length || !ogrenim) return bosHataSonucu(hatalar);

  // Önceki hizmetler, askerlik, aylıksız izin ve durdurma cezası
  const kalemler: DereceKademeSonucu['sureDuzeltmeleri']['kalemler'] = [];
  let sayilanGun = 0;
  let ozelKalanGun = 4320; // 12 yıl (657 m. 36/C özel sektör sınırı)
  let ozelSiniraTakildi = false;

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
    sayilanGun += eklenen;
    kalemler.push({ ad: tanim.ad, girilen: gunToSure(g), sayilan: gunToSure(eklenen), dayanak: tanim.dayanak });
  }

  const askerlikGun = gunSay(girdi.askerlik);
  if (askerlikGun > 0) {
    sayilanGun += askerlikGun;
    kalemler.push({
      ad: 'Memuriyetten önce yapılan askerlik',
      girilen: gunToSure(askerlikGun),
      sayilan: gunToSure(askerlikGun),
      dayanak: '657 m. 84',
    });
  }

  const izinGun = gunSay(girdi.ayliksizIzin);
  const durdurmaGun = 360 * Math.max(0, Math.floor(Number(girdi.durdurmaYili) || 0));
  const sureDuzeltmeleri = {
    kalemler,
    sayilan: gunToSure(sayilanGun),
    sayilmayan: gunToSure(izinGun + durdurmaGun),
    ayliksizIzin: gunToSure(izinGun),
    durdurma: gunToSure(durdurmaGun),
    ozelSiniraTakildi,
  };

  let kendiEsasTarih = tarihEkle(girdi.baslamaTarihi, {
    yil: -sureDuzeltmeleri.sayilan.yil,
    ay: -sureDuzeltmeleri.sayilan.ay,
  });
  kendiEsasTarih = tarihEkle(kendiEsasTarih, { gun: -sureDuzeltmeleri.sayilan.gun });
  kendiEsasTarih = tarihEkle(kendiEsasTarih, {
    yil: sureDuzeltmeleri.sayilmayan.yil,
    ay: sureDuzeltmeleri.sayilmayan.ay,
  });
  kendiEsasTarih = tarihEkle(kendiEsasTarih, { gun: sureDuzeltmeleri.sayilmayan.gun });

  const birDereceTarihi = girdi.birDerece === 'yok' ? null : BIR_DERECE_TARIHLERI.find(t => girdi.baslamaTarihi <= t) ?? null;

  const disiplinTarihleri = (hedefTarih: string): string[] => {
    if (girdi.disiplinKademesi === false) return [];
    const bas = girdi.baslamaTarihi > DISIPLIN_BASLANGIC ? girdi.baslamaTarihi : DISIPLIN_BASLANGIC;
    const ilkDonem = Number(girdi.ilkDonemYili);
    const adim1 = girdi.baslamaTarihi < DISIPLIN_BASLANGIC && ilkDonem >= 3 && ilkDonem <= 7 ? ilkDonem : 8;
    const sonCeza = tarihParcala(girdi.sonCezaTarihi) && girdi.sonCezaTarihi! > bas ? girdi.sonCezaTarihi! : null;
    const sonuc: string[] = [];
    let t = tarihEkle(bas, { yil: adim1 });
    while (t <= hedefTarih && (!sonCeza || t <= sonCeza)) {
      sonuc.push(t);
      t = tarihEkle(t, { yil: 8 });
    }
    if (sonCeza) {
      t = tarihEkle(sonCeza, { yil: 8 });
      while (t <= hedefTarih) {
        sonuc.push(t);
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
    const disiplin = disiplinTarihleri(tarih).length;
    const yil = tamYil(yol.esas, tarih);
    const ham = yol.taban + yil + 3 * bd + disiplin;
    let tavan = yol.ogrenim.tavan;
    const m37 =
      !bd &&
      tavan > 1 &&
      ham >= pozisyonHesapla(tavan, 4) &&
      !(tarih < tarihEkle(girdi.baslamaTarihi, { yil: 8 }) || (tarihParcala(girdi.sonCezaTarihi) && tarih < tarihEkle(girdi.sonCezaTarihi!, { yil: 8 })));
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
  for (const b of [girdi.baslamaTarihi, tarihParcala(girdi.sonCezaTarihi) ? girdi.sonCezaTarihi! : null]) {
    if (b) olayEkle(tarihEkle(b, { yil: 8 }), 'm37');
  }

  const etiketAdlari: Record<string, string> = {
    'ust-ogrenim': 'Üst öğrenim intibakı (657 m. 36/A-12-d)',
    'bir-derece': 'İlave 1 derece verilmesi',
    disiplin: '8 yıl disiplin cezası almama kademesi (657 m. 64/4)',
  };

  const takvim: TerfiSatiri[] = [];
  let onceki: ReturnType<typeof tarihteDurum> | null = null;
  for (const t of [...olaylar.keys()].sort()) {
    const simdi = tarihteDurum(t);
    if (!simdi || (onceki && simdi.p === onceki.p && simdi.derece === onceki.derece)) continue;
    const turler = olaylar.get(t)!;
    let aciklama: string;
    if (!onceki) {
      aciklama = 'Göreve başlama';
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
      baslik: 'Fiilî memuriyet süresi',
      deger: sureMetni(sureFarki(girdi.baslamaTarihi, girdi.hesapTarihi)),
      dayanak: 'Başlama → Hesap',
      aciklama: `${tarihTr(girdi.baslamaTarihi)} – ${tarihTr(girdi.hesapTarihi)}`,
    },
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
    ...(mevcut.bd
      ? [
          {
            baslik: 'İlave 1 derece uygulaması',
            deger: '+1 derece (+3 kademe)',
            dayanak: birDereceTarihi === '2005-01-15' ? '5289 sayılı Kanun' : '3. Dönem Toplu Sözleşme m. 28',
            aciklama: `${tarihTr(birDereceTarihi!)} tarihinde görevde olduğunuz için (tavan da 1 derece açılır).`,
          },
        ]
      : []),
    ...(mevcut.disiplin > 0
      ? [
          {
            baslik: '8 yıl disiplin cezası almama hakkı',
            deger: `+${mevcut.disiplin} kademe`,
            dayanak: '657 m. 64/4',
            aciklama: 'Son 8 yıllık dönemlerde disiplin cezası alınmaması nedeniyle.',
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
  if (mevcut.bd && birDereceTarihi) {
    notlar.push(
      `${tarihTr(birDereceTarihi)} tarihinde görevde olduğunuz için 1 derece eklendi (${birDereceTarihi === '2005-01-15' ? '5289 sayılı Kanun' : '2016-2017 dönemi Toplu Sözleşmesi m. 28'}). Bu derece öğrenim tavanını da 1 derece yukarı taşır.`,
    );
  }
  if (mevcut.disiplin) {
    notlar.push(`Son 8 yılda disiplin cezası almama koşuluyla ${mevcut.disiplin} kademe eklendi (657 m. 64/4). Kurumunuz henüz işlemediyse sonuç ${mevcut.disiplin} kademe düşük görünebilir.`);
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

  const ozetMetin = `${tarihTr(girdi.baslamaTarihi)} tarihinde göreve başlayan ${aktifYol.ogrenim.ad.toLocaleLowerCase('tr-TR')} mezunu bir memur, ${tarihTr(girdi.hesapTarihi)} itibarıyla ${mevcut.yil} tam hizmet yılı üzerinden ${mevcut.derece}. derece ${mevcut.kademe}. kademeye (aylık gösterge ${mevcut.gosterge}) ulaşır.${gelecekIlk ? ` Bir sonraki terfi tarihi ${tarihTr(gelecekIlk.tarih)} (${gelecekIlk.derece}/${gelecekIlk.kademe}).` : ' Öğrenim tavanına ulaşılmıştır.'}`;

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
  k: MaasKatsayilari;
  p: MaasParametreleri;
  dereceler: DereceSatiri[];
}

/** Seçili ünvan için önceki/mevcut/sonraki derece ve kademeler arası net maaş, gösterge ve ek gösterge farklarını hesaplar. */
export function unvanAsamaMaasFarklari(opt: UnvanFarkSecenekleri): UnvanMaasFarkSatiri[] {
  const asamalar = oncekiVeSonrakiAsamalar(opt.derece, opt.kademe, opt.tavanDerece);
  const aile = opt.evliAile
    ? { esCalismiyor: true, cocuk: { kucuk: 1, buyuk: 1, engelliKucuk: 0, engelliBuyuk: 0 }, sendika: true }
    : { esCalismiyor: false, cocuk: { kucuk: 0, buyuk: 0, engelliKucuk: 0, engelliBuyuk: 0 }, sendika: false };

  const sonuclar = asamalar.map(a => {
    const g: MaasGirdi = {
      kip: 'maas',
      ay: 7,
      unvan: opt.unvanKod,
      unvanKosulu: opt.unvanKosulu || undefined,
      derece: a.dereceKademe,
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
      ogretmen: { kariyer: 1, belletici: false, altGorev: 0, alan: 0 },
    };

    const ekGosterge = unvanEkGostergesi(g, opt.p, opt.dereceler);
    const r = memurMaas(g, opt.k, opt.p, opt.dereceler);
    const q = new URLSearchParams({
      donem: opt.donemBaslangic,
      unvan: String(opt.unvanKod),
      derece: a.dereceKademe,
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
        anahtar: a.anahtar,
        etiket: a.etiket,
        dereceKademe: a.dereceKademe,
        gosterge: a.gosterge,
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
      anahtar: a.anahtar,
      etiket: a.etiket,
      dereceKademe: a.dereceKademe,
      gosterge: a.gosterge,
      ekGosterge,
      ozelHizmetOrani: ozSatir?.oran ?? null,
      ekOdemeOrani: ekSatir?.oran ?? null,
      netMaas: Math.round(r.net * 100) / 100,
      hesapHref: `/memur-maas-hesaplama/?${q.toString()}`,
    };
  });

  const mevcutNet = sonuclar.find(x => x.anahtar === 'mevcut')?.netMaas ?? null;
  return sonuclar.map(s => {
    const aylikFark = s.netMaas !== null && mevcutNet !== null ? Math.round((s.netMaas - mevcutNet) * 100) / 100 : null;
    const yillikFark = aylikFark !== null ? Math.round(aylikFark * 12 * 100) / 100 : null;
    return { ...s, aylikFark, yillikFark };
  });
}
