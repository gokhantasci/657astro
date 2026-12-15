import {
  cezalarTablosuHtml,
  denemeKitapcigiHtml,
  kartlarKitapcikHtml,
  mevzuatKitapcikHtml,
  KITAP_FONTLARI,
  maddeBasliklariniDuzelt,
  surelerTariheGore,
  surelerTablosuHtml,
  type BelgeBaglam,
  type CezaKaydi,
  type KartKaydi,
  type MevzuatKaydi,
  type SureKaydi,
} from '../lib/gys-belge-uretici';
import { karistir, kitapcikOlustur, resmiDenemeyeUygun, resmiDenemePlani, soruyuHazirla, type GysAgacDugum, type GysMevzuatKapsami, type GysSoru, type GysUnvan } from '../lib/gys-motor';

interface BelgeVeriPaketi {
  sureler: SureKaydi[];
  cezalar: CezaKaydi[];
  kartlar: KartKaydi[];
  mevzuatlar: MevzuatKaydi[];
  unvan?: GysUnvan;
  sinavSoruSayisi?: number;
  sinavSureDk?: number;
  denemeDugumu?: GysAgacDugum;
  /** Kitap kapağı: kategoriden çıkacak soru, genel sınav soru sayısı ve soru çözme adresi. */
  kapak?: { soruKotasi?: number; toplamSoru?: number; tamPuan?: number; testUrl?: string };
  dersler: { kanun: string; ad: string }[];
}

/** Soru çözme adresini QR koda çevirir (bwip-js yalnız kitap açılırken yüklenir; adres yoksa ya da üretilemezse kapakta barkod yer almaz). */
const qrOnbellek = new Map<string, string>();
async function qrSvgUret(adres?: string): Promise<string | undefined> {
  if (!adres) return undefined;
  const var_ = qrOnbellek.get(adres);
  if (var_) return var_;
  try {
    const bwipjs = (await import('@bwip-js/browser')).default;
    const svg = bwipjs.toSVG({ bcid: 'qrcode', text: adres, scale: 4, eclevel: 'M', paddingwidth: 2, paddingheight: 2 } as Parameters<typeof bwipjs.toSVG>[0]);
    qrOnbellek.set(adres, svg);
    return svg;
  } catch {
    return undefined;
  }
}

const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function htmlYazdir(html: string) {
  if (!html) return;
  const w = window.open('', '_blank', 'width=960,height=800');
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}

