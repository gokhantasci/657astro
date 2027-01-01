import test from 'node:test';
import assert from 'node:assert/strict';
import { EK_HESAPLAR, ekHesapBul } from '../src/lib/ek-hesaplar/index.ts';
import araclar from '../src/data/araclar.json' with { type: 'json' };
import sayaclar from '../services/oneriler/arac-sayaclari.json' with { type: 'json' };

const cal = (id, override = {}) => {
  const t = ekHesapBul(id);
  assert.ok(t, `Araç bulunamadı: ${id}`);
  const vars = Object.fromEntries(t.alanlar.map(a => [a.id, a.varsayilan]));
  return t.hesapla({ ...vars, ...override });
};

test('46 yeni araç benzersiz, katalogda ve sayaç kaydında tanımlı ve varsayılanlarla çalışıyor', () => {
  assert.equal(EK_HESAPLAR.length, 46);
  assert.equal(new Set(EK_HESAPLAR.map(x => x.id)).size, 46);
  assert.equal(new Set(EK_HESAPLAR.map(x => x.yol)).size, 46);
  const katIds = new Set(araclar.kategoriler.map(k => k.id));
  assert.ok(araclar.araclar.length >= 281);
  assert.equal(new Set(araclar.araclar.map(a => a.id)).size, araclar.araclar.length);
  for (const a of araclar.araclar) {
    assert.ok(katIds.has(a.category), `Bilinmeyen kategori: ${a.id}`);
    assert.ok(a.hedefAnahtarlar?.length >= 1 && a.hedefAnahtarlar.length <= 3, `hedefAnahtarlar: ${a.id}`);
  }

  const sayacSet = new Set(sayaclar.map(s => s.id));
  const yayindakiIds = new Set(
    araclar.araclar
      .filter(t => (t.tasindi && t.path) || String(t.url || '').startsWith('https://gys.657.com.tr') || String(t.url || '').startsWith('https://onparmak.657.com.tr'))
      .map(t => t.id),
  );
  assert.deepEqual([...yayindakiIds].sort(), [...sayacSet].sort());

  for (const t of EK_HESAPLAR) {
    assert.ok(araclar.araclar.some(a => a.id === t.id && a.path === t.yol && a.tasindi === true), `Katalogda eksik: ${t.id}`);
    assert.ok(sayacSet.has(t.id), `Sayaçta eksik: ${t.id}`);
    const sonuc = cal(t.id);
    assert.ok(sonuc.ana && sonuc.ana.length > 0, `Boş sonuç: ${t.id}`);
  }
});

test('SGK ve sosyal yardım hesapları güncel asgari ücret değerleriyle eşleşiyor', () => {
  assert.match(cal('askerlik-dogum-borclanmasi', { tur: 'askerlik', gun: '540', gunlukKazanc: '1432,20' }).ana, /348\.024,60/);
  assert.match(cal('askerlik-dogum-borclanmasi', { tur: 'dogum', gun: '720', gunlukKazanc: '1432,20' }).ana, /329\.976,00/);
  assert.match(cal('dul-yetim-ayligi', { aylik: '23552', es: 'calismiyor', cocuk: '0', anababa: '0' }).ana, /17\.664,00/);
  assert.equal(cal('engel-orani', { oranlar: '40, 20', yas65: '0' }).ana, '%52');
  assert.match(cal('engelli-ve-yasli-ayligi', { tur: 'engelli70', haneGelir: '15000', kisi: '3' }).ana, /8\.276,16/);
  assert.match(cal('engelli-ve-yasli-ayligi', { tur: 'yas65', haneGelir: '15000', kisi: '3' }).ana, /6\.911,77/);
  assert.match(cal('evde-bakim-maasi', { haneGelir: '50000', kisi: '4', engelliSayisi: '1' }).ana, /15\.755,12/);
  assert.match(cal('gss-gelir-testi-prim', { haneGelir: '60000', kisi: '4' }).ana, /2\.577,96/);
  assert.match(cal('gss-gelir-testi-prim', { haneGelir: '30000', kisi: '4' }).ana, /0,00/);
  assert.match(cal('kisa-calisma-odenegi', { ortBrut: '45000', oran: '1', primGun: '600' }).ana, /26\.795,07/);
  assert.match(cal('rapor-parasi', { tur: 'hastalik', tedavi: 'ayakta', raporGun: '7', ortBrut: '45000', primGun12: '360' }).ana, /5\.000,00/);
  assert.match(cal('sehit-yakini-gazi-ayligi', { durum: 'teror-gazi', bakim: '0' }).ana, /55\.769,97/);
  assert.match(cal('yarim-calisma-odenegi', { dogumSira: '60', cogul: '0', engelli: '0', gecikme: '0' }).ana, /42\.639,89/);
  assert.match(cal('yipranma-payi', { grup: '14', yil: '20', gun: '0' }).ana, /1\.800/);
});

