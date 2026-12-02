import { sorular } from '../../lib/mulakat';
import celdiriciler from '../../data/mulakat-celdiriciler.json';

export const prerender = true;

const celdiriciHaritasi = celdiriciler as Record<string, string[]>;

export function GET() {
  const veri = sorular.map((s) => {
    const y = celdiriciHaritasi[s.slug];
    return {
      id: s.slug,
      s: s.soru,
      c: s.cevap,
      m: s.mulakat ? 1 : 0,
      ...(y && y.length ? { y } : {}),
    };
  });
  return new Response(JSON.stringify(veri), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
