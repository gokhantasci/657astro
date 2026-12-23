// Kamu personeli, memur izin/hak ve resmî hesaplama araçlarının saf TypeScript motoru.
// Tüm parametreler ayarlar.json (2026 dönem katsayıları), tatiller.json (2429 SK.) ve yürürlükteki
// kanun hükümlerinden (657 SK., 7578 SK., 7577 SK., 7179 SK., 2004 SK., 4688 SK., 4857 SK., 375 KHK,
// 633 KHK) okunur. Kişisel veri tutulmaz veya sunucuya gönderilmez.

import vergi from '../data/vergi.json' with { type: 'json' };

export interface KatsayiDonemi {
  baslangic: string;
  bitis: string;
  memur_maas_aylik_katsayi: number;
  taban_aylik_katsayi: number;
  yan_odeme_katsayi: number;
  asgari_ucret: number;
  kaynak?: string;
}

export interface KamuHesapTanim {
  id: string;
  yol: string;
  baslik: string;
  kisa: string;
  aciklama: string;
  dayanak: string;
  kaynakUrl: string;
  hedefAnahtarlar: [string, string, string];
  keywords: string;
  grup: 'izin' | 'hak' | 'kesinti' | 'tarih';
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const KAMU_HESAPLARI: KamuHesapTanim[] = [
  {
    id: 'memur-olum-yardimi',
    yol: '/memur-olum-yardimi-hesaplama/',
    baslik: 'Memur Ölüm Yardımı Hesaplama',
    kisa: 'Ölüm yardımı',
    aciklama: '657 sayılı Kanun m.208 uyarınca eş, çocuk ve memurun vefatında ödenen ölüm yardımını güncel memur aylık katsayısıyla hesaplar.',
    dayanak: '657 sayılı Devlet Memurları Kanunu m.208',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['memur ölüm yardımı', 'ölüm yardımı hesaplama', '657 madde 208'],
    keywords: 'memur ölüm yardımı, ölüm yardımı hesaplama, 657 m.208, eş çocuk ölüm ödeneği',
    grup: 'hak',
  },
  {
    id: 'bedelli-askerlik-ucreti',
    yol: '/bedelli-askerlik-ucreti-hesaplama/',
    baslik: 'Bedelli Askerlik Ücreti Hesaplama',
    kisa: 'Bedelli askerlik',
    aciklama: '7179 sayılı Kanun m.9 (7577 SK. 300.000 gösterge) uyarınca güncel bedelli askerlik ücretini ve yoklama kaçağı/bakaya ek bedelini hesaplar.',
    dayanak: '7179 sayılı Askeralma Kanunu m.9 (7577 SK. ile değişik)',
    kaynakUrl: 'https://www.resmigazete.gov.tr/eskiler/2026/04/20260417-21.htm',
    hedefAnahtarlar: ['bedelli askerlik ücreti', 'bedelli hesaplama 2026', 'yoklama kaçağı bedeli'],
    keywords: 'bedelli askerlik ücreti 2026, bedelli askerlik hesaplama, 300000 gösterge, bakaya ek bedel',
    grup: 'hak',
  },
  {
    id: 'yabanci-dil-tazminati',
    yol: '/yabanci-dil-tazminati-hesaplama/',
    baslik: 'Yabancı Dil Tazminatı Hesaplama',
    kisa: 'Yabancı dil tazminatı',
    aciklama: '375 sayılı KHK m.2 uyarınca YDS/e-YDS düzeyine ve kurumun dilden yararlanma durumuna göre aylık net yabancı dil tazminatını hesaplar.',
    dayanak: '375 sayılı KHK m.2',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=375&MevzuatTur=4&MevzuatTertip=5',
    hedefAnahtarlar: ['yabancı dil tazminatı', 'yds tazminat hesaplama', '375 khk dil tazminatı'],
    keywords: 'yabancı dil tazminatı 2026, yds puan tazminat, memur dil tazminatı hesaplama',
    grup: 'hak',
  },
  {
    id: 'disiplin-cezasi-kesintisi',
    yol: '/disiplin-cezasi-kesintisi-hesaplama/',
    baslik: 'Disiplin Cezası (Aylıktan Kesme) Hesaplama',
    kisa: 'Disiplin kesintisi',
    aciklama: '657 sayılı Kanun m.125/C uyarınca aylıktan kesme cezasının (1/30–1/8 brüt aylık) tutarını ve sicilden silinme süresini gösterir.',
    dayanak: '657 sayılı Devlet Memurları Kanunu m.125 ve m.133',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['aylıktan kesme cezası', 'disiplin cezası kesintisi', '657 madde 125'],
    keywords: 'aylıktan kesme hesaplama, disiplin cezası maaş kesintisi, 1/30 1/8 kesinti',
    grup: 'kesinti',
  },
  {
    id: 'sendika-aidati-ikramiye',
    yol: '/sendika-aidati-ve-toplu-sozlesme-ikramiyesi-hesaplama/',
    baslik: 'Sendika Aidatı ve Toplu Sözleşme İkramiyesi',
    kisa: 'Sendika ve ikramiye',
    aciklama: '4688 sayılı Kanun m.25 aidat alt/üst sınırını ve 375 sayılı KHK ek m.4 toplu sözleşme ikramiyesini (707 gösterge) hesaplar.',
    dayanak: '4688 sayılı Kanun m.25 · 375 sayılı KHK ek m.4',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4688&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['sendika aidatı hesaplama', 'toplu sözleşme ikramiyesi', '707 gösterge'],
    keywords: 'sendika aidatı 2026, toplu sözleşme ikramiyesi hesaplama, 4688 madde 25',
    grup: 'hak',
  },
  {
    id: 'maas-haczi',
    yol: '/maas-haczi-hesaplama/',
    baslik: 'Maaş Haczi Hesaplama',
    kisa: 'Maaş haczi',
    aciklama: 'İİK m.83 uyarınca nafaka önceliğini ve kalan net maaşın dörtte biri (1/4) haciz üst sınırını hesaplar.',
    dayanak: '2004 sayılı İcra ve İflas Kanunu m.83',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2004&MevzuatTur=1&MevzuatTertip=3',
    hedefAnahtarlar: ['maaş haczi hesaplama', 'maaşın dörtte biri', 'icra maaş kesintisi'],
    keywords: 'maaş haczi hesaplama, iik 83 maaş haczi, nafaka maaş kesintisi',
    grup: 'kesinti',
  },
  {
    id: 'dogum-yardimi',
    yol: '/dogum-yardimi-hesaplama/',
    baslik: 'Doğum Yardımı Hesaplama',
    kisa: 'Doğum yardımı',
    aciklama: '633 sayılı KHK ek m.4 uyarınca 01.01.2025 sonrası doğan 1., 2. ve 3+ çocuk için tek seferlik ve aylık doğum yardımını hesaplar.',
    dayanak: '633 sayılı KHK ek m.4 (2025 Doğum Yardımı Yönetmeliği)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=633&MevzuatTur=4&MevzuatTertip=5',
    hedefAnahtarlar: ['doğum yardımı hesaplama', 'çocuk yardımı 2026', '5000 tl doğum yardımı'],
    keywords: 'doğum yardımı hesaplama 2027, ikinci çocuk doğum yardımı, üçüncü çocuk 5000 tl',
    grup: 'hak',
  },
  {
    id: 'dogum-izni',
    yol: '/dogum-izni-hesaplama/',
    baslik: 'Doğum (Analık) ve Süt İzni Hesaplama',
    kisa: 'Doğum ve süt izni',
    aciklama: '7578 sayılı Kanun (01.05.2026 RG) ile güncellenen 657 m.104/A ve 4857 m.74 kapsamında 24 haftalık analık izni ve süt izni takvimini hesaplar.',
    dayanak: '657 s.K. m.104/A · 4857 s.K. m.74 · 7578 s.K.',
    kaynakUrl: 'https://www.resmigazete.gov.tr/eskiler/2026/05/20260501-1.htm',
    hedefAnahtarlar: ['doğum izni hesaplama', '24 hafta analık izni', 'süt izni hesabı'],
    keywords: 'doğum izni hesaplama 2026, 24 hafta doğum izni, 7578 kanun analık izni',
    grup: 'izin',
  },
  {
    id: 'mazeret-izni',
    yol: '/mazeret-izni-hesaplama/',
    baslik: 'Mazeret İzni Hesaplama',
    kisa: 'Mazeret izni',
    aciklama: '657 m.104 ve 4857 ek m.2 (7578 SK. dahil) kapsamında babalık, evlilik, ölüm ve koruyucu aile izin süreleri ile işe dönüş tarihini hesaplar.',
    dayanak: '657 s.K. m.104 · 4857 s.K. ek m.2 · 7578 s.K.',
    kaynakUrl: 'https://www.resmigazete.gov.tr/eskiler/2026/05/20260501-1.htm',
    hedefAnahtarlar: ['mazeret izni hesaplama', 'babalık izni kaç gün', 'evlilik ölüm izni'],
    keywords: 'mazeret izni 2026, babalık izni 10 gün, evlilik izni 7 gün, ölüm izni',
    grup: 'izin',
  },
  {
    id: 'hastalik-izni',
    yol: '/hastalik-izni-hesaplama/',
    baslik: 'Hastalık İzni (Rapor) Azami Süre Hesaplama',
    kisa: 'Hastalık izni',
    aciklama: '657 sayılı Kanun m.105 uyarınca tek hekim raporu (yıllık 40 gün sınırı) ve sağlık kurulu azami hastalık izin bitiş tarihini hesaplar.',
    dayanak: '657 sayılı Devlet Memurları Kanunu m.105',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['hastalık izni hesaplama', '40 gün rapor sınırı', '657 madde 105'],
    keywords: 'hastalık izni hesaplama, memur rapor sınırı 40 gün, 12 ay 18 ay hastalık izni',
    grup: 'izin',
  },
  {
    id: 'memur-rapor-kesintisi',
    yol: '/memur-rapor-kesintisi-hesaplama/',
    baslik: 'Memur Rapor Kesintisi Hesaplama',
    kisa: 'Rapor kesintisi',
    aciklama: 'Takvim yılında 7 günü aşan tek hekim hastalık raporlarında zam ve tazminatlardan yapılan %25 brüt kesintiyi hesaplar.',
    dayanak: 'Devlet Memurlarına Ödenecek Zam ve Tazminatlara İlişkin Karar m.8',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=200610344&MevzuatTur=3&MevzuatTertip=5',
    hedefAnahtarlar: ['memur rapor kesintisi', '7 gün rapor kesintisi', 'zam tazminat kesintisi'],
    keywords: 'memur rapor kesintisi hesaplama, 7 günü aşan tek hekim raporu, %25 kesinti',
    grup: 'kesinti',
  },
  {
    id: 'memur-fazla-calisma',
    yol: '/memur-fazla-calisma-ucreti-hesaplama/',
    baslik: 'Memur Fazla Çalışma Ücreti Hesaplama',
    kisa: 'Fazla çalışma (memur)',
    aciklama: 'Bütçe Kanunu K cetveli saatlik fazla çalışma ücretine ve aylık çalışma saatine göre brüt/net tutarı (damga vergisi sonrası) hesaplar.',
    dayanak: '657 s.K. m.178 · Merkezî Yönetim Bütçe Kanunu K Cetveli',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['memur fazla çalışma ücreti', 'k cetveli fazla mesai', 'saatlik fazla çalışma'],
    keywords: 'memur fazla çalışma ücreti 2026, k cetveli 16.55 tl, damga vergisi',
    grup: 'hak',
  },
  {
    id: 'vekalet-ayligi',
    yol: '/vekalet-ayligi-hesaplama/',
    baslik: 'Vekâlet Aylığı Hesaplama',
    kisa: 'Vekâlet aylığı',
    aciklama: '657 sayılı Kanun m.86 ve m.175 uyarınca vekâlet edilen kadronun göstergesinin üçte biri (1/3) üzerinden vekâlet aylığını hesaplar.',
    dayanak: '657 sayılı Devlet Memurları Kanunu m.86 ve m.175',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['vekâlet aylığı hesaplama', 'vekalet 1/3 aylık', '657 madde 175'],
    keywords: 'vekalet aylığı hesaplama, 657 m.86 vekalet, asil vekalet maaş farkı',
    grup: 'hak',
  },
  {
    id: 'adaylik-asalet-tarihi',
    yol: '/adaylik-asalet-tarihi-hesaplama/',
    baslik: 'Adaylık ve Asalet Tarihi Hesaplama',
    kisa: 'Adaylık ve asalet',
    aciklama: '657 sayılı Kanun m.54 uyarınca göreve başlama tarihine göre en az 1 yıl ve en çok 2 yıl adaylık/asalet tarihlerini hesaplar.',
    dayanak: '657 sayılı Devlet Memurları Kanunu m.54–58',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['adaylık süresi hesaplama', 'asalet tasdik tarihi', '657 madde 54'],
    keywords: 'adaylık asalet tarihi hesaplama, memur adaylık süresi 1 yıl 2 yıl',
    grup: 'tarih',
  },
  {
    id: 'yillik-izin-ucreti',
    yol: '/yillik-izin-ucreti-hesaplama/',
    baslik: 'İşçi Yıllık İzin Ücreti Hesaplama',
    kisa: 'Yıllık izin ücreti',
    aciklama: '4857 sayılı İş Kanunu m.59 uyarınca kullanılmayan yıllık izin günleri için brüt, SGK, işsizlik, gelir ve damga vergisi kesintili net tutarı hesaplar.',
    dayanak: '4857 sayılı İş Kanunu m.59',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['yıllık izin ücreti', 'izin parası hesaplama', '4857 madde 59'],
    keywords: 'yıllık izin ücreti hesaplama, kullanılmayan izin parası, işçi izin ücreti',
    grup: 'hak',
  },
  {
    id: 'resmi-tatil-takvimi',
    yol: '/resmi-tatil-hesaplama/',
    baslik: 'Resmî Tatiller ve Köprü İzin Planlayıcı',
    kisa: 'Resmî tatiller',
    aciklama: '2429 sayılı Kanun kapsamında 2024–2035 yılları arasındaki tüm tam ve yarım gün resmî tatilleri, hafta sonu çakışmalarını ve iş günü sayısını listeler.',
    dayanak: '2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2429&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['resmî tatiller 2026', 'bayram tatili kaç gün', 'köprü izin planlayıcı'],
    keywords: 'resmi tatil hesaplama 2026 2027, ramazan kurban bayramı tatili, köprü izin',
    grup: 'tarih',
  },
  {
    id: 'yas-hesaplama',
    yol: '/yas-hesaplama/',
    baslik: 'Yaş Hesaplama (Yıl, Ay, Gün)',
    kisa: 'Yaş hesaplama',
    aciklama: 'Doğum tarihine göre tam yaş (yıl, ay, gün), toplam yaşanılan gün, sonraki doğum gününe kalan süre ve 35 yaş memuriyet sınırını hesaplar.',
    dayanak: 'Takvim hesabı (657 m.40 / 35 yaş sınırı bilgi notu)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['yaş hesaplama', 'tam yaş yıl ay gün', 'doğum günü kalan gün'],
    keywords: 'yaş hesaplama, yıl ay gün yaş, 35 yaş sınırı hesaplama',
    grup: 'tarih',
  },
  {
    id: 'egitim-ogretim-odenegi',
    yol: '/egitim-ogretim-odenegi-hesaplama/',
    baslik: 'Eğitim Öğretim Ödeneği (Eğitim Yardımı) Hesaplama',
    kisa: 'Eğitim-öğretim ödeneği',
    aciklama: '657 sayılı Kanun ek m.32 uyarınca öğretmenlere her öğretim yılı başında ödenen brüt ve damga vergisi sonrası net eğitim öğretim ödeneğini hesaplar.',
    dayanak: '657 sayılı Devlet Memurları Kanunu ek m.32',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    hedefAnahtarlar: ['eğitim öğretim ödeneği', 'öğretmen eğitim yardımı', '657 ek madde 32'],
    keywords: 'eğitim öğretim ödeneği 2026, kırtasiye yardımı öğretmen, ek madde 32',
    grup: 'hak',
  },
];

// ---- Yardımcı Tarih Fonksiyonları (UTC, saat dilimi kaymasız) ----

export function isoTarihDogrula(s: string): Date {
  const d = new Date(s + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || !Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== s) {
    throw new Error('Geçerli bir takvim tarihi girin (YYYY-AA-GG).');
  }
  return d;
}

export function gunEkle(iso: string, gun: number): string {
  const d = isoTarihDogrula(iso);
  d.setUTCDate(d.getUTCDate() + Math.trunc(gun));
  return d.toISOString().slice(0, 10);
}

export function ayEkle(iso: string, ay: number): string {
  const d = isoTarihDogrula(iso);
  const y0 = d.getUTCFullYear();
  const m0 = d.getUTCMonth() + Math.trunc(ay);
  const g0 = d.getUTCDate();
  const hedef = new Date(Date.UTC(y0, m0, 1));
  const sonGun = new Date(Date.UTC(hedef.getUTCFullYear(), hedef.getUTCMonth() + 1, 0)).getUTCDate();
  hedef.setUTCDate(Math.min(g0, sonGun));
  return hedef.toISOString().slice(0, 10);
}

export function gunFarki(bas: string, bit: string): number {
  return Math.round((isoTarihDogrula(bit).getTime() - isoTarihDogrula(bas).getTime()) / 86_400_000);
}

export function yilAyGunFarki(bas: string, bit: string): { yil: number; ay: number; gun: number; toplamGun: number } {
  const b = isoTarihDogrula(bas);
  const s = isoTarihDogrula(bit);
  if (bas > bit) throw new Error('Başlangıç tarihi bitiş tarihinden sonra olamaz.');
  let yil = s.getUTCFullYear() - b.getUTCFullYear();
  let ay = s.getUTCMonth() - b.getUTCMonth();
  let gun = s.getUTCDate() - b.getUTCDate();
  if (gun < 0) {
    ay--;
    const oncekiAySon = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), 0)).getUTCDate();
    gun += oncekiAySon;
  }
  if (ay < 0) {
    yil--;
    ay += 12;
  }
  return { yil, ay, gun, toplamGun: gunFarki(bas, bit) };
}

