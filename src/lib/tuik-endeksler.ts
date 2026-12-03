// TÜİK TÜFE (2025=100) ve Yİ-ÜFE (2003=100) resmî aylık serileri üzerinden
// Yeniden Değerleme Oranı (VUK Mük. m. 298/B), Alım Gücü ve Sözleşme Endeksleme hesapları.

export interface TuikAylikVeri {
  yil: number;
  ay: number;
  endeks: number;
  degisim: number;
  yillik?: number;
  onIkiAyOrtalama?: number;
}

export interface YdoKaydi {
  yil: number;
  ekimOnIkiAyOrtalama: number;
  ekimYillik: number | null;
  ekimAylik: number;
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const ayEtiketi = (yil: number, ay: number) => `${AYLAR[ay - 1]} ${yil}`;
export const ayAnahtari = (yil: number, ay: number) => `${yil}-${String(ay).padStart(2, '0')}`;

function oncekiAylar(yil: number, ay: number, adet: number): { yil: number; ay: number }[] {
  const sonuc: { yil: number; ay: number }[] = [];
  let y = yil;
  let a = ay;
  for (let i = 0; i < adet; i++) {
    sonuc.push({ yil: y, ay: a });
    a--;
    if (a < 1) {
      a = 12;
      y--;
    }
  }
  return sonuc.reverse();
}

/**
 * 213 sayılı VUK Mükerrer m. 298/B'ye göre Yeniden Değerleme Oranı:
 * İlgili yılın Ekim ayı dâhil son 12 aylık ortalama Yİ-ÜFE endeksinin,
 * bir önceki 12 aylık ortalama Yİ-ÜFE endeksine göre yüzde değişim oranı.
 * Bilinmeyen gelecek aylar kullanıcı tahmini aylık % artış oranlarıyla tamamlanır; tahmin girilmeyen ay %0 sayılır
 * (enflasyon farkı robotuyla aynı: yeni dönemde tahminler sıfırdan başlar, yalnız resmî veriler hesaba girer).
 */
export function ydoProjeksiyon(
  yufeAylar: TuikAylikVeri[],
  hedefEkimYil: number,
  aylikTahminler: Record<string, number> = {},
) {
  const harita = new Map(yufeAylar.map((x) => [ayAnahtari(x.yil, x.ay), x]));
  const sonBilinen = yufeAylar[yufeAylar.length - 1];
  if (!sonBilinen) throw new Error('Yİ-ÜFE endeks verisi bulunamadı.');

  const pencere = oncekiAylar(hedefEkimYil, 10, 24);
  const cozulmus: { yil: number; ay: number; key: string; endeks: number; degisim: number; resmi: boolean }[] = [];
  let guncelEndeks = sonBilinen.endeks;

  for (const p of pencere) {
    const key = ayAnahtari(p.yil, p.ay);
    const kayit = harita.get(key);
    if (kayit) {
      guncelEndeks = kayit.endeks;
      cozulmus.push({ yil: p.yil, ay: p.ay, key, endeks: kayit.endeks, degisim: kayit.degisim, resmi: true });
    } else {
      const oran = aylikTahminler[key] ?? 0;
      if (!Number.isFinite(oran) || oran <= -100) throw new Error('Geçersiz aylık Yİ-ÜFE tahmin oranı.');
      guncelEndeks = guncelEndeks * (1 + oran / 100);
      cozulmus.push({ yil: p.yil, ay: p.ay, key, endeks: guncelEndeks, degisim: oran, resmi: false });
    }
  }

  const onceki12 = cozulmus.slice(0, 12);
  const son12 = cozulmus.slice(12, 24);
  const ortOnceki = onceki12.reduce((t, x) => t + x.endeks, 0) / 12;
  const ortSon = son12.reduce((t, x) => t + x.endeks, 0) / 12;
  const hesaplananOran = Number((((ortSon / ortOnceki) - 1) * 100).toFixed(2));
  const ekimKayit = harita.get(ayAnahtari(hedefEkimYil, 10));
  const tamResmi = son12.every((x) => x.resmi);
  const ydoOrani = tamResmi && ekimKayit?.onIkiAyOrtalama !== undefined ? ekimKayit.onIkiAyOrtalama : hesaplananOran;
  const yillikEkimOrani = Number((((son12[11].endeks / onceki12[11].endeks) - 1) * 100).toFixed(2));

  return {
    hedefYil: hedefEkimYil,
    tamResmi,
    ydoOrani,
    hesaplananOran,
    yillikEkimOrani,
    ekimEndeks: son12[11].endeks,
    son12,
  };
}

export function ydoTutarGuncelle(tutar: number, oran: number) {
  if (!Number.isFinite(tutar) || tutar < 0) throw new Error('Tutar sıfır veya pozitif bir sayı olmalıdır.');
  if (!Number.isFinite(oran) || oran <= -100) throw new Error('Oran −%100’den büyük olmalıdır.');
  const yeniTutar = Math.round(tutar * (1 + oran / 100) * 100) / 100;
  return {
    tutar,
    oran,
    artisTutari: Math.round((yeniTutar - tutar) * 100) / 100,
    yeniTutar,
  };
}

export function alimGucuHesapla(tutar: number, basEndeks: number, bitEndeks: number) {
  if (!Number.isFinite(tutar) || tutar <= 0) throw new Error('Tutar sıfırdan büyük olmalıdır.');
  if (!(basEndeks > 0) || !(bitEndeks > 0)) throw new Error('Geçerli başlangıç ve bitiş endeksi gereklidir.');
  const carpan = bitEndeks / basEndeks;
  const yeniTutar = Math.round(tutar * carpan * 100) / 100;
  const enflasyonOrani = Number(((carpan - 1) * 100).toFixed(2));
  const alimGucuKorunan = Number(((basEndeks / bitEndeks) * 100).toFixed(2));
  const alimGucuKaybi = Number((100 - alimGucuKorunan).toFixed(2));
  const reelDeger = Math.round(tutar * (basEndeks / bitEndeks) * 100) / 100;
  return {
    tutar,
    basEndeks,
    bitEndeks,
    carpan,
    enflasyonOrani,
    yeniTutar,
    farkTutari: Math.round((yeniTutar - tutar) * 100) / 100,
    alimGucuKorunan,
    alimGucuKaybi,
    reelDeger,
  };
}

export function endekslemeHesapla(
  tutar: number,
  tufeBas: number,
  tufeBit: number,
  yufeBas: number,
  yufeBit: number,
  tufeAgirlik = 50,
) {
  if (!Number.isFinite(tutar) || tutar <= 0) throw new Error('Tutar sıfırdan büyük olmalıdır.');
  if (!(tufeBas > 0) || !(tufeBit > 0) || !(yufeBas > 0) || !(yufeBit > 0)) {
    throw new Error('Başlangıç ve bitiş endeksleri sıfırdan büyük olmalıdır.');
  }
  if (!Number.isFinite(tufeAgirlik) || tufeAgirlik < 0 || tufeAgirlik > 100) {
    throw new Error('TÜFE ağırlığı %0 ile %100 arasında olmalıdır.');
  }
  const yufeAgirlik = 100 - tufeAgirlik;
  const tufeOran = (tufeBit / tufeBas - 1) * 100;
  const yufeOran = (yufeBit / yufeBas - 1) * 100;
  const karmaOran = (tufeAgirlik * tufeOran + yufeAgirlik * yufeOran) / 100;
  const yeniTutar = Math.round(tutar * (1 + karmaOran / 100) * 100) / 100;
  return {
    tutar,
    tufeAgirlik,
    yufeAgirlik,
    tufeOran: Number(tufeOran.toFixed(2)),
    yufeOran: Number(yufeOran.toFixed(2)),
    karmaOran: Number(karmaOran.toFixed(2)),
    artisTutari: Math.round((yeniTutar - tutar) * 100) / 100,
    yeniTutar,
  };
}

export interface YariyilTufeKaydi {
  yil: number;
  yariyil: 1 | 2;
  etiket: string;
  bazEtiket: string;
  bazEndeks: number;
  sonEndeks: number;
  altiAylikOran: number;
  yillikOran: number | null;
  onIkiAylikOrtalama: number | null;
}

/**
 * TÜFE 2025=100 serisinden tamamlanmış tüm 6 aylık (Ocak-Haziran, Temmuz-Aralık)
 * memur enflasyon farkı referans dönemlerini (yeniden eskiye) üretir.
 */
export function yariyilTufeArsivi(tufeAylar: TuikAylikVeri[]): YariyilTufeKaydi[] {
  const harita = new Map(tufeAylar.map((x) => [ayAnahtari(x.yil, x.ay), x]));
  const yillar = [...new Set(tufeAylar.map((x) => x.yil))].sort((a, b) => a - b);
  const kayitlar: YariyilTufeKaydi[] = [];

  for (const yil of yillar) {
    for (const yariyil of [1, 2] as const) {
      const bazYil = yariyil === 1 ? yil - 1 : yil;
      const bazAy = yariyil === 1 ? 12 : 6;
      const sonAy = yariyil === 1 ? 6 : 12;
      const baz = harita.get(ayAnahtari(bazYil, bazAy));
      const son = harita.get(ayAnahtari(yil, sonAy));
      if (!baz || !son) continue;
      let tam = true;
      for (let ay = yariyil === 1 ? 1 : 7; ay <= sonAy; ay++) {
        if (!harita.has(ayAnahtari(yil, ay))) {
          tam = false;
          break;
        }
      }
      if (!tam) continue;
      const altiAylikOran = Number((((son.endeks / baz.endeks) - 1) * 100).toFixed(2));
      kayitlar.push({
        yil,
        yariyil,
        etiket: `${yil} ${yariyil === 1 ? 'Ocak–Haziran' : 'Temmuz–Aralık'}`,
        bazEtiket: ayEtiketi(bazYil, bazAy),
        bazEndeks: baz.endeks,
        sonEndeks: son.endeks,
        altiAylikOran,
        yillikOran: son.yillik ?? null,
        onIkiAylikOrtalama: son.onIkiAyOrtalama ?? null,
      });
    }
  }

  return kayitlar.reverse();
}

export function seriOranOzeti(endeksler: (number | null)[], basIdx: number, bitIdx: number, tutar: number) {
  const bas = endeksler[basIdx] ?? 0;
  const bit = endeksler[bitIdx] ?? 0;
  if (!(bas > 0) || !(bit > 0)) return null;
  return alimGucuHesapla(tutar, bas, bit);
}
