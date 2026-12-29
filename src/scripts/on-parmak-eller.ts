import type { KlavyeDuzeni } from '../lib/klavye-analiz';
import { ellerAcik, ELLER_AYAR } from '../lib/onparmak-sahne';

type Giris = HTMLTextAreaElement | HTMLInputElement;

/**
 * "Eller: Açık/Kapalı" düğmesi: klavye çiziminin üstündeki elleri açıp kapatır.
 * Çizimli klavye olmayan ekranda düğme görünmez. Yan taraftaki büyük eller kaldırıldı;
 * say/goster/sifirla çağıran sayfalar değişmesin diye boş duruyor.
 */
export function elRehberi(sahne: HTMLElement, giris: Giris | (() => Giris | null)) {
  const dugme = sahne.querySelector<HTMLButtonElement>('[data-op-eller]')!;
  const alan = () => (typeof giris === 'function' ? giris() : giris);
  function yaz() {
    const acik = ellerAcik();
    dugme.hidden = !document.querySelector('canvas[data-op-sahne]');
    dugme.setAttribute('aria-pressed', String(acik));
    const yazi = acik ? 'Eller: Açık' : 'Eller: Kapalı';
    if (dugme.textContent !== yazi) dugme.textContent = yazi;
  }
  document.addEventListener('op:eller', yaz);
  dugme.addEventListener('mousedown', e => { if (document.activeElement === alan()) e.preventDefault(); });
  dugme.addEventListener('click', () => {
    try { localStorage.setItem(ELLER_AYAR, ellerAcik() ? '0' : '1'); } catch {}
    document.dispatchEvent(new CustomEvent('op:eller'));
    yaz();
  });
  window.addEventListener('storage', e => { if (e.key === ELLER_AYAR) { document.dispatchEvent(new CustomEvent('op:eller')); yaz(); } });
  const yenile = () => requestAnimationFrame(yaz);
  yenile();
  return {
    yenile, dugme,
    sifirla() {},
    say(_tus: string, _dogru: unknown, _duzen: KlavyeDuzeni) {},
    goster(_tus: string, _duzen: KlavyeDuzeni) {},
  };
}