// ---- Hesaplama Fonksiyonları ----

/** 1) Memur Ölüm Yardımı — 657 m.208 */
export function hesaplaOlumYardimi(durum: 'es-cocuk' | 'memur', aylikKatsayi: number) {
  const enYuksek = r2(9500 * aylikKatsayi);
  const kat = durum === 'memur' ? 2 : 1;
  const tutar = r2(enYuksek * kat);
  return { enYuksek, kat, tutar, aciklama: durum === 'memur' ? 'Memurun ölümü (2 kat) — vergi ve haciz dışı' : 'Memur olmayan eş veya aile yardımına müstahak çocuk (1 kat) — vergi ve haciz dışı' };
}

/** 2) Bedelli Askerlik Ücreti — 7179 m.9 (7577 SK. 300.000 gösterge) */
export function hesaplaBedelliAskerlik(gosterge: number, aylikKatsayi: number, yoklamaAy = 0) {
  if (!Number.isFinite(yoklamaAy) || yoklamaAy < 0 || yoklamaAy > 240) throw new Error('Yoklama kaçağı/bakaya ay sayısı 0–240 arasında olmalıdır.');
  const anaTutar = r2(gosterge * aylikKatsayi);
  const aylikEk = r2(3500 * aylikKatsayi);
  const ekToplam = r2(aylikEk * Math.floor(yoklamaAy));
  return { anaTutar, aylikEk, ekToplam, toplam: r2(anaTutar + ekToplam) };
}

