// Nafaka Artış ve Güncel Tutar Hesaplama Motoru
// Dayanak: 4721 sayılı Türk Medeni Kanunu m. 169, 175, 182, 330, 331 ve TÜİK Yİ-ÜFE / TÜFE serileri.
import type { TuikAylikVeri } from './tuik-endeksler';

export type NafakaOlcut = 'ufe' | 'tufe' | 'ortalama' | 'elle' | 'yok';
export type NafakaOranTuru = 'yillik' | 'onikiAy';
export type NafakaEsasAy = 'artisAyi' | 'oncekiAy';
export type NafakaArtisZamani = 'yildonumu' | 'ocak' | 'ozel';

export interface TuikOranHaritasi {
  ufe: Record<string, [number | null, number | null]>;
  tufe: Record<string, [number | null, number | null]>;
}

export interface NafakaDonem {
  no: number;
  baslangic: string;
  bitis: string | null;
  tutar: number;
  oncekiTutar?: number;
  durum: 'ilk' | 'kademe' | 'artis' | 'eksiOran';
  oran: number | null;
  uygulananOran: number | null;
  oranAyi: string | null;
  detay: { ufe?: number | null; tufe?: number | null };
}

export interface NafakaBekleyen {
  tarih: string;
  oranAyi: string;
  neden: 'kapsamDisi' | 'aciklanmadi' | 'girilmedi';
  eksik: string[];
}

