// gys.657.com.tr statik sayfaları (konu, soru, sınav dizinleri ve site haritası) için derleme anı yardımcıları.
// Büyük JSON'ları içe aktardığı için tarayıcı betiklerinden çağrılmaz.
import agacVeri from '../data/gys-agac.json';
import konularVeri from '../data/gys-konular.json';
import mufredat from '../data/gys-mufredat.json';
import { resmiArsivSorulari } from './gys-resmi-arsiv';
import { gysProfilYolu } from './gys-profil-yolu.mjs';
import { eskiUyarlamaHakkiBekliyor, kaynakTaslagiMi } from './gys-kaynak-kabul.mjs';

const soruPaketleri = import.meta.glob<GysSoru[]>('../data/gys-sorular*.json', {
  eager: true,
  import: 'default',
});
import {
  dugumBolumleri,
  dugumSorulari,
  dugumYolu,
  konuSorulariniBul,
  soruyuHazirla,
  type GysAgacDugum,
  type GysSoru,
  type HazirSoru,
} from './gys-motor';

export const GYS_KOK = 'https://gys.657.com.tr';
export const GYS_MARKA = '657.com.tr | GYS';

export interface GysKonuKaydi {
  no: string;
  id: string;
  grup: 'ortak' | 'alan';
  ad: string;
  kisa: string;
  kanun: string;
  bolumler: string[];
  genelKonu?: boolean;
  anahtarlar?: string[];
  mevzuatUrl: string;
}

export interface KanunKaydi {
  id: string;
  ad: string;
  kisa: string;
  kaynak: string;
  bolumler?: { id: string; ad: string }[];
}

export const gysKok = (agacVeri as { kok: GysAgacDugum }).kok;
export const gysKonular = konularVeri as GysKonuKaydi[];
export const gysKanunlar = (mufredat as { kanunlar: KanunKaydi[] }).kanunlar;
const gysHamSorular = Object.keys(soruPaketleri)
  .sort()
  .flatMap((k) => soruPaketleri[k] ?? [])
  .filter((soru) => !kaynakTaslagiMi(soru) && !eskiUyarlamaHakkiBekliyor(soru));
export const gysSorular = gysHamSorular.filter((s) => !s?.pasif);
export const gysResmiArsiv = resmiArsivSorulari(gysHamSorular);

/** Üst menü: her GYS sayfası aynı listeyi kullanır. */
// V6 menüsü. Karma adresli görünümler (#…) çalışma ekranının içindedir; diğer yollar ayrı sayfadır.
export const gysNav = [
  { href: '/', label: 'Çalış', ikon: '⌂' },
  { href: '/#denemeler', label: 'Denemeler', ikon: '◷' },
  { href: '/#tekrar', label: 'Tekrar', ikon: '↻' },
  // Mülakat ayrı bir ana kategoridir: tıklayınca bütün unvanlarda ortak 2 şıklı test başlar.
  { href: '/mulakat/', label: 'Mülakat', ikon: '◎' },
  { href: '/performans/', label: 'Gelişim', ikon: '▧' },
  { href: '/konular/', label: 'Konular', ikon: '≡' },
  { href: '/sorular/', label: 'Soru Bankası', ikon: '⚖' },
];
/** Mobil alt menü: en sık kullanılan beş görünüm. */
export const gysAltNav = gysNav.filter((n) => ['/', '/#denemeler', '/#tekrar', '/performans/'].includes(n.href));

export const gysUrl = (yol: string) => `${GYS_KOK}${yol}`;
export const konuYolu = (id: string) => `/konu/${id}/`;
export const soruYolu = (id: string) => `/soru/${id}/`;
export function sinavYolu(id: string): string {
  const [unvan, ...kategoriler] = id.split('/');
  return gysProfilYolu(unvan, kategoriler);
}

const kanunHaritasi = new Map(gysKanunlar.map((k) => [k.id, k]));
const bolumHaritasi = new Map(gysKanunlar.flatMap((k) => (k.bolumler ?? []).map((b) => [b.id, b.ad] as const)));

export const kanunKisa = (id: string) => kanunHaritasi.get(id)?.kisa ?? id;
export const kanunAd = (id: string) => kanunHaritasi.get(id)?.ad ?? id;
export const bolumAd = (id: string) => bolumHaritasi.get(id) ?? id;
export const kanunKaynak = (id: string) => kanunHaritasi.get(id)?.kaynak ?? 'https://www.mevzuat.gov.tr/';

export const SEVIYE_AD: Record<string, string> = {
  kolay: 'Kolay',
  orta: 'Orta',
  zor: 'Zor',
  akademik: 'Akademik',
  dip: 'Ayrıntı',
  belirsiz: 'Seviye belirtilmemiş',
};

/** Sorudaki bağlantıyı değil, okunur kaynak (madde) bilgisini verir. */
export function soruDayanak(s: GysSoru): string {
  if (s.madde) return s.madde;
  const temiz = (s.kaynak || '').replace(/https?:\/\/\S+/gi, '').trim();
  return temiz || kanunKisa(s.kanun);
}