/** 3) Yabancı Dil Tazminatı — 375 KHK m.2 */
export const YABANCI_DIL_GOSTERGELER = {
  yararlanilan: { 'A1': 1200, 'A2': 900, 'B': 600, 'C': 300 } as Record<string, number>,
  diger: { 'A1': 750, 'A2': 750, 'B': 500, 'C': 250 } as Record<string, number>,
};
// Not: 657astro mevcut ayarlar.json ile de kıyaslanmak üzere kurum içi yararlanma (1300/1000/700/400? veya 1200/900/600/300) seçilebilir.
export function hesaplaYabanciDil(duzey: 'A1' | 'A2' | 'B' | 'C', yararlaniliyor: boolean, aylikKatsayi: number, damgaBinde = vergi.damgaOrani, ozelGosterge?: number) {
  const gosterge = ozelGosterge ?? (yararlaniliyor ? YABANCI_DIL_GOSTERGELER.yararlanilan[duzey] : YABANCI_DIL_GOSTERGELER.diger[duzey]);
  const brut = r2(gosterge * aylikKatsayi);
  const damga = r2(brut * damgaBinde / 1000);
  const net = r2(brut - damga);
  return { gosterge, brut, damga, net, yillikNet: r2(net * 12) };
}

/** 4) Disiplin Cezası (Aylıktan Kesme) — 657 m.125/C */
export function hesaplaDisiplinKesintisi(brutAylik: number, oran: 30 | 8 | 10 | 20 | 15) {
  if (!Number.isFinite(brutAylik) || brutAylik <= 0) throw new Error('Geçerli brüt aylık tutarı girin.');
  const kesinti = r2(brutAylik / oran);
  return { kesinti, kalanBrut: r2(brutAylik - kesinti), oranMetin: `1/${oran}`, silinmeYili: 10 };
}

