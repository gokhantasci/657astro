import turkiyeIller from '../data/turkiye-iller.json';

export const SECILI_IL_KEY = '657:secili-il';
export const SECILI_IL_OLAY = '657:il-degisti';

export interface SeciliIl {
  plaka: string;
  ad: string;
}

const ilNorm = (s: string) =>
  (s || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .replace(/Â/g, 'a')
    .replace(/â/g, 'a')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export function ilSlug(ad: string): string {
  return (ad || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const byPlaka = new Map<string, SeciliIl>();
const byNorm = new Map<string, SeciliIl>();
for (const il of turkiyeIller) {
  const kayit = { plaka: il.plaka, ad: il.ad };
  byPlaka.set(il.plaka, kayit);
  byNorm.set(ilNorm(il.ad), kayit);
}

export function ilBul(girdi?: string | null): SeciliIl | null {
  if (!girdi) return null;
  const s = girdi.trim();
  if (!s) return null;
  if (/^\d{1,2}$/.test(s)) {
    return byPlaka.get(s.padStart(2, '0')) ?? null;
  }
  return byNorm.get(ilNorm(s)) ?? null;
}

export function seciliIlOku(): SeciliIl | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const ham = localStorage.getItem(SECILI_IL_KEY);
    if (ham) {
      const obj = JSON.parse(ham) as Partial<SeciliIl>;
      const bul = ilBul(obj.plaka || obj.ad);
      if (bul) return bul;
    }
    // Eski sayfa özel anahtarlarından tek seferlik geçiş
    for (const eski of ['657:hava-il', '657:namaz-il']) {
      const p = localStorage.getItem(eski);
      const bul = ilBul(p);
      if (bul) {
        localStorage.setItem(SECILI_IL_KEY, JSON.stringify(bul));
        return bul;
      }
    }
  } catch {}
  return null;
}

export function seciliIlKaydet(girdi: string): SeciliIl | null {
  const bul = ilBul(girdi);
  if (!bul || typeof localStorage === 'undefined') return null;
  try {
    const onceki = localStorage.getItem(SECILI_IL_KEY);
    const yeni = JSON.stringify(bul);
    if (onceki === yeni) return bul;
    localStorage.setItem(SECILI_IL_KEY, yeni);
    // Geriye dönük uyumluluk için eski anahtarları da güncel tut
    localStorage.setItem('657:hava-il', bul.plaka);
    localStorage.setItem('657:namaz-il', bul.plaka);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SECILI_IL_OLAY, { detail: bul }));
    }
  } catch {}
  return bul;
}
