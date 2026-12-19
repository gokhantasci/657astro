import { zayifTuslarV2Kaydet } from './onparmak-depo';

// Tarayıcıda hatalı yazılan kelimeleri tutma, %60+ benzer Türkçe kelimelerle tekrar üretme
// ve tekrarlarda >%95 başarıya ulaşınca listeden otomatik çıkarma motoru.

export const HATALI_KELIME_KEY = '657:onparmak:hatali-kelimeler';

export interface HataliKelimeKaydi {
  kelime: string;
  hataSayisi: number;
  tekrarDogru: number;
  tekrarToplam: number;
  sonHata: string;
  sonTekrar?: string;
}

export interface UstalasilanKelimeKaydi {
  kelime: string;
  tarih: string;
  oran: number;
}

export interface HataliKelimeDepo {
  aktif: Record<string, HataliKelimeKaydi>;
  ustalasilanlar: UstalasilanKelimeKaydi[];
}

export interface KelimeKarsilastirmaGirdisi {
  hedef: string;
  yazilan: string;
  durum: string;
}

/** Günlük Türkçe kök ve türev sözlüğü; arşiv kelimeleriyle birleştirilerek %60+ benzer önerilerde kullanılır. */
export const TURKCE_BENZERLIK_SOZLUGU: readonly string[] = [
  'kar', 'kara', 'kâr', 'sakar', 'yakar', 'akar', 'bakır', 'çakar', 'takar', 'yazar', 'pazar',
  'karyola', 'sakarya', 'sarkaç', 'sarık', 'sarkıt', 'karar', 'kararma', 'karma', 'karga', 'kargo',
  'kaya', 'yaka', 'saka', 'arka', 'araka', 'parka', 'marka', 'halka', 'farka', 'tarak', 'yasak',
  'yara', 'yarar', 'yarma', 'yarık', 'sarma', 'saray', 'sayar', 'kayar', 'tara', 'taraf', 'tarama',
  'adalet', 'adli', 'adliye', 'anayasa', 'anlam', 'aracı', 'aralık', 'arazı', 'artış', 'asıl',
  'asliye', 'atama', 'avukat', 'aylık', 'ayrı', 'ayrım', 'bağımsız', 'bakanlık', 'bakım', 'baraj',
  'baro', 'basit', 'başkan', 'başsavcı', 'başvuru', 'belge', 'belirli', 'beyan', 'bildiri', 'bilgi',
  'bilirkişi', 'bölge', 'bülten', 'bütçe', 'bütün', 'celse', 'ceza', 'cezaevi', 'cümle', 'çaba',
  'çağrı', 'çalışma', 'çeşit', 'çevre', 'çıkış', 'çizelge', 'çocuk', 'çözüm', 'dava', 'davacı',
  'davalı', 'davranış', 'değer', 'delil', 'denetim', 'derece', 'destek', 'devam', 'devlet', 'dilekçe',
  'dinleme', 'disiplin', 'dosya', 'duruşma', 'durum', 'düzen', 'ebedi', 'edim', 'ehliyet', 'ek',
  'ekonomi', 'elektronik', 'emek', 'emir', 'emsal', 'engel', 'ergin', 'esas', 'eşya', 'etik', 'evrak',
  'fail', 'faiz', 'fark', 'fayda', 'feragat', 'fıkra', 'fiil', 'gerekçe', 'gider', 'gizli', 'görev',
  'görevli', 'gözlem', 'güven', 'hak', 'hakim', 'haksız', 'hal', 'harç', 'hata', 'hatalı', 'hayat',
  'hazine', 'hedef', 'hesap', 'hizmet', 'hukuk', 'hukuki', 'hüküm', 'ısrar', 'ıslah', 'icra', 'iddia',
  'idare', 'idari', 'ifade', 'iflas', 'ihbar', 'ihlal', 'ihtiyaç', 'ikamet', 'ikrar', 'ilam', 'ilan',
  'ilçe', 'ilgi', 'ilgili', 'ilke', 'imza', 'inceleme', 'infaz', 'inkâr', 'insan', 'iptal', 'irade',
  'ispat', 'istinaf', 'işlem', 'iştirak', 'itiraz', 'izin', 'jandarma', 'jüri', 'kabul', 'kademe',
  'kadro', 'kalem', 'kamu', 'kanun', 'karar', 'karşı', 'kast', 'katip', 'kayıt', 'kaynak', 'kaza',
  'kelime', 'kesin', 'kesinleşme', 'keşif', 'kıdem', 'kısıtlı', 'kısım', 'kıyas', 'kişi', 'kişilik',
  'komisyon', 'konu', 'koruma', 'koşul', 'kovuşturma', 'kural', 'kurul', 'kurum', 'kusur', 'kuvvet',
  'lehe', 'liyakat', 'madde', 'mağdur', 'mahkeme', 'makam', 'mal', 'mali', 'mazeret', 'mecbur',
  'medeni', 'memur', 'merci', 'meslek', 'meşru', 'metin', 'mevzuat', 'miktar', 'millet', 'miras',
  'muhafaza', 'muhakeme', 'mübaşir', 'müdahil', 'müdafi', 'müdür', 'müdürlük', 'mülkiyet', 'müzekkere',
  'nafaka', 'nakil', 'neden', 'netice', 'nispi', 'nitelik', 'nokta', 'norm', 'noter', 'nüfus',
  'olağan', 'olay', 'olgu', 'onay', 'oran', 'organ', 'ortak', 'oturum', 'ödem', 'ödeme', 'ödenek',
  'ödev', 'öğreti', 'ölçü', 'önem', 'önlem', 'örnek', 'özel', 'özet', 'özgürlük', 'özür', 'para',
  'paraf', 'paylaşım', 'personel', 'posta', 'prosedür', 'rapor', 'red', 'resmi', 'rücu', 'rüşvet',
  'sabıka', 'sağlık', 'sahip', 'saklı', 'sanık', 'savcı', 'savunma', 'sayı', 'seçim', 'senet',
  'serbest', 'sicil', 'sistem', 'soru', 'sorumluluk', 'soruşturma', 'sözleşme', 'suç', 'sulh',
  'sunum', 'süre', 'süreli', 'şahıs', 'şahit', 'şart', 'şikayet', 'şüphe', 'şüpheli', 'taahhüt',
  'tabi', 'tahkik', 'tahsil', 'takdir', 'takip', 'taksir', 'talep', 'talimat', 'tanık', 'tanım',
  'tapu', 'taraf', 'tarife', 'tarih', 'tasarruf', 'tasdik', 'taslak', 'tazminat', 'tebligat',
  'tedbir', 'teftiş', 'teklif', 'tekrar', 'temel', 'teminat', 'temyiz', 'tensip', 'teslim', 'tespit',
  'teşebbüs', 'tetkik', 'tevkif', 'ticaret', 'tutanak', 'tutuklu', 'tüzel', 'uyap', 'uygulama',
  'uygun', 'uyuşmazlık', 'uzaklaştırma', 'uzlaşma', 'ücret', 'ünvan', 'üst', 'üye', 'vade', 'vakıf',
  'varlık', 'vasıta', 'vasiyet', 'vefat', 'vekâlet', 'vekil', 'veraset', 'vergi', 'veri', 'vicdan',
  'yargı', 'yargılama', 'yargıtay', 'yasak', 'yasal', 'yazı', 'yazım', 'yazışma', 'yedek', 'yer',
  'yerel', 'yetki', 'yetkili', 'yıkım', 'yıl', 'yıllık', 'yoksunluk', 'yönetim', 'yönetmelik', 'yön',
  'yükümlü', 'yürürlük', 'yüksek', 'zabıt', 'zaman', 'zamanaşımı', 'zarar', 'zarf', 'zimmet', 'zorunlu',
];

