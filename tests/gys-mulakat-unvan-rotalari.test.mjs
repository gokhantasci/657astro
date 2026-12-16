import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import worker from '../cloudflare/alt-alan-hizlandir.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const mulakatData = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'mulakat.json'), 'utf8'));

const UNVAN_IDS = [
  'yazi-isleri-muduru',
  'zabit-katibi',
  'memur-merkez',
  'mubasir',
  'adli-destek-muduru',
  'adli-destek-mudur-yardimcisi',
  'idari-isler-muduru',
  'sube-muduru-merkez',
  'sef-merkez',
  'bilgi-islem-muduru-tasra',
  'sef-bilgi-islem-tasra',
  'infaz-koruma-memuru',
];

test('fnd_803960bb: Cloudflare Worker alt-alan-hizlandir routes all 12 /mulakat/<unvan>/ paths to /gys-app/mulakat/<unvan>/ and 301s no-slash', async () => {
  const seenUrls = [];
  const origFetch = globalThis.fetch;
  const origCaches = globalThis.caches;
  globalThis.caches = {
    default: {
      match: async () => undefined,
      put: async () => {},
    },
  };
  globalThis.fetch = async (input) => {
    const u = typeof input === 'string' ? input : input.url;
    seenUrls.push(u);
    return new Response('<html><h1>OK</h1></html>', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
  };
  try {
    for (const id of UNVAN_IDS) {
      // With trailing slash -> proxied to 657.com.tr/gys-app/mulakat/<id>/
      const res = await worker.fetch(new Request(`https://gys.657.com.tr/mulakat/${id}/`), {}, { waitUntil: () => {} });
      assert.equal(res.status, 200, `/mulakat/${id}/ 200 dönmeli`);
      assert.equal(seenUrls.at(-1), `https://657.com.tr/gys-app/mulakat/${id}/`);

      // Without trailing slash -> 301 redirect to /mulakat/<id>/
      const redir = await worker.fetch(new Request(`https://gys.657.com.tr/mulakat/${id}`), {}, { waitUntil: () => {} });
      assert.equal(redir.status, 301, `/mulakat/${id} 301 dönmeli`);
      assert.equal(redir.headers.get('location'), `https://gys.657.com.tr/mulakat/${id}/`);
    }
  } finally {
    globalThis.fetch = origFetch;
    globalThis.caches = origCaches;
  }
});

test('fnd_803960bb: mubasir short questions match official Yönetmelik m.105/4-b,d and BAM m.8/13', () => {
  const m1 = mulakatData.find((x) => x.slug === 'mubasirin-gorevleri-nelerdir');
  assert.ok(m1);
  assert.match(m1.cevap, /m\.105\/4/);
  assert.match(m1.cevap, /Adliye bilgilendirme sistemi olmayan yerlerde/);
  assert.match(m1.cevap, /Duruşmanın kapalı yapılmasına dair karar alındığında salonu boşaltmak/);
  assert.match(m1.kaynak || '', /MevzuatNo=23615/);
  assert.ok(Array.isArray(m1.kisa) && m1.kisa.length >= 2);
  assert.ok(m1.kisa.some((k) => /günlük duruşma listesini/i.test(k)));
  assert.ok(m1.kisa.some((k) => /salonu boşaltmak/i.test(k)));

  const m2 = mulakatData.find((x) => x.slug === 'mubasirin-gorevlerinden-uc-adet-sayiniz');
  assert.ok(m2 && /m\.105\/4-b, d/.test(m2.cevap));

  const bam = mulakatData.find((x) => x.slug === 'bam-mubasirinin-gorevleri');
  assert.ok(bam && /m\.8\/13/.test(bam.kaynak || ''));
});
