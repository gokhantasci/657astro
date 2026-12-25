// Aynı kayıtta iki kez yazılan alan sessizce sonuncusuyla geçer (pasif soru yayında kalır).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const veri = new URL('../src/data/', import.meta.url);

test('soru kayıtlarında pasif alanı bir kez yazılır', () => {
  const hatali = [];
  for (const ad of readdirSync(veri).filter((a) => /^gys-sorular.*\.json$/.test(a))) {
    for (const kayit of readFileSync(new URL(ad, veri), 'utf8').split(/"id"\s*:/).slice(1)) {
      if ((kayit.match(/"pasif"\s*:/g) ?? []).length > 1) hatali.push(`${ad} ${kayit.slice(0, 20).trim()}`);
    }
  }
  assert.deepEqual(hatali, []);
});
