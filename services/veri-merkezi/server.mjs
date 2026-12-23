import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { getPushPublicStatus, upsertSubscription, removeSubscription } from './push.mjs';

const gzip = promisify(zlib.gzip);

const HOST = process.env.VERI_HOST || '127.0.0.1';
const PORT = Number(process.env.VERI_PORT || 4351);
const DATA_DIR = path.resolve(process.env.VERI_DATA_DIR || '/var/lib/657-veri-merkezi/data');
const STATUS_FILE = path.resolve(process.env.VERI_STATUS_FILE || '/var/lib/657-veri-merkezi/_durum.json');
const X_FEED_FILE = path.resolve(process.env.VERI_X_FEED_FILE || '/var/www/657-x-feed/657-x-feed.json');
const ONERI_BASE = (process.env.VERI_ONERI_BASE || 'http://127.0.0.1:4326').replace(/\/+$/, '');
const UDF_BASE = (process.env.VERI_UDF_BASE || 'http://127.0.0.1:4349').replace(/\/+$/, '');

// TTL (seconds) for Cache-Control and stale threshold (seconds) for health check.
const STALE_THRESHOLDS = {
  deprem: 15 * 60,        // timer 2 dk
  piyasa: 30 * 60,        // timer 5 dk
  haberler: 60 * 60,      // timer 15 dk
  x: 4 * 60 * 60,         // kickhex-657-x-feed.timer 2 sa
  hava: 3 * 60 * 60,      // timer 30 dk
  namaz: 36 * 60 * 60,    // timer 12 sa
};

// In-memory cache keyed by absolute file path -> { mtimeMs, size, raw, gz, json }
const fileCache = new Map();
let sayacCache = { at: 0, raw: null, gz: null, ok: false, error: null };

async function readCachedFile(filePath, { parseJson = false, compress = true } = {}) {
  const st = await fs.stat(filePath);
  const hit = fileCache.get(filePath);
  if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
    if (parseJson && hit.json === undefined) {
      hit.json = JSON.parse(hit.raw.toString('utf8'));
    }
    if (compress && !hit.gz) {
      hit.gz = await gzip(hit.raw, { level: 5 });
    }
    return hit;
  }
  const raw = await fs.readFile(filePath);
  const entry = {
    mtimeMs: st.mtimeMs,
    size: st.size,
    raw,
    gz: compress && raw.length >= 1024 ? await gzip(raw, { level: 5 }) : null,
    json: parseJson ? JSON.parse(raw.toString('utf8')) : undefined,
  };
  fileCache.set(filePath, entry);
  return entry;
}

async function fetchJsonSafe(url, timeoutMs = 4000) {
  const r = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': '657-veri-merkezi/1.0' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function fetchStatusSafe(url, timeoutMs = 3000) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return { ok: r.status >= 200 && r.status < 500, status: r.status };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

async function getSayaclarSummary() {
  const now = Date.now();
  if (sayacCache.raw && now - sayacCache.at < 15_000) return sayacCache;
  const [hesaplama, platform, istatistik] = await Promise.allSettled([
    fetchJsonSafe(`${ONERI_BASE}/api/hesaplama`),
    fetchJsonSafe(`${ONERI_BASE}/api/platform-sayac`),
    fetchJsonSafe(`${ONERI_BASE}/api/istatistik`),
  ]);
  const payload = {
    guncelleme: new Date().toISOString(),
    kaynak: '657-oneri',
    durum: hesaplama.status === 'fulfilled' && platform.status === 'fulfilled' ? 'ok' : 'degraded',
    hesaplama: hesaplama.status === 'fulfilled' ? hesaplama.value : null,
    platform: platform.status === 'fulfilled' ? platform.value : null,
    istatistik: istatistik.status === 'fulfilled' ? istatistik.value : null,
    hatalar: {
      ...(hesaplama.status === 'rejected' ? { hesaplama: hesaplama.reason?.message || 'hata' } : {}),
      ...(platform.status === 'rejected' ? { platform: platform.reason?.message || 'hata' } : {}),
      ...(istatistik.status === 'rejected' ? { istatistik: istatistik.reason?.message || 'hata' } : {}),
    },
  };
  const raw = Buffer.from(JSON.stringify(payload));
  const gz = raw.length >= 1024 ? await gzip(raw, { level: 5 }) : null;
  sayacCache = { at: now, raw, gz, ok: payload.durum === 'ok', error: Object.keys(payload.hatalar).length ? payload.hatalar : null, json: payload };
  return sayacCache;
}

function sendJson(req, res, status, raw, gz, maxAge = 60, extraHeaders = {}) {
  const wantsGz = gz && /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));
  const body = wantsGz ? gz : raw;
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': maxAge > 0 ? `public, max-age=${maxAge}, stale-while-revalidate=${maxAge * 2}` : 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    'Vary': 'Accept-Encoding',
    ...(wantsGz ? { 'Content-Encoding': 'gzip' } : {}),
    'Content-Length': String(body.length),
    ...extraHeaders,
  };
  res.writeHead(status, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
}

