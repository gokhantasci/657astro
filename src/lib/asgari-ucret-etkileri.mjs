export const VARSAYILAN_ORANLAR = {
  isciPrimOrani: 15,
  damgaVergisiOrani: 0.00759,
  issizlikAltOran: 0.4,
  issizlikUstOran: 0.8,
  gssOran: 0.06,
  istegeBagliOran: 0.33,
  bagkurOran: 0.3575,
  besOran: 0.03,
  evHizmetiOnFazlaOran: 0.3875,
  evHizmetiOnAzOran: 0.02,
  dogumBorclanmaOran: 0.32,
  digerBorclanmaOran: 0.45,
  primeEsasTavanKati: 9,
  stajyerNetOran: 0.3,
};

export function yuvarla2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function tl(n) {
  return Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
}

export function tlSade(n) {
  return Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function yuzde(n) {
  return '%' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Brüt veya net değerden diğerini %15 işçi primi (%14 SGK + %1 işsizlik) ve asgari ücret vergi istisnasıyla türetir.
 */
export function donemTamamla(donem, isciPrimVarsayilan = 15) {
  const prim = Number(donem?.isciPrimOrani ?? isciPrimVarsayilan);
  const netCarpan = 1 - prim / 100;
  let brut = donem?.brut != null ? Number(donem.brut) : NaN;
  let net = donem?.net != null ? Number(donem.net) : NaN;
  if (!Number.isFinite(brut) && Number.isFinite(net)) {
    brut = yuvarla2(net / netCarpan);
  }
  if (!Number.isFinite(net) && Number.isFinite(brut)) {
    net = yuvarla2(brut * netCarpan);
  }
  if (!Number.isFinite(brut) || !Number.isFinite(net) || brut <= 0 || net <= 0) {
    throw new Error('Geçersiz asgari ücret tutarı.');
  }
  return { ...donem, brut: yuvarla2(brut), net: yuvarla2(net), isciPrimOrani: prim };
}

/**
 * Asgari ücrete bağlı 21 kalemin tutarlarını brüt/net değer üzerinden hesaplar.
 */
export function kalemleriHesapla({ brut, net }, oranlar = VARSAYILAN_ORANLAR) {
  const o = { ...VARSAYILAN_ORANLAR, ...oranlar };
  const B = Number(brut);
  const N = Number(net);
  const gB = B / 30;
  const damgaNetCarpan = 1 - o.damgaVergisiOrani;

  return [
    { id: 'kidem-1-yil', grup: 'Kıdem Tazminatı', ad: 'Asgari ücretlinin 1 yıllık brüt kıdem tazminatı', tutar: yuvarla2(B) },

    { id: 'issizlik-en-dusuk', grup: 'İşsizlik Maaşı', ad: 'En düşük', tutar: yuvarla2(B * o.issizlikAltOran * damgaNetCarpan) },
    { id: 'issizlik-en-yuksek', grup: 'İşsizlik Maaşı', ad: 'En yüksek', tutar: yuvarla2(B * o.issizlikUstOran * damgaNetCarpan) },

    { id: 'gss-aylik', grup: 'GSS Primi', ad: 'Aylık', tutar: yuvarla2(B * o.gssOran) },
    { id: 'gss-yillik', grup: 'GSS Primi', ad: 'Yıllık', tutar: yuvarla2(B * o.gssOran * 12) },

    { id: 'istege-bagli-en-dusuk', grup: 'İsteğe Bağlı Sigorta Primi', ad: 'En düşük', tutar: yuvarla2(B * o.istegeBagliOran) },
    { id: 'istege-bagli-en-yuksek', grup: 'İsteğe Bağlı Sigorta Primi', ad: 'En yüksek', tutar: yuvarla2(B * o.istegeBagliOran * o.primeEsasTavanKati) },

    { id: 'bagkur-en-dusuk', grup: 'Bağ-Kur Primi (Tarım Dahil)', ad: 'En düşük', tutar: yuvarla2(B * o.bagkurOran) },

    { id: 'bes-kesintisi', grup: 'BES Kesintisi', ad: `Brüt asgari ücretin %${Math.round(o.besOran * 100)}’ü`, tutar: yuvarla2(B * o.besOran) },

    { id: 'ev-hizmeti-10-fazla', grup: 'Ev Hizmetinde Çalışan Primleri', ad: '10 günden fazla çalışanlar günlük', tutar: yuvarla2(gB * o.evHizmetiOnFazlaOran) },
    { id: 'ev-hizmeti-10-az', grup: 'Ev Hizmetinde Çalışan Primleri', ad: '10 günden az çalışanlar günlük', tutar: yuvarla2(gB * o.evHizmetiOnAzOran) },
    { id: 'ev-hizmeti-aylik', grup: 'Ev Hizmetinde Çalışan Primleri', ad: 'Aylık prim', tutar: yuvarla2(B * o.evHizmetiOnFazlaOran) },

    { id: 'dogum-gunluk-en-dusuk', grup: 'Doğum Borçlanması', ad: 'Günlük en düşük', tutar: yuvarla2(gB * o.dogumBorclanmaOran) },
    { id: 'dogum-aylik-en-dusuk', grup: 'Doğum Borçlanması', ad: 'Aylık en düşük', tutar: yuvarla2(B * o.dogumBorclanmaOran) },
    { id: 'dogum-gunluk-en-yuksek', grup: 'Doğum Borçlanması', ad: 'Günlük en yüksek', tutar: yuvarla2(gB * o.dogumBorclanmaOran * o.primeEsasTavanKati) },
    { id: 'dogum-aylik-en-yuksek', grup: 'Doğum Borçlanması', ad: 'Aylık en yüksek', tutar: yuvarla2(B * o.dogumBorclanmaOran * o.primeEsasTavanKati) },

    { id: 'diger-gunluk-en-dusuk', grup: 'Askerlik, Avukatlık Stajı, Doktora vb. Borçlanma', ad: 'Günlük en düşük', tutar: yuvarla2(gB * o.digerBorclanmaOran) },
    { id: 'diger-aylik-en-dusuk', grup: 'Askerlik, Avukatlık Stajı, Doktora vb. Borçlanma', ad: 'Aylık en düşük', tutar: yuvarla2(B * o.digerBorclanmaOran) },
    { id: 'diger-gunluk-en-yuksek', grup: 'Askerlik, Avukatlık Stajı, Doktora vb. Borçlanma', ad: 'Günlük en yüksek', tutar: yuvarla2(gB * o.digerBorclanmaOran * o.primeEsasTavanKati) },
    { id: 'diger-aylik-en-yuksek', grup: 'Askerlik, Avukatlık Stajı, Doktora vb. Borçlanma', ad: 'Aylık en yüksek', tutar: yuvarla2(B * o.digerBorclanmaOran * o.primeEsasTavanKati) },

    { id: 'stajyer-maasi', grup: 'Stajyer Maaşı', ad: `En az (netin %${Math.round(o.stajyerNetOran * 100)}’u)`, tutar: yuvarla2(N * o.stajyerNetOran) },
  ];
}

/**
 * İki dönem arasındaki 21 kalemin fark ve oranlarını döndürür.
 */
export function asgariUcretEtkileriHesapla(eskiDonem, yeniDonem, oranlar = VARSAYILAN_ORANLAR) {
  const eski = donemTamamla(eskiDonem, oranlar?.isciPrimOrani);
  const yeni = donemTamamla(yeniDonem, oranlar?.isciPrimOrani);
  const eskiSatirlar = kalemleriHesapla(eski, oranlar);
  const yeniSatirlar = kalemleriHesapla(yeni, oranlar);

  const satirlar = yeniSatirlar.map((y, i) => {
    const e = eskiSatirlar[i];
    const fark = yuvarla2(y.tutar - e.tutar);
    const oran = e.tutar > 0 ? yuvarla2(((y.tutar - e.tutar) / e.tutar) * 100) : 0;
    return { ...y, eskiTutar: e.tutar, fark, oran };
  });

  const brutArtisOrani = yuvarla2(((yeni.brut - eski.brut) / eski.brut) * 100);
  const netArtisOrani = yuvarla2(((yeni.net - eski.net) / eski.net) * 100);
  const isciPrimiEski = yuvarla2(eski.brut - eski.net);
  const isciPrimiYeni = yuvarla2(yeni.brut - yeni.net);

  return {
    eski: { ...eski, isciPrimi: isciPrimiEski },
    yeni: { ...yeni, isciPrimi: isciPrimiYeni },
    brutFark: yuvarla2(yeni.brut - eski.brut),
    netFark: yuvarla2(yeni.net - eski.net),
    brutArtisOrani,
    netArtisOrani,
    satirlar,
  };
}
