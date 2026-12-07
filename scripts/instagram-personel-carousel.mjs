// 7 Aralık 2026 PGM Sözleşmeli Personel Sonuçları için 5 slaytlık 1080x1350 Instagram Carousel üretir.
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

const wrap = (str, maxChars) => {
  const words = String(str).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > maxChars) {
      lines.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + ' ' + w : w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
};

const header = (slideNo, total = 5) => `
  <rect x="56" y="42" width="120" height="60" rx="6" fill="${P.red}"/>
  ${txt(116, 85, '657', 40, P.white, 800, 'middle')}
  ${txt(190, 84, '.com.tr', 38, P.cream, 700)}
  ${txt(1024, 82, `07.12.2026  •  ${slideNo}/${total}`, 28, P.muted, 600, 'end')}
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
  ${txt(56, 308, '7 Aralık’ta 18 Komisyonda', 62, P.white, 800, 'start', SERIF)}
  ${txt(56, 386, 'Sonuç ve Duyuru Yayımlandı', 62, P.amber, 800, 'start', SERIF)}
  ${txt(56, 456, '7.615 pozisyonluk 4/B personel alımında bugün 17 yeni komisyon', 30, P.muted, 500)}
  ${txt(56, 498, 'sonuç açıkladı; Kars ise belge teslim duyurusu paylaştı.', 30, P.muted, 500)}

  <rect x="56" y="560" width="466" height="280" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
  <rect x="56" y="560" width="466" height="10" rx="4" fill="${P.amber}"/>
  ${txt(94, 634, 'AÇIKLANAN KOMİSYON', 24, P.muted, 700)}
  ${txt(94, 748, '117 / 192', 88, P.white, 800)}
  ${txt(94, 808, '+17 yeni komisyon (07.12.2026)', 25, P.green, 700)}

  <rect x="558" y="560" width="466" height="280" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
  <rect x="558" y="560" width="466" height="10" rx="4" fill="${P.red}"/>
  ${txt(596, 634, 'İL GENELİ DURUMU', 24, P.muted, 700)}
  ${txt(596, 748, '72 / 81 İl', 84, P.white, 800)}
  ${txt(596, 808, 'Henüz sonuç olmayan 9 il kaldı', 25, P.amber, 700)}

  <rect x="56" y="886" width="968" height="310" rx="14" fill="${P.panel2}" stroke="${P.border}" stroke-width="2"/>
  <rect x="56" y="886" width="14" height="310" fill="${P.red}"/>
  ${txt(100, 952, 'BUGÜN DUYURUSU GELEN ÜNVANLAR', 24, P.amber, 800)}
  ${txt(100, 1016, 'Zabıt Kâtibi (17)  •  Mübaşir (16)  •  Hizmetli (16)', 34, P.white, 700)}
  ${txt(100, 1072, 'Koruma ve Güvenlik (4)  •  Şoför (4)  •  Aşçı (4)', 34, P.white, 700)}
  ${txt(100, 1142, 'Tüm komisyonlar ve durum izahı için yana kaydırın →', 28, P.muted, 600)}
  `,
  1,
  'Kaynak: resmî adliye duyuruları  •  657.com.tr',
);

// SLIDE 2: Durum İzahı
const cards2 = [
  {
    no: '01',
    title: 'Sonuçlar Tek Merkezden Açıklanmıyor',
    lines: [
      '7.615 kişilik PGM sözleşmeli personel alımında her adalet',
      'komisyonu kendi adliye sitesinden ayrı tarihlerde ilan veriyor.',
      'Bu nedenle 72 ilde sonuç varken 9 ilde hâlâ bekleniyor.',
    ],
  },
  {
    no: '02',
    title: 'Ünvan Ünvan veya Tek İlan Farkı',
    lines: [
      'Adana, Edirne ve Çanakkale tüm ünvanları birlikte yayımlarken;',
      'Muğla, Kırıkhan, Dörtyol ve Akhisar gibi komisyonlar her ünvan',
      'için ayrı duyuru açıyor. Kendi ünvanınızı ayrıca kontrol edin.',
    ],
  },
  {
    no: '03',
    title: 'PGM (7.615) ile CTE (5.766) Karıştırılmamalı',
    lines: [
      'Aynı adliye sitelerinde İKM, cezaevi kâtibi gibi CTE sonuçları',
      'da yayımlanıyor. Bugün duyuru paylaşan 18 komisyonun tamamı',
      'PGM kapsamındadır; kazananlar 15 gün içinde belge teslim eder.',
    ],
  },
];

