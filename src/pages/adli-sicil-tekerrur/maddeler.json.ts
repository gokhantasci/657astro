// Fareyle madde üstüne gelince gösterilecek kısa metinler (derleme anında mevzuat verisinden).
import type { APIRoute } from 'astro';
import k5237 from '../../data/mevzuat/5237.json';
import k5271 from '../../data/mevzuat/5271.json';
import k5352 from '../../data/mevzuat/5352.json';

const kisalt = (s: string) => (s.length > 420 ? s.slice(0, 420).replace(/\s+\S*$/, '') + ' …' : s);
const sec = (k: { maddeler: { no: string; baslik?: string; fikralar?: string[] }[] }) =>
  Object.fromEntries(k.maddeler.map(m => [m.no, [m.baslik ?? '', kisalt((m.fikralar ?? []).join(' '))]]));

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ '5237': sec(k5237), '5271': sec(k5271), '5352': sec(k5352) }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