function sendJsonObj(req, res, status, obj, maxAge = 0) {
  const raw = Buffer.from(JSON.stringify(obj));
  sendJson(req, res, status, raw, null, maxAge);
}

function ageSecFromIso(iso) {
  const ms = Date.parse(String(iso || ''));
  if (!Number.isFinite(ms)) return null;
  return Math.max(0, Math.round((Date.now() - ms) / 1000));
}

function evaluateComponent(name, updatedIso, staleSec, itemCount, jobMeta, extra = {}) {
  const ageSec = ageSecFromIso(updatedIso);
  let durum = 'ok';
  if (!updatedIso || ageSec === null) durum = 'error';
  else if (itemCount === 0) durum = 'error';
  else if (ageSec > staleSec * 2) durum = 'error';
  else if (ageSec > staleSec) durum = 'stale';
  else if (jobMeta?.status === 'error') durum = 'degraded';
  return {
    ad: name,
    durum,
    guncelleme: updatedIso || null,
    yasSn: ageSec,
    esikSn: staleSec,
    adet: itemCount,
    ...(jobMeta ? { sonCalisma: jobMeta } : {}),
    ...extra,
  };
}

async function readJobStatuses() {
  try {
    const e = await readCachedFile(STATUS_FILE, { parseJson: true, compress: false });
    return e.json || {};
  } catch {
    return {};
  }
}

