// GYS kişisel çalışma verisi (sürüm 2): sınav yoluna göre ayrılmış istatistik, tekrar, oturum ve göç.
// Saf fonksiyonlar; localStorage erişimi src/scripts/gys-depo.ts içindedir.
//
// Ayrım: "hatalar" geçmişte yapılan yanlışların kaydıdır (hataSayisi hiç azalmaz). Aktif tekrar listesi
// yalnız son cevabı yanlış olan sorulardır (sonDogru=false). Doğru cevap aktif listeden çıkarır, geçmişi silmez.
import type { HataKaydi, HazirSoru, SinavModu, SoruKisiselIstatistik, GysSoru } from './gys-motor';

export const DEPO_SURUM = 2 as const;
export const VARSAYILAN_HEDEF = 50;
export const ZAYIF_ESIK_COZUM = 10;
export const ZAYIF_ESIK_ORAN = 80;

export type Adet = string;
export interface Tercihler {
  adet: Adet;
  mod: SinavModu;
  seviye: string;
  /** Eski tek ders seçimi (geriye uyumluluk); yeni sürüm `dersler` kullanır. */
  kanun: string;
  /** Seçilen dersler; boşsa bütün dersler. */
  dersler: string[];
  /** Seçilen alt başlıklar (bölüm kimlikleri); bir dersten hiç seçilmemişse o dersin tamamı. */
  bolumler: string[];
  /** Ana sayfadaki test cümlesinin konusu: konu düğümü kimliği, `mulakat` ya da boş (karışık). */
  konu: string;
}

export interface DenemeOzeti {
  tarih: string;
  ad: string;
  toplam: number;
  dogru: number;
  yanlis: number;
  bos: number;
  puan: number;
  sureSn: number;
  /** Resmî soru sayısıyla yapılan tam deneme mi (baraj değerlendirmesi yalnız bunda). */
  tam: boolean;
  soruSurumu?: string;
}

export const OGRENME_MODLARI = ['klasik', 'dortlu', 'uclu', 'ikili', 'deneme', 'mulakat', 'sozlu'] as const;
type OgrenmeModu = typeof OGRENME_MODLARI[number];
export type OgrenmeOlcumu = { surum: string; mod: OgrenmeModu; ilk: { adet: number; dogru: number }; tekrar: { adet: number; dogru: number } };

export interface SinavVerisi {
  cozum: number;
  dogru: number;
  hatalar: Record<string, HataKaydi>;
  gecmis: Record<string, SoruKisiselIstatistik>;
  kayitli: string[];
  gunluk: Record<string, { cozum: number; dogru: number }>;
  /** Tarih (YYYY-MM-DD) → kategori/ders kimliği → günlük çözüm ve doğru sayısı. */
  gunlukKonu?: Record<string, Record<string, { cozum: number; dogru: number }>>;
  denemeler: DenemeOzeti[];
  /** Konu testleri: "konuId:sıra" → son sonuç. */
  testler: Record<string, { dogru: number; toplam: number; tarih: string }>;
  ogrenme?: OgrenmeOlcumu[];
}

/** Oturumda saklanan soru: şık sırası korunur, soru metni havuzdan yeniden bulunur. */
export interface PaketSoru {
  id: string;
  siklar: { harf: string; metin: string; dogru: boolean }[];
  dogruHarf: string;
  dogruHarfler: string[];
  cokluSecim: boolean;
  /** Havuzda olmayan (kullanıcı/topluluk) soru ise tamamı saklanır. */
  ozel?: GysSoru;
}

export type OturumTuru = 'test' | 'sonsuz' | 'yaris' | 'hata' | 'kayitli' | 'konu' | 'zayif' | 'deneme' | 'topluluk' | 'mulakat';

/** Mülakat soruları bütün unvanlarda ortaktır; istatistikleri tek bir kova altında tutulur. */
export const MULAKAT_ANAHTARI = 'ortak/mulakat';

export interface Oturum {
  motor: 'calisma' | 'deneme';
  tur: OturumTuru;
  ad: string;
  anahtar: string;
  dugumId: string;
  mulakatUnvan?: string;
  mod: SinavModu;
  sorular: PaketSoru[];
  /** Soru sırası → verilen cevap ("A", "A,C" ya da süre dolunca ""). Denemede null = boş. */
  cevaplar: Record<string, string>;
  idx: number;
  dogru: number;
  cozulen: number;
  seri: number;
  puan: number;
  yanlislar: string[];
  /** Sınırsız modda havuz kimlikleri ve son soru. */
  havuz?: string[];
  /** Deneme: bitiş anı (ms), süre (dk), işaretli sorular. */
  bitis?: number;
  sureDk?: number;
  isaretli?: number[];
  resmiAdet?: number;
  resmiKapsamTam?: boolean;
  /** Denemenin veya sürümlü çalışma paketinin havuz sürümü. */
  soruSurumu?: string;
  /** Kısa çalışmayı oluşturan başlangıç paketinin sırası. */
  baslangicParcasi?: number;
  baraj?: number;
  /** Konu testi ise "konuId:sıra"; bitince sonucu kaydedilir. */
  testKimligi?: string;
  baslangic: number;
  guncelleme: number;
}

