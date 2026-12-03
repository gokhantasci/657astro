import type { APIRoute } from 'astro';
import { kurumHaberleri } from '../../lib/kurum-haberleri';

// Arama kutusunun verisi: [kaynak, tarih, başlık, bağlantı, kurum, etiketler, personel(1/0)]. Kutuya ilk odaklanılınca bir kez iner.
export const GET: APIRoute = () =>
  new Response(JSON.stringify(kurumHaberleri.map(h => [h.source, h.date.slice(0, 10), h.title, h.url, h.institution ?? '', h.tags, h.personel ? 1 : 0])), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
