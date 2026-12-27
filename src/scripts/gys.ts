import { aracKullanildi } from './hesaplama-sayaci';
// gys.657.com.tr çalışma uygulaması (V6). Eski sürümün bütün işlevleri korunur; envanter: docs/gys-v6-faz0-analiz.md.
// Kişisel veri sınav yoluna göre ayrılır (lib/gys-calisma.ts); deneme ayrı motordur (gys-deneme.ts).
import { canliSinavBagla } from './canli-sinav';
import { gysHavuzKur } from './gys-havuz';
import type { GysKapsamOzeti } from '../lib/gys-havuz-yayini';
import { platformSayacYenile } from './platform-sayac';
import { mulakatKayitlariniAl, mulakatPaneliniBagla } from './gys-mulakat';
import { haftaSinavAdi, kalanSure, sinavHaftasi, sonHaftalar, tohumluRastgele, type SinavHaftasi } from '../lib/gys-haftalik';
import { konuHavuzu, tamamlananKonularOku, type GysKonu } from './gys-ux';
import { aciklamaHtml, gorunenYanlisGerekceleri } from '../lib/gys-aciklama';
import { aciklamaAtifli, dayanakMetni, kanunAdiOkunur } from '../lib/gys-dayanak';
import type { KitapcikOnSecimi } from './gys-kitapcik';
import { normalize } from '../lib/normalize';
import { gysKanonikProfilMi, gysProfilYolu } from '../lib/gys-profil-yolu.mjs';
import {
  dugumBolumleri,
  dugumBul,
  dugumSorulari,
  dugumYolu,
  planSinavTarihi,
  sayacMetni,
  guvenliRastgele,
  karistir,
  resmiDenemePlani,
  sonsuzSonrakiSoru,
  soruyuHazirla,
  type GysAgacDugum,
  type GysSoru,
  type GysUnvan,
  type HazirSoru,
  type SinavModu,
  type Zorluk,
} from '../lib/gys-motor';
import { calismaKonuGruplari, kapsamaGoreOturumMu, kapsamDugumu, UZLASTIRMACI_PROFIL_ID, yolAnahtari } from '../lib/gys-kategori';
import {
  bekleyenHatalar,
  bosSinavVerisi,
  cevapDogruMu,
  ogrenmeCevabiKaydet,
  dersDurumlari,
  donemDenemeOzeti,
  donemDersDurumlari,
  donemToplami,
  enCokYanlis,
  gunSerisi,
  gunlukSeri,
  hataDonemSuz,
  konuyaGoreGrupla,
  oran,
  paketAc,
  paketle,
  sureMetni,
  zayifKonular,
  ZAYIF_ESIK_COZUM,
  type DenemeOzeti,
  type HataDonemi,
  type Oturum,
  type OturumTuru,
  type SinavVerisi,
  MULAKAT_ANAHTARI,
  mulakatSoruKimligi,
  mulakatliToplam,
  tekrarHesapla,
  tekrarZamaniGelenSayisi,
} from '../lib/gys-calisma';
import { bugunIstanbul, DEPO_KEY, depoYazicisi, depoYukle, sinavVerisi } from './gys-depo';
import { sihirbazKur } from './gys-sihirbaz';
import { denemeKur } from './gys-deneme';
import { okumaKur, type KartKaydi, type Kitapcik, type SureKaydi } from './gys-okuma';
import { kartlarKur } from './gys-kartlar';
import { mulakatCeldiricileriUret } from '../lib/gys-mulakat-celdirici';
import { soruDuzMetin, soruMetniHtml } from '../lib/gys-soru-bicim';
import { tekrarliSikVar } from '../lib/gys-soru-kaliplari.mjs';
import { dagilimGetir, ilkCevapGonder, ilkCevapGonderildiMi, toplulukHtml } from './gys-topluluk';

