import type { APIRoute } from 'astro';
import { gysAgacJson } from '../../lib/gys-gomulu-veri';

export const GET: APIRoute = () => new Response(gysAgacJson, {
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
});
