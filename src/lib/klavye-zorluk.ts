// Kâtiplik sınav metinleri zorluk puanı ve Türkçe özel harf/uzunluk ölçütü.

export type ZorlukSeviyesi = 'Çok Zor' | 'Zor' | 'Orta' | 'Kolay';

export interface MetinZorlukOlcumu {
  kelimeSayisi: number;
  puan: number; // 0-100
  seviye: ZorlukSeviyesi;
  ortUzunluk: number;
  uzunOran: number; // % (>=10 harf)
  ozelHarfOran: number; // % (ğ, ç, ş, ö, ü, ı)
  cesitlilik: number; // % (benzersiz / toplam)
  noktalamaOran: number; // % (noktalama/rakam/büyük harf)
}

export const ZORLUK_KRITERLERI = [
  { ad: 'Ortalama Kelime Uzunluğu', agirlik: '%30', aciklama: 'Metindeki kelimelerin ortalama harf sayısı (8+ harf tam puan)' },
  { ad: 'Uzun Kelime Oranı (10+ Harf)', agirlik: '%25', aciklama: '10 ve daha fazla harfli birleşik/hukuki kelimelerin payı' },
  { ad: 'Özel Türkçe & Zor Tuş Yoğunluğu', agirlik: '%20', aciklama: 'ğ, ç, ş, ö, ü, ı harfleri ile j/z/v serçe-yüzük uzanımları' },
  { ad: 'Sözcük Çeşitliliği', agirlik: '%15', aciklama: 'Benzersiz kelime sayısının toplam kelimeye oranı (tekrarsızlık)' },
  { ad: 'Noktalama, Rakam & Büyük Harf', agirlik: '%10', aciklama: 'Özel karakter, sayı ve büyük harf Shift geçiş yoğunluğu' },
] as const;

export function zorlukSeviyesiEtiketi(puan: number): ZorlukSeviyesi {
  if (puan >= 75) return 'Çok Zor';
  if (puan >= 60) return 'Zor';
  if (puan >= 45) return 'Orta';
  return 'Kolay';
}

export function metinZorlukOlcumu(hamMetin: string): MetinZorlukOlcumu {
  const kelimeler = hamMetin.trim().split(/\s+/).filter(Boolean);
  const kelimeSayisi = kelimeler.length;
  if (!kelimeSayisi) {
    return {
      kelimeSayisi: 0,
      puan: 0,
      seviye: 'Kolay',
      ortUzunluk: 0,
      uzunOran: 0,
      ozelHarfOran: 0,
      cesitlilik: 0,
      noktalamaOran: 0,
    };
  }

  const temizler = kelimeler.map((w) =>
    w.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü]/g, '')
  ).filter(Boolean);

  const toplamHarf = temizler.reduce((s, w) => s + w.length, 0);
  const ortUzunluk = temizler.length ? toplamHarf / temizler.length : 0;
  const uzunSayi = temizler.filter((w) => w.length >= 10).length;
  const uzunOran = temizler.length ? (uzunSayi / temizler.length) * 100 : 0;

  const birlesik = temizler.join('');
  const ozelSayi = (birlesik.match(/[ğçşöüı]/g) ?? []).length;
  const ozelHarfOran = birlesik.length ? (ozelSayi / birlesik.length) * 100 : 0;
  const zorTusSayi = (birlesik.match(/[ğşçöüjzv]/g) ?? []).length;
  const zorTusOran = birlesik.length ? (zorTusSayi / birlesik.length) * 100 : 0;

  const benzersiz = new Set(temizler).size;
  const cesitlilik = temizler.length ? (benzersiz / temizler.length) * 100 : 0;

  const karakterToplam = hamMetin.replace(/\s+/g, '').length;
  const ozelKarakterSayi = (hamMetin.match(/[.,;:!?()[\]{}"'/\-%0-9A-ZÇĞİÖŞÜ]/g) ?? []).length;
  const noktalamaOran = karakterToplam ? (ozelKarakterSayi / karakterToplam) * 100 : 0;

  // Normalize alt bileşenleri 0..1 ölçeğine getir (246 kâtiplik metninin dağılımına kalibre)
  const sOrt = Math.min(1, Math.max(0, (ortUzunluk - 4.5) / 3.5));
  const sUzun = Math.min(1, Math.max(0, uzunOran / 30));
  const sOzel = Math.min(1, Math.max(0, (ozelHarfOran * 0.65 + zorTusOran * 0.35) / 17));
  const sCesit = Math.min(1, Math.max(0, (cesitlilik - 35) / 45));
  const sNokt = Math.min(1, Math.max(0, noktalamaOran / 12));

  const puan = Math.round((sOrt * 30 + sUzun * 25 + sOzel * 20 + sCesit * 15 + sNokt * 10) * 10) / 10;

  return {
    kelimeSayisi,
    puan,
    seviye: zorlukSeviyesiEtiketi(puan),
    ortUzunluk: Math.round(ortUzunluk * 100) / 100,
    uzunOran: Math.round(uzunOran * 10) / 10,
    ozelHarfOran: Math.round(ozelHarfOran * 10) / 10,
    cesitlilik: Math.round(cesitlilik * 10) / 10,
    noktalamaOran: Math.round(noktalamaOran * 10) / 10,
  };
}

export function kelimeZorlukPuani(w: string): number {
  const ozel = (w.match(/[ğçşöüıjzv]/g) ?? []).length;
  return w.length * 2 + ozel * 4 + (w.length >= 10 ? 6 : 0);
}

export interface MetinIstatistigi {
  toplam: number;
  ortalamaNet: number;
  ortalamaHataOrani: number;
}

export const KULLANICI_PUANI_ESIGI = 30;

/**
 * Metnin kullanıcı performansına göre puanı: genel ortalamadan düşük net ve yüksek hata
 * metni zorlaştırır. Ağırlık çalışma sayısıyla artar, en çok %60 olur.
 */
export function harmanZorlukPuani(sabit: number, metin: MetinIstatistigi, genelNet: number, genelHata: number): number {
  if (metin.toplam < KULLANICI_PUANI_ESIGI || genelNet <= 0) return sabit;
  const kullanici = 50 + ((genelNet - metin.ortalamaNet) / genelNet) * 100 + (metin.ortalamaHataOrani - genelHata) * 2;
  const agirlik = Math.min(1, metin.toplam / 200) * 0.6;
  return Math.round((1 - agirlik) * sabit + agirlik * Math.min(100, Math.max(0, kullanici)));
}
