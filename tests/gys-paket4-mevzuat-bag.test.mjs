import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { sinavKimligi, yayinaAcilabilir } from '../src/lib/gys-sinav-kaydi.ts';

const oku = (yol) => JSON.parse(readFileSync(new URL('../' + yol, import.meta.url), 'utf8'));

const magdur = oku('src/data/gys-sorular-eh-magdur-aile.json');
const c25 = oku('src/data/gys-sorular-cikmis-2025.json');
const agac = oku('src/data/gys-agac.json');
const sinavKayitlari = oku('src/data/gys-sinav-kayitlari.json');
const kaynakSicili = oku('src/data/gys-kaynak-sicili.json');
const havuz = oku('public/dosyalar/gys-sorular-havuz.json');

test('fnd_36464788: tüm 458 aktif 6284 yönetmelik sorusu ayrı yönetmelik normu ve PDF sayfasına bağlıdır', () => {
  const gruplar = [
    ['eh-adl-6284-uygulama-ckkstd40', '6284-uygulama-yon', 159],
    ['eh-adl-6284tt-det', '6284-teknik-takip-yon', 119],
    ['eh-adl-sonim-ckkstd40', '6284-sonim-yon', 180],
  ];
  let toplam = 0;
  for (const [onek, beklenenKanun, beklenenAdet] of gruplar) {
    const mevzuat = oku(`public/dosyalar/gys-mevzuat/${beklenenKanun}.json`);
    const kaynakMaddeleri = new Set(mevzuat.maddeler.filter((m) => m.fikralar.length).map((m) => m.no));
    const aktifler = magdur.filter((q) => !q.pasif && q.id.startsWith(onek));
    assert.equal(aktifler.length, beklenenAdet, onek);
    toplam += aktifler.length;
    for (const q of aktifler) {
      assert.doesNotMatch(q.mevzuatUrl || '', /MevzuatNo=6284&MevzuatTur=1/, q.id);
      assert.doesNotMatch(q.kaynak || '', /MevzuatNo=6284&MevzuatTur=1/, q.id);
      assert.match(q.mevzuatUrl || '', /^https:\/\/magdur\.adalet\.gov\.tr\/.*#page=\d+$/, q.id);
      assert.doesNotMatch(q.mevzuatAlinti || '', /harç, vergi, resim ve damga vergisi/i, q.id);
      assert.ok(Array.isArray(q.maddeler) && q.maddeler.length > 0, q.id);
      assert.ok(q.maddeler.every((m) => m.kanun === beklenenKanun), `${q.id} -> ${JSON.stringify(q.maddeler)}`);
      assert.ok(q.maddeler.every((m) => kaynakMaddeleri.has(m.madde)), q.id);
    }
  }
  assert.equal(toplam, 458);

  // Dot'un 10 referans kaydı ve özel m. 20/3 teknik takip anahtarı korunur
  const m20 = magdur.find((q) => q.id === 'eh-adl-6284tt-det-0001');
  assert.ok(m20 && !m20.pasif);
  assert.match(m20.madde, /Teknik Takip Yönetmeliği m\. 20\/3/);
  assert.match(m20.mevzuatUrl, /#page=178$/);
  const karma = magdur.find((q) => q.id === 'eh-adl-6284tt-det-0180');
  assert.deepEqual(karma.maddeler.map((m) => m.madde), ['6', '20']);
});

test('fnd_6f1f9f16: tüm 427 aktif 5395 yönetmelik sorusu ve 7 çıkmış 2025 kaydı ayrı yönetmelik normuna bağlıdır', () => {
  const gruplar = [
    ['eh-adl-ck-usul-esas', ['5395-usul-esas-yon'], /^https:\/\/cigm\.adalet\.gov\.tr\/.*#page=\d+$/, 165],
    ['eh-adl-koruyucu-destekleyici-v2', ['5395-koruyucu-tedbir-yon'], /^https:\/\/cigm\.adalet\.gov\.tr\/.*#page=\d+$/, 150],
    ['eh-adl-cocuk-teslimi-kisisel-iliski-ckkstd', ['5395-cocuk-teslim-yon', 'cocuk-teslim-yon'], /^https:\/\/(www\.resmigazete\.gov\.tr\/eskiler\/2022\/08\/20220804-11\.htm|mevzuat\.adalet\.gov\.tr\/mevzuat\/103826)$/, 112],
  ];
  let toplam = 0;
  for (const [onek, izinliKanunlar, urlRe, beklenenAdet] of gruplar) {
    const mevzuat = oku(`public/dosyalar/gys-mevzuat/${izinliKanunlar[0]}.json`);
    const kaynakMaddeleri = new Set(mevzuat.maddeler.filter((m) => m.fikralar.length).map((m) => m.no));
    const aktifler = magdur.filter((q) => !q.pasif && q.id.startsWith(onek));
    assert.equal(aktifler.length, beklenenAdet, onek);
    toplam += aktifler.length;
    for (const q of aktifler) {
      assert.doesNotMatch(q.mevzuatUrl || '', /MevzuatNo=5395&MevzuatTur=1/, q.id);
      assert.doesNotMatch(q.kaynak || '', /MevzuatNo=5395&MevzuatTur=1/, q.id);
      assert.match(q.mevzuatUrl || '', urlRe, q.id);
      assert.ok(Array.isArray(q.maddeler) && q.maddeler.length > 0, q.id);
      assert.ok(q.maddeler.every((m) => izinliKanunlar.includes(m.kanun)), `${q.id} -> ${JSON.stringify(q.maddeler)}`);
      assert.ok(q.maddeler.every((m) => kaynakMaddeleri.has(m.madde)), q.id);
    }
  }
  assert.equal(toplam, 427);

  // 7 çıkmış 2025 çocuk koruma yönetmeliği sorusu
  const c25Beklenen = [
    ['c25-gys3-69', '5395-koruyucu-tedbir-yon', '5'],
    ['c25-gys3-70', '5395-koruyucu-tedbir-yon', '12'],
    ['c25-gys3-71', '5395-cocuk-teslim-yon', '43'],
    ['c25-uds6-52', '5395-usul-esas-yon', '25'],
    ['c25-uds6-53', '5395-koruyucu-tedbir-yon', '9'],
    ['c25-uds6-54', '5395-koruyucu-tedbir-yon', '19'],
    ['c25-uds6-55', '5395-cocuk-teslim-yon', '37'],
  ];
  for (const [id, kanun, madde] of c25Beklenen) {
    const q = c25.find((x) => x.id === id);
    assert.ok(q && !q.pasif, id);
    assert.doesNotMatch(q.mevzuatUrl || '', /MevzuatNo=5395&MevzuatTur=1/, id);
    assert.equal(q.maddeler[0].kanun, kanun, id);
    assert.equal(q.maddeler[0].madde, madde, id);
    assert.doesNotMatch(q.aciklama || '', /\b[A-E]\s*[-–]\s*[A-E]\s+seçenek/i, id);
  }
  const uds52 = c25.find((x) => x.id === 'c25-uds6-52');
  assert.match(uds52.aciklama, /m\. 19\/1-b/);
});

test('fnd_c236e904: PGM ağacında p15-uds-sc/ped-001 yalnız Ek-2 F/G/H yapraklarındadır ve İcra karışmaz', () => {
  const linkedBolum = new Set();
  const linkedIds = new Set();
  const p15Nodes = [];
  function walk(node, trail = []) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach((n) => walk(n, trail)); return; }
    const cur = node.id ? [...trail, node.id] : trail;
    if (Array.isArray(node.bolumler)) {
      for (const b of node.bolumler) {
        assert.ok(!b.startsWith('icra:'), `PGM ağacına İcra bölümü sızmamalı: ${b}`);
        linkedBolum.add(b);
      }
    }
    if (Array.isArray(node.soruKimlikleri)) {
      for (const id of node.soruKimlikleri) {
        linkedIds.add(id);
        if (id === 'p15-uds-sc-001' || id === 'p15-uds-ped-001') p15Nodes.push(cur.join(' > '));
      }
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'bolumler' || k === 'soruKimlikleri') continue;
      if (v && typeof v === 'object') walk(v, cur);
    }
  }
  walk(agac.kok);

  // p15-uds-sc-001 ve p15-uds-ped-001 yalnız 3 ÜDS unvanında (F/G/H) bulunur (3 unvan × 2 ID = 6 eşleşme)
  assert.equal(p15Nodes.length, 6);
  const unvanlar = [...new Set(p15Nodes.map((p) => p.split(' > ')[3]))].sort();
  assert.deepEqual(unvanlar, ['uds-pedagog', 'uds-psikolog', 'uds-sosyal-calismaci']);

  // Bağsız aktif soruların tamamı belgeli 4 kümeden birine düşer (hesapsız kaçak yok)
  const unlinked = havuz.filter((q) => !q.pasif && !linkedBolum.has(q.bolum) && !linkedIds.has(q.id));
  const icra = unlinked.filter((q) => q.bolum.startsWith('icra:'));
  const aileCocuk = unlinked.filter((q) => ['5395:cocuk-koruma', '6284:kadina-siddet', '4787:aile-mahkemeleri'].includes(q.bolum));
  const ilanDisiMevzuat = unlinked.filter((q) => [
    '1136:adli-yardim', '2828:dorduncu-bolum', '3717:yol-gideri-tazminat',
    '4721:baslangic-kisiler', '4721:mulkiyet-683-687', '5510:idari-para-cezalari',
    '5237:birinci-kitap', 'genelge:arsiv',
  ].includes(q.bolum));
  const udsGenel = unlinked.filter((q) => q.bolum.startsWith('uds:'));
  assert.equal(icra.length + aileCocuk.length + ilanDisiMevzuat.length + udsGenel.length, unlinked.length);
  assert.equal(icra.length, 1413);
});

test('fnd_2000c0a4: SGK 23 Ocak 2027 GYS profilleri pasif hazırlıkta, takvim/kota doğru ve aktivasyon kapılıdır', () => {
  assert.equal(sinavKayitlari.kurumlar.sgk, 'Sosyal Güvenlik Kurumu Başkanlığı');
  const sgkKaynaklar = sinavKayitlari.kaynaklar.filter((k) => k.id.startsWith('sgk-2026-gys-'));
  assert.equal(sgkKaynaklar.length, 2);
  assert.ok(sgkKaynaklar.every((k) => k.izin === 'resmi-baglanti' && k.url.startsWith('https://')));

  const sgkSicil = kaynakSicili.kaynaklar.find((k) => k.id === 'sgk');
  assert.ok(sgkSicil);
  assert.equal(sgkSicil.karar, 'metadata-only');

  const sef = sinavKayitlari.sinavlar.find((s) => s.kurum === 'sgk' && s.unvan === 'sef');
  const memur = sinavKayitlari.sinavlar.find((s) => s.kurum === 'sgk' && s.unvan === 'memur');
  assert.ok(sef && memur);
  assert.notEqual(sinavKimligi(sef), sinavKimligi(memur));

  for (const [profil, kadro, sozluSinir] of [[sef, 1280, 2560], [memur, 250, 500]]) {
    assert.equal(profil.durum, 'hazirlikta');
    assert.equal(profil.faz, null);
    assert.equal(profil.ilanTarihi, '2026-10-20');
    assert.equal(profil.sinavTarihi, '2027-01-23');
    assert.equal(profil.sinavSaati, '10:15');
    assert.equal(profil.mevzuatKesimi, '2026-09-30');
    assert.equal(profil.soru, 100);
    assert.equal(profil.sureDk, 135);
    assert.equal(profil.baraj, 60);
    assert.equal(profil.basvuruSayisi, null);
    assert.equal(profil.atamaKontenjani, kadro);
    assert.equal(profil.sozlu.cagriSiniri, sozluSinir);
    assert.deepEqual(profil.gaziKayitTakvimi, {
      baslangic: '2026-12-16',
      bitis: '2026-12-29',
      ucretTl: 1250,
      adres: 'https://ais.gazi.edu.tr/',
    });
    assert.match(profil.ayriSinavNotu, /Müfettiş Yardımcılığı/i);
    assert.match(profil.yayinKapisi, /kamusal yeni sınav aktivasyonu yok/i);
    // Konu kotaları 30 + 70 = 100
    assert.deepEqual(profil.konular.map((g) => g.kota), [30, 70]);
    for (const grup of profil.konular) {
      assert.equal(grup.alt.reduce((t, a) => t + a.kota, 0), grup.kota, grup.id);
    }
    // Operatör + bağımsız denetçi onayı olmadan yayın kapısı açılmaz
    assert.equal(yayinaAcilabilir([], profil.kapsamSurumu, '2026-12-16', profil.ilanTarihi, 'dev', true), false);
  }
});