/** Hatırlatma kartı tercihleri. */
export interface KartAyar {
  /** Cevap baştan açık mı (false: dokununca açılır). */
  cevapAcik: boolean;
  /** Eski varsayılanı kullanıcının açıkça yaptığı seçimden ayırır. */
  cevapSecildi?: true;
  /** Kartlar her açılışta rastgele sırayla gelir. */
  rastgele: boolean;
  /** Otomatik oynatmada bir yüzün ekranda kalma süresi (sn). */
  sure: number;
  /** Otomatik oynatmada kartı sesli okur (tarayıcının Türkçe sesi). */
  ses: boolean;
}

export const VARSAYILAN_KART_AYAR: KartAyar = { cevapAcik: true, rastgele: true, sure: 6, ses: false };

export interface TekrarDurumu {
  aralik: number;
  zorluk: number;
  sonraki: string;
  tekrar: number;
}

export interface OkumaDurumu {
  /** Okuma türü + süzgeç → son konum. */
  konum: Record<string, number>;
  kartTekrar: string[];
  notKayitli: string[];
  /** Kullanıcının gizlediği kartlar (desteden çıkar, istenirse geri alınır). */
  kartGizli: string[];
  kartAyar: KartAyar;
  /** Aralıklı tekrar planı: kart kimliği → sonraki tekrar tarihi. */
  kartPlan?: Record<string, TekrarDurumu>;
}

export interface Depo {
  surum: typeof DEPO_SURUM;
  seciliDugumId: string;
  secimOnayli: boolean;
  tercih: Tercihler;
  gunlukHedef: number;
  otomatikGecis: boolean;
  /** Kullanıcının yazdığı sınav günü (YYYY-AA-GG); kalan gün ve günlük pay bununla hesaplanır. */
  sinavTarihleri: Record<string, string>;
  /** false ise cevaptan sonraki teşvik satırı gösterilmez. */
  tesvik?: false;
  sinavlar: Record<string, SinavVerisi>;
  oturum: Oturum | null;
  okuma: OkumaDurumu;
  goc?: { kaynak: 'v1'; tarih: string; anahtar: string };
}

export const VARSAYILAN_TERCIH: Tercihler = { adet: '20', mod: 'klasik', seviye: '', kanun: '', dersler: [], bolumler: [], konu: '' };

export function bosSinavVerisi(): SinavVerisi {
  return { cozum: 0, dogru: 0, hatalar: {}, gecmis: {}, kayitli: [], gunluk: {}, denemeler: [], testler: {} };
}

export function bosDepo(kokId: string): Depo {
  return {
    surum: DEPO_SURUM,
    seciliDugumId: kokId,
    secimOnayli: false,
    tercih: { ...VARSAYILAN_TERCIH },
    sinavTarihleri: {},
    gunlukHedef: VARSAYILAN_HEDEF,
    otomatikGecis: false,
    sinavlar: {},
    oturum: null,
    okuma: { konum: {}, kartTekrar: [], notKayitli: [], kartGizli: [], kartAyar: { ...VARSAYILAN_KART_AYAR } },
  };
}

export function kartAyarTemizle(v: unknown): KartAyar {
  const k = nesne(v);
  const sure = Number(k.sure);
  const cevapSecildi = k.cevapSecildi === true;
  return {
    cevapAcik: cevapSecildi && typeof k.cevapAcik === 'boolean' ? k.cevapAcik : VARSAYILAN_KART_AYAR.cevapAcik,
    ...(cevapSecildi ? { cevapSecildi: true } : {}),
    rastgele: k.rastgele === undefined ? VARSAYILAN_KART_AYAR.rastgele : Boolean(k.rastgele),
    sure: [4, 6, 8, 12].includes(sure) ? sure : VARSAYILAN_KART_AYAR.sure,
    ses: Boolean(k.ses),
  };
}

const sayi = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const nesne = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {});
const metinler = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);

export function tercihTemizle(v: unknown): Tercihler {
  const t = nesne(v);
  return {
    adet:
      typeof t.adet === 'string' && /^\d+$/.test(t.adet) && Number(t.adet) >= 0 && Number(t.adet) <= 500
        ? t.adet
        : VARSAYILAN_TERCIH.adet,
    mod: t.mod === 'ikili' || t.mod === 'uclu' || t.mod === 'dortlu' ? t.mod : 'klasik',
    seviye: typeof t.seviye === 'string' ? t.seviye : '',
    kanun: typeof t.kanun === 'string' ? t.kanun : '',
    // Eski tek ders tercihi çoklu seçime taşınır.
    dersler: Array.isArray(t.dersler) ? metinler(t.dersler) : typeof t.kanun === 'string' && t.kanun ? [t.kanun] : [],
    bolumler: metinler(t.bolumler),
    konu: typeof t.konu === 'string' ? t.konu : '',
  };
}

