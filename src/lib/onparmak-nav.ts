import type { SubdomainNavItem } from '../layouts/SubdomainLayout.astro';

/** onparmak.657.com.tr ana yatay navigasyon sekmeleri */
export const ONPARMAK_NAV: SubdomainNavItem[] = [
  { href: '/', label: 'Ana Sayfa' },
  { href: '/sinav/', label: 'Klavye Sınavı' },
  { href: '/duello/', label: 'Düello' },
  { href: '/hiz-testi/', label: 'Hız Testi' },
  { href: '/dersler/', label: 'Dersler' },
  { href: '/egzersizler/', label: 'Egzersizler' },
  { href: '/arsiv/', label: 'Metin Arşivi' },
  { href: '/gecmis/', label: 'Geçmiş' },
];

/** "Diğer ▾" açılır menüsündeki ek ve korunan sayfalar */
export const ONPARMAK_MORE_NAV: SubdomainNavItem[] = [
  { href: '/metin-yazdir/', label: 'Metin Yazdır' },
  { href: '/hatali-kelimeler/', label: 'Hatalı Kelimelerim' },
  { href: '/canli-sinav/', label: 'Canlı Sınav & Sıralama' },
  { href: '/oyunlar/', label: 'Yazma Oyunları' },
  { href: '/zorluk-siralamasi/', label: 'Zorluk Sıralaması' },
  { href: '/kriterler/', label: 'Kâtiplik Kriterleri' },
];
