import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { calismaKonuGruplari, kapsamaGoreOturumMu, UZLASTIRMACI_PROFIL_ID } from '../src/lib/gys-kategori.ts';
const raw = JSON.parse(readFileSync(new URL('../src/data/gys-agac.json', import.meta.url)));
const root = raw.kok ?? raw.agac ?? raw;
function find(d,id) { return d.id === id ? d : d.cocuklar?.map(x => find(x,id)).find(Boolean); }
test('Uzlaştırma için özel dal kimliği korunur, yedi alan başlığı gösterilir', () => {
  const profile = find(root, UZLASTIRMACI_PROFIL_ID);
  assert.ok(profile);
  const g = calismaKonuGruplari(profile);
  assert.deepEqual(g.map(x => [x.tur,x.grup.id]), [['alan','uz-alan']]);
  assert.equal(g[0].grup.cocuklar.length, 7);
  const cmk = g[0].grup.cocuklar.find(x=>x.id==='uz-cmk').soruKimlikleri;
  assert.equal(cmk.length, 24);
  assert.ok(!cmk.includes('eh-adl-03124'));
  assert.equal(g[0].grup.cocuklar.some(x=>x.soruKotasi !== undefined), false);
});
test('yabancı kayıt karşılıklı gizli; doğru alan altından kaydedilen oturum açılabilir', () => {
  assert.equal(kapsamaGoreOturumMu(root, UZLASTIRMACI_PROFIL_ID,'yazi-isleri-muduru'), false);
  assert.equal(kapsamaGoreOturumMu(root, 'yazi-isleri-muduru',UZLASTIRMACI_PROFIL_ID), false);
  assert.equal(kapsamaGoreOturumMu(root, UZLASTIRMACI_PROFIL_ID,'uz-cmk'), true);
  assert.equal(kapsamaGoreOturumMu(root, UZLASTIRMACI_PROFIL_ID,'eski-bilinmeyen'), false);
});
test('yerleşik YİM ortak ve alan ayrımı bozulmaz', () => {
  const g = calismaKonuGruplari(find(root,'yazi-isleri-muduru'));
  assert.deepEqual(g.map(x=>x.tur),['ortak','alan']);
});
