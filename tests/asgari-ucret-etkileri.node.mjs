import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { asgariUcretEtkileriHesapla } from '../src/lib/asgari-ucret-etkileri.mjs';
import { asgariUcretHaberleriniEsitle } from '../scripts/asgari-ucret-haberi.mjs';

test('2026 ve %30 senaryosu (42.939 TL brüt) görseldeki 21 kalemle birebir örtüşür', () => {
  const eski = { etiket: '2026', brut: 33030, net: 28075.5 };
  const yeni = { etiket: '2027 (%30)', brut: 42939, net: 36498.15 };
  const r = asgariUcretEtkileriHesapla(eski, yeni);
  const byId = Object.fromEntries(r.satirlar.map((s) => [s.id, s]));

  // [eskiTutar, yeniTutar] — görseldeki değerlerle 1 kuruş tolerans (yuvarlama farkı)
  const beklenen = {
    'kidem-1-yil': [33030.00, 42939.00],
    'issizlik-en-dusuk': [13111.72, 17045.24],
    'issizlik-en-yuksek': [26223.44, 34090.47],
    'gss-aylik': [1981.80, 2576.34],
    'gss-yillik': [23781.60, 30916.08],
    'istege-bagli-en-dusuk': [10899.90, 14169.87],
    'istege-bagli-en-yuksek': [98099.10, 127528.83],
    'bagkur-en-dusuk': [11808.23, 15350.69],
    'bes-kesintisi': [990.90, 1288.17],
    'ev-hizmeti-10-fazla': [426.64, 554.63],
    'ev-hizmeti-10-az': [22.02, 28.63],
    'ev-hizmeti-aylik': [12799.13, 16638.86],
    'dogum-gunluk-en-dusuk': [352.32, 458.02],
    'dogum-aylik-en-dusuk': [10569.60, 13740.48],
    'dogum-gunluk-en-yuksek': [3170.88, 4122.14],
    'dogum-aylik-en-yuksek': [95126.40, 123664.32],
    'diger-gunluk-en-dusuk': [495.45, 644.09],
    'diger-aylik-en-dusuk': [14863.50, 19322.55],
    'diger-gunluk-en-yuksek': [4459.05, 5796.77],
    'diger-aylik-en-yuksek': [133771.50, 173902.95],
    'stajyer-maasi': [8422.65, 10949.45],
  };

  assert.equal(r.satirlar.length, 21);
  for (const [id, [e, y]] of Object.entries(beklenen)) {
    assert.ok(byId[id], `Eksik kalem: ${id}`);
    assert.ok(Math.abs(byId[id].eskiTutar - e) <= 0.01, `${id} eski: ${byId[id].eskiTutar} != ${e}`);
    assert.ok(Math.abs(byId[id].tutar - y) <= 0.01, `${id} yeni: ${byId[id].tutar} != ${y}`);
  }
});

test('yeni ara zam dönemi eklendiğinde otomatik haber dosyası üretilir ve güncellenir', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '657-asgari-haber-'));
  try {
    const veriYolu = path.join(tmp, 'asgari-ucret-donemleri.json');
    const yaziDizini = path.join(tmp, 'yazilar');
    fs.mkdirSync(yaziDizini, { recursive: true });
    fs.writeFileSync(veriYolu, JSON.stringify({
      donemler: [
        { id: '2026-01-01', yil: 2026, etiket: '2026', tur: 'yillik', yururluk: '2026-01-01', brut: 33030, net: 28075.5, durum: 'kesin' },
        { id: '2027-01-01', yil: 2027, etiket: '2027', tur: 'yillik', yururluk: '2027-01-01', net: 36521, durum: 'hesaplanan', duyuruTarihi: '2026-12-22' },
        { id: '2027-07-01', yil: 2027, etiket: '2027 Temmuz', tur: 'ara-zam', yururluk: '2027-07-01', net: 41000, durum: 'hesaplanan', duyuruTarihi: '2027-06-25' },
      ],
    }));

    const r1 = asgariUcretHaberleriniEsitle({ veriYolu, tekilYolu: null, yaziDizini });
    assert.equal(r1.length, 2);
    const araZamDosya = path.join(yaziDizini, '2027-temmuz-ara-zam-asgari-ucret-aciklandi.md');
    assert.ok(fs.existsSync(araZamDosya));
    const md = fs.readFileSync(araZamDosya, 'utf8');
    assert.ok(md.includes('41.000,00 TL'));
    assert.ok(md.includes('<!-- ASGARI-TABLO:BASLA -->'));
    assert.ok(md.includes('Stajyer Maaşı'));

    // Tekrar çalıştırmak değişiklik yapmamalı.
    const r2 = asgariUcretHaberleriniEsitle({ veriYolu, tekilYolu: null, yaziDizini });
    assert.equal(r2.length, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
