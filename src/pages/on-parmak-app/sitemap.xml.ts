import type { APIRoute } from 'astro';
import klavyeOzet from '../../data/klavye-ozet.json';
import { ARSIV_SAYFALARI, TEKRAR_YOLU } from '../../lib/onparmak-arsiv-sayfalari';

const KOK = 'https://onparmak.657.com.tr';

// onparmak.657.com.tr site haritası. Sunucu bu dosyayı alt alan adının /sitemap.xml adresinden verir.
// Yalnızca herkese açık içerik ve araç sayfaları listelenir (kişisel tarayıcı sayfaları /gecmis/ ve /hatali-kelimeler/ hariç).
const YOLLAR: Array<{ yol: string; oncelik: string; siklik: string }> = [
  { yol: '/', oncelik: '1.0', siklik: 'weekly' },
  { yol: '/sinav/', oncelik: '1.0', siklik: 'weekly' },
  { yol: '/hiz-testi/', oncelik: '0.9', siklik: 'weekly' },
  { yol: '/dersler/', oncelik: '0.9', siklik: 'weekly' },
  { yol: '/dersler/f-klavye/', oncelik: '0.9', siklik: 'monthly' },
  { yol: '/dersler/q-klavye/', oncelik: '0.9', siklik: 'monthly' },
  { yol: '/dersler/e-klavye/', oncelik: '0.9', siklik: 'monthly' },
  { yol: '/egzersizler/', oncelik: '0.8', siklik: 'weekly' },
  { yol: '/oyunlar/', oncelik: '0.8', siklik: 'weekly' },
  { yol: '/arsiv/', oncelik: '0.9', siklik: 'monthly' },
  { yol: TEKRAR_YOLU, oncelik: '0.9', siklik: 'monthly' },
  ...ARSIV_SAYFALARI.map((s) => ({ yol: `/arsiv/${s.slug}/`, oncelik: '0.8', siklik: 'monthly' })),
  { yol: '/metin-yazdir/', oncelik: '0.8', siklik: 'monthly' },
  { yol: '/zorluk-siralamasi/', oncelik: '0.8', siklik: 'monthly' },
  { yol: '/duello/', oncelik: '0.8', siklik: 'daily' },
  { yol: '/kendinle-yaris/', oncelik: '0.7', siklik: 'monthly' },
  { yol: '/kriterler/', oncelik: '0.8', siklik: 'monthly' },
];

export const GET: APIRoute = () => {
  const hamTarih = String((klavyeOzet as { guncelleme?: string }).guncelleme || '').slice(0, 10);
  const tarih = /^\d{4}-\d{2}-\d{2}$/.test(hamTarih) ? hamTarih : new Date().toISOString().slice(0, 10);
  const satirlar = YOLLAR.map(
    ({ yol, oncelik, siklik }) =>
      `<url><loc>${KOK}${yol}</loc><lastmod>${tarih}</lastmod><changefreq>${siklik}</changefreq><priority>${oncelik}</priority></url>`,
  ).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${satirlar}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