let body2 = `
  ${badge(56, 172, 'DURUM İZAHI')}
  ${txt(56, 294, 'Neden Parça Parça Açıklanıyor?', 54, P.white, 800, 'start', SERIF)}
  ${txt(56, 350, 'Adayların en çok sorduğu 3 temel nokta:', 29, P.muted, 500)}
`;
cards2.forEach((c, idx) => {
  const y = 398 + idx * 274;
  body2 += `
    <rect x="56" y="${y}" width="968" height="244" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
    <rect x="56" y="${y}" width="14" height="244" fill="${idx === 1 ? P.amber : P.red}"/>
    <circle cx="122" cy="${y + 58}" r="28" fill="${P.amber}"/>
    ${txt(122, y + 68, c.no, 26, P.amberDark, 800, 'middle')}
    ${txt(170, y + 68, c.title, 34, P.white, 800)}
    ${c.lines.map((l, li) => txt(100, y + 124 + li * 42, l, 26, P.muted, 500)).join('')}
  `;
});
const slide2 = () => renderSvg(body2, 2, 'Detaylı rehber: 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/');

// SLIDE 3: Bugün Açıklanan Ünvanlar
const unvanlar = [
  ['Zabıt Kâtibi', '17 komisyon', 'Adana, Akhisar, Akşehir, Birecik, Çanakkale, Çeşme, Dörtyol, Edirne, Fethiye, Gemlik, İskenderun, Kars*, Karşıyaka, Kırıkhan, Kozan, Muğla, Tunceli'],
  ['Mübaşir', '16 komisyon', 'Adana, Akhisar, Akşehir, Birecik, Çanakkale, Çeşme, Dörtyol, Edirne, Fethiye, Gemlik, İskenderun, Kars*, Karşıyaka, Kırıkhan, Muğla, Tunceli'],
  ['Destek Personeli (Hizmetli)', '16 komisyon', 'Adana, Akhisar, Birecik, Çanakkale, Çeşme, Edirne, Fethiye, Gemlik, İskenderun, Kars*, Karşıyaka, Kırıkhan, Kozan, Muğla, Tunceli + Bolvadin PGM'],
  ['Koruma ve Güvenlik Görevlisi', '4 komisyon', 'Adana, Edirne, İskenderun, Kozan'],
  ['Destek Personeli (Şoför)', '4 komisyon', 'Birecik, Çeşme, Fethiye, Muğla'],
  ['Destek Personeli (Aşçı)', '4 komisyon', 'Dörtyol, Kars*, Karşıyaka, Kozan'],
];

let body3 = `
  ${badge(56, 172, '07.12.2026 ÜNVAN DAĞILIMI')}
  ${txt(56, 290, 'Bugün Açıklanan Tüm Ünvanlar', 52, P.white, 800, 'start', SERIF)}
  ${txt(56, 344, 'Bolvadin genel PGM sorgu ekranı açtı; *Kars belge teslim duyurusu yayımladı.', 25, P.muted, 500)}
`;
let y3 = 370;
for (const [ad, sayi, liste] of unvanlar) {
  const lines = wrap(liste, 68);
  const h = 64 + lines.length * 28;
  body3 += `
    <rect x="56" y="${y3}" width="968" height="${h}" rx="12" fill="${P.panel}" stroke="${P.border}" stroke-width="1.5"/>
    <rect x="56" y="${y3}" width="10" height="${h}" fill="${P.amber}"/>
    ${txt(88, y3 + 40, ad, 29, P.white, 800)}
    ${txt(996, y3 + 40, sayi, 26, P.amber, 800, 'end')}
    ${lines.map((l, i) => txt(88, y3 + 74 + i * 28, l, 21, P.muted, 500)).join('')}
  `;
  y3 += h + 12;
}
const slide3 = () => renderSvg(body3, 3, 'Adliye duyuru başlıklarına göre derlenmiştir.');

