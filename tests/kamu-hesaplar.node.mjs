import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KAMU_HESAPLARI,
  hesaplaAdaylikAsalet,
  hesaplaBedelliAskerlik,
  hesaplaDisiplinKesintisi,
  hesaplaDogumIzni,
  hesaplaDogumYardimi,
  hesaplaEgitimOgretimOdenegi,
  hesaplaHastalikIzni,
  hesaplaMaasHaczi,
  hesaplaMazeretIzni,
  hesaplaMemurFazlaCalisma,
  hesaplaOlumYardimi,
  hesaplaRaporKesintisi,
  hesaplaSendika,
  hesaplaVekaletAyligi,
  hesaplaYabanciDil,
  hesaplaYas,
  hesaplaYillikIzinUcreti,
} from '../src/lib/kamu-hesaplar.ts';

const K_TEMMUZ_2026 = 1.575512;

test('18 yeni kamu hesaplama aracı eksiksiz tanımlı', () => {
  assert.equal(KAMU_HESAPLARI.length, 18);
  assert.equal(new Set(KAMU_HESAPLARI.map(x => x.id)).size, 18);
  assert.equal(new Set(KAMU_HESAPLARI.map(x => x.yol)).size, 18);
});

test('Memur ölüm yardımı (657 m.208) ve bedelli askerlik (7577 SK. 300.000) memurlar.net ile birebir eşleşir', () => {
  const es = hesaplaOlumYardimi('es-cocuk', K_TEMMUZ_2026);
  const memur = hesaplaOlumYardimi('memur', K_TEMMUZ_2026);
  assert.equal(es.tutar, 14967.36);
  assert.equal(memur.tutar, 29934.72);

  const bedelli = hesaplaBedelliAskerlik(300000, K_TEMMUZ_2026, 0);
  assert.equal(bedelli.toplam, 472653.60);
  const bakaya = hesaplaBedelliAskerlik(300000, K_TEMMUZ_2026, 2);
  assert.equal(bakaya.ekToplam, 11028.58);
});

test('Yabancı dil tazminatı (375 KHK m.2) ve sendika ikramiyesi (707 gösterge)', () => {
  // B düzeyi (600) kurum yararlanan vs diğer (500) ve memur-maas kıyasındaki 700
  const dilB = hesaplaYabanciDil('B', true, K_TEMMUZ_2026, 7.59, 700);
  assert.equal(dilB.brut, 1102.86);
  assert.equal(dilB.damga, 8.37);
  assert.equal(dilB.net, 1094.49);

  const sen = hesaplaSendika(60000, 5, 707, K_TEMMUZ_2026, 7.59);
  assert.equal(sen.ikramiyeBrut, 1113.89);
  assert.equal(sen.altSinir, 240);
  assert.equal(sen.ustSinir, 2000);
  assert.equal(sen.sinirIci, true);
});

test('Disiplin kesintisi, maaş haczi ve rapor kesintisi', () => {
  const dis = hesaplaDisiplinKesintisi(27520.10, 30);
  assert.equal(dis.kesinti, 917.34);

  const haciz = hesaplaMaasHaczi(65000, 5000, 10000);
  // Hacze esas: 60000, nafaka sonrası: 50000, icra 1/4: 12500, toplam: 22500, ele geçen: 42500
  assert.equal(haciz.icraKesintisi, 12500);
  assert.equal(haciz.eleGecen, 42500);

  const rapor = hesaplaRaporKesintisi(20000, 6, 3);
  assert.equal(rapor.kesintiliGun, 2);
  assert.equal(rapor.kesinti, 333.33);
});

test('7578 SK. doğum izni (24 hafta), mazeret izni, hastalık izni ve adaylık', () => {
  const di = hesaplaDogumIzni('2027-03-01', false, 0);
  assert.equal(di.toplamHafta, 24);
  assert.equal(di.baslangic, '2027-01-04');
  assert.equal(di.donus, '2027-06-21');

  const babalikIsci = hesaplaMazeretIzni('babalik', 'isci', '2026-12-21');
  assert.equal(babalikIsci.gun, 10);
  assert.equal(babalikIsci.donus, '2026-12-31');

  const hi = hesaplaHastalikIzni('tek-hekim', '2026-12-01', 10, 35);
  assert.equal(hi.toplamTekHekim, 45);
  assert.equal(hi.asimVar, true);

  const ad = hesaplaAdaylikAsalet('2026-01-15');
  assert.equal(ad.enErken, '2027-01-15');
  assert.equal(ad.enGec, '2028-01-15');
});

test('Doğum yardımı, fazla çalışma, vekâlet, izin ücreti, yaş ve eğitim öğretim ödeneği', () => {
  assert.equal(hesaplaDogumYardimi(1).tekSeferlik, 5000);
  assert.equal(hesaplaDogumYardimi(2, 60, '2026-11').toplamBesYil, 90000);
  assert.equal(hesaplaDogumYardimi(2, 60, '2026-12').aylik, 1880);
  assert.equal(hesaplaDogumYardimi(2, 60, '2027-01').aylik, 2000);
  assert.equal(hesaplaDogumYardimi(2, 60, '2028-03').toplamBesYil, 120000);
  assert.equal(hesaplaDogumYardimi(3, 60).toplamBesYil, 300000);

  const fc = hesaplaMemurFazlaCalisma(16.55, 40, 7.59);
  assert.equal(fc.brut, 662);
  assert.equal(fc.net, 656.98);

  const vk = hesaplaVekaletAyligi(1320, 3600, K_TEMMUZ_2026, 30, 7.59);
  assert.ok(vk.net > 2500 && vk.net < 2600);

  const yiu = hesaplaYillikIzinUcreti(45000, 14, 15, 7.59);
  assert.equal(yiu.brut, 21000);
  assert.ok(yiu.net > 14000 && yiu.net < 16000);

  const yas = hesaplaYas('1992-05-15', '2026-12-21');
  assert.equal(yas.yil, 34);
  assert.equal(yas.ay, 7);
  assert.equal(yas.gun, 6);
  assert.equal(yas.otuzBesSon, '2027-05-15');

  const eo = hesaplaEgitimOgretimOdenegi(6436, 7.59);
  assert.equal(eo.damga, 48.85);
  assert.equal(eo.net, 6387.15);
});
