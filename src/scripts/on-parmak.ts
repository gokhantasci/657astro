import { canliSinavBagla } from './canli-sinav';
import { platformSayacYenile } from './platform-sayac';
import {
  metinHazirla,
  sinavDegerlendir,
  type DegerlendirmeSonucu,
  type YazimModu,
} from '../lib/klavye-degerlendirme';
import {
  KLAVYE_F,
  KLAVYE_Q,
  PARMAK_ADLARI,
  isiRengi,
  tusAnaliziHesapla,
  type KlavyeAnalizSonucu,
  type KlavyeDuzeni,
  type TusVurusu,
  type ZamanOrnegi,
} from '../lib/klavye-analiz';
import {
  bloklaraBol,
  enSik200AkisiUret,
  heceRitmiUret,
  metinIdCoz,
  sikKelimeAkisiUret,
  tempoHedefKelimeIdx,
  zayifTusCalismasiUret,
  zorKelimelerCikar,
  type CalismaYontemi,
} from '../lib/klavye-calisma-modlari';
import {
  benzerKelimeleriBul,
  hataliKelimeCalismasiUret,
  hataliKelimeDepoOku,
  hataliKelimeDepoYaz,
  hataliKelimeGuncelle,
  type HataliKelimeDepo,
} from '../lib/klavye-hatali-kelimeler';
import {
  paylasimOzeti,
  paylasimParamsOku,
  paylasimSorgusuOlustur,
  type PaylasimAyarlari,
} from '../lib/klavye-paylasim';
import {
  dikteAyarKaydet,
  dikteAyarOku,
  dikteIlerleyebilirMi,
  dikteSonrakiParca,
  hesaplaDikteTempo,
  type DikteAyar,
  type DikteTempoModu,
} from '../lib/klavye-dikte';
import { yerelYol } from '../lib/site-yolu';

interface MetinOge {
  ad: string;
  t: number;
  k: number;
}
interface MetinGrup {
  id: string;
  kurum: string;
  yil: number;
  baslik: string;
  tarih: string;
  kaynak: string;
  ogeler: MetinOge[];
}
interface VeriPaketi {
  metinler: string[];
  gruplar: MetinGrup[];
}
interface GecmisKaydi {
  tarih: string;
  grup: string;
  metin: string;
  sure: number;
  net: number;
  dogru: number;
  hatali: number;
  atlanan: number;
  dks: number;
  dogruluk: number;
  basarili: boolean;
}

type GorunumModu = 'klasik' | 'akis' | 'satirici';
type OturumModu = 'calisma' | 'sinav';
type KaydirmaModu = 'optimize' | 'minimum' | 'yok';

const YAZIM_MODU_ETIKETLERI: Record<YazimModu, string> = {
  imlasiz: 'İmlasız (Resmî)',
  'imlasiz-ozel': 'İmlasız (Özel)',
  imlali: 'İmlalı',
};

const HATA_ETIKETLERI: Record<string, string> = {
  dogru: 'Doğru',
  'fazla-vurus': 'Fazla vuruş hatası',
  'eksik-vurus': 'Eksik vuruş hatası',
  'harf-yer-degistirme': 'Harf yer değiştirme hatası',
  karakter: 'Karakter hatası',
  'kelime-bolme': 'Kelime bölme hatası',
  'kelime-birlestirme': 'Kelime birleştirme hatası',
  karisik: 'Karışık hata',
  atlanan: 'Atlanan kelime',
};

const STORAGE_KEY = '657:onparmak:gecmis';
const STATS_KEY = '657:onparmak:metin-istatistik';
const ZAYIF_TUS_KEY = '657:onparmak:zayif-tuslar';
const SES_KEY = '657:onparmak:ses';
const SINAV_AYAR_KEY = '657:onparmak:sinav-ayarlari';
const KLAVYE_API = '/_657-servis/api/klavye-istatistik';

interface YerelMetinKaydi {
  id?: string;
  gun: string; // YYYY-MM-DD
  metinId: string;
  hataOrani: number;
  net: number;
  basarili: boolean;
}

interface MetinIstatistikOzeti {
  metinId: string;
  bugun: number;
  buHafta: number;
  buAy: number;
  buYil: number;
  toplam: number;
  ortalamaHataOrani: number;
  ortalamaNet: number;
  basariOrani: number;
}

