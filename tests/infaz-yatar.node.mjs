import test from 'node:test';
import assert from 'node:assert/strict';
import { infazYatarHesapla as h, tutuklulukGunu } from '../src/lib/infaz-yatar.ts';

// Beklenen değerler 5275 sayılı Kanun ve Açık Ceza İnfaz Kurumlarına Ayrılma Yönetmeliği’nden elle hesaplandı.
const Y = 365;

test('süreli hapis: 4 yıl 2 ay, genel oran, 90 gün tutukluluk', () => {
  const r = h({ ceza: { yil: 4, ay: 2 }, sucTarihi: '2026-05-01', mahsupGun: 90, infazBaslangic: '2026-11-01' });
  assert.equal(r.toplamGun, 1520);
  assert.equal(r.kosulluGun, 760);
  assert.equal(r.kurumGun, 395);
  assert.equal(r.kalanKurumGun, 305);
  assert.equal(r.tarihler.denetimliSerbestlik, '2027-09-02');
  assert.equal(r.adimlar.length, 3);
});

test('müebbet 24, ağırlaştırılmış müebbet 30 yıl; açığa ayrılma ve denetimli serbestlik', () => {
  const m = h({ cezaTuru: 'muebbet', sucTuru: 'kasten-oldurme', sucTarihi: '2024-06-15', infazBaslangic: '2026-01-01' });
  assert.deepEqual([m.kosulluGun, m.kurumGun, m.kapaliGun, m.acikGun, m.denetimliGun], [24 * Y, 23 * Y, 19 * Y, 4 * Y, Y]);
  assert.equal(m.omurBoyu, true);
  assert.equal(m.tarihler.hakederekTahliye, null);
  assert.equal(m.denetimSuresiGun, 24 * Y);
  const a = h({ cezaTuru: 'agirlastirilmis', sucTuru: 'kasten-oldurme', sucTarihi: '2026-06-15' });
  assert.deepEqual([a.kosulluGun, a.kurumGun, a.kapaliGun, a.denetimliGun, a.acik.durum], [30 * Y, 30 * Y, 30 * Y, 0, 'yok']);
});

test('müebbette örgüt, çocuğa karşı suç, m. 108/9 ve tekerrür süreleri', () => {
  const k = (x) => h({ cezaTuru: 'muebbet', sucTuru: 'kasten-oldurme', sucTarihi: '2024-06-15', ...x }).kosulluGun / Y;
  const a = (x) => k({ cezaTuru: 'agirlastirilmis', ...x });
  assert.deepEqual([k({ orgutFaaliyeti: true }), a({ orgutFaaliyeti: true }), k({ sucTuru: 'teror' })], [30, 36, 30]);
  assert.deepEqual([k({ cocugaKarsi: true }), a({ cocugaKarsi: true }), a({ sucTuru: 'cinsel-nitelikli' })], [33, 39, 39]);
  assert.deepEqual([k({ tekerrur: 'birinci' }), a({ tekerrur: 'ikinci' })], [33, 39]);
  // m. 108/2: eklenen süre tekerrüre esas cezayı aşamaz.
  assert.equal(k({ tekerrur: 'birinci', tekerrureEsasGun: 2 * Y }), 26);
  assert.equal(k({ tekerrur: 'ikinci', tekerrureEsasGun: 2 * Y }), 33);
});

test('birden fazla cezada her ceza kendi oranıyla toplanır ve üst sınır uygulanır', () => {
  const iki = (a, b, x = {}) => h({ sucTarihi: '2024-06-15', ...a, ekCezalar: [{ sucTarihi: '2024-06-15', ...b }], ...x });
  assert.equal(iki({ ceza: { yil: 4 } }, { ceza: { yil: 3 }, sucTuru: 'iskence' }).kosulluGun, 2 * Y + 2 * Y);
  assert.equal(iki({ ceza: { yil: 40 } }, { ceza: { yil: 30 } }).kosulluGun, 28 * Y);
  assert.equal(iki({ ceza: { yil: 30 }, sucTuru: 'kasten-oldurme' }, { ceza: { yil: 20 }, sucTuru: 'uyusturucu-ticareti' }).kosulluGun, 32 * Y);
  assert.equal(iki({ cezaTuru: 'agirlastirilmis' }, { ceza: { yil: 20 } }).kosulluGun, 36 * Y);
  assert.equal(iki({ cezaTuru: 'muebbet' }, { ceza: { yil: 4 } }).kosulluGun, 26 * Y);
  assert.equal(iki({ cezaTuru: 'muebbet' }, { cezaTuru: 'muebbet' }).kosulluGun, 30 * Y);
  assert.equal(iki({ cezaTuru: 'agirlastirilmis' }, { cezaTuru: 'muebbet' }, { orgutFaaliyeti: true }).kosulluGun, 40 * Y);
  // Yönetmelik m. 6/3: en sınırlayıcı suç açığa ayrılmayı belirler.
  const r = iki({ ceza: { yil: 12 } }, { ceza: { yil: 12 }, sucTuru: 'cinsel-nitelikli' });
  assert.equal(r.acik.kalaYil, 3);
  assert.equal(r.acik.kalaAz, true);
  assert.equal(r.ds.ekGun, 0);
});

