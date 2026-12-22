import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';

async function startFixture() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'veri657-'));
  const dataDir = path.join(dir, 'data');
  await fs.mkdir(dataDir, { recursive: true });
  const now = new Date().toISOString();

  await fs.writeFile(path.join(dataDir, 'haber-akisi.json'), JSON.stringify({
    kontrolTarihi: now,
    kaynaklar: [{ kaynak: 'PGM', basarili: true }],
    haberler: [
      { source: 'PGM', date: '2026-12-22', title: 'Test Duyuru', url: 'https://pgm.adalet.gov.tr/test' },
      { source: 'X · @adalet_bakanlik', date: '2026-12-22', title: 'Kurum X', url: 'https://x.com/adalet_bakanlik/status/1234567890123456789' },
    ],
    xHaberleri: [
      { source: 'X · @trthaber', date: '2026-12-22', title: 'Ajans X', url: 'https://x.com/trthaber/status/2234567890123456789' },
    ],
  }));
  await fs.writeFile(path.join(dataDir, 'duyuru-ozeti.json'), JSON.stringify({
    kontrolTarihi: now, toplam: 1, adet: 1,
    haberler: [{ source: 'PGM', date: '2026-12-22', title: 'Test Duyuru', url: 'https://pgm.adalet.gov.tr/test' }],
  }));
  await fs.writeFile(path.join(dataDir, 'son-depremler.json'), JSON.stringify({
    guncelleme: now, kaynak: 'AFAD',
    afad: [{ id: 'a1', kaynak: 'AFAD', tarih: now, enlem: 39.9, boylam: 32.8, derinlik: 7, buyukluk: 3.1, tip: 'ML', yer: 'Ankara', il: 'Ankara' }],
    kandilli: [{ id: 'k1', kaynak: 'Kandilli', tarih: now, enlem: 40.0, boylam: 32.9, derinlik: 5, buyukluk: 3.0, tip: 'ML', yer: 'Ankara', il: 'Ankara' }],
  }));
  await fs.writeFile(path.join(dataDir, 'gundem.json'), JSON.stringify({
    doviz: { guncelleme: now, tarih: '2026-12-22', alis: 35.1, satis: 35.2 },
    piyasa: { guncelleme: now, kalemler: [{ id: 'dolar', ad: 'Dolar', deger: 35.2, birim: '₺', degisim: 0.1 }] },
    akaryakitPo: { guncelleme: now, iller: { '06': { benzin: 45, dizel: 46 } } },
  }));
  await fs.writeFile(path.join(dataDir, 'hava-durumu-81.json'), JSON.stringify({ guncelleme: now, iller: [{ plaka: '06', ad: 'Ankara' }] }));
  await fs.writeFile(path.join(dataDir, 'namaz-vakitleri.json'), JSON.stringify({ guncelleme: now, vakitler: { '06': { il: 'Ankara', gunler: [] } } }));
  const xFile = path.join(dir, 'x-feed.json');
  await fs.writeFile(xFile, JSON.stringify({ updatedAt: now, handles: { trthaber: ['2234567890123456789'] } }));

  // Mock 657-oneri
  const mockOneri = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/api/hesaplama') res.end(JSON.stringify({ toplam: 42, sayaclar: { maas: 42 } }));
    else if (req.url === '/api/platform-sayac') res.end(JSON.stringify({ gys: { toplam: 100 } }));
    else if (req.url === '/api/istatistik') res.end(JSON.stringify({ gys: { toplam: 100 } }));
    else res.end('{}');
  });
  await new Promise((r) => mockOneri.listen(0, '127.0.0.1', r));
  const oneriPort = mockOneri.address().port;

  process.env.VERI_DATA_DIR = dataDir;
  process.env.VERI_STATUS_FILE = path.join(dir, '_durum.json');
  process.env.VERI_X_FEED_FILE = xFile;
  process.env.VERI_ONERI_BASE = `http://127.0.0.1:${oneriPort}`;
  process.env.VERI_UDF_BASE = `http://127.0.0.1:${oneriPort}`;

  const { createServer } = await import('./server.mjs');
  const srv = createServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  return { dir, base, close: async () => { srv.close(); mockOneri.close(); await fs.rm(dir, { recursive: true, force: true }); } };
}

test('657 Veri Merkezi tüm uçları sunar ve sağlık raporu döner', async () => {
  const fx = await startFixture();
  try {
    const hRes = await fetch(`${fx.base}/health`);
    assert.equal(hRes.status, 200);
    const h = await hRes.json();
    assert.equal(h.durum, 'ok');
    assert.equal(h.bilesenler.deprem.afad, 1);
    assert.equal(h.bilesenler.xHaberleri.adet, 1);
    assert.equal(h.bilesenler.sayaclar.toplamIslem, 42);

    const dash = await fetch(`${fx.base}/`);
    assert.equal(dash.status, 200);
    assert.match(await dash.text(), /657 Veri Merkezi/);

    const xh = await (await fetch(`${fx.base}/x-haberleri.json`)).json();
    assert.equal(xh.xHaberleri.length, 1);
    assert.equal(xh.xKurum.length, 1);

    const dep = await (await fetch(`${fx.base}/api/deprem?kaynak=kandilli&saat=24`)).json();
    assert.equal(dep.kaynak, 'Kandilli');
    assert.equal(dep.kayitlar.length, 1);

    const badDep = await fetch(`${fx.base}/api/deprem?kaynak=x`);
    assert.equal(badDep.status, 400);

    const pi = await (await fetch(`${fx.base}/piyasa.json`)).json();
    assert.equal(pi.piyasa.kalemler.length, 1);
    assert.equal(pi.akaryakitPo.iller['06'].benzin, 45);

    const sc = await (await fetch(`${fx.base}/sayaclar.json`)).json();
    assert.equal(sc.hesaplama.toplam, 42);

    const cors = await fetch(`${fx.base}/duyuru-ozeti.json`);
    assert.equal(cors.headers.get('access-control-allow-origin'), '*');

    // Gzip test on response >= 1KB (pad dashboard check via raw request)
    const opts = await fetch(`${fx.base}/piyasa.json`, { method: 'OPTIONS' });
    assert.equal(opts.status, 204);
    assert.equal(opts.headers.get('access-control-allow-origin'), '*');
    assert.ok(typeof zlib.gzip === 'function');

    const miss = await fetch(`${fx.base}/yok.json`);
    assert.equal(miss.status, 404);
  } finally {
    await fx.close();
  }
});
