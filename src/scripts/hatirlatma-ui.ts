import {
  bildirimGerekenler,
  bildirimKayitlariOku,
  bildirimKayitlariYaz,
  bugunBekleyenOzeti,
  bugunIso,
  depoOku,
  depoYaz,
  dosyaAnahtari,
  dosyaGenelNotKaydet,
  dosyaNotEkle,
  dosyaNotGuncelle,
  dosyaNotSil,
  dosyaSafahatiListesi,
  hatirlatmaEkle,
  hatirlatmaGuncelle,
  hatirlatmaSil,
  hatirlatmaTamamla,
  sebepAnahtari,
  sebepFiltrele,
  sikSebepler,
  simdiSaatStr,
  tarihGecerliMi,
  tarihGunAdi,
  tarihGunEkle,
  tarihGunFarki,
  tarihNoktali,
  type Hatirlatma,
  type HatirlatmaDepo,
  type HatirlatmaHesapBilgisi,
  type HatirlatmaKaynak,
  type HatirlatmaSureTuru,
} from '../lib/hatirlatma';

type Sekme = 'liste' | 'ekle' | 'safahat';
type ListeFiltre = 'tumu' | 'bugun' | 'bekleyen' | 'tamamlanan';

interface AcilisDetayi {
  sekme?: Sekme;
  kaynak?: HatirlatmaKaynak;
  tarih?: string;
  dosyaNo?: string;
  sebep?: string;
  hesapBilgisi?: HatirlatmaHesapBilgisi;
}

const KONUM_ANAHTARI = '657:hatirlatma-konum:v1';
const OTURUM_KAPALI_ANAHTARI = '657:hatirlatma-kapali';
const SURE_ETIKET: Record<HatirlatmaSureTuru, string> = { gun: 'gün', hafta: 'hafta', ay: 'ay' };

function el<K extends keyof HTMLElementTagNameMap>(
  etiket: K,
  sinif?: string,
  metin?: string,
): HTMLElementTagNameMap[K] {
  const dugum = document.createElement(etiket);
  if (sinif) dugum.className = sinif;
  if (metin !== undefined) dugum.textContent = metin;
  return dugum;
}

function tarihBicimSaat(isoTs: string): string {
  const gun = isoTs.slice(0, 10);
  return tarihGecerliMi(gun) ? tarihNoktali(gun) : gun;
}

function popoverDestekliMi(d: HTMLElement): boolean {
  return typeof (d as HTMLElement & { showPopover?: () => void }).showPopover === 'function';
}