interface KanunTanim {
  id: string;
  ad: string;
  kisa: string;
  kaynak: string;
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
  /** Mülakat ünvanına özgü oturum izi (başka ünvan sayfasına sızmayı engeller). */
  mulakatUnvan?: string;
  /** Ana sayfadaki soru: şık sırası korunarak testin ilk sorusu olur. */
  ilkHazir?: HazirSoru;
  /** `ozelSorular` hangi başlangıç paketinden geldi (oturum küçük paketten yüklenebilsin). */
  baslangicParcasi?: number;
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
const sinavOzeti = (d: GysAgacDugum) => [
  d.sinavSoruSayisi && `${d.sinavSoruSayisi} soru`,
  d.sinavSureDk && `${d.sinavSureDk} dakika`,
  d.gecmePuani != null && `geçme puanı ${d.gecmePuani}`,
].filter(Boolean).join(', ') + '.';
const sayiTr = (n: number) => n.toLocaleString('tr-TR');
const bal = (d?: number, ek = '', harf = '') => `<span class="gys-bal${ek ? ` ${ek}` : ''}"${d === undefined ? '' : ` style="--d:${Math.max(0, Math.min(1, d)).toFixed(2)}"`} aria-hidden="true">${harf}</span>`;
const ZORLUK_AD: [string, string][] = [['kolay', 'kolay'], ['orta', 'orta'], ['zor', 'zor'], ['akademik', 'akademik'], ['dip', 'madde ayrıntısı']];
/** Görünümün bölümü: menüde işaretlenen baloncuk ve sayfanın mürekkebi. */
const GORUNUM_BOLUM: Record<string, string> = { ana: 'c', konular: 'c', performans: 'c', mulakat: 'c', denemeler: 's', kitapcik: 's', canli: 's', tekrar: 't', ekle: 'k', takvim: 'k' };
/** Konudan doğru yapılan her üç farklı soru, formdaki bir baloncuğu doldurur. */
const BALONCUK_SORU = 3;

function indir(icerik: string, tur: string, dosyaAdi: string) {
  const url = URL.createObjectURL(new Blob([icerik], { type: tur }));
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function gysKur(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)];
  const herYerde = <T extends HTMLElement = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];
  const mufredat: MufredatVeri = JSON.parse($('#gys-mufredat-veri')?.textContent || '{}');
  const agac = JSON.parse($('#gys-agac-veri')?.textContent || '{}') as { kok: GysAgacDugum; havuzSurumu: string; ozet: Record<string, GysKapsamOzeti> };
  const agacKok = agac.kok;
  if (!agacKok || !agac.ozet) throw Error('GYS kapsam özeti yüklenemedi.');
  const konularVeri: GysKonu[] = JSON.parse($('#gys-konular-veri')?.textContent || '[]');
  /** Unvan kimliği → mülakat sorusu sayısı; `genel` listede olmayan unvanlarda görünen ortak sorulardır. */
  const mulakatSayilari: Record<string, number> = JSON.parse($('#gys-mulakat-sayilari')?.textContent || '{}');
  const yolMeta: Record<string, { yol: string; title: string }> = JSON.parse($('#gys-yol-meta')?.textContent || '{}');
  const belgeVeri: { kartlar: KartKaydi[]; sureler: SureKaydi[] } = JSON.parse(document.getElementById('gys-belge-veri')?.textContent || '{"kartlar":[],"sureler":[]}');
  const soruMap = new Map<string, GysSoru>();
  const havuzAg = gysHavuzKur(agac.havuzSurumu, soruMap);
  const tumSorular = () => [...soruMap.values()];
  let soruDizin: Record<string, string> = {};
  let bolumDizin: Record<string, string> | null = null;
  const kanunMap = new Map(mufredat.kanunlar.map((k) => [k.id, k]));
  const kanunKisa = (id: string) => (id === 'mulakat' ? 'Mülakat' : kanunMap.get(id)?.kisa ?? id);
  const kanunAd = (id: string) => (id === 'mulakat' ? 'Sözlü mülakat soruları' : kanunMap.get(id)?.ad ?? kanunKisa(id));
  const soruBul = (id: string) => soruMap.get(id);
  const soruKonusu = (id: string) => soruMap.get(id)?.kanun ?? soruDizin[id] ?? (id.startsWith('mul-') ? 'mulakat' : undefined);
  const ilkBaslik = document.title;
  const TABAN = location.pathname.startsWith('/gys-app/') ? '/gys-app' : '';

  // ---- Kalıcı durum (sürüm 2) ----
  const gecerliDugum = (id: string) => Boolean(dugumBul(agacKok, id));
  const anahtarBul = (id: string) => yolAnahtari(agacKok, id);
  const depo = depoYukle(agacKok.id, gecerliDugum, anahtarBul);
  const depoYaz = depoYazicisi((sonuc) => {
    const el = $('[data-gys-depo-durum]')!;
    el.hidden = sonuc === 'kayit';
    el.textContent = sonuc === 'cakisma'
      ? 'Başka bir sekme ilerlemeyi değiştirdi. Son kaydı kullanmak için bu sayfayı yenileyin.'
      : 'Tarayıcı depolamasına yazılamadı. Bu oturumdaki son değişiklikler yenilemede kaybolabilir.';
  });
  const kaydet = () => depoYaz.kaydet(depo);
  const aktifDugum = (): GysAgacDugum => dugumBul(agacKok, depo.seciliDugumId) ?? agacKok;
  const kapsam = () => kapsamDugumu(agacKok, depo.seciliDugumId);
  const uzlastirmaProfili = (d = aktifDugum()) => kapsamDugumu(agacKok, d.id).id === UZLASTIRMACI_PROFIL_ID;
  const profileUygunOturum = (kayit: Oturum | null) => Boolean(kayit && kapsamaGoreOturumMu(agacKok, depo.seciliDugumId, kayit.dugumId));
  const aktifAnahtar = () => anahtarBul(depo.seciliDugumId);
  const veri = (anahtar = aktifAnahtar()): SinavVerisi => sinavVerisi(depo, anahtar);
  const eskiDeneme = (oturum: Oturum | null) => oturum?.motor === 'deneme' && oturum.soruSurumu !== agac.havuzSurumu;
  const secimAdi = (d: GysAgacDugum) => sadeAd(d.ad);
  /** Çözülen sayıları, günlük özet ve performans: seçili sınav + ortak mülakat çalışması. */
  const toplamVeri = (anahtar = aktifAnahtar()): SinavVerisi => mulakatliToplam(veri(anahtar), depo.sinavlar[MULAKAT_ANAHTARI]);
  const havuz = (d: GysAgacDugum = aktifDugum()) => dugumSorulari(d, tumSorular());
  const soruSayisi = (d = aktifDugum()) => agac.ozet[d.id]?.adet ?? 0;
  const kapsamiYukle = (d: GysAgacDugum) => havuzAg.dersleriAl(agac.ozet[d.id]?.dersler ?? []);

  let bekleyenYukleme = 0;
  async function veriBekle<T>(is: () => Promise<T>): Promise<T | undefined> {
    const durum = $('[data-gys-soru-yukleniyor]')!;
    $('[data-gys-soru-yukleme-hatasi]')!.hidden = true;
    bekleyenYukleme++;
    durum.hidden = false;
    try {
      return await is();
    } catch {
      havuzHatasi(root);
    } finally {
      if (--bekleyenYukleme === 0) durum.hidden = true;
    }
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
    '#konular': 'konular',
    '#denemeler': 'denemeler',
    '#tekrar': 'tekrar',
    '#kitapcik': 'kitapcik',
    '#gelisim': 'performans',
    // Eski adresler
    '#soru-coz': 'ana',
    '#kaynaklar': 'ana',
    '#gys-sinav-alani': 'ana',
    '#gys-canli-sinav': 'canli',
    '#gys-performans': 'performans',
    '#gys-studyo': 'ekle',
    '#gys-takvim': 'takvim',
  };
  const GORUNUM_HASH: Record<string, string> = { konular: '#konular', denemeler: '#denemeler', tekrar: '#tekrar', kitapcik: '#kitapcik' };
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
    const bolum = GORUNUM_BOLUM[gorunum] ?? 'c';
    document.body.dataset.b = bolum;
    herYerde<HTMLAnchorElement>('[data-gys-nav]').forEach((a) => {
      const ayniSayfa = a.dataset.gysNav === aktifHref;
      // Ana menüde bölüm, sayfa başındaki şeritte sayfa işaretlenir. Mülakat, konuların altındaki bir derstir.
      const ust = a.dataset.b ? a.dataset.b === bolum : gorunum === 'mulakat' && a.dataset.gysNav === '/konular/';
      if (ayniSayfa) a.setAttribute('aria-current', 'page');
      else if (ust) a.setAttribute('aria-current', 'true');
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
    if (g === 'canli') {
      canliCalismaOzetiCiz();
      haftaCiz();
      void canliYukle?.();
    }
    ustBilgileriGuncelle();
    if (g === 'ana') {
      anaCiz();
      gecmisDizinleriniYukle(() => {
        if (gorunum !== 'ana' || ODAKLAR.some((panel) => !panel.hidden)) return;
        onerilerCiz();
        gunPlaniCiz();
        mufredatDoldur();
      });
    }
    else if (g === 'konular') {
      konularCiz();
      gecmisDizinleriniYukle(mufredatDoldur);
    }
    else if (g === 'kitapcik') void kitapcikAc();
    else if (g === 'denemeler') denemelerCiz();
    else if (g === 'tekrar') {
      tekrarCiz();
      const v = toplamVeri();
      const ids = [...Object.keys(v.hatalar), ...v.kayitli];
      const mulEksik = ids.some((id) => id.startsWith('mul-') && !soruMap.has(id));
      const gysIds = ids.filter((id) => !id.startsWith('mul-'));
      if (mulEksik) {
        void mulakatSorulari().then(() => {
          if (gorunum === 'tekrar') tekrarCiz();
        });
      }
      if (gysIds.some((id) => !soruMap.has(id) && !soruDizin[id])) void veriBekle(async () => {
        soruDizin = await havuzAg.dizin();
        await havuzAg.sorulariAl(gysIds);
        if (gorunum === 'tekrar') tekrarCiz();
      });
    } else if (g === 'performans') {
      performansCiz();
      if (veri().cozum && !Object.keys(soruDizin).length) void veriBekle(async () => {
        soruDizin = await havuzAg.dizin();
        if (gorunum === 'performans') performansCiz();
      });
    }
    else if (g === 'mulakat') void mulakatPanel.yukle();
    else if (g === 'ekle') void toplulukSorulariniYukle();
  }

  /** Çözülmüş sorular varken konu ve bölüm dizinleri arka planda gelir; hiç soru çözülmemişse istenmez. */
  function gecmisDizinleriniYukle(sonra: () => void) {
    if (!veri().cozum || (Object.keys(soruDizin).length && bolumDizin)) return;
    void Promise.all([havuzAg.dizin(), havuzAg.bolumDizini()]).then(([dizin, bolumler]) => {
      soruDizin = dizin;
      bolumDizin = bolumler;
      sonra();
    }).catch(() => {});
  }

  function canliCalismaOzetiCiz() {
    const v = veri();
    const son = v.denemeler.at(-1);
    $('[data-gys-canli-ozet-secim]')!.textContent = secimMetni();
    $('[data-gys-canli-ozet-bos]')!.hidden = Boolean(v.cozum || son);
    $('[data-gys-canli-ozet-sayilar]')!.hidden = !v.cozum;
    $('[data-gys-canli-ozet-cozum]')!.textContent = sayiTr(v.cozum);
    $('[data-gys-canli-ozet-dogru]')!.textContent = sayiTr(v.dogru);
    $('[data-gys-canli-ozet-yanlis]')!.textContent = sayiTr(Math.max(0, v.cozum - v.dogru));
    const sonuc = $('[data-gys-canli-son-deneme]')!;
    sonuc.hidden = !son;
    sonuc.textContent = son ? `Son kaydedilen kişisel deneme: ${son.ad}, ${sayiTr(son.puan)} puan` : '';
  }

  /** Canlı sınav sayfası: haftanın ortak sınavı, kalan süre ve son sekiz haftanın puanları. */
  let haftaSaati = 0;
  function haftaCiz() {
    const k = kapsam();
    const hazir = depo.secimOnayli && Boolean(k.sinavSoruSayisi);
    const hafta = sinavHaftasi();
    const puanlar = new Map(veri().denemeler.map((d) => [d.ad, d]));
    const bulunan = (h: SinavHaftasi) => puanlar.get(haftaSinavAdi(secimAdi(k), h));
    const bu = hazir ? bulunan(hafta) : undefined;
    $('[data-cs-hafta-no]')!.textContent = `${hafta.no}. hafta sınavı`;
    $('[data-cs-hafta-unvan]')!.textContent = hazir ? secimAdi(k) : 'Hangi unvana hazırlanıyorsunuz?';
    $('[data-cs-hafta-kural]')!.textContent = hazir
      ? sinavOzeti(k)
      : 'Unvanınızı seçin; soru sayısı, süre ve konular ilandaki sınava göre gelsin.';
    const sonuc = $('[data-cs-hafta-sonuc]')!;
    sonuc.hidden = !bu;
    sonuc.textContent = bu ? `Bu haftaki puanınız ${sayiTr(bu.puan)}. ${bu.dogru} doğru, ${bu.yanlis} yanlış, ${bu.bos} boş.` : '';
    const dugme = $<HTMLButtonElement>('[data-cs-hafta] [data-cs-hafta-coz]')!;
    dugme.textContent = !hazir ? 'Unvanınızı seçin' : bu ? 'Yeniden çöz' : 'Sınava başla';
    $('[data-cs-hafta-unvan-sec]')!.hidden = !hazir;
    $('[data-cs-haftalar]')!.innerHTML = sonHaftalar(8).map((h) => {
      const d = hazir ? bulunan(h) : undefined;
      return `<li${h.no === hafta.no && h.yil === hafta.yil ? ' aria-current="true"' : ''}><span class="gys-bal" style="--d:${d ? Math.max(0.04, Math.min(1, d.puan / 100)).toFixed(2) : 0}" aria-hidden="true"></span><b class="num">${d ? sayiTr(d.puan) : 'Boş'}</b><small>${h.no}. hafta</small></li>`;
    }).join('');
    const saat = () => {
      $('[data-cs-hafta-kalan]')!.textContent = `Bitmesine ${kalanSure(hafta.bitis.getTime() - Date.now())} var`;
      if (Date.now() >= hafta.bitis.getTime() && gorunum === 'canli') haftaCiz();
    };
    clearInterval(haftaSaati);
    saat();
    haftaSaati = window.setInterval(saat, 30_000);
  }
  $('[data-gys-panel="canli"]')?.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('[data-cs-hafta-coz]')) return;
    if (depo.secimOnayli && kapsam().sinavSoruSayisi) void denemeBaslat(kapsam(), sinavHaftasi());
    else sihirbaz.ac(depo.seciliDugumId, depo.secimOnayli);
  });

  // Kategori sayfasından (/sinav/…) yöntem bağlantısıyla gelindiyse geri tuşu ve "Çık" o sayfaya döner
  // (kullanıcı isteği 02.12.2026). Odak adresi yeni geçmiş kaydı açmaz; uygulamanın kök kaydının yerine geçer.
  let kategoriDonusu: string | undefined = (() => {
    const p = new URLSearchParams(location.search);
    if (!p.get('secim') || !(p.get('yontem') || p.get('baslat')) || !document.referrer) return undefined;
    try {
      const r = new URL(document.referrer);
      const yol = r.pathname.startsWith('/gys-app/') ? r.pathname.slice('/gys-app'.length) : r.pathname;
      return r.origin === location.origin && (yol.startsWith('/sinav/') || gysKanonikProfilMi(yol)) ? r.href : undefined;
    } catch {
      return undefined;
    }
  })();

  /** Soru ekranının mürekkebi: çalışma mavi, yarış kırmızı, yanlış tekrarı sarı, mülakat yeşil. */
  let odakBolumu = 'c';
  const oturumBolumu = ({ tur, anahtar }: Oturum) => (tur === 'yaris' || tur === 'deneme' ? 's' : tur === 'hata' || tur === 'kayitli' ? 't' : anahtar === MULAKAT_ANAHTARI ? 'm' : 'c');
  /** Odak ekranını açar; menü, alt menü ve alt bilgi gizlenir. Geri tuşu odaktan çıkar. */
  let odakTetikleyici: HTMLElement | null = null;
  function odakAc(el: HTMLElement, hash: string) {
    if (ODAKLAR.every((o) => o.hidden) && document.activeElement instanceof HTMLElement) odakTetikleyici = document.activeElement;
    $$('[data-gys-panel]').forEach((p) => (p.hidden = true));
    // Ana sayfadaki soru, odak ekranındaki soruyla aynı anda DOM'da durmaz; dönüşte yeniden çizilir.
    $('[data-gys-devam]')!.replaceChildren();
    document.body.dataset.b = /^#oku-/.test(hash) ? 't' : /^#deneme/.test(hash) ? 's' : odakBolumu;
    ODAKLAR.forEach((o) => (o.hidden = o !== el));
    document.documentElement.classList.add('gys-odak');
    root!.classList.add('is-odak');
    const kategoridenOkuma = Boolean(okumaKapsami && /^#oku-(kart|not|sifre)$/.test(hash));
    const url = `${location.pathname}${kategoridenOkuma ? location.search : ''}${hash}`;
    if (history.state?.gysOdak || kategoridenOkuma || kategoriDonusu) history.replaceState({ gysOdak: hash, kategoriDonusu }, '', url);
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
    okumaKapsami = undefined;
    ODAKLAR.forEach((o) => (o.hidden = true));
    document.documentElement.classList.remove('gys-odak');
    root!.classList.remove('is-odak');
    if (acikti && ciz) {
      $$('[data-gys-panel]').forEach((p) => (p.hidden = p.dataset.gysPanel !== sonGorunum));
      gorunum = sonGorunum;
      navGuncelle();
      document.title = (yolMeta[gorunum] ?? yolMeta.ana)?.title ?? ilkBaslik;
      gorunumCiz(gorunum);
      if (odakTetikleyici?.getClientRects().length && odakTetikleyici !== document.body) odakTetikleyici.focus();
      else {
        const baslik = $<HTMLElement>(`[data-gys-panel="${gorunum}"] :is(h1,h2)`);
        baslik?.setAttribute('tabindex', '-1');
        baslik?.focus();
      }
      odakTetikleyici = null;
      root!.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: false } }));
    }
  }

  /** Odaktan çıkış: geçmişte odak kaydı varsa geri gidilir (popstate kapatır), yoksa doğrudan kapatılır. */
  function odakKapat() {
    if (kategoriDonusu && history.state?.kategoriDonusu === kategoriDonusu) {
      const hedef = kategoriDonusu;
      kategoriDonusu = undefined;
      if (document.referrer === hedef) history.back();
      else location.replace(hedef);
      return;
    }
    if (okumaKapsami) {
      const yol = dugumYolu(agacKok, okumaKapsami.id);
      const unvan = yol.findIndex((dugum) => dugum.tur === 'unvan');
      if (unvan >= 0) {
        const hedef = TABAN + gysProfilYolu(yol[unvan].id, yol.slice(unvan + 1).map(({ id }) => id));
        if (document.referrer === new URL(hedef, location.origin).href) history.back();
        else location.replace(hedef);
        return;
      }
    }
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
      if (!odakAcik) void devamEt().then((acildi) => { if (!acildi) gorunumAc(sonGorunum, 'degistir'); });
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
    const okumaTuru = /#oku-(kart|not|sifre)$/.exec(a.dataset.gysNav ?? '')?.[1];
    if (okumaTuru) {
      e.preventDefault();
      okumaAc(okumaTuru as 'kart' | 'not' | 'sifre');
      return;
    }
    const hedef = a.dataset.gysGit ?? (a.dataset.gysNav ? HASH_GORUNUM[a.dataset.gysNav.replace(/^\//, '')] ?? YOL_GORUNUM[a.dataset.gysNav] : undefined);
    if (!hedef || !PANELLER.has(hedef)) return;
    e.preventDefault();
    gorunumAc(hedef, 'it');
    window.scrollTo(0, 0);
  });

  // ===================================================================
  // Sınav seçimi
  // ===================================================================
  const sihirbaz = sihirbazKur({
    kapsayici: $<HTMLDialogElement>('[data-gys-sihirbaz]')!,
    ic: $('[data-gys-sihirbaz-ic]')!,
    kok: agacKok,
    sadeAd,
    soruSayisi,
    tamDeneme: (d) => agac.ozet[d.id]?.deneme?.tam ?? false,
    secildi: (id) => dugumSec(id),
  });
  herYerde('[data-gys-secim-ac]').forEach((b) => b.addEventListener('click', () => sihirbaz.ac(depo.seciliDugumId, depo.secimOnayli)));

  function dugumSec(id: string) {
    if (!gecerliDugum(id)) return;
    depo.seciliDugumId = kapsamDugumu(agacKok, id).id;
    depo.secimOnayli = true;
    if (!agac.ozet[aktifDugum().id]?.dersler.includes(depo.tercih.kanun)) depo.tercih.kanun = '';
    kaydet();
    gorunumCiz(gorunum);
    root!.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: false } }));
  }

  /** Kısa yol: "Adalet Bakanlığı, GYS, Yazı İşleri Müdürü". Ayırıcı veride orta noktadır, ekranda virgül. */
  const kisaAd = (d: GysAgacDugum) => {
    const ad = sadeAd(d.ad);
    if (d.tur === 'kurum') return d.ad.split(' · ')[0];
    if (d.tur === 'sinav') return ad.split(/ · |, /).at(-1) ?? ad;
    return ad;
  };
  function secimMetni() {
    const k = kapsam();
    const yol = dugumYolu(agacKok, k.id).filter((x) => x.id !== agacKok.id);
    return yol.map(kisaAd).join(', ') || secimAdi(agacKok);
  }
  /** Header düğmesi: sınav türünden itibaren yol ("GYS, Yazı İşleri Müdürü"). */
  function secimKisa() {
    const yol = dugumYolu(agacKok, kapsam().id).filter((x) => x.id !== agacKok.id && x.tur !== 'kurum');
    return yol.map(kisaAd).join(', ') || secimAdi(agacKok);
  }
  // ===================================================================
  // Üst bilgiler ve ana sayfa
  // ===================================================================
  function ustBilgileriGuncelle() {
    const v = toplamVeri();
    const bekleyen = bekleyenHatalar(veri(), (id) => soruMap.has(id)).length;
    const bugun = v.gunluk[bugunIstanbul()]?.cozum ?? 0;
    const yanlis = Math.max(0, v.cozum - v.dogru);
    const dogruluk = oran(v.dogru, v.cozum);
    const yaz = (sel: string, metin: string) => $$(sel).forEach((el) => (el.textContent = metin));
    herYerde('[data-gys-secim-ad]').forEach((el) => (el.textContent = depo.secimOnayli ? (kapsam().tur === 'unvan' ? secimAdi(kapsam()) : secimKisa()) : 'Sınav seçin'));
    const k = kapsam();
    const secildi = depo.secimOnayli && k.id !== agacKok.id;
    yaz('[data-gys-sinav-ad]', secildi ? (k.tur === 'unvan' ? `${secimAdi(k)} sınavı` : secimAdi(k)) : 'Adalet Bakanlığı görevde yükselme sınavı');
    yaz('[data-gys-sinav-ozet]', secildi && k.sinavSoruSayisi
      ? sinavOzeti(k)
      : `Havuzda ${sayiTr(soruSayisi(k))} soru var.`);
    yaz('[data-gys-secim-degistir]', secildi ? 'Değiştir' : 'Unvanınızı seçin');
    // Sınav seçilmeden aynı çağrı bir kez görünür: sağdaki büyük düğme.
    $$('[data-gys-secim-degistir]').forEach((dugme) => { dugme.hidden = !secildi; });
    gunSayaciCiz(bugun);
    yaz('[data-gys-secim-yol]', secimMetni());
    ['[data-gys-coz-yol]', '[data-gys-deneme-yol]', '[data-gys-tekrar-yol]', '[data-gys-perf-yol]'].forEach((s) => yaz(s, secimMetni()));
    yaz('[data-gys-ust-bugun]', `${bugun} / ${depo.gunlukHedef}`);
    yaz('[data-gys-st-toplam]', sayiTr(v.cozum));
    yaz('[data-gys-sb-dogru]', sayiTr(v.dogru));
    yaz('[data-gys-sb-yanlis]', sayiTr(yanlis));
    yaz('[data-gys-st-oran]', v.cozum ? `%${dogruluk}` : '—');
    yaz('[data-gys-st-hata]', String(bekleyen));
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
      return kalan > 0 ? `Deneme, ${cevapli} / ${n} cevaplı, kalan süre ${sureMetni(kalan)}` : 'Deneme, süre doldu, sonucu görebilirsiniz';
    }
    const tur: Record<string, string> = { mulakat: 'Mülakat', sonsuz: 'Sınırsız soru', yaris: '60 saniye yarışı', hata: 'Yanlış tekrarı', kayitli: 'Kaydedilen sorular', konu: 'Konu testi', zayif: 'Zayıf konu çalışması', topluluk: 'Topluluk soruları', test: 'Test' };
    return `${tur[o.tur] ?? 'Test'}, ${o.tur === 'sonsuz' ? `${sayiTr(o.cozulen)} soru çözüldü` : `Soru ${Math.min(o.idx + 1, n)} / ${n}`}, ${modAdi(o.mod)}`;
  }

  function gunSayaciCiz(bugun: number) {
    const kutu = $('[data-gys-gun-sayac]')!;
    const hedef = depo.gunlukHedef || 50;
    const adet = Math.min(20, hedef);
    const seri = gunlukSeri(toplamVeri(), bugunIstanbul());
    kutu.hidden = !depo.secimOnayli;
    kutu.innerHTML = `<strong>Bugün <span class="num">${sayiTr(bugun)} / ${sayiTr(hedef)}</span> soru</strong>
      <div class="gys-sayac-bal" aria-hidden="true">${Array.from({ length: adet }, (_, i) => bal((bugun / hedef) * adet - i)).join('')}</div>
      <p>${bugun >= hedef ? 'Günlük hedef tamamlandı.' : seri > 1 ? `${seri} gündür aralıksız çalışıyorsunuz.` : bugun ? 'Yarın da çalışırsanız seriniz başlar.' : 'Her cevap bir baloncuk doldurur.'}</p>`;
  }

  // ---- Manşet: yarım kalan testin sıradaki sorusu ya da yeni bir soru doğrudan ana sayfada cevaplanır.
  interface MansetSorusu { item: HazirSoru; dugumId: string; mod: SinavModu; parca: number; paket: GysSoru[] }
  let mansetYeni: MansetSorusu | null = null;
  let mansetIstek = 0;
  const kisaSoru = (s: GysSoru) => s.soru.length <= 260 && !/<|\n/.test(s.soru) && Math.max(...[...s.dogru, ...s.yanlis].map((x) => x.length)) <= 130;
  const mansetSoruHtml = (baslik: string, item: HazirSoru, sag: string) => `<div class="gys-manset__ust"><h2 id="gys-devam-baslik">${esc(baslik)}</h2>${sag}</div>
      <div class="gys-manset__kok">${soruMetniHtml(item.soru.soru)}</div>
      <div class="gys-siklar" role="group" aria-labelledby="gys-devam-baslik">${item.siklar.map((s) => `<button type="button" class="gys-sik" data-gys-manset-sik="${s.harf}"><strong>${s.harf}</strong><span>${esc(s.metin)}</span></button>`).join('')}</div>`;
  const mansetBlok = (baslik: string, metin: string, dugme: string) => `<h2 id="gys-devam-baslik">${esc(baslik)}</h2><p class="gys-manset__aciklama">${esc(metin)}</p><div class="gys-manset__alt">${dugme}</div>`;

  async function mansetCiz() {
    const kutu = $('[data-gys-devam]')!;
    const istek = ++mansetIstek;
    const guncel = () => istek === mansetIstek && gorunum === 'ana' && ODAKLAR.every((x) => x.hidden);
    const kayit = depo.oturum;
    if (kayit && profileUygunOturum(kayit)) {
      if (eskiDeneme(kayit)) {
        kutu.innerHTML = mansetBlok('Yarım kalan denemeniz önceki soru sürümünden', 'Soru havuzu o günden beri güncellendi. Kaydınız duruyor, yeni denemeyi güncel sorularla başlatabilirsiniz.', '<button type="button" class="btn gys-btn-buyuk" data-gys-guncel-denemeler>Güncel denemeyi aç</button>');
        return;
      }
      kutu.innerHTML = mansetBlok('Kaldığınız yerden devam edin', `${kayit.ad}. ${oturumAciklamasi(kayit)}.`, '<button type="button" class="btn gys-btn-buyuk" data-gys-devam-et>Devam et</button><button type="button" class="gys-yazi-dug" data-gys-devam-birak>Bu testi bırak</button>');
      const paket = kayit.sorular[kayit.idx];
      if (kayit.motor !== 'calisma' || kayit.tur === 'yaris' || !paket || paket.cokluSecim || kayit.cevaplar[String(kayit.idx)] !== undefined) return;
      try {
        if (!paket.ozel) await havuzAg.sorulariAl([paket.id], oturumBaslangicParcalari(kayit));
      } catch {
        return;
      }
      const item = paketAc(paket, soruBul);
      if (item && uzlastirmaProfili() && !dugumSorulari(kapsam(), [item.soru]).length) {
        if (guncel()) kutu.innerHTML = mansetBlok('Yarım kalan test güncel kapsama uymuyor', 'Önceki kaydınız duruyor. Uzlaştırma derslerinden yeni bir çalışma açabilirsiniz.', '<button type="button" class="btn gys-btn-buyuk" data-gys-manset-baslat>Alan sorularını çöz</button>');
        return;
      }
      if (!guncel() || depo.oturum !== kayit || !item || !kisaSoru(item.soru)) return;
      kutu.innerHTML = mansetSoruHtml(kanunKisa(item.soru.kanun), item, `<button type="button" class="btn gys-btn-buyuk" data-gys-devam-et>Devam et</button><span>${esc(kayit.ad)} · Soru ${kayit.tur === 'sonsuz' ? kayit.cozulen + 1 : `${kayit.idx + 1} / ${kayit.sorular.length}`}</span>`);
      return;
    }
    if (!depo.secimOnayli) {
      kutu.innerHTML = mansetBlok('Önce sınavınızı seçin', 'Sorular, konular ve deneme süresi seçtiğiniz unvana göre hazırlanır.', '<button type="button" class="btn gys-btn-buyuk" data-gys-sihirbaz-ac>Unvanınızı seçin</button>');
      return;
    }
    const dugum = aktifDugum();
    if (uzlastirmaProfili(dugum) && soruSayisi(dugum) === 0) {
      kutu.innerHTML = mansetBlok('Alan soruları hazırlanıyor', 'Bu sınavda genel GYS soruları gösterilmez.', '');
      return;
    }
    if (mansetYeni && (mansetYeni.dugumId !== dugum.id || mansetYeni.mod !== seciliMod())) mansetYeni = null;
    if (!mansetYeni) {
      kutu.innerHTML = mansetBlok('Çalışmaya başlayın', `${secimAdi(dugum)} için on soruluk test hazır.`, '<button type="button" class="btn gys-btn-buyuk" data-gys-manset-baslat>10 soru çöz</button>');
      const cesit = agac.ozet[dugum.id]?.baslangicCesitleri ?? 0;
      let paket: GysSoru[] = [];
      let parca = 0;
      try {
        if (cesit > 0) {
          parca = Math.floor(guvenliRastgele() * cesit);
          paket = await havuzAg.baslangic(`${dugum.id}-${parca}`);
        } else {
          await kapsamiYukle(dugum);
          paket = dugumSorulari(dugum, tumSorular());
        }
      } catch {
        return;
      }
      if (!guncel() || aktifDugum().id !== dugum.id || profileUygunOturum(depo.oturum)) return;
      mansetYeni = mansetSec(paket, dugum.id, parca);
    }
    if (!mansetYeni) return;
    kutu.innerHTML = mansetSoruHtml(kanunKisa(mansetYeni.item.soru.kanun), mansetYeni.item, '<button type="button" class="gys-yazi-dug" data-gys-manset-baska>Başka soru</button>');
  }
  function mansetSec(paket: GysSoru[], dugumId: string, parca: number, haric?: string): MansetSorusu | null {
    const gecmis = veri().gecmis;
    const dugum = dugumBul(agacKok, dugumId);
    const kaynak = dugum && uzlastirmaProfili(dugum) ? dugumSorulari(dugum, paket) : paket;
    const uygun = karistir(kaynak.filter((s) => kisaSoru(s) && s.id !== haric));
    const soru = uygun.find((s) => !gecmis[s.id]) ?? uygun[0];
    return soru ? { item: soruyuHazirla(soru, seciliMod()), dugumId, mod: seciliMod(), parca, paket: kaynak } : null;
  }
  async function mansetCevapla(harf: string) {
    if (profileUygunOturum(depo.oturum)) {
      if (await devamEt()) cevabiIsle(harf);
      return;
    }
    const m = mansetYeni;
    if (!m) return;
    mansetYeni = null;
    await testiBaslat({ ozelSorular: m.paket, ilkHazir: m.item, baslangicParcasi: m.parca, hedefAdet: 10, mod: m.mod, ad: `${secimAdi(aktifDugum())} testi`, tur: 'test' });
    cevabiIsle(harf);
  }

  /** Seçili unvanın konuları: ilan sırasıyla ortak ve göreve özel konular. */
  const konuAdi = (d: GysAgacDugum) => sadeAd(d.ad).replace(/^\d+\.\s*/, '');
  function unvanKonulari() {
    const unvan = kapsam();
    if (!depo.secimOnayli || unvan.tur !== 'unvan') return [];
    return calismaKonuGruplari(unvan).map((g) => ({ ...g, konular: (g.grup.cocuklar ?? []).map((d) => ({ dugum: d, ad: konuAdi(d) })) }));
  }
  /** Seçili unvanın mülakat dersi: unvana özgü sorular tanımlı değilse bütün unvanlarda ortak sorular. */
  function mulakatDersi() {
    const unvan = kapsam();
    const unvanli = depo.secimOnayli && unvan.tur === 'unvan';
    const ozgu = unvanli && mulakatSayilari[unvan.id] !== undefined;
    return {
      unvanId: unvanli ? unvan.id : '',
      ad: unvanli ? secimAdi(unvan) : '',
      adet: mulakatSayilari[ozgu ? unvan.id : unvanli ? 'genel' : 'tumu'] ?? 0,
      yol: `/mulakat/${ozgu ? `${unvan.id}/` : ''}`,
    };
  }

  // ---- Cümleyle test kurma
  const kurucuForm = $<HTMLFormElement>('[data-gys-kurucu]')!;
  const kurucuKonusu = () => {
    const konu = depo.tercih.konu;
    return (konu === 'mulakat' && !uzlastirmaProfili()) || unvanKonulari().some((g) => g.konular.some((k) => k.dugum.id === konu)) ? konu : '';
  };
  function kurucuCiz() {
    const t = depo.tercih;
    const sec = (ad: string, etiket: string, liste: [string, string][], deger: string) =>
      `<label><span>${esc(etiket)}</span><select name="${ad}">${liste.map(([d, m]) => `<option value="${esc(d)}"${d === deger ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label>`;
    const adetler: [string, string][] = [['10', '10'], ['20', '20'], ['40', '40'], ['80', '80'], ['0', 'Sınırsız']];
    if (!adetler.some(([d]) => d === t.adet)) adetler.splice(-1, 0, [t.adet, t.adet]);
    const konu = kurucuKonusu();
    $('[data-gys-kurucu-cumle]')!.innerHTML = `${sec('adet', 'Soru sayısı', adetler, t.adet)}
      <label><span>Konu</span><select name="konu" data-secim-en="448"><option value="">Karışık</option>${unvanKonulari()
        .map((g) => `<optgroup label="${esc(g.ad)}">${g.konular.filter((k) => soruSayisi(k.dugum)).map((k) => `<option value="${esc(k.dugum.id)}"${k.dugum.id === konu ? ' selected' : ''}>${esc(k.ad)}</option>`).join('')}</optgroup>`)
        .join('')}${uzlastirmaProfili() ? '' : `<optgroup label="Sözlü sınav"><option value="mulakat"${konu === 'mulakat' ? ' selected' : ''}>Mülakat soruları</option></optgroup>`}</select></label>
      ${sec('seviye', 'Zorluk', [['', 'Karışık'], ...ZORLUK_AD], t.seviye)}
      ${sec('mod', 'Şık sayısı', [['klasik', '5'], ['dortlu', '4'], ['uclu', '3'], ['ikili', '2']], t.mod)}`;
    kurucuEtiketi();
    $<HTMLInputElement>('[data-gys-gecis-tik]')!.checked = depo.otomatikGecis;
  }
  function kurucuEtiketi() {
    $('[data-gys-baslat-ana]')!.textContent = 'Ayarlara göre çöz';
    // Mülakat sorularında zorluk derecesi yoktur.
    kurucuForm.querySelector<HTMLSelectElement>('select[name="seviye"]')!.disabled = kurucuKonusu() === 'mulakat';
  }
  async function kurucuBaslat() {
    const t = depo.tercih;
    const konu = kurucuKonusu();
    const adet = Number(t.adet);
    if (konu === 'mulakat') return mulakatBaslat(adet);
    const dugum = konu ? dugumBul(agacKok, konu)! : aktifDugum();
    const ad = konu ? konuAdi(dugum) : undefined;
    if (!t.seviye) return testiBaslat(adet ? { dugum, hedefAdet: adet, ...(ad ? { ad, tur: 'konu' as const } : {}) } : { dugum, sonsuz: true, ...(ad ? { ad: `${ad}, sınırsız` } : {}) });
    if (!await veriBekle(async () => { await kapsamiYukle(dugum); return true; })) return;
    const uygun = havuz(dugum).filter((s) => s.seviye === t.seviye);
    if (!uygun.length) {
      bilgiGoster('Bu konuda seçtiğiniz zorlukta soru yok. Zorluğu karışık yapın ya da başka bir konu seçin.');
      return;
    }
    return testiBaslat({ dugum, ozelSorular: uygun, sonsuz: !adet, hedefAdet: adet || undefined, ad: ad ?? `${secimAdi(dugum)} testi`, tur: !adet ? 'sonsuz' : konu ? 'konu' : 'test' });
  }
  $('[data-gys-hizli-test]')!.addEventListener('click', () => {
    void testiBaslat({ dugum: aktifDugum(), hedefAdet: 20, mod: 'klasik' });
  });
  kurucuForm.addEventListener('submit', (e) => {
    e.preventDefault();
    void kurucuBaslat();
  });
  kurucuForm.addEventListener('change', (e) => {
    const el = e.target;
    if (el instanceof HTMLInputElement) depo.otomatikGecis = el.checked;
    else if (el instanceof HTMLSelectElement) {
      if (el.name === 'adet') depo.tercih.adet = el.value;
      else if (el.name === 'konu') depo.tercih.konu = el.value;
      else if (el.name === 'seviye') depo.tercih.seviye = el.value;
      else if (el.name === 'mod') depo.tercih.mod = el.value as SinavModu;
    }
    void kaydet();
    kurucuEtiketi();
    tercihleriUygula();
    if (el instanceof HTMLSelectElement && el.name === 'mod' && !depo.oturum) void mansetCiz();
  });

  function anaCiz() {
    void mansetCiz();
    kurucuCiz();
    onerilerCiz();
    mufredatCiz('ana');
    gunPlaniCiz();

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
  }

  /** Vakti gelen hatırlatma kartları (seçili sınavın kapsamında). */
  function bekleyenKartSayisi() {
    const bolumler = sinavOkumaBolumleri();
    const liste = (belgeVeri.kartlar ?? []).filter((k) => !kartGizliSet.has(k.id) && (!bolumler.size || k.bolumler.some((b) => bolumler.has(b))));
    return tekrarZamaniGelenSayisi(depo.okuma.kartPlan, liste.map((k) => k.id), bugunIstanbul());
  }

  /** Geçmişte çözülen soruların konu eşlemesi için yalın kayıtları (soru metni yüklenmeden). */
  function gecmisSorulari(yalnizDogru: boolean): GysSoru[] {
    return Object.entries(veri().gecmis).flatMap(([id, g]) => {
      if (yalnizDogru && !g.dogru) return [];
      const bolum = soruMap.get(id)?.bolum ?? bolumDizin?.[id];
      return bolum ? [{ id, bolum } as GysSoru] : [];
    });
  }

  /** Kişinin kendi sonuçlarına bakıp sıradaki en yararlı üç işi söyler. */
  function onerilerCiz() {
    const kutu = $('[data-gys-oneriler]')!;
    if (!depo.secimOnayli) {
      kutu.hidden = true;
      return;
    }
    const v = veri();
    const liste: { ad: string; metin: string; dugme: string; ozellik: string }[] = [];
    const yanlis = bekleyenHatalar(v, (id) => Boolean(soruKonusu(id))).length;
    if (yanlis) liste.push({ ad: `${sayiTr(yanlis)} yanlışınızı yeniden çözün`, metin: 'Doğru yaptığınız soru listeden çıkar.', dugme: 'Yanlışları çöz', ozellik: 'data-gys-yanlislari-coz' });
    const zayif = zayifKonular(dersDurumlari(v, soruKonusu))[0];
    if (zayif) liste.push({ ad: kanunAd(zayif.konu), metin: `En zayıf konunuz. ${zayif.cozum} cevabın ${zayif.dogru} tanesi doğru.`, dugme: 'Bu konuyu çalış', ozellik: `data-gys-zayif-kanun="${esc(zayif.konu)}"` });
    const kart = bekleyenKartSayisi();
    if (kart) liste.push({ ad: `${sayiTr(kart)} kartın tekrar günü geldi`, metin: 'Unutmadan bir kez daha bakın.', dugme: 'Kartları aç', ozellik: 'data-gys-plan-kart' });
    if (!v.cozum || bolumDizin) {
      const cozulen = gecmisSorulari(false);
      const konular = unvanKonulari().flatMap((g) => g.konular).filter((k) => soruSayisi(k.dugum) && !dugumSorulari(k.dugum, cozulen).length);
      for (const k of konular.sort((a, b) => (b.dugum.soruKotasi ?? 0) - (a.dugum.soruKotasi ?? 0))) {
        if (liste.length > 2) break;
        liste.push({ ad: k.ad, metin: `${k.dugum.soruKotasi ? `Sınavda ${k.dugum.soruKotasi} soru geliyor, henüz` : 'Henüz'} hiç çözmediniz.`, dugme: `${Math.min(10, soruSayisi(k.dugum))} soru çöz`, ozellik: `data-gys-konu-baslat="${esc(k.dugum.id)}"` });
      }
    }
    kutu.hidden = !liste.length;
    kutu.innerHTML = `<h2 id="gys-oneri-baslik">Sırada ne var?</h2><ul class="gys-oneri">${liste.slice(0, 3)
      .map((x) => `<li><div><h3>${esc(x.ad)}</h3><p>${esc(x.metin)}</p></div><button type="button" class="btn btn--quiet btn--kucuk" ${x.ozellik} aria-label="${esc(`${x.ad}: ${x.dugme}`)}">${esc(x.dugme)}</button></li>`)
      .join('')}</ul>`;
  }

  // Askıdan dönüldüğünde veya TSİ gün/sınav sınırı geçildiğinde tarihi tazele.
  let planZamani = '';
  const zamanAnahtari = () => {
    const gun = bugunIstanbul();
    const plan = planSinavTarihi(dugumYolu(agacKok, kapsam().id), depo.sinavTarihleri[kapsam().id], gun);
    return [gun, plan.tur, plan.tarih].join('/');
  };
  const takvimiTazele = () => {
    if (document.hidden || !depo.secimOnayli || !planZamani) return;
    if (zamanAnahtari() !== planZamani) gunPlaniCiz();
  };
  document.addEventListener('visibilitychange', takvimiTazele);
  window.addEventListener('pageshow', takvimiTazele);
  window.setInterval(takvimiTazele, 60_000);

  function gunPlaniCiz() {
    const kutu = $('[data-gys-gun-plani]');
    if (!kutu) return;
    if (!depo.secimOnayli || !soruSayisi()) {
      kutu.hidden = true;
      return;
    }
    const v = toplamVeri();
    const bugun = bugunIstanbul();
    const hedef = depo.gunlukHedef || 50;
    const zayif = zayifKonular(dersDurumlari(veri(), soruKonusu))[0];
    const gunAdlari = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    const halkalar = gunSerisi(v, bugun, 7)
      .map((g) => {
        const gunAdi = gunAdlari[new Date(`${g.tarih}T12:00:00Z`).getUTCDay()];
        return `<li class="gys-halka${g.cozum ? ' is-dolu' : ''}${g.cozum >= hedef ? ' is-hedef' : ''}${g.tarih === bugun ? ' is-bugun' : ''}"><i style="--d:${Math.min(1, g.cozum / hedef).toFixed(2)}" aria-hidden="true"></i><span>${gunAdi}<span class="visually-hidden">: ${g.cozum} soru</span></span></li>`;
      })
      .join('');
    const sinav = planSinavTarihi(dugumYolu(agacKok, kapsam().id), depo.sinavTarihleri[kapsam().id], bugun);
    planZamani = [bugun, sinav.tur, sinav.tarih].join('/');
    const sinavaGun = sinav.tarih ? (Date.parse(sinav.tarih) - Date.parse(bugun)) / 864e5 : 0;
    const form = sinavaGun && (bolumDizin || !veri().cozum) ? formDurumu() : null;
    const gunluk = form && sinavaGun && form.toplam > form.dolu ? Math.max(1, Math.ceil(((form.toplam - form.dolu) * BALONCUK_SORU) / sinavaGun)) : 0;
    kutu.hidden = false;
    kutu.innerHTML = `<div class="gys-gun-plani__ust">
        <h2 id="gys-gun-plani-baslik">Çalışma planınız</h2>
        <label>Günlük hedef <select data-gys-gunluk-hedef>${[...new Set([10, 20, 40, 50, 80, hedef])].sort((a, b) => a - b).map((n) => `<option value="${n}"${n === hedef ? ' selected' : ''}>${n} soru</option>`).join('')}</select></label>
      </div>
      <ul class="gys-hafta-halkalar" aria-label="Son 7 günlük çalışma durumu">${halkalar}</ul>
      <div class="gys-gun-plani__gun">
        <strong class="num">${sayacMetni(sinav, bugun)}</strong>
        ${sinav.tur === 'resmi'
          ? `<span data-gys-sinav-resmi>Sınav tarihi <b class="num">${sinav.tarih.split('-').reverse().join('.')}${sinav.saat ? ' · ' + sinav.saat + ' TSİ' : ''}</b></span>`
          : `<label>Kişisel hedef tarihiniz <input type="date" data-gys-sinav-tarihi value="${esc(sinav.tarih)}" min="${bugun}" /></label>`}
      </div>
      ${sinav.tur === 'kullanici' ? '' : `<p class="gys-ipucu">${sinav.tur === 'resmi' ? 'Tarih resmî sınav takviminden alındı, değiştirilemez.' : 'Bu seçim için yaklaşan bir sınav tarihi bulunmuyor. İsterseniz kişisel hedef belirleyin.'}</p>`}
      ${gunluk ? `<p class="gys-ipucu">Baloncukların hepsini doldurmak için günde ${gunluk} yeni doğru yeter.</p>` : ''}
      <div class="gys-gun-plani__butonlar" role="group" aria-label="Süreye göre test">
        ${[10, 20, 40].map((n) => `<button type="button" class="btn btn--quiet btn--kucuk" data-gys-plan="${n}">${n} dakikam var</button>`).join('')}
      </div>
      <p class="gys-ipucu" data-gys-plan-gerekce>${zayif ? `Bu testlere yanlışlarınız ve en zayıf konunuz (${esc(kanunKisa(zayif.konu))}) da karışır.` : 'Zayıf konunuzu söylemek için henüz yeterli cevap yok. Bu testler sınavınızın bütün konularından hazırlanır.'}</p>`;
  }

  async function gunPlaniBaslat(dakika: number) {
    const dugum = aktifDugum();
    const v = veri();
    if (!v.cozum && dakika <= 20) {
      void testiBaslat({ dugum, hedefAdet: dakika, ad: `Günün çalışması, ${dakika} soru` });
      return;
    }
    if (!await veriBekle(async () => { await kapsamiYukle(dugum); return true; })) return;
    const aktifHavuz = havuz();
    if (!aktifHavuz.length) return;
    const v0 = veri();
    const secilenIds = new Set<string>();
    const sonuc: GysSoru[] = [];
    const ekle = (s: GysSoru | undefined) => {
      if (!s || secilenIds.has(s.id)) return;
      secilenIds.add(s.id);
      sonuc.push(s);
    };
    const hataKota = Math.min(6, Math.floor(dakika * 0.3));
    for (const id of karistir(bekleyenHatalar(v0, (x) => soruMap.has(x)))) {
      if (sonuc.length >= hataKota) break;
      ekle(aktifHavuz.find((s) => s.id === id) ?? soruBul(id));
    }
    const zayifDersler = new Set(zayifKonular(dersDurumlari(v, soruKonusu)).map((d) => d.konu));
    if (zayifDersler.size) {
      for (const s of karistir(aktifHavuz.filter((x) => zayifDersler.has(x.kanun)))) {
        if (sonuc.length >= Math.floor(dakika * 0.7)) break;
        ekle(s);
      }
    }
    for (const s of karistir(aktifHavuz)) {
      if (sonuc.length >= dakika) break;
      ekle(s);
    }
    if (sonuc.length) testiBaslat({ ozelSorular: sonuc, hedefAdet: sonuc.length, ad: `Günün planı (${dakika} dk)`, tur: 'test' });
  }

  function mufredatCiz(gorunum: 'ana' | 'konular') {
    const kutu = $('[data-gys-mufredat]')!;
    const yuva = $(`[data-gys-mufredat-yuva="${gorunum}"]`)!;
    if (kutu.parentElement !== yuva) yuva.append(kutu);
    const unvan = kapsam();
    const unvanId = depo.secimOnayli && unvan.tur === 'unvan' ? unvan.id : '';
    if (kutu.dataset.unvan === unvanId) {
      mufredatDoldur();
      return;
    }
    kutu.dataset.unvan = unvanId;
    // Mülakat ayrı menü değil, unvanın bir dersidir (kullanıcı kararı 17.12.2026).
    const mul = mulakatDersi();
    const mulakatHtml = uzlastirmaProfili() ? '' : `<section class="gys-ana-mufredat__grup gys-mulakat-dersi" data-b="m" data-gys-mulakat-dersi aria-labelledby="gys-ana-grup-mulakat">
        <div class="gys-ana-mufredat__grup-bas"><h3 id="gys-ana-grup-mulakat">Sözlü mülakat</h3><span class="num">${sayiTr(mul.adet)} soru</span></div>
        <div class="gys-mulakat-dersi__ic">
          <p>${mul.ad ? `${esc(mul.ad)} için yazılı` : 'Yazılı'} sınavdan sonraki mülakatın soruları. Test olarak çözün ya da soru ve cevaplarıyla kitapçık yapın.</p>
          <div class="gys-mulakat-dersi__eylem">
            <button type="button" class="btn btn--kucuk" data-gys-mulakat-baslat>Mülakat sorusu çöz</button>
            <button type="button" class="btn btn--quiet btn--kucuk" data-gys-kitapcik-ac="mulakat">Mülakat kitapçığı hazırla</button>
            <a class="gys-metin-btn" href="${TABAN}${mul.yol}">Soruları ve cevapları oku</a>
          </div>
        </div>
      </section>`;
    if (!unvanId) {
      kutu.innerHTML = `<div class="gys-ana-mufredat__form"><div class="gys-ana-mufredat__ust"><div><h2>Sınav konuları</h2><p>Unvanınızı seçtiğinizde sınavdaki soruların hangi konulardan geldiği burada görünür.</p></div></div>${mulakatHtml}</div>`;
      return;
    }
    const gruplar = unvanKonulari();
    const toplam = gruplar.flatMap((g) => g.konular).reduce((n, k) => n + (k.dugum.soruKotasi ?? 0), 0);
    const kotaBiliniyor = toplam > 0;
    kutu.innerHTML = `<div class="gys-ana-mufredat__form">
      <div class="gys-ana-mufredat__ust">
        <div><h2>${kotaBiliniyor ? `${toplam} soru hangi konudan geliyor?` : 'Sınav konuları'}</h2><p>${kotaBiliniyor ? 'Her baloncuk sınavdaki bir sorudur. Konudan doğru yaptığınız her üç farklı soru bir baloncuğu doldurur.' : 'Resmî ilanda konu başına soru sayısı belirtilmemiştir. Aşağıda bankadaki çalışma soruları gösterilir.'}</p></div>
        ${kotaBiliniyor ? `<p class="gys-ana-mufredat__say"><b class="num" data-gys-form-dolu>0 / ${toplam}</b> baloncuk dolu</p>` : ''}
      </div>
      <search class="gys-konu-aramasi">
        <label for="gys-konu-ara">Sınav konularında ara</label>
        <div class="gys-konu-aramasi__alan">
          <input id="gys-konu-ara" type="search" placeholder="Konu adı veya kanun numarası" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" />
          <button type="button" class="gys-metin-btn" data-gys-konu-ara-temizle hidden>Temizle</button>
        </div>
        <div class="gys-konu-aramasi__oneriler" data-gys-konu-oneriler></div>
        <p class="visually-hidden" role="status" data-gys-konu-ara-durum></p>
      </search>
      <div class="gys-ana-mufredat__gruplar">${gruplar.map(({ tur, ad, grup, konular }) => {
        const grupYolu = TABAN + gysProfilYolu(unvan.id, [grup.id]);
        const kartlar = konular.map((konu) => {
          const kota = konu.dugum.soruKotasi ?? 0;
          const banka = soruSayisi(konu.dugum);
          return `<li class="gys-ana-konu-kart" data-gys-konu-kart>
            <a href="${esc(`${grupYolu}${konu.dugum.id}/`)}"><h4><span class="gys-ana-konu-kart__ad" data-gys-konu-ad>${esc(konu.ad)}</span></h4><span class="gys-ana-konu-kart__kota" data-gys-kota="${esc(konu.dugum.id)}">${Array.from({ length: kota }, () => bal(0)).join('')}</span><small class="gys-ana-konu-kart__sayi">${kota ? `Sınavda ${sayiTr(kota)} soru · ` : ''}${banka ? `${kota ? 'bankada' : 'Bankada'} ${sayiTr(banka)} soru` : 'Sorular hazırlanıyor'}</small></a>
          </li>`;
        }).join('');
        return `<section class="gys-ana-mufredat__grup" data-gys-konu-grubu="${tur}" aria-labelledby="gys-ana-grup-${esc(grup.id)}">
          <a class="gys-ana-mufredat__grup-bas" href="${esc(grupYolu)}"><h3 id="gys-ana-grup-${esc(grup.id)}">${ad} <span class="gys-ana-konu-kart__havuz num">Bankada ${sayiTr(soruSayisi(grup))} soru</span></h3><span class="num">${grup.soruKotasi === undefined ? '' : `Sınavda ${grup.soruKotasi} soru`}</span></a>
          <ul>${kartlar}</ul>
          <p class="gys-ana-mufredat__bos" data-gys-konu-ara-bos hidden>Eşleşen konu yok.</p>
        </section>`;
      }).join('')}</div>
      ${mulakatHtml}
      <div class="gys-ana-mufredat__kaynak">
        <button type="button" class="gys-metin-btn" data-gys-kitapcik-ac>Konulardan deneme kitapçığı hazırla</button>
        <a class="gys-metin-btn" href="${esc(TABAN + gysProfilYolu(unvan.id, []))}">${esc(secimAdi(unvan))} sayfası</a>
        ${unvan.resmiEk2Url ? `<a class="gys-metin-btn gys-resmi-ek" href="${esc(unvan.resmiEk2Url)}">Resmî sınav eki</a>` : ''}
      </div>
    </div>`;
    mufredatAramasiniBagla(kutu);
    mufredatDoldur();
  }

  /** Formdaki baloncukların doluluğu: konu başına en çok kota kadar, her üç farklı doğru bir baloncuk. */
  function formDurumu() {
    const dogrular = gecmisSorulari(true);
    const konular = unvanKonulari().flatMap((g) => g.konular).map((k) => {
      const kota = k.dugum.soruKotasi ?? 0;
      return { id: k.dugum.id, kota, dolu: dogrular.length ? Math.min(kota, dugumSorulari(k.dugum, dogrular).length / BALONCUK_SORU) : 0 };
    });
    return { konular, toplam: konular.reduce((n, k) => n + k.kota, 0), dolu: konular.reduce((n, k) => n + k.dolu, 0) };
  }
  function mufredatDoldur() {
    const kutu = $('[data-gys-mufredat]')!;
    const sayac = kutu.querySelector('[data-gys-form-dolu]');
    if (!sayac) return;
    const durum = formDurumu();
    const tamamlanan = durum.konular.reduce((sum, k) => sum + Math.floor(k.dolu), 0);
    sayac.textContent = `${sayiTr(tamamlanan)} / ${sayiTr(kapsam().sinavSoruSayisi ?? durum.toplam)}`;
    for (const k of durum.konular) {
      const satir = kutu.querySelector<HTMLElement>(`[data-gys-kota="${CSS.escape(k.id)}"]`);
      if (!satir) continue;
      satir.querySelectorAll<HTMLElement>('.gys-bal').forEach((b, i) => b.style.setProperty('--d', Math.max(0, Math.min(1, k.dolu - i)).toFixed(2)));
      satir.title = `${sayiTr(Math.floor(k.dolu))} / ${sayiTr(k.kota)} baloncuk dolu`;
    }
  }

  function mufredatAramasiniBagla(kutu: HTMLElement) {
    const ara = kutu.querySelector<HTMLInputElement>('#gys-konu-ara')!;
    const temizle = kutu.querySelector<HTMLButtonElement>('[data-gys-konu-ara-temizle]')!;
    const oneriler = kutu.querySelector<HTMLElement>('[data-gys-konu-oneriler]')!;
    const durum = kutu.querySelector<HTMLElement>('[data-gys-konu-ara-durum]')!;
    const gruplar = [...kutu.querySelectorAll<HTMLElement>('[data-gys-konu-grubu]')];
    const kartlar = [...kutu.querySelectorAll<HTMLElement>('[data-gys-konu-kart]')].map((kart) => {
      const ad = (kart.querySelector('[data-gys-konu-ad]') ?? kart.querySelector('h4'))!.textContent!.trim();
      return { kart, ad, anahtar: normalize(ad) };
    });

    function filtrele(oneriGoster = true) {
      const sorgu = normalize(ara.value.trim());
      const kelimeler = sorgu.split(/\s+/).filter(Boolean);
      const eslesen = kartlar.filter(({ kart, anahtar }) => {
        kart.hidden = !kelimeler.every((kelime) => anahtar.includes(kelime));
        return !kart.hidden;
      });
      for (const grup of gruplar) {
        grup.querySelector<HTMLElement>('[data-gys-konu-ara-bos]')!.hidden =
          Boolean(grup.querySelector('[data-gys-konu-kart]:not([hidden])'));
      }
      temizle.hidden = !ara.value;
      durum.textContent = sorgu ? `${eslesen.length} konu bulundu.` : '';
      oneriler.replaceChildren();
      if (!oneriGoster || !sorgu) return;
      const adlar = [...new Set(eslesen.filter(({ anahtar }) => anahtar !== sorgu).map(({ ad }) => ad))].slice(0, 5);
      for (const ad of adlar) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = ad;
        btn.addEventListener('click', () => {
          ara.value = ad;
          filtrele(false);
          ara.focus();
        });
        oneriler.append(btn);
      }
    }

    ara.addEventListener('input', () => filtrele());
    ara.addEventListener('keydown', (e) => {
      if (e.isComposing || !oneriler.firstElementChild) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        oneriler.querySelector('button')?.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        oneriler.replaceChildren();
      }
    });
    oneriler.addEventListener('keydown', (e) => {
      const dugmeler = [...oneriler.querySelectorAll('button')];
      const secili = dugmeler.indexOf(e.target as HTMLButtonElement);
      if (e.key === 'Escape' || (e.key === 'ArrowUp' && secili === 0)) {
        e.preventDefault();
        if (e.key === 'Escape') oneriler.replaceChildren();
        ara.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        dugmeler[secili + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
      }
    });
    temizle.addEventListener('click', () => {
      ara.value = '';
      filtrele();
      ara.focus();
    });
  }

  function grafikHtml(v: SinavVerisi, gun: number) {
    const seri = gunSerisi(v, bugunIstanbul(), gun);
    const enCok = Math.max(...seri.map((x) => x.cozum));
    // Sıfır günler de gerçek veridir; prototipteki gibi her gün gösterilir.
    // Prototipteki gibi her gün için sayı, çubuk ve gün adı.
    const gunAdi = (t: string) => new Date(`${t}T12:00:00`).toLocaleDateString('tr-TR', { weekday: 'short', day: gun > 7 ? 'numeric' : undefined });
    return `<div class="gys-grafik" role="img" aria-label="Son ${gun} günde çözülen soru sayıları">${seri
      .map(
        (x) =>
          `<div title="${esc(x.tarih)}: ${x.cozum} soru, ${x.dogru} doğru"><span class="num">${x.cozum}</span><i style="height:${Math.max(3, (x.cozum / Math.max(1, enCok)) * 60)}px"></i><small>${esc(gunAdi(x.tarih))}</small></div>`
      )
      .join('')}</div><p class="gys-dipnot">Yalnız bu tarayıcıdaki çalışma verileri.</p>`;
  }

  /** Seçili sınavın konuları (havuzda sorusu olanlar), soru sayısı ve kişisel durumla. */
  function sinavKonulari() {
    const h = new Set(havuz().map((s) => s.id));
    const v = veri();
    return konularVeri
      .map((konu) => {
        const ids = konuHavuzu(konu, tumSorular()).filter((s) => h.has(s.id));
        let cozum = 0;
        let dogru = 0;
        for (const s of ids) {
          const g = v.gecmis[s.id];
          if (g) {
            cozum += g.cozum;
            dogru += g.dogru;
          }
        }
        return { konu, sayi: ids.length, cozum, dogru };
      })
      .filter((x) => x.sayi > 0)
      .sort((a, b) => b.sayi - a.sayi);
  }

  // ===================================================================
  // Özel test ayarları
  // ===================================================================
  // "Soru çöz" ayar ekranı kaldırıldı (kullanıcı kararı 02.12.2026). Test, kayıtlı tercihlerle
  // (soru sayısı, şık) seçili kapsamın bütün dersleri ve zorluklarından kurulur.
  const seciliMod = (): SinavModu => depo.tercih.mod;

  function tercihleriUygula() {
    $$<HTMLSelectElement>('[data-gys-gecis], [data-gys-gecis-odak]').forEach((s) => (s.value = depo.otomatikGecis ? 'otomatik' : 'manuel'));
    const odakMod = o?.mod ?? depo.tercih.mod;
    $$<HTMLInputElement>('input[name="gys-odak-mod"]').forEach((r) => (r.checked = r.value === odakMod));
  }
  $$<HTMLSelectElement>('[data-gys-gecis], [data-gys-gecis-odak]').forEach((s) =>
    s.addEventListener('change', () => {
      depo.otomatikGecis = s.value === 'otomatik';
      kaydet();
      tercihleriUygula();
      if (!depo.otomatikGecis) otoIptal('Otomatik geçiş kapatıldı.');
    })
  );

  function filtreliHavuz(): GysSoru[] {
    return havuz();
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

  async function testiBaslat(secenek: TestSecenek = {}) {
    const mod = secenek.mod ?? (secenek.yaris ? 'klasik' : seciliMod());
    const dugum = secenek.dugum ?? aktifDugum();
    const hedef = secenek.hedefAdet ?? Number(depo.tercih.adet);
    if (uzlastirmaProfili(dugum) && (secenek.ozelSorular || secenek.ilkHazir || secenek.ilkSoru)) {
      const sinir = new Set(dugumSorulari(dugum, secenek.ozelSorular ?? []).map((s) => s.id));
      if (!sinir.size || secenek.ozelSorular?.some((s) => !sinir.has(s.id)) ||
          (secenek.ilkHazir && !sinir.has(secenek.ilkHazir.soru.id)) || (secenek.ilkSoru && !sinir.has(secenek.ilkSoru.id))) {
        bilgiGoster('Bu test seçilen Uzlaştırmacı kapsamına ait değil. Alan derslerinden yeni bir test açabilirsiniz.');
        return;
      }
    }
    let baslangicParcasi = secenek.baslangicParcasi;
    if (!secenek.ozelSorular && soruSayisi(dugum)) {
      if (bekleyenYukleme) return;
      if (!secenek.sonsuz && hedef > 0 && hedef <= 20 && (agac.ozet[dugum.id]?.baslangicCesitleri ?? 0) > 0) {
        const cesit = agac.ozet[dugum.id]!.baslangicCesitleri!;
        const sira = Math.floor(guvenliRastgele() * cesit);
        const kisa = await veriBekle(() => havuzAg.baslangic(`${dugum.id}-${sira}`));
        if (!kisa) return;
        if (uzlastirmaProfili(dugum) && (!kisa.length || dugumSorulari(dugum, kisa).length !== kisa.length)) {
          bilgiGoster('Uzlaştırmacı için güncel alan soruları yüklenemedi. Sayfayı yenileyip yeniden deneyin.');
          return;
        }
        baslangicParcasi = sira;
        secenek = { ...secenek, ozelSorular: kisa, hedefAdet: hedef, ad: secenek.ad ?? `${secimAdi(dugum)} testi` };
      } else if (!await veriBekle(async () => { await kapsamiYukle(dugum); return true; })) return;
    }
    zamanlayicilariTemizle();
    let liste: HazirSoru[] = [];
    let sonsuzIds: string[] | undefined;
    if (secenek.ozelSorular) {
      const h = secenek.ozelSorular;
      if (secenek.sonsuz) {
        sonsuzHavuz = h;
        sonsuzIds = h.map((s) => s.id);
        liste = [sonsuzSonrakiSoru(h, null, mod)!];
      } else if (secenek.ilkHazir) {
        const ilk = secenek.ilkHazir;
        liste = [ilk, ...karistir(h).filter((s) => s.id !== ilk.soru.id).slice(0, Math.max(0, (secenek.hedefAdet ?? h.length) - 1)).map((s) => soruyuHazirla(s, mod))];
      } else if (secenek.ilkSoru) {
        const limit = secenek.hedefAdet ? Math.min(secenek.hedefAdet, h.length) : h.length;
        liste = [secenek.ilkSoru, ...karistir(h).filter((s) => s.id !== secenek.ilkSoru!.id)].slice(0, limit).map((s) => soruyuHazirla(s, mod));
      } else {
        liste = rastgeleSecVeSakla(h, secenek.hedefAdet, secenek.ad || 'ozel').map((s) => soruyuHazirla(s, mod));
      }
    } else {
      const h = secenek.dugum ? havuz(dugum) : filtreliHavuz();
      if (!h.length) {
        bilgiGoster('Bu seçimle soru bulunamadı. Başka bir konu ya da sınav seçin.');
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
      (secenek.yaris ? '60 saniye yarışı' : secenek.sonsuz ? `${secimAdi(dugum)}, sınırsız` : `${secimAdi(dugum)} testi`);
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
      ...(secenek.mulakatUnvan ? { mulakatUnvan: secenek.mulakatUnvan } : {}),
      ...(baslangicParcasi !== undefined && { baslangicParcasi, soruSurumu: agac.havuzSurumu }),
      baslangic: Date.now(),
      guncelleme: Date.now(),
    };
    oturumKaydet();
    sahneAc();
  }

  function oturumBaslangicParcalari(kayit: Oturum): string[] {
    const cesit = agac.ozet[kayit.dugumId]?.baslangicCesitleri;
    if (!cesit || kayit.motor !== 'calisma' || (kayit.tur !== 'test' && kayit.tur !== 'yaris' && kayit.baslangicParcasi === undefined) || kayit.sorular.length > 20) return [];
    const sira = kayit.baslangicParcasi;
    if (kayit.soruSurumu === agac.havuzSurumu && sira !== undefined && Number.isInteger(sira) && sira >= 0 && sira < cesit) {
      return [`${kayit.dugumId}-${sira}`];
    }
    // Eski veya havuz sürümü değişmiş kısa oturumlarda güncel küçük paketlere bakılır.
    return Array.from({ length: cesit }, (_, i) => `${kayit.dugumId}-${i}`);
  }

  /** Kaydedilmiş oturuma döner. Başarısızsa false. */
  async function devamEt(): Promise<boolean> {
    const kayit = depo.oturum;
    if (!kayit) return false;
    if (!profileUygunOturum(kayit)) {
      bilgiGoster('Yarım kalan test başka bir sınava ait. Kaydınız korunuyor; seçtiğiniz sınavdan yeni bir çalışma açabilirsiniz.');
      return false;
    }
    if (eskiDeneme(kayit)) {
      bilgiGoster('Bu denemenin soru sürümü değişti. Önceki kaydınız duruyor. Deneme sınavı sayfasından güncel bir deneme başlatabilirsiniz.');
      return false;
    }
    const yuklendi = await veriBekle(async () => {
      const mulakatli = [...kayit.sorular.map((s) => s.id), ...(kayit.havuz ?? [])].some((id) => id.startsWith('mul-'));
      if (mulakatli) for (const soru of await mulakatSorulari()) soruMap.set(soru.id, soru);
      if (kayit.tur !== 'mulakat') await havuzAg.sorulariAl([...kayit.sorular.map((s) => s.id), ...(kayit.havuz ?? [])], oturumBaslangicParcalari(kayit));
      if (kayit.motor === 'deneme') await havuzAg.etkinSurumuDogrula();
      return true;
    });
    if (!yuklendi || depo.oturum !== kayit) return false;
    if (uzlastirmaProfili()) {
      const idler = [...kayit.sorular.map((x) => x.id), ...(kayit.havuz ?? [])];
      const izinli = new Set(havuz(kapsam()).map((x) => x.id));
      if (!idler.length || idler.some((id) => !izinli.has(id))) {
        bilgiGoster('Yarım kalan testte Uzlaştırmacı kapsamı dışında sorular var. Kaydınız korunuyor; alan derslerinden yeni bir test açabilirsiniz.');
        return false;
      }
    }
    if (kayit.motor === 'deneme') return deneme.ac(kayit);
    const kalan = kayit.sorular.flatMap((paket, sira) => {
      const soru = paketAc(paket, soruBul);
      return soru ? [{ sira, paket, soru }] : [];
    });
    if (!kalan.length) {
      depo.oturum = null;
      kaydet();
      return false;
    }
    if (kalan.length !== kayit.sorular.length) {
      const eskiCevaplar = kayit.cevaplar;
      const yeniSira = kalan.findIndex((k) => k.sira >= kayit.idx);
      kayit.idx = yeniSira < 0 ? kalan.length - 1 : yeniSira;
      kayit.sorular = kalan.map((k) => k.paket);
      kayit.cevaplar = Object.fromEntries(kalan.flatMap(({ sira }, yeni) => eskiCevaplar[sira] === undefined ? [] : [[yeni, eskiCevaplar[sira]]]));
      kaydet();
    }
    o = kayit;
    hazir = kalan.map((k) => k.soru);
    o.idx = Math.min(o.idx, hazir.length - 1);
    if (o.tur === 'sonsuz') sonsuzHavuz = (o.havuz ?? []).map(soruBul).filter((s): s is GysSoru => Boolean(s));
    sahneAc();
    return true;
  }

  function sahneAc() {
    if (!o) return;
    odakBolumu = oturumBolumu(o);
    $('[data-gys-dugum-baslik]')!.textContent = o.ad;
    $('[data-gys-aktif-mod]')!.textContent = o.tur === 'yaris' ? 'Doğru 10 puan, yanlış eksi 3 puan' : modAdi(o.mod);
    elSeri.hidden = o.tur !== 'sonsuz' && o.tur !== 'yaris';
    elSonuc.hidden = true;
    tercihleriUygula();
    odakAc(elSahne, '#soru');
    soruyuCiz();
    elSoruMetin.focus({ preventScroll: true });
  }

  const elOptik = $('[data-gys-optik]')!;
  const elTesvik = $('[data-gys-tesvik]')!;
  /** Soru yerine göre durum: doğru, yanlış ya da henüz boş. */
  const soruDurumu = (i: number) => {
    const c = o?.cevaplar[String(i)];
    return c === undefined ? '' : cevapDogruMu(hazir[i], c) ? 'dogru' : 'yanlis';
  };
  /** Cevap kâğıdı durum gösterir ve soru seçmeye yarar. */
  function cevapKagidiCiz() {
    if (!o) return;
    elOptik.hidden = o.tur === 'sonsuz' || o.tur === 'yaris' || hazir.length <= 1;
    if (elOptik.hidden) return;
    const { idx, cevaplar } = o;
    elOptik.innerHTML = hazir
      .map((x, i) => {
        const durum = soruDurumu(i);
        const secilen = (cevaplar[String(i)] ?? '').split(',');
        return `<button type="button" data-gys-optik-git="${i}" aria-label="Soru ${i + 1}, ${durum === 'dogru' ? 'doğru' : durum === 'yanlis' ? 'yanlış' : 'boş'}"${i === idx ? ' aria-current="true"' : ''}><span class="gys-optik__no num">${i + 1}</span><span class="gys-optik__b">${x.siklar.map((s) => bal(undefined, durum && secilen.includes(s.harf) ? `gys-bal--${durum}` : '', s.harf)).join('')}</span></button>`;
      })
      .join('');
    elOptik.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  }
  elOptik.addEventListener('click', (e) => {
    const i = Number((e.target as HTMLElement).closest<HTMLElement>('[data-gys-optik-git]')?.dataset.gysOptikGit ?? -1);
    if (!o || i < 0 || i >= hazir.length || i === o.idx) return;
    o.idx = i;
    oturumKaydet();
    soruyuCiz();
    elSoruMetin.focus();
  });
  /** Cevaptan sonra en çok bir kısa cümle: hedef tamamlandı, yanlış listeye eklendi ya da üst üste doğru. */
  function tesvikMetni(dogruMu: boolean) {
    if (!o || depo.tesvik === false) return '';
    const hedef = depo.gunlukHedef || 50;
    if (toplamVeri().gunluk[bugunIstanbul()]?.cozum === hedef) return `Bugünkü ${sayiTr(hedef)} soruluk hedefiniz tamam.`;
    if (!dogruMu) return 'Yanlışlarınıza eklendi, doğru yapana kadar orada kalır.';
    return o.seri > 2 ? `${o.seri} doğru üst üste.` : '';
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
    $('[data-gys-yanit-durum]')!.textContent = '';
    const siraMetni = sonsuz ? `Soru ${o.cozulen + 1}` : `Soru ${o.idx + 1} / ${hazir.length}`;
    elSira.textContent = siraMetni;
    elTesvik.hidden = true;
    cevapKagidiCiz();
    document.title = `${siraMetni}, ${o.ad} | 657.com.tr | GYS`;
    const yuzde = sonsuz ? Math.min(100, (o.cozulen % 20) * 5 + 5) : Math.round(((o.idx + 1) / Math.max(1, hazir.length)) * 100);
    $('[data-gys-ilerleme-dolgu]')!.style.width = `${yuzde}%`;
    elOnceki.hidden = sonsuz;
    elOnceki.disabled = o.idx === 0;
    elSeri.textContent = o.tur === 'yaris' ? `Puan: ${o.puan}` : `Seri: ${o.seri}`;
    const kaynakEtiketi = item.soru.kaynakTuru === 'cikmis-varyant' ? ', çıkmış sorudan çalışma varyantı'
      : item.soru.kaynakTuru === 'cikmis-uyarlanmis' ? ', çıkmış sorudan uyarlama' : '';
    $('[data-gys-rozet]')!.textContent = kanunKisa(item.soru.kanun) + kaynakEtiketi;
    $('[data-gys-test-sayac]')!.textContent = o.cozulen ? `, ${o.dogru} doğru, ${o.cozulen - o.dogru} yanlış` : '';
    const sayfa = $<HTMLAnchorElement>('[data-gys-soru-sayfa]')!;
    sayfa.hidden = item.soru.id.startsWith('ozel-') || (item.soru.id.startsWith('mul-') && !item.soru.sayfaYolu) || Boolean(tSoru.kullaniciEkledi);
    sayfa.href = item.soru.sayfaYolu ?? `/soru/${encodeURIComponent(item.soru.id)}/`;
    kaydetButonGuncelle();
    elSoruMetin.innerHTML = soruMetniHtml(item.soru.soru);
    elAciklama.hidden = true;
    elSonraki.disabled = true;
    elSonraki.textContent = 'Sonraki soru';
    if (item.cokluSecim) {
      elSiklar.innerHTML =
        `<p class="gys-ipucu">Bu sorunun ${item.dogruHarfler.length} doğru şıkkı var. Hepsini işaretleyip cevabı kontrol edin.</p>` +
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

  const mevzuatOnbellek = new Map<string, { ad?: string; mevzuatUrl?: string; maddeler?: Array<{ no: string; baslik?: string; fikralar?: string[] }> }>();

  async function maddeCekmecesiAc(kanun: string, maddeNo: string, fikra?: string) {
    const modal = $('[data-gys-madde-modal]') as HTMLElement | null;
    const ic = $('[data-gys-madde-ic]') as HTMLElement | null;
    if (!modal || !ic) return;
    modal.hidden = false;
    document.documentElement.classList.add('gys-modal-acik');
    ic.innerHTML = `<div class="gys-sihirbaz__ust"><span class="gys-ipucu">Sorunun dayanağı</span><button type="button" class="gys-metin-btn" data-gys-madde-kapat>Kapat</button></div><h2 id="gys-madde-baslik">${esc(kanun)}, madde ${esc(maddeNo)}</h2><p class="gys-ipucu">Yürürlükteki resmî metin yükleniyor…</p>`;
    try {
      let veriJson = mevzuatOnbellek.get(kanun);
      if (!veriJson) {
        const lokal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        const url = `${lokal ? '' : 'https://657.com.tr'}/dosyalar/gys-mevzuat/${encodeURIComponent(kanun)}.json`;
        const r = await fetch(url);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        veriJson = await r.json();
        mevzuatOnbellek.set(kanun, veriJson!);
      }
      const m = veriJson?.maddeler?.find((x) => String(x.no).toLowerCase() === maddeNo.toLowerCase());
      if (!m) {
        ic.innerHTML = `<div class="gys-sihirbaz__ust"><span class="gys-ipucu">${esc(veriJson?.ad ?? kanun)}</span><button type="button" class="gys-metin-btn" data-gys-madde-kapat>Kapat</button></div><h2 id="gys-madde-baslik">Madde ${esc(maddeNo)}</h2><p class="gys-ipucu">Bu madde numarası kayıtlı metinde bulunamadı.</p>${veriJson?.mevzuatUrl ? `<p><a class="btn btn--kucuk" href="${esc(veriJson.mevzuatUrl)}" target="_blank" rel="noopener noreferrer">mevzuat.gov.tr’de aç</a></p>` : ''}`;
        return;
      }
      const fikraListe = (m.fikralar ?? []).map((f, idx) => {
        const vurgulu = fikra && (f.includes(`(${fikra})`) || (idx === 0 && fikra === '1'));
        return `<p class="gys-madde-fikra${vurgulu ? ' is-vurgu' : ''}">${esc(f)}</p>`;
      }).join('');
      ic.innerHTML = `<div class="gys-sihirbaz__ust"><span class="gys-ipucu">${esc(veriJson?.ad ?? kanun)}</span><button type="button" class="gys-metin-btn" data-gys-madde-kapat>Kapat</button></div>
        <h2 id="gys-madde-baslik">Madde ${esc(m.no)}${m.baslik ? `: ${esc(m.baslik)}` : ''}</h2>
        <div class="gys-madde-fikralar">${fikraListe || '<p class="gys-ipucu">Madde metni bulunamadı.</p>'}</div>
        ${veriJson?.mevzuatUrl ? `<div class="gys-sihirbaz__alt"><span></span><a class="btn btn--quiet btn--kucuk" href="${esc(veriJson.mevzuatUrl)}" target="_blank" rel="noopener noreferrer">mevzuat.gov.tr’deki metni aç</a></div>` : ''}`;
    } catch {
      ic.innerHTML = `<div class="gys-sihirbaz__ust"><span class="gys-ipucu">Sorunun dayanağı</span><button type="button" class="gys-metin-btn" data-gys-madde-kapat>Kapat</button></div><h2 id="gys-madde-baslik">Madde ${esc(maddeNo)}</h2><p class="gys-ipucu">Metin yüklenemedi. Bağlantınızı kontrol edin ya da maddeyi mevzuat.gov.tr’den okuyun.</p>`;
    }
  }

  function maddeCekmecesiKapat() {
    const modal = $('[data-gys-madde-modal]') as HTMLElement | null;
    if (modal) modal.hidden = true;
    document.documentElement.classList.remove('gys-modal-acik');
  }

  /** Açıklama ve dayanak bloğu (normal çalışmada ve sonuç ekranlarında ortak). */
  function aciklamaIcerik(item: HazirSoru, secilen = '') {
    const s = item.soru;
    const dayanak = dayanakMetni(s);
    const alinti = s.mevzuatAlinti ? `<blockquote class="gys-alinti">${esc(s.mevzuatAlinti)}</blockquote>` : '';
    const gerekceler = gorunenYanlisGerekceleri(item);
    const secilenler = secilen.split(',');
    const sizinki = gerekceler.filter((x) => secilenler.includes(x.harf)).map((x) => `<p><strong>Seçtiğiniz şık neden yanlış?</strong> ${esc(x.metin)}</p>`).join('');
    const digerleri = gerekceler.filter((x) => !secilenler.includes(x.harf));
    const gerekce = digerleri.length
      ? `<details class="gys-gerekceler"><summary>Diğer şıklar neden yanlış?</summary><ul class="gys-gerekce-liste">${digerleri.map((x) => `<li><strong>${x.harf})</strong> ${esc(x.metin)}</li>`).join('')}</ul></details>`
      : '';
    const maddeler = (s.maddeler ?? [])
      .slice(0, 3)
      .map((m) => ` <button type="button" class="gys-metin-btn gys-madde-btn" data-gys-madde-oku="${esc(m.kanun)}:${esc(m.madde)}:${esc(m.fikra ?? '')}">Resmî maddeyi oku (${esc(kanunAdiOkunur(m.kanun))} m. ${esc(m.madde)})</button>`)
      .join('');
    return `${sizinki}${aciklamaHtml(aciklamaAtifli(s), item.dogruHarf)}${alinti}${gerekce}<p class="gys-aciklama__kaynak">${dayanak ? `Dayanak: ${esc(dayanak.replace(/\.$/, ''))}. ` : ''}${s.surum ? `Sürüm: ${esc(s.surum)}. ` : ''}<a href="${esc(mevzuatBaglantisi(s))}" target="_blank" rel="noopener noreferrer">Mevzuat metni</a>${maddeler}</p>`;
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
        b.insertAdjacentHTML('beforeend', '<span class="gys-sik__isaret" aria-label="Sizin cevabınız, yanlış">×</span>');
      }
    });
    const dogruMu = cevapDogruMu(item, secilen);
    const beklenen = item.cokluSecim ? item.dogruHarfler.join(', ') : `${item.dogruHarf}) ${item.siklar.find((s) => s.dogru)?.metin ?? ''}`;
    if (yeni) $('[data-gys-yanit-durum]')!.textContent = dogruMu ? 'Doğru cevap.' : `Doğru cevap: ${beklenen}`;
    elAciklama.className = `gys-aciklama ${dogruMu ? 'gys-aciklama--dogru' : 'gys-aciklama--yanlis'}`;
    // Doğru ve yanlış cevaplarda açıklama ve dayanak ek tıklama gerektirmeden doğrudan açık gösterilir.
    elAciklama.innerHTML = dogruMu
      ? `<h3>Doğru bildiniz</h3>${aciklamaIcerik(item)}`
      : `<h3>${secilen ? 'Doğru cevap' : 'Süre doldu. Doğru cevap'}: ${esc(beklenen)}</h3>${aciklamaIcerik(item, secilen)}`;
    elTesvik.textContent = yeni ? tesvikMetni(dogruMu) : '';
    elTesvik.hidden = !elTesvik.textContent;
    cevapKagidiCiz();
    elAciklama.hidden = false;
    const tSoru = item.soru as ToplulukSorusu;
    if (tSoru.kullaniciEkledi && tSoru.durum !== 'onayli') {
      elOylaBar.hidden = false;
      elOylaBar.querySelectorAll<HTMLButtonElement>('[data-gys-oy]').forEach((b) => (b.disabled = false));
    }
    const sonsuz = o?.tur === 'sonsuz';
    elSonraki.textContent = sonsuz || (o && o.idx + 1 < hazir.length) ? 'Sonraki soru' : 'Sonucu gör';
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
          dogruMu, agac.havuzSurumu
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
    const dogruMu = cevapDogruMu(item, secilen);
    const v = veri(o.anahtar);
    ogrenmeCevabiKaydet(v, item.soru.id, dogruMu, bugunIstanbul(), item.soru.kanun, agac.havuzSurumu, item.soru.id.startsWith('mul-') ? 'mulakat' : o.mod);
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
    $('[data-gys-test-sayac]')!.textContent = `, ${o.dogru} doğru, ${o.cozulen - o.dogru} yanlış`;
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
      o.sorular = [paketle(yeni, soruMap.has(yeni.soru.id) && !yeni.soru.id.startsWith('mul-'))];
      o.cevaplar = {};
      o.idx = 0;
      oturumKaydet();
      soruyuCiz();
      elSoruMetin.focus();
      return;
    }
    if (o.idx + 1 < hazir.length) {
      o.idx++;
      oturumKaydet();
      soruyuCiz();
      elSoruMetin.focus();
    } else sonucuGoster();
  }
  function onceki() {
    if (!o || o.tur === 'sonsuz' || o.idx === 0) return;
    zamanlayicilariTemizle();
    o.idx--;
    oturumKaydet();
    soruyuCiz();
    elSoruMetin.focus();
  }

  function sonucuGoster() {
    if (!o) return;
    zamanlayicilariTemizle();
    const biten = o;
    if (o.cozulen > 0) void aracKullanildi('gys-sinav');
    const biteHazir = hazir;
    o = null;
    depo.oturum = null;
    kaydet();
    const puan = oran(biten.dogru, Math.max(1, biten.cozulen));
    const dugum = dugumBul(agacKok, biten.dugumId) ?? aktifDugum();
    const resmiAdet = dugum.sinavSoruSayisi ?? 80;
    const baraj = dugum.gecmePuani ?? 60;
    const eksik = biten.tur !== 'sonsuz' && biten.cozulen < biteHazir.length;
    const kismi = !dugum.sinavSoruSayisi || biteHazir.length < resmiAdet;
    document.title = `Sonuç ${biten.dogru}/${biten.cozulen}, ${biten.ad} | 657.com.tr | GYS`;
    const baslikMetni = biten.cozulen ? `${biten.cozulen} sorudan ${biten.dogru} doğru` : 'Hiç soru cevaplamadınız';
    let not = '';
    if (!biten.cozulen) not = 'Testi istediğiniz zaman yeniden başlatabilirsiniz.';
    else if (biten.tur === 'sonsuz' || biten.anahtar === MULAKAT_ANAHTARI) not = `Doğruluk oranınız %${puan}.`;
    else if (eksik) not = `Doğruluk oranınız %${puan}. ${biteHazir.length} soruluk testin ${biteHazir.length - biten.cozulen} sorusunu boş bıraktınız.`;
    else if (dugum.sadeceCalisma || !dugum.sinavSoruSayisi) not = `Doğruluk oranınız %${puan}. Bu çalışma için geçme puanı karşılaştırması yapılmadı.`;
    else if (kismi) not = `Doğruluk oranınız %${puan}. Gerçek sınav ${resmiAdet} sorudur, bu yüzden geçme puanıyla karşılaştırma yapılmadı.`;
    else not = puan >= baraj ? `Puanınız ${puan}. Geçme puanı ${baraj}, bu testte geçtiniz.` : `Puanınız ${puan}. Geçme puanı ${baraj}, ${baraj - puan} puan eksik kaldı.`;
    // Tekrar oturumunda hâlâ bekleyen hatalar: doğru yapılana kadar yeniden çözülebilir.
    const v = veri(biten.anahtar);
    const kalanHata = biten.tur === 'hata' ? biteHazir.map((h) => h.soru.id).filter((id) => v.hatalar[id] && !v.hatalar[id].sonDogru) : [];
    const yanlislar = [...new Set(biten.yanlislar)].map(soruBul).filter((s): s is GysSoru => Boolean(s));
    const satirlar = biten.tur === 'sonsuz' ? [] : biteHazir.map((h, i) => {
      const c = biten.cevaplar[String(i)] ?? '';
      return { h, c, durum: !c ? 'bos' : cevapDogruMu(h, c) ? 'dogru' : 'yanlis' };
    });
    const DURUM_AD: Record<string, string> = { dogru: 'doğru', yanlis: 'yanlış', bos: 'boş' };
    const sikYaz = (h: HazirSoru, harfler: string) => harfler.split(',').filter(Boolean).map((x) => `${x}) ${esc(h.siklar.find((y) => y.harf === x)?.metin ?? '')}`).join('; ');
    elSonuc.innerHTML = `
      <div class="gys-odak__ust"><button type="button" class="gys-odak__cik" data-gys-ayarlara>Çalışmaya dön</button><div class="gys-odak__baslik"><strong>Sonuç</strong><span>${esc(biten.ad)}</span></div></div>
      <div class="gys-odak__govde">
        <h2 class="gys-sonuc__baslik" tabindex="-1" data-gys-sonuc-baslik>${baslikMetni}</h2>
        <p>${esc(not)}${biten.tur === 'yaris' ? ` Yarış puanınız ${biten.puan}.` : ''}</p>
        ${biten.tur === 'hata' ? `<p>${kalanHata.length ? `Bu tekrarda ${kalanHata.length} soru hâlâ hatalı.` : 'Bu tekrardaki bütün soruları doğru yaptınız, tekrar listenizden çıktılar.'}</p>` : ''}
        ${satirlar.length ? `<ol class="gys-karne" aria-label="Cevap kâğıdınız">${satirlar.map((x, i) => `<li><button type="button" data-gys-karne="${i}" aria-label="Soru ${i + 1}, ${DURUM_AD[x.durum]}">${bal(undefined, x.durum === 'bos' ? '' : `gys-bal--${x.durum}`, x.c.split(',')[0])}<span class="num">${i + 1}</span></button></li>`).join('')}</ol>
        <ol class="gys-dsonuc">${satirlar.map((x, i) => {
          const duz = soruDuzMetin(x.h.soru.soru);
          return `<li class="gys-dsonuc__soru is-${x.durum}"><details data-gys-karne-ayrinti="${i}"><summary><span class="gys-dsonuc__isaret" aria-hidden="true">${x.durum === 'dogru' ? '✓' : x.durum === 'yanlis' ? '×' : '–'}</span><span><b class="num">${i + 1}.</b> ${esc(duz.length > 150 ? `${duz.slice(0, 150)}…` : duz)}<span class="visually-hidden">, ${DURUM_AD[x.durum]}</span></span></summary>
            <div class="gys-dsonuc__icerik"><div class="gys-soru-metin">${soruMetniHtml(x.h.soru.soru)}</div><p><strong>Cevabınız:</strong> ${x.c ? sikYaz(x.h, x.c) : 'Boş bıraktınız'}</p>${x.durum === 'dogru' ? '' : `<p><strong>Doğru cevap:</strong> ${sikYaz(x.h, x.h.dogruHarfler.join(','))}</p>`}<div class="gys-aciklama">${aciklamaIcerik(x.h, x.c)}</div></div></details></li>`;
        }).join('')}</ol>` : ''}
      </div>
      <div class="gys-odak__alt">
        <button type="button" class="btn btn--quiet" data-gys-yeniden>Yeni test</button>
        ${kalanHata.length ? `<button type="button" class="btn" data-gys-kalan-hata>Kalan ${kalanHata.length} yanlışı tekrar çöz</button>` : ''}
        ${yanlislar.length && biten.tur !== 'hata' ? `<button type="button" class="btn" data-gys-yanlis-tekrar>${yanlislar.length} yanlışı tekrar çöz</button>` : ''}
      </div>`;
    odakAc(elSonuc, '#sonuc');
    elSonuc.querySelector('[data-gys-yanlis-tekrar]')?.addEventListener('click', () => testiBaslat({ ozelSorular: yanlislar, ad: 'Yanlışlarınız', tur: 'hata', anahtar: biten.anahtar }));
    elSonuc.querySelector('[data-gys-kalan-hata]')?.addEventListener('click', () =>
      testiBaslat({ ozelSorular: kalanHata.map(soruBul).filter((s): s is GysSoru => Boolean(s)), ad: 'Kalan yanlışlarınız', tur: 'hata', anahtar: biten.anahtar })
    );
    elSonuc.querySelector('[data-gys-yeniden]')?.addEventListener('click', () => {
      if (biten.anahtar === MULAKAT_ANAHTARI) void mulakatBaslat();
      else if (biten.tur === 'konu' && (dugum.tur === 'unite' || dugum.tur === 'alan')) void testiBaslat({ dugum, hedefAdet: biteHazir.length, ad: biten.ad, tur: 'konu' });
      else void testiBaslat();
    });
    elSonuc.querySelector('.gys-karne')?.addEventListener('click', (e) => {
      const i = (e.target as HTMLElement).closest<HTMLElement>('[data-gys-karne]')?.dataset.gysKarne;
      const ayrinti = i === undefined ? null : elSonuc.querySelector<HTMLDetailsElement>(`[data-gys-karne-ayrinti="${i}"]`);
      if (!ayrinti) return;
      ayrinti.open = true;
      ayrinti.querySelector('summary')!.focus({ preventScroll: true });
      ayrinti.scrollIntoView({ block: 'start' });
    });
    elSonuc.querySelector('[data-gys-ayarlara]')?.addEventListener('click', () => {
      odakKapat();
    });
    elSonuc.querySelector<HTMLElement>('[data-gys-sonuc-baslik]')?.focus({ preventScroll: true });
  }

  function bilgiGoster(metin: string) {
    elSonuc.innerHTML = `<div class="gys-odak__ust"><button type="button" class="gys-odak__cik" data-gys-ayarlara>Çalışmaya dön</button></div><div class="gys-odak__govde"><p>${esc(metin)}</p></div>`;
    odakAc(elSonuc, '#sonuc');
    elSonuc.querySelector('[data-gys-ayarlara]')?.addEventListener('click', () => odakKapat());
  }

  function kaydetButonGuncelle() {
    if (!o) return;
    const id = hazir[o.idx]?.soru.id;
    const varMi = Boolean(id && veri(o.anahtar).kayitli.includes(id));
    elKaydet.textContent = varMi ? 'Kaydı kaldır' : 'Soruyu kaydet';
    elKaydet.classList.toggle('gys-kayitli-aktif', varMi);
    elKaydet.setAttribute('aria-pressed', String(varMi));
  }
  function kayitDegistir(anahtar: string, id: string) {
    const v = veri(anahtar);
    v.kayitli = v.kayitli.includes(id) ? v.kayitli.filter((x) => x !== id) : [...v.kayitli, id];
    kaydet();
  }

  const modAdi = (m: SinavModu) => (m === 'ikili' ? '2 şık' : m === 'uclu' ? '3 şık' : m === 'dortlu' ? '4 şık' : '5 şık');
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
    guncelligiDogrula: havuzAg.etkinSurumuDogrula,
    sahne: $('[data-gys-deneme-sahne]')!,
    sonucEl: $('[data-gys-deneme-sonuc]')!,
    soruBul,
    kanunKisa,
    oturumKaydet: (x) => {
      depo.oturum = x;
      return kaydet();
    },
    cevaplariIsle: (kayitlar, ozet: DenemeOzeti, anahtar) => {
      const v = veri(anahtar);
      const tarih = bugunIstanbul();
      for (const k of kayitlar) {
        ogrenmeCevabiKaydet(k.hazir.soru.id.startsWith('mul-') ? veri(MULAKAT_ANAHTARI) : v, k.hazir.soru.id, k.dogru, tarih, k.hazir.soru.kanun, agac.havuzSurumu, 'deneme');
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
            k.dogru, agac.havuzSurumu
          );
        }
      })();
    },
    odakAc,
    odakKapat,
    baslik: (m) => (document.title = m ? `${m} | 657.com.tr | GYS` : ilkBaslik),
    calis: (sorular, ad) => testiBaslat({ ozelSorular: sorular, ad, tur: 'hata' }),
    yeniDeneme: (dugumId) => denemeBaslat(dugumBul(agacKok, dugumId)),
    toplulukHtml: async (h) => toplulukHtml(h.siklar, await dagilimGetir(h.soru.id), genelIstatistikler[h.soru.id], undefined),
    aciklamaHtml: (h, c) => `<div class="gys-aciklama">${aciklamaIcerik(h, c)}</div>`,
  });

  async function denemeBaslat(k = kapsam(), hafta?: SinavHaftasi) {
    if (bekleyenYukleme) return;
    if (!await veriBekle(async () => {
      await havuzAg.etkinSurumuDogrula();
      await kapsamiYukle(k);
      return true;
    })) return;
    const rastgele = hafta ? tohumluRastgele(`${k.id}-${hafta.yil}-${hafta.no}`) : guvenliRastgele;
    // Haftanın sınavında havuz kimliğe göre dizilir: yükleme sırası ne olursa olsun herkese aynı sorular düşer.
    const kaynak = hafta ? [...havuz(k)].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) : havuz(k);
    const plan = k.sinavSoruSayisi ? resmiDenemePlani(k, kaynak, rastgele) : undefined;
    const h = plan?.sorular ?? havuz(k);
    if (!h.length) {
      bilgiGoster('Bu sınav için soru bulunamadı.');
      return;
    }
    const kategori = k.tur === 'unite' || k.tur === 'alan';
    const adet = Math.min(kategori ? k.soruKotasi ?? 20 : k.sinavSoruSayisi ?? 80, h.length);
    const ustSinav = kapsamDugumu(agacKok, k.id);
    const sureDk = kategori
      ? Math.max(1, Math.ceil(adet * (ustSinav.sinavSureDk ?? 90) / (ustSinav.sinavSoruSayisi ?? 80)))
      : k.sinavSureDk ?? 90;
    const mod: SinavModu = !plan && depo.tercih.mod === 'ikili' ? 'ikili' : 'klasik';
    const icerik = plan ? h : rastgeleSecVeSakla(h, adet, `deneme-${k.id}`);
    const liste = icerik.map((s) => soruyuHazirla(s, mod));
    await denemeAc(liste, {
      ad: hafta ? haftaSinavAdi(secimAdi(k), hafta) : `${secimAdi(k)} ${plan && !plan.tam ? 'kapsamı eksik çalışma denemesi' : 'denemesi'}`,
      dugumId: k.id,
      mod,
      sureDk,
      resmiAdet: k.sinavSoruSayisi,
      resmiKapsamTam: plan?.tam,
      baraj: k.gecmePuani ?? 60,
    });
  }

  async function denemeAc(liste: HazirSoru[], bilgi: Pick<Oturum, 'ad' | 'dugumId' | 'mod' | 'resmiAdet' | 'resmiKapsamTam' | 'baraj'> & { sureDk: number }) {
    const yeni: Oturum = {
      motor: 'deneme',
      soruSurumu: agac.havuzSurumu,
      tur: 'deneme',
      anahtar: aktifAnahtar(),
      ...bilgi,
      sorular: liste.map((x) => paketle(x, soruMap.has(x.soru.id) && !x.soru.id.startsWith('mul-'))),
      cevaplar: {},
      idx: 0,
      dogru: 0,
      cozulen: 0,
      seri: 0,
      puan: 0,
      yanlislar: [],
      bitis: Date.now() + bilgi.sureDk * 60_000,
      isaretli: [],
      baslangic: Date.now(),
      guncelleme: Date.now(),
    };
    o = null;
    depo.oturum = yeni;
    await kaydet();
    deneme.ac(yeni);
  }

  // ===================================================================
  // Kitapçık hazırla: seçilen konulardan basılı deneme ya da soru ve cevap kitapçığı
  // ===================================================================
  let kitapcik: ReturnType<typeof import('./gys-kitapcik').kitapcikKur> | undefined;
  let kitapcikOnSecimi: KitapcikOnSecimi | undefined;
  // Modül inerken basılan "Kitapçığı hazırla" boşa gitmez; modül kurulunca form yeniden gönderilir.
  const kitapcikForm = $<HTMLFormElement>('form[data-gys-kitapcik]')!;
  kitapcikForm.addEventListener('submit', (e) => {
    if (kitapcik) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    void kitapcikAc().then(() => kitapcik && kitapcikForm.requestSubmit());
  });
  async function kitapcikAc() {
    if (!kitapcik) {
      const modul = await veriBekle(() => import('./gys-kitapcik'));
      if (!modul) return;
      kitapcik ??= modul.kitapcikKur($('[data-gys-panel="kitapcik"]')!, {
        baglam: () => {
          const k = kapsam();
          const mul = mulakatDersi();
          const unvanli = Boolean(mul.unvanId);
          return {
            id: mul.unvanId || 'mulakat',
            ad: unvanli ? secimAdi(k) : 'Mülakat',
            unvanli,
            gruplar: unvanKonulari().map((g) => ({ ad: g.ad, konular: g.konular.map((x) => ({ id: x.dugum.id, ad: x.ad, kota: x.dugum.soruKotasi ?? 0, adet: soruSayisi(x.dugum) })) })),
            sinavSoruSayisi: unvanli ? k.sinavSoruSayisi : undefined,
            sinavSureDk: unvanli ? k.sinavSureDk : undefined,
            mulakatAdet: mul.adet,
            testUrl: unvanli ? `https://gys.657.com.tr${gysProfilYolu(k.id, [])}` : 'https://gys.657.com.tr/mulakat/',
          };
        },
        konuSorulari: async (ids) => {
          const dugumler = ids.flatMap((id) => dugumBul(agacKok, id) ?? []);
          await havuzAg.dersleriAl([...new Set(dugumler.flatMap((d) => agac.ozet[d.id]?.dersler ?? []))]);
          return new Map(dugumler.map((d) => [d.id, havuz(d)]));
        },
        mulakatSorulari: () => mulakatSorulari(mulakatDersi().unvanId || undefined),
        resmiPlan: () => {
          const plan = resmiDenemePlani(kapsam(), havuz(kapsam()), guvenliRastgele);
          return plan.tam ? plan.sorular : undefined;
        },
        ekrandaCoz: (sorular, ad, mod) => {
          const mulakat = sorular.every((s) => s.id.startsWith('mul-'));
          return testiBaslat({ ozelSorular: sorular, ad, mod, tur: mulakat ? 'mulakat' : 'konu', ...(mulakat ? { anahtar: MULAKAT_ANAHTARI } : {}) });
        },
        sureliCoz: async (sorular, ad, sureDk, mod) => {
          if (!await veriBekle(async () => { await havuzAg.etkinSurumuDogrula(); return true; })) return;
          await denemeAc(sorular.map((s) => soruyuHazirla(s, mod)), { ad, dugumId: kapsam().id, mod, sureDk, resmiKapsamTam: false });
        },
      });
    }
    if (gorunum !== 'kitapcik') return;
    kitapcik.ciz(kitapcikOnSecimi);
    kitapcikOnSecimi = undefined;
  }

  let okumaKapsami: { id: string; bolumler: Set<string> } | undefined;
  const sinavOkumaBolumleri = () => (okumaKapsami || kapsam().id === agacKok.id ? new Set<string>() : dugumBolumleri(kapsam()));
  const kapsamliOkumaListesi = <T extends { bolumler: string[] }>(liste: T[]): T[] => {
    const bolumler = okumaKapsami?.bolumler;
    return bolumler ? liste.filter((kayit) => kayit.bolumler.some((id) => bolumler.has(id))) : liste;
  };
  const kartTekrarSet = new Set(depo.okuma.kartTekrar);
  const notKayitliSet = new Set(depo.okuma.notKayitli);
  const okuma = okumaKur({
    el: $('[data-gys-okuma]')!,
    veri: () => ({
      kartlar: kapsamliOkumaListesi(belgeVeri.kartlar ?? []),
      sureler: kapsamliOkumaListesi(belgeVeri.sureler ?? []),
      kitapciklar: mufredat.kitapciklar ?? [],
    }),
    kanunKisa,
    bolumler: sinavOkumaBolumleri,
    kapsamId: () => okumaKapsami?.id,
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
    soruCoz: (kanun, ad) => derstenBaslat(kanun, `${ad} çalışması`),
  });

  // Hatırlatma kartları: ayrı deste ekranı (kaydırma, çevirme, gizleme, otomatik oynatma, sesli okuma).
  const kartGizliSet = new Set(depo.okuma.kartGizli);
  const kartlar = kartlarKur({
    el: $('[data-gys-okuma]')!,
    kartlar: () => kapsamliOkumaListesi(belgeVeri.kartlar ?? []),
    kanunKisa,
    bolumler: sinavOkumaBolumleri,
    kategoriyeOzel: () => Boolean(okumaKapsami),
    tekrar: () => kartTekrarSet,
    gizli: () => kartGizliSet,
    ayar: depo.okuma.kartAyar,
    plan: () => depo.okuma.kartPlan ?? {},
    bugun: bugunIstanbul,
    planPuanla: (id, derece) => {
      depo.okuma.kartPlan = depo.okuma.kartPlan ?? {};
      depo.okuma.kartPlan[id] = tekrarHesapla(depo.okuma.kartPlan[id], derece, bugunIstanbul());
      if (derece === 1) kartTekrarSet.add(id);
      else if (derece >= 3) kartTekrarSet.delete(id);
      depo.okuma.kartTekrar = [...kartTekrarSet];
      kaydet();
    },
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
  const okumaAc = (tur: 'kart' | 'not' | 'sifre', kanun?: string, dugum?: GysAgacDugum) => {
    okumaKapsami = dugum ? { id: dugum.id, bolumler: dugumBolumleri(dugum) } : undefined;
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
  function konularCiz() {
    mufredatCiz('konular');
  }

  function denemelerCiz() {
    const k = kapsam();
    const plan = agac.ozet[k.id]?.deneme;
    const h = plan?.adet ?? soruSayisi(k);
    const resmi = k.sinavSoruSayisi;
    const adet = Math.min(resmi ?? 80, h);
    $('[data-gys-deneme-bilgi]')!.innerHTML = `<dl class="gys-bilgi-liste">
      <div><dt>Sınav</dt><dd>${esc(secimMetni())}</dd></div>
      <div><dt>Soru sayısı</dt><dd class="num">${adet}${resmi && adet < resmi ? ` (resmî sınav ${resmi})` : ''}</dd></div>
      <div><dt>${k.sinavSureDk ? 'Süre' : 'Çalışma süresi'}</dt><dd class="num">${k.sinavSureDk ?? 90} dakika</dd></div>
      <div><dt>Baraj</dt><dd class="num">${plan?.tam && k.gecmePuani != null ? k.gecmePuani : 'Uygulanmaz'}</dd></div></dl>
      ${!resmi ? '<p class="gys-ipucu">Bu seçim birden fazla unvanı kapsıyor. Resmî sınav planı için unvan seçin.</p>' : plan && !plan.tam ? `<p class="gys-ipucu" data-gys-kapsam-eksik>Kapsamı eksik çalışma denemesi, ${adet} / ${resmi} soru</p>${plan.eksikler.length ? `<details><summary>Eksik konuları göster</summary><ul>${plan.eksikler.map((t) => `<li>${esc(t.ad)}, ${t.secilen}/${t.kota}</li>`).join('')}</ul></details>` : ''}` : ''}`;
    const o2 = depo.oturum;
    const devam = o2?.motor === 'deneme' && !eskiDeneme(o2) && profileUygunOturum(o2);
    if (eskiDeneme(o2)) $('[data-gys-deneme-bilgi]')!.insertAdjacentHTML('beforeend', '<p class="gys-ipucu">Yarım kalan deneme önceki soru sürümüne ait. Güncel sürümle yeni bir deneme başlatabilirsiniz.</p>');
    $<HTMLButtonElement>('[data-gys-deneme]')!.textContent = devam ? 'Yarım kalan denemeye dön' : 'Denemeyi başlat';
    $<HTMLButtonElement>('[data-gys-deneme]')!.disabled = !h && !devam;
    $('[data-gys-deneme-gecmis]')!.innerHTML = denemeListesi(veri());
  }

  function denemeListesi(v: SinavVerisi) {
    if (!v.denemeler.length) return '<p class="gys-ipucu">Bu sınavda henüz tamamlanmış deneme yok.</p>';
    return `<div class="gys-tablo-sar"><table class="gys-tablo"><thead><tr><th>Tarih</th><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Puan</th><th>Süre</th></tr></thead><tbody>${[...v.denemeler]
      .reverse()
      .map(
        (d) =>
          `<tr><td>${esc(new Date(d.tarih).toLocaleDateString('tr-TR'))}<small>, ${esc(d.soruSurumu ?? 'eski sürüm')}</small></td><td class="num">${d.dogru}</td><td class="num">${d.yanlis}</td><td class="num">${d.bos}</td><td class="num">${d.puan}${d.tam ? '' : '*'} <small>(${d.dogru}/${d.toplam})</small></td><td class="num">${sureMetni(d.sureSn)}</td></tr>`
      )
      .join('')}</tbody></table></div>${v.denemeler.some((d) => !d.tam) ? '<p class="gys-ipucu">* Baraj değerlendirmesi yapılmayan çalışma denemesi.</p>' : ''}`;
  }

  let hataDonem: HataDonemi | 'encok' = 'tumu';
  function tekrarCiz() {
    const v = toplamVeri();
    const var_ = (id: string) => soruMap.has(id);
    const bekleyen = bekleyenHatalar(v, var_);
    $('[data-gys-tekrar-hata-sayi]')!.textContent = String(bekleyen.length);
    const elListe = $('[data-gys-hata-liste]')!;
    const elCoz = $<HTMLButtonElement>('[data-gys-hata-coz]')!;
    const soruSatiri = (id: string, ek: string) => {
      const s = soruMap.get(id)!;
      const duz = soruDuzMetin(s.soru);
      const kisa = duz.length > 140 ? `${duz.slice(0, 140)}…` : duz;
      // Mülakat soruları (mul-) yalnızca istemcide üretilir; tek tek sayfaları yoktur.
      return `<li>${id.startsWith('mul-') ? `<span>${esc(kisa)}</span>` : `<a href="/soru/${encodeURIComponent(id)}/">${esc(kisa)}</a>`}<small>${ek}</small></li>`;
    };
    if (hataDonem === 'encok') {
      const enCok = enCokYanlis(v, var_);
      elCoz.textContent = `En çok yanlış yaptığınız ${enCok.length} soruyu çöz`;
      elCoz.disabled = !enCok.length;
      elCoz.dataset.ids = enCok.map((h) => h.soruId).join(',');
      elListe.innerHTML = enCok.length
        ? `<ul class="gys-bag-liste">${enCok.map((h) => soruSatiri(h.soruId, `${esc(kanunKisa(soruKonusu(h.soruId) ?? ''))}, ${h.hataSayisi} kez yanlış, son ${esc(h.tarih)}${h.sonDogru ? ', son cevap doğru' : ''}`)).join('')}</ul>`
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
                <div class="gys-grup__ust"><span class="gys-grup__ad">${esc(kanunAd(g.konu))}</span><strong class="gys-grup__sayi num">${g.ids.length} soru</strong><button type="button" class="btn btn--kucuk" data-gys-grup-coz="${esc(g.ids.join(','))}" data-ad="${esc(kanunKisa(g.konu))} hataları">Çöz</button></div>
                <details><summary>Soruları göster</summary><ul class="gys-bag-liste">${g.ids.map((id) => soruSatiri(id, `${v.hatalar[id]?.hataSayisi ?? 1} kez yanlış, son ${esc(v.hatalar[id]?.tarih ?? '')}`)).join('')}</ul></details>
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
              <div class="gys-grup__ust"><span class="gys-grup__ad">${esc(kanunAd(g.konu))}</span><strong class="gys-grup__sayi num">${g.ids.length} soru</strong><button type="button" class="btn btn--kucuk btn--quiet" data-gys-grup-coz="${esc(g.ids.join(','))}" data-ad="${esc(kanunKisa(g.konu))} kayıtlıları" data-tur="kayitli">Çöz</button></div>
              <details><summary>Soruları göster</summary><ul class="gys-bag-liste">${g.ids
                .map((id) => `<li>${id.startsWith('mul-') ? `<span>${esc(soruDuzMetin(soruMap.get(id)?.soru ?? '').slice(0, 140))}</span>` : `<a href="/soru/${encodeURIComponent(id)}/">${esc(soruDuzMetin(soruMap.get(id)?.soru ?? '').slice(0, 140))}</a>`}<button type="button" class="gys-metin-btn" data-gys-kayit-kaldir="${esc(id)}">Kaldır</button></li>`)
                .join('')}</ul></details>
            </li>`
          )
          .join('')}</ul>`
      : '<p class="gys-ipucu">Kaydettiğiniz soru yok. Soru çözerken “Soruyu kaydet” ya da K tuşuyla ekleyebilirsiniz.</p>';

    const zayif = zayifKonular(dersDurumlari(v, soruKonusu)).slice(0, 5);
    $('[data-gys-zayif-liste]')!.innerHTML = zayif.length
      ? `<ul class="gys-grup-liste">${zayif
          .map(
            (z) =>
              `<li class="gys-grup"><div class="gys-grup__ust"><span class="gys-grup__ad">${esc(kanunAd(z.konu))}<small>${z.cozum} cevap, ${z.yanlis} yanlış${z.bekleyen ? `, ${z.bekleyen} tekrar bekliyor` : ''}</small></span><strong class="gys-grup__sayi num">%${z.oran}</strong><button type="button" class="btn btn--kucuk btn--quiet" data-gys-zayif-kanun="${esc(z.konu)}">Çalış</button></div></li>`
          )
          .join('')}</ul>`
      : `<p class="gys-ipucu">Zayıf konu değerlendirmesi için bir konuda en az ${ZAYIF_ESIK_COZUM} soru cevaplanmış olmalı. Şu an doğruluğu %80'in altında kalan, yeterli veriye sahip konu yok.</p>`;
  }

  async function derstenBaslat(kanun: string, ad: string, tur: OturumTuru = 'konu') {
    if (kanun === 'mulakat') return mulakatBaslat();
    if (!await veriBekle(async () => { await havuzAg.dersleriAl([kanun]); return true; })) return;
    return testiBaslat({ ozelSorular: tumSorular().filter((s) => s.kanun === kanun), hedefAdet: 20, ad, tur });
  }

  async function konudanBaslat(konu: GysKonu) {
    const dersler = [...new Set(konu.bolumler.map((b) => b.split(':')[0]))].filter((k) => kanunMap.has(k));
    if (!await veriBekle(async () => { await havuzAg.dersleriAl(dersler); return true; })) return;
    const h = konuHavuzu(konu, tumSorular());
    if (h.length) await testiBaslat({ ozelSorular: h, hedefAdet: 20, ad: konu.kisa, tur: 'konu' });
    else bilgiGoster(`${konu.kisa} konusunun soruları henüz hazırlanıyor. Bu arada seçili sınavdan test çözebilirsiniz.`);
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-gys-grup-coz], [data-gys-kayit-kaldir], [data-gys-zayif-kanun], [data-gys-konu-coz], [data-gys-ozet-oku], [data-gys-oku], [data-gys-kitap-coz], [data-gys-perf-calis]');
    if (!b) return;
    if (b.dataset.gysGrupCoz) {
      const liste = b.dataset.gysGrupCoz.split(',').map(soruBul).filter((s): s is GysSoru => Boolean(s));
      const anahtar = liste.length && liste.every((s) => s.id.startsWith('mul-')) ? MULAKAT_ANAHTARI : undefined;
      testiBaslat({ ozelSorular: liste, ad: b.dataset.ad, tur: (b.dataset.tur as OturumTuru) ?? 'hata', ...(anahtar ? { anahtar } : {}) });
    } else if (b.dataset.gysKayitKaldir) {
      const id = b.dataset.gysKayitKaldir;
      kayitDegistir(id.startsWith('mul-') ? MULAKAT_ANAHTARI : aktifAnahtar(), id);
      tekrarCiz();
      ustBilgileriGuncelle();
    } else if (b.dataset.gysZayifKanun || b.dataset.gysPerfCalis) {
      const k = (b.dataset.gysZayifKanun || b.dataset.gysPerfCalis)!;
      void derstenBaslat(k, `${kanunKisa(k)} tekrarı`, 'zayif');
    } else if (b.dataset.gysKonuCoz) {
      const konu = konularVeri.find((x) => x.id === b.dataset.gysKonuCoz);
      if (konu) void konudanBaslat(konu);
    } else if (b.dataset.gysOzetOku) {
      kartlar.kapandi();
      okuma.ac('ozet', { kitapId: b.dataset.gysOzetOku });
    }
    else if (b.dataset.gysOku) okumaAc(b.dataset.gysOku as 'kart' | 'not' | 'sifre', b.dataset.kanun);
    else if (b.dataset.gysKitapCoz) {
      const k = b.dataset.gysKitapCoz;
      void derstenBaslat(k, `${kanunKisa(k)} çalışması`);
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
    const anahtar = liste.length && liste.every((s) => s.id.startsWith('mul-')) ? MULAKAT_ANAHTARI : undefined;
    if (liste.length) testiBaslat({ ozelSorular: liste, ad: hataDonem === 'encok' ? 'En çok yanlış yaptıklarım' : 'Hatalı sorularım', tur: 'hata', ...(anahtar ? { anahtar } : {}) });
  });
  $('[data-gys-kayitli-hepsi]')!.addEventListener('click', () => {
    const liste = toplamVeri().kayitli.map(soruBul).filter((s): s is GysSoru => Boolean(s));
    const anahtar = liste.length && liste.every((s) => s.id.startsWith('mul-')) ? MULAKAT_ANAHTARI : undefined;
    if (liste.length) testiBaslat({ ozelSorular: liste, ad: 'Kaydettiklerim', tur: 'kayitli', ...(anahtar ? { anahtar } : {}) });
  });

  let perfDonem: HataDonemi = 'tumu';
  $$<HTMLButtonElement>('[data-gys-perf-filtre]').forEach((b) =>
    b.addEventListener('click', () => {
      perfDonem = b.dataset.gysPerfFiltre as HataDonemi;
      $$('[data-gys-perf-filtre]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      performansCiz();
    })
  );

  function performansCiz() {
    const v0 = veri();
    const v = toplamVeri();
    const b = bugunIstanbul();
    const bugun = v.gunluk[b] ?? { cozum: 0, dogru: 0 };
    const hafta = donemToplami(v, b, 7);
    const ay = donemToplami(v, b, 30);
    const denemeBugun = donemDenemeOzeti(v0, b, 1);
    const denemeHafta = donemDenemeOzeti(v0, b, 7);
    const denemeAy = donemDenemeOzeti(v0, b, 30);
    const denemeTum = donemDenemeOzeti(v0, b);
    const satir = (ad: string, x: { cozum: number; dogru: number }, den: { adet: number; ortalamaPuan: number }) =>
      `<tr><th scope="row">${ad}</th><td class="num">${sayiTr(x.cozum)}</td><td class="num">${sayiTr(x.dogru)}</td><td class="num">${sayiTr(x.cozum - x.dogru)}</td><td class="num">${x.cozum ? `${oran(x.dogru, x.cozum)} puan (%${oran(x.dogru, x.cozum)})` : '—'}</td><td class="num">${den.adet ? `${den.ortalamaPuan} (${den.adet})` : '—'}</td></tr>`;
    const bekleyen = bekleyenHatalar(v0, (id) => Boolean(soruKonusu(id))).length;
    $('[data-gys-perf-ozet]')!.innerHTML = `<section class="gys-kutu"><div class="gys-tablo-sar" tabindex="0" role="region" aria-label="Döneme göre çalışma istatistikleri"><table class="gys-tablo gys-tablo--sayi"><thead><tr><th>Dönem</th><th>Çözülen</th><th>Doğru</th><th>Yanlış</th><th>Puan / Doğruluk</th><th>Deneme Ort.</th></tr></thead><tbody>
      ${satir('Bugün', bugun, denemeBugun)}${satir('Son 7 gün', hafta, denemeHafta)}${satir('Son 30 gün', ay, denemeAy)}${satir('Toplam', { cozum: v.cozum, dogru: v.dogru }, denemeTum)}</tbody></table></div>
      <p class="gys-ipucu">Tekrar bekleyen hatalı soru: <b class="num">${bekleyen}</b>. Kaydedilen soru: <b class="num">${v0.kayitli.filter((id) => soruMap.has(id)).length}</b>. Günlük hedef: <b class="num">${depo.gunlukHedef}</b>${depo.goc?.anahtar === aktifAnahtar() ? ', Eski sürümdeki (sınav ayrımı olmayan) çalışmalarınız bu sınava aktarıldı.' : ''}</p></section>`;
    const modAdi: Record<string, string> = { klasik: '5 seçenek', dortlu: '4 seçenek', uclu: '3 seçenek', ikili: '2 seçenek', deneme: 'Deneme', mulakat: 'Mülakat testi', sozlu: 'Sözlü kart öz değerlendirmesi' };
    const nitelik = (olcum: { adet: number; dogru: number }) => `${olcum.dogru}/${olcum.adet}, ${olcum.adet < 10 ? 'Yetersiz veri' : `%${oran(olcum.dogru, olcum.adet)}`}`;
    const olcum = [...(v0.ogrenme ?? []), ...(depo.sinavlar[MULAKAT_ANAHTARI]?.ogrenme ?? [])];
    $('[data-gys-perf-ogrenme]')!.innerHTML = `${olcum.length ? `<div class="gys-tablo-sar" tabindex="0" role="region" aria-label="Modlara göre ilk cevap ve tekrar"><table class="gys-tablo"><thead><tr><th scope="col">Mod</th><th scope="col">Soru sürümü</th><th scope="col">İlk cevap</th><th scope="col">Tekrar</th></tr></thead><tbody>${olcum.map((k) => `<tr><th scope="row">${modAdi[k.mod]}</th><td>${esc(k.surum)}</td><td>${nitelik(k.ilk)}</td><td>${k.mod === 'sozlu' ? '—' : nitelik(k.tekrar)}</td></tr>`).join('')}</tbody></table></div>` : '<p>İlk cevap ve tekrar ölçümü için henüz yeterli veri yok.</p>'}<p>Sayılar doğru cevap veya “Bildim” işareti / verilen cevap olarak gösterilir. Eğitim kazanımı için T+7 ve T+21 sonuçları henüz ölçülmedi.</p>`;
    $('[data-gys-perf-grafik]')!.innerHTML = grafikHtml(v, 14);
    const dersler = (
      perfDonem === 'tumu'
        ? dersDurumlari(v, soruKonusu)
        : donemDersDurumlari(v, b, perfDonem === 'gunluk' ? 1 : perfDonem === 'haftalik' ? 7 : 30)
    )
      .filter((d) => d.cozum > 0)
      .sort((a, b2) => b2.cozum - a.cozum);
    const donemEtiket = perfDonem === 'gunluk' ? 'bugün' : perfDonem === 'haftalik' ? 'son 7 günde' : perfDonem === 'aylik' ? 'son 30 günde' : 'henüz';
    $('[data-gys-perf-liste]')!.innerHTML = dersler.length
      ? dersler
          .map(
            (d) => `<div class="gys-perf-satir">
              <strong>${esc(kanunAd(d.konu))}</strong>
              <span class="num">${d.oran} puan, ${d.dogru} D / ${d.yanlis} Y, %${d.oran}${d.cozum < ZAYIF_ESIK_COZUM ? ', az veri' : ''}</span>
              <div class="gys-perf-ray"><div class="gys-perf-dolgu" style="width:${d.oran}%"></div></div>
              <button type="button" class="btn btn--quiet btn--kucuk" data-gys-perf-calis="${esc(d.konu)}">Çalış</button>
            </div>`
          )
          .join('')
      : `<p class="gys-ipucu">Bu dönemde (${donemEtiket}) çözülmüş soru bulunmuyor. Test çözdükçe kategori bazında puan ve başarıların burada görünür.</p>`;
    $('[data-gys-perf-deneme]')!.innerHTML = denemeListesi(v);
    const kart = depo.okuma.kartTekrar.length;
    const not = depo.okuma.notKayitli.length;
    const okunan = Object.entries(depo.okuma.konum).filter(([, x]) => x > 0).length;
    $('[data-gys-perf-okuma]')!.innerHTML =
      kart || not || okunan
        ? `<p>Tekrar listenizdeki kart: <b class="num">${kart}</b>. Kaydedilen not: <b class="num">${not}</b>. Kaldığınız yer kaydı olan okuma: <b class="num">${okunan}</b></p>`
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
  const elTesvikTik = $<HTMLInputElement>('[data-gys-tesvik-tik]')!;
  elTesvikTik.checked = depo.tesvik !== false;
  root.addEventListener('change', (e) => {
    const hedef = e.target;
    if (hedef === elTesvikTik) {
      if (elTesvikTik.checked) delete depo.tesvik;
      else depo.tesvik = false;
      kaydet();
      return;
    }
    if (hedef instanceof HTMLInputElement && hedef.matches('[data-gys-sinav-tarihi]')) {
      if (!hedef.validity.valid) return;
      if (hedef.value) depo.sinavTarihleri[kapsam().id] = hedef.value;
      else delete depo.sinavTarihleri[kapsam().id];
      kaydet();
      gunPlaniCiz();
      $('[data-gys-sinav-tarihi]')?.focus();
      return;
    }
    if (!(hedef instanceof HTMLSelectElement) || !hedef.matches('[data-gys-gunluk-hedef]')) return;
    const n = Number(hedef.value);
    if (!Number.isInteger(n) || n < 1 || n > 1000) return;
    depo.gunlukHedef = n;
    kaydet();
    ustBilgileriGuncelle();
    gunPlaniCiz();
    $('[data-gys-gunluk-hedef]')?.focus();
  });
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.gysMansetSik) void mansetCevapla(b.dataset.gysMansetSik);
    else if (b.hasAttribute('data-gys-manset-baska')) {
      if (mansetYeni) mansetYeni = mansetSec(mansetYeni.paket, mansetYeni.dugumId, mansetYeni.parca, mansetYeni.item.soru.id);
      void mansetCiz().then(() => $('[data-gys-manset-baska]')?.focus());
    } else if (b.hasAttribute('data-gys-manset-baslat')) void testiBaslat({ hedefAdet: 10 });
    else if (b.hasAttribute('data-gys-sihirbaz-ac')) sihirbaz.ac(depo.seciliDugumId, depo.secimOnayli);
    else if (b.hasAttribute('data-gys-yanlislari-coz')) void kategoriYontemiAc(aktifDugum(), 'hata');
    else if (b.dataset.gysKonuBaslat) {
      const konu = dugumBul(agacKok, b.dataset.gysKonuBaslat);
      if (konu) void testiBaslat({ dugum: konu, hedefAdet: 10, ad: konuAdi(konu), tur: 'konu' });
    } else if (b.dataset.gysKitapcikAc !== undefined) {
      kitapcikOnSecimi = b.dataset.gysKitapcikAc === 'mulakat' ? { mulakat: true, tur: 'cevapli' } : undefined;
      gorunumAc('kitapcik', 'it');
      window.scrollTo(0, 0);
    } else if (b.hasAttribute('data-gys-guncel-denemeler')) gorunumAc('denemeler', 'it');
    else if (b.dataset.gysPlan) void gunPlaniBaslat(Number(b.dataset.gysPlan));
    else if (b.hasAttribute('data-gys-plan-kart')) {
      const dugum = aktifDugum();
      okumaKapsami = { id: dugum.id, bolumler: dugumBolumleri(dugum) };
      kartlar.ac({ zamaniGelen: true });
    }
    else if (b.dataset.gysMaddeOku) {
      const [k, m, f] = b.dataset.gysMaddeOku.split(':');
      if (k && m) void maddeCekmecesiAc(k, m, f);
    } else if (b.hasAttribute('data-gys-madde-kapat')) maddeCekmecesiKapat();
    else if (b.hasAttribute('data-gys-devam-et')) {
      void devamEt().then((acildi) => { if (!acildi) anaCiz(); });
    } else if (b.hasAttribute('data-gys-devam-birak')) {
      if (b.dataset.onay !== '1') {
        b.dataset.onay = '1';
        b.textContent = 'Emin misiniz? Testi bırak';
        return;
      }
      depo.oturum = null;
      kaydet();
      anaCiz();
    } else if (b.hasAttribute('data-gys-yaris-60')) {
      testiBaslat({ yaris: true, hedefAdet: 15, dugum: aktifDugum() });
    } else if (b.hasAttribute('data-gys-mulakat-baslat')) {
      void mulakatBaslat();
    } else if (b.hasAttribute('data-gys-deneme')) {
      if (depo.oturum?.motor === 'deneme' && !eskiDeneme(depo.oturum) && profileUygunOturum(depo.oturum)) void devamEt();
      else void denemeBaslat();
    }
  });
  async function kategoriYontemiAc(dugum: GysAgacDugum, yontem: string): Promise<boolean> {
    const ad = secimAdi(dugum);
    switch (yontem) {
      case 'hizli':
        await testiBaslat({ dugum, hedefAdet: 10, ad: `${ad}, 10 soru` });
        break;
      case 'deneme':
        await denemeBaslat(dugum);
        break;
      case 'sonsuz':
        await testiBaslat({ dugum, sonsuz: true });
        break;
      case 'yaris':
        await testiBaslat({ dugum, yaris: true, hedefAdet: 15, ad: `${ad}, 60 saniye yarışı` });
        break;
      case 'hata':
      case 'kayitli': {
        if (!await veriBekle(async () => { await kapsamiYukle(dugum); return true; })) break;
        const v = veri();
        const h = havuz(dugum);
        const mevcut = new Set(h.map((s) => s.id));
        const ids = new Set(yontem === 'hata' ? bekleyenHatalar(v, (id) => mevcut.has(id)) : v.kayitli);
        const liste = h.filter((s) => ids.has(s.id));
        if (liste.length) {
          testiBaslat({ dugum, ozelSorular: liste, ad: `${ad}, ${yontem === 'hata' ? 'yanlışlarınız' : 'kaydettikleriniz'}`, tur: yontem });
        } else {
          bilgiGoster(yontem === 'hata' ? 'Bu kategoride tekrar edilecek hatalı soru yok.' : 'Bu kategoride kayıtlı soru yok.');
        }
        break;
      }
      case 'zayif': {
        if (!await veriBekle(async () => { await kapsamiYukle(dugum); return true; })) break;
        const h = havuz(dugum);
        const kanunlar = new Map(h.map((s) => [s.id, s.kanun]));
        const durumlar = dersDurumlari(veri(), (id) => kanunlar.get(id));
        const zayif = zayifKonular(durumlar)[0] ?? durumlar.filter((d) => d.cozum > 0).sort((a, b) => a.oran - b.oran)[0];
        if (zayif) {
          testiBaslat({ dugum, ozelSorular: h.filter((s) => s.kanun === zayif.konu), hedefAdet: 15, ad: `${ad}, ${kanunKisa(zayif.konu)} tekrarı`, tur: 'zayif' });
        } else {
          bilgiGoster('Zayıf dersinizi görmek için önce bu kategoriden birkaç soru çözün.');
        }
        break;
      }
      case 'mulakat':
        await mulakatBaslat();
        break;
      case 'kitapcik':
      case 'mulakat-kitapcik':
        kategoriDonusu = undefined;
        kitapcikOnSecimi = yontem === 'kitapcik'
          ? { konular: dugum.tur === 'unvan' ? undefined : [dugum.id, ...(dugum.cocuklar ?? []).map((d) => d.id)] }
          : { mulakat: true, tur: 'cevapli' };
        gorunumAc('kitapcik', 'degistir');
        break;
      case 'oku-kart':
      case 'oku-not':
      case 'oku-sifre':
        okumaAc(yontem === 'oku-kart' ? 'kart' : yontem === 'oku-not' ? 'not' : 'sifre', undefined, dugum);
        break;
      default:
        return false;
    }
    return true;
  }

  // ===================================================================
  // Mülakat: her unvanın bir dersi; kendi soruları yoksa bütün unvanlarda ortak sorular
  // Doğru şık sorunun kendi cevabı, yanlış şık başka bir mülakat sorusunun cevabıdır.
  // ===================================================================
  let mulakatHavuz: GysSoru[] | null = null;
  let mulakatUnvanHaritasi: Map<string, string[]> | null = null;
  async function mulakatSorulari(unvanId?: string): Promise<GysSoru[]> {
    if (!mulakatHavuz) {
      const ham = await mulakatKayitlariniAl();
      const gecerli = ham.filter((x) => x && x.s && x.c && x.c.trim().length >= 1 && !/:$/.test(x.c.trim()));
      const celdiriciler = mulakatCeldiricileriUret(gecerli, 8);
      mulakatUnvanHaritasi = new Map();
      mulakatHavuz = gecerli.map((x, i) => {
        const dogruCevap = x.c.replace(/\s+/g, ' ').trim();
        const id = mulakatSoruKimligi(x.id);
        if (Array.isArray(x.u)) mulakatUnvanHaritasi!.set(id, x.u);
        const soruObj: GysSoru = {
          id,
          kanun: 'mulakat',
          bolum: 'mulakat:genel',
          seviye: 'orta' as Zorluk,
          tur: 'mulakat',
          soru: x.s.trim(),
          dogru: x.k && x.k.length ? x.k.map((k) => k.replace(/\s+/g, ' ').trim()) : [dogruCevap],
          yanlis: celdiriciler[i],
          kaynak: 'Sözlü mülakat soruları',
          aciklama: dogruCevap,
          sayfaYolu: new URL(`/${x.id}/`, 'https://657.com.tr').href,
        };
        soruMap.set(id, soruObj);
        return soruObj;
      });
    }
    if (!unvanId) return mulakatHavuz;
    return mulakatHavuz.filter((s) => {
      const unvanlar = mulakatUnvanHaritasi?.get(s.id);
      return !unvanlar || unvanlar.includes(unvanId);
    });
  }
  /** Mülakat dersi: seçili unvanın mülakat sorularından test. Adet 0 ise sınırsız. */
  async function mulakatBaslat(adet = Number(depo.tercih.adet) || 20) {
    if (uzlastirmaProfili()) return;
    const ders = mulakatDersi();
    const liste = await veriBekle(() => mulakatSorulari(ders.unvanId || undefined));
    if (!liste) return;
    await testiBaslat({ ozelSorular: liste, hedefAdet: adet || undefined, sonsuz: !adet, ad: ders.ad ? `${ders.ad} mülakat testi` : 'Mülakat testi', tur: adet ? 'mulakat' : 'sonsuz', anahtar: MULAKAT_ANAHTARI });
  }

  // ===================================================================
  // Sunucu istatistikleri (isteğe bağlı)
  // ===================================================================
  async function genelIstatistikGonder(soruId: string, dogru: boolean) {
    if (soruId.startsWith('ozel-')) return;
    try {
      const r = await fetch(GYS_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ istekId: crypto.randomUUID(), soruId, dogru, surum: agac.havuzSurumu }),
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
        if (!soruMap.has(s.id)) soruMap.set(s.id, s);
      }
      elBekleyenSayi.textContent = String(bekleyenToplulukSorulari.length);
    } catch {
      /* çevrimdışı */
    }
  }
  function ozelListeyiCiz() {
    elOzelIndir.hidden = ozelSorular.length === 0;
    elOzelListe.innerHTML = ozelSorular.length
      ? `<h3>Kendi listeniz (${ozelSorular.length})</h3><ul class="gys-bag-liste">${ozelSorular.map((s) => `<li>${esc(soruDuzMetin(s.soru).slice(0, 140))}<small>${esc(kanunKisa(s.kanun))}</small></li>`).join('')}</ul>`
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
    if (tekrarliSikVar([...dogru, ...yanlis])) {
      elEkleDurum.textContent = 'Aynı seçenek birden fazla yazılmış. Doğru ve yanlış şıkları kontrol edin.';
      return null;
    }
    return { id: `ozel-${Date.now().toString(36)}`, kanun: elEkleKanun.value, bolum: elEkleBolum.value, seviye: deger('[data-gys-ekle-seviye]') as Zorluk, tur: 'madde', soru, dogru, yanlis, kaynak, aciklama };
  }

  $('[data-gys-json-indir]')?.addEventListener('click', () => void veriBekle(async () => {
    const dugum = aktifDugum();
    await kapsamiYukle(dugum);
    indir(JSON.stringify(havuz(dugum), null, 2), 'application/json;charset=utf-8', `657-gys-sorular-${dugum.id}-${bugunIstanbul()}.json`);
  }));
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
        elOySonuc.textContent = `Oyun inceleme sırasına işlendi. Olumlu ${d.onayOy}, olumsuz ${d.redOy}.`;
      } catch {
        elOySonuc.textContent = 'Oy kaydedilemedi; sonra tekrar deneyin.';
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
      const r = await fetch(GYS_BILDIR_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ soruId, tur: $<HTMLInputElement>('[data-gys-bildir-tur]')!.value, aciklama: metin.value.trim(), surum: agac.havuzSurumu }) });
      if (!r.ok) throw Error();
      metin.value = '';
      const d = await r.json() as { id: string };
      durum.textContent = `Bildirimin incelemeye alındı. Bildirim kodu ${d.id}.`;
    } catch {
      durum.textContent = 'Gönderilemedi; en az 10 karakter yazıp tekrar deneyin.';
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
    elEkleDurum.textContent = `Listenize eklendi (${ozelSorular.length} soru).`;
    elEkleForm.reset();
    ekleBolumleriniSuz();
  });
  elOzelIndir.addEventListener('click', () => indir(JSON.stringify(ozelSorular, null, 2), 'application/json;charset=utf-8', `657-kendi-sorularim-${bugunIstanbul()}.json`));
  let oneriGonderiliyor = false;
  let sonOneri: { metin: string; id: string } | undefined;
  elEkleForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (oneriGonderiliyor) return;
    const yeni = formdanSoruOku();
    if (!yeni) return;
    const { kanun, bolum, seviye, soru, dogru, yanlis, kaynak, aciklama } = yeni;
    const gonderi = { kanun, bolum, seviye, soru, dogru, yanlis, kaynak, aciklama, surum: agac.havuzSurumu };
    const metin = JSON.stringify(gonderi);
    if (metin !== sonOneri?.metin) sonOneri = { metin, id: crypto.randomUUID() };
    oneriGonderiliyor = true;
    elEkleDurum.textContent = 'Gönderiliyor…';
    try {
      const r = await fetch(GYS_ONERILEN_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...gonderi, istekId: sonOneri.id }) });
      if (!r.ok) throw Error();
      sonOneri = undefined;
      elEkleDurum.textContent = 'Sorun onaya gönderildi; diğer kullanıcılar oylayabilir.';
      elEkleForm.reset();
      ekleBolumleriniSuz();
      void toplulukSorulariniYukle();
    } catch {
      elEkleDurum.textContent = 'Sunucuya ulaşılamadı; önce kendi listenize ekleyebilirsiniz.';
    } finally {
      oneriGonderiliyor = false;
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

  const mulakatPanel = mulakatPaneliniBagla(root, {
    // Kart destesi ve liste değerlendirmeleri de çözülen soru sayılır: kişisel toplam, günlük özet ve sunucu sayacı.
    degerlendir: (soruId, bildim) => {
      ogrenmeCevabiKaydet(veri(MULAKAT_ANAHTARI), soruId, bildim, bugunIstanbul(), 'mulakat', agac.havuzSurumu, 'sozlu');
      kaydet();
      ustBilgileriGuncelle();
      if (gorunum === 'performans') performansCiz();
      void genelIstatistikGonder(soruId, bildim);
    },
    testBaslat: async ({ ids, adet, unvanId, unvanAd }) => {
      try {
        const tumu = await mulakatSorulari(unvanId || undefined);
        const izinli = new Set(ids.map(mulakatSoruKimligi));
        const secili = tumu.filter((s) => izinli.has(s.id));
        if (!secili.length) {
          bilgiGoster('Seçili ünvan ve filtre için 5 şıklı test sorusu bulunamadı.');
          return;
        }
        await testiBaslat({
          ozelSorular: secili,
          hedefAdet: adet,
          ad: unvanAd ? `${unvanAd} mülakat testi` : 'Mülakat 5 şıklı test',
          tur: 'mulakat',
          mod: 'klasik',
          anahtar: MULAKAT_ANAHTARI,
          mulakatUnvan: unvanId || undefined,
        });
      } catch {
        bilgiGoster('Mülakat soruları yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.');
      }
    },
  });
  const canliYukle = canliSinavBagla($('[data-gys-canli-root]'), 'gys');
  window.addEventListener('storage', (event) => {
    if (event.key !== DEPO_KEY && event.key !== null) return;
    if (!depoYaz.disKaydiAl(localStorage.getItem(DEPO_KEY))) return;
    if (ODAKLAR.some((panel) => !panel.hidden)) {
      odakKapatUygula();
      history.replaceState({ gysGorunum: gorunum }, '', gorunumAdresi(gorunum));
    }
    o = null;
    const yeni = depoYukle(agacKok.id, gecerliDugum, anahtarBul);
    const konum = depo.okuma.konum;
    const kartAyar = depo.okuma.kartAyar;
    for (const id of Object.keys(konum)) delete konum[id];
    Object.assign(konum, yeni.okuma.konum);
    Object.assign(kartAyar, yeni.okuma.kartAyar);
    kartGizliSet.clear();
    yeni.okuma.kartGizli.forEach((id) => kartGizliSet.add(id));
    kartTekrarSet.clear();
    yeni.okuma.kartTekrar.forEach((id) => kartTekrarSet.add(id));
    Object.assign(depo, { ...yeni, okuma: { ...yeni.okuma, konum, kartAyar } });
    tercihleriUygula();
    gorunumCiz(gorunum);
  });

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
  ozelListeyiCiz();

  // Statik sayfalardan gelen bağlantılar: ?secim=<düğüm>, ?konu=<konu>, ?soru=<soru>, ?ders=<kanun>, ?baslat=1.
  const p = new URLSearchParams(location.search);
  const secimP = p.get('secim');
  const yontemP = p.get('yontem');
  const konuP = p.get('konu');
  const soruP = p.get('soru');
  const dersP = p.get('ders');
  const derinBag = Boolean(secimP || konuP || soruP || dersP);
  const kategoriOkumaBaglantisi = Boolean(secimP && /^oku-(kart|not|sifre)$/.test(yontemP ?? ''));
  const dogrudanTest = Boolean(
    (secimP && (yontemP || p.get('baslat') === '1')) || konuP || soruP || (dersP && kanunMap.has(dersP)),
  );
  if (derinBag && !kategoriOkumaBaglantisi && !dogrudanTest) {
    history.replaceState(null, '', location.pathname + (ODAK_HASH.test(location.hash) ? '' : location.hash));
  }

  const hashGorunum = HASH_GORUNUM[location.hash];
  if (!dogrudanTest) {
    gorunumAc(hashGorunum ?? gorunum);
    if (hashGorunum && (location.hash === '#kaynaklar' || location.hash === '#soru-coz' || hashGorunum !== root.dataset.gysInitialTab)) {
      history.replaceState({ gysGorunum: hashGorunum }, '', gorunumAdresi(hashGorunum));
    }
  }

  let basladi = false;
  const secimDugumu = secimP ? dugumBul(agacKok, secimP) : undefined;
  if (secimDugumu) dugumSec(secimDugumu.id);
  if (secimDugumu && yontemP && await kategoriYontemiAc(secimDugumu, yontemP)) {
    basladi = true;
  } else if (konuP) {
    const konu = konularVeri.find((k) => k.id === konuP);
    if (konu) await konudanBaslat(konu);
    basladi = true;
  } else if (soruP) {
    await veriBekle(() => havuzAg.sorulariAl([soruP]));
    const soru = soruBul(soruP);
    if (soru) {
      await testiBaslat({ ozelSorular: tumSorular().filter((s) => s.kanun === soru.kanun), ilkSoru: soru, hedefAdet: 10, ad: kanunKisa(soru.kanun), tur: 'konu' });
      basladi = true;
    }
  } else if (dersP && kanunMap.has(dersP)) {
    await derstenBaslat(dersP, kanunKisa(dersP));
    basladi = true;
  } else if (secimDugumu && p.get('baslat') === '1') {
    // Ünite bağlantısı: seçim üst unvana yazılır, test yalnız o ünitenin havuzundan başlar.
    await testiBaslat({ dugum: secimDugumu, ad: `${secimAdi(secimDugumu)} testi` });
    basladi = true;
  }
  if (dogrudanTest && !basladi) {
    history.replaceState(null, '', location.pathname + (ODAK_HASH.test(location.hash) ? '' : location.hash));
    gorunumAc(hashGorunum ?? gorunum);
  }
  // Yenilemeden sonra odak adresindeysek kaldığı çalışmaya döner.
  if (!basladi && !derinBag) {
    const h = location.hash;
    const aktifMulUnvan = root.dataset.mulUnvan || '';
    const baskaMulakatOturumu = Boolean(
      aktifMulUnvan && depo.oturum && (depo.oturum.tur !== 'mulakat' || depo.oturum.mulakatUnvan !== aktifMulUnvan),
    );
    // Odak kaydı uygulama içinde açılmışsa (history.state yenilemede korunur) önceki kayıt uygulamanın bir
    // görünümüdür: aynı kayıt yeniden kullanılır, geri tuşu oraya döner (kullanıcı isteği 02.12.2026).
    // Doğrudan açılan adreste kök kaydı yazılır; geri tuşu çalışma alanına döner.
    const odakKaydiniHazirla = () => {
      if (!history.state?.gysOdak) history.replaceState(null, '', location.pathname);
    };
    if ((h === '#soru' || h === '#deneme') && depo.oturum && !baskaMulakatOturumu) {
      odakKaydiniHazirla();
      basladi = await devamEt();
    } else if (/^#oku-(kart|not|sifre)$/.test(h)) {
      odakKaydiniHazirla();
      okumaAc(h.slice(5) as 'kart' | 'not' | 'sifre');
      basladi = true;
    } else if (h.startsWith('#oku-ozet-')) {
      odakKaydiniHazirla();
      kartlar.kapandi();
      okuma.ac('ozet', { kitapId: h.slice('#oku-ozet-'.length) });
      basladi = true;
    } else if (ODAK_HASH.test(h)) history.replaceState(null, '', location.pathname);
  }
  // İlk ziyarette sınav seçimi sihirbazı açılır (derin bağlantıyla gelindiyse çalışma kesilmez).
  // Yalnız çalışma alanında açılır.
  if (!depo.secimOnayli && !basladi && !derinBag && gorunum === 'ana') sihirbaz.ac(depo.seciliDugumId, false);

  root.dispatchEvent(new CustomEvent('gys:durum-guncel', { detail: { dugumId: depo.seciliDugumId, sinavAcik: basladi } }));
}

