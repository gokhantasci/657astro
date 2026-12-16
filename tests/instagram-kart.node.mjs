import test from 'node:test';
import assert from 'node:assert/strict';
import { olc, satirlaraBol, sigacakPunto, kirp } from '../scripts/instagram-yazi-olcu.mjs';
import { beklentiImzasi } from '../scripts/instagram-hikaye-veri.mjs';

const BASLIKLAR = [
  'Ankara Batı Cumhuriyet Başsavcısı Sayın Murat Özcan Genel Müdürlüğümüzü Ziyaret Etti',
  'Aksaray Sosyal Güvenlik İl Müdürlüğünden Duyuru (Günlük Prim Hesabı Hakkında)',
];

test('başlık satırları DejaVu Serif Bold ölçüsüyle karta sığar', () => {
  // Font dosyasından bağımsız ölçüm: ilk örnek başlık 1 puntoda 30,8 em tutar.
  assert.ok(Math.abs(olc('Ankara Batı Cumhuriyet Başsavcısı Sayın Murat Özcan', 1) - 30.8) < 0.1);
  for (const baslik of BASLIKLAR) for (const s of satirlaraBol(baslik, 968, 60)) assert.ok(olc(s, 60) <= 968, s);
});

test('satıra sığmayan tek kelime puntoyu küçültür, fazla satır “…” ile kırpılır', () => {
  const uzun = 'Değerlendirilmesinedeğerlendirilmesine';
  assert.ok(olc(uzun, sigacakPunto(uzun, 968, 90)) <= 968);
  const k = kirp(satirlaraBol(BASLIKLAR[0], 500, 60), 2, 500, 60);
  assert.equal(k.length, 2);
  assert.ok(k[1].endsWith('…') && olc(k[1], 60) <= 500);
});

test('beklenti imzası yalnız karttaki sayılarla değişir', () => {
  const v = { ilkBeklenen: { yil: 2026, ay: 12, oran: 0.79 }, zam: { memur: 8.301, ssk: 10.36, fark: 3.14 } };
  const ayni = { ...v, anket: 'başka etiket', zam: { ...v.zam, memur: 8.3012 } };
  assert.equal(beklentiImzasi(ayni), beklentiImzasi(v));
  assert.notEqual(beklentiImzasi({ ...v, ilkBeklenen: { ...v.ilkBeklenen, oran: 0.8 } }), beklentiImzasi(v));
});