function bildirimIzniDurumu(): NotificationPermission | 'unsupported' {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

export function hatirlatmaSistemiBaslat(): void {
  if (document.querySelector('[data-htr-kok]')) return;

  let depo: HatirlatmaDepo = depoOku();
  let aktifSekme: Sekme = 'liste';
  let listeFiltre: ListeFiltre = 'tumu';
  let duzenlenenId: string | null = null;
  let formKaynak: HatirlatmaKaynak = 'elle';
  let formHesapBilgisi: HatirlatmaHesapBilgisi | undefined;
  let hesapliTarihKilitli = false;
  let bekleyenGunOnerisi: { sebep: string; gun: number; tarih: string } | null = null;
  let seciliDosyaAnahtari: string | null = null;
  let silmeOnayId: string | null = null;
  let silmeZamanlayici = 0;
  let notSilmeOnayId: string | null = null;
  let duyuruZamanlayici = 0;
  let tasindiMi = false;
  let sonAcilToastIdleri = new Set<string>();

  const kesinlesmeSayfasinda = location.pathname === '/kesinlesme' || location.pathname.startsWith('/kesinlesme/');

  // ── Kök kapsayıcı (form dışı, paylaşım adresi taramasından izole) ──
  const kok = el('div');
  kok.dataset.htrKok = '';
  kok.dataset.paylasDisi = '';

  const duyuru = el('div', 'visually-hidden');
  duyuru.setAttribute('aria-live', 'polite');
  duyuru.dataset.htrDuyuru = '';

  // ── Site geneli yüzen FAB düğmesi ──
  const fab = el('button', 'htr-fab');
  fab.type = 'button';
  fab.dataset.htrFab = '';
  fab.hidden = true;
  const fabIkon = el('span', 'htr-fab__ikon');
  fabIkon.setAttribute('aria-hidden', 'true');
  fabIkon.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
  const fabMetin = el('span', 'htr-fab__metin', 'Hatırlatmalar');
  fabMetin.dataset.htrFabMetin = '';
  const fabSayi = el('span', 'htr-fab__sayi', '0');
  fabSayi.dataset.htrFabSayi = '';
  fab.append(fabIkon, fabMetin, fabSayi);

  // ── Kalıcı sayfa içi uyarı tostu kapsayıcısı ──
  const tostKap = el('div', 'htr-tost-kap');
  tostKap.setAttribute('role', 'region');
  tostKap.setAttribute('aria-label', 'Hatırlatma bildirimleri');
  tostKap.dataset.htrTostKap = '';

  // ── Yüzen (non-modal) pencere ──
  const pencere = document.createElement('dialog') as HTMLDialogElement;
  pencere.className = 'htr-pencere';
  pencere.id = 'htr-pencere';
  pencere.setAttribute('popover', 'manual');
  pencere.setAttribute('aria-labelledby', 'htr-baslik');
  pencere.dataset.htrPencere = '';

  // Üst çubuk
  const ust = el('div', 'htr-pencere__ust');
  const baslikGrup = el('div', 'htr-pencere__baslik-grup');
  const tutamac = el('button', 'htr-tutamac');
  tutamac.type = 'button';
  tutamac.dataset.htrTutamac = '';
  tutamac.setAttribute('aria-label', 'Hatırlatma penceresini taşı. Ok tuşlarıyla konumlandırabilirsiniz.');
  tutamac.title = 'Sürükleyerek veya ok tuşlarıyla taşıyın';
  tutamac.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
  const baslik = el('h2', undefined, 'Hatırlatma ve Safahat');
  baslik.id = 'htr-baslik';
  baslikGrup.append(tutamac, baslik);

  const araclar = el('div', 'htr-pencere__araclar');
  const solYaslaBtn = el('button', 'htr-ust-dugme', 'Sol');
  solYaslaBtn.type = 'button';
  solYaslaBtn.title = 'Pencereyi sola yasla';
  solYaslaBtn.setAttribute('aria-label', 'Pencereyi sola yasla');
  const sagYaslaBtn = el('button', 'htr-ust-dugme', 'Sağ');
  sagYaslaBtn.type = 'button';
  sagYaslaBtn.title = 'Pencereyi sağa yasla';
  sagYaslaBtn.setAttribute('aria-label', 'Pencereyi sağa yasla');
  const bildirimBtn = el('button', 'htr-ust-dugme', 'Bildirim');
  bildirimBtn.type = 'button';
  bildirimBtn.dataset.htrBildirimBtn = '';
  const kapatBtn = el('button', 'htr-ust-dugme', 'Kapat');
  kapatBtn.type = 'button';
  kapatBtn.dataset.htrKapat = '';
  kapatBtn.setAttribute('aria-label', 'Hatırlatma penceresini kapat');
  araclar.append(solYaslaBtn, sagYaslaBtn, bildirimBtn, kapatBtn);
  ust.append(baslikGrup, araclar);

  // Sekme çubuğu
  const sekmeler = el('div', 'htr-sekmeler');
  sekmeler.setAttribute('role', 'tablist');
  const sekmeDugmeleri: Record<Sekme, HTMLButtonElement> = {
    liste: el('button', 'htr-sekme', 'Hatırlatmalar'),
    ekle: el('button', 'htr-sekme', 'Yeni / Düzenle'),
    safahat: el('button', 'htr-sekme', 'Dosya Safahati'),
  };
  for (const [ad, dugme] of Object.entries(sekmeDugmeleri) as [Sekme, HTMLButtonElement][]) {
    dugme.type = 'button';
    dugme.setAttribute('role', 'tab');
    dugme.dataset.htrSekmeBtn = ad;
    dugme.addEventListener('click', () => {
      if (ad === 'ekle' && aktifSekme !== 'ekle' && !duzenlenenId) {
        formuSifirla('elle');
      }
      sekmeyeGec(ad);
    });
    sekmeler.append(dugme);
  }

  // Gövde ve 3 panel
  const govde = el('div', 'htr-govde');
  const paneller: Record<Sekme, HTMLElement> = {
    liste: el('section', 'htr-panel'),
    ekle: el('section', 'htr-panel'),
    safahat: el('section', 'htr-panel'),
  };
  paneller.liste.dataset.htrPanel = 'liste';
  paneller.ekle.dataset.htrPanel = 'ekle';
  paneller.safahat.dataset.htrPanel = 'safahat';

  // ── Panel 1: Liste ──
  const filtreSatir = el('div', 'htr-filtre-satir');
  const filtreTanimi: [ListeFiltre, string][] = [
    ['tumu', 'Tümü'],
    ['bugun', 'Bugün / Gecikmiş'],
    ['bekleyen', 'Bekleyen'],
    ['tamamlanan', 'Yapılan'],
  ];
  const filtreDugmeleri = new Map<ListeFiltre, HTMLButtonElement>();
  for (const [fId, fAd] of filtreTanimi) {
    const b = el('button', 'htr-filtre', fAd);
    b.type = 'button';
    b.dataset.htrFiltre = fId;
    b.addEventListener('click', () => {
      listeFiltre = fId;
      listeyiCiz();
    });
    filtreDugmeleri.set(fId, b);
    filtreSatir.append(b);
  }
  const listeAramaSatir = el('div', 'htr-arama-satir');
  const listeAraInput = el('input', 'htr-giris');
  listeAraInput.type = 'search';
  listeAraInput.placeholder = 'Dosya no, sebep veya not ara...';
  listeAraInput.setAttribute('aria-label', 'Hatırlatmalarda ara');
  listeAraInput.dataset.htrListeAra = '';
  const listeYeniBtn = el('button', 'btn btn--kucuk', '+ Yeni');
  listeYeniBtn.type = 'button';
  listeYeniBtn.dataset.htrYeniBtn = '';
  listeYeniBtn.addEventListener('click', () => {
    formuSifirla('elle');
    sekmeyeGec('ekle');
    dosyaInput.focus();
  });
  listeAramaSatir.append(listeAraInput, listeYeniBtn);
  const listeBildirimBar = el('div', 'htr-bildirim-bar');
  listeBildirimBar.dataset.htrBildirimBar = '';
  const listeUl = el('ul', 'htr-liste');
  listeUl.dataset.htrListe = '';
  paneller.liste.append(filtreSatir, listeAramaSatir, listeBildirimBar, listeUl);

  // ── Panel 2: Yeni / Düzenle ──
  const form = el('form', 'htr-form');
  form.dataset.htrForm = '';
  const formBaslikNotu = el('p', 'htr-chipler-baslik', 'Yeni hatırlatma');
  formBaslikNotu.dataset.htrFormBaslik = '';

  const dosyaAlan = el('div', 'htr-alan');
  const dosyaLabel = el('label', undefined, 'Dosya No');
  dosyaLabel.htmlFor = 'htr-dosya-giris';
  const dosyaInput = el('input', 'htr-giris');
  dosyaInput.id = 'htr-dosya-giris';
  dosyaInput.type = 'text';
  dosyaInput.required = true;
  dosyaInput.placeholder = 'Örn: 2026/1';
  dosyaInput.setAttribute('list', 'htr-dosya-secenekleri');
  dosyaInput.dataset.htrDosya = '';
  const dosyaDatalist = el('datalist');
  dosyaDatalist.id = 'htr-dosya-secenekleri';
  dosyaAlan.append(dosyaLabel, dosyaInput, dosyaDatalist);

  const sebepAlan = el('div', 'htr-alan htr-sebep-kutu');
  const sebepLabel = el('label', undefined, 'Hatırlatma sebebi');
  sebepLabel.htmlFor = 'htr-sebep-giris';
  const sebepInput = el('input', 'htr-giris');
  sebepInput.id = 'htr-sebep-giris';
  sebepInput.type = 'text';
  sebepInput.required = true;
  sebepInput.autocomplete = 'off';
  sebepInput.placeholder = 'Örn: Kesinleşme kontrol et';
  sebepInput.dataset.htrSebep = '';
  const onerilerUl = el('ul', 'htr-oneriler');
  onerilerUl.hidden = true;
  onerilerUl.dataset.htrOneriler = '';
  const chiplerBaslik = el('p', 'htr-chipler-baslik', 'Sık kullanılan sebepler (ilk 10):');
  const chiplerKutu = el('div', 'htr-chipler');
  chiplerKutu.dataset.htrChipler = '';
  sebepAlan.append(sebepLabel, sebepInput, onerilerUl, chiplerBaslik, chiplerKutu);

  const gunOneriKutu = el('div', 'htr-gun-oneri');
  gunOneriKutu.hidden = true;
  gunOneriKutu.dataset.htrGunOneri = '';

  const tarihIkili = el('div', 'htr-ikili');
  const tarihAlan = el('div', 'htr-alan');
  const tarihLabel = el('label', undefined, 'Yapılacağı tarih');
  tarihLabel.htmlFor = 'htr-tarih-giris';
  const tarihInput = el('input', 'htr-giris');
  tarihInput.id = 'htr-tarih-giris';
  tarihInput.type = 'date';
  tarihInput.required = true;
  tarihInput.dataset.yerel = '1';
  tarihInput.dataset.htrTarih = '';
  const tarihOnizleme = el('span', 'htr-tarih-onizleme');
  tarihOnizleme.dataset.htrTarihOnizleme = '';
  tarihAlan.append(tarihLabel, tarihInput, tarihOnizleme);

  const gunFarkiAlan = el('div', 'htr-alan');
  const gunFarkiLabel = el('label', undefined, 'Kaç gün sonra?');
  gunFarkiLabel.htmlFor = 'htr-gun-giris';
  const gunFarkiInput = el('input', 'htr-giris');
  gunFarkiInput.id = 'htr-gun-giris';
  gunFarkiInput.type = 'number';
  gunFarkiInput.min = '0';
  gunFarkiInput.max = '3650';
  gunFarkiInput.step = '1';
  gunFarkiInput.inputMode = 'numeric';
  gunFarkiInput.placeholder = 'Örn: 22';
  gunFarkiInput.dataset.htrGunFarki = '';
  gunFarkiAlan.append(gunFarkiLabel, gunFarkiInput);
  tarihIkili.append(tarihAlan, gunFarkiAlan);

  const saatAlan = el('div', 'htr-alan');
  const saatLabel = el('label', undefined, 'Bildirim saati (isteğe bağlı)');
  saatLabel.htmlFor = 'htr-saat-giris';
  const saatInput = el('input', 'htr-giris');
  saatInput.id = 'htr-saat-giris';
  saatInput.type = 'time';
  saatInput.dataset.htrSaat = '';
  saatAlan.append(saatLabel, saatInput);

  const notAlan = el('div', 'htr-alan');
  const notLabel = el('label', undefined, 'Not');
  notLabel.htmlFor = 'htr-not-giris';
  const notInput = el('textarea', 'htr-giris');
  notInput.id = 'htr-not-giris';
  notInput.placeholder = 'Dosya veya işlem notu (isteğe bağlı)...';
  notInput.dataset.htrNot = '';
  notAlan.append(notLabel, notInput);

  const formHata = el('p', 'arac__hata');
  formHata.setAttribute('role', 'alert');
  formHata.hidden = true;

  const formEylem = el('div', 'htr-form__eylem');
  const kaydetBtn = el('button', 'btn btn--kucuk', 'Hatırlatmayı kaydet');
  kaydetBtn.type = 'submit';
  kaydetBtn.dataset.htrKaydet = '';
  const vazgecBtn = el('button', 'btn btn--quiet btn--kucuk', 'Vazgeç');
  vazgecBtn.type = 'button';
  vazgecBtn.dataset.htrVazgec = '';
  vazgecBtn.addEventListener('click', () => {
    formuSifirla('elle');
    sekmeyeGec('liste');
  });
  formEylem.append(kaydetBtn, vazgecBtn);

  form.append(formBaslikNotu, dosyaAlan, sebepAlan, gunOneriKutu, tarihIkili, saatAlan, notAlan, formHata, formEylem);
  paneller.ekle.append(form);

  // ── Panel 3: Dosya Safahati ──
  const dosyaAraInput = el('input', 'htr-giris');
  dosyaAraInput.type = 'search';
  dosyaAraInput.placeholder = 'Dosya no ile filtrele (ör. 2026/1)...';
  dosyaAraInput.setAttribute('aria-label', 'Dosya safahati ara');
  dosyaAraInput.dataset.htrDosyaAra = '';
  const dosyaListeKutu = el('div', 'htr-dosya-liste');
  dosyaListeKutu.dataset.htrDosyaListe = '';
  const safahatDetayKutu = el('div', 'htr-safahat-detay');
  safahatDetayKutu.dataset.htrSafahatDetay = '';
  paneller.safahat.append(dosyaAraInput, dosyaListeKutu, safahatDetayKutu);

  govde.append(paneller.liste, paneller.ekle, paneller.safahat);
  pencere.append(ust, sekmeler, govde);
  kok.append(duyuru, fab, tostKap, pencere);
  document.body.append(kok);

  // ── Yardımcı fonksiyonlar ──
  const seslendir = (metin: string) => {
    duyuru.textContent = metin;
    clearTimeout(duyuruZamanlayici);
    duyuruZamanlayici = window.setTimeout(() => {
      duyuru.textContent = '';
    }, 1200);
  };

  const durumYayinla = () => {
    window.dispatchEvent(new CustomEvent('657:hatirlatma-degisti'));
  };

  const tarihOnizlemeGuncelle = () => {
    const t = tarihInput.value;
    if (!tarihGecerliMi(t)) {
      tarihOnizleme.textContent = '';
      return;
    }
    const fark = tarihGunFarki(t, bugunIso());
    const farkMetin = fark === 0 ? 'Bugün' : fark > 0 ? `${fark} gün sonra` : `${-fark} gün önce`;
    tarihOnizleme.textContent = `${tarihNoktali(t)} · ${tarihGunAdi(t)} (${farkMetin})`;
  };

  const gunOneriBannerCiz = () => {
    gunOneriKutu.replaceChildren();
    if (!bekleyenGunOnerisi) {
      gunOneriKutu.hidden = true;
      return;
    }
    const { sebep, gun, tarih } = bekleyenGunOnerisi;
    gunOneriKutu.hidden = false;
    const metin = el('span', undefined, `"${sebep}" için daha önce +${gun} gün (${tarihNoktali(tarih)}) kullandınız.`);
    gunOneriKutu.append(metin);
    if (tarihInput.value !== tarih) {
      const uygulaBtn = el('button', 'btn btn--quiet btn--kucuk', 'Bu tarihi uygula');
      uygulaBtn.type = 'button';
      uygulaBtn.dataset.htrGunOneriUygula = '';
      uygulaBtn.addEventListener('click', () => {
        hesapliTarihKilitli = false;
        tarihInput.value = tarih;
        gunFarkiInput.value = String(gun);
        tarihOnizlemeGuncelle();
        gunOneriBannerCiz();
      });
      gunOneriKutu.append(uygulaBtn);
    }
  };

  const sebepSec = (sebep: string, gunOnerisi?: number) => {
    sebepInput.value = sebep;
    onerilerUl.hidden = true;
    const gun = gunOnerisi ?? depo.sebepler[sebepAnahtari(sebep)]?.sonGunOnerisi;
    if (gun && gun > 0) {
      const onerilenTarih = tarihGunEkle(bugunIso(), gun);
      bekleyenGunOnerisi = { sebep, gun, tarih: onerilenTarih };
      if (formKaynak === 'elle' || !hesapliTarihKilitli) {
        tarihInput.value = onerilenTarih;
        gunFarkiInput.value = String(gun);
        tarihOnizlemeGuncelle();
      }
      gunOneriBannerCiz();
    } else {
      bekleyenGunOnerisi = null;
      gunOneriBannerCiz();
    }
  };

  const chipleriCiz = () => {
    const liste = sikSebepler(depo, 10);
    chiplerKutu.replaceChildren(
      ...liste.map(oge => {
        const b = el('button', `htr-chip${oge.kullaniciKaydi ? ' htr-chip--kullanici' : ''}`);
        b.type = 'button';
        b.dataset.htrSebepChip = oge.sebep;
        b.textContent = oge.sonGunOnerisi ? `${oge.sebep} · +${oge.sonGunOnerisi}g` : oge.sebep;
        b.title = oge.sonGunOnerisi
          ? `Önceki kaydınıza göre +${oge.sonGunOnerisi} gün (${tarihNoktali(tarihGunEkle(bugunIso(), oge.sonGunOnerisi))})`
          : oge.sebep;
        b.addEventListener('click', () => sebepSec(oge.sebep, oge.sonGunOnerisi));
        return b;
      }),
    );

    const dosyalar = dosyaSafahatiListesi(depo);
    dosyaDatalist.replaceChildren(
      ...dosyalar.map(d => {
        const opt = document.createElement('option');
        opt.value = d.dosyaNo;
        return opt;
      }),
    );
  };

  const onerileriCiz = (goster: boolean) => {
    const sorgu = sebepInput.value;
    const eslesen = sebepFiltrele(depo, sorgu, 10);
    if (!goster || !eslesen.length) {
      onerilerUl.hidden = true;
      onerilerUl.replaceChildren();
      return;
    }
    onerilerUl.replaceChildren(
      ...eslesen.map(oge => {
        const li = el('li');
        const btn = el('button', 'htr-oneri-dugme');
        btn.type = 'button';
        const ad = el('span', undefined, oge.sebep);
        const metaParcalari: string[] = [];
        if (oge.sonGunOnerisi) {
          metaParcalari.push(`+${oge.sonGunOnerisi} gün (${tarihNoktali(tarihGunEkle(bugunIso(), oge.sonGunOnerisi))})`);
        }
        if (oge.kullanimSayisi > 0) metaParcalari.push(`${oge.kullanimSayisi}×`);
        const meta = el('span', 'htr-oneri-meta', metaParcalari.join(' · '));
        btn.append(ad, meta);
        btn.addEventListener('mousedown', e => {
          e.preventDefault();
          sebepSec(oge.sebep, oge.sonGunOnerisi);
        });
        btn.addEventListener('click', () => sebepSec(oge.sebep, oge.sonGunOnerisi));
        li.append(btn);
        return li;
      }),
    );
    onerilerUl.hidden = false;
  };

  const bildirimDurumuCiz = () => {
    const izin = bildirimIzniDurumu();
    bildirimBtn.classList.toggle('htr-ust-dugme--izinli', izin === 'granted');
    bildirimBtn.textContent = izin === 'granted' ? 'Bildirim ✓' : izin === 'denied' ? 'Bildirim ✕' : 'Bildirim aç';
    bildirimBtn.title =
      izin === 'granted'
        ? 'Tarayıcı bildirimleri açık'
        : izin === 'denied'
          ? 'Tarayıcı ayarlarından bildirim izni verebilirsiniz'
          : 'Hatırlatma günü geldiğinde tarayıcı bildirimi al';

    listeBildirimBar.replaceChildren();
    if (izin === 'unsupported') {
      listeBildirimBar.textContent = 'Bu tarayıcı masaüstü bildirimini desteklemiyor; sayfa içi uyarılar aktif.';
      return;
    }
    if (izin === 'granted') {
      listeBildirimBar.textContent = 'Tarayıcı bildirimleri aktif. Günü gelen işlerde uyarı gönderilir.';
      return;
    }
    if (izin === 'denied') {
      listeBildirimBar.textContent = 'Tarayıcı bildirimleri engellenmiş. Sayfa içi uyarı bandı ve rozet çalışmaya devam eder.';
      return;
    }
    const metin = el('span', undefined, 'Günü gelen işlerde tarayıcı bildirimi almak ister misiniz?');
    const btn = el('button', 'btn btn--quiet btn--kucuk', 'İzin ver');
    btn.type = 'button';
    btn.dataset.htrBildirimIzin = '';
    btn.addEventListener('click', () => { void bildirimIzniIste(); });
    listeBildirimBar.append(metin, btn);
  };

  async function bildirimIzniIste(): Promise<void> {
    if (typeof Notification === 'undefined' || Notification.permission !== 'default') return;
    try {
      await Notification.requestPermission();
    } catch {
      // Kullanıcı reddetmiş veya ortam izin vermemiş olabilir.
    }
    bildirimDurumuCiz();
    bildirimleriDenetle();
  }

  const fabGuncelle = () => {
    const ozet = bugunBekleyenOzeti(depo);
    const toplam = depo.hatirlatmalar.length;
    const bekleyenToplam = depo.hatirlatmalar.filter(h => !h.tamamlandi).length;
    fab.classList.toggle('htr-fab--uyari', ozet.toplamAcil > 0);
    if (ozet.toplamAcil > 0) {
      fabMetin.textContent = ozet.gecikmisSayisi > 0 ? 'Bugün & Gecikmiş' : 'Bugün';
      fabSayi.textContent = String(ozet.toplamAcil);
      fab.setAttribute(
        'aria-label',
        `Bugüne ait ${ozet.toplamAcil} tamamlanmamış hatırlatma var. Hatırlatmaları aç.`,
      );
    } else {
      fabMetin.textContent = 'Hatırlatmalar';
      fabSayi.textContent = String(bekleyenToplam);
      fab.setAttribute(
        'aria-label',
        toplam > 0
          ? `${toplam} kayıtlı hatırlatma (${bekleyenToplam} bekleyen). Hatırlatmaları aç.`
          : 'Hatırlatma penceresini aç.',
      );
    }
    fab.hidden = !(ozet.toplamAcil > 0 || toplam > 0 || kesinlesmeSayfasinda);
  };

  const listeyiCiz = () => {
    const bugun = bugunIso();
    for (const [fId, btn] of filtreDugmeleri.entries()) {
      btn.setAttribute('aria-pressed', String(fId === listeFiltre));
    }
    const sorgu = listeAraInput.value.trim().toLocaleLowerCase('tr-TR');
    const ogeler = depo.hatirlatmalar
      .filter(h => {
        if (listeFiltre === 'bugun') return !h.tamamlandi && h.tarih <= bugun;
        if (listeFiltre === 'bekleyen') return !h.tamamlandi;
        if (listeFiltre === 'tamamlanan') return h.tamamlandi;
        return true;
      })
      .filter(h => {
        if (!sorgu) return true;
        return (
          h.dosyaNo.toLocaleLowerCase('tr-TR').includes(sorgu) ||
          h.sebep.toLocaleLowerCase('tr-TR').includes(sorgu) ||
          h.not.toLocaleLowerCase('tr-TR').includes(sorgu)
        );
      })
      .sort((a, b) => {
        if (a.tamamlandi !== b.tamamlandi) return a.tamamlandi ? 1 : -1;
        return a.tarih.localeCompare(b.tarih);
      });

    if (!ogeler.length) {
      const bos = el('li', 'htr-bos', depo.hatirlatmalar.length ? 'Bu filtreye uyan hatırlatma yok.' : 'Henüz kayıtlı hatırlatma yok. "+ Yeni" ile hemen ekleyebilirsiniz.');
      listeUl.replaceChildren(bos);
      return;
    }

    listeUl.replaceChildren(
      ...ogeler.map(h => {
        const fark = tarihGunFarki(h.tarih, bugun);
        const gecikmis = !h.tamamlandi && fark < 0;
        const bugunku = !h.tamamlandi && fark === 0;

        const li = el(
          'li',
          `htr-kart${h.tamamlandi ? ' htr-kart--tamam' : gecikmis ? ' htr-kart--gecikmis' : bugunku ? ' htr-kart--bugun' : ''}`,
        );
        li.dataset.htrId = h.id;

        const kartUst = el('div', 'htr-kart__ust');
        const sol = el('div', 'htr-kart__sol');
        const onay = el('input', 'htr-kart__onay');
        onay.type = 'checkbox';
        onay.checked = h.tamamlandi;
        onay.dataset.htrTamamla = h.id;
        onay.setAttribute('aria-label', `${h.dosyaNo} · ${h.sebep} yapıldı işaretle`);
        onay.addEventListener('change', () => {
          const tamamlandi = onay.checked;
          depo = hatirlatmaTamamla(depo, h.id, tamamlandi);
          depoYaz(depo);
          li.className = `htr-kart${tamamlandi ? ' htr-kart--tamam' : gecikmis ? ' htr-kart--gecikmis' : bugunku ? ' htr-kart--bugun' : ''}`;
          rozet.className = `htr-rozet${tamamlandi ? ' htr-rozet--tamam' : gecikmis ? ' htr-rozet--gecikmis' : bugunku ? ' htr-rozet--bugun' : ''}`;
          rozet.textContent = tamamlandi
            ? 'Yapıldı'
            : gecikmis
              ? `${-fark} gün gecikmiş`
              : bugunku
                ? 'Bugün'
                : `${fark} gün sonra`;
          fabGuncelle();
          chipleriCiz();
          safahatiCiz();
          durumYayinla();
        });

        const baslikKutu = el('div');
        const dosyaBtn = el('button', 'htr-dosya-link', h.dosyaNo);
        dosyaBtn.type = 'button';
        dosyaBtn.title = 'Dosya safahatini aç';
        dosyaBtn.dataset.htrDosyaGit = h.dosyaNo;
        dosyaBtn.addEventListener('click', () => {
          seciliDosyaAnahtari = dosyaAnahtari(h.dosyaNo);
          sekmeyeGec('safahat');
        });
        const sebepEl = el('p', 'htr-kart__sebep', h.sebep);
        baslikKutu.append(dosyaBtn, sebepEl);
        sol.append(onay, baslikKutu);

        const rozet = el(
          'span',
          `htr-rozet${h.tamamlandi ? ' htr-rozet--tamam' : gecikmis ? ' htr-rozet--gecikmis' : bugunku ? ' htr-rozet--bugun' : ''}`,
          h.tamamlandi
            ? 'Yapıldı'
            : gecikmis
              ? `${-fark} gün gecikmiş`
              : bugunku
                ? 'Bugün'
                : `${fark} gün sonra`,
        );
        kartUst.append(sol, rozet);

        const meta = el('div', 'htr-kart__meta');
        const tarihSpan = el('span', 'num', `${tarihNoktali(h.tarih)} ${tarihGunAdi(h.tarih)}${h.saat ? ` · ${h.saat}` : ''}`);
        meta.append(tarihSpan);
        if (h.hesapBilgisi) {
          meta.append(
            el(
              'span',
              undefined,
              `Tebliğ: ${tarihNoktali(h.hesapBilgisi.teblig)} (+${h.hesapBilgisi.sure} ${SURE_ETIKET[h.hesapBilgisi.tur]})`,
            ),
          );
        }

        li.append(kartUst, meta);
        if (h.not) {
          li.append(el('p', 'htr-kart__not', h.not));
        }

        const eylem = el('div', 'htr-kart__eylem');
        const duzenleBtn = el('button', 'btn btn--quiet btn--kucuk', 'Düzenle');
        duzenleBtn.type = 'button';
        duzenleBtn.dataset.htrDuzenle = h.id;
        duzenleBtn.addEventListener('click', () => duzenlemeyiAc(h));

        const silBtn = el('button', 'btn btn--quiet btn--kucuk', silmeOnayId === h.id ? 'Silmeyi onayla' : 'Sil');
        silBtn.type = 'button';
        silBtn.dataset.htrSil = h.id;
        silBtn.addEventListener('click', () => {
          if (silmeOnayId !== h.id) {
            silmeOnayId = h.id;
            listeyiCiz();
            clearTimeout(silmeZamanlayici);
            silmeZamanlayici = window.setTimeout(() => {
              if (silmeOnayId === h.id) {
                silmeOnayId = null;
                listeyiCiz();
              }
            }, 3000);
            return;
          }
          clearTimeout(silmeZamanlayici);
          silmeOnayId = null;
          depo = hatirlatmaSil(depo, h.id);
          depoYaz(depo);
          tumArayuzuYenile();
          durumYayinla();
        });
        eylem.append(duzenleBtn, silBtn);
        li.append(eylem);
        return li;
      }),
    );
  };

  const safahatiCiz = () => {
    const bugun = bugunIso();
    const sorgu = dosyaAraInput.value.trim().toLocaleLowerCase('tr-TR');
    const tumDosyalar = dosyaSafahatiListesi(depo, bugun);
    const filtreli = tumDosyalar.filter(d => !sorgu || d.dosyaNo.toLocaleLowerCase('tr-TR').includes(sorgu));

    if (!tumDosyalar.length) {
      dosyaListeKutu.replaceChildren();
      safahatDetayKutu.replaceChildren(
        el('p', 'htr-bos', 'Henüz dosya kaydı yok. Hatırlatma eklediğinizde dosya bazlı safahat ve notlar burada birikir.'),
      );
      return;
    }

    if (!seciliDosyaAnahtari || !tumDosyalar.some(d => d.anahtar === seciliDosyaAnahtari)) {
      seciliDosyaAnahtari = (filtreli[0] ?? tumDosyalar[0]).anahtar;
    }

    dosyaListeKutu.replaceChildren(
      ...filtreli.map(d => {
        const b = el('button', 'htr-dosya-oge');
        b.type = 'button';
        b.dataset.htrDosyaOge = d.dosyaNo;
        b.setAttribute('aria-pressed', String(d.anahtar === seciliDosyaAnahtari));
        const sol = el('strong', 'num', d.dosyaNo);
        const sag = el(
          'span',
          'htr-oneri-meta',
          `${d.bekleyen} bekleyen · ${d.tamamlanan} yapıldı · ${d.notSayisi} not`,
        );
        b.append(sol, sag);
        b.addEventListener('click', () => {
          seciliDosyaAnahtari = d.anahtar;
          safahatiCiz();
        });
        return b;
      }),
    );

    const secili = tumDosyalar.find(d => d.anahtar === seciliDosyaAnahtari);
    safahatDetayKutu.replaceChildren();
    if (!secili) return;

    const ustSatir = el('div', 'htr-safahat-ust');
    ustSatir.append(el('h3', undefined, secili.dosyaNo));
    const dosyayaEkleBtn = el('button', 'btn btn--kucuk', '+ Bu dosyaya hatırlatma ekle');
    dosyayaEkleBtn.type = 'button';
    dosyayaEkleBtn.dataset.htrDosyayaEkle = secili.dosyaNo;
    dosyayaEkleBtn.addEventListener('click', () => {
      formuSifirla('elle', { dosyaNo: secili.dosyaNo });
      sekmeyeGec('ekle');
      sebepInput.focus();
    });
    ustSatir.append(dosyayaEkleBtn);
    safahatDetayKutu.append(ustSatir);

    // Genel dosya notu
    const genelAlan = el('div', 'htr-alan');
    const genelLabel = el('label', undefined, 'Dosya özeti / genel not');
    genelLabel.htmlFor = 'htr-genel-not-giris';
    const genelText = el('textarea', 'htr-giris');
    genelText.id = 'htr-genel-not-giris';
    genelText.placeholder = 'Dosyaya dair kalıcı notunuzu yazın...';
    genelText.value = secili.genelNot;
    genelText.dataset.htrGenelNot = '';
    const genelKaydet = el('button', 'btn btn--quiet btn--kucuk', 'Genel notu kaydet');
    genelKaydet.type = 'button';
    genelKaydet.dataset.htrGenelNotKaydet = '';
    genelKaydet.addEventListener('click', () => {
      depo = dosyaGenelNotKaydet(depo, secili.dosyaNo, genelText.value);
      depoYaz(depo);
      tumArayuzuYenile();
      durumYayinla();
      seslendir(`${secili.dosyaNo} dosya genel notu kaydedildi.`);
    });
    genelAlan.append(genelLabel, genelText, genelKaydet);
    safahatDetayKutu.append(genelAlan);

    // Tarihli dosya notları
    const notBaslik = el('p', 'htr-chipler-baslik', 'Dosya safahat notları:');
    const notSatir = el('div', 'htr-arama-satir');
    const notGiris = el('input', 'htr-giris');
    notGiris.type = 'text';
    notGiris.placeholder = 'Yeni dosya notu ekle...';
    notGiris.setAttribute('aria-label', 'Yeni dosya notu');
    notGiris.dataset.htrDosyaNotGiris = '';
    const notEkleBtn = el('button', 'btn btn--kucuk', 'Not ekle');
    notEkleBtn.type = 'button';
    notEkleBtn.dataset.htrDosyaNotEkle = '';
    const notuGonder = () => {
      const m = notGiris.value.trim();
      if (!m) return;
      depo = dosyaNotEkle(depo, secili.dosyaNo, m);
      depoYaz(depo);
      notGiris.value = '';
      tumArayuzuYenile();
      durumYayinla();
    };
    notEkleBtn.addEventListener('click', notuGonder);
    notGiris.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        notuGonder();
      }
    });
    notSatir.append(notGiris, notEkleBtn);
    safahatDetayKutu.append(notBaslik, notSatir);

    if (secili.notlar.length) {
      const notUl = el('ul', 'htr-notlar-liste');
      notUl.append(
        ...secili.notlar.map(n => {
          const li = el('li', 'htr-not-oge');
          li.append(el('span', undefined, n.metin));
          const alt = el('div', 'htr-not-oge__alt');
          alt.append(el('span', 'num', tarihBicimSaat(n.tarih)));
          const eylemler = el('div', 'htr-kart__eylem');
          const duzBtn = el('button', 'btn btn--quiet btn--kucuk', 'Düzenle');
          duzBtn.type = 'button';
          duzBtn.addEventListener('click', () => {
            const input = el('input', 'htr-giris');
            input.type = 'text';
            input.value = n.metin;
            const kayBtn = el('button', 'btn btn--kucuk', 'Kaydet');
            kayBtn.type = 'button';
            kayBtn.addEventListener('click', () => {
              if (!input.value.trim()) return;
              depo = dosyaNotGuncelle(depo, secili.dosyaNo, n.id, input.value);
              depoYaz(depo);
              tumArayuzuYenile();
              durumYayinla();
            });
            li.replaceChildren(input, kayBtn);
            input.focus();
          });
          const silBtn = el('button', 'btn btn--quiet btn--kucuk', notSilmeOnayId === n.id ? 'Onayla' : 'Sil');
          silBtn.type = 'button';
          silBtn.addEventListener('click', () => {
            if (notSilmeOnayId !== n.id) {
              notSilmeOnayId = n.id;
              safahatiCiz();
              return;
            }
            notSilmeOnayId = null;
            depo = dosyaNotSil(depo, secili.dosyaNo, n.id);
            depoYaz(depo);
            tumArayuzuYenile();
            durumYayinla();
          });
          eylemler.append(duzBtn, silBtn);
          alt.append(eylemler);
          li.append(alt);
          return li;
        }),
      );
      safahatDetayKutu.append(notUl);
    }

    // Kronolojik hatırlatma safahati
    safahatDetayKutu.append(el('p', 'htr-chipler-baslik', `Hatırlatma safahati (${secili.hatirlatmalar.length}):`));
    if (!secili.hatirlatmalar.length) {
      safahatDetayKutu.append(el('p', 'htr-bos', 'Bu dosyaya bağlı hatırlatma bulunmuyor.'));
    } else {
      const zamanUl = el('ul', 'htr-zaman-akisi');
      zamanUl.append(
        ...secili.hatirlatmalar.map(h => {
          const li = el('li', 'htr-zaman-oge');
          const basSatir = el('div', 'htr-safahat-ust');
          basSatir.append(
            el('strong', 'num', `${tarihNoktali(h.tarih)}${h.saat ? ` · ${h.saat}` : ''}`),
            el('span', `htr-rozet${h.tamamlandi ? ' htr-rozet--tamam' : ''}`, h.tamamlandi ? 'Yapıldı' : 'Bekliyor'),
          );
          li.append(basSatir, el('span', undefined, h.sebep));
          if (h.not) li.append(el('span', 'htr-kart__not', h.not));
          const metaStr = [
            `Eklendi: ${tarihBicimSaat(h.olusturmaTarihi)}`,
            h.tamamlanmaTarihi ? `Tamamlandı: ${tarihBicimSaat(h.tamamlanmaTarihi)}` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          li.append(el('span', 'htr-oneri-meta', metaStr));
          const hEylem = el('div', 'htr-kart__eylem');
          const tBtn = el('button', 'btn btn--quiet btn--kucuk', h.tamamlandi ? 'Geri al' : 'Yapıldı');
          tBtn.type = 'button';
          tBtn.addEventListener('click', () => {
            depo = hatirlatmaTamamla(depo, h.id, !h.tamamlandi);
            depoYaz(depo);
            tumArayuzuYenile();
            durumYayinla();
          });
          const dBtn = el('button', 'btn btn--quiet btn--kucuk', 'Düzenle');
          dBtn.type = 'button';
          dBtn.addEventListener('click', () => duzenlemeyiAc(h));
          hEylem.append(tBtn, dBtn);
          li.append(hEylem);
          return li;
        }),
      );
      safahatDetayKutu.append(zamanUl);
    }
  };

  function formuSifirla(kaynak: HatirlatmaKaynak, secenek?: { tarih?: string; dosyaNo?: string; sebep?: string; hesapBilgisi?: HatirlatmaHesapBilgisi }) {
    duzenlenenId = null;
    formKaynak = kaynak;
    formHesapBilgisi = secenek?.hesapBilgisi;
    hesapliTarihKilitli = Boolean(kaynak === 'kesinlesme' && secenek?.tarih && tarihGecerliMi(secenek.tarih));
    bekleyenGunOnerisi = null;
    formHata.hidden = true;
    formBaslikNotu.textContent =
      kaynak === 'kesinlesme'
        ? 'Hesaplanan kesinleşme tarihine hatırlatma ekle'
        : 'Elle hatırlatma ekle';
    kaydetBtn.textContent = 'Hatırlatmayı kaydet';
    dosyaInput.value = secenek?.dosyaNo ?? '';
    sebepInput.value = secenek?.sebep ?? '';
    const varsayilanTarih = secenek?.tarih && tarihGecerliMi(secenek.tarih) ? secenek.tarih : bugunIso();
    tarihInput.value = varsayilanTarih;
    const fark = tarihGunFarki(varsayilanTarih, bugunIso());
    gunFarkiInput.value = fark >= 0 ? String(fark) : '';
    saatInput.value = '';
    notInput.value = '';
    onerilerUl.hidden = true;
    tarihOnizlemeGuncelle();
    gunOneriBannerCiz();
  }

  function duzenlemeyiAc(h: Hatirlatma) {
    duzenlenenId = h.id;
    formKaynak = h.kaynak;
    formHesapBilgisi = h.hesapBilgisi;
    hesapliTarihKilitli = false;
    bekleyenGunOnerisi = null;
    formHata.hidden = true;
    formBaslikNotu.textContent = `Düzenleniyor: ${h.dosyaNo}`;
    kaydetBtn.textContent = 'Değişiklikleri güncelle';
    dosyaInput.value = h.dosyaNo;
    sebepInput.value = h.sebep;
    tarihInput.value = h.tarih;
    const fark = tarihGunFarki(h.tarih, bugunIso());
    gunFarkiInput.value = fark >= 0 ? String(fark) : '';
    saatInput.value = h.saat ?? '';
    notInput.value = h.not;
    onerilerUl.hidden = true;
    tarihOnizlemeGuncelle();
    gunOneriBannerCiz();
    sekmeyeGec('ekle');
    sebepInput.focus();
  }

  function sekmeyeGec(sekme: Sekme) {
    aktifSekme = sekme;
    for (const [ad, btn] of Object.entries(sekmeDugmeleri) as [Sekme, HTMLButtonElement][]) {
      btn.setAttribute('aria-selected', String(ad === sekme));
    }
    for (const [ad, p] of Object.entries(paneller) as [Sekme, HTMLElement][]) {
      p.hidden = ad !== sekme;
    }
    if (sekme === 'liste') listeyiCiz();
    if (sekme === 'ekle') chipleriCiz();
    if (sekme === 'safahat') safahatiCiz();
  }

  function tumArayuzuYenile() {
    fabGuncelle();
    bildirimDurumuCiz();
    chipleriCiz();
    listeyiCiz();
    safahatiCiz();
  }

  // ── Açma / kapatma (popover="manual" + show() yedeği) ──
  const pencereAcikMi = () =>
    pencere.matches(':popover-open') || pencere.hasAttribute('open');

  function pencereyiAc(sekme: Sekme = 'liste') {
    sekmeyeGec(sekme);
    if (!pencereAcikMi()) {
      try {
        if (popoverDestekliMi(pencere)) {
          (pencere as HTMLElement & { showPopover(): void }).showPopover();
        } else {
          pencere.show();
        }
      } catch {
        if (!pencere.hasAttribute('open')) pencere.show();
      }
    }
    try {
      sessionStorage.removeItem(OTURUM_KAPALI_ANAHTARI);
    } catch {
      // Yoksay.
    }
    if (tasindiMi) konumSinirla(pencere.offsetLeft, pencere.offsetTop);
  }

  function pencereyiKapat() {
    if (pencereAcikMi()) {
      try {
        if (popoverDestekliMi(pencere) && pencere.matches(':popover-open')) {
          (pencere as HTMLElement & { hidePopover(): void }).hidePopover();
        } else {
          pencere.close();
        }
      } catch {
        if (pencere.hasAttribute('open')) pencere.close();
      }
    }
    try {
      sessionStorage.setItem(OTURUM_KAPALI_ANAHTARI, '1');
    } catch {
      // Yoksay.
    }
  }

  // ── Sürükleme, klavye ok tuşları ve tek tıkla yaslama ──
  function konumSinirla(sol: number, ustKonum: number, kaydet = false) {
    const maksSol = Math.max(8, window.innerWidth - pencere.offsetWidth - 8);
    const maksUst = Math.max(8, window.innerHeight - pencere.offsetHeight - 8);
    const s = Math.max(8, Math.min(sol, maksSol));
    const u = Math.max(8, Math.min(ustKonum, maksUst));
    tasindiMi = true;
    pencere.classList.add('htr-pencere--tasindi');
    pencere.style.left = `${Math.round(s)}px`;
    pencere.style.top = `${Math.round(u)}px`;
    if (kaydet) {
      try {
        localStorage.setItem(KONUM_ANAHTARI, JSON.stringify({ left: Math.round(s), top: Math.round(u) }));
      } catch {
        // Yoksay.
      }
    }
  }

  try {
    const kayitliKonum = localStorage.getItem(KONUM_ANAHTARI);
    if (kayitliKonum) {
      const k = JSON.parse(kayitliKonum) as { left?: number; top?: number };
      if (typeof k.left === 'number' && typeof k.top === 'number') {
        tasindiMi = true;
        pencere.classList.add('htr-pencere--tasindi');
        pencere.style.left = `${k.left}px`;
        pencere.style.top = `${k.top}px`;
      }
    }
  } catch {
    // Yoksay.
  }

  let farkX = 0;
  let farkY = 0;
  let baslangicX = 0;
  let baslangicY = 0;
  let aktifSurukleme = false;

  tutamac.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const rect = pencere.getBoundingClientRect();
    farkX = e.clientX - rect.left;
    farkY = e.clientY - rect.top;
    baslangicX = e.clientX;
    baslangicY = e.clientY;
    aktifSurukleme = false;
    try {
      tutamac.setPointerCapture(e.pointerId);
    } catch {
      // Bazı test ortamlarında pointer capture olmayabilir.
    }
  });
  tutamac.addEventListener('pointermove', e => {
    if (typeof tutamac.hasPointerCapture === 'function' && !tutamac.hasPointerCapture(e.pointerId)) return;
    if (!aktifSurukleme && Math.hypot(e.clientX - baslangicX, e.clientY - baslangicY) < 4) return;
    aktifSurukleme = true;
    tutamac.classList.add('dragging');
    konumSinirla(e.clientX - farkX, e.clientY - farkY);
  });
  const suruklemeBitir = () => {
    if (aktifSurukleme) {
      konumSinirla(pencere.offsetLeft, pencere.offsetTop, true);
      seslendir('Hatırlatma penceresi taşındı.');
    }
    aktifSurukleme = false;
    tutamac.classList.remove('dragging');
  };
  tutamac.addEventListener('lostpointercapture', suruklemeBitir);
  tutamac.addEventListener('pointercancel', suruklemeBitir);

  tutamac.addEventListener('keydown', e => {
    const adim = 15;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -adim;
    else if (e.key === 'ArrowRight') dx = adim;
    else if (e.key === 'ArrowUp') dy = -adim;
    else if (e.key === 'ArrowDown') dy = adim;
    else return;
    e.preventDefault();
    const rect = pencere.getBoundingClientRect();
    konumSinirla(rect.left + dx, rect.top + dy, true);
    seslendir(dx < 0 ? 'Pencere sola taşındı' : dx > 0 ? 'Pencere sağa taşındı' : dy < 0 ? 'Pencere yukarı taşındı' : 'Pencere aşağı taşındı');
  });

  solYaslaBtn.addEventListener('click', () => {
    const rect = pencere.getBoundingClientRect();
    konumSinirla(16, rect.top || 84, true);
    seslendir('Pencere sola yaslandı');
  });
  sagYaslaBtn.addEventListener('click', () => {
    const rect = pencere.getBoundingClientRect();
    konumSinirla(window.innerWidth - pencere.offsetWidth - 16, rect.top || 84, true);
    seslendir('Pencere sağa yaslandı');
  });
  bildirimBtn.addEventListener('click', () => { void bildirimIzniIste(); });
  kapatBtn.addEventListener('click', pencereyiKapat);
  window.addEventListener('resize', () => {
    if (tasindiMi && pencereAcikMi()) konumSinirla(pencere.offsetLeft, pencere.offsetTop, true);
  });

  // ── Form etkileşimleri ──
  sebepInput.addEventListener('input', () => {
    onerileriCiz(true);
    const eslesen = sebepFiltrele(depo, sebepInput.value, 1)[0];
    if (
      eslesen &&
      eslesen.sebep.toLocaleLowerCase('tr-TR') === sebepInput.value.trim().toLocaleLowerCase('tr-TR') &&
      eslesen.sonGunOnerisi
    ) {
      bekleyenGunOnerisi = {
        sebep: eslesen.sebep,
        gun: eslesen.sonGunOnerisi,
        tarih: tarihGunEkle(bugunIso(), eslesen.sonGunOnerisi),
      };
    } else {
      bekleyenGunOnerisi = null;
    }
    gunOneriBannerCiz();
  });
  sebepInput.addEventListener('focus', () => {
    if (sebepInput.value.trim() || Object.keys(depo.sebepler).length > 0) onerileriCiz(true);
  });
  sebepInput.addEventListener('blur', () => {
    window.setTimeout(() => { onerilerUl.hidden = true; }, 160);
  });

  tarihInput.addEventListener('input', () => {
    hesapliTarihKilitli = false;
    if (tarihGecerliMi(tarihInput.value)) {
      const fark = tarihGunFarki(tarihInput.value, bugunIso());
      gunFarkiInput.value = fark >= 0 ? String(fark) : '';
    }
    tarihOnizlemeGuncelle();
    gunOneriBannerCiz();
  });

  gunFarkiInput.addEventListener('input', () => {
    const n = Math.trunc(Number(gunFarkiInput.value));
    if (gunFarkiInput.value !== '' && Number.isFinite(n) && n >= 0 && n <= 3650) {
      hesapliTarihKilitli = false;
      tarihInput.value = tarihGunEkle(bugunIso(), n);
      tarihOnizlemeGuncelle();
      gunOneriBannerCiz();
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    formHata.hidden = true;
    const dosyaNo = dosyaInput.value.trim();
    const sebep = sebepInput.value.trim();
    const tarih = tarihInput.value;
    const saat = saatInput.value.trim() || undefined;
    const not = notInput.value.trim();
    const acikGun = gunFarkiInput.value !== '' && Number(gunFarkiInput.value) > 0
      ? Math.round(Number(gunFarkiInput.value))
      : undefined;

    if (!dosyaNo || !sebep || !tarihGecerliMi(tarih)) {
      formHata.textContent = 'Lütfen Dosya No, sebep ve geçerli bir tarih girin.';
      formHata.hidden = false;
      return;
    }

    if (duzenlenenId) {
      const sonuc = hatirlatmaGuncelle(depo, duzenlenenId, {
        dosyaNo,
        sebep,
        tarih,
        saat,
        not,
        gunOnerisi: acikGun,
      });
      depo = sonuc.depo;
    } else {
      const sonuc = hatirlatmaEkle(depo, {
        dosyaNo,
        sebep,
        tarih,
        saat,
        not,
        gunOnerisi: acikGun,
        kaynak: formKaynak,
        hesapBilgisi: formHesapBilgisi,
      });
      depo = sonuc.depo;
    }

    depoYaz(depo);
    tumArayuzuYenile();
    durumYayinla();
    formuSifirla('elle');
    sekmeyeGec('liste');
    seslendir(`${dosyaNo} hatırlatması kaydedildi.`);
    void bildirimIzniIste();
    bildirimleriDenetle();
  });

  listeAraInput.addEventListener('input', listeyiCiz);
  dosyaAraInput.addEventListener('input', safahatiCiz);

  fab.addEventListener('click', () => {
    if (pencereAcikMi()) {
      pencereyiKapat();
      return;
    }
    const ozet = bugunBekleyenOzeti(depo);
    if (ozet.toplamAcil > 0) listeFiltre = 'bugun';
    pencereyiAc(depo.hatirlatmalar.length ? 'liste' : 'ekle');
  });

  // ── Tarayıcı Push / Bildirim & Sayfa İçi Kalıcı Uyarı Tostu ──
  function tostGoster(baslikMetni: string, icerikMetni: string) {
    tostKap.replaceChildren();
    const tost = el('div', 'htr-tost');
    tost.setAttribute('popover', 'manual');
    tost.dataset.htrTost = '';
    const tBaslik = el('p', 'htr-tost__baslik', baslikMetni);
    const tMetin = el('p', 'htr-tost__metin', icerikMetni);
    const tEylem = el('div', 'htr-tost__eylem');
    const acBtn = el('button', 'btn btn--kucuk', 'Listeyi aç');
    acBtn.type = 'button';
    acBtn.addEventListener('click', () => {
      listeFiltre = 'bugun';
      pencereyiAc('liste');
      tostKapat(tost);
    });
    const kBtn = el('button', 'btn btn--quiet btn--kucuk', 'Kapat');
    kBtn.type = 'button';
    kBtn.addEventListener('click', () => tostKapat(tost));
    tEylem.append(acBtn, kBtn);
    tost.append(tBaslik, tMetin, tEylem);
    tostKap.append(tost);
    try {
      if (popoverDestekliMi(tost)) {
        (tost as HTMLElement & { showPopover(): void }).showPopover();
      } else {
        tost.setAttribute('open', '');
      }
    } catch {
      tost.setAttribute('open', '');
    }
  }

  function tostKapat(tost: HTMLElement) {
    try {
      if (popoverDestekliMi(tost) && tost.matches(':popover-open')) {
        (tost as HTMLElement & { hidePopover(): void }).hidePopover();
      }
    } catch {
      // Yoksay.
    }
    tost.remove();
  }

  async function sistemBildirimiGonder(h: Hatirlatma): Promise<void> {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const baslik = `657.com.tr · ${h.dosyaNo}`;
    const govde = `${h.sebep} (${tarihNoktali(h.tarih)})`;
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(baslik, {
            body: govde,
            tag: `657-hatirlatma-${h.id}`,
            data: { url: '/kesinlesme/#hatirlatmalar' },
          });
          return;
        }
      }
      const bildirim = new Notification(baslik, {
        body: govde,
        tag: `657-hatirlatma-${h.id}`,
      });
      bildirim.onclick = () => {
        window.focus();
        listeFiltre = 'bugun';
        pencereyiAc('liste');
      };
    } catch {
      // Ortam bildirim göstermeye izin vermiyorsa sayfa içi tost zaten görünürdür.
    }
  }

  function bildirimleriDenetle(): void {
    const bugun = bugunIso();
    const simdiSaat = simdiSaatStr();
    const gonderilen = bildirimKayitlariOku();
    const yeniGonderilecekler = bildirimGerekenler(depo, gonderilen, bugun, simdiSaat);

    if (yeniGonderilecekler.length) {
      for (const h of yeniGonderilecekler) {
        gonderilen[h.id] = bugun;
        void sistemBildirimiGonder(h);
      }
      bildirimKayitlariYaz(gonderilen);
    }

    const acilOzet = bugunBekleyenOzeti(depo, bugun);
    const ilkAcil = acilOzet.ogeler[0];
    if (
      ilkAcil &&
      (yeniGonderilecekler.length > 0 || (kesinlesmeSayfasinda && !sonAcilToastIdleri.has(ilkAcil.id)))
    ) {
      sonAcilToastIdleri.add(ilkAcil.id);
      const ekSayi = acilOzet.toplamAcil > 1 ? ` (+${acilOzet.toplamAcil - 1} iş daha)` : '';
      tostGoster(
        `Bugüne ait hatırlatma${ekSayi}`,
        `${ilkAcil.dosyaNo} · ${ilkAcil.sebep} (${tarihNoktali(ilkAcil.tarih)})`,
      );
    }
  }

  // ── Çerez şeridiyle FAB çakışmasını önle ──
  const cerez = document.querySelector<HTMLElement>('[data-cerez]');
  const cerezKonumuGuncelle = () => {
    fab.classList.toggle('htr-fab--cerez-ust', Boolean(cerez && !cerez.hidden));
  };
  if (cerez) {
    new MutationObserver(cerezKonumuGuncelle).observe(cerez, { attributes: true, attributeFilter: ['hidden'] });
    cerezKonumuGuncelle();
  }

  // ── Olay dinleyicileri ──
  window.addEventListener('657:hatirlatma-ac', e => {
    const detay = (e as CustomEvent<AcilisDetayi>).detail ?? {};
    depo = depoOku();
    if (detay.sekme === 'ekle') {
      formuSifirla(detay.kaynak ?? 'elle', {
        tarih: detay.tarih,
        dosyaNo: detay.dosyaNo,
        sebep: detay.sebep,
        hesapBilgisi: detay.hesapBilgisi,
      });
      pencereyiAc('ekle');
      dosyaInput.focus();
      return;
    }
    if (detay.sekme === 'safahat') {
      if (detay.dosyaNo) seciliDosyaAnahtari = dosyaAnahtari(detay.dosyaNo);
      pencereyiAc('safahat');
      return;
    }
    pencereyiAc('liste');
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key.startsWith('657:hatirlatma')) {
      depo = depoOku();
      tumArayuzuYenile();
      durumYayinla();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      depo = depoOku();
      tumArayuzuYenile();
      bildirimleriDenetle();
    }
  });

  tumArayuzuYenile();
  window.setInterval(bildirimleriDenetle, 60000);
  window.setTimeout(bildirimleriDenetle, 250);

  // Kesinleşme sayfasında kayıtlı hatırlatma varsa yüzen pencere otomatik listelenir.
  let oturumdaKapali = false;
  try {
    oturumdaKapali = sessionStorage.getItem(OTURUM_KAPALI_ANAHTARI) === '1';
  } catch {
    // Yoksay.
  }
  if (kesinlesmeSayfasinda && ((depo.hatirlatmalar.length > 0 && !oturumdaKapali) || location.hash === '#hatirlatmalar')) {
    pencereyiAc('liste');
  }
}
