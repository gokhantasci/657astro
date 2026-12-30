// On Parmak Klavye Sınavı alternatif metin çalışma yöntemleri ve Türkçe kelime havuzları.

import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, type KlavyeDuzeni } from './klavye-analiz.ts';

export const HEDEF_EGZERSIZLER = {
  'turkce-harfler': { ad: 'Türkçe Harf Geçişleri', aciklama: 'Noktalı ve noktasız i ile ç, ğ, ö, ş, ü tuşlarını karşılaştır.', seviyeler: [
    { ad: 'Noktalı ve noktasız i', metin: 'ıi iı ılık ilik ışık eşik kır kir kıl kil ıslak isli ısın işin' },
    { ad: 'Türkçeye özgü harfler', metin: 'çöz çözücü sözcük şişe göğüs öğüt gül gülüş düğüm güç ışık çağrı' },
    { ad: 'Cümlede harf geçişleri', metin: 'ışıl ile inci öğle arasında küçük çiçekçide gül seçti' },
  ] },
  'shift-noktalama': { ad: 'Shift ve Noktalama', aciklama: 'Karşı elin Shift tuşuyla büyük harfe geç, işaretten sonra temel sıraya dön.', seviyeler: [
    { ad: 'Türkçe büyük ve küçük harfler', metin: 'Iğdır, İstanbul, İzmir, Çorum, Ödemiş, Şile, Üsküdar.' },
    { ad: 'Soru, virgül ve nokta', metin: 'Dosya hazır mı? Evet, tutanak hazır. İki ek daha var.' },
    { ad: 'Parantez ve tırnak', metin: 'Not: "Ek belge" (2 sayfa) dosyaya eklendi. Ekler kimde?' },
  ] },
  'tarih-saat': { ad: 'Tarih, Saat ve Dosya No', aciklama: 'Rakamlar arasında nokta, iki nokta ve eğik çizgi geçişini çalış.', seviyeler: [
    { ad: 'Tarih', metin: '05.01.2026 21.03.2026 07.08.2026 19.11.2026 30.12.2026' },
    { ad: 'Saat', metin: '08:05 09:30 10:45 12:00 14:25 16:50 17:15' },
    { ad: 'Dosya numarası ve cümle', metin: '2026/154 sayılı dosya 05.12.2026 günü saat 09:30 için planlandı.' },
  ] },
  'turkce-ekler': { ad: 'Türkçe Ekler', aciklama: 'Sık eklerin tuş sırasını tek hareket gibi yazmayı çalış.', seviyeler: [
    { ad: 'Çoğul ve durum ekleri', metin: 'dosyalar dosyaları dosyalarda dosyalardan kararların kararlarına belgelerin belgelerde evraklardan tutanaklara' },
    { ad: 'Fiil ekleri', metin: 'yapılmasına yapıldığı yapılacağı edilmesine edildiği verilmesini verildiği alınarak alınması istenmiştir bulunmaktadır' },
    { ad: 'Uzun ek zincirleri', metin: 'görevlendirilmesine değerlendirildiğinde gerçekleştirilemeyeceği anlaşılmaktadır kesinleştirilmesinden yükümlülüklerini' },
  ] },
  'adli-kaliplar': { ad: 'Adli Yazı Kalıpları', aciklama: 'Kararlarda ve yazışmalarda sık geçen ifadeleri bütün olarak çalış.', seviyeler: [
    { ad: 'Kısa kalıplar', metin: 'gereği düşünüldü, karar verildi, dosya incelendi, iş bu dava, yukarıda açıklanan nedenlerle, usul ve yasaya uygun' },
    { ad: 'Dava ve talep', metin: 'davacı vekili dava dilekçesinde özetle; davalı vekili cevap dilekçesinde; davanın reddine karar verilmesini talep etmiştir.' },
    { ad: 'Hüküm cümleleri', metin: 'Davanın kabulüne, yargılama giderlerinin davalıdan alınarak davacıya verilmesine, gerekçeli kararın taraflara tebliğine,' },
  ] },
  'sol-el': { ad: 'Sol El Kontrolü', aciklama: 'Seçtiğin klavye düzeninde sol el tuşlarıyla kelime ve geçiş çalış.' },
  'sag-el': { ad: 'Sağ El Kontrolü', aciklama: 'Seçtiğin klavye düzeninde sağ el tuşlarıyla kelime ve geçiş çalış.' },
} as const;

