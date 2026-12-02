// Okuma odak ekranları: hatırlatma kartları, kısa notlar (kritik süreler), şifreler ve konu özetleri.
// İçerik mevcut veri dosyalarından gelir (gys-kartlar, gys-sureler, gys-mufredat.kitapciklar); metinler kısaltılmaz.
import { normalize } from '../lib/normalize';

export interface KartKaydi {
  id: string;
  bolumler: string[];
  kanun: string;
  baslik: string;
  ipucu?: string;
  acilim?: string;
  sinir?: string;
  kaynak?: string;
  mevzuatUrl?: string;
  surum?: string;
}
export interface SureKaydi {
  id: string;
  bolumler: string[];
  kanun: string;
  madde?: string;
  konu: string;
  sure: string;
  birim?: string;
  baslangic?: string;
  istisna?: string;
  mevzuatUrl?: string;
  surum?: string;
}
export interface Kitapcik {
  id: string;
  kanun: string;
  baslik: string;
  altBaslik?: string;
  maddeler: { baslik: string; ozet: string }[];
}

export type OkumaTuru = 'kart' | 'sifre' | 'not' | 'ozet';

export interface OkumaAyar {
  el: HTMLElement;
  veri: () => { kartlar: KartKaydi[]; sureler: SureKaydi[]; kitapciklar: Kitapcik[] };
  kanunKisa: (id: string) => string;
  /** Seçili sınavın bölümleri; boşsa bütün içerik. */
  bolumler: () => Set<string>;
  kapsamId: () => string | undefined;
  konum: Record<string, number>;
  kartTekrar: () => Set<string>;
  notKayitli: () => Set<string>;
  degisti: () => void;
  ac: (hash: string) => void;
  kapat: () => void;
  soruCoz: (kanun: string, ad: string) => void;
}

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const BASLIK: Record<OkumaTuru, string> = { kart: 'Hatırlatma kartları', sifre: 'Şifreler', not: 'Kısa notlar', ozet: 'Konu özeti' };

