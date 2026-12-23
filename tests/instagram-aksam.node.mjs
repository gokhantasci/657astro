import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aksamVerisi } from '../scripts/instagram-aksam-veri.mjs';
import { aksamHikayesi } from '../scripts/instagram-gorsel.mjs';
const simdi = new Date('2026-12-24T15:00:20Z');
const veri = () => ({
  piyasa: { guncelleme: '2026-12-24T14:58:00Z', kalemler: ['bist', 'dolar', 'euro', 'altin', 'petrol', 'nasdaq', 'btc', 'sol', 'xrp'].map((id, i) => ({ id, deger: 10949.4 + i, degisim: i % 3 - 1 })) },
  akaryakitPo: { guncelleme: '2026-12-24T14:58:00Z', iller: { '06': { benzin: 1, dizel: 1, lpg: 1 }, 34: { benzin: 77.4, dizel: 89.2, lpg: 46.5 } } },
});
test('İstanbul akaryakıtı ve dokuz piyasa kalemi hazırlanır', async () => {
  const v = aksamVerisi(veri(), simdi);
  assert.deepEqual(v.yakit, [['Benzin', 77.4], ['Motorin', 89.2], ['LPG', 46.5]]);
  assert.equal(v.piyasa.length, 9); assert.equal(v.gun, '2026-12-24'); assert.equal(v.saat, '17.58');
  assert.match(aksamVerisi({ ...veri(), piyasa: { ...veri().piyasa, guncelleme: '2026-12-26T14:58:00Z' }, akaryakitPo: { ...veri().akaryakitPo, guncelleme: '2026-12-26T14:58:00Z' } }, new Date('2026-12-26T15:00:00Z')).not, /Hafta sonu/);
  const g = await aksamHikayesi(v); assert.ok(g.length > 50000 && g[0] === 0xff && g[1] === 0xd8);
});
test('eski, eksik veya sıfır veri paylaşılmaz', () => {
  const boz = (f) => { const d = veri(); f(d); return () => aksamVerisi(d, simdi); };
  assert.throws(boz(d => { d.piyasa.guncelleme = '2026-12-24T12:00:00Z'; }), /güncel değil/);
  assert.throws(boz(d => { d.akaryakitPo.guncelleme = 'yok'; }), /güncel değil/);
  assert.throws(boz(d => { delete d.akaryakitPo.iller[34]; }), /akaryakıt/);
  assert.throws(boz(d => { d.piyasa.kalemler[1].deger = 0; }), /dolar/);
  assert.throws(() => aksamVerisi({}, simdi));
});
