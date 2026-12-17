// Yazdırılan GYS belgelerinin (kaynak pencereleri ve kitapçık ekranı) ortak tarayıcı yardımcıları.

/** Soru çözme adresini QR koda çevirir (bwip-js yalnız belge açılırken yüklenir; adres yoksa ya da üretilemezse kapakta barkod yer almaz). */
const qrOnbellek = new Map<string, string>();
export async function qrSvgUret(adres?: string): Promise<string | undefined> {
  if (!adres) return undefined;
  const hazir = qrOnbellek.get(adres);
  if (hazir) return hazir;
  try {
    const bwipjs = (await import('@bwip-js/browser')).default;
    const svg = bwipjs.toSVG({ bcid: 'qrcode', text: adres, scale: 4, eclevel: 'M', paddingwidth: 2, paddingheight: 2 } as Parameters<typeof bwipjs.toSVG>[0]);
    qrOnbellek.set(adres, svg);
    return svg;
  } catch {
    return undefined;
  }
}

/** Belgeyi yeni pencerede açıp yazdırma penceresini gösterir. Pencere engellenirse false döner. */
export function htmlYazdir(html: string): boolean {
  if (!html) return false;
  const w = window.open('', '_blank', 'width=960,height=800');
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  // Kitapçık yazı tipleri yüklenmeden yazdırılmasın.
  setTimeout(() => void (w.document.fonts?.ready ?? Promise.resolve()).then(() => w.print()), 250);
  return true;
}

export function bugunTarih(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}
