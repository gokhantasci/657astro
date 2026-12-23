export {};

type Ziyaret = { path: string; title: string };
type KatalogKayit = { baslik: string; yol: string };
type SiralamaOzet = { okunmalar: { path: string; sayi: number }[] };

const KEY = '657:son-ziyaretler';
const MAX = 5;

function baslikTemizle(raw: string): string {
  const temiz = raw
    .replace(/\s*\|\s*657\.com\.tr.*$/i, '')
    .replace(/\s*—\s*657\.com\.tr.*$/i, '')
    .replace(/\s*:\s+.*$/, '')
    .trim();
  return temiz.length > 34 ? temiz.slice(0, 33).trimEnd() + '…' : temiz;
}

function oku(): Ziyaret[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is Ziyaret =>
        Boolean(x) &&
        typeof x.path === 'string' &&
        x.path.startsWith('/') &&
        !x.path.startsWith('//') &&
        typeof x.title === 'string' &&
        x.title.trim().length > 0,
    );
  } catch {
    return [];
  }
}

function kaydet(path: string, rawTitle: string): void {
  if (!path || path === '/' || /^\/(404|500|503)(\/|$)/.test(path)) return;
  const title = baslikTemizle(rawTitle);
  if (!title) return;
  const next = [{ path, title }, ...oku().filter((x) => x.path !== path)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* gizli pencere */
  }
}

function ciz(root: HTMLElement, etiket: string, liste: Ziyaret[]): void {
  if (!liste.length) {
    root.hidden = true;
    return;
  }
  const label = document.createElement('span');
  label.className = 'sade-recent__label';
  label.textContent = etiket;
  const items = liste.slice(0, MAX).map((item) => {
    const a = document.createElement('a');
    a.href = item.path;
    a.textContent = item.title;
    return a;
  });
  root.replaceChildren(label, ...items);
  root.hidden = false;
}

async function bugunEnCokOkunanlar(): Promise<Ziyaret[]> {
  try {
    const [kRes, sRes] = await Promise.all([
      fetch('/okunma-katalogu.json'),
      fetch('/_657-servis/api/okunma/siralama?donem=bugun'),
    ]);
    if (!kRes.ok || !sRes.ok) return [];
    const katalog = (await kRes.json()) as KatalogKayit[];
    const ozet = (await sRes.json()) as SiralamaOzet;
    const map = new Map(katalog.map((k) => [k.yol, k.baslik]));
    return (ozet.okunmalar ?? [])
      .filter((o) => o.sayi > 0 && map.has(o.path))
      .sort((a, b) => b.sayi - a.sayi)
      .slice(0, MAX)
      .map((o) => ({ path: o.path, title: baslikTemizle(map.get(o.path) ?? '') }))
      .filter((x) => x.title.length > 0);
  } catch {
    return [];
  }
}

kaydet(location.pathname, document.title);

const root = document.querySelector<HTMLElement>('[data-son-ziyaretler]');
if (root) {
  const local = oku();
  if (local.length > 0) {
    ciz(root, 'Son ziyaret:', local);
  } else if (matchMedia('(min-width:901px)').matches) {   // dar ekranda bölüm gizlidir, katalog indirilmez
    // Katalog büyük (~125 KB); ilk açılışla yarışmasın diye sayfa yüklendikten sonra istenir.
    const iste = () => void bugunEnCokOkunanlar().then((popular) => ciz(root, 'Bugün en çok okunan:', popular));
    const sonra = () => setTimeout(iste, 1200);
    if (document.readyState === 'complete') sonra(); else addEventListener('load', sonra, { once: true });
  }
}
