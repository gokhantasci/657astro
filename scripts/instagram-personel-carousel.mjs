// 8 Aralık 2026 PGM Sözleşmeli Personel Sonuçları için 4 slaytlık 1080x1350 Instagram Carousel üretir.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const FONT = 'DejaVu Sans, Arial, Helvetica, sans-serif';
const SERIF = 'DejaVu Serif, Georgia, Times New Roman, serif';

const P = {
  bg1: '#0f213a',
  bg2: '#172d4b',
  panel: '#1d375c',
  panel2: '#152a47',
  border: '#365887',
  red: '#c8102e',
  amber: '#f59e0b',
  amberDark: '#1b1407',
  white: '#ffffff',
  cream: '#f6f8fc',
  muted: '#b9c9e2',
  green: '#22c55e',
};

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const txt = (x, y, s, size, color = P.white, weight = 700, anchor = 'start', font = FONT) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(s)}</text>`;

const header = (slideNo, total = 4) => `
  <rect x="56" y="42" width="120" height="60" rx="6" fill="${P.red}"/>
  ${txt(116, 85, '657', 40, P.white, 800, 'middle')}
  ${txt(190, 84, '.com.tr', 38, P.cream, 700)}
  ${txt(1024, 82, `08.12.2026  •  ${slideNo}/${total}`, 28, P.muted, 600, 'end')}
  <rect x="56" y="122" width="968" height="2" fill="${P.border}" opacity="0.55"/>
  <rect x="56" y="120" width="190" height="6" fill="${P.red}"/>
`;

const footer = (notMetni) => `
  <rect x="56" y="1250" width="968" height="2" fill="${P.border}" opacity="0.45"/>
  ${txt(56, 1296, notMetni, 26, P.muted, 500)}
  ${txt(1024, 1296, '@657comtr', 26, P.amber, 700, 'end')}
  <rect y="1334" width="1080" height="16" fill="${P.red}"/>
`;

const badge = (x, y, label, bg = P.amber, fg = P.amberDark) => {
  const w = Math.round(label.length * 16.5 + 48);
  return `<rect x="${x}" y="${y}" width="${w}" height="48" rx="6" fill="${bg}"/>${txt(x + w / 2, y + 33, label, 23, fg, 800, 'middle')}`;
};

async function renderSvg(body, slideNo, foot) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${P.bg1}"/>
        <stop offset="1" stop-color="${P.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1350" fill="url(#g)"/>
    ${header(slideNo)}
    ${body}
    ${footer(foot)}
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 93 }).toBuffer();
}

// SLIDE 1: Kapak
const slide1 = () => renderSvg(
  `
  ${badge(56, 172, 'PGM SÖZLEŞMELİ PERSONEL SONUÇLARI')}
  ${txt(56, 308, '8 Aralık’ta 3 Komisyonda', 62, P.white, 800, 'start', SERIF)}
  ${txt(56, 386, 'Daha Sonuçlar Açıklandı', 62, P.amber, 800, 'start', SERIF)}
  ${txt(56, 456, 'Cizre, Çarşamba ve İnegöl adliyelerinde sözlü sınav sonuçları', 30, P.muted, 500)}
  ${txt(56, 498, 'yayımlandı; Şırnak ilinde de ilk PGM sonucu gelmiş oldu.', 30, P.muted, 500)}

  <rect x="56" y="560" width="466" height="280" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
  <rect x="56" y="560" width="466" height="10" rx="4" fill="${P.amber}"/>
  ${txt(94, 634, 'AÇIKLANAN KOMİSYON', 24, P.muted, 700)}
  ${txt(94, 748, '120 / 192', 88, P.white, 800)}
  ${txt(94, 808, '+3 yeni komisyon (08.12.2026)', 25, P.green, 700)}

  <rect x="558" y="560" width="466" height="280" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
  <rect x="558" y="560" width="466" height="10" rx="4" fill="${P.red}"/>
  ${txt(596, 634, 'İL GENELİ DURUMU', 24, P.muted, 700)}
  ${txt(596, 748, '73 / 81 İl', 84, P.white, 800)}
  ${txt(596, 808, 'Henüz sonuç olmayan 8 il kaldı', 25, P.amber, 700)}

  <rect x="56" y="886" width="968" height="310" rx="14" fill="${P.panel2}" stroke="${P.border}" stroke-width="2"/>
  <rect x="56" y="886" width="14" height="310" fill="${P.green}"/>
  ${txt(100, 952, 'BUGÜN AÇIKLAYAN ADLİYELER', 24, P.amber, 800)}
  ${txt(100, 1020, 'Cizre (Şırnak)  •  Çarşamba (Samsun)  •  İnegöl (Bursa)', 33, P.white, 700)}
  ${txt(100, 1080, 'Zabıt Kâtibi, Mübaşir, Hizmetli ve Koruma-Güvenlik', 29, P.muted, 500)}
  ${txt(100, 1146, 'Ünvan detayları ve bekleyen 8 il için kaydırın →', 27, P.green, 700)}
  `,
  1,
  'Kaynak: resmî adliye duyuruları  •  657.com.tr',
);

// SLIDE 2: Bugün Açıklanan 3 Komisyon ve Ünvanlar
const cards2 = [
  {
    il: 'Şırnak (İlk PGM sonucu)',
    ad: 'Cizre Adliyesi',
    unvanlar: 'Sözleşmeli Zabıt Kâtipliği  •  Sözleşmeli Mübaşir',
    not: 'Şırnak ilinde ilk kez PGM sözlü sınav sonucu yayımlandı.',
  },
  {
    il: 'Samsun',
    ad: 'Çarşamba Adliyesi',
    unvanlar: 'Zabıt Kâtibi  •  Mübaşir  •  Destek Personeli (Hizmetli)',
    not: 'Her üç ünvan için ayrı ayrı sınav sonuç ilanı yayımlandı.',
  },
  {
    il: 'Bursa',
    ad: 'İnegöl Adliyesi',
    unvanlar: 'Zabıt Kâtibi  •  Mübaşir  •  Hizmetli  •  Koruma ve Güvenlik',
    not: '4 ünvan tek duyuruda sözlü sınav sonuçlarıyla paylaşıldı.',
  },
];

let body2 = `
  ${badge(56, 172, '08.12.2026 SONUÇ LİSTESİ')}
  ${txt(56, 294, 'Bugün Açıklanan 3 Komisyon', 54, P.white, 800, 'start', SERIF)}
  ${txt(56, 350, 'Adliye duyurularına göre açıklanan ünvanlar:', 29, P.muted, 500)}
