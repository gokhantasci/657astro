// Derleme makinesi kaynaklara bağlanır; ziyaretçi yalnız 657.com.tr JSON'unu okur.
import { readFile, writeFile } from 'node:fs/promises';
const target = new URL('../src/data/gundem.json', import.meta.url);
let data = {};
try { data = JSON.parse(await readFile(target, 'utf8')); } catch {}
const get = async (u, headers = {}) => {
  const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; 657-build/1.0)', ...headers }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Error(`HTTP ${r.status}`);
  return r;
};
const now = new Date().toISOString();
let changed = 0;

try {
  const base = 'https://pompafiyat.turkiyeshell.com/api/Public/';
  const [p, s] = await Promise.all([get(base + 'prices').then((r) => r.json()), get(base + 'sources').then((r) => r.json())]);
  if (!p.groups?.length || !p.products?.length || !/^\d{2}\.\d{2}\.\d{4}$/.test(s.EFFECTIVE_DATE?.content)) throw Error('Shell şeması değişti.');
  const plain = (x) => x.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  data.yakit = {
    guncelleme: now,
    kaynak: 'https://www.shell.com.tr/suruculer/shell-yakitlari/akaryakit-pompa-satis-fiyatlari.html',
    gecerliTarih: s.EFFECTIVE_DATE.content.split('.').reverse().join('-'),
    urunler: p.products.map((x) => ({ kod: x.fepProductCode.trim(), ad: plain(x.webProductName) })),
    iller: p.groups.map((x) => ({
      kod: x.cityCode,
      ad: x.cityName,
      ilceler: x.counties.map((c) => ({
        kod: c.countyCode,
        ad: c.countyName,
        fiyatlar: Object.fromEntries(Object.entries(c.prices).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => [k.trim(), v])),
      })),
    })),
  };
  changed++;
} catch (e) { console.warn('Shell yenilenemedi; önceki tarihli kayıt korunuyor:', e.message); }

let tcmbUsd = null;
let tcmbEur = null;
try {
  const xml = await (await get('https://www.tcmb.gov.tr/kurlar/today.xml')).text();
  const usd = xml.match(/<Currency[^>]*Kod="USD"[^>]*>([\s\S]*?)<\/Currency>/)?.[1];
  const eur = xml.match(/<Currency[^>]*Kod="EUR"[^>]*>([\s\S]*?)<\/Currency>/)?.[1];
  const alis = Number(usd?.match(/<ForexBuying>([^<]+)/)?.[1]);
  const satis = Number(usd?.match(/<ForexSelling>([^<]+)/)?.[1]);
  const eurSatis = Number(eur?.match(/<ForexSelling>([^<]+)/)?.[1]);
  const tarih = xml.match(/Tarih="([^"]+)"/)?.[1];
  if (!alis || !satis || !tarih) throw Error('TCMB şeması değişti.');
  tcmbUsd = satis;
  tcmbEur = Number.isFinite(eurSatis) && eurSatis > 0 ? eurSatis : null;
  data.doviz = { guncelleme: now, tarih: tarih.split('.').reverse().join('-'), alis, satis, ...(tcmbEur ? { eurSatis: tcmbEur } : {}), kaynak: 'https://www.tcmb.gov.tr/kurlar/today.xml' };
  changed++;
} catch (e) { console.warn('TCMB yenilenemedi; önceki tarihli kayıt korunuyor:', e.message); }

