import {HARITA_GRUPLARI, haritaKayitlari} from '../../lib/site-haritasi';
import {araclar} from '../../lib/tools';
import {ad} from '../../lib/sayfa-sirasi';
import {GET as okunmaKatalogu} from '../okunma-katalogu.json';
export async function GET() {
  const basliklar = new Map<string,string>();
  for (const row of await (await okunmaKatalogu()).json()) basliklar.set(row.yol,row.baslik);
  for (const arac of araclar) if (arac.path && arac.tasindi) basliklar.set(arac.path,arac.title);
  const pages = new Map<string,string>();
  for (const group of HARITA_GRUPLARI) {
    for (const {loc} of await haritaKayitlari(group)) {
      if (!loc.startsWith('/') || loc.startsWith('//') || loc === '/tum-sayfalar/') continue;
      pages.set(loc,loc==='/' ? 'Ana sayfa' : basliklar.get(loc) || ad(loc));
    }
  }
  return Response.json([...pages]);
}
