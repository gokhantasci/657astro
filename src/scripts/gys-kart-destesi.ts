// 657.com.tr | GYS — Etkileşimli Sağa-Sola Atılabilen 3D Flip Kart Destesi + Sesli Dinleme
import { srsDepoOku, srsGeriAl, srsSirala, srsSonucKaydet, type SrsKaydi } from '../lib/gys-srs';

export interface DesteKarti {
  id: string;
  etiket?: string;
  on: string;
  arka: string;
  ipucu?: string;
  dayanak?: string;
}

export interface DesteSecenekleri {
  kapsayici: HTMLElement;
  kartlar: DesteKarti[];
  baslik?: string;
  onKarar?: (kart: DesteKarti, bildim: boolean, srs: SrsKaydi) => void;
  onGeriAl?: (kart: DesteKarti, oncekiBildim: boolean) => void;
  onKapat?: () => void;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
}

export function sesliOku(metin: string, hiz = 1.05, onBitir?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = 'tr-TR';
  u.rate = hiz;
  if (onBitir) {
    u.onend = onBitir;
    u.onerror = onBitir;
  }
  window.speechSynthesis.speak(u);
  return true;
}

export function sesliDurdur() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function kartDestesiKur(sec: DesteSecenekleri) {
  const { kapsayici, baslik = 'Etkileşimli Kart Destesi', onKarar, onGeriAl, onKapat } = sec;
  const sirali = srsSirala(sec.kartlar, (k) => k.id);

  let idx = 0;
  let cevrildi = false;
  let oturumBildim = 0;
  let oturumTekrar = 0;
  let okuyor = false;
  let sesHizi = 1.05;
  let surukleniyor = false;
  let basX = 0;
  let basY = 0;
  let sonDx = 0;
  let kilitli = false;

  const gecmis: Array<{ kart: DesteKarti; idx: number; bildim: boolean; oncekiSrs?: SrsKaydi }> = [];

  function ciz() {
    sesliDurdur();
    okuyor = false;
    cevrildi = false;
    kilitli = false;

    const toplam = sirali.length;
    if (!toplam) {
      kapsayici.innerHTML = `<div class="gys-deste gys-deste--bos"><p>Bu filtrede gösterilecek kart bulunamadı.</p></div>`;
      return;
    }

    if (idx >= toplam) {
      const yuzde = oturumBildim + oturumTekrar > 0 ? Math.round((oturumBildim / (oturumBildim + oturumTekrar)) * 100) : 0;
      kapsayici.innerHTML = `
        <div class="gys-deste gys-deste--bitti" data-deste-bitti>
          <div class="gys-deste__bitti-rozet">🎉 Deste Tamamlandı</div>
          <h3>${esc(baslik)}</h3>
          <p class="gys-deste__bitti-ozet">
            <strong>${oturumBildim}</strong> kartı bildin (aralıklı tekrar takvimine alındı),
            <strong>${oturumTekrar}</strong> kartı tekrar listesine ayırdın · İsabet: <strong>%${yuzde}</strong>
          </p>
          <div class="gys-deste__eylemler">
            <button type="button" class="btn btn--kucuk" data-deste-yeniden>Desteyi Yeniden Başlat</button>
            ${gecmis.length > 0 ? '<button type="button" class="btn btn--quiet btn--kucuk" data-deste-geri>↶ Son Kartı Geri Al</button>' : ''}
            ${onKapat ? '<button type="button" class="btn btn--quiet btn--kucuk" data-deste-kapat>Kapat</button>' : ''}
          </div>
        </div>
      `;
      kapsayici.querySelector('[data-deste-yeniden]')?.addEventListener('click', () => {
        idx = 0;
        oturumBildim = 0;
        oturumTekrar = 0;
        gecmis.length = 0;
        ciz();
      });
      kapsayici.querySelector('[data-deste-geri]')?.addEventListener('click', geriAl);
      kapsayici.querySelector('[data-deste-kapat]')?.addEventListener('click', () => onKapat?.());
      return;
    }

    const kart = sirali[idx];
    const sonraki = sirali[idx + 1];
    const ilerleme = Math.round((idx / toplam) * 100);
    const srsKayit = srsDepoOku()[kart.id];
    const srsEtiket = srsKayit
      ? srsKayit.aralikGun > 0
        ? `Tekrar aralığı: ${srsKayit.aralikGun} gün`
        : 'Tekrar kuyruğunda'
      : 'Yeni kart';

    kapsayici.innerHTML = `
      <div class="gys-deste" data-deste-kok tabindex="0" aria-label="${esc(baslik)}">
        <div class="gys-deste__ust">
          <div class="gys-deste__baslik">
            <strong>${esc(baslik)}</strong>
            <span class="num">${idx + 1} / ${toplam} · ${esc(srsEtiket)}</span>
          </div>
          <div class="gys-deste__sayaclar">
            <span class="gys-deste__hap gys-deste__hap--tekrar" data-deste-tekrar-say>↻ ${oturumTekrar}</span>
            <span class="gys-deste__hap gys-deste__hap--bildim" data-deste-bildim-say>✓ ${oturumBildim}</span>
            ${onKapat ? '<button type="button" class="btn btn--quiet btn--kucuk" data-deste-kapat aria-label="Desteyi kapat">✕</button>' : ''}
          </div>
        </div>

        <div class="gys-deste__ray" aria-hidden="true">
          <div class="gys-deste__dolgu" style="width:${ilerleme}%"></div>
        </div>

        <div class="gys-deste__sahne">
          ${sonraki ? `<div class="gys-deste__arka-kart" aria-hidden="true"><span>${esc(sonraki.on.slice(0, 110))}${sonraki.on.length > 110 ? '…' : ''}</span></div>` : ''}
          <article class="gys-deste__kart" data-deste-kart data-kart-id="${esc(kart.id)}">
            <div class="gys-deste__damga gys-deste__damga--sag" data-damga-sag aria-hidden="true">✓ BİLDİM</div>
            <div class="gys-deste__damga gys-deste__damga--sol" data-damga-sol aria-hidden="true">↻ TEKRAR</div>
            <div class="gys-deste__ic" data-deste-ic>
              <div class="gys-deste__yuz gys-deste__yuz--on">
                <div class="gys-deste__kart-ust">
                  ${kart.etiket ? `<span class="gys-deste__etiket">${esc(kart.etiket)}</span>` : '<span></span>'}
                  <span class="gys-deste__ipucu-yuz">Ön Yüz · Çevirmek için tıkla veya Boşluk</span>
                </div>
                <div class="gys-deste__metin">${esc(kart.on)}</div>
                ${kart.ipucu ? `<p class="gys-deste__alt-ipucu">💡 ${esc(kart.ipucu)}</p>` : ''}
              </div>
              <div class="gys-deste__yuz gys-deste__yuz--arka">
                <div class="gys-deste__kart-ust">
                  <span class="gys-deste__etiket gys-deste__etiket--cevap">Cevap &amp; Açıklama</span>
                  <span class="gys-deste__ipucu-yuz">Sağa at: Bildim · Sola at: Tekrar</span>
                </div>
                <div class="gys-deste__cevap">${esc(kart.arka)}</div>
                ${kart.dayanak ? `<p class="gys-deste__dayanak">📘 Dayanak: ${esc(kart.dayanak)}</p>` : ''}
              </div>
            </div>
          </article>
        </div>

        <div class="gys-deste__eylemler">
          <button type="button" class="btn btn--quiet gys-deste__btn-sol" data-deste-sol title="Tekrar listesine al (Sol Ok)">← Tekrar Et</button>
          <button type="button" class="btn btn--quiet btn--kucuk" data-deste-geri ${gecmis.length === 0 ? 'disabled' : ''} title="Son kartı geri al (Z)">↶ Geri Al</button>
          <button type="button" class="btn btn--quiet btn--kucuk" data-deste-cevir title="Kartı çevir (Boşluk)">↻ Çevir</button>
          <button type="button" class="btn btn--quiet btn--kucuk" data-deste-ses title="Kartı sesli dinle (Türkçe)">🔊 Dinle</button>
          <button type="button" class="btn gys-deste__btn-sag" data-deste-sag title="Bildim, aralıklı tekrara al (Sağ Ok)">Bildim →</button>
        </div>
        <p class="gys-deste__kisayol">Sürükle-bırak: <strong>Sağa at</strong> = Bildim (SM-2) · <strong>Sola at</strong> = Tekrar · <strong>Tıkla / Boşluk</strong> = Cevabı gör · <strong>Z</strong> = Geri al</p>
      </div>
    `;

    baglaKartEtkilesimi(kart);
  }

  function cevir() {
    const kartEl = kapsayici.querySelector<HTMLElement>('[data-deste-kart]');
    if (!kartEl) return;
    cevrildi = !cevrildi;
    kartEl.classList.toggle('is-flipped', cevrildi);
  }

  function kararVer(bildim: boolean) {
    if (kilitli || idx >= sirali.length) return;
    kilitli = true;
    sesliDurdur();
    const kart = sirali[idx];
    const kartEl = kapsayici.querySelector<HTMLElement>('[data-deste-kart]');
    const damgaSag = kapsayici.querySelector<HTMLElement>('[data-damga-sag]');
    const damgaSol = kapsayici.querySelector<HTMLElement>('[data-damga-sol]');

    const oncekiSrs = srsDepoOku()[kart.id];
    const yeniSrs = srsSonucKaydet(kart.id, bildim);
    gecmis.push({ kart, idx, bildim, oncekiSrs });

    if (bildim) oturumBildim += 1;
    else oturumTekrar += 1;

    onKarar?.(kart, bildim, yeniSrs);

    if (kartEl) {
      if (bildim && damgaSag) damgaSag.style.opacity = '1';
      if (!bildim && damgaSol) damgaSol.style.opacity = '1';
      kartEl.classList.add(bildim ? 'is-fly-right' : 'is-fly-left');
      window.setTimeout(() => {
        idx += 1;
        ciz();
      }, 240);
    } else {
      idx += 1;
      ciz();
    }
  }

  function geriAl() {
    const son = gecmis.pop();
    if (!son) return;
    srsGeriAl(son.kart.id, son.oncekiSrs);
    if (son.bildim) oturumBildim = Math.max(0, oturumBildim - 1);
    else oturumTekrar = Math.max(0, oturumTekrar - 1);
    onGeriAl?.(son.kart, son.bildim);
    idx = son.idx;
    ciz();
  }

  function baglaKartEtkilesimi(kart: DesteKarti) {
    const kartEl = kapsayici.querySelector<HTMLElement>('[data-deste-kart]');
    const damgaSag = kapsayici.querySelector<HTMLElement>('[data-damga-sag]');
    const damgaSol = kapsayici.querySelector<HTMLElement>('[data-damga-sol]');
    const btnSes = kapsayici.querySelector<HTMLButtonElement>('[data-deste-ses]');

    kapsayici.querySelector('[data-deste-cevir]')?.addEventListener('click', cevir);
    kapsayici.querySelector('[data-deste-sag]')?.addEventListener('click', () => kararVer(true));
    kapsayici.querySelector('[data-deste-sol]')?.addEventListener('click', () => kararVer(false));
    kapsayici.querySelector('[data-deste-geri]')?.addEventListener('click', geriAl);
    kapsayici.querySelector('[data-deste-kapat]')?.addEventListener('click', () => {
      sesliDurdur();
      onKapat?.();
    });

    btnSes?.addEventListener('click', () => {
      if (okuyor) {
        sesliDurdur();
        okuyor = false;
        btnSes.textContent = '🔊 Dinle';
        return;
      }
      const metin = cevrildi ? `${kart.arka}` : `${kart.on}. Cevap: ${kart.arka}`;
      const basladi = sesliOku(metin, sesHizi, () => {
        okuyor = false;
        if (btnSes) btnSes.textContent = '🔊 Dinle';
      });
      if (basladi) {
        okuyor = true;
        btnSes.textContent = '⏹ Durdur';
      }
    });

    if (!kartEl) return;

    const ESIK = 85;
    let hareketEtti = false;

    kartEl.addEventListener('pointerdown', (e) => {
      if (kilitli || (e.target instanceof HTMLElement && e.target.closest('button'))) return;
      surukleniyor = true;
      hareketEtti = false;
      basX = e.clientX;
      basY = e.clientY;
      sonDx = 0;
      kartEl.setPointerCapture(e.pointerId);
      kartEl.classList.add('is-dragging');
    });

    kartEl.addEventListener('pointermove', (e) => {
      if (!surukleniyor || kilitli) return;
      const dx = e.clientX - basX;
      const dy = e.clientY - basY;
      sonDx = dx;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) hareketEtti = true;
      const aci = Math.max(-18, Math.min(18, dx * 0.055));
      kartEl.style.transform = `translate3d(${dx}px, ${dy * 0.2}px, 0) rotate(${aci}deg)`;
      const oran = Math.min(1, Math.abs(dx) / ESIK);
      if (damgaSag) damgaSag.style.opacity = dx > 12 ? String(oran) : '0';
      if (damgaSol) damgaSol.style.opacity = dx < -12 ? String(oran) : '0';
    });

    const bitirSurukleme = () => {
      if (!surukleniyor) return;
      surukleniyor = false;
      kartEl.classList.remove('is-dragging');
      if (sonDx >= ESIK) {
        kararVer(true);
      } else if (sonDx <= -ESIK) {
        kararVer(false);
      } else {
        kartEl.style.transform = '';
        if (damgaSag) damgaSag.style.opacity = '0';
        if (damgaSol) damgaSol.style.opacity = '0';
        if (!hareketEtti) cevir();
      }
    };

    kartEl.addEventListener('pointerup', bitirSurukleme);
    kartEl.addEventListener('pointercancel', bitirSurukleme);
  }

  const klavyeDinle = (e: KeyboardEvent) => {
    if (!kapsayici.isConnected || kapsayici.hidden || !kapsayici.querySelector('[data-deste-kok]')) return;
    const t = e.target;
    if (t instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;

    if (e.code === 'Space') {
      e.preventDefault();
      cevir();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      kararVer(true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      kararVer(false);
    } else if (e.key.toLowerCase() === 'z') {
      e.preventDefault();
      geriAl();
    }
  };
  window.addEventListener('keydown', klavyeDinle);

  ciz();

  return {
    yokEt() {
      sesliDurdur();
      window.removeEventListener('keydown', klavyeDinle);
    },
  };
}