// SLIDE 4 & 5: Komisyonlar 1/2 ve 2/2
function renderKomisyonSlide(slideNo, partLabel, rows, extraBox = '') {
  let b = `
    ${badge(56, 172, `BUGÜN AÇIKLANAN KOMİSYONLAR (${partLabel})`)}
    ${txt(56, 288, `7 Aralık 2026 Adliye Listesi (${partLabel})`, 48, P.white, 800, 'start', SERIF)}
  `;
  rows.forEach(([il, kom, det], idx) => {
    const y = 330 + idx * 94;
    b += `
      <rect x="56" y="${y}" width="968" height="80" rx="10" fill="${idx % 2 === 0 ? P.panel : P.panel2}" stroke="${P.border}" stroke-width="1.5"/>
      <rect x="56" y="${y}" width="10" height="80" fill="${P.green}"/>
      ${txt(86, y + 36, kom, 28, P.white, 800)}
      ${txt(86, y + 66, det, 22, P.muted, 500)}
      ${txt(996, y + 48, il, 23, P.amber, 700, 'end')}
    `;
  });
  b += extraBox;
  return renderSvg(b, slideNo, 'Tam liste (192 komisyon): 657.com.tr');
}

const slide4 = () => renderKomisyonSlide(4, '1/2', [
  ['Adana', 'Adana Adliyesi', 'Zabıt Kâtibi, Mübaşir, Koruma ve Güvenlik, Hizmetli'],
  ['Manisa', 'Akhisar Adliyesi', 'Zabıt Kâtibi, Mübaşir, Hizmetli'],
  ['Konya', 'Akşehir Adliyesi', 'Zabıt Kâtibi, Mübaşir'],
  ['Şanlıurfa', 'Birecik Adliyesi', 'Zabıt Kâtibi, Mübaşir, Şoför, Hizmetli'],
  ['Afyonkarahisar', 'Bolvadin Adliyesi', 'PGM Sözleşmeli Personel Atanmaya Hak Kazananlar Sorgu'],
  ['Çanakkale', 'Çanakkale Adliyesi', 'Zabıt Kâtibi, Mübaşir, Hizmetli'],
  ['İzmir', 'Çeşme Adliyesi', 'Zabıt Kâtibi, Mübaşir, Şoför, Hizmetli'],
  ['Hatay', 'Dörtyol Adliyesi', 'Zabıt Kâtibi, Mübaşir, Aşçı'],
  ['Edirne', 'Edirne Adliyesi', 'Zabıt Kâtibi, Mübaşir, Koruma ve Güvenlik, Hizmetli'],
]);

