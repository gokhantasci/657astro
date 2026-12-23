import test from 'node:test';
import assert from 'node:assert/strict';
import { sinavDersleri } from '../src/lib/onparmak-sinav-dersleri.ts';
import { dersAsamasi, dersTuru } from '../src/lib/onparmak-ders-akisi.ts';

test('beş sınav dersi üç düzende de numaralı, benzersiz ve ileri aşamadadır', () => {
  for (const duzen of ['f', 'q', 'e']) {
    const dersler = sinavDersleri(duzen, 34);
    assert.equal(new Set(dersler.map((d) => d.id)).size, 5);
    assert.match(dersler[4].baslik, /^Ders 38: /);
    for (const d of dersler) {
      assert.equal(dersAsamasi(d), 'İleri');
      assert.equal(d.seviyeler.length, 3);
    }
  }
});

test('eksik geçişler, şapkalı ve seyrek büyük harfler derslerde yer alır', () => {
  const metin = sinavDersleri('f', 34).flatMap((d) => d.seviyeler.map((s) => s.metin)).join(' ');
  for (const g of 'iğ uğ ıy ng ii hl zi üy pt çu öl yn öy yr eh pi om üv ud uc zd şy ep nr dö'.split(' ')) assert.ok(metin.split(g).length > 3, g);
  for (const h of 'âîûOFLRZJ’') assert.ok(metin.includes(h), h);
});

test('dayanıklılık turu en az 110 kelimedir ve baştan başlar; ötekiler kısa kalır', () => {
  const dersler = sinavDersleri('q', 39);
  const say = (d, deneme) => dersTuru(d, 0, deneme).metin.split(' ').length;
  assert.ok(say(dersler[4], 0) >= 110);
  assert.match(dersTuru(dersler[4], 0, 0).metin, /^Duruşma salonunda/);
  assert.ok(say(dersler[0], 0) >= 30 && say(dersler[0], 0) <= 60);
});
