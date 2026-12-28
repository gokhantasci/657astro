import klavyeOzet from '../data/klavye-ozet.json';

export interface ArsivSayfasi { slug: string; gruplar: string[]; h1: string; baslik: string; yazi?: string }

const Y = 'https://657.com.tr/';
/** Her resmî sınav grubunun kendi adresi: /arsiv/<slug>/. HSK'nın iki sınavı tek sayfadadır, aranan ad "HSK klavye metinleri". */
export const ARSIV_SAYFALARI: ArsivSayfasi[] = [
  { slug: 'pgm-2026', gruplar: ['pgm-2026'], h1: '2026 zabıt kâtibi klavye sınavı metinleri', baslik: '2026 Zabıt Kâtibi Klavye Sınavı Metinleri (PGM)', yazi: `${Y}2026-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'cte-2026', gruplar: ['cte-2026'], h1: '2026 ceza infaz kurumu kâtibi klavye sınavı metinleri', baslik: '2026 CTE Kâtiplik Klavye Sınavı Metinleri', yazi: `${Y}2026-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'pgm-2025-gorevde-yukselme', gruplar: ['pgm-2025-gys'], h1: '2025 görevde yükselme zabıt kâtibi klavye metinleri', baslik: '2025 Görevde Yükselme Zabıt Kâtibi Klavye Metinleri', yazi: `${Y}2025-yili-zabit-katibi-uygulamali-sinav-metinleri/` },
  { slug: 'pgm-2023', gruplar: ['pgm-2023'], h1: '2023 zabıt kâtibi klavye sınavı metinleri', baslik: '2023 Zabıt Kâtibi Klavye Sınavı Metinleri (PGM)', yazi: `${Y}2023-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'cte-2023', gruplar: ['cte-2023'], h1: '2023 ceza infaz kurumu kâtibi klavye sınavı metinleri', baslik: '2023 CTE Kâtiplik Klavye Sınavı Metinleri', yazi: `${Y}2023-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'pgm-2022', gruplar: ['pgm-2022'], h1: '2022 zabıt kâtibi klavye sınavı metinleri', baslik: '2022 Zabıt Kâtibi Klavye Sınavı Metinleri (PGM)', yazi: `${Y}2022-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'cte-2022', gruplar: ['cte-2022'], h1: '2022 ceza infaz kurumu kâtibi klavye sınavı metinleri', baslik: '2022 CTE Kâtiplik Klavye Sınavı Metinleri', yazi: `${Y}2022-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'pgm-2021', gruplar: ['pgm-2021'], h1: '2021 zabıt kâtibi klavye sınavı metinleri', baslik: '2021 Zabıt Kâtibi Klavye Sınavı Metinleri (PGM)', yazi: `${Y}2021-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'cte-2021', gruplar: ['cte-2021-nisan', 'cte-2021-mart'], h1: '2021 ceza infaz kurumu kâtibi klavye sınavı metinleri', baslik: '2021 CTE Kâtiplik Klavye Sınavı Metinleri (Mart ve Nisan)', yazi: `${Y}2021-yili-zabit-katibi-ve-cte-uygulamali-sinav-metinleri/` },
  { slug: 'cte-2019', gruplar: ['cte-2019'], h1: '2019 ceza infaz kurumu kâtibi klavye sınavı metinleri', baslik: '2019 CTE Kâtiplik Klavye Sınavı Metinleri', yazi: `${Y}2019-yili-cte-uygulamali-sinav-metinleri/` },
  { slug: 'hsk', gruplar: ['hsk-2027', 'hsk-2022', 'hsk-2020'], h1: 'HSK klavye sınavı metinleri', baslik: 'HSK Klavye Metinleri: VHKİ Uygulama Sınavı (2027, 2022 ve 2020)', yazi: `${Y}hsk-2027-vhki-klavye-sinav-metinleri-ve-aday-listeleri/` },
];
export const TEKRAR_YOLU = '/arsiv/tekrar-eden-metinler/';

const grupYolu = new Map(ARSIV_SAYFALARI.flatMap((s) => s.gruplar.map((g) => [g, `/arsiv/${s.slug}/`] as const)));
export const arsivYolu = (grup: string): string | undefined => grupYolu.get(grup);
export const grupBilgisi = (id: string) => klavyeOzet.gruplar.find((g) => g.id === id)!;