function hatalarTemizle(v: unknown): Record<string, HataKaydi> {
  const cikti: Record<string, HataKaydi> = {};
  for (const [id, h] of Object.entries(nesne(v))) {
    const k = nesne(h);
    if (!sayi(k.hataSayisi)) continue;
    cikti[id] = { soruId: id, tarih: typeof k.tarih === 'string' ? k.tarih : '', hataSayisi: sayi(k.hataSayisi), sonDogru: Boolean(k.sonDogru) };
  }
  return cikti;
}

function gecmisTemizle(v: unknown): Record<string, SoruKisiselIstatistik> {
  const cikti: Record<string, SoruKisiselIstatistik> = {};
  for (const [id, g] of Object.entries(nesne(v))) {
    const k = nesne(g);
    if (!sayi(k.cozum)) continue;
    cikti[id] = { cozum: sayi(k.cozum), dogru: sayi(k.dogru), yanlis: sayi(k.yanlis) };
  }
  return cikti;
}

export function sinavVerisiTemizle(v: unknown): SinavVerisi {
  const s = nesne(v);
  const gunluk: SinavVerisi['gunluk'] = {};
  for (const [g, d] of Object.entries(nesne(s.gunluk))) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(g)) gunluk[g] = { cozum: sayi(nesne(d).cozum), dogru: sayi(nesne(d).dogru) };
  }
  const gunlukKonu: Record<string, Record<string, { cozum: number; dogru: number }>> = {};
  for (const [g, konular] of Object.entries(nesne(s.gunlukKonu))) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) continue;
    const temizKonular: Record<string, { cozum: number; dogru: number }> = {};
    for (const [k, kd] of Object.entries(nesne(konular))) {
      const c = sayi(nesne(kd).cozum);
      if (c > 0) temizKonular[k] = { cozum: c, dogru: Math.min(c, sayi(nesne(kd).dogru)) };
    }
    if (Object.keys(temizKonular).length) gunlukKonu[g] = temizKonular;
  }
  const ogrenme = (Array.isArray(s.ogrenme) ? s.ogrenme.slice(-80) : []).flatMap((ham): OgrenmeOlcumu[] => {
    const kayit = nesne(ham);
    const mod = kayit.mod as OgrenmeModu;
    const surum = kayit.surum;
    if (!OGRENME_MODLARI.includes(mod) || typeof surum !== 'string' || !/^[a-f0-9]{12}$/.test(surum)) return [];
    const temiz = (deger: unknown) => {
      const alan = nesne(deger);
      const adet = sayi(alan.adet);
      return { adet, dogru: Math.min(adet, sayi(alan.dogru)) };
    };
    return [{ surum, mod, ilk: temiz(kayit.ilk), tekrar: temiz(kayit.tekrar) }];
  });
  return {
    cozum: sayi(s.cozum),
    dogru: sayi(s.dogru),
    hatalar: hatalarTemizle(s.hatalar),
    gecmis: gecmisTemizle(s.gecmis),
    kayitli: metinler(s.kayitli),
    gunluk,
    ...(Object.keys(gunlukKonu).length ? { gunlukKonu } : {}),
    denemeler: Array.isArray(s.denemeler) ? s.denemeler.filter((d: unknown) => nesne(d).tarih).slice(-50) : [],
    ...(ogrenme.length ? { ogrenme } : {}),
    testler: Object.fromEntries(
      Object.entries(nesne(s.testler))
        .filter(([, v]) => sayi(nesne(v).toplam) > 0)
        .map(([k, v]) => [k, { dogru: sayi(nesne(v).dogru), toplam: sayi(nesne(v).toplam), tarih: String(nesne(v).tarih ?? '') }])
    ),
  };
}