type HedefEgzersiz = keyof typeof HEDEF_EGZERSIZLER;

export function hedefEgzersizMi(yontem: string): yontem is HedefEgzersiz {
  return Object.hasOwn(HEDEF_EGZERSIZLER, yontem);
}

export type CalismaYontemi =
  | HedefEgzersiz
  | 'standart'
  | 'tamamla'
  | 'blok'
  | 'zor'
  | 'hatasiz'
  | 'dikte'
  | 'sik-kelime'
  | 'zayif-tus'
  | 'yavas-harf'
  | 'zayif-ikili'
  | 'adaptif-koc'
  | 'hece'
  | 'hatali-kelimeler'
  | 'en-sik-200'
  | 'en-zor-karma';

export interface MetinGrupOzet {
  id: string;
  ogeler: { ad: string; t: number; k: number }[];
}

/** 10FastFingers tarzı en sık kullanılan çekirdek Türkçe ve kâtiplik kelimeleri havuzu. */
export const EN_SIK_TURKCE_KELIMELER: readonly string[] = [
  've', 'bir', 'bu', 'da', 'de', 'için', 'ile', 'olarak', 'daha', 'çok',
  'ama', 'ancak', 'veya', 'ise', 'kadar', 'göre', 'sonra', 'önce', 'her', 'tüm',
  'karar', 'kanun', 'mahkeme', 'dosya', 'dava', 'taraf', 'hakim', 'savcı', 'katip', 'zabıt',
  'icra', 'tebligat', 'rapor', 'bilirkişi', 'tanık', 'delil', 'hüküm', 'gerekçe', 'dilekçe', 'duruşma',
  'tarih', 'sayılı', 'madde', 'fıkra', 'bent', 'uyarınca', 'gereğince', 'nedeniyle', 'kapsamında', 'ilişkin',
  'adalet', 'bakanlık', 'personel', 'genel', 'müdürlük', 'kurul', 'komisyon', 'atama', 'görev', 'yetki',
  'başvuru', 'belge', 'bilgi', 'bütçe', 'ceza', 'cevap', 'çaba', 'çalışma', 'çözüm', 'değer',
  'durum', 'düzen', 'emek', 'evrak', 'faiz', 'fark', 'gecikme', 'geçici', 'gider', 'harç',
  'hata', 'hedef', 'hizmet', 'hukuk', 'iddia', 'ihbar', 'ilam', 'ilgi', 'ilke', 'imza',
  'inceleme', 'infaz', 'işlem', 'itiraz', 'izin', 'kabul', 'kalem', 'kayıt', 'kesin', 'kıdem',
  'kişi', 'konu', 'kural', 'kurum', 'makam', 'mazeret', 'memur', 'metin', 'miktar', 'mübaşir',
  'müdür', 'müzekkere', 'net', 'nitelik', 'noter', 'olay', 'onay', 'oran', 'örnek', 'özet',
  'resmi', 'savunma', 'senet', 'sicil', 'sistem', 'sözleşme', 'sonuç', 'soru', 'suç', 'süre',
  'şart', 'şikayet', 'tahsil', 'talep', 'tanım', 'taslak', 'tazminat', 'tedbir', 'teftiş', 'teklif',
  'temel', 'temyiz', 'tensip', 'teslim', 'tespit', 'tutanak', 'tutuklu', 'uyap', 'uygulama', 'uzlaşma',
  'ücret', 'ünvan', 'üye', 'vade', 'vakıf', 'varlık', 'vekil', 'vergi', 'veri', 'yargı',
  'yasak', 'yasal', 'yazı', 'yer', 'yıl', 'yön', 'yönetim', 'yüksek', 'zaman', 'zarf',
  'zorunlu', 'zümre', 'açık', 'adli', 'ağır', 'aile', 'akıl', 'alan', 'alt', 'ana',
  'anlam', 'ara', 'aralık', 'artış', 'asıl', 'aylık', 'ayrı', 'bağlı', 'bakım', 'baraj',
];

