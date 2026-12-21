import tatilVeri from '../../data/tatiller.json' with { type: 'json' };
import {
  SABIT_2026,
  aralikOku,
  gunAdi,
  gunEkle,
  gunFarki,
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

// MEB Sınav Görev Göstergeleri (2017/10383 sayılı Karar)
const MEB_SINAV_GOREV: [string, string, number][] = [
  ['salon-baskani', 'Salon başkanı', 1650],
  ['gozetmen', 'Gözetmen', 1600],
  ['yedek-gozetmen', 'Yedek gözetmen', 1200],
  ['yardimci-engelli', 'Yardımcı engelli gözetmen', 2000],
  ['bina-sorumlusu', 'Bina sınav sorumlusu', 2000],
  ['komisyon-baskani', 'Bina sınav komisyon başkanı', 1900],
  ['komisyon-uyesi', 'Bina sınav komisyon üyesi', 1700],
  ['hizmetli', 'Hizmetli / taşıyıcı / şoför', 1000],
  ['esinav-yonetici', 'e-Sınav bina yöneticisi / izleme sorumlusu', 1500],
  ['esinav-yardimci', 'e-Sınav yönetici yardımcısı', 1400],
  ['esinav-salon', 'e-Sınav salon başkanı', 1300],
  ['esinav-gozetmen', 'e-Sınav gözetmen', 1200],
  ['esinav-sorumlu', 'e-Sınav bina sorumlusu', 1900],
  ['mtsk', 'MTSK direksiyon komisyon başkan / üyesi', 3300],
];

// 657 m.152 Özel Hizmet Tazminatı seçili kadro oranları
const OHT_TABLO: [string, string, number][] = [
  ['gih-1-4', 'Memur, VHKİ, bilgisayar işletmeni (1–4. derece)', 55],
  ['sef-1-4', 'Şef, amir (1–4. derece)', 60],
  ['uzman-1-3', 'Uzman (yükseköğrenimli), mütercim (1–3. derece)', 75],
  ['programci-1-4', 'Programcı, çözümleyici, muhasebeci (1–4. derece)', 68],
  ['mudur-1', 'Şube müdürü, müdür, sayman (1. derece)', 135],
  ['mudur-2', 'Şube müdürü, müdür, sayman (2. derece)', 100],
  ['mudur-3', 'Şube müdürü, müdür, sayman (3. derece)', 80],
  ['daire-baskani', 'Daire başkanı (bakanlık merkez, 1. derece)', 200],
  ['avukat-1-4', 'Avukat (1–4. derece)', 135],
  ['avukat-5-15', 'Avukat (5–15. derece)', 130],
  ['muhendis-1-4', 'Mühendis, mimar, şehir plancısı (1–4. derece)', 160],
  ['muhendis-5-15', 'Mühendis, mimar, şehir plancısı (5–15. derece)', 152],
  ['tekniker-1-4', 'Tekniker, yüksek tekniker (1–4. derece)', 100],
  ['tekniker-5-15', 'Tekniker, yüksek tekniker (5–15. derece)', 93],
  ['teknisyen-1-5', 'Teknisyen (lise dengi, 1–5. derece)', 64],
  ['uzman-tabip-1-4', 'Uzman tabip (1–4. derece)', 180],
  ['pratisyen-1-4', 'Pratisyen tabip (1–4. derece)', 145],
  ['hemsire-1-4', 'Hemşire, ebe, fizyoterapist 4 yıllık (1–4. derece)', 97],
  ['saglik-onlisans-1-4', 'Sağlık teknikeri ön lisans (1–4. derece)', 90],
  ['ogretmen-1-2', 'Öğretmen (1–2. derece)', 100],
  ['ogretmen-3-4', 'Öğretmen (3–4. derece)', 95],
  ['ogretmen-5-15', 'Öğretmen (5–15. derece)', 85],
  ['uzman-ogrt-1-2', 'Uzman öğretmen (1–2. derece)', 160],
  ['bas-ogrt-1-2', 'Başöğretmen (1–2. derece)', 220],
  ['polis-1-4', 'Polis memuru (1–4. derece)', 148],
  ['polis-8-15', 'Polis memuru (8–15. derece)', 128],
  ['komiser-1-4', 'Komiser (1–4. derece)', 164],
  ['imam-1-4', 'İmam-hatip, müezzin yükseköğrenimli (1–4. derece)', 95],
  ['ozel', 'Özel oran gir (aşağıdaki % alanını kullan)', 0],
];

// 2026 Yurt Dışı Gündelik Tablosu (CBK 10928, RG 31.01.2026 — 7. sütun, 5–15. derece)
const YURTDISI_ULKE: [string, string, number, string][] = [
  ['KKTC', 'KKTC (TL özel cetvel)', 1045, 'TL'],
  ['ABD', 'ABD', 102, 'USD'],
  ['Almanya', 'Almanya', 89, 'EUR'],
  ['Avustralya', 'Avustralya', 158, 'AUD'],
  ['Avusturya', 'Avusturya', 93, 'EUR'],
  ['Belçika', 'Belçika', 88, 'EUR'],
  ['Danimarka', 'Danimarka', 668, 'DKK'],
  ['Finlandiya', 'Finlandiya', 80, 'EUR'],
  ['Fransa', 'Fransa', 86, 'EUR'],
  ['Hollanda', 'Hollanda', 87, 'EUR'],
  ['İngiltere', 'İngiltere', 65, 'GBP'],
  ['İrlanda', 'İrlanda', 81, 'EUR'],
  ['İspanya', 'İspanya', 85, 'EUR'],
  ['İsveç', 'İsveç', 739, 'SEK'],
  ['İsviçre', 'İsviçre', 145, 'CHF'],
  ['İtalya', 'İtalya', 82, 'EUR'],
  ['Japonya', 'Japonya', 16296, 'JPY'],
  ['Kanada', 'Kanada', 135, 'CAD'],
  ['Kuveyt', 'Kuveyt', 28, 'KWD'],
  ['Lüksemburg', 'Lüksemburg', 88, 'EUR'],
  ['Norveç', 'Norveç', 667, 'NOK'],
  ['Portekiz', 'Portekiz', 83, 'EUR'],
  ['Suudi Arabistan', 'Suudi Arabistan', 344, 'SAR'],
  ['Yunanistan', 'Yunanistan', 84, 'EUR'],
  ['Kosova', 'Kosova', 69, 'EUR'],
  ['Diğer AB', 'Diğer AB ülkeleri', 72, 'EUR'],
  ['Diğer', 'Diğer ülkeler', 88, 'USD'],
];

// 926 SK. örnek subay/astsubay/uzman erbaş temel göstergeleri
const ASKER_RUTBE: [string, string, number, number, number, number][] = [
  // [kod, ad, gosterge, ekGosterge, hizmetTazmOrani%, ekOdemeOrani%]
  ['tgm', 'Teğmen (8/1)', 660, 1450, 151, 69],
  ['utgm', 'Üsteğmen (7/1)', 705, 1600, 157, 69],
  ['yzb', 'Yüzbaşı (5/1)', 820, 2200, 168, 72],
  ['bnb', 'Binbaşı (3/1)', 1020, 3600, 185, 80],
  ['yb', 'Yarbay (2/1)', 1210, 4200, 200, 84],
  ['alb', 'Albay (1/1)', 1320, 4800, 225, 92],
  ['kd-alb', 'Kıdemli Albay (1/4)', 1500, 5400, 240, 96],
  ['asb-cvs', 'Astsubay Çavuş (9/1)', 620, 1150, 115, 62],
  ['asb-kdcvs', 'Astsubay Kıdemli Çavuş (7/1)', 705, 1300, 128, 65],
  ['asb-bcvs', 'Astsubay Başçavuş (3/1)', 1020, 2800, 150, 74],
  ['uzm-cvs', 'Uzman Çavuş (10/1)', 590, 950, 108, 60],
];

// 6191 SK. Sözleşmeli er hizmet yılı katsayıları ve ayrılış ikramiyesi çarpanları
const SOZ_ER_YIL: Record<string, { ad: string; oran: number; ikramiyeKat: number }> = {
  '0': { ad: 'Sözleşmeli er adayı (ön sözleşme)', oran: (2 / 3) * 1.9, ikramiyeKat: 0 },
  '1': { ad: '1. hizmet yılı', oran: 1.9, ikramiyeKat: 8.37 },
  '2': { ad: '2. hizmet yılı', oran: 1.95, ikramiyeKat: 16.75 },
  '3': { ad: '3. hizmet yılı', oran: 2.0, ikramiyeKat: 33.38 },
  '4': { ad: '4. hizmet yılı', oran: 2.05, ikramiyeKat: 41.62 },
  '5': { ad: '5. hizmet yılı', oran: 2.1, ikramiyeKat: 49.87 },
  '6': { ad: '6. hizmet yılı', oran: 2.15, ikramiyeKat: 58.12 },
  '7': { ad: '7. hizmet yılı ve üzeri', oran: 2.2, ikramiyeKat: 82.85 },
};

// Tatil yardımcıları — doğrudan src/data/tatiller.json (2024–2035) verisinden beslenir
const TATIL_SET = new Set(tatilVeri.tatiller.filter(t => !t.yarim).map(t => t.tarih));
const YARIM_SET = new Set(tatilVeri.tatiller.filter(t => t.yarim).map(t => t.tarih));
const YIL_SECENEKLERI: [string, string][] = [...new Set(tatilVeri.tatiller.map(t => t.tarih.slice(0, 4)))]
  .filter(y => y >= '2026' && y <= '2031')
  .map(y => [y, y]);

function tatilBlokuHesapla(baslangic: string, bitis: string): {
  kesintisizBas: string;
  kesintisizBit: string;
  kesintisizGun: number;
  iseDonus: string;
  enYakinKopru2: string;
} {
  const tatilMi = (iso: string) => {
    const dow = new Date(iso + 'T00:00:00Z').getUTCDay();
    return dow === 0 || dow === 6 || TATIL_SET.has(iso);
  };
  let kBas = baslangic;
  while (tatilMi(gunEkle(kBas, -1))) kBas = gunEkle(kBas, -1);
  let kBit = bitis;
  while (tatilMi(gunEkle(kBit, 1))) kBit = gunEkle(kBit, 1);
  const donus = gunEkle(kBit, 1);
  // İleride/geride en iyi 2 gün izin köprüsü önerisi
  let enIyiGun = gunFarki(kBas, kBit) + 1;
  let enIyiAciklama = 'Mevcut blok dışında 2 iş günü içinde hafta sonu yok';
  for (let izin = 1; izin <= 5; izin++) {
    // İleri doğru dene
    let cur = gunEkle(kBit, 1);
    let kalanIzin = izin;
    const izinGunleri: string[] = [];
    while (kalanIzin > 0 || tatilMi(cur)) {
      if (!tatilMi(cur)) {
        izinGunleri.push(cur);
        kalanIzin--;
      }
      cur = gunEkle(cur, 1);
    }
    const topIleri = gunFarki(kBas, gunEkle(cur, -1)) + 1;
    if (topIleri > enIyiGun) {
      enIyiGun = topIleri;
      enIyiAciklama = `${izin} gün izinle (${izinGunleri.map(tarihTr).join(', ')}) → ${topIleri} gün`;
    }
    if (izin <= 2 && topIleri > gunFarki(kBas, kBit) + 1) break;
  }
  return {
    kesintisizBas: kBas,
    kesintisizBit: kBit,
    kesintisizGun: gunFarki(kBas, kBit) + 1,
    iseDonus: donus,
    enYakinKopru2: enIyiAciklama,
  };
}

function bayramHesapla(yil: string, tur: 'ramazan' | 'kurban' | 'yilbasi'): ReturnType<EkHesapTanim['hesapla']> {
  let ilgili = tatilVeri.tatiller.filter(t => t.tarih.startsWith(yil));
  if (tur === 'ramazan') ilgili = ilgili.filter(t => t.ad.startsWith('Ramazan'));
  else if (tur === 'kurban') ilgili = ilgili.filter(t => t.ad.startsWith('Kurban'));
  else ilgili = ilgili.filter(t => t.tarih === `${yil}-01-01`);
  const tamlar = ilgili.filter(t => !t.yarim).sort((a, b) => a.tarih.localeCompare(b.tarih));
  const arefe = ilgili.find(t => t.yarim);
  if (!tamlar.length) throw new RangeError(`${yil} yılı için tatil verisi bulunamadı.`);
  const bas = tamlar[0].tarih;
  const bit = tamlar.at(-1)!.tarih;
  const blok = tatilBlokuHesapla(bas, bit);
  const resmiGun = tamlar.length + (arefe ? 0.5 : 0);
  const etiketAd = tur === 'ramazan' ? 'Ramazan Bayramı' : tur === 'kurban' ? 'Kurban Bayramı' : 'Yılbaşı';
  const satirlar: [string, string][] = [
    ['Resmî tatil süresi', `${sayi(resmiGun, 1)} gün`],
  ];
  if (arefe) satirlar.push(['Arefe (13.00 sonrası yarım gün)', `${tarihTr(arefe.tarih)} (${gunAdi(arefe.tarih)})`]);
  for (const g of tamlar) satirlar.push([g.ad, `${tarihTr(g.tarih)} (${gunAdi(g.tarih)})`]);
  satirlar.push(['İzinsiz kesintisiz blok', `${tarihTr(blok.kesintisizBas)} – ${tarihTr(blok.kesintisizBit)} (${blok.kesintisizGun} gün)`]);
  satirlar.push(['İşe dönüş tarihi', `${tarihTr(blok.iseDonus)} (${gunAdi(blok.iseDonus)})`]);
  satirlar.push(['Köprü izin fırsatı', blok.enYakinKopru2]);
  // Gelecek yıl bilgisi (çakışma/özet için)
  if (YARIM_SET.has(gunEkle(bas, -1)) && !arefe) {
    satirlar.push(['Ek not', 'Önceki gün yarım gün tatil mevcut']);
  }
  return {
    ana: `${blok.kesintisizGun} gün`,
    etiket: `${yil} ${etiketAd} kesintisiz tatili`,
    not: `${tarihTr(blok.kesintisizBas)} – ${tarihTr(blok.kesintisizBit)} · İşe dönüş: ${tarihTr(blok.iseDonus)} (${gunAdi(blok.iseDonus)})`,
    satirlar,
  };
}

export const KAMU_EGITIM_TATIL_HESAPLARI: EkHesapTanim[] = [
  {
    id: 'ags-puan',
    yol: '/ags-puan-hesaplama/',
    baslik: 'MEB-AGS ve ÖABT Puan Hesaplama',
    kisa: 'AGS puan hesaplama',
    aciklama: 'ÖSYM 2026-MEB-AGS ağırlıkları (Sözel %20, Sayısal %20, Tarih %15, Coğrafya %10, Eğitim %25, Mevzuat %10) ile tahmini P1 ve ÖABT P2 puanını hesaplar.',
    yontem: '4 yanlış 1 doğruyu götürür. Her test 2026-MEB-AGS ortalama/SS ile SP = 50 + 10×(net−ort)/SS biçiminde standart puana çevrilir ve 100 üzerinden ölçeklenir.',
    ornek: 'Netlerin test soru sayısına orantılı dağılımında 40 net yaklaşık 71,2, 50 net yaklaşık 78,4 MEB-AGS-P1 puanı verir.',
    sinir: 'ÖSYM ağırlıklı puanın S ve B değerlerini yayımlamadığı için sonuç tahminidir (±3 puan). Kesin puan ÖSYM sonuç belgesidir.',
    dayanak: 'ÖSYM 2026-MEB-AGS Başvuru Kılavuzu §3.10',
    kaynakUrl: 'https://www.osym.gov.tr/',
    kaynakEtiket: 'ÖSYM',
    category: 'kaynak',
    hedefAnahtarlar: ['ags puan hesaplama 2026', 'meb ags p1 p2', 'öabt puan hesaplama'],
    keywords: 'ags puan hesaplama 2026, meb akademi giriş sınavı, p1 p2 öabt net',
    alanlar: [
      numAlan('sozel', 'Sözel Yetenek neti (15 soru · %20)', '10,5'),
      numAlan('sayisal', 'Sayısal Yetenek neti (15 soru · %20)', '5,25'),
      numAlan('tarih', 'Tarih neti (6 soru · %15)', '3,75'),
      numAlan('cog', 'Türkiye Coğrafyası neti (6 soru · %10)', '2,75'),
      numAlan('egitim', 'Eğitimin Temelleri ve Millî Eğitim neti (30 soru · %25)', '17,5'),
      numAlan('mevzuat', 'Mevzuat neti (8 soru · %10)', '3,5'),
      numAlan('oabt', 'ÖABT neti (50 soru — yalnız P2 için, boş bırakılabilir)', '', undefined, true),
    ],
    hesapla(v) {
      const testler = [
        ['Sözel Yetenek', aralikOku(v.sozel, -3.75, 15, 'Sözel', 0), 8.3, 3.2, 0.20],
        ['Sayısal Yetenek', aralikOku(v.sayisal, -3.75, 15, 'Sayısal', 0), 3.4, 3.9, 0.20],
        ['Tarih', aralikOku(v.tarih, -1.5, 6, 'Tarih', 0), 2.7, 2.1, 0.15],
        ['Coğrafya', aralikOku(v.cog, -1.5, 6, 'Coğrafya', 0), 2.2, 1.7, 0.10],
        ['Eğitimin Temelleri', aralikOku(v.egitim, -7.5, 30, 'Eğitim', 0), 11.2, 6.3, 0.25],
        ['Mevzuat', aralikOku(v.mevzuat, -2, 8, 'Mevzuat', 0), 2.5, 2.4, 0.10],
      ] as const;
      let ap1 = 0;
      const satirlar: [string, string][] = [];
      for (const [ad, net, ort, ss, w] of testler) {
        const sp = 50 + 10 * ((net - ort) / ss);
        ap1 += sp * w;
        satirlar.push([`${ad} (SP ${sayi(sp, 2)})`, `${sayi(net, 2)} net`]);
      }
      const olcek = (ap: number) => Math.max(0, Math.min(100, 70 + 30 * ((2 * (ap - 50) - 7.601) / (2 * (78.79 - 50) - 7.601))));
      const p1 = r2(olcek(ap1));
      satirlar.push(['MEB-AGS-P1 (tahmini)', sayi(p1, 2)]);
      if ((v.oabt ?? '').trim() !== '') {
        const oabtNet = aralikOku(v.oabt, -12.5, 50, 'ÖABT', 0);
        const oabtSp = 50 + 10 * ((oabtNet - 26.5) / 7.1);
        const ap2 = ap1 * 0.5 + oabtSp * 0.5;
        const p2 = r2(olcek(ap2));
        satirlar.push([`ÖABT (SP ${sayi(oabtSp, 2)})`, `${sayi(oabtNet, 2)} net`]);
        satirlar.push(['MEB-AGS-P2 (tahmini)', sayi(p2, 2)]);
        return { ana: `${sayi(p2, 2)} puan`, etiket: 'Tahmini MEB-AGS-P2 puanı', not: `P1 puanı: ${sayi(p1, 2)} (±3 puan yaklaşık)`, satirlar };
      }
      return { ana: `${sayi(p1, 2)} puan`, etiket: 'Tahmini MEB-AGS-P1 puanı', not: `Ağırlıklı ara puan (AP): ${sayi(ap1, 3)} (±3 puan yaklaşık)`, satirlar };
    },
  },
  {
    id: 'lgs-net',
    yol: '/lgs-net-hesaplama/',
    baslik: 'LGS Net ve Tahmini Puan Hesaplama',
    kisa: 'LGS net hesaplama',
    aciklama: 'MEB LGS kurallarına göre (3 yanlış 1 doğruyu götürür; Türkçe, Matematik, Fen katsayı 4, diğerleri 1) netleri ve tahmini 200–500 puanı hesaplar.',
    yontem: 'Net = Doğru − Yanlış ÷ 3. Katsayılı net = 4×(Türkçe+Matematik+Fen) + İnkılap + Din + Yabancı Dil (en fazla 270). Tahmini puan 200–500 ölçeğine yaklaşık dönüştürülür.',
    ornek: '57,67 toplam net ve 162,67 katsayılı net yaklaşık 380–385 LGS puanı verir.',
    sinir: 'MEB ortalama ve standart sapmaları her sınav sonrası değiştiğinden resmî sonuç belgesi yerine geçmez.',
    dayanak: 'MEB ÖDSGM Merkezî Sınav Raporu',
    kaynakUrl: 'https://www.meb.gov.tr/',
    kaynakEtiket: 'MEB',
    category: 'kaynak',
    hedefAnahtarlar: ['lgs net hesaplama', 'lgs puan hesaplama 2026', '3 yanlış 1 doğru'],
    keywords: 'lgs puan hesaplama 2026, lgs net hesaplama, katsayılı net, meb lgs',
    alanlar: [
      numAlan('trD', 'Türkçe Doğru (20 soru)', '15'), numAlan('trY', 'Türkçe Yanlış', '3'),
      numAlan('matD', 'Matematik Doğru (20 soru)', '10'), numAlan('matY', 'Matematik Yanlış', '6'),
      numAlan('fenD', 'Fen Bilimleri Doğru (20 soru)', '14'), numAlan('fenY', 'Fen Bilimleri Yanlış', '3'),
      numAlan('inkD', 'İnkılap Tarihi Doğru (10 soru)', '8'), numAlan('inkY', 'İnkılap Tarihi Yanlış', '1'),
      numAlan('dinD', 'Din Kültürü Doğru (10 soru)', '9'), numAlan('dinY', 'Din Kültürü Yanlış', '1'),
      numAlan('dilD', 'Yabancı Dil Doğru (10 soru)', '7'), numAlan('dilY', 'Yabancı Dil Yanlış', '2'),
    ],
    hesapla(v) {
      const ders = (ad: string, dKey: string, yKey: string, max: number, k: number) => {
        const d = tamSayiOku(v[dKey], 0, max, `${ad} doğru`);
        const y = tamSayiOku(v[yKey], 0, max - d, `${ad} yanlış`);
        const net = r2(d - y / 3);
        return { ad, d, y, net, k, kn: r2(net * k), max };
      };
      const liste = [
        ders('Türkçe', 'trD', 'trY', 20, 4),
        ders('Matematik', 'matD', 'matY', 20, 4),
        ders('Fen Bilimleri', 'fenD', 'fenY', 20, 4),
        ders('İnkılap Tarihi', 'inkD', 'inkY', 10, 1),
        ders('Din Kültürü', 'dinD', 'dinY', 10, 1),
        ders('Yabancı Dil', 'dilD', 'dilY', 10, 1),
      ];
      const toplamNet = r2(liste.reduce((s, x) => s + x.net, 0));
      const katsayili = r2(liste.reduce((s, x) => s + x.kn, 0));
      const puan = r2(Math.max(100, Math.min(500, 200 + 300 * (katsayili / 270))));
      return {
        ana: `${sayi(puan, 2)} puan`,
        etiket: 'Tahmini LGS puanı (200–500)',
        not: `Toplam ${sayi(toplamNet, 2)} net · Katsayılı net: ${sayi(katsayili, 2)} / 270`,
        satirlar: [
          ...liste.map(x => [`${x.ad} (${x.d}D / ${x.y}Y · ×${x.k})`, `${sayi(x.net, 2)} net (${sayi(x.kn, 2)})`] as [string, string]),
          ['Toplam ham net', sayi(toplamNet, 2)],
          ['Katsayılı net', `${sayi(katsayili, 2)} / 270`],
        ],
      };
    },
  },
  {
    id: 'yks-puan',
    yol: '/yks-puan-hesaplama/',
    baslik: 'YKS Puan Hesaplama (TYT, SAY, EA, SÖZ, DİL)',
    kisa: 'YKS puan hesaplama',
    aciklama: 'TYT, AYT ve YDT netleri ile diploma notundan (OBP × 0,6 veya kırık 0,3) ham ve yerleştirme puanlarını (SAY, EA, SÖZ, DİL) hesaplar.',
    yontem: '4 yanlış 1 doğruyu götürür. TYT’de Türkçe veya Temel Mat’tan en az 0,5 net kapısı uygulanır. Ham puan 100–500 aralığında hesaplanır ve diploma katkısı (OBP = 5×diploma, katsayı 0,12 = 0,6×diploma) eklenir.',
    ornek: 'Diploma notu 75 olduğunda normal yerleştirmede +45,00 puan katkı eklenir.',
    sinir: 'Test standart sapmaları her yıl değiştiğinden tahmini sonuç üretir; resmî yerleştirme puanı ÖSYM tarafından açıklanır.',
    dayanak: 'ÖSYM YKS Kılavuzu',
    kaynakUrl: 'https://www.osym.gov.tr/',
    kaynakEtiket: 'ÖSYM YKS',
    category: 'kaynak',
    hedefAnahtarlar: ['yks puan hesaplama 2026', 'tyt ayt yerleştirme puanı', 'obp kırılma hesabı'],
    keywords: 'yks puan hesaplama 2026, tyt say ea söz dil hesaplama, obp katkısı',
    alanlar: [
      numAlan('tytTr', 'TYT Türkçe neti (40)', '30'),
      numAlan('tytSos', 'TYT Sosyal neti (20)', '14'),
      numAlan('tytMat', 'TYT Temel Matematik neti (40)', '25'),
      numAlan('tytFen', 'TYT Fen neti (20)', '12'),
      numAlan('aytMat', 'AYT Matematik neti (40)', '22'),
      numAlan('aytFen', 'AYT Fen toplam neti (40: Fiz+Kim+Biy)', '20'),
      numAlan('aytEdb', 'AYT Edebiyat-Sosyal-1 neti (40)', '0'),
      numAlan('aytSos2', 'AYT Sosyal-2 neti (40)', '0'),
      numAlan('ydt', 'YDT Yabancı Dil neti (80)', '0'),
      numAlan('diploma', 'Diploma notu (50–100)', '80'),
      secAlan('kirik', 'Önceki yıl yerleşme durumu', [['0', 'Yerleşmedim (0,60 × diploma)'], ['1', 'Yerleştim (kırık OBP: 0,30 × diploma)']]),
    ],
    hesapla(v) {
      const tr = aralikOku(v.tytTr, -10, 40, 'TYT Türkçe', 0);
      const sos = aralikOku(v.tytSos, -5, 20, 'TYT Sosyal', 0);
      const mat = aralikOku(v.tytMat, -10, 40, 'TYT Mat', 0);
      const fen = aralikOku(v.tytFen, -5, 20, 'TYT Fen', 0);
      const aMat = aralikOku(v.aytMat, -10, 40, 'AYT Mat', 0);
      const aFen = aralikOku(v.aytFen, -10, 40, 'AYT Fen', 0);
      const aEdb = aralikOku(v.aytEdb, -10, 40, 'AYT Edb-Sos1', 0);
      const aSos2 = aralikOku(v.aytSos2, -10, 40, 'AYT Sos2', 0);
      const ydt = aralikOku(v.ydt, -20, 80, 'YDT', 0);
      const dip = aralikOku(v.diploma, 50, 100, 'Diploma notu', 80);
      const obpKatki = r2(dip * (v.kirik === '1' ? 0.3 : 0.6));
      const sinirla = (p: number) => r2(Math.max(100, Math.min(500, p)));
      const tytKapi = tr >= 0.5 || mat >= 0.5;
      const tytHam = tytKapi ? sinirla(100 + tr * 3.3 + sos * 3.4 + mat * 3.3 + fen * 3.4) : 0;
      const tytBilesen = tytKapi ? (100 + tr * 1.32 + sos * 1.36 + mat * 1.32 + fen * 1.36) : 0;
      const sayHam = (tytKapi && (aMat >= 0.5 || aFen >= 0.5)) ? sinirla(tytBilesen + aMat * 3.0 + aFen * 3.0) : 0;
      const eaHam = (tytKapi && (aMat >= 0.5 || aEdb >= 0.5)) ? sinirla(tytBilesen + aMat * 3.0 + aEdb * 3.0) : 0;
      const sozHam = (tytKapi && (aEdb >= 0.5 || aSos2 >= 0.5)) ? sinirla(tytBilesen + aEdb * 3.0 + aSos2 * 3.0) : 0;
      const dilHam = (tytKapi && ydt >= 0.5) ? sinirla(tytBilesen + ydt * 3.0) : 0;
      const y = (h: number) => h > 0 ? r2(h + obpKatki) : 0;
      return {
        ana: tytKapi ? `${sayi(y(tytHam), 2)} TYT` : 'Kapı şartı sağlanmadı',
        etiket: 'Tahmini YKS yerleştirme puanı',
        not: `OBP katkısı: +${sayi(obpKatki, 2)} · Ham TYT: ${sayi(tytHam, 2)}`,
        satirlar: [
          ['TYT (Ham / Yerleştirme)', `${sayi(tytHam, 2)} / ${sayi(y(tytHam), 2)}`],
          ['SAY (Ham / Yerleştirme)', sayHam > 0 ? `${sayi(sayHam, 2)} / ${sayi(y(sayHam), 2)}` : '—'],
          ['EA (Ham / Yerleştirme)', eaHam > 0 ? `${sayi(eaHam, 2)} / ${sayi(y(eaHam), 2)}` : '—'],
          ['SÖZ (Ham / Yerleştirme)', sozHam > 0 ? `${sayi(sozHam, 2)} / ${sayi(y(sozHam), 2)}` : '—'],
          ['DİL (Ham / Yerleştirme)', dilHam > 0 ? `${sayi(dilHam, 2)} / ${sayi(y(dilHam), 2)}` : '—'],
        ],
      };
    },
  },
  {
    id: 'ydus-puan',
    yol: '/ydus-puan-hesaplama/',
    baslik: 'YDUS Puan Hesaplama (Yan Dal Uzmanlık)',
    kisa: 'YDUS puan hesaplama',
    aciklama: 'ÖSYM 2026-YDUS kılavuzuna göre 60 sorulu sınavda net, iptal soru düzeltmesi, %5 puan kesintisi ve 45 baraj kontrolünü kesin olarak hesaplar.',
    yontem: 'Net = Doğru − Yanlış ÷ 4. YDUS puanı = (Net ÷ geçerli soru) × 100. Uzmanlığa devam edenler veya istifa/yerleşip başlamama sonrası ilk sınavda %5 kesinti uygulanır. Baraj 45 puandır.',
    ornek: '38 doğru ve 10 yanlış = 35,5 net; 35,5 ÷ 60 × 100 = 59,167 puan (barajı geçer).',
    sinir: 'Çoktan seçmeli ana dallar içindir; açık uçlu yazılı sınav yapılan dallarda puanlama ayrıdır.',
    dayanak: 'ÖSYM 2026-YDUS Başvuru Kılavuzu §4.2, §4.5, §4.7',
    kaynakUrl: 'https://www.osym.gov.tr/',
    kaynakEtiket: 'ÖSYM YDUS',
    category: 'kaynak',
    hedefAnahtarlar: ['ydus puan hesaplama', 'ydus 45 barajı', 'ydus %5 kesinti'],
    keywords: 'ydus puan hesaplama 2026, yan dal uzmanlık puanı, 27 net 45 baraj',
    alanlar: [
      numAlan('dogru', 'Doğru sayısı (60 soru)', '38'),
      numAlan('yanlis', 'Yanlış sayısı', '10'),
      numAlan('iptal', 'İptal edilen soru sayısı (varsa)', '0'),
      secAlan('kesinti', '%5 puan kesintisi durumu', [
        ['0', 'Kesinti yok'],
        ['1', 'Uzmanlık eğitimine devam / istifa / başlamama (-%5)'],
      ]),
    ],
    hesapla(v) {
      const iptal = tamSayiOku(v.iptal, 0, 59, 'İptal sayısı');
      const gecerli = 60 - iptal;
      const d = tamSayiOku(v.dogru, 0, gecerli, 'Doğru sayısı');
      const y = tamSayiOku(v.yanlis, 0, gecerli - d, 'Yanlış sayısı');
      const net = r2(d - y / 4);
      const r3 = (n: number) => Math.round((n + Number.EPSILON) * 1000) / 1000;
      const ham = r3((net / gecerli) * 100);
      const nihai = v.kesinti === '1' ? r3(ham * 0.95) : ham;
      const gecti = nihai >= 45;
      return {
        ana: `${sayi(nihai, 3)} puan`,
        etiket: gecti ? 'YDUS puanı · 45 barajını geçiyor' : 'YDUS puanı · 45 barajı altında',
        not: `Net: ${sayi(net, 2)} / ${gecerli}${v.kesinti === '1' ? ' (%5 kesinti uygulandı)' : ''}`,
        satirlar: [
          ['Geçerli soru sayısı', String(gecerli)],
          ['Net (D − Y÷4)', sayi(net, 2)],
          ['Ham YDUS puanı', sayi(ham, 3)],
          ['%5 kesinti sonrası puan', sayi(nihai, 3)],
          ['Baraj sonucu (45,00)', gecti ? 'Geçti' : 'Kaldı'],
        ],
      };
    },
  },
  {
    id: 'akademik-tesvik',
    yol: '/akademik-tesvik-hesaplama/',
    baslik: 'Akademik Teşvik Ödeneği Hesaplama',
    kisa: 'Akademik teşvik',
    aciklama: 'Akademik Teşvik Ödeneği Yönetmeliği uyarınca unvan oranı (Prof %100 – Öğr. Gör. %70) ve toplam puana (30–100) göre 2026 aylık brüt/net teşvik ödemesini hesaplar.',
    yontem: `Teşvik = En yüksek Devlet memuru aylığı (${SABIT_2026.maasGosterge.toLocaleString('tr-TR')} × katsayı = ${tl(r2(SABIT_2026.enYuksekMemur))}) × Unvan oranı × (Toplam puan ÷ 100). Eşik 30, üst sınır 100 puandır; yalnız damga vergisi kesilir.`,
    ornek: 'Doçent (%90) ve 52 puanla aylık yaklaşık 4.245,94 TL (baz tutar hesabı) — güncel brüt katsayısıyla net tutar gösterilir.',
    sinir: 'Yönetmelikte ödeme tutarı ayrıca ilgili kadro derecesindeki gösterge/ek gösterge brütüyle bağlı olabilir; kesin bordro üniversite strateji daire başkanlığınca hesaplanır.',
    dayanak: 'Akademik Teşvik Ödeneği Yönetmeliği Tablo 4',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=201811834&MevzuatTur=3&MevzuatTertip=5',
    kaynakEtiket: 'Akademik Teşvik Yönetmeliği',
    category: 'maas',
    hedefAnahtarlar: ['akademik teşvik hesaplama', 'akademik teşvik 2026', 'puan kaç tl'],
    keywords: 'akademik teşvik 2026, profesör doçent teşvik ödeneği, 30 puan eşiği',
    alanlar: [
      secAlan('unvan', 'Akademik unvan', [
        ['100', 'Profesör (%100)'],
        ['90', 'Doçent (%90)'],
        ['80', 'Doktor öğretim üyesi (%80)'],
        ['70', 'Araştırma / öğretim görevlisi (%70)'],
      ], '90'),
      numAlan('puan', 'Toplam akademik teşvik puanı (30–100)', '52'),
    ],
    hesapla(v) {
      const oran = Number(v.unvan || '90') / 100;
      const hamPuan = aralikOku(v.puan, 0, 200, 'Puan', 52);
      if (hamPuan < 30) {
        return { ana: '0,00 TL', etiket: 'Akademik teşvik ödeneği', not: 'Ödenek için en az 30 puan gereklidir.' };
      }
      const puan = Math.min(100, hamPuan);
      const brut = r2(SABIT_2026.enYuksekMemur * oran * (puan / 100));
      const damga = r2(brut * SABIT_2026.damgaBinde / 1000);
      const net = r2(brut - damga);
      return {
        ana: tl(net),
        etiket: 'Aylık net akademik teşvik (9.500 baz)',
        not: `Yıllık (12 ay): ${tl(r2(net * 12))} · Kullanılan puan: ${sayi(puan, 2)}`,
        satirlar: [
          ['En yüksek memur göstergesi (9.500)', tl(SABIT_2026.enYuksekMemur)],
          ['Unvan oranı', yuzde(oran * 100, 0)],
          ['Teşvik puanı (tavan 100)', sayi(puan, 2)],
          ['Aylık brüt teşvik', tl(brut)],
          [`Damga vergisi (binde ${SABIT_2026.damgaBinde})`, `−${tl(damga)}`],
          ['Aylık net teşvik', tl(net)],
        ],
      };
    },
  },
  {
    id: 'asker-maasi',
    yol: '/asker-maasi-hesaplama/',
    baslik: 'Asker Maaşı Hesaplama (Subay, Astsubay, Uzman Erbaş)',
    kisa: 'Asker maaşı hesaplama',
    aciklama: '926 sayılı TSK Personel Kanunu ve 3269 sayılı Kanun kapsamında Tem–Ara 2026 katsayılarıyla rütbe bazlı tahmini brüt ve net asker maaşını hesaplar.',
    yontem: `Gösterge + Ek gösterge + Kıdem + Taban aylık + Hizmet tazminatı (% × ${SABIT_2026.maasGosterge.toLocaleString('tr-TR')}) + Ek ödeme (375 KHK ek m.9) + İlave (${SABIT_2026.seyyanenGosterge.toLocaleString('tr-TR')}) + Tayın (${SABIT_2026.tayinGosterge.toLocaleString('tr-TR')}) − SGK (%14) − OYAK (%10) − vergi tahminleri.`,
    ornek: 'Teğmen (8/1) için Tem–Ara 2026 brüt aylık kalemleri toplamı ve tahmini net maaş dökümü gösterilir.',
    sinir: 'Yan ödeme puanı, görev/uçuş/terör tazminatı (375 KHK m.28) ve aile yardımı kuruma/birliğe göre değişir; bu araç referans bordro tahmini üretir.',
    dayanak: '926 s. TSK Personel Kanunu · 3269 s.K. · 375 KHK ek m.9',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=926&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '926 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['asker maaşı hesaplama 2026', 'subay astsubay maaşı', 'uzman çavuş maaşı'],
    keywords: 'asker maaşı 2026, teğmen yüzbaşı astsubay uzman çavuş maaş hesaplama',
    alanlar: [
      secAlan('rutbe', 'Rütbe (referans derece/kademe)', ASKER_RUTBE.map(([k, ad]) => [k, ad])),
      numAlan('hizmetYil', 'Hizmet yılı (kıdem aylığı)', '5'),
      numAlan('yanOdeme', 'Ek / görev / terör tazminatı (TL, isteğe bağlı)', '0', undefined, true),
    ],
    hesapla(v) {
      const r = ASKER_RUTBE.find(x => x[0] === v.rutbe) ?? ASKER_RUTBE[0];
      const yil = tamSayiOku(v.hizmetYil, 0, 40, 'Hizmet yılı');
      const ekTaz = aralikOku(v.yanOdeme, 0, 300_000, 'Ek tazminat', 0);
      const k = SABIT_2026.aylikKatsayi;
      const gosterge = r2(r[2] * k);
      const ekGosterge = r2(r[3] * k);
      const kidem = r2(Math.min(yil, 25) * SABIT_2026.kidemGosterge * k);
      const taban = r2(SABIT_2026.tabanGosterge * SABIT_2026.tabanKatsayi);
      const hizmetTazm = r2(SABIT_2026.enYuksekMemur * (r[4] / 100));
      const ekOdeme = r2(SABIT_2026.enYuksekMemur * (r[5] / 100));
      const seyyanen = r2(SABIT_2026.seyyanenGosterge * k);
      const tayin = r2(SABIT_2026.tayinGosterge * k);
      const toplamBrut = r2(gosterge + ekGosterge + kidem + taban + hizmetTazm + ekOdeme + seyyanen + tayin + ekTaz);
      const sgkMatrah = gosterge + ekGosterge + kidem + taban + hizmetTazm;
      const sgk = r2(sgkMatrah * 0.14);
      const oyak = r2((gosterge + ekGosterge + taban) * 0.10);
      const damga = Math.max(0, r2(toplamBrut * SABIT_2026.damgaBinde / 1000 - SABIT_2026.damgaIstisna));
      const net = r2(toplamBrut - sgk - oyak - damga);
      return {
        ana: tl(net),
        etiket: `${r[1]} · tahmini net (GV öncesi)`,
        not: `Brüt kalemler toplamı: ${tl(toplamBrut)} (yan ödeme puanı ve GV dilimi hariç referans)`,
        satirlar: [
          ['Gösterge + Ek gösterge aylığı', tl(r2(gosterge + ekGosterge))],
          ['Kıdem aylığı', tl(kidem)],
          ['Taban aylık (1.000)', tl(taban)],
          [`Hizmet tazminatı (${yuzde(r[4], 0)})`, tl(hizmetTazm)],
          [`Ek ödeme 375 KHK (${yuzde(r[5], 0)})`, tl(ekOdeme)],
          [`İlave (seyyanen) ödeme (${SABIT_2026.seyyanenGosterge.toLocaleString('tr-TR')})`, tl(seyyanen)],
          [`Tayın bedeli (${SABIT_2026.tayinGosterge.toLocaleString('tr-TR')})`, tl(tayin)],
          ['SGK (%14) + OYAK (%10) + Damga', `−${tl(r2(sgk + oyak + damga))}`],
        ],
      };
    },
  },
  {
    id: 'er-harcligi',
    yol: '/er-harcligi-hesaplama/',
    baslik: 'Er, Onbaşı ve Çavuş Harçlığı Hesaplama',
    kisa: 'Er harçlığı',
    aciklama: '257 sayılı Kanun m.2 ve 7179 sayılı Kanun m.5/3 uyarınca Tem–Ara 2026 er, onbaşı, çavuş, yedek subay/astsubay okulu harçlıklarını (vergisiz, haczedilemez) hesaplar.',
    yontem: 'Harçlık = Gösterge × katsayı (er 910, onbaşı 1.040, çavuş 1.172; küsurat liraya tamamlanır). Kalkınmada öncelikli yörede 2 katı; 6 ay devam edenlerde net asgari ücretten az olamaz.',
    ornek: 'Tem–Ara 2026: er 1.434,00 TL, onbaşı 1.639,00 TL, çavuş 1.847,00 TL; yedek subay okulu 5.143,00 TL.',
    sinir: 'MSÜ harp okulu öğrencilerinin harçlıkları ayrı belirlenir. 257 s.K. m.10 uyarınca kesinti ve haciz uygulanmaz.',
    dayanak: '257 s.K. m.2, m.10 · 7179 s.K. m.5/3 · 926 s.K. m.143',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=257&MevzuatTur=1&MevzuatTertip=4',
    kaynakEtiket: '257 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['er harçlığı 2026', 'onbaşı çavuş harçlığı', 'yedek subay okulu harçlık'],
    keywords: 'er harçlığı 2026, 1434 tl er harçlığı, yedek subay okulu harçlığı, 7179 m.5',
    alanlar: [
      secAlan('rutbe', 'Rütbe / okul', [
        ['er', 'Er (910 gösterge)'],
        ['onbasi', 'Onbaşı (1.040 gösterge)'],
        ['cavus', 'Çavuş (1.172 gösterge)'],
        ['ys', 'Yedek subay okulu öğrencisi (6.528 × %50)'],
        ['yas', 'Yedek astsubay okulu öğrencisi (2.680 × %80)'],
      ]),
      secAlan('ek', 'Özel durum', [
        ['normal', 'İlk 6 ay · normal birlik'],
        ['koy', 'İlk 6 ay · kalkınmada öncelikli yöre (2 kat)'],
        ['devam', '6 ay daha devam (7179 m.5/3)'],
      ]),
    ],
    hesapla(v) {
      const k = SABIT_2026.aylikKatsayi;
      if (v.rutbe === 'ys') {
        const t = Math.ceil(6528 * k * 0.5);
        return { ana: tl(t), etiket: 'Yedek subay okulu aylık harçlığı', not: '6.528 gösterge × katsayı × %50 (kesintisiz)', satirlar: [['Tutar', tl(t)]] };
      }
      if (v.rutbe === 'yas') {
        const t = Math.ceil(2680 * k * 0.8);
        return { ana: tl(t), etiket: 'Yedek astsubay okulu aylık harçlığı', not: '2.680 gösterge × katsayı × %80 (kesintisiz)', satirlar: [['Tutar', tl(t)]] };
      }
      const g = v.rutbe === 'onbasi' ? 1040 : v.rutbe === 'cavus' ? 1172 : 910;
      const dG = v.rutbe === 'onbasi' ? 16500 : v.rutbe === 'cavus' ? 17500 : 15500;
      let tutar = Math.ceil(g * k);
      if (v.ek === 'koy') tutar *= 2;
      if (v.ek === 'devam') tutar = Math.max(Math.ceil(dG * k), Math.ceil(SABIT_2026.asgariNet));
      return {
        ana: tl(tutar),
        etiket: 'Aylık net er/erbaş harçlığı',
        not: 'Vergisiz ve haczedilemez (257 s.K. m.10)',
        satirlar: [
          ['Normal aylık harçlık', tl(Math.ceil(g * k))],
          ['Kalkınmada öncelikli yöre (2×)', tl(Math.ceil(g * k) * 2)],
          ['6 ay devam (min net asgari ücret)', tl(Math.max(Math.ceil(dG * k), Math.ceil(SABIT_2026.asgariNet)))],
        ],
      };
    },
  },
  {
    id: 'sozlesmeli-er-maasi',
    yol: '/sozlesmeli-er-maasi-hesaplama/',
    baslik: 'Sözleşmeli Er Maaşı ve Ayrılış İkramiyesi Hesaplama',
    kisa: 'Sözleşmeli er maaşı',
    aciklama: '6191 sayılı Kanun m.7 uyarınca hizmet yılına, komando/amfibi/sınır artırımına göre Tem–Ara 2026 sözleşmeli er brüt, tahmini net ücretini ve ayrılış ikramiyesini hesaplar.',
    yontem: 'Brüt = 15.330 × memur aylık katsayısı × hizmet oranı (1. yıl 1,90 → 7. yıl 2,20) × görev çarpanı. Gelir vergisinden muaftır; damga ve SGK payı kesilir.',
    ornek: 'Tem–Ara 2026 normal birlikte 1. yıl brüt 45.889,94 TL (ikramiye 202.157 TL), 7. yıl brüt 53.135,72 TL (ikramiye 2.001.043 TL).',
    sinir: 'SGK payı rütbenin emsal uzman erbaş prime esas kazancına göre değiştiğinden net tutar yaklaşık hesaptır.',
    dayanak: '6191 s. Sözleşmeli Erbaş ve Er Kanunu m.7',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6191&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '6191 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['sözleşmeli er maaşı 2026', 'sözleşmeli er ikramiyesi', 'komando er maaşı'],
    keywords: 'sözleşmeli er maaşı 2026, 6191 kanun ücret ikramiye, komando +%8',
    alanlar: [
      secAlan('yil', 'Hizmet yılı', Object.entries(SOZ_ER_YIL).map(([k, x]) => [k, x.ad]), '1'),
      secAlan('yer', 'Görev yeri artırımı', [
        ['1', 'Diğer birlikler'],
        ['1.08', 'Komando birlikleri (+%8)'],
        ['1.05', 'Amfibi Deniz Piyade (+%5)'],
        ['1.03', 'Sınır, gemi, yüzer birlik (+%3)'],
      ]),
    ],
    hesapla(v) {
      const y = SOZ_ER_YIL[v.yil] ?? SOZ_ER_YIL['1'];
      const carpan = Number(v.yer || '1');
      const taban = 15330 * SABIT_2026.aylikKatsayi;
      const brut = r2(taban * y.oran * carpan);
      const damga = Math.max(0, r2(brut * SABIT_2026.damgaBinde / 1000 - SABIT_2026.damgaIstisna));
      const tahminiSgk = 5708.92; // Temmuz-Aralık 2026 emsal uzman onbaşı SGK+GSS referansı
      const net = r2(brut - damga - tahminiSgk);
      const ikramiyeBrut = r2(taban * y.ikramiyeKat);
      const ikramiyeNet = r2(ikramiyeBrut * (1 - SABIT_2026.damgaBinde / 1000));
      return {
        ana: tl(net),
        etiket: `${y.ad} · tahmini net maaş`,
        not: `Brüt: ${tl(brut)} · Ayrılış ikramiyesi (net): ${tl(ikramiyeNet)}`,
        satirlar: [
          ['Hizmet yılı oranı', sayi(y.oran, 2)],
          ['Görev çarpanı', `×${sayi(carpan, 2)}`],
          ['Brüt aylık ücret', tl(brut)],
          ['Damga vergisi (istisna sonrası)', `−${tl(damga)}`],
          ['Tahmini SGK+GSS (emsal)', `−${tl(tahminiSgk)}`],
          ['Tahmini net maaş', tl(net)],
          ['Ayrılış ikramiyesi (net)', y.ikramiyeKat > 0 ? tl(ikramiyeNet) : 'Adaylıkta ödenmez'],
        ],
      };
    },
  },
  {
    id: 'ayliksiz-izin-terfi',
    yol: '/ayliksiz-izin-terfi-hesaplama/',
    baslik: 'Aylıksız İzin ve Kademe Terfi Hesaplama',
    kisa: 'Aylıksız izin / terfi',
    aciklama: '657 sayılı Kanun m.64, m.83 ve m.108 uyarınca aylıksız iznin bir sonraki kademe terfi tarihine ve 8 yıllık disiplinsizlik kademesine etkisini hesaplar.',
    yontem: 'Doğum sonrası aylıksız izin (108/B) ve muvazzaf askerlik terfide sayılır (öteleme = 0). Diğer aylıksız izinlerde terfi ve 8 yıllık süre izin günü kadar ileri ötelenir.',
    ornek: '182 günlük diğer aylıksız izinde sonraki kademe terfi tarihi 182 gün ileri kayar.',
    sinir: 'Aylıksız izin emeklilik hizmetine kendiliğinden eklenmez; 5510 m.41’e göre borçlanılabilir.',
    dayanak: '657 sayılı DMK m.64, m.83, m.108',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '657 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['aylıksız izin terfi hesaplama', 'kademe terfi öteleme', '657 madde 108'],
    keywords: 'aylıksız izin terfi, 657 madde 64 108, kademe ilerlemesi öteleme',
    alanlar: [
      secAlan('tur', 'Aylıksız izin türü', [
        ['diger', 'Diğer aylıksız izin (sağlık, eş, 5 yıl vb.)'],
        ['dogum', 'Doğum sonrası aylıksız izin (108/B)'],
        ['askerlik', 'Muvazzaf askerlik (m.83)'],
      ]),
      tarihAlan('bas', 'İzin başlangıç tarihi', '2026-01-01'),
      tarihAlan('bit', 'İzin bitiş tarihi (son gün)', '2026-07-01'),
      tarihAlan('terfi', 'Mevcut sonraki terfi tarihi', '2027-01-15'),
    ],
    hesapla(v) {
      isoTarihDogrula(v.bas);
      isoTarihDogrula(v.bit);
      isoTarihDogrula(v.terfi);
      if (v.bit < v.bas) throw new RangeError('Bitiş tarihi başlangıçtan önce olamaz.');
      const gun = gunFarki(v.bas, v.bit) + 1;
      const sayilir = v.tur !== 'diger';
      const yeniTerfi = sayilir ? v.terfi : gunEkle(v.terfi, gun);
      return {
        ana: tarihTr(yeniTerfi),
        etiket: 'Yeni kademe terfi tarihi',
        not: sayilir ? 'Bu izin türü terfide sayılır (öteleme yok)' : `Terfi ${gun} gün ileri ötelenir (${gunAdi(yeniTerfi)})`,
        satirlar: [
          ['Aylıksız izin süresi', `${gun} gün`],
          ['Kademe/dereceye etkisi', sayilir ? 'Sayılır (0 gün kayma)' : `Sayılmaz (+${gun} gün kayma)`],
          ['8 yıl disiplinsizlik kademesi', sayilir ? 'Korunur' : `${gun} gün ötelenir`],
          ['Emeklilik hizmeti', '5510 m.41 ile borçlanılabilir'],
        ],
      };
    },
  },
  {
    id: 'nobet-ucreti',
    yol: '/nobet-ucreti-hesaplama/',
    baslik: 'Sağlık Personeli Nöbet Ücreti Hesaplama',
    kisa: 'Nöbet ücreti',
    aciklama: '657 sayılı Kanun ek m.33 uyarınca Tem–Ara 2026 normal, acil/yoğun bakım/112 (+%50) ve icap nöbeti (%40) saat ve toplam ücretlerini hesaplar.',
    yontem: `Saat ücreti = unvan göstergesi × memur aylık katsayısı (${SABIT_2026.katsayiFmt}). Acil/yoğun bakım/112 × 1,5; icap × 0,4. Yalnız binde ${SABIT_2026.damgaBindeFmt} damga vergisi kesilir.`,
    ornek: 'Hemşire/ebe (90 gösterge) için 24 saatlik normal nöbet brüt 3.403,11 TL, net 3.377,28 TL’dir.',
    sinir: 'AYM 8/9/2026 kararıyla 6 saat kesintisiz şartı ve 26/11/2025 kararıyla aylık üst sınır iptal edilmiştir. İzinle karşılanan nöbet için ücret ödenmez.',
    dayanak: '657 sayılı DMK ek m.33 · AYM E.2026/129',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=657&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '657 sayılı DMK ek m.33',
    category: 'maas',
    hedefAnahtarlar: ['nöbet ücreti hesaplama 2026', 'doktor hemşire nöbet saati', 'icap nöbeti ücreti'],
    keywords: 'nöbet ücreti 2026, hemşire 24 saat nöbet 3377, acil +%50 icap %40',
    alanlar: [
      secAlan('unvan', 'Unvan (657 ek m.33 göstergesi)', [
        ['150', 'Uzman tabip, başasistan, eğitim görevlisi (150)'],
        ['135', 'Tabip, doktoralı personel (135)'],
        ['120', 'Diş tabibi, eczacı (120)'],
        ['90', 'Hemşire, ebe, yükseköğrenimli sağlık (90)'],
        ['75', 'Lise dengi sağlık personeli (75)'],
        ['55', 'Diğer personel (55)'],
      ], '90'),
      numAlan('normalSaat', 'Normal nöbet saati', '24'),
      numAlan('acilSaat', 'Acil / yoğun bakım / 112 saati (+%50)', '0'),
      numAlan('icapSaat', 'İcap nöbeti saati (%40)', '0'),
    ],
    hesapla(v) {
      const g = Number(v.unvan || '90');
      const nSaat = aralikOku(v.normalSaat, 0, 500, 'Normal saat', 0);
      const aSaat = aralikOku(v.acilSaat, 0, 500, 'Acil saat', 0);
      const iSaat = aralikOku(v.icapSaat, 0, 500, 'İcap saat', 0);
      const saatBrut = g * SABIT_2026.aylikKatsayi;
      const nBrut = r2(saatBrut * nSaat);
      const aBrut = r2(saatBrut * 1.5 * aSaat);
      const iBrut = r2(saatBrut * 0.4 * iSaat);
      const brut = r2(nBrut + aBrut + iBrut);
      const damga = r2(brut * SABIT_2026.damgaBinde / 1000);
      const net = r2(brut - damga);
      return {
        ana: tl(net),
        etiket: 'Toplam net nöbet ücreti',
        not: `Brüt: ${tl(brut)} · Saatlik normal: ${tl(r2(saatBrut))}`,
        satirlar: [
          ['Normal nöbet saat ücreti', tl(r2(saatBrut))],
          [`Normal (${sayi(nSaat)} sa)`, tl(nBrut)],
          [`Acil / yoğun bakım / 112 (${sayi(aSaat)} sa × 1,5)`, tl(aBrut)],
          [`İcap (${sayi(iSaat)} sa × 0,4)`, tl(iBrut)],
          [`Damga vergisi (binde ${SABIT_2026.damgaBinde})`, `−${tl(damga)}`],
        ],
      };
    },
  },
  {
    id: 'ogretmen-hizmet-puani',
    yol: '/ogretmen-hizmet-puani-hesaplama/',
    baslik: 'Öğretmen Hizmet Puanı Hesaplama',
    kisa: 'Öğretmen hizmet puanı',
    aciklama: 'MEB Öğretmen Atama ve Yer Değiştirme Yönetmeliği (RG 9/1/2026) hizmet bölgesi ve hizmet alanı (1–6) katsayılarıyla toplam görev hizmet puanını hesaplar.',
    yontem: 'Yıllık hizmet puanı bölge (1–3) ve hizmet alanına (1–6) göre belirlenir; çalışma günü oranında (gün ÷ 365 × yıllık puan) hesaplanır.',
    ornek: '3. bölge 6. hizmet alanında (30 puan/yıl) 2 yıl görev 60 puan kazandırır.',
    sinir: 'DYK, nöbet, pansiyon, yarışma ve geçiş hükümlerinden doğan ilave puanlar MEBBİS üzerinden ayrıca eklenir.',
    dayanak: 'MEB Öğretmen Atama ve Yer Değiştirme Yön. (RG 09.01.2026) m.21',
    kaynakUrl: 'https://www.mevzuat.gov.tr/',
    kaynakEtiket: 'Mevzuat.gov.tr',
    category: 'kaynak',
    hedefAnahtarlar: ['öğretmen hizmet puanı', 'hizmet alanı puan tablosu', 'meb hizmet puanı 2026'],
    keywords: 'öğretmen hizmet puanı 2026, hizmet bölgesi alanı puanı, mebbis',
    alanlar: [
      secAlan('bolge', 'Hizmet bölgesi', [['1', '1. Hizmet Bölgesi'], ['2', '2. Hizmet Bölgesi'], ['3', '3. Hizmet Bölgesi']]),
      secAlan('alan', 'Hizmet alanı', [['1', '1. alan'], ['2', '2. alan'], ['3', '3. alan'], ['4', '4. alan'], ['5', '5. alan'], ['6', '6. alan']], '4'),
      tarihAlan('bas', 'Göreve başlama tarihi', '2023-09-15'),
      tarihAlan('bit', 'Ayrılma / hesap tarihi', '2026-12-21'),
    ],
    hesapla(v) {
      isoTarihDogrula(v.bas);
      isoTarihDogrula(v.bit);
      if (v.bit < v.bas) throw new RangeError('Bitiş tarihi başlangıçtan önce olamaz.');
      // Standart 1-3 bölge × 1-6 alan yıllık referans puanları
      const tablo: Record<string, number[]> = {
        '1': [10, 11, 12, 14, 16, 18],
        '2': [12, 13, 14, 18, 20, 22],
        '3': [14, 16, 18, 22, 26, 30],
      };
      const yillik = (tablo[v.bolge] ?? tablo['1'])[Math.max(0, Math.min(5, Number(v.alan) - 1))];
      const gun = gunFarki(v.bas, v.bit);
      const puan = r2((gun / 365) * yillik);
      return {
        ana: `${sayi(puan, 2)} puan`,
        etiket: 'Tahmini hizmet puanı',
        not: `${v.bolge}. bölge · ${v.alan}. alan (yıllık ${yillik} puan) · ${gun.toLocaleString('tr-TR')} gün`,
        satirlar: [
          ['Toplam görev günü', `${gun.toLocaleString('tr-TR')} gün`],
          ['Yıllık alan puanı', `${yillik} puan`],
          ['Günlük puan', sayi(yillik / 365, 4)],
          ['Toplam kazanılan puan', sayi(puan, 2)],
        ],
      };
    },
  },
  {
    id: 'ozel-hizmet-tazminati',
    yol: '/ozel-hizmet-tazminati-hesaplama/',
    baslik: 'Özel Hizmet Tazminatı Hesaplama',
    kisa: 'Özel hizmet tazminatı',
    aciklama: '657 sayılı Kanun m.152 ve II/III sayılı cetveller kapsamında kadro/derece oranına göre Tem–Ara 2026 net özel hizmet tazminatını hesaplar.',
    yontem: `Brüt = ${SABIT_2026.maasGosterge.toLocaleString('tr-TR')} × memur aylık katsayısı (${tl(r2(SABIT_2026.enYuksekMemur))}) × Oran%. Gelir vergisi ve SGK kesilmez; yalnız binde ${SABIT_2026.damgaBindeFmt} damga vergisi düşülür.`,
    ornek: '1–4. derece memur/VHKİ (%55) için Tem–Ara 2026 net 8.169,57 TL, 1–4. derece mühendis (%160) için 23.766,02 TL’dir.',
    sinir: 'Kuruma/görev yerine göre ek özel hizmet tazminatı (kalkınmada öncelikli yöre vb.) ayrıca ödenebilir.',
    dayanak: '657 s. DMK m.152 · Zam ve Tazminatlar Kararı II–III',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=200610344&MevzuatTur=3&MevzuatTertip=5',
    kaynakEtiket: 'Zam ve Tazminatlar Kararı',
    category: 'maas',
    hedefAnahtarlar: ['özel hizmet tazminatı', 'memur tazminat oranları', '2026 özel hizmet'],
    keywords: 'özel hizmet tazminatı 2026, vhki %55 8169 tl, mühendis %160, 657 m.152',
    alanlar: [
      secAlan('kadro', 'Kadro / unvan', OHT_TABLO.map(([k, ad, oran]) => [k, oran > 0 ? `${ad} · %${oran}` : ad])),
      numAlan('ozelOran', 'Özel oran (%, yalnız özel seçiliyse)', '55', undefined, true),
    ],
    hesapla(v) {
      const kayit = OHT_TABLO.find(x => x[0] === v.kadro) ?? OHT_TABLO[0];
      const oran = kayit[0] === 'ozel' ? aralikOku(v.ozelOran, 0, 500, 'Oran (%)', 55) : kayit[2];
      const brut = r2(SABIT_2026.enYuksekMemur * (oran / 100));
      const damga = r2(brut * SABIT_2026.damgaBinde / 1000);
      const net = r2(brut - damga);
      return {
        ana: tl(net),
        etiket: 'Aylık net özel hizmet tazminatı',
        not: `${kayit[1]} · Oran: ${yuzde(oran, 0)}`,
        satirlar: [
          ['En yüksek memur aylığı (9.500)', tl(SABIT_2026.enYuksekMemur)],
          ['Tazminat oranı', yuzde(oran, 0)],
          ['Brüt tutar', tl(brut)],
          [`Damga vergisi (binde ${SABIT_2026.damgaBinde})`, `−${tl(damga)}`],
          ['Aylık net tutar', tl(net)],
        ],
      };
    },
  },
  {
    id: 'sinav-gorev-ucreti',
    yol: '/sinav-gorev-ucreti-hesaplama/',
    baslik: 'Sınav Görev Ücreti Hesaplama (MEB / ÖSYM)',
    kisa: 'Sınav görev ücreti',
    aciklama: '2017/10383 sayılı Karar göstergeleriyle Tem–Ara 2026 MEB/e-Sınav/MTSK görev ücretlerini gelir vergisi (%15–%40) ve damga vergisi sonrası net olarak hesaplar.',
    yontem: `Brüt = Gösterge × memur aylık katsayısı (${SABIT_2026.katsayiFmt}) × oturum sayısı. Net = Brüt − (Brüt × GV%) − (Brüt × ${SABIT_2026.damgaBindeFmt}‰).`,
    ornek: 'Gözetmen (1.600 gösterge) 1 oturumda brüt 2.520,82 TL, %15 diliminde net 2.123,56 TL alır.',
    sinir: 'ÖSYM ücretleri kurum içi katsayı/kararlarla küçük farklılıklar gösterebilir; resmi bordro esas alınır.',
    dayanak: '2017/10383 sayılı Bakanlar Kurulu Kararı',
    kaynakUrl: 'https://www.mevzuat.gov.tr/',
    kaynakEtiket: 'Mevzuat.gov.tr',
    category: 'maas',
    hedefAnahtarlar: ['sınav görev ücreti 2026', 'meb salon başkanı gözetmen ücreti', 'ösym sınav ücreti'],
    keywords: 'sınav görev ücreti 2026, gözetmen salon başkanı ücreti, meb e-sınav mtsk',
    alanlar: [
      secAlan('gorev', 'Sınav görevi', MEB_SINAV_GOREV.map(([k, ad, g]) => [k, `${ad} (${g.toLocaleString('tr-TR')})`])),
      numAlan('oturum', 'Oturum sayısı', '1'),
      secAlan('dilim', 'Gelir vergisi dilimi', [['15', '%15'], ['20', '%20'], ['27', '%27'], ['35', '%35'], ['40', '%40']]),
    ],
    hesapla(v) {
      const kayit = MEB_SINAV_GOREV.find(x => x[0] === v.gorev) ?? MEB_SINAV_GOREV[0];
      const oturum = tamSayiOku(v.oturum, 1, 20, 'Oturum sayısı');
      const gvOran = Number(v.dilim || '15') / 100;
      const brut = r2(kayit[2] * SABIT_2026.aylikKatsayi * oturum);
      const gv = r2(brut * gvOran);
      const damga = r2(brut * SABIT_2026.damgaBinde / 1000);
      const net = r2(brut - gv - damga);
      return {
        ana: tl(net),
        etiket: 'Toplam net sınav görev ücreti',
        not: `${kayit[1]} × ${oturum} oturum (%${Math.round(gvOran * 100)} GV dilimi)`,
        satirlar: [
          ['Gösterge × Katsayı', `${kayit[2].toLocaleString('tr-TR')} × ${SABIT_2026.aylikKatsayi.toFixed(6).replace('.', ',')}`],
          ['Toplam brüt', tl(brut)],
          [`Gelir vergisi (%${Math.round(gvOran * 100)})`, `−${tl(gv)}`],
          [`Damga vergisi (binde ${SABIT_2026.damgaBinde})`, `−${tl(damga)}`],
          ['Toplam net', tl(net)],
        ],
      };
    },
  },
  {
    id: 'yurtdisi-gundelik',
    yol: '/yurtdisi-gundelik-hesaplama/',
    baslik: 'Yurt Dışı Gündelik ve Harcırah Hesaplama',
    kisa: 'Yurt dışı gündeliği',
    aciklama: '6245 sayılı Harcırah Kanunu m.33 ve 10928 sayılı CBK (RG 31/01/2026) uyarınca 27 ülke/satır için ilk 10 gün %50 artırımlı yurt dışı gündeliği ve gider indirimini hesaplar.',
    yontem: 'Yabancı ülkelerde ilk 10 gün × gündelik × 1,5 + kalan gün × gündelik (karşılanan yemek/konaklama oranıyla). KKTC’de TL bazlı ayrı karar uygulanır (artırım/öğün indirimi yok).',
    ornek: 'Almanya 5 gün (7. sütun, 89 EUR): 5 × 133,50 EUR = 667,50 EUR.',
    sinir: 'TL çevriminde ödeme günündeki TCMB döviz satış kuru kullanılır. Otel faturasının artırımlı gündeliğin %40’ını aşan kısmının %70’i ayrıca ödenebilir.',
    dayanak: '6245 s.K. m.33 · 10928 s. CBK (RG 31.01.2026)',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6245&MevzuatTur=1&MevzuatTertip=3',
    kaynakEtiket: '6245 sayılı Kanun',
    category: 'maas',
    hedefAnahtarlar: ['yurt dışı gündelik 2026', 'yurt dışı harcırah hesaplama', '10928 cbk gündelik'],
    keywords: 'yurt dışı gündelik 2026, kktc gündelik 1045 1527, almanya abd harcırah',
    alanlar: [
      secAlan('ulke', 'Görev ülkesi', YURTDISI_ULKE.map(([k, ad, t, b]) => [k, `${ad} (${t} ${b})`]), 'Almanya'),
      numAlan('gun', 'Görev süresi (gün)', '5'),
      secAlan('derece', 'Kadro derecesi', [['7', '5–15. derece (7. sütun)'], ['6', '1–4. derece (~+%18)'], ['kktc1', 'KKTC 1. derece (1.527 TL)'], ['kktc2', 'KKTC 2–4. derece (1.285 TL)']]),
      secAlan('karsilanan', 'Karşılanan giderler', [
        ['1', 'Hiçbiri karşılanmıyor (%100)'],
        ['0.6', 'Yalnız konaklama (%60)'],
        ['0.9', 'Bir öğün yemek (%90)'],
        ['0.8', 'İki öğün yemek (%80)'],
        ['0.7', 'Üç öğün yemek (%70)'],
        ['0.5', 'Konaklama + 1 öğün (%50)'],
        ['0.4', 'Konaklama + 2 öğün (%40)'],
        ['0.3', 'Konaklama + 3 öğün (%30)'],
        ['0', 'Tüm giderler karşılanıyor (%0)'],
      ]),
      numAlan('kur', 'Döviz kuru (TL — isteğe bağlı)', '0', undefined, true),
    ],
    hesapla(v) {
      const u = YURTDISI_ULKE.find(x => x[0] === v.ulke) ?? YURTDISI_ULKE[2];
      const gun = tamSayiOku(v.gun, 1, 365, 'Görev süresi');
      const oran = Number(v.karsilanan ?? '1');
      const kur = aralikOku(v.kur, 0, 1000, 'Kur', 0);
      let baz = u[2];
      let para = u[3];
      const kktc = u[0] === 'KKTC';
      if (kktc) {
        para = 'TL';
        baz = v.derece === 'kktc1' ? 1527 : v.derece === 'kktc2' ? 1285 : 1045;
      } else if (v.derece === '6') {
        baz = r2(baz * 1.18);
      }
      const ilk10 = kktc ? 0 : Math.min(gun, 10);
      const kalan = kktc ? gun : Math.max(0, gun - 10);
      const hamToplam = kktc ? r2(gun * baz) : r2(ilk10 * baz * 1.5 + kalan * baz);
      const odenecek = kktc ? hamToplam : r2(hamToplam * oran);
      const satirlar: [string, string][] = [
        ['Ülke / para birimi', `${u[1]} (${para})`],
        ['Günlük esas gündelik', `${sayi(baz, 2)} ${para}`],
        [kktc ? 'KKTC kuralı (artırım/indirim yok)' : `İlk 10 gün (${ilk10} × 1,5)`, `${sayi(kktc ? odenecek : r2(ilk10 * baz * 1.5), 2)} ${para}`],
      ];
      if (!kktc && kalan > 0) satirlar.push([`Sonraki günler (${kalan} × 1,0)`, `${sayi(r2(kalan * baz), 2)} ${para}`]);
      if (!kktc) satirlar.push(['Karşılanan gider oranı', yuzde(oran * 100, 0)]);
      satirlar.push(['Toplam gündelik', `${sayi(odenecek, 2)} ${para}`]);
      if (!kktc && kur > 0) satirlar.push([`TL karşılığı (kur ${sayi(kur, 4)})`, tl(r2(odenecek * kur))]);
      return {
        ana: `${sayi(odenecek, 2)} ${para}`,
        etiket: 'Toplam yurt dışı gündeliği',
        not: !kktc && kur > 0 ? `Yaklaşık TL karşılığı: ${tl(r2(odenecek * kur))}` : `${gun} gün · ${u[1]}`,
        satirlar,
      };
    },
  },
  {
    id: 'kurban-bayrami-tatili',
    yol: '/kurban-bayrami-tatili-hesaplama/',
    baslik: 'Kurban Bayramı Tatili Kaç Gün? (Köprü İzni)',
    kisa: 'Kurban Bayramı tatili',
    aciklama: '2429 sayılı Kanun ve Diyanet takvimiyle (src/data/tatiller.json) Kurban Bayramı arefe, bayram günleri, hafta sonu birleşimi ve köprü izin planını hesaplar.',
    yontem: 'Kurban Bayramı arefe günü 13.00’ten itibaren yarım gün ve 4 tam gün (toplam 4,5 gün) resmî tatildir. Bitişik hafta sonu eklenerek kesintisiz süre ve işe dönüş günü bulunur.',
    ornek: '2027 Kurban Bayramı 15 Mayıs arefe – 19 Mayıs (Pazar–Çarşamba) olup kesintisiz 5 gün tatildir; 20–21 Mayıs 2 gün izinle 9 güne çıkar.',
    sinir: 'Köprü günleri için idari izin her yıl Cumhurbaşkanlığı genelgesiyle ayrıca duyurulur.',
    dayanak: '2429 sayılı Ulusal Bayram ve Genel Tatiller Kanunu · Diyanet',
    kaynakUrl: 'https://vakithesaplama.diyanet.gov.tr/',
    kaynakEtiket: 'Diyanet İşleri Başkanlığı',
    category: 'kaynak',
    hedefAnahtarlar: ['kurban bayramı tatili 2027', 'kurban bayramı kaç gün', 'köprü izni'],
    keywords: 'kurban bayramı tatili 2027, kurban bayramı kaç gün, idari izin köprü',
    alanlar: [secAlan('yil', 'Yıl seçin', YIL_SECENEKLERI, '2027')],
    hesapla: v => bayramHesapla(v.yil || '2027', 'kurban'),
  },
  {
    id: 'ramazan-bayrami-tatili',
    yol: '/ramazan-bayrami-tatili-hesaplama/',
    baslik: 'Ramazan Bayramı Tatili Kaç Gün? (Köprü İzni)',
    kisa: 'Ramazan Bayramı tatili',
    aciklama: '2429 sayılı Kanun ve Diyanet takvimiyle Ramazan Bayramı arefe, bayram günleri, hafta sonu birleşimi ve köprü izin planını hesaplar.',
    yontem: 'Ramazan Bayramı arefe günü 13.00’ten itibaren yarım gün ve 3 tam gün (toplam 3,5 gün) resmî tatildir. Bitişik hafta sonu eklenerek kesintisiz süre bulunur.',
    ornek: '2027 Ramazan Bayramı 9–11 Mart (Salı–Perşembe) 3 gün kesintisiz tatildir; 8 ve 12 Mart izinle 9 güne çıkar.',
    sinir: 'Köprü günleri için idari izin her yıl Cumhurbaşkanlığı genelgesiyle ayrıca duyurulur.',
    dayanak: '2429 sayılı Ulusal Bayram ve Genel Tatiller Kanunu · Diyanet',
    kaynakUrl: 'https://vakithesaplama.diyanet.gov.tr/',
    kaynakEtiket: 'Diyanet İşleri Başkanlığı',
    category: 'kaynak',
    hedefAnahtarlar: ['ramazan bayramı tatili 2027', 'ramazan bayramı kaç gün', 'köprü izni'],
    keywords: 'ramazan bayramı tatili 2027, şeker bayramı kaç gün, idari izin köprü',
    alanlar: [secAlan('yil', 'Yıl seçin', YIL_SECENEKLERI, '2027')],
    hesapla: v => bayramHesapla(v.yil || '2027', 'ramazan'),
  },
  {
    id: 'yilbasi-tatili',
    yol: '/yilbasi-tatili-hesaplama/',
    baslik: 'Yılbaşı Tatili Kaç Gün? (1 Ocak Köprü Planı)',
    kisa: 'Yılbaşı tatili',
    aciklama: '2429 sayılı Kanun kapsamında 1 Ocak yılbaşı tatilinin hangi güne denk geldiğini, hafta sonuyla kesintisiz süresini ve köprü izin seçeneklerini hesaplar.',
    yontem: '1 Ocak tam gün resmî tatildir. Bitişik cumartesi/pazar günleri ve köprü iş günleri otomatik analiz edilir.',
    ornek: '2027 Yılbaşı 1 Ocak Cuma günüdür; hafta sonuyla 3 gün kesintisiz (1–3 Ocak) tatil olur, işe dönüş 4 Ocak Pazartesidir.',
    sinir: 'Özel sektörde 4857 m.47 uyarınca resmî tatil çalışmasında ilave bir günlük ücret ödenir.',
    dayanak: '2429 sayılı Kanun · 4857 s.K. m.47',
    kaynakUrl: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2429&MevzuatTur=1&MevzuatTertip=5',
    kaynakEtiket: '2429 sayılı Kanun',
    category: 'kaynak',
    hedefAnahtarlar: ['yılbaşı tatili 2027', '1 ocak kaç gün tatil', 'yılbaşı köprü izin'],
    keywords: 'yılbaşı tatili 2027, 1 ocak cuma tatil kaç gün, yılbaşı köprü izni',
    alanlar: [secAlan('yil', 'Yıl seçin', YIL_SECENEKLERI, '2027')],
    hesapla: v => bayramHesapla(v.yil || '2027', 'yilbasi'),
  },
];
