export const PAKET_ONEK = '657-onparmak-paket-';
export const PAKET_SAYFALARI = ['/', '/sinav/', '/dersler/', '/dersler/f-klavye/', '/dersler/q-klavye/', '/dersler/e-klavye/',
  '/egzersizler/', '/hiz-testi/', '/gecmis/', '/hatali-kelimeler/', '/kriterler/'];
export const PAKET_VERILERI = ['/veri/klavye-metinleri.json', '/veri/klavye-metin-onizlemeleri.json', '/veri/klavye-zorluk-ve-sik-200.json'];

/** Bir sayfanın, betiğin ya da stilin çağırdığı derleme dosyaları. */
export function derlemeDosyalari(icerik: string, adres: string): string[] {
  const bulunan = new Set<string>();
  for (const m of icerik.matchAll(/["'(]((?:\/_astro\/|\.\/)[\w.\-@]+\.(?:js|css|woff2))["')]/g)) {
    if (m[1].startsWith('./') && !adres.startsWith('/_astro/')) continue;
    bulunan.add(m[1].startsWith('./') ? `/_astro/${m[1].slice(2)}` : m[1]);
  }
  for (const m of icerik.matchAll(/["'](_astro\/[\w.\-@]+\.(?:js|css))["']/g)) bulunan.add(`/${m[1]}`);
  return [...bulunan];
}

export interface PaketSonucu { dosya: number; bayt: number; hatali: string[] }

/** Paketi yeni bir depoya indirir; yalnız eksiksiz inerse eskisinin yerine geçer. */
export async function paketIndir(ilerleme: (biten: number, toplam: number) => void, depolar: CacheStorage = caches): Promise<PaketSonucu> {
  const ad = PAKET_ONEK + Date.now();
  const depo = await depolar.open(ad);
  const kuyruk = [...PAKET_SAYFALARI, ...PAKET_VERILERI];
  const gorulen = new Set(kuyruk);
  const hatali: string[] = [];
  let biten = 0;
  let bayt = 0;
  async function isci() {
    for (let adres = kuyruk.shift(); adres; adres = kuyruk.shift()) {
      try {
        const yanit = await fetch(adres, { cache: 'no-cache' });
        if (!yanit.ok || yanit.redirected) throw new Error(String(yanit.status));
        const kopya = yanit.clone();
        const veri = await yanit.arrayBuffer();
        bayt += veri.byteLength;
        if (/\/$|\.(js|css)$/.test(adres)) {
          for (const yeni of derlemeDosyalari(new TextDecoder().decode(veri), adres)) {
            if (!gorulen.has(yeni)) { gorulen.add(yeni); kuyruk.push(yeni); }
          }
        }
        await depo.put(adres, kopya);
      } catch {
        hatali.push(adres);
      }
      ilerleme(++biten, gorulen.size);
    }
  }
  // Kuyruk ilk sayfalarla dolar; işçiler boşalan kuyruğu yeni dosyalar için birlikte yeniden dener.
  while (kuyruk.length) await Promise.all(Array.from({ length: 6 }, isci));
  if (hatali.length) await depolar.delete(ad);
  else for (const eski of await depolar.keys()) if (eski.startsWith(PAKET_ONEK) && eski !== ad) await depolar.delete(eski);
  return { dosya: biten, bayt, hatali };
}