export function hedefEgzersizMetni(yontem: HedefEgzersiz, duzen: KlavyeDuzeni): string {
  const egzersiz = HEDEF_EGZERSIZLER[yontem];
  if ('seviyeler' in egzersiz) return egzersiz.seviyeler.map((seviye) => seviye.metin).join(' ');

  const klavye = duzen === 'q' ? KLAVYE_Q : duzen === 'e' ? KLAVYE_E : KLAVYE_F;
  const tuslar = klavye.flat().filter(({ ch, parmak }) => /^\p{L}$/u.test(ch) && (yontem === 'sol-el' ? parmak < 5 : parmak > 5)).map(({ ch }) => ch);
  const harfler = new Set(tuslar);
  const kelimeler = EN_SIK_TURKCE_KELIMELER.filter((kelime) => [...kelime].every((harf) => harfler.has(harf)));
  const gecisler = tuslar.map((harf, i) => harf + tuslar[(i + 1) % tuslar.length]);
  return [...tuslar, ...gecisler, ...kelimeler, ...gecisler.slice().reverse(), ...kelimeler].join(' ');
}

/** Tek ve çift heceli ritmik Türkçe çalışma birimleri. */
const TURKCE_HECELER: readonly string[] = [
  'ak', 'ka', 'al', 'la', 'at', 'ta', 'el', 'le', 'em', 'me', 'er', 're', 'et', 'te',
  'da', 'de', 'di', 'do', 'du', 'ba', 'be', 'bi', 'bo', 'bu', 'ca', 'ce', 'cı', 'ça',
  'ge', 'gi', 'gö', 'gü', 'ha', 'he', 'hi', 'ho', 'hu', 'ka', 'ke', 'ki', 'ko', 'ku',
  'ma', 'me', 'mi', 'mo', 'mu', 'na', 'ne', 'ni', 'no', 'nu', 'pa', 'pe', 'pi', 'po',
  'ra', 're', 'ri', 'ro', 'ru', 'sa', 'se', 'si', 'so', 'su', 'şa', 'şe', 'şi', 'şu',
  'ta', 'te', 'ti', 'to', 'tu', 'va', 've', 'vi', 'ya', 'ye', 'yi', 'yo', 'yu', 'za',
  'ar', 'as', 'ay', 'az', 'ek', 'en', 'es', 'ev', 'ik', 'il', 'in', 'is', 'iş', 'iz',
  'kar', 'kan', 'kat', 'hak', 'hük', 'dav', 'del', 'dur', 'tes', 'tut', 'rap', 'sor',
];

/** Seçilen ham metni 15 kelimelik odak bloklarına ayırır (Parça Parça Odak modu). */
export function bloklaraBol(metin: string, blokKelimeSayisi = 15): string[] {
  const kelimeler = metin.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!kelimeler.length) return [];
  const adim = Math.max(5, blokKelimeSayisi);
  const bloklar: string[] = [];
  for (let i = 0; i < kelimeler.length; i += adim) {
    bloklar.push(kelimeler.slice(i, i + adim).join(' '));
  }
  return bloklar;
}

/**
 * Seçili sınav metnindeki uzun (>= 8 harf) veya özel Türkçe harfli (ğ, ç, ş, ö, ü, j, f)
 * kelimeleri ayıklayarak hedefli hız kampı metni oluşturur.
 */
