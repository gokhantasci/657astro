import { sinavAyari } from '../lib/onparmak-sinav-ayari';
import { elRehberi } from './on-parmak-eller';
import { gunlukPlan } from '../lib/onparmak-gunluk-plan';
import { planDevamHtml } from '../lib/onparmak-plan-gorunum';
import { aracKullanildi } from './hesaplama-sayaci';
import { yerindeListe } from './arama-konumu';
import { GECMIS_KAYIT_SINIRI } from '../lib/onparmak-gecmis-yedek';
import { canliSinavBagla } from './canli-sinav';
import { gunlukKelimeSay, gunlukMetinGirisiniOlc } from '../lib/onparmak-gunluk';
import { konus, sus, sesSeciciKur, hazirSesSecili } from '../lib/onparmak-dikte-ses';
import { harfRengi, sahneOlustur } from '../lib/onparmak-sahne';
import { tekrarBolumu, type Ekran, type Kare } from '../lib/onparmak-tekrar-video';
import { SIRALAMA_SURELERI, siralamaSuresiniSec, sureAdi, siralamaDenemesiAc, siralamaDenemesiGonder, type SiralamaDenemesi, DOGRULANMADI } from '../lib/onparmak-siralama';
import { platformSayacYenile } from './platform-sayac';
import {
  kronometreSesiCal,
  metronomOlustur,
  sesProfiliKaydet,
  sesProfiliOku,
  yeniYaziSesi,
  tusVurusSesiCal,
  type SesProfili,
} from '../lib/onparmak-ses';
import {
  enYavasIkililer,
  enYavasHarfler,
  telemetriOku,
  telemetriVuruslariKaydet,
  tusUstalikListesi,
  tutarlilikVePatlamaHesapla,
} from '../lib/onparmak-telemetri';
import { donemOrtalamalariHesapla, donemOrtalamalariKartHTML } from '../lib/onparmak-istatistik';
import {
  metinHazirla,
  sinavDegerlendir,
  type DegerlendirmeSonucu,
  type YazimModu,
} from '../lib/klavye-degerlendirme';
import {
  KLAVYE_E,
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
  aktifTemaOku,
  gorunumAyarKaydet,
  gorunumAyarOku,
  gorunumAyarUygula,
  temaUygula,
  tercihKaydet,
  tercihOku,
  tercihSifirla,
  zayifTuslarV2Kaydet,
  zayifTuslarV2Oku,
  type GorunumAyarlari,
  type ImlecBicimi,
  type OnParmakTema,
  type YaziTipiTercihi,
} from '../lib/onparmak-depo';
import {
  adaptifKocCalismasiUret,
  bloklaraBol,
  enSik200AkisiUret,
  heceRitmiUret,
  HEDEF_EGZERSIZLER,
  hedefEgzersizMetni,
  hedefEgzersizMi,
  metinIdCoz,
  sikKelimeAkisiUret,
  tempoHedefKelimeIdx,
  zayifIkiliCalismasiUret,
  yavasHarfCalismasiUret,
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
  gecenSn?: number;
  gunlukOlcumeEklendi?: boolean;
  yazilanKelime?: number;
  grup: string;
  grupId?: string;
  metinIdx?: number;
  metin: string;
  sure: number;
  net: number;
  dogru: number;
  hatali: number;
  atlanan: number;
  dks: number;
  dogruluk: number;
  hataOrani?: number;
  basarili: boolean;
  klavye?: KlavyeDuzeni;
  stil?: GorunumModu;
  tur?: 'sinav' | 'calisma' | 'hiz' | 'ders' | 'oyun';
  imla?: string;
  yontem?: string;
  tutarlilik?: number;
  patlamaDks?: number;
  hataliKelimeler?: { beklenen: string; yazilan: string }[];
}

type GorunumModu =
  | 'klasik'
  | 'akis'
  | 'satirici'
  | 'tek-kelime'
  | 'kayan-satir'
  | 'rehberli'
  | 'kor'
  | 'zen';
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
  'eksik-son-kelime': 'Süre dolduğunda yarım kalan son kelime (puan dışı)',
};

const htmlKac = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
  );

