// Resmî Gazete günlük fihristini tarar; 657.com.tr araçlarını ve tarifelerini etkileyen
// mevzuat / tebliğ / tarife değişikliklerini src/data/resmi-gazete-izleme.json dosyasına kaydeder.
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const outUrl = new URL('src/data/resmi-gazete-izleme.json', root);

const ANAHTARLAR = [
  { etiket: 'Harçlar Kanunu', re: /harçlar\s+kanunu|yargı\s+harç/i },
  { etiket: 'AAÜT', re: /avukatlık\s+asgari\s+ücret/i },
  { etiket: 'CMK Tarifesi', re: /ceza\s+muhakemesi\s+kanunu.*ücret\s+tarifesi|müdafi\s+ve\s+vekil/i },
  { etiket: 'Gelir Vergisi', re: /gelir\s+vergisi\s+genel\s+tebliğ|vergi\s+usul/i },
  { etiket: 'Bilirkişi / Tanık / Arabuluculuk', re: /bilirkişi.*ücret|tanıklık\s+ücret|arabuluculuk.*ücret|gider\s+avansı/i },
  { etiket: 'Memur / 657 / Harcırah', re: /657\s+sayılı|devlet\s+memurları|harcırah|mali\s+ve\s+sosyal\s+hak|kıdem\s+tazminatı|asgari\s+ücret/i },
  { etiket: 'HSK / Yargı Çevresi', re: /hâkimler\s+ve\s+savcılar\s+kurulu|hakimler\s+ve\s+savcilar\s+kurulu|bölge\s+adliye\s+mahkemesi|ağır\s+ceza\s+mahkemesi/i },
  { etiket: 'Tapu / Döner Sermaye', re: /tapu\s+ve\s+kadastro.*döner\s+sermaye/i },
  { etiket: 'Anayasa Mahkemesi', re: /anayasa\s+mahkemesi/i },
];

const temizle = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#(\d+);/g, (_, n) => (Number(n) >= 8192 && Number(n) <= 8207 ? ' ' : String.fromCharCode(Number(n))))
    .replace(/\s+/g, ' ')
    .replace(/^[\s–—-]+/, '')
    .trim();

let onceki = { sonKontrol: '', kaynak: 'https://www.resmigazete.gov.tr/', kayitlar: [] };
try {
  onceki = JSON.parse(await readFile(outUrl, 'utf8'));
} catch {}

const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const yeniEslesmeler = [];

try {
  const res = await fetch('https://www.resmigazete.gov.tr/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'tr-TR,tr;q=0.9',
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();

  for (const m of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const hamHref = m[1].trim();
    const baslik = temizle(m[2]);
    if (!baslik || baslik.length < 18) continue;
    const eslesen = ANAHTARLAR.filter((k) => k.re.test(baslik)).map((k) => k.etiket);
    if (!eslesen.length) continue;
    let url = hamHref;
    try {
      url = new URL(hamHref, 'https://www.resmigazete.gov.tr/').href;
    } catch {}
    yeniEslesmeler.push({
      tarih: bugun,
      baslik,
      url,
      etiketler: eslesen,
    });
  }
} catch (err) {
  console.warn('[resmi-gazete-izle] Erişim uyarısı:', err?.message ?? err);
}

const tekil = new Map();
for (const k of [...yeniEslesmeler, ...(onceki.kayitlar ?? [])]) {
  if (!tekil.has(k.url)) tekil.set(k.url, k);
}

const guncel = {
  sonKontrol: new Date().toISOString(),
  kaynak: 'https://www.resmigazete.gov.tr/',
  eslesenSayisi: yeniEslesmeler.length,
  kayitlar: [...tekil.values()].slice(0, 60),
};

await writeFile(outUrl, JSON.stringify(guncel, null, 2) + '\n', 'utf8');
console.log(`[resmi-gazete-izle] ${bugun}: ${yeniEslesmeler.length} yeni eşleşme (toplam kayıt: ${guncel.kayitlar.length}).`);
