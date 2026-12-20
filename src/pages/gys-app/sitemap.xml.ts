import type { APIRoute } from 'astro';
import digerKurumlar from '../../data/gys-diger-kurumlar.json';
import takvim from '../../data/gys-pgm-profil-takvimi.json';
import { GYS_HIYERARSI_DIZINLERI } from '../../lib/gys-profil-yolu.mjs';
import { gysKonular, gysResmiArsiv, gysSinavSayfalari, gysSorular, gysUrl, konuYolu, sinavYolu, soruYolu } from '../../lib/gys-yayin';
import { mulakatUnvanlari } from '../../lib/mulakat-unvanlari';

// gys.657.com.tr site haritası. Sunucu bu dosyayı alt alan adının /sitemap.xml adresinden verir;
// Search Console'da gys.657.com.tr mülküne bu adres eklenir. Ana sitenin haritasına girmez.
// Kişisel araç sayfaları (/performans/, /studyo/) içerik taşımadığı için listelenmez.
const SABIT = [
  '/',
  '/sinavlar/',
  '/konular/',
  '/sorular/',
  '/mulakat/',
  '/canli-sinav/',
  '/ilanlar/',
  '/sinav/ogretmenlik-kariyer-basamaklari/',
  '/sinav/diger-bakanlik-ortak/',
  '/sinav/saglik-gys-unvan/',
  '/sinav/meb-sube-sef/',
  ...digerKurumlar.map((k) => `/sinav/diger-kurumlar/${k.id}/`),
];

export const GET: APIRoute = () => {
  const profilYollari = new Map([
    ...GYS_HIYERARSI_DIZINLERI.map((yol) => [yol, takvim.icerikGuncelleme] as const),
    ...gysSinavSayfalari.map(({ kayit, kategoriler }) => [
      sinavYolu([kayit.dugum, ...kategoriler].map((d) => d.id).join('/')),
      takvim.icerikGuncelleme,
    ] as const),
  ]);
  const yollar = [
    ...SABIT,
    ...mulakatUnvanlari.map((unvan) => `/mulakat/${unvan.id}/`),
    ...profilYollari.keys(),
    ...gysKonular.map((k) => konuYolu(k.id)),
    ...gysSorular.map((s) => soruYolu(s.id)),
    ...gysResmiArsiv.filter((s) => s.durum === 'dogrulandi').map((s) => soruYolu(s.id)),
  ];
  const satirlar = [...new Set(yollar)]
    .map((y) => `<url><loc>${gysUrl(y)}</loc>${profilYollari.has(y) ? `<lastmod>${profilYollari.get(y)}</lastmod>` : ''}</url>`)
    .join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${satirlar}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