/** Kaydedilmiş v2 depoyu okur; bozuk alanlar varsayılana döner, geçerli veri korunur. */
export function depoTemizle(ham: unknown, kokId: string, gecerliDugum: (id: string) => boolean): Depo {
  const d = nesne(ham);
  const bos = bosDepo(kokId);
  if (d.surum !== DEPO_SURUM) return bos;
  const sinavlar: Record<string, SinavVerisi> = {};
  for (const [k, v] of Object.entries(nesne(d.sinavlar))) sinavlar[k] = sinavVerisiTemizle(v);
  const okuma = nesne(d.okuma);
  const konum: Record<string, number> = {};
  for (const [k, v] of Object.entries(nesne(okuma.konum))) konum[k] = sayi(v);
  const secili = typeof d.seciliDugumId === 'string' && gecerliDugum(d.seciliDugumId) ? d.seciliDugumId : kokId;
  const oturum = nesne(d.oturum);
  const kartPlan: Record<string, TekrarDurumu> = {};
  for (const [id, p] of Object.entries(nesne(okuma.kartPlan))) {
    const k = nesne(p);
    if (typeof k.sonraki === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k.sonraki)) {
      kartPlan[id] = {
        aralik: sayi(k.aralik),
        zorluk: typeof k.zorluk === 'number' && Number.isFinite(k.zorluk) ? k.zorluk : 2.5,
        sonraki: k.sonraki,
        tekrar: sayi(k.tekrar),
      };
    }
  }
  return {
    ...bos,
    seciliDugumId: secili,
    secimOnayli: Boolean(d.secimOnayli),
    tercih: tercihTemizle(d.tercih),
    gunlukHedef: sayi(d.gunlukHedef) > 0 && sayi(d.gunlukHedef) <= 1000 ? sayi(d.gunlukHedef) : VARSAYILAN_HEDEF,
    otomatikGecis: Boolean(d.otomatikGecis),
    // Eski tek tarih yalnız kayıtlı tercihe taşınır.
    sinavTarihleri: Object.fromEntries(Object.entries({
      ...(typeof d.sinavTarihi === 'string' ? { [secili]: d.sinavTarihi } : {}),
      ...nesne(d.sinavTarihleri),
    }).filter((x): x is [string, string] => typeof x[1] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x[1]) && gecerliDugum(x[0]))),
    ...(d.tesvik === false ? { tesvik: false as const } : {}),
    sinavlar,
    oturum: Array.isArray(oturum.sorular) && oturum.sorular.length && typeof oturum.anahtar === 'string' ? (oturum as Oturum) : null,
    okuma: {
      konum,
      kartTekrar: metinler(okuma.kartTekrar),
      notKayitli: metinler(okuma.notKayitli),
      kartGizli: metinler(okuma.kartGizli),
      kartAyar: kartAyarTemizle(okuma.kartAyar),
      ...(Object.keys(kartPlan).length ? { kartPlan } : {}),
    },
    goc: d.goc,
  };
}

/** Sürüm 1 anahtarlarından okunan ham veriler. Hiçbiri silinmez; geri dönüş için yerinde kalır. */
export interface V1Veri {
  durum: unknown;
  kayitli: unknown;
  bugun: unknown;
  otomatik: string | null;
}

/**
 * Sürüm 1 → 2 göçü (kullanıcı kararı 02.12.2026): sınav ayrımı olmayan eski istatistikler bir kez,
 * kullanıcının o an seçili sınavına aktarılır.
 */
export function v1denGoc(
  v1: V1Veri,
  kokId: string,
  gecerliDugum: (id: string) => boolean,
  anahtarBul: (dugumId: string) => string,
  bugun: string
): Depo {
  const depo = bosDepo(kokId);
  const d = nesne(v1.durum);
  const secili = typeof d.seciliDugumId === 'string' && gecerliDugum(d.seciliDugumId) ? d.seciliDugumId : kokId;
  depo.seciliDugumId = secili;
  depo.secimOnayli = Boolean(d.secimOnayli) || secili !== kokId;
  depo.tercih = tercihTemizle({ ...nesne(d.tercih), kanun: typeof d.sonKanun === 'string' ? d.sonKanun : '' });
  depo.otomatikGecis = v1.otomatik === '1';

  const kayitli = metinler(v1.kayitli);
  const b = nesne(v1.bugun);
  const veriVar = sayi(d.toplamCozulen) > 0 || Object.keys(nesne(d.hatalar)).length > 0 || kayitli.length > 0;
  if (!veriVar) return depo;

  const anahtar = anahtarBul(secili);
  const s = bosSinavVerisi();
  s.cozum = sayi(d.toplamCozulen);
  s.dogru = Math.min(s.cozum, sayi(d.toplamDogru));
  s.hatalar = hatalarTemizle(d.hatalar);
  s.gecmis = gecmisTemizle(d.soruGecmisi);
  s.kayitli = kayitli;
  if (typeof b.tarih === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.tarih) && sayi(b.adet)) {
    // Eski günlük sayaçta doğru sayısı tutulmuyordu; yalnız çözülen adet aktarılır.
    s.gunluk[b.tarih] = { cozum: sayi(b.adet), dogru: 0 };
  }
  depo.sinavlar[anahtar] = s;
  depo.goc = { kaynak: 'v1', tarih: bugun, anahtar };
  return depo;
}

