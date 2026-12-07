// 8 Aralık 2026 08:30 — Henüz açıklanmayan PGM komisyonları ve kontenjanları için 6 slaytlık 1080x1350 Instagram Carousel üretir.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

const fmt = (n) => Number(n).toLocaleString('tr-TR');

const header = (slideNo, total = 6) => `
  <rect x="56" y="42" width="120" height="60" rx="6" fill="${P.red}"/>
  ${txt(116, 85, '657', 40, P.white, 800, 'middle')}
  ${txt(190, 84, '.com.tr', 38, P.cream, 700)}
  ${txt(1024, 82, `08.12.2026  •  ${slideNo}/${total}`, 28, P.muted, 600, 'end')}
  <rect x="56" y="122" width="968" height="2" fill="${P.border}" opacity="0.55"/>
  <rect x="56" y="120" width="190" height="6" fill="${P.red}"/>
`;

const footer = (notMetni) => `
  <rect x="56" y="1250" width="968" height="2" fill="${P.border}" opacity="0.45"/>
  ${txt(56, 1296, notMetni, 25, P.muted, 500)}
  ${txt(1024, 1296, '@657comtr', 26, P.amber, 700, 'end')}
  <rect y="1334" width="1080" height="16" fill="${P.red}"/>
`;

const badge = (x, y, label, bg = P.amber, fg = P.amberDark) => {
  const w = Math.round(label.length * 16.2 + 48);
  return `<rect x="${x}" y="${y}" width="${w}" height="48" rx="6" fill="${bg}"/>${txt(x + w / 2, y + 33, label, 22, fg, 800, 'middle')}`;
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
    ${header(slideNo, 6)}
    ${body}
    ${footer(foot)}
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 93 }).toBuffer();
}

function veriOku() {
  const pgm = JSON.parse(readFileSync(new URL('../src/data/pgm-2026-komisyon-durum.json', import.meta.url), 'utf8'));
  const bekleyen = pgm.komisyonlar
    .filter((k) => k.durum !== 'aciklandi')
    .sort((a, b) => b.kontenjan - a.kontenjan || a.komisyon.localeCompare(b.komisyon, 'tr'));
  const aciklanan = pgm.komisyonlar.filter((k) => k.durum === 'aciklandi');
  const bekleyenKontenjan = bekleyen.reduce((s, k) => s + k.kontenjan, 0);
  const aciklananKontenjan = aciklanan.reduce((s, k) => s + k.kontenjan, 0);

  const ilMap = new Map();
  for (const k of pgm.komisyonlar) {
    if (!ilMap.has(k.il)) ilMap.set(k.il, { acik: false, kontenjan: 0, sayi: 0 });
    const row = ilMap.get(k.il);
    row.kontenjan += k.kontenjan;
    row.sayi += 1;
    if (k.durum === 'aciklandi') row.acik = true;
  }
  const bekleyenIller = [...ilMap.entries()]
    .filter(([, v]) => !v.acik)
    .map(([il, v]) => ({ il, kontenjan: v.kontenjan, sayi: v.sayi }))
    .sort((a, b) => b.kontenjan - a.kontenjan || a.il.localeCompare(b.il, 'tr'));

  return { pgm, bekleyen, aciklanan, bekleyenKontenjan, aciklananKontenjan, bekleyenIller };
}

function twoColSlide(rows, startRank, title, subtitle) {
  let body = `
    ${badge(56, 168, 'BEKLEYEN KOMİSYONLAR VE ALIM SAYILARI')}
    ${txt(56, 276, title, 44, P.white, 800, 'start', SERIF)}
    ${txt(56, 322, subtitle, 24, P.muted, 500)}
  `;
  const left = rows.slice(0, 10);
  const right = rows.slice(10, 20);
  const drawCol = (items, x, offset) => {
    items.forEach((k, i) => {
      const y = 356 + i * 86;
      const ad = k.komisyon.replace(' Bölge Adliye Mahkemesi', ' BAM').replace(' Bölge İdare Mahkemesi', ' BİM');
      const label = ad === k.il ? ad : `${ad} (${k.il})`;
      const shortLabel = label.length > 26 ? label.slice(0, 25) + '…' : label;
      body += `
        <rect x="${x}" y="${y}" width="470" height="74" rx="10" fill="${i % 2 === 0 ? P.panel : P.panel2}" stroke="${P.border}" stroke-width="1.4"/>
        <rect x="${x}" y="${y}" width="8" height="74" fill="${P.amber}"/>
        ${txt(x + 22, y + 46, `${startRank + offset + i}.`, 21, P.muted, 700)}
        ${txt(x + 62, y + 46, shortLabel, 21, P.white, 700)}
        ${txt(x + 452, y + 46, fmt(k.kontenjan), 25, P.amber, 800, 'end')}
      `;
    });
  };
  drawCol(left, 56, 0);
  drawCol(right, 554, 10);
  return body;
}

