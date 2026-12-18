import { getCollection } from 'astro:content';

function duyuruAnahtari(girdi: string) {
  const adres = new URL(girdi);
  if (adres.protocol !== 'https:' || adres.pathname === '/') return null;
  return adres.origin + adres.pathname.replace(/\/+$/, '') + adres.search;
}

/** Yalnız aynı duyuruya dayanan, yayımlanmış tek bir 657 haberine bağlantı ver. */
export async function kurumHaberiYazilari() {
  const yazilar = await getCollection('yazilar', yazi => !yazi.data.taslak && yazi.data.kategori.includes('Haberler'));
  const eslesmeler = new Map<string, { title: string; url: string } | null>();
  for (const yazi of yazilar) {
    const { kaynak, kurumDuyuruAdresleri, title } = yazi.data;
    const adresler = new Set([kaynak, ...kurumDuyuruAdresleri].filter((url): url is string => Boolean(url)).map(duyuruAnahtari));
    for (const adres of adresler) {
      if (!adres) continue;
      eslesmeler.set(adres, eslesmeler.has(adres) ? null : { title, url: `/${yazi.id}/` });
    }
  }
  return (duyuruAdresi: string) => {
    const adres = URL.canParse(duyuruAdresi) && duyuruAnahtari(duyuruAdresi);
    return adres ? eslesmeler.get(adres) ?? undefined : undefined;
  };
}