/** Bir cevabı sınav verisine işler. */
export function cevapKaydet(v: SinavVerisi, soruId: string, dogru: boolean, tarih: string, konu?: string): void {
  v.cozum++;
  const g = v.gecmis[soruId] ?? { cozum: 0, dogru: 0, yanlis: 0 };
  g.cozum++;
  const gun = v.gunluk[tarih] ?? { cozum: 0, dogru: 0 };
  gun.cozum++;
  if (dogru) {
    v.dogru++;
    g.dogru++;
    gun.dogru++;
    if (v.hatalar[soruId]) v.hatalar[soruId].sonDogru = true;
  } else {
    g.yanlis++;
    const h = v.hatalar[soruId];
    v.hatalar[soruId] = { soruId, tarih, hataSayisi: (h?.hataSayisi ?? 0) + 1, sonDogru: false };
  }
  v.gecmis[soruId] = g;
  v.gunluk[tarih] = gun;
  if (konu) {
    v.gunlukKonu = v.gunlukKonu ?? {};
    const gunK = v.gunlukKonu[tarih] ?? {};
    const k = gunK[konu] ?? { cozum: 0, dogru: 0 };
    k.cozum++;
    if (dogru) k.dogru++;
    gunK[konu] = k;
    v.gunlukKonu[tarih] = gunK;
  }
}

/** Önceki sürümlerin toplu sayılarından ilk cevap geçmişi tahmin edilmez. */
export function ogrenmeCevabiKaydet(v: SinavVerisi, soruId: string, dogru: boolean, tarih: string, konu: string, surum: string, mod: OgrenmeModu) {
  const tur = mod !== 'sozlu' && v.gecmis[soruId]?.cozum ? 'tekrar' : 'ilk';
  const olcumler = v.ogrenme ??= [];
  let olcum = olcumler.find((o) => o.surum === surum && o.mod === mod);
  if (!olcum) {
    olcum = { surum, mod, ilk: { adet: 0, dogru: 0 }, tekrar: { adet: 0, dogru: 0 } };
    olcumler.push(olcum);
    if (olcumler.length > 80) olcumler.shift();
  }
  olcum[tur].adet++;
  if (dogru) olcum[tur].dogru++;
  cevapKaydet(v, soruId, dogru, tarih, konu);
}

/**
 * Gösterim için toplam: seçili sınavın verisine ortak mülakat çalışmasını ekler (çözülen, doğru, günlük ve soru geçmişi).
 * Hatalar, kayıtlılar, denemeler ve testler kasıtlı olarak yalnız seçili sınavdan gelir; yeni nesne döner, depo değişmez.
 */
export function mulakatliToplam(v: SinavVerisi, mulakat: SinavVerisi | undefined): SinavVerisi {
  if (!mulakat || mulakat === v || (!mulakat.cozum && !mulakat.kayitli.length && !Object.keys(mulakat.hatalar).length)) return v;
  const gunluk = { ...v.gunluk };
  for (const [t, g] of Object.entries(mulakat.gunluk)) {
    const x = gunluk[t] ?? { cozum: 0, dogru: 0 };
    gunluk[t] = { cozum: x.cozum + g.cozum, dogru: x.dogru + g.dogru };
  }
  const gunlukKonu: Record<string, Record<string, { cozum: number; dogru: number }>> = {};
  for (const kaynak of [v.gunlukKonu, mulakat.gunlukKonu]) {
    if (!kaynak) continue;
    for (const [t, konular] of Object.entries(kaynak)) {
      gunlukKonu[t] = gunlukKonu[t] ?? {};
      for (const [k, kd] of Object.entries(konular)) {
        const x = gunlukKonu[t][k] ?? { cozum: 0, dogru: 0 };
        gunlukKonu[t][k] = { cozum: x.cozum + kd.cozum, dogru: x.dogru + kd.dogru };
      }
    }
  }
  return {
    ...v,
    cozum: v.cozum + mulakat.cozum,
    dogru: v.dogru + mulakat.dogru,
    gunluk,
    ...(Object.keys(gunlukKonu).length ? { gunlukKonu } : {}),
    gecmis: { ...mulakat.gecmis, ...v.gecmis },
    hatalar: { ...mulakat.hatalar, ...v.hatalar },
    kayitli: [...new Set([...v.kayitli, ...mulakat.kayitli])],
  };
}

/** Aktif tekrar listesindeki benzersiz sorular (aynı soru kaç kez yanlış yapılmış olursa olsun bir kez). */
export function bekleyenHatalar(v: SinavVerisi, mevcut?: (id: string) => boolean): string[] {
  return Object.values(v.hatalar)
    .filter((h) => h.hataSayisi > 0 && !h.sonDogru && (!mevcut || mevcut(h.soruId)))
    .map((h) => h.soruId);
}

export type HataDonemi = 'tumu' | 'gunluk' | 'haftalik' | 'aylik';

