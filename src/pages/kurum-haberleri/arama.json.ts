import type { APIRoute } from 'astro';
import { xKaynagiMi } from '../../lib/haber-kaynagi';
import { kurumHaberleri } from '../../lib/kurum-haberleri';

// Arama kutusunun verisi: [kaynak, tarih, başlık, bağlantı, kurum, etiketler, personel(1/0), varsa özgün URL ve X ayrıntıları]. Kutuya ilk odaklanılınca bir kez iner.
export const GET: APIRoute = async () => {
  const rows = kurumHaberleri.map(h => {
    return [h.source, h.date.slice(0, 10), h.title, h.url, h.institution ?? '', h.tags, h.personel ? 1 : 0, ...(xKaynagiMi(h.source) ? [h.url, {media:h.media, summary:h.summary, avatar:h.avatar, retweets:h.retweets, likes:h.likes, metricsAt:h.metricsAt}] : [])];
  });
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
