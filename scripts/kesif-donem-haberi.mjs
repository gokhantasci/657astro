// ayarlar.json'a yeni bir memur aylık katsayısı dönemi girildiğinde adliye keşif harcırahı haberini bir kez üretir.
//   node scripts/kesif-donem-haberi.mjs [YYYY-AA-GG]     (tarih verilmezse bugün, İstanbul)
// Haber ve kapağı yoksa yazılır, varsa dokunulmaz; yayın iş akışı dosyaları depoya işler.
// Instagram ve Facebook paylaşımı: scripts/instagram-otomasyon.mjs kesif-donem
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kesifTazminati } from '../src/lib/kesif-tazminati.ts';

// Otomatik haber ve paylaşım bu dönemden itibaren başlar; daha eski dönemler geriye dönük yayımlanmaz.
export const ILK_DONEM = '2027-01-01';

const KOK = fileURLToPath(new URL('../', import.meta.url));
const json = yol => JSON.parse(readFileSync(join(KOK, yol), 'utf8'));
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AY_ADRES = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];

export const bugunIso = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const tl = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
const katsayi = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 6, maximumFractionDigits: 6 });
const tarihTR = iso => iso.split('-').reverse().join('.');

/** Haberi hazırlanacak dönem: yürürlüğe girmiş en son dönem, katsayısı bir öncekinden farklıysa. Yoksa null. */
export function yeniDonem(ayarlar, bugun) {
  const sirali = [...ayarlar.donemler].sort((a, b) => a.baslangic.localeCompare(b.baslangic)).filter(d => d.baslangic <= bugun);
  // Aynı katsayıyla bölünmüş dönemler tek dönem sayılır; bitiş, son parçanın bitişidir.
  const degisen = [];
  for (const d of sirali) {
    const onceki = degisen.at(-1);
    if (onceki && onceki.memur_maas_aylik_katsayi === d.memur_maas_aylik_katsayi) onceki.bitis = d.bitis;
    else degisen.push({ ...d });
  }
  const son = degisen.at(-1), onceki = degisen.at(-2);
  if (!son || !onceki || son.baslangic < ILK_DONEM || bugun > son.bitis) return null;
  return { donem: son, onceki, kaynak: son.kaynak };
}

/** Haberde ve görsellerde kullanılan bütün sayılar. */
export function donemVerisi({ donem, onceki }, kesif = json('src/data/kesif-tazminati.json')) {
  const [yil, ay] = donem.baslangic.split('-').map(Number), bitisAy = Number(donem.bitis.slice(5, 7));
  const hesap = (gosterge, aylik) => kesifTazminati(gosterge, aylik, 1, kesif.enYuksekAylikGostergesi, kesif.damgaBinde.oran);
  const gruplar = [...new Set(kesif.gorevler.map(g => g.gosterge))].sort((a, b) => b - a).map(gosterge => {
    const yeni = hesap(gosterge, donem.memur_maas_aylik_katsayi);
    return { gosterge, yeni: yeni.birim, net: yeni.net, damga: yeni.damga, eski: hesap(gosterge, onceki.memur_maas_aylik_katsayi).birim, gorevler: kesif.gorevler.filter(g => g.gosterge === gosterge).map(g => g.ad) };
  });
  const katip = gruplar.find(g => g.gosterge === kesif.gorevler.find(x => x.id === 'katip').gosterge);
  return {
    donem: donem.baslangic,
    yil,
    donemAdi: `${AYLAR[ay - 1]}–${AYLAR[bitisAy - 1]} ${yil}`,
    slug: `${yil}-${AY_ADRES[ay - 1]}-${AY_ADRES[bitisAy - 1]}-adliye-kesif-harcirahi`,
    kapak: `kapak-kesif-donem-${donem.baslangic.slice(0, 7)}.webp`,
    baslangic: tarihTR(donem.baslangic),
    bitis: tarihTR(donem.bitis),
    katsayi: donem.memur_maas_aylik_katsayi,
    eskiKatsayi: onceki.memur_maas_aylik_katsayi,
    artis: (donem.memur_maas_aylik_katsayi / onceki.memur_maas_aylik_katsayi - 1) * 100,
    tavan: hesap(katip.gosterge, donem.memur_maas_aylik_katsayi).tavan,
    damgaBinde: kesif.damgaBinde.oran,
    gruplar,
    katip,
    kanun: kesif.kaynak,
  };
}

