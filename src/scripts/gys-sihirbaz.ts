// Sınav seçim sihirbazı. Adımlar veri ağacından türetilir: seçilen düğümün seçilebilir çocuğu varsa yeni adım açılır,
// derinlik sınırı yoktur. Her adımda arama, önceki adıma dönüş, "bu seviyenin tamamı" ve bütün katalogda arama vardır.
import type { GysAgacDugum } from '../lib/gys-motor';
import { adimEtiketi, secilebilirCocuklar, sihirbazYolu, yolBul } from '../lib/gys-kategori';
import { normalize } from '../lib/normalize';

export interface SihirbazAyar {
  kapsayici: HTMLDialogElement;
  ic: HTMLElement;
  kok: GysAgacDugum;
  sadeAd: (ad: string) => string;
  soruSayisi: (d: GysAgacDugum) => number;
  tamDeneme?: (d: GysAgacDugum) => boolean;
  /** Seçim tamamlandığında (kapsam düğümü kimliği). */
  secildi: (id: string) => void;
}

const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function sihirbazKur(a: SihirbazAyar) {
  const { kapsayici, ic, kok, sadeAd, soruSayisi } = a;
  /** Seçilen düğüm kimlikleri (kök hariç). adim = şu an seçim yapılan derinlik. */
  let yol: string[] = [];
  let adim = 0;
  let sorgu = '';
  let kapatilabilir = false;
  let oncekiOdak: HTMLElement | null = null;

  const dugum = (id: string) => yolBul(kok, id).at(-1);
  const ustDugum = (i: number): GysAgacDugum => (i === 0 ? kok : dugum(yol[i - 1]) ?? kok);

  // Dersleri seçim ağacının dışına taşımadan sınavın içinde göster.
  const konular = (d: GysAgacDugum): GysAgacDugum[] =>
    (d.cocuklar ?? []).flatMap((c) => [c, ...konular(c)]);
  const adimAdi = (d: GysAgacDugum) => {
    if (d === kok) return 'Kurum veya sınav';
    if (d.id === 'osym-hukuk-meslek' || d.id === 'mtsk-ehliyet') return 'Sınav';
    return adimEtiketi(d);
  };
  const kaynak = (d: GysAgacDugum & { kapsamKaynakUrl?: string }) => {
    const url = d.kapsamKaynakUrl ?? d.resmiEk2Url;
    return url && /^https:\/\/[a-z0-9.-]+\.(?:gov|edu)\.tr\//i.test(url)
      ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Resmî kaynağı aç ↗</a>`
      : '';
  };
  const icerik = (d: GysAgacDugum) => {
    const adet = soruSayisi(d);
    return adet ? `Bankada ${adet.toLocaleString('tr-TR')} soru` : 'Soru hazırlık aşamasında';
  };
  function kapsamGoster(d: GysAgacDugum) {
    const tumu = konular(d);
    if (!tumu.length || secilebilirCocuklar(d).length) return '';
    const satir = (n: GysAgacDugum): string => {
      const detay = n.cocuklar?.length ? `<ul>${n.cocuklar.map(satir).join('')}</ul>` : '';
      const kota = n.soruKotasi ? `Sınavda ${n.soruKotasi} soru · ` : '';
      return `<li><span>${esc(n.ad)}</span><small>${kota}${icerik(n)}</small>${detay}</li>`;
    };
    const durum = !soruSayisi(d) ? 'Şimdilik yalnızca konu listesini inceleyebilirsiniz.'
      : d.sadeceCalisma || a.tamDeneme?.(d) === false ? 'Konu çalışması yapılabilir. Tam deneme henüz hazır değil.' : '';
    return `<details open class="gys-kapsam-onizle" data-sh-konular>
      <summary>Sınav konuları (${tumu.filter((x) => !x.cocuklar?.length).length})</summary>
      ${durum ? `<p class="gys-ipucu">${durum}</p>` : ''}
      ${d.aciklama ? `<p class="gys-ipucu">${esc(d.aciklama)}</p>` : ''}
      ${kaynak(d)}<ul>${d.cocuklar!.map(satir).join('')}</ul></details>`;
  }

  // Bütün katalogda arama dizini (yol metniyle)
  const dizin: { d: GysAgacDugum; yolMetni: string; anahtar: string }[] = [];
  (function gez(d: GysAgacDugum, ust: string[], aramaYolu: string[] = []) {
    for (const c of secilebilirCocuklar(d)) {
      const ad = sadeAd(c.ad);
      // Görünen kısa ad, SGK ve TKGM gibi parantez içindeki kısaltmaları düşürebilir.
      const hamYol = [...aramaYolu, c.ad];
      const konulari = c.tur === 'unvan' ? konular(c).map((n) => n.ad) : [];
      dizin.push({ d: c, yolMetni: ust.join(' › '), anahtar: normalize([...hamYol, ...konulari].join(' ')) });
      gez(c, [...ust, ad], hamYol);
    }
  })(kok, []);

  function ciz() {
    const ust = ustDugum(adim);
    const secenekler = secilebilirCocuklar(ust);
    // Tek seçenekli adımda seçenek hazır işaretlenir; kullanıcı yine "Devam" ile onaylar.
    if (!yol[adim] && secenekler.length === 1) yol = [...yol.slice(0, adim), secenekler[0].id];
    const etiket = adimAdi(ust);
    const kelimeler = normalize(sorgu).split(/\s+/).filter(Boolean);
    const eslesir = (d: GysAgacDugum) => kelimeler.every((k) => normalize(`${d.ad} ${d.aciklama ?? ''}`).includes(k));
    const gorunen = secenekler.filter(eslesir);
    const genel = kelimeler.length ? dizin.filter((x) =>
      !gorunen.includes(x.d) && kelimeler.every((k) => x.anahtar.includes(k))
    ) : [];
    const aday = yol[adim] ? dugum(yol[adim]) : undefined;
    const secili = aday && (!kelimeler.length || gorunen.includes(aday)) ? aday : undefined;
    const yaprak = secili ? secilebilirCocuklar(secili).length === 0 : false;
    const tamamiSecili = secili === ust;

    const iz = yol
      .slice(0, adim)
      .map((id, i) => {
        const d = dugum(id);
        return `<button type="button" class="gys-iz-satir" data-sh-geri="${i}"><span>${i + 1}. ${esc(adimAdi(ustDugum(i)))}</span><strong>${esc(sadeAd(d?.ad ?? id))}</strong><span class="gys-iz-satir__eylem">Değiştir</span></button>`;
      })
      .join('');

    const secenekHtml = (d: GysAgacDugum) => {
      const altSayi = secilebilirCocuklar(d).length;
      const sec = secili === d;
      return `<button type="button" class="gys-secenek${sec ? ' is-secili' : ''}" aria-pressed="${sec}" data-sh-sec="${esc(d.id)}">
        <span><strong>${esc(sadeAd(d.ad))}</strong><small>${altSayi ? `${altSayi} alt seçenek · ` : ''}${icerik(d)}${d.sinavSoruSayisi ? ` · Sınavda ${d.sinavSoruSayisi} soru${d.sinavSureDk ? `, ${d.sinavSureDk} dk` : ''}` : ''}</small></span>
        <span aria-hidden="true">${sec ? '✓' : '›'}</span></button>${sec ? kapsamGoster(d) : ''}`;
    };

    const tamami =
      adim > 0 && ust.tur === 'sinav' && !ust.sadeceCalisma && secenekler.length > 1 && soruSayisi(ust) > 0 && !kelimeler.length
        ? `<button type="button" class="gys-secenek gys-secenek--tumu${tamamiSecili ? ' is-secili' : ''}" aria-pressed="${tamamiSecili}" data-sh-sec="${esc(ust.id)}" data-sh-tumu>
            <span><strong>${esc(sadeAd(ust.ad))}: tamamı</strong><small>Bu seviyedeki bütün soruları birlikte çalışın, ${soruSayisi(ust).toLocaleString('tr-TR')} benzersiz soru</small></span><span aria-hidden="true">${tamamiSecili ? '✓' : '›'}</span></button>`
        : '';

    const ozet = secili && (yaprak || tamamiSecili) ? yolBul(kok, secili.id).slice(1).map((d) => sadeAd(d.ad)).join(' › ') : '';

    ic.innerHTML = `
      <div class="gys-sihirbaz__ust">
        <span class="gys-ust-etiket">Sınav seçimi, ${adim + 1}. aşama</span>
        <button type="button" class="gys-metin-btn" data-sh-kapat>${kapatilabilir ? 'Kapat' : 'Sınav seçmeden göz at'}</button>
      </div>
      <h2 id="gys-sihirbaz-baslik">${esc(etiket)} seçin</h2>
      <p class="gys-ipucu">Tercihiniz bu tarayıcıda hatırlanır; istatistikleriniz her sınav için ayrı tutulur.</p>
      <div class="gys-iz-liste">${iz}<div class="gys-iz-simdi">${adim + 1}. ${esc(etiket)}</div></div>
      <label class="gys-sihirbaz__ara"><span>${esc(etiket)} ara</span>
        <input type="search" autocomplete="off" data-sh-ara value="${esc(sorgu)}" placeholder="Kurum, sınav, unvan veya konu ara" /></label>
      <div class="gys-secenekler" role="group" aria-label="${esc(etiket)}">
        ${tamami}
        ${gorunen.map(secenekHtml).join('')}
        ${
          genel.length
            ? `<p class="gys-ipucu">Katalogdaki diğer eşleşmeler</p>${genel
                .map(
                  (x) =>
                    `<button type="button" class="gys-secenek" data-sh-git="${esc(x.d.id)}"><span><strong>${esc(sadeAd(x.d.ad))}</strong><small>${esc(x.yolMetni || 'Ana kategori')} · ${icerik(x.d)}</small></span><span aria-hidden="true">›</span></button>`
                )
                .join('')}`
            : !gorunen.length
              ? '<p class="gys-ipucu">Eşleşen seçenek yok. Daha kısa bir sözcük deneyin.</p>'
              : ''
        }
      </div>
      ${ozet ? `<div class="gys-sihirbaz__ozet" role="status">${esc(ozet)}</div>` : ''}
      <div class="gys-sihirbaz__alt">
        <button type="button" class="btn btn--quiet" data-sh-onceki ${adim === 0 ? 'disabled' : ''}>Geri</button>
        ${adim > 0 ? '<button type="button" class="gys-metin-btn" data-sh-sifirla>Seçimi sıfırla</button>' : ''}
        <button type="button" class="btn" data-sh-devam ${secili && (!yaprak || soruSayisi(secili)) ? '' : 'disabled'}>${yaprak || tamamiSecili ? 'Seçimi tamamla' : 'Devam'}</button>
      </div>`;

    const ara = ic.querySelector<HTMLInputElement>('[data-sh-ara]')!;
    ara.addEventListener('input', () => {
      sorgu = ara.value;
      const konum = ara.selectionStart;
      ciz();
      const yeni = ic.querySelector<HTMLInputElement>('[data-sh-ara]')!;
      yeni.focus();
      if (konum !== null) yeni.setSelectionRange(konum, konum);
    });
  }

  function sec(id: string) {
    if (yol[adim] !== id) yol = [...yol.slice(0, adim), id];
    ciz();
    ic.querySelector<HTMLButtonElement>(`[data-sh-sec="${CSS.escape(id)}"]`)?.focus();
  }

  function devam() {
    const id = yol[adim];
    if (!id) return;
    const d = dugum(id);
    const ust = ustDugum(adim);
    if (!d) return;
    if (id === ust.id || !secilebilirCocuklar(d).length) {
      if (!soruSayisi(d)) return;
      tamamla(id);
      return;
    }
    adim++;
    sorgu = '';
    ciz();
    ic.querySelector<HTMLElement>('[data-sh-sec]')?.focus();
  }

  function tamamla(id: string) {
    kapat();
    a.secildi(id);
  }

  ic.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!t) return;
    if (t.dataset.shSec !== undefined) sec(t.dataset.shSec);
    else if (t.hasAttribute('data-sh-sifirla')) {
      yol = [];
      adim = 0;
      sorgu = '';
      ciz();
      ic.querySelector<HTMLElement>('[data-sh-sec]')?.focus();
    } else if (t.dataset.shGeri !== undefined) {
      adim = Number(t.dataset.shGeri);
      sorgu = '';
      ciz();
    } else if (t.hasAttribute('data-sh-onceki') && adim > 0) {
      adim--;
      sorgu = '';
      ciz();
    } else if (t.hasAttribute('data-sh-devam')) devam();
    else if (t.hasAttribute('data-sh-kapat')) kapat();
    else if (t.dataset.shGit) {
      yol = sihirbazYolu(kok, t.dataset.shGit);
      adim = Math.max(0, yol.length - 1);
      sorgu = '';
      sec(t.dataset.shGit);
    }
  });
  ic.addEventListener('dblclick', (e) => {
    if ((e.target as HTMLElement).closest('[data-sh-sec]') && !ic.querySelector('[data-sh-devam]:disabled')) devam();
  });
  kapsayici.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && kapsayici.open) {
      e.preventDefault();
      kapat();
    }
  });
  kapsayici.addEventListener('close', () => {
    document.documentElement.classList.remove('gys-modal-acik');
    const hedef = oncekiOdak && oncekiOdak !== document.body && oncekiOdak.isConnected
      ? oncekiOdak : document.querySelector<HTMLElement>('[data-gys-secim-ac]');
    hedef?.focus();
  });

  function ac(seciliId: string, kapanabilir: boolean) {
    kapatilabilir = kapanabilir;
    oncekiOdak = document.activeElement as HTMLElement | null;
    yol = seciliId === kok.id ? [] : sihirbazYolu(kok, seciliId);
    // Kaldığı son adımdan başlar: seçili düğümün çocuğu varsa bir sonraki adım, yoksa son adım.
    adim = Math.max(0, yol.length - 1);
    sorgu = '';
    ciz();
    if (!kapsayici.open) kapsayici.showModal();
    document.documentElement.classList.add('gys-modal-acik');
    ic.querySelector<HTMLElement>('[aria-pressed="true"], [data-sh-sec]')?.focus();
  }

  function kapat() {
    kapsayici.close();
  }

  return { ac, kapat, acikMi: () => kapsayici.open };
}
