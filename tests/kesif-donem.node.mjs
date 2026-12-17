// Yeni katsayı dönemi keşif harcırahı haberi: ne zaman üretilir, hangi sayılarla, kaç kez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { yeniDonem, donemVerisi, haberUret } from '../scripts/kesif-donem-haberi.mjs';

const donem = (baslangic, bitis, aylik) => ({ baslangic, bitis, memur_maas_aylik_katsayi: aylik, kaynak: 'https://example.org/genelge.pdf' });
const simdiki = donem('2026-07-01', '2026-12-31', 1.575512);
// Deneme katsayısı; gerçek 2027 değeri değildir.
const ayarlar = { donemler: [donem('2026-01-01', '2026-06-30', 1.387871), simdiki, donem('2027-01-01', '2027-06-30', 2)] };

test('mevcut dönem ve henüz başlamamış dönem için haber üretilmez', () => {
  assert.equal(yeniDonem(ayarlar, '2026-12-17'), null);
  assert.equal(yeniDonem({ donemler: [simdiki] }, '2027-01-10'), null);
});

test('yeni dönem girilince tutarlar yeni katsayıyla hesaplanır', () => {
  const v = donemVerisi(yeniDonem(ayarlar, '2027-01-10'));
  assert.equal(v.donemAdi, 'Ocak–Haziran 2027');
  assert.equal(v.slug, '2027-ocak-haziran-adliye-kesif-harcirahi');
  assert.deepEqual(v.gruplar.map(g => [g.gosterge, g.yeni]), [[275, 550], [200, 400], [150, 300]]);
  assert.equal(v.katip.eski, 315.1);
  assert.equal(v.tavan, 38000);
});

test('katsayı değişmeden bölünen dönem yeni haber sayılmaz', () => {
  const bolunmus = { donemler: [donem('2027-01-01', '2027-02-28', 2), donem('2027-03-01', '2027-06-30', 2)] };
  assert.equal(yeniDonem({ donemler: [simdiki, ...bolunmus.donemler] }, '2027-03-10').donem.baslangic, '2027-01-01');
});

test('haber ve kapak bir kez yazılır; sonraki çalışma dokunmaz', async () => {
  const klasor = mkdtempSync(join(tmpdir(), 'kesif-'));
  try {
    const haber = await haberUret({ ayarlar, bugun: '2027-01-10', klasor });
    const metin = readFileSync(haber, 'utf8');
    assert.match(metin, /^date: "2027-01-10"$/m);
    assert.match(metin, /400,00 TL/);
    assert.match(metin, /657:kesif-donem-otomatik/);   // genel haber paylaşımı bu yazıyı ayrıca göndermez
    assert.ok(existsSync(join(klasor, 'gorseller', 'kapak-kesif-donem-2027-01.webp')));
    writeFileSync(haber, metin + 'elle eklenen satır\n');
    assert.equal(await haberUret({ ayarlar, bugun: '2027-01-11', klasor }), null);
    assert.match(readFileSync(haber, 'utf8'), /elle eklenen satır/);
  } finally { rmSync(klasor, { recursive: true, force: true }); }
});
