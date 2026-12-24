import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('arşivdeki her metin doludur ve kelime sayısı doğrudur', async () => {
  const veri = JSON.parse(await readFile(new URL('../public/veri/klavye-metinleri.json', import.meta.url), 'utf8'));
  for (const grup of veri.gruplar) {
    for (const oge of grup.ogeler) {
      const adet = (veri.metinler[oge.t] ?? '').split(/\s+/).filter(Boolean).length;
      assert.ok(adet >= 15, `${grup.id} / ${oge.ad}: ${adet} kelime`);
      assert.equal(oge.k, adet, `${grup.id} / ${oge.ad}`);
    }
  }
});
