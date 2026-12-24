// Derleme / cron sırasında 81 il hava durumu (Open-Meteo) ve 81 il namaz vakitleri
// (doğrudan resmî namazvakitleri.diyanet.gov.tr aylık tablosu) anlık görüntülerini yeniler.
import { readFile, writeFile } from 'node:fs/promises';

const illerUrl = new URL('../src/data/turkiye-iller.json', import.meta.url);
const havaHedef = new URL('../src/data/hava-durumu-81.json', import.meta.url);
const namazHedef = new URL('../src/data/namaz-vakitleri.json', import.meta.url);

const iller = JSON.parse(await readFile(illerUrl, 'utf8'));
const now = new Date().toISOString();
const sadeceHava = process.argv.includes('--sadece-hava');
const sadeceNamaz = process.argv.includes('--sadece-namaz');
const havaCalis = !sadeceNamaz;
const namazCalis = !sadeceHava;

const AY_NO = {
  ocak: '01', şubat: '02', subat: '02', mart: '03', nisan: '04', mayıs: '05', mayis: '05',
  haziran: '06', temmuz: '07', ağustos: '08', agustos: '08', eylül: '09', eylul: '09',
  ekim: '10', kasım: '11', kasim: '11', aralık: '12', aralik: '12',
};

function htmlCoz(s) {
  return s
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function diyanetTabloCoz(html) {
  const m = html.match(/id="tab-1"[\s\S]*?<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  if (!m) return [];
  const gunler = [];
  for (const tr of m[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((x) => htmlCoz(x[1]));
    if (tds.length < 8) continue;
    const [miladiUzun, hicri, imsak, gunes, ogle, ikindi, aksam, yatsi] = tds;
    const dm = miladiUzun.match(/^(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(\d{4})/);
    let iso = '';
    let miladi = '';
    if (dm) {
      const dd = dm[1].padStart(2, '0');
      const mm = AY_NO[dm[2].toLocaleLowerCase('tr-TR')] || '01';
      iso = `${dm[3]}-${mm}-${dd}`;
      miladi = `${dd}.${mm}.${dm[3]}`;
    }
    if (!/^\d{2}:\d{2}$/.test(imsak)) continue;
    gunler.push({ miladi, iso, miladiUzun, hicri, imsak, gunes, ogle, ikindi, aksam, yatsi });
  }
  return gunler;
}

async function getJson(url, timeout = 25000) {
  const r = await fetch(url, {
    headers: { 'User-Agent': '657-build/1.0 (+https://657.com.tr/)', Accept: 'application/json' },
    signal: AbortSignal.timeout(timeout),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// 1) Open-Meteo toplu 81 il anlık + 7 günlük özet (tek HTTP çağrısı)
// 81 il ve 16 ölçüt bir istekte yaklaşık 130 birim sayılır; günlük 10.000 birimlik hak 15 dakikada
// bir yenilemeyle akşam bitiyordu. Yalnız hava turunda 28 dakikadan yeni veri yeniden istenmez.
let havaOk = false;
const havaYasi = sadeceHava ? Date.now() - Date.parse(JSON.parse(await readFile(havaHedef, 'utf8').catch(() => '{}')).guncelleme) : NaN;
if (havaYasi >= 0 && havaYasi < 28 * 60_000) {
  havaOk = true;
  console.log('Hava durumu güncel; yeniden istenmedi.');
} else if (havaCalis) try {
  const lats = iller.map((x) => x.lat).join(',');
  const lons = iller.map((x) => x.lon).join(',');
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,daylight_duration,uv_index_max,precipitation_probability_max` +
    `&forecast_days=7&timezone=Europe%2FIstanbul`;
  const list = await getJson(url, 30000);
  const arr = Array.isArray(list) ? list : [list];
  if (arr.length !== iller.length) throw new Error(`Beklenen ${iller.length} il, gelen ${arr.length}`);

  const kayitlar = iller.map((il, i) => ({
    plaka: il.plaka,
    ad: il.ad,
    lat: il.lat,
    lon: il.lon,
    anlik: arr[i].current,
    gunluk: arr[i].daily,
  }));
  await writeFile(
    havaHedef,
    JSON.stringify({ guncelleme: now, kaynak: 'https://open-meteo.com/', iller: kayitlar }) + '\n',
    'utf8',
  );
  havaOk = true;
  console.log(`Hava durumu yenilendi: ${kayitlar.length} il.`);
} catch (e) {
  console.warn('Hava durumu yenilenemedi:', e.message);
}

// 2) Resmî Diyanet İşleri Başkanlığı 81 il aylık tablo (6 eşzamanlı istek)
let onceki = { guncelleme: now, kaynak: 'Diyanet İşleri Başkanlığı', vakitler: {} };
let namazAdet = 0;
if (namazCalis) {
try {
  onceki = JSON.parse(await readFile(namazHedef, 'utf8'));
} catch {}
const yeniVakitler = { ...(onceki.vakitler || {}) };

for (let i = 0; i < iller.length; i += 6) {
  const grup = iller.slice(i, i + 6);
  await Promise.all(
    grup.map(async (il) => {
      if (!il.ilceUrl) return;
      try {
        const r = await fetch(`https://namazvakitleri.diyanet.gov.tr${il.ilceUrl}`, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; 657-build/1.0)' },
          signal: AbortSignal.timeout(15000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const html = await r.text();
        const gunler = diyanetTabloCoz(html);
        if (gunler.length >= 20) {
          yeniVakitler[il.plaka] = {
            il: il.ad,
            ilceId: il.ilceId,
            ilceAd: il.merkezIlce,
            kaynak: 'Diyanet İşleri Başkanlığı',
            gunler,
          };
          namazAdet++;
        }
      } catch (e) {
        console.warn(`Diyanet (${il.ad}) yenilenemedi:`, e.message);
      }
    }),
  );
  await new Promise((r) => setTimeout(r, 150));
}

if (namazAdet > 0) {
  await writeFile(
    namazHedef,
    JSON.stringify({ guncelleme: now, kaynak: 'Diyanet İşleri Başkanlığı', vakitler: yeniVakitler }) + '\n',
    'utf8',
  );
  console.log(`Namaz vakitleri yenilendi: ${namazAdet}/${iller.length} il.`);
}
}

if ((havaCalis && !havaOk) && (namazCalis && namazAdet === 0)) process.exitCode = 1;
else if (sadeceHava && !havaOk) process.exitCode = 1;
else if (sadeceNamaz && namazAdet === 0) process.exitCode = 1;