/** 5) Sendika Aidatı & Toplu Sözleşme İkramiyesi — 4688 m.25 & 375 KHK ek m.4 */
export function hesaplaSendika(damgaTabiBrut: number, aidatBinde: number, ikramiyeGosterge: number, aylikKatsayi: number, damgaBinde = vergi.damgaOrani) {
  if (!Number.isFinite(damgaTabiBrut) || damgaTabiBrut <= 0) throw new Error('Geçerli brüt gelir tutarı girin.');
  const altSinir = r2(damgaTabiBrut * 0.004); // binde 4
  const ustSinir = r2(damgaTabiBrut / 30);    // 1/30
  const aidat = r2(damgaTabiBrut * aidatBinde / 1000);
  const ikramiyeBrut = r2(ikramiyeGosterge * aylikKatsayi);
  const ikramiyeDamga = r2(ikramiyeBrut * damgaBinde / 1000);
  const ikramiyeNet = r2(ikramiyeBrut - ikramiyeDamga);
  return {
    altSinir,
    ustSinir,
    aidat,
    sinirIci: aidat >= altSinir - 0.01 && aidat <= ustSinir + 0.01,
    ikramiyeBrut,
    ikramiyeDamga,
    ikramiyeNet,
    aylikNetFark: r2(ikramiyeNet - aidat),
  };
}

