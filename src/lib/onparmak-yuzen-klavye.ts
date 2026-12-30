// Canlı klavye: sürüklenip ekranda her yere taşınır, büyütülüp küçültülür; yeri cihazda kalır.
import { ellerAcik, ELLER_AYAR } from './onparmak-sahne';
const ANAHTAR = '657:onparmak:klavye-konum';
interface Ayar { x: number | null; y: number | null; w: number | null }
const EN_AZ = 280, EN_COK = 1400, ADIM = 80;
const kurulu = new WeakMap<HTMLElement, { arac: HTMLElement; uygula: () => void }>();
const sinirla = (n: number, a: number, b: number) => Math.min(Math.max(a, b), Math.max(a, n));

function oku(): Ayar {
  try { return { x: null, y: null, w: null, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') }; } catch { return { x: null, y: null, w: null }; }
}

/** `kap` içindeki tuvale araç çubuğu ekler; aynı kap yeniden çizilirse yalnız yeniden yerleştirir. */
export function yuzenKlavye(kap: HTMLElement) {
  const onceki = kurulu.get(kap);
  if (onceki) { kap.prepend(onceki.arac); onceki.uygula(); return; }

  let ayar = oku();
  const arac = document.createElement('div');
  arac.dataset.yuzenArac = '';
  arac.style.cssText = 'display:flex;justify-content:flex-end;gap:4px;';
  const dugme = (yazi: string, ad: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = yazi;
    b.title = ad;
    b.setAttribute('aria-label', ad);
    b.className = 'btn btn--quiet btn--kucuk';
    b.style.cssText = 'min-height:30px;padding:0 10px';
    // Yazı kutusundaki imleç kaybolmasın.
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    arac.append(b);
    return b;
  };
  const gorunum = document.createElement('select');
  gorunum.setAttribute('aria-label', 'Klavye görünümü');
  gorunum.append(new Option('Klavye + eller', '1'), new Option('Yalnız klavye', '0'));
  gorunum.style.cssText = 'min-height:30px;padding:0 6px;margin-right:auto;border:1px solid var(--color-rule);border-radius:8px;background:var(--color-paper);color:var(--color-ink);font:inherit;font-size:var(--text-sm)';
  const gorunumYaz = () => { gorunum.value = ellerAcik() ? '1' : '0'; };
  gorunumYaz();
  gorunum.addEventListener('change', () => {
    try { localStorage.setItem(ELLER_AYAR, gorunum.value); } catch { /* gizli pencere */ }
    document.dispatchEvent(new CustomEvent('op:eller'));
  });
  // Üstteki "Eller" düğmesiyle aynı ayar; ikisi birlikte güncellenir.
  document.addEventListener('op:eller', gorunumYaz);
  arac.append(gorunum);
  const tasi = dugme('⠿ Klavyeyi taşı', 'Klavyeyi sürükleyip taşıyın (çift tıklayınca yerine döner)');
  tasi.style.cursor = 'move';
  tasi.style.touchAction = 'none';
  const kucult = dugme('−', 'Klavyeyi küçült');
  const buyut = dugme('+', 'Klavyeyi büyüt');
  const geri = dugme('↺', 'Klavyeyi yerine ve eski boyutuna al');

  const uygula = () => {
    const tuval = kap.querySelector('canvas');
    if (!tuval) return;
    const yuzer = ayar.x !== null && ayar.y !== null;
    const genislik = ayar.w === null ? null : Math.min(ayar.w, document.documentElement.clientWidth);
    geri.hidden = !yuzer && genislik === null;
    // Satır içi !important, tam ekrandaki üst sınırı da aşar.
    if (genislik === null) tuval.style.setProperty('max-width', 'min(780px, 72vh)');
    else tuval.style.setProperty('max-width', 'none', 'important');
    tuval.style.width = genislik === null ? '100%' : genislik + 'px';
    kap.toggleAttribute('data-yuzen', yuzer);
    Object.assign(kap.style, yuzer
      ? { position: 'fixed', zIndex: '60', width: Math.min(document.documentElement.clientWidth, (genislik ?? 720) + 10) + 'px', boxSizing: 'border-box', inset: 'auto', overflow: 'hidden', margin: '0', padding: '4px', background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,.25)' }
      : { position: '', zIndex: '', boxSizing: '', inset: '', overflow: '', width: '', margin: '', padding: '', background: '', border: '', borderRadius: '', boxShadow: '', left: '', top: '' });
    // En üst katman: sayfadaki kartlar (ayrı katman bağlamları) klavyenin üstüne binemez.
    if (yuzer && !kap.hidden && kap.isConnected && 'showPopover' in kap) {
      kap.popover = 'manual';
      if (!kap.matches(':popover-open')) kap.showPopover();
    } else if (!yuzer) kap.removeAttribute('popover');
    if (yuzer) {
      tuval.style.width = '100%';
      // Panel ekranda kalır; kayıtlı yer küçük ekranda da erişilebilir.
      kap.style.left = sinirla(ayar.x!, 0, document.documentElement.clientWidth - kap.offsetWidth) + 'px';
      kap.style.top = sinirla(ayar.y!, 0, innerHeight - kap.offsetHeight) + 'px';
    }
    document.dispatchEvent(new CustomEvent('op:eller')); // Tuval yeni genişlikte yeniden çizilsin.
  };
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(ayar)); } catch { /* gizli pencere */ } };
  const boyutla = (fark: number) => {
    const simdi = kap.querySelector('canvas')?.clientWidth || 640;
    ayar.w = Math.round(sinirla(simdi + fark, EN_AZ, EN_COK));
    uygula();
    kaydet();
  };
  const sifirla = () => { ayar = { x: null, y: null, w: null }; uygula(); kaydet(); };
  kucult.addEventListener('click', () => boyutla(-ADIM));
  buyut.addEventListener('click', () => boyutla(ADIM));
  geri.addEventListener('click', sifirla);
  tasi.addEventListener('dblclick', sifirla);

  // Düğmeden her aygıtta, klavyenin kendisinden yalnız fareyle sürüklenir (dokunmada sayfa kaydırılabilsin).
  kap.addEventListener('pointerdown', (e) => {
    const hedef = e.target as HTMLElement;
    if (hedef !== tasi && !(hedef.tagName === 'CANVAS' && e.pointerType === 'mouse')) return;
    if (e.button !== 0) return;
    e.preventDefault();
    const r = kap.getBoundingClientRect();
    const bas = { px: e.clientX, py: e.clientY, x: r.left, y: r.top, w: kap.querySelector('canvas')!.clientWidth };
    const oynat = (m: PointerEvent) => {
      if (Math.abs(m.clientX - bas.px) + Math.abs(m.clientY - bas.py) < 4) return; // Tıklama taşıma sayılmaz.
      ayar.w ??= bas.w;
      ayar.x = bas.x + m.clientX - bas.px;
      ayar.y = bas.y + m.clientY - bas.py;
      uygula();
    };
    const birak = () => {
      removeEventListener('pointermove', oynat);
      removeEventListener('pointerup', birak);
      removeEventListener('pointercancel', birak);
      kaydet();
    };
    addEventListener('pointermove', oynat);
    addEventListener('pointerup', birak);
    addEventListener('pointercancel', birak);
  });
  addEventListener('resize', () => { if (kap.isConnected) uygula(); });
  // Tam ekran, daha önce açılmış katmanları örter; panel yeniden öne alınır.
  document.addEventListener('fullscreenchange', () => {
    if (!kap.isConnected) return;
    if (kap.matches(':popover-open')) kap.hidePopover();
    uygula();
  });

  kurulu.set(kap, { arac, uygula });
  kap.prepend(arac);
  uygula();
}
