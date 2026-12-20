import type { APIRoute } from 'astro';
import { kurumHaberleri } from '../../lib/kurum-haberleri';
import { kurumHaberiYazilari } from '../../lib/kurum-haberi-yazilari';

// Arama kutusunun verisi: [kaynak, tarih, başlık, bağlantı, kurum, etiketler, personel(1/0)]. Kutuya ilk odaklanılınca bir kez iner.
export const GET: APIRoute = async () => {
  const yaziyiBul = await kurumHaberiYazilari();
  const rows = kurumHaberleri.map(h => {
    const yazi = yaziyiBul(h.url);
    return [h.source, h.date.slice(0, 10), yazi?.title ?? h.title, yazi?.url ?? h.url, h.institution ?? '', h.tags, h.personel ? 1 : 0, ...(yazi ? [h.url] : [])];
  });
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