export function zorKelimelerCikar(metin: string, hedefAdet = 90): string {
  const kelimeler = metin
    .toLocaleLowerCase('tr-TR')
    .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  if (!kelimeler.length) return metin;

  const puanla = (w: string): number => {
    const ozel = (w.match(/[ğçşöüjf]/g) ?? []).length;
    return w.length * 2 + ozel * 5 + (w.length >= 10 ? 8 : 0);
  };

  const adaylar = [...new Set(kelimeler)]
    .map((w) => ({ w, p: puanla(w) }))
    .sort((a, b) => b.p - a.p || b.w.length - a.w.length);

  const havuz = adaylar.slice(0, Math.min(24, adaylar.length)).map((x) => x.w);
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(havuz[(i * 5) % havuz.length]);
  }
  return sonuc.join(' ');
}

/**
 * 10FastFingers tarzında, seçili metindeki kelimelerle Türkçe en sık kelimeleri
 * harmanlayarak akıcı rastgele kelime dizisi üretir.
 */
export function sikKelimeAkisiUret(metin: string, hedefAdet = 120, tohum = Date.now()): string {
  const metinKelimeleri = [
    ...new Set(
      metin
        .toLocaleLowerCase('tr-TR')
        .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2)
    ),
  ];
  const havuz = [...new Set([...metinKelimeleri.slice(0, 80), ...EN_SIK_TURKCE_KELIMELER])];
  let seed = (tohum % 2147483647) || 13791;
  const sonraki = () => {
    seed = (seed * 48271) % 2147483647;
    return seed;
  };
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(havuz[sonraki() % havuz.length]);
  }
  return sonuc.join(' ');
}

/**
 * Kullanıcının en çok hata yaptığı zayıf tuşlara (yoksa Türkçe zor sessiz/sesli grubuna)
 * ağırlık vererek seçili metin + çekirdek havuzdan adaptif pratik dizisi üretir.
 */
export function zayifTusCalismasiUret(
  metin: string,
  zayifHarfler: string[],
  hedefAdet = 100
): string {
  const hedefler = (zayifHarfler.length ? zayifHarfler : ['ğ', 'ş', 'ç', 'ö', 'ü', 'ı', 'z', 'j'])
    .slice(0, 6)
    .map((h) => h.toLocaleLowerCase('tr-TR'));

  const adaylar = [
    ...new Set(
      `${metin} ${EN_SIK_TURKCE_KELIMELER.join(' ')}`
        .toLocaleLowerCase('tr-TR')
        .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2)
    ),
  ];

  const puanli = adaylar
    .map((w) => {
      let puan = 0;
      for (let idx = 0; idx < hedefler.length; idx++) {
        if (w.includes(hedefler[idx])) puan += (hedefler.length - idx) * 3;
      }
      return { w, puan };
    })
    .filter((x) => x.puan > 0)
    .sort((a, b) => b.puan - a.puan || a.w.length - b.w.length);

  const havuz = (puanli.length ? puanli.map((x) => x.w) : adaylar).slice(0, 36);
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(havuz[i % havuz.length]);
  }
  return sonuc.join(' ');
}

/** Yoğunluğu ve tekrar adedini birlikte puanlayan, farklı gerçek kelimelerden alıştırma. */
export function yavasHarfCalismasiUret(metin: string, yavasHarfler: readonly string[], hedefAdet = 100): string {
  const harfler = [...new Set(yavasHarfler.filter(h => /^[a-zçğıöşü]$/.test(h)))].slice(0, 5);
  const adaylar = [...new Set(`${metin} ${EN_SIK_TURKCE_KELIMELER.join(' ')}`.toLocaleLowerCase('tr-TR').match(/[a-zçğıöşü]+/g)?.filter(kelime => kelime.length >= 3 && kelime.length <= 18) ?? [])];
  const puanli = adaylar.map(kelime => {
    const adetler = harfler.map(harf => [...kelime].filter(c => c === harf).length);
    const adet = adetler.reduce((a, b) => a + b, 0);
    const agirlik = adetler.reduce((toplam, sayi, idx) => toplam + sayi * (harfler.length - idx), 0);
    return { kelime, adet, puan: agirlik + 3 * adet / kelime.length };
  }).filter(x => x.adet > 0).sort((a, b) => b.puan - a.puan || a.kelime.localeCompare(b.kelime, 'tr-TR'));
  const havuz = (puanli.length ? puanli.map(x => x.kelime) : adaylar).slice(0, Math.max(hedefAdet, 1));
  return Array.from({ length: hedefAdet }, (_, i) => havuz[i % havuz.length]).join(' ');
}

