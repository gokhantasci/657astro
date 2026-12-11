// Henüz açıklanmayan PGM komisyonları ve kontenjanları için dinamik sayıda 1080x1350 Instagram Carousel üretir.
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

const header = (slideNo, total = 5, tarihStr = '09.12.2026') => `
  <rect x="56" y="42" width="120" height="60" rx="6" fill="${P.red}"/>
  ${txt(116, 85, '657', 40, P.white, 800, 'middle')}
  ${txt(190, 84, '.com.tr', 38, P.cream, 700)}
  ${txt(1024, 82, `${tarihStr}  •  ${slideNo}/${total}`, 28, P.muted, 600, 'end')}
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

async function renderSvg(body, slideNo, foot, total = 5, tarihStr = '09.12.2026') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${P.bg1}"/>
        <stop offset="1" stop-color="${P.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1350" fill="url(#g)"/>
    ${header(slideNo, total, tarihStr)}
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
    ${txt(56, 276, title, title.length > 32 ? 38 : 44, P.white, 800, 'start', SERIF)}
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
  const [yy, mm, dd] = (pgm.guncelleme || '2026-12-09').split('-');
  const tarihStr = `${dd}.${mm}.${yy}`;
  const listSayfaSayisi = Math.ceil(bekleyen.length / 20);
  const totalSlides = 2 + listSayfaSayisi;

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
      ${txt(100, 944, '81 İLİN TAMAMINDA SONUÇ VAR', 24, P.green, 800)}
      ${txt(100, 1002, `Sonuç beklenen yalnızca ${bekleyen.length} adalet komisyonu kaldı:`, 29, P.white, 700)}
      ${txt(100, 1054, bekleyen.map((x) => `${x.komisyon} (${x.kontenjan})`).join(' · '), 27, P.muted, 600)}
      ${txt(100, 1156, `Tüm ${bekleyen.length} komisyon ve kontenjan listesi için kaydırın →`, 27, P.white, 700)}
      `,
      1,
      'Kaynak: PGM Ek-1 kontenjan listesi ve adliye duyuruları  •  657.com.tr',
      totalSlides,
      tarihStr,
    );

  const listSlaytlar = [];
  for (let p = 0; p < listSayfaSayisi; p++) {
    const start = p * 20;
    const end = Math.min(start + 20, bekleyen.length);
    const slice = bekleyen.slice(start, end);
    const slideNo = p + 2;
    const title =
      p === 0
        ? `En Yüksek Kontenjanlı ${slice.length} Komisyon`
        : `Bekleyen Komisyonlar (${start + 1} – ${end})`;
    const subtitle =
      p === 0
        ? `Sadece bu ${slice.length} komisyonda toplam ${fmt(slice.reduce((s, k) => s + k.kontenjan, 0))} kadro bekleniyor:`
        : p === listSayfaSayisi - 1
          ? 'İlçe adalet komisyonları ile Bölge Adliye / İdare Mahkemeleri:'
          : 'İl ve ilçe adalet komisyonlarına göre kalan alım sayıları:';
    const foot =
      p === listSayfaSayisi - 1
        ? 'Bölge mahkemeleri yalnızca kendi komisyon kontenjanını gösterir.'
        : 'Tam tablo: 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/';
    listSlaytlar.push({
      ad: `${pgm.guncelleme}-pgm-bekleyen-${String(slideNo).padStart(2, '0')}`,
      olustur: () => renderSvg(twoColSlide(slice, start + 1, title, subtitle), slideNo, foot, totalSlides, tarihStr),
    });
  }

  const lastSlideNo = totalSlides;
  const slideSon = () => {
    let body = `
      ${badge(56, 172, '81 İLİN TAMAMINDA SONUÇ VAR')}
      ${txt(56, 286, `Son ${bekleyen.length} Komisyon Bekleniyor`, 50, P.white, 800, 'start', SERIF)}
      ${txt(56, 336, `${bekleyen.map((x) => x.komisyon).join(' ve ')} için PGM nihai sonucu henüz yayımlanmadı:`, 25, P.muted, 500)}
    `;
    const rowStep = 140;
    const rowH = 110;
    bekleyen.forEach((row, i) => {
      const y = 396 + i * rowStep;
      body += `
        <rect x="56" y="${y}" width="968" height="${rowH}" rx="12" fill="${i % 2 === 0 ? P.panel : P.panel2}" stroke="${P.border}" stroke-width="1.5"/>
        <rect x="56" y="${y}" width="10" height="${rowH}" fill="${P.red}"/>
        ${txt(92, y + Math.round(rowH * 0.62), `${i + 1}. ${row.komisyon}`, 34, P.white, 800)}
        ${txt(620, y + Math.round(rowH * 0.61), row.il, 26, P.muted, 600)}
        ${txt(990, y + Math.round(rowH * 0.63), `${fmt(row.kontenjan)} kadro`, 30, P.amber, 800, 'end')}
      `;
    });
    body += `
      <rect x="56" y="1152" width="968" height="66" rx="10" fill="${P.red}"/>
      ${txt(540, 1194, 'Canlı komisyon tablosu → 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/', 22, P.white, 700, 'middle')}
    `;
    return renderSvg(body, lastSlideNo, 'Açıklanan her yeni komisyon sitede anlık güncellenir.', totalSlides, tarihStr);
  };

  const top10 = bekleyen.slice(0, 10).map((k) => {
    const ad = k.komisyon.replace(' Bölge Adliye Mahkemesi', ' BAM').replace(' Bölge İdare Mahkemesi', ' BİM');
    return `${ad}: ${k.kontenjan}`;
  });

  const caption = `7.615 kişilik PGM Sözleşmeli Personel Alımında Son Durum (${tarihStr})

192 adalet komisyonunun ${pgm.aciklananKomisyon}'sında (${fmt(aciklananKontenjan)} kadro) sonuçlar açıklandı; henüz sonuç açıklamayan ${bekleyen.length} komisyonda ise toplam ${fmt(bekleyenKontenjan)} kadro bekleniyor.

Sonuç beklenen komisyonlar:
• ${top10.join(' • ')}

81 ilin tamamında en az bir PGM sonucu bulunuyor.

Not: Bu tablo yalnızca 7.615 kişilik PGM ilanını kapsar; CTE (İKM, cezaevi kâtibi vb.) sonuçları ayrı takip edilir.

Tüm 192 komisyonun canlı tablosu ve doğrudan adliye bağlantıları:
https://657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/

#657comtr #AdaletBakanlığı #PGM #ZabıtKâtibi #Mübaşir #SözleşmeliPersonel #KPSS`;

  return {
    anahtar: `pgm-bekleyen-carousel:${pgm.guncelleme}:${pgm.aciklananKomisyon}:${pgm.bekleyenKomisyon}`,
    ad: `${pgm.guncelleme}-pgm-bekleyen-${pgm.aciklananKomisyon}`,
    aciklama: caption,
    slaytlar: [
      { ad: `${pgm.guncelleme}-pgm-bekleyen-01`, olustur: slide1 },
      ...listSlaytlar,
      { ad: `${pgm.guncelleme}-pgm-bekleyen-${String(lastSlideNo).padStart(2, '0')}`, olustur: slideSon },
    ],
  };
}

