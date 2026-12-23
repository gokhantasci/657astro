import assert from 'node:assert/strict';
import test from 'node:test';
import { ilkAnlar } from '../scripts/yazi-saatleri.mjs';
import { haberTekillestir } from '../src/lib/haber-kaynagi.ts';

test('yazı saati dosyanın ilk eklenme anıdır, sığ klonun sınır işlemesi sayılmaz', () => {
  const k = '@bb 2026-12-23T10:25:59+03:00\n\nsrc/content/yazilar/yeni.md\n@aa 2026-12-23T02:34:12+03:00\n\nsrc/content/yazilar/eski.md\nsrc/content/yazilar/yeni.md\n@cc 2026-12-20T00:00:00Z\nsrc/content/yazilar/sinir.md\n';
  assert.deepEqual(ilkAnlar(k, new Set(['cc'])), { yeni: '2026-12-22T23:34:12.000Z', eski: '2026-12-22T23:34:12.000Z' });
});

test('aynı günün kurum duyuruları alfabeye göre değil düşme saatine göre sıralanır', () => {
  const h = (source, ilkGorulme, date = '2026-12-23') => ({ source, title: source, url: 'https://x/' + source, date, ilkGorulme });
  const s = haberTekillestir([h('Abc', '2026-12-23T06:00:00Z'), h('Zyx', '2026-12-23T12:00:00Z'), h('Dün', '2026-12-23T13:00:00Z', '2026-12-22'), h('Eski', undefined)]);
  assert.deepEqual(s.map(x => x.source), ['Zyx', 'Abc', 'Eski', 'Dün']);
});
