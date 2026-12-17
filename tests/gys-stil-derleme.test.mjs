// Geliştirme sunucusu bozuk CSS'i hoş görür, yayın derlemesi ise durur. Ortak stiller burada yayın sıkıştırıcısından geçer.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { transform } from 'lightningcss';

const klasor = new URL('../src/styles/', import.meta.url);
for (const ad of readdirSync(klasor).filter((x) => x.endsWith('.css'))) {
  test(`${ad} yayın derlemesinde sıkıştırılabilir`, () => {
    assert.doesNotThrow(() => transform({ filename: ad, code: readFileSync(new URL(ad, klasor)), minify: true }));
  });
}
