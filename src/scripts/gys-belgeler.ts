import {
  calismaKitabiHtml,
  calismaNotlariHtml,
  cezalarTablosuHtml,
  kartlarKitapcikHtml,
  mevzuatKitapcikHtml,
  rastgeleSoruKitapcikHtml,
  surelerTablosuHtml,
  type BelgeBaglam,
  type CezaKaydi,
  type KartKaydi,
  type KitapcikKaydi,
  type MevzuatKaydi,
  type SureKaydi,
} from '../lib/gys-belge-uretici';
import { dugumBolumleri, dugumYolu, type GysAgacDugum, type GysSoru } from '../lib/gys-motor';
import { kartDestesiKur } from './gys-kart-destesi';

interface BelgeVeriPaketi {
  sureler: SureKaydi[];
  cezalar: CezaKaydi[];
  kartlar: KartKaydi[];
  mevzuatlar: MevzuatKaydi[];
  kitapciklar?: KitapcikKaydi[];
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

async function soruHavuzuGetir(inlineSorular: GysSoru[]): Promise<GysSoru[]> {
  if (inlineSorular.length > 0) return inlineSorular;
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

  const inlineSorular: GysSoru[] =
    paket.sorular ?? JSON.parse(document.getElementById('gys-sorular-veri')?.textContent || '[]');
  const agacKok: GysAgacDugum | undefined =
    paket.agacKok ?? JSON.parse(document.getElementById('gys-agac-veri')?.textContent || '{}').kok;

  document.querySelectorAll<HTMLElement>('[data-gys-araclar]').forEach((kutu) => {
    let aktifBolumler = new Set<string>(JSON.parse(kutu.dataset.gysBolumler || '[]'));
    let aktifAd = kutu.dataset.gysAd || 'Adalet Bakanlığı 2025 PGM';
    let aktifYol = kutu.dataset.gysYol || aktifAd;
    let aktifId = kutu.dataset.gysDugumId || 'tumu';
    let genelKonu = kutu.dataset.gysGenel === 'true';

    const btnKitap = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="calisma-kitabi"]');
    const btnNotlar = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="calisma-notlari"]');
    const btnMevzuat = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="mevzuat"]');
    const btnSureler = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="sureler"]');
    const btnCezalar = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="cezalar"]');
    const btnKartAc = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="kartlar"]');
    const btnKartIndir = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="kartlar-indir"]');
    const btnRastgele = kutu.querySelector<HTMLButtonElement>('[data-gys-belge="sorular"]');
    const inputX = kutu.querySelector<HTMLInputElement>('[data-gys-rastgele-x]');
    const elKartKutu = kutu.querySelector<HTMLElement>('[data-gys-kart-kutu]');
    const elKartListe = kutu.querySelector<HTMLElement>('[data-gys-kart-liste]');
    const elKartDeste = kutu.querySelector<HTMLElement>('[data-gys-kart-deste]');
    const btnKartDesteAc = kutu.querySelector<HTMLButtonElement>('[data-gys-kart-deste-ac]');
    let aktifKartDeste: { yokEt: () => void } | null = null;
    const elDurum = kutu.querySelector<HTMLElement>('[data-gys-belge-durum]');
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

    const kategoriSorulari = (kaynak: GysSoru[]) =>
      aktifBolumler.size ? kaynak.filter((s) => aktifBolumler.has(s.bolum)) : kaynak;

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

    btnKartDesteAc?.addEventListener('click', () => {
      if (!elKartDeste) return;
      const acik = !elKartDeste.hidden;
      if (acik) {
        aktifKartDeste?.yokEt();
        aktifKartDeste = null;
        elKartDeste.hidden = true;
        btnKartDesteAc.setAttribute('aria-pressed', 'false');
        btnKartDesteAc.textContent = '🃏 Kart Destesi (Sağa/Sola At)';
        return;
      }
      const kartListe = suzgec(paket.kartlar || []);
      if (!kartListe.length) return;
      aktifKartDeste?.yokEt();
      elKartDeste.hidden = false;
      btnKartDesteAc.setAttribute('aria-pressed', 'true');
      btnKartDesteAc.textContent = '✕ Desteyi Kapat';
      aktifKartDeste = kartDestesiKur({
        kapsayici: elKartDeste,
        baslik: `${aktifAd} — Hatırlatma Kart Destesi`,
        kartlar: kartListe.map((k, i) => ({
          id: `hk:${aktifId}:${i}:${k.baslik.slice(0, 24)}`,
          etiket: k.sinir || 'Hatırlatma Şifresi',
          on: `${k.baslik}\n\n${k.ipucu}`,
          arka: k.acilim,
          dayanak: k.kaynak,
        })),
        onKapat: () => {
          aktifKartDeste?.yokEt();
          aktifKartDeste = null;
          elKartDeste.hidden = true;
          btnKartDesteAc.setAttribute('aria-pressed', 'false');
          btnKartDesteAc.textContent = '🃏 Kart Destesi (Sağa/Sola At)';
        },
      });
    });

    function belgeGoster(html: string, dosyaAd: string, bilgiMetni: string) {
      sonHtml = html;
      sonDosyaAd = dosyaAd;
      if (elSonucBilgi) elSonucBilgi.textContent = bilgiMetni;
      if (elOnizleme) elOnizleme.srcdoc = html;
      if (elSonucKutu) elSonucKutu.hidden = false;
    }

    function durumYenile() {
      if (btnMevzuat) btnMevzuat.hidden = genelKonu;
      if (elHavuzSayi) {
        const sayi = inlineSorular.length
          ? kategoriSorulari(inlineSorular).length
          : Number(kutu.dataset.gysHavuzSayi || 0);
        elHavuzSayi.textContent = `${sayi.toLocaleString('tr-TR')} soru`;
      }
      if (elKartKutu && !elKartKutu.hidden) kartlariCiz();
    }

    btnMevzuat?.addEventListener('click', async () => {
      if (genelKonu) return;
      const liste = suzgec(paket.mevzuatlar || []);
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
        for (const ek of BILESIK_EKLER[m.kod] || []) {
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
        const kayit: MevzuatKaydi = tam
          ? {
              kod: tam.kod,
              ad: taban?.ad || tam.ad,
              grup: taban?.grup || tam.grup,
              bolumler: taban?.bolumler || tam.bolumler,
              surum: taban?.surum || tam.surum,
              url: tam.mevzuatUrl || taban?.url || '',
              mevzuatUrl: tam.mevzuatUrl || taban?.url,
              maddeSayisi: tam.maddeSayisi,
              maddeler: tam.maddeler,
            }
          : taban!;
        if (!kayit) continue;
        const tekilAnahtar = kayit.mevzuatUrl || kayit.url || kayit.kod;
        if (gorulenUrl.has(tekilAnahtar)) continue;
        gorulenUrl.add(tekilAnahtar);
        tamListe.push(kayit);
      }

      const toplamMadde = tamListe.reduce((t, x) => t + (x.maddeler?.length ?? 0), 0);
      belgeGoster(
        mevzuatKitapcikHtml(tamListe, baglam()),
        `657-gys-mevzuat-${aktifId}.html`,
        `${aktifAd}: ${tamListe.length} mevzuat · ${toplamMadde.toLocaleString('tr-TR')} madde tam metni (A4 baskıya hazır)`
      );
      durumGoster(null);
      btnMevzuat.disabled = false;
    });

    function kitapcikSuz(): KitapcikKaydi[] {
      const tum = paket.kitapciklar || [];
      if (!aktifBolumler.size) return tum;
      const kanunlar = new Set([...aktifBolumler].map((b) => b.split(':')[0]));
      const eslesen = tum.filter((k) => kanunlar.has(k.kanun));
      return eslesen.length ? eslesen : tum;
    }

    btnKitap?.addEventListener('click', () => {
      const kListe = kitapcikSuz();
      const kartListe = suzgec(paket.kartlar || []);
      const sureListe = suzgec(paket.sureler || []);
      belgeGoster(
        calismaKitabiHtml(kListe, kartListe, sureListe, baglam()),
        `657-gys-calisma-kitabi-${aktifId}.html`,
        `${aktifAd}: ${kListe.length} ders özeti · ${kartListe.length} kart · ${sureListe.length} süre (A4 Çalışma Kitabı)`
      );
    });

    btnNotlar?.addEventListener('click', () => {
      const kListe = kitapcikSuz();
      const kartListe = suzgec(paket.kartlar || []);
      belgeGoster(
        calismaNotlariHtml(kListe, kartListe, baglam()),
        `657-gys-calisma-notlari-${aktifId}.html`,
        `${aktifAd}: ${kListe.length} ders · ${kartListe.length} hafıza kodu (A4 Kısa Çalışma Notları)`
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

    btnRastgele?.addEventListener('click', async () => {
      const istenen = Math.max(1, Math.min(500, Math.floor(Number(inputX?.value) || 20)));
      btnRastgele.disabled = true;
      durumGoster(inlineSorular.length ? null : 'Soru havuzu yükleniyor…');
      const tumSorular = await soruHavuzuGetir(inlineSorular);
      const havuz = kategoriSorulari(tumSorular);
      const sonuc = rastgeleSoruKitapcikHtml(havuz, istenen, baglam());
      const mesaj = sonuc.sinirUyarisi
        ? sonuc.sinirUyarisi
        : `${aktifAd}: ${sonuc.uretilenSayi} rastgele tekil soru + ayrı cevap anahtarı`;
      belgeGoster(sonuc.html, `657-gys-soru-pdf-${aktifId}-${sonuc.uretilenSayi}.html`, mesaj);
      durumGoster(null);
      btnRastgele.disabled = false;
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