/** 6) Maaş Haczi — İİK m.83 */
export function hesaplaMaasHaczi(netMaas: number, aileYardimi: number, nafaka: number) {
  if (!Number.isFinite(netMaas) || netMaas <= 0) throw new Error('Geçerli net maaş girin.');
  const haczeEsas = Math.max(0, r2(netMaas - Math.max(0, aileYardimi)));
  const nafakaSonrasi = Math.max(0, r2(haczeEsas - Math.max(0, nafaka)));
  const icraKesintisi = r2(nafakaSonrasi / 4);
  const toplamKesinti = r2(Math.min(netMaas, Math.max(0, nafaka) + icraKesintisi));
  return { haczeEsas, nafakaSonrasi, icraKesintisi, toplamKesinti, eleGecen: r2(netMaas - toplamKesinti) };
}

/** 7) Doğum Yardımı — 633 KHK ek m.4 (01.01.2025 sonrası) */
/** İkinci çocuğun aylık tutarı, hak edişin ait olduğu aya göre. 12143 sayılı CB Kararı (RG 24.12.2026/33470); sonraki dönem tarihi gelmeden gösterilmez. */
export const IKINCI_COCUK_AYLIK = [['2025-01', 1500], ['2026-12', 1880], ['2027-01', 2000]] as const;
const buAy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);
export function hesaplaDogumYardimi(cocukSirasi: number, besYasAltindaAy = 60, donem = buAy()) {
  if (!Number.isInteger(cocukSirasi) || cocukSirasi < 1 || cocukSirasi > 20) throw new Error('Çocuk sırası 1–20 arasında tam sayı olmalıdır.');
  const ay = Math.max(0, Math.min(60, Math.floor(besYasAltindaAy)));
  if (cocukSirasi === 1) return { tekSeferlik: 5000, aylik: 0, toplamBesYil: 5000, aciklama: '1. çocuk için tek seferlik 5.000 TL' };
  if (cocukSirasi === 2) {
    const aylik = IKINCI_COCUK_AYLIK.findLast(([a]) => a <= donem)?.[1] ?? 1500;
    return { tekSeferlik: 0, aylik, toplamBesYil: r2(aylik * ay), aciklama: `2. çocuk için 5 yaşını doldurana kadar aylık ${aylik.toLocaleString('tr-TR')} TL (${ay} ay, bu ayın tutarıyla)` };
  }
  return { tekSeferlik: 0, aylik: 5000, toplamBesYil: r2(5000 * ay), aciklama: `3. ve sonraki çocuklar için 5 yaşını doldurana kadar aylık 5.000 TL (${ay} ay)` };
}