export function pgmBekleyenCarouselVerisi() {
  const { pgm, bekleyen, bekleyenKontenjan, aciklananKontenjan, bekleyenIller } = veriOku();

  const slide1 = () =>
    renderSvg(
      `
      ${badge(56, 172, 'PGM 2026 • BEKLEYEN KOMİSYONLAR')}
      ${txt(56, 304, `${bekleyen.length} Komisyonda`, 64, P.white, 800, 'start', SERIF)}
      ${txt(56, 384, `${fmt(bekleyenKontenjan)} Kadro Bekleniyor`, 60, P.amber, 800, 'start', SERIF)}
      ${txt(56, 452, '7.615 pozisyonluk Adalet Bakanlığı 4/B personel alımında henüz', 29, P.muted, 500)}
      ${txt(56, 494, 'sonuç açıklamayan adalet komisyonları ve toplam alım sayıları.', 29, P.muted, 500)}

      <rect x="56" y="556" width="466" height="284" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
      <rect x="56" y="556" width="466" height="10" rx="4" fill="${P.amber}"/>
      ${txt(94, 628, 'SONUÇ BEKLEYEN', 24, P.muted, 700)}
      ${txt(94, 738, `${bekleyen.length} / ${pgm.komisyonSayisi}`, 84, P.white, 800)}
      ${txt(94, 802, `${fmt(bekleyenKontenjan)} kadro (%${Math.round((bekleyenKontenjan / 7615) * 100)})`, 26, P.amber, 700)}

      <rect x="558" y="556" width="466" height="284" rx="14" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
      <rect x="558" y="556" width="466" height="10" rx="4" fill="${P.green}"/>
      ${txt(596, 628, 'AÇIKLANAN', 24, P.muted, 700)}
      ${txt(596, 738, `${pgm.aciklananKomisyon} / ${pgm.komisyonSayisi}`, 84, P.white, 800)}
      ${txt(596, 802, `${fmt(aciklananKontenjan)} kadro (${pgm.aciklananIl} il)`, 26, P.green, 700)}

      <rect x="56" y="884" width="968" height="316" rx="14" fill="${P.panel2}" stroke="${P.border}" stroke-width="2"/>
      <rect x="56" y="884" width="14" height="316" fill="${P.red}"/>
      ${txt(100, 944, 'HENÜZ HİÇ SONUÇ OLMAYAN İLLER', 24, P.amber, 800)}
      ${txt(100, 1002, `${bekleyenIller.length} ilde henüz hiçbir PGM sonucu açıklanmadı:`, 29, P.white, 700)}
      ${txt(100, 1054, bekleyenIller.slice(0, 5).map((x) => `${x.il} (${x.kontenjan})`).join(' · '), 25, P.muted, 600)}
      ${txt(100, 1094, bekleyenIller.slice(5).map((x) => `${x.il} (${x.kontenjan})`).join(' · '), 25, P.muted, 600)}
      ${txt(100, 1156, 'Tüm 75 komisyon ve kontenjan listesi için kaydırın →', 27, P.white, 700)}
      `,
      1,
      'Kaynak: PGM Ek-1 kontenjan listesi ve adliye duyuruları  •  657.com.tr',
    );

  const slide2 = () =>
    renderSvg(
      twoColSlide(
        bekleyen.slice(0, 20),
        1,
        'En Yüksek Kontenjanlı 20 Komisyon',
        'Sadece bu 20 komisyonda toplam ' + fmt(bekleyen.slice(0, 20).reduce((s, k) => s + k.kontenjan, 0)) + ' kadro bekleniyor:',
      ),
      2,
      'Kontenjanlar ilgili komisyonun toplam PGM ilanıdır.',
    );

  const slide3 = () =>
    renderSvg(
      twoColSlide(
        bekleyen.slice(20, 40),
        21,
        'Bekleyen Komisyonlar (21 – 40)',
        'İl ve ilçe adalet komisyonlarına göre kalan alım sayıları:',
      ),
      3,
      'Tam tablo: 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/',
    );

  const slide4 = () =>
    renderSvg(
      twoColSlide(
        bekleyen.slice(40, 60),
        41,
        'Bekleyen Komisyonlar (41 – 60)',
        'İl ve ilçe adalet komisyonlarına göre kalan alım sayıları:',
      ),
      4,
      'Tam tablo: 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/',
    );

  const slide5 = () =>
    renderSvg(
      twoColSlide(
        bekleyen.slice(60, 75),
        61,
        'Bekleyen Komisyonlar (61 – 75)',
        'İlçe adalet komisyonları ile Bölge Adliye / İdare Mahkemeleri:',
      ),
      5,
      'Bölge mahkemeleri yalnızca kendi komisyon kontenjanını gösterir.',
    );

  const slide6 = () => {
    let body = `
      ${badge(56, 172, `HİÇ SONUÇ OLMAYAN ${bekleyenIller.length} İL`)}
      ${txt(56, 286, `Henüz Sonuç Açıklamayan ${bekleyenIller.length} İl`, 50, P.white, 800, 'start', SERIF)}
      ${txt(56, 336, 'Bu illerdeki hiçbir komisyonda henüz PGM sözlü sınav sonucu yayımlanmadı:', 25, P.muted, 500)}
    `;
    bekleyenIller.forEach((row, i) => {
      const y = 378 + i * 84;
      body += `
        <rect x="56" y="${y}" width="968" height="72" rx="10" fill="${i % 2 === 0 ? P.panel : P.panel2}" stroke="${P.border}" stroke-width="1.5"/>
        <rect x="56" y="${y}" width="10" height="72" fill="${P.red}"/>
        ${txt(90, y + 46, `${i + 1}. ${row.il}`, 30, P.white, 800)}
        ${txt(620, y + 45, `${row.sayi} komisyon`, 24, P.muted, 600)}
        ${txt(994, y + 47, `${fmt(row.kontenjan)} kadro`, 28, P.amber, 800, 'end')}
      `;
    });
    body += `
      <rect x="56" y="1162" width="968" height="62" rx="10" fill="${P.red}"/>
      ${txt(540, 1201, 'Canlı komisyon tablosu → 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/', 22, P.white, 700, 'middle')}
    `;
    return renderSvg(body, 6, 'Açıklanan her yeni komisyon sitede anlık güncellenir.');
  };

  const caption = `7.615 kişilik PGM Sözleşmeli Personel Alımında Son Durum (08.12.2026)

192 adalet komisyonunun ${pgm.aciklananKomisyon}'sinde (${fmt(aciklananKontenjan)} kadro) sonuçlar açıklandı; henüz sonuç açıklamayan ${bekleyen.length} komisyonda ise toplam ${fmt(bekleyenKontenjan)} kadro bekleniyor.

En yüksek kontenjanlı bekleyen ilk 10 komisyon:
• Bursa: 253 • Gaziantep: 197 • Şanlıurfa: 181 • Gaziosmanpaşa: 178 • Antalya: 170
• Sakarya: 137 • Küçükçekmece: 121 • Kayseri: 101 • Konya: 89 • Gebze / Mersin: 86

Henüz hiçbir PGM sonucu açıklanmayan ${bekleyenIller.length} il:
${bekleyenIller.map((x) => `${x.il} (${x.kontenjan})`).join(', ')}.

Not: Bu tablo yalnızca 7.615 kişilik PGM ilanını kapsar; CTE (İKM, cezaevi kâtibi vb.) sonuçları ayrı takip edilir.

Tüm 192 komisyonun canlı tablosu ve doğrudan adliye bağlantıları:
https://657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/

#657comtr #AdaletBakanlığı #PGM #ZabıtKâtibi #Mübaşir #SözleşmeliPersonel #KPSS`;

  return {
    aciklama: caption,
    slaytlar: [
      { ad: '2026-12-08-pgm-bekleyen-01', olustur: slide1 },
      { ad: '2026-12-08-pgm-bekleyen-02', olustur: slide2 },
      { ad: '2026-12-08-pgm-bekleyen-03', olustur: slide3 },
      { ad: '2026-12-08-pgm-bekleyen-04', olustur: slide4 },
      { ad: '2026-12-08-pgm-bekleyen-05', olustur: slide5 },
      { ad: '2026-12-08-pgm-bekleyen-06', olustur: slide6 },
    ],
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] || 'D:/Yazılım/657astro/local-inceleme/ig-carousel/2026-12-08-bekleyen';
  mkdirSync(OUT, { recursive: true });
  const { slaytlar, aciklama } = pgmBekleyenCarouselVerisi();
  for (let i = 0; i < slaytlar.length; i++) {
    writeFileSync(join(OUT, `${String(i + 1).padStart(2, '0')}.jpg`), await slaytlar[i].olustur());
  }
  writeFileSync(join(OUT, 'caption.txt'), aciklama);
  console.log('Generated 6 pending-commission slides in:', OUT);
}
