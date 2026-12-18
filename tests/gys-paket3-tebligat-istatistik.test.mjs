import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { istanbulTarihBilgisi, kategoriToplulukOzetiHesapla } from '../src/lib/gys-topluluk-istatistik.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PACK_PATH = path.join(ROOT, 'public', 'dosyalar', 'gys-sorular-havuz.json');

const aktifSorular = JSON.parse(fs.readFileSync(PACK_PATH, 'utf8'));
const tebligatSorular = aktifSorular.filter((q) => q.kanun === '7201');
const kartlar = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-kartlar.json'), 'utf8'));
const sureler = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-sureler.json'), 'utf8'));

test('fnd_46d51880: eh-adl-00163 uses Tebligat Yönetmeliği m.33 + m.29/2 + m.31, letter-free, and 0 active 7201 letter leaks', () => {
  const q163 = tebligatSorular.find((q) => q.id === 'eh-adl-00163');
  assert.ok(q163, 'eh-adl-00163 aktif havuzda bulunmalı');
  assert.match(q163.mevzuatUrl, /MevzuatNo=15828&MevzuatTur=7/);
  assert.match(q163.kaynak, /m\.33.*m\.29\/2.*m\.31/);
  assert.ok(q163.maddeler.some((m) => m.kanun === 'tebligat-yon' && m.madde === '33'));
  assert.ok(q163.maddeler.some((m) => m.kanun === 'tebligat-yon' && m.madde === '29'));
  assert.ok(q163.maddeler.some((m) => m.kanun === 'tebligat-yon' && m.madde === '31'));
  assert.doesNotMatch(q163.aciklama, /\b[A-E]\s*(?:şıkkı|seçeneği)/i);
  assert.match(q163.aciklama, /3 ay saklama - 10 gün kapıda kalma/);

  const leaks = tebligatSorular.filter((q) => /\b[A-E]\s*(?:şıkkı\w*|seçeneği\w*)\b/i.test(q.aciklama || ''));
  assert.deepEqual(leaks.map((q) => q.id), [], 'Aktif 7201 sorularında sabit şık harfi kalmamalı');
});

test('fnd_46d51880: yd-008 & all active 7201 single-key questions have valid 5-option stem agreement and >=4 distractors', () => {
  const yd8 = tebligatSorular.find((q) => q.id === 'yd-008');
  assert.ok(yd8);
  assert.doesNotMatch(yd8.soru, /hangileri/i);
  assert.match(yd8.soru, /hangisi doğrudur/i);

  const badPlurals = tebligatSorular.filter(
    (q) => /hangileri/i.test(q.soru) && !/\bI\.\s|\bII\.\s/i.test(q.soru) && q.dogru.length > 1,
  );
  assert.deepEqual(badPlurals.map((q) => q.id), []);

  for (const q of tebligatSorular) {
    assert.ok(q.dogru.length >= 1 && q.yanlis.length >= 4, `${q.id} en az 1 doğru ve 4 yanlış şık taşımalı`);
  }
});

test('fnd_2c794cde: 4 Tebligat flashcards and 4 duration rows match official 7201 & Regulation provisions', () => {
  const kVekil = kartlar.find((k) => k.id === 'krt-7201-tuzel-vekil');
  const kKonut = kartlar.find((k) => k.id === 'krt-7201-usul-ayni-konut');
  const kM21 = kartlar.find((k) => k.id === 'krt-7201-m21');
  const kMazbata = kartlar.find((k) => k.id === 'krt-7201-mazbata');
  assert.ok(kVekil && kKonut && kM21 && kMazbata);

  assert.match(kVekil.acilim, /sanıklara tebliğ/i);
  assert.doesNotMatch(kVekil.ipucu, /GEÇERSİZ/);
  assert.match(kKonut.acilim, /devamlı olarak meslek veya sanatını icra edenler o yerde bulunmadıkları takdirde/i);
  assert.match(kKonut.sinir, /evinde icra edenlerin/i);
  assert.match(kM21.acilim, /yalnız adreste bulunmama hâlinde ve mümkün oldukça/i);
  assert.doesNotMatch(`${kMazbata.ipucu} ${kMazbata.acilim}`, /muhatabın lehine|muhatap lehine/i);
  assert.match(kMazbata.acilim, /birden fazla adresine yer verilemez/i);

  const s25a = sureler.find((s) => s.id === 'sur-7201-25a');
  const s35 = sureler.find((s) => s.id === 'sur-7201-35-son');
  const sSaklama = sureler.find((s) => s.id === 'sur-tebligat-yon-33-saklama');
  const sIhbar = sureler.find((s) => s.id === 'sur-tebligat-yon-33-ihbarname');
  assert.ok(s25a && s35 && sSaklama && sIhbar);

  assert.match(s25a.baslangic, /muhataba tebliğ edildiği tarihten itibaren/i);
  assert.match(s25a.istisna, /1 Aralık.*5 Aralık.*1 Aralık/i);
  assert.match(s35.baslangic, /adrese ulaştığının belgelendiği tarihten itibaren/i);
  assert.equal(sSaklama.sure, '3');
  assert.match(sSaklama.mevzuatUrl, /MevzuatNo=15828&MevzuatTur=7/);
  assert.equal(sIhbar.sure, '10');
  assert.match(sIhbar.mevzuatUrl, /MevzuatNo=15828&MevzuatTur=7/);
});

