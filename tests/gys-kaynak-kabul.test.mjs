import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  gysSha256, kaynakIzinKarari, kaynakTaslagiMi, resmiBelgeGozle, soruKopyasiBul,
  taslakDegerlendir, taslakOnayOzeti,
} from '../src/lib/gys-kaynak-kabul.mjs';

const tarih = '2026-12-15';
const url = 'https://mevzuat.example/kanun/123.pdf';
const surum = 'rg-123';
const icerik = '%PDF-ornek';
const sha256 = gysSha256(icerik);
const belge = { url, surum, sha256, dogrulamaTarihi: tarih };
const kaynak = { id: 'resmi', tur: 'mevzuat', karar: 'allow', belgeler: [belge], izin: {
  tur: 'resmi-norm', kanit: 'https://mevzuat.example/kanun/5846', dogrulamaTarihi: tarih, url: [url],
  islem: ['anlik-goruntu', 'ozgun-taslak'],
} };
const atom = { kanun: '123', madde: '7', fikra: '2' };
const norm = { ...atom, kaynakId: 'resmi', surum, sha256, yururluk: '2024-01-15', kazanim: 'yillik-bildirim' };
const soru = { id: 'kaynak-pilot-7-2', normId: '7-2', bolum: 'kapsam', soru: 'Yıllık bildirimi hazırlayan birim başvuruyu hangi tarihe kadar gönderir?',
  dogru: ['Haziran sonu'], yanlis: ['Ocak sonu', 'Mart sonu', 'Ağustos sonu', 'Ekim sonu'],
  kaynak: url, yazar: 'yazar-1', kaynakTuru: 'ozgun', maddeler: [atom],
  aciklama: 'Örnek kanun ilgili birime haziran ayının sonuna kadar başvuru süresi verir.',
  hukukOnKontrol: true, onDegerlendirme: { hukuk: 35, celdirici: 25, ogreticilik: 25, kaynak: 15 } };
const context = { tarih, kaynaklar: new Map([['resmi', kaynak]]), normlar: new Map([['7-2', norm]]),
  banka: [], kapsam: (s) => s.bolum === 'kapsam' };
const robotYaniti = (metin = 'User-agent: *\nAllow: /\n') => new Response(metin, { headers: { 'Content-Type': 'text/plain' } });
const pdfYaniti = () => new Response(icerik, { headers: { 'Content-Type': 'application/pdf', ETag: '"yeni"' } });

test('Resmi kaynak, CC0, atfı belirtilen CC BY ve yazılı izin ayrı kabul edilir', () => {
  assert.equal(kaynakIzinKarari(kaynak, url, tarih), 'allow');
  for (const tur of ['cc0', 'cc-by', 'yazili-izin']) {
    const lisansli = { ...kaynak, tur: 'egitim', izin: { ...kaynak.izin, tur, atif: 'Test sahibi' } };
    assert.equal(kaynakIzinKarari(lisansli, url, tarih), 'allow', tur);
  }
  assert.equal(kaynakIzinKarari({ ...kaynak, izin: { ...kaynak.izin, tur: 'cc-by' } }, url, tarih), 'izin-kapsami-disinda');
});

test('Belirsiz, yasak, bilgi amaçlı, eski tarihli izin ve bildirim rotası belge isteği oluşturmaz', async () => {
  const fetchFn = () => assert.fail('Belgeye istek gönderilmemeliydi.');
  for (const karar of ['metadata-only', 'denied', 'unknown']) {
    assert.equal((await resmiBelgeGozle({ ...kaynak, karar }, url, { tarih, fetchFn })).neden, karar);
  }
  for (const yol of ['/report', '/feedback/form', '/iletişim', '/giriş', '/kanun/123.pdf?view=2']) {
    const adres = new URL(yol, url).href;
    const genis = { ...kaynak, izin: { ...kaynak.izin, url: [...kaynak.izin.url, adres] } };
    assert.equal((await resmiBelgeGozle(genis, adres, { tarih, fetchFn })).neden, 'guvensiz-veya-kapsam-disi-url');
  }
  const eski = { ...kaynak, izin: { ...kaynak.izin, bitis: '2026-12-14' } };
  assert.equal((await resmiBelgeGozle(eski, url, { tarih, fetchFn })).neden, 'izin-gecersiz-veya-suresi-dolmus');
  assert.equal(kaynakIzinKarari(kaynak, url, '2026-02-30'), 'kontrol-tarihi-gecersiz');
});