`;
cards2.forEach((c, idx) => {
  const y = 398 + idx * 274;
  body2 += `
    <rect x="56" y="${y}" width="968" height="244" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
    <rect x="56" y="${y}" width="14" height="244" fill="${P.green}"/>
    ${txt(100, y + 66, c.ad, 40, P.white, 800)}
    ${txt(990, y + 64, c.il, 25, P.amber, 700, 'end')}
    ${txt(100, y + 128, c.unvanlar, 29, P.green, 700)}
    ${txt(100, y + 188, c.not, 25, P.muted, 500)}
  `;
});
const slide2 = () => renderSvg(body2, 2, 'Doğrudan adliye bağlantıları: 657.com.tr');

// SLIDE 3: Ünvan Özeti & Süreç Notu
const body3 = `
  ${badge(56, 172, 'ÜNVAN DAĞILIMI & HATIRLATMA')}
  ${txt(56, 294, 'Bugün Açıklanan Ünvanlar', 54, P.white, 800, 'start', SERIF)}
  ${txt(56, 350, 'Kazanan adaylar için belge teslim süreci başladı:', 29, P.muted, 500)}

  <rect x="56" y="398" width="968" height="122" rx="12" fill="${P.panel}" stroke="${P.border}" stroke-width="1.5"/>
  <rect x="56" y="398" width="12" height="122" fill="${P.amber}"/>
  ${txt(94, 452, 'Zabıt Kâtibi', 34, P.white, 800)}
  ${txt(992, 452, '3 komisyon', 30, P.amber, 800, 'end')}
  ${txt(94, 494, 'Cizre, Çarşamba, İnegöl', 24, P.muted, 500)}

  <rect x="56" y="540" width="968" height="122" rx="12" fill="${P.panel}" stroke="${P.border}" stroke-width="1.5"/>
  <rect x="56" y="540" width="12" height="122" fill="${P.amber}"/>
  ${txt(94, 594, 'Mübaşir', 34, P.white, 800)}
  ${txt(992, 594, '3 komisyon', 30, P.amber, 800, 'end')}
  ${txt(94, 636, 'Cizre, Çarşamba, İnegöl', 24, P.muted, 500)}

  <rect x="56" y="682" width="968" height="122" rx="12" fill="${P.panel}" stroke="${P.border}" stroke-width="1.5"/>
  <rect x="56" y="682" width="12" height="122" fill="${P.amber}"/>
  ${txt(94, 736, 'Destek Personeli (Hizmetli)', 34, P.white, 800)}
  ${txt(992, 736, '2 komisyon', 30, P.amber, 800, 'end')}
  ${txt(94, 778, 'Çarşamba, İnegöl', 24, P.muted, 500)}

  <rect x="56" y="824" width="968" height="122" rx="12" fill="${P.panel}" stroke="${P.border}" stroke-width="1.5"/>
  <rect x="56" y="824" width="12" height="122" fill="${P.amber}"/>
  ${txt(94, 878, 'Koruma ve Güvenlik Görevlisi', 34, P.white, 800)}
  ${txt(992, 878, '1 komisyon', 30, P.amber, 800, 'end')}
  ${txt(94, 920, 'İnegöl', 24, P.muted, 500)}

  <rect x="56" y="976" width="968" height="224" rx="14" fill="${P.panel2}" stroke="${P.border}" stroke-width="2"/>
  <rect x="56" y="976" width="14" height="224" fill="${P.red}"/>
  ${txt(98, 1036, 'BELGE TESLİM SÜRESİ: 15 GÜN', 26, P.amber, 800)}
  ${txt(98, 1090, 'İstihdama hak kazanan adayların sonuç ilanı tarihinden', 27, P.white, 500)}
  ${txt(98, 1132, 'itibaren 15 gün içinde belgelerini teslim etmesi gerekir.', 27, P.white, 500)}
  ${txt(98, 1174, 'PGM (7.615) ve CTE (5.766) duyurularını karıştırmayın.', 24, P.muted, 500)}
