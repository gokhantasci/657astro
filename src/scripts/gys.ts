// gys.657.com.tr çalışma uygulaması (V6). Eski sürümün bütün işlevleri korunur; envanter: docs/gys-v6-faz0-analiz.md.
// Kişisel veri sınav yoluna göre ayrılır (lib/gys-calisma.ts); deneme ayrı motordur (gys-deneme.ts).
import { canliSinavBagla } from './canli-sinav';
import { platformSayacYenile } from './platform-sayac';
import { mulakatPaneliniBagla } from './gys-mulakat';
import { mulakatCeldiricileriUret, type HamMulakat } from '../lib/gys-mulakat-celdirici';
import { sonucAnalizEt, type SonucAnalizi } from '../lib/gys-sonuc-analiz';
import { konuHavuzu, tamamlananKonularKaydet, tamamlananKonularOku, type GysKonu } from './gys-ux';
import {
  dugumBolumleri,
  dugumBul,
  dugumSorulari,
  dugumYolu,
  havuzMuhtemelSoruSayisi,
  karistir,
  kitapcikOlustur,
  sonsuzSonrakiSoru,
  soruMuhtemelSayisi,
  soruyuHazirla,
  type GysAgacDugum,
  type GysSoru,
  type GysUnvan,
  type HazirSoru,
  type SinavModu,
  type Zorluk,
} from '../lib/gys-motor';
import { kapsamDugumu, yolAnahtari } from '../lib/gys-kategori';
import {
  bekleyenHatalar,
  bosSinavVerisi,
  cevapDogruMu,
  cevapKaydet,
  dersDurumlari,
  donemToplami,
  enCokYanlis,
  gunSerisi,
  hataDonemSuz,
  konuyaGoreGrupla,
  oran,
  paketAc,
  paketle,
  sikKimligi,
  sureMetni,
  zayifKonular,
  ZAYIF_ESIK_COZUM,
  type Adet,
  type DenemeOzeti,
  type HataDonemi,
  type Oturum,
  type OturumTuru,
  type SinavVerisi,
  MULAKAT_ANAHTARI,
} from '../lib/gys-calisma';
import { bugunIstanbul, depoKaydet, depoYukle, sinavVerisi } from './gys-depo';
import { sihirbazKur } from './gys-sihirbaz';
import { denemeKur } from './gys-deneme';
import { okumaKur, type KartKaydi, type Kitapcik, type SureKaydi } from './gys-okuma';
import { resmiTestKitapcigiHtml } from '../lib/gys-belge-uretici';
import { soruDuzMetin, soruMetniHtml } from '../lib/gys-soru-bicim';
import { kartlarKur } from './gys-kartlar';
import { dagilimGetir, ilkCevapGonder, ilkCevapGonderildiMi, toplulukHtml } from './gys-topluluk';

interface KanunTanim {
  id: string;
  ad: string;
  kisa: string;
  kaynak: string;
  bolumler?: { id: string; ad: string }[];
}
interface MufredatVeri {
  kanunlar: KanunTanim[];
  unvanlar: GysUnvan[];
  kitapciklar: Kitapcik[];
}
interface GenelSoruIstatistik {
  cozum: number;
  dogru: number;
  yanlis: number;
  oran: number | null;
}
interface ToplulukSorusu extends GysSoru {
  durum?: 'bekliyor' | 'onayli' | 'reddedildi';
  onayOy?: number;
  redOy?: number;
  kullaniciEkledi?: boolean;
}
interface TestSecenek {
  ad?: string;
  tur?: OturumTuru;
  ozelSorular?: GysSoru[];
  ilkSoru?: GysSoru;
  sonsuz?: boolean;
  yaris?: boolean;
  hedefAdet?: number;
  /** Seçili sınav yerine bu düğümün havuzu (ünite bağlantıları). */
  dugum?: GysAgacDugum;
  /** Kayıtlı tercih yerine bu şık modu (mülakat 2 şıktır). */
  mod?: SinavModu;
  /** İstatistiğin yazılacağı kova (varsayılan seçili sınav). */
  anahtar?: string;
}

const OZEL_STORE_KEY = '657:gys:ozel-sorular';
const GYS_API = '/_657-servis/api/gys/soru';
const GYS_ONERILEN_API = '/_657-servis/api/gys/onerilen';
const GYS_OYLA_API = '/_657-servis/api/gys/oyla';
const GYS_BILDIR_API = '/_657-servis/api/gys/bildir';
const OTO_SN = 3;

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** "Yazı İşleri Müdürü (80 Soru: …)" gibi adlardaki açıklama parantezini ve Ek-2 önekini atar. */
const sadeAd = (ad: string) => ad.replace(/\s*\([^)]*\d[^)]*\)\s*$/, '').replace(/^\s*Ek-\d+(?:\/[A-Za-z0-9]+)?\s*[·:\-–—]\s*/, '').trim();
const sayiTr = (n: number) => n.toLocaleString('tr-TR');