/** 8) Doğum (Analık) İzni — 657 m.104/A & 4857 m.74 (7578 SK. 24 hafta) */
export function hesaplaDogumIzni(tahminiDogum: string, cogul: boolean, erkenHafta = 0) {
  const onceHafta = cogul ? 10 : 8;
  const sonraHafta = 16; // 7578 SK. (RG 01.05.2026): toplam 24 hafta (çoğulda 26 hafta)
  const toplamHafta = onceHafta + sonraHafta + Math.max(0, Math.min(8, Math.floor(erkenHafta)));
  const baslangic = gunEkle(tahminiDogum, -onceHafta * 7);
  const donus = gunEkle(baslangic, toplamHafta * 7);
  return { onceHafta, sonraHafta, toplamHafta, baslangic, donus, sutIlk6AySaat: 3, sutSonraki6AySaat: 1.5 };
}

/** 9) Mazeret İzni — 657 m.104 & 4857 ek m.2 (7578 SK.) */
export const MAZERET_IZIN_SURELERI: Record<string, { ad: string; memur: number; isci: number }> = {
  babalik: { ad: 'Babalık izni (eşin doğumu)', memur: 10, isci: 10 },
  evlilik: { ad: 'Evlilik izni', memur: 7, isci: 3 },
  olum: { ad: 'Ölüm izni (eş, çocuk, anne, baba, kardeş)', memur: 7, isci: 3 },
  koruyucu: { ad: 'Koruyucu aile izni (7578 SK.)', memur: 10, isci: 10 },
  engelli: { ad: 'Engelli çocuk refakat (yılda toplam)', memur: 10, isci: 10 },
};
export function hesaplaMazeretIzni(tur: keyof typeof MAZERET_IZIN_SURELERI, statu: 'memur' | 'isci', baslangic: string) {
  const kayit = MAZERET_IZIN_SURELERI[tur];
  if (!kayit) throw new Error('Geçersiz izin türü.');
  const gun = statu === 'memur' ? kayit.memur : kayit.isci;
  return { ad: kayit.ad, gun, baslangic, donus: gunEkle(baslangic, gun) };
}

