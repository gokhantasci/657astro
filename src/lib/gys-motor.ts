// 657.com.tr GYS Sınav Motoru:
// - Tek soru havuzu -> Çoklu ünvan/bölüm eşlemesi (aynı soru birden fazla ünvanda otomatik sayılır)
// - Kombinatoryal şık üretimi (dogru[] havuzundan 1 doğru + yanlis[] havuzundan 4 veya 1 yanlış rastgele)
// - 2 mod: Klasik (5 şık: 1 doğru + 4 yanlış) ve İkili Hızlı Tekrar (2 şık: 1 doğru + 1 yanlış)
// - Zorunlu öğrenme (hatalı sorular doğru yapılana kadar döngü) ve günlük/haftalık/aylık/en çok hatalı filtreler

export type Zorluk = 'kolay' | 'orta' | 'zor' | 'akademik' | 'dip' | 'belirsiz';
export type SinavModu = 'ikili' | 'uclu' | 'dortlu' | 'klasik';

export interface MaddeRef {
  kanun: string;
  madde: string;
  fikra?: string;
}

export interface GysSoru {
  id: string;
  arsivSoruId?: string;
  kanun: string;
  bolum: string;
  seviye: Zorluk;
  seviyeKaynak?: string;
  tur?: string;
  madde?: string;
  maddeler?: MaddeRef[];
  surum?: string;
  kaynak: string;
  mevzuatUrl?: string;
  mevzuatAlinti?: string;
  soru: string;
  dogru: string[];
  yanlis: string[];
  aciklama: string;
  /** Sorunun ayrıntı sayfası standart GYS soru yolundan farklıysa kullanılacak adres. */
  sayfaYolu?: string;
  pasif?: boolean;
  guven?: number;
  dogruGerekce?: string;
  yanlisGerekceler?: Record<string, string>;
  /** Sorunun geldiği kurum/sınavın izlenebilir kaynak bilgisi. */
  kaynakKurum?: string;
  kaynakSinav?: string;
  /** `resmi-cikmis` aynen aktarılanı, `cikmis-uyarlanmis` telif nedeniyle yeniden yazılanı belirtir. */
  kaynakTuru?: 'resmi-cikmis' | 'cikmis-varyant' | 'cikmis-uyarlanmis' | 'resmi-calisma' | 'ozgun';
  /** Şık kümesi ve kökü değiştiğinde çalışma varyantının içerik sürümü değişir. */
  varyantSurumu?: string;
  /**
   * Doğru şık metni → aynı gösterimde yer almaması gereken yanlış şık metinleri.
   * Aynı kuralın açık olumsuzu doğruyla yan yana gelip cevabı ele vermesin diye kullanılır.
   * Yoksa şık seçimi ve rastgele sayı tüketimi değişmez.
   */
  celisenYanlislar?: Record<string, string[]>;
  /** Hükmün yürürlük/değişiklik tarihi (YYYY-MM-DD). Daha eski ilanSurumu profillerinde doğrudan eşleşmez. */
  mevzuatDegisiklikTarihi?: string;
  /** Özel kısım/madde sınırı nedeniyle açıkça kapsam dışı tutulan sınav düğüm kimlikleri. */
  haricSinavIdleri?: string[];
}

export function ilanSurumuneUygun(soru: GysSoru, ilanSurumu?: string): boolean {
  return !ilanSurumu || !soru.mevzuatDegisiklikTarihi || soru.mevzuatDegisiklikTarihi <= ilanSurumu;
}

export function resmiDenemeyeUygun(soru: GysSoru): boolean {
  // Eski oturum ve önbelleklerde kaynak türü işareti bulunmayabilir.
  return soru.kaynakTuru !== 'cikmis-varyant' && soru.tur !== 'cikmis';
}

export interface GysMevzuatKapsami {
  kod: string;
  maddeAraliklari?: [ilk: number, son: number][];
}

