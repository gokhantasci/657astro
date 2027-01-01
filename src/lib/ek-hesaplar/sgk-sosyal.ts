import {
  SABIT_2026,
  aralikOku,
  ayEkle,
  gunAdi,
  gunEkle,
  isoTarihDogrula,
  numAlan,
  r2,
  sayi,
  secAlan,
  tamSayiOku,
  tarihAlan,
  tarihTr,
  tl,
  trSayiOku,
  yuzde,
  metinAlan,
  type EkHesapTanim,
} from './turler.ts';

const EN_DUSUK_EMEKLI_2026 = 23552;
const GUNLUK_ASGARI_BRUT = r2(SABIT_2026.asgariBrut / 30); 
const GUNLUK_TAVAN_BRUT = GUNLUK_ASGARI_BRUT * 9; 

// 506 geçici m.81 SSK EYT kademeli prim tablosu (1999 öncesi)
const EYT_KADIN_PRIM: [string, number][] = [
  ['1985-05-23', 5000], ['1986-05-23', 5075], ['1987-05-23', 5150], ['1988-05-23', 5225],
  ['1989-05-23', 5300], ['1990-05-23', 5375], ['1991-05-23', 5450], ['1992-05-23', 5525],
  ['1993-05-23', 5600], ['1994-05-23', 5675], ['1995-05-23', 5750], ['1996-05-23', 5825],
  ['1997-05-23', 5900], ['1999-09-08', 5975],
];
const EYT_ERKEK_PRIM: [string, number][] = [
  ['1980-11-23', 5000], ['1982-05-23', 5075], ['1983-11-23', 5150], ['1985-05-23', 5225],
  ['1986-11-23', 5300], ['1988-05-23', 5375], ['1989-11-23', 5450], ['1991-05-23', 5525],
  ['1992-11-23', 5600], ['1994-05-23', 5675], ['1995-11-23', 5750], ['1997-05-23', 5825],
  ['1998-11-23', 5900], ['1999-09-08', 5975],
];

function yas2008Sonrasi(primTamamYil: number, kadin: boolean): number {
  if (primTamamYil <= 2035) return kadin ? 58 : 60;
  if (primTamamYil <= 2037) return kadin ? 59 : 61;
  if (primTamamYil <= 2039) return kadin ? 60 : 62;
  if (primTamamYil <= 2041) return kadin ? 61 : 63;
  if (primTamamYil <= 2043) return kadin ? 62 : 64;
  if (primTamamYil <= 2045) return kadin ? 63 : 65;
  if (primTamamYil <= 2047) return kadin ? 64 : 65;
  return 65;
}

