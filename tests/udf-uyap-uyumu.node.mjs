import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// UYAP Doküman Editörü sayfa tanımında mediaSizeName, stil tablosunda hvl-default arar;
// biri eksikse belgeyi hiç açamaz (kurulu 5.4.x motoruyla ölçüldü, 23.12.2026).
for (const dosya of ['src/lib/udf.ts', 'src/lib/udf-yaz.ts']) {
  test(`${dosya} UYAP'ın açabileceği belge yazar`, () => {
    const kod = readFileSync(new URL('../' + dosya, import.meta.url), 'utf8');
    assert.match(kod, /<pageFormat mediaSizeName="1"/);
    assert.match(kod, /<styles>.*<style name="hvl-default"/);
  });
}
