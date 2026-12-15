import { createHash } from 'node:crypto';
import agac from '../data/gys-agac.json';
import kartlar from '../data/gys-kartlar.json';
import sureler from '../data/gys-sureler.json';
import { gysHavuzSurumu, gysKapsamOzeti } from './gys-havuz-yayini';

/**
 * GYS çalışma sayfasının gömülü veri blokları.
 *
 * Bu iki blok HTML'e gömüldüğünde her sayfa ~344 KB büyüyordu (belge 206 KB,
 * ağaç 138 KB). Artık derlemede ayrı JSON dosyası olarak yayımlanır ve sayfa
 * açılışında `/veri/*.json` adresinden çekilir. Adresteki `?v=` sürümü içeriğin
 * özetinden üretildiği için yayın sonrası tarayıcı önbelleği kendiliğinden tazelenir.
 * Servis çalışanı `/veri/*` isteklerini zaten çevrimdışı için saklar (public/sw.js).
 */

type Pasiflenebilir = { pasif?: boolean };

export const gysAgacJson = JSON.stringify({ ...agac, havuzSurumu: gysHavuzSurumu, ozet: gysKapsamOzeti });

export const gysBelgeJson = JSON.stringify({
  kartlar: (kartlar as Pasiflenebilir[]).filter((x) => !x.pasif),
  sureler: (sureler as Pasiflenebilir[]).filter((x) => !x.pasif),
});

const surum = (metin: string) => createHash('sha256').update(metin).digest('hex').slice(0, 12);

export const gysAgacYolu = `/veri/gys-agac.json?v=${surum(gysAgacJson)}`;
export const gysBelgeYolu = `/veri/gys-belge.json?v=${surum(gysBelgeJson)}`;
