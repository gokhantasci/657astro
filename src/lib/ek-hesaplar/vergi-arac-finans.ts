import yiUfeVeri from '../../data/yi-ufe-endeks.json' with { type: 'json' };
import {
  SABIT_2026,
  aralikOku,
  ayEkle,
  dilimliGelirVergisi,
  isoTarihDogrula,
  numAlan,
  r2,
  sayi,
  secAlan,
  tamSayiOku,
  tarihAlan,
  tarihTr,
  tl,
  yuzde,
  type EkHesapTanim,
} from './turler.ts';

// Yİ-ÜFE hızlı erişim haritası: "YYYY-AA" -> endeks
const YI_UFE_MAP = new Map<string, number>();
for (const a of yiUfeVeri.aylar) {
  YI_UFE_MAP.set(`${a.yil}-${String(a.ay).padStart(2, '0')}`, a.endeks);
}

function oncekiAyKey(iso: string): string {
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  if (m === 1) return `${y - 1}-12`;
  return `${y}-${String(m - 1).padStart(2, '0')}`;
}

// 4760 SK. (II) sayılı liste 31.07.2026 sürümü — binek otomobil (87.03)
// 2027 gelir vergisi tarifesi (GVGT 337).
const DILIM_2027_UCRET_DISI = [{ sinir: 240000, oran: 15 }, { sinir: 500000, oran: 20 }, { sinir: 1270000, oran: 27 }, { sinir: 6700000, oran: 35 }, { sinir: null, oran: 40 }];
const DILIM_2027_UCRET = DILIM_2027_UCRET_DISI.map((d) => d.oran === 27 ? { ...d, sinir: 1900000 } : d);

function binekOtvOrani(tahrik: string, cc: number, kw: number, matrah: number): { satir: string; oran: number; minOtv: number } {
  if (tahrik === 'ev') {
    if (kw <= 160) {
      if (matrah <= 1_650_000) return { satir: 'Tam elektrikli (≤160 kW)', oran: 0.25, minOtv: 127_800 };
      return { satir: 'Tam elektrikli (≤160 kW)', oran: 0.55, minOtv: 127_800 };
    }
    if (matrah <= 1_650_000) return { satir: 'Tam elektrikli (>160 kW)', oran: 0.65, minOtv: 127_800 };
    return { satir: 'Tam elektrikli (>160 kW)', oran: 0.75, minOtv: 127_800 };
  }
  if (tahrik === 'phev') {
    if (cc <= 1600) {
      return matrah <= 1_350_000
        ? { satir: 'Şarj edilebilir hibrit (≤1.600 cm³)', oran: 0.45, minOtv: 127_800 }
        : { satir: 'Şarj edilebilir hibrit (≤1.600 cm³)', oran: 0.75, minOtv: 127_800 };
    }
    if (cc <= 1800 && matrah <= 1_350_000) {
      return { satir: 'Şarj edilebilir hibrit (1.601–1.800 cm³)', oran: 0.85, minOtv: 127_800 };
    }
  }
  if (tahrik === 'hev') {
    if (cc > 1600 && cc <= 1800 && kw > 50) {
      return matrah <= 1_250_000
        ? { satir: 'Hibrit (1.601–1.800 cm³, >50 kW)', oran: 0.70, minOtv: 127_800 }
        : { satir: 'Hibrit (1.601–1.800 cm³, >50 kW)', oran: 0.80, minOtv: 127_800 };
    }
    if (cc > 2000 && cc <= 2500 && kw > 100) {
      return matrah <= 1_500_000
        ? { satir: 'Hibrit (2.001–2.500 cm³, >100 kW)', oran: 1.50, minOtv: 127_800 }
        : { satir: 'Hibrit (2.001–2.500 cm³, >100 kW)', oran: 1.70, minOtv: 127_800 };
    }
  }
  // İçten yanmalı / standart hibrit satırı (31.07.2026)
  if (cc <= 1400) {
    if (matrah <= 650_000) return { satir: '1.400 cm³ ve altı', oran: 0.70, minOtv: 127_800 };
    if (matrah <= 900_000) return { satir: '1.400 cm³ ve altı', oran: 0.75, minOtv: 127_800 };
    if (matrah <= 1_100_000) return { satir: '1.400 cm³ ve altı', oran: 0.80, minOtv: 127_800 };
    return { satir: '1.400 cm³ ve altı', oran: 0.90, minOtv: 127_800 };
  }
  if (cc <= 1600) {
    if (matrah <= 850_000) return { satir: '1.401–1.600 cm³', oran: 0.75, minOtv: 127_800 };
    if (matrah <= 1_100_000) return { satir: '1.401–1.600 cm³', oran: 0.80, minOtv: 127_800 };
    if (matrah <= 1_650_000) return { satir: '1.401–1.600 cm³', oran: 0.90, minOtv: 127_800 };
    return { satir: '1.401–1.600 cm³', oran: 1.00, minOtv: 127_800 };
  }
  if (cc <= 2000) {
    return matrah <= 1_650_000
      ? { satir: '1.601–2.000 cm³', oran: 1.50, minOtv: 127_800 }
      : { satir: '1.601–2.000 cm³', oran: 1.70, minOtv: 127_800 };
  }
  return { satir: '2.000 cm³ üstü', oran: 2.20, minOtv: 127_800 };
}

function anahtarTeslimdenMatrah(fiyat: number, tahrik: string, cc: number, kw: number): { matrah: number; info: ReturnType<typeof binekOtvOrani> } {
  const olasiOranlar = tahrik === 'ev'
    ? [0.25, 0.55, 0.65, 0.75]
    : tahrik === 'phev'
      ? [0.45, 0.75, 0.85, 0.90, 1.00, 1.50, 1.70]
      : [0.70, 0.75, 0.80, 0.90, 1.00, 1.50, 1.70, 2.20];
  for (const oran of olasiOranlar) {
    const m = fiyat / (1.2 * (1 + oran));
    const info = binekOtvOrani(tahrik, cc, kw, m);
    if (Math.abs(info.oran - oran) < 1e-9) return { matrah: r2(m), info };
  }
  const mMin = (fiyat / 1.2) - 127_800;
  return { matrah: r2(Math.max(0, mMin)), info: binekOtvOrani(tahrik, cc, kw, Math.max(0, mMin)) };
}

// BDDK 8198/10654 taksit sınırları
const TAKSIT_GRUPLARI: [string, string, number | 'tv'][] = [
  ['seyahat-yurtici', 'Uçak bileti, tur, otel (yurt içi)', 18],
  ['genel', 'Diğer mal ve hizmetler', 12],
  ['nakit', 'Nakit çekim (nakit avans)', 12],
  ['bilgisayar', 'Bilgisayar (tablet hariç)', 12],
  ['vergi', 'Vergi ödemeleri', 12],
  ['saglik-hizmet', 'Sağlık ve sosyal hizmetler', 12],
  ['tasimacilik', 'Taşımacılık', 12],
  ['telefon-yenilenmis', 'Yenilenmiş cep telefonu (yetkili satıcı)', 12],
  ['mobilya', 'Mobilya', 9],
  ['elektrikli', 'Beyaz eşya ve elektrikli eşya', 9],
  ['saglik-urun', 'Sağlık ürünü', 9],
  ['televizyon', 'Televizyon (<5.000 TL 9 ay · ≥5.000 TL 4 ay)', 'tv'],
  ['tablet', 'Tablet', 6],
  ['kulup', 'Kulüp ve dernek ödemeleri', 6],
  ['elektronik', 'Elektronik eşya (TV, tablet, PC hariç)', 4],
  ['kuyum', 'Kuyum (takı, işlenmiş altın)', 3],
  ['seyahat-kktc', 'Uçak bileti, tur, otel (KKTC)', 3],
  ['telefon-yeni', 'Cep telefonu (yeni)', 0],
  ['seyahat-yurtdisi', 'Uçak bileti, tur, otel (yurt dışı)', 0],
  ['yurtdisi', 'Yurt dışında yapılan harcamalar', 0],
  ['altin-kulce', 'Basılı ve külçe altın', 0],
  ['akaryakit', 'Akaryakıt', 0],
  ['gida', 'Gıda ve market', 0],
  ['yemek', 'Yemek ve restoran', 0],
  ['alkol', 'Alkollü içecek', 0],
  ['kozmetik', 'Kozmetik', 0],
  ['ofis', 'Ofis malzemesi', 0],
  ['telekom', 'Telekomünikasyon (hat, fatura)', 0],
  ['hediye-kart', 'Hediye kartı ve hediye çeki', 0],
  ['dogrudan-pazarlama', 'Doğrudan pazarlama', 0],
];

