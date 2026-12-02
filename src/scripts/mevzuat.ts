import { ISARET_META, type IsaretTuru, type MaddeIsareti, type MevzuatKanun, type MevzuatMadde } from '../lib/mevzuat';
import { atiflariLinkle, htmlKacis, maddeMetniBicimle } from '../lib/mevzuat-bicim';
import { aracKullanildi, aracSorgulandi } from './arac-kullanim';

interface FavoriKayit {
  key: string;
  no: string;
  id: string;
  baslik: string;
  yol: string;
}

interface OzelDepo {
  kanunlar?: Record<string, MevzuatKanun>;
  duzenlemeler?: Record<string, { baslik?: string; fikralar?: string[]; gerekce?: string; isaretler?: MaddeIsareti[] }>;
}

interface AtifKartVeri {
  baslik: string;
  fikralar: string[];
  yol: string;
}

const FAV_KEY = '657:mevzuat:favoriler';
const OZEL_KEY = '657:mevzuat:ozel';
const VURGU_KEY = '657:mevzuat:vurgu';
const PANEL_KONUM_KEY = '657:mevzuat:panel-konum';
const CEK_API = '/_657-servis/api/mevzuat/cek';

const mevzuatKok = document.querySelector<HTMLElement>('[data-mevzuat]');
if (mevzuatKok) {
  const root = mevzuatKok;
  let aktifKanunNo = root.dataset.kanunNo || '5237';
  const kokYol = root.dataset.kokYol || `/mevzuat/${aktifKanunNo}/`;

  const kanunSec = root.querySelector<HTMLSelectElement>('[data-mev-kanun-sec]')!;
  const vurgularBtn = root.querySelector<HTMLButtonElement>('[data-mev-vurgular]')!;
  const arama = root.querySelector<HTMLInputElement>('[data-mev-ara]')!;
  const dizinArama = root.querySelector<HTMLInputElement>('[data-mev-dizin-ara]');
  const atlaForm = root.querySelector<HTMLFormElement>('[data-mev-atla-form]')!;
  const atlaInput = root.querySelector<HTMLInputElement>('[data-mev-madde-input]')!;
  const filtreler = [...root.querySelectorAll<HTMLButtonElement>('[data-mev-filtre]')];
  const tamListeUyarilari = [...root.querySelectorAll<HTMLElement>('[data-mev-tam-liste]')];
  const listeEl = root.querySelector<HTMLElement>('[data-mev-liste]')!;
  const dizinUl = root.querySelector<HTMLElement>('[data-mev-dizin]')!;
  const durum = root.querySelector<HTMLElement>('[data-mev-durum]')!;
  const bosEl = root.querySelector<HTMLElement>('[data-mev-bos]')!;
  const agacKutu = root.querySelector<HTMLDetailsElement>('[data-mev-agac-kutu]');
  const favGrup = root.querySelector<HTMLElement>('[data-mev-favori-grup]');
  const favListeEl = root.querySelector<HTMLElement>('[data-mev-favori-liste]');
  const favSayiEl = root.querySelector<HTMLElement>('[data-mev-fav-sayi]');

  const atifKart = root.querySelector<HTMLElement>('[data-mev-atif-kart]')!;
  const atifBaslikEl = root.querySelector<HTMLElement>('[data-mev-atif-baslik]')!;
  const atifGitEl = root.querySelector<HTMLAnchorElement>('[data-mev-atif-git]')!;
  const atifGovdeEl = root.querySelector<HTMLElement>('[data-mev-atif-govde]')!;
  const atifVeriEl = root.querySelector<HTMLScriptElement>('[data-mev-atif-veri]');

  const ekleDialog = root.querySelector<HTMLDialogElement>('[data-mev-ekle-dialog]')!;
  const ekleAcBtn = root.querySelector<HTMLButtonElement>('[data-mev-ekle-ac]')!;
  const ekleKapatBtn = root.querySelector<HTMLButtonElement>('[data-mev-ekle-kapat]')!;
  const cekForm = root.querySelector<HTMLFormElement>('[data-mev-cek-form]')!;
  const cekNoEl = root.querySelector<HTMLInputElement>('[data-mev-cek-no]')!;
  const cekTurEl = root.querySelector<HTMLSelectElement>('[data-mev-cek-tur]')!;
  const cekTertipEl = root.querySelector<HTMLSelectElement>('[data-mev-cek-tertip]')!;
  const cekAdEl = root.querySelector<HTMLInputElement>('[data-mev-cek-ad]')!;
  const cekBtn = root.querySelector<HTMLButtonElement>('[data-mev-cek-btn]')!;
  const resmiAcEl = root.querySelector<HTMLAnchorElement>('[data-mev-resmi-ac]')!;
  const cekDurumEl = root.querySelector<HTMLElement>('[data-mev-cek-durum]')!;
  const yapistirTextEl = root.querySelector<HTMLTextAreaElement>('[data-mev-yapistir-metin]')!;
  const yapistirUygulaBtn = root.querySelector<HTMLButtonElement>('[data-mev-yapistir-uygula]')!;

  const duzForm = root.querySelector<HTMLFormElement>('[data-mev-duzenle-form]')!;
  const duzKanunEl = root.querySelector<HTMLInputElement>('[data-mev-duz-kanun]')!;
  const duzIdEl = root.querySelector<HTMLInputElement>('[data-mev-duz-id]')!;
  const duzBaslikEl = root.querySelector<HTMLInputElement>('[data-mev-duz-baslik]')!;
  const duzMetinEl = root.querySelector<HTMLTextAreaElement>('[data-mev-duz-metin]')!;
  const duzGerekceEl = root.querySelector<HTMLTextAreaElement>('[data-mev-duz-gerekce]')!;
  const duzNotEl = root.querySelector<HTMLInputElement>('[data-mev-duz-not]')!;
  const duzSifirlaBtn = root.querySelector<HTMLButtonElement>('[data-mev-duz-sifirla]')!;
  const duzTurChks = [...duzForm.querySelectorAll<HTMLInputElement>('[data-mev-duz-tur]')];

  if (agacKutu && window.innerWidth < 960) agacKutu.open = false;

  let aktifFiltre = 'hepsi';
  const atifHaritasi = new Map<string, AtifKartVeri>();

  try {
    const gomulu = JSON.parse(atifVeriEl?.textContent || '{}') as Record<string, AtifKartVeri>;
    for (const [k, v] of Object.entries(gomulu)) atifHaritasi.set(k, v);
  } catch {
    /* yoksay */
  }

  function okuFavoriler(): FavoriKayit[] {
    try {
      const ham = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(ham) ? ham : [];
    } catch {
      return [];
    }
  }

  function yazFavoriler(liste: FavoriKayit[]) {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(liste));
    } catch {
      /* gizli mod */
    }
  }

  function okuOzel(): OzelDepo {
    try {
      const ham = JSON.parse(localStorage.getItem(OZEL_KEY) || '{}');
      return ham && typeof ham === 'object' ? ham : {};
    } catch {
      return {};
    }
  }

  function yazOzel(depo: OzelDepo) {
    try {
      localStorage.setItem(OZEL_KEY, JSON.stringify(depo));
    } catch {
      /* gizli mod */
    }
  }

  let favoriler = okuFavoriler();
  let ozelDepo = okuOzel();

  const maddeElemanlari = () => [...listeEl.querySelectorAll<HTMLElement>('[data-mev-madde]')];
  const dizinElemanlari = () => [...dizinUl.querySelectorAll<HTMLElement>('[data-mev-dizin-id]')];

  function sayfaAtiflariniIndeksle() {
    for (const el of maddeElemanlari()) {
      const id = el.dataset.mevId || '';
      if (!id) continue;
      const baslik = el.querySelector('h3')?.textContent?.trim() || id;
      const fikralar = [...el.querySelectorAll('.mev-madde__govde p')].map((p) => p.textContent?.trim() || '').filter(Boolean);
      atifHaritasi.set(`${aktifKanunNo}:${id}`, { baslik, fikralar: fikralar.slice(0, 5), yol: `${kokYol}#${id}` });
    }
  }

  function favoriArayuzuYenile() {
    const favKeys = new Set(favoriler.map((f) => f.key));
    let aktifKanunFavSayisi = 0;

    for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-mev-favori]')) {
      const key = btn.dataset.mevFavori || '';
      const on = favKeys.has(key);
      btn.classList.toggle('is-fav', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? '★' : '☆';
      if (on && key.startsWith(`${aktifKanunNo}:`)) aktifKanunFavSayisi++;
    }

    if (favSayiEl) favSayiEl.textContent = `(${aktifKanunFavSayisi})`;

    if (favGrup && favListeEl) {
      favGrup.hidden = favoriler.length === 0;
      favListeEl.innerHTML = favoriler
        .map((f) => {
          const aynıSayfa = f.no === aktifKanunNo ? `#${htmlKacis(f.id)}` : htmlKacis(f.yol);
          return `<li><a href="${aynıSayfa}" data-mev-fav-git="${htmlKacis(f.key)}"><span>${htmlKacis(f.baslik)}</span><kbd>${htmlKacis(f.no)}</kbd></a></li>`;
        })
        .join('');
    }
  }

  function ozelKanunSecenekleriniGuncelle() {
    const eski = kanunSec.querySelector('optgroup[data-mev-ozel-grup]');
    eski?.remove();
    const ozelKanunlar = Object.values(ozelDepo.kanunlar ?? {});
    if (!ozelKanunlar.length) return;
    const grp = document.createElement('optgroup');
    grp.label = 'Çekilen / Eklenen Mevzuatlar';
    grp.dataset.mevOzelGrup = '1';
    for (const k of ozelKanunlar) {
      const opt = document.createElement('option');
      opt.value = `ozel:${k.no}`;
      opt.textContent = `${k.no} · ${k.kisaAd} — ${k.ad} (${k.maddeSayisi} md.)`;
      if (aktifKanunNo === k.no) opt.selected = true;
      grp.append(opt);
    }
    kanunSec.append(grp);
  }

  function maddeKartiYenidenCiz(card: HTMLElement, no: string, id: string, ed: NonNullable<OzelDepo['duzenlemeler']>[string]) {
    if (ed.baslik) {
      const h3 = card.querySelector('h3');
      if (h3) h3.innerHTML = `<span class="mev-madde__no">Madde ${htmlKacis(card.dataset.mevNo || id.replace(/^m/, ''))}</span> · ${htmlKacis(ed.baslik)}`;
    }
    if (ed.fikralar && ed.fikralar.length) {
      const govde = card.querySelector('.mev-madde__govde');
      if (govde) govde.innerHTML = ed.fikralar.map((f) => `<p class="mev-p">${maddeMetniBicimle(f)}</p>`).join('');
    }
    if (ed.isaretler) {
      card.dataset.mevIsaretler = ed.isaretler.map((x) => x.tur).join(',');
      let ul = card.querySelector<HTMLElement>('.mev-isaret-listesi');
      if (ed.isaretler.length) {
        if (!ul) {
          ul = document.createElement('ul');
          ul.className = 'mev-isaret-listesi';
          ul.setAttribute('aria-label', 'Usul işaretleri');
          card.querySelector('header')?.after(ul);
        }
        ul.innerHTML = ed.isaretler
          .map(
            (x) =>
              `<li class="mev-rozet mev-rozet--${htmlKacis(x.tur)}"><span aria-hidden="true">${ISARET_META[x.tur]?.ikon ?? '•'}</span><strong>${htmlKacis(x.ad)}:</strong><span>${atiflariLinkle(x.not)}</span></li>`,
          )
          .join('');
      } else if (ul) {
        ul.remove();
      }
    }
    if (ed.gerekce) {
      let det = card.querySelector<HTMLDetailsElement>('.mev-ek-detay');
      if (!det) {
        det = document.createElement('details');
        det.className = 'mev-ek-detay';
        det.innerHTML = `<summary><span>📜 Gerekçe ve Değişiklik Geçmişi</span></summary><div class="mev-ek-detay__ic"></div>`;
        card.append(det);
      }
      const ic = det.querySelector('.mev-ek-detay__ic')!;
      let gk = ic.querySelector('.mev-gerekce-kutu');
      if (!gk) {
        gk = document.createElement('div');
        gk.className = 'mev-gerekce-kutu';
        ic.prepend(gk);
      }
      gk.innerHTML = `<strong>Madde Gerekçesi (Özel Not)</strong><p class="mev-p">${htmlKacis(ed.gerekce)}</p>`;
    }
    const yeniMetin = [card.dataset.mevNo || '', card.querySelector('h3')?.textContent || '', card.querySelector('.mev-madde__govde')?.textContent || '']
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    card.dataset.mevArama = yeniMetin;
    atifHaritasi.delete(`${no}:${id}`);
    sayfaAtiflariniIndeksle();
    atifTetikleyicileriniHazirla(card);
  }

  function kayitliDuzenlemeleriUygula() {
    for (const card of maddeElemanlari()) {
      const id = card.dataset.mevId || '';
      const key = `${aktifKanunNo}:${id}`;
      const ed = ozelDepo.duzenlemeler?.[key];
      if (ed) maddeKartiYenidenCiz(card, aktifKanunNo, id, ed);
    }
  }

  function uygula() {
    const q = arama.value.trim().toLocaleLowerCase('tr-TR');
    const dq = dizinArama?.value.trim().toLocaleLowerCase('tr-TR') || '';
    const maddeler = maddeElemanlari();
    const dizinHarita = new Map(dizinElemanlari().map((el) => [el.dataset.mevDizinId!, el]));
    const favKeys = new Set(favoriler.map((f) => f.key));
    let gosterilen = 0;

    for (const el of maddeler) {
      const key = `${aktifKanunNo}:${el.dataset.mevId || ''}`;
      const turUygun =
        aktifFiltre === 'hepsi' ||
        (aktifFiltre === 'favori' ? favKeys.has(key) : (el.dataset.mevIsaretler ?? '').split(',').includes(aktifFiltre));
      const metinUygun = !q || (el.dataset.mevArama ?? '').includes(q);
      const gorunur = turUygun && metinUygun;
      el.hidden = !gorunur;
      const d = dizinHarita.get(el.dataset.mevId!);
      if (d) {
        const dizinMetinUygun = !dq || (d.dataset.mevDizinMetin ?? d.textContent?.toLocaleLowerCase('tr-TR') ?? '').includes(dq);
        d.hidden = !(gorunur && dizinMetinUygun);
      }
      if (gorunur) gosterilen++;
    }

    bosEl.hidden = gosterilen > 0;
    const etiket =
      aktifFiltre === 'hepsi'
        ? 'Tüm maddeler'
        : filtreler.find((b) => b.dataset.mevFiltre === aktifFiltre)?.textContent?.trim() ?? aktifFiltre;
    durum.textContent = `${gosterilen} / ${maddeler.length} madde gösteriliyor${q ? ` · Arama: "${arama.value.trim()}"` : ''} · Süzgeç: ${etiket}`;
    for (const uyari of tamListeUyarilari) uyari.hidden = uyari.dataset.mevTamListe !== aktifFiltre;
  }

  function diziniSuz() {
    const dq = dizinArama?.value.trim().toLocaleLowerCase('tr-TR') || '';
    const maddeHarita = new Map(maddeElemanlari().map((el) => [el.dataset.mevId!, el]));
    for (const d of dizinElemanlari()) {
      const m = maddeHarita.get(d.dataset.mevDizinId!);
      const anaGorunur = m ? !m.hidden : true;
      const dqOk = !dq || (d.dataset.mevDizinMetin ?? d.textContent?.toLocaleLowerCase('tr-TR') ?? '').includes(dq);
      d.hidden = !(anaGorunur && dqOk);
    }
  }

  function vurguDurumuUygula(acik: boolean) {
    root.classList.toggle('mev-vurgusuz', !acik);
    root.dataset.vurgu = acik ? 'acik' : 'kapali';
    vurgularBtn.setAttribute('aria-pressed', String(acik));
    vurgularBtn.textContent = acik ? '🎨 Vurgular: Açık' : '🎨 Vurgular: Kapalı';
    try {
      localStorage.setItem(VURGU_KEY, acik ? '1' : '0');
    } catch {
      /* gizli mod */
    }
  }

  const kayitliVurgu = (() => {
    try {
      return localStorage.getItem(VURGU_KEY) !== '0';
    } catch {
      return true;
    }
  })();
  vurguDurumuUygula(kayitliVurgu);

  vurgularBtn.addEventListener('click', () => {
    vurguDurumuUygula(vurgularBtn.getAttribute('aria-pressed') !== 'true');
  });

  // ---- Masaüstünde aşağı kaydırınca üst paneli sağ kenarda yüzdür ----
  const ustYer = root.querySelector<HTMLElement>('[data-mev-ust-yer]');
  const ustKutu = root.querySelector<HTMLElement>('.mev-ust-kutu');
  const yuzenTutamac = root.querySelector<HTMLElement>('[data-mev-yuzen-tutamac]');
  const yuzenKucultBtn = root.querySelector<HTMLButtonElement>('[data-mev-yuzen-kucult]');
  let ustKutuUst = 0;
  let ustKutuYuksek = 0;
  let yuzen = false;

  function ustKutuOlc() {
    if (!ustKutu || yuzen) return;
    const r = ustKutu.getBoundingClientRect();
    ustKutuUst = r.top + window.scrollY;
    ustKutuYuksek = r.height;
  }

  function yuzenKucultDugmesiniSifirla() {
    if (!yuzenKucultBtn) return;
    yuzenKucultBtn.textContent = '−';
    yuzenKucultBtn.setAttribute('aria-expanded', 'true');
    yuzenKucultBtn.setAttribute('aria-label', 'Paneli küçült');
    yuzenKucultBtn.title = 'Paneli küçült';
  }

  function yuzmeyiGuncelle() {
    if (!ustKutu || !ustYer) return;
    const masaustu = window.matchMedia('(min-width: 961px)').matches;
    const esik = ustKutuUst + ustKutuYuksek + 8;
    const olmali = masaustu && window.scrollY > esik;
    if (olmali === yuzen) return;
    yuzen = olmali;
    if (olmali) {
      ustYer.style.height = `${Math.round(ustKutuYuksek)}px`;
      ustKutu.classList.add('mev-ust-kutu--yuzen');
      const konum = panelKonumOku();
      if (konum) {
        ustKutu.style.right = 'auto';
        ustKutu.style.left = `${konum.sol}px`;
        ustKutu.style.top = `${konum.ust}px`;
        window.setTimeout(() => {
          suruklemeSinirla();
          panelKonumYaz();
        }, 0);
      }
    } else {
      ustKutu.classList.remove('mev-ust-kutu--yuzen', 'mev-ust-kutu--kucuk');
      ustKutu.style.left = '';
      ustKutu.style.top = '';
      ustKutu.style.right = '';
      yuzenKucultDugmesiniSifirla();
      ustYer.style.height = '';
      window.setTimeout(ustKutuOlc, 0);
    }
  }

  // Sürükleme ve küçültme/büyütme yalnızca yüzen panelde çalışır.
  let surukleme: { x: number; y: number; sol: number; ust: number } | null = null;

  function suruklemeSinirla() {
    if (!ustKutu || !ustKutu.style.left) return;
    const gen = ustKutu.offsetWidth;
    const yuk = Math.min(ustKutu.offsetHeight, window.innerHeight - 16);
    const sol = Math.min(Math.max(8, Number.parseFloat(ustKutu.style.left) || 8), Math.max(8, window.innerWidth - gen - 8));
    const ust = Math.min(Math.max(8, Number.parseFloat(ustKutu.style.top) || 8), Math.max(8, window.innerHeight - yuk - 8));
    ustKutu.style.left = `${Math.round(sol)}px`;
    ustKutu.style.top = `${Math.round(ust)}px`;
  }

  function panelKonumOku(): { sol: number; ust: number } | null {
    try {
      const ham = localStorage.getItem(PANEL_KONUM_KEY);
      if (!ham) return null;
      const veri = JSON.parse(ham) as { sol?: unknown; ust?: unknown };
      if (typeof veri.sol !== 'number' || typeof veri.ust !== 'number') return null;
      if (!Number.isFinite(veri.sol) || !Number.isFinite(veri.ust)) return null;
      return { sol: veri.sol, ust: veri.ust };
    } catch {
      return null;
    }
  }

  function panelKonumYaz() {
    if (!ustKutu || !ustKutu.style.left) return;
    const sol = Number.parseFloat(ustKutu.style.left);
    const ust = Number.parseFloat(ustKutu.style.top);
    if (!Number.isFinite(sol) || !Number.isFinite(ust)) return;
    try {
      localStorage.setItem(PANEL_KONUM_KEY, JSON.stringify({ sol: Math.round(sol), ust: Math.round(ust) }));
    } catch {
      /* depolama kapalı */
    }
  }

  yuzenTutamac?.addEventListener('pointerdown', (e) => {
    if (!yuzen || !ustKutu || (e.target as Element).closest('button')) return;
    const r = ustKutu.getBoundingClientRect();
    surukleme = { x: e.clientX, y: e.clientY, sol: r.left, ust: r.top };
    ustKutu.style.left = `${Math.round(r.left)}px`;
    ustKutu.style.top = `${Math.round(r.top)}px`;
    ustKutu.style.right = 'auto';
    e.preventDefault();
  });
  window.addEventListener('pointermove', (e) => {
    if (!surukleme || !ustKutu) return;
    const gen = ustKutu.offsetWidth;
    const yuk = Math.min(ustKutu.offsetHeight, window.innerHeight - 16);
    const sol = Math.min(Math.max(8, surukleme.sol + e.clientX - surukleme.x), Math.max(8, window.innerWidth - gen - 8));
    const ust = Math.min(Math.max(8, surukleme.ust + e.clientY - surukleme.y), Math.max(8, window.innerHeight - yuk - 8));
    ustKutu.style.left = `${Math.round(sol)}px`;
    ustKutu.style.top = `${Math.round(ust)}px`;
  });
  window.addEventListener('pointerup', () => {
    if (surukleme) panelKonumYaz();
    surukleme = null;
  });
  window.addEventListener('pointercancel', () => {
    if (surukleme) panelKonumYaz();
    surukleme = null;
  });

  yuzenKucultBtn?.addEventListener('click', () => {
    if (!ustKutu || !yuzen) return;
    const kucuk = ustKutu.classList.toggle('mev-ust-kutu--kucuk');
    yuzenKucultBtn.textContent = kucuk ? '+' : '−';
    yuzenKucultBtn.setAttribute('aria-expanded', String(!kucuk));
    yuzenKucultBtn.setAttribute('aria-label', kucuk ? 'Paneli büyüt' : 'Paneli küçült');
    yuzenKucultBtn.title = kucuk ? 'Paneli büyüt' : 'Paneli küçült';
  });

  let kaydirmaBekliyor = false;
  window.addEventListener(
    'scroll',
    () => {
      // rAF arka plandaki sekmelerde çalışmayabildiği için doğrudan güncelle.
      if (kaydirmaBekliyor) return;
      kaydirmaBekliyor = true;
      window.setTimeout(() => {
        kaydirmaBekliyor = false;
        yuzmeyiGuncelle();
      }, 60);
    },
    { passive: true },
  );
  window.addEventListener('resize', () => {
    if (!yuzen) ustKutuOlc();
    yuzmeyiGuncelle();
    if (yuzen) {
      suruklemeSinirla();
      panelKonumYaz();
    }
  });
  if (ustKutu && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (!yuzen) ustKutuOlc();
    }).observe(ustKutu);
  }
  window.setTimeout(() => {
    ustKutuOlc();
    yuzmeyiGuncelle();
  }, 0);
  window.addEventListener('load', () => {
    ustKutuOlc();
    yuzmeyiGuncelle();
  });

  // ---- Kanun seçici & özel kanun çizimi ----
  function ozelKanunCiz(k: MevzuatKanun) {
    aktifKanunNo = k.no;
    root.dataset.kanunNo = k.no;
    duzKanunEl.value = k.no;

    const baslikH2 = root.querySelector('.mev-kunye h2');
    const kunyeLink = root.querySelector<HTMLAnchorElement>('.mev-kunye .panel__head a');
    if (baslikH2) baslikH2.textContent = `${k.no} sayılı ${k.ad}`;
    if (kunyeLink) kunyeLink.href = k.mevzuatUrl;

    dizinUl.innerHTML = k.maddeler
      .map(
        (m) =>
          `<li data-mev-dizin-id="${htmlKacis(m.id)}" data-mev-dizin-metin="${htmlKacis(`${m.no} ${m.baslik}`.toLocaleLowerCase('tr-TR'))}"><a href="#${htmlKacis(m.id)}"><span class="num mev-dizin-no">${htmlKacis(m.no)}</span><span class="mev-dizin-ad">${htmlKacis(m.baslik)}</span><span class="mev-dizin-ikonlar" aria-hidden="true">${m.isaretler.map((x) => `<span>${ISARET_META[x.tur]?.ikon ?? ''}</span>`).join('')}</span></a></li>`,
      )
      .join('');

    listeEl.innerHTML = k.maddeler
      .map((m) => {
        const isr = m.isaretler.map((x) => x.tur).join(',');
        const ara = `${m.no} ${m.baslik} ${m.kapsam} ${m.fikralar.join(' ')}`.toLocaleLowerCase('tr-TR');
        return `<article class="panel mev-madde" id="${htmlKacis(m.id)}" data-solid data-mev-madde data-mev-id="${htmlKacis(m.id)}" data-mev-no="${htmlKacis(m.no.toLocaleLowerCase('tr-TR'))}" data-mev-isaretler="${htmlKacis(isr)}" data-mev-arama="${htmlKacis(ara)}">
          <header class="mev-madde__baslik">
            <div class="mev-madde__ust"><h3><span class="mev-madde__no">Madde ${htmlKacis(m.no)}</span>${m.baslik !== `Madde ${m.no}` ? ` · ${htmlKacis(m.baslik)}` : ''}</h3></div>
            <div class="mev-madde__eylem">
              <button type="button" class="btn btn--quiet btn--kucuk mev-fav-btn" data-mev-favori="${htmlKacis(`${k.no}:${m.id}`)}" data-mev-favori-ad="${htmlKacis(`${k.kisaAd} m. ${m.no}`)}" aria-pressed="false" title="Sık kullanılanlara ekle">☆</button>
              <button type="button" class="btn btn--quiet btn--kucuk" data-mev-kopyala="${htmlKacis(m.id)}">Kopyala</button>
              <button type="button" class="btn btn--quiet btn--kucuk" data-mev-foto="${htmlKacis(m.id)}" aria-label="Maddeyi fotoğraf olarak kopyala" title="Maddeyi görsel (PNG) olarak kopyala veya indir">📷</button>
              <a class="btn btn--quiet btn--kucuk" href="#${htmlKacis(m.id)}" data-mev-baglanti="${htmlKacis(m.id)}" title="Madde kalıcı bağlantısını kopyala">#</a>
              <button type="button" class="btn btn--quiet btn--kucuk" data-mev-duzenle="${htmlKacis(m.id)}" title="Maddeyi düzenle">✎</button>
            </div>
          </header>
          ${m.isaretler.length ? `<ul class="mev-isaret-listesi">${m.isaretler.map((x) => `<li class="mev-rozet mev-rozet--${htmlKacis(x.tur)}"><span>${ISARET_META[x.tur]?.ikon ?? ''}</span><strong>${htmlKacis(x.ad)}:</strong><span>${atiflariLinkle(x.not)}</span></li>`).join('')}</ul>` : ''}
          <div class="mev-madde__govde">${m.fikralar.map((f) => `<p class="mev-p">${maddeMetniBicimle(f)}</p>`).join('')}</div>
        </article>`;
      })
      .join('');

    kayitliDuzenlemeleriUygula();
    favoriArayuzuYenile();
    sayfaAtiflariniIndeksle();
    atifTetikleyicileriniHazirla(root);
    uygula();
  }

  kanunSec.addEventListener('change', () => {
    const val = kanunSec.value;
    if (val.startsWith('ozel:')) {
      const no = val.slice(5);
      const ozelK = ozelDepo.kanunlar?.[no];
      if (ozelK) ozelKanunCiz(ozelK);
      return;
    }
    if (val && val !== aktifKanunNo) {
      location.href = `/mevzuat/${encodeURIComponent(val)}/`;
    }
  });

  // ---- Arama, dizin arama, filtre, madde atlama ----
  let timer = 0;
  arama.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      uygula();
      const q = arama.value.trim();
      if (q) aracSorgulandi(['ara', q]);
    }, 120);
  });

  dizinArama?.addEventListener('input', diziniSuz);

  filtreler.forEach((btn) =>
    btn.addEventListener('click', () => {
      aktifFiltre = btn.dataset.mevFiltre ?? 'hepsi';
      filtreler.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      uygula();
      aracSorgulandi(['filtre', aktifFiltre]);
    }),
  );

  function atlaHedefiVurgula(el: HTMLElement) {
    for (const eski of root.querySelectorAll('.mev-atla-hedef')) eski.classList.remove('mev-atla-hedef');
    el.classList.add('mev-atla-hedef');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => el.classList.remove('mev-atla-hedef'), 4200);
  }

  atlaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const ham = atlaInput.value.trim().toLocaleLowerCase('tr-TR').replace(/^madde\s+/i, '').replace(/^m(?=\d)/, '');
    if (!ham) return;

    // 188/3, 235/3-a, 1/A gibi girişleri çöz.
    let kalan = ham;
    let bent = '';
    const bentEsle = /[-–—]\s*([a-zçğıöşü])\s*$/.exec(kalan);
    if (bentEsle) {
      bent = bentEsle[1];
      kalan = kalan.slice(0, bentEsle.index).trim();
    }
    let fikra = '';
    let maddeNo = kalan;
    const fikraEsle = /^(\d{1,4})\s*\/\s*(\d{1,3})$/.exec(kalan);
    const ekMaddeEsle = /^(\d{1,4})\s*\/\s*([a-zçğıöşü]+)$/.exec(kalan);
    if (fikraEsle) {
      maddeNo = fikraEsle[1];
      fikra = fikraEsle[2];
    } else if (ekMaddeEsle) {
      maddeNo = `${ekMaddeEsle[1]}/${ekMaddeEsle[2]}`;
    }

    const maddeler = maddeElemanlari();
    const bulunan =
      maddeler.find((el) => el.dataset.mevNo === maddeNo) ??
      maddeler.find((el) => el.dataset.mevId === `m${maddeNo}` || el.dataset.mevId === maddeNo || el.dataset.mevNo?.includes(maddeNo));
    if (!bulunan) return;

    if (bulunan.hidden) {
      arama.value = '';
      aktifFiltre = 'hepsi';
      filtreler.forEach((b) => {
        const on = b.dataset.mevFiltre === 'hepsi';
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      uygula();
    }
    history.replaceState(null, '', `#${bulunan.id}`);

    const paragraflar = [...bulunan.querySelectorAll<HTMLElement>('.mev-madde__govde p')];
    const fikraBaslar = (metin: string, no: string) => new RegExp(`^\\(\\s*${no}\\s*\\)`).test(metin);
    let fikraIndeksi = -1;
    if (fikra) {
      fikraIndeksi = paragraflar.findIndex((p) => fikraBaslar(p.textContent?.trim() ?? '', fikra));
    }

    let hedefP: HTMLElement | undefined;
    if (bent) {
      const basla = fikraIndeksi >= 0 ? fikraIndeksi : 0;
      for (let i = basla; i < paragraflar.length; i++) {
        const metin = paragraflar[i].textContent?.trim() ?? '';
        if (i > basla && /^\(\d+\)/.test(metin)) break;
        if (new RegExp(`^${bent}\\)`, 'i').test(metin)) {
          hedefP = paragraflar[i];
          break;
        }
      }
    }
    if (!hedefP && fikraIndeksi >= 0) hedefP = paragraflar[fikraIndeksi];

    if (hedefP) atlaHedefiVurgula(hedefP);
    else bulunan.scrollIntoView({ behavior: 'smooth', block: 'start' });

    aracSorgulandi(['madde', bulunan.id]);
  });

  // ---- Maddeyi görsel (PNG) olarak dışa aktarma ----
  let gorselKutuphanesi: Promise<typeof import('html2canvas-pro')> | null = null;

  async function maddeGorseliOlustur(card: HTMLElement): Promise<Blob | null> {
    const { default: html2canvas } = await (gorselKutuphanesi ??= import('html2canvas-pro'));
    const genislik = Math.min(1100, Math.max(680, Math.round(card.getBoundingClientRect().width)));

    // Kopya, sayfanın gerçek kart görünümünü korur; yalnızca filigran için alt boşluk eklenir.
    const sahne = document.createElement('div');
    sahne.className = 'mev-foto-sahne';
    sahne.setAttribute('aria-hidden', 'true');
    sahne.style.width = `${genislik}px`;

    const klon = card.cloneNode(true) as HTMLElement;
    klon.removeAttribute('id');
    klon.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    // Paylaşım görselinde yalnızca madde metni ve rozetler yer alır.
    klon.querySelectorAll('.mev-ek-detay').forEach((el) => el.remove());
    klon.querySelectorAll('button').forEach((btn) => {
      btn.disabled = false;
      if (btn.hasAttribute('data-mev-foto')) btn.textContent = 'PNG';
      if (btn.hasAttribute('data-mev-foto-indir')) btn.textContent = '↓';
    });
    klon.style.width = `${genislik}px`;
    klon.style.margin = '0';
    klon.style.paddingBottom = '46px';
    klon.style.boxShadow = 'none';
    klon.style.scrollMarginTop = '0';
    sahne.appendChild(klon);
    document.body.appendChild(sahne);

    try {
      // html2canvas, satır sonuna taşan inline vurguların arka planını tek parça
      // çizdiği için her satır parçasını ayrı katman olarak yerleştir.
      const klonKutu = klon.getBoundingClientRect();
      const vurguKatmani = document.createElement('div');
      vurguKatmani.className = 'mev-foto-vurgu-katmani';
      vurguKatmani.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:-1;pointer-events:none;';
      klon.style.position = 'relative';
      klon.style.zIndex = '0';
      for (const mark of klon.querySelectorAll<HTMLElement>('mark.mev-v')) {
        const stil = getComputedStyle(mark);
        const arka = stil.backgroundColor;
        const cizgi = `${Number.parseFloat(stil.borderBottomWidth) || 0}px solid ${stil.borderBottomColor}`;
        const aralik = document.createRange();
        aralik.selectNodeContents(mark);
        for (const parca of Array.from(aralik.getClientRects())) {
          if (parca.width < 1 || parca.height < 1) continue;
          const kat = document.createElement('span');
          kat.style.cssText = `position:absolute;left:${parca.left - klonKutu.left - 3}px;top:${parca.top - klonKutu.top}px;width:${parca.width + 6}px;height:${parca.height}px;border-radius:4px;background:${arka};border-bottom:${cizgi};`;
          vurguKatmani.appendChild(kat);
        }
        mark.style.backgroundColor = 'transparent';
        mark.style.borderBottomColor = 'transparent';
      }
      klon.insertBefore(vurguKatmani, klon.firstChild);

      await document.fonts.ready;
      const kartArka = getComputedStyle(card).backgroundColor;
      const sahneYuksek = Math.ceil(sahne.getBoundingClientRect().height);
      const canvas = await html2canvas(sahne, {
        scale: 2,
        backgroundColor: kartArka && kartArka !== 'rgba(0, 0, 0, 0)' ? kartArka : '#fffdf8',
        useCORS: true,
        logging: false,
        width: genislik,
        height: sahneYuksek,
        windowWidth: Math.max(1280, genislik + 160),
        windowHeight: Math.max(1200, sahneYuksek + 160),
        scrollX: 0,
        scrollY: 0,
      });
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      const olcek = canvas.width / genislik;
      const koyu = (() => {
        const m = /rgba?\(([^)]+)\)/.exec(kartArka || '');
        if (!m) return false;
        const [r, g, b] = m[1].split(',').map((x) => Number.parseFloat(x));
        return (r * 299 + g * 587 + b * 114) / 1000 < 128;
      })();
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = `700 ${Math.max(11, Math.round(12 * olcek))}px ${getComputedStyle(card).fontFamily}`;
      ctx.fillStyle = koyu ? 'rgba(255,255,255,.55)' : 'rgba(30,41,59,.55)';
      ctx.textAlign = 'right';
      ctx.fillText('657.com.tr/mevzuat', canvas.width - 24 * olcek, canvas.height - 15 * olcek);
      ctx.restore();

      return await new Promise<Blob | null>((coz) => canvas.toBlob(coz, 'image/png'));
    } finally {
      sahne.remove();
    }
  }

  const toast = root.querySelector<HTMLElement>('[data-mev-toast]');
  let toastZaman: number | undefined;

  function bildir(mesaj: string) {
    durum.textContent = mesaj;
    if (!toast) return;
    toast.textContent = mesaj;
    toast.hidden = false;
    requestAnimationFrame(() => {
      toast.dataset.gorunur = '1';
    });
    if (toastZaman) window.clearTimeout(toastZaman);
    toastZaman = window.setTimeout(() => {
      delete toast.dataset.gorunur;
      window.setTimeout(() => {
        toast.hidden = true;
      }, 220);
    }, 2800);
  }

  async function gorselKopyala(blob: Blob): Promise<boolean> {
    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ [blob.type || 'image/png']: blob })]);
        return true;
      }
    } catch {
      /* pano görseli desteklenmiyor */
    }
    return false;
  }

  function dosyaIndir(blob: Blob, dosyaAdi: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = dosyaAdi;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function guncelOfflinePaketiIndir() {
    const yanit = await fetch('/dosyalar/657-ceza-mevzuati.html', { cache: 'no-store' });
    if (!yanit.ok) throw new Error('Çevrimdışı şablon alınamadı.');
    const sablon = await yanit.text();
    const doc = new DOMParser().parseFromString(sablon, 'text/html');
    const veriEl = doc.getElementById('mev-data');
    if (!veriEl) throw new Error('Çevrimdışı paket verisi bulunamadı.');

    const paket = JSON.parse(veriEl.textContent || '{}') as { kanunlar?: MevzuatKanun[] } & Record<string, unknown>;
    const harita = new Map<string, MevzuatKanun>((paket.kanunlar ?? []).map((k) => [k.no, k]));

    // Tarayıcıda eklenen/değiştirilen kanunları ve maddeleri pakete işle.
    for (const k of Object.values(ozelDepo.kanunlar ?? {})) harita.set(k.no, k);
    for (const [anahtar, duz] of Object.entries(ozelDepo.duzenlemeler ?? {})) {
      const [no, id] = anahtar.split(':');
      const madde = harita.get(no)?.maddeler.find((m) => m.id === id);
      if (!madde) continue;
      if (duz.baslik) madde.baslik = duz.baslik;
      if (duz.fikralar) madde.fikralar = duz.fikralar;
      if (duz.gerekce !== undefined) madde.gerekce = duz.gerekce;
      if (duz.isaretler) madde.isaretler = duz.isaretler;
    }
    paket.kanunlar = [...harita.values()];
    paket.surumTarihi = new Date().toISOString();
    veriEl.textContent = JSON.stringify(paket).replace(/</g, '\\u003c');

    const html = `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
    dosyaIndir(new Blob([html], { type: 'text/html;charset=utf-8' }), '657-ceza-mevzuati.html');
  }

  // ---- Madde eylemleri: Kopyala, Kalıcı Bağlantı (#), Favori (☆/★), Düzenle (✎) ----
  root.addEventListener('click', async (e) => {
    const target = e.target as Element;

    const offlineBtn = target.closest<HTMLAnchorElement>('[data-mev-offline-indir]');
    if (offlineBtn) {
      e.preventDefault();
      if (offlineBtn.dataset.mevHazirlaniyor === '1') return;
      offlineBtn.dataset.mevHazirlaniyor = '1';
      bildir('Güncel tek dosya hazırlanıyor…');
      try {
        await guncelOfflinePaketiIndir();
        bildir('Güncel mevzuat tek dosya olarak indirildi.');
      } catch {
        bildir('Tek dosya hazırlanamadı; önbellekteki sürüm indiriliyor.');
        const a = document.createElement('a');
        a.href = offlineBtn.href;
        a.download = '657-ceza-mevzuati.html';
        a.click();
      } finally {
        delete offlineBtn.dataset.mevHazirlaniyor;
      }
      return;
    }

    const fotoIndirBtn = target.closest<HTMLButtonElement>('[data-mev-foto-indir]');
    const fotoBtn = target.closest<HTMLButtonElement>('[data-mev-foto]');
    if (fotoBtn || fotoIndirBtn) {
      const btn = (fotoBtn ?? fotoIndirBtn)!;
      const maddeId = fotoBtn?.dataset.mevFoto ?? fotoIndirBtn?.dataset.mevFotoIndir;
      const card = maddeId ? root.querySelector<HTMLElement>(`#${CSS.escape(maddeId)}`) : null;
      if (!card) return;
      const eski = btn.textContent;
      btn.disabled = true;
      btn.textContent = '…';
      try {
        const blob = await maddeGorseliOlustur(card);
        if (!blob) throw new Error('Görsel oluşturulamadı.');
        const no = (card.dataset.mevNo || 'madde').replace(/[^0-9a-zçğıöşü]+/gi, '-');
        const dosyaAdi = `657-mevzuat-${aktifKanunNo}-m${no}.png`;
        if (fotoIndirBtn) {
          dosyaIndir(blob, dosyaAdi);
          btn.textContent = '✓';
          bildir('Madde görseli PNG olarak indirildi.');
        } else if (await gorselKopyala(blob)) {
          btn.textContent = '✓';
          bildir('Madde görseli panoya kopyalandı. İndirmek için ↓ düğmesini kullanabilirsiniz.');
        } else {
          dosyaIndir(blob, dosyaAdi);
          btn.textContent = '↓';
          bildir('Pano desteklenmedi; madde görseli PNG olarak indirildi.');
        }
        void aracKullanildi('mini-mevzuat');
      } catch {
        btn.textContent = '✕';
        bildir('Görsel oluşturulamadı; tarayıcı bu özelliği desteklemiyor olabilir.');
      } finally {
        btn.disabled = false;
        setTimeout(() => {
          btn.textContent = eski;
        }, 1600);
      }
      return;
    }

    const kopyalaBtn = target.closest<HTMLButtonElement>('[data-mev-kopyala]');
    if (kopyalaBtn) {
      const card = root.querySelector<HTMLElement>(`#${CSS.escape(kopyalaBtn.dataset.mevKopyala!)}`);
      if (!card) return;
      const baslik = card.querySelector('h3')?.textContent?.trim() ?? '';
      const govde = [...card.querySelectorAll('.mev-madde__govde p')].map((p) => p.textContent?.trim()).join('\n');
      try {
        await navigator.clipboard.writeText(`${baslik}\n${govde}`);
        void aracKullanildi('mini-mevzuat');
        bildir('Madde metni panoya kopyalandı.');
        const eski = kopyalaBtn.textContent;
        kopyalaBtn.textContent = 'Kopyalandı';
        setTimeout(() => { kopyalaBtn.textContent = eski; }, 1400);
      } catch {
        bildir('Metin kopyalanamadı; tarayıcı pano erişimine izin vermiyor.');
      }
      return;
    }

    const bagBtn = target.closest<HTMLAnchorElement>('[data-mev-baglanti]');
    if (bagBtn) {
      e.preventDefault();
      const id = bagBtn.dataset.mevBaglanti!;
      const card = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      const tamUrl = new URL(bagBtn.getAttribute('href') || `#${id}`, location.origin).href;
      history.replaceState(null, '', `#${id}`);
      card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      let kopyalandi = false;
      try {
        await navigator.clipboard.writeText(tamUrl);
        kopyalandi = true;
      } catch {
        /* pano erişimi kapalı */
      }
      bagBtn.textContent = '# ✓';
      setTimeout(() => { bagBtn.textContent = '#'; }, 1600);
      durum.textContent = kopyalandi
        ? `Madde kalıcı bağlantısı kopyalandı: ${tamUrl}`
        : `Madde konumuna gidildi: ${tamUrl}`;
      void aracKullanildi('mini-mevzuat');
      return;
    }

    const favBtn = target.closest<HTMLButtonElement>('[data-mev-favori]');
    if (favBtn) {
      const key = favBtn.dataset.mevFavori!;
      const [no, id] = key.split(':');
      const idx = favoriler.findIndex((f) => f.key === key);
      if (idx >= 0) {
        favoriler.splice(idx, 1);
      } else {
        favoriler.unshift({
          key,
          no,
          id,
          baslik: favBtn.dataset.mevFavoriAd || `${no} m. ${id}`,
          yol: `/mevzuat/${no}/#${id}`,
        });
      }
      yazFavoriler(favoriler);
      favoriArayuzuYenile();
      if (aktifFiltre === 'favori') uygula();
      return;
    }

    const duzBtn = target.closest<HTMLButtonElement>('[data-mev-duzenle]');
    if (duzBtn) {
      const id = duzBtn.dataset.mevDuzenle!;
      const card = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      if (!card) return;
      duzKanunEl.value = aktifKanunNo;
      duzIdEl.value = id;
      const tamH3 = card.querySelector('h3')?.textContent?.trim() || '';
      const ayr = tamH3.split(' · ');
      duzBaslikEl.value = ayr.length > 1 ? ayr.slice(1).join(' · ') : tamH3;
      duzMetinEl.value = [...card.querySelectorAll('.mev-madde__govde p')].map((p) => p.textContent?.trim() || '').join('\n');
      duzGerekceEl.value = card.querySelector('.mev-gerekce-kutu p')?.textContent?.trim() || '';
      const mevcutTurler = new Set((card.dataset.mevIsaretler || '').split(',').filter(Boolean));
      duzTurChks.forEach((chk) => { chk.checked = mevcutTurler.has(chk.value); });
      duzNotEl.value = ozelDepo.duzenlemeler?.[`${aktifKanunNo}:${id}`]?.isaretler?.[0]?.not || '';
      ekleModalAc();
    }
  });

  // ---- Atıf Hovercard (CMK m. 253/1-a, CMK m. 251 vb.) ----
  let hoverKapatZamanlayici = 0;
  let aktifTetik: HTMLElement | null = null;
  const cekilenKanunlar = new Map<string, Promise<void>>();

  async function kanunuSunucudanYukle(kNo: string) {
    if (!cekilenKanunlar.has(kNo)) {
      cekilenKanunlar.set(
        kNo,
        (async () => {
          try {
            const res = await fetch(`/mevzuat/${encodeURIComponent(kNo)}/`);
            if (!res.ok) return;
            const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
            for (const el of doc.querySelectorAll<HTMLElement>('[data-mev-madde]')) {
              const id = el.dataset.mevId || '';
              if (!id) continue;
              const baslik = el.querySelector('h3')?.textContent?.trim() || id;
              const fikralar = [...el.querySelectorAll('.mev-madde__govde p')].map((p) => p.textContent?.trim() || '').filter(Boolean);
              atifHaritasi.set(`${kNo}:${id}`, { baslik, fikralar: fikralar.slice(0, 5), yol: `/mevzuat/${kNo}/#${id}` });
            }
          } catch {
            /* çevrimdışı */
          }
        })(),
      );
    }
    await cekilenKanunlar.get(kNo);
  }

  function kartKonumla(tetik: HTMLElement) {
    const rect = tetik.getBoundingClientRect();
    const w = Math.min(460, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - w - 12));
    const altSigar = window.innerHeight - rect.bottom > 220;
    const top = altSigar ? rect.bottom + 8 : Math.max(12, rect.top - 220);
    atifKart.style.left = `${Math.round(left)}px`;
    atifKart.style.top = `${Math.round(top)}px`;
  }

  async function hovercardAc(tetik: HTMLElement) {
    clearTimeout(hoverKapatZamanlayici);
    aktifTetik = tetik;
    const key = tetik.dataset.mevAtif || '';
    const [kNo] = key.split(':');
    const etiket = tetik.dataset.mevAtifEtiket || key;

    atifBaslikEl.textContent = etiket;
    atifGitEl.href = tetik.getAttribute('href') || '#';
    atifGovdeEl.innerHTML = '<p class="mev-p">Madde metni yükleniyor…</p>';
    atifKart.hidden = false;
    kartKonumla(tetik);

    if (!atifHaritasi.has(key) && kNo) {
      await kanunuSunucudanYukle(kNo);
    }
    if (aktifTetik !== tetik) return;
    const veri = atifHaritasi.get(key);
    if (veri) {
      atifBaslikEl.textContent = veri.baslik;
      atifGitEl.href = veri.yol;
      atifGovdeEl.innerHTML = veri.fikralar.map((f) => `<p class="mev-p">${maddeMetniBicimle(f)}</p>`).join('');
    } else {
      atifGovdeEl.innerHTML = `<p class="mev-p">İlgili maddeyi tam sayfada görmek için bağlantıya tıklayın.</p>`;
    }
    kartKonumla(tetik);
  }

  function hovercardKapatGecikmeli() {
    clearTimeout(hoverKapatZamanlayici);
    hoverKapatZamanlayici = window.setTimeout(() => {
      atifKart.hidden = true;
      aktifTetik = null;
    }, 180);
  }

  function atifTetikleyicileriniHazirla(kapsam: ParentNode) {
    for (const a of kapsam.querySelectorAll<HTMLElement>('[data-mev-atif]')) {
      if (!a.hasAttribute('aria-describedby')) a.setAttribute('aria-describedby', 'mev-atif-kart');
    }
  }

  root.addEventListener('pointerover', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-mev-atif]');
    if (a) void hovercardAc(a);
  });
  root.addEventListener('focusin', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-mev-atif]');
    if (a) void hovercardAc(a);
  });
  root.addEventListener('pointerout', (e) => {
    const related = (e as PointerEvent).relatedTarget as Node | null;
    if (related && atifKart.contains(related)) return;
    const a = (e.target as Element).closest<HTMLElement>('[data-mev-atif]');
    if (a) hovercardKapatGecikmeli();
  });
  root.addEventListener('focusout', (e) => {
    const related = (e as FocusEvent).relatedTarget as Node | null;
    if (related && atifKart.contains(related)) return;
    const a = (e.target as Element).closest<HTMLElement>('[data-mev-atif]');
    if (a) hovercardKapatGecikmeli();
  });
  atifKart.addEventListener('pointerenter', () => clearTimeout(hoverKapatZamanlayici));
  atifKart.addEventListener('pointerleave', hovercardKapatGecikmeli);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !atifKart.hidden) {
      atifKart.hidden = true;
      aktifTetik = null;
    }
  });

  // ---- Elle Mevzuat Çekme ve Madde Düzenleme ----
  function ekleModalAc() {
    if (typeof ekleDialog.showModal === 'function') ekleDialog.showModal();
    else ekleDialog.setAttribute('open', '');
  }
  function ekleModalKapat() {
    if (typeof ekleDialog.close === 'function') ekleDialog.close();
    else ekleDialog.removeAttribute('open');
  }
  ekleAcBtn.addEventListener('click', () => {
    duzKanunEl.value = aktifKanunNo;
    ekleModalAc();
  });
  ekleKapatBtn.addEventListener('click', ekleModalKapat);
  ekleDialog.addEventListener('click', (e) => {
    if (e.target === ekleDialog) ekleModalKapat();
  });

  function resmiBaglantiGuncelle() {
    const no = cekNoEl.value.trim() || '5237';
    const tur = cekTurEl.value || '1';
    const tertip = cekTertipEl.value || '5';
    resmiAcEl.href = `https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=${tur}&MevzuatNo=${encodeURIComponent(no)}&MevzuatTertip=${tertip}`;
  }
  cekNoEl.addEventListener('input', resmiBaglantiGuncelle);
  cekTurEl.addEventListener('change', resmiBaglantiGuncelle);
  cekTertipEl.addEventListener('change', resmiBaglantiGuncelle);

  function ozelMetinAyristir(no: string, kisaAd: string, tur: number, tertip: number, hamHtmlVeyaMetin: string): MevzuatKanun {
    const temizle = (s: string) =>
      s
        .replace(/\u00a0/g, ' ')
        .replace(/\[\d{1,3}\]/g, '')
        .replace(/[\u200b-\u200d\ufeff]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const maddeRe =
      /^(Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde|MADDE|Madde)\s*(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)\s*[-–—:.)]?\s*(.*)$/i;
    const satirIciMaddeRe =
      /\b(?:Ek\s+|Geçici\s+|Mükerrer\s+)?(?:MADDE|Madde)\s*\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?\s*[-–—:.)]/i;

    const kalinMi = (el: Element): boolean => {
      const toplam = temizle(el.textContent ?? '');
      if (!toplam) return false;
      let kalin = '';
      for (const b of el.querySelectorAll('b, strong')) kalin += ` ${b.textContent ?? ''}`;
      kalin = temizle(kalin);
      return kalin.length >= Math.max(3, Math.floor(toplam.length * 0.85));
    };

    const baslikAdayi = (metin: string): boolean => {
      if (metin.length < 3 || metin.length > 200) return false;
      if (/[.:;]$/.test(metin)) return false;
      if (/^[\(\[]/.test(metin)) return false;
      if (/^[a-zçğıöşü]\)/i.test(metin)) return false;
      if (!/[a-zçğıöşü]/.test(metin)) return false; // tamamı büyük harf: bölüm başlığı
      return true;
    };

    const bloklar: Array<{ metin: string; kalin: boolean }> = [];
    const htmlMi = /<p\b|<div\b|<br\b|<h[1-6]\b/i.test(hamHtmlVeyaMetin);
    if (htmlMi) {
      const doc = new DOMParser().parseFromString(hamHtmlVeyaMetin, 'text/html');
      for (const el of doc.querySelectorAll('script, style, noscript')) el.remove();
      const kapsam = doc.querySelector('#section-to-print') ?? doc.body;
      let parcalar = [...kapsam.querySelectorAll('p, h1, h2, h3, h4, h5, h6')];
      if (!parcalar.length) parcalar = [...kapsam.querySelectorAll('li, div')];
      for (const el of parcalar) {
        const metin = temizle(el.textContent ?? '');
        if (metin) bloklar.push({ metin, kalin: kalinMi(el) });
      }
    }
    if (!bloklar.length) {
      for (const s of hamHtmlVeyaMetin.split(/\r?\n+/)) {
        const metin = temizle(s);
        if (metin) bloklar.push({ metin, kalin: false });
      }
    }

    const maddeler: MevzuatMadde[] = [];
    let cur: MevzuatMadde | null = null;
    let bekleyenBaslik = '';

    for (let i = 0; i < bloklar.length; i++) {
      const blok = bloklar[i];
      let metin = blok.metin;

      // Bazı kaynaklarda başlık ile "MADDE 1-" aynı paragrafta gelir.
      if (!maddeRe.test(metin)) {
        const yer = metin.search(satirIciMaddeRe);
        if (yer > 0) {
          const onek = metin.slice(0, yer).trim();
          metin = metin.slice(yer).trim();
          if (baslikAdayi(onek)) bekleyenBaslik = onek;
          else if (cur) cur.fikralar.push(onek);
        }
      }

      const mm = maddeRe.exec(metin);
      if (mm) {
        const prefix = mm[1];
        const mNo = mm[2];
        const rest = mm[3].trim();
        const ekMi = /ek|geçici|mükerrer/i.test(prefix);
        const id = (ekMi ? (/geçici/i.test(prefix) ? 'gecici' : 'ek') : 'm') + mNo.toLowerCase().replace(/\//g, '');
        cur = {
          id,
          no: ekMi ? `${prefix.replace(/\s+Madde$/i, '').trim()} Madde ${mNo}` : mNo,
          baslik: bekleyenBaslik || `Madde ${mNo}`,
          kapsam: '',
          fikralar: rest ? [`Madde ${mNo} – ${rest}`] : [],
          isaretler: [],
        };
        maddeler.push(cur);
        bekleyenBaslik = '';
        continue;
      }

      const sonrakiMadde = i + 1 < bloklar.length && maddeRe.test(bloklar[i + 1].metin);
      if ((blok.kalin || sonrakiMadde) && baslikAdayi(metin)) {
        bekleyenBaslik = metin;
      } else if (cur) {
        cur.fikralar.push(metin);
      }
    }

    for (const m of maddeler) {
      const govde = m.fikralar.join(' ');
      if (/arabulucu(?:ya|luğa)/i.test(govde)) {
        m.isaretler.push({ tur: 'arabuluculuk', ad: 'Arabuluculuk', not: 'Arabuluculuk süreci içerir (6325 s. Kanun kapsamı).' });
      }
      if (/şik[âa]yet(?:i|ine)?\s+(?:üzerine|bağlı)/i.test(govde)) {
        m.isaretler.push({ tur: 'sikayet', ad: 'Şikâyete Tabi', not: 'Soruşturma/kovuşturma için şikâyet koşulu aranır.' });
      }
      if (/uzlaşma/i.test(govde)) {
        m.isaretler.push({ tur: 'uzlasma', ad: 'Uzlaşma', not: 'Metinde uzlaşmaya atıf bulunmaktadır (CMK m. 253).' });
      }
      if (/(?:iki\s+yıl|bir\s+yıl|altı\s+ay)(?:a|e)?\s+kadar\s+hapis|adl[îi]\s+para\s+ceza/i.test(govde)) {
        m.isaretler.push({ tur: 'basit', ad: 'Basit Yargılama', not: 'Üst sınırı 2 yıl veya daha az hapis ya da adlî para cezası içeren fıkra tespit edildi (CMK m. 251).' });
      }
    }

    const hamAd = temizle(kisaAd);
    const temizAd = hamAd.replace(new RegExp(`^${no}\\s*sayılı\\s*`, 'i'), '').trim();

    return {
      no,
      kisaAd: temizAd || `${no} SK`,
      ad: temizAd || 'Mevzuat',
      tur,
      tertip,
      kabulTarihi: '',
      rgTarih: '',
      rgSayi: '',
      mevzuatUrl: `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${no}&MevzuatTur=${tur}&MevzuatTertip=${tertip}`,
      surumHash: 'ozel',
      maddeSayisi: maddeler.length,
      bolumler: [],
      maddeler,
    };
  }

  function ozelKanunuKaydetVeAc(k: MevzuatKanun) {
    if (!k.maddeler.length) {
      cekDurumEl.textContent = 'Ayrıştırılabilir madde bulunamadı ("Madde 1 – ..." biçiminde metin gerekli).';
      cekDurumEl.hidden = false;
      return;
    }
    ozelDepo.kanunlar = ozelDepo.kanunlar ?? {};
    ozelDepo.kanunlar[k.no] = k;
    yazOzel(ozelDepo);
    ozelKanunSecenekleriniGuncelle();
    ozelKanunCiz(k);
    ekleModalKapat();
    durum.textContent = `${k.no} · ${k.kisaAd}: ${k.maddeSayisi} madde tarayıcıya eklendi ve açıldı.`;
  }

  cekForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const no = cekNoEl.value.trim();
    const tur = Number(cekTurEl.value) || 1;
    const tertip = Number(cekTertipEl.value) || 5;
    const ad = cekAdEl.value.trim();
    if (!/^\d{1,6}$/.test(no)) return;

    resmiBaglantiGuncelle();
    cekBtn.disabled = true;
    cekDurumEl.hidden = false;
    cekDurumEl.textContent = `mevzuat.gov.tr üzerinden ${no} sayılı mevzuat çekiliyor…`;

    try {
      const r = await fetch(`${CEK_API}?no=${encodeURIComponent(no)}&tur=${tur}&tertip=${tertip}`, {
        signal: AbortSignal.timeout(20000),
      });
      const veri = (await r.json()) as { html?: string; error?: string };
      if (!r.ok || !veri.html) throw new Error(veri.error || 'Veri alınamadı.');
      cekDurumEl.textContent = 'Maddeler ayrıştırılıyor…';
      const kanunObj = ozelMetinAyristir(no, ad, tur, tertip, veri.html);
      ozelKanunuKaydetVeAc(kanunObj);
    } catch {
      cekDurumEl.textContent =
        'Doğrudan sunucu çekimi şu an yanıt vermedi (çevrimdışı veya kurum erişim engeli). Yukarıdaki "Resmî Metni Aç" bağlantısından metni kopyalayıp aşağıdaki alana yapıştırabilirsiniz.';
    } finally {
      cekBtn.disabled = false;
    }
  });

  yapistirUygulaBtn.addEventListener('click', () => {
    const no = cekNoEl.value.trim() || '9999';
    const tur = Number(cekTurEl.value) || 1;
    const tertip = Number(cekTertipEl.value) || 5;
    const ad = cekAdEl.value.trim() || `${no} Özel`;
    const metin = yapistirTextEl.value.trim();
    if (!metin) return;
    const kanunObj = ozelMetinAyristir(no, ad, tur, tertip, metin);
    ozelKanunuKaydetVeAc(kanunObj);
  });

  duzForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const no = duzKanunEl.value.trim() || aktifKanunNo;
    const id = duzIdEl.value.trim();
    if (!id) return;
    const isaretler: MaddeIsareti[] = duzTurChks
      .filter((chk) => chk.checked)
      .map((chk) => {
        const tur = chk.value as IsaretTuru;
        const meta = ISARET_META[tur];
        return {
          tur,
          ad: meta.ad,
          not: duzNotEl.value.trim() || meta.aciklama,
        };
      });
    const fikralar = duzMetinEl.value
      .split(/\r?\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const kayit = {
      baslik: duzBaslikEl.value.trim() || undefined,
      fikralar: fikralar.length ? fikralar : undefined,
      gerekce: duzGerekceEl.value.trim() || undefined,
      isaretler,
    };
    ozelDepo.duzenlemeler = ozelDepo.duzenlemeler ?? {};
    ozelDepo.duzenlemeler[`${no}:${id}`] = kayit;
    yazOzel(ozelDepo);

    const card = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (card && no === aktifKanunNo) {
      maddeKartiYenidenCiz(card, no, id, kayit);
      uygula();
    }
    ekleModalKapat();
  });

  duzSifirlaBtn.addEventListener('click', () => {
    const no = duzKanunEl.value.trim() || aktifKanunNo;
    const id = duzIdEl.value.trim();
    if (ozelDepo.duzenlemeler?.[`${no}:${id}`]) {
      delete ozelDepo.duzenlemeler[`${no}:${id}`];
      yazOzel(ozelDepo);
      location.reload();
    }
  });

  // İlk kurulum
  ozelKanunSecenekleriniGuncelle();
  kayitliDuzenlemeleriUygula();
  favoriArayuzuYenile();
  sayfaAtiflariniIndeksle();
  atifTetikleyicileriniHazirla(root);
  uygula();
}