/** 10) Hastalık İzni — 657 m.105 */
export function hesaplaHastalikIzni(tur: 'tek-hekim' | 'diger-kurul' | 'agir-hastalik', baslangic: string, gunSayisi: number, yilIciOnceki = 0) {
  if (!Number.isFinite(gunSayisi) || gunSayisi < 1) throw new Error('Gün sayısı en az 1 olmalıdır.');
  const bitis = gunEkle(baslangic, Math.floor(gunSayisi) - 1);
  const donus = gunEkle(baslangic, Math.floor(gunSayisi));
  if (tur === 'tek-hekim') {
    const toplamTekHekim = Math.floor(yilIciOnceki) + Math.floor(gunSayisi);
    return { bitis, donus, toplamTekHekim, asimVar: toplamTekHekim > 40, azamiNot: 'Yılda tek hekimle toplam 40 gün sınırı (657 m.105 / İzin Yön. m.7)' };
  }
  const ilkAy = tur === 'agir-hastalik' ? 18 : 12;
  return {
    bitis,
    donus,
    azamiIlk: ayEkle(baslangic, ilkAy),
    azamiUzatma: ayEkle(baslangic, ilkAy * 2),
    azamiNot: `${ilkAy} ay + sağlık kurulu raporuyla ${ilkAy} ay uzatma`,
  };
}

/** 11) Memur Rapor Kesintisi — Zam ve Tazminatlar Kararı m.8 */
export function hesaplaRaporKesintisi(aylikZamTazminat: number, oncekiGun: number, yeniGun: number) {
  if (aylikZamTazminat < 0 || oncekiGun < 0 || yeniGun < 0) throw new Error('Negatif değer girilemez.');
  const toplam = Math.floor(oncekiGun) + Math.floor(yeniGun);
  const kesintiliGun = Math.max(0, toplam - 7) - Math.max(0, Math.floor(oncekiGun) - 7);
  const gunlukBrut = aylikZamTazminat / 30;
  const kesinti = r2(kesintiliGun * gunlukBrut * 0.25);
  return { toplam, kesintiliGun, gunlukKesinti: r2(gunlukBrut * 0.25), kesinti };
}