export interface GysAgacDugum {
  id: string;
  ad: string;
  tur: string;
  aciklama?: string;
  genelKonu?: boolean;
  ekKodu?: string;
  ilanSurumu?: string;
  /** Kurum kılavuzundaki mevzuat kesim tarihi; yalnız etikettir, soru seçimini değiştirmez. */
  mevzuatKesimi?: string;
  /** Yalnız belirli kısımları sınav kapsamında olan mevzuatın madde aralıkları (mevzuat kodu → aralıklar). */
  maddeAraliklari?: Record<string, [ilk: number, son: number][]>;
  resmiEk2Url?: string;
  kapsamKaynakUrl?: string;
  profilSayfasi?: boolean;
  ortakKota?: number;
  alanKota?: number;
  soruKotasi?: number;
  sinavSoruSayisi?: number;
  /** Konu kotası dolsa da bağımsız kapsam kabulü beklenen çalışma profili. */
  sadeceCalisma?: boolean;
  sinavSureDk?: number;
  /** Resmî takvimde açıklanan yazılı sınav günü (YYYY-AA-GG). Alt düğümler devralır; varken kullanıcı değiştiremez. */
  sinavTarihi?: string;
  sinavTakvimi?: string[];
  /** İlan edilmişse TSİ, HH:mm. */
  sinavSaati?: string;
  gecmePuani?: number;
  bolumler?: string[];
  /** Kaynak araçları için bölüm kapsamı. Soru havuzunu genişletmez. */
  belgeBolumleri?: string[];
  soruKimlikleri?: string[];
  /**
   * Bölüm → bu düğümde kabul edilen soru dayanakları (`maddeler[].kanun`). Aynı bölüm kanun ve
   * yönetmelik sorularını birlikte taşıdığında resmî kotayı mevzuat türüne göre ayırır (ör. UETS).
   * Kayıt yoksa bölümün bütün soruları alınır.
   */
  bolumMevzuati?: Record<string, string[]>;
  mevzuatKapsami?: GysMevzuatKapsami;
  cocuklar?: GysAgacDugum[];
}

export interface SoruKisiselIstatistik {
  cozum: number;
  dogru: number;
  yanlis: number;
}

export interface GysUnvan {
  id: string;
  ad: string;
  toplamSoru: number;
  sureDk: number;
  bolumler: string[];
  agirliklar: Record<string, number>;
}

export interface HazirSoru {
  soru: GysSoru;
  siklar: { harf: string; metin: string; dogru: boolean }[];
  dogruHarf: string;
  dogruHarfler: string[];
  cokluSecim: boolean;
  varyasyonSayisi: number;
}

export interface HataKaydi {
  soruId: string;
  tarih: string; // YYYY-MM-DD (Europe/Istanbul)
  hataSayisi: number;
  sonDogru: boolean;
}