export function kelimeTemizle(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/^[^a-zçğıöşü]+|[^a-zçğıöşü]+$/g, '')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[n];
}

function lcsUzunluk(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  let prev = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= m; i++) {
    const cur = new Array<number>(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[n];
}

function diceBigram(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const map = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    map.set(bg, (map.get(bg) ?? 0) + 1);
  }
  let kes = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const k = map.get(bg) ?? 0;
    if (k > 0) {
      kes++;
      map.set(bg, k - 1);
    }
  }
  return (2 * kes) / (a.length - 1 + (b.length - 1));
}

/**
 * İki Türkçe kelime arasında 0..1 arası benzerlik skoru döndürür.
 * Örn: "sakarya" ile "kar", "karyola", "sakar", "yakar" >= 0.60 üretir.
 */
export function turkceKelimeBenzerligi(aRaw: string, bRaw: string): number {
  const a = kelimeTemizle(aRaw);
  const b = kelimeTemizle(bRaw);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const maxLen = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);
  const lev = 1 - levenshtein(a, b) / maxLen;
  const dice = diceBigram(a, b);
  const lcsMax = lcsUzunluk(a, b) / maxLen;
  const lcsMin = lcsUzunluk(a, b) / minLen;

  // Biri diğerinin en az 3 harfli bitişik alt dizesi ise (sakarya -> kar/sakar) güçlü kök bağı
  let altDize = 0;
  if (minLen >= 3 && (a.includes(b) || b.includes(a))) {
    altDize = Math.min(0.95, 0.55 + (minLen / maxLen) * 0.45);
  }

  // Sıralı iskelet örtüşmesi hem kısa hem uzun kelime uzunluğuna duyarlı tutulur
  const karmaLcs = lcsMax * 0.65 + lcsMin * 0.35;
  return Number(Math.max(lev, dice, karmaLcs, altDize).toFixed(4));
}