test('robots kurallarına uyulur; 401, 403 ve 429 sonrasında belge hiçbir kez yeniden çağrılmaz', async () => {
  for (const durum of [401, 403, 429]) {
    let sorgu = 0;
    const fetchFn = () => (++sorgu === 1 ? robotYaniti() : new Response(null, { status: durum }));
    assert.equal((await resmiBelgeGozle(kaynak, url, { tarih, fetchFn })).neden, `belge-http-${durum}`);
    assert.equal(sorgu, 2);
  }
  let sorgu = 0;
  const fetchFn = () => {
    sorgu += 1;
    return robotYaniti('User-agent: *\nDisallow: /kanun/\n');
  };
  assert.equal((await resmiBelgeGozle(kaynak, url, { tarih, fetchFn })).neden, 'robots-izin-yok');
  assert.equal(sorgu, 1);
});

test('PDF hash ve ETag gözlemi gövdeyi dışarı çıkarmaz, 304 güvenilir önceki gözlemi korur', async () => {
  const fetchFn = (adres) => adres.pathname === '/robots.txt' ? robotYaniti() : pdfYaniti();
  const ilk = await resmiBelgeGozle(kaynak, url, { tarih, fetchFn });
  assert.deepEqual(ilk, { durum: 'incelenecek', url, tarih, sha256, etag: '"yeni"', mime: 'application/pdf', bayt: 10 });
  const degismedi = await resmiBelgeGozle(kaynak, url, { tarih, onceki: ilk, fetchFn: (adres, secenek) => {
    if (adres.pathname === '/robots.txt') return robotYaniti();
    assert.equal(secenek.headers['If-None-Match'], ilk.etag);
    return new Response(null, { status: 304 });
  } });
  assert.equal(degismedi.durum, 'degismedi');
  assert.equal(degismedi.sha256, sha256);
});

test('İzin listesi dışındaki yönlendirme, yanlış belge ve üst sınırı aşan belge durdurulur', async () => {
  for (const [yanit, neden] of [
    [new Response(null, { status: 302, headers: { Location: 'https://diger.example/kanun/123.pdf' } }), 'yonlendirme-izin-yok'],
    [new Response('Bir HTML sayfası', { headers: { 'Content-Type': 'text/html' } }), 'gecersiz-belge'],
    [new Response(icerik, { headers: { 'Content-Type': 'application/pdf', 'Content-Length': '5242881' } }), 'boyut-siniri'],
  ]) {
    let sayi = 0;
    const sonuc = await resmiBelgeGozle(kaynak, url, { tarih, fetchFn: () => ++sayi === 1 ? robotYaniti() : yanit });
    assert.equal(sonuc.neden, neden);
    assert.equal(sayi, 2);
  }
});

test('Yanlış norm, yanlış kategori, eksik kaynak, uydurma belge hash ve 84 puan karantinaya gider', () => {
  const durumlar = [
    [{ ...soru, maddeler: [{ ...atom, kanun: '999' }] }, context, 'k17-kapsam'],
    [{ ...soru, bolum: 'diger' }, context, 'k17-kapsam'],
    [{ ...soru, kaynak: undefined }, context, 'dayanak-veya-izin'],
    [soru, { ...context, normlar: new Map([['7-2', { ...norm, sha256: 'a'.repeat(64) }]]) }, 'dayanak-veya-izin'],
    [{ ...soru, onDegerlendirme: { hukuk: 35, celdirici: 20, ogreticilik: 15, kaynak: 14 } }, context, 'kalite-veya-hukuk'],
  ];
  for (const [taslak, veri, neden] of durumlar) {
    const sonuc = taslakDegerlendir(taslak, veri);
    assert.equal(sonuc.durum, 'karantina');
    assert.ok(sonuc.nedenler.includes(neden), neden);
  }
});

