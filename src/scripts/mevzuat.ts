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

  atlaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const hedef = atlaInput.value.trim().toLocaleLowerCase('tr-TR').replace(/^madde\s+/i, '').replace(/^m/, '');
    if (!hedef) return;
    const maddeler = maddeElemanlari();
    const bulunan =
      maddeler.find((el) => el.dataset.mevNo === hedef) ??
      maddeler.find((el) => el.dataset.mevId === `m${hedef}` || el.dataset.mevId === hedef || el.dataset.mevNo?.includes(hedef));
    if (bulunan) {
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
      bulunan.scrollIntoView({ behavior: 'smooth', block: 'start' });
      aracSorgulandi(['madde', bulunan.id]);
    }
  });

  // ---- Madde eylemleri: Kopyala, Kalıcı Bağlantı (#), Favori (☆/★), Düzenle (✎) ----
  root.addEventListener('click', async (e) => {
    const target = e.target as Element;

    const kopyalaBtn = target.closest<HTMLButtonElement>('[data-mev-kopyala]');
    if (kopyalaBtn) {
      const card = root.querySelector<HTMLElement>(`#${CSS.escape(kopyalaBtn.dataset.mevKopyala!)}`);
      if (!card) return;
      const baslik = card.querySelector('h3')?.textContent?.trim() ?? '';
      const govde = [...card.querySelectorAll('.mev-madde__govde p')].map((p) => p.textContent?.trim()).join('\n');
      try {
        await navigator.clipboard.writeText(`${baslik}\n${govde}`);
        void aracKullanildi('mini-mevzuat');
        const eski = kopyalaBtn.textContent;
        kopyalaBtn.textContent = 'Kopyalandı';
        setTimeout(() => { kopyalaBtn.textContent = eski; }, 1400);
      } catch {
        /* pano erişimi kapalı */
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
    const htmlMi = /<p\b|<div\b|<br\b/i.test(hamHtmlVeyaMetin);
    let satirlar: string[] = [];
    if (htmlMi) {
      const doc = new DOMParser().parseFromString(hamHtmlVeyaMetin, 'text/html');
      satirlar = [...doc.querySelectorAll('p, li')]
        .map((p) => p.textContent?.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim() || '')
        .filter(Boolean);
    }
    if (!satirlar.length) {
      satirlar = hamHtmlVeyaMetin
        .split(/\r?\n+/)
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const maddeler: MevzuatMadde[] = [];
    const maddeRe = /^(Ek\s+Madde|Geçici\s+Madde|Mükerrer\s+Madde|Madde|MADDE)\s+(\d+(?:\/[A-Za-zÇĞİÖŞÜçğıöşü]+)?)\s*[-–—:]?\s*(.*)$/;
    let cur: MevzuatMadde | null = null;

    for (const s of satirlar) {
      const mm = maddeRe.exec(s);
      if (mm) {
        const prefix = mm[1];
        const mNo = mm[2];
        const rest = mm[3].trim();
        const id = (/ek/i.test(prefix) ? 'ek' : /geçici|gecici/i.test(prefix) ? 'gecici' : 'm') + mNo.toLowerCase().replace('/', '');
        cur = {
          id,
          no: /ek|geçici/i.test(prefix) ? `${prefix} ${mNo}` : mNo,
          baslik: `Madde ${mNo}`,
          kapsam: '',
          fikralar: rest ? [`Madde ${mNo} – ${rest}`] : [],
          isaretler: [],
        };
        maddeler.push(cur);
      } else if (cur) {
        cur.fikralar.push(s);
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

    return {
      no,
      kisaAd: kisaAd || `${no} SK`,
      ad: `${no} sayılı Mevzuat (mevzuat.gov.tr)`,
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
