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
  dugumSorulari,
  dugumYolu,
  ilanSurumuneUygun,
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

/**
 * Dört bölüm, dört mürekkep (optik form tasarımı, kullanıcı onayı 17.12.2026). Üst menü ve mobil alt menü bölümleri,
 * sayfa başındaki şerit o bölümün sayfalarını gösterir. Karma adresli görünümler (#…) çalışma ekranının içindedir.
 * Mülakat ayrı bölüm değildir: her unvanın konu listesinde bir ders olarak durur (kullanıcı kararı 17.12.2026).
 */
export type GysBolumId = 'c' | 's' | 't' | 'k';
export interface GysBolum {
  id: GysBolumId;
  ad: string;
  href: string;
  sayfalar: { href: string; ad: string }[];
}
export const gysBolumler: GysBolum[] = [
  { id: 'c', ad: 'Çalış', href: '/', sayfalar: [
    { href: '/', ad: 'Soru çöz' },
    { href: '/konular/', ad: 'Konular' },
    { href: '/performans/', ad: 'Gelişim' },
  ] },
  { id: 's', ad: 'Sınav', href: '/#denemeler', sayfalar: [
    { href: '/#denemeler', ad: 'Denemeler' },
    { href: '/#kitapcik', ad: 'Kitapçık hazırla' },
    { href: '/sinavlar/', ad: 'Bütün sınavlar' },
    { href: '/canli-sinav/', ad: 'Haftanın sınavı' },
  ] },
  { id: 't', ad: 'Tekrar', href: '/#tekrar', sayfalar: [
    { href: '/#tekrar', ad: 'Yanlışlar ve kayıtlar' },
    { href: '/#oku-kart', ad: 'Kartlar' },
    { href: '/#oku-not', ad: 'Kritik süreler' },
    { href: '/#oku-sifre', ad: 'Şifreler' },
  ] },
  { id: 'k', ad: 'Kaynak', href: '/sorular/', sayfalar: [
    { href: '/sorular/', ad: 'Soru bankası' },
    { href: '/ilanlar/', ad: 'İlanlar ve mevzuat' },
    { href: '/studyo/', ad: 'Soru hazırla' },
  ] },
];
/** Sayfa yolunun bölümü: konu ve soru ayrıntıları kendi dizinlerinin bölümünde sayılır. */
export function gysBolumBul(yol: string): GysBolumId {
  if (/^\/(sinavlar|sinav|canli-sinav|adalet-bakanligi)\//.test(yol)) return 's';
  if (/^\/(sorular|soru|ilanlar|studyo)\//.test(yol)) return 'k';
  return 'c';
}
/** Şeritte işaretlenecek sayfa (ayrıntı sayfaları üst dizinini işaretler). */
export function gysAktifSayfa(yol: string): string {
  if (/^\/(konu|mulakat)\//.test(yol)) return '/konular/';
  if (yol.startsWith('/soru/')) return '/sorular/';
  if (/^\/(sinav|adalet-bakanligi)\//.test(yol)) return '/sinavlar/';
  return yol;
}
export const gysNav = gysBolumler.map((b) => ({ href: b.href, label: b.ad, bolum: b.id }));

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

/** Soru sayısı belirli sınavlar ve açıkça işaretlenmiş sınav rehberleri; ağaç sırasıyla. */
export const gysSinavlar: SinavKaydi[] = (() => {
  const liste: SinavKaydi[] = [];
  const gez = (d: GysAgacDugum) => {
    if (d.sinavSoruSayisi || d.profilSayfasi) {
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
  .replaceAll(' · ', ', ')
  .trim();

// Dersin tamamı yerine madde veya soru kimliği ile sınırlı profiller de var.
// Soru sayfasını, seçicinin kullandığı gerçek üyeliklerden üret.
const sinavlarBySoru = new Map<string, SinavKaydi[]>();
for (const sinav of gysSinavlar) {
  for (const soru of sinav.sorular) {
    const grup = sinavlarBySoru.get(soru.id);
    if (grup) grup.push(sinav);
    else sinavlarBySoru.set(soru.id, [sinav]);
  }
}

export function soruSinavlari(s: GysSoru): SinavKaydi[] {
  if (s.pasif) return [];
  return (sinavlarBySoru.get(s.id) ?? []).filter(
    (x) => ilanSurumuneUygun(s, x.dugum.ilanSurumu)
      && !(s.haricSinavIdleri?.includes(x.dugum.id)),
  );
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