function havuzHatasi(root: HTMLElement) {
  const hata = root.querySelector<HTMLElement>('[data-gys-soru-yukleme-hatasi]');
  if (!hata) return;
  hata.querySelector('a')?.setAttribute('href', location.href);
  hata.hidden = false;
}

/**
 * Sayfaya gömülmeyen büyük JSON bloklarını (`data-kaynak` işaretli) doldurur.
 * `gys.ts` bu blokları senkron okuduğu için yükleme, `gysKur` çağrılmadan önce tamamlanır.
 */
async function gomuluVerileriYukle() {
  const kimlikler = ['gys-agac-veri', 'gys-belge-veri'];
  await Promise.all(
    kimlikler.map(async (kimlik) => {
      const el = document.getElementById(kimlik);
      const kaynak = el?.dataset.kaynak;
      if (!el || !kaynak) return;
      try {
        const yanit = await fetch(kaynak);
        if (!yanit.ok) return;
        el.textContent = await yanit.text();
      } catch {
        /* çevrimdışı ve önbellekte yoksa boş kalır; sayfa çalışmaya devam eder */
      }
    }),
  );
}

const root = document.querySelector<HTMLElement>('[data-gys-app]');
if (root) {
  const klasik = () => gomuluVerileriYukle().then(() => gysKur(root)).catch(() => havuzHatasi(root));
  // Kayıtlı bağlantıların, QR kodların ve klasik sınavların giriş yolunu koru.
  const eskiBaglanti = [...new URLSearchParams(location.search).keys()].some(k => !/^(utm_|gclid$|fbclid$)/.test(k)) ||
    (location.hash && !location.hash.startsWith('#/'));
  if (root.dataset.gysPanel === '1' && !eskiBaglanti) {
    root.inert = true;
    root.setAttribute('aria-busy', 'true');
    void import('../gys-panel/baslat.js').then(m => m.baslat()).catch(() => {
      root.inert = false;
      root.removeAttribute('aria-busy');
      if (root.isConnected) void klasik();
      else location.replace('/?klasik=1');
    });
  } else void klasik();
}