export function gunOnce(bugun: string, gun: number): string {
  const d = new Date(`${bugun}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - gun);
  return d.toISOString().slice(0, 10);
}

/** Dönem süzgeci: son yanlış tarihine göre. Hafta ve ay bugün dahil son 7 / 30 gündür. */
export function hataDonemSuz(v: SinavVerisi, ids: string[], donem: HataDonemi, bugun: string): string[] {
  if (donem === 'tumu') return ids;
  const sinir = donem === 'gunluk' ? bugun : gunOnce(bugun, donem === 'haftalik' ? 6 : 29);
  return ids.filter((id) => (v.hatalar[id]?.tarih ?? '') >= sinir);
}

/** En sık yanlış yapılan sorular (çözülmüş olanlar dahil; geçmiş kaydıdır). */
export function enCokYanlis(v: SinavVerisi, mevcut: (id: string) => boolean, adet = 20): HataKaydi[] {
  return Object.values(v.hatalar)
    .filter((h) => h.hataSayisi > 0 && mevcut(h.soruId))
    .sort((a, b) => b.hataSayisi - a.hataSayisi || (b.tarih > a.tarih ? 1 : -1))
    .slice(0, adet);
}

export interface KonuGrubu {
  konu: string;
  ids: string[];
}

/** Soruları konuya göre gruplar. Boş grup üretmez; en kalabalık konu önce gelir. */
export function konuyaGoreGrupla(ids: readonly string[], konuBul: (id: string) => string | undefined): KonuGrubu[] {
  const m = new Map<string, string[]>();
  for (const id of ids) {
    const k = konuBul(id);
    if (!k) continue;
    const liste = m.get(k) ?? [];
    liste.push(id);
    m.set(k, liste);
  }
  return [...m.entries()].map(([konu, liste]) => ({ konu, ids: liste })).sort((a, b) => b.ids.length - a.ids.length || a.konu.localeCompare(b.konu, 'tr'));
}

export interface DersDurumu {
  konu: string;
  cozum: number;
  dogru: number;
  yanlis: number;
  bekleyen: number;
  oran: number;
}

export function dersDurumlari(v: SinavVerisi, konuBul: (id: string) => string | undefined): DersDurumu[] {
  const m = new Map<string, DersDurumu>();
  const al = (k: string) => m.get(k) ?? { konu: k, cozum: 0, dogru: 0, yanlis: 0, bekleyen: 0, oran: 0 };
  for (const [id, g] of Object.entries(v.gecmis)) {
    const k = konuBul(id);
    if (!k) continue;
    const d = al(k);
    d.cozum += g.cozum;
    d.dogru += g.dogru;
    d.yanlis += g.yanlis;
    m.set(k, d);
  }
  for (const id of bekleyenHatalar(v)) {
    const k = konuBul(id);
    if (!k) continue;
    const d = al(k);
    d.bekleyen++;
    m.set(k, d);
  }
  return [...m.values()].map((d) => ({ ...d, oran: d.cozum ? Math.round((d.dogru / d.cozum) * 100) : 0 }));
}

/**
 * Zayıf konular: en az ZAYIF_ESIK_COZUM cevap verilmiş ve doğruluğu eşiğin altında kalan konular.
 * Yeterli veri yoksa boş döner; az veriyle kullanıcı hakkında hüküm verilmez.
 */
export function zayifKonular(durumlar: DersDurumu[], minCozum = ZAYIF_ESIK_COZUM, esik = ZAYIF_ESIK_ORAN): DersDurumu[] {
  return durumlar
    .filter((d) => d.cozum >= minCozum && d.oran < esik)
    .sort((a, b) => a.oran - b.oran || b.bekleyen - a.bekleyen || b.cozum - a.cozum);
}

/** Son `gun` günün (bugün dahil) günlük çözüm serisi, eskiden yeniye. */
export function gunSerisi(v: SinavVerisi, bugun: string, gun = 7): { tarih: string; cozum: number; dogru: number }[] {
  return Array.from({ length: gun }, (_, i) => {
    const tarih = gunOnce(bugun, gun - 1 - i);
    return { tarih, ...(v.gunluk[tarih] ?? { cozum: 0, dogru: 0 }) };
  });
}

export function gunEkle(bugun: string, gun: number): string {
  const d = new Date(`${bugun}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + gun);
  return d.toISOString().slice(0, 10);
}