/**
 * Intersteno & Ngram-Type yaklaşımı: Kullanıcının en yavaş/hatalı harf ikililerini (bigram)
 * yüksek yoğunlukta içeren gerçek Türkçe ve hukuk kelimelerinden ritim dizisi üretir.
 */
export function zayifIkiliCalismasiUret(
  metin: string,
  ikililer: readonly string[],
  hedefAdet = 100,
): string {
  const varsayilanIkililer = ['ar', 'la', 'le', 'an', 'in', 'de', 'da', 'er', 'ma', 'ka', 'ta', 'ya'];
  const hedefler = (ikililer.length ? ikililer : varsayilanIkililer)
    .map((x) => x.replace(/→/g, '').toLocaleLowerCase('tr-TR').trim())
    .filter((x) => x.length === 2)
    .slice(0, 8);

  const adaylar = [
    ...new Set(
      `${metin} ${EN_SIK_TURKCE_KELIMELER.join(' ')}`
        .toLocaleLowerCase('tr-TR')
        .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    ),
  ];

  const puanli = adaylar
    .map((w) => {
      let puan = 0;
      for (let i = 0; i < hedefler.length; i++) {
        if (w.includes(hedefler[i])) puan += (hedefler.length - i) * 4;
      }
      return { w, puan };
    })
    .filter((x) => x.puan > 0)
    .sort((a, b) => b.puan - a.puan || a.w.length - b.w.length);

  const havuz = (puanli.length ? puanli.map((x) => x.w) : adaylar).slice(0, 32);
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    // Her 5 kelimede bir saf ikili tekrar bloğu ekleyerek kas hafızasını kilitle
    if (hedefler.length && i > 0 && i % 6 === 0) {
      sonuc.push(hedefler[(i / 6) % hedefler.length]);
    } else {
      sonuc.push(havuz[(i * 7) % havuz.length]);
    }
  }
  return sonuc.join(' ');
}

/**
 * Keybr-tarzı adaptif koç: Zayıf harfler ve yavaş ikilileri tek akışta harmanlayarak
 * kullanıcının güncel darboğazına özel Türkçe pratik metni oluşturur.
 */
export function adaptifKocCalismasiUret(
  metin: string,
  zayifHarfler: readonly string[],
  yavasIkililer: readonly string[],
  hedefAdet = 100,
): string {
  const harfler = (zayifHarfler.length ? zayifHarfler : ['ğ', 'ş', 'ç', 'ö', 'ü', 'ı'])
    .slice(0, 5)
    .map((h) => h.toLocaleLowerCase('tr-TR'));
  const ikililer = yavasIkililer
    .map((x) => x.replace(/→/g, '').toLocaleLowerCase('tr-TR').trim())
    .filter((x) => x.length === 2)
    .slice(0, 5);

  const adaylar = [
    ...new Set(
      `${metin} ${EN_SIK_TURKCE_KELIMELER.join(' ')}`
        .toLocaleLowerCase('tr-TR')
        .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    ),
  ];

  const puanli = adaylar
    .map((w) => {
      let puan = 0;
      for (let i = 0; i < harfler.length; i++) {
        if (w.includes(harfler[i])) puan += (harfler.length - i) * 3;
      }
      for (let i = 0; i < ikililer.length; i++) {
        if (w.includes(ikililer[i])) puan += (ikililer.length - i) * 5;
      }
      return { w, puan };
    })
    .filter((x) => x.puan > 0)
    .sort((a, b) => b.puan - a.puan || a.w.length - b.w.length);

  const havuz = (puanli.length ? puanli.map((x) => x.w) : adaylar).slice(0, 40);
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(havuz[(i * 5) % havuz.length]);
  }
  return sonuc.join(' ');
}

