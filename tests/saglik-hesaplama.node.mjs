import assert from 'node:assert/strict';
import test from 'node:test';
import { gebelikHesapla, kaloriHesapla, kanHacmi, kanTipleri, olasiKanTipleri, sigaraMaliyeti, suReferansi } from '../src/lib/saglik-hesaplama.ts';

test('Gebelik hesabı artık günü atlamaz ve 280 günlük tarihi kullanır', () => {
  const sonuc = gebelikHesapla('2024-02-28', '2024-03-07');
  assert.deepEqual(sonuc, { hafta: 1, gun: 1, kalanGun: 272, dogum: new Date('2024-12-04T00:00:00Z') });
  assert.equal(gebelikHesapla('2024-02-28', '2024-12-05').kalanGun, -1);
  assert.throws(() => gebelikHesapla('2024-02-28', '2024-02-27'), RangeError);
  assert.throws(() => gebelikHesapla('2023-02-29', '2023-03-01'), RangeError);
});

test('Mifflin–St Jeor dinlenme enerjisini hareket tahmininden ayırır', () => {
  assert.deepEqual(kaloriHesapla('kadin', 60, 165, 30, 1.55), { dinlenme: 1320.25, toplam: 2046.3875 });
  assert.equal(kaloriHesapla('erkek', 60, 165, 30, 1.85).dinlenme, 1486.25);
});

test('EFSA su referansı yetişkinler için 2,0 ve 2,5 litre verir', () => {
  assert.equal(suReferansi('kadin'), 2);
  assert.equal(suReferansi('erkek'), 2.5);
});

test('ABO ve Rh fenotiplerinin olası birleşimleri ebeveyn sırasından bağımsızdır', () => {
  assert.deepEqual(olasiKanTipleri('O-', 'O-'), ['O-']);
  assert.deepEqual(olasiKanTipleri('AB+', 'O-'), ['A-', 'A+', 'B-', 'B+']);
  assert.deepEqual(olasiKanTipleri('A-', 'B+'), kanTipleri);
  assert.deepEqual(olasiKanTipleri('AB-', 'AB-'), ['A-', 'B-', 'AB-']);
  for (const anne of kanTipleri) {
    for (const baba of kanTipleri) {
      const sonuc = olasiKanTipleri(anne, baba);
      assert.ok(sonuc.length);
      assert.deepEqual(sonuc, olasiKanTipleri(baba, anne));
    }
  }
});

test('Sigara geçmiş dönem hesabı paket adedini ve süre bileşenlerini kullanır', () => {
  assert.deepEqual(sigaraMaliyeti(10, 20, 100, 1, 2, 3), {
    gunluk: 50, haftalik: 350, aylik: 1500, yillik: 18250, gecmisGun: 428, gecmis: 21400,
  });
  assert.equal(sigaraMaliyeti(0, 20, 100, 0, 0, 0).yillik, 0);
});

test('Nadler denklemi boyu metreye çevirir ve iki katsayı kümesini uygular', () => {
  assert.equal(kanHacmi('erkek', 175, 70).toFixed(2), '4.82');
  assert.equal(kanHacmi('kadin', 175, 70).toFixed(2), '4.41');
});
