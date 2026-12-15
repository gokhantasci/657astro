// Hatırlatma kartları (kullanıcı isteği 02.12.2026): gerçek kart destesi. Sağa/sola kaydırma, dokununca çevirme,
// kartı gizleme, rastgele sıra, cevabın açık ya da dokununca açılması, otomatik oynatma ve isteğe bağlı sesli okuma.
// Sesli okuma tarayıcının Web Speech API'sini kullanır; ses yalnız cihazda üretilir, sunucuya bir şey gitmez.
import { tekrarHesapla, type KartAyar, type TekrarDurumu } from '../lib/gys-calisma';
import type { KartKaydi } from './gys-okuma';

export interface KartlarAyar {
  el: HTMLElement;
  kartlar: () => KartKaydi[];
  kanunKisa: (id: string) => string;
  bolumler: () => Set<string>;
  kategoriyeOzel: () => boolean;
  tekrar: () => Set<string>;
  gizli: () => Set<string>;
  ayar: KartAyar;
  plan?: () => Record<string, TekrarDurumu>;
  bugun?: () => string;
  planPuanla?: (id: string, derece: 1 | 2 | 3 | 4) => void;
  degisti: () => void;
  ac: (hash: string) => void;
  kapat: () => void;
}

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function kartlarKur(a: KartlarAyar) {
  const el = a.el;
  let kanun = '';
  let yalnizTekrar = false;
  let gizlileriGoster = false;
  let zamaniGelen = false;
  let idx = 0;
  let acik = false;
  let oynuyor = false;
  let zaman: number | null = null;
  let sonGizlenen: string | null = null;
  /** Rastgele sıra her açılışta bir kez belirlenir; ekran yenilense de değişmez. */
  let sira = new Map<string, number>();
  const acilan = new Set<string>();

  const konusma = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  const turkceSes = () => konusma?.getVoices().find((v) => v.lang.toLowerCase().startsWith('tr'));

  function deste(): KartKaydi[] {
    const b = a.bolumler();
    let liste = a.kartlar();
    if (b.size) {
      const suz = liste.filter((k) => k.bolumler.some((x) => b.has(x)));
      if (suz.length) liste = suz;
    }
    const gizli = a.gizli();
    const tekrar = a.tekrar();
    liste = liste.filter((k) => (!kanun || k.kanun === kanun) && (gizlileriGoster ? gizli.has(k.id) : !gizli.has(k.id)) && (!yalnizTekrar || tekrar.has(k.id)));
    if (a.ayar.rastgele) liste = [...liste].sort((x, y) => (sira.get(x.id) ?? 0) - (sira.get(y.id) ?? 0));
    const plan = a.plan?.();
    const bugun = a.bugun?.();
    if (plan && bugun && !gizlileriGoster) {
      if (zamaniGelen) liste = liste.filter((k) => plan[k.id]?.sonraki <= bugun);
      liste = [...liste].sort((x, y) => {
        const xTarih = plan[x.id]?.sonraki;
        const yTarih = plan[y.id]?.sonraki;
        const xv = xTarih && xTarih <= bugun ? xTarih : '9999';
        const yv = yTarih && yTarih <= bugun ? yTarih : '9999';
        return xv.localeCompare(yv);
      });
    }
    return liste;
  }

  function kanunlar(): string[] {
    const b = a.bolumler();
    let liste = a.kartlar();
    if (b.size) {
      const suz = liste.filter((k) => k.bolumler.some((x) => b.has(x)));
      if (suz.length) liste = suz;
    }
    return [...new Set(liste.map((k) => k.kanun))];
  }

  const cevapGorunur = (k: KartKaydi) => a.ayar.cevapAcik || acilan.has(k.id);

  function kartHtml(k: KartKaydi) {
    const goster = cevapGorunur(k);
    const tekrarda = a.tekrar().has(k.id);
    const gizli = a.gizli().has(k.id);
    const plan = a.plan?.();
    const bugun = a.bugun?.() ?? '';
    const mevcutPlan = plan?.[k.id];
    const fsrsHtml =
      goster && a.planPuanla && bugun
        ? (() => {
            const z = tekrarHesapla(mevcutPlan, 2, bugun);
            const iy = tekrarHesapla(mevcutPlan, 3, bugun);
            const ko = tekrarHesapla(mevcutPlan, 4, bugun);
            return `<div class="gys-fkart__fsrs" role="group" aria-label="Aralıklı tekrar derecesi">
              <button type="button" class="gys-fsrs-btn is-tekrar" data-kt-fsrs="1"><strong>Tekrar</strong><small>Bugün</small></button>
              <button type="button" class="gys-fsrs-btn" data-kt-fsrs="2"><strong>Zor</strong><small>${z.aralik} gün</small></button>
              <button type="button" class="gys-fsrs-btn is-iyi" data-kt-fsrs="3"><strong>İyi</strong><small>${iy.aralik} gün</small></button>
              <button type="button" class="gys-fsrs-btn is-kolay" data-kt-fsrs="4"><strong>Kolay</strong><small>${ko.aralik} gün</small></button>
            </div>`;
          })()
        : '';
    const arka = `${k.ipucu ? `<p class="gys-fkart__ipucu">${esc(k.ipucu)}</p>` : ''}${k.acilim ? `<p>${esc(k.acilim)}</p>` : ''}${k.sinir ? `<p class="gys-fkart__sinir"><strong>Dikkat:</strong> ${esc(k.sinir)}</p>` : ''}
      <p class="gys-fkart__kaynak">${esc(k.kaynak ?? '')}${k.surum ? ` · Sürüm: ${esc(k.surum)}` : ''}${k.mevzuatUrl ? ` · <a href="${esc(k.mevzuatUrl)}" target="_blank" rel="noopener noreferrer">Resmî metin ↗</a>` : ''}</p>`;
    return `<div class="gys-fkart-deste">
      <article class="gys-fkart${goster ? ' is-acik' : ''}" data-kt-kart tabindex="0" role="group" aria-roledescription="kart" aria-label="${esc(k.baslik)}">
        <div class="gys-fkart__on">
          <span class="gys-etiket">${esc(a.kanunKisa(k.kanun))}</span>
          <h1>${esc(k.baslik)}</h1>
          ${goster ? '' : '<p class="gys-fkart__ipucu-yazi">Cevap için karta dokun ya da boşluk tuşuna bas</p>'}
        </div>
        ${goster ? `<div class="gys-fkart__arka">${arka}</div>` : ''}
      </article>
    </div>
    ${fsrsHtml}
    <div class="gys-fkart__eylem">
      <button type="button" class="gys-metin-btn" data-kt-tekrar aria-pressed="${tekrarda}">${tekrarda ? 'Tekrar listemde · Çıkar' : 'Tekrar listeme ekle'}</button>
      <button type="button" class="gys-metin-btn" data-kt-gizle>${gizli ? 'Desteye geri al' : 'Bu kartı gizle'}</button>
    </div>`;
  }

  function ciz() {
    const liste = deste();
    idx = Math.min(idx, Math.max(0, liste.length - 1));
    const k = liste[idx];
    const n = liste.length;
    const gizliSayi = a.gizli().size;
    const sesYok = a.ayar.ses && konusma && !turkceSes();
    el.innerHTML = `
      <div class="gys-odak__ust">
        <button type="button" class="gys-odak__cik" data-kt-cik>← Çık</button>
        <div class="gys-odak__baslik"><strong>${zamaniGelen ? 'Tekrar zamanı gelen kartlar' : 'Hatırlatma kartları'}</strong><span class="num">${n ? `${idx + 1} / ${n}` : '0 kart'}</span></div>
        <button type="button" class="btn btn--kucuk${oynuyor ? '' : ' btn--quiet'}" data-kt-oynat aria-pressed="${oynuyor}">${oynuyor ? '❚❚ Durdur' : '▶ Otomatik oynat'}</button>
      </div>
      <div class="gys-ilerleme-ray" aria-hidden="true"><div class="gys-ilerleme-dolgu" style="width:${n ? ((idx + 1) / n) * 100 : 0}%"></div></div>
      <div class="gys-okuma__araclar">
        <label class="gys-okuma__alan"><span>Konu</span><select data-kt-kanun><option value="">Bütün konular</option>${kanunlar()
          .map((x) => `<option value="${esc(x)}"${x === kanun ? ' selected' : ''}>${esc(a.kanunKisa(x))}</option>`)
          .join('')}</select></label>
        <label class="gys-okuma__alan"><span>Cevap</span><select data-kt-cevap><option value="dokun"${a.ayar.cevapAcik ? '' : ' selected'}>Dokununca açılsın</option><option value="acik"${a.ayar.cevapAcik ? ' selected' : ''}>Açık göster</option></select></label>
        <label class="gys-okuma__alan"><span>Süre</span><select data-kt-sure>${[4, 6, 8, 12].map((s) => `<option value="${s}"${s === a.ayar.sure ? ' selected' : ''}>${s} sn</option>`).join('')}</select></label>
        <label class="gys-okuma__kutu"><input type="checkbox" data-kt-rastgele ${a.ayar.rastgele ? 'checked' : ''} /> <span>Rastgele sıra</span></label>
        <label class="gys-okuma__kutu"><input type="checkbox" data-kt-ses ${a.ayar.ses ? 'checked' : ''} ${konusma ? '' : 'disabled'} /> <span>Sesli oku</span></label>
        <label class="gys-okuma__kutu"><input type="checkbox" data-kt-yalniz ${yalnizTekrar ? 'checked' : ''} /> <span>Yalnız tekrar listem</span></label>
        ${gizliSayi || gizlileriGoster ? `<label class="gys-okuma__kutu"><input type="checkbox" data-kt-gizliler ${gizlileriGoster ? 'checked' : ''} /> <span>Gizlenenler (${gizliSayi})</span></label>` : ''}
      </div>
      ${!konusma ? '<p class="gys-dipnot">Bu tarayıcı sesli okumayı desteklemiyor.</p>' : sesYok ? '<p class="gys-dipnot">Bu cihazda Türkçe ses bulunamadı; tarayıcının varsayılan sesi kullanılır.</p>' : ''}
      ${sonGizlenen ? `<p class="gys-dipnot" role="status">Kart gizlendi. <button type="button" class="gys-metin-btn" data-kt-geri-al>Geri al</button></p>` : ''}
      <div class="gys-odak__govde gys-okuma__govde" aria-live="polite">${
        k
          ? kartHtml(k)
          : `<p class="gys-ipucu">${gizlileriGoster ? 'Gizlenen kart yok.' : zamaniGelen ? 'Bugün bu süzgeçte tekrar bekleyen kart yok.' : yalnizTekrar ? 'Tekrar listende kart yok. Kart okurken “Tekrar listeme ekle” ile ekleyebilirsin.' : a.kategoriyeOzel() && !a.kartlar().length ? 'Bu kategoriye henüz uygun kart eklenmedi.' : 'Bu süzgeçle kart bulunamadı.'}</p>`
      }</div>
      <div class="gys-odak__alt">
        <button type="button" class="btn btn--quiet" data-kt-onceki ${idx === 0 ? 'disabled' : ''}>← Önceki</button>
        ${a.ayar.cevapAcik ? '' : `<button type="button" class="btn btn--quiet" data-kt-cevir ${k ? '' : 'disabled'}>${k && cevapGorunur(k) ? 'Cevabı gizle' : 'Cevabı göster'}</button>`}
        <button type="button" class="btn" data-kt-sonraki ${n ? '' : 'disabled'}>${idx >= n - 1 ? 'Başa dön' : 'Sonraki →'}</button>
      </div>
      <p class="gys-kisayol-not">Kısayollar: <kbd>←</kbd> <kbd>→</kbd> kart · ${a.ayar.cevapAcik ? '' : '<kbd>Boşluk</kbd> çevir · '}<kbd>P</kbd> oynat/durdur · <kbd>H</kbd> gizle. Telefonda kartı sağa ya da sola kaydır.</p>`;
    kaydirmaBagla();
  }

  // ---- Kaydırma (dokunma ve fare) ----
  function kaydirmaBagla() {
    const kart = el.querySelector<HTMLElement>('[data-kt-kart]');
    if (!kart) return;
    let x0 = 0;
    let y0 = 0;
    let dx = 0;
    let basili = false;
    kart.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('a')) return;
      basili = true;
      x0 = e.clientX;
      y0 = e.clientY;
      dx = 0;
      kart.setPointerCapture(e.pointerId);
      kart.classList.add('is-surukleniyor');
    });
    kart.addEventListener('pointermove', (e) => {
      if (!basili) return;
      dx = e.clientX - x0;
      if (Math.abs(e.clientY - y0) > Math.abs(dx) * 1.5) return;
      kart.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`;
    });
    const birak = () => {
      if (!basili) return;
      basili = false;
      kart.classList.remove('is-surukleniyor');
      if (dx < -70) return gec(1, 'sol');
      if (dx > 70) return gec(-1, 'sag');
      kart.style.transform = '';
      if (Math.abs(dx) < 6) cevir();
    };
    kart.addEventListener('pointerup', birak);
    kart.addEventListener('pointercancel', () => {
      basili = false;
      kart.style.transform = '';
    });
    kart.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        cevir();
      }
    });
  }

  function gec(adim: number, yon?: 'sol' | 'sag') {
    const n = deste().length;
    if (!n) return;
    const kart = el.querySelector<HTMLElement>('[data-kt-kart]');
    const ileri = () => {
      idx = adim > 0 ? (idx + 1 >= n ? 0 : idx + 1) : Math.max(0, idx - 1);
      ciz();
      el.querySelector<HTMLElement>('[data-kt-kart]')?.focus({ preventScroll: true });
      if (oynuyor) oynatAdim();
    };
    if (kart && yon && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      kart.classList.add(yon === 'sol' ? 'is-cikis-sol' : 'is-cikis-sag');
      window.setTimeout(ileri, 160);
    } else ileri();
  }

  function cevir() {
    const k = deste()[idx];
    if (!k || a.ayar.cevapAcik) return;
    acilan.has(k.id) ? acilan.delete(k.id) : acilan.add(k.id);
    ciz();
    el.querySelector<HTMLElement>('[data-kt-kart]')?.focus({ preventScroll: true });
  }

  // ---- Otomatik oynatma ve sesli okuma ----
  function zamanTemizle() {
    if (zaman !== null) window.clearTimeout(zaman);
    zaman = null;
    konusma?.cancel();
  }
  function soyle(metin: string, bitince: () => void) {
    if (!konusma || !a.ayar.ses || !metin.trim()) {
      zaman = window.setTimeout(bitince, a.ayar.sure * 1000);
      return;
    }
    const u = new SpeechSynthesisUtterance(metin);
    u.lang = 'tr-TR';
    const ses = turkceSes();
    if (ses) u.voice = ses;
    u.rate = 1;
    u.onend = () => {
      if (oynuyor) zaman = window.setTimeout(bitince, 900);
    };
    u.onerror = () => {
      if (oynuyor) zaman = window.setTimeout(bitince, a.ayar.sure * 1000);
    };
    konusma.speak(u);
  }
  function oynatAdim() {
    zamanTemizle();
    const k = deste()[idx];
    if (!k) return durdur();
    const arkaMetin = [k.ipucu, k.acilim, k.sinir ? `Dikkat. ${k.sinir}` : ''].filter(Boolean).join('. ');
    const sonra = () => soyle(arkaMetin, () => gec(1));
    soyle(k.baslik, () => {
      if (!cevapGorunur(k)) {
        acilan.add(k.id);
        ciz();
      }
      sonra();
    });
  }
  function oynat() {
    oynuyor = true;
    ciz();
    oynatAdim();
  }
  function durdur() {
    oynuyor = false;
    zamanTemizle();
    ciz();
  }

  // ---- Olaylar ----
  el.addEventListener('click', (e) => {
    if (!el.dataset.ktAcik) return;
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.hasAttribute('data-kt-cik')) a.kapat();
    else if (b.hasAttribute('data-kt-onceki')) gec(-1);
    else if (b.hasAttribute('data-kt-sonraki')) gec(1);
    else if (b.hasAttribute('data-kt-cevir')) cevir();
    else if (b.hasAttribute('data-kt-oynat')) (oynuyor ? durdur() : oynat());
    else if (b.dataset.ktFsrs) {
      const k = deste()[idx];
      if (!k || !a.planPuanla) return;
      a.planPuanla(k.id, Number(b.dataset.ktFsrs) as 1 | 2 | 3 | 4);
      gec(1);
    } else if (b.hasAttribute('data-kt-tekrar')) {
      const k = deste()[idx];
      if (!k) return;
      const set = a.tekrar();
      set.has(k.id) ? set.delete(k.id) : set.add(k.id);
      a.degisti();
      ciz();
    } else if (b.hasAttribute('data-kt-gizle')) {
      const k = deste()[idx];
      if (!k) return;
      const set = a.gizli();
      if (set.has(k.id)) {
        set.delete(k.id);
        sonGizlenen = null;
      } else {
        set.add(k.id);
        sonGizlenen = k.id;
      }
      a.degisti();
      ciz();
    } else if (b.hasAttribute('data-kt-geri-al') && sonGizlenen) {
      a.gizli().delete(sonGizlenen);
      sonGizlenen = null;
      a.degisti();
      ciz();
    }
  });
  el.addEventListener('change', (e) => {
    if (!el.dataset.ktAcik) return;
    const t = e.target as HTMLInputElement & HTMLSelectElement;
    if (t.matches('[data-kt-kanun]')) {
      kanun = t.value;
      idx = 0;
    } else if (t.matches('[data-kt-cevap]')) {
      a.ayar.cevapAcik = t.value === 'acik';
      a.ayar.cevapSecildi = true;
      a.degisti();
    } else if (t.matches('[data-kt-sure]')) {
      a.ayar.sure = Number(t.value) || 6;
      a.degisti();
    } else if (t.matches('[data-kt-rastgele]')) {
      a.ayar.rastgele = t.checked;
      if (t.checked) karistir();
      idx = 0;
      a.degisti();
    } else if (t.matches('[data-kt-ses]')) {
      a.ayar.ses = t.checked;
      a.degisti();
      if (!t.checked) konusma?.cancel();
    } else if (t.matches('[data-kt-yalniz]')) {
      yalnizTekrar = t.checked;
      idx = 0;
    } else if (t.matches('[data-kt-gizliler]')) {
      gizlileriGoster = t.checked;
      idx = 0;
    } else return;
    ciz();
    if (oynuyor) oynatAdim();
  });
  document.addEventListener('keydown', (e) => {
    if (!el.dataset.ktAcik || el.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
    const k = e.key.toLowerCase();
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      gec(1, 'sol');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      gec(-1, 'sag');
    } else if (e.key === ' ' && !a.ayar.cevapAcik) {
      e.preventDefault();
      cevir();
    } else if (k === 'p') oynuyor ? durdur() : oynat();
    else if (k === 'h') el.querySelector<HTMLButtonElement>('[data-kt-gizle]')?.click();
    else if (e.key === 'Escape') a.kapat();
  });

  function karistir() {
    sira = new Map(a.kartlar().map((k) => [k.id, Math.random()]));
  }

  function ac(secenek: { kanun?: string; zamaniGelen?: boolean } = {}) {
    kanun = secenek.kanun ?? '';
    zamaniGelen = Boolean(secenek.zamaniGelen);
    yalnizTekrar = false;
    gizlileriGoster = false;
    sonGizlenen = null;
    idx = 0;
    acilan.clear();
    karistir();
    oynuyor = false;
    el.dataset.ktAcik = '1';
    a.ac('#oku-kart');
    ciz();
    el.querySelector<HTMLElement>('[data-kt-kart]')?.focus({ preventScroll: true });
    // Sesler bazı tarayıcılarda geç yüklenir; gelince uyarı satırı güncellenir.
    if (konusma && !konusma.getVoices().length) konusma.addEventListener('voiceschanged', () => el.dataset.ktAcik && ciz(), { once: true });
  }

  function kapandi() {
    oynuyor = false;
    zamanTemizle();
    delete el.dataset.ktAcik;
  }

  return { ac, kapandi, acikMi: () => Boolean(el.dataset.ktAcik) };
}