`;
const slide3 = () => renderSvg(body3, 3, 'Detaylar: 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/');

// SLIDE 4: Bekleyen 8 İl + CTA
const bekleyen8 = [
  ['Kocaeli', '169 kontenjan'],
  ['Sakarya', '138 kontenjan'],
  ['Mardin', '99 kontenjan'],
  ['Yalova', '40 kontenjan'],
  ['Niğde', '39 kontenjan'],
  ['Uşak', '37 kontenjan'],
  ['Sivas', '29 kontenjan'],
  ['Siirt', '27 kontenjan'],
];
let body4 = `
  ${badge(56, 172, 'KALAN İLLER  •  8 İL')}
  ${txt(56, 292, 'Henüz Sonuç Açıklanmayan 8 İl', 50, P.white, 800, 'start', SERIF)}
  ${txt(56, 344, 'Şırnak (Cizre) listeden çıktı; 73 ilde en az bir komisyon açıklandı.', 26, P.muted, 500)}
`;
bekleyen8.forEach(([il, kon], idx) => {
  const y = 392 + idx * 94;
  body4 += `
    <rect x="56" y="${y}" width="968" height="78" rx="10" fill="${idx % 2 === 0 ? P.panel : P.panel2}" stroke="${P.border}" stroke-width="1.5"/>
    <rect x="56" y="${y}" width="10" height="78" fill="${P.amber}"/>
    ${txt(90, y + 48, il, 31, P.white, 800)}
    ${txt(992, y + 48, kon, 25, P.muted, 600, 'end')}
  `;
});
body4 += `
  <rect x="56" y="1166" width="968" height="58" rx="10" fill="${P.red}"/>
  ${txt(540, 1204, '192 Komisyonluk Güncel Tablo → 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/', 22, P.white, 700, 'middle')}
`;
const slide4 = () => renderSvg(body4, 4, 'Güncel komisyon tablosu: 657.com.tr');

const caption = `8 Aralık 2026 PGM Sözleşmeli Personel Alımı Sonuç Özeti

Bugün 3 yeni adalet komisyonunda daha PGM sözlü sınav sonuçları açıklandı ve Şırnak ilinde ilk sonuç (Cizre) yayımlanmış oldu:
• Cizre (Şırnak): Zabıt Kâtibi, Mübaşir
• Çarşamba (Samsun): Zabıt Kâtibi, Mübaşir, Destek Personeli (Hizmetli)
• İnegöl (Bursa): Zabıt Kâtibi, Mübaşir, Hizmetli, Koruma ve Güvenlik Görevlisi

Böylece 192 adalet komisyonunun 120'sinde (73 il) sonuç açıklandı; henüz hiçbir PGM sonucu tespit edilmeyen 8 il kaldı (Kocaeli, Sakarya, Mardin, Yalova, Niğde, Uşak, Sivas, Siirt).

Tüm 192 komisyonun güncel tablosu ve doğrudan adliye bağlantıları:
https://657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/

#657comtr #AdaletBakanlığı #PGM #ZabıtKâtibi #Mübaşir #SözleşmeliPersonel #KPSS #MemurAlımı`;

export const CAROUSEL_ACIKLAMA = caption;
export const CAROUSEL_SLAYTLAR = [
  { ad: '2026-12-08-pgm-01-kapak', olustur: slide1 },
  { ad: '2026-12-08-pgm-02-komisyonlar', olustur: slide2 },
  { ad: '2026-12-08-pgm-03-unvanlar', olustur: slide3 },
  { ad: '2026-12-08-pgm-04-kalan-iller', olustur: slide4 },
];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] || 'D:/Yazılım/657astro/local-inceleme/ig-carousel/2026-12-08';
  mkdirSync(OUT, { recursive: true });
  const adlar = ['01-kapak.jpg', '02-komisyonlar.jpg', '03-unvanlar.jpg', '04-kalan-iller.jpg'];
  for (let i = 0; i < CAROUSEL_SLAYTLAR.length; i++) {
    writeFileSync(join(OUT, adlar[i]), await CAROUSEL_SLAYTLAR[i].olustur());
  }
  writeFileSync(join(OUT, 'caption.txt'), caption);
  console.log('Carousel slides generated in:', OUT);
}
