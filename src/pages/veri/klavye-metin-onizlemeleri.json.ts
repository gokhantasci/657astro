import type { APIRoute } from 'astro';
import arsiv from '../../../public/veri/klavye-metinleri.json';

export const GET: APIRoute = () => Response.json({
  gruplar: arsiv.gruplar,
  metinler: arsiv.metinler.map((metin) => metin.slice(0, 320)),
});