const slide5 = () => renderKomisyonSlide(
  5,
  '2/2',
  [
    ['Muğla', 'Fethiye Adliyesi', 'Zabıt Kâtibi, Mübaşir, Hizmetli, Şoför'],
    ['Bursa', 'Gemlik Adliyesi', 'Zabıt Kâtibi, Mübaşir, Hizmetli'],
    ['Hatay', 'İskenderun Adliyesi', 'Zabıt Kâtibi, Mübaşir, Koruma ve Güvenlik, Hizmetli'],
    ['Kars', 'Kars Adliyesi (Belge)', 'Zabıt Kâtibi, Mübaşir, Hizmetli, Aşçı (sonuç: 04.12.2026)'],
    ['İzmir', 'Karşıyaka Adliyesi', 'Zabıt Kâtibi, Mübaşir, Aşçı, Hizmetli'],
    ['Hatay', 'Kırıkhan Adliyesi', 'Zabıt Kâtibi, Mübaşir, Hizmetli'],
    ['Adana', 'Kozan Adliyesi', 'Zabıt Kâtibi, Koruma ve Güvenlik, Hizmetli, Aşçı'],
    ['Muğla', 'Muğla Adliyesi', 'Zabıt Kâtibi, Mübaşir, Şoför, Hizmetli'],
    ['Tunceli', 'Tunceli Adliyesi', 'Zabıt Kâtibi, Mübaşir, Hizmetli'],
  ],
  `
  <rect x="56" y="1182" width="968" height="52" rx="8" fill="${P.red}"/>
  ${txt(540, 1216, '192 Komisyonluk Güncel Tablo → 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/', 22, P.white, 700, 'middle')}
  `,
);

const caption = `7 Aralık 2026 PGM Sözleşmeli Personel Alımı Sonuç Özeti

Bugün 17 yeni adalet komisyonunda ilk sözlü sınav sonuçları yayımlandı, Kars Adliyesi ise önceki sonucun ardından belge teslim duyurusunu paylaştı. Böylece 192 komisyonun 117'sinde (72 il) sonuçlar açıklanmış oldu; henüz hiçbir PGM sonucu açıklanmayan 9 il kaldı.

Neden parça parça açıklanıyor?
• 7.615 kişilik PGM 4/B alımı tek merkezden değil, her adalet komisyonu tarafından kendi adliye sitesinde ilan ediliyor.
• Bazı komisyonlar tüm ünvanları tek duyuruda, bazıları ünvan ünvan yayımlıyor.
• Aynı adliyelerde CTE (5.766) sonuçları da yayımlandığı için ilan kapsamını karıştırmamak gerekiyor.

Bugün duyurusu gelen komisyonlar:
Adana, Akhisar, Akşehir, Birecik, Bolvadin, Çanakkale, Çeşme, Dörtyol, Edirne, Fethiye, Gemlik, İskenderun, Kars (belge teslim), Karşıyaka, Kırıkhan, Kozan, Muğla, Tunceli.

Tüm 192 komisyonun güncel tablosu ve doğrudan adliye bağlantıları:
https://657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/

#657comtr #AdaletBakanlığı #PGM #ZabıtKâtibi #Mübaşir #SözleşmeliPersonel #KPSS #MemurAlımı`;

export const CAROUSEL_ACIKLAMA = caption;
export const CAROUSEL_SLAYTLAR = [
  { ad: '2026-12-07-pgm-01-kapak', olustur: slide1 },
  { ad: '2026-12-07-pgm-02-durum-izahi', olustur: slide2 },
  { ad: '2026-12-07-pgm-03-unvanlar', olustur: slide3 },
  { ad: '2026-12-07-pgm-04-komisyonlar-1', olustur: slide4 },
  { ad: '2026-12-07-pgm-05-komisyonlar-2', olustur: slide5 },
];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] || 'D:/Yazılım/657astro/local-inceleme/ig-carousel/2026-12-07';
  mkdirSync(OUT, { recursive: true });
  const adlar = ['01-kapak.jpg', '02-durum-izahi.jpg', '03-unvanlar.jpg', '04-komisyonlar-1.jpg', '05-komisyonlar-2.jpg'];
  for (let i = 0; i < CAROUSEL_SLAYTLAR.length; i++) {
    writeFileSync(join(OUT, adlar[i]), await CAROUSEL_SLAYTLAR[i].olustur());
  }
  writeFileSync(join(OUT, 'caption.txt'), caption);
  console.log('Carousel slides generated in:', OUT);
}
