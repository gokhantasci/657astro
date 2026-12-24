import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { dispatchNewNewsPushes } from './push.mjs';

const APP_DIR = path.resolve(process.env.VERI_APP_DIR || '/opt/657-veri-merkezi');
const DATA_DIR = path.resolve(process.env.VERI_DATA_DIR || '/var/lib/657-veri-merkezi/data');
const STATUS_FILE = path.resolve(process.env.VERI_STATUS_FILE || '/var/lib/657-veri-merkezi/_durum.json');
const WORK_ROOT = path.resolve(process.env.VERI_WORK_ROOT || '/tmp/657-veri-work');
const NODE_BIN = process.env.VERI_NODE_BIN || process.execPath;
const X_FEED_URL = process.env.X_HABER_FEED_URL || 'http://127.0.0.1:4351/x-feed.json';

const job = process.argv.find((a) => a.startsWith('--job='))?.slice(6) || process.argv[2] || '';

const JOBS = {
  deprem: {
    script: 'scripts/deprem-guncelle.mjs',
    args: [],
    inputs: ['son-depremler.json'],
    outputs: ['son-depremler.json'],
    timeoutMs: 45_000,
    validate(d, name) {
      if (name !== 'son-depremler.json') return;
      if (!Array.isArray(d.afad) && !Array.isArray(d.kandilli)) throw new Error('Deprem şeması bozuk');
      if (!(d.afad?.length || 0) && !(d.kandilli?.length || 0)) throw new Error('Deprem kaydı boş');
      return (d.afad?.length || 0) + (d.kandilli?.length || 0);
    },
  },
  piyasa: {
    script: 'scripts/gundem-guncelle.mjs',
    args: [],
    inputs: ['gundem.json'],
    outputs: ['gundem.json'],
    timeoutMs: 60_000,
    validate(d) {
      const k = d.piyasa?.kalemler;
      if (!Array.isArray(k) || k.length < 3) throw new Error('Piyasa kalemleri eksik');
      return k.length;
    },
  },
  hava: {
    script: 'scripts/namaz-hava-guncelle.mjs',
    args: ['--sadece-hava'],
    inputs: ['turkiye-iller.json', 'hava-durumu-81.json'],
    outputs: ['hava-durumu-81.json'],
    timeoutMs: 60_000,
    validate(d) {
      if (!Array.isArray(d.iller) || d.iller.length < 75) throw new Error(`Hava il sayısı yetersiz: ${d.iller?.length}`);
      return d.iller.length;
    },
  },
  namaz: {
    script: 'scripts/namaz-hava-guncelle.mjs',
    args: ['--sadece-namaz'],
    inputs: ['turkiye-iller.json', 'namaz-vakitleri.json'],
    outputs: ['namaz-vakitleri.json'],
    timeoutMs: 120_000,
    validate(d) {
      const n = d.vakitler && typeof d.vakitler === 'object' ? Object.keys(d.vakitler).length : 0;
      if (n < 75) throw new Error(`Namaz il sayısı yetersiz: ${n}`);
      return n;
    },
  },
  x: {
    script: 'scripts/x-sadece.mjs',
    args: [],
    inputs: ['haberler.json', 'haber-akisi.json', 'x-kaynaklari.json'],
    outputs: ['haberler.json', 'haber-akisi.json'],
    timeoutMs: 180_000,
    env: { X_HABER_FEED_URL: X_FEED_URL },
    validate(d, name, prev) {
      if (name === 'haber-akisi.json') {
        const prevX = Array.isArray(prev?.xHaberleri) ? prev.xHaberleri : [];
        if (prevX.length > 0 && (!Array.isArray(d.xHaberleri) || d.xHaberleri.length === 0)) {
          throw new Error('xHaberleri alanı boşaldı; önceki dosya korunuyor');
        }
        return Array.isArray(d.xHaberleri) ? d.xHaberleri.length : 0;
      }
      if (name === 'haberler.json') {
        if (!Array.isArray(d) || !d.length) throw new Error('haberler.json boş');
        return d.length;
      }
      return undefined;
    },
  },
  haberler: {
    script: 'scripts/haberler.mjs',
    args: [],
    inputs: ['haberler.json', 'haber-akisi.json', 'duyuru-ozeti.json', 'personel-kaynaklari.json', 'x-kaynaklari.json'],
    outputs: ['haberler.json', 'haber-akisi.json', 'duyuru-ozeti.json', 'personel-kaynaklari.json'],
    timeoutMs: 600_000,
    env: { X_HABER_FEED_URL: X_FEED_URL },
    validate(d, name, prev) {
      if (name === 'haber-akisi.json') {
        if (!Array.isArray(d.haberler) || !d.haberler.length) throw new Error('haber-akisi haberler boş');
        if (!Array.isArray(d.kaynaklar) || !d.kaynaklar.length) throw new Error('haber-akisi kaynaklar boş');
        const okCount = d.kaynaklar.filter((k) => k?.basarili && !k?.hata).length;
        if (okCount * 100 < d.kaynaklar.length * 80) {
          throw new Error(`Kaynak başarı oranı çok düşük: ${okCount}/${d.kaynaklar.length}`);
        }
        // K-1223/K-1234 koruması: önceki xHaberleri varken yeni çıktıda kaybolmasın.
        const prevX = Array.isArray(prev?.xHaberleri) ? prev.xHaberleri : [];
        if (prevX.length > 0 && (!Array.isArray(d.xHaberleri) || d.xHaberleri.length === 0)) {
          throw new Error('xHaberleri alanı boşaldı; önceki dosya korunuyor');
        }
        return d.haberler.length;
      }
      if (name === 'duyuru-ozeti.json') {
        if (!Array.isArray(d.haberler) || d.haberler.length < 5) throw new Error('duyuru-ozeti yetersiz');
        return d.haberler.length;
      }
      if (name === 'haberler.json') {
        if (!Array.isArray(d) || !d.length) throw new Error('haberler.json boş');
        return d.length;
      }
      return undefined;
    },
  },
};