function bugunTarih(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function veriTabaniKoku(): string {
  return location.hostname === 'gys.657.com.tr' ? 'https://657.com.tr/dosyalar/' : '/dosyalar/';
}

const BILESIK_EKLER: Record<string, Array<{ kod: string; bolum: string }>> = {
  '4734': [{ kod: '4735', bolum: '4735:ihale-sozlesme' }],
  '4787-6284': [{ kod: '4787', bolum: '4787:aile-mahkemeleri' }],
  '7126-5188': [
    { kod: '7126', bolum: '7126:sivil-savunma' },
    { kod: 'onleme-arama-yon', bolum: 'adli:onleme-aramalari' },
  ],
  '7201': [{ kod: 'tebligat-yon', bolum: '7201:genel' }],
  '5176': [{ kod: '5176-kanun', bolum: 'ortak:etik' }],
  'adli-destek': [{ kod: 'adli-destek-yon', bolum: 'adli-destek:yonetmelik' }],
};

const mevzuatTamOnbellek = new Map<string, MevzuatKaydi>();
let havuzIndirme: Promise<GysSoru[]> | null = null;

async function mevzuatTamMetinGetir(kod: string): Promise<MevzuatKaydi | null> {
  if (mevzuatTamOnbellek.has(kod)) return mevzuatTamOnbellek.get(kod)!;
  try {
    const r = await fetch(`${veriTabaniKoku()}gys-mevzuat/${encodeURIComponent(kod)}.json`);
    if (!r.ok) return null;
    const veri = (await r.json()) as MevzuatKaydi;
    mevzuatTamOnbellek.set(kod, veri);
    return veri;
  } catch {
    return null;
  }
}

async function soruHavuzuGetir(): Promise<GysSoru[]> {
  if (!havuzIndirme) {
    havuzIndirme = fetch(`${veriTabaniKoku()}gys-sorular-havuz.json`)
      .then((r) => (r.ok ? (r.json() as Promise<GysSoru[]>) : []))
      .catch(() => []);
  }
  const sonuc = await havuzIndirme;
  if (!sonuc.length) havuzIndirme = null;
  return sonuc;
}

export function kategoriAraclariniBagla() {
  const veriEl = document.getElementById('gys-belge-veri');
  if (!veriEl) return;
  const paket: BelgeVeriPaketi = JSON.parse(veriEl.textContent || '{}');

  document.querySelectorAll<HTMLElement>('[data-gys-araclar]').forEach((kutu) => {
    const aktifBolumler = new Set<string>(JSON.parse(kutu.dataset.gysBolumler || '[]'));
    const aktifAd = kutu.dataset.gysAd || 'Adalet Bakanlığı 2025 PGM';
    const aktifYol = kutu.dataset.gysYol || aktifAd;
    const aktifId = kutu.dataset.gysDugumId || 'tumu';
    const soruKimlikleri = new Set<string>(JSON.parse(kutu.dataset.gysSoruKimlikleri || '[]'));
    const mevzuatKapsami: GysMevzuatKapsami[] | undefined = kutu.dataset.gysMevzuatKapsami
      ? JSON.parse(kutu.dataset.gysMevzuatKapsami)
      : undefined;

    const btnMevzuat = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="mevzuat"]');
    const btnSureler = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="sureler"]');
    const btnGuncelSureler = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="sureler-guncel"]');
    const btnCezalar = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="cezalar"]');
    const btnKartAc = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="kartlar"]');
    const btnKartIndir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="kartlar-indir"]');
    const btnDenemeAc = kutu.querySelector<HTMLButtonElement>('[data-gys-deneme-ac]');
    const denemeForm = kutu.querySelector<HTMLFormElement>('[data-gys-deneme-form]');
    const elKartKutu = kutu.querySelector<HTMLElement>('[data-gys-kart-kutu]');
    const elKartListe = kutu.querySelector<HTMLElement>('[data-gys-kart-liste]');
    const elDurum = kutu.querySelector<HTMLElement>('[data-gys-belge-durum]');
    const elSonucKutu = kutu.querySelector<HTMLElement>('[data-gys-belge-sonuc]');
    const elSonucBilgi = kutu.querySelector<HTMLElement>('[data-gys-belge-bilgi]');
    const btnYazdir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge-yazdir]');
    const btnIndir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge-indir]');
    const pdfAc = kutu.querySelector<HTMLAnchorElement>('[data-gys-belge-pdf-ac]');
    const elOnizleme = kutu.querySelector<HTMLIFrameElement>('[data-gys-belge-onizleme]');
    const elKitapAyar = kutu.querySelector<HTMLElement>('[data-gys-kitap-ayar]');
    const elBoyutEtiket = kutu.querySelector<HTMLElement>('[data-gys-boyut-etiket]');
    const btnBoyutAzalt = kutu.querySelector<HTMLButtonElement>('[data-gys-boyut-azalt]');
    const btnBoyutArtir = kutu.querySelector<HTMLButtonElement>('[data-gys-boyut-artir]');
    const btnBoyutSifirla = kutu.querySelector<HTMLButtonElement>('[data-gys-boyut-sifirla]');
    const elMevzuatSecKutu = kutu.querySelector<HTMLElement>('[data-gys-mevzuat-sec-kutu]');
    const elMevzuatSec = kutu.querySelector<HTMLElement>('[data-gys-mevzuat-sec]');
    let sonHtml = '';
    let sonDosyaAd = '657-gys-belge.html';
    let pdfAdres = '';
    let pdfBoyut: number | undefined;
    let kitapTamListe: MevzuatKaydi[] | null = null;
    let seciliKodlar = new Set<string>();
    let kitapBoyutPt = 9;
    const FONT_ANAHTAR = '657:gys:kitap-font';
    let kitapFont = KITAP_FONTLARI[0].id;
    try {
      const kayitli = localStorage.getItem(FONT_ANAHTAR);
      if (kayitli && KITAP_FONTLARI.some((f) => f.id === kayitli)) kitapFont = kayitli;
    } catch { /* gizli pencere */ }
    const elKitapFont = kutu.querySelector<HTMLSelectElement>('[data-gys-kitap-font]');
    if (elKitapFont) {
      elKitapFont.value = kitapFont;
      elKitapFont.addEventListener('change', () => {
        kitapFont = elKitapFont.value;
        try { localStorage.setItem(FONT_ANAHTAR, kitapFont); } catch { /* gizli pencere */ }
        kitapYenile();
      });
    }

    const kategoriSorulari = async () =>
      (await soruHavuzuGetir()).filter((s) => soruKimlikleri.has(s.id));

    function durumGoster(metin: string | null) {
      if (!elDurum) return;
      if (!metin) {
        elDurum.hidden = true;
        elDurum.textContent = '';
      } else {
        elDurum.hidden = false;
        elDurum.textContent = metin;
      }
    }

    function baglam(qrSvg?: string): BelgeBaglam {
      return {
        kategoriAd: aktifAd,
        kategoriYol: aktifYol,
        tarih: bugunTarih(),
        yaziBoyutuPt: kitapBoyutPt,
        yaziTipi: kitapFont,
        ek: { sureler: paket.sureler ?? [], cezalar: paket.cezalar ?? [], kartlar: paket.kartlar ?? [] },
        kapak: paket.kapak ? { ...paket.kapak, qrSvg } : undefined,
      };
    }

    async function kitapYenile() {
      if (!kitapTamListe) return;
      const qrSvg = await qrSvgUret(paket.kapak?.testUrl);
      if (!kitapTamListe) return;
      const suzulen = kitapTamListe.filter((x) => seciliKodlar.has(x.kod));
      const toplamMadde = suzulen.reduce((t, x) => t + (x.maddeler?.length ?? 0), 0);
      if (elBoyutEtiket) elBoyutEtiket.textContent = `${kitapBoyutPt} pt`;
      belgeGoster(
        mevzuatKitapcikHtml(suzulen, baglam(qrSvg)),
        `657-gys-mevzuat-${aktifId}.html`,
        `${aktifAd}: ${suzulen.length} mevzuat · ${toplamMadde.toLocaleString('tr-TR')} ${mevzuatKapsami ? 'kapsam içi madde' : 'madde tam metni'} · ${kitapBoyutPt} pt`,
        true
      );
    }

    function kitapSecimleriniCiz() {
      if (!elMevzuatSec || !elMevzuatSecKutu || !kitapTamListe) return;
      if (kitapTamListe.length <= 1) {
        elMevzuatSecKutu.hidden = true;
        elMevzuatSec.innerHTML = '';
        return;
      }
      elMevzuatSecKutu.hidden = false;
      elMevzuatSec.innerHTML = kitapTamListe
        .map((m) => `<label class="gys-kitap-cip"><input type="checkbox" value="${esc(m.kod)}" ${seciliKodlar.has(m.kod) ? 'checked' : ''} /><span>${esc(m.ad)}</span></label>`)
        .join('');
      elMevzuatSec.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          if (!cb.checked && seciliKodlar.size <= 1) {
            cb.checked = true;
            return;
          }
          if (cb.checked) seciliKodlar.add(cb.value);
          else seciliKodlar.delete(cb.value);
          kitapYenile();
        });
      });
    }

    function kartlariCiz() {
      if (!elKartListe) return;
      const kartListe = paket.kartlar;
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

    function belgeGoster(html: string, dosyaAd: string, bilgiMetni: string, kitapMi = false) {
      if (pdfAdres) URL.revokeObjectURL(pdfAdres);
      pdfAdres = '';
      if (pdfAc) {
        pdfAc.hidden = true;
        pdfAc.removeAttribute('href');
      }
      sonHtml = html;
      sonDosyaAd = dosyaAd;
      pdfBoyut = kitapMi ? kitapBoyutPt : undefined;
      if (!kitapMi) kitapTamListe = null;
      if (elKitapAyar) elKitapAyar.hidden = !kitapMi;
      if (elSonucBilgi) elSonucBilgi.textContent = bilgiMetni;
      if (elOnizleme) elOnizleme.srcdoc = html;
      if (elSonucKutu) {
        elSonucKutu.hidden = false;
        elSonucKutu.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    btnBoyutAzalt?.addEventListener('click', () => {
      kitapBoyutPt = Math.max(7.5, Math.round((kitapBoyutPt - 0.5) * 10) / 10);
      kitapYenile();
    });
    btnBoyutArtir?.addEventListener('click', () => {
      kitapBoyutPt = Math.min(13, Math.round((kitapBoyutPt + 0.5) * 10) / 10);
      kitapYenile();
    });
    btnBoyutSifirla?.addEventListener('click', () => {
      kitapBoyutPt = 9;
      kitapYenile();
    });

    btnMevzuat?.addEventListener('click', async () => {
      const liste = paket.mevzuatlar;
      if (!liste.length) {
        belgeGoster(mevzuatKitapcikHtml([], baglam()), `657-gys-mevzuat-${aktifId}.html`, `${aktifAd}: 0 mevzuat`);
        return;
      }

      const kodlar: string[] = [];
      const gorulenKod = new Set<string>();
      for (const m of liste) {
        if (!gorulenKod.has(m.kod)) {
          gorulenKod.add(m.kod);
          kodlar.push(m.kod);
        }
        for (const ek of mevzuatKapsami ? [] : BILESIK_EKLER[m.kod] || []) {
          if ((aktifBolumler.size === 0 || aktifBolumler.has(ek.bolum) || m.kod === '7201') && !gorulenKod.has(ek.kod)) {
            gorulenKod.add(ek.kod);
            kodlar.push(ek.kod);
          }
        }
      }

      btnMevzuat.disabled = true;
      durumGoster(`Resmî mevzuat tam metinleri yükleniyor (0/${kodlar.length})…`);
      let yuklenen = 0;
      const tamHarita = new Map<string, MevzuatKaydi>();
      await Promise.all(
        kodlar.map(async (kod) => {
          const t = await mevzuatTamMetinGetir(kod);
          yuklenen += 1;
          durumGoster(`Resmî mevzuat tam metinleri yükleniyor (${yuklenen}/${kodlar.length})…`);
          if (t) tamHarita.set(kod, t);
        })
      );

      // uyap-hukuk-ceza ve adli-yazi aynı yönetmelik (23615) ise tekilleştir
      const gorulenUrl = new Set<string>();
      const tamListe: MevzuatKaydi[] = [];
      for (const kod of kodlar) {
        const taban = liste.find((x) => x.kod === kod);
        const tam = tamHarita.get(kod);
        const araliklar = mevzuatKapsami?.find((k) => k.kod === kod)?.maddeAraliklari;
        // Başlık satırları kapsam süzmesinden önce doğru maddeye taşınır.
        const duzenliMaddeler = tam?.maddeler ? maddeBasliklariniDuzelt(tam.maddeler) : undefined;
        const maddeler = araliklar
          ? duzenliMaddeler?.filter((madde) => {
              const eslesme = /^\s*(\d+)(?:\/[A-Z])?\s*$/i.exec(madde.no);
              return eslesme && araliklar.some(([ilk, son]) => Number(eslesme[1]) >= ilk && Number(eslesme[1]) <= son);
            })
          : duzenliMaddeler;
        const kayit: MevzuatKaydi = tam
          ? {
              kod: tam.kod,
              ad: taban?.ad || tam.ad,
              grup: taban?.grup || tam.grup,
              bolumler: taban?.bolumler || tam.bolumler,
              surum: taban?.surum || tam.surum,
              url: tam.mevzuatUrl || taban?.url || '',
              mevzuatUrl: tam.mevzuatUrl || taban?.url,
              maddeSayisi: maddeler?.length ?? tam.maddeSayisi,
              maddeler,
            }
          : taban!;
        if (!kayit) continue;
        const tekilAnahtar = kayit.mevzuatUrl || kayit.url || kayit.kod;
        if (gorulenUrl.has(tekilAnahtar)) continue;
        gorulenUrl.add(tekilAnahtar);
        tamListe.push(kayit);
      }

      kitapTamListe = tamListe;
      seciliKodlar = new Set(tamListe.map((x) => x.kod));
      kitapSecimleriniCiz();
      kitapYenile();
      durumGoster(null);
      btnMevzuat.disabled = false;
    });

    function surelerBelgesiniGoster(guncel: boolean) {
      const mevzuatTarihi = guncel ? bugunTarih() : undefined;
      const liste = surelerTariheGore(paket.sureler, mevzuatTarihi);
      const baglamVerisi = baglam();
      if (mevzuatTarihi) {
        baglamVerisi.mevzuatTarihi = mevzuatTarihi;
        baglamVerisi.surumNotu = `${mevzuatTarihi.split('-').reverse().join('.')} itibarıyla güncel süreler`;
      }
      belgeGoster(
        surelerTablosuHtml(liste, baglamVerisi),
        `657-gys-sureler${guncel ? '-guncel' : ''}-${aktifId}.html`,
        `${aktifAd}: ${liste.length} süre kaydı`
      );
    }
    btnSureler?.addEventListener('click', () => surelerBelgesiniGoster(false));
    btnGuncelSureler?.addEventListener('click', () => surelerBelgesiniGoster(true));

    btnCezalar?.addEventListener('click', () => {
      const liste = paket.cezalar;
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
      const liste = paket.kartlar;
      belgeGoster(
        kartlarKitapcikHtml(liste, baglam()),
        `657-gys-hatirlatma-kartlari-${aktifId}.html`,
        `${aktifAd}: ${liste.length} hatırlatma kartı`
      );
    });

    // Deneme kitapçığı: önce soru sayısı sorulur; resmî ağırlığı olan sınavlarda dağılım ağırlıklara göre yapılır.
    btnDenemeAc?.addEventListener('click', () => {
      if (!denemeForm) return;
      const ac = denemeForm.hidden;
      denemeForm.hidden = !ac;
      btnDenemeAc.setAttribute('aria-expanded', String(ac));
      if (ac) denemeForm.querySelector<HTMLInputElement>('input:checked')?.focus();
    });
    denemeForm?.querySelector('[data-gys-deneme-vazgec]')?.addEventListener('click', () => {
      denemeForm.hidden = true;
      btnDenemeAc?.setAttribute('aria-expanded', 'false');
      btnDenemeAc?.focus();
    });
    denemeForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const gonder = denemeForm.querySelector<HTMLButtonElement>('button[type="submit"]')!;
      if (gonder.disabled) return;
      const ozelAdet = denemeForm.querySelector<HTMLInputElement>('[name="kitapcik-adet"]')?.valueAsNumber;
      const istenen = ozelAdet || Number(denemeForm.querySelector<HTMLInputElement>('input:checked')?.value) || 20;
      gonder.disabled = true;
      durumGoster('Soru havuzu yükleniyor…');
      const kategoriHavuzu = await kategoriSorulari();
      const havuz = [...new Map(kategoriHavuzu.filter((s) => !s.pasif && resmiDenemeyeUygun(s)).map((s) => [s.id, s])).values()];
      gonder.disabled = false;
      if (!havuz.length) {
        durumGoster(kategoriHavuzu.length ? 'Bu kitapçığın sınav planına uygun soru havuzu boş.' : 'Bu kategorinin soru havuzu yüklenemedi. Bağlantını kontrol edip yeniden dene.');
        return;
      }
      const adet = Math.min(istenen, havuz.length);
      const unvan = paket.unvan;
      const plan = paket.denemeDugumu && istenen === paket.sinavSoruSayisi
        ? resmiDenemePlani(paket.denemeDugumu, havuz, Math.random)
        : undefined;
      const sorular = plan?.tam
        ? plan.sorular.map((s) => soruyuHazirla(s, 'klasik'))
        : unvan
          ? kitapcikOlustur({ ...unvan, bolumler: [...new Set(havuz.map((s) => s.bolum))] }, havuz, { mod: 'klasik', toplamSoru: adet, agirlikli: true })
          : karistir(havuz).slice(0, adet).map((s) => soruyuHazirla(s, 'klasik'));
      const sureDk = paket.sinavSureDk && plan?.tam
        ? paket.sinavSureDk
        : Math.max(5, Math.ceil(sorular.length * 1.25));
      const bilgi = [
        !plan?.tam && 'Konu pratiği. Soru dağılımı ilan kotasından farklı olabilir.',
        istenen > havuz.length && `Havuz sınırı. İstenen ${istenen} sorudan ${sorular.length} benzersiz soru hazırlandı.`,
      ].filter(Boolean).join(' ');
      const html = denemeKitapcigiHtml(sorular, {
        baslik: aktifAd,
        yol: aktifYol,
        tarih: bugunTarih(),
        sureDk,
        dersler: paket.dersler,
        qrSvg: await qrSvgUret(paket.kapak?.testUrl),
        testUrl: paket.kapak?.testUrl,
        bilgi,
      });
      denemeForm.hidden = true;
      btnDenemeAc?.setAttribute('aria-expanded', 'false');
      durumGoster(null);
      belgeGoster(
        html,
        `657-gys-deneme-kitapcigi-${aktifId}-${sorular.length}.html`,
        `${aktifAd}: ${sorular.length} soruluk deneme kitapçığı · ${sureDk} dakika${bilgi ? `. ${bilgi}` : ''}`
      );
    });

    btnYazdir?.addEventListener('click', () => htmlYazdir(sonHtml));

    btnIndir?.addEventListener('click', async () => {
      if (!sonHtml || btnIndir.disabled) return;
      const html = sonHtml;
      const dosya = sonDosyaAd.replace(/\.html$/, '.pdf');
      btnIndir.disabled = true;
      durumGoster('PDF hazırlanıyor…');
      try {
        if (!pdfAdres) {
          const { gysPdfOlustur } = await import('../lib/gys-belge-pdf');
          const blob = await gysPdfOlustur(html, bugunTarih(), pdfBoyut);
          if (html !== sonHtml) return;
          pdfAdres = URL.createObjectURL(blob);
        }
        if (pdfAc) {
          pdfAc.href = pdfAdres;
          pdfAc.hidden = false;
        }
        const indir = document.createElement('a');
        indir.href = pdfAdres;
        indir.download = dosya;
        indir.click();
        durumGoster('PDF hazır. Dosyayı açma bağlantısını da kullanabilirsiniz.');
      } catch {
        durumGoster('PDF hazırlanamadı. Yeniden deneyebilir veya yazdırma seçeneğini kullanabilirsiniz.');
      } finally {
        btnIndir.disabled = false;
      }
    });


    // Modal: sayfadaki "Kaynakları aç" düğmesi açar; Esc, × ve arka plana tıklama kapatır.
    const modal = kutu as HTMLDialogElement;
    const acDugme = modal.closest('[data-gys-kategori-belgeleri]')?.querySelector<HTMLButtonElement>('[data-gys-kaynak-ac]');
    acDugme?.addEventListener('click', () => {
      modal.showModal();
      document.documentElement.classList.add('gys-modal-acik');
    });
    modal.querySelector('[data-gys-kaynak-kapat]')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    modal.addEventListener('close', () => {
      document.documentElement.classList.remove('gys-modal-acik');
      acDugme?.focus();
    });
  });
}

kategoriAraclariniBagla();
