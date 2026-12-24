import test from 'node:test';
import assert from 'node:assert/strict';
import { beklenenHarf, dogruVurusSay } from '../src/lib/klavye-dogru-vurus.ts';

const hedef = 'mahkeme davanın kabulüne karar vermiş ve dosya kapatılmıştır';
test('tam yazılan metinde her vuruş doğrudur', () => {
  assert.equal(dogruVurusSay(hedef, hedef), hedef.length);
  assert.equal(dogruVurusSay(hedef, 'mahkeme dav'), 11);
});
test('bir harf atlanınca sonrası yanlış sayılmaz', () => {
  const yazilan = hedef.replace('davanın', 'davnın');
  assert.equal(dogruVurusSay(hedef, yazilan), yazilan.length);
  assert.equal(dogruVurusSay(hedef, hedef.replace('karar', 'kaxar')), hedef.length - 1);
});
test('atlanan ve fazladan yazılan kelime sonrasını bozmaz', () => {
  const eksik = hedef.replace('kabulüne ', '');
  assert.equal(dogruVurusSay(hedef, eksik), eksik.length);
  assert.equal(dogruVurusSay(hedef, hedef.replace('karar', 'xyz karar')), hedef.length);
});
test('bambaşka kelime doğru sayılmaz', () => {
  assert.equal(dogruVurusSay('memur ücret', 'bir ücret'), 'ücret'.length + 1);
});
test('beklenen harf kelimeye göre bulunur', () => {
  assert.deepEqual(beklenenHarf(hedef, 'mahkme dav', 7), { harf: 'd', kelime: 'davanın' });
  assert.equal(beklenenHarf(hedef, 'mahkeme ', 7).harf, ' ');
  assert.equal(beklenenHarf('ışık', 'ışıkk', 4).harf, '');
});