export const haberBasligi = v => `${v.donemAdi} Adliye Keşif Harcırahı: Zabıt Kâtibi İçin ${tl(v.katip.yeni)}`;
export const haberOzeti = v => `${v.donemAdi} döneminde keşif başına brüt yol tazminatı hâkim ve savcı için ${tl(v.gruplar[0].yeni)}, zabıt kâtibi için ${tl(v.katip.yeni)}, mübaşir ve hizmetli için ${tl(v.gruplar.at(-1).yeni)} oldu.`;
export const GRUP_ADI = { 275: 'Hâkim, savcı, icra müdürü', 200: 'Zabıt kâtibi, yazı işleri müdürü', 150: 'Mübaşir, hizmetli' };

export function haberMetni(v, { bugun, genelge }) {
  const yuzde = '%' + v.artis.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const on = {
    title: haberBasligi(v),
    description: haberOzeti(v),
    date: bugun,
    kategori: ['Haberler'],
    etiketler: ['keşif harcırahı', 'yol tazminatı', 'adliye personeli', 'memur aylık katsayısı'],
    kaynak: genelge,
    gorsel: `./gorseller/${v.kapak}`,
    gorselAlt: `${v.donemAdi} adliye keşif harcırahı: ${v.gruplar.map(g => `${g.gosterge} gösterge ${tl(g.yeni)}`).join(', ')}`,
    sorular: [
      ...v.gruplar.map(g => ({ soru: `${v.donemAdi} keşif harcırahı ${GRUP_ADI[g.gosterge]?.split(',')[0].toLocaleLowerCase('tr-TR') ?? g.gorevler[0]} için ne kadar?`, cevap: `Keşif başına brüt ${tl(g.yeni)}, damga vergisi sonrası ${tl(g.net)} ödenir.` })),
      { soru: 'Keşif harcırahı nasıl hesaplanır?', cevap: `Göreve ait gösterge rakamı memur aylık katsayısıyla (${katsayi(v.katsayi)}) çarpılır, sonuçtan damga vergisi düşülür (3717 sayılı Kanun m. 2).` },
    ],
  };
  const govde = [
    `Memur aylık katsayısı ${v.baslangic} tarihinden itibaren **${katsayi(v.katsayi)}** olarak uygulanıyor. Adliye dışındaki keşif ve icra işlemlerinde ödenen yol tazminatı bu katsayıyla hesaplandığı için tutarlar da değişti.`,
    '',
    `## ${v.donemAdi} keşif harcırahı tutarları`,
    '',
    '| Görev | Gösterge | Önceki dönem, brüt | Yeni dönem, brüt | Damga vergisi sonrası |',
    '|---|---:|---:|---:|---:|',
    ...v.gruplar.map(g => `| ${g.gorevler.join('; ')} | ${g.gosterge} | ${tl(g.eski)} | **${tl(g.yeni)}** | ${tl(g.net)} |`),
    '',
    `Tutarlar her keşif veya icra işlemi içindir. Katsayıdaki artış ${yuzde} oldu.`,
    '',
    '## Nasıl hesaplanır?',
    '',
    `3717 sayılı Kanunun 2. maddesine göre tutar, göreve ait gösterge rakamının memur aylık katsayısıyla çarpılmasıyla bulunur. Zabıt kâtibi için ${v.katip.gosterge} × ${katsayi(v.katsayi)} = ${tl(v.katip.yeni)} eder. Ödemeden yalnız binde ${v.damgaBinde.toLocaleString('tr-TR')} damga vergisi kesilir.`,
    '',
    `Bir ayda ödenecek toplam tazminat, en yüksek Devlet memuru aylığının iki katını geçemez. Bu dönem için üst sınır **${tl(v.tavan)}** olur.`,
    '',
    '[Görevinizi ve keşif sayınızı girerek hesaplayın](/kesif-harcirahi-hesaplama/). Yöntemin yıllar içindeki değişimi için [keşif harcırahı nasıl hesaplanır](/adliyede-kesif-harcirahi-nasil-hesaplanir/) haberine bakabilirsiniz.',
    '',
    `Kaynak: [3717 sayılı Kanun](${v.kanun}) ve [katsayı genelgesi](${genelge}).`,
  ].join('\n');
  return '---\n' + Object.entries(on).map(([k, d]) => `${k}: ${JSON.stringify(d)}`).join('\n') + '\n---\n<!-- 657:kesif-donem-otomatik -->\n\n' + govde + '\n';
}