/** Hafif FSRS/SM-2 aralıklı tekrar planlayıcısı (1=Tekrar, 2=Zor, 3=İyi, 4=Kolay). */
export function tekrarHesapla(mevcut: TekrarDurumu | undefined, derece: 1 | 2 | 3 | 4, bugun: string): TekrarDurumu {
  const oncekiAralik = mevcut?.aralik ?? 0;
  const oncekiZorluk = mevcut?.zorluk ?? 2.5;
  const tekrar = (mevcut?.tekrar ?? 0) + 1;
  if (derece === 1) {
    return { aralik: 0, zorluk: Math.max(1.3, oncekiZorluk - 0.2), sonraki: bugun, tekrar };
  }
  const aralik =
    derece === 2
      ? Math.max(1, oncekiAralik < 1 ? 1 : Math.round(oncekiAralik * 1.2))
      : derece === 3
        ? oncekiAralik < 1 ? 3 : Math.max(2, Math.round(oncekiAralik * oncekiZorluk * 0.85))
        : oncekiAralik < 1 ? 7 : Math.max(4, Math.round(oncekiAralik * oncekiZorluk * 1.2));
  const zorluk = Math.min(3.2, Math.max(1.3, oncekiZorluk + (derece === 4 ? 0.15 : derece === 2 ? -0.15 : 0)));
  return { aralik, zorluk, sonraki: gunEkle(bugun, aralik), tekrar };
}

/** Tekrar zamanı gelmiş (sonraki <= bugun) kart sayısı. */
export function tekrarZamaniGelenSayisi(plan: Record<string, TekrarDurumu> | undefined, ids: readonly string[], bugun: string): number {
  if (!plan) return 0;
  let n = 0;
  for (const id of ids) {
    const p = plan[id];
    if (p && p.sonraki <= bugun) n++;
  }
  return n;
}

/** Bugün veya dün başlayarak geriye doğru kesintisiz soru çözülen gün sayısını (seri) döndürür. */
export function gunlukSeri(v: SinavVerisi, bugun: string): number {
  const bugunCozum = v.gunluk[bugun]?.cozum ?? 0;
  let offset = bugunCozum > 0 ? 0 : 1;
  let seri = 0;
  while (offset < 3650) {
    const t = gunOnce(bugun, offset);
    if ((v.gunluk[t]?.cozum ?? 0) > 0) {
      seri++;
      offset++;
    } else {
      break;
    }
  }
  return seri;
}

/** Son `gun` günün toplamı (bugün dahil). */
export function donemToplami(v: SinavVerisi, bugun: string, gun: number): { cozum: number; dogru: number } {
  return gunSerisi(v, bugun, gun).reduce((a, g) => ({ cozum: a.cozum + g.cozum, dogru: a.dogru + g.dogru }), { cozum: 0, dogru: 0 });
}

/** Son `gun` gün için (bugün dahil: 1=bugün, 7=son 7 gün, 30=son 30 gün) kategori/ders bazında çözüm, doğru, yanlış ve puan (0–100) döndürür. */
export function donemDersDurumlari(v: SinavVerisi, bugun: string, gun: number): DersDurumu[] {
  const sinir = gunOnce(bugun, Math.max(0, gun - 1));
  const m = new Map<string, DersDurumu>();
  for (const [tarih, konular] of Object.entries(v.gunlukKonu ?? {})) {
    if (tarih < sinir || tarih > bugun) continue;
    for (const [konu, d] of Object.entries(konular)) {
      const mevcut = m.get(konu) ?? { konu, cozum: 0, dogru: 0, yanlis: 0, bekleyen: 0, oran: 0 };
      mevcut.cozum += d.cozum;
      mevcut.dogru += d.dogru;
      mevcut.yanlis += Math.max(0, d.cozum - d.dogru);
      m.set(konu, mevcut);
    }
  }
  return [...m.values()].map((d) => ({ ...d, oran: d.cozum ? Math.round((d.dogru / d.cozum) * 100) : 0 }));
}

/** Belirli dönemdeki (veya tüm) denemelerin sayısı ve ortalama puanı. */
export function donemDenemeOzeti(v: SinavVerisi, bugun: string, gun?: number): { adet: number; ortalamaPuan: number } {
  const sinir = gun ? gunOnce(bugun, Math.max(0, gun - 1)) : '';
  const liste = v.denemeler.filter((d) => !sinir || d.tarih.slice(0, 10) >= sinir);
  if (!liste.length) return { adet: 0, ortalamaPuan: 0 };
  const toplam = liste.reduce((a, d) => a + d.puan, 0);
  return { adet: liste.length, ortalamaPuan: Math.round(toplam / liste.length) };
}

export const oran = (dogru: number, toplam: number) => (toplam > 0 ? Math.round((dogru / toplam) * 100) : 0);

/** Cevap karşılaştırması: çoklu seçimde bütün doğru şıklar ve yalnız onlar seçilmelidir. */
export function cevapDogruMu(s: Pick<PaketSoru, 'cokluSecim' | 'dogruHarf' | 'dogruHarfler'>, cevap: string): boolean {
  if (s.cokluSecim) {
    const secilen = [...new Set(cevap.split(',').filter(Boolean))].sort().join(',');
    return secilen.length > 0 && secilen === [...s.dogruHarfler].sort().join(',');
  }
  return cevap === s.dogruHarf;
}

