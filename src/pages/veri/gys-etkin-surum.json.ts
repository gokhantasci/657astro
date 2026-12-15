import type { APIRoute } from 'astro';
import { gysHavuzSurumu } from '../../lib/gys-havuz-yayini';

export const GET: APIRoute = () => new Response(JSON.stringify({ surum: gysHavuzSurumu }), {
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});
