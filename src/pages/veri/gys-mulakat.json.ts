import { tekilTestSorulari } from '../../lib/mulakat';
import celdiriciler from '../../data/mulakat-celdiriciler.json';
import { soruUnvanlari } from '../../lib/mulakat-unvanlari';

export const prerender = true;

const celdiriciHaritasi = celdiriciler as Record<string, string[]>;

export function GET() {
  const veri = tekilTestSorulari.map((s) => {
    const y = celdiriciHaritasi[s.slug];
    return {
      id: s.slug,
      s: s.soru,
      c: s.cevap,
      ...(s.kisa && s.kisa.length ? { k: s.kisa } : {}),
      m: s.mulakat ? 1 : 0,
      u: soruUnvanlari(s),
      ...(y && y.length ? { y } : {}),
    };
  });
  return new Response(JSON.stringify(veri), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
