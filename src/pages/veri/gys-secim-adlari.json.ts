import type { APIRoute } from 'astro';
import { gysSinavlar, sadeAd } from '../../lib/gys-yayin';

// Listeyi binlerce statik soru ve konu sayfasına gömmek yerine bir kez üret.
const unvanlar = Object.fromEntries(gysSinavlar.map(({ dugum }) => [dugum.id, sadeAd(dugum.ad)]));

export const GET: APIRoute = () => Response.json(unvanlar);
