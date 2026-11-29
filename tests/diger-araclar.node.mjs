import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cekilisYap, cinTakvimiYorumu, klimaKapasitesi, parolaUret,
  romaDonustur, rusTakvimiYorumu, takvimFarki,
} from '../src/lib/diger-araclar.ts';

test('tarih farkı ay sonunu, artık yılı ve ters sırayı doğru işler', () => {
  const expected = {yil:0,ay:1,gun:0,toplamGun:29};
  assert.deepEqual(takvimFarki('2024-01-31','2024-02-29'),expected);
  assert.deepEqual(takvimFarki('2024-02-29','2024-01-31'),expected);
  assert.equal(takvimFarki('0099-12-31','0100-01-01').toplamGun,1);
  assert.throws(() => takvimFarki('2025-02-29','2025-03-01'),RangeError);
});

test('Roma rakamları iki yönde çalışır ve standart dışı yazımı reddeder', () => {
  for (const n of [1,4,9,1994,2026,3999]) assert.equal(romaDonustur(romaDonustur(String(n))),String(n));
  assert.equal(romaDonustur('Ⅳ'),'4');
  assert.throws(() => romaDonustur('IIV'),RangeError);
  assert.throws(() => romaDonustur('4000'),RangeError);
});

test('BTU hesabı bölge ve kişi yüklerini ayrı verir', () => {
  assert.deepEqual(klimaKapasitesi('Akdeniz',22,4),{alanYuku:9790,kisiYuku:2400});
  assert.throws(() => klimaKapasitesi('yanlış',22,4),RangeError);
});

test('çekiliş aynı adlı kişileri satırla ayırır ve sıraları tekrarlamaz', () => {
  const r = cekilisYap('Ada\n\nAda\nBurcu',2,1);
  assert.equal(r.toplam,3);
  assert.deepEqual([...r.asil,...r.yedek].map(x=>x.sira).sort(),[1,2,3]);
  assert.throws(() => cekilisYap('Ada\nBurcu',2,1),RangeError);
});

test('parola seçili kümeleri içerir ve seçimsiz üretimi reddeder', () => {
  const p = parolaUret(20,['buyuk','rakam']);
  assert.match(p,/^[A-Z0-9]{20}$/);
  assert.match(p,/[A-Z]/);
  assert.match(p,/[0-9]/);
  assert.throws(() => parolaUret(20,[]),RangeError);
});

test('Çin takvimi ay yılbaşını, artık ayı ve yaş sınırını tanır', () => {
  assert.deepEqual(cinTakvimiYorumu('2000-06-01','2026-02-17'),{yorum:'Kız',yas:27,yil:2026,ay:1,artikAy:false});
  assert.equal(cinTakvimiYorumu('2000-06-01','2026-02-16').ay,12);
  assert.equal(cinTakvimiYorumu('2000-06-01','2025-07-25').artikAy,true);
  assert.throws(() => cinTakvimiYorumu('2017-01-01','2026-02-17'),RangeError);
});

test('Rus takvimi varsayımsal döngüleri karşılaştırır ve eşitliği gösterir', () => {
  assert.deepEqual(rusTakvimiYorumu('1996-01-01','1994-01-01','2026-01-01'),{anneGun:0,babaGun:0,yorum:'Eşit sonuç'});
  assert.equal(rusTakvimiYorumu('1996-01-01','1995-01-01','2026-01-01').yorum,'Kız');
  assert.throws(() => rusTakvimiYorumu('2000-01-01','1995-01-01','1999-01-01'),RangeError);
});
