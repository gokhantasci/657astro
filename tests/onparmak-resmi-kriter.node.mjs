import test from 'node:test';
import assert from 'node:assert/strict';
import { sinavDegerlendir } from '../src/lib/klavye-degerlendirme.ts';

// PGM (09.05.2025), İcra (14.07.2026) ve CTE (10.07.2026) "Uygulamalı Sınav Değerlendirme Kriterleri"
// belgelerindeki örneklerin tamamı. Belgelerin üçünde de örnekler ve sınırlar aynıdır.
const once = 'sınava giren aday';
const sonra = 'metne sadık kalarak yazmalıdır';
const puan = (hedef, yazilan) => sinavDegerlendir(`${once} ${hedef} ${sonra}`, `${once} ${yazilan} ${sonra}`, 180, 180, true);
const ornekler = [
  ['Fazla vuruş', 'adalet', 'adalett', 1, 'fazlaVurus'],
  ['Fazla vuruş', 'adalet', 'aadalett', 1, 'fazlaVurus'],
  ['Eksik vuruş', 'adalet', 'adale', 1, 'eksikVurus'],
  ['Eksik vuruş', 'adalet', 'adaet', 1, 'eksikVurus'],
  ['Harf yer değiştirme', 'adalet', 'adalte', 1, 'harfYerDegistirme'],
  ['Karakter', 'adalet', '.dalet', 1, 'karakter'],
  ['Kelime bölme', 'adalet', 'ad al et', 1, 'kelimeBolme'],
  ['Kelime bölme', 'adalet', 'ada al et', 3, 'kelimeBolme'],
  ['Kelime bölme', 'birleştirme', 'bir leş tir me', 1, 'kelimeBolme'],
  ['Kelime bölme', 'birleştirme', 'bir leşş tir me', 4, 'kelimeBolme'],
  ['Kelime birleştirme', 'adalet bakanlığı', 'adaletbakanlığı', 1, 'kelimeBirlestirme'],
  ['Kelime birleştirme', 'adalet bakanlığı', 'adaltebaknlığı', 1, 'kelimeBirlestirme'],
  ['Kelime birleştirme', 'adalet bakanlığı', 'adaletbaknlığı', 1, 'kelimeBirlestirme'],
  ['Fazla boşluk', 'adalet bakanlığı', 'adalet  bakanlığı', 1, 'fazlaBosluk'],
  ['Fazla boşluk', 'adalet bakanlığı', 'adalet     bakanlığı', 1, 'fazlaBosluk'],
  ['Karışık', 'adalet', 'adlemt', 1, 'karisik'],
  ['Karışık', 'adalet', 'adalet.', 1, 'karisik'],
  ['Karışık', 'adalet', 'adalet,', 1, 'karisik'],
  ['Karışık', 'adalet', 'ada2let', 1, 'karisik'],
];
for (const [ad, hedef, yazilan, hata, tur] of ornekler) {
  test(`${ad}: ${hedef} => ${yazilan} (${hata} hata)`, () => {
    const s = puan(hedef, yazilan);
    assert.equal(s.hataliKelime, hata, JSON.stringify({ h: s.hataliKelime, d: s.dogruKelime, dag: s.hataDagilimi, atl: s.atlananKelime }));
    assert.ok(s.hataDagilimi[tur] >= 1, `tür: ${JSON.stringify(s.hataDagilimi)}`);
    assert.equal(s.atlananKelime, 0);
    // Örneğin çevresindeki 7 doğru kelime etkilenmez.
    assert.equal(s.dogruKelime, 7 + (tur === 'fazlaBosluk' ? 2 : 0));
  });
}
test('süre biterken yarım kalan son kelime hata sayılmaz', () => {
  const s = sinavDegerlendir(`${once} adalet`, `${once} ada`, 180, 180, true);
  assert.equal(s.hataliKelime, 0);
  assert.equal(s.dogruKelime, 3);
});
test('metin baştan yazılınca ikinci tur da aynı kurallarla sayılır', () => {
  const metin = Array.from({ length: 60 }, (_, i) => `söz${String.fromCharCode(97 + i % 26)}${i % 7}`).join(' ');
  const s = sinavDegerlendir(`${metin} ${metin}`, `${metin} ${metin.split(' ').slice(0, 40).join(' ')}`, 180, 180, true);
  assert.equal(s.dogruKelime, 100);
  assert.equal(s.atlananKelime, 0);
  assert.equal(s.hataliKelime, 0);
});