export interface TurkceAlinti {
  kaynak: string;
  boyut: 'kisa' | 'orta' | 'uzun';
  metin: string;
}

/** Hız testi ve serbest yazım için özenle seçilmiş 20 Türkçe hukuk, edebiyat ve kamu alıntısı. */
export const TURKCE_ALINTILAR: readonly TurkceAlinti[] = [
  { kaynak: 'T.C. Anayasası m. 2', boyut: 'kisa', metin: 'Türkiye Cumhuriyeti, toplumun huzuru, millî dayanışma ve adalet anlayışı içinde, insan haklarına saygılı, Atatürk milliyetçiliğine bağlı, başlangıçta belirtilen temel ilkelere dayanan, demokratik, lâik ve sosyal bir hukuk Devletidir.' },
  { kaynak: 'T.C. Anayasası m. 9', boyut: 'kisa', metin: 'Yargı yetkisi, Türk Milleti adına bağımsız ve tarafsız mahkemelerce kullanılır.' },
  { kaynak: 'T.C. Anayasası m. 36', boyut: 'kisa', metin: 'Herkes, meşru vasıta ve yollardan faydalanmak suretiyle yargı mercileri önünde davacı veya davalı olarak iddia ve savunma ile adil yargılanma hakkına sahiptir.' },
  { kaynak: 'T.C. Anayasası m. 138', boyut: 'orta', metin: 'Hâkimler, görevlerinde bağımsızdırlar; Anayasaya, kanuna ve hukuka uygun olarak vicdanî kanaatlerine göre hüküm verirler. Hiçbir organ, makam, merci veya kişi, yargı yetkisinin kullanılmasında mahkemelere ve hâkimlere emir ve talimat veremez.' },
  { kaynak: '657 s. DMK m. 6', boyut: 'orta', metin: 'Devlet memurları, Türkiye Cumhuriyeti Anayasasına ve kanunlarına sadakatle bağlı kalmak ve milletin hizmetinde Türkiye Cumhuriyeti kanunlarını sadakatle uygulamak zorundadırlar.' },
  { kaynak: '657 s. DMK m. 7', boyut: 'orta', metin: 'Devlet memurları siyasi partiye üye olamazlar, herhangi bir siyasi parti, kişi veya zümrenin yararını veya zararını hedef tutan bir davranışta bulunamazlar; görevlerini yerine getirirlerken dil, ırk, cinsiyet, siyasi düşünce, felsefi inanç, din ve mezhep gibi ayırım yapamazlar.' },
  { kaynak: '5271 s. CMK m. 160', boyut: 'orta', metin: 'Cumhuriyet savcısı, ihbar veya başka bir suretle bir suçun işlendiği izlenimini veren bir hâli öğrenir öğrenmez kamu davasını açmaya yer olup olmadığına karar vermek üzere hemen işin gerçeğini araştırmaya başlar.' },
  { kaynak: '6100 s. HMK m. 30', boyut: 'kisa', metin: 'Hâkim, yargılamanın makul süre içinde ve düzenli bir biçimde yürütülmesini ve gereksiz gider yapılmamasını sağlamakla yükümlüdür.' },
  { kaynak: '7201 s. Tebligat K. m. 10', boyut: 'kisa', metin: 'Tebligat, tebliğ yapılacak şahsa bilinen en son adresinde yapılır. Bilinen en son adresin tebligata elverişli olmadığının anlaşılması veya tebligat yapılamaması hâlinde, muhatabın adres kayıt sisteminde bulunan yerleşim yeri adresi, bilinen en son adresi olarak kabul edilir.' },
  { kaynak: '2577 s. İYUK m. 2', boyut: 'orta', metin: 'İdarî işlemler hakkında yetki, şekil, sebep, konu ve maksat yönlerinden biri ile hukuka aykırı olduklarından dolayı iptalleri için menfaatleri ihlâl edilenler tarafından açılan iptal davaları idarî dava türlerinin temelini oluşturur.' },
  { kaynak: 'Mustafa Kemal Atatürk', boyut: 'kisa', metin: 'Adalet gücü bağımsız olmayan bir milletin, devlet hâlinde varlığı kabul olunamaz.' },
  { kaynak: 'Mustafa Kemal Atatürk', boyut: 'kisa', metin: 'Bir milletin medeniyetini ölçmek istiyor musunuz? Kadınlarına nasıl muamele edildiğine bakınız. Eğitim ve bilim, milletlerin gerçek yol göstericisidir.' },
  { kaynak: 'Mecelle Külli Kaideler', boyut: 'kisa', metin: 'Berâet-i zimmet asıldır; şüphe ile kesin bilgi ortadan kalkmaz ve zamanın değişmesi ile ahkâmın değişmesi inkâr olunamaz.' },
  { kaynak: 'Türkçe F Klavye (TS 2117)', boyut: 'orta', metin: 'Türkçe F klavye, dilimizdeki harflerin kullanım sıklığı ve hece geçişleri bilimsel olarak analiz edilerek on parmakla en az parmak yorgunluğu ve en yüksek ritimle yazı yazılabilmesi için tasarlanmıştır.' },
  { kaynak: 'Intersteno Hız İlkeleri', boyut: 'orta', metin: 'Klavyede kalıcı hız sıçraması rastgele hızlı basmaktan değil, önce yüzde doksan sekiz üzeri doğrulukla ritmik yazmaktan ve zor harf ikililerini tek bir refleks hareketine dönüştürmekten geçer.' },
  { kaynak: 'Kalem Hizmetleri Disiplini', boyut: 'orta', metin: 'Duruşma tutanağı, yargılamanın aynasıdır; söylenenlerin eksiksiz, anlaşılır, imla kurallarına uygun ve hızlı biçimde kayda geçirilmesi adil yargılamanın vazgeçilmez bir parçasıdır.' },
  { kaynak: 'Hukuk Metni Akıcılığı', boyut: 'uzun', metin: 'Mahkeme kalemlerinde görev yapan zabıt kâtipleri, duruşma sırasında hâkimin dikte ettiği beyanları, tanık anlatımlarını, bilirkişi değerlendirmelerini ve ara kararları anlık olarak UYAP ortamına aktarır. Bu görevde yalnızca yüksek vuruş hızı değil, terim doğruluğu, noktalama dikkati ve uzun süre konsantrasyonu koruyabilme becerisi belirleyici olur.' },
  { kaynak: 'İcra ve İflas Uygulaması', boyut: 'uzun', metin: 'İcra dairelerinde takip talebinin alınması, ödeme emrinin düzenlenmesi, tebligat süreçlerinin izlenmesi ve haciz tutanaklarının mevzuata uygun biçimde yazılması büyük bir özen gerektirir. Sürelerin ve dosya numaralarının hatasız işlenmesi hem alacaklının hem borçlunun hak kaybına uğramasını önler.' },
  { kaynak: 'Resmî Yazışma Esasları', boyut: 'uzun', metin: 'Kamu kurum ve kuruluşları arasındaki yazışmalarda tarih, sayı, konu, ilgi ve imza bloklarının standart biçimde düzenlenmesi kurumsal hafızanın temelidir. Elektronik Belge Yönetim Sistemi ve güvenli elektronik imza sayesinde evrak akışı hızlanırken, metinlerin açık, sade ve Türkçenin imla kurallarına uygun olması önemini korumaktadır.' },
  { kaynak: 'On Parmak Biyomekaniği', boyut: 'uzun', metin: 'On parmak yazımında omuzlar serbest, bilekler nötr hizada ve parmak uçları ana sıranın üzerinde hafifçe kavisli durur. Gözler yalnızca yazılan harfe değil bir sonraki kelimeye odaklandığında beyin parmak hareketlerini önceden planlar; böylece gereksiz duraksamalar azalır ve dakikadaki net kelime sayısı istikrarlı biçimde yükselir.' },
];