test('Birebir, sözcük benzerliği ve aynı kazanımın farklı senaryosu ayrılır', () => {
  assert.equal(soruKopyasiBul(soru, [{ ...soru, id: 'k1' }]).tur, 'birebir');
  const yakin = { ...soru, id: 'k2', soru: 'Yıllık bildirimi hazırlayan birim başvuruyu hangi tarihe kadar gönderir acaba?' };
  assert.equal(soruKopyasiBul(soru, [yakin]).tur, 'yakin-sozcuk');
  const anlamsal = { ...soru, id: 'k3', soru: 'Haziranın otuzunda gönderim yapılabilir mi?', dogru: ['Evet'] };
  assert.equal(soruKopyasiBul(soru, [anlamsal], context.normlar).tur, 'ayni-kazanim');
  assert.equal(taslakDegerlendir(soru, { ...context, banka: [anlamsal] }).durum, 'karantina');
});

test('Bağımsız karar içerik özetine, tarihe ve ayrı kişiye bağlıdır; genel bankaya doğrudan girmez', () => {
  const ozet = taslakOnayOzeti(soru, norm);
  const onay = { soruId: soru.id, ozet, rol: 'bagimsiz-denetci', actor: 'dot-fixture', tarih, hukukiDogruluk: true, ozgunluk: true };
  const durum = (aday, onaylar = []) => taslakDegerlendir(aday, { ...context, onaylar }).durum;
  assert.equal(durum(soru), 'bagimsiz-onay-bekliyor');
  assert.equal(durum(soru, [{ ...onay, actor: soru.yazar }]), 'bagimsiz-onay-bekliyor');
  assert.equal(durum(soru, [{ ...onay, tarih: '2026-12-14' }]), 'bagimsiz-onay-bekliyor');
  assert.equal(durum({ ...soru, aciklama: soru.aciklama + ' Bir koşul daha bulunur.' }, [onay]), 'bagimsiz-onay-bekliyor');
  assert.equal(durum(soru, [onay]), 'aktarima-uygun');
  assert.equal(kaynakTaslagiMi(soru), true);
  assert.equal(kaynakTaslagiMi({ id: soru.id }), true);
  assert.equal(kaynakTaslagiMi({ id: 'eski-soru' }), false);
});

test('Normal yayın paketleyicisi pilotu ve izni bekleyen uyarlamayı bankayı yazmadan reddeder', () => {
  const root = mkdtempSync(join(tmpdir(), 'gys-kaynak-yayin-'));
  const dizinler = ['scripts', 'src', 'src/lib', 'src/data'];
  const dosyalar = ['scripts/gys-paketle.mjs', 'src/lib/gys-kaynak-kabul.mjs', 'src/lib/gys-soru-kalite.mjs'];
  const girdi = 'src/data/gys-sorular-test.json';
  try {
    for (const dizin of dizinler) mkdirSync(join(root, dizin));
    for (const dosya of dosyalar) copyFileSync(new URL(`../${dosya}`, import.meta.url), join(root, dosya));
    for (const [aday, beklenen] of [[soru, /Kaynak pilotu genel bankaya doğrudan eklenemez/],
      [{ id: 'eski-uyarlama', kaynakTuru: 'kamusinav-uyarlama' }, /Yeniden kullanım izni bekleyen soru aktif olamaz/]]) {
      writeFileSync(join(root, girdi), JSON.stringify([aday]));
      const sonuc = spawnSync(process.execPath, [join(root, dosyalar[0])], { encoding: 'utf8' });
      assert.equal(sonuc.status, 1, sonuc.stderr);
      assert.match(sonuc.stderr, beklenen);
      assert.equal(existsSync(join(root, 'public')), false);
    }
  } finally {
    for (const dosya of [...dosyalar, girdi]) if (existsSync(join(root, dosya))) unlinkSync(join(root, dosya));
    for (const dizin of dizinler.reverse()) if (existsSync(join(root, dizin))) rmdirSync(join(root, dizin));
    rmdirSync(root);
  }
});
