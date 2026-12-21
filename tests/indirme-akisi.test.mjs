import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import productWorker from '../cloudflare/urun-indirmeleri.js';
import { urunIndirmeWorkerAyari, urunIndirmeWorkerKaynagi } from '../scripts/cloudflare-indirme-worker.mjs';

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const apps = json('src/data/dosyalar.json');
const manifest = json('public/dosyalar/uygulamalar/manifest.json');
const tickets = [];
const pending = [];
const transfer = new Uint8Array([77, 90, 1, 2, 3, 4, 5, 6]);
const environment = { INDIRME_MAKBUZ_ANAHTARI: 'test-receipt-key' };
const context = { waitUntil(promise) { pending.push(promise); } };

function relayStub(t, upstream) {
  t.mock.method(globalThis, 'fetch', async (request, options) => {
    if (String(request).endsWith('/api/indirme/teslim')) {
      assert.equal(options.headers.Authorization, 'Bearer test-receipt-key');
      tickets.push(JSON.parse(options.body));
      return new Response(null, { status: 204 });
    }
    return upstream(request, options);
  });
  class FixedLengthStream {
    constructor(length) {
      let written = 0;
      const { readable, writable } = new TransformStream({
        transform(chunk, controller) {
          written += chunk.byteLength;
          if (written > length) throw Error('Too many bytes.');
          controller.enqueue(chunk);
        },
        flush() {
          if (written !== length) throw Error('Too few bytes.');
        },
      });
      Object.assign(this, { readable, writable });
    }
  }
  globalThis.FixedLengthStream = FixedLengthStream;
  t.after(() => { delete globalThis.FixedLengthStream; });
}

const packet = (body = transfer, options = {}) => new Response(body, {
  ...options,
  headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(transfer.byteLength), ...options.headers },
});

test('13 uygulama, çıplak dosya URL’si ve Başlat manifesti aynı kanonik kimlikleri kullanır', async (t) => {
  relayStub(t, (_request, options) => {
    if (options) assert.equal(options.cf.resolveOverride, 'kaynak.657.com.tr');
    return packet();
  });
  assert.equal(readFileSync('cloudflare/urun-indirmeleri.js', 'utf8'), urunIndirmeWorkerKaynagi());
  const routes = json('cloudflare/urun-indirmeleri.wrangler.json');
  assert.deepEqual(routes, urunIndirmeWorkerAyari());
  assert.equal(routes.routes.length, apps.length);
  assert.equal(apps.length, 13);
  const byId = new Map(manifest.apps.map((a) => [a.id, a]));
  for (const a of apps) {
    const asset = new URL(a.indirme);
    const oldTotal = tickets.length;
    // Ürün düğmesinin sürümlü bağlantısı ve elle girilen çıplak URL iki farklı teslim.
    for (const addr of [asset.href, asset.origin + asset.pathname]) {
      const out = await productWorker.fetch(new Request(addr), environment, context);
      assert.equal(out.headers.get('content-length'), String(transfer.byteLength));
      assert.equal(tickets.length, oldTotal + (addr === asset.href ? 0 : 1));
      assert.deepEqual(new Uint8Array(await out.arrayBuffer()), transfer);
      await Promise.all(pending.splice(0));
      assert.equal(tickets.at(-1).id, a.id);
    }
    const hub = byId.get(a.id);
    if (hub) {
      const viaLauncher = new URL(hub.url);
      assert.equal(viaLauncher.searchParams.get('kaynak'), '657-baslat');
      viaLauncher.searchParams.delete('kaynak');
      assert.equal(viaLauncher.href, asset.href);
      assert.equal(hub.sha256, a.sha256);
      const out = await productWorker.fetch(new Request(hub.url), environment, context);
      await out.arrayBuffer();
      assert.equal(tickets.length, oldTotal + 2);
    } else {
      assert.equal(manifest.hubUrl, a.indirme);
      assert.equal(manifest.hubSha256, a.sha256);
    }
  }
  assert.equal(tickets.length, 26);
  assert.equal(new Set(tickets.map((event) => event.makbuz)).size, tickets.length);
});

test('HEAD, 404, parçalı Range, eksik aktarım ve iptal sıfır, tam Range bir indirme sayılır', async (t) => {
  const url = apps.find((a) => a.id === 'barkod-657-masaustu-uygulamasi').indirme;
  let current;
  relayStub(t, () => current);
  const total = tickets.length;
  current = packet(null);
  await productWorker.fetch(new Request(url, { method: 'HEAD' }), environment, context);
  current = packet(transfer, { status: 404 });
  await (await productWorker.fetch(new Request(url), environment, context)).arrayBuffer();
  current = packet(transfer.slice(0, 2), { status: 206, headers: { 'Content-Range': 'bytes 0-1/8', 'Content-Length': '2' } });
  await (await productWorker.fetch(new Request(url, { headers: { Range: 'bytes=0-1' } }), environment, context)).arrayBuffer();
  current = packet(transfer.slice(0, 3));
  await assert.rejects((await productWorker.fetch(new Request(url), environment, context)).arrayBuffer(), /Too few bytes/);
  await Promise.all(pending.splice(0));
  let canceled = false;
  current = packet(new ReadableStream({
    start(controller) { controller.enqueue(transfer.slice(0, 3)); },
    cancel() { canceled = true; },
  }));
  const interrupted = await productWorker.fetch(new Request(url), environment, context);
  await interrupted.body.cancel('download aborted');
  await Promise.all(pending.splice(0));
  assert.equal(canceled, true);
  assert.equal(tickets.length, total);
  current = packet(transfer, { status: 206, headers: { 'Content-Range': 'bytes 0-7/8' } });
  await (await productWorker.fetch(new Request(url, { headers: { Range: 'bytes=0-' } }), environment, context)).arrayBuffer();
  await Promise.all(pending.splice(0));
  assert.equal(tickets.length, total + 1);
});