/** 12) Memur Fazla Çalışma Ücreti — K Cetveli */
export function hesaplaMemurFazlaCalisma(saatUcreti: number, saatSayisi: number, damgaBinde = vergi.damgaOrani) {
  if (saatUcreti < 0 || saatSayisi < 0) throw new Error('Negatif değer girilemez.');
  const brut = r2(saatUcreti * saatSayisi);
  const damga = r2(brut * damgaBinde / 1000);
  return { brut, damga, net: r2(brut - damga) };
}

/** 13) Vekâlet Aylığı — 657 m.86 / m.175 */
export function hesaplaVekaletAyligi(kadroGostergesi: number, ekGosterge: number, aylikKatsayi: number, gunSayisi = 30, damgaBinde = vergi.damgaOrani) {
  const aylikBrut = r2(((kadroGostergesi + ekGosterge) * aylikKatsayi) / 3);
  const donemBrut = r2(aylikBrut * Math.max(1, Math.min(30, gunSayisi)) / 30);
  const damga = r2(donemBrut * damgaBinde / 1000);
  return { aylikBrut, donemBrut, damga, net: r2(donemBrut - damga) };
}

/** 14) Adaylık ve Asalet Tarihi — 657 m.54 */
export function hesaplaAdaylikAsalet(baslangic: string) {
  return {
    baslangic,
    enErken: ayEkle(baslangic, 12),
    enGec: ayEkle(baslangic, 24),
  };
}

/** 15) İşçi Yıllık İzin Ücreti — 4857 m.59 */
export function hesaplaYillikIzinUcreti(aylikBrut: number, gunSayisi: number, gvOran = vergi.dilimler[0].oran, damgaBinde = vergi.damgaOrani) {
  if (aylikBrut <= 0 || gunSayisi < 0) throw new Error('Geçerli brüt ücret ve gün sayısı girin.');
  const brut = r2((aylikBrut / 30) * gunSayisi);
  const sgk = r2(brut * 0.14);
  const issizlik = r2(brut * 0.01);
  const gvMatrah = r2(brut - sgk - issizlik);
  const gv = r2(gvMatrah * gvOran / 100);
  const damga = r2(brut * damgaBinde / 1000);
  const net = r2(brut - sgk - issizlik - gv - damga);
  return { brut, sgk, issizlik, gvMatrah, gv, damga, net };
}

/** 16) Yaş Hesaplama */
export function hesaplaYas(dogum: string, bugun: string) {
  const fark = yilAyGunFarki(dogum, bugun);
  const d0 = isoTarihDogrula(dogum);
  const b0 = isoTarihDogrula(bugun);
  let sonrakiYil = b0.getUTCFullYear();
  let sonraki = `${sonrakiYil}-${dogum.slice(5, 7)}-${dogum.slice(8, 10)}`;
  if (sonraki.endsWith('-02-29') && new Date(Date.UTC(sonrakiYil, 1, 29)).getUTCMonth() !== 1) {
    sonraki = `${sonrakiYil}-02-28`;
  }
  if (sonraki < bugun) {
    sonrakiYil++;
    sonraki = `${sonrakiYil}-${dogum.slice(5, 7)}-${dogum.slice(8, 10)}`;
    if (sonraki.endsWith('-02-29') && new Date(Date.UTC(sonrakiYil, 1, 29)).getUTCMonth() !== 1) {
      sonraki = `${sonrakiYil}-02-28`;
    }
  }
  return { ...fark, sonraki, kalanGun: gunFarki(bugun, sonraki), otuzBesSon: ayEkle(dogum, 35 * 12) };
}

/** 17) Eğitim Öğretim Ödeneği — 657 Ek m.32 */
export function hesaplaEgitimOgretimOdenegi(brutTutar: number, damgaBinde = vergi.damgaOrani) {
  const damga = r2(brutTutar * damgaBinde / 1000);
  return { brut: r2(brutTutar), damga, net: r2(brutTutar - damga) };
}
