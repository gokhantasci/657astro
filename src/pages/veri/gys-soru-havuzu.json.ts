import type { APIRoute } from 'astro';
import { gysHavuzJson } from '../../lib/gys-havuz-yayini';

export const GET: APIRoute = () => new Response(gysHavuzJson, {
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
});
