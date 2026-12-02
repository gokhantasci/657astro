// Sınav seçim sihirbazı. Adımlar veri ağacından türetilir: seçilen düğümün seçilebilir çocuğu varsa yeni adım açılır,
// derinlik sınırı yoktur. Her adımda arama, önceki adıma dönüş, "bu seviyenin tamamı" ve bütün katalogda arama vardır.
import type { GysAgacDugum } from '../lib/gys-motor';
import { adimEtiketi, secilebilirCocuklar, sihirbazYolu, yolBul } from '../lib/gys-kategori';
import { normalize } from '../lib/normalize';

export interface SihirbazAyar {
  kapsayici: HTMLElement;
  ic: HTMLElement;
  kok: GysAgacDugum;
  sadeAd: (ad: string) => string;
  soruSayisi: (d: GysAgacDugum) => number;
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

  // Bütün katalogda arama dizini (yol metniyle)
  const dizin: { d: GysAgacDugum; yolMetni: string; anahtar: string }[] = [];
  (function gez(d: GysAgacDugum, ust: string[]) {
    for (const c of secilebilirCocuklar(d)) {
      const ad = sadeAd(c.ad);
      dizin.push({ d: c, yolMetni: ust.join(' › '), anahtar: normalize(`${c.ad} ${ust.join(' ')} ${c.aciklama ?? ''}`) });
      gez(c, [...ust, ad]);
    }
  })(kok, []);