export interface DenemeSonucu {
  toplam: number;
  dogru: number;
  yanlis: number;
  bos: number;
  puan: number;
}

/** Deneme puanı 100 üzerinden doğru oranıdır; yanlış doğruyu götürmez (eski sonuç ekranıyla aynı hesap). */
export function denemeDegerlendir(sorular: Pick<PaketSoru, 'cokluSecim' | 'dogruHarf' | 'dogruHarfler'>[], cevaplar: Record<string, string>): DenemeSonucu {
  let dogru = 0;
  let yanlis = 0;
  let bos = 0;
  sorular.forEach((s, i) => {
    const c = cevaplar[String(i)];
    if (c === undefined || c === '') bos++;
    else if (cevapDogruMu(s, c)) dogru++;
    else yanlis++;
  });
  const toplam = sorular.length;
  return { toplam, dogru, yanlis, bos, puan: toplam ? Math.round((dogru / toplam) * 100) : 0 };
}

export function paketle(h: HazirSoru, havuzda: boolean): PaketSoru {
  return {
    id: h.soru.id,
    siklar: h.siklar.map((s) => ({ ...s })),
    dogruHarf: h.dogruHarf,
    dogruHarfler: [...h.dogruHarfler],
    cokluSecim: h.cokluSecim,
    ...(havuzda ? {} : { ozel: h.soru }),
  };
}

/** Paketlenmiş soruyu havuzdan yeniden kurar; havuzdan kalkmış soru atlanır. */
export function paketAc(p: PaketSoru, soruBul: (id: string) => GysSoru | undefined): HazirSoru | null {
  const soru = soruBul(p.id) ?? p.ozel;
  if (!soru) return null;
  return { soru, siklar: p.siklar, dogruHarf: p.dogruHarf, dogruHarfler: p.dogruHarfler, cokluSecim: p.cokluSecim, varyasyonSayisi: 1 };
}

/** Şık metninin kararlı kimliği (FNV-1a 32 bit). Topluluk dağılımı harfe değil şık metnine göre tutulur. */
export function sikKimligi(metin: string): string {
  const n = metin.normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr');
  let h = 0x811c9dc5;
  for (let i = 0; i < n.length; i++) {
    h ^= n.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Topluluk ilk cevap oranına göre zorluk; az veride (30 cevaptan az) değerlendirme yapılmaz. */
export function toplulukZorlugu(ilkCevap: number, dogru: number): 'Kolay' | 'Orta' | 'Zor' | null {
  if (ilkCevap < 30) return null;
  const o = (dogru / ilkCevap) * 100;
  return o >= 75 ? 'Kolay' : o >= 45 ? 'Orta' : 'Zor';
}

export function sureMetni(sn: number): string {
  const s = Math.max(0, Math.round(sn));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const kalan = s % 60;
  return sa ? `${sa}:${String(dk).padStart(2, '0')}:${String(kalan).padStart(2, '0')}` : `${String(dk).padStart(2, '0')}:${String(kalan).padStart(2, '0')}`;
}

/**
 * Ders ve alt başlık seçimine göre havuz. Ders seçilmemişse bütün dersler; bir dersten alt başlık seçilmişse o dersten
 * yalnız seçilen alt başlıklar, seçilmemişse dersin tamamı gelir.
 */
export function secimeGoreSuz<T extends { kanun: string; bolum: string }>(havuz: readonly T[], dersler: readonly string[], bolumler: readonly string[]): T[] {
  const d = new Set(dersler);
  const b = new Set(bolumler);
  const bolumluDers = new Set([...b].map((x) => x.split(':')[0]));
  return havuz.filter((s) => {
    if (d.size && !d.has(s.kanun)) return false;
    if (b.size && bolumluDers.has(s.kanun) && !b.has(s.bolum)) return false;
    return true;
  });
}

/** Konu havuzunu kimliğe göre sıralayıp en çok `boy` soruluk numaralı testlere böler (kararlı). */
export function konuTestleri(ids: readonly string[], boy = 10): string[][] {
  const sirali = [...new Set(ids)].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
  const testler: string[][] = [];
  for (let i = 0; i < sirali.length; i += boy) testler.push(sirali.slice(i, i + boy));
  // Son test çok kısaysa (3 sorudan az) bir öncekiyle birleşir.
  if (testler.length > 1 && testler[testler.length - 1].length < 3) testler[testler.length - 2].push(...testler.pop()!);
  return testler;
}

/** Mülakat sorusunun kimliği: test ve kart destesi aynı kimliği kullanır (sunucu en çok 65 karakter kabul eder). */
export function mulakatSoruKimligi(hamId: string | number): string {
  return `mul-${String(hamId).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 46)}-${sikKimligi(String(hamId))}`;
}