export function okumaKur(a: OkumaAyar) {
  const el = a.el;
  let tur: OkumaTuru = 'kart';
  let kanun = '';
  let sorgu = '';
  let yalnizListem = false;
  let kitapId = '';
  let idx = 0;
  let acik = false;
  const acilanlar = new Set<number>();

  const uygun = <T extends { bolumler: string[] }>(liste: T[]) => {
    const b = a.bolumler();
    if (!b.size) return liste;
    const suz = liste.filter((x) => x.bolumler.some((y) => b.has(y)));
    return suz.length ? suz : liste;
  };

  type Oge = { id: string; kanun: string; ara: string };
  function ogeler(): (KartKaydi | SureKaydi | Kitapcik['maddeler'][number])[] {
    const v = a.veri();
    if (tur === 'ozet') return v.kitapciklar.find((k) => k.id === kitapId)?.maddeler ?? [];
    const kelimeler = normalize(sorgu).split(/\s+/).filter(Boolean);
    const filtre = <T extends Oge>(liste: T[]) =>
      liste.filter((x) => (!kanun || x.kanun === kanun) && kelimeler.every((k) => x.ara.includes(k)));
    if (tur === 'not') {
      const kayitli = a.notKayitli();
      return filtre(
        uygun(v.sureler)
          .filter((s) => !yalnizListem || kayitli.has(s.id))
          .map((s) => ({ ...s, ara: normalize(`${s.konu} ${s.madde ?? ''} ${s.istisna ?? ''} ${s.baslangic ?? ''}`) }))
      );
    }
    const tekrar = a.kartTekrar();
    return filtre(
      uygun(v.kartlar)
        .filter((k) => (tur === 'sifre' ? Boolean(k.ipucu) : true) && (tur !== 'kart' || !yalnizListem || tekrar.has(k.id)))
        .map((k) => ({ ...k, ara: normalize(`${k.baslik} ${k.ipucu ?? ''} ${k.acilim ?? ''} ${k.kaynak ?? ''}`) }))
    );
  }

  const konumAnahtari = () => {
    const id = a.kapsamId();
    return tur === 'ozet' ? `ozet:${kitapId}` : `${id ? `${id}:` : ''}${tur}:${kanun || 'tumu'}`;
  };

  function kanunlar(): string[] {
    const v = a.veri();
    const liste = tur === 'not' ? uygun(v.sureler) : uygun(v.kartlar).filter((k) => tur !== 'sifre' || k.ipucu);
    return [...new Set(liste.map((x) => x.kanun))];
  }

  function kaynakSatiri(x: { mevzuatUrl?: string; surum?: string; kaynak?: string; madde?: string }) {
    const parca = [x.madde || x.kaynak ? esc(x.madde || x.kaynak || '') : '', x.surum ? `Sürüm: ${esc(x.surum)}` : ''].filter(Boolean).join(' · ');
    return `<p class="gys-okuma__kaynak">${parca}${x.mevzuatUrl ? `${parca ? ' · ' : ''}<a href="${esc(x.mevzuatUrl)}" target="_blank" rel="noopener noreferrer">Resmî mevzuat metni ↗</a>` : ''}</p>`;
  }

  function govde(liste: ReturnType<typeof ogeler>): string {
    if (!liste.length) {
      if (tur === 'kart' && yalnizListem) return '<p class="gys-ipucu">Tekrar listende kart yok. Kart okurken “Tekrar listeme ekle” ile ekleyebilirsin.</p>';
      if (tur === 'not' && yalnizListem) return '<p class="gys-ipucu">Kaydettiğin not yok.</p>';
      const mesaj = a.kapsamId() && !sorgu && !kanun
        ? 'Bu kategoriye henüz uygun içerik eklenmedi.'
        : 'Bu süzgeçle içerik bulunamadı.';
      return `<p class="gys-ipucu">${mesaj}</p>`;
    }
    const o = liste[idx];
    if (tur === 'ozet') {
      const m = o as Kitapcik['maddeler'][number];
      const kitap = a.veri().kitapciklar.find((k) => k.id === kitapId)!;
      const icindekiler = kitap.maddeler
        .map((x, i) => `<li><button type="button" class="gys-metin-btn${i === idx ? ' is-aktif' : ''}" data-ok-git="${i}">${esc(x.baslik)}</button></li>`)
        .join('');
      const son = idx === liste.length - 1;
      return `<details class="gys-icindekiler"><summary>İçindekiler · ${kitap.maddeler.length} bölüm</summary><ol>${icindekiler}</ol></details>
        <article class="gys-okuma__metin"><h1>${esc(m.baslik)}</h1>${m.ozet
          .split(/\n+/)
          .filter(Boolean)
          .map((p) => `<p>${esc(p)}</p>`)
          .join('')}</article>
        ${son ? `<div class="gys-okuma__son"><p class="gys-ipucu">Özetin sonuna geldin.</p><button type="button" class="btn" data-ok-soru="${esc(kitap.kanun)}">Bu dersten soru çöz</button></div>` : ''}`;
    }
    if (tur === 'not') {
      const s = o as SureKaydi;
      const kayitli = a.notKayitli().has(s.id);
      return `<article class="gys-not">
        <div class="gys-okuma__meta"><span class="gys-etiket">${esc(a.kanunKisa(s.kanun))}</span><button type="button" class="gys-metin-btn" data-ok-kaydet aria-pressed="${kayitli}">${kayitli ? 'Kaydedildi · Kaldır' : 'Notu kaydet'}</button></div>
        <h1>${esc(s.konu)}</h1>
        <p class="gys-not__sure"><strong class="num">${esc(s.sure)}</strong> ${esc(s.birim ?? '')}</p>
        <dl class="gys-not__dl">
          ${s.baslangic ? `<div><dt>Başlangıç</dt><dd>${esc(s.baslangic)}</dd></div>` : ''}
          ${s.istisna ? `<div class="gys-not__istisna"><dt>İstisna</dt><dd>${esc(s.istisna)}</dd></div>` : ''}
        </dl>
        ${kaynakSatiri(s)}
      </article>`;
    }
    const k = o as KartKaydi;
    if (tur === 'sifre') {
      return `<article class="gys-sifre">
        <div class="gys-okuma__meta"><span class="gys-etiket">${esc(a.kanunKisa(k.kanun))}</span></div>
        <h1>${esc(k.baslik)}</h1>
        <p class="gys-sifre__kod">${esc(k.ipucu ?? '')}</p>
        ${k.acilim ? `<h2>Açılımı</h2><p>${esc(k.acilim)}</p>` : ''}
        ${k.sinir ? `<div class="gys-sifre__istisna"><h2>İstisna ve sınır</h2><p>${esc(k.sinir)}</p></div>` : ''}
        ${kaynakSatiri(k)}
        <p class="gys-okuma__uyari">Şifre yalnız hatırlamaya yardımcıdır; esas olan yürürlükteki mevzuat metnidir.</p>
      </article>`;
    }
    const gosterildi = acilanlar.has(idx);
    const tekrarda = a.kartTekrar().has(k.id);
    return `<article class="gys-hkart">
      <div class="gys-okuma__meta"><span class="gys-etiket">${esc(a.kanunKisa(k.kanun))}</span><button type="button" class="gys-metin-btn" data-ok-tekrar aria-pressed="${tekrarda}">${tekrarda ? 'Tekrar listemde · Çıkar' : 'Tekrar listeme ekle'}</button></div>
      <h1>${esc(k.baslik)}</h1>
      ${
        gosterildi
          ? `<div class="gys-hkart__arka">${k.ipucu ? `<p class="gys-hkart__ipucu">${esc(k.ipucu)}</p>` : ''}${k.acilim ? `<p>${esc(k.acilim)}</p>` : ''}${k.sinir ? `<p class="gys-hkart__sinir"><strong>Dikkat:</strong> ${esc(k.sinir)}</p>` : ''}${kaynakSatiri(k)}</div>`
          : '<button type="button" class="btn" data-ok-goster>Cevabı göster</button>'
      }
    </article>`;
  }

  function ciz() {
    const liste = ogeler();
    idx = Math.min(idx, Math.max(0, liste.length - 1));
    a.konum[konumAnahtari()] = idx;
    a.degisti();
    const toplam = liste.length;
    const baslik = tur === 'ozet' ? a.veri().kitapciklar.find((k) => k.id === kitapId)?.baslik ?? BASLIK.ozet : BASLIK[tur];
    const kanunSec =
      tur === 'ozet'
        ? ''
        : `<label class="gys-okuma__alan"><span>Konu</span><select data-ok-kanun><option value="">Bütün konular</option>${kanunlar()
            .map((k) => `<option value="${esc(k)}"${k === kanun ? ' selected' : ''}>${esc(a.kanunKisa(k))}</option>`)
            .join('')}</select></label>`;
    const ara = tur === 'not' || tur === 'sifre' ? `<label class="gys-okuma__alan gys-okuma__alan--ara"><span>Ara</span><input type="search" data-ok-ara value="${esc(sorgu)}" placeholder="Madde, süre ya da sözcük" /></label>` : '';
    const liste_ = tur === 'kart' || tur === 'not' ? `<label class="gys-okuma__kutu"><input type="checkbox" data-ok-liste ${yalnizListem ? 'checked' : ''} /> <span>${tur === 'kart' ? 'Yalnız tekrar listem' : 'Yalnız kaydettiklerim'}</span></label>` : '';
    el.innerHTML = `
      <div class="gys-odak__ust">
        <button type="button" class="gys-odak__cik" data-ok-cik>← Çık</button>
        <div class="gys-odak__baslik"><strong>${esc(baslik)}</strong><span class="num">${toplam ? `${idx + 1} / ${toplam}` : '0'}</span></div>
      </div>
      <div class="gys-ilerleme-ray" aria-hidden="true"><div class="gys-ilerleme-dolgu" style="width:${toplam ? ((idx + 1) / toplam) * 100 : 0}%"></div></div>
      ${kanunSec || ara || liste_ ? `<div class="gys-okuma__araclar">${kanunSec}${ara}${liste_}</div>` : ''}
      <div class="gys-odak__govde gys-okuma__govde">${govde(liste)}</div>
      <div class="gys-odak__alt">
        <button type="button" class="btn btn--quiet" data-ok-onceki ${idx === 0 ? 'disabled' : ''}>← Önceki</button>
        <button type="button" class="btn" data-ok-sonraki ${toplam ? '' : 'disabled'}>${idx >= toplam - 1 ? 'Bitir' : 'Sonraki →'}</button>
      </div>`;
    const input = el.querySelector<HTMLInputElement>('[data-ok-ara]');
    input?.addEventListener('input', () => {
      sorgu = input.value;
      idx = 0;
      acilanlar.clear();
      const konum = input.selectionStart;
      ciz();
      const yeni = el.querySelector<HTMLInputElement>('[data-ok-ara]');
      yeni?.focus();
      if (yeni && konum !== null) yeni.setSelectionRange(konum, konum);
    });
    el.querySelector<HTMLSelectElement>('[data-ok-kanun]')?.addEventListener('change', (e) => {
      kanun = (e.target as HTMLSelectElement).value;
      idx = a.konum[konumAnahtari()] ?? 0;
      acilanlar.clear();
      ciz();
    });
    el.querySelector<HTMLInputElement>('[data-ok-liste]')?.addEventListener('change', (e) => {
      yalnizListem = (e.target as HTMLInputElement).checked;
      idx = 0;
      acilanlar.clear();
      ciz();
    });
  }

  function git(n: number) {
    const toplam = ogeler().length;
    if (n >= toplam) {
      a.kapat();
      return;
    }
    idx = Math.max(0, n);
    ciz();
    el.scrollTo?.(0, 0);
    window.scrollTo(0, 0);
  }

  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.hasAttribute('data-ok-cik')) a.kapat();
    else if (b.hasAttribute('data-ok-onceki')) git(idx - 1);
    else if (b.hasAttribute('data-ok-sonraki')) git(idx + 1);
    else if (b.hasAttribute('data-ok-goster')) {
      acilanlar.add(idx);
      ciz();
    } else if (b.dataset.okGit !== undefined) git(Number(b.dataset.okGit));
    else if (b.dataset.okSoru) a.soruCoz(b.dataset.okSoru, a.kanunKisa(b.dataset.okSoru));
    else if (b.hasAttribute('data-ok-tekrar')) {
      const k = ogeler()[idx] as KartKaydi;
      const set = a.kartTekrar();
      set.has(k.id) ? set.delete(k.id) : set.add(k.id);
      a.degisti();
      ciz();
    } else if (b.hasAttribute('data-ok-kaydet')) {
      const s = ogeler()[idx] as SureKaydi;
      const set = a.notKayitli();
      set.has(s.id) ? set.delete(s.id) : set.add(s.id);
      a.degisti();
      ciz();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!acik || el.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      git(idx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      git(idx - 1);
    } else if (e.key === 'Escape') a.kapat();
  });

  function ac(yeniTur: OkumaTuru, secenek: { kanun?: string; kitapId?: string } = {}) {
    tur = yeniTur;
    kanun = secenek.kanun ?? '';
    kitapId = secenek.kitapId ?? '';
    sorgu = '';
    yalnizListem = false;
    acilanlar.clear();
    idx = a.konum[konumAnahtari()] ?? 0;
    acik = true;
    a.ac(tur === 'ozet' ? `#oku-ozet-${kitapId}` : `#oku-${tur}`);
    ciz();
    el.querySelector<HTMLElement>('[data-ok-cik]')?.focus({ preventScroll: true });
  }

  return {
    ac,
    kapandi: () => {
      acik = false;
    },
    sayilar: () => {
      const v = a.veri();
      return { kart: uygun(v.kartlar).length, sifre: uygun(v.kartlar).filter((k) => k.ipucu).length, not: uygun(v.sureler).length };
    },
  };
}
