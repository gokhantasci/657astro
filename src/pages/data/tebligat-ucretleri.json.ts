import type { APIRoute } from 'astro';
import { tebligat, tamTablolar } from '../../lib/tebligat-veri';

// Yargılama Gideri masaüstü uygulaması (3.5.0+) tarifeyi buradan yeniler; alan adları değişirse uygulama güncellenemez.
// Başlamamış ücretler de vardır: uygulama onları bilgisayarın tarihine göre gizler.
export const GET: APIRoute = () => new Response(JSON.stringify({ ...tebligat, tablolar: tamTablolar }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
