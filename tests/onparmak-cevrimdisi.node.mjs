import test from 'node:test';
import assert from 'node:assert/strict';
import { derlemeDosyalari, paketIndir } from '../src/lib/onparmak-cevrimdisi.ts';

function sahteDepolar() {
  const d = new Map();
  return { d, keys: async () => [...d.keys()], delete: async (a) => d.delete(a),
    open: async (a) => { if (!d.has(a)) d.set(a, new Map()); return { put: async (k, v) => d.get(a).set(k, v) }; } };
}
const kur = (bozuk) => { globalThis.fetch = async (a) => {
  if (a === bozuk) return new Response('', { status: 500 });
  if (a === '/sinav/') return new Response('<script src="/_astro/ana.A1.js"></script><link href="/_astro/s.B2.css">');
  if (a === '/_astro/ana.A1.js') return new Response('import{x}from"./alt.C3.js";const p=["_astro/tembel.D4.js"]');
  if (a === '/_astro/s.B2.css') return new Response('@font-face{src:url(/_astro/yazi.E5.woff2)}');
  return new Response('tamam');
}; };

test('betiğin ve stilin çağırdığı dosyalar bulunur, sayfadaki göreli bağlantı alınmaz', () => {
  assert.deepEqual(derlemeDosyalari('import"./a.X1.js"', '/_astro/b.js'), ['/_astro/a.X1.js']);
  assert.deepEqual(derlemeDosyalari('<a href="./a.js">', '/sinav/'), []);
});

test('eksiksiz paket eskisinin yerine geçer, zincirleme dosyalar da iner', async () => {
  kur(); const s = sahteDepolar(); s.d.set('657-onparmak-paket-1', new Map());
  const sonuc = await paketIndir(() => {}, s);
  assert.deepEqual(sonuc.hatali, []);
  assert.equal(s.d.size, 1);
  const icerik = [...s.d.values()][0];
  for (const a of ['/sinav/', '/_astro/alt.C3.js', '/_astro/tembel.D4.js', '/_astro/yazi.E5.woff2']) assert.ok(icerik.has(a), a);
});

test('bir dosya inmezse hata bildirilir ve eski paket korunur', async () => {
  kur('/_astro/alt.C3.js'); const s = sahteDepolar(); s.d.set('657-onparmak-paket-1', new Map());
  assert.deepEqual((await paketIndir(() => {}, s)).hatali, ['/_astro/alt.C3.js']);
  assert.deepEqual([...s.d.keys()], ['657-onparmak-paket-1']);
});
