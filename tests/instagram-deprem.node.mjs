import { test } from 'node:test';
import assert from 'node:assert/strict';
import { depremVerisi } from '../scripts/instagram-deprem-veri.mjs';
import { depremHikayesi } from '../scripts/instagram-gorsel.mjs';
const simdi = new Date('2026-12-24T05:00:10Z');
const k = (id, saatOnce, buyukluk, il, yer = `Merkez (${il})`) => ({ id, tarih: new Date(simdi - saatOnce * 36e5).toISOString(), buyukluk, derinlik: 7.2, il, yer });
const veri = () => ({ kaynak: 'AFAD', guncelleme: '2026-12-24T04:59:00Z', kayitlar: [
  k('a', 1, 2.1, 'Van'), k('a', 1, 2.1, 'Van'), k('b', 2, 3.4, 'VAN'), k('c', 3, 1.9, 'İzmir'), k('d', 5, 4, '', 'Ege Denizi, Midilli Adası (Lesvos) - [43.64 km] Dikili (İzmir)'),
  k('e', 25, 6, 'Bolu'), k('f', 4, 1, 'Muğla'), k('g', 4, 1, 'Bolu'), k('h', 4, 1, 'Ankara'), k('i', 4, 1, 'Şırnak') ] });
test('24 saat dışı ve yinelenen kayıt sayılmaz; iller birleşir ve beşte kalır', async () => {
  const v = depremVerisi(veri(), simdi);
  assert.equal(v.toplam, 8); assert.equal(v.ucUstu, 2);
  assert.deepEqual([v.enBuyuk.buyukluk, v.enBuyuk.yer, v.enBuyuk.zaman], [4, 'Ege Denizi, Midilli Adası', '24 Aralık, saat 03.00']);
  assert.deepEqual(v.iller.map((i) => i.ad + i.adet), ['Van2', 'Ankara1', 'Bolu1', 'İzmir1', 'Muğla1']);
  const g = await depremHikayesi(v); assert.ok(g.length > 50000 && g[0] === 0xff);
});
test('eski, boş veya yanlış kaynaklı veri paylaşılmaz', () => {
  assert.throws(() => depremVerisi({ ...veri(), guncelleme: '2026-12-24T03:00:00Z' }, simdi), /güncel değil/);
  assert.throws(() => depremVerisi({ ...veri(), kaynak: 'Kandilli' }, simdi), /güncel değil/);
  assert.throws(() => depremVerisi({ ...veri(), kayitlar: [] }, simdi), /boş/);
  assert.throws(() => depremVerisi({}, simdi));
});