const FHZ_GRUPLAR: Record<string, { ad: string; ek: number; ustGun: number; yasMod: 'yari3' | 'tam3' | 'tamSinirsiz'; minGun: number }> = {
  '1-9-60': { ad: 'Sıra 1–9 · Ağır sanayi (cam, çimento, döküm, termik)', ek: 60, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '1-9-90': { ad: 'Sıra 1–9 · Ağır sanayi/kimya (kurşun, demir-çelik, asit)', ek: 90, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '10': { ad: 'Sıra 10 · Yeraltı işleri (maden, tünel)', ek: 180, ustGun: Infinity, yasMod: 'tamSinirsiz', minGun: 1800 },
  '11': { ad: 'Sıra 11 · Radyoaktif ve radyoiyonizan maddeler', ek: 90, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '12-60': { ad: 'Sıra 12 · Su altı ve basınçlı hava (20–35 m)', ek: 60, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '12-90': { ad: 'Sıra 12 · Su altı ve basınçlı hava (35–40 m)', ek: 90, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '13': { ad: 'Sıra 13 · TSK, Jandarma, Sahil Güvenlik', ek: 90, ustGun: 2880, yasMod: 'yari3', minGun: 3600 },
  '14': { ad: 'Sıra 14 · Emniyet ve MİT mensupları', ek: 90, ustGun: 2880, yasMod: 'yari3', minGun: 3600 },
  '15': { ad: 'Sıra 15 · İtfaiye ve yangın söndürme', ek: 60, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '16': { ad: 'Sıra 16 · Basın ve gazetecilik', ek: 90, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '17': { ad: 'Sıra 17 · TRT haber hizmetleri', ek: 90, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '18': { ad: 'Sıra 18 · TBMM yasama organı üyeleri', ek: 90, ustGun: 1800, yasMod: 'tam3', minGun: 3600 },
  '19': { ad: 'Sıra 19 · Ceza infaz kurumları (İKM, müdür, vb.)', ek: 90, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
  '20': { ad: 'Sıra 20 · İnsan sağlığına ilişkin işler', ek: 60, ustGun: 1800, yasMod: 'yari3', minGun: 3600 },
};

const SEHIT_GAZI_GOSTERGE: Record<string, { ad: string; gosterge: number; asgariKat?: number }> = {
  'teror-gazi': { ad: 'Terör gazisi (vazife malulü er/erbaş/korucu/sivil)', gosterge: 35398 },
  'sehit-es-cocuk': { ad: 'Şehidin eş ve çocukları (toplam en az)', gosterge: 35398 },
  'sehit-anababa': { ad: 'Şehidin ana-babası (toplam en az)', gosterge: 0, asgariKat: 1 },
  'yarali-1': { ad: 'Malul sayılmayan yaralı (1. derece)', gosterge: 27288 },
  'yarali-2': { ad: 'Malul sayılmayan yaralı (2. derece)', gosterge: 25385 },
  'yarali-3': { ad: 'Malul sayılmayan yaralı (3. derece)', gosterge: 23485 },
  'yarali-4': { ad: 'Malul sayılmayan yaralı (4. derece)', gosterge: 21578 },
  'yarali-5': { ad: 'Malul sayılmayan yaralı (5. derece)', gosterge: 19673 },
  'yarali-6': { ad: 'Malul sayılmayan yaralı (6. derece)', gosterge: 17820 },
  'agir-yarali': { ad: 'Ağır yaralı / 15 Temmuz (geçici m.20)', gosterge: 17135 },
  'seref-gazi': { ad: 'Kore, Kıbrıs ve İstiklal gazisi şeref aylığı', gosterge: 0, asgariKat: 1 },
  'seref-dul': { ad: 'Şeref aylığı — dul eş (%75)', gosterge: 0, asgariKat: 0.75 },
};

export const SGK_SOSYAL_HESAPLARI: EkHesapTanim[] = [
  {
    id: 'askerlik-dogum-borclanmasi',
    yol: '/askerlik-dogum-borclanmasi-hesaplama/',
    baslik: 'Askerlik ve Doğum Borçlanması Hesaplama',
    kisa: 'Askerlik/doğum borçlanması',
    aciklama: '5510 sayılı Kanun m.41 uyarınca 2026 prime esas günlük kazanç alt/üst sınırlarıyla askerlik (%45) ve doğum (%32) borçlanmasını hesaplar.',
    yontem: `Borçlanma tutarı = Borçlanılan gün × Seçilen günlük prime esas kazanç × Prim oranı (doğumda %32, askerlik ve diğerlerinde %45). Günlük alt sınır ${tl(GUNLUK_ASGARI_BRUT)}, üst sınır ${tl(GUNLUK_TAVAN_BRUT)} (9 kat) olarak uygulanır.`,
    ornek: '540 günlük askerlik borçlanmasında alt sınırdan günlük 495,45 TL olmak üzere toplam 267.543,00 TL ödenir.',
    sinir: 'Borçlanmanın tebliğinden itibaren 1 ay içinde tek seferde ödenmesi gerekir. Sigortalılık öncesi askerlik giriş tarihini geriye çeker; doğum borçlanması en çok 3 doğum (2.160 gün) için yapılır.',
    dayanak: '5510 sayılı Kanun m.41 · 2026 PEK sınırları',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['askerlik borçlanması 2026', 'doğum borçlanması hesaplama', '5510 madde 41'],
    keywords: 'askerlik borçlanması 2026, doğum borçlanması hesaplama, günlük 495,45 tl, sgk borçlanma',
    alanlar: [
      secAlan('tur', 'Borçlanma türü', [
        ['askerlik', 'Askerlik borçlanması (%45)'],
        ['dogum', 'Doğum borçlanması (%32)'],
        ['diger', 'Diğer borçlanma / aylıksız izin (%45)'],
      ]),
      numAlan('gun', 'Borçlanılacak gün sayısı', '540', 'Doğumda 1 doğum en çok 720, 3 doğum en çok 2.160 gün.'),
      numAlan('gunlukKazanc', 'Seçilen günlük prime esas kazanç (TL)', GUNLUK_ASGARI_BRUT.toFixed(2).replace('.', ','), `${SABIT_2026.asgariYil} alt: ${tl(GUNLUK_ASGARI_BRUT)} · üst: ${tl(GUNLUK_TAVAN_BRUT)}`),
    ],
    hesapla(v) {
      const tur = v.tur || 'askerlik';
      const maxGun = tur === 'dogum' ? 2160 : 3600;
      const gun = tamSayiOku(v.gun, 1, maxGun, 'Gün sayısı');
      const kazanc = aralikOku(v.gunlukKazanc, GUNLUK_ASGARI_BRUT, GUNLUK_TAVAN_BRUT, 'Günlük kazanç', GUNLUK_ASGARI_BRUT);
      const oran = tur === 'dogum' ? 0.32 : 0.45;
      const gunlukPrim = r2(kazanc * oran);
      const toplam = r2(gunlukPrim * gun);
      const altToplam = r2(r2(GUNLUK_ASGARI_BRUT * oran) * gun);
      const ustToplam = r2(r2(GUNLUK_TAVAN_BRUT * oran) * gun);
      return {
        ana: tl(toplam),
        etiket: `${gun} gün ${tur === 'dogum' ? 'doğum' : 'askerlik/diğer'} borçlanması`,
        not: `Günlük ${tl(gunlukPrim)} (prim oranı ${yuzde(oran * 100, 0)})`,
        satirlar: [
          ['Prim oranı', yuzde(oran * 100, 0)],
          ['Seçilen günlük kazanç', tl(kazanc)],
          ['Günlük borçlanma tutarı', tl(gunlukPrim)],
          [`Alt sınırdan toplam (${tl(GUNLUK_ASGARI_BRUT)})`, tl(altToplam)],
          [`Üst sınırdan toplam (${tl(GUNLUK_TAVAN_BRUT)})`, tl(ustToplam)],
        ],
      };
    },
  },
  {
    id: 'dul-yetim-ayligi',
    yol: '/dul-yetim-ayligi-hesaplama/',
    baslik: 'Dul ve Yetim Aylığı Hesaplama',
    kisa: 'Dul ve yetim aylığı',
    aciklama: '5510 sayılı Kanun m.34 uyarınca vefat eden sigortalının aylığının eş, çocuk ve ana-babaya yasal pay oranlarını (%75 / %50 / %25) ve Hazine tabanını hesaplar.',
    yontem: 'Çalışmayan/aylık almayan ve aylık alan çocuğu olmayan dul eşe %75, aksi halde %50; her hak sahibi çocuğa %25 (anasız-babasız veya tek hak sahibi çocuksa %50); ana-babaya toplam %25 bağlanır. Toplam %100’ü geçerse orantılı indirim yapılır.',
    ornek: 'SSK/Bağ-Kur dosyasında 23.552,00 TL aylıkta çocuksuz çalışmayan dul eş %75 oranla 17.664,00 TL alır.',
    sinir: 'SSK ve Bağ-Kur dosyalarında toplam aylık 23.552,00 TL (2026) tabanının altındaysa fark Hazinece tamamlanır. 5434 sayılı Emekli Sandığı dosyalarında taban uygulaması farklıdır.',
    dayanak: '5510 sayılı Kanun m.32–35',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.34',
    category: 'maas',
    hedefAnahtarlar: ['dul ve yetim aylığı', 'ölüm aylığı payı', '5510 madde 34'],
    keywords: 'dul aylığı hesaplama, yetim aylığı hesaplama, %75 %50 %25 pay, en düşük emekli aylığı',
    alanlar: [
      numAlan('aylik', 'Ölen kişinin esas aylığı (TL)', '23552,00'),
      secAlan('dosya', 'Dosya statüsü', [
        ['ssk', 'SSK (4/a) / Bağ-Kur (4/b)'],
        ['sandik', 'Emekli Sandığı (4/c)'],
      ]),
      secAlan('es', 'Dul eş durumu', [
        ['calismiyor', 'Eşi var, çalışmıyor ve kendi aylığı yok'],
        ['calisiyor', 'Eşi var, çalışıyor ya da kendi aylığı var'],
        ['yok', 'Hak sahibi eşi yok'],
      ]),
      numAlan('cocuk', 'Aylık alacak çocuk sayısı', '1'),
      numAlan('anababa', 'Hak sahibi ana-baba sayısı (0–2)', '0'),
      secAlan('anababa65', 'Ana-baba 65 yaş üstünde mi?', [
        ['0', 'Hayır (yalnız artan hisseden pay)'],
        ['1', 'Evet (artan hisseye bakılmaksızın %25)'],
      ]),
    ],
    hesapla(v) {
      const hamAylik = aralikOku(v.aylik, 1, 5_000_000, 'Aylık', 23552);
      const dosya = v.dosya || 'ssk';
      const esasAylik = dosya === 'ssk' ? Math.max(hamAylik, EN_DUSUK_EMEKLI_2026) : hamAylik;
      const cocuk = tamSayiOku(v.cocuk, 0, 10, 'Çocuk sayısı');
      const anababa = tamSayiOku(v.anababa, 0, 2, 'Ana-baba sayısı');
      const esVar = v.es !== 'yok';
      let esOran = 0;
      if (esVar) {
        esOran = (v.es === 'calismiyor' && cocuk === 0) ? 75 : 50;
      }
      const cocukTekOran = cocuk > 0 ? ((!esVar && cocuk === 1) ? 50 : 25) : 0;
      const cocukToplamOran = cocuk * cocukTekOran;
      const artan = Math.max(0, 100 - esOran - cocukToplamOran);
      const abOran = anababa > 0 ? (v.anababa65 === '1' ? 25 : Math.min(25, artan)) : 0;
      const toplamHam = esOran + cocukToplamOran + abOran;
      const olcek = toplamHam > 100 ? 100 / toplamHam : 1;
      const efEs = r2(esOran * olcek);
      const efCocuk = r2(cocukTekOran * olcek);
      const efAb = r2(abOran * olcek);
      const esTutar = r2(esasAylik * efEs / 100);
      const cocukTutar = r2(esasAylik * efCocuk / 100);
      const abTutar = r2(esasAylik * efAb / 100);
      const toplamOdenen = r2(esTutar + cocukTutar * cocuk + abTutar);
      const satirlar: [string, string][] = [
        ['Esas alınan aylık', tl(esasAylik) + (dosya === 'ssk' && hamAylik < EN_DUSUK_EMEKLI_2026 ? ' (Hazine tabanı)' : '')],
      ];
      if (esVar) satirlar.push([`Dul eş (${yuzde(efEs)})`, tl(esTutar)]);
      if (cocuk > 0) satirlar.push([`Her bir çocuk (${cocuk} × ${yuzde(efCocuk)})`, tl(cocukTutar)]);
      if (anababa > 0) satirlar.push([`Ana-baba toplam (${yuzde(efAb)})`, tl(abTutar)]);
      if (toplamHam > 100) satirlar.push(['Orantılı indirim', `%${toplamHam} → %100`]);
      satirlar.push(['Hak sahiplerine toplam', tl(toplamOdenen)]);
      return {
        ana: esVar ? tl(esTutar) : cocuk > 0 ? tl(cocukTutar) : tl(abTutar),
        etiket: esVar ? 'Dul eş aylığı' : cocuk > 0 ? 'Çocuk başına yetim aylığı' : 'Ana-baba aylığı',
        not: `Toplam bağlanan oran: ${yuzde(Math.min(100, toplamHam))}`,
        satirlar,
      };
    },
  },
  {
    id: 'emekli-maasi',
    yol: '/emekli-maasi-hesaplama/',
    baslik: 'Emekli Maaşı Hesaplama (SSK / Bağ-Kur)',
    kisa: 'SSK / Bağ-Kur emekli maaşı',
    aciklama: '5510 sayılı Kanun m.29 uyarınca 2000–2008 ve 2008 sonrası prim günleri ile güncellenmiş ortalama kazançtan tahmini aylık bağlama oranını ve emekli aylığını hesaplar.',
    yontem: '2000–Eylül 2008 ABO: ilk 3.600 günde her 360 gün %3,5, sonraki 5.400 günde %2, kalan her 360 günde %1,5. Ekim 2008 sonrası ABO: her 360 gün %2 (en çok %90). Toplam aylık en düşük taban aylık (23.552,00 TL) ile karşılaştırılır.',
    ornek: '7.200 prim günü ve 35.000 TL güncellenmiş kazançla 2000–2008 ABO %55, 2008 sonrası ABO %40 olur.',
    sinir: '2000 öncesi gösterge sistemi ile yıl bazlı TÜFE/büyüme endekslemesi e-Devlet hizmet dökümündeki gerçek kazançlara bağlıdır; kesin tutar SGK tarafından belirlenir.',
    dayanak: '5510 sayılı Kanun m.29 · geçici m.2',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.29',
    category: 'maas',
    hedefAnahtarlar: ['ssk emekli maaşı hesaplama', 'bağkur emekli maaşı', 'aylık bağlama oranı'],
    keywords: 'emekli maaşı hesaplama 2026, ssk emekli aylığı, abo hesaplama, en düşük emekli maaşı',
    alanlar: [
      numAlan('gun2000Oncesi', '2000 öncesi prim günü', '0'),
      numAlan('gun2000_2008', '2000 – Eylül 2008 prim günü', '2400'),
      numAlan('gun2008Sonrasi', 'Ekim 2008 sonrası prim günü', '4800'),
      numAlan('ortKazanc', 'Güncellenmiş ortalama aylık brüt kazanç (TL)', '40000'),
    ],
    hesapla(v) {
      const g0 = tamSayiOku(v.gun2000Oncesi, 0, 15000, '2000 öncesi gün');
      const g1 = tamSayiOku(v.gun2000_2008, 0, 5000, '2000–2008 gün');
      const g2 = tamSayiOku(v.gun2008Sonrasi, 0, 15000, '2008 sonrası gün');
      const toplamGun = g0 + g1 + g2;
      if (toplamGun <= 0) throw new RangeError('En az 1 prim günü girin.');
      const ort = aralikOku(v.ortKazanc, 1, 1_000_000, 'Ortalama kazanç', 40000);
      // Eski ABO (toplam prim günü üzerinden)
      const p1 = Math.min(toplamGun, 3600) / 360 * 3.5;
      const p2 = Math.max(0, Math.min(toplamGun - 3600, 5400)) / 360 * 2.0;
      const p3 = Math.max(0, toplamGun - 9000) / 360 * 1.5;
      const aboEski = Math.min(90, r2(p1 + p2 + p3));
      const aboYeni = Math.min(90, r2((toplamGun / 360) * 2));
      const k0 = r2(ort * 0.60 * (g0 / toplamGun));
      const k1 = r2(ort * (aboEski / 100) * (g1 / toplamGun));
      const k2 = r2(ort * (aboYeni / 100) * (g2 / toplamGun));
      const hesaplanan = r2(k0 + k1 + k2);
      const odenecek = Math.max(hesaplanan, EN_DUSUK_EMEKLI_2026);
      return {
        ana: tl(odenecek),
        etiket: 'Tahmini aylık emekli maaşı',
        not: hesaplanan < EN_DUSUK_EMEKLI_2026 ? `Hazine desteğiyle ${tl(EN_DUSUK_EMEKLI_2026)} tabanına tamamlanır` : 'Hesaplanan karma aylık',
        satirlar: [
          ['Toplam prim günü', `${toplamGun.toLocaleString('tr-TR')} gün`],
          ['2000–2008 dönemi ABO', yuzde(aboEski)],
          ['2008 sonrası ABO', yuzde(aboYeni)],
          ['2000 öncesi tahmini kısım', tl(k0)],
          ['2000–2008 kısmi aylık', tl(k1)],
          ['2008 sonrası kısmi aylık', tl(k2)],
          ['Toplam hesaplanan aylık', tl(hesaplanan)],
          ['En düşük emekli aylığı (2026)', tl(EN_DUSUK_EMEKLI_2026)],
        ],
      };
    },
  },
  {
    id: 'emeklilik-yasi',
    yol: '/emeklilik-yasi-hesaplama/',
    baslik: 'SSK (4/a) Emeklilik Yaşı ve Tarihi Hesaplama',
    kisa: 'SSK emeklilik yaşı',
    aciklama: '5510 m.28, geçici m.95 (EYT) ve 506 geçici m.81 uyarınca ilk sigorta girişine göre emeklilik yaşını, prim gününü ve en erken emeklilik tarihini hesaplar.',
    yontem: '08.09.1999 ve öncesinde (EYT) yaş şartı yoktur (kadın 20, erkek 25 yıl + 5.000–5.975 gün). 09.09.1999–30.04.2008 arasında kadın 58, erkek 60 yaş ve 7.000 gün. 01.05.2008 sonrasında 7.200 günün tamamlandığı yıla göre 58–65 (kadın) / 60–65 (erkek) yaş uygulanır.',
    ornek: '01.05.2008 sonrası girişli ve 7.200 günü 2035’e kadar tamamlayan kadın sigortalı 58, erkek 60 yaşında emekli olur.',
    sinir: 'Yalnızca 4/a (SSK) sigortalıları içindir. Askerlik/doğum borçlanması, yıpranma payı ve çoklu statüde son 7 yıl hesabı sonucu öne çekebilir.',
    dayanak: '5510 m.28, geçici m.95 (7438 SK.) · 506 geçici m.81',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.28',
    category: 'maas',
    hedefAnahtarlar: ['emeklilik yaşı hesaplama', 'ne zaman emekli olurum', 'eyt şartları'],
    keywords: 'emeklilik yaşı hesaplama 2026, ssk emeklilik tarihi, eyt prim günü, 7200 gün yaş',
    alanlar: [
      secAlan('cinsiyet', 'Cinsiyet', [['k', 'Kadın'], ['e', 'Erkek']]),
      tarihAlan('dogum', 'Doğum tarihi', '1990-05-15'),
      tarihAlan('giris', 'İlk sigorta giriş tarihi', '2012-09-01'),
      numAlan('prim', 'Bugünkü prim günü', '4200'),
      numAlan('yillikPrim', 'Yılda ödenecek ortalama prim günü', '360'),
    ],
    hesapla(v) {
      isoTarihDogrula(v.dogum);
      isoTarihDogrula(v.giris);
      const kadin = v.cinsiyet !== 'e';
      const prim = tamSayiOku(v.prim, 0, 20000, 'Prim günü');
      const yillik = tamSayiOku(v.yillikPrim, 1, 360, 'Yıllık prim günü');
      const bugun = '2026-12-21';
      let rejim = '';
      let gerekenGun = 7200;
      let gerekenYas: number | null = null;
      let sureYil = 0;

      if (v.giris <= '1999-09-08') {
        rejim = '8 Eylül 1999 ve öncesi (EYT)';
        sureYil = kadin ? 20 : 25;
        const tablo = kadin ? EYT_KADIN_PRIM : EYT_ERKEK_PRIM;
        gerekenGun = tablo.find(([d]) => v.giris <= d)?.[1] ?? 5975;
        gerekenYas = null;
      } else if (v.giris <= '2008-04-30') {
        rejim = '9 Eylül 1999 – 30 Nisan 2008 arası';
        gerekenGun = 7000;
        gerekenYas = kadin ? 58 : 60;
      } else {
        rejim = '1 Mayıs 2008 ve sonrası';
        gerekenGun = 7200;
        const kalanGun = Math.max(0, gerekenGun - prim);
        const primTarih = kalanGun === 0 ? bugun : gunEkle(bugun, Math.ceil((kalanGun / yillik) * 365));
        gerekenYas = yas2008Sonrasi(Number(primTarih.slice(0, 4)), kadin);
      }

      const kalanGun = Math.max(0, gerekenGun - prim);
      const primTarihi = kalanGun === 0 ? bugun : gunEkle(bugun, Math.ceil((kalanGun / yillik) * 365));
      const adayTarihler = [primTarihi];
      let yasTarihi = 'Aranmaz (EYT)';
      if (gerekenYas !== null) {
        yasTarihi = ayEkle(v.dogum, gerekenYas * 12);
        adayTarihler.push(yasTarihi);
      }
      let sureTarihi = '—';
      if (sureYil > 0) {
        sureTarihi = ayEkle(v.giris, sureYil * 12);
        adayTarihler.push(sureTarihi);
      }
      const emeklilikTarihi = adayTarihler.sort().at(-1)!;
      return {
        ana: tarihTr(emeklilikTarihi),
        etiket: 'En erken tam emeklilik tarihi',
        not: `${rejim} (${gunAdi(emeklilikTarihi)})`,
        satirlar: [
          ['Rejim', rejim],
          ['Gereken prim günü', `${gerekenGun.toLocaleString('tr-TR')} gün`],
          ['Kalan prim günü', `${kalanGun.toLocaleString('tr-TR')} gün`],
          ['Prim dolum tarihi', tarihTr(primTarihi)],
          ['Yaş şartı', gerekenYas === null ? 'Yok (EYT)' : `${gerekenYas} yaş (${tarihTr(yasTarihi)})`],
          ['Sigortalılık süresi', sureYil > 0 ? `${sureYil} yıl (${tarihTr(sureTarihi)})` : 'Tam yıl şartı aranmaz'],
        ],
      };
    },
  },
  {
    id: 'memur-emeklilik-yasi',
    yol: '/memur-emeklilik-yasi-hesaplama/',
    baslik: 'Memur (4/c) Emeklilik Yaşı ve Tarihi Hesaplama',
    kisa: 'Memur emeklilik yaşı',
    aciklama: '5434 sayılı Kanun geçici m.205 (2008 öncesi memurlar) ve 5510 sayılı Kanun m.28 (2008 sonrası) uyarınca kadın ve erkek memurların emeklilik yaşını ve tarihini hesaplar.',
    yontem: '08.09.1999 öncesi girişlilerde (EYT) 20/25 fiili hizmet yılı (7.200/9.000 gün) ile yaş aranmaz. 09.09.1999–30.09.2008 arasında 25 hizmet yılı ve kadın 58 / erkek 60 yaş. 01.10.2008 sonrasında 9.000 gün ve tamamlanma yılına göre 58–65 / 60–65 yaş uygulanır.',
    ornek: '01.10.2008 sonrası göreve başlayan ve 9.000 günü 2036’da tamamlayan erkek memur 61 yaşında emekli olur.',
    sinir: 'Fiili hizmet süresi zammı (yıpranma payı), askerlik/doğum borçlanması ve birleştirilen SSK/Bağ-Kur günleri emeklilik tarihini değiştirebilir.',
    dayanak: '5434 s.K. geçici m.205 · 5510 s.K. m.28, geçici m.95',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5434&MevzuatTur=1&MevzuatTertip=3',
    kaynakEtiket: '5434 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['memur emeklilik yaşı', '4c emeklilik tarihi', '5434 5510 emeklilik'],
    keywords: 'memur emeklilik yaşı hesaplama, 4/c ne zaman emekli olurum, 9000 gün emeklilik',
    alanlar: [
      secAlan('cinsiyet', 'Cinsiyet', [['e', 'Erkek'], ['k', 'Kadın']]),
      tarihAlan('dogum', 'Doğum tarihi', '1991-03-10'),
      tarihAlan('giris', 'İlk memuriyet / sigorta başlangıcı', '2014-06-15'),
      numAlan('hizmetGun', 'Mevcut toplam hizmet günü', '4320'),
    ],
    hesapla(v) {
      isoTarihDogrula(v.dogum);
      isoTarihDogrula(v.giris);
      const kadin = v.cinsiyet === 'k';
      const gun = tamSayiOku(v.hizmetGun, 0, 20000, 'Hizmet günü');
      const bugun = '2026-12-21';
      let rejim = '';
      let gerekenGun = 9000;
      let gerekenYas: number | null = 60;
      if (v.giris <= '1999-09-08') {
        rejim = '08.09.1999 öncesi (EYT · 5434)';
        gerekenGun = kadin ? 7200 : 9000;
        gerekenYas = null;
      } else if (v.giris <= '2008-09-30') {
        rejim = '09.09.1999 – 30.09.2008 arası (5434)';
        gerekenGun = 9000;
        gerekenYas = kadin ? 58 : 60;
      } else {
        rejim = '01.10.2008 ve sonrası (5510 m.28)';
        gerekenGun = 9000;
        const primTarih = gun >= gerekenGun ? bugun : gunEkle(bugun, Math.ceil(((gerekenGun - gun) / 360) * 365));
        gerekenYas = yas2008Sonrasi(Number(primTarih.slice(0, 4)), kadin);
      }
      const kalanGun = Math.max(0, gerekenGun - gun);
      const gunTarihi = kalanGun === 0 ? bugun : gunEkle(bugun, Math.ceil((kalanGun / 360) * 365));
      const aday = [gunTarihi];
      let yasTarihi = 'Aranmaz (EYT)';
      if (gerekenYas !== null) {
        yasTarihi = ayEkle(v.dogum, gerekenYas * 12);
        aday.push(yasTarihi);
      }
      const sonuc = aday.sort().at(-1)!;
      return {
        ana: tarihTr(sonuc),
        etiket: 'Tahmini memur emeklilik tarihi',
        not: `${rejim} (${gunAdi(sonuc)})`,
        satirlar: [
          ['Hizmet süresi şartı', `${gerekenGun.toLocaleString('tr-TR')} gün (${gerekenGun / 360} yıl)`],
          ['Kalan hizmet günü', `${kalanGun.toLocaleString('tr-TR')} gün`],
          ['Hizmet dolum tarihi', tarihTr(gunTarihi)],
          ['Yaş şartı', gerekenYas === null ? 'Yok (EYT)' : `${gerekenYas} yaş (${tarihTr(yasTarihi)})`],
        ],
      };
    },
  },
  {
    id: 'engel-orani',
    yol: '/engel-orani-hesaplama/',
    baslik: 'Engel Oranı Hesaplama (Balthazard Formülü)',
    kisa: 'Engel oranı (Balthazard)',
    aciklama: 'Erişkinler İçin Engellilik Değerlendirmesi Yönetmeliği uyarınca birden fazla hastalığın oranını Balthazard formülüyle birleştirir, 65 yaş +%10 ekini ve hak eşiklerini gösterir.',
    yontem: 'Oranlar büyükten küçüğe sıralanır; her adımda Birleşik = Büyük + (100 − Büyük) × Küçük ÷ 100 uygulanır. 65 yaş ve üzerindeyse sonuca aynı formülle %10 eklenir ve en yakın tam sayıya yuvarlanır.',
    ornek: '%40 ve %20 oranları birleştirildiğinde 40 + (60 × 20 ÷ 100) = %52 bulunur.',
    sinir: 'Kesin engel oranı yalnızca yetkili hastanelerin sağlık kurulu raporuyla (18 yaş altı ÇÖZGER) belirlenir.',
    dayanak: 'Erişkinler İçin Engellilik Değerlendirmesi Yönetmeliği (RG 20.02.2019)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=31521&MevzuatTur=7&MevzuatTertip=5',
    kaynakEtiket: 'Engellilik Yönetmeliği',
    category: 'kaynak',
    hedefAnahtarlar: ['balthazard formülü hesaplama', 'engel oranı hesaplama', 'engelli rapor oranı'],
    keywords: 'balthazard hesaplama, engel oranı birleştirme, 65 yaş %10 balthazard, çözger',
    alanlar: [
      metinAlan('oranlar', 'Poliklinik engel oranları (virgülle ayırın)', '40, 20', 'Örn: 40, 20, 10', 'En fazla 10 ayrı oranı virgül veya boşlukla yazın.'),
      secAlan('yas65', '65 yaş ve üzeri mi?', [['0', 'Hayır'], ['1', 'Evet (+%10 Balthazard eklenir)']]),
    ],
    hesapla(v) {
      const parcalar = (v.oranlar ?? '').split(/[,;\s]+/).map(s => s.trim()).filter(Boolean);
      if (!parcalar.length) throw new RangeError('En az bir engel oranı girin.');
      const liste = parcalar.map(p => {
        const n = trSayiOku(p, NaN);
        if (!Number.isFinite(n) || n <= 0 || n > 100) throw new RangeError(`Geçersiz oran: ${p} (1–100 arası olmalı)`);
        return n;
      }).sort((a, b) => b - a).slice(0, 10);
      let toplam = liste[0];
      const adimlar: [string, string][] = [['1. en yüksek oran', yuzde(liste[0])]];
      for (let i = 1; i < liste.length; i++) {
        const eski = toplam;
        toplam = eski + ((100 - eski) * liste[i]) / 100;
        adimlar.push([`${i + 1}. adım (%${sayi(liste[i])} eklendi)`, yuzde(toplam)]);
      }
      if (v.yas65 === '1') {
        toplam = toplam + ((100 - toplam) * 10) / 100;
        adimlar.push(['65+ yaş eki (+%10)', yuzde(toplam)]);
      }
      const yuvarlanmis = Math.min(100, Math.round(toplam));
      const haklar: string[] = [];
      if (yuvarlanmis >= 40) haklar.push('GVK m.31 vergi indirimi');
      if (yuvarlanmis >= 40) haklar.push('2022 SK. engelli aylığı');
      if (yuvarlanmis >= 50) haklar.push('Evde bakım (tam bağımlı şartıyla)');
      if (yuvarlanmis >= 90) haklar.push('ÖTV ve MTV muafiyeti');
      const derece = yuvarlanmis >= 80 ? '1. derece (%80+)' : yuvarlanmis >= 60 ? '2. derece (%60–79)' : yuvarlanmis >= 40 ? '3. derece (%40–59)' : 'Engelli eşiği altında (<%40)';
      return {
        ana: `%${yuvarlanmis}`,
        etiket: 'Birleşik engel oranı (Balthazard)',
        not: derece,
        satirlar: [
          ...adimlar,
          ['Yuvarlanmış sonuç', `%${yuvarlanmis}`],
          ['Oran şartını sağlayan haklar', haklar.length ? haklar.join(', ') : 'Yok'],
        ],
      };
    },
  },
  {
    id: 'engelli-ve-yasli-ayligi',
    yol: '/engelli-ve-yasli-ayligi-hesaplama/',
    baslik: 'Engelli Aylığı ve 65 Yaş Aylığı Hesaplama',
    kisa: 'Engelli / 65 yaş aylığı',
    aciklama: '2022 sayılı Kanun ve 2026 Bütçe Kanunu K cetveli kapsamında 65 yaş, %40–69 engelli, %70+ engelli ve engelli yakını aylıklarını ve gelir sınırını (1/3 net asgari ücret) hesaplar.',
    yontem: `Aylık = Gösterge × Memur aylık katsayısı (${SABIT_2026.katsayiFmt}). Göstergeler: 65 yaş 4.387, %70+ engelli 5.253, %40–69 engelli ve engelli yakını 3.502. Kişi başı gelir net asgari ücretin 1/3’ünü (${tl(r2(SABIT_2026.asgariNet / 3))}) aşmamalıdır.`,
    ornek: `Güncel katsayıyla %70+ engelli aylığı ${tl(r2(5253 * SABIT_2026.aylikKatsayi))}, %40–69 engelli ${tl(r2(3502 * SABIT_2026.aylikKatsayi))}, 65 yaş aylığı ${tl(r2(4387 * SABIT_2026.aylikKatsayi))} tutarındadır.`,
    sinir: 'SGK aylığı alınmaması, zorunlu sigortalı çalışılmaması ve SYDV muhtaçlık kararı diğer yasal şartlardır.',
    dayanak: '2022 sayılı Kanun m.1–3 · 2026 Bütçe Kanunu K cetveli',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2022&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '2022 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['engelli aylığı 2026', '65 yaş aylığı ne kadar', '2022 gelir sınırı'],
    keywords: 'engelli aylığı 2026, 65 yaş aylığı hesaplama, 9358,50 tl gelir sınırı, 2022 kanunu',
    alanlar: [
      secAlan('tur', 'Aylık türü', [
        ['engelli70', 'Engelli aylığı (%70 ve üzeri · 5.253)'],
        ['engelli40', 'Engelli aylığı (%40–69 · 3.502)'],
        ['yakini', 'Engelli yakını aylığı (18 yaş altı · 3.502)'],
        ['yas65', '65 yaş aylığı (4.387)'],
      ]),
      numAlan('haneGelir', 'Hanenin aylık toplam geliri (TL)', '18000'),
      numAlan('kisi', 'Hanedeki kişi sayısı', '3'),
    ],
    hesapla(v) {
      const tablo: Record<string, [string, number]> = {
        engelli70: ['Engelli aylığı (%70+)', 5253],
        engelli40: ['Engelli aylığı (%40–69)', 3502],
        yakini: ['Engelli yakını aylığı', 3502],
        yas65: ['65 yaş aylığı', 4387],
      };
      const [ad, gosterge] = tablo[v.tur] ?? tablo.engelli70;
      const gelir = aralikOku(v.haneGelir, 0, 10_000_000, 'Hane geliri', 0);
      const kisi = tamSayiOku(v.kisi, 1, 30, 'Kişi sayısı');
      const kisiBasi = r2(gelir / kisi);
      const sinir = r2(SABIT_2026.asgariNet / 3);
      const uygun = kisiBasi <= sinir;
      const aylik = r2(gosterge * SABIT_2026.aylikKatsayi);
      return {
        ana: uygun ? tl(aylik) : '0,00 TL',
        etiket: ad,
        not: uygun ? 'Gelir şartı sağlanıyor' : `Gelir sınırı aşılıyor (${tl(kisiBasi)} > ${tl(sinir)})`,
        satirlar: [
          ['Gösterge × Katsayı', `${gosterge.toLocaleString('tr-TR')} × ${SABIT_2026.aylikKatsayi.toFixed(6).replace('.', ',')}`],
          ['Hak kazanıldığında aylık tutar', tl(aylik)],
          ['Yıllık toplam (12 ay)', tl(r2(aylik * 12))],
          ['Kişi başı gelir', tl(kisiBasi)],
          [`${SABIT_2026.asgariYil} gelir sınırı (net asgari / 3)`, tl(sinir)],
        ],
      };
    },
  },
  {
    id: 'evde-bakim-maasi',
    yol: '/evde-bakim-maasi-hesaplama/',
    baslik: 'Evde Bakım Maaşı Hesaplama',
    kisa: 'Evde bakım maaşı',
    aciklama: '2828 sayılı Kanun ek m.7 uyarınca Tem–Ara 2026 evde bakım yardımını (10.000 gösterge) ve 2/3 net asgari ücret gelir şartını hesaplar.',
    yontem: `Aylık = 10.000 × memur aylık katsayısı (${tl(r2(10000 * SABIT_2026.aylikKatsayi))}). Hanede kişi başı gelir net asgari ücretin 2/3’ünden (${tl(r2((SABIT_2026.asgariNet * 2) / 3))}) az olmalıdır. Birden fazla bakıma muhtaç engellide ilkinden sonraki her engelli 2 kişi sayılır.`,
    ornek: `4 kişilik hanenin toplam aylık geliri ${tl(r2(((SABIT_2026.asgariNet * 2) / 3) * 4))} altındaysa evde bakım gelir şartı sağlanır.`,
    sinir: 'Raporda erişkinde "tam bağımlı", çocukta ÖGV/BÖGV/ÖKGV ibaresi bulunmalıdır; son karar Aile ve Sosyal Hizmetler İl Müdürlüğüne aittir.',
    dayanak: '2828 sayılı Sosyal Hizmetler Kanunu ek m.7',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2828&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '2828 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['evde bakım maaşı 2026', 'evde bakım gelir sınırı', '15755 tl bakım'],
    keywords: 'evde bakım maaşı 2026, evde bakım gelir sınırı 18717, 2828 ek madde 7',
    alanlar: [
      numAlan('haneGelir', 'Hanenin aylık toplam geliri (TL)', '50000'),
      numAlan('kisi', 'Hanedeki kişi sayısı', '4'),
      numAlan('engelliSayisi', 'Bakıma muhtaç engelli sayısı', '1'),
    ],
    hesapla(v) {
      const gelir = aralikOku(v.haneGelir, 0, 10_000_000, 'Hane geliri', 0);
      const kisi = tamSayiOku(v.kisi, 1, 30, 'Kişi sayısı');
      const engelli = tamSayiOku(v.engelliSayisi, 1, 10, 'Engelli sayısı');
      const hesapKisi = kisi + Math.max(0, engelli - 1);
      const kisiBasi = r2(gelir / hesapKisi);
      const sinir = r2((SABIT_2026.asgariNet * 2) / 3);
      const uygun = kisiBasi < sinir;
      const aylik = r2(10000 * SABIT_2026.aylikKatsayi);
      return {
        ana: uygun ? tl(r2(aylik * engelli)) : '0,00 TL',
        etiket: 'Evde bakım yardımı (aylık)',
        not: uygun ? `Gelir şartı sağlanıyor (efektif ${hesapKisi} kişi)` : `Gelir sınırı aşılıyor (${tl(kisiBasi)} ≥ ${tl(sinir)})`,
        satirlar: [
          ['Kişi başı gelir (bayram ikramiyesi hariç)', tl(kisiBasi)],
          [`${SABIT_2026.asgariYil} gelir sınırı (net asgari × 2/3)`, tl(sinir)],
          ['Engelli başına aylık tutar', tl(aylik)],
          ['Yıllık toplam (12 ay)', tl(r2(aylik * engelli * 12))],
        ],
      };
    },
  },
  {
    id: 'gss-gelir-testi-prim',
    yol: '/gss-gelir-testi-prim-hesaplama/',
    baslik: 'GSS Gelir Testi ve Prim Hesaplama',
    kisa: 'GSS gelir testi / prim',
    aciklama: '5510 sayılı Kanun m.60, m.80 ve m.81 uyarınca G0 / G1 gelir testi grubunu ve güncel aylık GSS primini (brüt asgari ücretin %6’sı) hesaplar.',
    yontem: `Eşik = brüt asgari ücret ÷ 3 (${tl(r2(SABIT_2026.asgariBrut / 3))}). Kişi başı aylık hane geliri eşik altındaysa G0 (devlet öder, 0 TL), eşik veya üstündeyse G1 (aylık prim = ${tl(SABIT_2026.asgariBrut)} × %6 = ${tl(r2(SABIT_2026.asgariBrut * 0.06))}).`,
    ornek: `4 kişilik hanede 60.000 TL gelirde kişi başı 15.000 TL olduğundan G1 grubuna girer ve aylık ${tl(r2(SABIT_2026.asgariBrut * 0.06))} prim ödenir.`,
    sinir: '18 yaş altı çocukların GSS primi devlet tarafından karşılanır. Kesin test sonucu ikamet edilen SYDV tarafından verilir.',
    dayanak: '5510 sayılı Kanun m.60, m.80, m.81',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.60',
    category: 'maas',
    hedefAnahtarlar: ['gss primi 2026', 'gss gelir testi', 'g0 g1 hesaplama'],
    keywords: 'gss primi hesaplama 2026, gss gelir testi sınırı, gss primi tutarı',
    alanlar: [
      numAlan('haneGelir', 'Hanenin aylık toplam geliri (TL)', '50000'),
      numAlan('kisi', 'Hanedeki kişi sayısı', '4'),
    ],
    hesapla(v) {
      const gelir = aralikOku(v.haneGelir, 0, 10_000_000, 'Hane geliri', 0);
      const kisi = tamSayiOku(v.kisi, 1, 30, 'Kişi sayısı');
      const esik = r2(SABIT_2026.asgariBrut / 3);
      const kisiBasi = r2(gelir / kisi);
      const g1 = kisiBasi >= esik;
      const prim = g1 ? r2(SABIT_2026.asgariBrut * 0.06) : 0;
      return {
        ana: g1 ? tl(prim) : '0,00 TL (Devlet öder)',
        etiket: g1 ? 'G1 grubu · aylık GSS primi' : 'G0 grubu · primsiz',
        not: `Kişi başı gelir ${tl(kisiBasi)} · Eşik ${tl(esik)}`,
        satirlar: [
          [`${SABIT_2026.asgariYil} brüt asgari ücret`, tl(SABIT_2026.asgariBrut)],
          ['Gelir testi eşiği (1/3)', tl(esik)],
          ['Kişi başı aylık gelir', tl(kisiBasi)],
          ['Aylık GSS primi (%6)', tl(prim)],
          ['Yıllık GSS primi', tl(r2(prim * 12))],
        ],
      };
    },
  },
  {
    id: 'kisa-calisma-odenegi',
    yol: '/kisa-calisma-odenegi-hesaplama/',
    baslik: 'Kısa Çalışma Ödeneği Hesaplama',
    kisa: 'Kısa çalışma ödeneği',
    aciklama: '4447 sayılı Kanun ek m.2 kapsamında son 12 aylık ortalama brüt kazanç üzerinden günlük %60 kısa çalışma ödeneğini, %150 tavanını ve damga vergisi sonrası net tutarı hesaplar.',
    yontem: `Günlük ödenek = min(12 aylık ortalama brüt, PEK üst sınırı) ÷ 30 × %60 (tavan: brüt asgari ücretin %150’si ÷ 30 = ${tl(r2((SABIT_2026.asgariBrut * 1.5) / 30))}). Aylık brüt çalışılmayan süre oranıyla çarpılır ve binde ${SABIT_2026.damgaBindeFmt} damga vergisi kesilir.`,
    ornek: '45.000 TL brüt ve %100 durmada aylık brüt 27.000,00 TL, damga sonrası net 26.795,07 TL ödenir.',
    sinir: 'Son 120 gün hizmet akdi ve son 3 yılda en az 450 gün işsizlik primi şartı aranır. Kesin ödeme İŞKUR tarafından yapılır.',
    dayanak: '4447 sayılı İşsizlik Sigortası Kanunu ek m.2',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4447&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '4447 sayılı Kanun ek m.2',
    category: 'maas',
    hedefAnahtarlar: ['kısa çalışma ödeneği', 'kçö hesaplama 2026', '4447 ek madde 2'],
    keywords: 'kısa çalışma ödeneği 2026, kçö hesaplama, işkur tavan 49545',
    alanlar: [
      numAlan('ortBrut', 'Son 12 ay ortalama brüt ücret (TL)', '45000'),
      secAlan('oran', 'Çalışma azalma oranı', [
        ['1', '%100 (iş tamamen durdu)'],
        ['0.75', '%75 (3/4 azaldı)'],
        ['0.5', '%50 (yarıya indi)'],
        ['0.25', '%25 (1/4 azaldı)'],
      ]),
      numAlan('primGun', 'Son 3 yılda işsizlik sigortası primi (gün)', '600'),
    ],
    hesapla(v) {
      const brutOrt = aralikOku(v.ortBrut, 1, 2_000_000, 'Ortalama brüt', 45000);
      const oran = Number(v.oran || '1');
      const primGun = tamSayiOku(v.primGun, 0, 1080, 'Prim günü');
      const uygun = primGun >= 450;
      const gunlukOrt = Math.min(brutOrt, SABIT_2026.asgariBrut * 9) / 30;
      const gunlukTavan = (SABIT_2026.asgariBrut * 1.5) / 30;
      const gunlukOdenek = Math.min(gunlukOrt * 0.6, gunlukTavan);
      const aylikBrut = r2(gunlukOdenek * 30 * oran);
      const damga = r2(aylikBrut * SABIT_2026.damgaBinde / 1000);
      const net = r2(aylikBrut - damga);
      return {
        ana: uygun ? tl(net) : 'Şart sağlanmıyor',
        etiket: 'Aylık net kısa çalışma ödeneği',
        not: uygun ? `Azalma ${yuzde(oran * 100, 0)} · Tavan ${tl(r2(SABIT_2026.asgariBrut * 1.5))} brüt` : `Son 3 yılda en az 450 gün prim gerekir (${primGun} gün)`,
        satirlar: [
          ['Günlük esas kazanç', tl(r2(gunlukOrt))],
          ['Günlük ödenek (%60, tavanlı)', tl(r2(gunlukOdenek))],
          ['Aylık brüt ödenek', tl(aylikBrut)],
          [`Damga vergisi (binde ${SABIT_2026.damgaBinde})`, `−${tl(damga)}`],
          ['Aylık net ödenek', tl(net)],
        ],
      };
    },
  },
  {
    id: 'malulluk-ayligi',
    yol: '/malulluk-ayligi-hesaplama/',
    baslik: 'Malullük Aylığı Hesaplama',
    kisa: 'Malullük aylığı',
    aciklama: '5510 sayılı Kanun m.25–27 ve m.29 kapsamında en az %60 çalışma gücü kaybı halinde 4/a, 4/b ve 4/c için malullük aylık bağlama oranını ve tahmini aylığı hesaplar.',
    yontem: '4/a’da prim günü 7.200’den, 4/b ve 4/c’de 9.000’den azsa bu alt gün sayısı esas alınarak her 360 gün için %2 ABO (en çok %90) bulunur. Başkasının sürekli bakımına muhtaçlıkta oran +10 puan artar ve 10 yıl şartı aranmaz.',
    ornek: '4/a’lı ve 3.600 prim günlü sigortalıda ABO %40 olur; 2026 Hazine tabanı 23.552,00 TL’nin altındaysa tabana tamamlanır.',
    sinir: '2008 öncesi hizmeti olanlar ile 5434 sayılı Kanuna tabi eski memurlarda karma/farklı kurallar uygulanır.',
    dayanak: '5510 sayılı Kanun m.25, m.26, m.27, m.29',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.25–27',
    category: 'maas',
    hedefAnahtarlar: ['malullük aylığı hesaplama', 'malulen emeklilik maaşı', '5510 madde 27'],
    keywords: 'malullük aylığı 2026, malulen emeklilik şartları, 1800 gün 10 yıl',
    alanlar: [
      secAlan('statu', 'Sigortalılık statüsü', [['4a', '4/a SSK'], ['4b', '4/b Bağ-Kur'], ['4c', '4/c Memur (2008 sonrası)']]),
      numAlan('primGun', 'Toplam prim gün sayısı', '3600'),
      numAlan('sigYil', 'Sigortalılık süresi (yıl)', '12'),
      numAlan('ortKazanc', 'Güncellenmiş ortalama aylık brüt kazanç (TL)', '35000'),
      secAlan('bakim', 'Başkasının sürekli bakımına muhtaç mı?', [['0', 'Hayır'], ['1', 'Evet (+10 puan, 10 yıl şartı yok)']]),
    ],
    hesapla(v) {
      const gun = tamSayiOku(v.primGun, 0, 20000, 'Prim günü');
      const yil = aralikOku(v.sigYil, 0, 60, 'Sigortalılık yılı', 0);
      const ort = aralikOku(v.ortKazanc, 1, 1_000_000, 'Ortalama kazanç', 35000);
      const bakim = v.bakim === '1';
      if (gun < 1800) return { ana: 'Şart sağlanmıyor', etiket: 'Malullük aylığı', not: 'En az 1.800 prim günü gerekir (5510 m.26).' };
      if (!bakim && yil < 10) return { ana: 'Şart sağlanmıyor', etiket: 'Malullük aylığı', not: 'En az 10 yıl sigortalılık süresi gerekir (bakıma muhtaçlık hariç).' };
      const tabanGun = v.statu === '4a' ? 7200 : 9000;
      const esasGun = Math.max(gun, tabanGun);
      const abo = Math.min(90, r2((esasGun / 360) * 2 + (bakim ? 10 : 0)));
      const hesap = r2(ort * abo / 100);
      const odenecek = Math.max(hesap, EN_DUSUK_EMEKLI_2026);
      return {
        ana: tl(odenecek),
        etiket: 'Tahmini malullük aylığı',
        not: `ABO ${yuzde(abo)} (${hesap < EN_DUSUK_EMEKLI_2026 ? 'taban tamamlamalı' : 'hesaplanan'})`,
        satirlar: [
          ['Esas alınan gün sayısı', `${esasGun.toLocaleString('tr-TR')} gün`],
          ['Aylık bağlama oranı (ABO)', yuzde(abo)],
          ['Hesaplanan aylık', tl(hesap)],
          ['2026 en düşük emekli aylığı', tl(EN_DUSUK_EMEKLI_2026)],
        ],
      };
    },
  },
  {
    id: 'rapor-parasi',
    yol: '/rapor-parasi-hesaplama/',
    baslik: 'Rapor Parası Hesaplama (SGK Geçici İş Göremezlik)',
    kisa: 'Rapor parası (SGK)',
    aciklama: '7537 sayılı Kanun ile değişik 5510 m.17–18 uyarınca son 12 aylık kazanca göre hastalık ve iş kazası rapor parasını (ayakta 2/3, yatarak 1/2) hesaplar.',
    yontem: 'Günlük kazanç = son 12 ay ortalama brüt ÷ 30 (180 günden az primde 2026 için 2.202,00 TL tavanı uygulanır). Hastalıkta ilk 2 gün ödenmez ve son 1 yılda 90 gün prim gerekir; iş kazasında ilk günden ödenir.',
    ornek: '45.000 TL brütte 7 günlük ayakta hastalık raporunda 5 gün × 1.000,00 TL = 5.000,00 TL ödenir.',
    sinir: 'Analık (doğum) ödeneği ayrı şartlara tabidir. Kesin ödeme SGK hizmet dökümü kazançlarıyla belirlenir.',
    dayanak: '5510 sayılı Kanun m.17–18 (7537 SK. ile değişik)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.17–18',
    category: 'maas',
    hedefAnahtarlar: ['rapor parası hesaplama 2026', 'geçici iş göremezlik ödeneği', 'sgk rapor ücreti'],
    keywords: 'rapor parası hesaplama, sgk rapor ücreti 2026, ayakta yatarak 2/3 1/2, 7537 kanunu',
    alanlar: [
      secAlan('tur', 'Rapor türü', [['hastalik', 'Hastalık (ilk 2 gün ödenmez, min 90 gün prim)'], ['kaza', 'İş kazası / meslek hastalığı (ilk günden)']]),
      secAlan('tedavi', 'Tedavi biçimi', [['ayakta', 'Ayakta tedavi (2/3)'], ['yatarak', 'Yatarak tedavi (1/2)']]),
      numAlan('raporGun', 'Rapor süresi (gün)', '7'),
      numAlan('ortBrut', 'Son 12 ay ortalama brüt (TL)', '45000'),
      numAlan('primGun12', 'Son 12 ayda prim günü', '360'),
    ],
    hesapla(v) {
      const raporGun = tamSayiOku(v.raporGun, 1, 365, 'Rapor süresi');
      const brut = aralikOku(v.ortBrut, 1, 2_000_000, 'Ortalama brüt', 45000);
      const prim = tamSayiOku(v.primGun12, 0, 360, 'Son 12 ay prim günü');
      if (v.tur === 'hastalik' && prim < 90) {
        return { ana: '0,00 TL', etiket: 'Geçici iş göremezlik ödeneği', not: 'Hastalık raporunda son 1 yılda en az 90 gün prim gerekir.' };
      }
      let gunluk = Math.min(brut, SABIT_2026.asgariBrut * 9) / 30;
      const azPrimLimiti = GUNLUK_ASGARI_BRUT * 2;
      const sinirlandi = prim < 180 && gunluk > azPrimLimiti;
      if (sinirlandi) gunluk = azPrimLimiti;
      const oran = v.tedavi === 'yatarak' ? 0.5 : (2 / 3);
      const gunlukOdenek = r2(gunluk * oran);
      const odenecekGun = v.tur === 'hastalik' ? Math.max(0, raporGun - 2) : raporGun;
      const toplam = r2(gunlukOdenek * odenecekGun);
      return {
        ana: tl(toplam),
        etiket: 'Toplam SGK rapor parası',
        not: `${odenecekGun} gün × ${tl(gunlukOdenek)}${sinirlandi ? ' (180 gün altı tavan uygulandı)' : ''}`,
        satirlar: [
          ['Günlük esas kazanç', tl(r2(gunluk))],
          ['Oran', v.tedavi === 'yatarak' ? '1/2 (yatarak)' : '2/3 (ayakta)'],
          ['Günlük ödenek', tl(gunlukOdenek)],
          ['Ödenecek gün', `${odenecekGun} gün`],
        ],
      };
    },
  },
  {
    id: 'sehit-yakini-gazi-ayligi',
    yol: '/sehit-yakini-gazi-ayligi-hesaplama/',
    baslik: 'Şehit Yakını ve Gazi Aylığı Hesaplama',
    kisa: 'Şehit yakını ve gazi aylığı',
    aciklama: '3713, 1005, 5434 (7594 SK.) ve 2330 sayılı Kanunlara göre Tem–Ara 2026 terör gazisi, şehit yakını, malul sayılmayan yaralı ve şeref aylıklarını hesaplar.',
    yontem: `Göstergeye bağlı aylıklar memur aylık katsayısıyla (${SABIT_2026.katsayiFmt}), asgari ücrete bağlı tutarlar net asgari ücretle (${tl(SABIT_2026.asgariNet)}) çarpılır. Bakıma muhtaç gazi bakım ödemesi 2,5 × net asgari ücrettir.`,
    ornek: `35.398 gösterge × ${SABIT_2026.katsayiFmt} = ${tl(r2(35398 * SABIT_2026.aylikKatsayi))}; Kore/Kıbrıs şeref aylığı ${tl(SABIT_2026.asgariNet)}; nakdi tazminat 100 × ${tl(r2(SABIT_2026.enYuksekMemur))} = ${tl(r2(100 * SABIT_2026.enYuksekMemur))}.`,
    sinir: 'Subay, astsubay, uzman erbaş ve polislerin vazife malullüğü aylıkları görevdeki emsallerine göre ayrıca hesaplanır.',
    dayanak: '3713 m.21, ek m.3 · 1005 m.1 · 2330 m.3 · 7594 SK.',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=3713&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '3713 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['gazi aylığı 2026', 'şehit yakını aylığı', 'şeref aylığı ne kadar'],
    keywords: 'gazi aylığı 2026, şehit yakını aylığı, 3713 ek madde 3, şeref aylığı asgari ücret',
    alanlar: [
      secAlan('durum', 'Hak sahipliği durumu', Object.entries(SEHIT_GAZI_GOSTERGE).map(([k, x]) => [k, x.ad])),
      secAlan('bakim', 'Başkasının bakımına muhtaç mı?', [['0', 'Hayır'], ['1', 'Evet (+2,5 × net asgari bakım ödemesi)']]),
    ],
    hesapla(v) {
      const kayit = SEHIT_GAZI_GOSTERGE[v.durum] ?? SEHIT_GAZI_GOSTERGE['teror-gazi'];
      const aylik = kayit.asgariKat
        ? r2(SABIT_2026.asgariNet * kayit.asgariKat)
        : r2(kayit.gosterge * SABIT_2026.aylikKatsayi);
      const bakimOdeme = v.bakim === '1' ? r2(SABIT_2026.asgariNet * 2.5) : 0;
      const sehitNakdi = r2(SABIT_2026.enYuksekMemur * 100);
      return {
        ana: tl(r2(aylik + bakimOdeme)),
        etiket: kayit.ad,
        not: bakimOdeme > 0 ? `Aylık ${tl(aylik)} + bakım ödemesi ${tl(bakimOdeme)}` : 'Tem–Ara 2026 yasal taban / gösterge tutarı',
        satirlar: [
          ['Esas aylık', tl(aylik)],
          ['Bakım ödemesi (2,5 × net asgari)', tl(bakimOdeme)],
          ['Toplam aylık ödeme', tl(r2(aylik + bakimOdeme))],
          ['Bilgi: Şehit nakdi tazminatı (100 kat)', tl(sehitNakdi)],
          ['Bilgi: Bakıma muhtaç malul tazminatı (200 kat)', tl(r2(sehitNakdi * 2))],
        ],
      };
    },
  },
  {
    id: 'yarim-calisma-odenegi',
    yol: '/yarim-calisma-odenegi-hesaplama/',
    baslik: 'Doğum Sonrası Yarım Çalışma Ödeneği Hesaplama',
    kisa: 'Yarım çalışma ödeneği',
    aciklama: `4447 sayılı Kanun ek m.5 uyarınca 1./2./3. doğum, çoğul doğum veya engelli çocukta İŞKUR yarım çalışma ödeneğini (günlük ${tl(GUNLUK_ASGARI_BRUT)} brüt) hesaplar.`,
    yontem: `Analık izni sonrası 1. doğumda 60, 2. doğumda 120, 3+ doğumda 180 gün (çoğulda +30, engelli çocukta 360 gün). Ödenek günü = (süre − gecikme) ÷ 2 × ${tl(GUNLUK_ASGARI_BRUT)} − damga vergisi (binde ${SABIT_2026.damgaBindeFmt}).`,
    ornek: `İlk doğumda 60 gün yarım çalışmada 30 gün × ${tl(GUNLUK_ASGARI_BRUT)} = ${tl(r2(30 * GUNLUK_ASGARI_BRUT))} brüt, ${tl(r2(30 * GUNLUK_ASGARI_BRUT * (1 - SABIT_2026.damgaBinde / 1000)))} net ödenek alınır.`,
    sinir: 'Son 3 yılda en az 600 gün işsizlik sigortası primi ve analık izni bitiminden itibaren 30 gün içinde İŞKUR başvurusu gerekir. 4447 kapsamındaki işçiler içindir.',
    dayanak: '4447 sayılı Kanun ek m.5 · 4857 m.74/2',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4447&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '4447 sayılı Kanun ek m.5',
    category: 'maas',
    hedefAnahtarlar: ['yarım çalışma ödeneği', 'doğum yarım çalışma 2026', '4447 ek madde 5'],
    keywords: 'yarım çalışma ödeneği 2026, işkur yarım çalışma, 60 120 180 gün',
    alanlar: [
      secAlan('dogumSira', 'Doğum sırası', [['60', '1. doğum (60 gün)'], ['120', '2. doğum (120 gün)'], ['180', '3. ve sonraki doğum (180 gün)']]),
      secAlan('cogul', 'Çoğul doğum mu?', [['0', 'Hayır'], ['1', 'Evet (+30 gün)']]),
      secAlan('engelli', 'Çocuk engelli doğdu mu?', [['0', 'Hayır'], ['1', 'Evet (360 gün)']]),
      numAlan('gecikme', 'Başvuru gecikme günü (varsa)', '0'),
    ],
    hesapla(v) {
      const temel = v.engelli === '1' ? 360 : (Number(v.dogumSira || '60') + (v.cogul === '1' ? 30 : 0));
      const gecikme = tamSayiOku(v.gecikme, 0, temel, 'Gecikme günü');
      const odenekGunu = r2(Math.max(0, temel - gecikme) / 2);
      const brut = r2(odenekGunu * GUNLUK_ASGARI_BRUT);
      const damga = r2(brut * SABIT_2026.damgaBinde / 1000);
      const net = r2(brut - damga);
      return {
        ana: tl(net),
        etiket: 'Toplam net yarım çalışma ödeneği',
        not: `${temel} gün yarım çalışma · ${sayi(odenekGunu)} ödenek günü`,
        satirlar: [
          [`Günlük brüt ödenek (${SABIT_2026.asgariYil})`, tl(GUNLUK_ASGARI_BRUT)],
          ['Yarım çalışma süresi', `${temel} gün`],
          ['Ödenek günü', `${sayi(odenekGunu)} gün`],
          ['Toplam brüt ödenek', tl(brut)],
          [`Damga vergisi (binde ${SABIT_2026.damgaBinde})`, `−${tl(damga)}`],
          ['Toplam net ödenek', tl(net)],
        ],
      };
    },
  },
  {
    id: 'yipranma-payi',
    yol: '/yipranma-payi-hesaplama/',
    baslik: 'Yıpranma Payı (Fiili Hizmet Süresi Zammı) Hesaplama',
    kisa: 'Yıpranma payı (FHZ)',
    aciklama: '5510 sayılı Kanun m.40 tablosundaki tüm iş kolları (TSK, Emniyet, İKM, sağlık, basın, maden vb.) için ek prim gününü, üst sınırı ve emeklilik yaş indirimini hesaplar.',
    yontem: 'Ek gün = Kapsamdaki fiili gün × (Grup günü ÷ 360). Çoğu grupta üst sınır 1.800 gün (5 yıl), güvenlik mensuplarında 2.880 gün (8 yıl), yeraltında sınırsızdır. Yaş indirimi yarısıdır (en çok 3 yıl; TBMM tamamı max 3 yıl; yeraltı tamamı sınırsız).',
    ornek: 'Emniyet/TSK/İKM kapsamında 20 yıl (7.200 gün) çalışmaya +1.800 gün (5 yıl) eklenir ve 900 gün (2,5 yıl) yaş indirimi uygulanır.',
    sinir: 'Yaş indirimi için kapsamdaki işlerde en az 3.600 gün (yeraltında 1.800 gün) fiili çalışma gerekir.',
    dayanak: '5510 sayılı Kanun m.40',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5510 sayılı Kanun m.40',
    category: 'maas',
    hedefAnahtarlar: ['yıpranma payı hesaplama', 'fiili hizmet süresi zammı', 'fhz hesaplama'],
    keywords: 'yıpranma payı hesaplama, fhz hesaplama, 5510 madde 40, infaz koruma memuru yıpranma',
    alanlar: [
      secAlan('grup', '5510 m.40 iş grubu', Object.entries(FHZ_GRUPLAR).map(([k, x]) => [k, `${x.ad} (+${x.ek} gün)`]), '19'),
      numAlan('yil', 'Fiilen çalışılan süre (yıl)', '20'),
      numAlan('gun', 'Ek gün', '0'),
    ],
    hesapla(v) {
      const g = FHZ_GRUPLAR[v.grup] ?? FHZ_GRUPLAR['19'];
      const yil = tamSayiOku(v.yil, 0, 50, 'Yıl');
      const ekGirdiGun = tamSayiOku(v.gun, 0, 359, 'Gün');
      const toplamGun = yil * 360 + ekGirdiGun;
      if (toplamGun <= 0) throw new RangeError('En az 1 gün çalışma süresi girin.');
      const hesapEk = Math.floor((toplamGun * g.ek) / 360);
      const eklenen = Number.isFinite(g.ustGun) ? Math.min(hesapEk, g.ustGun) : hesapEk;
      const yasSartiOk = toplamGun >= g.minGun;
      let yasIndirimi = 0;
      if (yasSartiOk) {
        if (g.yasMod === 'yari3') yasIndirimi = Math.min(1080, Math.floor(eklenen / 2));
        else if (g.yasMod === 'tam3') yasIndirimi = Math.min(1080, eklenen);
        else yasIndirimi = eklenen;
      }
      return {
        ana: `${eklenen.toLocaleString('tr-TR')} gün`,
        etiket: 'Eklenen fiili hizmet zammı',
        not: yasSartiOk ? `Yaş indirimi: ${yasIndirimi.toLocaleString('tr-TR')} gün (${sayi(yasIndirimi / 360, 2)} yıl)` : `Yaş indirimi için en az ${g.minGun.toLocaleString('tr-TR')} gün gerekli`,
        satirlar: [
          ['Kapsamdaki fiili gün', `${toplamGun.toLocaleString('tr-TR')} gün (${sayi(toplamGun / 360, 2)} yıl)`],
          ['360 güne eklenen', `+${g.ek} gün`],
          ['Üst sınır', Number.isFinite(g.ustGun) ? `${g.ustGun.toLocaleString('tr-TR')} gün` : 'Sınırsız'],
          ['Ham hesaplanan ek gün', `${hesapEk.toLocaleString('tr-TR')} gün`],
          ['Geçerli eklenen gün', `${eklenen.toLocaleString('tr-TR')} gün`],
          ['Emeklilik yaş indirimi', yasSartiOk ? `${yasIndirimi.toLocaleString('tr-TR')} gün` : '0 gün (süre yetersiz)'],
        ],
      };
    },
  },
];