/** Türkçe hece ve digram ritmi çalışması için 2–3 harfli akıcı hece dizisi üretir. */
export function heceRitmiUret(metin: string, hedefAdet = 120): string {
  const metinParcalari = metin
    .toLocaleLowerCase('tr-TR')
    .replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && w.length <= 5);
  const havuz = [...new Set([...TURKCE_HECELER, ...metinParcalari.slice(0, 40)])];
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(havuz[(i * 11) % havuz.length]);
  }
  return sonuc.join(' ');
}

/** En sık 200 resmî kâtiplik kelimesini deterministik veya karıştırılmış akışla sunar. */
export function enSik200AkisiUret(kelimeler: readonly string[], hedefAdet = 200, tohum = Date.now()): string {
  const havuz = (kelimeler.length ? kelimeler : EN_SIK_TURKCE_KELIMELER).slice(0, 200);
  const kopya = [...havuz];
  let seed = (tohum % 2147483647) || 29173;
  for (let i = kopya.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  const sonuc: string[] = [];
  for (let i = 0; i < hedefAdet; i++) {
    sonuc.push(kopya[i % kopya.length]);
  }
  return sonuc.join(' ');
}

/** Hedef DBK (dakika başına kelime) temposuna göre şu an ulaşılması gereken kelime indeksi. */
export function tempoHedefKelimeIdx(gecenMs: number, hedefDbk: number, toplamKelime: number): number {
  if (hedefDbk <= 0 || gecenMs <= 0 || toplamKelime <= 0) return -1;
  const idx = Math.floor((gecenMs / 60000) * hedefDbk);
  return Math.min(toplamKelime - 1, Math.max(0, idx));
}

/**
 * Grup kimliği ve 0-tabanlı metin indeksinden okunabilir paylaşım ID'si üretir.
 * Örn: ("pgm-2022", 18) -> "zabit-katibi-2022-19"
 */
export function metinIdUret(grupId: string, idx: number): string {
  const sira = Math.max(1, idx + 1);
  const pgmM = grupId.match(/^pgm-(\d{4})$/);
  if (pgmM) return `zabit-katibi-${pgmM[1]}-${sira}`;
  return `${grupId}-${sira}`;
}

/**
 * URL `?id=...` parametresini grup ID + 0-tabanlı metin indeksine çözer.
 * Örn: "zabit-katibi-2022-19" -> pgm-2022 / 18; "cte-2026-5" -> cte-2026 / 4; "hsk-2022-3" -> hsk-2022 / 2
 */
export function metinIdCoz(
  rawId: string | null,
  gruplar: MetinGrupOzet[]
): { grupId: string; idx: number } | null {
  if (!rawId) return null;
  const temiz = rawId.trim().toLocaleLowerCase('tr-TR');
  const dogrudan = temiz.match(/^([a-z0-9-]+?)-(\d+)$/);
  if (dogrudan) {
    const [, onEk, noStr] = dogrudan;
    const adayIdx = Math.max(0, Number(noStr) - 1);
    const exact = gruplar.find((g) => g.id === onEk);
    if (exact) {
      return { grupId: exact.id, idx: Math.min(adayIdx, Math.max(0, exact.ogeler.length - 1)) };
    }
    // Alias: zabit-katibi-YYYY -> pgm-YYYY
    const katipM = onEk.match(/^zabit-katibi-(\d{4})$/);
    if (katipM) {
      const hedef = `pgm-${katipM[1]}`;
      const g = gruplar.find((x) => x.id === hedef);
      if (g) return { grupId: g.id, idx: Math.min(adayIdx, Math.max(0, g.ogeler.length - 1)) };
    }
    const cteM = onEk.match(/^(?:cte|infaz)-(\d{4})$/);
    if (cteM) {
      const hedef = `cte-${cteM[1]}`;
      const g = gruplar.find((x) => x.id.startsWith(hedef));
      if (g) return { grupId: g.id, idx: Math.min(adayIdx, Math.max(0, g.ogeler.length - 1)) };
    }
  }
  return null;
}