const root = document.querySelector<HTMLElement>('[data-onparmak]');
if (root) {
  const elGrup = root.querySelector<HTMLSelectElement>('[data-op-grup]')!;
  const elMetin = root.querySelector<HTMLSelectElement>('[data-op-metin]')!;
  const elOncekiMetin = root.querySelector<HTMLButtonElement>('[data-op-onceki-metin]');
  const elSonrakiMetin = root.querySelector<HTMLButtonElement>('[data-op-sonraki-metin]');
  const elRastgele = root.querySelector<HTMLButtonElement>('[data-op-rastgele]')!;
  const elBaskaMetin = root.querySelector<HTMLButtonElement>('[data-op-baska-metin]');
  const elOzelBtn = root.querySelector<HTMLButtonElement>('[data-op-ozel-ac]')!;
  const elOzelKutu = root.querySelector<HTMLElement>('[data-op-ozel-kutu]')!;
  const elOzelAlan = root.querySelector<HTMLTextAreaElement>('[data-op-ozel-metin]')!;
  const elOzelUygula = root.querySelector<HTMLButtonElement>('[data-op-ozel-uygula]')!;
  const elPaylasBtn = root.querySelector<HTMLButtonElement>('[data-op-paylas-ac]');
  const elPaylasKutu = root.querySelector<HTMLElement>('[data-op-paylas-kutu]');
  const elPaylasUrl = root.querySelector<HTMLInputElement>('[data-op-paylas-url]');
  const elPaylasOzet = root.querySelector<HTMLElement>('[data-op-paylas-ozet]');
  const elPaylasKopyala = root.querySelector<HTMLButtonElement>('[data-op-paylas-kopyala]');
  const elPaylasDurum = root.querySelector<HTMLElement>('[data-op-paylas-durum]');
  const elSureBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-sure]')];
  const elOturumModuBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-oturum-modu]')];
  const elYontemBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-yontem]')];
  const elAyarModal = root.querySelector<HTMLDialogElement>('[data-op-ayar-modal]');
  const elAyarAcBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-ayar-ac]')];
  const elAyarTabs = [...root.querySelectorAll<HTMLButtonElement>('[data-op-ayar-tab]')];
  const elAyarPanels = [...root.querySelectorAll<HTMLElement>('[data-op-ayar-panel]')];
  const elAyarSifirlaBtn = root.querySelector<HTMLButtonElement>('[data-op-ayar-sifirla]');
  const elAyarSinavBaslatBtn = root.querySelector<HTMLButtonElement>('[data-op-ayar-sinav-baslat]');
  const elModalSureGoster = root.querySelector<HTMLSelectElement>('[data-op-modal-sure-goster]');
  const elModalOrtamSes = root.querySelector<HTMLSelectElement>('[data-op-modal-ortam-ses]');
  const elModalKaydirma = root.querySelector<HTMLSelectElement>('[data-op-modal-kaydirma]');
  const elModalSinavTamEkran = root.querySelector<HTMLSelectElement>('[data-op-modal-sinav-tamekran]');
  const elOzetYontem = root.querySelector<HTMLElement>('[data-op-ozet-yontem]');
  const elOzetSure = root.querySelector<HTMLElement>('[data-op-ozet-sure]');
  const elOzetMod = root.querySelector<HTMLElement>('[data-op-ozet-mod]');
  const elOzetKlavye = root.querySelector<HTMLElement>('[data-op-ozet-klavye]');
  const elOzetEkran = root.querySelector<HTMLElement>('[data-op-ozet-ekran]');
  const elOzetEk = root.querySelector<HTMLElement>('[data-op-ozet-ek]');
  const elModBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-mod]')];
  const elGorunumBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-gorunum]')];
  const elKlavyeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-klavye-duzen]')];
  const elBoyutBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-boyut]')];
  const elGeriSayimChk = root.querySelector<HTMLInputElement>('[data-op-gerisayim-chk]')!;
  const elHataGosterChk = root.querySelector<HTMLInputElement>('[data-op-hatagoster-chk]')!;
  const elSanalKlavyeChk = root.querySelector<HTMLInputElement>('[data-op-sanalklavye-chk]')!;
  const elSesChk = root.querySelector<HTMLInputElement>('[data-op-ses-chk]');
  const elSilmeKilitChk = root.querySelector<HTMLInputElement>('[data-op-silme-kilit-chk]');
  const elTempoSec = root.querySelector<HTMLSelectElement>('[data-op-tempo]');
  const elDikteKap = root.querySelector<HTMLElement>('[data-op-dikte-kap]');
  const elDikteHizSec = root.querySelector<HTMLSelectElement>('[data-op-dikte-hiz]');
  const elDikteSesHizSec = root.querySelector<HTMLSelectElement>('[data-op-dikte-ses-hiz]');
  const elDikteTekrar = root.querySelector<HTMLButtonElement>('[data-op-dikte-tekrar]');
  const elZenBtn = root.querySelector<HTMLButtonElement>('[data-op-zen]');
  const elZenCikBtn = root.querySelector<HTMLButtonElement>('[data-op-zen-cik]');
  const elSesBtn = root.querySelector<HTMLButtonElement>('[data-op-ses-btn]');
  const elTamEkranBtn = root.querySelector<HTMLButtonElement>('[data-op-tamekran]')!;
  const elTamEkranCikBtn = root.querySelector<HTMLButtonElement>('[data-op-tamekran-cik]');
  const elSinavKapatBtn = root.querySelector<HTMLButtonElement>('[data-op-sinav-kapat]');
  const elSahne = root.querySelector<HTMLElement>('[data-op-sahne]')!;

  const elBaslat = root.querySelector<HTMLButtonElement>('[data-op-baslat]')!;
  const elDuraklat = root.querySelector<HTMLButtonElement>('[data-op-duraklat]')!;
  const elBitir = root.querySelector<HTMLButtonElement>('[data-op-bitir]')!;
  const elSifirla = root.querySelector<HTMLButtonElement>('[data-op-sifirla]')!;

  const elSureEtiket = root.querySelector<HTMLElement>('[data-op-sure-etiket]');
  const elSureGoster = root.querySelector<HTMLElement>('[data-op-kalan]')!;
  const elIlerleme = root.querySelector<HTMLElement>('[data-op-ilerleme]')!;
  const elCanliDogru = root.querySelector<HTMLElement>('[data-op-c-dogru]')!;
  const elCanliYanlis = root.querySelector<HTMLElement>('[data-op-c-yanlis]')!;
  const elCanliNet = root.querySelector<HTMLElement>('[data-op-c-net]')!;
  const elCanliDks = root.querySelector<HTMLElement>('[data-op-c-dks]')!;
  const elCanliVurus = root.querySelector<HTMLElement>('[data-op-c-vurus]')!;
  const elCanliDogruluk = root.querySelector<HTMLElement>('[data-op-c-dogruluk]')!;
  const elBaraj = root.querySelector<HTMLElement>('[data-op-baraj]');
  const elBarajDolgu = root.querySelector<HTMLElement>('[data-op-baraj-dolgu]');
  const elBarajMetin = root.querySelector<HTMLElement>('[data-op-baraj-metin]');
  function barajGuncelle(net: number) {
    if (!elBaraj || !elBarajDolgu || !elBarajMetin) return;
    const pct = Math.min(100, Math.round((Math.max(0, net) / 120) * 100));
    elBarajDolgu.style.width = `${pct}%`;
    if (net >= 120) {
      elBaraj.dataset.durum = 'hedef';
      elBarajMetin.textContent = `★ 120+ Mülakat Hedefi Aşıldı! (${net} net kelime)`;
    } else if (net >= 90) {
      elBaraj.dataset.durum = 'baraj';
      elBarajMetin.textContent = `✓ 90 Resmî Barajı Aşıldı! (${net} / 120 hedef)`;
    } else {
      elBaraj.dataset.durum = '';
      elBarajMetin.textContent = `Resmî 90 Kelime Barajı: ${net} / 90 net`;
    }
  }

  const elKaynakBilgi = root.querySelector<HTMLElement>('[data-op-kaynak-bilgi]')!;
  const elBilgi = root.querySelector<HTMLElement>('[data-op-bilgi]');
  const elMetinSayac = root.querySelector<HTMLElement>('[data-op-metin-sayac]');
  const elGeriSayimPerde = root.querySelector<HTMLElement>('[data-op-perde]')!;
  const elGeriSayimMesaj = root.querySelector<HTMLElement>('[data-op-perde-mesaj]');
  const elGeriSayimRakam = root.querySelector<HTMLElement>('[data-op-perde-rakam]')!;
  const elMetinAlani = root.querySelector<HTMLElement>('[data-op-hedef]')!;
  const elGiris = root.querySelector<HTMLTextAreaElement>('[data-op-giris]')!;
  const elTamEkranOnay = root.querySelector<HTMLDialogElement>('[data-op-tamekran-onay]');
  const elModalModRadios = elTamEkranOnay ? [...elTamEkranOnay.querySelectorAll<HTMLInputElement>('input[name="opModalMod"]')] : [];
  const elSinavAyarlarAlani = elTamEkranOnay?.querySelector<HTMLElement>('[data-op-sinav-ayarlar-alani]');
  const elSureGosterSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-sure-goster-sec]');
  const elOrtamSesSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-ortam-ses-sec]');
  const elKaydirmaSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-kaydirma-sec]');
  const elSinavTamEkranSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-sinav-tamekran-sec]');
  const elSanalKlavye = root.querySelector<HTMLElement>('[data-op-klavye]')!;
  const elParmakIpucu = root.querySelector<HTMLElement>('[data-op-parmak-ipucu]')!;
  const VARSAYILAN_PLACEHOLDER = elGiris.placeholder;

  const elSonuc = root.querySelector<HTMLElement>('[data-op-sonuc]')!;
  const elGecmisListe = root.querySelector<HTMLElement>('[data-op-gecmis]')!;
  const elGecmisIndir = root.querySelector<HTMLButtonElement>('[data-op-gecmis-indir]');
  const elGecmisTemizle = root.querySelector<HTMLButtonElement>('[data-op-gecmis-temizle]')!;
  const elZorListe = root.querySelector<HTMLElement>('[data-op-zor]');
  const elYukleniyor = root.querySelector<HTMLElement>('[data-op-yukleniyor]')!;
  const elHataliPanel = root.querySelector<HTMLElement>('[data-op-hatali-panel]');
  const elHataliOzet = root.querySelector<HTMLElement>('[data-op-hatali-ozet]');
  const elHataliListe = root.querySelector<HTMLElement>('[data-op-hatali-liste]');
  const elHataliCalis = root.querySelector<HTMLButtonElement>('[data-op-hatali-calis]');
  const elHataliTemizle = root.querySelector<HTMLButtonElement>('[data-op-hatali-temizle]');

  interface ZorlukPaketi {
    enSik200: { sira: number; kelime: string; sayi: number }[];
    enZorKarmaMetinler: { id: string; baslik: string; aciklama: string; puan: number; kelimeSayisi: number; metin: string }[];
  }

  let veri: VeriPaketi | null = null;
  let zorlukVerisi: ZorlukPaketi | null = null;
  let aktifZorNo = 1;
  let yeniUstalasilanKelimeler: string[] = [];
  let aktifGrupId = 'pgm-2026';
  let aktifMetinIdx = 0;
  let ozelHamMetin: string | null = null;
  let ozelBaslik = 'Özel Metin';

  let sureSaniye = 180;
  let kalanSaniye = 180;
  let yazimModu: YazimModu = 'imlasiz';
  let gorunumModu: GorunumModu = 'klasik';
  let oturumModu: OturumModu = 'calisma';
  let calismaYontemi: CalismaYontemi = 'standart';
  let klavyeDuzeni: KlavyeDuzeni = 'f';
  let zenModu = false;
  let tempoDbk = 0;
  let silmeKilitli = false;
  let dikteAyar: DikteAyar = dikteAyarOku(typeof localStorage !== 'undefined' ? localStorage : null);
  let dikteOkunanIdx = 0;
  let dikteSonParcaBaslangic = 0;
  let dikteBeklemeId: number | null = null;
  let dikteKonusuyor = false;
  let dikteOturumNo = 0;
  if (elDikteHizSec) elDikteHizSec.value = dikteAyar.tempo;
  if (elDikteSesHizSec) elDikteSesHizSec.value = String(dikteAyar.sesHizi);

  let sinavSureGoster = true;
  let sinavOrtamSes = true;
  let sinavKaydirmaModu: KaydirmaModu = 'optimize';
  let sinavTamEkran = true;

  let tamKaynakMetin = '';
  let bloklar: string[] = [];
  let aktifBlokIdx = 0;
  let blokGecmisiYazilan: string[] = [];
  let beklenenOncekiDeger = '';
  let hedefMetin = '';
  let hedefKelimeler: string[] = [];
  let durum: 'hazir' | 'gerisayim' | 'calisiyor' | 'duraklatildi' | 'bitti' = 'hazir';
  let zamanlayici: number | null = null;
  let geriSayimId: number | null = null;
  let baslangicZamani = 0;
  let gecenMs = 0;
  let hizGecmisi: ZamanOrnegi[] = [];
  let sonHizKayitSn = 0;
  let sonOrnekHatali = 0;
  let tusVuruslari: TusVurusu[] = [];
  let sonVurusZamani = 0;
  let sonSonuc: DegerlendirmeSonucu | null = null;
  let sesAcik = false;
  let audioCtx: AudioContext | null = null;
  let ortamTimerId: number | null = null;
  let ortamCaliyor = false;
  let fallbackTamEkran = false;
  let tamEkranTeklifEdildi = false;
  let oturumSayildi = false;
  let aktifOturumIstekId: string | null = null;
  let kullaniciAyarDegistirdi = false;
  let aktifPaylasimNotu = '';

  function zayifTuslariOku(): string[] {
    try {
      const veriMap = JSON.parse(localStorage.getItem(ZAYIF_TUS_KEY) || '{}') as Record<string, number>;
      return Object.entries(veriMap)
        .sort((a, b) => b[1] - a[1])
        .map(([tus]) => tus);
    } catch {
      return [];
    }
  }

  function zayifTuslariKaydet(yeni: { tus: string; hata: number }[]) {
    if (!yeni.length) return;
    try {
      const mevcut = JSON.parse(localStorage.getItem(ZAYIF_TUS_KEY) || '{}') as Record<string, number>;
      for (const item of yeni) {
        const key = item.tus.toLocaleLowerCase('tr-TR');
        if (key.length !== 1) continue;
        mevcut[key] = (mevcut[key] ?? 0) + item.hata;
      }
      localStorage.setItem(ZAYIF_TUS_KEY, JSON.stringify(mevcut));
    } catch {
      /* depolama yoksa geç */
    }
  }

  function guncelPaylasimAyarlari(): PaylasimAyarlari {
    return {
      grupId: aktifGrupId,
      metinIdx: aktifMetinIdx,
      sureSaniye,
      yazimModu,
      calismaYontemi,
      ekranModu: gorunumModu,
      klavyeDuzeni,
      oturumModu,
      tempoDbk,
      silmeKilidi: silmeKilitli,
    };
  }

  function guncelPaylasimBilgisi(): { url: string; sorgu: string; ozet: string } {
    const ayar = guncelPaylasimAyarlari();
    const sorgu = paylasimSorgusuOlustur(ayar);
    const taban = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : 'https://onparmak.657.com.tr/';
    const grup = veri?.gruplar.find((g) => g.id === aktifGrupId);
    const oge = grup?.ogeler[aktifMetinIdx];
    const metinAd = oge ? `${grup?.baslik ?? aktifGrupId} · #${aktifMetinIdx + 1}` : aktifGrupId;
    return {
      url: `${taban}${sorgu}`,
      sorgu,
      ozet: paylasimOzeti(ayar, metinAd),
    };
  }

  function paylasimKutusuGuncelle(urlSenkronla = false) {
    if (!veri) return;
    const { url, sorgu, ozet } = guncelPaylasimBilgisi();
    if (elPaylasUrl) elPaylasUrl.value = url;
    if (elPaylasOzet) elPaylasOzet.textContent = ozet;
    if (urlSenkronla && typeof window !== 'undefined' && ozelHamMetin === null) {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${sorgu}`);
      } catch {
        /* replaceState kısıtlıysa geç */
      }
    }
  }

  async function paylasimBaglantisiniKopyala(durumEl: HTMLElement | null = elPaylasDurum) {
    const { url, ozet } = guncelPaylasimBilgisi();
    let basarili = false;
    try {
      await navigator.clipboard.writeText(url);
      basarili = true;
    } catch {
      if (elPaylasUrl && elPaylasKutu && !elPaylasKutu.hidden) {
        elPaylasUrl.focus();
        elPaylasUrl.select();
        basarili = document.execCommand?.('copy') ?? false;
      }
    }
    if (durumEl) {
      durumEl.textContent = basarili
        ? `Bağlantı kopyalandı ✓ (${ozet})`
        : 'Bağlantıyı yukarıdaki kutudan seçip kopyalayabilirsiniz.';
      durumEl.hidden = false;
    }
  }

  function yeniIstekId(): string {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.floor(Math.random() * 16);
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  try {
    sesAcik = localStorage.getItem(SES_KEY) === '1';
  } catch {
    sesAcik = false;
  }
  try {
    const kayitli = JSON.parse(localStorage.getItem(SINAV_AYAR_KEY) || '{}');
    if (typeof kayitli.sureGoster === 'boolean') sinavSureGoster = kayitli.sureGoster;
    if (typeof kayitli.ortamSes === 'boolean') sinavOrtamSes = kayitli.ortamSes;
    if (kayitli.kaydirmaModu === 'optimize' || kayitli.kaydirmaModu === 'minimum' || kayitli.kaydirmaModu === 'yok') {
      sinavKaydirmaModu = kayitli.kaydirmaModu;
    } else if (typeof kayitli.kaydirmaOptimize === 'boolean') {
      sinavKaydirmaModu = kayitli.kaydirmaOptimize ? 'optimize' : 'yok';
    }
    if (typeof kayitli.tamEkran === 'boolean') sinavTamEkran = kayitli.tamEkran;
  } catch {
    /* varsayılan sınav ayarlarını koru */
  }

  function sinavAyarlariniKaydet() {
    try {
      localStorage.setItem(
        SINAV_AYAR_KEY,
        JSON.stringify({
          sureGoster: sinavSureGoster,
          ortamSes: sinavOrtamSes,
          kaydirmaModu: sinavKaydirmaModu,
          tamEkran: sinavTamEkran,
        })
      );
    } catch {
      /* geç */
    }
  }

  function sesButonunuGuncelle() {
    if (!elSesBtn) return;
    if (oturumModu === 'sinav') {
      elSesBtn.setAttribute('aria-pressed', String(sinavOrtamSes));
      elSesBtn.textContent = sinavOrtamSes ? 'Salon Sesi: Açık' : 'Salon Sesi: Kapalı';
    } else {
      elSesBtn.setAttribute('aria-pressed', String(sesAcik));
      elSesBtn.textContent = sesAcik ? 'Ses: Açık' : 'Ses: Kapalı';
    }
  }

  function ozetCipGuncelle() {
    const yAd: Record<string, string> = {
      standart: 'Süreli Deneme',
      tamamla: 'Metni Bitirme ↑',
      blok: 'Parça Parça (15)',
      zor: 'Zor Kelimeler',
      'sik-kelime': 'Sık Kelime Akışı',
      'zayif-tus': 'Zayıf Tuşlarım',
      hece: 'Hece & Ritim',
      hatasiz: 'Hatasız Ritim',
      dikte: 'Sesli Dikte',
      'en-sik-200': 'En Sık 200',
      'en-zor-karma': 'En Zor Karma',
      'hatali-kelimeler': 'Hatalı Kelimelerim',
    };
    const mAd: Record<string, string> = {
      imlasiz: 'İmlasız',
      'imlasiz-ozel': 'İmlasız (Özel)',
      imlali: 'İmlalı',
    };
    const gAd: Record<string, string> = {
      klasik: 'Sınav Ekranı',
      akis: 'Canlı Harf',
      satirici: 'Satır İçi',
    };
    if (elOzetYontem) elOzetYontem.textContent = yAd[calismaYontemi] ?? calismaYontemi;
    if (elOzetSure) {
      if (calismaYontemi === 'tamamla') {
        elOzetSure.textContent = 'Kronometre ↑';
      } else {
        const dk = Math.floor(sureSaniye / 60);
        const sn = String(sureSaniye % 60).padStart(2, '0');
        elOzetSure.textContent = `${dk}:${sn}`;
      }
    }
    if (elOzetMod) elOzetMod.textContent = mAd[yazimModu] ?? yazimModu;
    if (elOzetKlavye) elOzetKlavye.textContent = klavyeDuzeni === 'q' ? 'Türkçe Q' : 'Türkçe F';
    if (elOzetEkran) elOzetEkran.textContent = gAd[gorunumModu] ?? gorunumModu;
    if (elOzetEk) {
      const ekler: string[] = [];
      if (tempoDbk > 0) ekler.push(`${tempoDbk * 3} Baraj`);
      if (silmeKilitli) ekler.push('Silme Kilitli');
      if (sesAcik) ekler.push('Ses Açık');
      if (ekler.length > 0) {
        elOzetEk.textContent = ekler.join(' · ');
        elOzetEk.hidden = false;
      } else {
        elOzetEk.hidden = true;
      }
    }
  }

  function sesDurumunuUygula(acik: boolean) {
    sesAcik = acik;
    if (elSesChk) elSesChk.checked = acik;
    sesButonunuGuncelle();
    ozetCipGuncelle();
    try {
      localStorage.setItem(SES_KEY, acik ? '1' : '0');
    } catch {
      /* geç */
    }
  }

  function sesMotorunuAl(): AudioContext | null {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') void audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function salonVurusuCal(ctx: AudioContext) {
    try {
      const now = ctx.currentTime;
      const panVal = Math.random() * 1.6 - 0.8;
      const dest: AudioNode = typeof ctx.createStereoPanner === 'function'
        ? (() => {
            const p = ctx.createStereoPanner();
            p.pan.value = panVal;
            p.connect(ctx.destination);
            return p;
          })()
        : ctx.destination;

      // Çoklu aday mekanik klavye tıkırtısı (kısa bant geçişli darbe + hafif gövde sesi)
      const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.018));
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400 + Math.random() * 2100;
      filter.Q.value = 1.6;
      const noiseGain = ctx.createGain();
      const vol = 0.032 + Math.random() * 0.038;
      noiseGain.gain.setValueAtTime(vol, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(dest);
      noise.start(now);
      noise.stop(now + 0.022);

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      const f = 190 + Math.random() * 230;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.018);
      oscGain.gain.setValueAtTime(vol * 0.55, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      osc.connect(oscGain);
      oscGain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.022);
    } catch {
      /* sessiz devam */
    }
  }

  function salonSesiPlanla() {
    if (!ortamCaliyor) return;
    const ctx = sesMotorunuAl();
    if (ctx) {
      salonVurusuCal(ctx);
      if (Math.random() < 0.38) {
        window.setTimeout(() => {
          if (ortamCaliyor && audioCtx) salonVurusuCal(audioCtx);
        }, 28 + Math.random() * 42);
      }
    }
    const gecikme = 55 + Math.random() * 115;
    ortamTimerId = window.setTimeout(salonSesiPlanla, gecikme);
  }

  function salonSesiBaslat() {
    if (ortamCaliyor) return;
    ortamCaliyor = true;
    elSahne.dataset.opOrtamCaliyor = 'true';
    sesMotorunuAl();
    salonSesiPlanla();
  }

  function salonSesiDurdur() {
    ortamCaliyor = false;
    elSahne.dataset.opOrtamCaliyor = 'false';
    if (ortamTimerId !== null) {
      window.clearTimeout(ortamTimerId);
      ortamTimerId = null;
    }
  }

  function klavyeSesiCal(tur: 'normal' | 'bosluk' | 'sil') {
    if (!sesAcik) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') void audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      const basFreq = tur === 'bosluk' ? 240 : tur === 'sil' ? 310 : 520 + (Math.random() * 60 - 30);
      const sonFreq = tur === 'bosluk' ? 95 : 140;
      const sure = tur === 'bosluk' ? 0.032 : 0.022;
      osc.frequency.setValueAtTime(basFreq, now);
      osc.frequency.exponentialRampToValueAtTime(sonFreq, now + sure);
      gain.gain.setValueAtTime(tur === 'bosluk' ? 0.09 : 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + sure);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + sure);
    } catch {
      /* ses motoru yoksa sessiz devam et */
    }
  }

  function metinOnizleme(ham: string, maxKelime = 5, maxUzunluk = 44): string {
    const temiz = ham.replace(/\s+/g, ' ').trim();
    if (!temiz) return '';
    const parca = temiz.split(' ').slice(0, maxKelime).join(' ');
    return parca.length > maxUzunluk
      ? `${parca.slice(0, maxUzunluk - 1).trimEnd()}…`
      : `${parca}…`;
  }

  function metinEtiketi(o: MetinOge, idx: number, ham: string): string {
    const num = idx + 1;
    if (/^Metin\s+\d+$/i.test(o.ad.trim())) {
      const oniz = metinOnizleme(ham);
      return oniz ? `${num} - ${oniz}` : `${num} - ${o.ad}`;
    }
    return `${num} - ${o.ad}`;
  }

  const sureBicim = (sn: number): string => {
    const m = Math.floor(Math.max(0, sn) / 60);
    const s = Math.max(0, sn) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  function klavyeCiz() {
    const satirlar = klavyeDuzeni === 'f' ? KLAVYE_F : KLAVYE_Q;
    elSanalKlavye.innerHTML = '';
    for (const satir of satirlar) {
      const row = document.createElement('div');
      row.className = 'op-kb__row';
      for (const t of satir) {
        const key = document.createElement('span');
        const genisSinif =
          t.ch === ' ' ? ' op-kb__key--space' : t.genis ? ' op-kb__key--wide' : '';
        key.className = `op-kb__key op-kb__p${t.parmak}${genisSinif}`;
        key.dataset.key = t.ch;
        key.textContent =
          t.ch === ' '
            ? 'Boşluk (Başparmak)'
            : (t.label ?? t.ch.toLocaleUpperCase('tr-TR'));
        row.append(key);
      }
      elSanalKlavye.append(row);
    }
    siradakiTusuVurgula();
  }

  function siradakiTusuVurgula() {
    if (elSanalKlavye.hidden) return;
    elSanalKlavye.querySelectorAll('.is-next').forEach((e) => e.classList.remove('is-next'));
    const yazilan = elGiris.value;
    let nextChar = '';
    if (yazilan.length < hedefMetin.length) {
      // Bulunan kelimedeki bir sonraki karakter
      const parcalar = yazilan.split(/\s+/);
      const sonBosluk = /\s$/.test(yazilan);
      const kelimeIdx = sonBosluk ? parcalar.filter(Boolean).length : Math.max(0, parcalar.length - 1);
      const aktifHedef = hedefKelimeler[kelimeIdx] ?? '';
      const aktifYazilan = sonBosluk ? '' : (parcalar[parcalar.length - 1] ?? '');
      if (aktifYazilan.length < aktifHedef.length) {
        nextChar = aktifHedef[aktifYazilan.length].toLocaleLowerCase('tr-TR');
      } else if (aktifHedef) {
        nextChar = ' ';
      }
    }
    if (!nextChar) return;
    const tusEl = elSanalKlavye.querySelector<HTMLElement>(
      `.op-kb__key[data-key="${CSS.escape(nextChar)}"]`
    );
    if (tusEl) {
      tusEl.classList.add('is-next');
      const satirlar = klavyeDuzeni === 'f' ? KLAVYE_F : KLAVYE_Q;
      const tanim = satirlar.flat().find((x) => x.ch === nextChar);
      if (tanim && elParmakIpucu) {
        elParmakIpucu.textContent = `Sıradaki tuş: "${nextChar === ' ' ? 'BOŞLUK' : nextChar.toLocaleUpperCase('tr-TR')}" · Parmak: ${PARMAK_ADLARI[tanim.parmak]}`;
      }
    }
  }

  function bilgiBadgeGuncelle(mesaj?: string) {
    if (!elBilgi) return;
    if (mesaj) {
      elBilgi.textContent = mesaj;
      elBilgi.hidden = false;
      return;
    }
    if (oturumModu === 'sinav') {
      elBilgi.hidden = true;
      elBilgi.textContent = '';
      return;
    }
    const yontemMesaj: Partial<Record<CalismaYontemi, string>> = {
      tamamla: 'Metni Bitirme (Kronometre ↑)',
      blok: `Parça Odak · Blok ${aktifBlokIdx + 1} / ${Math.max(1, bloklar.length)}`,
      zor: 'Zor Kelimeler Kampı (Seçili metinden)',
      'sik-kelime': 'Sık Kelime Akışı (10FastFingers Tarzı)',
      'zayif-tus': 'Zayıf Tuşlarım (Adaptif Pratik)',
      hece: 'Hece & Digram Ritmi',
      hatasiz: 'Hatasız Ritim (Doğru tuş beklenir)',
      dikte:
        dikteAyar.tempo === 'otomatik'
          ? `Sesli Dikte · Kişiye Uyarlı (${dikteAyar.sesHizi}×)`
          : `Sesli Dikte · ${dikteAyar.tempo} DBK (${dikteAyar.sesHizi}×)`,
      'hatali-kelimeler': 'Hatalı Kelimelerim (%60+ Benzer Tekrar)',
      'en-sik-200': 'En Sık 200 Kâtiplik Kelimesi',
      'en-zor-karma': `En Zor Karma #${aktifZorNo} (300 Kelime)`,
    };
    const metin = yontemMesaj[calismaYontemi] ?? (aktifPaylasimNotu || '');
    elBilgi.textContent = metin;
    elBilgi.hidden = !metin;
  }

  function yazilanKelimeSayisiAl(): number {
    const t = elGiris.value.trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function dikteDurdur(konumSifirla = false) {
    dikteOturumNo++;
    dikteKonusuyor = false;
    if (dikteBeklemeId !== null) {
      window.clearTimeout(dikteBeklemeId);
      dikteBeklemeId = null;
    }
    if (konumSifirla) {
      dikteOkunanIdx = 0;
      dikteSonParcaBaslangic = 0;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ses motoru yoksa geç */
    }
  }

  function dikteSonrakiParcaOku(baslangicIdx?: number) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      bilgiBadgeGuncelle('Tarayıcı sesli okuma desteklemiyor');
      return;
    }
    if (!hedefKelimeler.length) return;
    if (dikteBeklemeId !== null) {
      window.clearTimeout(dikteBeklemeId);
      dikteBeklemeId = null;
    }
    const hedefBaslangic = baslangicIdx !== undefined ? Math.max(0, baslangicIdx) : dikteOkunanIdx;
    if (hedefBaslangic >= hedefKelimeler.length) return;

    const canliDks = durum === 'calisiyor' ? canliMetrikleriGuncelle().dks : 0;
    const tempo = hesaplaDikteTempo(dikteAyar, canliDks);
    const parca = dikteSonrakiParca(hedefKelimeler, hedefBaslangic, tempo.hedefDbk);
    if (!parca.metin) return;

    dikteOturumNo++;
    const gecerliOturum = dikteOturumNo;
    dikteSonParcaBaslangic = hedefBaslangic;
    dikteOkunanIdx = parca.sonrakiIdx;
    dikteKonusuyor = true;

    try {
      window.speechSynthesis.cancel();
    } catch {
      /* geç */
    }
    const utt = new SpeechSynthesisUtterance(parca.metin);
    utt.lang = 'tr-TR';
    utt.rate = tempo.sesHizi;
    utt.onend = () => {
      if (gecerliOturum !== dikteOturumNo) return;
      dikteKonusuyor = false;
      if (durum !== 'calisiyor' || calismaYontemi !== 'dikte' || oturumModu === 'sinav') return;
      if (dikteOkunanIdx >= hedefKelimeler.length) {
        bilgiBadgeGuncelle('Sesli Dikte · Tüm metin okundu');
        return;
      }
      if (dikteAyar.tempo === 'otomatik') {
        if (dikteIlerleyebilirMi(yazilanKelimeSayisiAl(), dikteOkunanIdx, 'otomatik')) {
          dikteBeklemeId = window.setTimeout(() => dikteSonrakiParcaOku(), 250);
        } else {
          bilgiBadgeGuncelle('Sesli Dikte · Sizi bekliyor (yazdıkça devam eder)');
        }
      } else if (dikteIlerleyebilirMi(yazilanKelimeSayisiAl(), dikteOkunanIdx, dikteAyar.tempo)) {
        const guncelDks = canliMetrikleriGuncelle().dks;
        const bek = hesaplaDikteTempo(dikteAyar, guncelDks).parcaArasiMs(parca.kelimeAdedi);
        dikteBeklemeId = window.setTimeout(() => dikteSonrakiParcaOku(), bek);
      } else {
        bilgiBadgeGuncelle(`Sesli Dikte · ${dikteAyar.tempo} DBK (yetişmeniz bekleniyor)`);
      }
    };
    utt.onerror = () => {
      if (gecerliOturum !== dikteOturumNo) return;
      dikteKonusuyor = false;
    };
    bilgiBadgeGuncelle(
      dikteAyar.tempo === 'otomatik'
        ? `Sesli Dikte · Kişiye Uyarlı (${tempo.hedefDbk} DBK)`
        : `Sesli Dikte · ${dikteAyar.tempo} DBK (${tempo.sesHizi}×)`
    );
    window.speechSynthesis.speak(utt);
  }

  function dikteIlerlemeyiKontrolEt() {
    if (calismaYontemi !== 'dikte' || oturumModu === 'sinav' || durum !== 'calisiyor') return;
    if (dikteKonusuyor || dikteBeklemeId !== null || dikteOkunanIdx >= hedefKelimeler.length) return;
    if (dikteIlerleyebilirMi(yazilanKelimeSayisiAl(), dikteOkunanIdx, dikteAyar.tempo)) {
      dikteSonrakiParcaOku();
    }
  }

  function dikteBaslat(metinIcerik?: string) {
    if (metinIcerik !== undefined) {
      const okunacak = metinIcerik.trim();
      if (!okunacak) return;
      const geciciKelimeler = okunacak.split(/\s+/).slice(0, 6).join(' ');
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        dikteDurdur(false);
        const utt = new SpeechSynthesisUtterance(geciciKelimeler);
        utt.lang = 'tr-TR';
        utt.rate = dikteAyar.sesHizi;
        window.speechSynthesis.speak(utt);
      }
      return;
    }
    const mevcutKelime = yazilanKelimeSayisiAl();
    const baslangic = Math.max(mevcutKelime, dikteSonParcaBaslangic);
    dikteSonrakiParcaOku(baslangic < hedefKelimeler.length ? baslangic : mevcutKelime);
  }

  function arsivKelimeSozluguAl(): string[] {
    if (!veri) return [];
    const parca = veri.metinler.slice(0, 60).join(' ');
    return [
      ...new Set(
        parca
          .toLocaleLowerCase('tr-TR')
          .replace(/[^a-zçğıöşü\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 3)
      ),
    ];
  }

  function hataliPaneliGuncelle(depo: HataliKelimeDepo = hataliKelimeDepoOku(localStorage)) {
    const aktifler = Object.values(depo.aktif).sort(
      (a, b) => b.hataSayisi - a.hataSayisi || a.tekrarDogru - b.tekrarDogru
    );
    const yontemBtn = elYontemBtns.find((b) => b.dataset.opYontem === 'hatali-kelimeler');
    if (yontemBtn) {
      yontemBtn.hidden = aktifler.length === 0;
      yontemBtn.textContent = aktifler.length
        ? `Hatalı Kelimelerim (${aktifler.length})`
        : 'Hatalı Kelimelerim';
    }
    if (!elHataliPanel || !elHataliListe) return;
    if (!aktifler.length && !depo.ustalasilanlar.length) {
      elHataliPanel.hidden = true;
      return;
    }
    elHataliPanel.hidden = false;
    if (elHataliCalis) elHataliCalis.hidden = aktifler.length === 0;
    if (elHataliOzet) {
      elHataliOzet.textContent = aktifler.length
        ? `${aktifler.length} aktif hatalı kelimeniz ve %60+ benzer Türkçe komşuları çalışma için hazır. Tekrarlarda %95 üzeri (en az 5 tekrar) başarıya ulaşan kelimeler otomatik olarak çıkarılır.`
        : 'Tüm hatalı kelimelerinizde %95 üzeri başarıya ulaşıp ustalaştınız!';
    }
    const sozluk = arsivKelimeSozluguAl();
    const kartlarHtml = aktifler.length
      ? `<div class="op-hk-grid">${aktifler
          .slice(0, 12)
          .map((k) => {
            const oran =
              k.tekrarToplam > 0 ? Math.round((k.tekrarDogru / k.tekrarToplam) * 100) : 0;
            const benzer = benzerKelimeleriBul(k.kelime, sozluk, 0.6, 5);
            return `<div class="op-hk-kart">
              <div class="op-hk-kart__ust">
                <strong>${k.kelime}</strong>
                <span class="op-hk-oran">${k.hataSayisi} hata · Tekrar: ${k.tekrarDogru}/${k.tekrarToplam} (%${oran})</span>
              </div>
              <div class="op-hk-benzer">Benzer (≥%60): ${benzer.length ? benzer.join(', ') : 'ekleniyor'}</div>
            </div>`;
          })
          .join('')}</div>`
      : '';
    const ustaHtml = depo.ustalasilanlar.length
      ? `<div class="op-hk-usta"><strong>✓ %95+ Başarıyla Çıkarılanlar (${depo.ustalasilanlar.length}):</strong> ${depo.ustalasilanlar
          .slice(0, 12)
          .map((u) => `${u.kelime} (%${u.oran})`)
          .join(', ')}</div>`
      : '';
    elHataliListe.innerHTML = kartlarHtml + ustaHtml;
  }

  function metniYukle() {
    let ham = '';
    let bilgi = '';
    if (ozelHamMetin !== null) {
      ham = ozelHamMetin;
      bilgi = `${ozelBaslik} · ${ham.split(/\s+/).filter(Boolean).length} kelime`;
    } else if (veri) {
      const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
      if (!grup) return;
      aktifGrupId = grup.id;
      const oge = grup.ogeler[aktifMetinIdx] ?? grup.ogeler[0];
      if (!oge) return;
      ham = veri.metinler[oge.t] ?? '';
      bilgi = `${grup.baslik} · ${metinEtiketi(oge, aktifMetinIdx, ham)} (${oge.k} kelime)`;
    }
    tamKaynakMetin = metinHazirla(ham, yazimModu);
    bloklar = bloklaraBol(tamKaynakMetin, 15);
    aktifBlokIdx = 0;
    blokGecmisiYazilan = [];

    if (oturumModu !== 'sinav' && calismaYontemi === 'hatali-kelimeler') {
      const depo = hataliKelimeDepoOku(localStorage);
      const uretilen = hataliKelimeCalismasiUret(
        Object.values(depo.aktif),
        arsivKelimeSozluguAl(),
        90
      );
      if (uretilen.metin) {
        hedefMetin = uretilen.metin;
        bilgi = `Hatalı Kelime Hafızası (${Object.keys(depo.aktif).length} kelime + %60+ benzerleri)`;
      } else {
        hedefMetin = tamKaynakMetin;
      }
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'en-sik-200') {
      const havuz200 = zorlukVerisi?.enSik200.map((x) => x.kelime) ?? [];
      hedefMetin = enSik200AkisiUret(havuz200, 200);
      bilgi = 'En Sık 200 Resmî Kâtiplik Kelimesi';
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'en-zor-karma') {
      const liste = zorlukVerisi?.enZorKarmaMetinler ?? [];
      const secilenKarma = liste[Math.max(0, Math.min(liste.length - 1, aktifZorNo - 1))];
      if (secilenKarma) {
        hedefMetin = metinHazirla(secilenKarma.metin, yazimModu);
        bilgi = `${secilenKarma.baslik} (Zorluk: ${secilenKarma.puan})`;
      } else {
        hedefMetin = zorKelimelerCikar(tamKaynakMetin, 120);
      }
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'blok' && bloklar.length > 0) {
      hedefMetin = bloklar[0];
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'zor') {
      hedefMetin = zorKelimelerCikar(tamKaynakMetin, 90);
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'sik-kelime') {
      hedefMetin = sikKelimeAkisiUret(tamKaynakMetin, 120);
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'zayif-tus') {
      hedefMetin = zayifTusCalismasiUret(tamKaynakMetin, zayifTuslariOku(), 100);
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'hece') {
      hedefMetin = heceRitmiUret(tamKaynakMetin, 120);
    } else {
      hedefMetin = tamKaynakMetin;
    }
    hedefKelimeler = hedefMetin ? hedefMetin.split(/\s+/) : [];
    elKaynakBilgi.textContent = bilgi;
    sifirla(false);
    bilgiBadgeGuncelle();
    paylasimKutusuGuncelle(kullaniciAyarDegistirdi);
    void metinSayaciniGuncelle();
  }

  function aktifMetinKimligi(): string {
    return ozelHamMetin !== null ? 'ozel-calisma:1' : `${aktifGrupId}:${aktifMetinIdx + 1}`;
  }

  function istanbulBugun(): string {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function yerelIstatistikOku(): YerelMetinKaydi[] {
    try {
      return JSON.parse(localStorage.getItem(STATS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function yerelOzetHesapla(metinId: string): MetinIstatistikOzeti {
    const kayitlar = yerelIstatistikOku().filter((k) => k.metinId === metinId);
    const bugunStr = istanbulBugun();
    const bugunDate = new Date(bugunStr + 'T00:00:00');
    const haftaGunu = (bugunDate.getDay() + 6) % 7; // Pazartesi = 0
    const haftaBasi = new Date(bugunDate);
    haftaBasi.setDate(bugunDate.getDate() - haftaGunu);
    const haftaStr = haftaBasi.toISOString().slice(0, 10);
    const ayStr = bugunStr.slice(0, 8) + '01';
    const yilStr = bugunStr.slice(0, 5) + '01-01';

    let bugun = 0, buHafta = 0, buAy = 0, buYil = 0, basarili = 0, hataTop = 0, netTop = 0;
    for (const k of kayitlar) {
      if (k.gun === bugunStr) bugun++;
      if (k.gun >= haftaStr) buHafta++;
      if (k.gun >= ayStr) buAy++;
      if (k.gun >= yilStr) buYil++;
      if (k.basarili) basarili++;
      hataTop += k.hataOrani;
      netTop += k.net;
    }
    const toplam = kayitlar.length;
    return {
      metinId,
      bugun,
      buHafta,
      buAy,
      buYil,
      toplam,
      ortalamaHataOrani: toplam ? Number((hataTop / toplam).toFixed(2)) : 0,
      ortalamaNet: toplam ? Number((netTop / toplam).toFixed(1)) : 0,
      basariOrani: toplam ? Number(((basarili / toplam) * 100).toFixed(1)) : 0,
    };
  }

  function metinZorlukPuani(metin: string): number {
    const kelimeler = metin.trim().split(/\s+/).filter(Boolean);
    if (!kelimeler.length) return 0;
    const ortUzunluk = kelimeler.reduce((a, w) => a + w.length, 0) / kelimeler.length;
    const zorHarf = (metin.match(/[ğçşöüjfĞÇŞÖÜJF]/g) ?? []).length / Math.max(metin.length, 1);
    const uzunKelimeOrani = kelimeler.filter((w) => w.length >= 10).length / kelimeler.length;
    return Number((ortUzunluk * 6 + zorHarf * 120 + uzunKelimeOrani * 60).toFixed(1));
  }

  function metinAdiniBul(metinId: string): { grupId: string; idx: number; ad: string; grupAd: string } | null {
    if (!veri) return null;
    const [gid, numStr] = metinId.split(':');
    const idx = Math.max(0, (Number(numStr) || 1) - 1);
    const grup = veri.gruplar.find((g) => g.id === gid);
    const oge = grup?.ogeler[idx];
    if (!grup || !oge) return null;
    const ham = veri.metinler[oge.t] ?? '';
    return { grupId: gid, idx, ad: metinEtiketi(oge, idx, ham), grupAd: grup.baslik };
  }

  let uzakZorMetinler: MetinIstatistikOzeti[] = [];

  async function metinSayaciniGuncelle() {
    if (!elMetinSayac) return;
    const mid = aktifMetinKimligi();
    const etiket = ozelHamMetin !== null ? 'Özel çalışma' : 'Bu metin';
    const yerel = yerelOzetHesapla(mid);
    const yaz = (o: MetinIstatistikOzeti) => {
      elMetinSayac.textContent = `${etiket} · Bugün: ${o.bugun} · Hafta: ${o.buHafta} · Ay: ${o.buAy} · Yıl: ${o.buYil} · Toplam: ${o.toplam}`;
    };
    yaz(yerel);
    try {
      const r = await fetch(`${KLAVYE_API}?metinId=${encodeURIComponent(mid)}`, {
        signal: AbortSignal.timeout(4000),
      });
      if (r.ok) {
        const data = await r.json();
        if (data?.secili && data.secili.toplam >= yerel.toplam) {
          yaz(data.secili);
        }
        if (Array.isArray(data?.enZorMetinler)) {
          uzakZorMetinler = data.enZorMetinler;
          enZorMetinleriCiz();
        }
        void platformSayacYenile();
      }
    } catch {
      /* yerel istatistik gösterilmeye devam eder */
    }
  }

  function yeniKaydiSaklaVeGonder(istekId: string, mid: string, hataOrani: number, net: number, basarili: boolean) {
    const kayitlar = yerelIstatistikOku();
    kayitlar.push({ id: istekId, gun: istanbulBugun(), metinId: mid, hataOrani, net, basarili });
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(kayitlar.slice(-500)));
    } catch {
      /* depolama doluysa geç */
    }
    void metinSayaciniGuncelle();
    enZorMetinleriCiz();
    return fetch(KLAVYE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ istekId, metinId: mid, hataOrani, net, basarili }),
      signal: AbortSignal.timeout(4000),
    })
      .then(async (r) => {
        if (!r.ok) return;
        const data = await r.json();
        if (Array.isArray(data?.enZorMetinler)) {
          uzakZorMetinler = data.enZorMetinler;
          enZorMetinleriCiz();
        }
        void platformSayacYenile();
      })
      .catch(() => {
        /* çevrimdışıysa yerel veri yeterlidir */
      });
  }

  async function metinBaslangicSayaciKaydet() {
    if (oturumSayildi) return;
    oturumSayildi = true;
    const mid = aktifMetinKimligi();
    if (!mid) return;
    aktifOturumIstekId = yeniIstekId();
    await yeniKaydiSaklaVeGonder(aktifOturumIstekId, mid, 0, 0, false);
  }

  async function metinIstatistikKaydet(sonuc: DegerlendirmeSonucu) {
    const mid = aktifMetinKimligi();
    if (!mid) return;
    if (oturumSayildi) {
      const kayitlar = yerelIstatistikOku();
      const idx = aktifOturumIstekId ? kayitlar.findIndex((k) => k.id === aktifOturumIstekId) : -1;
      if (idx >= 0) {
        kayitlar[idx] = {
          ...kayitlar[idx],
          hataOrani: sonuc.hataOrani,
          net: sonuc.netKelime,
          basarili: sonuc.basarili,
        };
        try {
          localStorage.setItem(STATS_KEY, JSON.stringify(kayitlar.slice(-500)));
        } catch {
          /* depolama doluysa geç */
        }
      }
      enZorMetinleriCiz();
      void platformSayacYenile();
      return;
    }

    oturumSayildi = true;
    aktifOturumIstekId = yeniIstekId();
    await yeniKaydiSaklaVeGonder(aktifOturumIstekId, mid, sonuc.hataOrani, sonuc.netKelime, sonuc.basarili);
  }

  function enZorMetinleriCiz() {
    if (!elZorListe || !veri) return;
    // Uzak API verisi + yerel veriyi birleştir
    const yerelIds = [...new Set(yerelIstatistikOku().map((k) => k.metinId))];
    const birlesik = new Map<string, MetinIstatistikOzeti>();
    for (const u of uzakZorMetinler) birlesik.set(u.metinId, u);
    for (const mid of yerelIds) {
      const y = yerelOzetHesapla(mid);
      const mevcut = birlesik.get(mid);
      if (!mevcut || y.toplam > mevcut.toplam) birlesik.set(mid, y);
    }

    let satirlar: {
      metinId: string;
      grupAd: string;
      ad: string;
      bugun: number;
      buHafta: number;
      buAy: number;
      buYil: number;
      toplam: number;
      zorlukEtiket: string;
    }[] = [];

    const gercekVeri = [...birlesik.values()]
      .filter((x) => x.toplam > 0)
      .sort((a, b) => b.ortalamaHataOrani - a.ortalamaHataOrani || a.basariOrani - b.basariOrani);

    if (gercekVeri.length > 0) {
      for (const s of gercekVeri.slice(0, 10)) {
        const info = metinAdiniBul(s.metinId);
        if (!info) continue;
        satirlar.push({
          metinId: s.metinId,
          grupAd: info.grupAd,
          ad: info.ad,
          bugun: s.bugun,
          buHafta: s.buHafta,
          buAy: s.buAy,
          buYil: s.buYil,
          toplam: s.toplam,
          zorlukEtiket: `%${s.ortalamaHataOrani} ort. hata · ${s.ortalamaNet} net`,
        });
      }
    } else {
      // Henüz yazım verisi yoksa dilsel zorluk puanına göre (uzun kelime + zor Türkçe harfler) en zor 10 resmî metin
      const adaylar: { metinId: string; grupAd: string; ad: string; puan: number }[] = [];
      for (const g of veri.gruplar) {
        if (g.id === 'daktilografi') continue;
        g.ogeler.forEach((o, i) => {
          const txt = veri!.metinler[o.t] ?? '';
          adaylar.push({
            metinId: `${g.id}:${i + 1}`,
            grupAd: g.baslik,
            ad: o.ad,
            puan: metinZorlukPuani(txt),
          });
        });
      }
      const gorulenMetin = new Set<string>();
      adaylar.sort((a, b) => b.puan - a.puan);
      for (const a of adaylar) {
        const key = a.ad + a.puan;
        if (gorulenMetin.has(key)) continue;
        gorulenMetin.add(key);
        satirlar.push({
          metinId: a.metinId,
          grupAd: a.grupAd,
          ad: a.ad,
          bugun: 0,
          buHafta: 0,
          buAy: 0,
          buYil: 0,
          toplam: 0,
          zorlukEtiket: `Zorluk endeksi: ${a.puan}`,
        });
        if (satirlar.length >= 10) break;
      }
    }

    elZorListe.innerHTML = `
      <div class="op-tablo-kap">
        <table class="grid op-tablo">
          <thead><tr><th>Metin</th><th>Zorluk / Hata Oranı</th><th>Bugün</th><th>Hafta</th><th>Ay</th><th>Yıl</th><th></th></tr></thead>
          <tbody>
            ${satirlar
              .map(
                (r) => `<tr>
              <td><strong>${r.ad}</strong><br/><small style="color:var(--color-muted)">${r.grupAd}</small></td>
              <td>${r.zorlukEtiket}</td>
              <td class="num">${r.bugun}</td>
              <td class="num">${r.buHafta}</td>
              <td class="num">${r.buAy}</td>
              <td class="num">${r.buYil}</td>
              <td><button type="button" class="btn btn--quiet op-zor-btn" data-op-zor-sec="${r.metinId}">Çalış →</button></td>
            </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;

    elZorListe.querySelectorAll<HTMLButtonElement>('[data-op-zor-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const info = metinAdiniBul(btn.dataset.opZorSec || '');
        if (!info) return;
        ozelHamMetin = null;
        aktifGrupId = info.grupId;
        aktifMetinIdx = info.idx;
        elGrup.value = aktifGrupId;
        metinListesiniDoldur();
        elMetin.value = String(aktifMetinIdx);
        metniYukle();
        root?.querySelector('[data-op-sahne]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        elGiris.focus();
      });
    });
  }

  function metinListesiniDoldur() {
    if (!veri) return;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup) return;
    elMetin.innerHTML = '';
    grup.ogeler.forEach((o, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const ham = veri!.metinler[o.t] ?? '';
      opt.textContent = `${metinEtiketi(o, i, ham)} (${o.k} kelime)`;
      elMetin.append(opt);
    });
    if (aktifMetinIdx >= grup.ogeler.length) aktifMetinIdx = 0;
    elMetin.value = String(aktifMetinIdx);
  }

  function aktifGecenSnAl(): number {
    if (calismaYontemi === 'tamamla') {
      const anlikMs = durum === 'calisiyor' ? gecenMs + (performance.now() - baslangicZamani) : gecenMs;
      return Math.max(1, Math.round(anlikMs / 1000));
    }
    return Math.max(1, sureSaniye - kalanSaniye);
  }

  function hedefEkraniCiz() {
    const yazilan = elGiris.value;
    const sinavModu = oturumModu === 'sinav';
    const hataGoster = !sinavModu && elHataGosterChk.checked;
    const sonBosluk = /\s$/.test(yazilan);
    const tokens = yazilan.trim() ? yazilan.trim().split(/\s+/) : [];
    const aktifIdx = sonBosluk ? tokens.length : Math.max(0, tokens.length - 1);
    const aktifYazilan = sonBosluk ? '' : (tokens[tokens.length - 1] ?? '');
    const gecenAnMs = durum === 'calisiyor' ? gecenMs + (performance.now() - baslangicZamani) : gecenMs;
    const tempoIdx =
      !sinavModu && tempoDbk > 0 && durum === 'calisiyor'
        ? tempoHedefKelimeIdx(gecenAnMs, tempoDbk, hedefKelimeler.length)
        : -1;
    const harfVurgula = !sinavModu && (gorunumModu === 'akis' || gorunumModu === 'satirici');

    const frag = document.createDocumentFragment();
    hedefKelimeler.forEach((w, idx) => {
      const span = document.createElement('span');
      span.className = 'op-w';
      if (idx === tempoIdx) span.classList.add('op-w--tempo');
      if (sinavModu) {
        if (idx === aktifIdx) span.dataset.opCur = '1';
        span.textContent = w;
      } else if (idx < aktifIdx) {
        const u = tokens[idx] ?? '';
        if (hataGoster) {
          span.classList.add(u === w ? 'op-w--ok' : 'op-w--err');
        } else {
          span.classList.add('op-w--done');
        }
        span.textContent = w;
      } else if (idx === aktifIdx) {
        span.classList.add('op-w--cur');
        if (harfVurgula) {
          for (let ci = 0; ci < w.length; ci++) {
            const chSpan = document.createElement('span');
            chSpan.textContent = w[ci];
            if (ci < aktifYazilan.length) {
              chSpan.className = hataGoster
                ? (aktifYazilan[ci] === w[ci] ? 'op-ch--ok' : 'op-ch--err')
                : 'op-ch--ok';
            } else if (ci === aktifYazilan.length && gorunumModu === 'satirici') {
              chSpan.className = 'op-ch--cur';
            }
            span.append(chSpan);
          }
        } else {
          span.textContent = w;
        }
      } else {
        span.textContent = w;
      }
      frag.append(span, document.createTextNode(' '));
    });
    elMetinAlani.replaceChildren(frag);

    // Aktif kelimeyi görünür alanda tut (Sınav modunda M5 #sg4 kaydırma kuralı uygulanır)
    if (!sinavModu) {
      const cur = elMetinAlani.querySelector<HTMLElement>('.op-w--cur');
      if (cur) {
        const top = cur.offsetTop - elMetinAlani.offsetTop;
        elMetinAlani.scrollTop = Math.max(0, top - elMetinAlani.clientHeight * 0.32);
      }
    } else if (sinavKaydirmaModu !== 'yok') {
      const cur = elMetinAlani.querySelector<HTMLElement>('[data-op-cur="1"]');
      if (cur) {
        const top = cur.offsetTop - elMetinAlani.offsetTop;
        const viewTop = elMetinAlani.scrollTop;
        const viewH = elMetinAlani.clientHeight;
        if (sinavKaydirmaModu === 'minimum') {
          if (top + cur.offsetHeight > viewTop + viewH - 14) {
            elMetinAlani.scrollTop = top + cur.offsetHeight - viewH + 14;
          } else if (top < viewTop) {
            elMetinAlani.scrollTop = Math.max(0, top - 12);
          }
        } else if (top > viewTop + viewH * 0.78 || top < viewTop) {
          elMetinAlani.scrollTop = Math.max(0, top - viewH * 0.22);
        }
      }
    }
  }

  function tamYazilanMetniAl(): string {
    if (calismaYontemi === 'blok' && blokGecmisiYazilan.length > 0) {
      const sonParca = elGiris.value.trim();
      return [...blokGecmisiYazilan, ...(sonParca ? [sonParca] : [])].join(' ');
    }
    return elGiris.value;
  }

  function tamHedefMetniAl(): string {
    return calismaYontemi === 'blok' && tamKaynakMetin ? tamKaynakMetin : hedefMetin;
  }

  function canliMetrikleriGuncelle() {
    const gecenSn = aktifGecenSnAl();
    const deger = sinavDegerlendir(tamHedefMetniAl(), tamYazilanMetniAl(), gecenSn, calismaYontemi === 'tamamla' ? gecenSn : sureSaniye);
    if (oturumModu !== 'sinav' || durum === 'bitti') {
      elCanliDogru.textContent = String(deger.dogruKelime);
      elCanliYanlis.textContent = String(deger.hataliKelime);
      elCanliNet.textContent = String(deger.netKelime);
      barajGuncelle(deger.netKelime);
      elCanliDks.textContent = String(deger.dks);
      elCanliVurus.textContent = String(deger.toplamVurus);
      elCanliDogruluk.textContent = `%${deger.dogrulukYuzdesi}`;
    }
    return deger;
  }

  function sureGorunumunuGuncelle(gosterSn: number) {
    if (oturumModu === 'sinav') {
      if (elSureEtiket) elSureEtiket.textContent = 'Süre:';
      elSureGoster.textContent = String(gosterSn);
      return;
    }
    if (elSureEtiket) {
      elSureEtiket.textContent = calismaYontemi === 'tamamla' ? 'Geçen Süre' : 'Kalan Süre';
    }
    elSureGoster.textContent =
      calismaYontemi === 'tamamla' ? `${sureBicim(gosterSn)} ↑` : sureBicim(gosterSn);
  }

  function zamaniGuncelle() {
    const simdi = performance.now();
    const toplamGecenMs = gecenMs + (simdi - baslangicZamani);
    const toplamGecenSn = Math.floor(toplamGecenMs / 1000);

    if (calismaYontemi === 'tamamla' && oturumModu !== 'sinav') {
      kalanSaniye = toplamGecenSn;
      sureGorunumunuGuncelle(toplamGecenSn);
      elSureGoster.classList.remove('is-urgent');
      const yazilanAdet = elGiris.value.trim() ? elGiris.value.trim().split(/\s+/).length : 0;
      const oran = hedefKelimeler.length > 0 ? Math.min(100, (yazilanAdet / hedefKelimeler.length) * 100) : 0;
      elIlerleme.style.width = `${oran}%`;
    } else {
      kalanSaniye = Math.max(0, sureSaniye - toplamGecenSn);
      sureGorunumunuGuncelle(kalanSaniye);
      elSureGoster.classList.toggle('is-urgent', kalanSaniye <= 15 && kalanSaniye > 0);
      const oran = sureSaniye > 0 ? Math.min(100, (toplamGecenSn / sureSaniye) * 100) : 0;
      elIlerleme.style.width = `${oran}%`;
    }

    if (tempoDbk > 0 && oturumModu !== 'sinav') {
      hedefEkraniCiz();
    }

    if (toplamGecenSn >= sonHizKayitSn + 5 || (calismaYontemi !== 'tamamla' && toplamGecenSn === sureSaniye)) {
      sonHizKayitSn = toplamGecenSn;
      const d = canliMetrikleriGuncelle();
      const hamDbk = Math.round((d.toplamYazilan / Math.max(1, toplamGecenSn)) * 60);
      const yeniHata = Math.max(0, d.hataliKelime - sonOrnekHatali);
      sonOrnekHatali = d.hataliKelime;
      hizGecmisi.push({ sn: toplamGecenSn, netDbk: d.dks, hamDbk, hata: yeniHata });
    }

    if (calismaYontemi !== 'tamamla' && kalanSaniye <= 0) {
      sinaviBitir();
    }
  }

  function calismayiBaslat() {
    if (durum === 'calisiyor') return;
    const duraklatmadanDonus = durum === 'duraklatildi';
    if (durum === 'bitti') sifirla(false);
    durum = 'calisiyor';
    baslangicZamani = performance.now();
    if (duraklatmadanDonus) sonVurusZamani = 0;
    elGiris.disabled = false;
    elGiris.focus();
    elBaslat.disabled = true;
    elDuraklat.disabled = false;
    elBitir.disabled = false;
    elDuraklat.textContent = 'Duraklat';
    if (oturumModu === 'sinav' && sinavOrtamSes) {
      salonSesiBaslat();
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'dikte') {
      dikteBaslat();
    }
    if (!oturumSayildi) {
      void metinBaslangicSayaciKaydet();
    }
    if (zamanlayici) window.clearInterval(zamanlayici);
    zamanlayici = window.setInterval(zamaniGuncelle, 250);
  }

  function geriSayimlaBaslat(zorla = false) {
    if (durum === 'calisiyor' || durum === 'gerisayim') return;
    if (durum === 'bitti') sifirla(false);
    if (!zorla && oturumModu !== 'sinav' && !elGeriSayimChk.checked) {
      calismayiBaslat();
      return;
    }
    durum = 'gerisayim';
    elGiris.disabled = true;
    elBaslat.disabled = true;
    if (elGeriSayimMesaj) {
      elGeriSayimMesaj.textContent =
        oturumModu === 'sinav' ? 'UYGULAMA BAŞLIYOR' : 'Sınav başlıyor, ellerinizi temel sıraya yerleştirin';
    }
    let kalan = 5;
    elGeriSayimRakam.textContent = String(kalan);
    elGeriSayimPerde.hidden = false;
    if (geriSayimId) window.clearInterval(geriSayimId);
    geriSayimId = window.setInterval(() => {
      kalan--;
      if (kalan > 0) {
        elGeriSayimRakam.textContent = String(kalan);
      } else {
        if (geriSayimId) window.clearInterval(geriSayimId);
        geriSayimId = null;
        elGeriSayimPerde.hidden = true;
        calismayiBaslat();
      }
    }, 1000);
  }

  function duraklatVeyaDevam() {
    if (durum === 'calisiyor') {
      gecenMs += performance.now() - baslangicZamani;
      if (zamanlayici) window.clearInterval(zamanlayici);
      zamanlayici = null;
      salonSesiDurdur();
      dikteDurdur();
      durum = 'duraklatildi';
      sonVurusZamani = 0;
      elGiris.disabled = true;
      elDuraklat.textContent = 'Devam et';
    } else if (durum === 'duraklatildi') {
      calismayiBaslat();
    }
  }

  function sifirla(odakla = true) {
    if (zamanlayici) window.clearInterval(zamanlayici);
    if (geriSayimId) window.clearInterval(geriSayimId);
    zamanlayici = null;
    geriSayimId = null;
    salonSesiDurdur();
    dikteDurdur(true);
    elGeriSayimPerde.hidden = true;
    durum = 'hazir';
    kalanSaniye = calismaYontemi === 'tamamla' ? 0 : sureSaniye;
    gecenMs = 0;
    blokGecmisiYazilan = [];
    if (calismaYontemi === 'blok' && bloklar.length > 0 && oturumModu !== 'sinav') {
      aktifBlokIdx = 0;
      hedefMetin = bloklar[0];
      hedefKelimeler = hedefMetin.split(/\s+/);
    }
    beklenenOncekiDeger = '';
    hizGecmisi = [];
    sonHizKayitSn = 0;
    sonOrnekHatali = 0;
    tusVuruslari = [];
    sonVurusZamani = 0;
    sonSonuc = null;
    oturumSayildi = false;
    aktifOturumIstekId = null;
    elGiris.value = '';
    elGiris.disabled = false;
    sureGorunumunuGuncelle(calismaYontemi === 'tamamla' && oturumModu !== 'sinav' ? 0 : sureSaniye);
    elSureGoster.classList.remove('is-urgent');
    elIlerleme.style.width = '0%';
    elCanliDogru.textContent = '0';
    elCanliYanlis.textContent = '0';
    elCanliNet.textContent = '0';
    barajGuncelle(0);
    elCanliDks.textContent = '0';
    elCanliVurus.textContent = '0';
    elCanliDogruluk.textContent = '%100';
    elBaslat.disabled = false;
    elDuraklat.disabled = true;
    elBitir.disabled = true;
    elDuraklat.textContent = 'Duraklat';
    elSonuc.hidden = true;
    hedefEkraniCiz();
    siradakiTusuVurgula();
    if (odakla) elGiris.focus();
  }

  function svgHizGrafigi(hamNoktalar: ZamanOrnegi[]): string {
    if (!hamNoktalar.length) return '';
    const noktalar =
      hamNoktalar[0].sn > 0
        ? [{ sn: 0, netDbk: 0, hamDbk: 0, hata: 0 }, ...hamNoktalar]
        : hamNoktalar;
    if (noktalar.length < 2) return '';

    const w = 680;
    const h = 180;
    const padL = 38;
    const padR = 20;
    const padT = 18;
    const padB = 28;
    const maxSn = Math.max(...noktalar.map((n) => n.sn), 5);
    const maxDbk = Math.max(...noktalar.map((n) => Math.max(n.netDbk, n.hamDbk)), 50);
    const yMax = Math.ceil(maxDbk / 25) * 25;

    const xPos = (sn: number) => padL + (sn / maxSn) * (w - padL - padR);
    const yPos = (dbk: number) => h - padB - (dbk / yMax) * (h - padT - padB);

    const netCoords = noktalar.map((n) => `${xPos(n.sn).toFixed(1)},${yPos(n.netDbk).toFixed(1)}`);
    const hamCoords = noktalar.map((n) => `${xPos(n.sn).toFixed(1)},${yPos(n.hamDbk).toFixed(1)}`);

    const yatayCizgiler = [0, 0.5, 1]
      .map((oran) => {
        const val = Math.round(yMax * oran);
        const y = yPos(val).toFixed(1);
        return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--color-rule)" stroke-dasharray="${oran === 0 ? '' : '3 3'}" />
          <text x="${padL - 6}" y="${Number(y) + 4}" text-anchor="end" font-size="10" fill="var(--color-muted)">${val}</text>`;
      })
      .join('');

    const dikeyAdim = maxSn <= 30 ? 5 : maxSn <= 90 ? 15 : 30;
    const xEtiketler: string[] = [];
    for (let sn = dikeyAdim; sn <= maxSn; sn += dikeyAdim) {
      const x = xPos(sn).toFixed(1);
      xEtiketler.push(
        `<text x="${x}" y="${h - 8}" text-anchor="middle" font-size="10" fill="var(--color-muted)">${sn} sn</text>`
      );
    }

    const noktalarSvg = noktalar
      .filter((n) => n.sn > 0)
      .map((n) => {
        const x = xPos(n.sn).toFixed(1);
        const yNet = yPos(n.netDbk).toFixed(1);
        const ipucu = `${n.sn}. sn · Net: ${n.netDbk} DBK · Ham: ${n.hamDbk} DBK${n.hata > 0 ? ` · ${n.hata} yeni hata` : ''}`;
        const hataIsaret =
          n.hata > 0
            ? `<text x="${x}" y="${Math.max(padT + 10, Number(yNet) - 9).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#dc2626"><title>${ipucu}</title>×</text>`
            : '';
        return `${hataIsaret}<circle cx="${x}" cy="${yNet}" r="3.5" fill="var(--color-accent)"><title>${ipucu}</title></circle>`;
      })
      .join('');

    return `<svg class="op-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Hız ve hatalar grafiği">
      ${yatayCizgiler}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="var(--color-rule)" />
      <polyline fill="none" stroke="var(--color-muted)" stroke-width="1.8" stroke-dasharray="4 3" points="${hamCoords.join(' ')}" />
      <polyline fill="none" stroke="var(--color-accent)" stroke-width="2.5" points="${netCoords.join(' ')}" />
      ${noktalarSvg}
      ${xEtiketler.join('')}
    </svg>`;
  }

  function gecmisOku(): GecmisKaydi[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function gecmisKaydet(sonuc: DegerlendirmeSonucu) {
    const mevcut = gecmisOku();
    const grupAd =
      ozelHamMetin !== null
        ? 'Özel Metin'
        : veri?.gruplar.find((g) => g.id === aktifGrupId)?.baslik ?? aktifGrupId;
    const metinAd =
      ozelHamMetin !== null
        ? ozelBaslik
        : veri?.gruplar.find((g) => g.id === aktifGrupId)?.ogeler[aktifMetinIdx]?.ad ?? 'Metin';
    const kayit: GecmisKaydi = {
      tarih: new Date().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' }),
      grup: grupAd,
      metin: metinAd,
      sure: sureSaniye,
      net: sonuc.netKelime,
      dogru: sonuc.dogruKelime,
      hatali: sonuc.hataliKelime,
      atlanan: sonuc.atlananKelime,
      dks: sonuc.dks,
      dogruluk: sonuc.dogrulukYuzdesi,
      basarili: sonuc.basarili,
    };
    const yeni = [kayit, ...mevcut].slice(0, 30);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(yeni));
    } catch {
      /* depolama doluysa geç */
    }
    gecmisiCiz();
  }

  function gecmisiCiz() {
    const liste = gecmisOku();
    if (!liste.length) {
      elGecmisListe.innerHTML =
        '<p class="op-gecmis__bos">Henüz tamamlanmış bir çalışma yok. İlk sınavınızı tamamladığınızda sonuçlarınız burada (yalnız tarayıcınızda) saklanır.</p>';
      elGecmisTemizle.hidden = true;
      if (elGecmisIndir) elGecmisIndir.hidden = true;
      return;
    }
    elGecmisTemizle.hidden = false;
    if (elGecmisIndir) elGecmisIndir.hidden = false;
    const enIyiNet = Math.max(...liste.map((k) => k.net));
    const enIyiDks = Math.max(...liste.map((k) => k.dks));
    const basariSayisi = liste.filter((k) => k.basarili).length;

    elGecmisListe.innerHTML = `
      <div class="op-gecmis__ozet">
        <span>Toplam çalışma: <strong>${liste.length}</strong></span>
        <span>Başarılı: <strong>${basariSayisi}</strong></span>
        <span>En yüksek net: <strong>${enIyiNet}</strong></span>
        <span>En yüksek hız: <strong>${enIyiDks} DKS</strong></span>
      </div>
      <div class="op-tablo-kap">
        <table class="grid op-tablo">
          <thead><tr><th>Tarih</th><th>Metin</th><th>Süre</th><th>Net</th><th>Hata</th><th>DKS</th><th>Doğruluk</th><th>Durum</th></tr></thead>
          <tbody>
            ${liste
              .map(
                (k) => `<tr>
              <td>${k.tarih}</td>
              <td>${k.metin}</td>
              <td class="num">${sureBicim(k.sure)}</td>
              <td class="num"><strong>${k.net}</strong></td>
              <td class="num">${k.hatali}</td>
              <td class="num">${k.dks}</td>
              <td class="num">%${k.dogruluk}</td>
              <td><span class="op-rozet ${k.basarili ? 'op-rozet--ok' : 'op-rozet--err'}">${k.basarili ? 'Başarılı' : 'Baraj altı'}</span></td>
            </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function sinaviBitir() {
    if (durum === 'bitti') return;
    if (zamanlayici) window.clearInterval(zamanlayici);
    if (geriSayimId) window.clearInterval(geriSayimId);
    zamanlayici = null;
    geriSayimId = null;
    salonSesiDurdur();
    dikteDurdur(true);

    if (durum === 'calisiyor') {
      gecenMs += performance.now() - baslangicZamani;
    }
    durum = 'bitti';
    elGiris.disabled = true;
    elBaslat.disabled = false;
    elDuraklat.disabled = true;
    elBitir.disabled = true;
    if (tamEkranAktifMi()) void tamEkrandanCik();

    const hamGecenSn = Math.round(gecenMs / 1000);
    const gecenSn =
      calismaYontemi === 'tamamla'
        ? Math.max(1, hamGecenSn)
        : Math.max(1, Math.min(sureSaniye, hamGecenSn || sureSaniye));
    const referansSure = calismaYontemi === 'tamamla' ? gecenSn : sureSaniye;
    const sonuc = sinavDegerlendir(tamHedefMetniAl(), tamYazilanMetniAl(), gecenSn, referansSure);
    sonSonuc = sonuc;
    const sonOrnek = hizGecmisi[hizGecmisi.length - 1];
    if (!sonOrnek || sonOrnek.sn !== gecenSn) {
      hizGecmisi.push({
        sn: gecenSn,
        netDbk: sonuc.dks,
        hamDbk: Math.round((sonuc.toplamYazilan / gecenSn) * 60),
        hata: Math.max(0, sonuc.hataliKelime - sonOrnekHatali),
      });
    }
    const analiz = tusAnaliziHesapla(tusVuruslari, klavyeDuzeni);

    canliMetrikleriGuncelle();
    gecmisKaydet(sonuc);
    zayifTuslariKaydet(sonuc.zayifTuslar);
    const oncekiKelimeDepo = hataliKelimeDepoOku(localStorage);
    const guncelKelimeSonuc = hataliKelimeGuncelle(oncekiKelimeDepo, sonuc.detay);
    yeniUstalasilanKelimeler = guncelKelimeSonuc.yeniUstalasilanlar;
    hataliKelimeDepoYaz(localStorage, guncelKelimeSonuc.depo);
    hataliPaneliGuncelle(guncelKelimeSonuc.depo);
    void metinIstatistikKaydet(sonuc);
    sonucTutanaginiGoster(sonuc, gecenSn, analiz);
  }

  function harflerdenOzelEgzersizBaslat(harfler: string[], baslik: string) {
    if (!harfler.length) return;
    const temizHarfler = harfler.map((h) => h.toLocaleLowerCase('tr-TR'));
    const havuzKelimeler = (veri?.metinler.slice(0, 15).join(' ') ?? hedefMetin)
      .toLocaleLowerCase('tr-TR')
      .split(/[^a-zçğıöşü]+/)
      .filter((w) => w.length >= 4 && temizHarfler.some((h) => w.includes(h)));
    const benzersiz = [...new Set(havuzKelimeler)];
    const fallback = hedefKelimeler.filter((w) =>
      temizHarfler.some((h) => w.toLocaleLowerCase('tr-TR').includes(h))
    );
    const kaynak = benzersiz.length > 0 ? benzersiz : fallback;
    const secilen: string[] = [];
    for (let i = 0; i < 120 && kaynak.length > 0; i++) {
      secilen.push(kaynak[(i * 7) % kaynak.length]);
    }
    if (!secilen.length) return;
    ozelHamMetin = secilen.join(' ');
    ozelBaslik = baslik;
    metniYukle();
    root?.querySelector('[data-op-sahne]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    elGiris.focus();
  }

  function sonucTutanaginiGoster(
    s: DegerlendirmeSonucu,
    gecenSn: number,
    analiz: KlavyeAnalizSonucu
  ) {
    const hd = s.hataDagilimi;
    const dbv = Math.round((s.toplamVurus / Math.max(1, gecenSn)) * 60);
    const vurusKelimeSayisi = Math.round(s.toplamVurus / 5);
    const vurusHataOrani =
      s.toplamVurus > 0 ? ((s.yanlisVurus / s.toplamVurus) * 100).toFixed(2) : '0.00';

    const klavyeSatirlari = klavyeDuzeni === 'f' ? KLAVYE_F : KLAVYE_Q;
    const isiKlavyeHtml = `
      <div class="op-isi-kb" role="region" aria-label="Vuruş hızı klavye ısı haritası">
        ${klavyeSatirlari
          .map(
            (satir) => `<div class="op-isi-row">${satir
              .map((t) => {
                const stat = analiz.tuslar[t.ch];
                const etiket = t.label ?? t.ch.toLocaleUpperCase('tr-TR');
                const stil = stat
                  ? (() => {
                      const renk = isiRengi(stat.ortMs, analiz.minMs, analiz.maxMs);
                      return `style="background:${renk.bg};border-color:${renk.border};color:${renk.fg};"`;
                    })()
                  : '';
                const genisSinif =
                  t.ch === ' '
                    ? ' op-isi-tus--space'
                    : t.genis
                      ? ' op-isi-tus--wide'
                      : '';
                const baslik = stat
                  ? `${stat.etiket}: ${stat.ortMs} ms (${stat.vurus} vuruş)`
                  : `${etiket}: henüz ölçüm yok`;
                return `<div class="op-isi-tus${genisSinif}" data-op-isi-tus="${t.ch}" ${stil} title="${baslik}">
                  <strong>${etiket}</strong>
                  <small>${stat ? stat.ortMs : '—'}</small>
                </div>`;
              })
              .join('')}</div>`
          )
          .join('')}
      </div>
      <div class="op-isi-legend">
        <span>${analiz.minMs > 0 ? `${analiz.minMs} ms` : '0 ms'}</span>
        <span class="op-isi-legend__bar" aria-hidden="true"></span>
        <span>${analiz.maxMs > 0 ? `${analiz.maxMs} ms` : '0 ms'}</span>
      </div>
      <p class="op-analiz-not">
        Tuşun altındaki sayı, o tuşa ortalama kaç milisaniyede bastığınızı (önceki vuruştan bu vuruşa) gösterir. Koyu renkli tuşlar en yavaş vuruşlarınızdır; renklerin birbirine yakın olması aynı tempoda yazdığınızı gösterir. Üzerine gelince vuruş sayısı da görünür. Backspace kendi süresiyle gösterilir; büyük harf ve Shift işaretleri ilgili ana tuşta toplanır.
      </p>
      ${
        analiz.enYavasHarfler.length
          ? `<div class="op-analiz-cta">
              <button type="button" class="btn btn--kucuk" data-op-hiz-calis>
                Hız Artırma Çalışması: ${analiz.enYavasHarfler.map((h) => h.etiket).join(', ')}
              </button>
              <small>En yavaş yazdığınız ${analiz.enYavasHarfler.length} harfle 120 kelimelik özel çalışma</small>
            </div>`
          : ''
      }`;

    const parmakKutuHtml = (p: (typeof analiz.parmaklar)[number]) => {
      const stil =
        p.vurus > 0
          ? (() => {
              const aktif = analiz.parmaklar.filter((x) => x.vurus > 0);
              const minP = Math.min(...aktif.map((x) => x.ortMs));
              const maxP = Math.max(...aktif.map((x) => x.ortMs));
              const renk = isiRengi(p.ortMs, minP, maxP);
              return `style="background:${renk.bg};border-color:${renk.border};color:${renk.fg};"`;
            })()
          : '';
      return `<div class="op-parmak-kutu" data-op-parmak="${p.parmak}" ${stil}>
        <span class="op-parmak-kutu__ad">${p.kisaAd}</span>
        <strong class="op-parmak-kutu__ms num">${p.vurus > 0 ? p.ortMs : '—'}</strong>
        <small class="op-parmak-kutu__vurus">${p.vurus} vuruş</small>
      </div>`;
    };

    const solParmaklar = analiz.parmaklar.filter((p) => p.el === 'sol');
    const basParmak = analiz.parmaklar.find((p) => p.el === 'basparmak');
    const sagParmaklar = analiz.parmaklar.filter((p) => p.el === 'sag');

    const parmakAnalizHtml = `
      <div class="op-parmak-wrap">
        <div class="op-parmak-grup">
          <span class="op-parmak-grup__baslik">Sol el</span>
          <div class="op-parmak-satir">${solParmaklar.map(parmakKutuHtml).join('')}</div>
        </div>
        ${
          basParmak
            ? `<div class="op-parmak-grup op-parmak-grup--basparmak">
                <span class="op-parmak-grup__baslik">&nbsp;</span>
                <div class="op-parmak-satir">${parmakKutuHtml(basParmak)}</div>
              </div>`
            : ''
        }
        <div class="op-parmak-grup">
          <span class="op-parmak-grup__baslik">Sağ el</span>
          <div class="op-parmak-satir">${sagParmaklar.map(parmakKutuHtml).join('')}</div>
        </div>
      </div>
      <div class="op-parmak-ozet">
        <div><span>En Hızlı Parmak</span><strong>${
          analiz.enHizliParmak
            ? `${analiz.enHizliParmak.ad} · ${analiz.enHizliParmak.ortMs} ms`
            : 'Yeterli ölçüm yok'
        }</strong></div>
        <div><span>En Yavaş Parmak</span><strong>${
          analiz.enYavasParmak
            ? `${analiz.enYavasParmak.ad} · ${analiz.enYavasParmak.ortMs} ms`
            : 'Yeterli ölçüm yok'
        }</strong></div>
      </div>
      <p class="op-analiz-not">
        Başparmak boşluk tuşudur. Backspace, Tab ve Enter parmak hızı hesabına katılmaz. En hızlı ve en yavaş parmak, başparmak hariç en az 3 vuruşu olan parmaklar arasından seçilir.
      </p>
      ${
        analiz.enYavasParmak && analiz.enYavasParmak.harfler.length
          ? `<div class="op-analiz-cta">
              <button type="button" class="btn btn--quiet btn--kucuk" data-op-parmak-calis>
                Parmak Çalışması: ${analiz.enYavasParmak.ad} (${analiz.enYavasParmak.harfler
                  .slice(0, 3)
                  .map((h) => h.toLocaleUpperCase('tr-TR'))
                  .join(', ')})
              </button>
              <small>En yavaş parmağınızın harfleriyle özel çalışma</small>
            </div>`
          : ''
      }`;

    const ikiliKartHtml = (baslik: string, veriGecis: { adet: number; ortMs: number }) => `
      <div class="op-ikili-kutu">
        <span class="op-ikili-kutu__ad">${baslik}</span>
        <strong class="op-ikili-kutu__ms num">${veriGecis.adet > 0 ? `${veriGecis.ortMs} ms` : '—'}</strong>
        <small>${veriGecis.adet} geçiş</small>
      </div>`;

    const ikiliAnalizHtml = `
      <div class="op-ikili-grid">
        ${ikiliKartHtml('Aynı parmak', analiz.ikili.ayniParmak)}
        ${ikiliKartHtml('Aynı el', analiz.ikili.ayniEl)}
        ${ikiliKartHtml('El değişimi', analiz.ikili.elDegisimi)}
      </div>
      ${
        analiz.ikili.enYavaslar.length
          ? `<div class="op-zayif" style="margin-top:var(--space-sm);">
              <h4>En Yavaş Tuş Geçişleri</h4>
              <div class="op-zayif__liste">${analiz.ikili.enYavaslar
                .map(
                  (o) =>
                    `<span class="op-zayif__chip"><strong>${o.cift}</strong> · ${o.ortMs} ms (${o.adet}×)</span>`
                )
                .join('')}</div>
            </div>`
          : ''
      }`;

    const hataliHedefKelimeler = [
      ...new Set(
        s.detay
          .filter((d) => d.durum !== 'dogru' && d.durum !== 'atlanan' && d.hedef.length >= 3)
          .map((d) => d.hedef.toLocaleLowerCase('tr-TR'))
      ),
    ];

    const zayifHtml =
      s.zayifTuslar.length || hataliHedefKelimeler.length
        ? `<div class="op-zayif">
          ${
            s.zayifTuslar.length
              ? `<h4>En Çok Hata Yapılan Tuşlar</h4>
                 <div class="op-zayif__liste">${s.zayifTuslar
                   .map(
                     (z) =>
                       `<span class="op-zayif__chip"><strong>${z.tus.toLocaleUpperCase('tr-TR')}</strong> (${z.hata} hata)</span>`
                   )
                   .join('')}</div>`
              : ''
          }
          <div class="op-zayif__eylem" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
            ${
              hataliHedefKelimeler.length
                ? `<button type="button" class="btn btn--kucuk" data-op-benzer-calis>Hatalı kelimelere benzer kelimelerle çalış →</button>`
                : ''
            }
            ${
              s.zayifTuslar.length
                ? `<button type="button" class="btn btn--quiet btn--kucuk" data-op-zayif-calis>Zayıf tuşlarla çalış →</button>`
                : ''
            }
          </div>
        </div>`
        : '';

    const detayHtml = s.detay
      .map((d) => {
        if (d.durum === 'dogru') {
          return `<span class="op-d op-d--ok">${d.yazilan}</span>`;
        }
        if (d.durum === 'atlanan') {
          return `<span class="op-d op-d--skip" title="Atlanan kelime">${d.hedef}</span>`;
        }
        const label = HATA_ETIKETLERI[d.durum] || 'Hata';
        return `<span class="op-d op-d--err" title="${label} · Doğrusu: ${d.hedef}">${d.yazilan || '∅'}<small> (${d.hedef})</small></span>`;
      })
      .join(' ');

    elSonuc.innerHTML = `
      <div class="panel__head">
        <h2>Uygulama Sonuç Tutanağı</h2>
        <div class="op-sonuc__eylem">
          <button type="button" class="btn btn--quiet btn--kucuk" data-op-sonuc-paylas>Bu Ayarlarla Link Paylaş 🔗</button>
          <button type="button" class="btn btn--quiet btn--kucuk" data-op-yazdir>Tutanağı yazdır</button>
          <button type="button" class="btn btn--kucuk" data-op-tekrar>Aynı metinle tekrar dene</button>
        </div>
      </div>
      <div class="op-sonuc__govde">
        <div class="op-durum-bant ${s.basarili ? 'op-durum-bant--ok' : 'op-durum-bant--err'}">
          <strong>${s.basarili ? 'BAŞARILI · Resmî baraj ve anlam bütünlüğü sağlandı' : 'BAŞARISIZ · Resmî kriterler sağlanamadı'}</strong>
          ${s.basarisizlikNedeni.length ? `<ul>${s.basarisizlikNedeni.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
          ${
            yeniUstalasilanKelimeler.length
              ? `<p style="margin:6px 0 0;"><strong>✓ Hatalı Kelime Hafızasından Çıkarıldı (%95+ Başarı):</strong> ${yeniUstalasilanKelimeler.join(', ')}</p>`
              : ''
          }
        </div>

        <div class="op-ozet-ikili">
          <div class="op-analiz-kart">
            <h3>BOŞLUK HESABI (KÂTİPLİK)</h3>
            <table class="grid op-tablo op-tablo--ozet">
              <tbody>
                <tr><th>Dakika Başına Kelime (DBK)</th><td class="num"><strong>${s.dks}</strong></td></tr>
                <tr><th>Toplam Yazılan Kelime</th><td class="num">${s.toplamYazilan}</td></tr>
                <tr><th>Doğru Yazılan Kelime (Net)</th><td class="num"><strong>${s.netKelime}</strong> <small>(${s.dogruKelime} doğru)</small></td></tr>
                <tr><th>Yanlış Yazılan Kelime</th><td class="num op-metin-err">${s.hataliKelime}</td></tr>
                <tr><th>Hata Oranı</th><td class="num">% ${s.hataOrani.toFixed(2)}</td></tr>
                <tr><th>Atlanan Kelime</th><td class="num">${s.atlananKelime}</td></tr>
                <tr><th>Sonuç</th><td class="num"><strong class="${s.basarili ? 'op-metin-ok' : 'op-metin-err'}">${s.basarili ? 'Geçerli' : 'Baraj altı'}</strong></td></tr>
                <tr><th>Tuş Vuruşları</th><td class="num">${s.toplamVurus}</td></tr>
                <tr><th>Dakika Başına Vuruş (DBV)</th><td class="num">${dbv}</td></tr>
              </tbody>
            </table>
          </div>

          <div class="op-analiz-kart">
            <h3>VURUŞ HESABI (ŞAMPİYONA)</h3>
            <table class="grid op-tablo op-tablo--ozet">
              <tbody>
                <tr><th>Toplam Tuş Vuruşu</th><td class="num"><strong>${s.toplamVurus}</strong></td></tr>
                <tr><th>Toplam Kelime Sayısı <small>(vuruş / 5)</small></th><td class="num">${vurusKelimeSayisi}</td></tr>
                <tr><th>Hata Sayısı</th><td class="num op-metin-err">${s.yanlisVurus} <small>(${s.hataliKelime} kelime)</small></td></tr>
                <tr><th>Vuruş Hata Oranı</th><td class="num">% ${vurusHataOrani}</td></tr>
                <tr><th>Sınav Süresi</th><td class="num">${sureBicim(sureSaniye)} <small>(geçen: ${sureBicim(gecenSn)})</small></td></tr>
                <tr><th>İmla Durumu</th><td class="num">${YAZIM_MODU_ETIKETLERI[yazimModu]}</td></tr>
                <tr><th>Doğruluk Oranı</th><td class="num">% ${s.dogrulukYuzdesi}</td></tr>
                <tr><th>3 Dk Resmî Eşdeğeri</th><td class="num">${s.ucDakikaEsdegeri}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="op-analiz-kart">
          <div class="op-analiz-kart__ust">
            <h3>HIZ VE HATALAR</h3>
            <div class="op-grafik-lejant">
              <span><i class="op-lej-cizgi op-lej-cizgi--net"></i> net DBK</span>
              <span><i class="op-lej-cizgi op-lej-cizgi--ham"></i> ham DBK</span>
              <span><b class="op-metin-err">×</b> hata</span>
              <span class="op-grafik-lejant__ipucu">Üzerine gelin ya da dokunun: o anın değerleri</span>
            </div>
          </div>
          ${svgHizGrafigi(hizGecmisi) || '<p class="op-kisa-not">Hız grafiği için kısa bir yazım örneği gerekir.</p>'}
        </div>

        <div class="op-analiz-kart">
          <div class="op-analiz-kart__ust">
            <h3>VURUŞ HIZI ANALİZİ (ms)</h3>
            <span class="op-analiz-alt-rozet">${klavyeDuzeni.toLocaleUpperCase('tr-TR')} klavye · ${analiz.toplamOlculenVurus} ölçülen geçiş</span>
          </div>
          ${isiKlavyeHtml}
        </div>

        <div class="op-analiz-kart">
          <h3>PARMAK HIZI ANALİZİ (ms)</h3>
          ${parmakAnalizHtml}
        </div>

        <div class="op-analiz-kart">
          <h3>İKİLİ VURUŞ ANALİZİ (ms)</h3>
          ${ikiliAnalizHtml}
        </div>

        <div class="op-sonuc-iki">
          <div>
            <h3>Resmî Hata Türleri Dağılımı</h3>
            <table class="grid op-tablo">
              <tbody>
                <tr><th>Fazla Vuruş Hatası</th><td class="num">${hd.fazlaVurus}</td></tr>
                <tr><th>Eksik Vuruş Hatası</th><td class="num">${hd.eksikVurus}</td></tr>
                <tr><th>Harf Yer Değiştirme Hatası</th><td class="num">${hd.harfYerDegistirme}</td></tr>
                <tr><th>Karakter Hatası</th><td class="num">${hd.karakter}</td></tr>
                <tr><th>Kelime Bölme Hatası</th><td class="num">${hd.kelimeBolme}</td></tr>
                <tr><th>Kelime Birleştirme Hatası</th><td class="num">${hd.kelimeBirlestirme}</td></tr>
                <tr><th>Fazla Boşluk Hatası</th><td class="num">${hd.fazlaBosluk}</td></tr>
                <tr><th>Karışık Hata</th><td class="num">${hd.karisik}</td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <h3>Hata Odaklı Çalışma ve Zayıf Tuşlar</h3>
            ${zayifHtml || '<p class="op-kisa-not">Tebrikler, bu oturumda öne çıkan hatalı tuş tespit edilmedi.</p>'}
          </div>
        </div>

        <div class="op-karsilastirma">
          <h3>Kelime Bazlı Karşılaştırma</h3>
          <p class="op-karsilastirma__aciklama"><span class="op-d op-d--ok">Doğru</span> · <span class="op-d op-d--err">Hatalı (Doğrusu)</span> · <span class="op-d op-d--skip">Atlanan</span></p>
          <div class="op-karsilastirma__metin">${detayHtml || 'Henüz kelime yazılmadı.'}</div>
        </div>
      </div>`;

    elSonuc.hidden = false;
    elSonuc.scrollIntoView({ behavior: 'smooth', block: 'start' });

    elSonuc.querySelector('[data-op-tekrar]')?.addEventListener('click', () => sifirla(true));
    elSonuc.querySelector('[data-op-yazdir]')?.addEventListener('click', () => window.print());
    elSonuc.querySelector('[data-op-sonuc-paylas]')?.addEventListener('click', (ev) => {
      const btn = ev.currentTarget as HTMLButtonElement;
      if (elPaylasKutu) elPaylasKutu.hidden = false;
      elPaylasBtn?.setAttribute('aria-expanded', 'true');
      void paylasimBaglantisiniKopyala(elPaylasDurum);
      btn.textContent = 'Bağlantı Kopyalandı ✓';
      setTimeout(() => {
        btn.textContent = 'Bu Ayarlarla Link Paylaş 🔗';
      }, 2400);
    });
    elSonuc.querySelector('[data-op-hiz-calis]')?.addEventListener('click', () => {
      const harfler = analiz.enYavasHarfler.map((h) => h.tus);
      harflerdenOzelEgzersizBaslat(
        harfler,
        `Hız Artırma Çalışması (${analiz.enYavasHarfler.map((h) => h.etiket).join(', ')})`
      );
    });
    elSonuc.querySelector('[data-op-parmak-calis]')?.addEventListener('click', () => {
      if (!analiz.enYavasParmak) return;
      const harfler = analiz.enYavasParmak.harfler;
      harflerdenOzelEgzersizBaslat(
        harfler,
        `Parmak Çalışması: ${analiz.enYavasParmak.ad}`
      );
    });
    elSonuc.querySelector('[data-op-benzer-calis]')?.addEventListener('click', () => {
      if (!hataliHedefKelimeler.length) return;
      const depo = hataliKelimeDepoOku(localStorage);
      const hedefler = hataliHedefKelimeler.map((w) => depo.aktif[w] ?? {
        kelime: w,
        hataSayisi: 1,
        tekrarDogru: 0,
        tekrarToplam: 0,
        sonHata: new Date().toISOString(),
      });
      const uretilen = hataliKelimeCalismasiUret(hedefler, arsivKelimeSozluguAl(), 90);
      if (!uretilen.metin) return;
      ozelHamMetin = uretilen.metin;
      ozelBaslik = `Benzer Kelime Egzersizi (≥%60 · ${hataliHedefKelimeler.slice(0, 3).join(', ')})`;
      calismaYontemiUygula('standart');
      root?.querySelector('[data-op-sahne]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      elGiris.focus();
    });
    elSonuc.querySelector('[data-op-zayif-calis]')?.addEventListener('click', () => {
      if (!sonSonuc || !sonSonuc.zayifTuslar.length) return;
      const harfler = sonSonuc.zayifTuslar.map((z) => z.tus);
      harflerdenOzelEgzersizBaslat(
        harfler,
        `Zayıf Tuş Egzersizi (${harfler.map((h) => h.toLocaleUpperCase('tr-TR')).join(', ')})`
      );
    });
  }

  // Event bindings
  elGrup.addEventListener('change', () => {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    ozelHamMetin = null;
    aktifGrupId = elGrup.value;
    aktifMetinIdx = 0;
    metinListesiniDoldur();
    metniYukle();
  });

  elMetin.addEventListener('change', () => {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    ozelHamMetin = null;
    aktifMetinIdx = Number(elMetin.value) || 0;
    metniYukle();
  });

  function metinAdimi(yon: -1 | 1) {
    if (!veri) return;
    ozelHamMetin = null;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup || !grup.ogeler.length) return;
    const n = grup.ogeler.length;
    aktifMetinIdx = (aktifMetinIdx + yon + n) % n;
    elMetin.value = String(aktifMetinIdx);
    metniYukle();
  }

  function baskaMetinSecVeBasla(odakla = false) {
    if (!veri) return;
    ozelHamMetin = null;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup || !grup.ogeler.length) return;
    if (grup.ogeler.length > 1) {
      let yeni = Math.floor(Math.random() * grup.ogeler.length);
      if (yeni === aktifMetinIdx) yeni = (aktifMetinIdx + 1) % grup.ogeler.length;
      aktifMetinIdx = yeni;
    }
    elMetin.value = String(aktifMetinIdx);
    metniYukle();
    if (odakla) elGiris.focus();
  }

  elOncekiMetin?.addEventListener('click', () => {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    metinAdimi(-1);
  });
  elSonrakiMetin?.addEventListener('click', () => {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    metinAdimi(1);
  });

  elRastgele.addEventListener('click', () => {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    baskaMetinSecVeBasla(false);
  });
  elBaskaMetin?.addEventListener('click', () => {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    baskaMetinSecVeBasla(true);
  });

  elPaylasBtn?.addEventListener('click', () => {
    if (!elPaylasKutu) return;
    const acilacak = elPaylasKutu.hidden;
    elPaylasKutu.hidden = !acilacak;
    elPaylasBtn.setAttribute('aria-expanded', String(acilacak));
    if (acilacak) {
      paylasimKutusuGuncelle(false);
      elPaylasUrl?.focus();
      elPaylasUrl?.select();
    }
  });

  elPaylasKopyala?.addEventListener('click', () => {
    void paylasimBaglantisiniKopyala(elPaylasDurum);
  });

  elPaylasUrl?.addEventListener('click', () => {
    elPaylasUrl.select();
  });

  elOzelBtn.addEventListener('click', () => {
    elOzelKutu.hidden = !elOzelKutu.hidden;
    if (!elOzelKutu.hidden) elOzelAlan.focus();
  });

  elOzelUygula.addEventListener('click', () => {
    const val = elOzelAlan.value.trim();
    if (val.split(/\s+/).length < 5) return;
    ozelHamMetin = val;
    ozelBaslik = 'Kişisel Özel Metin';
    elOzelKutu.hidden = true;
    metniYukle();
  });

  elSureBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      kullaniciAyarDegistirdi = true;
      elSureBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      sureSaniye = Number(btn.dataset.opSure) || 180;
      sifirla(false);
      paylasimKutusuGuncelle(true);
      ozetCipGuncelle();
    })
  );

  elModBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      kullaniciAyarDegistirdi = true;
      elModBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      yazimModu = (btn.dataset.opMod as YazimModu) || 'imlasiz';
      metniYukle();
      ozetCipGuncelle();
    })
  );

  function zenModunuUygula(acik: boolean) {
    zenModu = acik && oturumModu !== 'sinav';
    root!.dataset.zen = String(zenModu);
    elZenBtn?.setAttribute('aria-pressed', String(zenModu));
    if (elZenCikBtn) elZenCikBtn.hidden = !zenModu;
  }

  function calismaYontemiUygula(yeniYontem: CalismaYontemi) {
    calismaYontemi = yeniYontem;
    elYontemBtns.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.opYontem === yeniYontem))
    );
    if (elDikteKap) elDikteKap.hidden = yeniYontem !== 'dikte';
    if (elDikteTekrar) elDikteTekrar.hidden = yeniYontem !== 'dikte';
    metniYukle();
    ozetCipGuncelle();
  }

  elYontemBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (oturumModu === 'sinav') return;
      kullaniciAyarDegistirdi = true;
      calismaYontemiUygula((btn.dataset.opYontem as CalismaYontemi) || 'standart');
    })
  );

  elGorunumBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      kullaniciAyarDegistirdi = true;
      elGorunumBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      gorunumModu = (btn.dataset.opGorunum as GorunumModu) || 'klasik';
      root.dataset.gorunum = gorunumModu;
      hedefEkraniCiz();
      paylasimKutusuGuncelle(true);
      ozetCipGuncelle();
    })
  );

  elMetinAlani.addEventListener('click', () => {
    if (durum !== 'bitti' && durum !== 'gerisayim') elGiris.focus();
  });

  elSilmeKilitChk?.addEventListener('change', () => {
    kullaniciAyarDegistirdi = true;
    silmeKilitli = elSilmeKilitChk.checked;
    paylasimKutusuGuncelle(true);
    ozetCipGuncelle();
  });

  elTempoSec?.addEventListener('change', () => {
    kullaniciAyarDegistirdi = true;
    tempoDbk = Number(elTempoSec.value) || 0;
    hedefEkraniCiz();
    paylasimKutusuGuncelle(true);
    ozetCipGuncelle();
  });

  elDikteHizSec?.addEventListener('change', () => {
    dikteAyar = { ...dikteAyar, tempo: (elDikteHizSec.value as DikteTempoModu) || 'otomatik' };
    dikteAyarKaydet(localStorage, dikteAyar);
    bilgiBadgeGuncelle();
    if (calismaYontemi === 'dikte' && durum === 'calisiyor') dikteSonrakiParcaOku(dikteSonParcaBaslangic);
  });

  elDikteSesHizSec?.addEventListener('change', () => {
    dikteAyar = { ...dikteAyar, sesHizi: Number(elDikteSesHizSec.value) || 0.85 };
    dikteAyarKaydet(localStorage, dikteAyar);
    bilgiBadgeGuncelle();
    if (calismaYontemi === 'dikte' && durum === 'calisiyor') dikteSonrakiParcaOku(dikteSonParcaBaslangic);
  });

  elDikteTekrar?.addEventListener('click', () => {
    const baslangic = Math.max(0, yazilanKelimeSayisiAl());
    dikteSonrakiParcaOku(baslangic);
    elGiris.focus();
  });

  elZenBtn?.addEventListener('click', () => {
    zenModunuUygula(!zenModu);
    if (zenModu) elGiris.focus();
  });

  elZenCikBtn?.addEventListener('click', () => zenModunuUygula(false));

  elHataliCalis?.addEventListener('click', () => {
    if (oturumModu === 'sinav') return;
    ozelHamMetin = null;
    kullaniciAyarDegistirdi = true;
    calismaYontemiUygula('hatali-kelimeler');
    root?.querySelector('[data-op-sahne]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    elGiris.focus();
  });

  elHataliTemizle?.addEventListener('click', () => {
    hataliKelimeDepoYaz(localStorage, { aktif: {}, ustalasilanlar: [] });
    hataliPaneliGuncelle({ aktif: {}, ustalasilanlar: [] });
    if (calismaYontemi === 'hatali-kelimeler') calismaYontemiUygula('standart');
  });

  elKlavyeBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      kullaniciAyarDegistirdi = true;
      elKlavyeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      klavyeDuzeni = (btn.dataset.opKlavyeDuzen as KlavyeDuzeni) || 'f';
      klavyeCiz();
      paylasimKutusuGuncelle(true);
      ozetCipGuncelle();
    })
  );

  elBoyutBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      elBoyutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      root.dataset.boyut = btn.dataset.opBoyut || 'orta';
    })
  );

  elHataGosterChk.addEventListener('change', () => hedefEkraniCiz());
  elSanalKlavyeChk.addEventListener('change', () => {
    elSanalKlavye.hidden = !elSanalKlavyeChk.checked;
    elParmakIpucu.hidden = !elSanalKlavyeChk.checked;
    if (!elSanalKlavye.hidden) siradakiTusuVurgula();
  });

  function tamEkranAktifMi(): boolean {
    return document.fullscreenElement === elSahne || fallbackTamEkran;
  }

  function tamEkranArayuzGuncelle() {
    const aktif = tamEkranAktifMi();
    elSahne.classList.toggle('is-tamekran', fallbackTamEkran);
    elTamEkranBtn.setAttribute('aria-pressed', String(aktif));
    elTamEkranBtn.textContent = aktif ? 'Tam ekrandan çık' : 'Tam ekran';
    if (elTamEkranCikBtn) elTamEkranCikBtn.hidden = !aktif;
  }

  async function tamEkranaGir() {
    tamEkranTeklifEdildi = true;
    if (elSahne.requestFullscreen) {
      try {
        await elSahne.requestFullscreen();
        tamEkranArayuzGuncelle();
        elGiris.focus();
        return;
      } catch {
        /* tarayıcı engellediyse CSS tam ekran moduna geç */
      }
    }
    fallbackTamEkran = true;
    tamEkranArayuzGuncelle();
    elGiris.focus();
  }

  async function tamEkrandanCik() {
    fallbackTamEkran = false;
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        /* geç */
      }
    }
    tamEkranArayuzGuncelle();
  }

  function oturumModunuUygula(mod: OturumModu) {
    oturumModu = mod;
    elSahne.dataset.oturumModu = mod;
    elSahne.dataset.sureGizli = String(mod === 'sinav' && !sinavSureGoster);
    elOturumModuBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opOturumModu === mod)));
    elGiris.placeholder = mod === 'sinav' ? 'Yazı alanı' : VARSAYILAN_PLACEHOLDER;
    sesButonunuGuncelle();
    if (mod === 'sinav') {
      zenModunuUygula(false);
      dikteDurdur();
      if (calismaYontemi !== 'standart') {
        calismaYontemi = 'standart';
        elYontemBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opYontem === 'standart')));
        if (elDikteKap) elDikteKap.hidden = true;
        if (elDikteTekrar) elDikteTekrar.hidden = true;
        metniYukle();
      }
      if (gorunumModu !== 'klasik') {
        gorunumModu = 'klasik';
        root!.dataset.gorunum = 'klasik';
        elGorunumBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opGorunum === 'klasik')));
      }
      tempoDbk = 0;
      if (elTempoSec) elTempoSec.value = '0';
      silmeKilitli = false;
      if (elSilmeKilitChk) elSilmeKilitChk.checked = false;
    } else {
      salonSesiDurdur();
    }
    bilgiBadgeGuncelle();
    sureGorunumunuGuncelle(durum === 'calisiyor' || durum === 'duraklatildi' ? kalanSaniye : sureSaniye);
    hedefEkraniCiz();
    ozetCipGuncelle();
  }

  function sinavModundanCik() {
    if (tamEkranAktifMi()) void tamEkrandanCik();
    oturumModunuUygula('calisma');
    sifirla(false);
  }

  type AyarSekmeId = 'calisma' | 'sinav' | 'diger';

  function ayarSekmesiSec(tabId: AyarSekmeId, odakla = false) {
    elAyarTabs.forEach((t) => {
      const aktif = t.dataset.opAyarTab === tabId;
      t.setAttribute('aria-selected', String(aktif));
      t.tabIndex = aktif ? 0 : -1;
      if (aktif && odakla) t.focus();
    });
    elAyarPanels.forEach((p) => {
      const aktif = p.dataset.opAyarPanel === tabId;
      p.hidden = !aktif;
      if (aktif) p.setAttribute('tabindex', '0');
      else p.removeAttribute('tabindex');
    });
  }

  function ayarModalSenkronla() {
    if (elModalSureGoster) elModalSureGoster.value = sinavSureGoster ? '1' : '0';
    if (elModalOrtamSes) elModalOrtamSes.value = sinavOrtamSes ? '1' : '0';
    if (elModalKaydirma) elModalKaydirma.value = sinavKaydirmaModu;
    if (elModalSinavTamEkran) elModalSinavTamEkran.value = sinavTamEkran ? '1' : '0';
  }

  function ayarModaliniAc(tabId: AyarSekmeId = 'calisma') {
    if (!elAyarModal?.showModal) return;
    ayarModalSenkronla();
    ayarSekmesiSec(tabId);
    elAyarModal.showModal();
  }

  elAyarAcBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      if (durum === 'gerisayim' || (durum === 'calisiyor' && oturumModu === 'sinav')) return;
      if (durum === 'calisiyor') duraklatVeyaDevam();
      const sekme = (btn.dataset.opAyarAc as AyarSekmeId) || 'calisma';
      ayarModaliniAc(sekme);
    })
  );

  elAyarTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      ayarSekmesiSec((tab.dataset.opAyarTab as AyarSekmeId) || 'calisma');
    });
    tab.addEventListener('keydown', (e) => {
      let hedefIdx = idx;
      if (e.key === 'ArrowRight') hedefIdx = (idx + 1) % elAyarTabs.length;
      else if (e.key === 'ArrowLeft') hedefIdx = (idx - 1 + elAyarTabs.length) % elAyarTabs.length;
      else if (e.key === 'Home') hedefIdx = 0;
      else if (e.key === 'End') hedefIdx = elAyarTabs.length - 1;
      else return;
      e.preventDefault();
      const hedefTab = elAyarTabs[hedefIdx];
      ayarSekmesiSec((hedefTab?.dataset.opAyarTab as AyarSekmeId) || 'calisma', true);
    });
  });

  if (elAyarModal) {
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = elAyarModal.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    elAyarModal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    elAyarModal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e) && elAyarModal.open) elAyarModal.close();
      pressedOutside = false;
    });
  }

  elAyarSifirlaBtn?.addEventListener('click', () => {
    kullaniciAyarDegistirdi = false;
    sureSaniye = 180;
    yazimModu = 'imlasiz';
    klavyeDuzeni = 'f';
    gorunumModu = 'klasik';
    root!.dataset.gorunum = 'klasik';
    root!.dataset.boyut = 'orta';
    tempoDbk = 0;
    if (elTempoSec) elTempoSec.value = '0';
    silmeKilitli = false;
    if (elSilmeKilitChk) elSilmeKilitChk.checked = false;
    elGeriSayimChk.checked = true;
    elHataGosterChk.checked = true;
    elSanalKlavyeChk.checked = true;
    elSanalKlavye.hidden = false;
    elParmakIpucu.hidden = false;
    sesDurumunuUygula(false);
    elSureBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.opSure) === 180)));
    elModBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opMod === 'imlasiz')));
    elKlavyeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opKlavyeDuzen === 'f')));
    elGorunumBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opGorunum === 'klasik')));
    elBoyutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opBoyut === 'orta')));
    sinavSureGoster = true;
    sinavOrtamSes = true;
    sinavKaydirmaModu = 'optimize';
    sinavTamEkran = true;
    sinavAyarlariniKaydet();
    ayarModalSenkronla();
    oturumModunuUygula('calisma');
    calismaYontemiUygula('standart');
    klavyeCiz();
    paylasimKutusuGuncelle(true);
    ozetCipGuncelle();
  });

  elAyarSinavBaslatBtn?.addEventListener('click', () => {
    sinavSureGoster = elModalSureGoster?.value !== '0';
    sinavOrtamSes = elModalOrtamSes?.value !== '0';
    const k = elModalKaydirma?.value;
    sinavKaydirmaModu = k === 'minimum' || k === 'yok' ? k : 'optimize';
    sinavTamEkran = elModalSinavTamEkran?.value !== '0';
    sinavAyarlariniKaydet();
    elAyarModal?.close();
    tamEkranTeklifEdildi = true;
    oturumModunuUygula('sinav');
    if (sinavTamEkran) {
      void tamEkranaGir();
    }
    geriSayimlaBaslat(true);
  });

  function modalAyarlariniSenkronla(tercihMod?: OturumModu) {
    const hedefMod = tercihMod ?? oturumModu;
    elModalModRadios.forEach((r) => {
      r.checked = r.value === hedefMod;
    });
    if (elSinavAyarlarAlani) elSinavAyarlarAlani.hidden = hedefMod !== 'sinav';
    if (elSureGosterSec) elSureGosterSec.value = sinavSureGoster ? '1' : '0';
    if (elOrtamSesSec) elOrtamSesSec.value = sinavOrtamSes ? '1' : '0';
    if (elKaydirmaSec) elKaydirmaSec.value = sinavKaydirmaModu;
    if (elSinavTamEkranSec) elSinavTamEkranSec.value = sinavTamEkran ? '1' : '0';
  }

  function modSecimModaliniAc(tercihMod?: OturumModu) {
    if (!elTamEkranOnay?.showModal) {
      if (tercihMod) oturumModunuUygula(tercihMod);
      return;
    }
    tamEkranTeklifEdildi = true;
    modalAyarlariniSenkronla(tercihMod);
    elTamEkranOnay.showModal();
  }

  elModalModRadios.forEach((r) =>
    r.addEventListener('change', () => {
      if (elSinavAyarlarAlani) elSinavAyarlarAlani.hidden = r.value !== 'sinav';
    })
  );

  elOturumModuBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const hedef = (btn.dataset.opOturumModu as OturumModu) || 'calisma';
      if (hedef === 'sinav') {
        if (durum === 'calisiyor' || durum === 'gerisayim') return;
        modSecimModaliniAc('sinav');
      } else {
        oturumModunuUygula('calisma');
      }
    })
  );

  elSesChk?.addEventListener('change', () => sesDurumunuUygula(elSesChk.checked));
  elSesBtn?.addEventListener('click', () => {
    if (oturumModu === 'sinav') {
      sinavOrtamSes = !sinavOrtamSes;
      sinavAyarlariniKaydet();
      sesButonunuGuncelle();
      if (durum === 'calisiyor') {
        if (sinavOrtamSes) salonSesiBaslat();
        else salonSesiDurdur();
      }
      return;
    }
    sesDurumunuUygula(!sesAcik);
    if (sesAcik) klavyeSesiCal('normal');
  });

  elGiris.addEventListener('focus', () => {
    if (tamEkranTeklifEdildi || durum !== 'hazir' || tamEkranAktifMi() || zenModu || !elTamEkranOnay?.showModal) return;
    modSecimModaliniAc(oturumModu);
  });
  elTamEkranOnay?.querySelector('form')?.addEventListener('submit', (event) => {
    if (!(event.submitter instanceof HTMLButtonElement)) return;
    const secim = event.submitter.value;
    if (secim === 'normal') return;
    event.preventDefault();
    elTamEkranOnay.close();
    if (secim === 'sinav') {
      sinavSureGoster = elSureGosterSec?.value !== '0';
      sinavOrtamSes = elOrtamSesSec?.value !== '0';
      const secilenKaydirma = elKaydirmaSec?.value;
      sinavKaydirmaModu =
        secilenKaydirma === 'minimum' || secilenKaydirma === 'yok' ? secilenKaydirma : 'optimize';
      sinavTamEkran = elSinavTamEkranSec?.value !== '0';
      sinavAyarlariniKaydet();
      oturumModunuUygula('sinav');
      if (sinavTamEkran) {
        void tamEkranaGir();
      }
      geriSayimlaBaslat(true);
      return;
    }
    if (secim === 'tamekran') {
      oturumModunuUygula('calisma');
      // Tam ekran isteği onay düğmesinin kullanıcı etkileşimi sırasında yapılır.
      void tamEkranaGir();
    }
  });
  window.addEventListener('pagehide', () => {
    salonSesiDurdur();
    dikteDurdur();
  });

  elTamEkranBtn.addEventListener('click', () => {
    if (tamEkranAktifMi()) void tamEkrandanCik();
    else void tamEkranaGir();
  });

  elTamEkranCikBtn?.addEventListener('click', () => void tamEkrandanCik());
  elSinavKapatBtn?.addEventListener('click', () => sinavModundanCik());
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) fallbackTamEkran = false;
    tamEkranArayuzGuncelle();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (oturumModu === 'sinav') {
        sinavModundanCik();
        return;
      }
      if (tamEkranAktifMi()) void tamEkrandanCik();
      if (zenModu) zenModunuUygula(false);
    }
  });

  elBaslat.addEventListener('click', () => geriSayimlaBaslat());
  elDuraklat.addEventListener('click', () => duraklatVeyaDevam());
  elBitir.addEventListener('click', () => sinaviBitir());
  elSifirla.addEventListener('click', () => sifirla(true));
  elGecmisTemizle.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    gecmisiCiz();
  });
  elGecmisIndir?.addEventListener('click', () => {
    const liste = gecmisOku();
    if (!liste.length) return;
    const baslik = 'Tarih;Grup;Metin;Sure(sn);Net;Dogru;Hatali;Atlanan;DKS;Dogruluk(%);Durum';
    const satirlar = liste.map(
      (k) =>
        `${k.tarih};"${k.grup}";"${k.metin}";${k.sure};${k.net};${k.dogru};${k.hatali};${k.atlanan};${k.dks};${k.dogruluk};${k.basarili ? 'Basarili' : 'Baraj Alti'}`
    );
    const blob = new Blob(['\uFEFF' + [baslik, ...satirlar].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `657-on-parmak-sonuclari-${istanbulBugun()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Gerçek sınav kuralı: kopyala-yapıştır engeli
  elGiris.addEventListener('paste', (e) => e.preventDefault());

  elGiris.addEventListener('input', () => {
    if (durum === 'hazir' && elGiris.value.length > 0) {
      calismayiBaslat();
    }
    if (durum === 'calisiyor') {
      if (calismaYontemi === 'hatasiz' && oturumModu !== 'sinav') {
        const mevcut = elGiris.value;
        if (mevcut.length > beklenenOncekiDeger.length) {
          const beklenen = hedefMetin.slice(0, mevcut.length);
          if (mevcut !== beklenen) {
            elGiris.value = beklenenOncekiDeger;
            elMetinAlani.classList.add('is-hata-bekle');
            window.setTimeout(() => elMetinAlani.classList.remove('is-hata-bekle'), 180);
            const siradaki = hedefMetin[beklenenOncekiDeger.length];
            if (siradaki !== undefined) {
              bilgiBadgeGuncelle(`Hatasız Ritim · Beklenen tuş: "${siradaki === ' ' ? 'BOŞLUK' : siradaki}"`);
            }
            return;
          }
        }
        beklenenOncekiDeger = mevcut;
        bilgiBadgeGuncelle();
      }

      hedefEkraniCiz();
      canliMetrikleriGuncelle();
      siradakiTusuVurgula();
      if (calismaYontemi === 'dikte' && oturumModu !== 'sinav') dikteIlerlemeyiKontrolEt();

      const yazilanSayisi = elGiris.value.trim().split(/\s+/).filter(Boolean).length;
      const blokBitti =
        hedefKelimeler.length > 0 &&
        yazilanSayisi >= hedefKelimeler.length &&
        (/\s$/.test(elGiris.value) || elGiris.value.trimEnd().length >= hedefMetin.length);

      if (calismaYontemi === 'blok' && oturumModu !== 'sinav' && blokBitti) {
        blokGecmisiYazilan.push(elGiris.value.trim());
        if (aktifBlokIdx + 1 < bloklar.length) {
          aktifBlokIdx++;
          hedefMetin = bloklar[aktifBlokIdx];
          hedefKelimeler = hedefMetin.split(/\s+/);
          elGiris.value = '';
          beklenenOncekiDeger = '';
          bilgiBadgeGuncelle();
          hedefEkraniCiz();
          siradakiTusuVurgula();
          return;
        }
        sinaviBitir();
        return;
      }

      // Hedef metnin tamamı yazıldıysa otomatik bitir
      if (hedefKelimeler.length > 0 && yazilanSayisi >= hedefKelimeler.length && /\s$/.test(elGiris.value)) {
        sinaviBitir();
      }
    }
  });

  elGiris.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && silmeKilitli && oturumModu !== 'sinav') {
      e.preventDefault();
      bilgiBadgeGuncelle('Silme kilidi açık — geri almadan devam edin');
      return;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === ' ') klavyeSesiCal('bosluk');
      else if (e.key === 'Backspace') klavyeSesiCal('sil');
      else if (e.key.length === 1) klavyeSesiCal('normal');

      if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
        const simdi = performance.now();
        if (durum === 'calisiyor' || durum === 'hazir') {
          if (durum === 'calisiyor' && sonVurusZamani > 0) {
            const dtMs = simdi - sonVurusZamani;
            if (dtMs >= 15 && dtMs <= 2000) {
              const gecenSn = aktifGecenSnAl();
              tusVuruslari.push({ key: e.key, dtMs, sn: gecenSn });
            }
          }
          sonVurusZamani = simdi;
        }
      }
    }
    if (!elSanalKlavye.hidden) {
      const k = e.key === ' ' ? ' ' : e.key.toLocaleLowerCase('tr-TR');
      const keyEl = elSanalKlavye.querySelector<HTMLElement>(
        `.op-kb__key[data-key="${CSS.escape(k)}"]`
      );
      if (keyEl) {
        keyEl.classList.add('is-pressed');
        window.setTimeout(() => keyEl.classList.remove('is-pressed'), 130);
      }
    }
  });

  // Başlangıç yüklemesi
  sesDurumunuUygula(sesAcik);
  tamEkranArayuzGuncelle();
  klavyeCiz();
  gecmisiCiz();
  hataliPaneliGuncelle();

  Promise.all([
    fetch(yerelYol('/veri/klavye-metinleri.json')).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    }),
    fetch(yerelYol('/veri/klavye-zorluk-ve-sik-200.json'))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ])
    .then(([paket, zorlukPaket]: [VeriPaketi, ZorlukPaketi | null]) => {
      veri = paket;
      zorlukVerisi = zorlukPaket;
      const zorParam = Number(new URLSearchParams(window.location.search).get('zorNo'));
      if (Number.isInteger(zorParam) && zorParam >= 1 && zorParam <= 5) {
        aktifZorNo = zorParam;
      }
      elGrup.innerHTML = '';
      for (const g of paket.gruplar) {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = `${g.baslik} (${g.ogeler.length} metin)`;
        elGrup.append(opt);
      }
      // URL query parametrelerini uygula (?id=zabit-katibi-2022-19&sure=180&mod=imlasiz&klavye=f)
      const params = new URLSearchParams(window.location.search);
      const qId = metinIdCoz(params.get('id'), paket.gruplar);
      const qGrup = params.get('grup');
      const qMetin = Number(params.get('metin'));
      if (qId) {
        aktifGrupId = qId.grupId;
        aktifMetinIdx = qId.idx;
      } else {
        if (qGrup && paket.gruplar.some((g) => g.id === qGrup)) {
          aktifGrupId = qGrup;
        } else {
          aktifGrupId = paket.gruplar[0]?.id ?? 'pgm-2026';
        }
        aktifMetinIdx = Number.isInteger(qMetin) && qMetin >= 1 ? qMetin - 1 : 0;
      }
      elGrup.value = aktifGrupId;
      metinListesiniDoldur();

      const paylasilan = paylasimParamsOku(params);
      if (paylasilan.sure) {
        sureSaniye = paylasilan.sure;
        kalanSaniye = paylasilan.sure;
        elSureBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.opSure) === sureSaniye)));
      }
      if (paylasilan.mod) {
        yazimModu = paylasilan.mod;
        elModBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opMod === yazimModu)));
      }
      if (paylasilan.yontem && elYontemBtns.some((b) => b.dataset.opYontem === paylasilan.yontem)) {
        calismaYontemi = paylasilan.yontem;
        elYontemBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opYontem === calismaYontemi)));
        if (elDikteKap) elDikteKap.hidden = calismaYontemi !== 'dikte';
        if (elDikteTekrar) elDikteTekrar.hidden = calismaYontemi !== 'dikte';
      }
      if (paylasilan.ekran && elGorunumBtns.some((b) => b.dataset.opGorunum === paylasilan.ekran)) {
        gorunumModu = paylasilan.ekran;
        root.dataset.gorunum = gorunumModu;
        elGorunumBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opGorunum === gorunumModu)));
      }
      if (paylasilan.klavye) {
        klavyeDuzeni = paylasilan.klavye;
        elKlavyeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opKlavyeDuzen === klavyeDuzeni)));
        klavyeCiz();
      }
      if (paylasilan.tempo !== null) {
        tempoDbk = paylasilan.tempo;
        if (elTempoSec) elTempoSec.value = String(tempoDbk);
      }
      if (paylasilan.silme !== null) {
        silmeKilitli = paylasilan.silme;
        if (elSilmeKilitChk) elSilmeKilitChk.checked = silmeKilitli;
      }
      if (paylasilan.oturum) {
        oturumModu = paylasilan.oturum;
        elSahne.dataset.oturumModu = oturumModu;
        elSahne.dataset.sureGizli = String(oturumModu === 'sinav' && !sinavSureGoster);
        elOturumModuBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opOturumModu === oturumModu)));
      }

      if (qId || qGrup || paylasilan.sure || paylasilan.mod || paylasilan.yontem) {
        aktifPaylasimNotu = `Paylaşılan bağlantı · ${guncelPaylasimBilgisi().ozet}`;
      }

      metniYukle();
      enZorMetinleriCiz();
      hataliPaneliGuncelle();
      ozetCipGuncelle();
      elYukleniyor.hidden = true;
    })
    .catch(() => {
      elYukleniyor.textContent = 'Metin arşivi yüklenemedi. Sayfayı yenileyerek tekrar deneyebilirsiniz.';
    });

  // Seçili sınav grubunu çevrimdışı .txt paketi olarak indir
  root.querySelector<HTMLButtonElement>('[data-op-paket-indir]')?.addEventListener('click', () => {
    if (!veri) return;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup) return;
    const metinler = grup.ogeler.map((o, i) => `--- METİN ${i + 1} (${o.k} kelime) ---\n${veri!.metinler[o.t] ?? ''}`);
    const icerik = [
      `657.com.tr — On Parmak Resmî Sınav Metinleri Paketi`,
      `Grup: ${grup.baslik} (${grup.ogeler.length} metin)`,
      `Kaynak: https://onparmak.657.com.tr/`,
      '='.repeat(70),
      '',
      ...metinler,
    ].join('\n\n');
    const blob = new Blob([icerik], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `657-onparmak-${grup.id}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  // Zamanlı Canlı Klavye Sınavı & Sıralama (Leaderboard)
  canliSinavBagla(root.querySelector<HTMLElement>('[data-op-canli-root]'), 'klavye', () => {
    if (sonSonuc) {
      return {
        skor: sonSonuc.netKelime,
        dogru: sonSonuc.dogruKelime,
        yanlis: sonSonuc.hataliKelime,
        sureSn: gecmisOku()[0]?.sure ?? 180,
        detay: `${klavyeDuzeni.toUpperCase()} klavye · %${sonSonuc.dogrulukYuzdesi} doğruluk`,
      };
    }
    const gecmis = gecmisOku();
    const son = gecmis[0];
    if (!son) return null;
    return {
      skor: son.net,
      dogru: son.dogru,
      yanlis: son.hatali,
      sureSn: son.sure,
      detay: `${klavyeDuzeni.toUpperCase()} klavye · %${son.dogruluk}`,
    };
  });

  const odakMap: Record<string, string> = { canli: '#op-canli-sinav', arsiv: '#op-arsiv', kriterler: '#op-kriterler' };
  const odakTarget = odakMap[root.dataset.opOdak || ''];
  if (odakTarget) {
    const el = document.querySelector<HTMLElement>(odakTarget);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}
