import test from 'node:test';
import assert from 'node:assert/strict';
import { dunOzeti, gunKimligi, gunlukKelimeSay, gunlukOku, gunlukTusSay, gunlukZamanSay } from '../src/lib/onparmak-gunluk.ts';

function depoOlustur() {
  const items = new Map();
  return {
    get length() { return items.size; },
    key: i => [...items.keys()][i] ?? null,
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key),
  };
}

const geceYarisi = Date.parse('2026-12-16T21:00:00Z');

test('görünür süre İstanbul gün sınırına bölünür ve uzun boşluk atlanır', () => {
  const depo = depoOlustur();
  assert.equal(gunKimligi(geceYarisi), '2026-12-17');
  gunlukZamanSay(depo, geceYarisi - 2_000, geceYarisi + 3_000);
  gunlukZamanSay(depo, geceYarisi + 3_000, geceYarisi + 60_000);
  assert.deepEqual(gunlukOku(depo, geceYarisi + 60_000), [
    { gun: '2026-12-17', gorunurMs: 3_000 },
    { gun: '2026-12-16', gorunurMs: 2_000 },
  ]);
});

test('tuşlar doğru, hatalı ve değerlendirilemeyen olarak sayılır', () => {
  const depo = depoOlustur();
  gunlukTusSay(depo, true, geceYarisi);
  gunlukTusSay(depo, false, geceYarisi);
  gunlukTusSay(depo, undefined, geceYarisi);
  assert.deepEqual(gunlukOku(depo, geceYarisi), [
    { gun: '2026-12-17', tus: 3, dogruTus: 1, yanlisTus: 1, bilinmeyenTus: 1 },
  ]);
});

test('dünün özeti bir kere gösterilir, eski kelimeler eklenir ve yeni ölçüm iki kere sayılmaz', () => {
  const depo = depoOlustur();
  assert.equal(dunOzeti(depo, geceYarisi), undefined);
  const tarih = new Date(geceYarisi - 1000).toISOString();
  assert.equal(gunlukKelimeSay(depo, 7, 3, geceYarisi - 1000), true);
  depo.setItem('657:onparmak:gecmis', JSON.stringify([
    { tarih, tur: 'calisma', dogru: 18, hatali: 4, yazilanKelime: 20 },
    { tarih, tur: 'sinav', dogru: 7, hatali: 3, gunlukOlcumeEklendi: true },
    { tarih, tur: 'hiz', dogru: 99, hatali: 99 },
  ]));
  assert.deepEqual(dunOzeti(depo, geceYarisi), {
    gun: '2026-12-16', dogruKelime: 25, yanlisKelime: 5,
  });
  assert.equal(dunOzeti(depo, geceYarisi + 30_000), undefined);
});