const cfg = JOBS[job];
if (!cfg) {
  console.error(`Geçersiz görev: ${job}. Geçerli: ${Object.keys(JOBS).join(', ')}`);
  process.exit(2);
}

// Yığın izinin sonu yerine asıl hata satırı günlüğe düşsün.
function hataOzeti(metin) {
  const satirlar = metin.trim().split('\n');
  return (satirlar.findLast((s) => /^\s*(?:\w*Error|Hata)\b.*:/.test(s)) || satirlar.slice(-3).join(' ')).trim().slice(0, 300);
}

async function exists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

async function writeAtomic(target, buf) {
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, buf);
  await fs.rename(tmp, target);
}

async function updateStatus(patch) {
  await fs.mkdir(path.dirname(STATUS_FILE), { recursive: true });
  let cur = {};
  try { cur = JSON.parse(await fs.readFile(STATUS_FILE, 'utf8')); } catch {}
  cur[job] = { ...(cur[job] || {}), ...patch };
  await writeAtomic(STATUS_FILE, Buffer.from(JSON.stringify(cur, null, 2) + '\n'));
}

function runScript(cwd, scriptPath, args, extraEnv, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(NODE_BIN, [scriptPath, ...args], {
      cwd,
      env: { ...process.env, TZ: 'Europe/Istanbul', ...extraEnv },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    let err = '';
    child.stdout.on('data', (c) => { out += c.toString(); if (out.length > 8000) out = out.slice(-8000); });
    child.stderr.on('data', (c) => { err += c.toString(); if (err.length > 8000) err = err.slice(-8000); });
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      setTimeout(() => child.kill('SIGKILL'), 3000).unref();
      reject(new Error(`Zaman aşımı (${timeoutMs} ms)`));
    }, timeoutMs);
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ out, err });
      else reject(new Error(`Çıkış ${code}: ${hataOzeti(err || out)}`));
    });
  });
}

const started = Date.now();
const runDir = path.join(WORK_ROOT, `${job}-${process.pid}-${started}`);

try {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(path.join(runDir, 'src', 'data'), { recursive: true });
  // Copy scripts and src/lib into runDir so scripts using `import.meta.url` write to runDir/src/data (writable),
  // never to the read-only /opt/657-veri-merkezi tree.
  await fs.cp(path.join(APP_DIR, 'scripts'), path.join(runDir, 'scripts'), { recursive: true });
  await fs.cp(path.join(APP_DIR, 'src', 'lib'), path.join(runDir, 'src', 'lib'), { recursive: true });
  await fs.symlink(path.join(APP_DIR, 'node_modules'), path.join(runDir, 'node_modules'));

  const prevMap = new Map();
  for (const name of cfg.inputs) {
    const src = path.join(DATA_DIR, name);
    const dst = path.join(runDir, 'src', 'data', name);
    if (await exists(src)) {
      const buf = await fs.readFile(src);
      await fs.writeFile(dst, buf);
      try { prevMap.set(name, JSON.parse(buf.toString('utf8'))); } catch {}
    } else {
      const seed = path.join(APP_DIR, 'src', 'data', name);
      if (await exists(seed)) {
        const buf = await fs.readFile(seed);
        await fs.writeFile(dst, buf);
        try { prevMap.set(name, JSON.parse(buf.toString('utf8'))); } catch {}
      }
    }
  }

  const { out } = await runScript(runDir, path.join(runDir, cfg.script), cfg.args, cfg.env || {}, cfg.timeoutMs);

  let items = null;
  const staged = [];
  for (const name of cfg.outputs) {
    const p = path.join(runDir, 'src', 'data', name);
    if (!(await exists(p))) throw new Error(`Çıktı üretilmedi: ${name}`);
    const buf = await fs.readFile(p);
    const parsed = JSON.parse(buf.toString('utf8'));
    const count = cfg.validate(parsed, name, prevMap.get(name));
    if (typeof count === 'number') items = count;
    staged.push({ name, buf });
  }

  for (const { name, buf } of staged) {
    await writeAtomic(path.join(DATA_DIR, name), buf);
  }

  let pushInfo = '';
  if (job === 'haberler') {
    try {
      const nextAkis = JSON.parse(staged.find((x) => x.name === 'haber-akisi.json').buf.toString('utf8'));
      const pRes = await dispatchNewNewsPushes(prevMap.get('haber-akisi.json'), nextAkis);
      pushInfo = ` push=${pRes.gonderilen}/${pRes.yeniDuyuru}${pRes.bekleyen ? ` bekleyen=${pRes.bekleyen}` : ''}${pRes.seeded ? '(seed)' : ''}`;
    } catch (pe) {
      pushInfo = ` pushErr=${String(pe?.message || pe).slice(0, 80)}`;
    }
  }

  const durationMs = Date.now() - started;
  await updateStatus({
    status: 'ok',
    at: new Date().toISOString(),
    durationMs,
    items,
    error: null,
  });
  console.log(`[veri-merkezi:${job}] OK (${durationMs} ms, items=${items}${pushInfo}) ${out.trim().split('\n').pop() || ''}`);
} catch (err) {
  const durationMs = Date.now() - started;
  await updateStatus({
    status: 'error',
    at: new Date().toISOString(),
    durationMs,
    error: String(err?.message || err).slice(0, 400),
  });
  console.error(`[veri-merkezi:${job}] ERR (${durationMs} ms): ${err?.message || err}`);
  process.exitCode = 1;
} finally {
  await fs.rm(runDir, { recursive: true, force: true }).catch(() => {});
}
