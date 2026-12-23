import test from 'node:test';
import assert from 'node:assert/strict';
import { gunlukPlan, hedefMetni, hedefOku } from '../src/lib/onparmak-gunluk-plan.ts';

const simdi = Date.parse('2026-12-23T12:00:00+03:00');
const an = (dk, gun = 0) => new Date(simdi - gun * 86_400_000 + dk * 60_000).toISOString();
const ogeler = (n, bas) => Array.from({ length: n }, (_, i) => ({ ad: `Metin ${i + 1}`, t: bas + i, k: 250 + i * 5 }));
const gruplar = [
  { id: 'pgm-2026', ogeler: ogeler(10, 0) },
  { id: 'cte-2026', ogeler: ogeler(10, 0) }, // aynı metinler
  { id: 'tekerlemeler', ogeler: ogeler(5, 50) },
];
const bosTel = { tuslar: {}, ikililer: {}, oturumSayisi: 0, toplamVurus: 0, guncelleme: '' };
const tel = { ...bosTel, ikililer: Object.fromEntries(['ra', 'kl', 'şı'].map((h, i) => [h, { emaMs: 400 - i, adet: 8, hata: 0, ayniParmak: false }])) };
const deneme = (dk, ek = {}) => ({ tarih: an(dk), grupId: 'pgm-2026', metinIdx: 2, metin: 'm', grup: 'g', sure: 180, net: 80, dogru: 80, hatali: 2,
  atlanan: 0, dks: 27, dogruluk: 96, basarili: false, klavye: 'f', tur: 'sinav', yontem: 'standart', yazilanKelime: 84, ...ek });
const plan = (gecmis, ek = {}) => gunlukPlan({ gecmis, telemetri: tel, duzen: 'f', gruplar, hataliKelime: 0, simdi, ...ek });

test('ilk açılışta yalnız ölçüm adımı açıktır ve sınav metni gösterir', () => {
  const p = plan([]);
  assert.deepEqual(p.adimlar.map((a) => a.durum), ['sirada', 'bekliyor', 'bekliyor']);
  assert.match(p.sirada.href, /id=(zabit-katibi-2026|cte-2026)-\d+&sure=180&mod=imlasiz&klavye=f&oturum=sinav&plan=1/);
  assert.equal(p.adimlar[1].href, undefined);
  assert.equal(p.hafta.gun, 0);
});

test('ölçümden sonra yavaş geçişler, düşük doğrulukta hatalı kelimeler, veri azken hece önerilir', () => {
  assert.match(plan([deneme(-30)]).sirada.href, /yontem=zayif-ikili&sure=300/);
  assert.match(plan([deneme(-30, { dogruluk: 82 })], { hataliKelime: 9 }).sirada.href, /yontem=hatali-kelimeler/);
  const az = plan([deneme(-30)], { telemetri: bosTel }).sirada;
  assert.match(az.href, /yontem=hece/);
  assert.match(az.neden, /henüz yeterli ölçüm yok/);
});

test('aktarım adımı hiç çalışılmamış metni seçer, tekrar yayımlanan aynı metni yeni saymaz', () => {
  const calisilan = Array.from({ length: 9 }, (_, i) => deneme(-600 + i, { metinIdx: i, klavye: 'q' }));
  const p = plan([...calisilan, deneme(-30, { metinIdx: 2 }), deneme(-20, { tur: 'calisma', yontem: 'zayif-ikili', sure: 300 })]);
  assert.equal(p.sirada.id, 'aktarim');
  assert.match(p.sirada.href, /-10&sure=180/);
});

test('üç adım bitince fark dürüstçe yazılır; aynı metni yineleme aktarım sayılmaz', () => {
  const ilk = [deneme(-30), deneme(-20, { tur: 'calisma', yontem: 'zayif-ikili', sure: 300 })];
  assert.equal(plan([...ilk, deneme(-10)]).sirada.id, 'aktarim');
  const p = plan([...ilk, deneme(-10, { metinIdx: 5, net: 86 })]);
  assert.equal(p.sirada, null);
  assert.match(p.ozet, /80 netten 86 nete çıktınız.*dalgalanma/);
});

test('başka düzen, dünkü kayıt, yarım kalan deneme ve ders bugünkü ölçüm olmaz', () => {
  for (const k of [deneme(-30, { klavye: 'q' }), deneme(0, { tarih: an(0, 1) }), deneme(-30, { yazilanKelime: 6 }), deneme(-30, { tur: 'ders' }), deneme(-30, { sure: 60 })])
    assert.equal(plan([k]).sirada.id, 'olcum');
  assert.deepEqual(plan([deneme(0, { tarih: an(0, 1), net: 70 }), deneme(-30, { net: 90 })]).hafta, { gun: 2, ortancaNet: 80 });
});

test('metin listesi gelmezse plan yine çalışır; hedef bozuksa yok sayılır', () => {
  assert.match(plan([], { gruplar: [] }).sirada.href, /\/sinav\/\?sure=180/);
  assert.deepEqual(hedefOku({ getItem: () => '{"tarih":"yarın","net":-3}' }), { tarih: undefined, net: undefined });
  assert.deepEqual(hedefOku({ getItem: () => 'bozuk' }), {});
  assert.equal(hedefMetni({ tarih: '2027-01-02', net: 115 }, 90, simdi), 'Sınava 10 gün · Hedef 115 net · 25 net kaldı');
  assert.equal(hedefMetni({ tarih: '2026-12-01' }, 0, simdi), '');
});