function indir(icerik: string, tur: string, dosyaAdi: string) {
  const url = URL.createObjectURL(new Blob([icerik], { type: tur }));
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const root = document.querySelector<HTMLElement>('[data-gys-app]');
if (root) {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)];
  const herYerde = <T extends HTMLElement = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

  const mufredat: MufredatVeri = JSON.parse($('#gys-mufredat-veri')?.textContent || '{}');
  const agacKok: GysAgacDugum = JSON.parse($('#gys-agac-veri')?.textContent || '{}').kok;
  const tumSorular: GysSoru[] = JSON.parse($('#gys-sorular-veri')?.textContent || '[]');
  const konularVeri: GysKonu[] = JSON.parse($('#gys-konular-veri')?.textContent || '[]');
  const yolMeta: Record<string, { yol: string; title: string }> = JSON.parse($('#gys-yol-meta')?.textContent || '{}');
  const belgeVeri: { kartlar: KartKaydi[]; sureler: SureKaydi[] } = JSON.parse(document.getElementById('gys-belge-veri')?.textContent || '{"kartlar":[],"sureler":[]}');
  const soruMap = new Map(tumSorular.map((s) => [s.id, s]));
  const kanunMap = new Map(mufredat.kanunlar.map((k) => [k.id, k]));
  const bolumAdMap = new Map<string, string>();
  for (const k of mufredat.kanunlar) {
    for (const b of k.bolumler ?? []) bolumAdMap.set(b.id, b.ad);
  }
  const kanunKisa = (id: string) => (id === 'mulakat' ? 'Mülakat' : kanunMap.get(id)?.kisa ?? id);
  const kanunAd = (id: string) => (id === 'mulakat' ? 'Sözlü mülakat soruları' : kanunMap.get(id)?.ad ?? kanunKisa(id));
  function bolumAd(kanun: string, bolumId: string): string {
    if (bolumId === 'mulakat:genel') return 'Genel Kültür ve Mesleki Mülakat';
    const kayit = bolumAdMap.get(bolumId);
    if (kayit) return kayit;
    const parca = (bolumId.split(':')[1] ?? bolumId).replace(/[-_]+/g, ' ').trim();
    if (!parca) return kanunKisa(kanun);
    return parca.charAt(0).toLocaleUpperCase('tr') + parca.slice(1);
  }
  const soruBul = (id: string) => soruMap.get(id);
  const soruKonusu = (id: string) => soruMap.get(id)?.kanun;
  const ilkBaslik = document.title;
  const TABAN = location.pathname.startsWith('/gys-app/') ? '/gys-app' : '';

  // ---- Kalıcı durum (sürüm 2) ----
  const gecerliDugum = (id: string) => Boolean(dugumBul(agacKok, id));
  const anahtarBul = (id: string) => yolAnahtari(agacKok, id);
  const depo = depoYukle(agacKok.id, gecerliDugum, anahtarBul);
  const kaydet = () => depoKaydet(depo);
  const aktifDugum = (): GysAgacDugum => dugumBul(agacKok, depo.seciliDugumId) ?? agacKok;
  const kapsam = () => kapsamDugumu(agacKok, depo.seciliDugumId);
  const aktifAnahtar = () => anahtarBul(depo.seciliDugumId);
  const veri = (anahtar = aktifAnahtar()): SinavVerisi => sinavVerisi(depo, anahtar);
  const secimAdi = (d: GysAgacDugum) => (d.id === agacKok.id ? 'Adalet Bakanlığı 2025 PGM' : sadeAd(d.ad));
  const havuz = (d: GysAgacDugum = aktifDugum()) => dugumSorulari(d, tumSorular);
  const SINAV_TARIHI_KEY = '657:gys:sinav-tarihi';
  let anaKonuSekme: 'konular' | 'testler' = 'konular';

  function sureSayisalMi(s: GysSoru): boolean {
    return /\b\d+\s*(gün|hafta|ay|yıl|saat|dakika|dk|tl|%|yüzde|kat|derece|yaş|bölüm|fıkra)\b/i.test(
      `${soruDuzMetin(s.soru)} ${s.dogru.join(' ')}`
    );
  }
  function sinavTarihiOku(): string {
    try {
      const v = localStorage.getItem(SINAV_TARIHI_KEY) || '';
      return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    } catch {
      return '';
    }
  }
  function sinavTarihiKaydet(v: string) {
    try {
      if (v) localStorage.setItem(SINAV_TARIHI_KEY, v);
      else localStorage.removeItem(SINAV_TARIHI_KEY);
    } catch {
      /* geç */
    }
  }
  function sinavaKalanGun(tarih: string): number | null {
    if (!tarih) return null;
    const bugun = bugunIstanbul();
    const farkMs = Date.parse(`${tarih}T12:00:00Z`) - Date.parse(`${bugun}T12:00:00Z`);
    return Math.round(farkMs / 86_400_000);
  }

  let genelIstatistikler: Record<string, GenelSoruIstatistik> = {};
  let bekleyenToplulukSorulari: ToplulukSorusu[] = [];
  let ozelSorular: GysSoru[] = (() => {
    try {
      const ham = JSON.parse(localStorage.getItem(OZEL_STORE_KEY) || '[]');
      return Array.isArray(ham) ? ham : [];
    } catch {
      return [];
    }
  })();

  // ===================================================================
  // Görünümler, odak ekranları ve adres
  // ===================================================================
  const PANELLER = new Set($$('[data-gys-panel]').map((p) => p.dataset.gysPanel!));
  const ODAKLAR = $$('.gys-odak');
  const HASH_GORUNUM: Record<string, string> = {
    '#soru-coz': 'coz',
    '#konular': 'konular',
    '#denemeler': 'denemeler',
    '#tekrar': 'tekrar',
    '#kaynaklar': 'kaynaklar',
    '#gelisim': 'performans',
    // Eski adresler
    '#gys-sinav-alani': 'ana',
    '#gys-canli-sinav': 'canli',
    '#gys-performans': 'performans',
    '#gys-studyo': 'ekle',
    '#gys-takvim': 'takvim',
  };
  const GORUNUM_HASH: Record<string, string> = { coz: '#soru-coz', konular: '#konular', denemeler: '#denemeler', tekrar: '#tekrar', kaynaklar: '#kaynaklar' };
  const YOL_GORUNUM: Record<string, string> = Object.fromEntries(Object.entries(yolMeta).map(([g, m]) => [m.yol, g]));
  const ODAK_HASH = /^#(soru|sonuc|deneme|deneme-sonuc|oku-.+)$/;
  let gorunum = root.dataset.gysInitialTab || 'ana';
  let sonGorunum = gorunum;

  function gorunumAdresi(g: string) {
    if (GORUNUM_HASH[g]) return `${TABAN}/${GORUNUM_HASH[g]}`;
    return `${TABAN}${yolMeta[g]?.yol ?? '/'}`;
  }

  function navGuncelle() {
    const aktifHref = GORUNUM_HASH[gorunum] ? `/${GORUNUM_HASH[gorunum]}` : yolMeta[gorunum]?.yol ?? '/';
    const kaynakAlt = ['mulakat', 'canli', 'ekle', 'takvim'].includes(gorunum);
    herYerde<HTMLAnchorElement>('[data-gys-nav]').forEach((a) => {
      const h = a.dataset.gysNav!;
      const aktif = h === aktifHref || (kaynakAlt && h === '/#kaynaklar');
      if (aktif) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function gorunumAc(g: string, adres: 'it' | 'degistir' | 'yok' = 'yok') {
    if (!PANELLER.has(g)) g = 'ana';
    odakKapatUygula(false);
    gorunum = g;
    sonGorunum = g;
    $$('[data-gys-panel]').forEach((p) => (p.hidden = p.dataset.gysPanel !== g));
    navGuncelle();
    // Karma adresli görünümler ana sayfanın parçasıdır; başlık ve canonical ana sayfanınkidir.
    const m = yolMeta[g] ?? yolMeta.ana;
    if (m) {
      document.title = m.title;
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://gys.657.com.tr${m.yol}`);
    }
    if (adres !== 'yok') {
      const url = gorunumAdresi(g);
      if (adres === 'it') history.pushState({ gysGorunum: g }, '', url);
      else history.replaceState({ gysGorunum: g }, '', url);
    }
    gorunumCiz(g);
    root!.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: false } }));
  }

  function gorunumCiz(g: string) {
    ustBilgileriGuncelle();
    if (g === 'ana') anaCiz();
    else if (g === 'coz') cozCiz();
    else if (g === 'konular') konularCiz();
    else if (g === 'denemeler') denemelerCiz();
    else if (g === 'tekrar') tekrarCiz();
    else if (g === 'performans') performansCiz();
    else if (g === 'mulakat') void mulakatPanel.yukle();
  }

  /** Odak ekranını açar; menü, alt menü ve alt bilgi gizlenir. Geri tuşu odaktan çıkar. */
  function odakAc(el: HTMLElement, hash: string) {
    $$('[data-gys-panel]').forEach((p) => (p.hidden = true));
    ODAKLAR.forEach((o) => (o.hidden = o !== el));
    document.documentElement.classList.add('gys-odak');
    root!.classList.add('is-odak');
    const url = `${location.pathname}${hash}`;
    if (history.state?.gysOdak) history.replaceState({ gysOdak: hash }, '', url);
    else history.pushState({ gysOdak: hash }, '', url);
    root!.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: true } }));
    window.scrollTo(0, 0);
  }

  function odakKapatUygula(ciz = true) {
    const acikti = ODAKLAR.some((o) => !o.hidden);
    $('[data-gys-ayar-panel]')?.setAttribute('hidden', '');
    zamanlayicilariTemizle();
    deneme.kapat();
    okuma.kapandi();
    kartlar.kapandi();
    ODAKLAR.forEach((o) => (o.hidden = true));
    document.documentElement.classList.remove('gys-odak');
    root!.classList.remove('is-odak');
    if (acikti && ciz) {
      $$('[data-gys-panel]').forEach((p) => (p.hidden = p.dataset.gysPanel !== sonGorunum));
      gorunum = sonGorunum;
      navGuncelle();
      document.title = (yolMeta[gorunum] ?? yolMeta.ana)?.title ?? ilkBaslik;
      gorunumCiz(gorunum);
      root!.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: false } }));
    }
  }

  /** Odaktan çıkış: geçmişte odak kaydı varsa geri gidilir (popstate kapatır), yoksa doğrudan kapatılır. */
  function odakKapat() {
    if (history.state?.gysOdak) {
      history.back();
      return;
    }
    odakKapatUygula();
  }

  window.addEventListener('popstate', () => {
    const hash = location.hash;
    const odakAcik = ODAKLAR.some((o) => !o.hidden);
    if (ODAK_HASH.test(hash)) {
      if (!odakAcik && !devamEt()) gorunumAc(sonGorunum, 'degistir');
      return;
    }
    if (odakAcik) odakKapatUygula(false);
    const yol = location.pathname.slice(TABAN.length) || '/';
    const g = HASH_GORUNUM[hash] ?? YOL_GORUNUM[yol] ?? 'ana';
    gorunumAc(g);
  });

  // Uygulama içi bağlantılar sayfa yenilemeden açılır.
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-gys-git], a[data-gys-nav]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const hedef = a.dataset.gysGit ?? (a.dataset.gysNav ? HASH_GORUNUM[a.dataset.gysNav.replace(/^\//, '')] ?? YOL_GORUNUM[a.dataset.gysNav] : undefined);
    if (!hedef || !PANELLER.has(hedef)) return;
    e.preventDefault();
    if (hedef === 'mulakat' && a.dataset.gysNav) {
      void mulakatBaslat();
      return;
    }
    gorunumAc(hedef, 'it');
    window.scrollTo(0, 0);
  });

  // ===================================================================
  // Sınav seçimi
  // ===================================================================
  const sihirbaz = sihirbazKur({
    kapsayici: $('[data-gys-sihirbaz]')!,
    ic: $('[data-gys-sihirbaz-ic]')!,
    kok: agacKok,
    sadeAd,
    soruSayisi: (d) => havuzMuhtemelSoruSayisi(havuz(d), 'klasik'),
    secildi: (id) => dugumSec(id),
  });
  herYerde('[data-gys-secim-ac]').forEach((b) => b.addEventListener('click', () => sihirbaz.ac(depo.seciliDugumId, depo.secimOnayli)));

  function dugumSec(id: string) {
    if (!gecerliDugum(id)) return;
    depo.seciliDugumId = kapsamDugumu(agacKok, id).id;
    depo.secimOnayli = true;
    if (!havuz().some((s) => s.kanun === depo.tercih.kanun)) depo.tercih.kanun = '';
    kaydet();
    gorunumCiz(gorunum);
    root!.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: false } }));
  }

  /** Prototipteki kısa yol: "Adalet Bakanlığı · GYS · Yazı İşleri Müdürü". */
  const kisaAd = (d: GysAgacDugum) => {
    const ad = sadeAd(d.ad);
    if (d.tur === 'kurum') return ad.split(' · ')[0];
    if (d.tur === 'sinav') return ad.split(' · ').at(-1) ?? ad;
    return ad;
  };
  function secimMetni() {
    const k = kapsam();
    const yol = dugumYolu(agacKok, k.id).filter((x) => x.id !== agacKok.id);
    return yol.map(kisaAd).join(' · ') || secimAdi(agacKok);
  }
  /** Header düğmesi: sınav türünden itibaren yol ("GYS · Yazı İşleri Müdürü"). */
  function secimKisa() {
    const yol = dugumYolu(agacKok, kapsam().id).filter((x) => x.id !== agacKok.id && x.tur !== 'kurum');
    return yol.map(kisaAd).join(' · ') || secimAdi(agacKok);
  }
  function sinavTuruEtiketi() {
    const yol = dugumYolu(agacKok, kapsam().id);
    const sinav = yol.find((x) => x.tur === 'sinav');
    if (!sinav) return 'GÖREVDE YÜKSELME VE ÜNVAN DEĞİŞİKLİĞİ · 657';
    return `${/uds/i.test(sinav.id) ? 'ÜNVAN DEĞİŞİKLİĞİ' : 'GÖREVDE YÜKSELME'} · 657`;
  }

  // ===================================================================
  // Üst bilgiler ve ana sayfa
  // ===================================================================
  function ustBilgileriGuncelle() {
    const v = veri();
    const k = kapsam();
    const bekleyen = bekleyenHatalar(v, (id) => soruMap.has(id)).length;
    const bugun = v.gunluk[bugunIstanbul()]?.cozum ?? 0;
    const yaz = (sel: string, metin: string) => $$(sel).forEach((el) => (el.textContent = metin));
    herYerde('[data-gys-secim-ad]').forEach((el) => (el.textContent = depo.secimOnayli ? secimKisa() : 'Sınav seç'));
    yaz('[data-gys-ust-etiket]', sinavTuruEtiketi());
    yaz('[data-gys-ust-bugun-sayi]', sayiTr(bugun));
    yaz('[data-gys-secim-yol]', secimMetni());
    ['[data-gys-coz-yol]', '[data-gys-deneme-yol]', '[data-gys-tekrar-yol]', '[data-gys-konu-yol]', '[data-gys-perf-yol]'].forEach((s) => yaz(s, secimMetni()));
    yaz('[data-gys-ust-bugun]', `${bugun} / ${depo.gunlukHedef}`);
    yaz('[data-gys-st-toplam]', sayiTr(v.cozum));
    yaz('[data-gys-sb-dogru]', sayiTr(v.dogru));
    yaz('[data-gys-sb-yanlis]', sayiTr(Math.max(0, v.cozum - v.dogru)));
    yaz('[data-gys-st-oran]', v.cozum ? `%${oran(v.dogru, v.cozum)}` : '—');
    // k ve yol metni aşağıda kullanılmasa da sınav bilgisi Denemeler görünümünde gösterilir.
    void k;
    yaz('[data-gys-st-hata], [data-gys-st-hata-2]', String(bekleyen));
    yaz('[data-gys-kayitli-sayi]', String(v.kayitli.filter((id) => soruMap.has(id)).length));
    yaz('[data-gys-deneme-not]', `${k.sinavSoruSayisi ?? 80} soru · ${k.sinavSureDk ?? 90} dk`);
    const tamam = tamamlananKonularOku();
    yaz('[data-gys-ust-konu]', `${konularVeri.filter((x) => tamam.has(x.id)).length} / ${konularVeri.length}`);
    const sayilar = okuma.sayilar();
    yaz('[data-gys-sayi-kart]', sayiTr(sayilar.kart));
    yaz('[data-gys-sayi-not]', sayiTr(sayilar.not));
    yaz('[data-gys-sayi-sifre]', sayiTr(sayilar.sifre));
  }

  function oturumAciklamasi(o: Oturum): string {
    const n = o.sorular.length;
    if (o.motor === 'deneme') {
      const kalan = Math.max(0, Math.ceil(((o.bitis ?? 0) - Date.now()) / 1000));
      const cevapli = Object.keys(o.cevaplar).length;
      return kalan > 0 ? `Deneme · ${cevapli} / ${n} cevaplı · kalan süre ${sureMetni(kalan)}` : 'Deneme · süre doldu, sonucu görebilirsin';
    }
    const tur: Record<string, string> = { mulakat: 'Mülakat · 2 şık', sonsuz: 'Sınırsız soru', yaris: '60 saniye yarışı', hata: 'Hatalı soru tekrarı', kayitli: 'Kaydedilen sorular', konu: 'Konu testi', zayif: 'Zayıf ders çalışması', topluluk: 'Topluluk soruları', test: 'Test' };
    const mod = modAdi(o.mod);
    return `${tur[o.tur] ?? 'Test'} · ${o.tur === 'sonsuz' ? `${o.cozulen} soru çözüldü` : `Soru ${Math.min(o.idx + 1, n)} / ${n}`} · ${mod}`;
  }

  function anaCiz() {
    const v = veri();
    const devam = $('[data-gys-devam]')!;
    const o = depo.oturum;
    if (o) {
      const konu = o.sorular[o.idx] ? kanunKisa(soruBul(o.sorular[o.idx].id)?.kanun ?? '') : '';
      const ilerleme = o.motor === 'deneme' ? Object.keys(o.cevaplar).length / o.sorular.length : o.tur === 'sonsuz' ? 0 : o.idx / o.sorular.length;
      devam.innerHTML = `<div class="gys-devam__ust"><span class="gys-ust-etiket">KALDIĞIN YERDEN</span>${konu ? `<span class="gys-etiket">${esc(konu)}</span>` : ''}</div>
        <h2 id="gys-devam-baslik">Çalışmana devam et</h2>
        <p class="gys-ipucu">${esc(o.ad)} · ${esc(oturumAciklamasi(o))}</p>
        <div class="gys-cubuk"><i style="width:${Math.round(ilerleme * 100)}%"></i></div>
        <div class="gys-satir"><button type="button" class="btn" data-gys-devam-et>Devam et →</button></div>`;
    } else {
      devam.innerHTML = `<div class="gys-devam__ust"><span class="gys-ust-etiket">KALDIĞIN YERDEN</span></div>
        <h2 id="gys-devam-baslik">${v.cozum ? 'Çalışmana devam et' : 'İlk çalışmana başla'}</h2>
        <p class="gys-ipucu">${esc(secimKisa())} · ${depo.tercih.adet === '0' ? 'bütün sorular' : `${depo.tercih.adet} soru`} · ${modAdi(depo.tercih.mod)}</p>
        <div class="gys-cubuk"><i style="width:0%"></i></div>
        <div class="gys-satir"><button type="button" class="btn" data-gys-baslat-ana>${v.cozum ? 'Devam et' : 'Soru çözmeye başla'} →</button></div>`;
    }

    // Konu çalışmaların: Konular (Genel Dersler / Mesleğe Özel Dersler) veya Hazır Testler
    const konuKutu = $('[data-gys-ana-konular]')!;
    $$<HTMLButtonElement>('[data-gys-ana-sekme]').forEach((btn) =>
      btn.setAttribute('aria-selected', String(btn.dataset.gysAnaSekme === anaKonuSekme))
    );
    if (anaKonuSekme === 'konular') {
      const liste = sinavKonulari();
      const genel = liste.filter((x) => x.konu.grup === 'ortak').slice(0, 5);
      const mesleki = liste.filter((x) => x.konu.grup === 'alan').slice(0, 6);
      const satirHtml = (x: ReturnType<typeof sinavKonulari>[number]) =>
        `<li><span>${esc(x.konu.kisa)}<small>Özet · test · bilgi kartı · ${sayiTr(x.sayi)} soru${x.cozum ? ` · doğruluğun %${oran(x.dogru, x.cozum)}` : ''}</small></span><button type="button" class="gys-metin-btn" data-gys-konu-coz="${esc(x.konu.id)}">Çalış ›</button></li>`;
      konuKutu.innerHTML =
        genel.length || mesleki.length
          ? `${genel.length ? `<h3 class="gys-ders-grup-baslik">Genel Dersler</h3><ul class="gys-satirlar">${genel.map(satirHtml).join('')}</ul>` : ''}
             ${mesleki.length ? `<h3 class="gys-ders-grup-baslik">Mesleğe Özel Dersler</h3><ul class="gys-satirlar">${mesleki.map(satirHtml).join('')}</ul>` : ''}`
          : '<p class="gys-ipucu">Bu sınav için konu eşleşmesi bulunamadı; özel testten ders seçerek çalışabilirsin.</p>';
    } else {
      const h = havuz();
      const sureli = h.filter(sureSayisalMi);
      const zorlu = h.filter((s) => s.seviye === 'zor' || s.seviye === 'dip');
      const hazirlar = [
        { id: 'sure', ad: 'Süre, Tarih ve Sayısal Bilgiler', alt: `${sayiTr(havuzMuhtemelSoruSayisi(sureli, 'klasik'))} soru · 20 soruluk tekrar`, disabled: !sureli.length },
        { id: 'zor', ad: 'Zor ve İstisna Sorular', alt: `${sayiTr(havuzMuhtemelSoruSayisi(zorlu, 'klasik'))} soru · ayırt edici maddeler`, disabled: !zorlu.length },
        { id: 'karma20', ad: 'Karışık 20 Soru', alt: `${esc(secimKisa())} kapsamından karma`, disabled: !h.length },
        { id: 'prova40', ad: 'Sınav Provası (40 Soru)', alt: `${sayiTr(havuzMuhtemelSoruSayisi(h, 'klasik'))} soruluk havuzdan`, disabled: !h.length },
      ];
      konuKutu.innerHTML = `<ul class="gys-satirlar">${hazirlar
        .map(
          (t) =>
            `<li><span>${esc(t.ad)}<small>${t.alt}</small></span><button type="button" class="gys-metin-btn" data-gys-hazir-test="${t.id}" ${t.disabled ? 'disabled' : ''}>Başlat ›</button></li>`
        )
        .join('')}</ul>`;
    }

    // Günlük hedef + Sınava kalan gün
    const bugun = v.gunluk[bugunIstanbul()]?.cozum ?? 0;
    const hedef = $('[data-gys-hedef]')!;
    const sinavTarihi = sinavTarihiOku();
    const kalanGun = sinavaKalanGun(sinavTarihi);
    const geriMetin =
      kalanGun === null
        ? 'Sınav tarihini ekleyerek günlük kalan günü takip edebilirsin.'
        : kalanGun > 0
          ? `Sınava ${sayiTr(kalanGun)} gün kaldı`
          : kalanGun === 0
            ? 'Sınav günü geldi!'
            : 'Belirlenen sınav tarihi geçti';
    hedef.innerHTML = `<div class="gys-ara-satir"><p class="gys-hedef__sayi"><strong class="num">${bugun} / ${depo.gunlukHedef}</strong></p><button type="button" class="gys-metin-btn" data-gys-hedef-ac>Hedefi değiştir</button></div>
      <div class="gys-cubuk gys-cubuk--dogru"><i style="width:${Math.min(100, (bugun / depo.gunlukHedef) * 100)}%"></i></div>
      <p class="gys-ipucu">${bugun >= depo.gunlukHedef ? 'Günlük hedef tamamlandı.' : `Kalan soru: ${depo.gunlukHedef - bugun}`}</p>
      <form class="gys-hedef__form" data-gys-hedef-form hidden><label><span>Günlük soru hedefi</span><input type="number" min="1" max="1000" required value="${depo.gunlukHedef}" data-gys-hedef-girdi /></label><button type="submit" class="btn btn--kucuk">Kaydet</button></form>
      <div class="gys-sinav-geri" data-gys-sinav-geri>
        <span class="${kalanGun !== null && kalanGun >= 0 ? 'num' : 'gys-ipucu'}">${esc(geriMetin)}</span>
        <button type="button" class="gys-metin-btn" data-gys-sinav-tarih-ac>${sinavTarihi ? 'Tarihi değiştir' : 'Sınav tarihi ekle'}</button>
      </div>
      <form class="gys-sinav-geri__form" data-gys-sinav-tarih-form hidden>
        <input type="date" value="${esc(sinavTarihi)}" aria-label="Sınav tarihi" data-gys-sinav-tarih-girdi />
        <button type="submit" class="btn btn--kucuk">Kaydet</button>
        ${sinavTarihi ? '<button type="button" class="gys-metin-btn" data-gys-sinav-tarih-sil>Temizle</button>' : ''}
      </form>`;

    // Seçili sınavın topluluk doğru oranı (gerçek sunucu verisi varsa)
    const orEl = $('[data-gys-sinav-oran]')!;
    let c = 0;
    let d = 0;
    for (const s of havuz()) {
      const g = genelIstatistikler[s.id];
      if (g) {
        c += g.cozum;
        d += g.dogru;
      }
    }
    const orSatir = $('[data-gys-sinav-oran-satir]');
    if (orSatir) orSatir.hidden = c < 30;
    if (c >= 30) orEl.textContent = `%${oran(d, c)}`;

    $('[data-gys-ana-grafik]')!.innerHTML = grafikHtml(v, 7);
  }

  function grafikHtml(v: SinavVerisi, gun: number) {
    const seri = gunSerisi(v, bugunIstanbul(), gun);
    const enCok = Math.max(...seri.map((x) => x.cozum));
    // Sıfır günler de gerçek veridir; prototipteki gibi her gün gösterilir.
    // Prototipteki gibi her gün için sayı, çubuk ve gün adı.
    const gunAdi = (t: string) => new Date(`${t}T12:00:00`).toLocaleDateString('tr-TR', { weekday: 'short', day: gun > 7 ? 'numeric' : undefined });
    const enVerimli = [...seri].filter((x) => x.cozum > 0).sort((a, b) => b.cozum - a.cozum)[0];
    const verimliNot = enVerimli
      ? ` · En verimli günün: ${new Date(`${enVerimli.tarih}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} (${enVerimli.cozum} soru, %${oran(enVerimli.dogru, enVerimli.cozum)} doğruluk)`
      : '';
    return `<div class="gys-grafik" role="img" aria-label="Son ${gun} günde çözülen soru sayıları">${seri
      .map(
        (x) =>
          `<div title="${esc(x.tarih)}: ${x.cozum} soru, ${x.dogru} doğru"><span class="num">${x.cozum}</span><i style="height:${Math.max(3, (x.cozum / Math.max(1, enCok)) * 60)}px"></i><small>${esc(gunAdi(x.tarih))}</small></div>`
      )
      .join('')}</div><p class="gys-dipnot">Yalnızca bu tarayıcıdaki çalışma verileri${esc(verimliNot)}.</p>`;
  }

  /** Seçili sınavın konuları (havuzda sorusu olanlar), soru sayısı ve kişisel durumla. */
  function sinavKonulari() {
    const h = new Set(havuz().map((s) => s.id));
    const v = veri();
    return konularVeri
      .map((konu) => {
        const ids = konuHavuzu(konu, tumSorular).filter((s) => h.has(s.id));
        let cozum = 0;
        let dogru = 0;
        for (const s of ids) {
          const g = v.gecmis[s.id];
          if (g) {
            cozum += g.cozum;
            dogru += g.dogru;
          }
        }
        return { konu, sayi: havuzMuhtemelSoruSayisi(ids, 'klasik'), cozum, dogru };
      })
      .filter((x) => x.sayi > 0)
      .sort((a, b) => b.sayi - a.sayi);
  }

  // ===================================================================
  // Özel test ayarları
  // ===================================================================
  const elKanun = $<HTMLSelectElement>('[data-gys-kanun]')!;
  const elSeviye = $<HTMLSelectElement>('[data-gys-seviye]')!;
  const elAdetRadyo = $$<HTMLInputElement>('input[name="gys-adet"]');
  const elModRadyo = $$<HTMLInputElement>('input[name="gys-mod"]');
  const elBaslat = $<HTMLButtonElement>('[data-gys-baslat]')!;
  const elPdfKanun = $<HTMLSelectElement>('[data-gys-pdf-kanun]')!;
  const elOzelAdet = $<HTMLInputElement>('[data-gys-ozel-adet]');
  const elSureFiltre = $<HTMLInputElement>('[data-gys-sure-filtre]');
  const elCokluDersler = $('[data-gys-coklu-dersler]');
  const elCokluTemizle = $<HTMLButtonElement>('[data-gys-coklu-ders-temizle]');
  const seciliDersler = new Set<string>();
  const ozelDenemeDersler = new Set<string>();
  const seciliAdet = (): Adet => {
    const ozel = Number(elOzelAdet?.value || 0);
    if (Number.isFinite(ozel) && ozel >= 1) return String(Math.min(500, Math.floor(ozel)));
    return elAdetRadyo.find((r) => r.checked)?.value ?? '20';
  };
  const seciliMod = (): SinavModu => {
    const v = elModRadyo.find((r) => r.checked)?.value;
    return v === 'ikili' || v === 'uclu' || v === 'dortlu' ? v : 'klasik';
  };

  function tercihleriUygula() {
    const radyoEslesir = elAdetRadyo.some((r) => r.value === depo.tercih.adet);
    elAdetRadyo.forEach((r) => (r.checked = r.value === depo.tercih.adet));
    if (elOzelAdet) elOzelAdet.value = !radyoEslesir && Number(depo.tercih.adet) >= 1 ? depo.tercih.adet : '';
    elModRadyo.forEach((r) => (r.checked = r.value === depo.tercih.mod));
    if ([...elSeviye.options].some((o) => o.value === depo.tercih.seviye)) elSeviye.value = depo.tercih.seviye;
    $$<HTMLSelectElement>('[data-gys-gecis], [data-gys-gecis-odak]').forEach((s) => (s.value = depo.otomatikGecis ? 'otomatik' : 'manuel'));
    const odakMod = o?.mod ?? depo.tercih.mod;
    $$<HTMLInputElement>('input[name="gys-odak-mod"]').forEach((r) => (r.checked = r.value === odakMod));
  }
  function tercihleriKaydet() {
    depo.tercih = {
      ...depo.tercih,
      adet: seciliAdet(),
      mod: seciliMod(),
      seviye: elSeviye.value,
      kanun: elKanun.value,
    };
    kaydet();
    havuzNotuGuncelle();
  }
  elAdetRadyo.forEach((r) =>
    r.addEventListener('change', () => {
      if (elOzelAdet) elOzelAdet.value = '';
      tercihleriKaydet();
    })
  );
  elOzelAdet?.addEventListener('input', () => {
    const v = Number(elOzelAdet.value || 0);
    if (v >= 1) elAdetRadyo.forEach((r) => (r.checked = false));
    tercihleriKaydet();
  });
  elSureFiltre?.addEventListener('change', havuzNotuGuncelle);
  elModRadyo.forEach((r) => r.addEventListener('change', tercihleriKaydet));
  elSeviye.addEventListener('change', tercihleriKaydet);
  elKanun.addEventListener('change', () => {
    if (elKanun.value) seciliDersler.clear();
    cokluDersCiz();
    tercihleriKaydet();
  });
  elCokluTemizle?.addEventListener('click', () => {
    seciliDersler.clear();
    cokluDersCiz();
    havuzNotuGuncelle();
  });
  $$<HTMLSelectElement>('[data-gys-gecis], [data-gys-gecis-odak]').forEach((s) =>
    s.addEventListener('change', () => {
      depo.otomatikGecis = s.value === 'otomatik';
      kaydet();
      tercihleriUygula();
      if (!depo.otomatikGecis) otoIptal('Otomatik geçiş kapatıldı.');
    })
  );

  function filtreliHavuz(): GysSoru[] {
    let h = havuz();
    if (seciliDersler.size > 0) h = h.filter((s) => seciliDersler.has(s.kanun));
    else if (elKanun.value) h = h.filter((s) => s.kanun === elKanun.value);
    if (elSeviye.value) h = h.filter((s) => s.seviye === (elSeviye.value as Zorluk));
    if (elSureFiltre?.checked) h = h.filter(sureSayisalMi);
    return h;
  }
  function cokluDersCiz() {
    if (!elCokluDersler) return;
    const h = havuz();
    const sayac = new Map<string, number>();
    for (const s of h) sayac.set(s.kanun, (sayac.get(s.kanun) ?? 0) + soruMuhtemelSayisi(s, 'klasik'));
    for (const k of [...seciliDersler]) if (!sayac.has(k)) seciliDersler.delete(k);
    elCokluDersler.innerHTML = [...sayac.entries()]
      .map(
        ([k, n]) =>
          `<button type="button" class="gys-ders-cip" data-gys-coklu-ders="${esc(k)}" aria-pressed="${seciliDersler.has(k)}">${esc(kanunKisa(k))} <small>${sayiTr(n)}</small></button>`
      )
      .join('');
    elCokluDersler.querySelectorAll<HTMLButtonElement>('[data-gys-coklu-ders]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.gysCokluDers!;
        if (seciliDersler.has(k)) seciliDersler.delete(k);
        else seciliDersler.add(k);
        if (seciliDersler.size > 0) elKanun.value = '';
        cokluDersCiz();
        havuzNotuGuncelle();
      });
    });
    if (elCokluTemizle) elCokluTemizle.hidden = seciliDersler.size === 0;
  }
  function havuzNotuGuncelle() {
    const h = filtreliHavuz();
    const n = havuzMuhtemelSoruSayisi(h, 'klasik');
    $('[data-gys-havuz-not]')!.textContent = h.length ? `Bu ayarlarla ${sayiTr(n)} soru var` : 'Bu ayarlarla soru yok; dersi ya da zorluğu genişlet';
    elBaslat.disabled = h.length === 0;
  }
  function dersSecenekleriCiz() {
    const h = havuz();
    const sayac = new Map<string, number>();
    for (const s of h) sayac.set(s.kanun, (sayac.get(s.kanun) ?? 0) + soruMuhtemelSayisi(s, 'klasik'));
    const toplam = havuzMuhtemelSoruSayisi(h, 'klasik');
    const html = [`<option value="">Bütün dersler (${sayiTr(toplam)})</option>`, ...[...sayac.entries()].map(([k, n]) => `<option value="${esc(k)}">${esc(kanunKisa(k))} (${sayiTr(n)})</option>`)].join('');
    elKanun.innerHTML = html;
    elPdfKanun.innerHTML = html;
    if (depo.tercih.kanun && sayac.has(depo.tercih.kanun)) elKanun.value = depo.tercih.kanun;
    cokluDersCiz();
  }
  function cozCiz() {
    dersSecenekleriCiz();
    tercihleriUygula();
    havuzNotuGuncelle();
  }

  // ===================================================================
  // Soru çözme motoru (normal çalışma)
  // ===================================================================
  const elSahne = $('[data-gys-sahne]')!;
  const elSonuc = $('[data-gys-sonuc]')!;
  const elSira = $('[data-gys-sira]')!;
  const elSoruMetin = $('[data-gys-soru-metin]')!;
  const elSiklar = $('[data-gys-siklar]')!;
  const elAciklama = $('[data-gys-aciklama]')!;
  const elSonraki = $<HTMLButtonElement>('[data-gys-sonraki]')!;
  const elOnceki = $<HTMLButtonElement>('[data-gys-onceki]')!;
  const elSure = $('[data-gys-sure]')!;
  const elSeri = $('[data-gys-seri]')!;
  const elKaydet = $<HTMLButtonElement>('[data-gys-kaydet]')!;
  const elOtoDurum = $('[data-gys-oto-durum]')!;
  const elOylaBar = $('[data-gys-oyla-bar]')!;
  const elOySonuc = $('[data-gys-oy-sonuc]')!;
  const elBildirForm = $<HTMLFormElement>('[data-gys-bildir-form]')!;
  const elIstatistik = $('[data-gys-soru-istatistik]')!;

  let o: Oturum | null = null;
  let hazir: HazirSoru[] = [];
  let sonsuzHavuz: GysSoru[] = [];
  let sonsuzGecmis: { hazir: HazirSoru; secilen: string }[] = [];
  let otoZamanlayici: number | null = null;
  let otoSayac: number | null = null;
  let soruZamanlayici: number | null = null;

  function zamanlayicilariTemizle() {
    if (otoZamanlayici !== null) clearTimeout(otoZamanlayici);
    if (otoSayac !== null) clearInterval(otoSayac);
    if (soruZamanlayici !== null) clearInterval(soruZamanlayici);
    otoZamanlayici = otoSayac = soruZamanlayici = null;
  }
  function otoIptal(metin = 'Otomatik geçiş bu soru için durduruldu.') {
    if (otoZamanlayici === null) return;
    clearTimeout(otoZamanlayici);
    if (otoSayac !== null) clearInterval(otoSayac);
    otoZamanlayici = otoSayac = null;
    elOtoDurum.textContent = metin;
  }

  function oturumKaydet() {
    if (!o) return;
    o.guncelleme = Date.now();
    depo.oturum = o;
    kaydet();
  }

  function rastgeleSecVeSakla(h: readonly GysSoru[], adetLimit: number | undefined, anahtar: string): GysSoru[] {
    const hedef = adetLimit ? Math.min(adetLimit, h.length) : h.length;
    if (h.length <= 1) return h.slice(0, hedef);
    const storeKey = `657:gys-son-sira:v1:${anahtar}`;
    let oncekiSira = '';
    try {
      oncekiSira = sessionStorage.getItem(storeKey) || '';
    } catch {
      /* geç */
    }
    const oncekiIlk = oncekiSira ? oncekiSira.split(',')[0] : '';
    let secilen = karistir(h).slice(0, hedef);
    for (let deneme = 0; deneme < 6; deneme++) {
      const imza = secilen.map((s) => s.id).join(',');
      const ayniSira = Boolean(oncekiSira) && imza === oncekiSira;
      const ayniIlk = h.length >= 3 && Boolean(oncekiIlk) && secilen[0]?.id === oncekiIlk;
      if (!ayniSira && !ayniIlk) break;
      secilen = karistir(h).slice(0, hedef);
    }
    try {
      sessionStorage.setItem(storeKey, secilen.map((s) => s.id).join(','));
    } catch {
      /* geç */
    }
    return secilen;
  }

  function testiBaslat(secenek: TestSecenek = {}) {
    zamanlayicilariTemizle();
    sonsuzGecmis = [];
    const mod = secenek.mod ?? (secenek.yaris ? 'klasik' : seciliMod());
    const dugum = secenek.dugum ?? aktifDugum();
    let liste: HazirSoru[] = [];
    let sonsuzIds: string[] | undefined;
    if (secenek.ozelSorular) {
      const h = secenek.ozelSorular;
      if (secenek.ilkSoru) {
        const limit = secenek.hedefAdet ? Math.min(secenek.hedefAdet, h.length) : h.length;
        liste = [secenek.ilkSoru, ...karistir(h).filter((s) => s.id !== secenek.ilkSoru!.id)].slice(0, limit).map((s) => soruyuHazirla(s, mod));
      } else {
        liste = rastgeleSecVeSakla(h, secenek.hedefAdet, secenek.ad || 'ozel').map((s) => soruyuHazirla(s, mod));
      }
    } else {
      const h = secenek.dugum ? havuz(dugum) : filtreliHavuz();
      if (!h.length) {
        bilgiGoster('Bu ayarlarla soru bulunamadı. Dersi “Bütün dersler”, zorluğu “Bütün seviyeler” yapabilir ya da daha geniş bir sınav seçebilirsin.');
        return;
      }
      if (secenek.sonsuz) {
        sonsuzHavuz = h;
        sonsuzIds = h.map((s) => s.id);
        liste = [sonsuzSonrakiSoru(h, null, mod)!];
      } else {
        const adet = Number(depo.tercih.adet);
        const hedef = secenek.hedefAdet ? Math.min(secenek.hedefAdet, h.length) : adet > 0 ? Math.min(adet, h.length) : h.length;
        liste = rastgeleSecVeSakla(h, hedef, dugum.id).map((s) => soruyuHazirla(s, mod));
      }
    }
    if (!liste.length) return;
    const tur: OturumTuru = secenek.tur ?? (secenek.yaris ? 'yaris' : secenek.sonsuz ? 'sonsuz' : 'test');
    const ad =
      secenek.ad ??
      (secenek.yaris ? '60 saniye yarışı' : secenek.sonsuz ? `${secimAdi(dugum)} sınırsız` : `${secimAdi(dugum)} testi`);
    hazir = liste;
    o = {
      motor: 'calisma',
      tur,
      ad,
      anahtar: secenek.anahtar ?? aktifAnahtar(),
      dugumId: dugum.id,
      mod,
      sorular: liste.map((h) => paketle(h, soruMap.has(h.soru.id) && !h.soru.id.startsWith('mul-'))),
      cevaplar: {},
      idx: 0,
      dogru: 0,
      cozulen: 0,
      seri: 0,
      puan: 0,
      yanlislar: [],
      havuz: sonsuzIds,
      baslangic: Date.now(),
      guncelleme: Date.now(),
    };
    const kanunFiltre = !secenek.ozelSorular && !secenek.dugum && elKanun.value ? ` · ${kanunKisa(elKanun.value)}` : '';
    $('[data-gys-dugum-yol]')!.textContent = secenek.ozelSorular || secenek.sonsuz ? `${secenek.sonsuz ? 'Sınırsız' : liste.length} soru` : `${secimMetni()}${kanunFiltre} · ${liste.length} soru`;
    oturumKaydet();
    sahneAc();
  }

  /** Kaydedilmiş oturuma döner. Başarısızsa false. */
  function devamEt(): boolean {
    const kayit = depo.oturum;
    if (!kayit) return false;
    if (kayit.motor === 'deneme') return deneme.ac(kayit);
    const liste = kayit.sorular.map((p) => paketAc(p, soruBul)).filter((x): x is HazirSoru => Boolean(x));
    if (!liste.length) {
      depo.oturum = null;
      kaydet();
      return false;
    }
    o = kayit;
    hazir = liste;
    sonsuzGecmis = [];
    o.idx = Math.min(o.idx, hazir.length - 1);
    if (o.tur === 'sonsuz') sonsuzHavuz = (o.havuz ?? []).map(soruBul).filter((s): s is GysSoru => Boolean(s));
    $('[data-gys-dugum-yol]')!.textContent = o.tur === 'sonsuz' ? 'Sınırsız' : `${hazir.length} soru`;
    sahneAc();
    return true;
  }

  function sahneAc() {
    if (!o) return;
    $('[data-gys-dugum-baslik]')!.textContent = o.ad;
    $('[data-gys-aktif-mod]')!.textContent = o.tur === 'yaris' ? 'Yarış · +10 / −3' : modAdi(o.mod);
    elSeri.hidden = o.tur !== 'sonsuz' && o.tur !== 'yaris';
    elSonuc.hidden = true;
    tercihleriUygula();
    odakAc(elSahne, '#soru');
    soruyuCiz();
  }

  function soruyuCiz() {
    zamanlayicilariTemizle();
    if (!o) return;
    const item = hazir[o.idx];
    if (!item) return;
    const sonsuz = o.tur === 'sonsuz';
    const tSoru = item.soru as ToplulukSorusu;
    $('[data-gys-topluluk-uyari]')!.hidden = !(tSoru.kullaniciEkledi && tSoru.durum !== 'onayli');
    elOylaBar.hidden = true;
    elOySonuc.textContent = '';
    elBildirForm.hidden = true;
    $('[data-gys-bildir-durum]')!.textContent = '';
    elOtoDurum.hidden = true;
    elIstatistik.innerHTML = '';
    const siraMetni = sonsuz ? `Soru ${o.cozulen + 1}` : `Soru ${o.idx + 1} / ${hazir.length}`;
    elSira.textContent = siraMetni.toLocaleUpperCase('tr');
    document.title = `${siraMetni} · ${o.ad} | 657.com.tr | GYS`;
    const yuzde = sonsuz ? Math.min(100, (o.cozulen % 20) * 5 + 5) : Math.round(((o.idx + 1) / Math.max(1, hazir.length)) * 100);
    $('[data-gys-ilerleme-dolgu]')!.style.width = `${yuzde}%`;
    elOnceki.hidden = sonsuz;
    elOnceki.disabled = o.idx === 0;
    elSeri.textContent = o.tur === 'yaris' ? `Puan: ${o.puan}` : `Seri: ${o.seri}`;
    $('[data-gys-rozet]')!.textContent = kanunKisa(item.soru.kanun).toLocaleUpperCase('tr');
    $('[data-gys-test-sayac]')!.textContent = o.cozulen ? ` · ${o.dogru} doğru, ${o.cozulen - o.dogru} yanlış` : '';
    const sayfa = $<HTMLAnchorElement>('[data-gys-soru-sayfa]')!;
    sayfa.hidden = item.soru.id.startsWith('ozel-') || item.soru.id.startsWith('mul-') || Boolean(tSoru.kullaniciEkledi);
    sayfa.href = `/soru/${encodeURIComponent(item.soru.id)}/`;
    kaydetButonGuncelle();
    elSoruMetin.innerHTML = soruMetniHtml(item.soru.soru);
    elAciklama.hidden = true;
    elSonraki.disabled = true;
    elSonraki.textContent = 'Sonraki soru →';
    if (item.cokluSecim) {
      elSiklar.innerHTML =
        `<p class="gys-ipucu">Birden fazla doğru şıkkı işaretle (${item.dogruHarfler.length} doğru şık), sonra cevabı kontrol et.</p>` +
        item.siklar.map((s) => `<button type="button" class="gys-sik" data-gys-sik="${s.harf}" aria-pressed="false"><strong>${s.harf}</strong><span>${esc(s.metin)}</span></button>`).join('') +
        `<div><button type="button" class="btn btn--kucuk" data-gys-coklu-onay disabled>Cevabı kontrol et</button></div>`;
    } else {
      elSiklar.innerHTML = item.siklar.map((s) => `<button type="button" class="gys-sik" data-gys-sik="${s.harf}"><strong>${s.harf}</strong><span>${esc(s.metin)}</span></button>`).join('');
    }
    const onceki = o.cevaplar[String(o.idx)];
    if (onceki !== undefined) {
      cevabiGoster(item, onceki, false);
      return;
    }
    if (o.tur === 'yaris') {
      let kalanSn = 60;
      elSure.hidden = false;
      elSure.textContent = '01:00';
      soruZamanlayici = window.setInterval(() => {
        kalanSn--;
        elSure.textContent = `00:${String(Math.max(0, kalanSn)).padStart(2, '0')}`;
        if (kalanSn <= 0) {
          zamanlayicilariTemizle();
          cevabiIsle('');
        }
      }, 1000);
    } else elSure.hidden = true;
  }

  elSiklar.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || b.disabled || !o) return;
    const item = hazir[o.idx];
    if (b.dataset.gysSik) {
      if (item.cokluSecim) {
        const basili = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', String(!basili));
        b.classList.toggle('is-secili', !basili);
        const onay = elSiklar.querySelector<HTMLButtonElement>('[data-gys-coklu-onay]');
        if (onay) onay.disabled = !elSiklar.querySelector('[data-gys-sik][aria-pressed="true"]');
      } else cevabiIsle(b.dataset.gysSik);
    } else if (b.hasAttribute('data-gys-coklu-onay')) {
      cevabiIsle(
        [...elSiklar.querySelectorAll<HTMLButtonElement>('[data-gys-sik][aria-pressed="true"]')]
          .map((x) => x.dataset.gysSik!)
          .sort()
          .join(',')
      );
    }
  });

  function mevzuatBaglantisi(s: GysSoru) {
    return s.mevzuatUrl || (/^https?:\/\//.test(s.kaynak) ? s.kaynak : kanunMap.get(s.kanun)?.kaynak) || 'https://www.mevzuat.gov.tr/';
  }

  /** Açıklama ve dayanak bloğu (normal çalışmada ve deneme sonucunda ortak). */
  function aciklamaIcerik(item: HazirSoru) {
    const s = item.soru;
    const dayanak = s.madde || s.kaynak.replace(/https?:\/\/\S+/gi, '').trim();
    const alinti = s.mevzuatAlinti ? `<blockquote class="gys-alinti">${esc(s.mevzuatAlinti)}</blockquote>` : '';
    const gerekce = s.yanlisGerekceler
      ? `<ul class="gys-gerekce-liste">${item.siklar
          .filter((x) => !x.dogru && s.yanlisGerekceler?.[x.metin])
          .map((x) => `<li><strong>${x.harf} (yanlış):</strong> ${esc(s.yanlisGerekceler![x.metin])}</li>`)
          .join('')}</ul>`
      : '';
    return `${alinti}<p>${esc(s.aciklama)}</p>${gerekce}<small>${dayanak ? `Dayanak: ${esc(dayanak)} · ` : ''}${s.surum ? `Sürüm: ${esc(s.surum)} · ` : ''}<a href="${esc(mevzuatBaglantisi(s))}" target="_blank" rel="noopener noreferrer">Mevzuat metni ↗</a></small>`;
  }

  function cevabiGoster(item: HazirSoru, secilen: string, yeni: boolean) {
    const secilenSet = new Set(secilen.split(',').filter(Boolean));
    const dogruSet = new Set(item.dogruHarfler);
    elSiklar.querySelector<HTMLButtonElement>('[data-gys-coklu-onay]')?.setAttribute('disabled', 'true');
    elSiklar.querySelectorAll<HTMLButtonElement>('[data-gys-sik]').forEach((b) => {
      b.disabled = true;
      const h = b.dataset.gysSik!;
      if (dogruSet.has(h)) {
        b.classList.add('gys-sik--dogru');
        b.insertAdjacentHTML('beforeend', '<span class="gys-sik__isaret" aria-label="Doğru şık">✓</span>');
      } else if (secilenSet.has(h)) {
        b.classList.add('gys-sik--yanlis');
        b.insertAdjacentHTML('beforeend', '<span class="gys-sik__isaret" aria-label="Senin cevabın, yanlış">×</span>');
      }
    });
    const dogruMu = cevapDogruMu(item, secilen);
    const beklenen = item.cokluSecim ? item.dogruHarfler.join(', ') : `${item.dogruHarf}) ${item.siklar.find((s) => s.dogru)?.metin ?? ''}`;
    elAciklama.className = `gys-aciklama ${dogruMu ? 'gys-aciklama--dogru' : 'gys-aciklama--yanlis'}`;
    // Doğru ve yanlış cevaplarda açıklama ve dayanak ek tıklama gerektirmeden doğrudan açık gösterilir.
    elAciklama.innerHTML = dogruMu
      ? `<h3 class="gys-aciklama__baslik">Açıklama ve dayanak</h3>${aciklamaIcerik(item)}`
      : `<h3>${secilen ? 'Doğru cevap' : 'Süre doldu. Doğru cevap'}: ${esc(beklenen)}</h3>${aciklamaIcerik(item)}`;
    elAciklama.hidden = false;
    const tSoru = item.soru as ToplulukSorusu;
    if (tSoru.kullaniciEkledi && tSoru.durum !== 'onayli') {
      elOylaBar.hidden = false;
      elOylaBar.querySelectorAll<HTMLButtonElement>('[data-gys-oy]').forEach((b) => (b.disabled = false));
    }
    const sonsuz = o?.tur === 'sonsuz';
    elSonraki.textContent = sonsuz || (o && o.idx + 1 < hazir.length) ? 'Sonraki soru →' : 'Sonucu gör';
    elSonraki.disabled = false;
    if (yeni) elSonraki.focus({ preventScroll: true });
    void toplulukCiz(item, secilen, yeni, dogruMu);
  }

  async function toplulukCiz(item: HazirSoru, secilen: string, yeni: boolean, dogruMu: boolean) {
    const id = item.soru.id;
    const gecmis = veri(o?.anahtar).gecmis[id];
    elIstatistik.innerHTML = toplulukHtml(item.siklar, null, genelIstatistikler[id], gecmis);
    const gonder = yeni && !ilkCevapGonderildiMi(id) && !id.startsWith('ozel-');
    const d = gonder
      ? await ilkCevapGonder(
          id,
          item.siklar.map((s) => s.metin),
          item.siklar.filter((s) => secilen.split(',').includes(s.harf)).map((s) => s.metin),
          dogruMu
        )
      : await dagilimGetir(id);
    if (o && hazir[o.idx]?.soru.id === id && !elSahne.hidden) {
      const acikti = elIstatistik.querySelector('details')?.open;
      elIstatistik.innerHTML = toplulukHtml(item.siklar, d, genelIstatistikler[id], gecmis);
      if (acikti) elIstatistik.querySelector('details')?.setAttribute('open', '');
    }
  }

  function cevabiIsle(secilen: string) {
    if (!o || o.cevaplar[String(o.idx)] !== undefined) return;
    const item = hazir[o.idx];
    o.cevaplar[String(o.idx)] = secilen;
    if (o.tur === 'sonsuz') sonsuzGecmis.push({ hazir: item, secilen });
    const dogruMu = cevapDogruMu(item, secilen);
    const v = veri(o.anahtar);
    cevapKaydet(v, item.soru.id, dogruMu, bugunIstanbul());
    o.cozulen++;
    if (dogruMu) {
      o.dogru++;
      o.seri++;
    } else {
      o.seri = 0;
      o.yanlislar.push(item.soru.id);
    }
    if (o.tur === 'yaris') o.puan += dogruMu ? 10 : -3;
    elSeri.textContent = o.tur === 'yaris' ? `Puan: ${o.puan}` : `Seri: ${o.seri}`;
    $('[data-gys-test-sayac]')!.textContent = ` · ${o.dogru} doğru, ${o.cozulen - o.dogru} yanlış`;
    zamanlayicilariTemizle();
    elSure.hidden = o.tur !== 'yaris';
    oturumKaydet();
    void genelIstatistikGonder(item.soru.id, dogruMu);
    cevabiGoster(item, secilen, true);
    // Otomatik geçiş yalnız doğru cevapta: yanlışta açıklama okunmadan geçilmez.
    if (dogruMu && depo.otomatikGecis && (o.tur === 'sonsuz' || o.idx + 1 < hazir.length)) {
      let kalan = OTO_SN;
      elOtoDurum.hidden = false;
      elOtoDurum.innerHTML = `<span data-gys-oto-metin>${kalan} saniye sonra sonraki soru.</span> <button type="button" class="gys-metin-btn" data-gys-oto-bekle>Bu soruda bekle</button>`;
      otoSayac = window.setInterval(() => {
        kalan--;
        const m = elOtoDurum.querySelector('[data-gys-oto-metin]');
        if (m && kalan > 0) m.textContent = `${kalan} saniye sonra sonraki soru.`;
      }, 1000);
      otoZamanlayici = window.setTimeout(() => {
        otoZamanlayici = null;
        sonraki();
      }, OTO_SN * 1000);
    }
  }

  function sonraki() {
    if (!o) return;
    if (o.cevaplar[String(o.idx)] === undefined) return;
    zamanlayicilariTemizle();
    if (o.tur === 'sonsuz') {
      const yeni = sonsuzSonrakiSoru(sonsuzHavuz.length ? sonsuzHavuz : hazir.map((h) => h.soru), hazir[0]?.soru.id ?? null, o.mod);
      if (!yeni) return;
      hazir = [yeni];
      o.sorular = [paketle(yeni, soruMap.has(yeni.soru.id))];
      o.cevaplar = {};
      o.idx = 0;
      oturumKaydet();
      soruyuCiz();
      return;
    }
    if (o.idx + 1 < hazir.length) {
      o.idx++;
      oturumKaydet();
      soruyuCiz();
      window.scrollTo(0, 0);
    } else sonucuGoster();
  }
  function onceki() {
    if (!o || o.tur === 'sonsuz' || o.idx === 0) return;
    zamanlayicilariTemizle();
    o.idx--;
    oturumKaydet();
    soruyuCiz();
  }

  const ozetKanunSet = new Set((mufredat.kitapciklar ?? []).map((k) => k.kanun));

  function tavsiyeBlokuHtml(analiz: SonucAnalizi): string {
    if (!analiz.sorular.length) return '';
    const gucluMetin = analiz.gucluKonular.length
      ? `<p class="gys-sonuc-guclu"><strong>Tam isabet sağlanan bölümler:</strong> ${analiz.gucluKonular
          .slice(0, 4)
          .map((g) => `${esc(g.kanunAd)} (${esc(g.bolumAd)} · ${g.dogru}/${g.toplam})`)
          .join(', ')}</p>`
      : '';
    const kartlarHtml = analiz.tavsiyeler
      .map((t) => {
        const ozetButon =
          t.kanun !== 'mulakat' && ozetKanunSet.has(t.kanun)
            ? `<button type="button" class="btn btn--quiet btn--kucuk" data-gys-tavsiye-ozet="${esc(t.kanun)}">Konu özeti</button>`
            : '';
        const maddeEtiket = t.maddeler.length
          ? `<span class="gys-tavsiye-kart__madde">Dayanak: ${esc(t.maddeler.slice(0, 4).join(', '))}</span>`
          : '';
        const durumEtiket = [
          t.yanlis ? `${t.yanlis} yanlış` : '',
          t.bos ? `${t.bos} boş` : '',
        ]
          .filter(Boolean)
          .join(', ');
        return `
          <article class="gys-tavsiye-kart" data-gys-tavsiye-kart="${esc(t.bolumId)}">
            <div class="gys-tavsiye-kart__ust">
              <strong>${esc(t.kanunAd)} · ${esc(t.bolumAd)}</strong>
              <span class="gys-etiket num">${esc(durumEtiket)} / ${t.toplam} soru</span>
            </div>
            ${maddeEtiket}
            <p>${esc(t.mesaj)}</p>
            <div class="gys-tavsiye-kart__eylem">
              <button type="button" class="btn btn--kucuk" data-gys-tavsiye-bolum="${esc(t.bolumId)}" data-gys-tavsiye-kanun="${esc(t.kanun)}" data-gys-tavsiye-ad="${esc(`${t.kanunAd} · ${t.bolumAd}`)}" data-gys-tavsiye-oncelik="${esc(t.soruIds.join(','))}">Bu bölümü çalış</button>
              ${ozetButon}
            </div>
          </article>`;
      })
      .join('');
    return `
      <section class="gys-sonuc-tavsiyeler" data-gys-sonuc-tavsiyeler aria-label="Çalışma ve tekrar tavsiyeleri">
        <div class="gys-sonuc-tavsiyeler__bas">
          <h4>Çalışma ve tekrar tavsiyeleri</h4>
          <p>${esc(analiz.genelTavsiye)}</p>
        </div>
        ${kartlarHtml ? `<div class="gys-tavsiye-liste">${kartlarHtml}</div>` : ''}
        ${gucluMetin}
      </section>`;
  }

  function bolumTekrarBaslat(bolumId: string, kanun: string, ad: string, oncelikIds: string[] = []) {
    const kaynak = (havuz().length ? havuz() : tumSorular).filter(
      (s) => s.bolum === bolumId || (!s.bolum && s.kanun === kanun)
    );
    const havuzListe = kaynak.length ? kaynak : tumSorular.filter((s) => s.kanun === kanun);
    if (!havuzListe.length) {
      bilgiGoster('Bu bölüm için ek soru bulunamadı.');
      return;
    }
    const oncelikSet = new Set(oncelikIds);
    const oncelikliler = havuzListe.filter((s) => oncelikSet.has(s.id));
    const digerleri = karistir(havuzListe.filter((s) => !oncelikSet.has(s.id)));
    const sirali = [...oncelikliler, ...digerleri];
    testiBaslat({ ozelSorular: sirali, hedefAdet: Math.min(20, sirali.length), ad: `${ad} tekrarı`, tur: 'konu' });
  }

  function tavsiyeDinleyiciBagla(kapsayici: HTMLElement) {
    kapsayici.querySelectorAll<HTMLButtonElement>('[data-gys-tavsiye-bolum]').forEach((b) =>
      b.addEventListener('click', () => {
        const bolumId = b.dataset.gysTavsiyeBolum || '';
        const kanun = b.dataset.gysTavsiyeKanun || '';
        const ad = b.dataset.gysTavsiyeAd || kanunKisa(kanun);
        const oncelik = (b.dataset.gysTavsiyeOncelik || '').split(',').filter(Boolean);
        bolumTekrarBaslat(bolumId, kanun, ad, oncelik);
      })
    );
    kapsayici.querySelectorAll<HTMLButtonElement>('[data-gys-tavsiye-ozet]').forEach((b) =>
      b.addEventListener('click', () => {
        const kanun = b.dataset.gysTavsiyeOzet || '';
        if (kanun) okuma.ac('ozet', { kanun });
      })
    );
  }

  function sonucSorulariHtml(analiz: SonucAnalizi): string {
    if (!analiz.sorular.length) return '';
    const filtreler = `
      <div class="gys-filtreler" role="group" aria-label="Soru sonucu süzgeci">
        <button type="button" class="gys-filtre" data-gys-sonuc-suz="tumu" aria-pressed="true">Tümü (${analiz.sorular.length})</button>
        <button type="button" class="gys-filtre" data-gys-sonuc-suz="yanlis" aria-pressed="false">Yanlışlar (${analiz.yanlisSayisi})</button>
        <button type="button" class="gys-filtre" data-gys-sonuc-suz="dogru" aria-pressed="false">Doğrular (${analiz.dogruSayisi})</button>
        ${analiz.bosSayisi ? `<button type="button" class="gys-filtre" data-gys-sonuc-suz="bos" aria-pressed="false">Süre dolan / Boş (${analiz.bosSayisi})</button>` : ''}
      </div>`;
    const kartlarHtml = analiz.sorular
      .map((s) => {
        const durumYazi = s.durum === 'dogru' ? '✓ Doğru' : s.durum === 'yanlis' ? '× Yanlış' : '– Süre doldu';
        const cevapBloku =
          s.durum === 'dogru'
            ? `<p class="gys-sonuc-kart__cevap is-dogru"><strong>Doğru cevabın:</strong> ${esc(s.cevapMetni)}</p>`
            : `<p class="gys-sonuc-kart__cevap is-yanlis"><strong>Senin cevabın:</strong> ${esc(s.cevapMetni)}</p>
               <p class="gys-sonuc-kart__cevap is-dogru"><strong>Doğru cevap:</strong> ${esc(s.dogruMetni)}</p>`;
        const ilkMadde = s.maddeler[0] ? ` · ${esc(s.maddeler[0])}` : '';
        return `
          <li class="gys-sonuc-kart is-${s.durum}" data-durum="${s.durum}">
            <div class="gys-sonuc-kart__ust">
              <span class="gys-sonuc-durum is-${s.durum}">${durumYazi}</span>
              <span class="gys-sonuc-kart__konu">Soru ${s.sira} · ${esc(s.kanunAd)} · ${esc(s.bolumAd)}${ilkMadde}</span>
            </div>
            <p class="gys-sonuc-kart__soru">${soruMetniHtml(s.hazir.soru.soru)}</p>
            <div class="gys-sonuc-kart__cevaplar">${cevapBloku}</div>
            <div class="gys-aciklama gys-aciklama--${s.durum === 'dogru' ? 'dogru' : 'yanlis'}">
              ${aciklamaIcerik(s.hazir)}
            </div>
          </li>`;
      })
      .join('');
    return `
      <section class="gys-sonuc-inceleme" aria-label="Soru ve cevap incelemesi">
        <h4 class="gys-sonuc-bolum-baslik">Soru ve cevap incelemesi</h4>
        ${filtreler}
        <ol class="gys-sonuc-liste" data-gys-sonuc-liste>${kartlarHtml}</ol>
      </section>`;
  }

  function sonucuGoster() {
    if (!o) return;
    zamanlayicilariTemizle();
    const biten = o;
    const biteHazir = hazir;
    const sonsuzKayit = biten.tur === 'sonsuz' ? sonsuzGecmis.slice() : [];
    o = null;
    depo.oturum = null;
    kaydet();
    const puan = oran(biten.dogru, Math.max(1, biten.cozulen));
    const dugum = dugumBul(agacKok, biten.dugumId) ?? aktifDugum();
    const resmiAdet = dugum.sinavSoruSayisi ?? 80;
    const baraj = dugum.gecmePuani ?? 60;
    const eksik = biten.tur !== 'sonsuz' && biten.cozulen < biteHazir.length;
    const kismi = !dugum.sinavSoruSayisi || biteHazir.length < resmiAdet;
    document.title = `Sonuç ${biten.dogru}/${biten.cozulen} · ${biten.ad} | 657.com.tr | GYS`;
    let not = '';
    if (biten.cozulen === 0) not = 'Hiç soru cevaplanmadı.';
    else if (eksik) not = `Alıştırma doğruluğu: ${biten.dogru} doğru / ${biten.cozulen} cevaplanan / ${biteHazir.length} soruluk test (%${puan}). Test tamamlanmadığı için resmî baraj değerlendirmesi yapılmadı.`;
    else if (kismi) not = `Alıştırma sonucu: ${biten.dogru} / ${biten.cozulen} (%${puan}). Bu sınavın resmî soru sayısı ${resmiAdet} olduğundan kısmi pratikte baraj hesabı uygulanmaz.`;
    else not = puan >= baraj ? `Resmî baraj puanı ${baraj}; ${resmiAdet} soruluk tam testte %${puan} ile barajın üzerinde.` : `Resmî baraj puanı ${baraj}; bu testte %${puan}.`;
    // Tekrar oturumunda hâlâ bekleyen hatalar: doğru yapılana kadar yeniden çözülebilir.
    const v = veri(biten.anahtar);
    const kalanHata = biten.tur === 'hata' ? biteHazir.map((h) => h.soru.id).filter((id) => v.hatalar[id] && !v.hatalar[id].sonDogru) : [];
    const yanlislar = [...new Set(biten.yanlislar)].map(soruBul).filter((s): s is GysSoru => Boolean(s));
    const analiz =
      biten.tur === 'sonsuz'
        ? sonucAnalizEt(
            sonsuzKayit.map((k) => k.hazir),
            Object.fromEntries(sonsuzKayit.map((k, i) => [String(i), k.secilen])),
            { yalnizCevaplanan: true, kanunAd: kanunKisa, bolumAd }
          )
        : sonucAnalizEt(biteHazir, biten.cevaplar, { yalnizCevaplanan: true, kanunAd: kanunKisa, bolumAd });
    elSonuc.innerHTML = `
      <div class="gys-odak__ust"><button type="button" class="gys-odak__cik" data-gys-ayarlara>← Çalışma alanı</button><div class="gys-odak__baslik"><strong>Sonuç</strong><span>${esc(biten.ad)}</span></div></div>
      <div class="gys-odak__govde">
        <div class="gys-olcu gys-olcu--sonuc">
          <div><span>Doğru</span><strong class="num">${biten.dogru}</strong></div>
          <div><span>Yanlış</span><strong class="num">${biten.cozulen - biten.dogru}</strong></div>
          <div><span>Doğruluk</span><strong class="num">%${biten.cozulen ? puan : 0}</strong></div>
          ${biten.tur === 'yaris' ? `<div><span>Yarış puanı</span><strong class="num">${biten.puan}</strong></div>` : ''}
        </div>
        <h3>${biten.dogru} / ${biten.cozulen} doğru · %${biten.cozulen ? puan : 0}</h3>
        <p>${esc(not)}</p>
        ${biten.tur === 'hata' ? `<p class="gys-ipucu">${kalanHata.length ? `Bu tekrarda ${kalanHata.length} soru hâlâ hatalı.` : 'Bu tekrardaki bütün sorular doğru cevaplandı ve tekrar listesinden çıktı.'}</p>` : ''}
        ${tavsiyeBlokuHtml(analiz)}
        ${sonucSorulariHtml(analiz)}
      </div>
      <div class="gys-odak__alt">
        ${kalanHata.length ? `<button type="button" class="btn" data-gys-kalan-hata>Kalan ${kalanHata.length} hatalı soruyu tekrar çöz</button>` : ''}
        ${yanlislar.length && biten.tur !== 'hata' ? `<button type="button" class="btn" data-gys-yanlis-tekrar>Yanlış yaptığın ${yanlislar.length} soruyu tekrar çöz</button>` : ''}
        <button type="button" class="btn btn--quiet" data-gys-yeniden>Yeni test</button>
      </div>`;
    odakAc(elSonuc, '#sonuc');
    tavsiyeDinleyiciBagla(elSonuc);
    elSonuc.querySelectorAll<HTMLButtonElement>('[data-gys-sonuc-suz]').forEach((b) =>
      b.addEventListener('click', () => {
        const f = b.dataset.gysSonucSuz!;
        elSonuc.querySelectorAll('[data-gys-sonuc-suz]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        elSonuc.querySelectorAll<HTMLElement>('.gys-sonuc-kart').forEach((li) => {
          li.hidden = f !== 'tumu' && li.dataset.durum !== f;
        });
      })
    );
    elSonuc.querySelector('[data-gys-yanlis-tekrar]')?.addEventListener('click', () => testiBaslat({ ozelSorular: yanlislar, ad: 'Yanlışlarım', tur: 'hata' }));
    elSonuc.querySelector('[data-gys-kalan-hata]')?.addEventListener('click', () =>
      testiBaslat({ ozelSorular: kalanHata.map(soruBul).filter((s): s is GysSoru => Boolean(s)), ad: 'Hatalı sorular: kalanlar', tur: 'hata' })
    );
    elSonuc.querySelector('[data-gys-yeniden]')?.addEventListener('click', () => (biten.tur === 'mulakat' ? void mulakatBaslat() : testiBaslat()));
    elSonuc.querySelector('[data-gys-ayarlara]')?.addEventListener('click', () => {
      odakKapat();
    });
    elSonuc.querySelector<HTMLElement>('[data-gys-ayarlara]')?.focus({ preventScroll: true });
  }

  function bilgiGoster(metin: string) {
    elSonuc.innerHTML = `<div class="gys-odak__ust"><button type="button" class="gys-odak__cik" data-gys-ayarlara>← Çalışma alanı</button></div><div class="gys-odak__govde"><p>${esc(metin)}</p></div>`;
    odakAc(elSonuc, '#sonuc');
    elSonuc.querySelector('[data-gys-ayarlara]')?.addEventListener('click', () => odakKapat());
  }

  function kaydetButonGuncelle() {
    if (!o) return;
    const id = hazir[o.idx]?.soru.id;
    const varMi = Boolean(id && veri(o.anahtar).kayitli.includes(id));
    elKaydet.textContent = varMi ? 'Kaydedildi · Kaldır' : 'Soruyu kaydet';
    elKaydet.classList.toggle('gys-kayitli-aktif', varMi);
    elKaydet.setAttribute('aria-pressed', String(varMi));
  }
  function kayitDegistir(anahtar: string, id: string) {
    const v = veri(anahtar);
    v.kayitli = v.kayitli.includes(id) ? v.kayitli.filter((x) => x !== id) : [...v.kayitli, id];
    kaydet();
  }

  function modAdi(m: SinavModu) {
    return m === 'ikili' ? '2 şık' : m === 'uclu' ? '3 şık' : m === 'dortlu' ? '4 şık' : '5 şık';
  }
  /** Şık sayısını test sürerken değiştirir: cevaplanmamış sorular yeni şık düzeniyle yeniden hazırlanır. */
  function modDegistir(mod: SinavModu) {
    if (o && o.tur !== 'mulakat') {
      depo.tercih.mod = mod;
      kaydet();
    }
    if (!o) return tercihleriUygula();
    o.mod = mod;
    for (let i = o.idx; i < hazir.length; i++) {
      if (o.cevaplar[String(i)] !== undefined) continue;
      hazir[i] = soruyuHazirla(hazir[i].soru, mod);
      o.sorular[i] = paketle(hazir[i], soruMap.has(hazir[i].soru.id) && !hazir[i].soru.id.startsWith('mul-'));
    }
    $('[data-gys-aktif-mod]')!.textContent = modAdi(mod);
    oturumKaydet();
    tercihleriUygula();
    soruyuCiz();
  }
  const elAyarPanel = $('[data-gys-ayar-panel]')!;
  const elAyarAc = $<HTMLButtonElement>('[data-gys-ayar-ac]')!;
  function ayarPaneli(ac: boolean) {
    elAyarPanel.hidden = !ac;
    elAyarAc.setAttribute('aria-expanded', String(ac));
    if (ac) {
      tercihleriUygula();
      const yaris = o?.tur === 'yaris';
      $$<HTMLInputElement>('input[name="gys-odak-mod"]').forEach((r) => (r.disabled = yaris));
      $('[data-gys-odak-mod-not]')!.textContent = yaris ? '60 saniye yarışı 5 şıkla oynanır.' : 'Cevaplanmamış sorulara hemen uygulanır.';
      otoIptal();
      elAyarPanel.querySelector<HTMLElement>('input:not(:disabled), select')?.focus();
    }
  }
  elAyarAc.addEventListener('click', () => ayarPaneli(elAyarPanel.hidden !== false));
  $$<HTMLInputElement>('input[name="gys-odak-mod"]').forEach((r) =>
    r.addEventListener('change', () => {
      if (r.checked) modDegistir(r.value === 'ikili' || r.value === 'uclu' || r.value === 'dortlu' ? r.value : 'klasik');
    })
  );
  $('[data-gys-tema-odak]')!.addEventListener('click', () => document.querySelector<HTMLButtonElement>('[data-sub-tema-btn]')?.click());
  document.addEventListener('click', (e) => {
    if (!elAyarPanel.hidden && !(e.target as HTMLElement).closest('.gys-ayar-kutu')) ayarPaneli(false);
  });
  elAyarPanel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ayarPaneli(false);
      elAyarAc.focus();
    }
  });

  elSonraki.addEventListener('click', sonraki);
  elOnceki.addEventListener('click', onceki);
  $('[data-gys-bitir]')!.addEventListener('click', sonucuGoster);
  $('[data-gys-cik]')!.addEventListener('click', () => {
    oturumKaydet();
    odakKapat();
  });
  elKaydet.addEventListener('click', () => {
    if (!o) return;
    otoIptal();
    kayitDegistir(o.anahtar, hazir[o.idx].soru.id);
    kaydetButonGuncelle();
  });
  elOtoDurum.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-gys-oto-bekle]')) otoIptal();
  });
  elIstatistik.addEventListener('toggle', () => otoIptal(), true);
  elAciklama.addEventListener('toggle', () => otoIptal(), true);

  document.addEventListener('keydown', (e) => {
    if (elSahne.hidden || !o || sihirbaz.acikMi() || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const hedef = e.target as HTMLElement;
    if (hedef.closest('input, textarea, select, [contenteditable]')) return;
    const k = e.key.toLowerCase();
    const cevaplandi = o.cevaplar[String(o.idx)] !== undefined;
    const harfMap: Record<string, string> = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E' };
    if (!cevaplandi && harfMap[k]) {
      const b = elSiklar.querySelector<HTMLButtonElement>(`[data-gys-sik="${harfMap[k]}"]:not(:disabled)`);
      if (b) {
        e.preventDefault();
        b.click();
      }
    } else if (cevaplandi && (e.key === 'Enter' || e.key === 'ArrowRight')) {
      // Odaktaki başka bir düğmede Enter kendi işini yapar.
      if (e.key === 'Enter' && hedef.closest('button, a, summary') && hedef !== elSonraki) return;
      e.preventDefault();
      sonraki();
    } else if (!cevaplandi && e.key === 'Enter' && hazir[o.idx]?.cokluSecim && !hedef.closest('button, a, summary')) {
      elSiklar.querySelector<HTMLButtonElement>('[data-gys-coklu-onay]:not(:disabled)')?.click();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onceki();
    } else if (k === 'k') {
      elKaydet.click();
    }
  });

  // ===================================================================
  // Deneme motoru ve okuma ekranları
  // ===================================================================
  const deneme = denemeKur({
    sahne: $('[data-gys-deneme-sahne]')!,
    sonucEl: $('[data-gys-deneme-sonuc]')!,
    soruBul,
    kanunKisa,
    oturumKaydet: (x) => {
      depo.oturum = x;
      kaydet();
    },
    cevaplariIsle: (kayitlar, ozet: DenemeOzeti, anahtar) => {
      const v = veri(anahtar);
      const tarih = bugunIstanbul();
      for (const k of kayitlar) {
        cevapKaydet(v, k.hazir.soru.id, k.dogru, tarih);
        void genelIstatistikGonder(k.hazir.soru.id, k.dogru);
      }
      v.denemeler = [...v.denemeler, ozet].slice(-50);
      kaydet();
      // Topluluk ilk cevapları arka planda, sırayla gönderilir.
      void (async () => {
        for (const k of kayitlar) {
          if (ilkCevapGonderildiMi(k.hazir.soru.id)) continue;
          const secilen = k.cevap.split(',');
          await ilkCevapGonder(
            k.hazir.soru.id,
            k.hazir.siklar.map((s) => s.metin),
            k.hazir.siklar.filter((s) => secilen.includes(s.harf)).map((s) => s.metin),
            k.dogru
          );
        }
      })();
    },
    odakAc,
    odakKapat,
    baslik: (m) => (document.title = m ? `${m} | 657.com.tr | GYS` : ilkBaslik),
    calis: (sorular, ad) => testiBaslat({ ozelSorular: sorular, ad, tur: 'hata' }),
    yeniDeneme: () => denemeBaslat(),
    toplulukHtml: async (h) => toplulukHtml(h.siklar, await dagilimGetir(h.soru.id), genelIstatistikler[h.soru.id], undefined),
    aciklamaHtml: (h) => `<div class="gys-aciklama">${aciklamaIcerik(h)}</div>`,
    tavsiyeHtml: (liste, cevaplar) =>
      tavsiyeBlokuHtml(sonucAnalizEt(liste, cevaplar, { yalnizCevaplanan: false, kanunAd: kanunKisa, bolumAd })),
    tavsiyeBagla: tavsiyeDinleyiciBagla,
  });

  function denemeBaslat(ozel?: { kanunlar?: string[]; adet?: number; sureDk?: number; ad?: string }) {
    const k = kapsam();
    let h = havuz(k);
    if (ozel?.kanunlar?.length) {
      const sec = new Set(ozel.kanunlar);
      h = h.filter((s) => sec.has(s.kanun));
    }
    if (!h.length) {
      bilgiGoster('Bu seçim için soru bulunamadı.');
      return;
    }
    const resmi = ozel?.adet ?? k.sinavSoruSayisi ?? 80;
    const sureDk = ozel?.sureDk ?? k.sinavSureDk ?? 90;
    const adet = Math.min(resmi, h.length);
    const mod: SinavModu = depo.tercih.mod === 'ikili' || depo.tercih.mod === 'uclu' || depo.tercih.mod === 'dortlu' ? depo.tercih.mod : 'klasik';
    const liste = rastgeleSecVeSakla(h, adet, `deneme-${k.id}`).map((s) => soruyuHazirla(s, mod));
    const yeni: Oturum = {
      motor: 'deneme',
      tur: 'deneme',
      ad: ozel?.ad ?? `${secimAdi(k)} denemesi`,
      anahtar: aktifAnahtar(),
      dugumId: k.id,
      mod,
      sorular: liste.map((x) => paketle(x, true)),
      cevaplar: {},
      idx: 0,
      dogru: 0,
      cozulen: 0,
      seri: 0,
      puan: 0,
      yanlislar: [],
      bitis: Date.now() + sureDk * 60_000,
      sureDk,
      isaretli: [],
      resmiAdet: ozel ? undefined : k.sinavSoruSayisi,
      baraj: k.gecmePuani ?? 60,
      baslangic: Date.now(),
      guncelleme: Date.now(),
    };
    o = null;
    depo.oturum = yeni;
    kaydet();
    deneme.ac(yeni);
  }

  const kartTekrarSet = new Set(depo.okuma.kartTekrar);
  const notKayitliSet = new Set(depo.okuma.notKayitli);
  const okuma = okumaKur({
    el: $('[data-gys-okuma]')!,
    veri: () => ({ kartlar: belgeVeri.kartlar ?? [], sureler: belgeVeri.sureler ?? [], kitapciklar: mufredat.kitapciklar ?? [] }),
    kanunKisa,
    bolumler: () => (kapsam().id === agacKok.id ? new Set<string>() : dugumBolumleri(kapsam())),
    konum: depo.okuma.konum,
    kartTekrar: () => kartTekrarSet,
    notKayitli: () => notKayitliSet,
    degisti: () => {
      depo.okuma.kartTekrar = [...kartTekrarSet];
      depo.okuma.notKayitli = [...notKayitliSet];
      kaydet();
    },
    ac: (hash) => odakAc($('[data-gys-okuma]')!, hash),
    kapat: () => odakKapat(),
    soruCoz: (kanun, ad) => testiBaslat({ ozelSorular: tumSorular.filter((s) => s.kanun === kanun), hedefAdet: 20, ad: `${ad} çalışması`, tur: 'konu' }),
  });

  // Hatırlatma kartları: ayrı deste ekranı (kaydırma, çevirme, gizleme, otomatik oynatma, sesli okuma).
  const kartGizliSet = new Set(depo.okuma.kartGizli);
  const kartlar = kartlarKur({
    el: $('[data-gys-okuma]')!,
    kartlar: () => belgeVeri.kartlar ?? [],
    kanunKisa,
    bolumler: () => (kapsam().id === agacKok.id ? new Set<string>() : dugumBolumleri(kapsam())),
    tekrar: () => kartTekrarSet,
    gizli: () => kartGizliSet,
    ayar: depo.okuma.kartAyar,
    degisti: () => {
      depo.okuma.kartTekrar = [...kartTekrarSet];
      depo.okuma.kartGizli = [...kartGizliSet];
      kaydet();
    },
    ac: (hash) => {
      okuma.kapandi();
      odakAc($('[data-gys-okuma]')!, hash);
    },
    kapat: () => odakKapat(),
  });
  const okumaAc = (tur: 'kart' | 'not' | 'sifre', kanun?: string) => {
    if (tur === 'kart') {
      kartlar.ac({ kanun });
      return;
    }
    kartlar.kapandi();
    okuma.ac(tur, { kanun });
  };

  // ===================================================================
  // Konular, denemeler, tekrar merkezi, gelişim
  // ===================================================================
  let konuFiltre: 'tumu' | 'kalan' | 'biten' = 'tumu';
  let konuArama = '';

  function konularCiz() {
    const k = kapsam();
    const bolumler = k.id === agacKok.id ? null : dugumBolumleri(k);
    const ilgili = new Map(sinavKonulari().map((x) => [x.konu.id, x]));
    const tamam = tamamlananKonularOku();
    const aranan = konuArama.trim().toLocaleLowerCase('tr');
    const hSet = new Set(havuz().map((s) => s.id));
    let tumuSayi = 0;
    let bitenSayi = 0;
    let kalanSayi = 0;
    let gorunen = 0;
    $$('[data-gys-konu-satir]').forEach((li) => {
      const id = li.dataset.gysKonuSatir!;
      const bol: string[] = JSON.parse(li.dataset.bolumler || '[]');
      const x = ilgili.get(id);
      const uygun = !bolumler || bol.some((b) => bolumler.has(b)) || Boolean(x);
      const bitti = tamam.has(id);
      if (uygun) {
        tumuSayi++;
        if (bitti) bitenSayi++;
        else kalanSayi++;
      }
      const ad = li.dataset.ad || '';
      const filtreUygun =
        uygun &&
        (!aranan || ad.includes(aranan)) &&
        (konuFiltre === 'tumu' || (konuFiltre === 'biten' ? bitti : !bitti));
      li.hidden = !filtreUygun;
      li.classList.toggle('is-biten', bitti);
      if (filtreUygun) gorunen++;
      const bitirBtn = li.querySelector<HTMLButtonElement>('[data-gys-konu-bitir]');
      if (bitirBtn) bitirBtn.setAttribute('aria-pressed', String(bitti));
      const bilgi = li.querySelector('[data-gys-konu-bilgi]');
      if (bilgi && x) bilgi.textContent = `${sayiTr(x.sayi)} soru${x.cozum ? ` · ${x.cozum} cevap, doğruluk %${oran(x.dogru, x.cozum)}` : ''}`;
      const zorBtn = li.querySelector<HTMLButtonElement>('[data-gys-konu-zor]');
      if (zorBtn) {
        const konuObj = konularVeri.find((c) => c.id === id);
        const zorSorular = konuObj ? konuHavuzu(konuObj, tumSorular).filter((s) => hSet.has(s.id) && (s.seviye === 'zor' || s.seviye === 'dip')) : [];
        zorBtn.hidden = zorSorular.length === 0;
        if (zorSorular.length) zorBtn.textContent = `Zor sorular (${sayiTr(havuzMuhtemelSoruSayisi(zorSorular, 'klasik'))})`;
      }
    });
    const yazKonu = (sel: string, txt: string) => {
      const el = $(sel);
      if (el) el.textContent = txt;
    };
    yazKonu('[data-gys-kf-tumu]', String(tumuSayi));
    yazKonu('[data-gys-kf-kalan]', String(kalanSayi));
    yazKonu('[data-gys-kf-biten]', String(bitenSayi));
    yazKonu('[data-gys-ust-konu]', `${bitenSayi} / ${tumuSayi || konularVeri.length}`);
    if (!gorunen && !aranan && konuFiltre === 'tumu') $$('[data-gys-konu-satir]').forEach((li) => (li.hidden = false));
  }

  $<HTMLInputElement>('[data-gys-konu-ara]')?.addEventListener('input', (e) => {
    konuArama = (e.currentTarget as HTMLInputElement).value;
    konularCiz();
  });
  $$<HTMLButtonElement>('[data-gys-konu-filtre]').forEach((b) =>
    b.addEventListener('click', () => {
      konuFiltre = b.dataset.gysKonuFiltre as 'tumu' | 'kalan' | 'biten';
      $$<HTMLButtonElement>('[data-gys-konu-filtre]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      konularCiz();
    })
  );
  $$<HTMLButtonElement>('[data-gys-konu-bitir]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.gysKonuBitir!;
      const tamam = tamamlananKonularOku();
      if (tamam.has(id)) tamam.delete(id);
      else tamam.add(id);
      tamamlananKonularKaydet(tamam);
      konularCiz();
    })
  );
  $$<HTMLButtonElement>('[data-gys-konu-zor]').forEach((b) =>
    b.addEventListener('click', () => {
      const konuObj = konularVeri.find((c) => c.id === b.dataset.gysKonuZor);
      if (!konuObj) return;
      const hSet = new Set(havuz().map((s) => s.id));
      const liste = konuHavuzu(konuObj, tumSorular).filter((s) => hSet.has(s.id) && (s.seviye === 'zor' || s.seviye === 'dip'));
      if (liste.length) testiBaslat({ ozelSorular: liste, ad: `${konuObj.ad} · Zor sorular`, tur: 'konu' });
    })
  );

  function ozelDenemeDersCiz() {
    const kutu = $('[data-gys-ozel-deneme-dersler]');
    if (!kutu) return;
    const h = havuz(kapsam());
    const sayac = new Map<string, number>();
    for (const s of h) sayac.set(s.kanun, (sayac.get(s.kanun) ?? 0) + soruMuhtemelSayisi(s, 'klasik'));
    for (const k of [...ozelDenemeDersler]) if (!sayac.has(k)) ozelDenemeDersler.delete(k);
    kutu.innerHTML = [...sayac.entries()]
      .map(
        ([k, n]) =>
          `<button type="button" class="gys-ders-cip" data-gys-od-ders="${esc(k)}" aria-pressed="${ozelDenemeDersler.has(k)}">${esc(kanunKisa(k))} <small>${sayiTr(n)}</small></button>`
      )
      .join('');
    kutu.querySelectorAll<HTMLButtonElement>('[data-gys-od-ders]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.gysOdDers!;
        if (ozelDenemeDersler.has(k)) ozelDenemeDersler.delete(k);
        else ozelDenemeDersler.add(k);
        ozelDenemeDersCiz();
      });
    });
    const notEl = $('[data-gys-ozel-deneme-not]');
    if (notEl) {
      notEl.textContent = ozelDenemeDersler.size
        ? `${ozelDenemeDersler.size} ders seçildi`
        : 'Ders seçmezsen tüm sınav konularından karışık kurulur';
    }
  }

  $('[data-gys-ozel-deneme-baslat]')?.addEventListener('click', () => {
    const adet = Number($<HTMLSelectElement>('[data-gys-ozel-deneme-adet]')?.value || 40);
    const sureDk = Number($<HTMLSelectElement>('[data-gys-ozel-deneme-sure]')?.value || 50);
    const secilen = [...ozelDenemeDersler];
    denemeBaslat({
      kanunlar: secilen.length ? secilen : undefined,
      adet,
      sureDk,
      ad: secilen.length ? `Özel deneme (${secilen.length} ders · ${adet} soru)` : `Özel deneme (${adet} soru)`,
    });
  });

  function denemelerCiz() {
    ozelDenemeDersCiz();
    const k = kapsam();
    const h = havuz(k).length;
    const resmi = k.sinavSoruSayisi;
    const adet = Math.min(resmi ?? 80, h);
    $('[data-gys-deneme-bilgi]')!.innerHTML = `<dl class="gys-bilgi-liste">
      <div><dt>Sınav</dt><dd>${esc(secimMetni())}</dd></div>
      <div><dt>Soru sayısı</dt><dd class="num">${adet}${resmi && adet < resmi ? ` (resmî sınav ${resmi})` : ''}</dd></div>
      <div><dt>Süre</dt><dd class="num">${k.sinavSureDk ?? 90} dakika</dd></div>
      <div><dt>Baraj</dt><dd class="num">${k.gecmePuani ?? 60}</dd></div></dl>
      ${!resmi ? '<p class="gys-ipucu">Bu seçim birden fazla unvanı kapsıyor; deneme 80 soru ve 90 dakikayla yapılır, resmî baraj değerlendirmesi yapılmaz. Unvan seçersen o sınavın resmî ayarları kullanılır.</p>' : adet < resmi ? `<p class="gys-ipucu">Havuzda ${h} soru var; deneme ${adet} soruyla yapılır ve baraj değerlendirmesi yapılmaz.</p>` : ''}`;
    const o2 = depo.oturum;
    $<HTMLButtonElement>('[data-gys-deneme]')!.textContent = o2?.motor === 'deneme' ? 'Yarım kalan denemeye dön' : 'Denemeyi başlat';
    $('[data-gys-deneme-gecmis]')!.innerHTML = denemeListesi(veri());
  }

  function denemeListesi(v: SinavVerisi) {
    if (!v.denemeler.length) return '<p class="gys-ipucu">Bu sınavda henüz tamamlanmış deneme yok.</p>';
    return `<div class="gys-tablo-sar"><table class="gys-tablo"><thead><tr><th>Tarih</th><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Puan</th><th>Süre</th></tr></thead><tbody>${[...v.denemeler]
      .reverse()
      .map(
        (d) =>
          `<tr><td>${esc(new Date(d.tarih).toLocaleDateString('tr-TR'))}</td><td class="num">${d.dogru}</td><td class="num">${d.yanlis}</td><td class="num">${d.bos}</td><td class="num">${d.puan}${d.tam ? '' : '*'}</td><td class="num">${sureMetni(d.sureSn)}</td></tr>`
      )
      .join('')}</tbody></table></div>${v.denemeler.some((d) => !d.tam) ? '<p class="gys-ipucu">* Resmî soru sayısından az soruyla yapılan deneme.</p>' : ''}`;
  }

  let hataDonem: HataDonemi | 'encok' = 'tumu';
  function tekrarCiz() {
    const v = veri();
    const var_ = (id: string) => soruMap.has(id);
    const bekleyen = bekleyenHatalar(v, var_);
    $('[data-gys-tekrar-hata-sayi]')!.textContent = String(bekleyen.length);
    const elListe = $('[data-gys-hata-liste]')!;
    const elCoz = $<HTMLButtonElement>('[data-gys-hata-coz]')!;
    const soruSatiri = (id: string, ek: string) => {
      const s = soruMap.get(id)!;
      const duz = soruDuzMetin(s.soru);
      return `<li><a href="/soru/${encodeURIComponent(id)}/">${esc(duz.length > 140 ? `${duz.slice(0, 140)}…` : duz)}</a><small>${ek}</small></li>`;
    };
    if (hataDonem === 'encok') {
      const enCok = enCokYanlis(v, var_);
      elCoz.textContent = `En çok yanlış yaptığın ${enCok.length} soruyu çöz`;
      elCoz.disabled = !enCok.length;
      elCoz.dataset.ids = enCok.map((h) => h.soruId).join(',');
      elListe.innerHTML = enCok.length
        ? `<ul class="gys-bag-liste">${enCok.map((h) => soruSatiri(h.soruId, `${esc(kanunKisa(soruKonusu(h.soruId) ?? ''))} · ${h.hataSayisi} kez yanlış · son ${esc(h.tarih)}${h.sonDogru ? ' · son cevap doğru' : ''}`)).join('')}</ul>`
        : '<p class="gys-ipucu">Henüz yanlış cevap kaydı yok.</p>';
    } else {
      const ids = hataDonemSuz(v, bekleyen, hataDonem, bugunIstanbul());
      const gruplar = konuyaGoreGrupla(ids, soruKonusu);
      elCoz.textContent = `Tüm hatalı soruları çöz (${ids.length})`;
      elCoz.disabled = !ids.length;
      elCoz.dataset.ids = ids.join(',');
      // Kesin kural: hatalı sorusu olmayan konu listelenmez.
      elListe.innerHTML = gruplar.length
        ? `<ul class="gys-grup-liste">${gruplar
            .map(
              (g) => `<li class="gys-grup">
                <div class="gys-grup__ust"><span class="gys-grup__ad">${esc(kanunAd(g.konu))}</span><strong class="gys-grup__sayi num">${g.ids.length} soru</strong><button type="button" class="btn btn--kucuk" data-gys-grup-coz="${esc(g.ids.join(','))}" data-ad="${esc(kanunKisa(g.konu))} hataları">Çöz →</button></div>
                <details><summary>Soruları göster</summary><ul class="gys-bag-liste">${g.ids.map((id) => soruSatiri(id, `${v.hatalar[id]?.hataSayisi ?? 1} kez yanlış · son ${esc(v.hatalar[id]?.tarih ?? '')}`)).join('')}</ul></details>
              </li>`
            )
            .join('')}</ul>`
        : `<p class="gys-ipucu">${hataDonem === 'tumu' ? 'Tekrar edilecek hatalı soru bulunmuyor.' : 'Bu dönemde tekrar edilecek hatalı soru bulunmuyor.'}</p>`;
    }

    const kayitli = v.kayitli.filter(var_);
    $('[data-gys-tekrar-kayit-sayi]')!.textContent = String(kayitli.length);
    $<HTMLButtonElement>('[data-gys-kayitli-hepsi]')!.disabled = !kayitli.length;
    const kGruplar = konuyaGoreGrupla(kayitli, soruKonusu);
    $('[data-gys-kayitli-liste]')!.innerHTML = kGruplar.length
      ? `<ul class="gys-grup-liste">${kGruplar
          .map(
            (g) => `<li class="gys-grup">
              <div class="gys-grup__ust"><span class="gys-grup__ad">${esc(kanunAd(g.konu))}</span><strong class="gys-grup__sayi num">${g.ids.length} soru</strong><button type="button" class="btn btn--kucuk btn--quiet" data-gys-grup-coz="${esc(g.ids.join(','))}" data-ad="${esc(kanunKisa(g.konu))} kayıtlıları" data-tur="kayitli">Çöz →</button></div>
              <details><summary>Soruları göster</summary><ul class="gys-bag-liste">${g.ids
                .map((id) => `<li><a href="/soru/${encodeURIComponent(id)}/">${esc(soruDuzMetin(soruMap.get(id)?.soru ?? '').slice(0, 140))}</a><button type="button" class="gys-metin-btn" data-gys-kayit-kaldir="${esc(id)}">Kaldır</button></li>`)
                .join('')}</ul></details>
            </li>`
          )
          .join('')}</ul>`
      : '<p class="gys-ipucu">Kaydettiğin soru yok. Soru çözerken “Soruyu kaydet” ya da K tuşuyla ekleyebilirsin.</p>';

    const zayif = zayifKonular(dersDurumlari(v, soruKonusu)).slice(0, 5);
    $('[data-gys-zayif-liste]')!.innerHTML = zayif.length
      ? `<ul class="gys-grup-liste">${zayif
          .map(
            (z) =>
              `<li class="gys-grup"><div class="gys-grup__ust"><span class="gys-grup__ad">${esc(kanunAd(z.konu))}<small>${z.cozum} cevap · ${z.yanlis} yanlış${z.bekleyen ? ` · ${z.bekleyen} tekrar bekliyor` : ''}</small></span><strong class="gys-grup__sayi num">%${z.oran}</strong><button type="button" class="btn btn--kucuk btn--quiet" data-gys-zayif-kanun="${esc(z.konu)}">Çalış →</button></div></li>`
          )
          .join('')}</ul>`
      : `<p class="gys-ipucu">Zayıf konu değerlendirmesi için bir konuda en az ${ZAYIF_ESIK_COZUM} soru cevaplanmış olmalı. Şu an doğruluğu %80'in altında kalan, yeterli veriye sahip konu yok.</p>`;
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-gys-grup-coz], [data-gys-kayit-kaldir], [data-gys-zayif-kanun], [data-gys-konu-coz], [data-gys-ozet-oku], [data-gys-oku], [data-gys-kitap-coz], [data-gys-perf-calis]');
    if (!b) return;
    if (b.dataset.gysGrupCoz) {
      const liste = b.dataset.gysGrupCoz.split(',').map(soruBul).filter((s): s is GysSoru => Boolean(s));
      testiBaslat({ ozelSorular: liste, ad: b.dataset.ad, tur: (b.dataset.tur as OturumTuru) ?? 'hata' });
    } else if (b.dataset.gysKayitKaldir) {
      kayitDegistir(aktifAnahtar(), b.dataset.gysKayitKaldir);
      tekrarCiz();
      ustBilgileriGuncelle();
    } else if (b.dataset.gysZayifKanun || b.dataset.gysPerfCalis) {
      const k = (b.dataset.gysZayifKanun || b.dataset.gysPerfCalis)!;
      testiBaslat({ ozelSorular: havuz().filter((s) => s.kanun === k), hedefAdet: 15, ad: `${kanunKisa(k)} tekrarı`, tur: 'zayif' });
    } else if (b.dataset.gysKonuCoz) {
      const konu = konularVeri.find((x) => x.id === b.dataset.gysKonuCoz);
      const h = konu ? konuHavuzu(konu, tumSorular) : [];
      if (konu && h.length) testiBaslat({ ozelSorular: h, hedefAdet: 20, ad: konu.kisa, tur: 'konu' });
      else if (konu) bilgiGoster(`${konu.kisa} konusunun soruları henüz hazırlanıyor. Bu arada seçili sınavdan test çözebilirsin.`);
    } else if (b.dataset.gysOzetOku) {
      kartlar.kapandi();
      okuma.ac('ozet', { kitapId: b.dataset.gysOzetOku });
    }
    else if (b.dataset.gysOku) okumaAc(b.dataset.gysOku as 'kart' | 'not' | 'sifre', b.dataset.kanun);
    else if (b.dataset.gysKitapCoz) {
      const k = b.dataset.gysKitapCoz;
      testiBaslat({ ozelSorular: tumSorular.filter((s) => s.kanun === k), hedefAdet: 20, ad: `${kanunKisa(k)} çalışması`, tur: 'konu' });
    }
  });

  $$<HTMLButtonElement>('[data-gys-hata-filtre]').forEach((b) =>
    b.addEventListener('click', () => {
      hataDonem = b.dataset.gysHataFiltre as typeof hataDonem;
      $$('[data-gys-hata-filtre]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      tekrarCiz();
    })
  );
  $('[data-gys-hata-coz]')!.addEventListener('click', (e) => {
    const ids = ((e.currentTarget as HTMLElement).dataset.ids ?? '').split(',').filter(Boolean);
    const liste = ids.map(soruBul).filter((s): s is GysSoru => Boolean(s));
    if (liste.length) testiBaslat({ ozelSorular: liste, ad: hataDonem === 'encok' ? 'En çok yanlış yaptıklarım' : 'Hatalı sorularım', tur: 'hata' });
  });
  $('[data-gys-kayitli-hepsi]')!.addEventListener('click', () => {
    const liste = veri().kayitli.map(soruBul).filter((s): s is GysSoru => Boolean(s));
    if (liste.length) testiBaslat({ ozelSorular: liste, ad: 'Kaydettiklerim', tur: 'kayitli' });
  });

  function performansCiz() {
    const v = veri();
    const b = bugunIstanbul();
    const bugun = v.gunluk[b] ?? { cozum: 0, dogru: 0 };
    const hafta = donemToplami(v, b, 7);
    const ay = donemToplami(v, b, 30);
    const satir = (ad: string, x: { cozum: number; dogru: number }) =>
      `<tr><th scope="row">${ad}</th><td class="num">${sayiTr(x.cozum)}</td><td class="num">${sayiTr(x.dogru)}</td><td class="num">${sayiTr(x.cozum - x.dogru)}</td><td class="num">${x.cozum ? `%${oran(x.dogru, x.cozum)}` : '—'}</td></tr>`;
    const bekleyen = bekleyenHatalar(v, (id) => soruMap.has(id)).length;
    $('[data-gys-perf-ozet]')!.innerHTML = `<section class="gys-kutu"><div class="gys-tablo-sar"><table class="gys-tablo gys-tablo--sayi"><thead><tr><th>Dönem</th><th>Çözülen</th><th>Doğru</th><th>Yanlış</th><th>Doğruluk</th></tr></thead><tbody>
      ${satir('Bugün', bugun)}${satir('Son 7 gün', hafta)}${satir('Son 30 gün', ay)}${satir('Toplam', { cozum: v.cozum, dogru: v.dogru })}</tbody></table></div>
      <p class="gys-ipucu">Tekrar bekleyen hatalı soru: <b class="num">${bekleyen}</b> · Kaydedilen soru: <b class="num">${v.kayitli.filter((id) => soruMap.has(id)).length}</b> · Günlük hedef: <b class="num">${depo.gunlukHedef}</b>${depo.goc?.anahtar === aktifAnahtar() ? ' · Eski sürümdeki (sınav ayrımı olmayan) çalışmaların bu sınava aktarıldı.' : ''}</p></section>`;
    const oneriEl = $('[data-gys-perf-oneriler]');
    if (oneriEl) {
      const konularim = sinavKonulari();
      const baslanmayanlar = konularim.filter((x) => x.cozum === 0);
      const kartlarOneri: string[] = [];
      if (bugun.cozum === 0) {
        kartlarOneri.push(`<article class="gys-oneri-kart"><strong>Bugün henüz soru çözmedin</strong><p>Kısa bir test bile çalışma düzenini korur. Günlük hedefin ${depo.gunlukHedef} soru.</p><button type="button" class="btn btn--kucuk" data-gys-oneri-git="coz">Test seç →</button></article>`);
      }
      if (bekleyen > 0) {
        kartlarOneri.push(`<article class="gys-oneri-kart"><strong>${bekleyen} yanlışın seni bekliyor</strong><p>Yanlış yaptığın soruları yeniden çözmek doğru oranını en hızlı artırır.</p><button type="button" class="btn btn--kucuk" data-gys-oneri-git="tekrar">Yanlışlarımı çöz →</button></article>`);
      }
      if (baslanmayanlar.length > 0) {
        const ilk = baslanmayanlar[0];
        kartlarOneri.push(`<article class="gys-oneri-kart"><strong>Başlamadığın ${baslanmayanlar.length} konu var</strong><p>Örneğin: ${esc(ilk.konu.ad)} (${sayiTr(ilk.sayi)} soru).</p><button type="button" class="btn btn--quiet btn--kucuk" data-gys-oneri-konu="${esc(ilk.konu.id)}">Konuya başla →</button></article>`);
      }
      if (!kartlarOneri.length) {
        kartlarOneri.push(`<article class="gys-oneri-kart"><strong>Çalışma düzenin dengeli</strong><p>Bekleyen hatalı sorun yok ve bugün aktif çalışmanı tamamladın.</p><button type="button" class="btn btn--quiet btn--kucuk" data-gys-oneri-git="denemeler">Deneme yap →</button></article>`);
      }
      oneriEl.innerHTML = kartlarOneri.join('');
      oneriEl.querySelectorAll<HTMLButtonElement>('[data-gys-oneri-git]').forEach((btn) =>
        btn.addEventListener('click', () => gorunumAc(btn.dataset.gysOneriGit!, 'it'))
      );
      oneriEl.querySelectorAll<HTMLButtonElement>('[data-gys-oneri-konu]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const konuObj = konularVeri.find((c) => c.id === btn.dataset.gysOneriKonu);
          if (!konuObj) return;
          const liste = konuHavuzu(konuObj, tumSorular);
          if (liste.length) testiBaslat({ ozelSorular: liste, ad: konuObj.ad, tur: 'konu' });
        })
      );
    }
    $('[data-gys-perf-grafik]')!.innerHTML = grafikHtml(v, 14);
    const dersler = dersDurumlari(v, soruKonusu).filter((d) => d.cozum > 0).sort((a, b2) => b2.cozum - a.cozum);
    $('[data-gys-perf-liste]')!.innerHTML = dersler.length
      ? dersler
          .map(
            (d) => `<div class="gys-perf-satir">
              <strong>${esc(kanunAd(d.konu))}</strong>
              <span class="num">${d.dogru} D / ${d.yanlis} Y · %${d.oran}${d.cozum < ZAYIF_ESIK_COZUM ? ' · az veri' : ''}</span>
              <div class="gys-perf-ray"><div class="gys-perf-dolgu" style="width:${d.oran}%"></div></div>
              <button type="button" class="btn btn--quiet btn--kucuk" data-gys-perf-calis="${esc(d.konu)}">Çalış</button>
            </div>`
          )
          .join('')
      : '<p class="gys-ipucu">Henüz soru çözmedin. Test çözdükçe ders bazında başarın burada görünür.</p>';
    $('[data-gys-perf-deneme]')!.innerHTML = denemeListesi(v);
    const kart = depo.okuma.kartTekrar.length;
    const not = depo.okuma.notKayitli.length;
    const okunan = Object.entries(depo.okuma.konum).filter(([, x]) => x > 0).length;
    $('[data-gys-perf-okuma]')!.innerHTML =
      kart || not || okunan
        ? `<p>Tekrar listendeki kart: <b class="num">${kart}</b> · Kaydedilen not: <b class="num">${not}</b> · Kaldığın yer kaydı olan okuma: <b class="num">${okunan}</b></p>`
        : '<p class="gys-ipucu">Henüz kart ya da not çalışması yok.</p>';
  }

  $('[data-gys-istatistik-sifirla]')!.addEventListener('click', () => ($('[data-gys-sifirla-onay]')!.hidden = false));
  $('[data-gys-sifirla-hayir]')!.addEventListener('click', () => ($('[data-gys-sifirla-onay]')!.hidden = true));
  $('[data-gys-sifirla-evet]')!.addEventListener('click', () => {
    depo.sinavlar[aktifAnahtar()] = bosSinavVerisi();
    if (depo.oturum?.anahtar === aktifAnahtar()) depo.oturum = null;
    kaydet();
    $('[data-gys-sifirla-onay]')!.hidden = true;
    gorunumCiz(gorunum);
  });

  // ===================================================================
  // Ana sayfa eylemleri
  // ===================================================================
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.hasAttribute('data-gys-baslat-ana')) testiBaslat();
    else if (b.hasAttribute('data-gys-devam-et')) {
      if (!devamEt()) anaCiz();
    } else if (b.hasAttribute('data-gys-devam-birak')) {
      if (b.dataset.onay !== '1') {
        b.dataset.onay = '1';
        b.textContent = 'Emin misin? Bırak';
        return;
      }
      depo.oturum = null;
      kaydet();
      anaCiz();
    } else if (b.hasAttribute('data-gys-hedef-ac')) {
      const f = $<HTMLFormElement>('[data-gys-hedef-form]')!;
      f.hidden = false;
      b.hidden = true;
      f.querySelector('input')?.focus();
    } else if (b.hasAttribute('data-gys-ana-sekme')) {
      anaKonuSekme = b.dataset.gysAnaSekme === 'testler' ? 'testler' : 'konular';
      anaCiz();
    } else if (b.hasAttribute('data-gys-hazir-test')) {
      const tur = b.dataset.gysHazirTest!;
      const h = havuz();
      if (tur === 'sure') testiBaslat({ ozelSorular: h.filter(sureSayisalMi), hedefAdet: 20, ad: 'Süre, Tarih ve Sayısal Bilgiler', tur: 'test' });
      else if (tur === 'zor') testiBaslat({ ozelSorular: h.filter((s) => s.seviye === 'zor' || s.seviye === 'dip'), hedefAdet: 20, ad: 'Zor ve İstisna Sorular', tur: 'test' });
      else if (tur === 'karma20') testiBaslat({ hedefAdet: 20, ad: `${secimAdi(aktifDugum())} · Karışık 20`, dugum: aktifDugum() });
      else if (tur === 'prova40') testiBaslat({ hedefAdet: 40, ad: `${secimAdi(aktifDugum())} · Sınav Provası`, dugum: aktifDugum() });
    } else if (b.hasAttribute('data-gys-sinav-tarih-ac')) {
      const f = $<HTMLFormElement>('[data-gys-sinav-tarih-form]');
      if (f) {
        f.hidden = false;
        b.hidden = true;
        f.querySelector('input')?.focus();
      }
    } else if (b.hasAttribute('data-gys-sinav-tarih-sil')) {
      sinavTarihiKaydet('');
      anaCiz();
    } else if (b.hasAttribute('data-gys-hizli-10')) testiBaslat({ hedefAdet: 10, ad: `${secimAdi(aktifDugum())} hızlı 10`, dugum: aktifDugum() });
    else if (b.hasAttribute('data-gys-sonsuz-kisa')) testiBaslat({ sonsuz: true, dugum: aktifDugum() });
    else if (b.hasAttribute('data-gys-yaris-60')) testiBaslat({ yaris: true, hedefAdet: 15, dugum: aktifDugum() });
    else if (b.hasAttribute('data-gys-hatali-coz')) {
      const liste = bekleyenHatalar(veri(), (id) => soruMap.has(id)).map(soruBul).filter((s): s is GysSoru => Boolean(s));
      if (!liste.length) return gorunumAc('tekrar', 'it');
      testiBaslat({ ozelSorular: liste, ad: 'Hatalı sorularım', tur: 'hata' });
    } else if (b.hasAttribute('data-gys-kayitli-coz')) {
      const liste = veri().kayitli.map(soruBul).filter((s): s is GysSoru => Boolean(s));
      if (!liste.length) return bilgiGoster('Henüz kaydettiğin soru yok. Soru çözerken “Soruyu kaydet” ile listene ekleyebilirsin.');
      testiBaslat({ ozelSorular: liste, ad: 'Kaydettiklerim', tur: 'kayitli' });
    } else if (b.hasAttribute('data-gys-zayif-coz')) {
      const durumlar = dersDurumlari(veri(), soruKonusu);
      const zayif = zayifKonular(durumlar)[0] ?? durumlar.filter((d) => d.cozum > 0).sort((a, c) => a.oran - c.oran)[0];
      if (!zayif) return bilgiGoster('Zayıf dersini bulmak için önce birkaç soru çöz.');
      testiBaslat({ ozelSorular: havuz().filter((s) => s.kanun === zayif.konu), hedefAdet: 15, ad: `${kanunKisa(zayif.konu)} tekrarı`, tur: 'zayif' });
    } else if (b.hasAttribute('data-gys-mulakat-baslat')) {
      void mulakatBaslat();
    } else if (b.hasAttribute('data-gys-deneme')) {
      if (depo.oturum?.motor === 'deneme') deneme.ac(depo.oturum);
      else denemeBaslat();
    }
  });
  root.addEventListener('submit', (e) => {
    const tf = (e.target as HTMLElement).closest<HTMLFormElement>('[data-gys-sinav-tarih-form]');
    if (tf) {
      e.preventDefault();
      const val = tf.querySelector<HTMLInputElement>('[data-gys-sinav-tarih-girdi]')?.value || '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        sinavTarihiKaydet(val);
        anaCiz();
      }
      return;
    }
    const f = (e.target as HTMLElement).closest<HTMLFormElement>('[data-gys-hedef-form]');
    if (!f) return;
    e.preventDefault();
    const n = Number(f.querySelector<HTMLInputElement>('[data-gys-hedef-girdi]')?.value);
    if (Number.isInteger(n) && n > 0 && n <= 1000) {
      depo.gunlukHedef = n;
      kaydet();
      ustBilgileriGuncelle();
      anaCiz();
    }
  });
  elBaslat.addEventListener('click', () => testiBaslat());
  $('[data-gys-sonsuz]')!.addEventListener('click', () => testiBaslat({ sonsuz: true }));

  // ===================================================================
  // Mülakat: bütün unvanlarda ortak, 2 şıklı test
  // Doğru şık sorunun kendi cevabı, yanlış şık başka bir mülakat sorusunun cevabıdır.
  // ===================================================================
  let mulakatHavuz: GysSoru[] | null = null;
  async function mulakatSorulari(): Promise<GysSoru[]> {
    if (mulakatHavuz) return mulakatHavuz;
    const r = await fetch('/veri/gys-mulakat.json', { cache: 'force-cache', signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const ham = (await r.json()) as HamMulakat[];
    const gecerli = ham.filter((x) => x && x.s && x.c && x.c.trim().length >= 1 && !/:$/.test(x.c.trim()));
    const celdiriciler = mulakatCeldiricileriUret(gecerli, 8);
    mulakatHavuz = gecerli.map((x, i) => {
      const dogruCevap = x.c.replace(/\s+/g, ' ').trim();
      // Kimlik kısa ve tekil kalır: kısaltılmış ad + özgün kimliğin özeti (sunucu en çok 65 karakter kabul eder).
      const id = `mul-${String(x.id).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 46)}-${sikKimligi(String(x.id))}`;
      return {
        id,
        kanun: 'mulakat',
        bolum: 'mulakat:genel',
        seviye: 'orta' as Zorluk,
        tur: 'mulakat',
        soru: x.s.trim(),
        dogru: [dogruCevap],
        yanlis: celdiriciler[i],
        kaynak: 'Sözlü mülakat soruları',
        aciklama: dogruCevap,
      };
    });
    return mulakatHavuz;
  }
  async function mulakatBaslat() {
    try {
      const liste = await mulakatSorulari();
      testiBaslat({ ozelSorular: liste, hedefAdet: 20, ad: 'Mülakat soruları', tur: 'mulakat', mod: 'ikili', anahtar: MULAKAT_ANAHTARI });
    } catch {
      bilgiGoster('Mülakat soruları yüklenemedi. Bağlantını kontrol edip yeniden dene.');
    }
  }

  // ===================================================================
  // Sunucu istatistikleri (isteğe bağlı)
  // ===================================================================
  async function genelIstatistikleriYukle() {
    try {
      const r = await fetch(GYS_API, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
      if (!r.ok) return;
      const d = await r.json();
      if (d && d.sorular && typeof d.sorular === 'object') {
        genelIstatistikler = d.sorular;
        if (gorunum === 'ana' && elSahne.hidden) anaCiz();
      }
    } catch {
      /* sunucu istatistiği isteğe bağlıdır */
    }
  }
  async function genelIstatistikGonder(soruId: string, dogru: boolean) {
    try {
      const r = await fetch(GYS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ istekId: crypto.randomUUID(), soruId, dogru }),
        keepalive: true,
        signal: AbortSignal.timeout(5000),
      });
      if (!r.ok) return;
      const d = await r.json();
      if (d && d.sorular) genelIstatistikler = d.sorular;
      else if (d && typeof d.cozum === 'number') genelIstatistikler[soruId] = { cozum: d.cozum, dogru: d.dogru, yanlis: d.yanlis, oran: d.oran };
      void platformSayacYenile();
    } catch {
      /* yerel istatistikle devam */
    }
  }

  // ===================================================================
  // Baskı kitapçığı (değişmedi)
  // ===================================================================
  const elPdfTip = $<HTMLSelectElement>('[data-gys-pdf-tip]')!;
  const elPdfAdet = $<HTMLSelectElement>('[data-gys-pdf-adet]')!;
  const elPdfMod = $<HTMLSelectElement>('[data-gys-pdf-mod]')!;
  const elPdfEylem = $('[data-gys-pdf-eylem]')!;
  const elPdfOnizleme = $('[data-gys-pdf-onizleme]')!;
  let sonKitapcikHtml = '';

  function aktifUnvan(): GysUnvan {
    const yol = dugumYolu(agacKok, depo.seciliDugumId).reverse();
    for (const d of yol) {
      const u = mufredat.unvanlar.find((x) => x.id === d.id);
      if (u) return u;
    }
    const d = aktifDugum();
    const agirliklar: Record<string, number> = {};
    for (const s of havuz(d)) agirliklar[s.kanun] = (agirliklar[s.kanun] ?? 0) + 1;
    return { id: d.id, ad: secimAdi(d), toplamSoru: d.sinavSoruSayisi ?? 80, sureDk: d.sinavSureDk ?? 90, bolumler: [...dugumBolumleri(d)], agirliklar };
  }

  function kitapcikUret() {
    const mod = elPdfMod.value as SinavModu;
    const adet = Math.min(100, Math.max(5, Number(elPdfAdet.value) || 20));
    const dugum = aktifDugum();
    let sorular: HazirSoru[];
    if (elPdfTip.value === 'agirlikli') sorular = kitapcikOlustur(aktifUnvan(), tumSorular, { mod, toplamSoru: adet, agirlikli: true });
    else {
      let h = havuz(dugum);
      if (elPdfKanun.value) h = h.filter((s) => s.kanun === elPdfKanun.value);
      sorular = karistir(h).slice(0, adet).map((s) => soruyuHazirla(s, mod));
    }
    if (!sorular.length) {
      elPdfOnizleme.innerHTML = '<p>Bu ayarlarla soru bulunamadı.</p>';
      elPdfEylem.hidden = true;
      return;
    }
    const tarih = bugunIstanbul();
    const baslik = `${secimAdi(dugum)}: test kitapçığı`;
    // Yazdırılan belge bağımsızdır ve resmî kitapçık düzenindedir (lib/gys-belge-uretici.ts → resmiTestKitapcigiHtml).
    sonKitapcikHtml = resmiTestKitapcigiHtml(sorular, {
      baslik: `${secimAdi(dugum)}: Test Kitapçığı`,
      altBaslik: `${secimMetni()} · ${modAdi(mod)}`,
      tarih,
      sureDk: elPdfTip.value === 'agirlikli' && sorular.length >= (dugum.sinavSoruSayisi ?? Infinity) ? dugum.sinavSureDk : undefined,
    });
    // Önizleme yazdırılacak belgenin kendisidir; üstte kısa özet ve cevap anahtarı metni durur.
    elPdfOnizleme.innerHTML = `
      <div class="gys-pdf-onizleme__ust">
        <strong>${esc(baslik)} (${sorular.length} soru)</strong>
        <span>657.com.tr | GYS</span>
      </div>
      <iframe class="gys-pdf-cerceve" title="Kitapçık önizlemesi" sandbox=""></iframe>
      <div class="gys-pdf-onizleme__alt">
        <strong>Cevap Anahtarı:</strong> ${sorular.map((x, i) => `${i + 1}-${x.dogruHarf}`).join(' · ')}
      </div>`;
    elPdfOnizleme.querySelector<HTMLIFrameElement>('.gys-pdf-cerceve')!.srcdoc = sonKitapcikHtml;
    elPdfEylem.hidden = false;
  }
  $('[data-gys-pdf-uret]')!.addEventListener('click', kitapcikUret);
  $('[data-gys-pdf-yazdir]')!.addEventListener('click', () => {
    if (!sonKitapcikHtml) return;
    const w = window.open('', '_blank', 'width=960,height=800');
    if (!w) return;
    w.document.open();
    w.document.write(sonKitapcikHtml);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  });
  $('[data-gys-pdf-indir]')!.addEventListener('click', () => {
    if (sonKitapcikHtml) indir(sonKitapcikHtml, 'text/html;charset=utf-8', `657-gys-kitapcik-${depo.seciliDugumId}-${bugunIstanbul()}.html`);
  });

  // ===================================================================
  // Topluluk, stüdyo, bildirimler, mevzuat listesi (değişmedi)
  // ===================================================================
  const elEkleForm = $<HTMLFormElement>('[data-gys-ekle-form]')!;
  const elEkleDurum = $('[data-gys-ekle-durum]')!;
  const elEkleKanun = $<HTMLSelectElement>('[data-gys-ekle-kanun]')!;
  const elEkleBolum = $<HTMLSelectElement>('[data-gys-ekle-bolum]')!;
  const elOzelIndir = $<HTMLButtonElement>('[data-gys-ozel-indir]')!;
  const elOzelListe = $('[data-gys-ozel-liste]')!;
  const elBekleyenSayi = $('[data-gys-bekleyen-sayi]')!;

  async function toplulukSorulariniYukle() {
    try {
      const r = await fetch(`${GYS_ONERILEN_API}?durum=tumu`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
      if (!r.ok) return;
      const d = await r.json();
      const liste: ToplulukSorusu[] = Array.isArray(d?.sorular) ? d.sorular : [];
      bekleyenToplulukSorulari = liste.filter((s) => s.durum === 'bekliyor');
      for (const s of liste.filter((x) => x.durum === 'onayli')) {
        if (!soruMap.has(s.id)) {
          tumSorular.push(s);
          soruMap.set(s.id, s);
        }
      }
      elBekleyenSayi.textContent = String(bekleyenToplulukSorulari.length);
    } catch {
      /* çevrimdışı */
    }
  }
  function ozelListeyiCiz() {
    elOzelIndir.hidden = ozelSorular.length === 0;
    elOzelListe.innerHTML = ozelSorular.length
      ? `<h3>Kendi listen (${ozelSorular.length})</h3><ul class="gys-bag-liste">${ozelSorular.map((s) => `<li>${esc(soruDuzMetin(s.soru).slice(0, 140))}<small>${esc(kanunKisa(s.kanun))}</small></li>`).join('')}</ul>`
      : '';
  }
  function ekleBolumleriniSuz() {
    const k = elEkleKanun.value;
    let ilk = '';
    [...elEkleBolum.options].forEach((op) => {
      const uygun = op.dataset.kanun === k;
      op.hidden = !uygun;
      op.disabled = !uygun;
      if (uygun && !ilk) ilk = op.value;
    });
    if (elEkleBolum.selectedOptions[0]?.dataset.kanun !== k) elEkleBolum.value = ilk;
  }
  elEkleKanun.addEventListener('change', ekleBolumleriniSuz);
  ekleBolumleriniSuz();

  function formdanSoruOku(): GysSoru | null {
    const deger = (sel: string) => $<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(sel)!.value.trim();
    const satirlar = (sel: string) => deger(sel).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    const soru = deger('[data-gys-ekle-soru]');
    const dogru = satirlar('[data-gys-ekle-dogru]');
    const yanlis = satirlar('[data-gys-ekle-yanlis]');
    const kaynak = deger('[data-gys-ekle-kaynak]');
    const aciklama = deger('[data-gys-ekle-aciklama]');
    if (soru.length < 20 || dogru.length < 1 || yanlis.length < 4 || kaynak.length < 3 || aciklama.length < 10) {
      elEkleDurum.textContent = 'En az 20 karakterlik soru, 1 doğru, 4 yanlış şık, dayanak ve açıklama gerekli.';
      return null;
    }
    return { id: `ozel-${Date.now().toString(36)}`, kanun: elEkleKanun.value, bolum: elEkleBolum.value, seviye: deger('[data-gys-ekle-seviye]') as Zorluk, tur: 'madde', soru, dogru, yanlis, kaynak, aciklama };
  }

  $('[data-gys-json-indir]')?.addEventListener('click', () =>
    indir(JSON.stringify(filtreliHavuz(), null, 2), 'application/json;charset=utf-8', `657-gys-sorular-${depo.seciliDugumId}-${bugunIstanbul()}.json`)
  );
  $('[data-gys-topluluk-coz]')?.addEventListener('click', () => {
    if (!bekleyenToplulukSorulari.length) {
      elEkleDurum.textContent = 'Şu an onay bekleyen soru yok.';
      return;
    }
    testiBaslat({ ozelSorular: bekleyenToplulukSorulari, ad: 'Onay bekleyen sorular', tur: 'topluluk' });
  });
  elOylaBar.querySelectorAll<HTMLButtonElement>('[data-gys-oy]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const soruId = o ? hazir[o.idx]?.soru.id : undefined;
      if (!soruId) return;
      otoIptal();
      elOylaBar.querySelectorAll<HTMLButtonElement>('[data-gys-oy]').forEach((b) => (b.disabled = true));
      try {
        const r = await fetch(GYS_OYLA_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ istekId: crypto.randomUUID(), soruId, onay: btn.dataset.gysOy === 'evet' }) });
        if (!r.ok) throw Error();
        const d = await r.json();
        elOySonuc.textContent = d.durum === 'onayli' ? 'Soru yeterli oyla havuza eklendi.' : `Oyun kaydedildi (onay ${d.onayOy}, red ${d.redOy}).`;
      } catch {
        elOySonuc.textContent = 'Oy kaydedilemedi; sonra tekrar dene.';
      }
    })
  );
  $$<HTMLButtonElement>('[data-gys-bildir-ac]').forEach((btn) =>
    btn.addEventListener('click', () => {
      otoIptal();
      const tur = btn.dataset.gysBildirAc!;
      $<HTMLInputElement>('[data-gys-bildir-tur]')!.value = tur;
      $('[data-gys-bildir-baslik]')!.textContent = tur === 'telif' ? 'Telif bildirimi: kaynak ve hak sahibi (en az 10 karakter)' : 'Hata bildirimi: madde ve gerekçe (en az 10 karakter)';
      elBildirForm.hidden = false;
      $<HTMLTextAreaElement>('[data-gys-bildir-metin]')!.focus();
    })
  );
  $('[data-gys-bildir-iptal]')?.addEventListener('click', () => (elBildirForm.hidden = true));
  elBildirForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const soruId = o ? hazir[o.idx]?.soru.id : undefined;
    const durum = $('[data-gys-bildir-durum]')!;
    const metin = $<HTMLTextAreaElement>('[data-gys-bildir-metin]')!;
    if (!soruId) return;
    durum.textContent = 'Gönderiliyor…';
    try {
      const r = await fetch(GYS_BILDIR_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ soruId, tur: $<HTMLInputElement>('[data-gys-bildir-tur]')!.value, aciklama: metin.value.trim() }) });
      if (!r.ok) throw Error();
      metin.value = '';
      durum.textContent = 'Bildirimin incelemeye alındı.';
    } catch {
      durum.textContent = 'Gönderilemedi; en az 10 karakter yazıp tekrar dene.';
    }
  });
  $('[data-gys-ekle-yerel]')?.addEventListener('click', () => {
    const yeni = formdanSoruOku();
    if (!yeni) return;
    ozelSorular.push(yeni);
    try {
      localStorage.setItem(OZEL_STORE_KEY, JSON.stringify(ozelSorular));
    } catch {
      /* geç */
    }
    ozelListeyiCiz();
    elEkleDurum.textContent = `Listene eklendi (${ozelSorular.length} soru).`;
    elEkleForm.reset();
    ekleBolumleriniSuz();
  });
  elOzelIndir.addEventListener('click', () => indir(JSON.stringify(ozelSorular, null, 2), 'application/json;charset=utf-8', `657-kendi-sorularim-${bugunIstanbul()}.json`));
  elEkleForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const yeni = formdanSoruOku();
    if (!yeni) return;
    elEkleDurum.textContent = 'Gönderiliyor…';
    try {
      const r = await fetch(GYS_ONERILEN_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(yeni) });
      if (!r.ok) throw Error();
      elEkleDurum.textContent = 'Sorun onaya gönderildi; diğer kullanıcılar oylayabilir.';
      elEkleForm.reset();
      ekleBolumleriniSuz();
      void toplulukSorulariniYukle();
    } catch {
      elEkleDurum.textContent = 'Sunucuya ulaşılamadı; önce kendi listene ekleyebilirsin.';
    }
  });
  $('[data-gys-mevzuat-indir]')?.addEventListener('click', () => {
    try {
      const v2 = JSON.parse(document.getElementById('gys-mevzuat-veri')?.textContent || '{}') as { mevzuatlar: Array<{ ad: string; grup: string; sinavlar: string[]; url: string }> };
      const yol = dugumYolu(agacKok, depo.seciliDugumId).map((d) => d.id);
      const ilgili = v2.mevzuatlar.filter((m) => m.sinavlar.some((s) => yol.includes(s)));
      const liste = ilgili.length ? ilgili : v2.mevzuatlar;
      const icerik = [
        `657.com.tr GYS mevzuat listesi (${new Date().toLocaleDateString('tr-TR')})`,
        `Sınav: ${secimAdi(aktifDugum())}`,
        `${liste.length} resmî kaynak`,
        '='.repeat(60),
        '',
        ...liste.map((m, i) => `${i + 1}. [${m.grup}] ${m.ad}\n   ${m.url}`),
        '',
        'Kaynak: https://gys.657.com.tr/ ve https://www.mevzuat.gov.tr/',
      ].join('\n');
      indir(icerik, 'text/plain;charset=utf-8', `657-gys-mevzuat-${depo.seciliDugumId}.txt`);
    } catch {
      /* geç */
    }
  });

  const mulakatPanel = mulakatPaneliniBagla(root);
  canliSinavBagla(
    $('[data-gys-canli-root]'),
    'gys',
    () => {
      const v = veri();
      if (!v.cozum) return null;
      const yuzde = oran(v.dogru, v.cozum);
      return { skor: yuzde, dogru: v.dogru, yanlis: Math.max(0, v.cozum - v.dogru), sureSn: 0, detay: `${v.cozum} soru · %${yuzde}` };
    },
    { siralama: false }
  );

  // ===================================================================
  // PWA: çevrimdışı uyarısı ve güncelleme bildirimi
  // ===================================================================
  const elCevrimdisi = $('[data-gys-cevrimdisi]')!;
  const cevrimDurumu = () => (elCevrimdisi.hidden = navigator.onLine !== false);
  window.addEventListener('online', cevrimDurumu);
  window.addEventListener('offline', cevrimDurumu);
  cevrimDurumu();
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    // Sayfa açılırken bir servis çalışanı vardı; denetim el değiştirirse yeni sürüm yüklenmiştir.
    navigator.serviceWorker.addEventListener('controllerchange', () => ($('[data-gys-guncelleme]')!.hidden = false));
  }
  $('[data-gys-yenile]')?.addEventListener('click', () => location.reload());

  // ===================================================================
  // Başlangıç
  // ===================================================================
  tercihleriUygula();
  dersSecenekleriCiz();
  ozelListeyiCiz();

  // Statik sayfalardan gelen bağlantılar: ?secim=<düğüm>, ?konu=<konu>, ?soru=<soru>, ?ders=<kanun>, ?baslat=1.
  const p = new URLSearchParams(location.search);
  const secimP = p.get('secim');
  const konuP = p.get('konu');
  const soruP = p.get('soru');
  const dersP = p.get('ders');
  const derinBag = Boolean(secimP || konuP || soruP || dersP);
  if (derinBag) history.replaceState(null, '', location.pathname + (ODAK_HASH.test(location.hash) ? '' : location.hash));

  const hashGorunum = HASH_GORUNUM[location.hash];
  gorunumAc(hashGorunum ?? gorunum);
  if (hashGorunum && hashGorunum !== root.dataset.gysInitialTab) history.replaceState({ gysGorunum: hashGorunum }, '', gorunumAdresi(hashGorunum));

  let basladi = false;
  const secimDugumu = secimP ? dugumBul(agacKok, secimP) : undefined;
  if (secimDugumu) dugumSec(secimDugumu.id);
  if (konuP) {
    const konu = konularVeri.find((k) => k.id === konuP);
    const h = konu ? konuHavuzu(konu, tumSorular) : [];
    if (konu && h.length) testiBaslat({ ozelSorular: h, hedefAdet: 20, ad: konu.kisa, tur: 'konu' });
    else if (konu) bilgiGoster(`${konu.kisa} konusunun soruları henüz hazırlanıyor. Bu arada seçili sınavdan test çözebilirsin.`);
    basladi = true;
  } else if (soruP) {
    const soru = soruBul(soruP);
    if (soru) {
      testiBaslat({ ozelSorular: tumSorular.filter((s) => s.bolum === soru.bolum || s.kanun === soru.kanun), ilkSoru: soru, hedefAdet: 10, ad: kanunKisa(soru.kanun), tur: 'konu' });
      basladi = true;
    }
  } else if (dersP && kanunMap.has(dersP)) {
    testiBaslat({ ozelSorular: tumSorular.filter((s) => s.kanun === dersP), hedefAdet: 20, ad: kanunKisa(dersP), tur: 'konu' });
    basladi = true;
  } else if (secimDugumu && p.get('baslat') === '1') {
    // Ünite bağlantısı: seçim üst unvana yazılır, test yalnız o ünitenin havuzundan başlar.
    testiBaslat({ dugum: secimDugumu, ad: `${secimAdi(secimDugumu)} testi` });
    basladi = true;
  }
  if (!basladi && !derinBag && root.dataset.gysInitialTab === 'mulakat' && !location.hash) {
    void mulakatBaslat();
    basladi = true;
  }
  // Yenilemeden sonra odak adresindeysek kaldığı çalışmaya döner.
  if (!basladi && !derinBag) {
    const h = location.hash;
    if ((h === '#soru' || h === '#deneme') && depo.oturum) {
      history.replaceState(null, '', location.pathname);
      basladi = devamEt();
    } else if (/^#oku-(kart|not|sifre)$/.test(h)) {
      history.replaceState(null, '', location.pathname);
      okumaAc(h.slice(5) as 'kart' | 'not' | 'sifre');
      basladi = true;
    } else if (h.startsWith('#oku-ozet-')) {
      history.replaceState(null, '', location.pathname);
      kartlar.kapandi();
      okuma.ac('ozet', { kitapId: h.slice('#oku-ozet-'.length) });
      basladi = true;
    } else if (ODAK_HASH.test(h)) history.replaceState(null, '', location.pathname);
  }
  // İlk ziyarette sınav seçimi sihirbazı açılır (derin bağlantıyla gelindiyse çalışma kesilmez).
  // Yalnız çalışma alanında açılır; Kaynaklar, Mülakat gibi doğrudan bağlantılar kesilmez.
  if (!depo.secimOnayli && !basladi && !derinBag && gorunum === 'ana') sihirbaz.ac(depo.seciliDugumId, false);

  root.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: basladi } }));
  void genelIstatistikleriYukle();
  void toplulukSorulariniYukle();
}