export function soruMevzuatUrl(s: GysSoru): string {
  if (s.mevzuatUrl) return s.mevzuatUrl;
  if (/^https?:\/\//.test(s.kaynak)) return s.kaynak;
  return kanunKaynak(s.kanun);
}

/** Başlık ve açıklama için soru metnini kelime sınırında kısaltır. */
export function kisalt(metin: string, uzunluk: number): string {
  const tek = metin.replace(/\s+/g, ' ').trim();
  if (tek.length <= uzunluk) return tek;
  const kesik = tek.slice(0, uzunluk);
  const bosluk = kesik.lastIndexOf(' ');
  return `${(bosluk > uzunluk * 0.6 ? kesik.slice(0, bosluk) : kesik).replace(/[\s,;:–-]+$/, '')}…`;
}

// Statik sayfada şıklar her derlemede aynı sırada görünsün diye soru kimliğinden tohumlanan üreteç.
function tohumluRng(tohum: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < tohum.length; i++) {
    h ^= tohum.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function statikSoru(s: GysSoru): HazirSoru {
  return soruyuHazirla(s, 'klasik', tohumluRng(s.id));
}

export interface KonuSorulari {
  /** Konunun anahtar sözcükleriyle eşleşen sorular (uygulamadaki konu testiyle aynı küme). */
  dogrudan: GysSoru[];
  /** Konunun çalışma bölümünde olup konuya özgü olmayan sorular; yalnız ek okuma olarak gösterilir. */
  ayniBolum: GysSoru[];
}

export function konuSorulari(k: GysKonuKaydi): KonuSorulari {
  const dogrudan = konuSorulariniBul(k, gysSorular);
  const dogruSet = new Set(dogrudan.map((s) => s.id));
  const bolumSet = new Set(k.bolumler);
  return { dogrudan, ayniBolum: gysSorular.filter((s) => bolumSet.has(s.bolum) && !dogruSet.has(s.id)) };
}

/** Bir sorunun ait olduğu konular. */
export function soruKonulari(s: GysSoru): GysKonuKaydi[] {
  return gysKonular.filter((k) => konuSorulari(k).dogrudan.some((x) => x.id === s.id));
}

export interface SinavKaydi {
  dugum: GysAgacDugum;
  yol: GysAgacDugum[];
  sorular: GysSoru[];
}

/** Soru sayısı ve süresi tanımlı (seçilebilir) sınav düğümleri; ağaç sırasıyla. */
export const gysSinavlar: SinavKaydi[] = (() => {
  const liste: SinavKaydi[] = [];
  const gez = (d: GysAgacDugum) => {
    if (d.sinavSoruSayisi) {
      liste.push({ dugum: d, yol: dugumYolu(gysKok, d.id), sorular: dugumSorulari(d, gysSorular) });
    }
    for (const c of d.cocuklar ?? []) {
      if (c.tur !== 'alan' && c.tur !== 'unite') gez(c);
    }
  };
  gez(gysKok);
  return liste;
})();

/** Yolun kök ("Tüm Bakanlıklar") dışındaki adları. */
export const yolMetni = (yol: GysAgacDugum[]) =>
  yol
    .filter((d) => d.id !== gysKok.id)
    .map((d) => d.ad)
    .join(' › ');

/** Liste satırları için kısa yol: bakanlık ve (varsa) birim. Örn. "Adalet Bakanlığı › Taşra Teşkilatı". */
export const kisaYol = (yol: GysAgacDugum[]) =>
  yol
    .filter((d) => d.id !== gysKok.id)
    .slice(0, -1)
    .slice(0, 2)
    .map((d) => d.ad.replace(/\s*\([^)]*\)\s*$/, ''))
    .join(' › ');

/** Görünen sınav adında ek kodu ve soru sayısı gibi kaynak açıklamalarını göstermez. */
export const sadeAd = (ad: string) => ad
  .replace(/^\s*Ek-\d+(?:\/[A-Za-z0-9]+)?\s*[·:\-–—]\s*/i, '')
  .replace(/\s*\([^)]*\d[^)]*\)\s*$/, '')
  .trim();

export function soruSinavlari(s: GysSoru): SinavKaydi[] {
  return gysSinavlar.filter((x) => dugumBolumleri(x.dugum).has(s.bolum));
}

export interface SinavSayfasi {
  kayit: SinavKaydi;
  kategoriler: GysAgacDugum[];
}

export const gysSinavSayfalari: SinavSayfasi[] = gysSinavlar.flatMap((kayit) => {
  const sayfalar: SinavSayfasi[] = [];
  function ekle(kategoriler: GysAgacDugum[]) {
    const dugum = kategoriler.at(-1) ?? kayit.dugum;
    // Ana ekran kuponları, alan grubunun doğrudan konularıdır. Alt bölümü olmasa da bir konu sayfası açarlar.
    const anaEkranKonusu = kategoriler.length === 2 && kategoriler[0].tur === 'alan';
    if (kategoriler.length === 0 || anaEkranKonusu || (dugum.cocuklar?.length ?? 0) > 0) {
      sayfalar.push({ kayit, kategoriler });
    }
    for (const cocuk of dugum.cocuklar ?? []) ekle([...kategoriler, cocuk]);
  }
  ekle([]);
  return sayfalar;
});

/** Soru bankası sırası: ders (kanun) sırası mufredattaki gibi, ders içinde veri sırası. */
export function dersGruplari(): { kanun: string; ad: string; sorular: GysSoru[] }[] {
  const sira = gysKanunlar.map((k) => k.id);
  const gruplar = new Map<string, GysSoru[]>();
  for (const s of gysSorular) gruplar.set(s.kanun, [...(gruplar.get(s.kanun) ?? []), s]);
  return [...gruplar.entries()]
    .sort((a, b) => (sira.indexOf(a[0]) + 1 || 99) - (sira.indexOf(b[0]) + 1 || 99))
    .map(([kanun, sorular]) => ({ kanun, ad: kanunAd(kanun), sorular }));
}

export function breadcrumbLd(parcalar: { ad: string; yol: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: parcalar.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.ad,
      item: gysUrl(p.yol),
    })),
  };
}
