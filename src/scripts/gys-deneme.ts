// Deneme sınavı motoru. Normal çalışmadan ayrıdır: sınav bitene kadar doğru/yanlış, açıklama ve topluluk verisi
// gösterilmez; cevap değiştirilebilir, soru işaretlenebilir, süre gerçek saatle işler (sayfa yenilense de durmaz).
import type { GysSoru, HazirSoru } from '../lib/gys-motor';
import { cevapDogruMu, denemeDegerlendir, paketAc, sureMetni, type DenemeOzeti, type Oturum } from '../lib/gys-calisma';
import { soruDuzMetin, soruMetniHtml } from '../lib/gys-soru-bicim';

export interface DenemeAyar {
  sahne: HTMLElement;
  sonucEl: HTMLElement;
  soruBul: (id: string) => GysSoru | undefined;
  kanunKisa: (id: string) => string;
  oturumKaydet: (o: Oturum | null) => void;
  /** Bitişte: cevaplanan her soru kişisel istatistiğe ve ilk cevap olarak topluluğa işlenir. */
  cevaplariIsle: (kayitlar: { hazir: HazirSoru; cevap: string; dogru: boolean }[], ozet: DenemeOzeti, anahtar: string) => void;
  odakAc: (el: HTMLElement, hash: string) => void;
  odakKapat: () => void;
  baslik: (metin: string | null) => void;
  calis: (sorular: GysSoru[], ad: string) => void;
  yeniDeneme: () => void;
  toplulukHtml: (hazir: HazirSoru) => Promise<string>;
  aciklamaHtml: (hazir: HazirSoru, cevap: string) => string;
  tavsiyeHtml?: (hazir: HazirSoru[], cevaplar: Record<string, string>) => string;
  tavsiyeBagla?: (kapsayici: HTMLElement) => void;
}

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function denemeKur(a: DenemeAyar) {
  const { sahne, sonucEl } = a;
  let o: Oturum | null = null;
  let hazir: HazirSoru[] = [];
  let saat: ReturnType<typeof setInterval> | null = null;
  let onayAcik = false;

  const q = <T extends HTMLElement>(s: string) => sahne.querySelector<T>(s)!;

  function kaydet() {
    if (!o) return;
    o.guncelleme = Date.now();
    a.oturumKaydet(o);
  }

  function kalanSn() {
    return o?.bitis ? Math.max(0, Math.ceil((o.bitis - Date.now()) / 1000)) : 0;
  }

  function saatYaz() {
    const el = sahne.querySelector('[data-gys-deneme-saat]');
    if (el) el.textContent = sureMetni(kalanSn());
    if (o && kalanSn() <= 0) bitir(true);
  }

  function cevap(i: number) {
    return o?.cevaplar[String(i)];
  }

  function ciz() {
    if (!o) return;
    const h = hazir[o.idx];
    const n = hazir.length;
    const cevapli = hazir.filter((_, i) => cevap(i)).length;
    const isaretli = new Set(o.isaretli ?? []);
    const secili = new Set((cevap(o.idx) ?? '').split(',').filter(Boolean));
    q('[data-gys-deneme-ad]').textContent = o.ad;
    q('[data-gys-deneme-sira]').textContent = `Soru ${o.idx + 1} / ${n}`;
    q('[data-gys-deneme-ders]').textContent = a.kanunKisa(h.soru.kanun);
    q<HTMLElement>('[data-gys-deneme-ilerleme]').style.width = `${(cevapli / n) * 100}%`;
    const isaret = q<HTMLButtonElement>('[data-gys-deneme-isaret]');
    isaret.setAttribute('aria-pressed', String(isaretli.has(o.idx)));
    isaret.textContent = isaretli.has(o.idx) ? 'İşaretli · Kaldır' : 'Soruyu işaretle';
    q('[data-gys-deneme-metin]').innerHTML = soruMetniHtml(h.soru.soru);
    q('[data-gys-deneme-siklar]').innerHTML =
      (h.cokluSecim ? `<p class="gys-ipucu">Birden fazla doğru şıkkı işaretle (${h.dogruHarfler.length} doğru şık).</p>` : '') +
      h.siklar
        .map(
          (s) =>
            `<button type="button" class="gys-sik${secili.has(s.harf) ? ' is-secili' : ''}" data-gys-deneme-sik="${s.harf}" aria-pressed="${secili.has(s.harf)}"><strong>${s.harf}</strong><span>${esc(s.metin)}</span></button>`
        )
        .join('');
    q<HTMLButtonElement>('[data-gys-deneme-temizle]').hidden = !secili.size;
    q('[data-gys-deneme-harita-ozet]').textContent = `${cevapli} cevaplı · ${n - cevapli} boş · ${isaretli.size} işaretli`;
    q('[data-gys-deneme-harita]').innerHTML = hazir
      .map((_, i) => {
        const durum = [cevap(i) ? 'is-cevapli' : 'is-bos', isaretli.has(i) ? 'is-isaretli' : '', i === o!.idx ? 'is-aktif' : ''].join(' ');
        const etiket = `${i + 1}. soru: ${cevap(i) ? 'cevaplı' : 'boş'}${isaretli.has(i) ? ', işaretli' : ''}`;
        return `<button type="button" class="${durum}" data-gys-deneme-git="${i}" aria-label="${etiket}"${i === o!.idx ? ' aria-current="true"' : ''}>${i + 1}</button>`;
      })
      .join('');
    q<HTMLButtonElement>('[data-gys-deneme-onceki]').disabled = o.idx === 0;
    q<HTMLButtonElement>('[data-gys-deneme-sonraki]').disabled = o.idx >= n - 1;
    const onay = q('[data-gys-deneme-onay]');
    onay.hidden = !onayAcik;
    if (onayAcik) {
      onay.innerHTML = `<p><strong>Sınavı bitirmek istiyor musun?</strong> ${n - cevapli} boş, ${isaretli.size} işaretli soru var. Bitirdikten sonra cevaplar değiştirilemez.</p>
        <div class="gys-satir"><button type="button" class="btn" data-gys-deneme-bitir-onay>Sınavı bitir</button><button type="button" class="btn btn--quiet" data-gys-deneme-bitir-vazgec>Sınava dön</button></div>`;
    }
    a.baslik(`Deneme · Soru ${o.idx + 1} / ${n}`);
    saatYaz();
  }

  function sec(harf: string) {
    if (!o) return;
    const h = hazir[o.idx];
    const k = String(o.idx);
    if (h.cokluSecim) {
      const set = new Set((o.cevaplar[k] ?? '').split(',').filter(Boolean));
      set.has(harf) ? set.delete(harf) : set.add(harf);
      if (set.size) o.cevaplar[k] = [...set].sort().join(',');
      else delete o.cevaplar[k];
    } else {
      o.cevaplar[k] = harf;
    }
    kaydet();
    ciz();
  }

  function git(i: number) {
    if (!o) return;
    o.idx = Math.max(0, Math.min(hazir.length - 1, i));
    onayAcik = false;
    kaydet();
    ciz();
    window.scrollTo(0, 0);
  }

  function bitir(sureDoldu = false) {
    if (!o) return;
    if (saat) clearInterval(saat);
    saat = null;
    const sonuc = denemeDegerlendir(hazir, o.cevaplar);
    const sureSn = Math.round(((o.sureDk ?? 0) * 60 * 1000 - Math.max(0, (o.bitis ?? 0) - Date.now())) / 1000);
    const tam = Boolean(o.resmiAdet && hazir.length >= o.resmiAdet);
    const ozet: DenemeOzeti = {
      tarih: new Date().toISOString(),
      ad: o.ad,
      toplam: sonuc.toplam,
      dogru: sonuc.dogru,
      yanlis: sonuc.yanlis,
      bos: sonuc.bos,
      puan: sonuc.puan,
      sureSn: Math.max(0, sureSn),
      tam,
    };
    const kayitlar = hazir
      .map((h, i) => ({ hazir: h, cevap: cevap(i) ?? '', dogru: cevapDogruMu(h, cevap(i) ?? '') }))
      .filter((x) => x.cevap);
    const biten = o;
    o = null;
    a.oturumKaydet(null);
    a.cevaplariIsle(kayitlar, ozet, biten.anahtar);
    sonucCiz(biten, ozet, sureDoldu);
  }

  function sonucCiz(biten: Oturum, s: DenemeOzeti, sureDoldu: boolean) {
    sahne.hidden = true;
    const isaretli = new Set(biten.isaretli ?? []);
    const baraj = biten.baraj ?? 60;
    const degerlendirme = s.tam
      ? `Resmî baraj puanı ${baraj}. Bu denemede ${s.puan} puan: ${s.puan >= baraj ? 'barajın üzerinde' : 'barajın altında'}.`
      : `Deneme resmî soru sayısından (${biten.resmiAdet ?? '—'}) az soruyla yapıldığı için baraj değerlendirmesi yapılmadı.`;
    const satirlar = hazir
      .map((h, i) => {
        const c = biten.cevaplar[String(i)] ?? '';
        const durum = !c ? 'bos' : cevapDogruMu(h, c) ? 'dogru' : 'yanlis';
        const isaret = durum === 'dogru' ? '✓' : durum === 'yanlis' ? '×' : '–';
        const metin = (harfler: string) =>
          harfler
            .split(',')
            .filter(Boolean)
            .map((x) => `${x}) ${esc(h.siklar.find((y) => y.harf === x)?.metin ?? '')}`)
            .join('; ');
        const duzSoru = soruDuzMetin(h.soru.soru);
        return `<li class="gys-dsonuc__soru is-${durum}${isaretli.has(i) ? ' is-isaretli' : ''}" data-durum="${durum}" data-isaretli="${isaretli.has(i)}">
          <details data-gys-dsonuc-ayrinti="${i}"${durum === 'yanlis' ? ' open' : ''}>
            <summary><span class="gys-dsonuc__isaret" aria-hidden="true">${isaret}</span><span><b class="num">${i + 1}.</b> ${esc(duzSoru.length > 150 ? `${duzSoru.slice(0, 150)}…` : duzSoru)}</span></summary>
            <div class="gys-dsonuc__icerik">
              <p class="gys-soru-metin">${soruMetniHtml(h.soru.soru)}</p>
              <p><strong>Cevabın:</strong> ${c ? metin(c) : 'Boş bırakıldı'}</p>
              <p><strong>Doğru cevap:</strong> ${metin(h.dogruHarfler.join(','))}</p>
              ${a.aciklamaHtml(h, c)}
              <div data-gys-dsonuc-topluluk></div>
            </div>
          </details></li>`;
      })
      .join('');
    sonucEl.innerHTML = `
      <div class="gys-odak__ust"><button type="button" class="gys-odak__cik" data-gys-dsonuc-cik>← Çalışma alanı</button><div class="gys-odak__baslik"><strong>Deneme sonucu</strong><span>${esc(biten.ad)}</span></div></div>
      <div class="gys-odak__govde">
        ${sureDoldu ? '<p class="gys-uyari" role="status">Süre doldu; deneme otomatik olarak bitirildi.</p>' : ''}
        <div class="gys-olcu gys-olcu--sonuc">
          <div><span>Puan</span><strong class="num">${s.puan}</strong></div>
          <div><span>Doğru</span><strong class="num">${s.dogru}</strong></div>
          <div><span>Yanlış</span><strong class="num">${s.yanlis}</strong></div>
          <div><span>Boş</span><strong class="num">${s.bos}</strong></div>
          <div><span>Süre</span><strong class="num">${sureMetni(s.sureSn)}</strong></div>
        </div>
        <p>${esc(degerlendirme)}</p>
        ${a.tavsiyeHtml?.(hazir, biten.cevaplar) ?? ''}
        <div class="gys-filtreler" role="group" aria-label="Sonuç süzgeci">
          <button type="button" class="gys-filtre" data-gys-dsonuc-suz="tumu" aria-pressed="true">Tümü (${s.toplam})</button>
          <button type="button" class="gys-filtre" data-gys-dsonuc-suz="yanlis" aria-pressed="false">Yanlışlar (${s.yanlis})</button>
          <button type="button" class="gys-filtre" data-gys-dsonuc-suz="bos" aria-pressed="false">Boşlar (${s.bos})</button>
          <button type="button" class="gys-filtre" data-gys-dsonuc-suz="isaretli" aria-pressed="false">İşaretliler (${isaretli.size})</button>
        </div>
        <ol class="gys-dsonuc">${satirlar}</ol>
      </div>
      <div class="gys-odak__alt">
        ${s.yanlis + s.bos ? `<button type="button" class="btn" data-gys-dsonuc-calis>Yanlış ve boşları çalış (${s.yanlis + s.bos})</button>` : ''}
        <button type="button" class="btn btn--quiet" data-gys-dsonuc-yeni>Yeni deneme</button>
      </div>`;
    a.odakAc(sonucEl, '#deneme-sonuc');
    a.baslik(`Deneme sonucu ${s.dogru}/${s.toplam}`);
    a.tavsiyeBagla?.(sonucEl);
    sonucEl.querySelectorAll<HTMLDetailsElement>('[data-gys-dsonuc-ayrinti]').forEach((d) =>
      d.addEventListener(
        'toggle',
        async () => {
          if (!d.open) return;
          const hedef = d.querySelector<HTMLElement>('[data-gys-dsonuc-topluluk]');
          if (hedef && !hedef.dataset.yuklendi) {
            hedef.dataset.yuklendi = '1';
            hedef.innerHTML = await a.toplulukHtml(hazir[Number(d.dataset.gysDsonucAyrinti)]);
          }
        },
        { passive: true }
      )
    );
    sonucEl.querySelector('[data-gys-dsonuc-cik]')?.addEventListener('click', () => a.odakKapat());
    sonucEl.querySelector('[data-gys-dsonuc-yeni]')?.addEventListener('click', () => a.yeniDeneme());
    sonucEl.querySelector('[data-gys-dsonuc-calis]')?.addEventListener('click', () => {
      const liste = hazir.filter((h, i) => !cevapDogruMu(h, biten.cevaplar[String(i)] ?? '')).map((h) => h.soru);
      a.calis(liste, 'Deneme yanlış ve boşları');
    });
    sonucEl.querySelectorAll<HTMLButtonElement>('[data-gys-dsonuc-suz]').forEach((b) =>
      b.addEventListener('click', () => {
        const f = b.dataset.gysDsonucSuz!;
        sonucEl.querySelectorAll('[data-gys-dsonuc-suz]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        sonucEl.querySelectorAll<HTMLElement>('.gys-dsonuc__soru').forEach((li) => {
          li.hidden = f === 'tumu' ? false : f === 'isaretli' ? li.dataset.isaretli !== 'true' : li.dataset.durum !== f;
        });
      })
    );
  }

  // Olaylar
  sahne.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b || !o) return;
    if (b.dataset.gysDenemeSik) sec(b.dataset.gysDenemeSik);
    else if (b.dataset.gysDenemeGit !== undefined) git(Number(b.dataset.gysDenemeGit));
    else if (b.hasAttribute('data-gys-deneme-onceki')) git(o.idx - 1);
    else if (b.hasAttribute('data-gys-deneme-sonraki')) git(o.idx + 1);
    else if (b.hasAttribute('data-gys-deneme-temizle')) {
      delete o.cevaplar[String(o.idx)];
      kaydet();
      ciz();
    } else if (b.hasAttribute('data-gys-deneme-isaret')) {
      const set = new Set(o.isaretli ?? []);
      set.has(o.idx) ? set.delete(o.idx) : set.add(o.idx);
      o.isaretli = [...set].sort((x, y) => x - y);
      kaydet();
      ciz();
    } else if (b.hasAttribute('data-gys-deneme-bitir')) {
      onayAcik = true;
      ciz();
      sahne.querySelector<HTMLElement>('[data-gys-deneme-bitir-onay]')?.focus();
    } else if (b.hasAttribute('data-gys-deneme-bitir-onay')) bitir();
    else if (b.hasAttribute('data-gys-deneme-bitir-vazgec')) {
      onayAcik = false;
      ciz();
    } else if (b.hasAttribute('data-gys-deneme-cik')) {
      // Çıkış denemeyi bitirmez; süre işlemeye devam eder ve ana sayfadan dönülebilir.
      kapat();
      a.odakKapat();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!o || sahne.hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
    const k = e.key.toLowerCase();
    const harf: Record<string, string> = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E' };
    if (harf[k] && hazir[o.idx]?.siklar.some((s) => s.harf === harf[k])) {
      e.preventDefault();
      sec(harf[k]);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      git(o.idx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      git(o.idx - 1);
    } else if (k === 'm') {
      sahne.querySelector<HTMLButtonElement>('[data-gys-deneme-isaret]')?.click();
    }
  });

  function kapat() {
    if (saat) clearInterval(saat);
    saat = null;
    onayAcik = false;
  }

  /** Yeni ya da kaydedilmiş denemeyi açar. Süresi dolmuş kayıt doğrudan sonuçlanır. */
  function ac(oturum: Oturum) {
    o = oturum;
    hazir = oturum.sorular.map((p) => paketAc(p, a.soruBul)).filter((x): x is HazirSoru => Boolean(x));
    if (!hazir.length) {
      o = null;
      a.oturumKaydet(null);
      return false;
    }
    onayAcik = false;
    sonucEl.hidden = true;
    a.odakAc(sahne, '#deneme');
    if (kalanSn() <= 0) {
      bitir(true);
      return true;
    }
    ciz();
    if (saat) clearInterval(saat);
    saat = setInterval(saatYaz, 500);
    kaydet();
    return true;
  }

  return { ac, kapat, acikMi: () => Boolean(o) && !sahne.hidden };
}