export function kapakSvg(v) {
  const F = 'DejaVu Sans, Arial, sans-serif', krem = '#f6efdc', kehribar = '#f2b233', soluk = '#aebbd0';
  const y = (x, yy, s, boy, renk = krem, ek = '') => `<text x="${x}" y="${yy}" font-family="${F}" font-size="${boy}" font-weight="700" fill="${renk}" ${ek}>${s}</text>`;
  const kutu = v.gruplar.map((g, i) => {
    const x = 60 + i * 408;
    const adlar = (GRUP_ADI[g.gosterge] || `${g.gosterge} gösterge`).split(', ');
    // Üç görevli grupta ilk ikisi aynı satırda kalır; kutu genişliği en çok iki satır alır.
    const satirlar = adlar.length > 2 ? [adlar.slice(0, 2).join(', '), adlar.slice(2).join(', ')] : adlar;
    return `<rect x="${x}" y="338" width="384" height="232" fill="#16335f"/><rect x="${x}" y="338" width="384" height="10" fill="${kehribar}"/>`
      + y(x + 28, 420, tl(g.yeni), 54) + satirlar.map((l, j) => y(x + 28, 468 + j * 34, l, 26, kehribar)).join('')
      + y(x + 28, 546, `${g.gosterge} gösterge`, 24, soluk);
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="660" viewBox="0 0 1320 660"><rect width="1320" height="660" fill="#0d2240"/>`
    + y(60, 92, 'ADLİYE · ' + v.donemAdi.toLocaleUpperCase('tr-TR'), 36, kehribar)
    + y(60, 210, 'KEŞİF HARCIRAHI', 108) + y(60, 290, 'Keşif başına yeni brüt tutarlar', 46, soluk)
    + kutu + y(60, 628, '657.com.tr', 34) + y(1260, 628, '3717 sayılı Kanun', 30, soluk, 'text-anchor="end"') + '</svg>';
}

/** Gerekiyorsa haberi ve kapağı yazar; yazılan haberin adresini, yapılacak iş yoksa null döndürür. */
export async function haberUret({ ayarlar = json('src/data/ayarlar.json'), bugun = bugunIso(), klasor = join(KOK, 'src/content/yazilar') } = {}) {
  const secim = yeniDonem(ayarlar, bugun);
  if (!secim) return null;
  const v = donemVerisi(secim);
  const haber = join(klasor, `${v.slug}.md`), kapak = join(klasor, 'gorseller', v.kapak);
  if (existsSync(haber)) return null;
  if (!existsSync(kapak)) {
    const sharp = (await import('sharp')).default;
    mkdirSync(join(klasor, 'gorseller'), { recursive: true });
    await sharp(Buffer.from(kapakSvg(v))).webp({ quality: 90 }).toFile(kapak);
  }
  writeFileSync(haber, haberMetni(v, { bugun, genelge: secim.kaynak }), 'utf8');
  return haber;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const yazilan = await haberUret({ bugun: process.argv[2] || bugunIso() });
  console.log(yazilan ? `Keşif harcırahı haberi üretildi: ${yazilan}` : 'Keşif harcırahı: yeni katsayı dönemi haberi gerekmiyor.');
}
