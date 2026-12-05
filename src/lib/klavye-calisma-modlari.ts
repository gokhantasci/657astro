// On Parmak Klavye Sınavı alternatif metin çalışma yöntemleri ve Türkçe kelime havuzları.

import { KLAVYE_E, KLAVYE_F, KLAVYE_Q, type KlavyeDuzeni } from './klavye-analiz';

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
