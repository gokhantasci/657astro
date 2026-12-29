import assert from 'node:assert/strict';
import { turkceGunAyTarihi } from '../scripts/haberler.mjs';

const bugun = new Date('2026-12-25T12:00:00Z');
assert.equal(turkceGunAyTarihi('25', 'Aralık', '12.01.2027 Tarihli Eğitim Sonu Yazılı Sınav', bugun), '2026-12-25');
assert.equal(turkceGunAyTarihi('25', 'Aralık', '2027 Yılı Tarifesi', bugun), '2026-12-25');
assert.equal(turkceGunAyTarihi('30', 'Aralık', '', new Date('2027-01-03T12:00:00Z')), '2026-12-30');
assert.equal(turkceGunAyTarihi('5', 'Mart', 'duyuru 2025', bugun), '2025-03-05');
console.log('haber tarihi: tamam');

import { ileriYiliDuzelt } from '../scripts/haberler.mjs';
assert.equal(ileriYiliDuzelt({ date: '2027-12-25' }, bugun).date, '2026-12-25');
assert.equal(ileriYiliDuzelt({ date: '2026-12-29' }, bugun).date, '2026-12-29');