test('fnd_7f836510: isolated fixture 60 past + 5 current (4 correct) => yearly 5 (80%), total 65 true denominator, separate labels, error=Bilinmiyor, UTC/TSİ boundary', () => {
  const soruIds = ['t7201-01', 't7201-02'];
  const tumZamanlar = {
    't7201-01': { cozum: 64, dogru: 40, yanlis: 24 },
    't7201-02': { cozum: 1, dogru: 0, yanlis: 1 },
  };
  const buYil = {
    't7201-01': { cozum: 4, dogru: 4, yanlis: 0 },
    't7201-02': { cozum: 1, dogru: 0, yanlis: 1 },
  };
  const out = kategoriToplulukOzetiHesapla({
    soruIds,
    soruYuklendi: true,
    tumZamanlarSorular: tumZamanlar,
    buYilSorular: buYil,
    platformYuklendi: true,
    platformGys: { bugun: 5, buHafta: 5, buAy: 5, buYil: 5, buYilDogru: 4, buYilOran: 80, toplam: 65, toplamDogru: 40, toplamOran: 61.5, yil: 2026 },
    yil: 2026,
  });
  assert.equal(out.kategoriBuYil?.cozum, 5);
  assert.equal(out.kategoriBuYil?.oran, 80);
  assert.equal(out.kategoriTumZamanlar.cozum, 65);
  assert.equal(out.kategoriTumZamanlar.dogru, 40);
  assert.equal(out.kategoriTumZamanlar.oran, 62);
  assert.match(out.yillikMetni, /Kategori \(2026\): 5 çözüm, %80 doğru/);
  assert.match(out.kategoriMetni, /Kategori tüm zamanlar: 65 çözüm, %62 doğru \(40\/65\)/);
  assert.match(out.platformMetni, /Tüm GYS platformu \(2026, TSİ\): Bu yıl 5 \(%80\).*Tüm zamanlar 65/);
  assert.equal(out.tutarsizPlatformToplami, false);

  // Stale platform total (0 vs 50 category solves) must NOT show "Tüm zamanlar 0"
  const stale = kategoriToplulukOzetiHesapla({
    soruIds: ['t7201-01'],
    soruYuklendi: true,
    tumZamanlarSorular: { 't7201-01': { cozum: 50, dogru: 32, yanlis: 18 } },
    buYilSorular: null,
    platformYuklendi: true,
    platformGys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0, yil: 2026 },
    yil: 2026,
  });
  assert.equal(stale.tutarsizPlatformToplami, true);
  assert.match(stale.platformMetni, /Tüm zamanlar bilinmiyor/i);
  assert.doesNotMatch(stale.platformMetni, /Tüm zamanlar 0/);

  // Network errors show "Bilinmiyor" — NEVER 0
  const errOut = kategoriToplulukOzetiHesapla({
    soruIds,
    soruYuklendi: false,
    platformYuklendi: false,
    yil: 2026,
  });
  assert.match(errOut.kategoriMetni, /Bilinmiyor/i);
  assert.match(errOut.yillikMetni, /Bilinmiyor/i);
  assert.match(errOut.platformMetni, /Bilinmiyor/i);

  // UTC vs Europe/Istanbul year boundary
  assert.equal(istanbulTarihBilgisi(new Date('2025-12-31T20:59:59Z')).yil, 2025);
  assert.equal(istanbulTarihBilgisi(new Date('2025-12-31T20:59:59Z')).gun, '2025-12-31');
  assert.equal(istanbulTarihBilgisi(new Date('2025-12-31T21:00:00Z')).yil, 2026);
  assert.equal(istanbulTarihBilgisi(new Date('2025-12-31T21:00:00Z')).gun, '2026-01-01');
});

test('Eski çözüm adedi korunur ve eksik doğruluk yüzdesi gösterilmez', () => {
  const out = kategoriToplulukOzetiHesapla({
    soruIds: ['t7201-01'],
    soruYuklendi: true,
    tumZamanlarSorular: { 't7201-01': { cozum: 52, dogru: 33, yanlis: 19 } },
    buYilSorular: { 't7201-01': { cozum: 52, dogru: 1, yanlis: 1, sonucuBilinmeyen: 50, oran: null } },
    platformYuklendi: true,
    platformGys: {
      bugun: 2, buHafta: 52, buAy: 52, buYil: 52, buYilDogru: 1, buYilOran: null,
      buYilSonucuBilinmeyen: 50, toplam: 52, toplamDogru: 33, toplamOran: 63.5, yil: 2026,
    },
    yil: 2026,
  });
  assert.deepEqual(out.kategoriBuYil, { cozum: 52, dogru: 1, yanlis: 1, oran: null });
  assert.equal(out.yillikMetni, 'Kategori (2026): 52 çözüm · doğruluk verisi eksik');
  assert.match(out.platformMetni, /Bu yıl 52 \(doğruluk verisi eksik\)/);
  assert.match(out.kategoriMetni, /52 çözüm · %63 doğru \(33\/52\)/);
});
