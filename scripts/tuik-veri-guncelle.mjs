// TÜİK Veri Portalı (veriportali.tuik.gov.tr) üzerinden güncel TÜFE ve Yİ-ÜFE bültenlerini
// otomatik keşfeder, Excel tablolarını indirir ve sitenin tüm enflasyon/kira/YDO/Yİ-ÜFE
// verilerini (tuik-endeks.json, yi-ufe-endeks.json, tufe-12-ay-ortalama.json, enflasyon.json) günceller.
// Kullanım:
//   node scripts/tuik-veri-guncelle.mjs [--bekle] [--force] [--max-bekleme-dk=25]
import * as XLSX from 'xlsx';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';

const bekleModu = process.argv.includes('--bekle');
const zorlaModu = process.argv.includes('--force');
const dkArg = process.argv.find((a) => a.startsWith('--max-bekleme-dk='));
const MAX_BEKLEME_DK = dkArg ? Math.max(1, Number(dkArg.split('=')[1]) || 25) : 25;

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const AYLAR_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const norm = (s) => String(s || '').toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();
const normAscii = (s) =>
  norm(s)
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split('\n')[0]
    .trim();
const AYLAR_ASCII = AYLAR.map(normAscii);
const ayIndeksBul = (ad) => {
  const n = normAscii(ad).replace(/\s*\([^)]*\)/g, '').replace(/[*]+/g, '').trim();
  if (!n) return 0;
  let i = AYLAR_ASCII.indexOf(n);
  if (i >= 0) return i + 1;
  i = AYLAR_EN.indexOf(n);
  return i >= 0 ? i + 1 : 0;
};
const sayiOku = (v) => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v !== 'string') return NaN;
  const temiz = v.replace(/\s+/g, '').replace(',', '.');
  if (!temiz || temiz === '-' || temiz === '...') return NaN;
  const n = Number(temiz);
  return Number.isFinite(n) ? n : NaN;
};
const ilkSatirTr = (s) => String(s ?? '').split(/\r?\n/)[0].replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TOPLU_SOZLESME_ZAM = {
  '2026-1': { ad: '8. Dönem Toplu Sözleşmesi', zam: 11 },
  '2026-7': { ad: '8. Dönem Toplu Sözleşmesi', zam: 7 },
  '2027-1': { ad: '8. Dönem Toplu Sözleşmesi', zam: 5 },
  '2027-7': { ad: '8. Dönem Toplu Sözleşmesi', zam: 4 },
};

function istanbulSimdi() {
  const f = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const s = f.format(new Date()); // "YYYY-MM-DD HH:MM"
  return { tarih: s.slice(0, 10), iso: s.replace(' ', 'T') };
}

function donemMetnindenYilAy(metin) {
  const n = norm(metin);
  const yilM = n.match(/\b(20\d{2})\b/);
  if (!yilM) return null;
  const yil = Number(yilM[1]);
  const ayIdx = AYLAR.findIndex((a) => n.includes(norm(a)));
  if (ayIdx < 0) return null;
  return { yil, ay: ayIdx + 1, anahtar: `${yil}-${String(ayIdx + 1).padStart(2, '0')}` };
}

function tuikHeaders(pid) {
  return {
    Accept: 'application/json, text/plain, */*',
    'X-Requested-With': 'XMLHttpRequest',
    Referer: pid ? `https://veriportali.tuik.gov.tr/tr/press/${pid}` : 'https://veriportali.tuik.gov.tr/tr/press',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  };
}

