import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('src/data/son-depremler.json');

function trDateToIso(s) {
  // AFAD: "2026-12-21T19:56:12" (UTC) -> ISO Z
  const t = String(s || '').trim().replace(' ', 'T');
  if (!t) return '';
  return t.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(t) ? t : `${t}Z`;
}

function ilCikar(yer) {
  const m = String(yer || '').match(/\(([^)]+)\)\s*$/);
  return m ? m[1].trim() : '';
}

async function fetchAfad(saat = 24) {
  const end = new Date();
  const start = new Date(end.getTime() - saat * 3600 * 1000);
  const fmt = d => d.toISOString().slice(0, 19);
  const url = `https://deprem.afad.gov.tr/apiv2/event/filter?start=${encodeURIComponent(fmt(start))}&end=${encodeURIComponent(fmt(end))}&orderby=timedesc&limit=300`;
  const r = await fetch(url, { headers: { 'User-Agent': 'curl/8.0', Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`AFAD HTTP ${r.status}`);
  const text = await r.text();
  if (!text.trim().startsWith('[')) throw new Error('AFAD JSON değil');
  const arr = JSON.parse(text);
  return arr.map(e => ({
    id: `afad-${e.eventID}`,
    kaynak: 'AFAD',
    tarih: trDateToIso(e.date),
    enlem: Number(e.latitude),
    boylam: Number(e.longitude),
    derinlik: Number(e.depth),
    buyukluk: Number(e.magnitude),
    tip: String(e.type || 'ML'),
    yer: String(e.location || '').trim(),
    il: String(e.province || ilCikar(e.location) || '').trim(),
    ilce: String(e.district || '').trim(),
  })).filter(x => Number.isFinite(x.enlem) && Number.isFinite(x.boylam) && Number.isFinite(x.buyukluk));
}

async function fetchKandilli() {
  const r = await fetch('http://www.koeri.boun.edu.tr/scripts/lst1.asp', { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`KOERI HTTP ${r.status}`);
  const buf = await r.arrayBuffer();
  const html = new TextDecoder('windows-1254').decode(buf);
  const m = html.match(/<pre>([\s\S]*?)<\/pre>/i);
  if (!m) throw new Error('KOERI <pre> yok');
  const out = [];
  for (const line of m[1].split(/\r?\n/)) {
    const rm = line.match(/^(\d{4})\.(\d{2})\.(\d{2})\s+(\d{2}:\d{2}:\d{2})\s+(-?\d+\.\d+)\s+(-?\d+\.\d+)\s+(-?\d+\.\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(.+?)(?:\s{2,}(İlksel|REVIZE\S*))?\s*$/);
    if (!rm) continue;
    const [, Y, Mo, D, hms, lat, lon, depth, md, ml, mw, yer] = rm;
    const tip = mw !== '-.-' ? 'MW' : ml !== '-.-' ? 'ML' : 'MD';
    const mag = Number(mw !== '-.-' ? mw : ml !== '-.-' ? ml : md);
    if (!Number.isFinite(mag)) continue;
    // KOERI saatleri TSİ (UTC+03:00)
    const iso = `${Y}-${Mo}-${D}T${hms}+03:00`;
    out.push({
      id: `kandilli-${Y}${Mo}${D}${hms.replace(/:/g, '')}`,
      kaynak: 'Kandilli',
      tarih: new Date(iso).toISOString(),
      enlem: Number(lat),
      boylam: Number(lon),
      derinlik: Number(depth),
      buyukluk: mag,
      tip,
      yer: yer.trim(),
      il: ilCikar(yer),
      ilce: '',
    });
  }
  return out;
}

const guncelleme = new Date().toISOString();
let afad = [];
let kandilli = [];
try { afad = await fetchAfad(24); } catch (e) { console.warn('AFAD atlandı:', e.message); }
try { kandilli = await fetchKandilli(); } catch (e) { console.warn('Kandilli atlandı:', e.message); }

if (!afad.length && !kandilli.length) {
  console.error('Her iki kaynak da erişilemedi; mevcut snapshot korunuyor.');
  process.exit(1);
}

const veri = {
  guncelleme,
  kaynak: afad.length ? 'AFAD' : 'Kandilli',
  afad: afad.slice(0, 300),
  kandilli: kandilli.slice(0, 300),
};
fs.writeFileSync(OUT, JSON.stringify(veri), 'utf8');
console.log(`son-depremler.json yazıldı: afad=${veri.afad.length}, kandilli=${veri.kandilli.length}`);