/** Hedef kelimeyle en az `esik` (varsayılan %60) oranında uyuşan Türkçe kelimeleri döndürür. */
export function benzerKelimeleriBul(
  hedefRaw: string,
  sozluk: readonly string[],
  esik = 0.6,
  limit = 10
): string[] {
  const hedef = kelimeTemizle(hedefRaw);
  if (hedef.length < 2) return [];
  const gorulen = new Set<string>([hedef]);
  const adaylar: { w: string; skor: number }[] = [];

  for (const ham of sozluk) {
    const w = kelimeTemizle(ham);
    if (w.length < 3 || gorulen.has(w)) continue;
    gorulen.add(w);
    const skor = turkceKelimeBenzerligi(hedef, w);
    if (skor >= esik) {
      adaylar.push({ w, skor });
    }
  }

  adaylar.sort((x, y) => y.skor - x.skor || x.w.length - y.w.length || x.w.localeCompare(y.w, 'tr'));
  return adaylar.slice(0, limit).map((x) => x.w);
}

export function bosHataliKelimeDepo(): HataliKelimeDepo {
  return { aktif: {}, ustalasilanlar: [] };
}

export function hataliKelimeDepoOku(storage: Pick<Storage, 'getItem'> | null | undefined): HataliKelimeDepo {
  if (!storage) return bosHataliKelimeDepo();
  try {
    const parsed = JSON.parse(storage.getItem(HATALI_KELIME_KEY) || '{}') as Partial<HataliKelimeDepo>;
    return {
      aktif: parsed.aktif && typeof parsed.aktif === 'object' ? parsed.aktif : {},
      ustalasilanlar: Array.isArray(parsed.ustalasilanlar) ? parsed.ustalasilanlar : [],
    };
  } catch {
    return bosHataliKelimeDepo();
  }
}

export function hataliKelimeDepoYaz(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  depo: HataliKelimeDepo
): void {
  if (!storage) return;
  try {
    storage.setItem(HATALI_KELIME_KEY, JSON.stringify(depo));
  } catch {
    /* depolama kapalıysa geç */
  }
}

/**
 * Sınav/çalışma sonucuna göre hatalı kelime hafızasını günceller.
 * - Hatalı yazılan kelimeler `aktif` havuzuna eklenir/sayacı artar.
 * - `aktif` havuzunda olup oturumda yazılan her kelime için `tekrarToplam` ve doğruysa `tekrarDogru` güncellenir.
 * - Tekrar sayısı >= 5 ve başarı oranı > %95 (`tekrarDogru / tekrarToplam > 0.95`) olan kelimeler otomatik çıkarılır.
 */
