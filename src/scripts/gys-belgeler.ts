import {
  cezalarTablosuHtml,
  kartlarKitapcikHtml,
  mevzuatKitapcikHtml,
  rastgeleSoruKitapcikHtml,
  surelerTablosuHtml,
  type BelgeBaglam,
  type CezaKaydi,
  type KartKaydi,
  type MevzuatKaydi,
  type SureKaydi,
} from '../lib/gys-belge-uretici';
import { dugumBolumleri, dugumSorulari, dugumYolu, type GysAgacDugum, type GysSoru } from '../lib/gys-motor';

interface BelgeVeriPaketi {
  sureler: SureKaydi[];
  cezalar: CezaKaydi[];
  kartlar: KartKaydi[];
  mevzuatlar: MevzuatKaydi[];
  sorular?: GysSoru[];
  agacKok?: GysAgacDugum;
}

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function htmlIndir(html: string, dosyaAd: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAd;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function bugunTarih(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function kategoriAraclariniBagla() {
  const veriEl = document.getElementById('gys-belge-veri');
  if (!veriEl) return;
  const paket: BelgeVeriPaketi = JSON.parse(veriEl.textContent || '{}');

  // Ana uygulama sayfası (/gys-app/) soruları ve ağacı zaten DOM'a gömer
  const sorular: GysSoru[] =
    paket.sorular ?? JSON.parse(document.getElementById('gys-sorular-veri')?.textContent || '[]');
  const agacKok: GysAgacDugum | undefined =
    paket.agacKok ?? JSON.parse(document.getElementById('gys-agac-veri')?.textContent || '{}').kok;

  document.querySelectorAll<HTMLElement>('[data-gys-araclar]').forEach((kutu) => {
    let aktifBolumler = new Set<string>(JSON.parse(kutu.dataset.gysBolumler || '[]'));
    let aktifAd = kutu.dataset.gysAd || 'Adalet Bakanlığı 2025 PGM';
    let aktifYol = kutu.dataset.gysYol || aktifAd;
    let aktifId = kutu.dataset.gysDugumId || 'tumu';
    let genelKonu = kutu.dataset.gysGenel === 'true';

    const btnMevzuat = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="mevzuat"]');
    const btnSureler = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="sureler"]');
    const btnCezalar = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="cezalar"]');
    const btnKartAc = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="kartlar"]');
    const btnKartIndir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="kartlar-indir"]');
    const btnRastgele = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="sorular"]');
    const inputX = kutu.querySelector<HTMLInputElement>('[data-gys-rastgele-x]');
    const elKartKutu = kutu.querySelector<HTMLElement>('[data-gys-kart-kutu]');
    const elKartListe = kutu.querySelector<HTMLElement>('[data-gys-kart-liste]');
    const elSonucKutu = kutu.querySelector<HTMLElement>('[data-gys-belge-sonuc]');
    const elSonucBilgi = kutu.querySelector<HTMLElement>('[data-gys-belge-bilgi]');
    const btnYazdir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge-yazdir]');
    const btnIndir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge-indir]');
    const elOnizleme = kutu.querySelector<HTMLIFrameElement>('[data-gys-belge-onizleme]');
    const elHavuzSayi = kutu.querySelector<HTMLElement>('[data-gys-arac-havuz]');

    let sonHtml = '';
    let sonDosyaAd = '657-gys-belge.html';

    const suzgec = <T extends { bolumler: string[] }>(liste: T[]) =>
      aktifBolumler.size ? liste.filter((x) => x.bolumler.some((b) => aktifBolumler.has(b))) : liste;

    const kategoriSorulari = () =>
      aktifBolumler.size ? sorular.filter((s) => aktifBolumler.has(s.bolum)) : sorular;

    function baglam(): BelgeBaglam {
      return { kategoriAd: aktifAd, kategoriYol: aktifYol, tarih: bugunTarih() };
    }

    function kartlariCiz() {
      if (!elKartListe) return;
      const kartListe = suzgec(paket.kartlar || []);
      if (!kartListe.length) {
        elKartListe.innerHTML = '<p class="gys-ipucu">Bu kategori için kayıtlı hatırlatma kartı yok.</p>';
        return;
      }
      elKartListe.innerHTML = kartListe
        .map(
          (k) => `<article class="gys-hatirlatma-kart">
            <strong>${esc(k.baslik)}</strong>
            <div class="gys-hatirlatma-ipucu">${esc(k.ipucu)}</div>
            <p>${esc(k.acilim)}</p>
            <small>${esc(k.sinir)} · <em>${esc(k.kaynak)}</em></small>
          </article>`
        )
        .join('');
    }

    function belgeGoster(html: string, dosyaAd: string, bilgiMetni: string) {
      sonHtml = html;
      sonDosyaAd = dosyaAd;
      if (elSonucBilgi) elSonucBilgi.textContent = bilgiMetni;
      if (elOnizleme) elOnizleme.srcdoc = html;
      if (elSonucKutu) elSonucKutu.hidden = false;
    }

    function durumYenile() {
      if (btnMevzuat) btnMevzuat.hidden = genelKonu;
      if (elHavuzSayi) elHavuzSayi.textContent = `${kategoriSorulari().length} soru`;
      if (elKartKutu && !elKartKutu.hidden) kartlariCiz();
    }

    btnMevzuat?.addEventListener('click', () => {
      if (genelKonu) return;
      const liste = suzgec(paket.mevzuatlar || []);
      belgeGoster(
        mevzuatKitapcikHtml(liste, baglam()),
        `657-gys-mevzuat-${aktifId}.html`,
        `${aktifAd}: ${liste.length} sınav mevzuatı (A4 baskıya hazır)`
      );
    });

    btnSureler?.addEventListener('click', () => {
      const liste = suzgec(paket.sureler || []);
      belgeGoster(
        surelerTablosuHtml(liste, baglam()),
        `657-gys-sureler-${aktifId}.html`,
        `${aktifAd}: ${liste.length} süre kaydı`
      );
    });

    btnCezalar?.addEventListener('click', () => {
      const liste = suzgec(paket.cezalar || []);
      belgeGoster(
        cezalarTablosuHtml(liste, baglam()),
        `657-gys-cezalar-${aktifId}.html`,
        `${aktifAd}: ${liste.length} ceza / yaptırım kaydı`
      );
    });

    btnKartAc?.addEventListener('click', () => {
      if (!elKartKutu) return;
      const acik = !elKartKutu.hidden;
      elKartKutu.hidden = acik;
      btnKartAc.setAttribute('aria-expanded', String(!acik));
      if (!acik) kartlariCiz();
    });

    btnKartIndir?.addEventListener('click', () => {
      const liste = suzgec(paket.kartlar || []);
      belgeGoster(
        kartlarKitapcikHtml(liste, baglam()),
        `657-gys-hatirlatma-kartlari-${aktifId}.html`,
        `${aktifAd}: ${liste.length} hatırlatma kartı`
      );
    });

    btnRastgele?.addEventListener('click', () => {
      const istenen = Math.max(1, Math.min(200, Math.floor(Number(inputX?.value) || 20)));
      const havuz = kategoriSorulari();
      const sonuc = rastgeleSoruKitapcikHtml(havuz, istenen, baglam());
      const mesaj = sonuc.sinirUyarisi
        ? sonuc.sinirUyarisi
        : `${aktifAd}: ${sonuc.uretilenSayi} rastgele tekil soru + ayrı cevap anahtarı`;
      belgeGoster(sonuc.html, `657-gys-soru-pdf-${aktifId}-${sonuc.uretilenSayi}.html`, mesaj);
    });

    btnYazdir?.addEventListener('click', () => {
      if (!sonHtml) return;
      const w = window.open('', '_blank', 'width=960,height=800');
      if (!w) return;
      w.document.open();
      w.document.write(sonHtml);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 250);
    });

    btnIndir?.addEventListener('click', () => {
      if (sonHtml) htmlIndir(sonHtml, sonDosyaAd);
    });

    kutu.querySelector('[data-gys-belge-kapat]')?.addEventListener('click', () => {
      if (elSonucKutu) elSonucKutu.hidden = true;
    });

    // Ana uygulamadan gelen kategori/sınav durumu güncellemelerini dinle
    const appRoot = kutu.closest<HTMLElement>('[data-gys-app]');
    appRoot?.addEventListener('gys:durum-guncel', ((e: CustomEvent<{ dugumId?: string; sinavAcik?: boolean }>) => {
      const dId = e.detail?.dugumId;
      if (dId && agacKok) {
        const yol = dugumYolu(agacKok, dId);
        const hedef = yol.at(-1);
        if (hedef) {
          aktifId = hedef.id;
          aktifAd = hedef.ad;
          aktifYol = yol.filter((x) => x.id !== agacKok.id).map((x) => x.ad).join(' › ') || hedef.ad;
          aktifBolumler = dugumBolumleri(hedef);
          genelKonu = Boolean(hedef.genelKonu);
        }
      }
      // Aktif sınav çözülürken hatırlatma kartlarını ve yanıt ipuçlarını gizle
      if (typeof e.detail?.sinavAcik === 'boolean') {
        kutu.hidden = e.detail.sinavAcik;
        if (e.detail.sinavAcik && elKartKutu) elKartKutu.hidden = true;
      }
      durumYenile();
    }) as EventListener);

    durumYenile();
  });
}

kategoriAraclariniBagla();
