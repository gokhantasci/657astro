import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { baglantiAdresiniOku, metinOzetleri, rastgeleTamSayilar } from '../src/lib/bilgisayar-araclari.ts';

test('dört algoritma UTF-8 metni ve boş girdiyi doğru özetler', () => {
  for (const metin of ['', 'abc', ' İğne\n657 ']) {
    assert.deepEqual(metinOzetleri(metin).map(({ozet}) => ozet),
      ['md5','sha1','sha256','sha512'].map(ad => createHash(ad).update(metin, 'utf8').digest('hex')));
  }
});

test('bağlantı metninden yalnız geçerli IPv4 veya IPv6 adresi okunur', () => {
  assert.deepEqual(baglantiAdresiniOku('loc=TR\r\nip=192.0.2.81\r\n'), {adres:'192.0.2.81',surum:'IPv4'});
  assert.deepEqual(baglantiAdresiniOku('loc=TR\nip=2001:db8::99\n'), {adres:'2001:db8::99',surum:'IPv6'});
  for (const metin of ['offset_ip=192.0.2.81', 'ip=256.0.0.1', 'ip=2001::db8::ff', 'ip=<script>']) {
    assert.equal(baglantiAdresiniOku(metin), null);
  }
});

test('sayı aralığı kapsayıcıdır, boş aralık ve fazla tekil istek reddedilir', () => {
  assert.deepEqual(rastgeleTamSayilar(-2, 2, 5, true).sort((a, b) => a - b), [-2, -1, 0, 1, 2]);
  assert.deepEqual(rastgeleTamSayilar(8, 8, 3, false), [8, 8, 8]);
  assert.throws(() => rastgeleTamSayilar(8, 8, 2, true), RangeError);
  assert.throws(() => rastgeleTamSayilar(2, 1, 1, false), RangeError);
  assert.throws(() => rastgeleTamSayilar(1, 2, 1001, false), RangeError);
  const buyuk = rastgeleTamSayilar(Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 1000, true);
  assert.equal(new Set(buyuk).size, 1000);
  assert.ok(buyuk.every(Number.isSafeInteger));
});