try {
  const cities = [
    { ad: 'Sakarya', lat: 40.7569, lon: 30.3781 },
    { ad: 'İstanbul', lat: 41.0082, lon: 28.9784 },
    { ad: 'Ankara', lat: 39.9334, lon: 32.8597 },
    { ad: 'İzmir', lat: 38.4237, lon: 27.1428 },
  ];
  const rows = await Promise.all(cities.map(async (c) => {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weather_code&timezone=Europe%2FIstanbul`;
    const d = await (await get(u)).json();
    if (!Number.isFinite(d.current?.temperature_2m)) throw Error('Hava durumu şeması değişti.');
    return { ad: c.ad, ...d.current };
  }));
  data.hava = { guncelleme: now, kaynak: 'https://open-meteo.com/', iller: rows };
  changed++;
} catch (e) { console.warn('Hava durumu yenilenemedi; önceki tarihli kayıt korunuyor:', e.message); }

// Piyasa şeridi (BIST 100, Dolar, Euro, Gram Altın, Brent Petrol)
async function yfChart(sym) {
  const u = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1d&range=5d`;
  const j = await (await get(u, { Accept: 'application/json' })).json();
  const res = j?.chart?.result?.[0];
  const price = Number(res?.meta?.regularMarketPrice);
  const closes = (res?.indicators?.quote?.[0]?.close || []).filter((v) => Number.isFinite(v) && v > 0);
  const prev = closes.length >= 2 ? Number(closes[closes.length - 2]) : Number(res?.meta?.chartPreviousClose || res?.meta?.previousClose);
  if (!Number.isFinite(price) || price <= 0) throw Error(`${sym} fiyat yok`);
  const degisim = Number.isFinite(prev) && prev > 0 ? ((price - prev) / prev) * 100 : 0;
  return { price, degisim };
}

try {
  const prevMap = new Map((data.piyasa?.kalemler || []).map((k) => [k.id, k]));
  const [bist, usd, eur, ons, petrol, nasdaq, binance] = await Promise.allSettled([
    yfChart('XU100.IS'),
    yfChart('USDTRY=X'),
    yfChart('EURTRY=X'),
    yfChart('GC=F'),
    yfChart('BZ=F'),
    yfChart('^IXIC'),
    get('https://api.binance.com/api/v3/ticker/24hr?symbols=' + encodeURIComponent('["BTCUSDT","SOLUSDT","XRPUSDT"]'), { Accept: 'application/json' }).then((r) => r.json()),
  ]);

  const usdVal = usd.status === 'fulfilled' ? usd.value.price : (tcmbUsd ?? prevMap.get('dolar')?.deger);
  const usdChg = usd.status === 'fulfilled' ? usd.value.degisim : (prevMap.get('dolar')?.degisim ?? 0);
  const eurVal = eur.status === 'fulfilled' ? eur.value.price : (tcmbEur ?? prevMap.get('euro')?.deger);
  const eurChg = eur.status === 'fulfilled' ? eur.value.degisim : (prevMap.get('euro')?.degisim ?? 0);

  const kalemler = [];
  if (bist.status === 'fulfilled') kalemler.push({ id: 'bist', ad: 'BIST', deger: Math.round(bist.value.price), birim: '', degisim: Number(bist.value.degisim.toFixed(2)) });
  else if (prevMap.has('bist')) kalemler.push(prevMap.get('bist'));

  if (Number.isFinite(usdVal)) kalemler.push({ id: 'dolar', ad: 'Dolar', deger: Number(usdVal.toFixed(4)), birim: '₺', degisim: Number(usdChg.toFixed(2)) });
  if (Number.isFinite(eurVal)) kalemler.push({ id: 'euro', ad: 'Euro', deger: Number(eurVal.toFixed(4)), birim: '₺', degisim: Number(eurChg.toFixed(2)) });

  if (ons.status === 'fulfilled' && Number.isFinite(usdVal)) {
    const gram = (ons.value.price * usdVal) / 31.1034768;
    kalemler.push({ id: 'altin', ad: 'Altın', deger: Number(gram.toFixed(2)), birim: '₺', degisim: Number(ons.value.degisim.toFixed(2)) });
  } else if (prevMap.has('altin')) kalemler.push(prevMap.get('altin'));

  if (petrol.status === 'fulfilled') kalemler.push({ id: 'petrol', ad: 'Petrol', deger: Number(petrol.value.price.toFixed(2)), birim: '$', degisim: Number(petrol.value.degisim.toFixed(2)) });
  else if (prevMap.has('petrol')) kalemler.push(prevMap.get('petrol'));

  if (nasdaq.status === 'fulfilled') kalemler.push({ id: 'nasdaq', ad: 'NASDAQ', deger: Math.round(nasdaq.value.price), birim: '', degisim: Number(nasdaq.value.degisim.toFixed(2)) });
  else if (prevMap.has('nasdaq')) kalemler.push(prevMap.get('nasdaq'));

  const kriptoAdlar = [
    ['BTCUSDT', 'btc', 'BTC/USDT', 0, 'BTC-USD'],
    ['SOLUSDT', 'sol', 'SOL/USDT', 2, 'SOL-USD'],
    ['XRPUSDT', 'xrp', 'XRP/USDT', 4, 'XRP-USD'],
  ];
  const binMap = new Map(
    (binance.status === 'fulfilled' && Array.isArray(binance.value) ? binance.value : []).map((x) => [x.symbol, x]),
  );
  for (const [sym, id, ad, hane, yfSym] of kriptoAdlar) {
    const bx = binMap.get(sym);
    if (bx && Number(bx.lastPrice) > 0) {
      kalemler.push({
        id,
        ad,
        deger: Number(Number(bx.lastPrice).toFixed(hane)),
        birim: '$',
        degisim: Number(Number(bx.priceChangePercent || 0).toFixed(2)),
      });
    } else {
      try {
        const yx = await yfChart(yfSym);
        kalemler.push({ id, ad, deger: Number(yx.price.toFixed(hane)), birim: '$', degisim: Number(yx.degisim.toFixed(2)) });
      } catch {
        if (prevMap.has(id)) kalemler.push(prevMap.get(id));
      }
    }
  }

  if (kalemler.length >= 3) {
    data.piyasa = {
      guncelleme: now,
      kaynaklar: ['https://www.tcmb.gov.tr/kurlar/today.xml', 'https://finance.yahoo.com/', 'https://api.binance.com/'],
      kalemler,
    };
    changed++;
  }
} catch (e) { console.warn('Piyasa şeridi yenilenemedi; önceki kayıt korunuyor:', e.message); }

// Petrol Ofisi 81 il benzin / motorin (dizel) / LPG fiyatları
try {
  const html = await (await get('https://www.petrolofisi.com.tr/akaryakit-fiyatlari', { Accept: 'text/html' })).text();
  const iller = {};
  for (const m of html.matchAll(/<tr[^>]*data-disctrict-id="(\d{5})"[^>]*data-disctrict-name="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const did = m[1];
    const plaka = did.slice(1, 3);
    if (!/^\d{2}$/.test(plaka)) continue;
    // İstanbul için Avrupa yakası (03431) öncelikli; diğerlerinde zaten tek satır var
    if (plaka === '34' && iller['34'] && did !== '03431') continue;
    const tds = [...m[3].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((x) => {
      const tax = x[1].match(/class="with-tax"[^>]*>([^<]+)</i);
      return tax ? tax[1].trim() : x[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    });
    if (tds.length < 7) continue;
    const toNum = (s) => {
      const n = Number(String(s).replace(',', '.'));
      return Number.isFinite(n) && n > 0 ? Number(n.toFixed(2)) : null;
    };
    const benzin = toNum(tds[1]);
    const dizel = toNum(tds[2]);
    const lpg = toNum(tds[6]);
    if (benzin && dizel) iller[plaka] = { benzin, dizel, ...(lpg ? { lpg } : {}) };
  }
  if (Object.keys(iller).length >= 75) {
    data.akaryakitPo = {
      guncelleme: now,
      kaynak: 'https://www.petrolofisi.com.tr/akaryakit-fiyatlari',
      iller,
    };
    changed++;
  } else {
    throw Error(`Yetersiz il satırı: ${Object.keys(iller).length}`);
  }
} catch (e) { console.warn('Petrol Ofisi yenilenemedi; önceki kayıt korunuyor:', e.message); }

if (changed) await writeFile(target, JSON.stringify(data, null, 1) + '\n');
else process.exitCode = 1;
console.log(`${changed}/5 gündem kaynağı yenilendi.`);