test('Araç, vergi ve finans hesapları güncel örneklerle eşleşiyor', () => {
  assert.match(cal('arac-muayene-ucreti', { tur: 'oto', gecikmeAy: '0' }).ana, /3\.288,00/);
  assert.match(cal('arac-muayene-ucreti', { tur: 'oto', gecikmeAy: '1' }).ana, /3\.452,40/);
  assert.match(cal('arac-otv', { yon: 'vergisiz', fiyat: '1000000', tahrik: 'icten', cc: '1500' }).ana, /2\.160\.000,00/);
  assert.match(cal('engelli-tasit-otv', { fiyat: '1500000', tahrik: 'icten', cc: '1400', yerli: '1' }).ana, /857\.142,85/);
  assert.equal(cal('engelli-tasit-otv', { fiyat: '4000000', yerli: '1' }).ana, 'Sınır aşılıyor');
  assert.match(cal('motorlu-tasit-vergisi', { hacim: '0-1300', yas: '0', tescil: '2017', elektrikli: '0' }).ana, /7\.350,00/);
  assert.match(cal('trafik-cezasi', { ihlal: 'ozel', ozelTutar: '6000' }).ana, /4\.500,00/);
  assert.match(cal('pasaport-ehliyet-harci', { belge: 'p-10yil', kisi: '1' }).ana, /18\.869,50/);
  assert.match(cal('pasaport-ehliyet-harci', { belge: 'e-b', kisi: '1' }).ana, /10\.794,40/);
  assert.match(cal('deger-artis-kazanci-vergisi', { alisTarih: '2024-12-10', alisBedel: '3000000', satisTarih: '2026-12-10', satisBedel: '6000000', miras: 'satin', tarife: 'disi' }).ana, /222\.874,57/);
  assert.match(cal('kira-geliri-vergisi', { konutKira: '180000', isyeriKira: '0', giderTipi: 'goturu', digerGelir: '0' }).ana, /15\.555,00/);
  assert.match(cal('kredi-karti-asgari-odeme', { limit: '50000', borc: '20000' }).ana, /4\.000,00/);
  assert.equal(cal('kredi-karti-taksit-siniri', { bedel: '6000', grup: 'televizyon' }).ana, '4 ay');
  assert.equal(cal('kredi-karti-taksit-siniri', { bedel: '4000', grup: 'televizyon' }).ana, '9 ay');
  assert.equal(cal('kredi-karti-taksit-siniri', { bedel: '30000', grup: 'telefon-yeni' }).ana, 'Taksit yok');
  assert.match(cal('kyk-borcu', { toplam: '120000', taksitSayisi: '36', mezuniyet: '2026-06-15' }).ana, /3\.333,33/);
});

test('Sınav, kamu, yurt dışı ve 2027 tatil hesapları doğru', () => {
  assert.match(cal('ydus-puan', { dogru: '38', yanlis: '10', iptal: '0', kesinti: '0' }).ana, /59,167/);
  assert.match(cal('er-harcligi', { rutbe: 'er', ek: 'normal' }).ana, /1\.434,00/);
  assert.match(cal('er-harcligi', { rutbe: 'onbasi', ek: 'normal' }).ana, /1\.639,00/);
  assert.match(cal('er-harcligi', { rutbe: 'cavus', ek: 'normal' }).ana, /1\.847,00/);
  assert.match(cal('sozlesmeli-er-maasi', { yil: '1', yer: '1' }).ana, /40\.083,42/);
  assert.match(cal('nobet-ucreti', { unvan: '90', normalSaat: '24', acilSaat: '0', icapSaat: '0' }).ana, /3\.377,28/);
  assert.match(cal('ozel-hizmet-tazminati', { kadro: 'gih-1-4' }).ana, /8\.169,57/);
  assert.match(cal('yurtdisi-gundelik', { ulke: 'Almanya', gun: '5', derece: '7', karsilanan: '1', kur: '0' }).ana, /667,5 EUR/);
  assert.equal(cal('kurban-bayrami-tatili', { yil: '2027' }).ana, '5 gün');
  assert.equal(cal('ramazan-bayrami-tatili', { yil: '2027' }).ana, '3 gün');
  assert.equal(cal('yilbasi-tatili', { yil: '2027' }).ana, '3 gün');
  // 2026 brüt 33.030 TL ile: 12 aylık sendikal tazminat brüt 396.360 TL, %0,759 DV = 3.008,37 TL, net 393.351,63 TL
  assert.match(cal('sendikal-ise-baslatmama-tazminati', { tur: 'sendikal', brut: '33030', tazminatAy: '12', bostaAy: '0' }).ana, /393\.351,63/);
  // TMK m.506: 4M tereke, eş (1/4 saklı) + 2 çocuk (3/8 × 1/2 = 3/16 × 2 = 3/8) -> toplam saklı 2,5M, tasarruf nisabı 1,5M
  assert.match(cal('sakli-pay-tenkis', { tereke: '4000000', es: 'evet', cocuk: '2', anneBaba: '0', karsilik: '0' }).ana, /1\.500\.000,00/);
});