// 2027 MTV örnek cetveli (197 SK. 59 Seri No.lu Tebliğ; 2018 sonrası orta dilim ve 2017 öncesi)
const MTV_2027_2017_ONCESI: Record<string, number[]> = {
  '0-1300': [7350, 5125, 2860, 2159, 758],
  '1301-1600': [12803, 9600, 5565, 3933, 1509],
  '1601-1800': [22632, 17677, 10411, 6336, 2450],
  '1801-2000': [35662, 27455, 16137, 9600, 3781],
  '2001-2500': [53484, 38824, 24258, 14486, 5725],
  '2501-3000': [74584, 64878, 40527, 21787, 7995],
  '3001-3500': [113588, 102206, 61560, 30718, 11265],
  '3501-4000': [178605, 154223, 90820, 40527, 16137],
  '4001+': [292322, 219209, 129817, 58331, 22632],
};

// 59 Seri No.lu Tebliğ (I) sayılı tarife: 2018 ve sonrası. esik = taşıt değeri dilim sınırları (TL).
const MTV_2027_2018_SONRASI: Record<string, { esik: number[]; satir: number[][] }> = {
  '0-1300': { esik: [395100, 692100], satir: [[7350, 5125, 2860, 2159, 758], [8077, 5636, 3143, 2378, 837], [8822, 6144, 3442, 2597, 902]] },
  '1301-1600': { esik: [395100, 692100], satir: [[12803, 9600, 5565, 3933, 1509], [14090, 10563, 6128, 4314, 1649], [15375, 11520, 6672, 4710, 1799]] },
  '1601-1800': { esik: [990800], satir: [[24891, 19463, 11438, 6976, 2701], [27165, 21219, 12495, 7623, 2949]] },
  '1801-2000': { esik: [990800], satir: [[39216, 30199, 17750, 10563, 4151], [42789, 32959, 19362, 11520, 4534]] },
  '2001-2500': { esik: [1237500], satir: [[58836, 42711, 26683, 15934, 6302], [64192, 46591, 29104, 17392, 6874]] },
  '2501-3000': { esik: [2476700], satir: [[82034, 71376, 44584, 23978, 8788], [89504, 77854, 48643, 26161, 9591]] },
  '3001-3500': { esik: [2476700], satir: [[124946, 112431, 67719, 33802, 12379], [136319, 122640, 73874, 36864, 13521]] },
  '3501-4000': { esik: [3965000], satir: [[196454, 169645, 99901, 44584, 17750], [214333, 185059, 109001, 48643, 19362]] },
  '4001+': { esik: [4708200], satir: [[321561, 241121, 142804, 64178, 24891], [350784, 263049, 155790, 70011, 27165]] },
};

// Bölgesel yaşam maliyeti endeksleri (İstanbul=1.35, Ankara=1.00 referans, Kasım 2026)
const IL_MALIYET: [string, string, number, number][] = [
  // [ad, kod, kiraM2, mutfakCarpani]
  ['İstanbul', '34', 360, 1.08],
  ['Ankara', '06', 254.07, 1.00],
  ['İzmir', '35', 288, 1.04],
  ['Antalya', '07', 295, 1.03],
  ['Muğla', '48', 325, 1.05],
  ['Bursa', '16', 230, 0.99],
  ['Kocaeli', '41', 240, 1.01],
  ['Sakarya', '54', 210, 0.98],
  ['Adana', '01', 195, 0.96],
  ['Konya', '42', 190, 0.97],
  ['Gaziantep', '27', 185, 0.95],
  ['Eskişehir', '26', 205, 0.98],
  ['Trabzon', '61', 192, 0.99],
  ['Samsun', '55', 188, 0.98],
  ['Diyarbakır', '21', 165, 0.94],
  ['Erzurum', '25', 151, 1.01],
  ['Kayseri', '38', 175, 0.96],
  ['Mersin', '33', 200, 0.97],
  ['Denizli', '20', 182, 0.97],
  ['Mardin', '47', 115.5, 0.97],
  ['Ağrı', '04', 111.1, 1.01],
  ['Diğer İl (Ortalama)', '00', 168, 0.97],
];

const TRAFIK_CEZALARI_2026: [string, string, number, number][] = [
  ['hiz-10-30', 'Hız sınırını %10–%30 aşmak (m.51/2-a)', 2719, 10],
  ['hiz-30-50', 'Hız sınırını %30–%50 aşmak (m.51/2-b)', 5662, 15],
  ['hiz-50', 'Hız sınırını %50’den fazla aşmak (m.51/2-c)', 11629, 15],
  ['kirmizi', 'Kırmızı ışık ihlali (m.47/1-b)', 2719, 20],
  ['kemer', 'Emniyet kemeri takmamak (m.78/1-a)', 1246, 15],
  ['telefon', 'Seyir halinde cep telefonu (m.73/c)', 2719, 10],
  ['muayene', 'Muayenesiz araçla trafiğe çıkmak (m.34/a)', 2719, 10],
  ['muayene-2', 'İzin sonrası muayenesiz tekrar yakalanmak (m.34/b)', 5662, 10],
  ['park', 'Hatalı park / yasak park (m.61)', 1246, 10],
  ['alkol-1', 'Alkollü araç kullanmak (1. defa · m.48/5)', 11629, 20],
  ['alkol-2', 'Alkollü araç kullanmak (2. defa · m.48/5)', 14582, 20],
  ['ehliyetsiz', 'Ehliyetsiz araç kullanmak (m.36/3-a)', 23437, 0],
  ['ozel', 'Özel tutar gir (aşağıdaki tutar alanını kullan)', 0, 0],
];