const HARFLER = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Web Crypto API ile yansız [0, 1) rastgele sayı üretir; ortamda yoksa Math.random kullanır. */
export function guvenliRastgele(): number {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

export function karistir<T>(dizi: readonly T[], rng: () => number = guvenliRastgele): T[] {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}

function kombinasyon(n: number, r: number): number {
  if (r > n || r < 0) return 0;
  if (r === 0 || r === n) return 1;
  let ust = 1;
  let alt = 1;
  for (let i = 0; i < r; i++) {
    ust *= n - i;
    alt *= i + 1;
  }
  return Math.round(ust / alt);
}

function sikAdetleri(soru: GysSoru, mod: SinavModu): { dogruAdet: number; yanlisAdet: number } {
  const dogruAdet = 1;
  const yanlisAdet =
    mod === 'ikili'
      ? Math.min(1, soru.yanlis.length)
      : mod === 'uclu'
        ? Math.min(2, soru.yanlis.length)
        : mod === 'dortlu'
          ? Math.min(3, soru.yanlis.length)
          : Math.min(4, soru.yanlis.length);
  return { dogruAdet, yanlisAdet };
}

/** Bir sorunun secilen moddaki olasi benzersiz sik kombinasyonu sayisini hesaplar. */
export function soruMuhtemelSayisi(soru: GysSoru, mod: SinavModu = 'klasik'): number {
  const { dogruAdet, yanlisAdet } = sikAdetleri(soru, mod);
  return Math.max(1, kombinasyon(soru.dogru.length, dogruAdet) * kombinasyon(soru.yanlis.length, yanlisAdet));
}

/** Bir soru havuzundaki toplam muhtemel benzersiz sik kombinasyonu sayisini dondurur. */
export function havuzMuhtemelSoruSayisi(sorular: readonly GysSoru[], mod: SinavModu = 'klasik'): number {
  let toplam = 0;
  for (const s of sorular) toplam += soruMuhtemelSayisi(s, mod);
  return toplam;
}

/**
 * Bir sorudan seçilen moda göre (klasik: 1 doğru + 4 yanlış, ikili: 1 doğru + 1 yanlış)
 * rastgele şık kombinasyonu üretir.
 */
/** Seçilen doğrularla çelişen yanlışları çıkarır; yeterli yanlış kalmazsa havuzun tamamı kullanılır. */
function yanlisHavuzu(soru: GysSoru, dogrular: readonly string[], adet: number): readonly string[] {
  if (!soru.celisenYanlislar) return soru.yanlis;
  const disla = new Set(dogrular.flatMap((d) => soru.celisenYanlislar![d] ?? []));
  if (!disla.size) return soru.yanlis;
  const kalan = soru.yanlis.filter((y) => !disla.has(y));
  return kalan.length >= adet ? kalan : soru.yanlis;
}

export function soruyuHazirla(
  soru: GysSoru,
  mod: SinavModu = 'klasik',
  rng: () => number = guvenliRastgele
): HazirSoru {
  const { dogruAdet, yanlisAdet } = sikAdetleri(soru, mod);
  const secilenDogrular = karistir(soru.dogru, rng).slice(0, dogruAdet);
  const secilenYanlislar = karistir(yanlisHavuzu(soru, secilenDogrular, yanlisAdet), rng).slice(0, yanlisAdet);

  const ham = karistir(
    [
      ...secilenDogrular.map((m) => ({ metin: m, dogru: true })),
      ...secilenYanlislar.map((m) => ({ metin: m, dogru: false })),
    ],
    rng
  );

  const siklar = ham.map((item, idx) => ({
    harf: HARFLER[idx] ?? String(idx + 1),
    metin: item.metin,
    dogru: item.dogru,
  }));

  const dogruHarfler = siklar.filter((s) => s.dogru).map((s) => s.harf);
  const dogruHarf = dogruHarfler[0] ?? 'A';
  const varyasyonSayisi = soruMuhtemelSayisi(soru, mod);

  return { soru, siklar, dogruHarf, dogruHarfler, cokluSecim: dogruAdet > 1, varyasyonSayisi };
}

/** Ünvanın sorumlu olduğu bölümlere göre tek soru havuzundan soruları süzer. */
export function unvanSorulari(unvan: GysUnvan, tumSorular: readonly GysSoru[]): GysSoru[] {
  const bolumSet = new Set(unvan.bolumler);
  return tumSorular.filter((s) => !s.pasif && bolumSet.has(s.bolum));
}

/**
 * Resmi sınav ağırlıklarına veya kullanıcının belirlediği konu miktarlarına göre
 * dengeli test kitapçığı oluşturur.
 */
export function kitapcikOlustur(
  unvan: GysUnvan,
  tumSorular: readonly GysSoru[],
  secenek: {
    mod: SinavModu;
    toplamSoru?: number;
    agirlikli?: boolean;
    kanunFiltre?: string;
    seviyeFiltre?: Zorluk | '';
    rng?: () => number;
  }
): HazirSoru[] {
  const rng = secenek.rng ?? guvenliRastgele;
  let havuz = unvanSorulari(unvan, tumSorular);
  if (secenek.kanunFiltre) {
    havuz = havuz.filter((s) => s.kanun === secenek.kanunFiltre);
  }
  if (secenek.seviyeFiltre) {
    havuz = havuz.filter((s) => s.seviye === secenek.seviyeFiltre);
  }
  if (!havuz.length) return [];

  const hedef = Math.min(secenek.toplamSoru ?? unvan.toplamSoru, havuz.length);

  if (secenek.agirlikli && !secenek.kanunFiltre) {
    const secilen: GysSoru[] = [];
    const kullanilan = new Set<string>();
    const agirlikToplam = Object.values(unvan.agirliklar).reduce((a, b) => a + b, 0) || 1;

    for (const [kanun, pay] of Object.entries(unvan.agirliklar)) {
      const kota = Math.max(1, Math.round((pay / agirlikToplam) * hedef));
      const adaylar = karistir(
        havuz.filter((s) => s.kanun === kanun && !kullanilan.has(s.id)),
        rng
      ).slice(0, kota);
      for (const a of adaylar) {
        if (secilen.length >= hedef) break;
        secilen.push(a);
        kullanilan.add(a.id);
      }
    }
    // Kalan kontenjanı havuzdaki diğer sorulardan tamamla
    if (secilen.length < hedef) {
      const kalan = karistir(
        havuz.filter((s) => !kullanilan.has(s.id)),
        rng
      );
      for (const k of kalan) {
        if (secilen.length >= hedef) break;
        secilen.push(k);
        kullanilan.add(k.id);
      }
    }
    return karistir(secilen, rng).map((s) => soruyuHazirla(s, secenek.mod, rng));
  }

  return karistir(havuz, rng)
    .slice(0, hedef)
    .map((s) => soruyuHazirla(s, secenek.mod, rng));
}

/** Hatalı soruları döneme göre (günlük, haftalık, aylık, en çok hatalı) filtreler. */
export function hataliSorulariGetir(
  kayitlar: Record<string, HataKaydi>,
  tumSorular: readonly GysSoru[],
  filtre: 'tumu' | 'gunluk' | 'haftalik' | 'aylik' | 'encok',
  bugunStr: string
): GysSoru[] {
  const soruMap = new Map(tumSorular.map((s) => [s.id, s]));
  const bugunDate = new Date(bugunStr + 'T00:00:00');
  const haftaBasi = new Date(bugunDate);
  haftaBasi.setDate(bugunDate.getDate() - 6);
  const haftaStr = haftaBasi.toISOString().slice(0, 10);
  const ayBasi = new Date(bugunDate);
  ayBasi.setDate(bugunDate.getDate() - 29);
  const ayStr = ayBasi.toISOString().slice(0, 10);

  const liste = Object.values(kayitlar).filter((k) => {
    if (k.hataSayisi <= 0 || !soruMap.has(k.soruId)) return false;
    if (filtre === 'gunluk') return k.tarih === bugunStr;
    if (filtre === 'haftalik') return k.tarih >= haftaStr;
    if (filtre === 'aylik') return k.tarih >= ayStr;
    return true;
  });

  if (filtre === 'encok') {
    liste.sort((a, b) => b.hataSayisi - a.hataSayisi);
  }
  return liste.map((k) => soruMap.get(k.soruId)!).filter(Boolean);
}

/** Sınırsız derinlikteki kategori ağacında bir düğümün ve tüm alt düğümlerinin kapsadığı bölümleri toplar. */
export function dugumBolumleri(dugum: GysAgacDugum): Set<string> {
  const set = new Set<string>(dugum.bolumler ?? []);
  for (const cocuk of dugum.cocuklar ?? []) {
    for (const b of dugumBolumleri(cocuk)) set.add(b);
  }
  return set;
}

/** Bir düğümün (ve alt düğümlerinin) tek soru havuzundaki benzersiz sorularını döndürür. */
export function dugumSorulari(dugum: GysAgacDugum, tumSorular: readonly GysSoru[]): GysSoru[] {
  // Bölüm → izinli dayanaklar; null bölümün tamamı demektir (alt düğümlerin birleşimi).
  const bolumler = new Map<string, Set<string> | null>();
  const kimlikler = new Set<string>();
  function kapsamiTopla(d: GysAgacDugum) {
    d.bolumler?.forEach((bolum) => {
      const suzgec = d.bolumMevzuati?.[bolum];
      const onceki = bolumler.get(bolum);
      if (!suzgec || onceki === null) bolumler.set(bolum, null);
      else bolumler.set(bolum, new Set([...(onceki ?? []), ...suzgec]));
    });
    d.soruKimlikleri?.forEach((id) => kimlikler.add(id));
    d.cocuklar?.forEach(kapsamiTopla);
  }
  kapsamiTopla(dugum);
  const bolumde = (s: GysSoru) => {
    if (!bolumler.has(s.bolum)) return false;
    const izinli = bolumler.get(s.bolum);
    return !izinli || (s.maddeler ?? []).some((m) => izinli.has(m.kanun));
  };
  return tumSorular.filter((s) => !s.pasif && !(s.haricSinavIdleri?.includes(dugum.id)) && (bolumde(s) || kimlikler.has(s.id)));
}

export function resmiDenemePlani(dugum: GysAgacDugum, tumSorular: readonly GysSoru[], rng?: () => number) {
  const uygun = tumSorular.filter((s) => !s.pasif && resmiDenemeyeUygun(s) && ilanSurumuneUygun(s, dugum.ilanSurumu) && !(s.haricSinavIdleri?.includes(dugum.id)));
  const resmiAdet = dugum.sinavSoruSayisi ?? 0;
  const tabakalar: { id: string; grup: string; ad: string; kota: number; adaylar: GysSoru[] }[] = [];

  function tabakaEkle(d: GysAgacDugum, kota: number, grup: string) {
    const alt = (d.cocuklar ?? []).filter((c) => c.soruKotasi);
    if (alt.length && alt.reduce((n, c) => n + c.soruKotasi!, 0) === kota) {
      alt.forEach((c) => tabakaEkle(c, c.soruKotasi!, grup));
      return;
    }
    const adaylar = dugumSorulari(d, uygun);
    tabakalar.push({ id: d.id, grup, ad: d.ad, kota, adaylar: rng ? karistir(adaylar, rng) : adaylar });
  }

  const gruplar = (dugum.cocuklar ?? []).filter((d) => d.soruKotasi);
  gruplar.forEach((d) => tabakaEkle(d, d.soruKotasi!, d.id));
  const slotlar = tabakalar.flatMap((t) => Array.from({ length: t.kota }, () => t));
  const secili: (GysSoru | undefined)[] = slotlar.map(() => undefined);
  const yerlestirilen = new Map<string, number>();

  function yerlestir(sira: number, bakilan: Set<string>): boolean {
    for (const aday of slotlar[sira].adaylar) {
      if (bakilan.has(aday.id)) continue;
      bakilan.add(aday.id);
      const onceki = yerlestirilen.get(aday.id);
      if (onceki !== undefined && !yerlestir(onceki, bakilan)) continue;
      secili[sira] = aday;
      yerlestirilen.set(aday.id, sira);
      return true;
    }
    return false;
  }

  // Aynı soru iki konuya ait olabilir. Daha dar tabakalardan başlayıp
  // gerektiğinde yer değiştirerek her soruyu tek bir kotaya sayarız.
  const sira = slotlar.map((_, i) => i).sort((a, b) => slotlar[a].adaylar.length - slotlar[b].adaylar.length);
  sira.forEach((i) => yerlestir(i, new Set()));
  const gerceklesen = new Map<string, number>();
  const sorular = secili.flatMap((s, index) => {
    if (!s) return [];
    const id = slotlar[index].id;
    gerceklesen.set(id, (gerceklesen.get(id) ?? 0) + 1);
    return [s];
  });
  return {
    resmiAdet,
    tam: !dugum.sadeceCalisma && resmiAdet > 0 && slotlar.length === resmiAdet && sorular.length === resmiAdet,
    sorular: resmiAdet ? sorular.slice(0, resmiAdet) : [],
    tabakalar: tabakalar.map(({ id, grup, ad, kota, adaylar }) => ({ id, grup, ad, kota, uygun: adaylar.length, secilen: gerceklesen.get(id) ?? 0 })),
  };
}

export function dugumBul(kok: GysAgacDugum, id: string): GysAgacDugum | undefined {
  if (kok.id === id) return kok;
  for (const cocuk of kok.cocuklar ?? []) {
    const bulunan = dugumBul(cocuk, id);
    if (bulunan) return bulunan;
  }
  return undefined;
}

function gecerliTarih(t: string | undefined): t is string {
  if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const d = new Date(t);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === t;
}

/** Yalnız seçilen yolun en özel ilanı geçerli. Kardeş sınavın tarihi devralınmaz. */
export function planSinavTarihi(yol: GysAgacDugum[], kayitli: string | undefined, bugun: string, simdi = Date.now()) {
  const ilan = yol.filter(d => d.sinavTarihi || d.sinavTakvimi?.length).at(-1);
  const resmi = [...(ilan?.sinavTakvimi ?? []), ilan?.sinavTarihi]
    .filter((t): t is string => gecerliTarih(t) && t >= bugun).sort()[0];
  const saat = ilan?.sinavSaati;
  if (gecerliTarih(resmi) && resmi >= bugun) {
    const zaman = saat && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(saat) ? saat : undefined;
    if (!zaman || Date.parse(resmi + 'T' + zaman + ':00+03:00') > simdi) {
      return { tarih: resmi, tur: 'resmi' as const, saat: zaman };
    }
  }
  if (gecerliTarih(kayitli) && kayitli >= bugun) return { tarih: kayitli, tur: 'kullanici' as const };
  return { tarih: '', tur: 'yok' as const };
}

export function sayacMetni(plan: ReturnType<typeof planSinavTarihi>, bugun: string) {
  if (!plan.tarih) return 'Aktif sınav tarihi yok';
  const gun = (Date.parse(plan.tarih) - Date.parse(bugun)) / 864e5;
  if (plan.tur === 'kullanici') return gun ? 'Hedefinize ' + gun + ' gün kaldı' : 'Hedef gününüz bugün';
  return gun ? 'Sınava ' + gun + ' gün kaldı' : 'Sınavınız bugün';
}

export function dugumYolu(kok: GysAgacDugum, id: string): GysAgacDugum[] {
  if (kok.id === id) return [kok];
  for (const cocuk of kok.cocuklar ?? []) {
    const alt = dugumYolu(cocuk, id);
    if (alt.length) return [kok, ...alt];
  }
  return [];
}

/**
 * Sonsuz Test (Rastgele Akış) modu için havuzdan art arda aynı soruyu getirmeden
 * yeni kombinatoryal şıklarla sonraki soruyu üretir.
 */
export function sonsuzSonrakiSoru(
  havuz: readonly GysSoru[],
  sonSoruId: string | null,
  mod: SinavModu = 'klasik',
  rng: () => number = guvenliRastgele
): HazirSoru | null {
  if (!havuz.length) return null;
  const adaylar = havuz.length > 1 && sonSoruId ? havuz.filter((s) => s.id !== sonSoruId) : havuz;
  const secilen = adaylar[Math.floor(rng() * adaylar.length)] ?? havuz[0];
  return soruyuHazirla(secilen, mod, rng);
}

/**
 * Konunun soruları. `anahtarlar` varsa yalnız bu sözcükleri (soru, kaynak, açıklama, ders, bölüm içinde) taşıyan sorular;
 * yoksa konunun bölümlerindeki sorular. Başka dersten tamamlama yapılmaz.
 */
/** Konunun yalnız tanımlı çalışma bölümlerine ait soruları döndürür; konu dışı sızıntıyı önler. */
export function konuSorulariniBul(k: { bolumler: string[]; anahtarlar?: string[] }, tumSorular: readonly GysSoru[]): GysSoru[] {
  const bolumSet = new Set(k.bolumler);
  return tumSorular.filter((s) => !s.pasif && bolumSet.has(s.bolum));
}