export function pgmBugunCarouselVerisi() {
  const { pgm } = veriOku();
  const tarih = pgm.guncelleme;
  const bugun = pgm.komisyonlar
    .filter((k) => k.durum === 'aciklandi' && k.sonucTarihi === tarih)
    .sort((a, b) => b.kontenjan - a.kontenjan || a.komisyon.localeCompare(b.komisyon, 'tr'));
  if (!bugun.length) return null;

  const [yy, mm, dd] = tarih.split('-');
  const tarihStr = `${dd}.${mm}.${yy}`;
  const toplamKontenjan = bugun.reduce((s, k) => s + k.kontenjan, 0);
  const sayfaBoyu = 8;
  const listeSayfasi = Math.ceil(bugun.length / sayfaBoyu);
  const totalSlides = 1 + listeSayfasi;
  const komisyonMetni = bugun.length === 1 ? bugun[0].komisyon : `${bugun.length} adalet komisyonu`;

  const slide1 = {
    ad: `${tarih}-pgm-bugun-01-${bugun.length}`,
    olustur: () => renderSvg(`
      ${badge(56, 172, 'BUGÜN AÇIKLANAN PGM SONUÇLARI', P.green, P.bg1)}
      ${txt(56, 312, `${bugun.length} Komisyonda`, 68, P.white, 800, 'start', SERIF)}
      ${txt(56, 394, 'Sonuç Açıklandı', 64, P.green, 800, 'start', SERIF)}
      ${txt(56, 466, `${komisyonMetni} için PGM sözleşmeli personel`, 29, P.muted, 500)}
      ${txt(56, 510, 'alımı sözlü sınav sonuçları resmî olarak yayımlandı.', 29, P.muted, 500)}

      <rect x="56" y="574" width="968" height="330" rx="16" fill="${P.panel}" stroke="${P.border}" stroke-width="2"/>
      <rect x="56" y="574" width="14" height="330" fill="${P.green}"/>
      ${txt(104, 650, 'BUGÜNÜN ÖZETİ', 25, P.muted, 700)}
      ${txt(104, 770, `${bugun.length}`, 104, P.white, 800)}
      ${txt(270, 770, bugun.length === 1 ? 'komisyon' : 'komisyon', 42, P.white, 700)}
      ${txt(104, 842, `${fmt(toplamKontenjan)} kişilik kontenjan`, 34, P.amber, 800)}

      <rect x="56" y="950" width="968" height="224" rx="14" fill="${P.panel2}" stroke="${P.border}" stroke-width="2"/>
      ${txt(100, 1018, bugun.map((k) => k.komisyon).join(' • ').slice(0, 64), 34, P.white, 800)}
      ${txt(100, 1074, 'Resmî sonuç bağlantıları ve tüm komisyonların son durumu', 27, P.muted, 500)}
      ${txt(100, 1122, '657.com.tr üzerindeki canlı tabloda yer alıyor.', 27, P.muted, 500)}
    `, 1, 'Kaynak: Adalet komisyonlarının resmî duyuruları  •  657.com.tr', totalSlides, tarihStr),
  };

  const listeSlaytlari = [];
  for (let p = 0; p < listeSayfasi; p++) {
    const rows = bugun.slice(p * sayfaBoyu, (p + 1) * sayfaBoyu);
    const slideNo = p + 2;
    let body = `
      ${badge(56, 168, 'BUGÜN SONUÇ AÇIKLAYAN KOMİSYONLAR', P.green, P.bg1)}
      ${txt(56, 280, 'Resmî PGM Sonuçları', 48, P.white, 800, 'start', SERIF)}
      ${txt(56, 328, `${tarihStr} tarihinde yayımlanan sonuç duyuruları`, 25, P.muted, 500)}
    `;
    rows.forEach((k, i) => {
      const y = 372 + i * 104;
      const ad = k.komisyon.replace(' Bölge Adliye Mahkemesi', ' BAM').replace(' Bölge İdare Mahkemesi', ' BİM');
      body += `
        <rect x="56" y="${y}" width="968" height="88" rx="12" fill="${i % 2 === 0 ? P.panel : P.panel2}" stroke="${P.border}" stroke-width="1.5"/>
        <rect x="56" y="${y}" width="10" height="88" fill="${P.green}"/>
        ${txt(92, y + 55, `${p * sayfaBoyu + i + 1}. ${ad}`, 31, P.white, 800)}
        ${txt(986, y + 55, `${fmt(k.kontenjan)} kadro`, 28, P.amber, 800, 'end')}
      `;
    });
    body += `
      <rect x="56" y="1152" width="968" height="66" rx="10" fill="${P.red}"/>
      ${txt(540, 1194, 'Resmî bağlantılar → 657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/', 22, P.white, 700, 'middle')}
    `;
    listeSlaytlari.push({
      ad: `${tarih}-pgm-bugun-${String(slideNo).padStart(2, '0')}-${bugun.length}`,
      olustur: () => renderSvg(body, slideNo, 'Tüm 192 komisyon tek tabloda güncel tutulur.', totalSlides, tarihStr),
    });
  }

  const caption = `Bugün açıklanan PGM sözleşmeli personel alımı sonuçları (${tarihStr})

${bugun.map((k) => `• ${k.komisyon}: ${fmt(k.kontenjan)} kişilik kontenjan`).join('\n')}

Toplam ${bugun.length} adalet komisyonunda ${fmt(toplamKontenjan)} kişilik kontenjana ilişkin sözlü sınav sonuçları yayımlandı.

Tüm 192 komisyonun güncel durumu ve doğrudan resmî bağlantılar:
https://657.com.tr/2026-sozlesmeli-personel-alimi-sonuclari/

#657comtr #AdaletBakanlığı #PGM #SözleşmeliPersonel #ZabıtKâtibi #Mübaşir #KPSS`;

  return {
    anahtar: `pgm-bugun-carousel:${tarih}:${bugun.length}:${toplamKontenjan}`,
    ad: `${tarih}-pgm-bugun-${bugun.length}`,
    aciklama: caption,
    slaytlar: [slide1, ...listeSlaytlari],
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] || 'D:/Yazılım/657astro/local-inceleme/ig-carousel/2026-12-11-bekleyen';
  mkdirSync(OUT, { recursive: true });
  const { slaytlar, aciklama } = pgmBekleyenCarouselVerisi();
  for (let i = 0; i < slaytlar.length; i++) {
    writeFileSync(join(OUT, `${String(i + 1).padStart(2, '0')}.jpg`), await slaytlar[i].olustur());
  }
  writeFileSync(join(OUT, 'caption.txt'), aciklama);
  console.log(`Generated ${slaytlar.length} pending-commission slides in:`, OUT);
}