export const VERGI_ARAC_FINANS_HESAPLARI: EkHesapTanim[] = [
  {
    id: 'arac-muayene-ucreti',
    yol: '/arac-muayene-ucreti-hesaplama/',
    baslik: 'Araç Muayene Ücreti ve Gecikme Bedeli Hesaplama',
    kisa: 'Araç muayene ücreti',
    aciklama: '2918 sayılı KTK m.35 uyarınca 2026 TÜVTÜRK KDV dahil araç muayene ücretini ve aylık %5 gecikme bedelini (ay kesri tam ay) hesaplar.',
    yontem: 'Ödenecek = (KDV hariç ücret + KDV hariç ücret × %5 × gecikilen ay) × 1,20. Bir günlük gecikme dahi tam ay sayılır.',
    ornek: '2026 hususi otomobil 3.288,00 TL (KDV dahil); 1 ay gecikmede +164,40 TL eklenerek 3.452,40 TL ödenir.',
    sinir: 'Egzoz gazı emisyon ölçüm ücreti ayrıdır. 2027 ve sonrası tarifeler yeniden değerleme oranıyla kesinleşir.',
    dayanak: '2918 sayılı Karayolları Trafik Kanunu m.35',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2918&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '2918 sayılı Kanun m.35',
    category: 'kaynak',
    hedefAnahtarlar: ['araç muayene ücreti 2026', 'muayene gecikme cezası', 'tüvtürk 2026 ücret'],
    keywords: 'araç muayene ücreti 2026, gecikme bedeli hesaplama, 3288 tl muayene, tüvtürk',
    alanlar: [
      secAlan('tur', 'Araç türü', [
        ['oto', 'Otomobil, minibüs, kamyonet, arazi taşıtı, römork (3.288 TL)'],
        ['moto', 'Motosiklet, motorlu bisiklet, traktör (1.674 TL)'],
        ['agir', 'Otobüs, kamyon, çekici, tanker (4.446 TL)'],
      ]),
      numAlan('gecikmeAy', 'Gecikilen ay sayısı (ay kesri tam ay sayılır)', '0'),
    ],
    hesapla(v) {
      const netTablo: Record<string, [string, number, string]> = {
        oto: ['Otomobil / kamyonet / minibüs / römork', 2740, 'İlk 3 yaş, sonra 2 yılda bir (ticari: her yıl)'],
        moto: ['Motosiklet / motorlu bisiklet / traktör', 1395, 'İlk 3 yaş, sonra 2 yılda bir (traktör: 3 yıl)'],
        agir: ['Otobüs / kamyon / çekici / tanker', 3705, 'İlk 1 yaş, sonra her yıl'],
      };
      const [ad, net, periyot] = netTablo[v.tur] ?? netTablo.oto;
      const ay = tamSayiOku(v.gecikmeAy, 0, 240, 'Gecikme ayı');
      const kdvDahilBaz = r2(net * 1.2);
      const gecikmeNet = r2(net * 0.05 * ay);
      const gecikmeDahil = r2(gecikmeNet * 1.2);
      const toplam = r2((net + gecikmeNet) * 1.2);
      return {
        ana: tl(toplam),
        etiket: 'Toplam muayene ödemesi (KDV dahil)',
        not: ay > 0 ? `${ay} ay gecikme dahil (+${tl(gecikmeDahil)})` : 'Süresinde muayene · gecikme yok',
        satirlar: [
          ['Araç grubu', ad],
          ['KDV hariç baz ücret', tl(net)],
          ['KDV dahil baz ücret (%20)', tl(kdvDahilBaz)],
          [`Gecikme bedeli (%5 × ${ay} ay, KDV dahil)`, tl(gecikmeDahil)],
          ['Muayene periyodu', periyot],
        ],
      };
    },
  },
  {
    id: 'arac-otv',
    yol: '/arac-otv-hesaplama/',
    baslik: 'Araç ÖTV ve Anahtar Teslim Fiyat Hesaplama',
    kisa: 'Araç ÖTV hesaplama',
    aciklama: '4760 sayılı ÖTV Kanunu (II) sayılı liste (31.07.2026) ve 2027 için 127.800 TL asgari maktu ÖTV kuralıyla vergisiz veya anahtar teslim fiyatı çift yönlü hesaplar.',
    yontem: 'ÖTV = max(Matrah × Oran, 127.800 TL binek). KDV = (Matrah + ÖTV) × %20. Anahtar teslim fiyat = Matrah + ÖTV + KDV.',
    ornek: '1.000.000 TL vergisiz fiyatlı 1.401–1.600 cm³ benzinli araçta %80 ÖTV (800.000 TL) + %20 KDV (360.000 TL) = 2.160.000 TL.',
    sinir: 'Özel donanım, bayi kârı ve tescil masrafları hariçtir. Hibrit/PHEV satırlarında emisyon ve elektrik menzil şartlarını ruhsattan teyit edin.',
    dayanak: '4760 s. ÖTV Kanunu (II) sayılı liste · 7590 s.K. m.14',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4760&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '4760 sayılı ÖTV Kanunu',
    category: 'kaynak',
    hedefAnahtarlar: ['araç ötv hesaplama 2026', 'ötv dilimleri 2026', 'anahtar teslim fiyat'],
    keywords: 'araç ötv hesaplama 2027, 127800 tl asgari ötv, elektrikli ötv %25 %55, binek ötv',
    alanlar: [
      secAlan('yon', 'Hesaplama yönü', [['vergisiz', 'Vergisiz fiyattan → Anahtar teslim'], ['anahtar', 'Anahtar teslim fiyattan → Vergisiz']]),
      numAlan('fiyat', 'Fiyat (TL)', '1000000'),
      secAlan('tahrik', 'Tahrik tipi', [['icten', 'Benzinli / dizel'], ['hev', 'Hibrit'], ['phev', 'Şarj edilebilir hibrit'], ['ev', 'Tam elektrikli']]),
      numAlan('cc', 'Motor silindir hacmi (cm³)', '1500'),
      numAlan('kw', 'Elektrik motor gücü (kW — hibrit/EV için)', '0'),
    ],
    hesapla(v) {
      const fiyat = aralikOku(v.fiyat, 1, 100_000_000, 'Fiyat', 1000000);
      const cc = aralikOku(v.cc, 0, 10000, 'Silindir hacmi', 1500);
      const kw = aralikOku(v.kw, 0, 2000, 'Motor gücü', 0);
      const tahrik = v.tahrik || 'icten';
      let matrah = fiyat;
      let info = binekOtvOrani(tahrik, cc, kw, matrah);
      if (v.yon === 'anahtar') {
        const res = anahtarTeslimdenMatrah(fiyat, tahrik, cc, kw);
        matrah = res.matrah;
        info = res.info;
      }
      const oransalOtv = r2(matrah * info.oran);
      const otv = Math.max(oransalOtv, info.minOtv);
      const kdv = r2((matrah + otv) * 0.20);
      const anahtar = r2(matrah + otv + kdv);
      return {
        ana: v.yon === 'anahtar' ? tl(matrah) : tl(anahtar),
        etiket: v.yon === 'anahtar' ? 'Vergisiz fiyat (ÖTV matrahı)' : 'Anahtar teslim fiyat',
        not: `${info.satir} · ÖTV ${yuzde(info.oran * 100, 0)}${oransalOtv < info.minOtv ? ' (asgari 127.800 TL uygulandı)' : ''}`,
        satirlar: [
          ['Vergisiz fiyat (matrah)', tl(matrah)],
          [`ÖTV (${yuzde(info.oran * 100, 0)})`, tl(otv)],
          ['KDV (%20)', tl(kdv)],
          ['Toplam vergi yükü', `${tl(r2(otv + kdv))} (${yuzde(matrah > 0 ? ((otv + kdv) / matrah) * 100 : 0)})`],
          ['Anahtar teslim fiyat', tl(anahtar)],
        ],
      };
    },
  },
  {
    id: 'engelli-tasit-otv',
    yol: '/engelli-tasit-otv-hesaplama/',
    baslik: 'Engelli Taşıt ÖTV Muafiyeti Hesaplama',
    kisa: 'Engelli taşıt ÖTV',
    aciklama: '4760 sayılı Kanun m.7/1-(2) ve GİB II/C/1 Tebliği (2027 üst sınır: 3.673.700 TL, %40 yerli katkı şartı) kapsamında ÖTV’siz araç bedelini ve tasarrufu hesaplar.',
    yontem: 'ÖTV matrahı M = Standart fiyat ÷ (1,20 × (1 + ÖTV oranı)). Engelli ödemesi = M × 1,20 (KDV dahil, ÖTV hariç). Tasarruf = Standart fiyat − Engelli ödemesi.',
    ornek: '1.500.000 TL’lik 1.400 cm³ (%75 ÖTV) araçta matrah 714.285,71 TL, engelli ödemesi 857.142,85 TL, tasarruf 642.857,15 TL’dir.',
    sinir: 'Muafiyet 10 yılda bir kullanılabilir; alınan araç 5 yıl satılamaz. En az %40 yerli katkı oranı şartı aranır.',
    dayanak: '4760 s. ÖTV Kanunu m.7/1-(2) · GİB II/C/1 Tebliği (Seri 17)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4760&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '4760 sayılı Kanun m.7',
    category: 'kaynak',
    hedefAnahtarlar: ['engelli araç ötv muafiyeti', '2027 ötv muafiyet sınırı', '3673700 tl ötv'],
    keywords: 'engelli taşıt ötv 2027, 3673700 tl üst sınır, yerli katkı %40, engelli araç hesaplama',
    alanlar: [
      numAlan('fiyat', 'Vergili liste fiyatı (TL)', '1500000', '2027 üst sınırı: 3.673.700,00 TL'),
      secAlan('tahrik', 'Tahrik tipi', [['icten', 'Benzinli / dizel'], ['hev', 'Hibrit'], ['phev', 'Şarj edilebilir hibrit'], ['ev', 'Tam elektrikli']]),
      numAlan('cc', 'Motor silindir hacmi (cm³)', '1400'),
      numAlan('kw', 'Elektrik motor gücü (kW)', '0'),
      secAlan('yerli', 'Yerli katkı oranı en az %40 mı?', [['1', 'Evet (şart sağlanıyor)'], ['0', 'Hayır (muafiyet uygulanmaz)']]),
    ],
    hesapla(v) {
      const UST_SINIR = 3_673_700;
      const fiyat = aralikOku(v.fiyat, 1, 50_000_000, 'Liste fiyatı', 1500000);
      if (v.yerli !== '1') {
        return { ana: 'Uygulanmaz', etiket: 'ÖTV muafiyeti', not: 'En az %40 yerli katkı oranı şartı sağlanmalıdır (CBK 9321).' };
      }
      if (fiyat > UST_SINIR) {
        return {
          ana: 'Sınır aşılıyor',
          etiket: 'ÖTV muafiyeti',
          not: `Liste fiyatı 2027 üst sınırını (${tl(UST_SINIR)}) ${tl(r2(fiyat - UST_SINIR))} aşıyor.`,
        };
      }
      const cc = aralikOku(v.cc, 0, 10000, 'Silindir hacmi', 1400);
      const kw = aralikOku(v.kw, 0, 2000, 'Motor gücü', 0);
      const { matrah, info } = anahtarTeslimdenMatrah(fiyat, v.tahrik || 'icten', cc, kw);
      const engelliOdeme = r2(matrah * 1.2);
      const tasarruf = r2(fiyat - engelliOdeme);
      const otv = Math.max(r2(matrah * info.oran), info.minOtv);
      return {
        ana: tl(engelliOdeme),
        etiket: 'Engelli ÖTV muafiyetli ödeme',
        not: `Tasarruf: ${tl(tasarruf)} · ÖTV dilimi ${yuzde(info.oran * 100, 0)}`,
        satirlar: [
          ['2027 üst sınır', tl(UST_SINIR)],
          ['Standart liste fiyatı', tl(fiyat)],
          ['ÖTV matrahı (vergisiz)', tl(matrah)],
          ['Muaf tutulan ÖTV', tl(otv)],
          ['Engelli KDV (%20 × matrah)', tl(r2(matrah * 0.2))],
          ['Toplam tasarruf (ÖTV + ÖTV’nin KDV’si)', tl(tasarruf)],
        ],
      };
    },
  },
  {
    id: 'motorlu-tasit-vergisi',
    yol: '/motorlu-tasit-vergisi-hesaplama/',
    baslik: 'Motorlu Taşıtlar Vergisi (MTV) Hesaplama',
    kisa: 'MTV hesaplama',
    aciklama: '197 sayılı MTV Kanunu (2027 tarifesi) kapsamında otomobilin silindir hacmi, yaş ve tescil dönemine göre yıllık MTV tutarını, taksitlerini ve gecikme zammını hesaplar.',
    yontem: 'Yıllık MTV iki eşit taksitle (Ocak ve Temmuz) ödenir. 2018 ve sonrası tescillerde tutar, Tebliğdeki taşıt değeri dilimine göre belirlenir. Gecikmede 6183 m.51 aylık %4,5 gecikme zammı işler.',
    ornek: '2017 ve öncesi tescilli 0–1.300 cm³ (1–3 yaş) otomobil için 2027 yıllık MTV 7.350,00 TL, taksit başına 3.675,00 TL’dir.',
    sinir: 'Elektrikli otomobillerde standart MTV’nin %25’i uygulanır. Kesin tahakkuk ve taşıt değeri dilimi GİB İnteraktif Vergi Dairesinden teyit edilmelidir.',
    dayanak: '197 s. MTV Kanunu · 59 Seri No.lu Tebliğ · 6183 m.51',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=197&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '197 sayılı MTV Kanunu',
    category: 'kaynak',
    hedefAnahtarlar: ['mtv hesaplama 2027', 'motorlu taşıtlar vergisi', 'mtv gecikme zammı'],
    keywords: 'mtv hesaplama 2027, motorlu taşıtlar vergisi taksit, 7350 tl mtv, gecikme zammı',
    alanlar: [
      secAlan('hacim', 'Motor silindir hacmi', [
        ['0-1300', '0 – 1.300 cm³'],
        ['1301-1600', '1.301 – 1.600 cm³'],
        ['1601-1800', '1.601 – 1.800 cm³'],
        ['1801-2000', '1.801 – 2.000 cm³'],
        ['2001-2500', '2.001 – 2.500 cm³'],
        ['2501-3000', '2.501 – 3.000 cm³'],
        ['3001-3500', '3.001 – 3.500 cm³'],
        ['3501-4000', '3.501 – 4.000 cm³'],
        ['4001+', '4.001 cm³ ve üstü'],
      ]),
      secAlan('yas', 'Araç yaşı', [['0', '1–3 yaş'], ['1', '4–6 yaş'], ['2', '7–11 yaş'], ['3', '12–15 yaş'], ['4', '16 ve üstü']]),
      secAlan('tescil', 'İlk tescil / değer dilimi', [
        ['2017', '2017 ve öncesi tescil'],
        ['alt', '2018+ · 1. taşıt değeri dilimi (en düşük)'],
        ['orta', '2018+ · 2. taşıt değeri dilimi'],
        ['ust', '2018+ · 3. dilim (1.600 cm³ ve altı; üstünde 2. dilim sayılır)'],
      ]),
      secAlan('elektrikli', 'Tam elektrikli araç mı?', [['0', 'Hayır (içten yanmalı / hibrit)'], ['1', 'Evet (%25 indirimli tarife)']]),
      numAlan('gecikmeAy', 'Gecikme ayı (varsa, 6183 m.51)', '0'),
    ],
    hesapla(v) {
      const yeni = MTV_2027_2018_SONRASI[v.hacim] ?? MTV_2027_2018_SONRASI['0-1300'];
      const dilim = Math.min(v.tescil === 'ust' ? 2 : v.tescil === 'orta' ? 1 : 0, yeni.satir.length - 1);
      const dizi = v.tescil === '2017' ? (MTV_2027_2017_ONCESI[v.hacim] ?? MTV_2027_2017_ONCESI['0-1300']) : yeni.satir[dilim];
      const baz = dizi[Number(v.yas) || 0] ?? dizi[0];
      const sinirlar = yeni.esik.map((e) => e.toLocaleString('tr-TR') + ' TL').join(' ve ');
      const elektrikCarpan = v.elektrikli === '1' ? 0.25 : 1.0;
      const yillik = r2(baz * elektrikCarpan);
      const taksit = r2(yillik / 2);
      const ay = tamSayiOku(v.gecikmeAy, 0, 120, 'Gecikme ayı');
      const gecikme = r2(taksit * 0.045 * ay);
      return {
        ana: tl(yillik),
        etiket: '2027 yıllık MTV tutarı',
        not: `Taksit (Ocak / Temmuz): ${tl(taksit)}${ay > 0 ? ` · ${ay} ay gecikme zammı ${tl(gecikme)}` : ''}`,
        satirlar: [
          ['Cetvel tutarı', tl(baz)],
          ['Taşıt değeri dilim sınırı', v.tescil === '2017' ? 'Uygulanmaz' : sinirlar],
          ['Tahrik tipi', v.elektrikli === '1' ? 'Elektrikli (%25)' : 'Standart (%100)'],
          ['1. taksit (Ocak)', tl(taksit)],
          ['2. taksit (Temmuz)', tl(taksit)],
          ['Gecikme zammı (tek taksit, aylık %4,5)', tl(gecikme)],
        ],
      };
    },
  },
  {
    id: 'trafik-cezasi',
    yol: '/trafik-cezasi-hesaplama/',
    baslik: 'Trafik Cezası ve Erken Ödeme İndirimi Hesaplama',
    kisa: 'Trafik cezası',
    aciklama: '2918 sayılı KTK 2026 trafik idari para cezalarını, %25 erken ödeme indirimini ve ceza puanı etkisini (100 puan sınırı) hesaplar.',
    yontem: 'Tebliğden itibaren 1 ay içinde ödenirse %25 erken ödeme indirimi uygulanır (Ceza × 0,75). 1 yıl içinde 100 ceza puanına ulaşan sürücünün belgesi geçici olarak geri alınır.',
    ornek: '6.000 TL cezada %25 erken ödeme indirimiyle 4.500,00 TL ödenir.',
    sinir: 'Bu liste sık karşılaşılan 2026 maddelerini içerir; farklı maddeler için "Özel tutar gir" seçeneğini kullanabilirsiniz.',
    dayanak: '2918 sayılı KTK · 2026 Trafik İdari Para Ceza Rehberi',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2918&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '2918 sayılı KTK',
    category: 'kaynak',
    hedefAnahtarlar: ['trafik cezası hesaplama 2026', 'erken ödeme %25 indirimi', 'ceza puanı'],
    keywords: 'trafik cezası 2026, hız sınırı cezası, kırmızı ışık cezası, %25 indirimli ceza',
    alanlar: [
      secAlan('ihlal', 'İhlal türü (2026 KTK)', TRAFIK_CEZALARI_2026.map(([k, ad, t]) => [k, t > 0 ? `${ad} · ${t.toLocaleString('tr-TR')} TL` : ad])),
      numAlan('ozelTutar', 'Özel ceza tutarı (TL — yalnız özel seçiliyse)', '6000', undefined, true),
    ],
    hesapla(v) {
      const kayit = TRAFIK_CEZALARI_2026.find(x => x[0] === v.ihlal) ?? TRAFIK_CEZALARI_2026[0];
      const tutar = kayit[0] === 'ozel' ? aralikOku(v.ozelTutar, 1, 10_000_000, 'Ceza tutarı', 6000) : kayit[2];
      const indirimli = r2(tutar * 0.75);
      const kazanc = r2(tutar - indirimli);
      const puan = kayit[3];
      return {
        ana: tl(indirimli),
        etiket: '%25 erken ödeme indirimli tutar',
        not: `Asıl tutar ${tl(tutar)} · Kazanç ${tl(kazanc)}${puan > 0 ? ` · ${puan} ceza puanı` : ''}`,
        satirlar: [
          ['Seçilen ihlal', kayit[1]],
          ['2026 idari para cezası', tl(tutar)],
          ['%25 erken ödeme indirimi (1 ay içinde)', `−${tl(kazanc)}`],
          ['İndirimli ödenecek tutar', tl(indirimli)],
          ['Ceza puanı', puan > 0 ? `${puan} / 100` : '—'],
        ],
      };
    },
  },
  {
    id: 'pasaport-ehliyet-harci',
    yol: '/pasaport-ehliyet-harci-hesaplama/',
    baslik: 'Pasaport, Ehliyet, Kimlik ve IMEI Harç Hesaplama',
    kisa: 'Pasaport / ehliyet harcı',
    aciklama: '492 sayılı Harçlar Kanunu ve 2027 değerli kâğıt bedelleriyle pasaport, sürücü belgesi, kimlik kartı, aile cüzdanı ve IMEI kayıt ücretlerini hesaplar.',
    yontem: 'Toplam = Harç tutarı + Değerli kağıt bedeli (pasaport defteri 1.727,00 TL, ehliyet kartı 2.160,00 TL). Hususi/hizmet pasaportunda harç alınmaz.',
    ornek: '2027’de 10 yıllık bordo pasaport 17.142,50 TL harç + 1.727,00 TL defter = 18.869,50 TL; B sınıfı ehliyet 8.634,40 + 2.160,00 = 10.794,40 TL’dir.',
    sinir: 'Sürücü kursu ve sağlık raporu bedelleri hariçtir. Harçlar her yıl yeniden değerleme oranıyla güncellenir.',
    dayanak: '492 sayılı Harçlar Kanunu (6), (8), (9) sayılı tarifeler',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=492&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '492 sayılı Harçlar Kanunu',
    category: 'kaynak',
    hedefAnahtarlar: ['pasaport harcı 2027', 'ehliyet harcı 2027', 'imei kayıt ücreti 2027'],
    keywords: 'pasaport ücreti 2027, ehliyet ücreti 2027, kimlik kartı bedeli, imei 69358',
    alanlar: [
      secAlan('belge', 'Belge / işlem türü', [
        ['p-10yil', 'Pasaport · 3 yıldan fazla (10 yıl)'],
        ['p-3yil', 'Pasaport · 3 yıl'],
        ['p-2yil', 'Pasaport · 2 yıl'],
        ['p-1yil', 'Pasaport · 1 yıl'],
        ['p-6ay', 'Pasaport · 6 aya kadar'],
        ['p-yesil', 'Pasaport · Hususi (yeşil) / Hizmet (gri)'],
        ['e-b', 'Ehliyet · B sınıfı (otomobil)'],
        ['e-a', 'Ehliyet · A / A1 / A2 / F / H'],
        ['e-c', 'Ehliyet · C / D / BE / CE / DE / G'],
        ['e-yenile', 'Ehliyet · Yenileme / kayıp (yalnız kart)'],
        ['e-ulus', 'Uluslararası sürücü belgesi'],
        ['k-yenile', 'Kimlik kartı (yenileme / değiştirme)'],
        ['k-kayip', 'Kimlik kartı (kayıp)'],
        ['aile', 'Aile cüzdanı'],
        ['imei', 'IMEI telefon kayıt harcı'],
      ]),
      numAlan('kisi', 'Kişi / adet sayısı', '1'),
    ],
    hesapla(v) {
      const tablo: Record<string, [string, number, number]> = {
        'p-10yil': ['10 yıllık bordo pasaport', 17142.5, 1727],
        'p-3yil': ['3 yıllık bordo pasaport', 12164.3, 1727],
        'p-2yil': ['2 yıllık bordo pasaport', 8562.6, 1727],
        'p-1yil': ['1 yıllık bordo pasaport', 5244.8, 1727],
        'p-6ay': ['6 aya kadar bordo pasaport', 3587.5, 1727],
        'p-yesil': ['Yeşil / gri pasaport (harçsız)', 0, 1727],
        'e-b': ['B sınıfı sürücü belgesi', 8634.4, 2160],
        'e-a': ['A / F / H sürücü belgesi', 2863.2, 2160],
        'e-c': ['C / D / BE / CE / DE / G ehliyet', 14407.9, 2160],
        'e-yenile': ['Ehliyet yenileme / kayıp', 0, 2160],
        'e-ulus': ['Uluslararası sürücü belgesi', 5752.4, 2160],
        'k-yenile': ['Kimlik kartı yenileme', 0, 281],
        'k-kayip': ['Kimlik kartı kayıp', 0, 562],
        aile: ['Aile cüzdanı', 0, 1537],
        imei: ['IMEI kayıt harcı', 69358, 0],
      };
      const [ad, harc, kagit] = tablo[v.belge] ?? tablo['p-10yil'];
      const kisi = tamSayiOku(v.kisi, 1, 50, 'Adet');
      const birimToplam = r2(harc + kagit);
      const toplam = r2(birimToplam * kisi);
      return {
        ana: tl(toplam),
        etiket: `${ad} (2027)`,
        not: kisi > 1 ? `${kisi} adet × ${tl(birimToplam)}` : `Harç ${tl(harc)} + değerli kağıt ${tl(kagit)}`,
        satirlar: [
          ['Birim harç tutarı', tl(harc)],
          ['Birim değerli kağıt / defter bedeli', tl(kagit)],
          ['Birim toplam', tl(birimToplam)],
          ['Adet', String(kisi)],
          ['Genel toplam', tl(toplam)],
        ],
      };
    },
  },
  {
    id: 'deger-artis-kazanci-vergisi',
    yol: '/deger-artis-kazanci-vergisi-hesaplama/',
    baslik: 'Değer Artış Kazancı Vergisi Hesaplama (Ev Satış)',
    kisa: 'Değer artış kazancı',
    aciklama: 'GVK mükerrer m.80 ve m.81 uyarınca 5 yıl içinde satılan gayrimenkullerde TÜİK Yİ-ÜFE endekslemesi, satış yılına göre istisna (2026: 150.000 TL, 2027: 190.000 TL) ve gelir vergisini hesaplar.',
    yontem: '5 yıl dolmadan satılan taşınmazda Yİ-ÜFE artışı ≥ %10 ise alış bedeli endekslenir. Kazanç = Satış − Endekslenmiş maliyet − Giderler. Matrah = Kazanç − 150.000 TL istisna.',
    ornek: 'Kasım 2024 endeksi 3.731,43, Kasım 2026 endeksi 6.076,82 (+%62,85). 3M TL alış → 4,88M TL maliyet; 6M TL satışta 964.350 TL matrahtan 222.874,57 TL vergi doğar.',
    sinir: 'Miras veya bağış yoluyla edinilenler ile 5 yıl sonrası satışlar vergiden muaftır. Veri kaynağı depodaki TÜİK Yİ-ÜFE serisidir (Kasım 2026 dahil).',
    dayanak: '193 s. GVK mük. m.80, mük. m.81, m.103 · TÜİK Yİ-ÜFE',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=193&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '193 sayılı GVK',
    category: 'kaynak',
    hedefAnahtarlar: ['değer artış kazancı vergisi', 'ev satış vergisi 2026', 'yi-üfe endeksleme'],
    keywords: 'değer artış kazancı 2026, 5 yıl ev satış vergisi, 150000 tl istisna, yi-üfe hesaplama',
    alanlar: [
      tarihAlan('alisTarih', 'Alış (tapu) tarihi', '2024-12-10'),
      numAlan('alisBedel', 'Alış bedeli (TL)', '3000000'),
      tarihAlan('satisTarih', 'Satış (tapu) tarihi', '2026-12-10'),
      numAlan('satisBedel', 'Satış bedeli (TL)', '6000000'),
      numAlan('gider', 'Satış giderleri / tapu harcı (TL)', '0'),
      secAlan('miras', 'Edinim şekli', [['satin', 'Satın alma'], ['miras', 'Miras veya bağış (vergisiz)']]),
      secAlan('tarife', 'Vergi tarifesi', [['disi', 'Ücret dışı gelir tarifesi'], ['ucret', 'Ücret gelir tarifesi']]),
    ],
    hesapla(v) {
      isoTarihDogrula(v.alisTarih);
      isoTarihDogrula(v.satisTarih);
      if (v.satisTarih < v.alisTarih) throw new RangeError('Satış tarihi alış tarihinden önce olamaz.');
      if (v.miras === 'miras') {
        return { ana: '0,00 TL (Muaf)', etiket: 'Değer artış kazancı vergisi', not: 'Miras veya bağışla edinilen taşınmaz satışı vergiye tabi değildir.' };
      }
      const besYilSonra = ayEkle(v.alisTarih, 60);
      if (v.satisTarih > besYilSonra) {
        return { ana: '0,00 TL (5 yıl doldu)', etiket: 'Değer artış kazancı vergisi', not: `5 yıllık süre ${tarihTr(besYilSonra)} tarihinde dolmuştur; vergi doğmaz.` };
      }
      const alis = aralikOku(v.alisBedel, 1, 1_000_000_000, 'Alış bedeli', 3000000);
      const satis = aralikOku(v.satisBedel, 1, 1_000_000_000, 'Satış bedeli', 6000000);
      const gider = aralikOku(v.gider, 0, 1_000_000_000, 'Satış giderleri', 0);
      const aKey = oncekiAyKey(v.alisTarih);
      const sKey = oncekiAyKey(v.satisTarih);
      const aEndeks = YI_UFE_MAP.get(aKey);
      const sEndeks = YI_UFE_MAP.get(sKey);
      if (!aEndeks || !sEndeks) {
        throw new RangeError(`Yİ-ÜFE verisi bulunamadı (${aKey} / ${sKey}). Aralık: 2005-01 – ${yiUfeVeri.donem}`);
      }
      const artisOrani = ((sEndeks - aEndeks) / aEndeks) * 100;
      const endeksli = artisOrani >= 10;
      const maliyet = endeksli ? r2(alis * (sEndeks / aEndeks)) : alis;
      const kazanc = Math.max(0, r2(satis - maliyet - gider));
      const y2027 = String(v.satisTarih) >= '2027-01-01';
      const istisna = y2027 ? 190_000 : 150_000;
      const matrah = Math.max(0, r2(kazanc - istisna));
      const dilimler = y2027 ? (v.tarife === 'ucret' ? DILIM_2027_UCRET : DILIM_2027_UCRET_DISI) : v.tarife === 'ucret' ? SABIT_2026.ucretDilimleri : SABIT_2026.ucretDisiDilimleri;
      const vergi = dilimliGelirVergisi(matrah, dilimler);
      return {
        ana: tl(vergi),
        etiket: `Ödenecek gelir vergisi (${y2027 ? 2027 : 2026})`,
        not: `Matrah: ${tl(matrah)} · Yİ-ÜFE artışı ${yuzde(artisOrani)} ${endeksli ? '(endekslendi)' : '(<%10, endeksleme yok)'}`,
        satirlar: [
          [`Alıştan önceki ay Yİ-ÜFE (${aKey})`, sayi(aEndeks, 2)],
          [`Satıştan önceki ay Yİ-ÜFE (${sKey})`, sayi(sEndeks, 2)],
          ['Endekslenmiş maliyet', tl(maliyet)],
          ['Değer artış kazancı', tl(kazanc)],
          [`${y2027 ? 2027 : 2026} yıllık istisna`, `−${tl(Math.min(kazanc, istisna))}`],
          ['Vergiye tabi matrah', tl(matrah)],
          ['Mart/Temmuz 2 eşit taksit', tl(r2(vergi / 2))],
        ],
      };
    },
  },
  {
    id: 'kira-geliri-vergisi',
    yol: '/kira-geliri-vergisi-hesaplama/',
    baslik: 'Kira Geliri Vergisi Hesaplama (GMSİ)',
    kisa: 'Kira geliri vergisi',
    aciklama: '193 sayılı GVK m.21, m.70–74 ve m.103 uyarınca 2026 (konut istisnası 58.000 TL) veya 2027 (74.000 TL) kira geliri için götürü ya da gerçek gider yöntemiyle kira vergisini hesaplar.',
    yontem: 'Konut istisnası 2026 için 58.000, 2027 için 74.000 TL (yıllık toplam geliri sırasıyla 1.500.000 ve 1.900.000 TL’yi aşanlarda uygulanmaz). Götürü giderde istisna sonrası hasılatın %15’i indirilir; işyeri kirası > 400.000 TL ise %20 stopaj vergiden mahsup edilir.',
    ornek: 'Yıllık 180.000 TL konut kirasında (58.000 istisna → 122.000, %15 götürü → 103.700 TL matrah) 2026 tarifesiyle 15.555,00 TL vergi çıkar (2 taksit 7.777,50 TL).',
    sinir: 'Götürü gider yöntemini seçen mükellefler 2 yıl geçmeden gerçek gidere dönemez. Beyanname Mart ayında verilir.',
    dayanak: '193 s. GVK m.21, m.70–74, m.86, m.94, m.103',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=193&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '193 sayılı GVK',
    category: 'kaynak',
    hedefAnahtarlar: ['kira geliri vergisi 2026', '58000 tl konut istisnası', 'gmsi hesaplama'],
    keywords: 'kira geliri vergisi 2026, konut istisnası 58000, götürü gider %15, kira beyanname',
    alanlar: [
      secAlan('yil', 'Gelirin elde edildiği yıl', [['2026', '2026 (Mart 2027 beyanı)'], ['2027', '2027 (Mart 2028 beyanı)']]),
      numAlan('konutKira', 'Yıllık konut kira geliri (hissenize düşen, TL)', '180000'),
      numAlan('isyeriKira', 'Yıllık brüt işyeri kira geliri (varsa, TL)', '0'),
      secAlan('giderTipi', 'Gider yöntemi', [['goturu', 'Götürü gider (%15)'], ['gercek', 'Gerçek gider (belgeli)']]),
      numAlan('gercekGider', 'Belgelendirilmiş gerçek gider (TL)', '0', undefined, true),
      numAlan('digerGelir', 'Diğer yıllık gelir toplamı (istisna kontrolü, TL)', '0'),
    ],
    hesapla(v) {
      const konut = aralikOku(v.konutKira, 0, 50_000_000, 'Konut kirası', 0);
      const isyeri = aralikOku(v.isyeriKira, 0, 50_000_000, 'İşyeri kirası', 0);
      const diger = aralikOku(v.digerGelir, 0, 50_000_000, 'Diğer gelir', 0);
      const y2027 = v.yil === '2027';
      const ISTISNA = y2027 ? 74_000 : 58_000;
      const ISYERI_SINIR = y2027 ? 500_000 : 400_000;
      const TOPLAM_SINIR = y2027 ? 1_900_000 : 1_500_000;
      const istisnaHakki = (konut + isyeri + diger) <= TOPLAM_SINIR;
      const konutBeyan = konut > ISTISNA;
      const isyeriBeyan = isyeri > ISYERI_SINIR;
      if (!konutBeyan && !isyeriBeyan) {
        return { ana: '0,00 TL (Beyan dışı)', etiket: 'Kira geliri vergisi', not: 'Konut istisnasının (58.000 TL) ve işyeri beyan sınırının (400.000 TL) altında.' };
      }
      const uygulananIstisna = (konutBeyan && istisnaHakki) ? ISTISNA : 0;
      const konutKalan = konutBeyan ? Math.max(0, konut - uygulananIstisna) : 0;
      const toplamHasilat = konutKalan + (isyeriBeyan ? isyeri : 0);
      let gider = 0;
      if (v.giderTipi === 'goturu') {
        gider = r2(toplamHasilat * 0.15);
      } else {
        const belge = aralikOku(v.gercekGider, 0, 50_000_000, 'Gerçek gider', 0);
        const toplamKira = (konutBeyan ? konut : 0) + (isyeriBeyan ? isyeri : 0);
        gider = toplamKira > 0 ? r2(belge * (toplamHasilat / toplamKira)) : 0;
      }
      const matrah = Math.max(0, r2(toplamHasilat - gider));
      const hesapVergi = dilimliGelirVergisi(matrah, y2027 ? DILIM_2027_UCRET_DISI : SABIT_2026.ucretDisiDilimleri);
      const stopaj = isyeriBeyan ? r2(isyeri * 0.20) : 0;
      const netVergi = r2(hesapVergi - stopaj);
      return {
        ana: netVergi >= 0 ? tl(netVergi) : `İade: ${tl(Math.abs(netVergi))}`,
        etiket: `${y2027 ? 2027 : 2026} kira gelir vergisi`,
        not: `Matrah ${tl(matrah)} · Mart/Temmuz 2 taksit: ${tl(Math.max(0, r2(netVergi / 2)))}`,
        satirlar: [
          ['Uygulanan konut istisnası', istisnaHakki ? tl(uygulananIstisna) : '0,00 TL (1.500.000 TL eşiği aşıldı)'],
          ['İndirilen gider', tl(gider)],
          ['Vergiye tabi matrah', tl(matrah)],
          ['Hesaplanan gelir vergisi', tl(hesapVergi)],
          ['Mahsup edilen işyeri stopajı (%20)', `−${tl(stopaj)}`],
        ],
      };
    },
  },
  {
    id: 'kredi-karti-asgari-odeme',
    yol: '/kredi-karti-asgari-odeme-hesaplama/',
    baslik: 'Kredi Kartı Asgari Ödeme ve Faiz Hesaplama',
    kisa: 'Kredi kartı asgari ödeme',
    aciklama: 'BDDK 19.11.2026/11605 kararı ve TCMB 1 Aralık 2026 azami faiz oranlarıyla asgari ödeme tutarını, kalan borca işleyen akdi faizi, KKDF ve BSMV’yi hesaplar.',
    yontem: 'Limit ≤100.000 TL → %20, 100.000–200.000 TL → %30, >200.000 TL → %40 asgari ödeme. Kalan borca dönem borcuna göre %3,08 / %3,58 / %4,08 akdi faiz + %15 KKDF + %15 BSMV eklenir.',
    ornek: '50.000 TL limit ve 20.000 TL dönem borcunda asgari ödeme 4.000,00 TL; kalan 16.000 TL için faiz + vergiler 640,64 TL’dir.',
    sinir: 'Bankanız daha düşük akdi faiz uygulayabilir. Bir takvim yılında 3 kez asgari ödeme yapılmazsa kart nakit ve limit artışına kapatılır.',
    dayanak: '5464 SK. · BDDK 11605 (19.11.2026) · TCMB Azami Faiz Tebliği',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5464&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5464 sayılı Kanun',
    category: 'kaynak',
    hedefAnahtarlar: ['kredi kartı asgari ödeme', 'bddk asgari ödeme 2026', 'kredi kartı akdi faiz'],
    keywords: 'kredi kartı asgari ödeme 2026, %20 %30 %40 bddk, kkdf bsmv, 3.08 faiz',
    alanlar: [
      numAlan('limit', 'Kart limiti (TL)', '50000'),
      numAlan('borc', 'Dönem borcu (TL)', '20000'),
    ],
    hesapla(v) {
      const limit = aralikOku(v.limit, 1, 10_000_000, 'Kart limiti', 50000);
      const borc = aralikOku(v.borc, 0, 10_000_000, 'Dönem borcu', 20000);
      const asgariOran = limit <= 100_000 ? 0.20 : limit <= 200_000 ? 0.30 : 0.40;
      const akdiOran = borc < 30_000 ? 0.0308 : borc <= 180_000 ? 0.0358 : 0.0408;
      const asgari = r2(borc * asgariOran);
      const kalan = r2(borc - asgari);
      const faiz = r2(kalan * akdiOran);
      const kkdf = r2(faiz * 0.15);
      const bsmv = r2(faiz * 0.15);
      const devreden = r2(kalan + faiz + kkdf + bsmv);
      return {
        ana: tl(asgari),
        etiket: `Asgari ödeme tutarı (${yuzde(asgariOran * 100, 0)})`,
        not: `Kalan ${tl(kalan)} · Faiz+vergi ${tl(r2(faiz + kkdf + bsmv))}`,
        satirlar: [
          ['Asgari ödeme oranı (limitle)', yuzde(asgariOran * 100, 0)],
          ['Asgari ödeme tutarı', tl(asgari)],
          ['Kalan borç', tl(kalan)],
          [`Aylık akdi faiz (${yuzde(akdiOran * 100)})`, tl(faiz)],
          ['KKDF (%15)', tl(kkdf)],
          ['BSMV (%15)', tl(bsmv)],
          ['Sonraki ekstreye devreden', tl(devreden)],
        ],
      };
    },
  },
  {
    id: 'kredi-karti-taksit-siniri',
    yol: '/kredi-karti-taksit-siniri-hesaplama/',
    baslik: 'Kredi Kartı Taksit Sınırı Hesaplama',
    kisa: 'Kredi kartı taksit sınırı',
    aciklama: 'BDDK 8198 ve 10654 sayılı Kurul Kararları uyarınca 30 ürün grubunda bireysel kredi kartı azami taksit sayısını ve vade farksız aylık taksit tutarını gösterir.',
    yontem: 'Bireysel kartlarda genel sınır 12 ay, yurt içi seyahat 18 ay, mobilya/beyaz eşya 9 ay, TV (<5.000 TL 9 ay, ≥5.000 TL 4 ay), tablet 6 ay, elektronik 4 ay, kuyum 3 ay; akaryakıt/gıda/yemek/yeni telefon vb. 0 taksittir.',
    ornek: '20.000 TL beyaz eşya alışverişinde en fazla 9 taksit (aylık 2.222,22 TL) yapılabilir.',
    sinir: 'Kurumsal kredi kartlarında genel sınır 18 aydır. Banka veya üye işyeri daha az taksit uygulayabilir.',
    dayanak: 'Banka Kartları ve Kredi Kartları Yön. m.26/7 · BDDK 8198/10654',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5464&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '5464 SK. ve Yönetmelik',
    category: 'kaynak',
    hedefAnahtarlar: ['kredi kartı taksit sınırı', 'bddk taksit sayıları', 'hangi ürüne kaç taksit'],
    keywords: 'kredi kartı taksit sınırı 2026, telefon taksit, beyaz eşya 9 taksit, tv 4 taksit',
    alanlar: [
      numAlan('bedel', 'Ürün bedeli (TL)', '20000'),
      secAlan('grup', 'Ürün grubu', TAKSIT_GRUPLARI.map(([k, ad]) => [k, ad]), 'elektrikli'),
    ],
    hesapla(v) {
      const kayit = TAKSIT_GRUPLARI.find(x => x[0] === v.grup) ?? TAKSIT_GRUPLARI[0];
      const bedel = aralikOku(v.bedel, 1, 50_000_000, 'Ürün bedeli', 20000);
      const taksit = kayit[2] === 'tv' ? (bedel < 5000 ? 9 : 4) : kayit[2];
      if (taksit === 0) {
        return {
          ana: 'Taksit yok',
          etiket: kayit[1],
          not: 'BDDK kararı uyarınca bu grupta tek çekim zorunludur.',
          satirlar: [['Ürün bedeli', tl(bedel)], ['Azami taksit', '0 (yasak)']],
        };
      }
      const aylik = r2(bedel / taksit);
      return {
        ana: `${taksit} ay`,
        etiket: kayit[1],
        not: `Vade farksız aylık taksit ≈ ${tl(aylik)}`,
        satirlar: [
          ['Ürün bedeli', tl(bedel)],
          ['Azami taksit sayısı', `${taksit} taksit`],
          ['Vade farksız aylık ödeme', tl(aylik)],
        ],
      };
    },
  },
  {
    id: 'kyk-borcu',
    yol: '/kyk-borcu-hesaplama/',
    baslik: 'KYK Öğrenim Kredisi Borç ve Taksit Hesaplama',
    kisa: 'KYK borcu hesaplama',
    aciklama: '351 sayılı Kanun m.16 (7420 SK. faizsiz/endekssiz düzenleme) uyarınca KYK öğrenim kredisi aylık taksitini, ilk ödeme ayını ve son taksit tarihini hesaplar.',
    yontem: '2022 değişikliğiyle geri ödemede faiz ve TÜFE/ÜFE artışı kaldırılmıştır; alınan anapara kadar ödenir. Ödeme mezuniyetten 2 yıl sonra başlar ve kredi alınan ay sayısı kadar eşit taksitle ödenir.',
    ornek: '120.000 TL kredi ve 36 ay taksitte aylık 3.333,33 TL ödenir (son taksit 3.333,45 TL).',
    sinir: 'Vadesinde ödenmeyen taksitlere 6183 m.51 gecikme zammı uygulanır. Kesin plan e-Devlet KYK ekranındadır.',
    dayanak: '351 sayılı KYK Kanunu m.16–17 (7420 SK. ile değişik)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=351&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '351 sayılı Kanun',
    category: 'kaynak',
    hedefAnahtarlar: ['kyk borcu hesaplama', 'kyk taksit planı', 'kyk ödeme başlangıcı'],
    keywords: 'kyk borcu hesaplama, kyk taksit ne zaman başlar, faizsiz kyk geri ödeme',
    alanlar: [
      numAlan('toplam', 'Toplam alınan kredi tutarı (TL)', '120000'),
      numAlan('taksitSayisi', 'Taksit sayısı (kredi alınan ay)', '36'),
      tarihAlan('mezuniyet', 'Mezuniyet / ilişik kesme tarihi', '2026-06-15'),
    ],
    hesapla(v) {
      isoTarihDogrula(v.mezuniyet);
      const toplam = aralikOku(v.toplam, 1, 5_000_000, 'Toplam kredi', 120000);
      const taksit = tamSayiOku(v.taksitSayisi, 1, 120, 'Taksit sayısı');
      const aylik = Math.floor((toplam / taksit) * 100) / 100;
      const sonTaksit = r2(toplam - aylik * (taksit - 1));
      const ilkOdeme = ayEkle(v.mezuniyet, 25); // 2 yıl sonra izleyen ay
      const sonOdeme = ayEkle(ilkOdeme, taksit - 1);
      return {
        ana: tl(aylik),
        etiket: 'Aylık eşit KYK taksiti (faizsiz)',
        not: `İlk ödeme: ${tarihTr(ilkOdeme)} · Son ödeme: ${tarihTr(sonOdeme)}`,
        satirlar: [
          ['Toplam anapara (faiz/endeks yok)', tl(toplam)],
          ['Taksit sayısı', `${taksit} ay`],
          ['Aylık taksit (1…' + (taksit - 1) + ')', tl(aylik)],
          ['Son taksit (kuruş farkı dahil)', tl(sonTaksit)],
          ['İlk ödeme tarihi (2 yıl sonra)', tarihTr(ilkOdeme)],
          ['Son ödeme tarihi', tarihTr(sonOdeme)],
        ],
      };
    },
  },
  {
    id: 'yasam-maliyeti',
    yol: '/yasam-maliyeti-hesaplama/',
    baslik: 'Şehir Bazlı Yaşam Maliyeti Hesaplama',
    kisa: 'Yaşam maliyeti',
    aciklama: 'Kasım 2026 kira (m²), mutfak (TÜRK-İŞ eşdeğer kişi), ulaşım ve fatura/diğer gider tahminleriyle seçilen ilde hane aylık yaşam maliyetini hesaplar.',
    yontem: 'Kira = il m² fiyatı × daire büyüklüğü (1+1: 65 m², 2+1: 95 m², 3+1: 125 m²). Mutfak = 17.177 TL × OECD eşdeğer kişi (ilk yetişkin 1,0 + sonraki yetişkin 0,5 + çocuk 0,3) × il çarpanı. Fatura ve diğer giderler düzenlenebilir.',
    ornek: 'Ankara’da 2 yetişkin + 1 çocuk (1,8 eşdeğer kişi) ve 2+1 kiracı için tahmini toplam 80.906 TL civarındadır.',
    sinir: 'Başlıca büyükşehir ve referans iller için Kasım 2026 ortalama katsayıları kullanılmıştır; gerçek kira ve tüketim harcamaları semte göre değişir.',
    dayanak: 'TCMB kira m², TÜRK-İŞ açlık/beslenme ve TÜİK bütçe referansları',
    kaynakUrl: 'https://www.tuik.gov.tr/',
    kaynakEtiket: 'TÜİK',
    category: 'kaynak',
    hedefAnahtarlar: ['yaşam maliyeti hesaplama', 'şehir bazlı geçim maliyeti', 'kira mutfak bütçesi'],
    keywords: 'yaşam maliyeti hesaplama 2026, ankara istanbul izmir geçim maliyeti, hane bütçesi',
    alanlar: [
      secAlan('il', 'İl', IL_MALIYET.map(([ad, kod]) => [kod, `${ad} (${kod})`]), '06'),
      numAlan('yetiskin', 'Yetişkin sayısı (14+ yaş)', '2'),
      numAlan('cocuk', 'Çocuk sayısı (14 yaş altı)', '1'),
      secAlan('konut', 'Konut durumu', [['2+1', 'Kiracı · 2+1 (95 m²)'], ['1+1', 'Kiracı · 1+1 (65 m²)'], ['3+1', 'Kiracı · 3+1 (125 m²)'], ['sahip', 'Ev sahibi (kira = 0)']]),
      numAlan('ulasim', 'Aylık ulaşım gideri (TL)', '4400'),
      numAlan('diger', 'Fatura ve diğer giderler (TL)', '21450'),
      numAlan('gelir', 'Hanenin aylık net geliri (isteğe bağlı, TL)', '0', undefined, true),
    ],
    hesapla(v) {
      const il = IL_MALIYET.find(x => x[1] === v.il) ?? IL_MALIYET[1];
      const yet = tamSayiOku(v.yetiskin, 1, 12, 'Yetişkin sayısı');
      const coc = tamSayiOku(v.cocuk, 0, 12, 'Çocuk sayısı');
      const esdeger = 1 + Math.max(0, yet - 1) * 0.5 + coc * 0.3;
      const m2 = v.konut === '1+1' ? 65 : v.konut === '2+1' ? 95 : v.konut === '3+1' ? 125 : 0;
      const kira = r2(il[2] * m2);
      const mutfak = r2(17_177 * esdeger * il[3]);
      const ulasim = aralikOku(v.ulasim, 0, 500_000, 'Ulaşım', 4400);
      const diger = aralikOku(v.diger, 0, 1_000_000, 'Fatura ve diğer', 21450);
      const toplam = r2(kira + mutfak + ulasim + diger);
      const gelir = aralikOku(v.gelir, 0, 10_000_000, 'Aylık gelir', 0);
      const satirlar: [string, string][] = [
        ['İl', `${il[0]} (${il[2].toFixed(2).replace('.', ',')} TL/m²)`],
        [`Kira (${m2 > 0 ? m2 + ' m²' : 'ev sahibi'})`, tl(kira)],
        [`Mutfak (${sayi(esdeger, 1)} eşdeğer kişi)`, tl(mutfak)],
        ['Ulaşım', tl(ulasim)],
        ['Fatura ve diğer giderler', tl(diger)],
        ['Toplam aylık gider', tl(toplam)],
      ];
      if (gelir > 0) {
        satirlar.push(['Ay sonunda kalan', tl(r2(gelir - toplam))]);
        satirlar.push(['Kira / gelir oranı', yuzde((kira / gelir) * 100)]);
      }
      return {
        ana: tl(toplam),
        etiket: `${il[0]} · tahmini aylık yaşam maliyeti`,
        not: gelir > 0 ? `Gelir − Gider: ${tl(r2(gelir - toplam))}` : `Kira ${tl(kira)} · Mutfak ${tl(mutfak)}`,
        satirlar,
      };
    },
  },
];
