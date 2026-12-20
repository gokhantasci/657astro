import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const src = readFileSync(new URL('../src/lib/kurum-haberleri.ts', import.meta.url), 'utf8');
const haberler = JSON.parse(readFileSync(new URL('../src/data/haberler.json', import.meta.url), 'utf8'));

test('kurum-haberleri tekilleştirmesi yalnız başlık kullanmaz (source+institution+url)', () => {
  assert.doesNotMatch(src, /:\s*h\.title\s*;/, 'Yalnız h.title ile tekilleştirme Bakanlık ve X·TAA kayıtlarını ezer');
  assert.match(src, /\$\{h\.source\}\\u0000\$\{h\.institution \?\? ''\}\\u0000\$\{h\.url\}/);
});

test('Bakanlık haberleri ve 2026-12-20 tarihli X·TAA kaydı tekilleştirmede korunur', () => {
  const m = new Map();
  for (const h of haberler) {
    const key = h.source === 'Personel' ? h.url : `${h.source}\u0000${h.institution ?? ''}\u0000${h.url}`;
    m.set(key, h);
  }
  const rows = [...m.values()];
  const bakanlik = rows.filter((h) => h.source === 'Bakanlık');
  assert.ok(bakanlik.length > 0, 'Bakanlık kayıtları sıfır olmamalı');
  const taa20 = rows.find((h) => h.date === '2026-12-20' && h.source === 'X · TAA');
  assert.ok(taa20, '2026-12-20 tarihli X · TAA kaydı korunmalı');
  assert.equal(rows.filter((h) => h.date === '2026-12-20').length, 3);
});
