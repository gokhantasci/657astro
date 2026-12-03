import type { APIRoute } from 'astro';
import { gysBelgeJson } from '../../lib/gys-gomulu-veri';

export const GET: APIRoute = () => new Response(gysBelgeJson, {
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
});
