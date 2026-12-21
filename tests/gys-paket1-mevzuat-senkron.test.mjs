import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PACK_PATH = path.join(ROOT, 'public', 'dosyalar', 'gys-sorular-havuz.json');
const DURUM_JSON_PATH = path.join(ROOT, 'docs', 'gys-durum.json');

const soruDosyalari = fs.readdirSync(DATA_DIR).filter((f) => /^gys-sorular.*\.json$/.test(f)).sort();
const tumSorular = soruDosyalari.flatMap((f) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8')));
const aktifSorular = JSON.parse(fs.readFileSync(PACK_PATH, 'utf8'));
const aktifById = new Map(aktifSorular.map((q) => [q.id, q]));
const tumById = new Map(tumSorular.map((q) => [q.id, q]));
const sureler = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-sureler.json'), 'utf8'));
const durum = JSON.parse(fs.readFileSync(DURUM_JSON_PATH, 'utf8'));

// 40 distinct API passive/quarantined IDs across fnd_06d79ea4, fnd_ac634bd9, fnd_79b95b5b, fnd_026784fb
const PASSIVE_40_IDS = [
  // 29 from 15.12 20:00 Dot snapshot
  'eh-adl-07822', 'eh-adl-07820', 'eh-adl-07824', 'eh-adl-07660', 'eh-adl-07821', 'eh-adl-07777', 'eh-adl-06027',
  'akdeniz-657-090', 'eh-adl-05960', 'eh-adl-05961', 'eh-adl-05962', 'eh-adl-05957', 'eh-adl-05959', 'eh-adl-05958',
  'eh-adl-05956', 'eh-adl-06009', 'eh-adl-05966', 'eh-adl-05967', 'akdeniz-657-065', 'eh-adl-06568',
  'eh-adl-05437', 'eh-adl-05443', 'eh-adl-05442', 'eh-adl-05438', 'eh-adl-05439', 'eh-adl-05440', 'eh-adl-05444',
  'eh-adl-06512', 'eh-adl-05395',
  // 11 from 16.12 00:00 1CBK mülga/iptal snapshot
  'eh-adl-07247', 'eh-adl-07259', 'eh-adl-07287', 'eh-adl-07288', 'eh-adl-07289', 'eh-adl-07290',
  'eh-adl-07368', 'eh-adl-07369', 'eh-adl-07370', 'eh-adl-07371', 'eh-adl-07372',
];

test('fnd_06d79ea4 + fnd_026784fb: all 40 API passive/quarantined IDs and eh-adl-06676 are absent from active pool', () => {
  assert.equal(new Set(PASSIVE_40_IDS).size, 40);
  for (const id of [...PASSIVE_40_IDS, 'eh-adl-06676']) {
    assert.equal(aktifById.has(id), false, `${id} aktif pakette bulunmamalı`);
    const src = tumById.get(id);
    assert.ok(src, `${id} kaynak dosyada izlenebilir olmalı`);
    assert.equal(src.pasif, true, `${id} kaynakta pasif=true olmalı`);
    assert.ok(src.pasifNeden, `${id} pasifNeden taşımalı`);
  }
});

test('K-1155: 07362 gerekçesi değişken şık harfine değil m.33/5 hükmüne bağlı', () => {
  const id = 'eh-adl-07362';
  const source = tumById.get(id);
  const active = aktifById.get(id);
  assert.equal(source.madde, '1-cbk m. 33/5');
  assert.equal(source.dogru.length, 1);
  assert.ok(source.mevzuatAlinti.includes(source.dogru[0]));
  assert.equal(active.aciklama, source.aciklama);
  assert.match(active.aciklama, /33\/5.*çalışma grupları oluşturabilir/);
  assert.match(active.aciklama, /33\/3.*2023\/180.*iptal edilmiştir/);
  assert.doesNotMatch(active.aciklama, /öncelikle|[A-E] seçeneği/i);
});

test('fnd_026784fb: 1CBK CK 183 explanation updates (07300, 07314) active and all 1cbk-adaletmerkez records remain passive', () => {
  const q7300 = aktifById.get('eh-adl-07300');
  const q7314 = aktifById.get('eh-adl-07314');
  assert.ok(q7300 && q7314);
  assert.match(q7300.aciklama, /183 sayılı CBK/i);
  assert.match(q7300.aciklama, /Yerel Yönetim ve Afet Politikaları/i);
  assert.match(q7314.aciklama, /183 sayılı CBK/i);
  assert.match(q7314.aciklama, /Tarım ve Gıda Politikaları Kurulu/i);
  assert.match(q7314.aciklama, /Sosyal ve Gençlik/i);

  const activeCbkAdalet = aktifSorular.filter((q) => /^1cbk-adaletmerkez-/i.test(q.id));
  assert.equal(activeCbkAdalet.length, 0, '1cbk-adaletmerkez pasif kalmalı');
});

test('fnd_ac634bd9: 657 m.104/F (daily) vs Ek m.43 (weekly) vs m.104/A (koruyucu aile 10g / evlat edinme 8h) parity', () => {
  const q6572 = aktifById.get('eh-adl-06572');
  assert.ok(q6572);
  assert.match(q6572.soru, /günlük çalışma süresinin yarısı/i);
  assert.doesNotMatch(q6572.soru, /haftalık çalışma süresinin yarısı/i);
  assert.match(q6572.aciklama, /Ek 43/i);
  assert.doesNotMatch(q6572.aciklama, /\b[A-E] seçeneği\b/i);

  const qKapsam62 = aktifById.get('kapsam-a-062');
  assert.ok(qKapsam62);
  assert.match(qKapsam62.soru, /ek 43/i);
  assert.match(qKapsam62.soru, /süt izni bakımından/i);
  assert.doesNotMatch(qKapsam62.soru, /aşağıdakilerden hangisi verilir/i);

  const dotFoster = aktifById.get('dot-657-104a-koruyucu-aile-20261215-01');
  assert.ok(dotFoster, 'dot-657-104a-koruyucu-aile-20261215-01 aktif havuzda tekil bulunmalı');
  assert.equal(aktifSorular.filter((q) => q.id === 'dot-657-104a-koruyucu-aile-20261215-01').length, 1);
  assert.equal(dotFoster.kanun, '657');
  assert.equal(dotFoster.bolum, '657:temel');
  assert.ok(dotFoster.guven >= 95);
  assert.match(dotFoster.dogru[0], /On gün.*Sekiz hafta/i);
  assert.match(dotFoster.kaynak, /20260501-1\.htm/);

  // 104/A & 104/F duration table rows exist
  const sur104a = sureler.find((s) => s.id === 'sur-657-104a');
  const sur104f = sureler.find((s) => s.id === 'sur-657-104f-ek43');
  assert.ok(sur104a && /8\+16/.test(sur104a.sure) && /10 gün/.test(sur104a.sure));
  assert.ok(sur104f && /GÜNLÜK/.test(sur104f.istisna) && /HAFTALIK/.test(sur104f.istisna));
});

test('fnd_79b95b5b: 7573 m.1 (657 m.56), m.2 (m.57 mülga) and m.3 (m.127/2 6-month boundary) active checks', () => {
  for (const id of ['eh-adl-05393', 'eh-adl-05394', 'eh-adl-05402', 'eh-adl-06511', 'md-1297', 'md-1298']) {
    assert.ok(aktifById.has(id), `${id} aktif olmalı`);
  }
  const q5393 = aktifById.get('eh-adl-05393');
  assert.match(q5393.soru, /bir uyarma ve bir kınama/i);
  assert.match(q5393.aciklama, /7573/);

  const q5394 = aktifById.get('eh-adl-05394');
  assert.match(q5394.dogru[0], /Kamu Personel Bilgi Sisteminin bulunduğu kuruma derhal/i);
  assert.doesNotMatch(q5394.dogru[0], /Devlet Personel Başkanlığı/i);

  const q5402 = aktifById.get('eh-adl-05402');
  assert.doesNotMatch(q5402.dogru[0], /memuriyetle bağdaşmayan/i);

  const q6511 = aktifById.get('eh-adl-06511');
  assert.doesNotMatch(q6511.yanlis.join(' '), /teklifi ve.*onayı/i);

  // Zero active 657 questions claim old m.56 "memuriyetle bağdaşmayacak" or repealed m.57 as active rule
  const badM56M57 = aktifSorular.filter((q) =>
    q.kanun === '657' &&
    (/memuriyetle bağdaşmay/i.test(`${q.soru} ${q.dogru.join(' ')} ${q.aciklama}`) ||
      /Madde 57(?!,\s*7573)/i.test(`${q.soru} ${q.aciklama}`))
  );
  assert.deepEqual(badM56M57.map((q) => q.id), []);

  // 7573 m.3 (657 m.127/2) 6-month judicial annulment re-penalty rule present in questions & duration table
  const q1297 = aktifById.get('md-1297');
  assert.match(q1297.aciklama, /7573.*altı ay/i);
  const sur127 = sureler.find((s) => s.id === 'sur-657-127');
  assert.ok(sur127 && /7573/.test(sur127.istisna) && /6 ay/.test(sur127.istisna));
});

test('fnd_06d79ea4: zero active 657 questions teach outdated 16-week (8+8) maternity leave as correct', () => {
  const outdatedAnalik = aktifSorular.filter((q) => {
    if (q.kanun !== '657') return false;
    const correctBlob = `${q.dogru.join(' ')} ${q.aciklama}`;
    return /(?:doğumdan sonra (?:sekiz|8) hafta|toplam (?:on altı|16) hafta|8\s*\+\s*8\s*hafta)/i.test(correctBlob);
  });
  assert.deepEqual(outdatedAnalik.map((q) => q.id), []);
});

test('fnd_5a9922af: 24 koruyucu aile/çocuk koruma records reclassified out of 657:disiplin and kept passive', () => {
  const wrong657Koruyucu = tumSorular.filter((q) =>
    (q.kanun === '657' || q.bolum === '657:disiplin') &&
    q.id !== 'dot-657-104a-koruyucu-aile-20261215-01' &&
    /koruyucu aile/i.test(`${q.soru} ${q.aciklama || ''}`)
  );
  assert.deepEqual(wrong657Koruyucu.map((q) => q.id), [], '657:disiplin altında koruyucu aile kaydı kalmamalı');

  const q5395 = tumById.get('657-disiplin-2609-2cd8923b');
  assert.ok(q5395);
  assert.equal(q5395.kanun, 'magdur-cocuk-aile');
  assert.equal(q5395.bolum, '5395:cocuk-koruma');
  assert.equal(q5395.pasif, true);
  assert.match(q5395.mevzuatAlinti, /5395 sayılı Çocuk Koruma Kanunu m\.5\/1-c/);

  const recs2828 = tumSorular.filter((q) => q.kanun === '2828' && q.bolum === '2828:kapsam-disi-bekleyen');
  assert.equal(recs2828.length, 23);
  for (const r of recs2828) {
    assert.equal(r.pasif, true, `${r.id} pasif kalmalı`);
    assert.equal(r.bolum, '2828:kapsam-disi-bekleyen');
    assert.doesNotMatch(r.mevzuatAlinti || '', /Devlet memurları, bu kanunda gösterilen süre/i);
    assert.doesNotMatch(r.mevzuatUrl || '', /MevzuatNo=657/);
    assert.ok((r.maddeler || []).every((m) => m.kanun !== '657'));
  }
});

test('fnd_e4d6f421: docs/gys-durum.json exact 0-diff match with active packaged JSON & SHA-256', () => {
  const packSha = createHash('sha256').update(fs.readFileSync(PACK_PATH)).digest('hex');
  assert.equal(durum.toplam.aktif, aktifSorular.length);
  assert.equal(durum.toplam.benzersizAktif, new Set(aktifSorular.map((q) => q.id)).size);
  assert.equal(durum.paketDogrulama.aktif, aktifSorular.length);
  assert.equal(durum.paketDogrulama.kaynakSha256, packSha);
  assert.equal(durum.paketDogrulama.paketSha256, packSha);
});
