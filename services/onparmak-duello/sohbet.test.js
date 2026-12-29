'use strict';
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const { sohbetKur, denetle, takmaAd } = require('./sohbet');

test('küfür ve kaçamak yazımlar engellenir', () => {
  for (const m of ['siktir git', 'S1KT1R', 's i k t i r', 'siktiiiir lan', 'amk', 'amına koyayım', 'aminakoyim', 'orospu cocugu', 'serefsiz herif', 'göt', 'yarrrrak', 'o.r.o.s.p.u'])
    assert.strictEqual(denetle(m), 'Mesajda uygunsuz ifade var.', m);
});

test('olağan cümleler engellenmez', () => {
  for (const m of ['Sık sık çalışıyorum', 'sikke koleksiyonu', 'Ama bugün 90 kelime yazdım', 'amcam kâtip', 'dosyayı götürdüm', 'Amina Hanım merhaba', 'ananas sevmem',
    '3 dakikada 145 kelime, 2026 sınavı', 'yaratıcı bir yöntem', 'got it', 'am\u0131r bey', 'İngilizce ve ğ tuşu zor', 'saat 14.30 gibi', 'a b c d klavye'])
    assert.strictEqual(denetle(m), null, m);
});

test('bağlantı ve kişisel veri engellenir', () => {
  assert.match(denetle('bak www.ornek.com'), /Bağlantı/);
  assert.match(denetle('ornek.com.tr adresine gel'), /Bağlantı/);
  assert.match(denetle('a@b.com yaz'), /E-posta/);
  assert.match(denetle('beni ara 0 532 000 00 00'), /numarası/);
  assert.match(denetle('x'.repeat(201)), /200/);
});

test('takma ad kimlikten sabit türer', () => {
  assert.strictEqual(takmaAd('abc'), takmaAd('abc'));
  assert.notStrictEqual(takmaAd('abc'), takmaAd('abd'));
});

test('gönderme, hız sınırı ve bildirimle gizleme', async (t) => {
  const app = express();
  app.use(express.json());
  sohbetKur(app);
  const s = app.listen(0, '127.0.0.1');
  t.after(() => s.close());
  await new Promise((r) => s.once('listening', r));
  const url = `http://127.0.0.1:${s.address().port}/api/sohbet`;
  const gonder = (metin, ip) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-real-ip': ip }, body: JSON.stringify({ kimlik: 'deneme-kimlik', metin }) });
  const ilk = await gonder('Merhaba herkese', '1.1.1.1');
  assert.strictEqual(ilk.status, 200);
  const { mesajlar } = await ilk.json();
  assert.deepStrictEqual(Object.keys(mesajlar[0]).sort(), ['ad', 'at', 'id', 'metin']);
  assert.strictEqual((await gonder('ikinci', '1.1.1.1')).status, 429);
  assert.strictEqual((await gonder('başkası', '2.2.2.2')).status, 200);
  for (const ip of ['3.3.3.3', '4.4.4.4', '4.4.4.4']) await fetch(`${url}/${mesajlar[0].id}/bildir`, { method: 'POST', headers: { 'x-real-ip': ip } });
  assert.strictEqual((await (await fetch(url)).json()).mesajlar.length, 2);
  await fetch(`${url}/${mesajlar[0].id}/bildir`, { method: 'POST', headers: { 'x-real-ip': '5.5.5.5' } });
  assert.deepStrictEqual((await (await fetch(url)).json()).mesajlar.map((m) => m.metin), ['başkası']);
});