export function hataliKelimeGuncelle(
  oncekiDepo: HataliKelimeDepo,
  detay: readonly KelimeKarsilastirmaGirdisi[],
  tarihIso = new Date().toISOString()
): { depo: HataliKelimeDepo; yeniUstalasilanlar: string[] } {
  const aktif: Record<string, HataliKelimeKaydi> = {};
  for (const [k, v] of Object.entries(oncekiDepo.aktif)) {
    aktif[k] = { ...v };
  }
  const ustalasilanlar = [...oncekiDepo.ustalasilanlar];
  const yeniUstalasilanlar: string[] = [];

  for (const d of detay) {
    if (d.durum === 'atlanan' || d.durum === 'eksik-son-kelime') continue;
    const w = kelimeTemizle(d.hedef);
    if (w.length < 2 || d.hedef.includes(' ')) continue;

    if (d.durum !== 'dogru') {
      const mevcut = aktif[w];
      if (mevcut) {
        mevcut.hataSayisi += 1;
        mevcut.tekrarToplam += 1;
        mevcut.sonHata = tarihIso;
        mevcut.sonTekrar = tarihIso;
      } else {
        aktif[w] = {
          kelime: w,
          hataSayisi: 1,
          tekrarDogru: 0,
          tekrarToplam: 0,
          sonHata: tarihIso,
        };
      }
    } else if (aktif[w]) {
      const mevcut = aktif[w];
      mevcut.tekrarDogru += 1;
      mevcut.tekrarToplam += 1;
      mevcut.sonTekrar = tarihIso;
    }
  }

  for (const [key, kayit] of Object.entries(aktif)) {
    if (kayit.tekrarToplam >= 5) {
      const oran = kayit.tekrarDogru / kayit.tekrarToplam;
      if (oran > 0.95) {
        delete aktif[key];
        const yuzde = Math.round(oran * 1000) / 10;
        if (!ustalasilanlar.some((u) => u.kelime === key)) {
          ustalasilanlar.unshift({ kelime: key, tarih: tarihIso, oran: yuzde });
        }
        yeniUstalasilanlar.push(key);
      }
    }
  }

  return {
    depo: { aktif, ustalasilanlar: ustalasilanlar.slice(0, 100) },
    yeniUstalasilanlar,
  };
}

/** Tüm çalışma modlarından (dersler, düello, metinler, serbest/hız testi) gelen kelime ve tuş hatalarını ortak havuza yazar. */
export function hataliCalismaKaydet(
  storage: Storage | null | undefined,
  detay: readonly KelimeKarsilastirmaGirdisi[],
  zayifTuslar?: readonly { tus: string; hata: number }[],
  klavye: 'f' | 'q' | 'e' = 'f',
  tarihIso = new Date().toISOString(),
): void {
  if (!storage) return;
  if (detay.length) {
    const onceki = hataliKelimeDepoOku(storage);
    const { depo } = hataliKelimeGuncelle(onceki, detay, tarihIso);
    hataliKelimeDepoYaz(storage, depo);
  }
  if (zayifTuslar?.length) {
    zayifTuslarV2Kaydet(storage, klavye, [...zayifTuslar]);
  }
}

/**
 * Aktif hatalı kelimelerden her biri için %60+ benzer Türkçe kelimelerle harmanlanmış tekrar metni üretir.
 * Öncelikli hatalı kelimelerin her tekrar setinde en az 5 geçişi yer alır.
 */
export function hataliKelimeCalismasiUret(
  aktifKayitlar: readonly HataliKelimeKaydi[],
  sozluk: readonly string[],
  hedefAdet = 90
): { metin: string; eslesmeler: { kelime: string; benzerler: string[] }[] } {
  const siralanmis = [...aktifKayitlar].sort((a, b) => {
    const oranA = a.tekrarToplam > 0 ? a.tekrarDogru / a.tekrarToplam : 0;
    const oranB = b.tekrarToplam > 0 ? b.tekrarDogru / b.tekrarToplam : 0;
    return b.hataSayisi - a.hataSayisi || oranA - oranB;
  });

  if (!siralanmis.length) return { metin: '', eslesmeler: [] };

  const odaklar = siralanmis.slice(0, 12);
  const tamSozluk = [...new Set([...sozluk, ...TURKCE_BENZERLIK_SOZLUGU])];
  const eslesmeler = odaklar.map((k) => ({
    kelime: k.kelime,
    benzerler: benzerKelimeleriBul(k.kelime, tamSozluk, 0.6, 8),
  }));

  const blok: string[] = [];
  for (const item of eslesmeler) {
    const benzerler = item.benzerler;
    // Hedef kelimeyi benzer komşularıyla örerek en az 5 kez tekrarla sok
    for (let i = 0; i < 5; i++) {
      blok.push(item.kelime);
      if (benzerler.length > 0) {
        blok.push(benzerler[i % benzerler.length]);
        if (benzerler.length > 1) {
          blok.push(benzerler[(i + 2) % benzerler.length]);
        }
      }
    }
  }

  const sonuc: string[] = [];
  while (sonuc.length < hedefAdet && blok.length > 0) {
    for (const w of blok) {
      sonuc.push(w);
      if (sonuc.length >= hedefAdet) break;
    }
  }

  return { metin: sonuc.join(' '), eslesmeler };
}
