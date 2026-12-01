import { nafakaArtir, yilEkle } from './nafaka-artisi';
import { yuvarla } from './vergi';

// Kira artışı (TBK m.344): yenilenen kira yılındaki artış, bir önceki kira yılının TÜFE on iki aylık ortalama
// değişimini geçemez. Yenileme ayından önceki ayın oranı kullanılır. Sözleşmede daha düşük oran varsa o uygulanır.
// Konut kiralarında 11.06.2022–01.07.2024 arasında uygulanan %25 sınırı sona ermiştir.
export const TBK_BASLANGIC = '2012-07-01';
export const KONUT_25_BASLANGIC = '2022-06-11';
export const KONUT_25_BITIS = '2024-07-01';

export type KiraTuru = 'konut' | 'isyeri';

export const oncekiAy = (yenileme: string) => {
  const [y, a] = yenileme.split('-').map(Number);
  return a === 1 ? `${y - 1}-12` : `${y}-${String(a - 1).padStart(2, '0')}`;
};

export function konutYuzde25GecerliMi(yenilemeVeyaTarih: string, tur?: KiraTuru) {
  if (tur !== 'konut') return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(yenilemeVeyaTarih)) {
    return yenilemeVeyaTarih >= KONUT_25_BASLANGIC && yenilemeVeyaTarih <= KONUT_25_BITIS;
  }
  return yenilemeVeyaTarih >= '2022-07' && yenilemeVeyaTarih <= '2024-06';
}

export function kiraArtisi(
  g: { kira: number; yenileme: string; sozlesmeOrani?: number | null; tur?: KiraTuru; tarih?: string },
  aylar: Record<string, number>,
) {
  if (!(g.kira > 0)) throw new Error('Mevcut aylık kirayı girin.');
  if (!/^\d{4}-\d{2}$/.test(g.yenileme)) throw new Error('Yenileme ayını seçin.');
  const donem = oncekiAy(g.yenileme);
  const tufe = aylar[donem];
  if (tufe === undefined) throw new Error(`${donem} ayının TÜFE on iki aylık ortalaması henüz açıklanmadı ya da kayıtlı değil.`);
  if (g.sozlesmeOrani != null && !(g.sozlesmeOrani >= 0)) throw new Error('Sözleşmedeki oran sıfır ya da pozitif olmalıdır.');

  const yuzde25Aktif = konutYuzde25GecerliMi(g.tarih || g.yenileme, g.tur) && tufe > 25;
  const yasalSinir = yuzde25Aktif ? 25 : tufe;
  const oran = g.sozlesmeOrani != null ? Math.min(g.sozlesmeOrani, yasalSinir) : yasalSinir;
  const artis = yuvarla((g.kira * oran) / 100);
  return {
    donem,
    tufe,
    yasalSinir,
    sinir25: yuzde25Aktif,
    oran,
    sinirlandi: g.sozlesmeOrani != null && g.sozlesmeOrani > yasalSinir,
    artis,
    yeniKira: yuvarla(g.kira + artis),
  };
}

export interface KiraYilSatiri {
  no: number;
  tarih: string;
  durum: 'ilk' | 'artis';
  seri?: 'ufe' | 'tufe';
  esasAy?: string;
  endeksOrani?: number;
  sinir25?: boolean;
  oran?: number;
  kira: number;
  tespit?: boolean;
}

export interface KiraYillaraGoreSonuc {
  donemler: KiraYilSatiri[];
  sonKira: number;
  toplamArtisOrani: number;
  bekleyen: { no: number; tarih: string; esasAy: string; durum: 'bekleniyor' | 'veriYok' } | null;
  isyeriUyarisi: boolean;
}

/**
 * Sözleşme başlangıç tarihinden hesap tarihine kadar her kira yıldönümünde
 * yürürlükteki yasal üst sınırla (2019 öncesi Yİ-ÜFE, 2019+ TÜFE 12 aylık ort.,
 * konutta 11.06.2022–01.07.2024 arası %25 sınırı) kümülatif kira tablosu hesaplar.
 */
export function kiraArtisiYillaraGore(
  g: { ilkKira: number; baslangicTarihi: string; tur?: KiraTuru; hesapTarihi: string },
  veriler: { tufe: Record<string, number>; ufe?: Record<string, number> },
): KiraYillaraGoreSonuc {
  if (!(g.ilkKira > 0)) throw new Error('Başlangıçtaki aylık kirayı girin.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.baslangicTarihi) || !/^\d{4}-\d{2}-\d{2}$/.test(g.hesapTarihi)) {
    throw new Error('Geçerli başlangıç ve hesap tarihleri girin.');
  }
  if (g.baslangicTarihi < TBK_BASLANGIC) {
    throw new Error('6098 sayılı TBK yürürlüğü olan 01.07.2012 öncesinde başlayan dönemler hesaplanamaz.');
  }
  if (yilEkle(g.baslangicTarihi, 1) > g.hesapTarihi) {
    throw new Error('Sözleşme henüz bir yılını doldurmamış; ilk artış oluşmamıştır.');
  }

  const tur = g.tur || 'konut';
  const donemler: KiraYilSatiri[] = [{ no: 0, tarih: g.baslangicTarihi, durum: 'ilk', kira: yuvarla(g.ilkKira) }];
  let kira = yuvarla(g.ilkKira);
  let bekleyen: KiraYillaraGoreSonuc['bekleyen'] = null;
  let isyeriUyarisi = false;

  for (let y = 1; y <= 60; y++) {
    const tarih = yilEkle(g.baslangicTarihi, y);
    if (tarih > g.hesapTarihi) break;
    const seri: 'ufe' | 'tufe' = tarih < '2019-01-01' ? 'ufe' : 'tufe';
    const esasAy = oncekiAy(tarih.slice(0, 7));
    const kaynak = seri === 'ufe' ? veriler.ufe || {} : veriler.tufe;
    const endeksOrani = kaynak[esasAy];

    if (endeksOrani === undefined) {
      const sonBilinen = Object.keys(kaynak).sort().pop();
      bekleyen = { no: y, tarih, esasAy, durum: sonBilinen && esasAy > sonBilinen ? 'bekleniyor' : 'veriYok' };
      break;
    }

    if (tur === 'isyeri' && tarih < '2020-07-01') isyeriUyarisi = true;
    const sinir25 = tur === 'konut' && tarih >= KONUT_25_BASLANGIC && tarih <= KONUT_25_BITIS && endeksOrani > 25;
    const oran = sinir25 ? 25 : endeksOrani;
    kira = nafakaArtir(kira, oran);
    donemler.push({ no: y, tarih, durum: 'artis', seri, esasAy, endeksOrani, sinir25, oran, kira, tespit: y % 5 === 0 });
  }

  return {
    donemler,
    sonKira: kira,
    toplamArtisOrani: Math.round(((kira / g.ilkKira) - 1) * 10000) / 100,
    bekleyen,
    isyeriUyarisi,
  };
}
