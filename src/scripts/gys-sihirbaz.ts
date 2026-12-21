// Sınav seçim sihirbazı. Adımlar veri ağacından türetilir: seçilen düğümün seçilebilir çocuğu varsa yeni adım açılır,
// derinlik sınırı yoktur. Her adımda arama, önceki adıma dönüş, "bu seviyenin tamamı" ve bütün katalogda arama vardır.
import { planSinavTarihi, sayacMetni, type GysAgacDugum } from '../lib/gys-motor';
import { bugunIstanbul } from './gys-depo';
import { adimEtiketi, secilebilirCocuklar, sihirbazYolu, yolBul } from '../lib/gys-kategori';
import { kurumAgaci, kurumlar, logo } from './gys-kurum';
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
  const { kapsayici, ic, sadeAd, soruSayisi } = a;
  const kok = kurumAgaci(a.kok);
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
    if (d === kok) return 'Kurum';
    if (d.id === 'kurum-adalet' || d.id === 'kurum-meb') return 'Birim veya sınav';
    if (d.id === 'adalet-iidb-icra' || d.id === 'meb' || d.id === 'icisleri-bakanligi') return 'Sınav';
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
    const bugun = bugunIstanbul();
    const plan = planSinavTarihi(yolBul(kok, d.id), undefined, bugun);
    const sayac = plan.tur === 'resmi'
      ? `<p data-sh-sayac><strong>${sayacMetni(plan, bugun)}</strong> · ${plan.tarih.split('-').reverse().join('.')}${plan.saat ? ' · ' + plan.saat + ' TSİ' : ''}</p>` : '';
    if (!tumu.length || secilebilirCocuklar(d).length) return '';
    const satir = (n: GysAgacDugum): string => {
      const detay = n.cocuklar?.length ? `<ul>${n.cocuklar.map(satir).join('')}</ul>` : '';
      const kota = n.soruKotasi ? `Sınavda ${n.soruKotasi} soru · ` : '';
      return `<li><span>${esc(n.ad)}</span><small>${kota}${icerik(n)}</small>${n.kapsamKaynakUrl ? kaynak(n) : ''}${detay}</li>`;
    };
    const durum = !soruSayisi(d) ? (d.id === 'mtsk-esina' ? '657 soru paketi incelemede. MEB denemesini yeni sekmede açabilirsiniz.' : 'Şimdilik yalnızca konu listesini inceleyebilirsiniz.')
      : d.sadeceCalisma || a.tamDeneme?.(d) === false ? 'Konu çalışması yapılabilir. Tam deneme henüz hazır değil.' : '';
    return `<details open class="gys-kapsam-onizle" data-sh-konular>
      <summary>Sınav konuları (${tumu.filter((x) => !x.cocuklar?.length).length})</summary>
      ${sayac}
      ${sayac && d.sinavTakvimi?.length ? '<p class="gys-ipucu"><a href="https://www.osym.gov.tr/Sayfa/SinavTakvimi/tr-TR" target="_blank" rel="noopener noreferrer">ÖSYM sınav takvimi ↗</a> · Konular 2026 kılavuzuna göre gösterilir.</p>' : ''}
      ${durum ? `<p class="gys-ipucu">${durum}</p>` : ''}
      ${d.aciklama ? `<p class="gys-ipucu">${esc(d.aciklama)}</p>` : ''}
      ${kaynak(d)}<ul>${d.cocuklar!.map(satir).join('')}</ul></details>`;
  }

  // Bütün katalogda arama dizini (yol metniyle)
  const dizin: { yol: string[]; d: GysAgacDugum; yolMetni: string; anahtar: string }[] = [];
  (function gez(d: GysAgacDugum, ust: string[], aramaYolu: string[] = [], ids: string[] = []) {
    for (const c of secilebilirCocuklar(d)) {
      const ad = sadeAd(c.ad);
      // Görünen kısa ad, SGK ve TKGM gibi parantez içindeki kısaltmaları düşürebilir.
      const hamYol = [...aramaYolu, c.ad, kurumlar[c.id]?.[2] ?? ''];
      const konulari = c.tur === 'unvan' ? konular(c).map((n) => n.ad) : [];
      dizin.push({ yol: ids, d: c, yolMetni: ust.join(' › '), anahtar: normalize([...hamYol, ...konulari].join(' ')) });
      gez(c, [...ust, ad], hamYol, [...ids, c.id]);
    }
  })(kok, []);

  function ciz() {
    const ust = ustDugum(adim);
    const secenekler = secilebilirCocuklar(ust);
    const etiket = adimAdi(ust);
    const kelimeler = normalize(sorgu).split(/\s+/).filter(Boolean);
    const eslesir = (d: GysAgacDugum) => kelimeler.every((k) => normalize(`${d.ad} ${adim === 0 ? kurumlar[d.id]?.[2] ?? '' : ''}`).includes(k));
    const gorunen = secenekler.filter(eslesir);
    const ilk = adim === 0;
    const kurum = yol[0] ? dugum(yol[0]) : undefined;
    const genel = kelimeler.length && !gorunen.length ? dizin.filter((x) =>
      (ilk || x.yol.length >= adim && x.yol[adim-1] === yol[adim-1]) && kelimeler.every((k) => x.anahtar.includes(k))
    ) : [];
    const aday = yol[adim] ? dugum(yol[adim]) : undefined;
    const secili = aday && (!kelimeler.length || gorunen.includes(aday)) ? aday : undefined;
    const yaprak = secili ? secilebilirCocuklar(secili).length === 0 : false;
    const tamamiSecili = secili === ust;

    const iz = yol.slice(0, adim).map((id, i) => {
      const ad = esc(sadeAd(dugum(id)?.ad ?? id));
      return `<button type="button" data-sh-geri="${i}" aria-label="${ad} seçimini değiştir">${ad}</button>`;
    }).join('<span aria-hidden="true">›</span>');

    const kart = (d:GysAgacDugum) => {
      const resim = logo(d.id);
      const ad = esc(d.ad);
      const alt = kurumlar[d.id]?.[2] ?? '';
      return `<button type="button" class="sh-kurum" data-sh-sec="${esc(d.id)}" aria-pressed="${secili === d}">
        <span class="sh-logo" aria-hidden="true">${resim ? `<img src="${esc(resim)}" width="42" height="42" alt="">` : ad.slice(0,1)}</span>
        <span><strong>${ad}</strong>${alt ? `<small>${esc(alt)}</small>` : ''}</span>
      </button>`;
    };

    const secenekHtml = (d: GysAgacDugum) => {
      const altSayi = secilebilirCocuklar(d).length;
      const sec = secili === d;
      return `<button type="button" class="gys-secenek${sec ? ' is-secili' : ''}" aria-pressed="${sec}" data-sh-sec="${esc(d.id)}">
        <span><strong>${esc(sadeAd(d.ad))}</strong><small>${altSayi ? `${altSayi} ${adimAdi(d).toLocaleLowerCase('tr-TR')} · ${soruSayisi(d).toLocaleString('tr-TR')} benzersiz soru` : icerik(d)}${d.sinavSoruSayisi ? ` · Sınavda ${d.sinavSoruSayisi} soru${d.sinavSureDk ? `, ${d.sinavSureDk} dk` : ''}` : ''}</small></span>
        ${sec ? '<span class="sh-degistir">Değiştir</span>' : '<span aria-hidden="true">›</span>'}</button>`;
    };

    const tamami =
      adim > 0 && ust.tur === 'sinav' && !ust.sadeceCalisma && secenekler.length > 1 && soruSayisi(ust) > 0 && !kelimeler.length
        ? `<button type="button" class="gys-secenek gys-secenek--tumu${tamamiSecili ? ' is-secili' : ''}" aria-pressed="${tamamiSecili}" data-sh-sec="${esc(ust.id)}" data-sh-tumu>
            <span><strong>${esc(sadeAd(ust.ad))}: tamamı</strong><small>Bu seviyedeki bütün soruları birlikte çalışın, ${soruSayisi(ust).toLocaleString('tr-TR')} benzersiz soru</small></span>${tamamiSecili ? '<span class="sh-degistir">Değiştir</span>' : '<span aria-hidden="true">›</span>'}</button>`
        : '';

    const son = secili && (yaprak || tamamiSecili);
    const mebDeneme = son && secili.id === 'mtsk-esina' && !soruSayisi(secili);
    const baslik = son ? 'Seçiminizi inceleyin' : etiket + ' seçin';
    const ipucu = ilk ? 'Kurumunuzu seçin veya doğrudan sınav, unvan ya da konu arayın.' : '';
    const gorsel = !ilk && kurum && logo(kurum.id);
    ic.innerHTML = `
      <div class="gys-sihirbaz__ust">
        <span class="gys-ust-etiket">Sınav seçimi <span aria-hidden="true">·</span> Adım ${adim + 1}</span>
        <button type="button" class="gys-metin-btn" data-sh-kapat>${kapatilabilir ? 'Kapat' : 'Sınav seçmeden göz at'}</button>
      </div>
      ${iz ? `<nav class="sh-iz" aria-label="Seçiminiz">${gorsel ? `<img width="28" height="28" alt="" src="${esc(gorsel)}">` : ''}${iz}</nav>` : ''}
      <h2 id="gys-sihirbaz-baslik" tabindex="-1">${esc(baslik)}</h2>
      ${ipucu ? `<p class="gys-ipucu">${ipucu}</p>` : ''}
      ${son ? `<div class="sh-sonuc">${tamamiSecili ? tamami : secenekHtml(secili)}</div>${kapsamGoster(secili)}` : `
      <label class="gys-sihirbaz__ara">
        <input type="search" autocomplete="off" aria-label="${esc(etiket)} ara" data-sh-ara value="${esc(sorgu)}" placeholder="${ilk ? 'Örn. Adalet, HMGS, zabıt kâtibi' : esc(etiket)+' ara'}" /></label>
      <div class="${ilk && !genel.length ? 'sh-kurumlar' : 'gys-secenekler'}" role="group" aria-label="${esc(etiket)}">
        ${tamami}
        ${gorunen.map(ilk ? kart : secenekHtml).join('')}
        ${genel.length ? genel.map((x) =>
          `<button type="button" class="gys-secenek" data-sh-git="${esc(x.d.id)}"><span><strong>${esc(sadeAd(x.d.ad))}</strong><small>${esc(x.yolMetni)}${secilebilirCocuklar(x.d).length ? '' : ' · '+icerik(x.d)}</small></span><span aria-hidden="true">›</span></button>`
        ).join('') : !gorunen.length ? '<p class="gys-ipucu" role="status">Eşleşme bulunamadı. Daha kısa bir ad deneyin.</p>' : ''}
      </div>` }
      ${ilk ? '' : `<div class="gys-sihirbaz__alt" ${son ? 'data-sh-son' : ''}>
        <button type="button" class="btn btn--quiet" data-sh-onceki>Geri</button>
        <button type="button" class="gys-metin-btn" data-sh-sifirla>Kurum değiştir</button>
        ${mebDeneme ? '<a class="btn" href="https://esinavdeneme.meb.gov.tr/" target="_blank" rel="noopener noreferrer">MEB denemesini aç ↗</a>' : son ? (soruSayisi(secili)
          ? `<button type="button" class="btn" data-sh-devam>Seçimi tamamla</button>`
          : `<button type="button" class="btn" data-sh-kapat>Tamam, kapat</button>`) : ''}
      </div>
      ${son && !mebDeneme && !soruSayisi(secili) ? `<p class="gys-ipucu" role="status">Bu sınavın soruları henüz eklenmedi. Konuları ve resmî kaynağı yukarıda inceleyebilirsiniz.</p>` : ''}
      `}`;

    const ara = ic.querySelector<HTMLInputElement>('[data-sh-ara]');
    if (!ara) return;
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
    if (ic.querySelector('[data-sh-son]') && id === yol[adim]) {
      yol = yol.slice(0, adim);
      adimiAc();
      return;
    }
    yol = [...yol.slice(0,adim), id];
    const d = dugum(id);
    if (d && d !== ustDugum(adim) && secilebilirCocuklar(d).length) adim++;
    sorgu = '';
    adimiAc();
  }

  function adimiAc() {
    ciz();
    kapsayici.scrollTop = 0;
    ic.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
  }

  function devam() {
    const id = yol[adim];
    if (!id) return;
    const d = dugum(id);
    const ust = ustDugum(adim);
    if (!d) return;
    if ((id === ust.id || !secilebilirCocuklar(d).length) && soruSayisi(d)) tamamla(id);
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
      adimiAc();
    } else if (t.dataset.shGeri !== undefined || t.hasAttribute('data-sh-onceki')) {
      const son = !!ic.querySelector('[data-sh-son]');
      adim = t.dataset.shGeri !== undefined ? Number(t.dataset.shGeri) : Math.max(0, adim - (son ? 0 : 1));
      yol = yol.slice(0,adim);
      sorgu = '';
      adimiAc();
    } else if (t.hasAttribute('data-sh-devam')) devam();
    else if (t.hasAttribute('data-sh-kapat')) kapat();
    else if (t.dataset.shGit) {
      yol = sihirbazYolu(kok, t.dataset.shGit);
      adim = Math.max(0, yol.length - 1);
      sorgu = '';
      sec(t.dataset.shGit);
    }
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
    // Kayıtlı gerçek kimliği, yalnız bu ekrana özgü kurum grubunun altında bul.
    adim = Math.max(0, yol.length - 1);
    if (yol.length && secilebilirCocuklar(dugum(seciliId) ?? kok).length) adim = yol.length;
    sorgu = '';
    ciz();
    if (!kapsayici.open) kapsayici.showModal();
    document.documentElement.classList.add('gys-modal-acik');
    kapsayici.scrollTop = 0;
    ic.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
  }

  function kapat() {
    kapsayici.close();
  }

  return { ac, kapat, acikMi: () => kapsayici.open };
}