async function jsonGet(url, pid) {
  const r = await fetch(url, { headers: tuikHeaders(pid), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`TÜİK API HTTP ${r.status}: ${url}`);
  const j = await r.json();
  return j.data ?? j;
}

async function tabloIndir(tableUrl, pid) {
  const full = tableUrl.startsWith('http') ? tableUrl : `https://veriportali.tuik.gov.tr${tableUrl}`;
  for (let deneme = 0; deneme < 4; deneme++) {
    const r = await fetch(full, { headers: tuikHeaders(pid), signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`TÜİK dosya HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    // TÜİK ardışık indirmelerde 5 sn bekleme HTML sayfası dönebilir (~1088 byte).
    if (buf.length < 2500) {
      const txt = buf.toString('utf8');
      if (/Lütfen bekleyiniz|tekrar dosya indirebilirsiniz/i.test(txt)) {
        await sleep(7000);
        continue;
      }
    }
    return buf;
  }
  throw new Error(`TÜİK tablosu indirilemedi (hız sınırı): pid=${pid}`);
}

async function guncelBultenIdleriniBul() {
  const list = await jsonGet('https://veriportali.tuik.gov.tr/api/tr/press');
  const latest = await jsonGet('https://veriportali.tuik.gov.tr/api/tr/press/latest');
  const bul = (re) => {
    const l = latest.find((x) => re.test(x.name || '') && x.url);
    const idFromLatest = l?.url?.match(/\/(\d+)(?:\/|$)/)?.[1];
    const p = list.find((x) => re.test(x.title || ''));
    return p?.id || idFromLatest || null;
  };
  const tufeId = bul(/^Tüketici Fiyat Endeksi$/i);
  const yufeId = bul(/^Yurt İçi Üretici Fiyat Endeksi$/i);
  if (!tufeId || !yufeId) throw new Error(`TÜFE/Yİ-ÜFE bülten ID bulunamadı (tufe=${tufeId}, yufe=${yufeId})`);
  return { tufeId, yufeId };
}

function tabloSatirlariniCoz(buf) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
}

function tufeTabloCoz(buf) {
  const rows = tabloSatirlariniCoz(buf);
  if (!rows.some((r) => String(r[0]).includes('2025=100') || String(r[1]).includes('2025=100'))) {
    throw new Error('Beklenen TÜİK 2025=100 TÜFE tablosu değil.');
  }
  const harita = new Map();
  let bolum = '';
  for (const r of rows) {
    const label = String(r[1] ?? '');
    if (label.includes('Endeks -')) bolum = 'endeks';
    else if (label.includes('Monthly rate')) bolum = 'degisim';
    else if (label.includes('December')) bolum = 'aralikDegisim';
    else if (label.includes('Annual rate')) bolum = 'yillik';
    else if (label.includes('12 month averages')) bolum = 'onIkiAyOrtalama';
    else if (!r[0] && label) bolum = '';
    const yil = typeof r[0] === 'number' ? r[0] : Number(String(r[0] ?? '').match(/^(\d{4})/)?.[1]);
    if (!yil || !bolum) continue;
    for (let ay = 1; ay <= 12; ay++) {
      if (typeof r[ay] === 'number' && Number.isFinite(r[ay])) {
        const key = `${yil}-${String(ay).padStart(2, '0')}`;
        const mevcut = harita.get(key) ?? { yil, ay };
        mevcut[bolum] = Number(r[ay]);
        harita.set(key, mevcut);
      }
    }
  }
  const aylar = [...harita.values()].sort((a, b) => a.yil - b.yil || a.ay - b.ay);
  if (!aylar.length || aylar.some((a) => !a.endeks || a.degisim === undefined)) {
    throw new Error('TÜFE tablosunda eksik endeks/oran eşleştirmesi.');
  }
  return aylar;
}

function yufeTabloCoz(buf) {
  const rows = tabloSatirlariniCoz(buf);
  const harita = new Map();
  let bolum = '';
  for (const r of rows) {
    const baslik = String(r[0] ?? '');
    if (baslik.includes('Endeks') && baslik.includes('Index Numbers')) { bolum = 'endeks'; continue; }
    if (baslik.includes('Bir Önceki Aya Göre')) { bolum = 'degisim'; continue; }
    if (baslik.includes('Bir Önceki Yılın Aralık Ayına Göre')) { bolum = 'aralikDegisim'; continue; }
    if (baslik.includes('Yıllık Değişim')) { bolum = 'yillik'; continue; }
    if (baslik.includes('On İki Aylık Ortalamalara Göre')) { bolum = 'onIkiAyOrtalama'; continue; }
    if (!bolum) continue;
    const mYil = typeof r[0] === 'number' ? r[0] : Number(String(r[0] ?? '').match(/^(\d{4})/)?.[1]);
    if (!mYil || mYil < 1982 || mYil > 2100) continue;
    for (let ay = 1; ay <= 12; ay++) {
      if (typeof r[ay] === 'number' && Number.isFinite(r[ay])) {
        const key = `${mYil}-${String(ay).padStart(2, '0')}`;
        const mevcut = harita.get(key) ?? { yil: mYil, ay };
        mevcut[bolum] = Number(r[ay]);
        harita.set(key, mevcut);
      }
    }
  }
  const tum = [...harita.values()].filter((a) => a.yil >= 2005).sort((a, b) => a.yil - b.yil || a.ay - b.ay);
  if (!tum.length || tum.some((a) => !a.endeks || a.degisim === undefined)) {
    throw new Error('Yİ-ÜFE tablosunda eksik endeks/oran eşleştirmesi.');
  }
  return tum;
}

function harcamaGruplariCoz(buf, hedefAylar) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const sn = wb.SheetNames.find((s) => /Düzey\s*2/i.test(s)) ?? wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1 });
  const kodSatiri = rows.find((r) => r.includes('01') && r.includes('13'));
  if (!kodSatiri) throw new Error('Harcama grupları (Düzey 2) kod satırı bulunamadı.');
  const kodIdx = rows.indexOf(kodSatiri);
  const adSatiri = rows[kodIdx + 1] ?? [];
  const sutunlar = [];
  for (let c = 0; c < kodSatiri.length; c++) {
    const kod = String(kodSatiri[c] ?? '').trim();
    if (/^\d{2}$/.test(kod)) {
      sutunlar.push({ col: c, kod, ad: ilkSatirTr(adSatiri[c]) || `Grup ${kod}` });
    }
  }
  if (sutunlar.length !== 13) throw new Error(`Beklenen 13 COICOP grubu yerine ${sutunlar.length} bulundu.`);

  const seriler = new Map(sutunlar.map((s) => [s.kod, new Map()]));
  let aktifYil = 0;
  for (let i = kodIdx + 2; i < rows.length; i++) {
    const r = rows[i];
    if (!r || !r.length) continue;
    const yHam = sayiOku(r[0]);
    if (Number.isInteger(yHam) && yHam >= 2000 && yHam <= 2100) aktifYil = yHam;
    const ay = ayIndeksBul(r[1]);
    if (!aktifYil || !ay) continue;
    const key = `${aktifYil}-${String(ay).padStart(2, '0')}`;
    for (const s of sutunlar) {
      const val = sayiOku(r[s.col]);
      if (Number.isFinite(val)) seriler.get(s.kod).set(key, val);
    }
  }

  return sutunlar.map((s) => {
    const m = seriler.get(s.kod);
    const endeksler = hedefAylar.map((k) => {
      const v = m.get(k);
      if (!Number.isFinite(v)) throw new Error(`COICOP ${s.kod} için ${k} endeksi eksik.`);
      return v;
    });
    return { kod: s.kod, ad: s.ad, endeksler };
  });
}

// sonAyEksikOlabilir: TÜİK mevsimsel TÜFE tablosunu bültenin bir ay gerisinden yayımlar (Kasım bülteninde son sütun Ekim);
// bu durumda yalnızca en son ay boş (null) bırakılır, daha eski eksikler hata verir.
function yatayEndeksTablosuCoz(buf, sheetRe, hedefKodlar, hedefAylar, etiket, sonAyEksikOlabilir = false) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const sn = wb.SheetNames.find((s) => sheetRe.test(s)) ?? wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1 });

  const yilIdx = rows.findIndex((r) => r.filter((c) => Number(c) === 2005).length >= 1 && r.some((c) => Number(c) >= 2025));
  if (yilIdx < 0) throw new Error(`${etiket} yıl başlık satırı bulunamadı.`);
  const yilSatiri = rows[yilIdx];
  const aySatiriTr = rows[yilIdx + 1] ?? [];
  const aySatiriEn = rows[yilIdx + 2] ?? [];
  const ilkVeriBaslangici = yilIdx + 3;
  const sonrakiBolumIdx = rows.findIndex((r, idx) => idx > yilIdx + 3 && /değişim|rate of change|monthly/i.test(String(r[0] ?? r[1] ?? '')));
  const bitisIdx = sonrakiBolumIdx > 0 ? sonrakiBolumIdx : rows.length;

  const sutunlar = [];
  let sonYil = 0;
  for (let c = 3; c < Math.max(yilSatiri.length, aySatiriTr.length); c++) {
    const yHam = sayiOku(yilSatiri[c]);
    if (Number.isInteger(yHam) && yHam >= 2000 && yHam <= 2100) sonYil = yHam;
    const ay = ayIndeksBul(aySatiriTr[c]) || ayIndeksBul(aySatiriEn[c]);
    if (sonYil && ay) {
      sutunlar.push({ col: c, key: `${sonYil}-${String(ay).padStart(2, '0')}` });
    }
  }

  const harita = new Map();
  for (let i = ilkVeriBaslangici; i < bitisIdx; i++) {
    const r = rows[i];
    if (!r || !r.length) continue;
    const hamKod = ilkSatirTr(r[0]);
    const kod = /^1\.\s*Genel/i.test(hamKod) ? 'GENEL' : hamKod;
    if (!hedefKodlar.includes(kod)) continue;
    const ad = kod === 'GENEL' ? 'Mevsim etkisinden arındırılmış Genel TÜFE' : ilkSatirTr(r[1]) || kod;
    const degerMap = new Map();
    for (const s of sutunlar) {
      const val = sayiOku(r[s.col]);
      if (Number.isFinite(val)) degerMap.set(s.key, val);
    }
    const endeksler = hedefAylar.map((k, i) => {
      const v = degerMap.get(k);
      if (!Number.isFinite(v)) {
        if (sonAyEksikOlabilir && i === hedefAylar.length - 1) {
          // Yalnız son ay boş olabilir; önceki bütün aylar dolu olmak zorundadır (yukarıdaki throw). Durum görünür kalsın diye uyarı basılır.
          console.warn(`UYARI: ${etiket} (${kod}) için ${k} henüz yayımlanmamış, boş bırakıldı.`);
          return null;
        }
        throw new Error(`${etiket} (${kod}) için ${k} endeksi eksik.`);
      }
      return v;
    });
    harita.set(kod, { kod, ad, endeksler });
  }

  return hedefKodlar.map((k) => {
    const item = harita.get(k);
    if (!item) throw new Error(`${etiket}: '${k}' satırı bulunamadı.`);
    return item;
  });
}

function anaGrupAgirliklariCoz(buf, gruplar) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
  const yilIdx = rows.findIndex((r) => r.some((c) => Number(c) === 2016) && r.some((c) => Number(c) === 2026));
  if (yilIdx < 0) throw new Error('Ana grup ağırlıkları yıl satırı bulunamadı.');
  const yilSatiri = rows[yilIdx];
  const yilCols = [];
  for (let c = 1; c < yilSatiri.length; c++) {
    const y = sayiOku(yilSatiri[c]);
    if (Number.isInteger(y) && y >= 2005 && y <= 2100) yilCols.push({ col: c, yil: y });
  }

  const grupKodByAd = new Map(gruplar.map((g) => [normAscii(g.ad), g.kod]));
  const sonuc = [];
  for (let i = yilIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length < 2) continue;
    const ad = ilkSatirTr(r[0]);
    if (!ad || /^\(\*\)|TÜİK|TurkStat|Ana harcama/i.test(ad)) break;
    const kod = grupKodByAd.get(normAscii(ad)) ?? gruplar[sonuc.length]?.kod;
    if (!kod) continue;
    const yillar = {};
    for (const yc of yilCols) {
      const v = sayiOku(r[yc.col]);
      if (Number.isFinite(v)) yillar[String(yc.yil)] = Number(v.toFixed(4));
    }
    if (Object.keys(yillar).length) {
      sonuc.push({ kod, ad, yillar });
    }
    if (sonuc.length === 13) break;
  }
  if (sonuc.length !== 13) throw new Error(`Beklenen 13 ağırlık grubu yerine ${sonuc.length} bulundu.`);
  return { agirlikYillari: yilCols.map((x) => x.yil), grupAgirliklari: sonuc };
}

function katkiTablosuCoz(buf, gruplar) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
  const grupKodByAd = new Map(gruplar.map((g) => [normAscii(g.ad), g.kod]));
  const tufeIdx = rows.findIndex((r) => /^TÜFE$/i.test(ilkSatirTr(r[0])));
  if (tufeIdx < 0) throw new Error('Katkı tablosunda TÜFE satırı bulunamadı.');
  const sonuc = [];
  for (let i = tufeIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length < 6) continue;
    const ad = ilkSatirTr(r[0]);
    if (!ad || /^TÜİK|TurkStat|\(\*\)/i.test(ad)) break;
    const kod = grupKodByAd.get(normAscii(ad)) ?? gruplar[sonuc.length]?.kod;
    const agirlik = sayiOku(r[1]);
    const aylikDegisim = sayiOku(r[2]);
    const aylikKatki = sayiOku(r[3]);
    const yillikDegisim = sayiOku(r[4]);
    const yillikKatki = sayiOku(r[5]);
    if (kod && [agirlik, aylikDegisim, aylikKatki, yillikDegisim, yillikKatki].every(Number.isFinite)) {
      sonuc.push({
        kod,
        ad,
        agirlik: Number(agirlik.toFixed(4)),
        aylikDegisim: Number(aylikDegisim.toFixed(2)),
        aylikKatki: Number(aylikKatki.toFixed(4)),
        yillikDegisim: Number(yillikDegisim.toFixed(2)),
        yillikKatki: Number(yillikKatki.toFixed(4)),
      });
    }
    if (sonuc.length === 13) break;
  }
  if (sonuc.length !== 13) throw new Error(`Beklenen 13 katkı satırı yerine ${sonuc.length} bulundu.`);
  return sonuc;
}

function mevcutSonAy() {
  if (!existsSync('src/data/tuik-endeks.json')) return null;
  try {
    return readFile('src/data/tuik-endeks.json', 'utf8').then((txt) => {
      const a = JSON.parse(txt).aylar;
      const son = a?.[a.length - 1];
      return son ? `${son.yil}-${String(son.ay).padStart(2, '0')}` : null;
    });
  } catch {
    return null;
  }
}

async function hedefDonemiDenetle() {
  const simdi = istanbulSimdi();
  let hedef = null;
  if (existsSync('src/data/tuik-takvim.json')) {
    const takvim = JSON.parse(await readFile('src/data/tuik-takvim.json', 'utf8'));
    const s = takvim?.siradaki;
    if (s && simdi.iso >= s.tarih) {
      hedef = donemMetnindenYilAy(s.donem);
    }
  }
  return { simdi, hedef };
}

async function veriyiCek() {
  const { tufeId, yufeId } = await guncelBultenIdleriniBul();
  const [tufeBulten, yufeBulten] = await Promise.all([
    jsonGet(`https://veriportali.tuik.gov.tr/api/tr/press/${tufeId}`, tufeId),
    jsonGet(`https://veriportali.tuik.gov.tr/api/tr/press/${yufeId}`, yufeId),
  ]);
  const tufeDonem = donemMetnindenYilAy(tufeBulten.period);
  const yufeDonem = donemMetnindenYilAy(yufeBulten.period);
  return { tufeId, yufeId, tufeBulten, yufeBulten, tufeDonem, yufeDonem };
}

async function main() {
  const oncekiSon = await mevcutSonAy();
  const { simdi, hedef } = await hedefDonemiDenetle();
  let bilgi = await veriyiCek();

  if (bekleModu && hedef) {
    const bitisMs = Date.now() + MAX_BEKLEME_DK * 60_000;
    while (
      (bilgi.tufeDonem?.anahtar !== hedef.anahtar || bilgi.yufeDonem?.anahtar !== hedef.anahtar) &&
      Date.now() < bitisMs
    ) {
      console.log(
        `[${istanbulSimdi().iso}] Bekleniyor: hedef=${hedef.anahtar}, şimdiki TÜFE=${bilgi.tufeDonem?.anahtar}, Yİ-ÜFE=${bilgi.yufeDonem?.anahtar}. 60 sn sonra tekrar denenecek...`,
      );
      await sleep(60_000);
      bilgi = await veriyiCek();
    }
  }

  const yufeDosyaYok = !existsSync('src/data/yi-ufe-endeks.json');
  const detayDosyaYok = !existsSync('src/data/tuik-tufe-detay.json');
  const ortalamaEksik = await (async () => {
    try {
      const k = JSON.parse(await readFile('src/data/tufe-12-ay-ortalama.json', 'utf8')).aylar;
      return !bilgi.tufeDonem || k[bilgi.tufeDonem.anahtar] === undefined || Object.keys(k).length < 100;
    } catch {
      return true;
    }
  })();

  if (!zorlaModu && oncekiSon === bilgi.tufeDonem?.anahtar && !yufeDosyaYok && !detayDosyaYok && !ortalamaEksik) {
    console.log(`TÜİK verileri zaten güncel (${oncekiSon}). Güncelleme gerekmedi.`);
    return;
  }

  const tufeTabloBul = (re) => bilgi.tufeBulten.tables.find((t) => re.test(t.title));
  const tufeTable = tufeTabloBul(/Tüketici fiyat endeksi ve değişim oranları/i);
  if (!tufeTable) throw new Error('TÜFE tablosu bulunamadı.');
  const tufeBuf = await tabloIndir(tufeTable.url, bilgi.tufeId);
  const tufeAylar = tufeTabloCoz(tufeBuf);

  const tarihselAylar = tufeAylar.map((a) => `${a.yil}-${String(a.ay).padStart(2, '0')}`);

  const indirVeBekle = async (re, etiket) => {
    await sleep(6500);
    const t = tufeTabloBul(re);
    if (!t) throw new Error(`TÜFE bülteninde tablo bulunamadı: ${etiket}`);
    return tabloIndir(t.url, bilgi.tufeId);
  };

  const grupEndeksBuf = await indirVeBekle(/Harcama gruplarına göre endeks sonuçları/i, 'Harcama grupları');
  const gruplar = harcamaGruplariCoz(grupEndeksBuf, tarihselAylar);

  const cekirdekBuf = await indirVeBekle(/Özel Kapsamlı TÜFE Göstergeleri/i, 'Özel kapsamlı TÜFE');
  const cekirdek = yatayEndeksTablosuCoz(cekirdekBuf, /Tablo\s*3/i, ['A', 'B', 'C', 'D', 'E', 'F'], tarihselAylar, 'Özel kapsamlı TÜFE');

  const mevsimBuf = await indirVeBekle(/Mevsim etkisinden arındırılmış TÜFE/i, 'Mevsim etkisinden arındırılmış TÜFE');
  const mevsimsel = yatayEndeksTablosuCoz(mevsimBuf, /mevsim/i, ['GENEL', 'B', 'C'], tarihselAylar, 'Mevsimsel TÜFE', true);

  const agirlikBuf = await indirVeBekle(/Ana grup ağırlıkları ve ilgili sayısal/i, 'Ana grup ağırlıkları');
  const { agirlikYillari, grupAgirliklari } = anaGrupAgirliklariCoz(agirlikBuf, gruplar);

  const katkiBuf = await indirVeBekle(/ana harcama gruplarının yıllık ve aylık değişim oranları/i, 'Harcama grubu katkıları');
  const guncelKatkilar = katkiTablosuCoz(katkiBuf, gruplar);

  // Ardışık dosya indirmede TÜİK'in 5 saniyelik kuralına uy.
  await sleep(6500);
  const yufeTable =
    bilgi.yufeBulten.tables.find((t) => /Tarihsel Seri/i.test(t.title) && /Yurt İçi Üretici/i.test(t.title)) ||
    bilgi.yufeBulten.tables.find((t) => /Yurt İçi Üretici Fiyat Endeksi ve değişim oranı/i.test(t.title));
  if (!yufeTable) throw new Error('Yİ-ÜFE tablosu bulunamadı.');
  const yufeBuf = await tabloIndir(yufeTable.url, bilgi.yufeId);
  const yufeAylar = yufeTabloCoz(yufeBuf);

  const tufeUrl = `https://veriportali.tuik.gov.tr/tr/press/${bilgi.tufeId}`;
  const yufeUrl = `https://veriportali.tuik.gov.tr/tr/press/${bilgi.yufeId}`;

  // 1. src/data/tuik-endeks.json
  await writeFile(
    'src/data/tuik-endeks.json',
    JSON.stringify(
      {
        taban: '2025=100',
        kaynak: tufeUrl,
        bultenTarihi: bilgi.tufeBulten.date?.slice(0, 10) ?? simdi.tarih,
        donem: bilgi.tufeBulten.period,
        dosya: 'docs/Tüketici fiyat endeksi ve değişim oranları.xls',
        sha256: createHash('sha256').update(tufeBuf).digest('hex'),
        aylar: tufeAylar,
      },
      null,
      1,
    ) + '\n',
    'utf8',
  );

  // 1b. src/data/tuik-tufe-detay.json (COICOP-2018 13 ana grup, çekirdek A-F, mevsimsel, ağırlık ve katkılar)
  await writeFile(
    'src/data/tuik-tufe-detay.json',
    JSON.stringify(
      {
        taban: '2025=100',
        siniflama: 'COICOP-2018',
        kaynak: tufeUrl,
        bultenTarihi: bilgi.tufeBulten.date?.slice(0, 10) ?? simdi.tarih,
        donem: bilgi.tufeBulten.period,
        aylar: tarihselAylar,
        gruplar,
        cekirdek,
        mevsimsel,
        agirlikYillari,
        grupAgirliklari,
        guncelKatkilar,
      },
      null,
      1,
    ) + '\n',
    'utf8',
  );

  // 2. src/data/yi-ufe-endeks.json (1982'den gelen tarihsel seri içinden 2005+ aylık değerler ve yıllık Ekim YDO listesi)
  const ydoTarihsel = yufeAylar
    .filter((a) => a.ay === 10 && a.onIkiAyOrtalama !== undefined)
    .map((a) => ({
      yil: a.yil,
      ekimOnIkiAyOrtalama: a.onIkiAyOrtalama,
      ekimYillik: a.yillik ?? null,
      ekimAylik: a.degisim,
    }));

  await writeFile(
    'src/data/yi-ufe-endeks.json',
    JSON.stringify(
      {
        taban: '2003=100',
        kaynak: yufeUrl,
        bultenTarihi: bilgi.yufeBulten.date?.slice(0, 10) ?? simdi.tarih,
        donem: bilgi.yufeBulten.period,
        sha256: createHash('sha256').update(yufeBuf).digest('hex'),
        ydoTarihsel,
        aylar: yufeAylar,
      },
      null,
      1,
    ) + '\n',
    'utf8',
  );

  // 3. src/data/tufe-12-ay-ortalama.json (2005'ten bugüne tüm 12 aylık TÜFE ortalamaları)
  const kiraObj = {};
  for (const a of tufeAylar) {
    if (a.onIkiAyOrtalama !== undefined) {
      kiraObj[`${a.yil}-${String(a.ay).padStart(2, '0')}`] = a.onIkiAyOrtalama;
    }
  }
  await writeFile(
    'src/data/tufe-12-ay-ortalama.json',
    JSON.stringify(
      {
        aciklama: "TÜİK TÜFE bülteni, on iki aylık ortalamalara göre değişim (%). Kira artışında yenileme ayından önceki ayın oranı üst sınırdır (TBK m.344). Her ay TÜİK bülteniyle otomatik güncellenir.",
        kaynak: tufeUrl,
        aylar: kiraObj,
      },
      null,
      1,
    ) + '\n',
    'utf8',
  );

  // 4. src/data/enflasyon.json & src/data/enflasyon-arsivi.json güncellemesi + dönem devri
  const enf = JSON.parse(await readFile('src/data/enflasyon.json', 'utf8'));
  const arsiv = JSON.parse(await readFile('src/data/enflasyon-arsivi.json', 'utf8'));
  const sonTufe = tufeAylar[tufeAylar.length - 1];
  const kayitTarihi = bilgi.tufeBulten.date?.slice(0, 10) ?? simdi.tarih;

  // Eğer mevcut dönem tamamlandıysa ve yeni yarıyılın ilk ayı (Ocak veya Temmuz) yayımlandıysa yeni döneme geç.
  const mevcutTamam = enf.aylar.every((a) => a.endeks !== undefined);
  const sonEnfAy = enf.aylar[enf.aylar.length - 1];
  const yeniDonemBasladi =
    mevcutTamam &&
    (sonTufe.yil > sonEnfAy.yil || (sonTufe.yil === sonEnfAy.yil && sonTufe.ay > sonEnfAy.ay));

  let aktifDonem = enf;
  if (yeniDonemBasladi) {
    if (!arsiv.some((x) => x.aylar?.[0]?.yil === enf.aylar[0].yil && x.aylar?.[0]?.ay === enf.aylar[0].ay)) {
      arsiv.push(structuredClone(enf));
    }
    const yeniIlkAy = sonTufe.ay <= 6 ? 1 : 7;
    const yeniYil = sonTufe.yil;
    const bazYil = yeniIlkAy === 1 ? yeniYil - 1 : yeniYil;
    const bazAy = yeniIlkAy === 1 ? 12 : 6;
    const bazKayit = tufeAylar.find((a) => a.yil === bazYil && a.ay === bazAy);
    const sonrakiIlkAy = yeniIlkAy === 1 ? 7 : 1;
    const sonrakiYil = yeniIlkAy === 1 ? yeniYil : yeniYil + 1;
    const sozlesmeMevcut = TOPLU_SOZLESME_ZAM[`${yeniYil}-${yeniIlkAy}`] ?? { ad: 'Toplu Sözleşme', zam: enf.sonraki_zam.zam };
    const sozlesmeSonraki = TOPLU_SOZLESME_ZAM[`${sonrakiYil}-${sonrakiIlkAy}`] ?? { zam: enf.sonraki_zam.zam };

    aktifDonem = {
      kayitTarihi,
      kaynakUrl: tufeUrl,
      endeksTabani: '2025=100',
      baslik: `${yeniYil} ${yeniIlkAy === 1 ? 'Ocak - Haziran' : 'Temmuz - Aralık'} Dönemi`,
      kisa: `${yeniYil} ${yeniIlkAy === 1 ? 'Ocak-Haziran' : 'Temmuz-Aralık'}`,
      baz_endeks: { yil: bazYil, ay: bazAy, deger: bazKayit?.endeks ?? enf.baz_endeks.deger },
      toplu_sozlesme: { ad: sozlesmeMevcut.ad, yil: yeniYil, ay: yeniIlkAy, zam: sozlesmeMevcut.zam },
      sonraki_zam: { yil: sonrakiYil, ay: sonrakiIlkAy, zam: sozlesmeSonraki.zam },
      aylar: Array.from({ length: 6 }, (_, i) => ({ yil: yeniYil, ay: yeniIlkAy + i })),
      kaynak: 'TÜİK Tüketici fiyat endeksi ve değişim oranları tablosu (2025=100). Genel endeksler dosyadaki resmî değerlerdir; yuvarlanmış aylık oranlardan türetilmemiştir.',
    };
  }

  for (const p of [...arsiv, aktifDonem]) {
    const baz = tufeAylar.find((a) => a.yil === p.baz_endeks.yil && a.ay === p.baz_endeks.ay);
    if (baz) p.baz_endeks.deger = baz.endeks;
    p.endeksTabani = '2025=100';
    for (const a of p.aylar) {
      const v = tufeAylar.find((t) => t.yil === a.yil && t.ay === a.ay);
      if (v) {
        a.endeks = v.endeks;
        a.degisim = v.degisim;
        delete a.endeksHesaplandi;
      }
    }
  }
  aktifDonem.kaynakUrl = tufeUrl;
  aktifDonem.kayitTarihi = kayitTarihi;

  await writeFile('src/data/enflasyon.json', JSON.stringify(aktifDonem, null, 1) + '\n', 'utf8');
  await writeFile('src/data/enflasyon-arsivi.json', JSON.stringify(arsiv, null, 1) + '\n', 'utf8');

  console.log(
    `TÜİK otomasyonu tamamlandı: TÜFE ${bilgi.tufeDonem?.anahtar} (pid=${bilgi.tufeId}, ${tufeAylar.length} ay) | Yİ-ÜFE ${bilgi.yufeDonem?.anahtar} (pid=${bilgi.yufeId}, ${yufeAylar.length} ay).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