async function buildHealth() {
  const jobs = await readJobStatuses();
  const bilesenler = {};

  // 1. Kurum duyurulari + X haberleri
  try {
    const e = await readCachedFile(path.join(DATA_DIR, 'haber-akisi.json'), { parseJson: true, compress: false });
    const d = e.json || {};
    const toplam = Array.isArray(d.kaynaklar) ? d.kaynaklar.length : 0;
    const basarili = Array.isArray(d.kaynaklar) ? d.kaynaklar.filter((k) => k?.basarili && !k?.hata).length : 0;
    const oran = toplam > 0 ? Math.round((basarili / toplam) * 1000) / 10 : 0;
    bilesenler.duyurular = evaluateComponent(
      'Kurum duyuruları',
      d.kontrolTarihi,
      STALE_THRESHOLDS.haberler,
      Array.isArray(d.haberler) ? d.haberler.length : 0,
      jobs.haberler,
      { kaynakBasarili: basarili, kaynakToplam: toplam, basariYuzde: oran },
    );
    bilesenler.xHaberleri = evaluateComponent(
      'X haberleri',
      d.xKontrolTarihi || d.kontrolTarihi,
      STALE_THRESHOLDS.haberler,
      Array.isArray(d.xHaberleri) ? d.xHaberleri.length : 0,
      jobs.haberler,
    );
  } catch (err) {
    bilesenler.duyurular = { ad: 'Kurum duyuruları', durum: 'error', hata: err.message };
    bilesenler.xHaberleri = { ad: 'X haberleri', durum: 'error', hata: err.message };
  }

  // 2. X feed (kickhex-657-x-feed.timer)
  try {
    const e = await readCachedFile(X_FEED_FILE, { parseJson: true, compress: false });
    const d = e.json || {};
    const handles = d.handles && typeof d.handles === 'object' ? Object.keys(d.handles) : [];
    const totalIds = handles.reduce((s, h) => s + (Array.isArray(d.handles[h]) ? d.handles[h].length : 0), 0);
    bilesenler.xFeed = evaluateComponent(
      'X gönderi kaynağı',
      d.updatedAt || d.guncelleme,
      STALE_THRESHOLDS.x,
      handles.length,
      null,
      { gonderiIdAdet: totalIds },
    );
  } catch (err) {
    bilesenler.xFeed = { ad: 'X gönderi kaynağı', durum: 'error', hata: err.message };
  }

  // 3. Depremler
  try {
    const e = await readCachedFile(path.join(DATA_DIR, 'son-depremler.json'), { parseJson: true, compress: false });
    const d = e.json || {};
    const afadAdet = Array.isArray(d.afad) ? d.afad.length : 0;
    const kandilliAdet = Array.isArray(d.kandilli) ? d.kandilli.length : 0;
    bilesenler.deprem = evaluateComponent(
      'Depremler',
      d.guncelleme,
      STALE_THRESHOLDS.deprem,
      afadAdet + kandilliAdet,
      jobs.deprem,
      { afad: afadAdet, kandilli: kandilliAdet },
    );
  } catch (err) {
    bilesenler.deprem = { ad: 'Depremler', durum: 'error', hata: err.message };
  }

  // 4. Doviz ve altin (+ piyasa / akaryakit)
  try {
    const e = await readCachedFile(path.join(DATA_DIR, 'gundem.json'), { parseJson: true, compress: false });
    const d = e.json || {};
    const kalem = Array.isArray(d.piyasa?.kalemler) ? d.piyasa.kalemler.length : 0;
    const poIl = d.akaryakitPo?.iller ? Object.keys(d.akaryakitPo.iller).length : 0;
    bilesenler.piyasa = evaluateComponent(
      'Döviz ve altın',
      d.piyasa?.guncelleme || d.doviz?.guncelleme,
      STALE_THRESHOLDS.piyasa,
      kalem,
      jobs.piyasa,
      { tcmbTarih: d.doviz?.tarih || null, petrolOfisiIl: poIl },
    );
  } catch (err) {
    bilesenler.piyasa = { ad: 'Döviz ve altın', durum: 'error', hata: err.message };
  }

  // 5. Hava durumu
  try {
    const e = await readCachedFile(path.join(DATA_DIR, 'hava-durumu-81.json'), { parseJson: true, compress: false });
    const d = e.json || {};
    bilesenler.hava = evaluateComponent(
      'Hava durumu',
      d.guncelleme,
      STALE_THRESHOLDS.hava,
      Array.isArray(d.iller) ? d.iller.length : 0,
      jobs.hava,
    );
  } catch (err) {
    bilesenler.hava = { ad: 'Hava durumu', durum: 'error', hata: err.message };
  }

  // 6. Namaz vakitleri
  try {
    const e = await readCachedFile(path.join(DATA_DIR, 'namaz-vakitleri.json'), { parseJson: true, compress: false });
    const d = e.json || {};
    const ilAdet = d.vakitler ? Object.keys(d.vakitler).length : 0;
    bilesenler.namaz = evaluateComponent(
      'Namaz vakitleri',
      d.guncelleme,
      STALE_THRESHOLDS.namaz,
      ilAdet,
      jobs.namaz,
    );
  } catch (err) {
    bilesenler.namaz = { ad: 'Namaz vakitleri', durum: 'error', hata: err.message };
  }

  // 7. Sayaclar (657-oneri) + UDF transfer
  const [sayac, udf] = await Promise.all([
    getSayaclarSummary().catch((e) => ({ ok: false, error: e.message, json: null })),
    fetchStatusSafe(`${UDF_BASE}/health`),
  ]);
  const sayacAdet = sayac.json?.hesaplama?.sayaclar ? Object.keys(sayac.json.hesaplama.sayaclar).length : 0;
  bilesenler.sayaclar = {
    ad: 'Sayaçlar (657-oneri)',
    durum: sayac.ok && sayacAdet > 0 ? 'ok' : 'error',
    adet: sayacAdet,
    toplamIslem: sayac.json?.hesaplama?.toplam ?? null,
    ...(sayac.error ? { hata: sayac.error } : {}),
  };
  bilesenler.udfTransfer = {
    ad: 'UDF Transfer',
    durum: udf.ok ? 'ok' : 'error',
    ...(udf.status ? { http: udf.status } : {}),
    ...(udf.error ? { hata: udf.error } : {}),
  };

  const durumlar = Object.values(bilesenler).map((b) => b.durum);
  const genelDurum = durumlar.every((x) => x === 'ok')
    ? 'ok'
    : durumlar.some((x) => x === 'error')
      ? 'degraded'
      : 'stale';

  return {
    servis: '657-veri-merkezi',
    durum: genelDurum,
    zaman: new Date().toISOString(),
    bellekMB: Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10,
    calismaSuresiSn: Math.round(process.uptime()),
    bilesenler,
  };
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderDashboard(h) {
  const rows = Object.entries(h.bilesenler).map(([k, v]) => {
    const badge = v.durum === 'ok' ? 'bg-ok' : v.durum === 'stale' ? 'bg-stale' : 'bg-err';
    const yas = v.yasSn == null ? '—' : v.yasSn < 60 ? `${v.yasSn} sn` : v.yasSn < 3600 ? `${Math.round(v.yasSn / 60)} dk` : `${(v.yasSn / 3600).toFixed(1)} sa`;
    const link = {
      duyurular: 'duyuru-ozeti.json',
      xHaberleri: 'x-haberleri.json',
      xFeed: 'x-feed.json',
      deprem: 'deprem.json',
      piyasa: 'piyasa.json',
      hava: 'hava.json',
      namaz: 'namaz.json',
      sayaclar: 'sayaclar.json',
    }[k];
    return `<tr>
      <td>${link ? `<a href="./${link}">${escapeHtml(v.ad)}</a>` : escapeHtml(v.ad)}</td>
      <td><span class="badge ${badge}">${escapeHtml(v.durum)}</span></td>
      <td class="num">${v.adet ?? '—'}</td>
      <td class="num">${escapeHtml(yas)}</td>
      <td>${escapeHtml(v.guncelleme || '—')}</td>
    </tr>`;
  }).join('');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>657 Veri Merkezi</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:920px;margin:24px auto;padding:0 16px;color:#0f172a;background:#f8fafc}
    h1{font-size:1.35rem;margin:0 0 4px} .sub{color:#475569;font-size:.9rem;margin-bottom:16px}
    table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden}
    th,td{padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.9rem}
    th{background:#f1f5f9;font-weight:600} .num{text-align:right;font-variant-numeric:tabular-nums}
    .badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.78rem;font-weight:700;text-transform:uppercase}
    .bg-ok{background:#dcfce7;color:#166534}.bg-stale{background:#fef3c7;color:#92400e}.bg-err{background:#fee2e2;color:#991b1b}
    a{color:#0f4c81;text-decoration:none}a:hover{text-decoration:underline}
  </style></head><body>
  <h1>657 Veri Merkezi</h1>
  <p class="sub">Durum: <strong>${escapeHtml(h.durum)}</strong> · ${escapeHtml(h.zaman)} · Bellek: ${h.bellekMB} MB · <a href="./health">JSON Sağlık</a></p>
  <table><thead><tr><th>Bileşen</th><th>Durum</th><th class="num">Adet</th><th class="num">Yaş</th><th>Son Güncelleme</th></tr></thead><tbody>${rows}</tbody></table>
  </body></html>`;
}

const FILE_ROUTES = {
  '/duyuru-ozeti.json': { file: 'duyuru-ozeti.json', maxAge: 60 },
  '/haber-akisi.json': { file: 'haber-akisi.json', maxAge: 60 },
  '/haberler.json': { file: 'haberler.json', maxAge: 120 },
  '/personel-kaynaklari.json': { file: 'personel-kaynaklari.json', maxAge: 120 },
  '/deprem.json': { file: 'son-depremler.json', maxAge: 30 },
  '/gundem.json': { file: 'gundem.json', maxAge: 60 },
  '/hava.json': { file: 'hava-durumu-81.json', maxAge: 300 },
  '/namaz.json': { file: 'namaz-vakitleri.json', maxAge: 1800 },
};

async function readJsonBody(req, maxBytes = 4096) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw Object.assign(new Error('İstek gövdesi çok büyük.'), { status: 413 });
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error('Geçersiz JSON gövdesi.'), { status: 400 });
  }
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'public, max-age=86400',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'POST') {
    try {
      if (p === '/push/abone') {
        const body = await readJsonBody(req);
        const result = await upsertSubscription(body);
        sendJsonObj(req, res, result.yeni ? 201 : 200, { ok: true, ...result }, 0);
        return;
      }
      if (p === '/push/cik') {
        const body = await readJsonBody(req);
        const result = await removeSubscription(body?.endpoint);
        sendJsonObj(req, res, 200, { ok: true, ...result }, 0);
        return;
      }
      sendJsonObj(req, res, 404, { error: 'Bulunamadı.' }, 0);
      return;
    } catch (err) {
      const code = Number(err?.status) || 400;
      sendJsonObj(req, res, code, { ok: false, error: err?.message || 'İşlem başarısız.' }, 0);
      return;
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJsonObj(req, res, 405, { error: 'Yalnız GET/POST/HEAD desteklenir.' });
    return;
  }

  try {
    if (p === '/push/public-key' || p === '/push/durum') {
      const st = await getPushPublicStatus();
      sendJsonObj(req, res, 200, st, p === '/push/public-key' ? 300 : 0);
      return;
    }

    if (p === '/health' || p === '/saglik') {
      const h = await buildHealth();
      sendJsonObj(req, res, 200, h, 0);
      return;
    }

    if (p === '/') {
      const h = await buildHealth();
      const html = Buffer.from(renderDashboard(h), 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Length': String(html.length),
      });
      if (req.method === 'HEAD') res.end();
      else res.end(html);
      return;
    }

    if (p === '/x-feed.json') {
      const e = await readCachedFile(X_FEED_FILE);
      sendJson(req, res, 200, e.raw, e.gz, 60);
      return;
    }

    if (p === '/x-haberleri.json') {
      const e = await readCachedFile(path.join(DATA_DIR, 'haber-akisi.json'), { parseJson: true, compress: false });
      const d = e.json || {};
      const xKurum = Array.isArray(d.haberler)
        ? d.haberler.filter((h) => /^X\s*·/i.test(String(h?.source || ''))).slice(0, 60)
        : [];
      const payload = {
        kontrolTarihi: d.kontrolTarihi || null,
        xHaberleri: Array.isArray(d.xHaberleri) ? d.xHaberleri : [],
        xKurum,
      };
      const raw = Buffer.from(JSON.stringify(payload));
      const gz = raw.length >= 1024 ? await gzip(raw, { level: 5 }) : null;
      sendJson(req, res, 200, raw, gz, 60);
      return;
    }

    if (p === '/piyasa.json') {
      const e = await readCachedFile(path.join(DATA_DIR, 'gundem.json'), { parseJson: true, compress: false });
      const d = e.json || {};
      const payload = {
        guncelleme: d.piyasa?.guncelleme || d.doviz?.guncelleme || null,
        doviz: d.doviz || null,
        piyasa: d.piyasa || null,
        akaryakitPo: d.akaryakitPo || null,
      };
      const raw = Buffer.from(JSON.stringify(payload));
      const gz = raw.length >= 1024 ? await gzip(raw, { level: 5 }) : null;
      sendJson(req, res, 200, raw, gz, 60);
      return;
    }

    if (p === '/api/deprem') {
      const kaynak = (url.searchParams.get('kaynak') || 'afad').toLowerCase();
      if (kaynak !== 'afad' && kaynak !== 'kandilli') {
        sendJsonObj(req, res, 400, { error: 'Geçersiz kaynak.' });
        return;
      }
      const saat = Number(url.searchParams.get('saat') || '24');
      if (![24, 72, 168].includes(saat)) {
        sendJsonObj(req, res, 400, { error: 'Saat 24, 72 veya 168 olmalıdır.' });
        return;
      }
      const e = await readCachedFile(path.join(DATA_DIR, 'son-depremler.json'), { parseJson: true, compress: false });
      const d = e.json || {};
      const afad = Array.isArray(d.afad) ? d.afad : [];
      const kandilli = Array.isArray(d.kandilli) ? d.kandilli : [];
      const secili = kaynak === 'kandilli'
        ? (kandilli.length ? { ad: 'Kandilli', liste: kandilli } : { ad: 'AFAD', liste: afad })
        : (afad.length ? { ad: 'AFAD', liste: afad } : { ad: 'Kandilli', liste: kandilli });
      const payload = {
        kaynak: secili.ad,
        saat,
        guncelleme: d.guncelleme || new Date().toISOString(),
        kayitlar: secili.liste,
      };
      const raw = Buffer.from(JSON.stringify(payload));
      const gz = raw.length >= 1024 ? await gzip(raw, { level: 5 }) : null;
      sendJson(req, res, 200, raw, gz, 30);
      return;
    }

    if (p === '/sayaclar.json') {
      const s = await getSayaclarSummary();
      sendJson(req, res, s.ok ? 200 : 502, s.raw, s.gz, 15);
      return;
    }

    const fr = FILE_ROUTES[p];
    if (fr) {
      const e = await readCachedFile(path.join(DATA_DIR, fr.file));
      sendJson(req, res, 200, e.raw, e.gz, fr.maxAge);
      return;
    }

    sendJsonObj(req, res, 404, { error: 'Bulunamadı.' });
  } catch (err) {
    if (err?.code === 'ENOENT') {
      sendJsonObj(req, res, 404, { error: 'Veri henüz oluşturulmadı.' });
    } else {
      console.error(`[657-veri-merkezi] ${p}:`, err);
      sendJsonObj(req, res, 500, { error: 'Veri okunamadı.' });
    }
  }
}

export function createServer() {
  return http.createServer((req, res) => {
    void handleRequest(req, res);
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const srv = createServer();
  srv.listen(PORT, HOST, () => {
    console.log(`657-veri-merkezi listening on http://${HOST}:${PORT} (data=${DATA_DIR})`);
  });
}
