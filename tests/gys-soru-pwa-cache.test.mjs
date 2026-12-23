import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

function baslat(origin) {
  const olaylar = new Map();
  const onbellek = new Map([[origin + '/', new Response('Ana sayfa')]]);
  let ag = new Response('Soru içeriği');
  let depolamaHatali = false;
  const cache = {
    async put({ url }, response) { onbellek.set(url, response); },
    async delete({ url }, { ignoreSearch } = {}) {
      for (const key of onbellek.keys()) {
        if (ignoreSearch ? key.split('?')[0] === url.split('?')[0] : key === url) onbellek.delete(key);
      }
    },
  };
  runInNewContext(script, {
    URL, Response,
    self: { location: new URL(origin), addEventListener: (ad, fonksiyon) => olaylar.set(ad, fonksiyon) },
    caches: {
      async open() {
        if (depolamaHatali) throw Error('Önbellek açılamadı');
        return cache;
      },
      async match(request) {
        return onbellek.get(typeof request === 'string' ? new URL(request, origin).href : request.url)?.clone();
      },
    },
    async fetch() {
      if (ag instanceof Error) throw ag;
      return ag.clone();
    },
  });
  return {
    ag: (response) => { ag = response; },
    depolamayiBoz: () => { depolamaHatali = true; },
    gezin(yol, mode = 'navigate') {
      let sonuc;
      olaylar.get('fetch')({
        request: { url: origin + yol, method: 'GET', mode },
        respondWith: (promise) => { sonuc = promise; },
      });
      assert.ok(sonuc);
      return sonuc;
    },
  };
}

for (const [origin, kok, durum] of [
  ['https://gys.657.com.tr', '/soru/', 404],
  ['https://657.com.tr', '/gys-app/soru/', 410],
]) {
  test(`${origin} üzerindeki ${durum} sonrası URL çeşitleri çevrimdışı geri gelmez`, async () => {
    const sw = baslat(origin);
    const soru = kok + 'test/';
    const komsu = kok + 'kontrol/';
    await sw.gezin(soru + '?v=1');
    await sw.gezin(soru + '?v=2');
    await sw.gezin(komsu);
    sw.ag(new Error('Bağlantı yok'));
    assert.equal(await (await sw.gezin(soru + '?v=1')).text(), 'Soru içeriği');
    sw.ag(new Response('Bulunamadı', { status: durum }));
    assert.equal((await sw.gezin(soru)).status, durum);
    sw.ag(new Error('Bağlantı yok'));
    for (const sorgu of ['?v=1', '?v=2']) {
      assert.equal(await (await sw.gezin(soru + sorgu)).text(), 'Ana sayfa');
    }
    assert.equal(await (await sw.gezin(komsu)).text(), 'Soru içeriği');
  });
}

test('Önbellek açılamasa da ağdan gelen 404 kullanıcıya iletilir', async () => {
  const sw = baslat('https://gys.657.com.tr');
  const soru = '/soru/test/';
  await sw.gezin(soru);
  sw.depolamayiBoz();
  sw.ag(new Response('Bulunamadı', { status: 404 }));
  assert.equal((await sw.gezin(soru)).status, 404);
});

test('Engellenen betiğe ana sayfa HTML\'i verilmez, sayfa açılışına verilir', async () => {
  const sw = baslat('https://657.com.tr');
  sw.ag(Error('engellendi'));
  assert.equal((await sw.gezin('/cdn-cgi/zaraz/s.js', 'no-cors')).type, 'error');
  assert.equal(await (await sw.gezin('/hic-acilmamis/')).text(), 'Ana sayfa');
});