export interface NafakaSonuc {
  donemler: NafakaDonem[];
  guncelTutar: number;
  ilkArtis: string | null;
  bekleyen: NafakaBekleyen | null;
  eksiOranVar: boolean;
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const pad = (n: number) => String(n).padStart(2, '0');
const kurus = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function tarihParcala(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const y = Number(m[1]);
  const a = Number(m[2]);
  const g = Number(m[3]);
  const d = new Date(Date.UTC(y, a - 1, g));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
  return { y, a, g };
}

const isoTarih = (y: number, a: number, g: number) => `${y}-${pad(a)}-${pad(g)}`;

export function yilEkle(iso: string, yilFark: number) {
  const p = tarihParcala(iso)!;
  const y = p.y + yilFark;
  const maxGun = new Date(Date.UTC(y, p.a, 0)).getUTCDate();
  return isoTarih(y, p.a, Math.min(p.g, maxGun));
}

export function gunEkle(iso: string, gunFark: number) {
  const p = tarihParcala(iso)!;
  const d = new Date(Date.UTC(p.y, p.a - 1, p.g + gunFark));
  return isoTarih(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function ayEkle(ym: string, ayFark: number) {
  const [y, a] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, a - 1 + ayFark, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

export const ayAdi = (ym: string) => {
  const [y, a] = ym.split('-').map(Number);
  return `${AYLAR[a - 1]} ${y}`;
};

/** Kuruş hassasiyetinde tam sayı tabanlı yüzde artış (yarı yukarı yuvarlama). */
export function nafakaArtir(tutar: number, oran: number) {
  const carpim = Math.round(100 * tutar) * (100000 + Math.round(1000 * oran));
  const kalan = carpim % 100000;
  let tam = (carpim - kalan) / 100000;
  if (kalan >= 50000) tam += 1;
  return tam / 100;
}

/** TÜİK aylık serilerinden `{ ufe, tufe }` oran haritası oluşturur. */
export function tuikOranHaritasi(tufeAylar: readonly TuikAylikVeri[], yufeAylar: readonly TuikAylikVeri[]): TuikOranHaritasi {
  const cevir = (liste: readonly TuikAylikVeri[]) => {
    const out: Record<string, [number | null, number | null]> = {};
    for (const x of liste) {
      out[`${x.yil}-${pad(x.ay)}`] = [x.yillik ?? null, x.onIkiAyOrtalama ?? null];
    }
    return out;
  };
  return { ufe: cevir(yufeAylar), tufe: cevir(tufeAylar) };
}

export function ilkArtisTarihiBul(g: { baslangicTarihi: string; artisZamani: NafakaArtisZamani; ilkArtisTarihi?: string }) {
  if (g.artisZamani === 'ocak') return isoTarih(tarihParcala(g.baslangicTarihi)!.y + 1, 1, 1);
  if (g.artisZamani === 'ozel') return g.ilkArtisTarihi || null;
  return yilEkle(g.baslangicTarihi, 1);
}

function seriOraniOku(harita: TuikOranHaritasi, seri: 'ufe' | 'tufe', ym: string, oranTuru: NafakaOranTuru) {
  const idx = oranTuru === 'onikiAy' ? 1 : 0;
  const val = harita[seri]?.[ym]?.[idx];
  return val === null || val === undefined || Number.isNaN(Number(val)) ? null : Number(val);
}

function ilkBilinenAy(harita: TuikOranHaritasi, seri: 'ufe' | 'tufe', oranTuru: NafakaOranTuru) {
  const idx = oranTuru === 'onikiAy' ? 1 : 0;
  const aylar = Object.keys(harita[seri] || {})
    .filter((k) => harita[seri][k]?.[idx] !== null && harita[seri][k]?.[idx] !== undefined)
    .sort();
  return aylar[0] ?? null;
}

export interface NafakaGirdi {
  baslangicTarihi: string;
  tutar: number;
  olcut: NafakaOlcut;
  oranTuru?: NafakaOranTuru;
  esasAy?: NafakaEsasAy;
  artisZamani?: NafakaArtisZamani;
  ilkArtisTarihi?: string;
  elleOran?: number;
  elleOranlar?: Record<number, number>;
  hesapTarihi: string;
  bitisTarihi?: string;
  oranlar: TuikOranHaritasi;
}

/** İştirak ve yoksulluk nafakası yıllık artış tablosunu hesaplar. */
export function nafakaArtisHesapla(g: NafakaGirdi): NafakaSonuc {
  const {
    baslangicTarihi,
    olcut,
    oranTuru = 'yillik',
    esasAy = 'artisAyi',
    artisZamani = 'yildonumu',
    ilkArtisTarihi,
    elleOran,
    elleOranlar = {},
    hesapTarihi,
    bitisTarihi,
    oranlar,
  } = g;
  const tutar = Number(g.tutar);

  if (!tarihParcala(baslangicTarihi)) throw new Error('Başlangıç tarihi geçersiz.');
  if (!tarihParcala(hesapTarihi)) throw new Error('Hesap tarihi geçersiz.');
  if (!(tutar > 0)) throw new Error('Nafaka tutarı sıfırdan büyük olmalıdır.');
  if (!['ufe', 'tufe', 'ortalama', 'elle', 'yok'].includes(olcut)) throw new Error('Artış ölçütü seçilmedi.');
  if (baslangicTarihi > hesapTarihi) throw new Error('Başlangıç tarihi hesap tarihinden sonra olamaz.');
  if (bitisTarihi && (!tarihParcala(bitisTarihi) || bitisTarihi < baslangicTarihi)) {
    throw new Error('Bitiş tarihi başlangıç tarihinden önce olamaz.');
  }

  const sinirTarihi = bitisTarihi && bitisTarihi < hesapTarihi ? bitisTarihi : hesapTarihi;
  const donemler: NafakaDonem[] = [
    { no: 0, baslangic: baslangicTarihi, bitis: null, tutar: kurus(tutar), durum: 'ilk', oran: null, uygulananOran: null, oranAyi: null, detay: {} },
  ];

  if (olcut === 'yok') {
    if (bitisTarihi && bitisTarihi <= hesapTarihi) donemler[0].bitis = bitisTarihi;
    return { donemler, guncelTutar: kurus(tutar), ilkArtis: null, bekleyen: null, eksiOranVar: false };
  }

  if (artisZamani === 'ozel') {
    if (!ilkArtisTarihi || !tarihParcala(ilkArtisTarihi)) throw new Error('İlk artış tarihi geçersiz.');
    if (ilkArtisTarihi <= baslangicTarihi) throw new Error('İlk artış tarihi başlangıç tarihinden sonra olmalıdır.');
  }

  const ilkArtis = ilkArtisTarihiBul({ baslangicTarihi, artisZamani, ilkArtisTarihi });
  let guncelTutar = kurus(tutar);
  let bekleyen: NafakaBekleyen | null = null;
  let eksiOranVar = false;

  for (let i = 0; i < 200; i++) {
    const artisTarihi = artisZamani === 'yildonumu' ? yilEkle(baslangicTarihi, i + 1) : yilEkle(ilkArtis!, i);
    if (artisTarihi > sinirTarihi) break;

    const oranAyi = esasAy === 'oncekiAy' ? ayEkle(artisTarihi.slice(0, 7), -1) : artisTarihi.slice(0, 7);
    let oran: number | null = null;
    let detay: { ufe?: number | null; tufe?: number | null } = {};
    let eksik: string[] = [];

    if (olcut === 'elle') {
      const yilOzel = elleOranlar[tarihParcala(artisTarihi)!.y];
      if (yilOzel !== undefined && yilOzel !== null && !Number.isNaN(Number(yilOzel))) {
        oran = Number(yilOzel);
      } else if (elleOran !== undefined && elleOran !== null && !Number.isNaN(Number(elleOran))) {
        oran = Number(elleOran);
      } else {
        eksik = ['elle'];
      }
    } else if (olcut === 'ufe' || olcut === 'tufe') {
      const v = seriOraniOku(oranlar, olcut, oranAyi, oranTuru);
      oran = v;
      detay = { [olcut]: v };
      if (v === null) eksik = [olcut];
    } else if (olcut === 'ortalama') {
      const u = seriOraniOku(oranlar, 'ufe', oranAyi, oranTuru);
      const t = seriOraniOku(oranlar, 'tufe', oranAyi, oranTuru);
      detay = { ufe: u, tufe: t };
      if (u === null) eksik.push('ufe');
      if (t === null) eksik.push('tufe');
      if (!eksik.length) oran = (u! + t!) / 2;
    }

    if (oran === null) {
      let neden: NafakaBekleyen['neden'] = 'girilmedi';
      if (olcut !== 'elle') {
        const ilkMevcut = eksik
          .map((s) => ilkBilinenAy(oranlar, s as 'ufe' | 'tufe', oranTuru))
          .filter(Boolean)
          .sort()
          .pop();
        neden = ilkMevcut && oranAyi < ilkMevcut ? 'kapsamDisi' : 'aciklanmadi';
      }
      bekleyen = { tarih: artisTarihi, oranAyi, neden, eksik };
      break;
    }

    const uygulananOran = oran < 0 ? 0 : oran;
    if (oran < 0) eksiOranVar = true;
    const yeniTutar = nafakaArtir(guncelTutar, uygulananOran);
    donemler[donemler.length - 1].bitis = gunEkle(artisTarihi, -1);
    donemler.push({
      no: donemler.length,
      baslangic: artisTarihi,
      bitis: null,
      tutar: yeniTutar,
      oncekiTutar: guncelTutar,
      durum: oran < 0 ? 'eksiOran' : 'artis',
      oran,
      uygulananOran,
      oranAyi: olcut === 'elle' ? null : oranAyi,
      detay,
    });
    guncelTutar = yeniTutar;
  }

  if (bitisTarihi && bitisTarihi <= hesapTarihi) {
    donemler[donemler.length - 1].bitis = bitisTarihi;
  }

  return { donemler, guncelTutar, ilkArtis, bekleyen, eksiOranVar };
}

export interface TedbirKademe {
  tarih: string;
  tutar: number;
}

export interface TedbirNafakaGirdi {
  kademeler: TedbirKademe[];
  hesapTarihi: string;
  bitisTarihi?: string;
  artis?: Omit<NafakaGirdi, 'baslangicTarihi' | 'tutar' | 'hesapTarihi' | 'bitisTarihi' | 'oranlar'>;
  oranlar: TuikOranHaritasi;
}

/** Ara kararla birden fazla tutar belirlenen tedbir nafakasını ve artışlarını hesaplar. */
export function tedbirNafakasiHesapla(g: TedbirNafakaGirdi): NafakaSonuc {
  const liste = (g.kademeler || [])
    .map((x) => ({ tarih: x.tarih, tutar: Number(x.tutar) }))
    .filter((x) => x.tarih || x.tutar);
  if (!liste.length) throw new Error('En az bir ara karar tarihi ve tutar girin.');
  for (const x of liste) {
    if (!tarihParcala(x.tarih)) throw new Error('Ara karar tarihlerinden biri geçersiz.');
    if (!(x.tutar > 0)) throw new Error('Nafaka tutarları sıfırdan büyük olmalıdır.');
  }
  if (!tarihParcala(g.hesapTarihi)) throw new Error('Hesap tarihi geçersiz.');

  liste.sort((a, b) => (a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : 0));
  for (let i = 1; i < liste.length; i++) {
    if (liste[i].tarih === liste[i - 1].tarih) throw new Error('Aynı tarihte iki farklı nafaka tutarı girilemez.');
  }
  if (liste[0].tarih > g.hesapTarihi) throw new Error('Başlangıç tarihi hesap tarihinden sonra olamaz.');
  if (g.bitisTarihi && (!tarihParcala(g.bitisTarihi) || g.bitisTarihi < liste[0].tarih)) {
    throw new Error('Bitiş tarihi başlangıç tarihinden önce olamaz.');
  }
  const sinir = g.bitisTarihi && g.bitisTarihi < g.hesapTarihi ? g.bitisTarihi : g.hesapTarihi;
  if (liste.some((x) => x.tarih > sinir)) {
    throw new Error('Tutar değişikliği tarihi bitiş tarihinden sonraya denk gelemez.');
  }

  const son = liste[liste.length - 1];
  const donemler: NafakaDonem[] = liste.slice(0, -1).map((k, idx) => ({
    no: idx,
    baslangic: k.tarih,
    bitis: gunEkle(liste[idx + 1].tarih, -1),
    tutar: kurus(k.tutar),
    oncekiTutar: idx > 0 ? kurus(liste[idx - 1].tutar) : undefined,
    durum: idx === 0 ? 'ilk' : 'kademe',
    oran: null,
    uygulananOran: null,
    oranAyi: null,
    detay: {},
  }));

  const kuyruk = nafakaArtisHesapla({
    ...(g.artis || {}),
    olcut: g.artis?.olcut || 'yok',
    baslangicTarihi: son.tarih,
    tutar: son.tutar,
    hesapTarihi: g.hesapTarihi,
    bitisTarihi: g.bitisTarihi,
    oranlar: g.oranlar,
  });

  kuyruk.donemler.forEach((d, idx) => {
    const satir: NafakaDonem = { ...d, no: donemler.length };
    if (idx === 0 && donemler.length > 0) {
      satir.durum = 'kademe';
      satir.oncekiTutar = donemler[donemler.length - 1].tutar;
    }
    donemler.push(satir);
  });

  return {
    donemler,
    guncelTutar: kuyruk.guncelTutar,
    ilkArtis: kuyruk.ilkArtis,
    bekleyen: kuyruk.bekleyen,
    eksiOranVar: kuyruk.eksiOranVar,
  };
}
