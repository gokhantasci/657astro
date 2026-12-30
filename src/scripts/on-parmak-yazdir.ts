import { tekrarYazisi } from '../lib/onparmak-tekrar';

interface MetinOge {
  ad: string;
  k: number;
  t: number;
}
interface MetinGrup {
  id: string;
  baslik: string;
  ogeler: MetinOge[];
}
interface VeriPaketi {
  gruplar: MetinGrup[];
  metinler: string[];
}
interface YazdirTercih {
  punto: number;
  satir: string;
  font: 'sans' | 'serif' | 'mono';
  imla: 'ozgun' | 'imlasiz';
  baslikGoster: boolean;
}

const DEPO_KEY = '657:onparmak:metin-yazdir:v1';
const MIN_PUNTO = 9;
const MAX_PUNTO = 24;
const VARSAYILAN_PUNTO = 13;

const root = document.querySelector<HTMLElement>('[data-my-root]');
if (root) {
  document.body.classList.add('my-baski-sayfasi');

  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const elDurum = q('[data-my-durum]');
  const elModBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-my-mod]')];
  const elArsivAlan = q('[data-my-arsiv-alan]');
  const elOzelAlan = q('[data-my-ozel-alan]');
  const elGrup = q<HTMLSelectElement>('[data-my-grup]');
  const elAra = q<HTMLInputElement>('[data-my-ara]');
  const elMetin = q<HTMLSelectElement>('[data-my-metin]');
  const elOnceki = q<HTMLButtonElement>('[data-my-onceki]');
  const elSonraki = q<HTMLButtonElement>('[data-my-sonraki]');
  const elRastgele = q<HTMLButtonElement>('[data-my-rastgele]');
  const elRastgeleTumu = q<HTMLButtonElement>('[data-my-rastgele-tumu]');
  const elYazdir = q<HTMLButtonElement>('[data-my-yazdir]');
  const elPaylas = q<HTMLButtonElement>('[data-my-paylas]');
  elPaylas.addEventListener('click', async () => {
    const url = location.href;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: document.title, url });
      await navigator.clipboard.writeText(url);
      elDurum.textContent = 'Metin bağlantısı kopyalandı.';
    } catch (e) {
      if ((e as Error).name !== 'AbortError') elDurum.textContent = `Bağlantı: ${url}`;
    }
  });
  const elOzelBaslik = q<HTMLInputElement>('[data-my-ozel-baslik]');
  const elOzelMetin = q<HTMLTextAreaElement>('[data-my-ozel-metin]');

  const elPuntoAzalt = q<HTMLButtonElement>('[data-my-punto-azalt]');
  const elPuntoArtir = q<HTMLButtonElement>('[data-my-punto-artir]');
  const elPuntoSifirla = q<HTMLButtonElement>('[data-my-punto-sifirla]');
  const elPuntoSlider = q<HTMLInputElement>('[data-my-punto-slider]');
  const elPuntoDeger = q('[data-my-punto-deger]');
  const elSatir = q<HTMLSelectElement>('[data-my-satir]');
  const elFont = q<HTMLSelectElement>('[data-my-font]');
  const elImla = q<HTMLSelectElement>('[data-my-imla]');
  const elBaslikGoster = q<HTMLInputElement>('[data-my-baslik-goster]');

  const elKagitMeta = q('[data-my-kagit-meta]');
  const elKagitBaslik = q('[data-my-kagit-baslik]');
  const elKagitSayac = q('[data-my-kagit-sayac]');
  const elKagitGovde = q('[data-my-kagit-govde]');
  const elKagitAlt = q('[data-my-kagit-alt-bilgi]');

  let veri: VeriPaketi | null = null;
  let kucukMetinler: string[] = [];
  let aktifMod: 'arsiv' | 'ozel' = 'arsiv';
  let aktifListe: { grupId: string; grupAd: string; idx: number; etiket: string; metinIdx: number; k: number }[] = [];
  let aktifSecimAnahtar = '';

  const ilkBaslik = document.title;

  function tercihOku(): YazdirTercih {
    try {
      const ham = localStorage.getItem(DEPO_KEY);
      if (ham) {
        const p = JSON.parse(ham) as Partial<YazdirTercih>;
        const punto = Number.isFinite(p.punto)
          ? Math.min(MAX_PUNTO, Math.max(MIN_PUNTO, Math.round(Number(p.punto))))
          : VARSAYILAN_PUNTO;
        const satir = p.satir === '1.45' || p.satir === '2' ? p.satir : '1.7';
        const font = p.font === 'serif' || p.font === 'mono' ? p.font : 'sans';
        const imla = p.imla === 'imlasiz' ? 'imlasiz' : 'ozgun';
        const baslikGoster = p.baslikGoster !== false;
        return { punto, satir, font, imla, baslikGoster };
      }
    } catch {
      /* yoksay */
    }
    return { punto: VARSAYILAN_PUNTO, satir: '1.7', font: 'sans', imla: 'ozgun', baslikGoster: true };
  }

  let tercih = tercihOku();

  function tercihKaydet() {
    try {
      localStorage.setItem(DEPO_KEY, JSON.stringify(tercih));
    } catch {
      /* yoksay */
    }
  }

  function guvenliSec(uzunluk: number): number {
    if (uzunluk <= 1) return 0;
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      const a = new Uint32Array(1);
      globalThis.crypto.getRandomValues(a);
      return a[0] % uzunluk;
    }
    return Math.floor(Math.random() * uzunluk);
  }

  function imlasizYap(metin: string): string {
    return metin
      .toLocaleLowerCase('tr-TR')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .trim();
  }

  function onizleme(ham: string): string {
    const t = ham.replace(/\s+/g, ' ').trim().split(' ').slice(0, 5).join(' ');
    return t.length > 42 ? `${t.slice(0, 41).trimEnd()}…` : `${t}…`;
  }

  function bicimUygula() {
    elPuntoSlider.value = String(tercih.punto);
    elPuntoDeger.textContent = `${tercih.punto} pt`;
    elPuntoAzalt.disabled = tercih.punto <= MIN_PUNTO;
    elPuntoArtir.disabled = tercih.punto >= MAX_PUNTO;

    elKagitGovde.style.fontSize = `${tercih.punto}pt`;
    elKagitGovde.style.lineHeight = tercih.satir;
    elKagitGovde.classList.toggle('is-serif', tercih.font === 'serif');
    elKagitGovde.classList.toggle('is-mono', tercih.font === 'mono');
    elKagitMeta.hidden = !tercih.baslikGoster;
  }

  function puntoAyarla(yeni: number) {
    tercih.punto = Math.min(MAX_PUNTO, Math.max(MIN_PUNTO, Math.round(yeni)));
    tercihKaydet();
    bicimUygula();
  }

  function kagitCiz() {
    let baslik = '';
    let altBaslik = '';
    let ham = '';
    let tekrar = '';

    if (aktifMod === 'ozel') {
      baslik = elOzelBaslik.value.trim() || 'Özel Çalışma Metni';
      ham = elOzelMetin.value.trim();
      altBaslik = 'Özel Metin';
    } else {
      const secili = aktifListe.find((x) => `${x.grupId}::${x.idx}` === elMetin.value) ?? aktifListe[0];
      if (secili && veri) {
        aktifSecimAnahtar = `${secili.grupId}::${secili.idx}`;
        baslik = `${secili.grupAd} — ${secili.idx + 1}. Metin`;
        altBaslik = secili.grupAd;
        tekrar = tekrarYazisi(secili.grupId, secili.idx + 1);
        ham = veri.metinler[secili.metinIdx] ?? '';
        // Adres çubuğu seçili metnin bağlantısıdır; kendi metni adrese hiç yazılmaz.
        history.replaceState(history.state, '', `?grup=${encodeURIComponent(secili.grupId)}&metin=${secili.idx + 1}`);
      }
    }
    elPaylas.hidden = aktifMod !== 'arsiv';

    const islenen = tercih.imla === 'imlasiz' ? imlasizYap(ham) : ham.trim();
    const kelimeler = islenen ? islenen.split(/\s+/).filter(Boolean).length : 0;
    const karakterler = islenen.length;

    const elTekrar = document.querySelector<HTMLElement>('[data-my-tekrar]');
    if (elTekrar) {
      elTekrar.textContent = tekrar && `Bu metin ${tekrar}.`;
      elTekrar.hidden = !tekrar;
    }
    elKagitBaslik.textContent = baslik || 'Çalışma Metni';
    elKagitSayac.textContent = islenen
      ? `${kelimeler.toLocaleString('tr-TR')} kelime · ${karakterler.toLocaleString('tr-TR')} karakter · ${tercih.punto} pt`
      : 'Henüz metin girilmedi';
    elKagitGovde.textContent = islenen || 'Yazdırmak için yukarıdan arşiv metni seçebilir, rastgele metin getirebilir veya kendi metninizi yazabilirsiniz.';
    elKagitAlt.textContent = `${altBaslik || 'On Parmak'} · ${kelimeler.toLocaleString('tr-TR')} kelime · ${tercih.punto} pt`;
    document.title = baslik ? `${baslik} | Yazdır | onparmak.657.com.tr` : ilkBaslik;
  }

  function listeDoldur(koruAnahtar?: string) {
    if (!veri) return;
    const grupId = elGrup.value;
    const kelimeler = elAra.value.trim().toLocaleLowerCase('tr-TR').split(/\s+/).filter(Boolean);
    const hedefGruplar = grupId === 'tumu' ? veri.gruplar : veri.gruplar.filter((g) => g.id === grupId);

    const sonuc: typeof aktifListe = [];
    for (const g of hedefGruplar) {
      g.ogeler.forEach((o, i) => {
        const ham = veri!.metinler[o.t] ?? '';
        const hamKucuk = kucukMetinler[o.t] ?? ham.toLocaleLowerCase('tr-TR');
        const bas = /^Metin\s+\d+$/i.test(o.ad.trim()) ? `${i + 1} - ${onizleme(ham)}` : `${i + 1} - ${o.ad}`;
        const etiket = grupId === 'tumu' ? `${g.baslik} · ${bas} (${o.k} kel.)` : `${bas} (${o.k} kel.)`;
        const aramaMetni = `${g.baslik} ${bas}`.toLocaleLowerCase('tr-TR');
        if (!kelimeler.length || kelimeler.every((w) => aramaMetni.includes(w) || hamKucuk.includes(w))) {
          sonuc.push({ grupId: g.id, grupAd: g.baslik, idx: i, etiket, metinIdx: o.t, k: o.k });
        }
      });
    }

    aktifListe = sonuc;
    elMetin.innerHTML = sonuc.length
      ? sonuc.map((x) => `<option value="${x.grupId}::${x.idx}">${x.etiket.replace(/[<>&"]/g, '')}</option>`).join('')
      : '<option value="">Eşleşen metin bulunamadı</option>';

    if (sonuc.length) {
      const aranan = koruAnahtar || aktifSecimAnahtar;
      if (aranan && sonuc.some((x) => `${x.grupId}::${x.idx}` === aranan)) {
        elMetin.value = aranan;
      } else {
        elMetin.value = `${sonuc[0].grupId}::${sonuc[0].idx}`;
      }
    }

    const sira = sonuc.findIndex((x) => `${x.grupId}::${x.idx}` === elMetin.value);
    elOnceki.disabled = sonuc.length <= 1 || sira <= 0;
    elSonraki.disabled = sonuc.length <= 1 || sira >= sonuc.length - 1;
    elDurum.textContent = `${sonuc.length.toLocaleString('tr-TR')} metin hazır`;
    kagitCiz();
  }

  function adimGit(yon: -1 | 1) {
    if (!aktifListe.length) return;
    const sira = aktifListe.findIndex((x) => `${x.grupId}::${x.idx}` === elMetin.value);
    const yeni = Math.min(aktifListe.length - 1, Math.max(0, (sira < 0 ? 0 : sira) + yon));
    const oge = aktifListe[yeni];
    if (!oge) return;
    elMetin.value = `${oge.grupId}::${oge.idx}`;
    elOnceki.disabled = yeni <= 0;
    elSonraki.disabled = yeni >= aktifListe.length - 1;
    kagitCiz();
  }

  function modAyarla(mod: 'arsiv' | 'ozel') {
    aktifMod = mod;
    elModBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.myMod === mod)));
    elArsivAlan.hidden = mod !== 'arsiv';
    elOzelAlan.hidden = mod !== 'ozel';
    elRastgele.hidden = mod !== 'arsiv';
    kagitCiz();
  }

  function rastgeleGetir(tumArsiv: boolean) {
    if (!veri) return;
    if (aktifMod !== 'arsiv') modAyarla('arsiv');
    if (tumArsiv && elGrup.value !== 'tumu') {
      elGrup.value = 'tumu';
      elAra.value = '';
      listeDoldur();
    } else if (!aktifListe.length) {
      elAra.value = '';
      listeDoldur();
    }
    if (!aktifListe.length) return;

    const adaylar = aktifListe.filter((x) => `${x.grupId}::${x.idx}` !== aktifSecimAnahtar);
    const havuz = adaylar.length ? adaylar : aktifListe;
    const secilen = havuz[guvenliSec(havuz.length)];
    elMetin.value = `${secilen.grupId}::${secilen.idx}`;
    const sira = aktifListe.findIndex((x) => `${x.grupId}::${x.idx}` === elMetin.value);
    elOnceki.disabled = sira <= 0;
    elSonraki.disabled = sira >= aktifListe.length - 1;
    kagitCiz();
  }

  // Tercihleri kontrollere yansıt
  elSatir.value = tercih.satir;
  elFont.value = tercih.font;
  elImla.value = tercih.imla;
  elBaslikGoster.checked = tercih.baslikGoster;
  bicimUygula();

  elModBtns.forEach((b) =>
    b.addEventListener('click', () => {
      modAyarla(b.dataset.myMod === 'ozel' ? 'ozel' : 'arsiv');
    })
  );
  elGrup.addEventListener('change', () => {
    aktifSecimAnahtar = '';
    listeDoldur();
  });
  elAra.addEventListener('input', () => listeDoldur());
  elMetin.addEventListener('change', () => {
    const sira = aktifListe.findIndex((x) => `${x.grupId}::${x.idx}` === elMetin.value);
    elOnceki.disabled = sira <= 0;
    elSonraki.disabled = sira >= aktifListe.length - 1;
    kagitCiz();
  });
  elOnceki.addEventListener('click', () => adimGit(-1));
  elSonraki.addEventListener('click', () => adimGit(1));
  elRastgele.addEventListener('click', () => rastgeleGetir(false));
  elRastgeleTumu.addEventListener('click', () => rastgeleGetir(true));
  elYazdir.addEventListener('click', () => window.print());

  elOzelBaslik.addEventListener('input', kagitCiz);
  elOzelMetin.addEventListener('input', kagitCiz);

  elPuntoAzalt.addEventListener('click', () => puntoAyarla(tercih.punto - 1));
  elPuntoArtir.addEventListener('click', () => puntoAyarla(tercih.punto + 1));
  elPuntoSifirla.addEventListener('click', () => puntoAyarla(VARSAYILAN_PUNTO));
  elPuntoSlider.addEventListener('input', () => puntoAyarla(Number(elPuntoSlider.value)));

  elSatir.addEventListener('change', () => {
    tercih.satir = elSatir.value;
    tercihKaydet();
    bicimUygula();
  });
  elFont.addEventListener('change', () => {
    tercih.font = elFont.value === 'serif' || elFont.value === 'mono' ? elFont.value : 'sans';
    tercihKaydet();
    bicimUygula();
  });
  elImla.addEventListener('change', () => {
    tercih.imla = elImla.value === 'imlasiz' ? 'imlasiz' : 'ozgun';
    tercihKaydet();
    kagitCiz();
  });
  elBaslikGoster.addEventListener('change', () => {
    tercih.baslikGoster = elBaslikGoster.checked;
    tercihKaydet();
    bicimUygula();
  });

  // Veriyi yükle ve URL parametrelerini (?grup=...&metin=...) uygula
  const params = new URLSearchParams(window.location.search);
  const urlGrup = params.get('grup');
  const urlMetin = Number(params.get('metin'));

  fetch('/veri/klavye-metinleri.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((p: VeriPaketi | null) => {
      if (!p) {
        elDurum.textContent = 'Metin verisi yüklenemedi.';
        return;
      }
      veri = p;
      kucukMetinler = p.metinler.map((m) => m.toLocaleLowerCase('tr-TR'));

      if (urlGrup && [...elGrup.options].some((o) => o.value === urlGrup)) {
        elGrup.value = urlGrup;
      }
      const hedefIdx = Number.isFinite(urlMetin) && urlMetin >= 1 ? urlMetin - 1 : 0;
      const basAnahtar = elGrup.value !== 'tumu' ? `${elGrup.value}::${hedefIdx}` : '';
      listeDoldur(basAnahtar);
    })
    .catch(() => {
      elDurum.textContent = 'Metin verisi yüklenemedi.';
    });
}
