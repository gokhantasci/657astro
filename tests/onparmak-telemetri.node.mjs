import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TELEMETRI_KEY,
  enYavasIkililer,
  sinavHazirlikAnalizi,
  telemetriOku,
  telemetriVuruslariKaydet,
  telemetriHataOzetKaydet,
  tusGuvenPuani,
  tusUstalikListesi,
  tutarlilikVePatlamaHesapla,
} from '../src/lib/onparmak-telemetri.ts';
import {
  TURKCE_ALINTILAR,
  adaptifKocCalismasiUret,
  zayifIkiliCalismasiUret,
} from '../src/lib/klavye-calisma-modlari.ts';

function sahteStorage() {
  const map = new Map();
  return {
    get length() { return map.size; },
    clear() { map.clear(); },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
  };
}

test('Çapraz oturum telemetri EMA gecikme, bigram ve aynı parmak geçişlerini kaydeder', () => {
  const st = sahteStorage();
  const vuruslar = [
    { key: 'k', dtMs: 180, sn: 1, beklenen: 'k', dogru: true },
    { key: 'a', dtMs: 340, sn: 1, beklenen: 'a', dogru: true },
    { key: 'r', dtMs: 140, sn: 1, beklenen: 'r', dogru: true },
    { key: 'k', dtMs: 190, sn: 2, beklenen: 'k', dogru: true },
    { key: 'a', dtMs: 360, sn: 2, beklenen: 'a', dogru: false },
    { key: 'r', dtMs: 150, sn: 2, beklenen: 'r', dogru: true },
    { key: 'k', dtMs: 170, sn: 3, beklenen: 'k', dogru: true },
    { key: 'a', dtMs: 380, sn: 3, beklenen: 'a', dogru: true },
  ];

  const sonuc = telemetriVuruslariKaydet(st, 'f', vuruslar, '2026-12-15T20:00:00.000Z');
  assert.equal(sonuc.oturumSayisi, 1);
  assert.equal(sonuc.toplamVurus, 8);
  assert.ok(st.getItem(TELEMETRI_KEY));

  const okunan = telemetriOku(st, 'f');
  assert.equal(okunan.tuslar['a'].dogru, 2);
  assert.equal(okunan.tuslar['a'].hata, 1);
  assert.ok(okunan.tuslar['a'].emaMs >= 330);

  const ikililer = enYavasIkililer(okunan, 5);
  assert.ok(ikililer.length >= 2);
  assert.equal(ikililer[0].ham, 'ka');
  assert.equal(ikililer[0].ikili, 'k→a');
  assert.equal(ikililer[0].adet, 3);
  assert.equal(ikililer[0].hata, 1);

  const ustalik = tusUstalikListesi(okunan, 'f');
  assert.equal(ustalik[0].tus, 'a');
  assert.ok(tusGuvenPuani(okunan.tuslar['r']) > tusGuvenPuani(okunan.tuslar['a']));
});

test('telemetriHataOzetKaydet gecikmesiz modlardaki hataları güvenli şekilde birleştirir', () => {
  const st = sahteStorage();
  telemetriHataOzetKaydet(st, 'q', [
    { tus: 'ğ', hata: 3 },
    { tus: 'ş', hata: 2 },
    { tus: '1', hata: 5 },
  ]);
  const qTel = telemetriOku(st, 'q');
  assert.equal(qTel.tuslar['ğ'].hata, 3);
  assert.equal(qTel.tuslar['ş'].hata, 2);
  assert.equal(qTel.tuslar['1'], undefined);
});

test('CV tabanlı tutarlılık ve tepe patlama hızı hesaplaması doğru çalışır', () => {
  const sabit = tutarlilikVePatlamaHesapla([45, 45, 45, 45]);
  assert.equal(sabit.tutarlilik, 100);
  assert.equal(sabit.patlamaDks, 45);

  const dalgali = tutarlilikVePatlamaHesapla([20, 60, 25, 75]);
  assert.ok(dalgali.tutarlilik < sabit.tutarlilik);
  assert.equal(dalgali.patlamaDks, 75);

  assert.deepEqual(tutarlilikVePatlamaHesapla([]), { tutarlilik: 0, patlamaDks: 0 });
});

test('sinavHazirlikAnalizi 90 net barajına göre puan ve 3 adımlı 15 dk günlük plan üretir', () => {
  const st = sahteStorage();
  telemetriVuruslariKaydet(st, 'f', [
    { key: 'g', dtMs: 200, sn: 1 },
    { key: 'ğ', dtMs: 420, sn: 1 },
    { key: 'k', dtMs: 180, sn: 1 },
    { key: 'a', dtMs: 370, sn: 1 },
    { key: 'g', dtMs: 210, sn: 2 },
    { key: 'ğ', dtMs: 410, sn: 2 },
    { key: 'k', dtMs: 190, sn: 2 },
    { key: 'a', dtMs: 360, sn: 2 },
  ]);
  const tel = telemetriOku(st, 'f');
  const gecmis = [
    { tur: 'sinav', sure: 180, net: 118, dks: 40, dogruluk: 96, atlanan: 0, klavye: 'f' },
    { tur: 'sinav', sure: 180, net: 122, dks: 41, dogruluk: 97, atlanan: 1, klavye: 'f' },
    { tur: 'sinav', sure: 180, net: 116, dks: 39, dogruluk: 95, atlanan: 0, klavye: 'f' },
  ];
  const rapor = sinavHazirlikAnalizi(gecmis, tel, 'f', 4);
  assert.ok(rapor.puan >= 75 && rapor.puan <= 100);
  assert.equal(rapor.barajGecisOrani, 100);
  assert.equal(rapor.hedefSonrakiNet, 140);
  assert.equal(rapor.plan.length, 3);
  assert.ok(rapor.plan[0].href.includes('yontem=zayif-ikili'));
  assert.ok(rapor.plan[1].href.includes('yontem=hatali-kelimeler'));
  assert.ok(rapor.plan[2].href.includes('oturum=sinav'));
});

test('Bigram ve Adaptif Koç metin üreticileri ile 20 Türkçe alıntı geçerlidir', () => {
  const kaynak = 'mahkeme karar kanun dilekçe duruşma tutanak ağırlık çağdaş çözümleme görevlendirme sorumluluk';
  const bigramMetin = zayifIkiliCalismasiUret(kaynak, ['ka', 'ra', 'ma'], 40);
  assert.equal(bigramMetin.split(/\s+/).filter(Boolean).length, 40);
  assert.ok(bigramMetin.includes('karar') || bigramMetin.includes('mahkeme'));

  const kocMetin = adaptifKocCalismasiUret(kaynak, ['ğ', 'ç'], ['ka', 'le'], 45);
  assert.equal(kocMetin.split(/\s+/).filter(Boolean).length, 45);

  assert.equal(TURKCE_ALINTILAR.length, 20);
  const boyutlar = new Set();
  for (const a of TURKCE_ALINTILAR) {
    assert.ok(a.kaynak.length > 3);
    assert.ok(a.metin.split(/\s+/).length >= 10);
    assert.ok(['kisa', 'orta', 'uzun'].includes(a.boyut));
    boyutlar.add(a.boyut);
  }
  assert.deepEqual([...boyutlar].sort(), ['kisa', 'orta', 'uzun']);
});