const STORAGE_KEY = '657:onparmak:gecmis';
const STATS_KEY = '657:onparmak:metin-istatistik';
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
  const elMetinAra = root.querySelector<HTMLInputElement>('[data-op-metin-ara]');
  const elMetinListe = root.querySelector<HTMLUListElement>('[data-op-metin-liste]');
  const listeyiAyarla = elMetinAra && elMetinListe ? yerindeListe(elMetinAra, elMetinListe) : null;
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
  const elHizliSure = root.querySelector<HTMLSelectElement>('[data-op-hizli-sure]');
  const elHizliMod = root.querySelector<HTMLSelectElement>('[data-op-hizli-mod]');
  const elHizliKlavyeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-hizli-klavye]')];
  const elHizliBaslat = root.querySelector<HTMLButtonElement>('[data-op-hizli-baslat]');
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
  const elTemaBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-tema]')];
  const elYaziTipiBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-yazi-tipi]')];
  const elImlecBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-op-imlec]')];
  const elGeriSayimChk = root.querySelector<HTMLInputElement>('[data-op-gerisayim-chk]')!;
  const elHataGosterChk = root.querySelector<HTMLInputElement>('[data-op-hatagoster-chk]')!;
  const elSanalKlavyeChk = root.querySelector<HTMLInputElement>('[data-op-sanalklavye-chk]')!;
  const elSesChk = root.querySelector<HTMLInputElement>('[data-op-ses-chk]');
  const elSaatSesChk = root.querySelector<HTMLInputElement>('[data-op-saat-ses-chk]');
  const elSilmeKilitChk = root.querySelector<HTMLInputElement>('[data-op-silme-kilit-chk]');
  const elTempoSec = root.querySelector<HTMLSelectElement>('[data-op-tempo]');
  const elMetronomSec = root.querySelector<HTMLSelectElement>('[data-op-metronom]');
  const elSesProfilSec = root.querySelector<HTMLSelectElement>('[data-op-ses-profil]');
  const metronom = metronomOlustur();
  let metronomBpm = 0;
  let sesProfili: SesProfili = sesProfiliOku();
  if (sesProfili === 'kapali') sesProfili = 'klasik';
  if (elSesProfilSec) elSesProfilSec.value = sesProfili;
  const elDikteKap = root.querySelector<HTMLElement>('[data-op-dikte-kap]');
  const elDikteHizSec = root.querySelector<HTMLSelectElement>('[data-op-dikte-hiz]');
  const elDikteSesHizSec = root.querySelector<HTMLSelectElement>('[data-op-dikte-ses-hiz]');
  const elDikteTekrar = root.querySelector<HTMLButtonElement>('[data-op-dikte-tekrar]');
  const elZenBtn = root.querySelector<HTMLButtonElement>('[data-op-zen]');
  const elZenCikBtn = root.querySelector<HTMLButtonElement>('[data-op-zen-cik]');
  const elSesBtn = root.querySelector<HTMLButtonElement>('[data-op-ses-btn]');
  const elSaatSesBtn = root.querySelector<HTMLButtonElement>('[data-op-saat-ses-btn]');
  const elKbToggleBtn = root.querySelector<HTMLButtonElement>('[data-op-kb-toggle]');
  const elModalKlavyeChk = root.querySelector<HTMLInputElement>('[data-op-modal-klavye]');
  const elTamEkranBtn = root.querySelector<HTMLButtonElement>('[data-op-tamekran]')!;
  const elTamEkranAcBtn = root.querySelector<HTMLButtonElement>('[data-op-tamekran-ac]');
  const elTamEkranCikBtn = root.querySelector<HTMLButtonElement>('[data-op-tamekran-cik]');
  const elSinavKapatBtn = root.querySelector<HTMLButtonElement>('[data-op-sinav-kapat]');
  const elSahne = root.querySelector<HTMLElement>('[data-op-sahne]')!;
  const elEgzersiz = elSahne.querySelector<HTMLElement>('[data-op-egzersiz]')!;
  const elEgzersizAdi = elEgzersiz.querySelector<HTMLElement>('[data-op-egzersiz-adi]')!;
  const uygulamaKoku = location.pathname.startsWith('/on-parmak-app/') ? '/on-parmak-app' : '';
  elEgzersiz.querySelector('a')!.href = uygulamaKoku + '/egzersizler/';
  elSahne.querySelector('[data-op-duello-ac]')?.addEventListener('click', () => {
    const text = hedefMetin.trim();
    try {
      if (text.length >= 20) sessionStorage.setItem('657:duello:prefill', JSON.stringify({title:'Sınav Metni Düellosu', text}));
    } catch { /* Depolama kapalıyken de oda listesi açılır. */ }
    location.assign(uygulamaKoku + '/duello/');
  });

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
  const eller = elRehberi(elSahne, elGiris);
  const elTamEkranOnay = root.querySelector<HTMLDialogElement>('[data-op-tamekran-onay]');
  const elModalModRadios = elTamEkranOnay ? [...elTamEkranOnay.querySelectorAll<HTMLInputElement>('input[name="opModalMod"]')] : [];
  const elSinavAyarlarAlani = elTamEkranOnay?.querySelector<HTMLElement>('[data-op-sinav-ayarlar-alani]');
  const elSureGosterSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-sure-goster-sec]');
  const elOrtamSesSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-ortam-ses-sec]');
  const elKaydirmaSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-kaydirma-sec]');
  const elSinavTamEkranSec = elTamEkranOnay?.querySelector<HTMLSelectElement>('[data-op-sinav-tamekran-sec]');
  const elSanalKlavye = root.querySelector<HTMLElement>('[data-op-klavye]')!;
  let sahne: ReturnType<typeof sahneOlustur> | null = null;
  const YARDIM_AYAR = '657:onparmak:yardim';
  const elStereo = document.querySelector<HTMLInputElement>('[data-op-stereo]');
  if (elStereo) {
    elStereo.checked = tercihOku().stereo;
    elStereo.addEventListener('change', () => tercihKaydet({ stereo: elStereo.checked }));
  }
  let yardim = (() => { try { return localStorage.getItem(YARDIM_AYAR) || 'surekli'; } catch { return 'surekli'; } })();
  let yardimZamanlayici: number[] = [];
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
  const kayitliTercih = tercihOku();
  let aktifGrupId = kayitliTercih.grupId || 'pgm-2026';
  let aktifMetinIdx = kayitliTercih.metinIdx || 0;
  let ozelHamMetin: string | null = null;
  let ozelBaslik = 'Özel Metin';

  let sureSaniye = kayitliTercih.sure;
  let kalanSaniye = kayitliTercih.sure;
  let yazimModu: YazimModu = kayitliTercih.imla;
  let gorunumModu: GorunumModu = kayitliTercih.stil;
  let oturumModu: OturumModu = 'calisma';
  let calismaYontemi: CalismaYontemi = 'standart';
  const egzersizImlaSabit = () => oturumModu === 'calisma' && hedefEgzersizMi(calismaYontemi)
    && 'seviyeler' in HEDEF_EGZERSIZLER[calismaYontemi];
  const etkinYazimModu = () => egzersizImlaSabit() ? 'imlali' : yazimModu;
  let klavyeDuzeni: KlavyeDuzeni = kayitliTercih.klavye;
  root.dataset.gorunum = gorunumModu;
  root.dataset.boyut = kayitliTercih.boyut;
  elSureBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.opSure) === sureSaniye)));
  elModBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opMod === yazimModu)));
  elGorunumBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opGorunum === gorunumModu)));
  elKlavyeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opKlavyeDuzen === klavyeDuzeni)));
  elBoyutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opBoyut === kayitliTercih.boyut)));
  let zenModu = false;
  let tempoDbk = 0;
  let silmeKilitli = false;
  let dikteAyar: DikteAyar = dikteAyarOku(typeof localStorage !== 'undefined' ? localStorage : null);
  let dikteOkunanIdx = 0;
  let dikteSonParcaBaslangic = 0;
  let dikteBeklemeId: number | null = null;
  let dikteKonusuyor = false;
  let dikteOturumNo = 0;
  let gorunumAyar: GorunumAyarlari =
    typeof localStorage !== 'undefined'
      ? gorunumAyarOku(localStorage)
      : { fontFamily: 'sans', cursorStyle: 'line', errStyle: 'bg' };
  gorunumAyarUygula(gorunumAyar);
  elTemaBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opTema === aktifTemaOku())));
  elYaziTipiBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opYaziTipi === gorunumAyar.fontFamily)));
  elImlecBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opImlec === gorunumAyar.cursorStyle)));
  if (elDikteHizSec) elDikteHizSec.value = dikteAyar.tempo;
  if (elDikteSesHizSec) elDikteSesHizSec.value = String(dikteAyar.sesHizi);

  let sinavSureGoster = true;
  let sinavOrtamSes = true;
  let sinavKaydirmaModu: KaydirmaModu = 'optimize';
  let sinavTamEkran = true;

  let tamKaynakMetin = '';
  let hamKaynakMetin = '';
  let bloklar: string[] = [];
  let aktifBlokIdx = 0;
  // Süre dolmadan metin biterse aynı metin baştan eklenir; `tur` kaçıncı kez yazıldığını tutar.
  let tur = 1;
  let turMetni = '';
  let ilkTur = '';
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
    if (typeof localStorage === 'undefined') return [];
    const map = zayifTuslarV2Oku(localStorage, klavyeDuzeni);
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([tus]) => tus);
  }

  function zayifTuslariKaydet(yeni: { tus: string; hata: number }[]) {
    if (!yeni.length || typeof localStorage === 'undefined') return;
    const temiz = yeni
      .map((item) => ({ tus: item.tus.toLocaleLowerCase('tr-TR'), hata: item.hata }))
      .filter((item) => item.tus.length === 1);
    if (temiz.length) zayifTuslarV2Kaydet(localStorage, klavyeDuzeni, temiz);
  }

  function guncelPaylasimAyarlari(): PaylasimAyarlari {
    return {
      grupId: aktifGrupId,
      metinIdx: aktifMetinIdx,
      sureSaniye,
      yazimModu: etkinYazimModu(),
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
    susturDugmesiniGuncelle();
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
      'zayif-ikili': 'Zayıf İkililer (Bigram)',
      'yavas-harf': 'Yavaş Harflerim',
      'adaptif-koc': 'Adaptif Koç',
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
      'tek-kelime': 'Tek Kelime',
      'kayan-satir': 'Kayan Satır',
      rehberli: 'Rehberli',
      kor: 'Kör Yazma',
      zen: 'Zen',
    };
    if (elOzetYontem) elOzetYontem.textContent = hedefEgzersizMi(calismaYontemi)
      ? HEDEF_EGZERSIZLER[calismaYontemi].ad : yAd[calismaYontemi];
    const sayiEgzersizi = aktifGrupId === 'rakam-sayi' && calismaYontemi === 'standart';
    elEgzersiz.hidden = oturumModu !== 'calisma' || (!sayiEgzersizi && !egzersizMi());
    elEgzersizAdi.textContent = sayiEgzersizi ? 'Sayılar ve Kanun Maddeleri' : elOzetYontem?.textContent ?? '';
    if (elOzetSure) {
      if (calismaYontemi === 'tamamla') {
        elOzetSure.textContent = 'Kronometre ↑';
      } else {
        const dk = Math.floor(sureSaniye / 60);
        const sn = String(sureSaniye % 60).padStart(2, '0');
        elOzetSure.textContent = `${dk}:${sn}`;
      }
    }
    const etkinImla = etkinYazimModu();
    if (elOzetMod) elOzetMod.textContent = mAd[etkinImla] ?? etkinImla;
    if (elHizliSure) elHizliSure.value = String(sureSaniye);
    siralamaSuresiniSec(sureSaniye);
    const altSure = root!.querySelector<HTMLSelectElement>('[data-op-alt-sure]');
    const altMod = root!.querySelector<HTMLSelectElement>('[data-op-alt-mod]');
    const altKlavye = root!.querySelector<HTMLSelectElement>('[data-op-alt-klavye]');
    if (altSure) altSure.value = String(sureSaniye);
    if (altMod) { altMod.value = etkinImla; altMod.disabled = egzersizImlaSabit(); }
    if (altKlavye) altKlavye.value = klavyeDuzeni;
    if (elHizliMod) {
      elHizliMod.value = etkinImla;
      elHizliMod.disabled = egzersizImlaSabit();
    }
    elModBtns.forEach((btn) => {
      btn.disabled = egzersizImlaSabit();
      btn.setAttribute('aria-pressed', String(btn.dataset.opMod === etkinImla));
    });
    elHizliKlavyeBtns.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.opHizliKlavye === klavyeDuzeni))
    );
    if (elOzetKlavye) {
      elOzetKlavye.textContent =
        klavyeDuzeni === 'q' ? 'Türkçe Q' : klavyeDuzeni === 'e' ? 'Türkçe E' : 'Türkçe F';
    }
    if (elOzetEkran) elOzetEkran.textContent = gAd[gorunumModu] ?? gorunumModu;
    if (elOzetEk) {
      const ekler: string[] = [];
      if (tempoDbk > 0) ekler.push(`${tempoDbk * 3} Baraj`);
      if (metronomBpm > 0) ekler.push(`${metronomBpm} BPM`);
      if (silmeKilitli) ekler.push('Silme Kilitli');
      if (sesAcik) ekler.push('Klavye Sesi');
      if (!saatSesiAcik) ekler.push('Saat Sessiz');
      if (ekler.length > 0) {
        elOzetEk.textContent = ekler.join(' · ');
        elOzetEk.hidden = false;
      } else {
        elOzetEk.hidden = true;
      }
    }
    if (kullaniciAyarDegistirdi) {
      tercihKaydet({
        klavye: klavyeDuzeni,
        sure: sureSaniye,
        imla: yazimModu,
        stil: gorunumModu,
        grupId: aktifGrupId,
        metinIdx: aktifMetinIdx,
        boyut: (root?.dataset.boyut as 'kucuk' | 'orta' | 'buyuk') || 'orta',
        ses: sesAcik,
        kronometreSesi: saatSesiAcik,
      });
    }
  }

  let saatSesiAcik = kayitliTercih.kronometreSesi;

  // Tek dokunuşla bütün sesler: klavye, salon uğultusu ve saat. Geri açınca önceki seçim döner.
  const elSusturBtn = root.querySelector<HTMLButtonElement>('[data-op-sustur]');
  let susturmaOncesi = { ses: false, saat: true, salon: true };
  const hepsiSessiz = () => !saatSesiAcik && !sesAcik && !(oturumModu === 'sinav' && sinavOrtamSes);
  function susturDugmesiniGuncelle() {
    if (!elSusturBtn) return;
    const sessiz = hepsiSessiz();
    elSusturBtn.setAttribute('aria-pressed', String(sessiz));
    elSusturBtn.textContent = sessiz ? '🔊 Sesi aç' : '🔇 Sesi kapat';
  }

  function saatSesiDurumunuUygula(acik: boolean) {
    saatSesiAcik = acik;
    if (elSaatSesChk) elSaatSesChk.checked = acik;
    if (elSaatSesBtn) {
      elSaatSesBtn.setAttribute('aria-pressed', String(acik));
      elSaatSesBtn.textContent = acik ? 'Saat: Açık' : 'Saat: Kapalı';
    }
    tercihKaydet({ kronometreSesi: acik });
    ozetCipGuncelle();
    susturDugmesiniGuncelle();
  }

  function sesDurumunuUygula(acik: boolean) {
    sesAcik = acik;
    if (elSesChk) elSesChk.checked = acik;
    sesButonunuGuncelle();
    tercihKaydet({ ses: acik });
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
    tusVurusSesiCal(true, sesProfili, tur);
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
    // Sitenin tek klavyesi: tekrar ve videoyla aynı klavye ve el çizimi.
    sahne = sahneOlustur(elSanalKlavye, klavyeDuzeni);
    siradakiTusuVurgula();
  }

  // "Azalarak": yeterince oturmuş tuşta ipucu gizlenir, hata yapılınca geri gelir.
  let ustaTuslar = { duzen: '', an: 0, liste: new Set<string>() };
  function ipucuGorunur(ch: string) {
    if (yardim === 'surekli') return true;
    if (yardim !== 'azalarak') return false;
    const yazilan = elGiris.value.split(/\s+/);
    const sira = yazilan.length - 1;
    if (!(hedefKelimeler[sira] ?? '').startsWith(yazilan[sira])) return true;
    if (ustaTuslar.duzen !== klavyeDuzeni || Date.now() - ustaTuslar.an > 5000) {
      ustaTuslar = { duzen: klavyeDuzeni, an: Date.now(), liste: new Set(tusUstalikListesi(telemetriOku(localStorage, klavyeDuzeni), klavyeDuzeni)
        .filter((t) => t.dogru + t.hata >= 20 && t.guven >= 80 && t.dogruluk >= 95).map((t) => t.tus)) };
    }
    return !ustaTuslar.liste.has(ch.toLocaleLowerCase('tr-TR'));
  }

  /** "Yardım: Sürekli" iken sıradaki harfin altı, basacak parmağın rengiyle çizilir. */
  function parmakCizgisi(el: HTMLElement, ch: string) {
    if (!ipucuGorunur(ch)) return;
    const renk = harfRengi(klavyeDuzeni, ch);
    if (!renk) return;
    el.dataset.parmakCizgisi = '';
    el.style.boxShadow = `0 3px 0 ${renk}`; // yalnız boyama: sayfa düzeni yeniden hesaplanmaz
  }

  function siradakiTusuVurgula() {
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
    yardimZamanlayici.forEach((z) => window.clearTimeout(z));
    yardimZamanlayici = [];
    // Aşama 0: ipucu yok, 1: yalnız tuş, 2: tuş ve parmak.
    const goster = (asama: 0 | 1 | 2) => {
      eller.goster(asama === 2 ? nextChar : '', klavyeDuzeni);
      sahne?.goster(asama ? nextChar : '', asama === 1);
      if (!elParmakIpucu || !nextChar || elSanalKlavye.hidden) return;
      const satirlar = klavyeDuzeni === 'q' ? KLAVYE_Q : klavyeDuzeni === 'e' ? KLAVYE_E : KLAVYE_F;
      const tanim = satirlar.flat().find((x) => x.ch === nextChar);
      const tus = `Sıradaki tuş: "${nextChar === ' ' ? 'BOŞLUK' : nextChar.toLocaleUpperCase('tr-TR')}"`;
      if (!asama) elParmakIpucu.textContent = yardim === 'kapali' ? 'Yardım kapalı.' : 'Duraksarsanız tuş ve parmak gösterilir.';
      else if (tanim) elParmakIpucu.textContent = asama === 1 ? tus : `${tus} · Parmak: ${PARMAK_ADLARI[tanim.parmak]}`;
    };
    if (yardim !== 'bekleyince') {
      goster(yardim === 'kapali' || (yardim === 'azalarak' && !ipucuGorunur(nextChar)) ? 0 : 2);
      return;
    }
    goster(0);
    // Eşik kişinin kendi hızından gelir; hızlı yazanda titreşmesin diye alt sınır var.
    const sureler = tusVuruslari.slice(-40).map((v) => v.dtMs).filter(Boolean).sort((a, b) => a - b);
    const orta = sureler[sureler.length >> 1] ?? 400;
    yardimZamanlayici = [
      window.setTimeout(() => goster(1), Math.max(800, orta * 1.5)),
      window.setTimeout(() => goster(2), Math.max(1800, orta * 3)),
    ];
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
      'sik-kelime': 'Sık Kelime Akışı',
      'zayif-tus': 'Zayıf Tuşlarım (Adaptif Pratik)',
      'zayif-ikili': 'Zayıf İkililer (N-gram / Bigram Gecikme Odak)',
      'yavas-harf': 'Yavaş harflerin yoğun olduğu Türkçe kelimeler',
      'adaptif-koc': 'Adaptif Koç (Keybr Harf Güveni + Bigram)',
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
    const metin = hedefEgzersizMi(calismaYontemi) ? HEDEF_EGZERSIZLER[calismaYontemi].aciklama
      : (yontemMesaj[calismaYontemi] ?? aktifPaylasimNotu);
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
    sus();
  }

  /** Seslendirilecek kelimeler: imlasız yazımda da kayıtlar özgün metinden bulunur. */
  function okunacakKelimeler(): string[] {
    const ozgun = hamKaynakMetin.split(/\s+/).filter(Boolean);
    const hazirlanan = tamKaynakMetin.split(/\s+/);
    const ayni = ozgun.length === hazirlanan.length && hedefKelimeler.every((k, i) => k === hazirlanan[i]);
    return ayni ? ozgun.slice(0, hedefKelimeler.length) : hedefKelimeler;
  }

  function dikteSonrakiParcaOku(baslangicIdx?: number) {
    if (!hedefKelimeler.length) return;
    if (dikteBeklemeId !== null) {
      window.clearTimeout(dikteBeklemeId);
      dikteBeklemeId = null;
    }
    let hedefBaslangic = baslangicIdx !== undefined ? Math.max(0, baslangicIdx) : dikteOkunanIdx;
    if (hedefBaslangic >= hedefKelimeler.length) return;

    const canliDks = durum === 'calisiyor' ? canliMetrikleriGuncelle().dks : 0;
    const tempo = hesaplaDikteTempo(dikteAyar, canliDks);
    const okunacak = okunacakKelimeler();
    // Hazır kayıtlar metin başından üçer kelimeliktir (45 DBK kuralı); başlangıç parça sınırına çekilir.
    const hazir = hazirSesSecili();
    if (hazir) {
      let sinir = 0;
      for (let p = dikteSonrakiParca(okunacak, 0, 45); p.sonrakiIdx <= hedefBaslangic; p = dikteSonrakiParca(okunacak, sinir, 45)) sinir = p.sonrakiIdx;
      hedefBaslangic = sinir;
    }
    const parca = dikteSonrakiParca(okunacak, hedefBaslangic, hazir ? 45 : tempo.hedefDbk);
    if (!parca.metin) return;

    dikteOturumNo++;
    const gecerliOturum = dikteOturumNo;
    dikteSonParcaBaslangic = hedefBaslangic;
    dikteOkunanIdx = parca.sonrakiIdx;
    dikteKonusuyor = true;

    const bitti = () => {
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
    bilgiBadgeGuncelle(
      dikteAyar.tempo === 'otomatik'
        ? `Sesli Dikte · Kişiye Uyarlı (${tempo.hedefDbk} DBK)`
        : `Sesli Dikte · ${dikteAyar.tempo} DBK (${tempo.sesHizi}×)`
    );
    konus(parca.metin, tempo.sesHizi, {
      bitti,
      hata: () => { if (gecerliOturum === dikteOturumNo) dikteKonusuyor = false; },
      durum: bilgiBadgeGuncelle,
    });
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
      dikteDurdur(false);
      konus(geciciKelimeler, dikteAyar.sesHizi);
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
    const hataliDetayHref = window.location.pathname.startsWith('/on-parmak-app')
      ? '/on-parmak-app/hatali-kelimeler/'
      : '/hatali-kelimeler/';
    const kartlarHtml = aktifler.length
      ? `<div class="op-hk-grid">${aktifler
          .slice(0, 4)
          .map((k) => {
            const oran =
              k.tekrarToplam > 0 ? Math.round((k.tekrarDogru / k.tekrarToplam) * 100) : 0;
            const benzer = benzerKelimeleriBul(k.kelime, sozluk, 0.6, 5);
            const metin = (deger: string) =>
              deger.replace(/[&<>]/g, (isaret) =>
                isaret === '&' ? '&amp;' : isaret === '<' ? '&lt;' : '&gt;',
              );
            return `<div class="op-hk-kart">
              <strong class="op-hk-kelime">${metin(k.kelime)}</strong>
              <div class="op-hk-oran">
                <span>${k.hataSayisi} hata</span>
                <span>Tekrar: ${k.tekrarToplam > 0 ? `${k.tekrarDogru}/${k.tekrarToplam} (%${oran})` : 'henüz yok'}</span>
              </div>
              <div class="op-hk-benzer">
                <span>Benzer kelimeler (≥ %60)</span>
                ${benzer.length ? `<ul>${benzer.map((kelime) => `<li>${metin(kelime)}</li>`).join('')}</ul>` : '<span>Henüz öneri yok.</span>'}
              </div>
            </div>`;
          })
          .join('')}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px">
            <small style="color:var(--op-muted,var(--color-muted))">${
              aktifler.length > 4
                ? `En öncelikli 4 kelime gösteriliyor (toplam ${aktifler.length} aktif hatalı kelime).`
                : `Toplam ${aktifler.length} aktif hatalı kelime.`
            }</small>
            <a class="op-kb-btn" style="text-decoration:none" href="${hataliDetayHref}">Tümü ve Detaylar (${aktifler.length}) →</a>
          </div>`
      : '';
    const ustaHtml = depo.ustalasilanlar.length
      ? `<div class="op-hk-usta"><strong>✓ %95+ Başarıyla Çıkarılanlar (${depo.ustalasilanlar.length}):</strong> ${depo.ustalasilanlar
          .slice(0, 8)
          .map((u) => `${u.kelime} (%${u.oran})`)
          .join(', ')}${depo.ustalasilanlar.length > 8 ? ` … <a href="${hataliDetayHref}">tümünü gör →</a>` : ''}</div>`
      : '';
    elHataliListe.innerHTML = kartlarHtml + ustaHtml;
  }

  let sonSecim = '';
  function metniYukle() {
    const secim = ozelHamMetin === null ? aktifGrupId+':'+aktifMetinIdx : 'ozel';
    const ayar = ozelHamMetin === null && !egzersizMi() && sinavAyari(aktifGrupId);
    // Resmî süre ve imla yalnız sınav grubu değişince gelir; aynı grupta metin değiştirmek seçimi bozmaz.
    if (ayar && secim.split(':')[0] !== sonSecim.split(':')[0]) {
      sureSaniye = (!sonSecim && paylasilan.sure) || ayar.sure;
      yazimModu = (!sonSecim && paylasilan.mod) || ayar.imla;
      elSureBtns.forEach(b => b.setAttribute('aria-pressed',String(Number(b.dataset.opSure)===sureSaniye)));
      elModBtns.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.opMod===yazimModu)));
      ozetCipGuncelle();
    }
    sonSecim = secim;
    tur = 1;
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
    hamKaynakMetin = ham;
    bloklar = bloklaraBol(tamKaynakMetin, 15);
    aktifBlokIdx = 0;
    blokGecmisiYazilan = [];

    if (oturumModu === 'calisma' && hedefEgzersizMi(calismaYontemi)) {
      hedefMetin = hedefEgzersizMetni(calismaYontemi, klavyeDuzeni);
      bilgi = HEDEF_EGZERSIZLER[calismaYontemi].ad;
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'hatali-kelimeler') {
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
      bilgi = 'Uzun ve Türkçe karakter içeren kelimeler';
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'sik-kelime') {
      hedefMetin = sikKelimeAkisiUret(tamKaynakMetin, 120);
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'zayif-tus') {
      hedefMetin = zayifTusCalismasiUret(tamKaynakMetin, zayifTuslariOku(), 100);
      bilgi = 'Zayıf tuşlara yönelik kelime çalışması';
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'yavas-harf') {
      const harfler = enYavasHarfler(telemetriOku(localStorage, klavyeDuzeni));
      const arsivHavuz = veri?.metinler.join(' ') ?? tamKaynakMetin;
      hedefMetin = yavasHarfCalismasiUret(arsivHavuz, harfler, 100);
      bilgi = harfler.length
        ? `Yavaş harflerim: ${harfler.map(h => h.toLocaleUpperCase('tr-TR')).join(' · ')}`
        : 'Yavaş harf ölçümü için yeterli veri yok · genel Türkçe kelime çalışması';
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'zayif-ikili') {
      const tel = telemetriOku(localStorage, klavyeDuzeni);
      const ikililer = enYavasIkililer(tel, 6).map((x) => x.ham);
      const arsivHavuz = veri?.metinler.slice(0, 20).join(' ') ?? tamKaynakMetin;
      hedefMetin = zayifIkiliCalismasiUret(arsivHavuz, ikililer, 100);
      bilgi = ikililer.length
        ? `Zayıf İkili Odak (${ikililer.slice(0, 5).map((x) => x.toLocaleUpperCase('tr-TR')).join(', ')})`
        : 'Türkçe Kritik İkili Ritmi (N-gram)';
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'adaptif-koc') {
      const tel = telemetriOku(localStorage, klavyeDuzeni);
      const ustalik = tusUstalikListesi(tel, klavyeDuzeni);
      const zayifHarfler = [
        ...ustalik.filter((u) => u.guven < 75).slice(0, 5).map((u) => u.tus),
        ...zayifTuslariOku(),
      ].slice(0, 6);
      const yavasIkili = enYavasIkililer(tel, 4).map((x) => x.ham);
      const arsivHavuz = veri?.metinler.slice(0, 20).join(' ') ?? tamKaynakMetin;
      hedefMetin = adaptifKocCalismasiUret(arsivHavuz, zayifHarfler, yavasIkili, 100);
      bilgi = `Adaptif Koç (${klavyeDuzeni.toLocaleUpperCase('tr-TR')} klavye · ${zayifHarfler.length} harf + ${yavasIkili.length} ikili)`;
    } else if (oturumModu !== 'sinav' && calismaYontemi === 'hece') {
      hedefMetin = heceRitmiUret(tamKaynakMetin, 120);
      bilgi = 'İki ve üç harfli hecelerle ritim çalışması';
    } else {
      hedefMetin = tamKaynakMetin;
    }
    hedefKelimeler = hedefMetin ? hedefMetin.split(/\s+/) : [];
    elKaynakBilgi.textContent = bilgi;
    sifirla(false);
    bilgiBadgeGuncelle();
    paylasimKutusuGuncelle(kullaniciAyarDegistirdi);
    void metinSayaciniGuncelle();
    const siralamaMetni = siralanabilirMetin();
    if (siralamaMetni) document.dispatchEvent(new CustomEvent('op:liderlik-kimlik', { detail: siralamaMetni.t }));
  }

  function aktifMetinKimligi(): string {
    if (oturumModu === 'calisma' && hedefEgzersizMi(calismaYontemi)) return `egzersiz-${calismaYontemi}-${klavyeDuzeni}:1`;
    return ozelHamMetin !== null ? 'ozel-calisma:1' : `${aktifGrupId}:${aktifMetinIdx + 1}`;
  }

  function siralanabilirMetin() {
    if (ozelHamMetin !== null) return;
    return veri?.gruplar.find(g => g.id === aktifGrupId)?.ogeler[aktifMetinIdx];
  }

  function metinSiralamasiniAc() {
    const oge = siralanabilirMetin();
    document.dispatchEvent(new CustomEvent('op:metin-liderlik', {
      detail: { idx: oge?.t, ad: oge ? metinEtiketi(oge, aktifMetinIdx, veri?.metinler[oge.t] ?? '') : '',
        sadeceGor: durum !== 'bitti' && durum !== 'hazir' }
    }));
  }

  root.querySelector('[data-op-liderlik-ac]')?.addEventListener('click', metinSiralamasiniAc);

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
  const metinOzeti = elSahne.querySelector<HTMLElement>('[data-op-metin-ozet]')!;
  const ortalama = metinOzeti.querySelector<HTMLElement>('[data-op-ortalama]')!;
  function arsivOzetiniYaz() {
    const grup = veri?.gruplar.find(g=>g.id===aktifGrupId);
    const oge = grup?.ogeler[aktifMetinIdx];
    metinOzeti.hidden = true;
    if (!veri || !oge || ozelHamMetin !== null || hedefMetin !== tamKaynakMetin) return;
    const sinavlar = veri.gruplar.filter(g=>['HSK','PGM','CTE'].includes(g.kurum) && g.ogeler.some(o=>o.t===oge.t));
    const kelimeler = veri.metinler[oge.t].toLocaleLowerCase('tr-TR').match(/[\p{L}\p{N}]+(?:[’'][\p{L}\p{N}]+)*/gu) ?? [];
    const farkli = new Set(kelimeler);
    metinOzeti.querySelector('[data-op-tekrar]')!.textContent =
      sinavlar.length ? sinavlar.length+' sınavda kullanıldı' : 'Kelime bilgileri';
    metinOzeti.querySelector('[data-op-kelimeler]')!.textContent =
      oge.k+' kelime · '+farkli.size+' farklı kelime · '+kelimeler.filter(k=>k.length>=10).length+' uzun kelime (10+ karakter)';
    metinOzeti.querySelector('[data-op-ilanlar]')!.textContent = sinavlar.map(g=>
      g.kurum+' '+g.yil+' ('+(g.ogeler.findIndex(o=>o.t===oge.t)+1)+'. metin)').join(' · ');
    metinOzeti.hidden = false;
  }
  let sayacIstegi = 0;

  async function metinSayaciniGuncelle() {
    if (!elMetinSayac) return;
    const istek = ++sayacIstegi;
    arsivOzetiniYaz();
    ortalama.textContent = 'Ortalama yükleniyor…';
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
        if (istek !== sayacIstegi || aktifMetinKimligi() !== mid) return;
        if (data?.secili?.metinId === mid) {
          const {toplam,ortalamaNet} = data.secili;
          if (toplam===0) ortalama.textContent='Henüz sonuç yok';
          else if (toplam>0 && Number.isFinite(ortalamaNet))
            ortalama.textContent='Ortalama '+ortalamaNet.toLocaleString('tr-TR',{maximumFractionDigits:1})+' net ('+toplam+' deneme)';
        }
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
    } finally {
      if (istek === sayacIstegi && ortalama.textContent === 'Ortalama yükleniyor…') ortalama.textContent = 'Ortalama alınamadı';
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
          dks: sonuc.dks,
          dogruluk: sonuc.dogrulukYuzdesi,
          basarili: sonuc.basarili,
          tamamlandi: true,
        } as typeof kayitlar[number];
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

  let zorSiraAlan: 'ad' | 'zorluk' | 'bugun' | 'buHafta' | 'buAy' | 'buYil' | 'toplam' = 'zorluk';
  let zorSiraYon: 'asc' | 'desc' = 'desc';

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
      zorlukDeger: number;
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
          zorlukDeger: s.ortalamaHataOrani,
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
          zorlukDeger: a.puan,
          zorlukEtiket: `Zorluk endeksi: ${a.puan}`,
        });
        if (satirlar.length >= 10) break;
      }
    }

    const carpan = zorSiraYon === 'asc' ? 1 : -1;
    satirlar.sort((a, b) => {
      if (zorSiraAlan === 'ad') return a.ad.localeCompare(b.ad, 'tr-TR') * carpan;
      if (zorSiraAlan === 'zorluk') return (a.zorlukDeger - b.zorlukDeger) * carpan;
      return (a[zorSiraAlan] - b[zorSiraAlan]) * carpan;
    });

    const thBtn = (alan: typeof zorSiraAlan, etiket: string) => {
      const aktif = zorSiraAlan === alan;
      const ico = aktif ? (zorSiraYon === 'asc' ? '▲' : '▼') : '⇅';
      const aria = aktif ? (zorSiraYon === 'asc' ? 'ascending' : 'descending') : 'none';
      return `<th aria-sort="${aria}"><button type="button" class="op-sort-btn" data-op-zor-sira="${alan}" data-active="${aktif}">${etiket}<span class="op-sort-ico" aria-hidden="true">${ico}</span></button></th>`;
    };

    elZorListe.innerHTML = `
      <div class="op-tablo-kap">
        <table class="grid op-tablo">
          <thead><tr>${thBtn('ad', 'Metin')}${thBtn('zorluk', 'Zorluk / Hata Oranı')}${thBtn('bugun', 'Bugün')}${thBtn('buHafta', 'Hafta')}${thBtn('buAy', 'Ay')}${thBtn('buYil', 'Yıl')}${thBtn('toplam', 'Toplam')}<th></th></tr></thead>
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
              <td class="num">${r.toplam}</td>
              <td><button type="button" class="btn btn--quiet op-zor-btn" data-op-zor-sec="${r.metinId}">Çalış →</button></td>
            </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;

    elZorListe.querySelectorAll<HTMLButtonElement>('[data-op-zor-sira]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const alan = btn.dataset.opZorSira as typeof zorSiraAlan;
        if (zorSiraAlan === alan) {
          zorSiraYon = zorSiraYon === 'desc' ? 'asc' : 'desc';
        } else {
          zorSiraAlan = alan;
          zorSiraYon = alan === 'ad' ? 'asc' : 'desc';
        }
        enZorMetinleriCiz();
      });
    });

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

  let metinSecenekleri: { idx: number; etiket: string; arama: string }[] = [];
  let metinListeVurgu = -1;

  function metinAraMetniniSenkronla() {
    if (!elMetinAra) return;
    const secili = metinSecenekleri.find((x) => x.idx === aktifMetinIdx);
    elMetinAra.value = secili ? secili.etiket : '';
  }

  function metinListesiniKapat(senkronla = true) {
    if (elMetinListe) elMetinListe.hidden = true;
    elMetinAra?.setAttribute('aria-expanded', 'false');
    metinListeVurgu = -1;
    if (senkronla) metinAraMetniniSenkronla();
  }

  function metinSeciminiUygula(yeniIdx: number) {
    kullaniciAyarDegistirdi = true;
    aktifPaylasimNotu = '';
    ozelHamMetin = null;
    aktifMetinIdx = yeniIdx;
    elMetin.value = String(aktifMetinIdx);
    metinListesiniKapat(true);
    metniYukle();
  }

  function metinListesiniCiz(sorgu = '') {
    if (!elMetinListe) return;
    const q = sorgu.trim().toLocaleLowerCase('tr-TR');
    const eslesenler = q
      ? metinSecenekleri.filter((x) => x.arama.includes(q))
      : metinSecenekleri;
    elMetinListe.innerHTML = '';
    if (!eslesenler.length) {
      const li = document.createElement('li');
      li.className = 'op-metin-liste__bos';
      li.textContent = 'Eşleşen metin bulunamadı.';
      elMetinListe.append(li);
      metinListeVurgu = -1;
    } else {
      eslesenler.forEach((item, sira) => {
        const li = document.createElement('li');
        li.className = 'op-metin-liste__item';
        li.setAttribute('role', 'option');
        li.dataset.metinIdx = String(item.idx);
        li.setAttribute('aria-selected', String(item.idx === aktifMetinIdx));
        if (sira === metinListeVurgu) li.classList.add('is-vurgulu');
        li.textContent = item.etiket;
        li.addEventListener('mousedown', (ev) => {
          ev.preventDefault();
          metinSeciminiUygula(item.idx);
        });
        elMetinListe.append(li);
      });
    }
    elMetinListe.hidden = false;
    listeyiAyarla?.();
    elMetinAra?.setAttribute('aria-expanded', 'true');
  }

  function metinListesiniDoldur() {
    if (!veri) return;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup) return;
    elMetin.innerHTML = '';
    metinSecenekleri = [];
    grup.ogeler.forEach((o, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const ham = veri!.metinler[o.t] ?? '';
      const etiket = `${metinEtiketi(o, i, ham)} (${o.k} kelime)`;
      opt.textContent = etiket;
      elMetin.append(opt);
      metinSecenekleri.push({
        idx: i,
        etiket,
        arama: `${i + 1} ${etiket} ${ham.slice(0, 320)}`.toLocaleLowerCase('tr-TR'),
      });
    });
    if (aktifMetinIdx >= grup.ogeler.length) aktifMetinIdx = 0;
    elMetin.value = String(aktifMetinIdx);
    metinAraMetniniSenkronla();
  }

  function aktifGecenSnAl(): number {
    if (calismaYontemi === 'tamamla') {
      const anlikMs = durum === 'calisiyor' ? gecenMs + (performance.now() - baslangicZamani) : gecenMs;
      return Math.max(1, Math.round(anlikMs / 1000));
    }
    return Math.max(1, sureSaniye - kalanSaniye);
  }

  /** Yapısı aynı olan düğümün yalnız öznitelikleri güncellenir; düğüm değişimi sayfayı yeniden dizdirir. */
  function dugumEsitle(ana: Node, a: Node, b: Node) {
    if (a.isEqualNode(b)) return;
    const ayni = a instanceof Element && b instanceof Element && a.textContent === b.textContent
      && a.childNodes.length === b.childNodes.length && (a.firstElementChild === null) === (b.firstElementChild === null);
    if (!ayni) { ana.replaceChild(b, a); return; }
    for (const ad of a.getAttributeNames()) if (!b.hasAttribute(ad)) a.removeAttribute(ad);
    for (const ad of b.getAttributeNames()) if (a.getAttribute(ad) !== b.getAttribute(ad)) a.setAttribute(ad, b.getAttribute(ad)!);
    if (a.firstElementChild) [...b.childNodes].forEach((c, i) => dugumEsitle(a, a.childNodes[i], c));
  }

  function hedefEkraniCiz() {
    const yazilan = elGiris.value;
    const sinavModu = oturumModu === 'sinav';
    if (!sinavModu && gorunumModu === 'zen') {
      elMetinAlani.innerHTML = '';
      return;
    }
    const hataGoster = !sinavModu && elHataGosterChk.checked && gorunumModu !== 'kor';
    const sonBosluk = /\s$/.test(yazilan);
    const tokens = yazilan.trim() ? yazilan.trim().split(/\s+/) : [];
    const aktifIdx = sonBosluk ? tokens.length : Math.max(0, tokens.length - 1);
    const aktifYazilan = sonBosluk ? '' : (tokens[tokens.length - 1] ?? '');

    if (!sinavModu && gorunumModu === 'tek-kelime') {
      const curW = hedefKelimeler[aktifIdx] ?? '✓';
      const nextW = hedefKelimeler[aktifIdx + 1] ?? '';
      elMetinAlani.innerHTML = `<div class="op-tek-kelime">${curW}</div>${nextW ? `<div class="op-tek-sonraki">Sonraki: ${nextW}</div>` : ''}`;
      return;
    }
    if (!sinavModu && gorunumModu === 'kayan-satir') {
      const pos = yazilan.length;
      const begin = Math.max(0, pos - 14);
      const fragS = document.createDocumentFragment();
      [...hedefMetin].slice(begin, pos + 52).forEach((c, i) => {
        const p = begin + i;
        const ch = document.createElement('span');
        ch.textContent = c;
        if (p < pos) ch.className = hataGoster ? (yazilan[p] === c ? 'op-ch--ok' : 'op-ch--err') : 'op-ch--ok';
        else if (p === pos) ch.className = 'op-ch--cur';
        fragS.append(ch);
      });
      elMetinAlani.replaceChildren(fragS);
      return;
    }

    const gecenAnMs = durum === 'calisiyor' ? gecenMs + (performance.now() - baslangicZamani) : gecenMs;
    const tempoIdx =
      !sinavModu && tempoDbk > 0 && durum === 'calisiyor'
        ? tempoHedefKelimeIdx(gecenAnMs, tempoDbk, hedefKelimeler.length)
        : -1;
    const harfVurgula =
      !sinavModu && (gorunumModu === 'akis' || gorunumModu === 'satirici' || gorunumModu === 'rehberli');

    const frag = document.createDocumentFragment();
    const turBoyu = tur > 1 && turMetni ? turMetni.split(/\s+/).length : 0;
    hedefKelimeler.forEach((w, idx) => {
      if (turBoyu && idx && idx % turBoyu === 0) {
        const ayrac = document.createElement('span');
        ayrac.className = 'op-tur';
        ayrac.textContent = `Metin baştan · ${idx / turBoyu + 1}. tur`;
        frag.append(ayrac);
      }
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
            if (ci === aktifYazilan.length) parmakCizgisi(chSpan, w[ci]);
            span.append(chSpan);
          }
        } else if ((yardim === 'surekli' || yardim === 'azalarak') && aktifYazilan.length < w.length) {
          // Yalnız sıradaki harfin altı çizilir; yazılanların görünümü değişmez. Harfler baştan ayrı
          // durur ki her tuşta yalnız çizginin yeri boyansın.
          for (let ci = 0; ci < w.length; ci++) {
            const harf = document.createElement('span');
            harf.textContent = w[ci];
            if (ci === aktifYazilan.length) parmakCizgisi(harf, w[ci]);
            span.append(harf);
          }
        } else {
          span.textContent = w;
        }
      } else {
        span.textContent = w;
      }
      frag.append(span, document.createTextNode(' '));
    });
    // Her tuşta yalnız değişen kelime yenilenir; bütün metni yeniden kurmak yazarken takılma yapıyordu.
    const yeni = [...frag.childNodes];
    const eski = elMetinAlani.childNodes;
    if (eski.length === yeni.length) {
      yeni.forEach((d, i) => dugumEsitle(elMetinAlani, eski[i], d));
    } else elMetinAlani.replaceChildren(frag);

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

  /** Son kelimeye gelindiğinde metni baştan ekler; süre dolana kadar yazı kesilmez. */
  function metinBittiyseTekrarla() {
    if (calismaYontemi === 'tamamla' && oturumModu !== 'sinav') return;
    if (calismaYontemi === 'blok' && oturumModu !== 'sinav') return;
    const kelimeler = elGiris.value.trim().split(/\s+/).filter(Boolean);
    if (!hedefKelimeler.length || kelimeler.length < hedefKelimeler.length) return;
    if (tur === 1) turMetni = hedefMetin;
    tur++;
    hedefMetin += ` ${turMetni}`;
    hedefKelimeler = hedefMetin.split(/\s+/);
    bilgiBadgeGuncelle(`Metin bitince baştan devam eder · ${tur}. tur`);
  }

  /** Metnin ilk kez bittiği an; tekrar turunu tanımayan sıralama sunucusuna bu bölüm gönderilir. */
  function ilkTuruSakla() {
    if (ilkTur || tur === 1 || !turMetni) return;
    const adet = turMetni.split(/\s+/).length;
    const kelimeler = elGiris.value.trim().split(/\s+/);
    if (kelimeler.length > adet || (kelimeler.length === adet && /\s$/.test(elGiris.value)))
      ilkTur = kelimeler.slice(0, adet).join(' ');
  }

  function tamYazilanMetniAl(): string {
    if (calismaYontemi === 'blok' && blokGecmisiYazilan.length > 0) {
      const sonParca = elGiris.value.trim();
      return [...blokGecmisiYazilan, ...(sonParca ? [sonParca] : [])].join(' ');
    }
    return elGiris.value;
  }

  function tamHedefMetniAl(): string {
    return calismaYontemi === 'blok' && tamKaynakMetin ? Array(tur).fill(tamKaynakMetin).join(' ') : hedefMetin;
  }

  function canliMetrikleriGuncelle(sureDoldu = false) {
    const gecenSn = aktifGecenSnAl();
    const deger = sinavDegerlendir(
      tamHedefMetniAl(),
      tamYazilanMetniAl(),
      gecenSn,
      calismaYontemi === 'tamamla' ? gecenSn : sureSaniye,
      sureDoldu
    );
    if (oturumModu !== 'sinav' || durum === 'bitti') {
      const zenAktif = oturumModu !== 'sinav' && gorunumModu === 'zen';
      elCanliDogru.textContent = String(deger.dogruKelime);
      elCanliYanlis.textContent = zenAktif ? '—' : String(deger.hataliKelime);
      elCanliNet.textContent = zenAktif ? String(deger.toplamYazilan) : String(deger.netKelime);
      barajGuncelle(deger.netKelime);
      elCanliDks.textContent = String(deger.dks);
      elCanliVurus.textContent = String(deger.toplamVurus);
      elCanliDogruluk.textContent = zenAktif ? '—' : `%${deger.dogrulukYuzdesi}`;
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

  let sonSaatTikSn = -1;

  function zamaniGuncelle() {
    const simdi = performance.now();
    const toplamGecenMs = gecenMs + (simdi - baslangicZamani);
    const toplamGecenSn = Math.floor(toplamGecenMs / 1000);
    const artanMod = calismaYontemi === 'tamamla' && oturumModu !== 'sinav';

    if (artanMod) {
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

    if (saatSesiAcik && toplamGecenSn !== sonSaatTikSn) {
      sonSaatTikSn = toplamGecenSn;
      kronometreSesiCal({
        kalanSn: kalanSaniye,
        toplamSn: sureSaniye,
        gecenSn: toplamGecenSn,
        artan: artanMod,
      });
    }

    if (tempoDbk > 0 && oturumModu !== 'sinav') {
      hedefEkraniCiz();
    }

    if (toplamGecenSn >= sonHizKayitSn + 5 || (calismaYontemi !== 'tamamla' && toplamGecenSn === sureSaniye)) {
      sonHizKayitSn = toplamGecenSn;
      const d = canliMetrikleriGuncelle(calismaYontemi !== 'tamamla' && kalanSaniye <= 0);
      const hamDbk = Math.round((d.toplamYazilan / Math.max(1, toplamGecenSn)) * 60);
      const yeniHata = Math.max(0, d.hataliKelime - sonOrnekHatali);
      sonOrnekHatali = d.hataliKelime;
      hizGecmisi.push({ sn: toplamGecenSn, netDbk: d.dks, hamDbk, hata: yeniHata });
    }

    if (calismaYontemi !== 'tamamla' && kalanSaniye <= 0) {
      sinaviBitir(true);
    }
  }

  // Metin sıralaması: normal süreli arşiv metni çalışması (her süre ayrı kategori) kendiliğinden işlenir.
  let siralamaDenemesi: SiralamaDenemesi | null = null;
  let siralamaNotu = '';
  // Sıralama için tuş akışı: elle yazım doğrulaması ve ilk 10 tekrarı.
  let akisTuslari = '';
  let akisSureleri: string[] = [];
  let akisOnceki = '';
  let akisAni = 0;
  function akisSifirla() { akisTuslari = ''; akisSureleri = []; akisOnceki = ''; akisAni = 0; }
  elGiris.addEventListener('input', () => {
    if (!siralamaDenemesi || durum !== 'calisiyor') return;
    const yeni = elGiris.value;
    let ortak = 0;
    while (ortak < akisOnceki.length && ortak < yeni.length && akisOnceki[ortak] === yeni[ortak]) ortak++;
    const ek = '\b'.repeat(akisOnceki.length - ortak) + yeni.slice(ortak);
    akisOnceki = yeni;
    const an = performance.now();
    for (const harf of ek) {
      akisTuslari += harf;
      akisSureleri.push(Math.round(akisAni ? an - akisAni : 0).toString(36));
      akisAni = an;
    }
  });

  /** Yazılanı aynı metin alanı ve klavyede yeniden oynatır; bitince ekran eski hâline döner. */
  function ekranTekrari(): Ekran {
    let onceki = { deger: '', hedef: '', kelimeler: [] as string[] };
    const uygula = (deger: string, hedef: string, kelimeler = hedef.split(/\s+/)) => {
      hedefMetin = hedef;
      hedefKelimeler = kelimeler;
      elGiris.value = deger;
      hedefEkraniCiz();
      siradakiTusuVurgula();
    };
    return {
      sessiz: hepsiSessiz,
      ac: () => {
        onceki = { deger: elGiris.value, hedef: hedefMetin, kelimeler: hedefKelimeler };
        elMetinAlani.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      ciz: (kare) => uygula(kare.v, kare.h ?? onceki.hedef),
      kapat: () => uygula(onceki.deger, onceki.hedef, onceki.kelimeler),
    };
  }

  function siralamaUygunlugu(): number | string {
    const oge = siralanabilirMetin();
    if (!oge) return 'Sıralama yalnızca arşiv metinlerinde tutulur.';
    if (!SIRALAMA_SURELERI.includes(sureSaniye)) return 'Bu süre için sıralama tutulmuyor.';
    if (calismaYontemi !== 'standart' || hedefMetin !== tamKaynakMetin) return 'Sıralama standart yöntemde tutulur.';
    return oge.t;
  }

  /** Sonuç kartı için bu denemenin günlük sırasını da döndürür. */
  async function siralamayaGonder(yazilan: string, gecenSn: number) {
    const deneme = siralamaDenemesi;
    siralamaDenemesi = null;
    const alan = elSonuc.querySelector<HTMLElement>('[data-op-siralama-durum]');
    if (!alan) return null;
    if (!deneme) {
      alan.textContent = siralamaNotu;
      return null;
    }
    const kelimeSayisi = (s: string) => s.split(/\s+/).filter(Boolean).length;
    if (gecenSn < deneme.sure && kelimeSayisi(yazilan) < kelimeSayisi(turMetni || hedefMetin)) {
      alan.textContent = 'Sıralamaya işlenmesi için süreyi tamamlayın ya da metni bitirin.';
      return null;
    }
    alan.textContent = 'Sonucunuz sıralamaya işleniyor…';
    const akis = { k: akisTuslari, d: akisSureleri.join(','), duzen: klavyeDuzeni };
    return siralamaDenemesiGonder(deneme, yazilan, gecenSn, ilkTur || undefined, akis).then((s) => {
      if (!s) {
        alan.textContent = 'Sonuç sıralamaya gönderilemedi. Bağlantınızı kontrol edip yeniden çalışabilirsiniz.';
        return null;
      }
      const yer = s.gunSira ? ` Son 24 saatte ${s.gunSira.toplam} kişi içinde ${s.gunSira.sira}. sıradasınız.` : '';
      const donemAdlari = { gun: 'Son 24 saat', hafta: 'Bu hafta', ay: 'Bu ay', tum: 'Tüm zamanlar' };
      const siralar = s.ilk10.map((x) => `${donemAdlari[x.donem]} ${x.sira}. sıra`);
      alan.textContent = s.neden === 'dogrulanmadi' ? DOGRULANMADI
        : !s.listede
        ? `Sıralamaya en az ${Math.min(10, Math.max(3, Math.round(deneme.sure / 18)))} doğru kelime ve en çok %25 yanlışla girilir.`
        : siralar.length
          ? `${sureAdi(deneme.sure)} sıralamasına işlendi (${s.ad}).${yer} İlk 10’dasınız: ${siralar.join(', ')}.`
          : `${sureAdi(deneme.sure)} sıralamasına işlendi (${s.ad}).${yer} En iyi sonucunuz sıralamada tutulur.`;
      document.dispatchEvent(new CustomEvent('op:siralama-sonucu', { detail: { idx: deneme.idx, ilk10: siralar.length > 0 } }));
      return s.listede ? s.gunSira ?? null : null;
    });
  }

  function calismayiBaslat() {
    if (durum === 'calisiyor') return;
    const duraklatmadanDonus = durum === 'duraklatildi';
    if (durum === 'bitti') sifirla(false);
    durum = 'calisiyor';
    baslangicZamani = performance.now();
    if (duraklatmadanDonus) sonVurusZamani = 0;
    else {
      const uygun = siralamaUygunlugu();
      siralamaDenemesi = typeof uygun === 'number' ? siralamaDenemesiAc(uygun, sureSaniye) : null;
      akisSifirla();
      siralamaNotu = typeof uygun === 'string' ? uygun : '';
    }
    elGiris.disabled = false;
    elGiris.focus();
    elBaslat.disabled = true;
    elDuraklat.disabled = false;
    elBitir.disabled = false;
    elDuraklat.textContent = 'Duraklat';
    if (oturumModu === 'sinav' && sinavOrtamSes) {
      salonSesiBaslat();
    } else if (oturumModu !== 'sinav') {
      if (calismaYontemi === 'dikte') dikteBaslat();
      if (metronomBpm > 0) metronom.baslat(metronomBpm);
    }
    if (!oturumSayildi) {
      void metinBaslangicSayaciKaydet();
    }
    if (zamanlayici) window.clearInterval(zamanlayici);
    zamanlayici = window.setInterval(zamaniGuncelle, 250);
  }

  function geriSayimPerdesiniYerlestir() {
    // Normal ekranda panelin katmanından çık. Tam ekranda ise yalnız sahnenin içi görünür.
    const hedef = document.fullscreenElement === elSahne ? elSahne : document.body;
    elGeriSayimPerde.dataset.mod = oturumModu;
    if (elGeriSayimPerde.parentElement !== hedef) hedef.append(elGeriSayimPerde);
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
    geriSayimPerdesiniYerlestir();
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
      metronom.durdur();
      durum = 'duraklatildi';
      sonVurusZamani = 0;
      // Süre sunucuda da işlediği için duraklatılan çalışma sıralamaya girmez.
      if (siralamaDenemesi) siralamaNotu = 'Duraklatılan çalışma sıralamaya işlenmez.';
      siralamaDenemesi = null;
      elGiris.disabled = true;
      elDuraklat.textContent = 'Devam et';
    } else if (durum === 'duraklatildi') {
      calismayiBaslat();
    }
  }

  function sifirla(odakla = true) {
    yeniYaziSesi();
    if (zamanlayici) window.clearInterval(zamanlayici);
    if (geriSayimId) window.clearInterval(geriSayimId);
    zamanlayici = null;
    geriSayimId = null;
    salonSesiDurdur();
    dikteDurdur(true);
    metronom.durdur();
    elGeriSayimPerde.hidden = true;
    durum = 'hazir';
    kendiKaydi = [];
    siralamaDenemesi = null;
    siralamaNotu = '';
    kalanSaniye = calismaYontemi === 'tamamla' ? 0 : sureSaniye;
    gecenMs = 0;
    blokGecmisiYazilan = [];
    if (tur > 1 && turMetni) {
      hedefMetin = turMetni;
      hedefKelimeler = hedefMetin.split(/\s+/);
    }
    tur = 1;
    turMetni = '';
    ilkTur = '';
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
    eller.sifirla();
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

  function tarihBicimle(ham: string): string {
    const s = String(ham || '').trim();
    if (!s) return '—';
    const d = new Date(s);
    if (!Number.isNaN(d.getTime()) && (/T/.test(s) || /^\d{4}-\d{2}-\d{2}/.test(s))) {
      try {
        const parcalar = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Istanbul',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).formatToParts(d);
        const al = (t: string) => parcalar.find((p) => p.type === t)?.value ?? '';
        const gun = al('day');
        const ay = al('month');
        const yil = al('year');
        const saat = al('hour');
        const dk = al('minute');
        if (gun && ay && yil) return `${gun}/${ay}/${yil} ${saat}:${dk}`;
      } catch {
        /* fallback */
      }
    }
    return s.replace(/^(\d{2})\.(\d{2})\.(\d{4})/, '$1/$2/$3');
  }

  /** Hece, zayıf tuş gibi egzersizler sınav değildir; resmî barajla damgalanmaz. */
  function egzersizMi(tur: string = oturumModu, yontem: string = calismaYontemi) {
    return tur !== 'sinav' && !['standart', 'tamamla'].includes(yontem);
  }

  function gecmisKaydet(sonuc: DegerlendirmeSonucu, tutarlilik?: number, patlamaDks?: number) {
    const mevcut = gecmisOku();
    const grupAd =
      ozelHamMetin !== null
        ? 'Özel Metin'
        : veri?.gruplar.find((g) => g.id === aktifGrupId)?.baslik ?? aktifGrupId;
    const metinAd =
      ozelHamMetin !== null
        ? ozelBaslik
        : veri?.gruplar.find((g) => g.id === aktifGrupId)?.ogeler[aktifMetinIdx]?.ad ?? 'Metin';
    const hataliKelimeler = (sonuc.detay || [])
      .filter((s) => s.durum !== 'dogru' && s.durum !== 'eksik-son-kelime' && s.hedef)
      .slice(0, 12)
      .map((s) => ({ beklenen: s.hedef, yazilan: s.yazilan }));
    const kayit: GecmisKaydi = {
      tarih: new Date().toISOString(),
      grup: grupAd,
      grupId: ozelHamMetin === null ? aktifGrupId : undefined,
      metinIdx: ozelHamMetin === null ? aktifMetinIdx : undefined,
      metin: metinAd,
      sure: sureSaniye,
      gecenSn: aktifGecenSnAl(),
      net: sonuc.netKelime,
      dogru: sonuc.dogruKelime,
      hatali: sonuc.hataliKelime,
      yazilanKelime: sonuc.toplamYazilan,
      atlanan: sonuc.atlananKelime,
      dks: sonuc.dks,
      dogruluk: sonuc.dogrulukYuzdesi,
      hataOrani: sonuc.hataOrani,
      basarili: sonuc.basarili,
      klavye: klavyeDuzeni,
      stil: gorunumModu,
      tur: oturumModu === 'sinav' ? 'sinav' : 'calisma',
      imla: etkinYazimModu(),
      yontem: calismaYontemi,
      tutarlilik,
      patlamaDks,
      hataliKelimeler,
    };
    try {
      const yanlisKelime = Math.max(0, sonuc.toplamYazilan - sonuc.dogruKelime);
      kayit.gunlukOlcumeEklendi = gunlukKelimeSay(localStorage, kayit.dogru, yanlisKelime, Date.parse(kayit.tarih));
      const yeni = [kayit, ...mevcut].slice(0, GECMIS_KAYIT_SINIRI);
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
    const bitenler = liste.filter((k) => (k.tur as string) !== 'deneme'); // yarım denemeler rekor sayılmaz
    const enIyiNet = Math.max(0, ...bitenler.map((k) => k.net));
    const enIyiDks = Math.max(0, ...bitenler.map((k) => k.dks));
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
              .slice(0, 30)
              .map(
                (k) => `<tr>
              <td>${tarihBicimle(k.tarih)}</td>
              <td>${k.metin}</td>
              <td class="num">${sureBicim(k.sure)}</td>
              <td class="num"><strong>${k.net}</strong></td>
              <td class="num">${k.hatali}</td>
              <td class="num">${k.dks}</td>
              <td class="num">%${k.dogruluk}</td>
              <td>${egzersizMi(k.tur, k.yontem) ? 'Egzersiz' : `<span class="op-rozet ${k.basarili ? 'op-rozet--ok' : 'op-rozet--err'}">${k.basarili ? 'Başarılı' : 'Baraj altı'}</span>`}</td>
            </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function sinaviBitir(sureDoldu = false) {
    if (durum === 'bitti') return;
    elGeriSayimPerde.hidden = true;
    if (zamanlayici) window.clearInterval(zamanlayici);
    if (geriSayimId) window.clearInterval(geriSayimId);
    zamanlayici = null;
    geriSayimId = null;
    salonSesiDurdur();
    dikteDurdur(true);
    metronom.durdur();

    if (durum === 'calisiyor') {
      gecenMs += performance.now() - baslangicZamani;
    }
    durum = 'bitti';
    elGiris.disabled = true;
    elBaslat.disabled = false;
    elDuraklat.disabled = true;
    elBitir.disabled = true;
    const tamEkrandanCikiliyor = tamEkranAktifMi();
    const cikisSozu = tamEkrandanCikiliyor ? tamEkrandanCik() : Promise.resolve();

    const hamGecenSn = Math.round(gecenMs / 1000);
    const gecenSn =
      calismaYontemi === 'tamamla'
        ? Math.max(1, hamGecenSn)
        : Math.max(1, Math.min(sureSaniye, hamGecenSn || sureSaniye));
    const referansSure = calismaYontemi === 'tamamla' ? gecenSn : sureSaniye;
    const sonuc = sinavDegerlendir(tamHedefMetniAl(), tamYazilanMetniAl(), gecenSn, referansSure, sureDoldu);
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
    const ritim = tutarlilikVePatlamaHesapla(hizGecmisi.map((h) => h.netDbk));
    telemetriVuruslariKaydet(localStorage, klavyeDuzeni, tusVuruslari);

    canliMetrikleriGuncelle(sureDoldu);
    gecmisKaydet(sonuc, ritim.tutarlilik, ritim.patlamaDks);
    if (sonuc.toplamYazilan > 0) void aracKullanildi('on-parmak');
    zayifTuslariKaydet(sonuc.zayifTuslar);
    const oncekiKelimeDepo = hataliKelimeDepoOku(localStorage);
    const guncelKelimeSonuc = hataliKelimeGuncelle(oncekiKelimeDepo, sonuc.detay);
    yeniUstalasilanKelimeler = guncelKelimeSonuc.yeniUstalasilanlar;
    hataliKelimeDepoYaz(localStorage, guncelKelimeSonuc.depo);
    hataliPaneliGuncelle(guncelKelimeSonuc.depo);
    void metinIstatistikKaydet(sonuc);
    sonucTutanaginiGoster(sonuc, gecenSn, analiz);
    const gunSirasi = siralamayaGonder(tamYazilanMetniAl(), gecenSn);
    const tekrarKap = elSonuc.querySelector<HTMLElement>('[data-op-kendi-tekrar]');
    if (tekrarKap) tekrarBolumu(tekrarKap, { kayit: kendiKaydi.slice(), hedef: tamHedefMetniAl(), duzen: klavyeDuzeni, wpm: sonuc.dks, net: sonuc.dks, dogruluk: sonuc.dogrulukYuzdesi }, { gunSirasi, ekran: ekranTekrari() });
    if (params.get('plan') === '1') {
      const kok = location.pathname.startsWith('/on-parmak-app') ? '/on-parmak-app' : '';
      elSonuc.insertAdjacentHTML('afterbegin', planDevamHtml(gunlukPlan({
        gecmis: gecmisOku(),
        telemetri: telemetriOku(localStorage, klavyeDuzeni),
        duzen: klavyeDuzeni,
        gruplar: veri?.gruplar ?? [],
        hataliKelime: Object.keys(guncelKelimeSonuc.depo.aktif).length,
        kok,
      }), kok));
    }
    void cikisSozu.finally(() => {
      requestAnimationFrame(() => {
        elSonuc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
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

  function tutanagiYazdir(s: DegerlendirmeSonucu, gecenSn: number) {
    const grupAd =
      ozelHamMetin !== null
        ? 'Özel Metin'
        : veri?.gruplar.find((g) => g.id === aktifGrupId)?.baslik ?? aktifGrupId;
    const metinAd =
      ozelHamMetin !== null
        ? ozelBaslik
        : veri?.gruplar.find((g) => g.id === aktifGrupId)?.ogeler[aktifMetinIdx]?.ad ?? 'Metin';
    const tarihStr = new Date().toLocaleString('tr-TR', { dateStyle: 'long', timeStyle: 'short' });
    const kbAd = klavyeDuzeni === 'q' ? 'Türkçe Q' : klavyeDuzeni === 'e' ? 'Türkçe E' : 'Türkçe F';
    const imlaAd =
      etkinYazimModu() === 'imlali'
        ? 'İmlalı'
        : yazimModu === 'imlasiz-ozel'
          ? 'İmlasız (Özel)'
          : 'İmlasız (Resmî)';
    const hd = s.hataDagilimi;
    const durumAd: Record<string, string> = {
      'fazla-vurus': 'Fazla vuruş',
      'eksik-vurus': 'Eksik vuruş',
      'harf-yer-degistirme': 'Harf yer değiştirme',
      karakter: 'Karakter hatası',
      'kelime-bolme': 'Kelime bölme',
      'kelime-birlestirme': 'Kelime birleştirme',
      'fazla-bosluk': 'Fazla boşluk',
      karisik: 'Karışık hata',
      atlanan: 'Atlanan kelime',
      'eksik-son-kelime': HATA_ETIKETLERI['eksik-son-kelime'],
    };
    const hataliSatirlar = s.detay.filter((d) => d.durum !== 'dogru');
    const metinAkisi = s.detay
      .map((d) => {
        if (d.durum === 'dogru') return `<span>${htmlKac(d.hedef)}</span>`;
        if (d.durum === 'atlanan') {
          return `<span class="w-skip" title="Atlandı">[${htmlKac(d.hedef)}]</span>`;
        }
        if (d.durum === 'eksik-son-kelime') {
          return `<span title="${HATA_ETIKETLERI[d.durum]}">${htmlKac(d.yazilan)}…</span>`;
        }
        return `<span class="w-err"><del>${htmlKac(d.yazilan || '—')}</del> <b>(${htmlKac(d.hedef)})</b></span>`;
      })
      .join(' ');

    const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>Uygulamalı Klavye Sınavı Değerlendirme Tutanağı</title>
<style>
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 12px/1.5 Arial, Helvetica, sans-serif; color: #111; background: #fff; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #111; padding-bottom: 8px; margin-bottom: 12px; }
  .head h1 { margin: 0; font-size: 16px; letter-spacing: .02em; }
  .head small { color: #555; font-size: 11px; }
  .status { padding: 8px 12px; border: 1.5px solid #111; border-radius: 4px; margin-bottom: 12px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
  .status--ok { background: #eef9f1; border-color: #15803d; color: #14532d; }
  .status--fail { background: #fef2f2; border-color: #b91c1c; color: #7f1d1d; }
  .meta { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 11.5px; }
  .meta td { border: 1px solid #d4d4d8; padding: 5px 8px; }
  .meta td.k { width: 18%; background: #f4f4f5; font-weight: 700; color: #333; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 14px; }
  .stat { border: 1px solid #d4d4d8; border-radius: 4px; padding: 7px 6px; text-align: center; }
  .stat small { display: block; font-size: 10px; color: #555; text-transform: uppercase; }
  .stat strong { display: block; font-size: 16px; margin-top: 2px; }
  h2 { font-size: 12.5px; margin: 14px 0 6px; padding-bottom: 3px; border-bottom: 1px solid #d4d4d8; text-transform: uppercase; letter-spacing: .03em; }
  table.tbl { width: 100%; border-collapse: collapse; font-size: 11px; }
  table.tbl th, table.tbl td { border: 1px solid #d4d4d8; padding: 4px 7px; text-align: left; }
  table.tbl th { background: #f4f4f5; font-weight: 700; }
  .hata-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; font-size: 11px; }
  .hata-grid div { border: 1px solid #e4e4e7; padding: 4px 7px; display: flex; justify-content: space-between; }
  .akis { border: 1px solid #d4d4d8; padding: 9px 11px; line-height: 1.75; font-size: 11.5px; }
  .w-err { background: #fee2e2; padding: 0 3px; border-radius: 2px; }
  .w-err del { color: #b91c1c; }
  .w-err b { color: #15803d; font-weight: 700; }
  .w-skip { background: #fef3c7; color: #92400e; padding: 0 3px; border-radius: 2px; }
  .foot { margin-top: 16px; padding-top: 8px; border-top: 1px solid #d4d4d8; font-size: 10px; color: #666; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <h1>UYGULAMALI KLAVYE SINAVI DEĞERLENDİRME TUTANAĞI</h1>
      <small>PGM 2026 değerlendirme ölçütlerine göre prova (90 Net Barajı · %25 Anlam Bütünlüğü · 22 Atlama Sınırı)</small>
    </div>
    <small><strong>657.com.tr | onparmak</strong><br>${htmlKac(tarihStr)}</small>
  </div>

  <div class="status ${s.basarili ? 'status--ok' : 'status--fail'}">
    <span>SONUÇ: ${s.basarili ? 'BAŞARILI — 90 Net Barajı Aşıldı' : 'BARAJ ALTI / BAŞARISIZ'}</span>
    <span>${s.basarisizlikNedeni.length ? htmlKac(s.basarisizlikNedeni.join(' · ')) : `${s.netKelime} Net Kelime`}</span>
  </div>

  <table class="meta">
    <tr>
      <td class="k">Metin Grubu</td><td>${htmlKac(grupAd)}</td>
      <td class="k">Klavye Düzeni</td><td>${htmlKac(kbAd)}</td>
    </tr>
    <tr>
      <td class="k">Çalışma Metni</td><td>${htmlKac(metinAd)}</td>
      <td class="k">Yazım Biçimi</td><td>${htmlKac(imlaAd)}</td>
    </tr>
    <tr>
      <td class="k">Geçen / Hedef Süre</td><td>${gecenSn} sn / ${sureSaniye} sn</td>
      <td class="k">Toplam Vuruş</td><td>${s.dogruVurus} doğru / ${s.toplamVurus} toplam (${s.yanlisVurus} yanlış)</td>
    </tr>
  </table>

  <div class="stats">
    <div class="stat"><small>Net Kelime</small><strong>${s.netKelime}</strong></div>
    <div class="stat"><small>Doğru Kelime</small><strong>${s.dogruKelime}</strong></div>
    <div class="stat"><small>Hatalı Kelime</small><strong>${s.hataliKelime}</strong></div>
    <div class="stat"><small>Atlanan Kelime</small><strong>${s.atlananKelime}</strong></div>
    <div class="stat"><small>Hız (DKS)</small><strong>${s.dks}</strong></div>
    <div class="stat"><small>3 Dk Eşdeğeri</small><strong>${s.ucDakikaEsdegeri}</strong></div>
    <div class="stat"><small>Doğruluk</small><strong>%${s.dogrulukYuzdesi}</strong></div>
    <div class="stat"><small>Hata Oranı</small><strong>%${s.hataOrani}</strong></div>
  </div>

  <h2>Resmî Hata Türü Dağılımı</h2>
  <div class="hata-grid">
    <div><span>Fazla vuruş</span><strong>${hd.fazlaVurus}</strong></div>
    <div><span>Eksik vuruş</span><strong>${hd.eksikVurus}</strong></div>
    <div><span>Harf yer değiştirme</span><strong>${hd.harfYerDegistirme}</strong></div>
    <div><span>Karakter hatası</span><strong>${hd.karakter}</strong></div>
    <div><span>Kelime bölme</span><strong>${hd.kelimeBolme}</strong></div>
    <div><span>Kelime birleştirme</span><strong>${hd.kelimeBirlestirme}</strong></div>
    <div><span>Fazla boşluk</span><strong>${hd.fazlaBosluk}</strong></div>
    <div><span>Karışık hata</span><strong>${hd.karisik}</strong></div>
  </div>

  <h2>Hatalı ve Atlanan Kelimeler (${hataliSatirlar.length} kayıt)</h2>
  ${
    hataliSatirlar.length
      ? `<table class="tbl">
          <thead><tr><th style="width:36px">#</th><th>Beklenen Kelime</th><th>Yazılan Kelime</th><th>Hata Türü</th></tr></thead>
          <tbody>${hataliSatirlar
            .map(
              (d, i) =>
                `<tr><td>${i + 1}</td><td><strong>${htmlKac(d.hedef)}</strong></td><td>${htmlKac(d.yazilan || '—')}</td><td>${htmlKac(durumAd[d.durum] || d.durum)}</td></tr>`
            )
            .join('')}</tbody>
        </table>`
      : '<p style="margin:6px 0;color:#15803d;font-weight:600">Tebrikler! Hatalı veya atlanan kelime bulunmamaktadır.</p>'
  }

  <h2>Kelime Bazlı Metin Karşılaştırması</h2>
  <div class="akis">${metinAkisi}</div>

  <div class="foot">
    <span>657.com.tr | onparmak — Tarayıcı içi resmî değerlendirme çıktısı</span>
    <span>Bu çıktı tarayıcınızda hazırlanmıştır.</span>
  </div>
</body>
</html>`;

    const eski = document.getElementById('op-print-frame');
    if (eski) eski.remove();
    const frame = document.createElement('iframe');
    frame.id = 'op-print-frame';
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    frame.setAttribute('aria-hidden', 'true');
    frame.srcdoc = html;
    frame.onload = () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        window.print();
      }
      window.setTimeout(() => frame.remove(), 2000);
    };
    document.body.appendChild(frame);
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

    const klavyeSatirlari = klavyeDuzeni === 'q' ? KLAVYE_Q : klavyeDuzeni === 'e' ? KLAVYE_E : KLAVYE_F;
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
              <div class="op-zayif__eylem" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
                <button type="button" class="btn btn--quiet btn--kucuk" data-op-ikili-calis>En yavaş ikililerle çalış →</button>
              </div>
            </div>`
          : ''
      }`;

    const hataliHedefKelimeler = [
      ...new Set(
        s.detay
          .filter((d) => d.hataSayisi > 0 && d.hedef.length >= 3)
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
          return `<span class="op-d op-d--ok">${htmlKac(d.yazilan)}</span>`;
        }
        if (d.durum === 'atlanan') {
          return `<span class="op-d op-d--skip" title="Atlanan kelime">${htmlKac(d.hedef)}</span>`;
        }
        const label = HATA_ETIKETLERI[d.durum] || 'Hata';
        const hedef = htmlKac(d.hedef);
        const yazilan = htmlKac(d.yazilan);
        if (d.durum === 'eksik-son-kelime') {
          return `<span class="op-d op-d--partial" title="${label}">${yazilan}… <small>(puan dışı)</small></span>`;
        }
        const dogrusu = hedef ? ` · Doğrusu: ${hedef}` : '';
        return `<span class="op-d op-d--err" title="${label}${dogrusu}">${yazilan || '∅'}${hedef ? `<small> (${hedef})</small>` : ''}</span>`;
      })
      .join(' ');

    elSonuc.innerHTML = `
      <div class="panel__head">
        <h2>Uygulama Sonuç Tutanağı</h2>
        <div class="op-sonuc__eylem">
          ${siralanabilirMetin() ? '<button type="button" class="btn btn--quiet btn--kucuk" data-op-sonuc-siralama aria-haspopup="dialog">Bu metnin sıralamasını aç</button>' : ''}
          <button type="button" class="btn btn--quiet btn--kucuk" data-op-sonuc-paylas>Bu Ayarlarla Link Paylaş 🔗</button>
          <button type="button" class="btn btn--quiet btn--kucuk" data-op-yazdir>Tutanağı yazdır</button>
          <button type="button" class="btn btn--kucuk" data-op-tekrar>Aynı metinle tekrar dene</button>
        </div>
      </div>
      <div class="op-sonuc__govde">
        <section data-op-kendi-tekrar></section>
        ${siralanabilirMetin() ? '<p>Bu sonuç çalışma geçmişinize kaydedildi.</p><p data-op-siralama-durum role="status"></p>' : ''}
        <div class="op-durum-bant ${egzersizMi() ? '' : s.basarili ? 'op-durum-bant--ok' : 'op-durum-bant--err'}">
          <strong>${egzersizMi() ? `Çalışma tamamlandı · ${s.dogruKelime} doğru, ${s.hataliKelime} hatalı kelime` : s.basarili ? 'BAŞARILI · Resmî baraj ve anlam bütünlüğü sağlandı' : 'BAŞARISIZ · Resmî kriterler sağlanamadı'}</strong>
          ${!egzersizMi() && s.basarisizlikNedeni.length ? `<ul>${s.basarisizlikNedeni.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
          ${
            yeniUstalasilanKelimeler.length
              ? `<p style="margin:6px 0 0;"><strong>✓ Hatalı Kelime Hafızasından Çıkarıldı (%95+ Başarı):</strong> ${yeniUstalasilanKelimeler.join(', ')}</p>`
              : ''
          }
        </div>

        ${donemOrtalamalariKartHTML(
          { dks: s.dks, net: s.netKelime, dogruluk: s.dogrulukYuzdesi },
          donemOrtalamalariHesapla(aktifMetinKimligi()),
          'Bu Metindeki Dönemsel Ortalamaların ve Yorum',
          'DKS'
        )}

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
                <tr><th>Sonuç</th><td class="num"><strong class="${egzersizMi() || s.basarili ? 'op-metin-ok' : 'op-metin-err'}">${egzersizMi() ? 'Egzersiz' : s.basarili ? 'Geçerli' : 'Baraj altı'}</strong></td></tr>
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
                <tr><th>İmla Durumu</th><td class="num">${YAZIM_MODU_ETIKETLERI[etkinYazimModu()]}</td></tr>
                <tr><th>Doğruluk Oranı</th><td class="num">% ${s.dogrulukYuzdesi}</td></tr>
                <tr><th>3 Dk Resmî Eşdeğeri</th><td class="num">${s.ucDakikaEsdegeri}</td></tr>
                <tr><th>Ritim Tutarlılığı</th><td class="num">% ${tutarlilikVePatlamaHesapla(hizGecmisi.map((h) => h.netDbk)).tutarlilik}</td></tr>
                <tr><th>Tepe Patlama Hızı</th><td class="num">${tutarlilikVePatlamaHesapla(hizGecmisi.map((h) => h.netDbk)).patlamaDks || s.dks} DKS</td></tr>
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

    elSonuc.querySelector('[data-op-sonuc-siralama]')?.addEventListener('click', metinSiralamasiniAc);
    elSonuc.querySelector('[data-op-tekrar]')?.addEventListener('click', () => sifirla(true));
    elSonuc.querySelector('[data-op-yazdir]')?.addEventListener('click', () => tutanagiYazdir(s, gecenSn));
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
    elSonuc.querySelector('[data-op-ikili-calis]')?.addEventListener('click', () => {
      const ikililer = analiz.ikili.enYavaslar.map((x) => x.cift.replace('→', ''));
      const arsivHavuz = veri?.metinler.slice(0, 20).join(' ') ?? hedefMetin;
      ozelHamMetin = zayifIkiliCalismasiUret(arsivHavuz, ikililer, 100);
      ozelBaslik = `Bigram Hızlandırma (${analiz.ikili.enYavaslar.slice(0, 4).map((x) => x.cift).join(', ')})`;
      calismaYontemiUygula('standart');
      root?.querySelector('[data-op-sahne]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      elGiris.focus();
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
    metinAraMetniniSenkronla();
    metniYukle();
  });

  elMetinAra?.addEventListener('focus', () => {
    elMetinAra.select();
    metinListeVurgu = -1;
    metinListesiniCiz('');
  });

  elMetinAra?.addEventListener('input', () => {
    metinListeVurgu = 0;
    metinListesiniCiz(elMetinAra.value);
  });

  elMetinAra?.addEventListener('keydown', (e) => {
    if (!elMetinListe) return;
    const ogeler = [...elMetinListe.querySelectorAll<HTMLLIElement>('.op-metin-liste__item')];
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (elMetinListe.hidden) {
        metinListesiniCiz('');
        return;
      }
      if (!ogeler.length) return;
      metinListeVurgu = (metinListeVurgu + 1) % ogeler.length;
      ogeler.forEach((el, i) => el.classList.toggle('is-vurgulu', i === metinListeVurgu));
      ogeler[metinListeVurgu]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!ogeler.length) return;
      metinListeVurgu = (metinListeVurgu - 1 + ogeler.length) % ogeler.length;
      ogeler.forEach((el, i) => el.classList.toggle('is-vurgulu', i === metinListeVurgu));
      ogeler[metinListeVurgu]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      if (!elMetinListe.hidden && ogeler.length) {
        e.preventDefault();
        const hedef = ogeler[Math.max(0, metinListeVurgu)] ?? ogeler[0];
        const secIdx = Number(hedef.dataset.metinIdx);
        if (!Number.isNaN(secIdx)) metinSeciminiUygula(secIdx);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      metinListesiniKapat(true);
      elMetinAra.blur();
    }
  });

  elMetinAra?.addEventListener('blur', () => {
    window.setTimeout(() => {
      if (document.activeElement !== elMetinAra) {
        metinListesiniKapat(true);
      }
    }, 120);
  });

  function metinAdimi(yon: -1 | 1) {
    if (!veri) return;
    ozelHamMetin = null;
    const grup = veri.gruplar.find((g) => g.id === aktifGrupId) ?? veri.gruplar[0];
    if (!grup || !grup.ogeler.length) return;
    const n = grup.ogeler.length;
    aktifMetinIdx = (aktifMetinIdx + yon + n) % n;
    elMetin.value = String(aktifMetinIdx);
    metinAraMetniniSenkronla();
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
    metinAraMetniniSenkronla();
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
      // Dikte ayarları listenin altında açılır; fark edilsin diye oraya kaydırılır.
      if (btn.dataset.opYontem === 'dikte') window.setTimeout(() => root!.querySelector('[data-op-dikte-kap]')?.scrollIntoView({ block: 'nearest' }), 50);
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

  // Sınav modunda bu iki çalışma seçeneği uygulanmaz.
  const elHataKilitChk = root.querySelector<HTMLInputElement>('[data-op-hata-kilit-chk]');
  const elYaziGizleChk = root.querySelector<HTMLInputElement>('[data-op-yazi-gizle-chk]');
  const yaziGizlemeUygula = () => {
    elGiris.classList.toggle('op-yazi-gizli', Boolean(elYaziGizleChk?.checked) && oturumModu !== 'sinav');
  };
  elYaziGizleChk?.addEventListener('change', yaziGizlemeUygula);
  elGiris.addEventListener('focus', yaziGizlemeUygula);
  // beforeinput mobil klavyelerde de boşluğu yakalar.
  elGiris.addEventListener('beforeinput', (e) => {
    const olay = e as InputEvent;
    if (!elHataKilitChk?.checked || oturumModu === 'sinav') return;
    if (olay.data !== ' ' && olay.inputType !== 'insertLineBreak') return;
    if (/\s$/.test(elGiris.value)) return;
    const kelimeler = elGiris.value.split(/\s+/).filter(Boolean);
    const sira = kelimeler.length - 1;
    if (sira >= 0 && hedefKelimeler[sira] !== undefined && kelimeler[sira] !== hedefKelimeler[sira]) {
      e.preventDefault();
      bilgiBadgeGuncelle('Kelime hatalı: düzeltmeden sıradaki kelimeye geçilmez');
    }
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
      if (calismaYontemi === 'sol-el' || calismaYontemi === 'sag-el') metniYukle();
      paylasimKutusuGuncelle(true);
      ozetCipGuncelle();
    })
  );

  elHizliSure?.addEventListener('change', () => {
    kullaniciAyarDegistirdi = true;
    sureSaniye = Number(elHizliSure.value) || 180;
    elSureBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.opSure) === sureSaniye)));
    sifirla(false);
    paylasimKutusuGuncelle(true);
    ozetCipGuncelle();
  });

  elHizliMod?.addEventListener('change', () => {
    kullaniciAyarDegistirdi = true;
    yazimModu = (elHizliMod.value as YazimModu) || 'imlasiz';
    elModBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opMod === yazimModu)));
    metniYukle();
    ozetCipGuncelle();
  });

  elHizliKlavyeBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      kullaniciAyarDegistirdi = true;
      klavyeDuzeni = (btn.dataset.opHizliKlavye as KlavyeDuzeni) || 'f';
      elKlavyeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opKlavyeDuzen === klavyeDuzeni)));
      klavyeCiz();
      if (calismaYontemi === 'sol-el' || calismaYontemi === 'sag-el') metniYukle();
      paylasimKutusuGuncelle(true);
      ozetCipGuncelle();
    })
  );

  // Yazı kutusunun altındaki hızlı ayarlar: üstteki seçicilerin eşi, aynı işlevleri tetikler.
  const elAltSure = root.querySelector<HTMLSelectElement>('[data-op-alt-sure]');
  const elAltMod = root.querySelector<HTMLSelectElement>('[data-op-alt-mod]');
  const elAltKlavye = root.querySelector<HTMLSelectElement>('[data-op-alt-klavye]');
  for (const [alt, ana] of [[elAltSure, elHizliSure], [elAltMod, elHizliMod]] as const) {
    if (!alt || !ana) continue;
    alt.append(...[...ana.options].map((o) => o.cloneNode(true)));
    alt.value = ana.value;
    alt.addEventListener('change', () => {
      ana.value = alt.value;
      ana.dispatchEvent(new Event('change'));
    });
  }
  if (elAltKlavye) elAltKlavye.value = klavyeDuzeni;
  elAltKlavye?.addEventListener('change', () => elHizliKlavyeBtns.find((b) => b.dataset.opHizliKlavye === elAltKlavye.value)?.click());
  const elDikteSes = root.querySelector<HTMLSelectElement>('[data-op-dikte-ses]');
  const elDikteDene = root.querySelector<HTMLButtonElement>('[data-op-dikte-dene]');
  if (elDikteSes && elDikteDene) sesSeciciKur(elDikteSes, elDikteDene, () => Number(elDikteSesHizSec?.value) || dikteAyar.sesHizi);
  const elAltYardim = root.querySelector<HTMLSelectElement>('[data-op-alt-yardim]');
  if (elAltYardim) elAltYardim.value = yardim;
  elAltYardim?.addEventListener('change', () => {
    yardim = elAltYardim.value;
    try { localStorage.setItem(YARDIM_AYAR, yardim); } catch { /* gizli pencerede saklanamaz */ }
    siradakiTusuVurgula();
  });
  root.querySelector('[data-op-alt-rastgele]')?.addEventListener('click', () => elBaskaMetin?.click());

  elHizliBaslat?.addEventListener('click', () => {
    elSahne.scrollIntoView({ behavior: 'smooth', block: 'start' });
    elGiris.focus();
  });

  elBoyutBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      elBoyutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const yeniBoyut = (btn.dataset.opBoyut as 'kucuk' | 'orta' | 'buyuk') || 'orta';
      root.dataset.boyut = yeniBoyut;
      tercihKaydet({ boyut: yeniBoyut });
    })
  );

  elTemaBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const t = (btn.dataset.opTema as OnParmakTema) || 'light';
      temaUygula(t);
      elTemaBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const hdrBtn = document.querySelector<HTMLButtonElement>('[data-sub-tema-btn]');
      if (hdrBtn) {
        hdrBtn.textContent = t === 'nord' ? '❄ Nord' : t === 'dark' ? '☀ Koyu' : '◐ Açık';
        hdrBtn.setAttribute('aria-pressed', String(t !== 'light'));
      }
    })
  );

  elYaziTipiBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      gorunumAyar = { ...gorunumAyar, fontFamily: (btn.dataset.opYaziTipi as YaziTipiTercihi) || 'sans' };
      gorunumAyarKaydet(localStorage, gorunumAyar);
      gorunumAyarUygula(gorunumAyar);
      elYaziTipiBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    })
  );

  elImlecBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      gorunumAyar = { ...gorunumAyar, cursorStyle: (btn.dataset.opImlec as ImlecBicimi) || 'line' };
      gorunumAyarKaydet(localStorage, gorunumAyar);
      gorunumAyarUygula(gorunumAyar);
      elImlecBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    })
  );

  elHataGosterChk.addEventListener('change', () => hedefEkraniCiz());
  let sanalKlavyeAcik = kayitliTercih.sanalKlavye;

  function sanalKlavyeDurumunuUygula(acik: boolean) {
    sanalKlavyeAcik = acik;
    elSanalKlavyeChk.checked = acik;
    if (elModalKlavyeChk) elModalKlavyeChk.checked = acik;
    elSanalKlavye.hidden = !acik;
    elParmakIpucu.hidden = !acik;
    if (elKbToggleBtn) {
      elKbToggleBtn.setAttribute('aria-pressed', String(acik));
      elKbToggleBtn.textContent = acik ? 'Klavye: Açık' : 'Klavye: Gizli';
    }
    tercihKaydet({ sanalKlavye: acik });
    if (acik) siradakiTusuVurgula();
  }

  elSanalKlavyeChk.addEventListener('change', () => sanalKlavyeDurumunuUygula(elSanalKlavyeChk.checked));
  elModalKlavyeChk?.addEventListener('change', () => sanalKlavyeDurumunuUygula(elModalKlavyeChk.checked));
  elKbToggleBtn?.addEventListener('click', () => sanalKlavyeDurumunuUygula(!sanalKlavyeAcik));
  sanalKlavyeDurumunuUygula(sanalKlavyeAcik);

  function tamEkranAktifMi(): boolean {
    return document.fullscreenElement === elSahne || fallbackTamEkran;
  }

  function tamEkranArayuzGuncelle() {
    const aktif = tamEkranAktifMi();
    elSahne.classList.toggle('is-tamekran', fallbackTamEkran);
    if (!elGeriSayimPerde.hidden) geriSayimPerdesiniYerlestir();
    eller.yenile();
    elTamEkranBtn.setAttribute('aria-pressed', String(aktif));
    elTamEkranBtn.textContent = aktif ? 'Tam ekrandan çık' : 'Tam ekran';
    if (elTamEkranAcBtn) elTamEkranAcBtn.hidden = aktif;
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
    metronomBpm = 0;
    metronom.durdur();
    if (elMetronomSec) elMetronomSec.value = '0';
    silmeKilitli = false;
    if (elSilmeKilitChk) elSilmeKilitChk.checked = false;
    const hataKilit = root!.querySelector<HTMLInputElement>('[data-op-hata-kilit-chk]');
    const yaziGizle = root!.querySelector<HTMLInputElement>('[data-op-yazi-gizle-chk]');
    if (hataKilit) hataKilit.checked = false;
    if (yaziGizle) yaziGizle.checked = false;
    elGiris.classList.remove('op-yazi-gizli');
    elGeriSayimChk.checked = true;
    elHataGosterChk.checked = true;
    sanalKlavyeDurumunuUygula(true);
    sesDurumunuUygula(false);
    saatSesiDurumunuUygula(true);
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
    tercihSifirla();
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

  const elCalismaAyarlarAlani = root.querySelector<HTMLElement>('[data-op-calisma-ayarlar-alani]');
  const elCalismaTamEkranChk = root.querySelector<HTMLInputElement>('[data-op-calisma-tamekran-chk]');
  const elModalCalismaBtn = root.querySelector<HTMLButtonElement>('[data-op-modal-calisma-btn]');
  const elModalSinavBtn = root.querySelector<HTMLButtonElement>('[data-op-modal-sinav-btn]');

  function modalModGorunumunuGuncelle(hedefMod: OturumModu) {
    const sinavMi = hedefMod === 'sinav';
    if (elSinavAyarlarAlani) elSinavAyarlarAlani.hidden = !sinavMi;
    if (elCalismaAyarlarAlani) elCalismaAyarlarAlani.hidden = sinavMi;
    if (elModalCalismaBtn) elModalCalismaBtn.hidden = sinavMi;
    if (elModalSinavBtn) elModalSinavBtn.hidden = !sinavMi;
  }

  function modalAyarlariniSenkronla(tercihMod?: OturumModu) {
    const hedefMod = tercihMod ?? oturumModu;
    elModalModRadios.forEach((r) => {
      r.checked = r.value === hedefMod;
    });
    modalModGorunumunuGuncelle(hedefMod);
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
      modalModGorunumunuGuncelle(r.value === 'sinav' ? 'sinav' : 'calisma');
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
  elSesProfilSec?.addEventListener('change', () => {
    sesProfili = (elSesProfilSec.value as SesProfili) || 'klasik';
    sesProfiliKaydet(sesProfili);
    if (!sesAcik) sesDurumunuUygula(true);
    tusVurusSesiCal(true, sesProfili, 'normal');
  });
  elMetronomSec?.addEventListener('change', () => {
    metronomBpm = Number(elMetronomSec.value) || 0;
    if (metronomBpm > 0 && durum === 'calisiyor' && oturumModu !== 'sinav') {
      metronom.baslat(metronomBpm);
    } else {
      metronom.durdur();
    }
    ozetCipGuncelle();
  });
  elSaatSesChk?.addEventListener('change', () => saatSesiDurumunuUygula(elSaatSesChk.checked));
  elSaatSesBtn?.addEventListener('click', () => saatSesiDurumunuUygula(!saatSesiAcik));
  // Yazı kutusundaki odak kaybolmasın.
  elSusturBtn?.addEventListener('mousedown', (e) => e.preventDefault());
  elSusturBtn?.addEventListener('click', () => {
    const ac = hepsiSessiz();
    if (!ac) susturmaOncesi = { ses: sesAcik, saat: saatSesiAcik, salon: sinavOrtamSes };
    sinavOrtamSes = ac && susturmaOncesi.salon;
    sinavAyarlariniKaydet();
    saatSesiDurumunuUygula(ac && susturmaOncesi.saat);
    sesDurumunuUygula(ac && susturmaOncesi.ses);
    if (durum === 'calisiyor' && oturumModu === 'sinav') {
      if (sinavOrtamSes) salonSesiBaslat();
      else salonSesiDurdur();
    }
  });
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
    if (secim === 'vazgec' || secim === 'normal') return;
    event.preventDefault();
    elTamEkranOnay.close();
    if (secim === 'calisma') {
      oturumModunuUygula('calisma');
      if (elCalismaTamEkranChk?.checked) {
        void tamEkranaGir();
      }
      // Pencere kapanınca odak kutuya kendiliğinden döner ama imleç oluşmaz; yazılanlar düşmez.
      elGiris.blur();
      elGiris.focus();
      return;
    }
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
    metronom.durdur();
  });

  elTamEkranBtn.addEventListener('click', () => {
    if (tamEkranAktifMi()) void tamEkrandanCik();
    else void tamEkranaGir();
  });

  // Yazmaya hemen dönülebilsin diye odak yazma alanına verilir.
  elTamEkranAcBtn?.addEventListener('click', () => void tamEkranaGir().then(() => elGiris.focus()));
  elTamEkranCikBtn?.addEventListener('click', () => void tamEkrandanCik());
  elSinavKapatBtn?.addEventListener('click', () => sinavModundanCik());
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) fallbackTamEkran = false;
    tamEkranArayuzGuncelle();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.querySelector('[data-op-liderlik][open]')) return;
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
        `${tarihBicimle(k.tarih)};"${k.grup}";"${k.metin}";${k.sure};${k.net};${k.dogru};${k.hatali};${k.atlanan};${k.dks};${k.dogruluk ?? ''};${k.basarili ? 'Basarili' : 'Baraj Alti'}`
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

      metinBittiyseTekrarla();
      hedefEkraniCiz();
      canliMetrikleriGuncelle();
      siradakiTusuVurgula();
      if (calismaYontemi === 'dikte' && oturumModu !== 'sinav') dikteIlerlemeyiKontrolEt();

      ilkTuruSakla();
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
        aktifBlokIdx = 0;
        tur++;
        hedefMetin = bloklar[0];
        hedefKelimeler = hedefMetin.split(/\s+/);
        elGiris.value = '';
        beklenenOncekiDeger = '';
        bilgiBadgeGuncelle(`Metin bitti, baştan devam ediyor · ${tur}. tur`);
        hedefEkraniCiz();
        siradakiTusuVurgula();
        return;
      }

      // Süre sınırı olmayan yöntemde hedef metnin tamamı yazılınca çalışma biter.
      if (hedefKelimeler.length > 0 && yazilanSayisi >= hedefKelimeler.length && /\s$/.test(elGiris.value)) {
        sinaviBitir();
      }
    }
  });

  // Kendi yazdığını izleme: çalışma başladıktan sonraki her değişiklik, duraklamalar sayılmadan.
  let kendiKaydi: Kare[] = [];
  elGiris.addEventListener('input', () => {
    if (durum !== 'calisiyor') return;
    const v = tamYazilanMetniAl();
    if (v !== (kendiKaydi.at(-1)?.v ?? '') && kendiKaydi.length < 8000) kendiKaydi.push({ t: gecenMs + performance.now() - baslangicZamani, v, h: tamHedefMetniAl() });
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
  gunlukMetinGirisiniOlc(elGiris, () => durum === 'calisiyor' || durum === 'hazir', () => hedefMetin, (key, sinif) => {
    eller.say(key, sinif, klavyeDuzeni);
    const simdi = performance.now();
    if (durum === 'calisiyor') {
      const dtMs = sonVurusZamani > 0 ? simdi - sonVurusZamani : 0;
      if ((dtMs >= 15 && dtMs <= 2000) || key === 'Backspace') {
        tusVuruslari.push({ key, dtMs, sn: aktifGecenSnAl(), dogru: typeof sinif === 'boolean' ? sinif : undefined });
      }
    }
    sonVurusZamani = simdi;
  });

  // Başlangıç yüklemesi
  sesDurumunuUygula(sesAcik);
  saatSesiDurumunuUygula(saatSesiAcik);
  tamEkranArayuzGuncelle();
  klavyeCiz();
  gecmisiCiz();
  hataliPaneliGuncelle();

  const params = new URLSearchParams(window.location.search);
  const paylasilan = paylasimParamsOku(params);
  const zorlukYontemi = (yontem?: string | null) => yontem === 'en-sik-200' || yontem === 'en-zor-karma';
  const zorlukDugmeleri = elYontemBtns.filter((b) => zorlukYontemi(b.dataset.opYontem));
  const zorlukGerekli = zorlukYontemi(paylasilan.yontem);
  zorlukDugmeleri.forEach((b) => b.disabled = true);
  const zorlukIstegi = fetch(yerelYol('/veri/klavye-zorluk-ve-sik-200.json'), {
    priority: zorlukGerekli ? 'auto' : 'low',
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then((paket: ZorlukPaketi | null) => {
      zorlukVerisi = paket;
      zorlukDugmeleri.forEach((b) => b.disabled = false);
    });

  fetch(yerelYol('/veri/klavye-metinleri.json'))
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then(async (paket: VeriPaketi) => {
      if (zorlukGerekli) await zorlukIstegi;
      veri = paket;
      const zorParam = Number(params.get('zorNo'));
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
      const qId = metinIdCoz(params.get('id'), paket.gruplar);
      const qGrup = params.get('grup');
      const qMetin = Number(params.get('metin'));
      if (qId) {
        aktifGrupId = qId.grupId;
        aktifMetinIdx = qId.idx;
      } else {
        if (qGrup && paket.gruplar.some((g) => g.id === qGrup)) {
          aktifGrupId = qGrup;
        } else if (kayitliTercih.grupId && paket.gruplar.some((g) => g.id === kayitliTercih.grupId)) {
          aktifGrupId = kayitliTercih.grupId;
        } else {
          aktifGrupId = paket.gruplar[0]?.id ?? 'pgm-2026';
        }
        if (Number.isInteger(qMetin) && qMetin >= 1) {
          aktifMetinIdx = qMetin - 1;
        } else if (!qGrup && kayitliTercih.metinIdx >= 0) {
          aktifMetinIdx = kayitliTercih.metinIdx;
        } else {
          aktifMetinIdx = 0;
        }
      }
      elGrup.value = aktifGrupId;
      metinListesiniDoldur();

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
      if (params.get('ozel') === '1') {
        try {
          const aktarilan = sessionStorage.getItem('657:onparmak:ozel-metin')?.trim();
          if (aktarilan && aktarilan.split(/\s+/).filter(Boolean).length >= 5) {
            ozelHamMetin = aktarilan;
            ozelBaslik = 'Kişisel Özel Metin';
          }
        } catch {
          /* geç */
        }
      }

      metniYukle();
      if (qId || qGrup || paylasilan.sure || paylasilan.mod || paylasilan.yontem) {
        aktifPaylasimNotu = `${params.get('plan') === '1' ? 'Bugünkü çalışma' : 'Paylaşılan bağlantı'} · ${guncelPaylasimBilgisi().ozet}`;
        bilgiBadgeGuncelle();
      }

      enZorMetinleriCiz();
      hataliPaneliGuncelle();
      ozetCipGuncelle();
      elYukleniyor.hidden = true;
      if ((params.get('egzersiz') === '1' || paylasilan.yontem) && !elEgzersiz.hidden && params.get('baslat') !== '1') {
        tamEkranTeklifEdildi = true;
        requestAnimationFrame(() => {
          elSahne.scrollIntoView({block: 'start', behavior: 'instant'});
          elGiris.focus({preventScroll:true});
        });
      } else if (params.get('baslat') === '1') {
        requestAnimationFrame(() => {
          // Plandan gelen kullanıcı zaten "Başlat"a bastı: ayar penceresi yerine geri sayım ya da hazır kutu açılır.
          const plandan = params.get('plan') === '1';
          if (plandan) tamEkranTeklifEdildi = true;
          elSahne.scrollIntoView({ behavior: 'smooth', block: 'start' });
          elGiris.focus();
          if (plandan && oturumModu === 'sinav') geriSayimlaBaslat(true);
        });
      }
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
    const son = gecmis.find((k) => (k.tur as string) !== 'deneme');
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