test('çocuk hükümlü: oran 2/3, eğitimevi ve yaşa göre gün sayımı', () => {
  const c = { dogumTarihi: '2012-01-01', sucTarihi: '2026-03-01', infazBaslangic: '2026-06-01' };
  // 15 yaşına (01.01.2027) kadar 214 gün: K + (K − 365) ≥ 730 → K = 548.
  const r = h({ ceza: { yil: 4 }, ...c });
  assert.deepEqual([r.kosulluGun, r.yasKazanimGun, r.kurumGun, r.acik.durum], [548, 182, 183, 'egitimevi']);
  assert.deepEqual(h({ ceza: { yil: 9 }, sucTuru: 'uyusturucu-ticareti', ...c, infazBaslangic: undefined }).oran, [2, 3]);
  // 18.08.2026 ve sonrasındaki sayılan suçlarda iki gün kuralı yok; öncekilerde lehe kural sürer.
  const u = (sucTarihi) => h({ ceza: { yil: 4 }, sucTuru: 'uyusturucu-ticareti', dogumTarihi: '2012-01-01', sucTarihi, infazBaslangic: '2026-09-01' }).yasKazanimGun;
  assert.equal(u('2026-08-20'), 0);
  assert.ok(u('2026-08-01') > 0);
  // Geçici m. 6/4: 15 yaşına kadar bir gün üç gün; 30 gün tutukluluk 60 gün kazandırır.
  const e = h({ ceza: { yil: 4 }, dogumTarihi: '2005-01-01', sucTarihi: '2019-06-01', tutukluluk: [{ baslangic: '2019-06-10', bitis: '2019-07-10' }], infazBaslangic: '2026-11-11' });
  assert.deepEqual([e.mahsupGun, e.yasKazanimGun, e.kosulluGun], [30, 60, 670]);
  assert.equal(h({ ceza: { yil: 4 }, tekerrur: 'ikinci', ...c }).oran[1], 2);
  assert.throws(() => h({ cezaTuru: 'muebbet', ...c }), /TCK m\. 31/);
  assert.throws(() => h({ ceza: { yil: 1 }, dogumTarihi: '2016-01-01', sucTarihi: '2026-03-01' }), /12 yaşını/);
});

test('özel durumlar: 65 yaş üstü ağır hasta, deprem ve MİT Kanunu', () => {
  const g = { ceza: { yil: 20 }, ozelDurum: 'agir-hasta-65' };
  assert.equal(h({ ...g, sucTarihi: '2019-01-01' }).kurumGun, 0);
  assert.equal(h({ ...g, sucTarihi: '2024-01-01' }).kurumGun, 7 * Y);
  const d = h({ ceza: { yil: 8 }, sucTuru: 'deprem-oldurme', sucTarihi: '2023-02-06' });
  assert.equal(d.ds.ekGun, 0);
  assert.equal(h({ ceza: { yil: 5 }, sucTuru: 'deprem-oldurme', sucTarihi: '2023-02-06' }).acik.durum, 'dogrudan');
  assert.deepEqual(h({ ceza: { yil: 6 }, sucTuru: 'mit', sucTarihi: '2024-01-01' }).oran, [2, 3]);
});

test('4 Haziran 2025 sonrası onda bir ve en az 5 gün', () => {
  assert.equal(h({ ceza: { yil: 1 }, sucTarihi: '2025-06-04' }).kurumGun, 19);
  assert.equal(h({ ceza: { ay: 2 }, sucTarihi: '2025-06-04' }).kurumGun, 5);
  assert.equal(h({ ceza: { yil: 1 }, sucTarihi: '2025-06-03' }).kurumGun, 0);
});

test('tutukluluk günü: çıkış günü sayılmaz, aynı gün bırakılan 1 gün', () => {
  assert.equal(tutuklulukGunu({ baslangic: '2026-01-01', bitis: '2026-01-31' }), 30);
  assert.equal(tutuklulukGunu({ baslangic: '2026-01-01', bitis: '2026-01-01' }), 1);
  assert.throws(() => tutuklulukGunu({ baslangic: '2026-01-02', bitis: '2026-01-01' }));
});
