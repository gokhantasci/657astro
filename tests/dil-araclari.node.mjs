import assert from 'node:assert/strict';
import {test} from 'node:test';
import {kusDilineCevir, metinAnalizi, osmanliHarflerineAktar} from '../src/lib/dil-araclari.ts';

test('metin sayacı Türkçe harfleri, birleşik emojiyi ve noktalama işaretini ayırır', () => {
  const sonuc = metinAnalizi('İ I ı i 👩‍⚖️ 12!');
  assert.equal(sonuc.kelime, 5);
  assert.equal(sonuc.karakter, 13);
  assert.equal(sonuc.bosluksuz, 8);
  assert.equal(sonuc.besVurus, 2.6);
  assert.deepEqual([...sonuc.gruplar[0].dagilim], [['i', 2], ['ı', 2]]);
  assert.deepEqual(sonuc.gruplar.map(grup => grup.toplam), [4, 2, 1, 1]);
});

test('ayrık aksan ve CRLF tek metin öğesi olarak sayılır', () => {
  assert.equal(metinAnalizi('g\u0306 o\u0308\r\n').karakter, 4);
  assert.equal(metinAnalizi('...  🙌').kelime, 0);
  assert.equal(metinAnalizi('').cumle, 0);
});

test('kuş dili Türkçe I ve İ harflerini ayırır, biçimi korur', () => {
  assert.equal(kusDilineCevir('Işık, kuş 2!\nİZ'), 'Igışıgık, kuguş 2!\nİgiZ');
});

test('Osmanlı harfleri aktarımında yerleşik örnekler ve yaklaşık harfler çalışır', () => {
  assert.equal(osmanliHarflerineAktar('Kitap ve mektup.'), 'كتاب و مكتوب.');
  assert.equal(osmanliHarflerineAktar('kuş 2'), 'قوش 2');
  assert.equal(osmanliHarflerineAktar('كتاب 👩‍⚖️'), 'كتاب 👩‍⚖️');
});
