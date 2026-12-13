export {};

const KEY = '657:ig-davet-son';
const HAFTA_MS = 7 * 24 * 60 * 60 * 1000;
const GECIKME_MS = 3500;

function gosterilebilir(): boolean {
  if (!window.matchMedia('(max-width: 768px)').matches) return false;
  try {
    const son = Number(localStorage.getItem(KEY) || 0);
    if (Number.isFinite(son) && son > 0 && Date.now() - son < HAFTA_MS) return false;
  } catch {
    return false;
  }
  return true;
}

function kaydet(): void {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* gizli pencere */
  }
}

const el = document.querySelector<HTMLElement>('[data-ig-davet]');
if (el && gosterilebilir()) {
  const cerez = document.querySelector<HTMLElement>('[data-cerez]');
  let acildi = false;

  const kapat = () => {
    kaydet();
    el.hidden = true;
  };

  const ac = () => {
    if (acildi || !gosterilebilir()) return;
    if (cerez && !cerez.hidden) return;
    acildi = true;
    el.hidden = false;
  };

  el.querySelectorAll<HTMLElement>('[data-ig-kapat]').forEach((btn) => {
    btn.addEventListener('click', kapat);
  });
  el.querySelector<HTMLElement>('[data-ig-takip]')?.addEventListener('click', () => {
    kaydet();
    el.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el.hidden) kapat();
  });

  window.setTimeout(() => {
    if (!cerez || cerez.hidden) {
      ac();
      return;
    }
    const obs = new MutationObserver(() => {
      if (cerez.hidden) {
        obs.disconnect();
        window.setTimeout(ac, 1000);
      }
    });
    obs.observe(cerez, { attributes: true, attributeFilter: ['hidden'] });
  }, GECIKME_MS);
}
