// Kanun metninden üretilen "madde metninde yer alır" sorularında bölüm başlığı doğru şık sayılmamalı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const havuz = JSON.parse(readFileSync(new URL('../src/data/gys-sorular-sorutxt-resmi-uretim.json', import.meta.url), 'utf8'));

test('bölüm başlığı doğru şık havuzunda yok', () => {
  const basliklar = ['Davaların Birleştirilmesi ve Ayrılması', 'Devlet Memurluğunda İlerleme ve Yükselmeler', 'Görevsizlik ve Yetkisizlik Hallerinde Yapılacak İşlemler'];
  assert.deepEqual(havuz.filter((s) => !s.pasif && s.dogru.some((d) => basliklar.includes(d.trim()))).map((s) => s.id), []);
});
