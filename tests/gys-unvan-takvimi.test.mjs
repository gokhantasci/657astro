import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { dugumYolu, planSinavTarihi, sayacMetni } from '../src/lib/gys-motor.ts';

const { kok } = JSON.parse(readFileSync(new URL('../src/data/gys-agac.json',import.meta.url),'utf8'));
const tarih = (id, now, hedef) => {
  const bugun = new Intl.DateTimeFormat('en-CA',{ timeZone:'Europe/Istanbul' }).format(new Date(now));
  const secim = planSinavTarihi(dugumYolu(kok,id),hedef,bugun,Date.parse(now));
  return [secim.tur,secim.tarih,sayacMetni(secim,bugun)];
};
test('Unvan, yanlış kardeş tarihi ve kişisel hedefi geçersiz kılar', () => {
  const now='2026-12-21T10:00:00Z';
  assert.deepEqual(tarih('sgk-memur-2027',now,'2027-04-01'),['resmi','2027-01-23','Sınava 33 gün kaldı']);
  assert.deepEqual(tarih('tkgm-gys-2027',now),['resmi','2027-02-06','Sınava 47 gün kaldı']);
  assert.equal(tarih('dsi-1-10',now)[1],'2027-03-27');
  assert.equal(tarih('meb-ekys-2027',now)[1],'2027-02-21');
  assert.equal(tarih('meb-sef-2023',now)[0],'yok');
});
test('TSİ gece yarısı ve tam başlangıç saati', () => {
  const sgk=t=>tarih('sgk-sef-2027',t);
  assert.equal(sgk('2027-01-22T20:59:59Z')[2],'Sınava 1 gün kaldı');
  assert.equal(sgk('2027-01-22T21:00:00Z')[2],'Sınavınız bugün');
  assert.equal(sgk('2027-01-23T07:14:59Z')[0],'resmi');
  assert.equal(sgk('2027-01-23T07:15:00Z')[0],'yok');
  assert.equal(tarih('dsi-1-10','2027-03-27T07:00:00Z')[0],'yok');
});
test('Tarihsiz, geçersiz ve geçmiş ilan sahte sayaç üretmez', () => {
  for (const sinavTarihi of [undefined,'2025-12-20','2027-02-29','yanlış']) {
    const yol=[{sinavTarihi}];
    assert.equal(planSinavTarihi(yol,undefined,'2026-12-21').tur,'yok');
    assert.equal(planSinavTarihi(yol,'2027-03-01','2026-12-21').tur,'kullanici');
  }
});

test('HMGS oturumları sırayla gelir ve İYÖS ayrı kalır', () => {
  assert.equal(tarih('hmgs','2026-12-21T10:00:00Z')[1],'2027-04-25');
  assert.equal(tarih('hmgs','2027-04-25T21:00:00Z')[1],'2027-09-26');
  assert.equal(tarih('iyos','2026-12-21T10:00:00Z')[1],'2027-09-26');
  assert.equal(tarih('hmgs','2027-09-26T21:00:00Z')[0],'yok');
});
