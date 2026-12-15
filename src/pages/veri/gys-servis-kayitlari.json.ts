import type { APIRoute } from 'astro';
import { gysHavuzSurumu, gysSoruKimlikleri } from '../../lib/gys-havuz-yayini';
import { dugumBolumleri } from '../../lib/gys-motor';
import { gysKok } from '../../lib/gys-yayin';
import { mulakatSoruKimligi } from '../../lib/gys-calisma';
import { testSorular } from '../../lib/mulakat';

export const GET: APIRoute = () => new Response(JSON.stringify({
  surum: gysHavuzSurumu,
  sorular: [...Object.keys(gysSoruKimlikleri), ...testSorular.map((s) => mulakatSoruKimligi(s.slug))],
  bolumler: [...dugumBolumleri(gysKok)],
}), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