  function ciz() {
    const ust = ustDugum(adim);
    const secenekler = secilebilirCocuklar(ust);
    // Tek seçenekli adımda seçenek hazır işaretlenir; kullanıcı yine "Devam" ile onaylar.
    if (!yol[adim] && secenekler.length === 1) yol = [...yol.slice(0, adim), secenekler[0].id];
    const etiket = adimEtiketi(ust);
    const kelimeler = normalize(sorgu).split(/\s+/).filter(Boolean);
    const eslesir = (d: GysAgacDugum) => kelimeler.every((k) => normalize(`${d.ad} ${d.aciklama ?? ''}`).includes(k));
    const gorunen = secenekler.filter(eslesir);
    const genel = kelimeler.length && !gorunen.length ? dizin.filter((x) => kelimeler.every((k) => x.anahtar.includes(k))).slice(0, 8) : [];
    const secili = yol[adim] ? dugum(yol[adim]) : undefined;
    const yaprak = secili ? secilebilirCocuklar(secili).length === 0 : false;
    const tamamiSecili = yol[adim] === ust.id;

    const iz = yol
      .slice(0, adim)
      .map((id, i) => {
        const d = dugum(id);
        return `<button type="button" class="gys-iz-satir" data-sh-geri="${i}"><span>${i + 1}. ${esc(adimEtiketi(ustDugum(i)))}</span><strong>${esc(sadeAd(d?.ad ?? id))}</strong><span class="gys-iz-satir__eylem">Değiştir</span></button>`;
      })
      .join('');

    const secenekHtml = (d: GysAgacDugum) => {
      const altSayi = secilebilirCocuklar(d).length;
      const sec = yol[adim] === d.id;
      return `<button type="button" class="gys-secenek${sec ? ' is-secili' : ''}" aria-pressed="${sec}" data-sh-sec="${esc(d.id)}">
        <span><strong>${esc(sadeAd(d.ad))}</strong><small>${altSayi ? `${altSayi} alt seçenek · ` : ''}${soruSayisi(d).toLocaleString('tr-TR')} soru${d.sinavSoruSayisi ? ` · sınav ${d.sinavSoruSayisi} soru, ${d.sinavSureDk ?? 90} dk` : ''}</small></span>
        <span aria-hidden="true">${sec ? '✓' : '›'}</span></button>`;
    };

    const tamami =
      adim > 0 && !kelimeler.length
        ? `<button type="button" class="gys-secenek gys-secenek--tumu${tamamiSecili ? ' is-secili' : ''}" aria-pressed="${tamamiSecili}" data-sh-sec="${esc(ust.id)}" data-sh-tumu>
            <span><strong>${esc(sadeAd(ust.ad))}: tamamı</strong><small>Bu seviyedeki bütün soruları birlikte çalış · ${soruSayisi(ust).toLocaleString('tr-TR')} soru</small></span><span aria-hidden="true">${tamamiSecili ? '✓' : '›'}</span></button>`
        : '';

    const ozet = secili && (yaprak || tamamiSecili) ? yolBul(kok, secili.id).slice(1).map((d) => sadeAd(d.ad)).join(' › ') : '';

    ic.innerHTML = `
      <div class="gys-sihirbaz__ust">
        <span class="gys-ust-etiket">SINAV SEÇİMİ · AŞAMA ${adim + 1}</span>
        ${kapatilabilir ? '<button type="button" class="gys-metin-btn" data-sh-kapat>Kapat ×</button>' : ''}
      </div>
      <h2 id="gys-sihirbaz-baslik">${esc(etiket)} seçin</h2>
      <p class="gys-ipucu">Tercihiniz bu tarayıcıda hatırlanır; istatistikleriniz her sınav için ayrı tutulur.</p>
      <div class="gys-iz-liste">${iz}<div class="gys-iz-simdi">${adim + 1}. ${esc(etiket)}</div></div>
      <label class="gys-sihirbaz__ara"><span>${esc(etiket)} ara</span>
        <input type="search" autocomplete="off" data-sh-ara value="${esc(sorgu)}" placeholder="Ara…" /></label>
      <div class="gys-secenekler" role="group" aria-label="${esc(etiket)}">
        ${tamami}
        ${gorunen.map(secenekHtml).join('')}
        ${
          genel.length
            ? `<p class="gys-ipucu">Bu adımda eşleşme yok; bütün katalogdaki sonuçlar:</p>${genel
                .map(
                  (x) =>
                    `<button type="button" class="gys-secenek" data-sh-git="${esc(x.d.id)}"><span><strong>${esc(sadeAd(x.d.ad))}</strong><small>${esc(x.yolMetni || 'Ana kategori')} · ${soruSayisi(x.d).toLocaleString('tr-TR')} soru</small></span><span aria-hidden="true">›</span></button>`
                )
                .join('')}`
            : !gorunen.length
              ? '<p class="gys-ipucu">Eşleşen seçenek yok. Daha kısa bir sözcük dene.</p>'
              : ''
        }
      </div>
      ${ozet ? `<div class="gys-sihirbaz__ozet" role="status">${esc(ozet)}</div>` : ''}
      <div class="gys-sihirbaz__alt">
        <button type="button" class="btn btn--quiet" data-sh-onceki ${adim === 0 ? 'disabled' : ''}>← Geri</button>
        ${adim > 0 ? '<button type="button" class="gys-metin-btn" data-sh-sifirla>Seçimi sıfırla</button>' : ''}
        <button type="button" class="btn" data-sh-devam ${yol[adim] ? '' : 'disabled'}>${yaprak || tamamiSecili ? 'Seçimi tamamla' : 'Devam →'}</button>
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
    else if (t.dataset.shGit) tamamla(t.dataset.shGit);
  });
  ic.addEventListener('dblclick', (e) => {
    if ((e.target as HTMLElement).closest('[data-sh-sec]')) devam();
  });
  kapsayici.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && kapatilabilir) {
      e.preventDefault();
      kapat();
    } else if (e.key === 'Tab') {
      // Odak penceresi içinde kalır.
      const odaklar = [...ic.querySelectorAll<HTMLElement>('button:not([disabled]), input')];
      if (!odaklar.length) return;
      const ilk = odaklar[0];
      const son = odaklar[odaklar.length - 1];
      if (e.shiftKey && document.activeElement === ilk) {
        e.preventDefault();
        son.focus();
      } else if (!e.shiftKey && document.activeElement === son) {
        e.preventDefault();
        ilk.focus();
      }
    }
  });

  function ac(seciliId: string, kapanabilir: boolean) {
    kapatilabilir = kapanabilir;
    oncekiOdak = document.activeElement as HTMLElement | null;
    yol = seciliId === kok.id ? [] : sihirbazYolu(kok, seciliId);
    // Kaldığı son adımdan başlar: seçili düğümün çocuğu varsa bir sonraki adım, yoksa son adım.
    adim = Math.max(0, yol.length - 1);
    sorgu = '';
    kapsayici.hidden = false;
    document.documentElement.classList.add('gys-modal-acik');
    ciz();
    ic.querySelector<HTMLElement>('[aria-pressed="true"], [data-sh-sec]')?.focus();
  }

  function kapat() {
    kapsayici.hidden = true;
    document.documentElement.classList.remove('gys-modal-acik');
    oncekiOdak?.focus?.();
  }

  return { ac, kapat, acikMi: () => !kapsayici.hidden };
}
