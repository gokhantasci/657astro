import type { APIRoute } from 'astro';
import { tebligatlarYaniti } from '../../lib/eski-uclar';
import { tamTablolar } from '../../lib/tebligat-veri';

// Dolap 1.1.9+ okur: tebligatlar.json ile aynı biçim, başlamamış ücretler de içindedir (uygulama tarihe göre gizler).
export const GET: APIRoute = () => tebligatlarYaniti(tamTablolar);
