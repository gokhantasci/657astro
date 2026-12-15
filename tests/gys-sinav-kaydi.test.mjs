import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  arsivKararlari, kaynakFarki, ortakSoru, sinavKimligi, yayinaAcilabilir,
} from '../src/lib/gys-sinav-kaydi.ts';

const kaynak = { id: 'norm', tur: 'mevzuat', izin: 'mevzuattan-ozgun-uretim', url: 'https://www.mevzuat.gov.tr/' };
const norm = { kanun: 'örnek', madde: '2', fikra: '1', bent: 'a', kapsam: 'ortak', surum: 'r1', yururluk: '2025-01-01', sonGun: '2025-12-31' };
const kayit = { soruId: 'tek-soru', norm, kaynakId: kaynak.id, izin: kaynak.izin, zorluk: 'orta' };
const soru = {
  id: 'tek-soru', bolum: 'ortak', seviye: 'orta', kaynak: kaynak.url,
  dogru: ['A'], yanlis: ['B', 'C', 'D', 'E'],
  maddeler: [{ kanun: 'örnek', madde: '2', fikra: '1', bent: 'a' }],
};

test('İlan tarihi, kurum, tür, dönem, unvan ve kapsam değişince sınav kimliği ayrılır', () => {
  const sinav = { kurum: 'iidb', tur: 'gys', donem: '2024', unvan: 'icra', ilanTarihi: '2024-09-16', kapsamSurumu: 'r1' };
  for (const alan of Object.keys(sinav)) {
    assert.notEqual(sinavKimligi(sinav), sinavKimligi({ ...sinav, [alan]: sinav[alan] + '-yeni' }));
  }
});

test('Aynı kapsam ve norm sürümü iki sınavda bankanın tek kaydına çözülür', () => {
  const bankaKaydi = { ...soru };
  const gysKapsami = new Map([[soru.id, bankaKaydi]]);
  const udsKapsami = new Map([[soru.id, bankaKaydi]]);
  const gysSorusu = () => ortakSoru(kayit, norm, '2025-08-20', kaynak, gysKapsami);
  const udsSorusu = () => ortakSoru(kayit, norm, '2025-11-30', kaynak, udsKapsami);
  assert.equal(gysSorusu(), bankaKaydi);
  assert.equal(udsSorusu(), bankaKaydi);
  bankaKaydi.dogru = ['Düzeltilen cevap'];
  assert.deepEqual(gysSorusu().dogru, ['Düzeltilen cevap']);
  assert.deepEqual(udsSorusu().dogru, ['Düzeltilen cevap']);
});

test('Sürüm, fıkra, bent, tarih, kapsam, telif ve soru uygunluğu birebir doğrulanır', () => {
  const kapsam = new Map([[soru.id, soru]]);
  const eslestir = (istenen = norm, tarih = '2025-08-20', dayanak = kaynak, havuz = kapsam) =>
    ortakSoru(kayit, istenen, tarih, dayanak, havuz);
  for (const degisiklik of [{ surum: 'r2' }, { fikra: '2' }, { bent: 'b' }, { kapsam: 'baska' }, { madde: '3' }]) {
    assert.equal(eslestir({ ...norm, ...degisiklik }), undefined);
  }
  assert.equal(eslestir(norm, '2024-12-31'), undefined);
  assert.equal(eslestir(norm, '2026-01-01'), undefined);
  assert.equal(eslestir(norm, '2025-08-20', { ...kaynak, izin: 'resmi-baglanti', tur: 'kitapcik' }), undefined);
  assert.equal(eslestir(norm, '2025-08-20', { ...kaynak, url: 'https://www.meb.gov.tr/' }), undefined);
  assert.equal(eslestir(norm, '2025-08-20', kaynak, new Map()), undefined);
  for (const degisiklik of [{ pasif: true }, { seviye: 'zor' }, { yanlis: ['B', 'C'] }, { maddeler: [] }]) {
    assert.equal(eslestir(norm, '2025-08-20', kaynak, new Map([[soru.id, { ...soru, ...degisiklik }]])), undefined);
  }
  const sonrakiNorm = { ...norm, surum: 'r2', yururluk: '2026-01-01', sonGun: undefined };
  const yeniSoru = { ...soru, id: 'baska-kayit' };
  assert.equal(ortakSoru(
    { ...kayit, soruId: yeniSoru.id, norm: sonrakiNorm }, sonrakiNorm, '2026-01-02', kaynak, new Map([[yeniSoru.id, yeniSoru]]),
  ), yeniSoru);
});

test('Yeni kurum ilanı veya güncellenen ek inceleme önerisi üretir', () => {
  const pgm = { id: 'pgm-ek', url: 'https://pgm.adalet.gov.tr/ek.pdf', sha256: 'ilk' };
  const cte = { id: 'cte-ilan', url: 'https://cte.adalet.gov.tr/ilan', sha256: 'yeni' };
  assert.deepEqual(kaynakFarki([pgm], [pgm]), []);
  assert.deepEqual(kaynakFarki([pgm], [cte, { ...pgm, sha256: 'ikinci' }]).map(({ tur, durum }) => [tur, durum]), [
    ['yeni-kaynak', 'onay-bekliyor'], ['revizyon', 'onay-bekliyor'],
  ]);
});

test('Sürüm, önceki faz, bağımsız denetçi, operatör, yürürlük, itiraz ve iptal yayın kapısına uygulanır', () => {
  const dot = { durum: 'onay', actor: 'dot', rol: 'bagimsiz-denetci', kaynakSurumu: 'ek-r1', tarih: '2026-01-10' };
  const operator = { ...dot, actor: 'operator', rol: 'operator' };
  const kaynakUrl = 'https://cte.adalet.gov.tr/sinav-islemi';
  const itiraz = { ...operator, durum: 'itiraz', tarih: '2026-01-11', kaynakUrl };
  const iptal = { ...itiraz, durum: 'iptal' };
  const onaylar = [dot, operator];
  const ac = (kararlar, surum = 'ek-r1', oncekiFaz = true, tarih = '2026-01-13') =>
    yayinaAcilabilir(kararlar, surum, tarih, '2026-01-10', 'dev', oncekiFaz);
  assert.equal(ac(onaylar), true);
  assert.equal(ac(onaylar, 'ek-r2'), false);
  assert.equal(ac(onaylar, 'ek-r1', false), false);
  assert.equal(ac(onaylar, 'ek-r1', true, '2026-01-09'), false);
  assert.equal(ac([operator]), false);
  assert.equal(ac([dot, { ...operator, actor: 'dot' }]), false);
  assert.equal(ac([{ ...dot, actor: 'dev' }, operator]), false);
  assert.equal(ac([...onaylar, itiraz]), false);
  const yeniden = onaylar.map((karar) => ({ ...karar, tarih: '2026-01-12' }));
  assert.equal(ac([...onaylar, itiraz, ...yeniden]), true);
  assert.equal(ac([...onaylar, iptal, ...yeniden]), false);
});

test('İcra ÖSYM ve İİDB profilleri on kota, süre, sonuç ve sözlü aşamalarını ayrı kaydeder', () => {
  const yol = fileURLToPath(new URL('../scripts/gys-sinav-kaydi.mjs', import.meta.url));
  const { matris } = JSON.parse(execFileSync(process.execPath, [yol], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 }));
  const yerelPilot = JSON.parse(readFileSync(new URL('../src/data/gys-icra-pilot-sorular.json', import.meta.url), 'utf8'));
  const yayinHavuzu = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
  const yayinKimlikleri = new Set(yayinHavuzu.map((soru) => soru.id));
  for (const soru of yerelPilot) {
    assert.equal(yayinKimlikleri.has(soru.id), false, soru.id);
    assert.equal(soru.dogru.length, 1, soru.id);
    assert.equal(new Set([...soru.dogru, ...soru.yanlis]).size, 5, soru.id);
  }
  const secme = matris.find((kayit) => kayit.faz === 1 && kayit.kurum === 'osym');
  const kurumIci = matris.find((kayit) => kayit.faz === 1 && kayit.kurum === 'iidb');
  assert.notEqual(sinavKimligi(secme), sinavKimligi(kurumIci));
  for (const sinav of [secme, kurumIci]) {
    assert.deepEqual(sinav.konular.map((grup) => grup.kota), [35, 45]);
    assert.deepEqual(sinav.konular.flatMap((grup) => grup.alt.map((konu) => konu.kota)), [10, 10, 5, 5, 5, 8, 12, 9, 8, 8]);
    assert.equal(sinav.soru, 80);
    assert.equal(sinav.sureDk, 105);
    assert.equal(sinav.basvuruSayisi, null);
    assert.deepEqual(sinav.eksikKotalar, []);
    assert.deepEqual(sinav.olculenKotalar.map(({ secilen }) => secilen), [10, 10, 5, 5, 5, 8, 12, 9, 8, 8]);
    assert.ok(sinav.uygunBenzersiz >= 80);
    assert.equal(sinav.yerelMod, 'tam-deneme-adayi');
    assert.equal(sinav.durum, 'hazirlikta');
    assert.deepEqual(sinav.tohum, { tam: 100, toplam: 100 });
    assert.ok(sinav.farkliSoruKumeleri > 1);
    assert.ok(sinav.dogrulanmisSorular.includes('icra-pilot-nizamname-49'));
    assert.ok(sinav.dogrulanmisSorular.includes('icra-pilot-iik-yonetmelik-23-c'));
  }
  assert.equal(secme.sozlu.cagriSiniri, 300);
  assert.equal(kurumIci.sozlu.cagriSiniri, 200);
  assert.equal(secme.sonucTakvimi.durum, 'planli');
  assert.equal(kurumIci.sonucTakvimi.durum, 'yayimlandi');
  assert.equal(kurumIci.mevzuatKesimi, '2024-09-16');
  for (const id of ['003', '004', '005', '006', '010', '012', '018', '019']) {
    assert.ok(secme.dogrulanmisSorular.includes('icra-tbk-' + id));
    assert.ok(kurumIci.dogrulanmisSorular.includes('icra-tbk-' + id));
  }
  for (const id of ['icra-pilot-ttk-124-2', 'icra-pilot-ttk-1353-1']) {
    assert.ok(secme.dogrulanmisSorular.includes(id));
    assert.ok(kurumIci.dogrulanmisSorular.includes(id));
  }
});

test('ÖSYM 2024 alan iptalleri sıralı uygulanır ve İİDB 2024 kapsamına sızmaz', () => {
  const { icraArsivi } = JSON.parse(readFileSync(new URL('../src/data/gys-sinav-kayitlari.json', import.meta.url), 'utf8'));
  const osym = { kurum: 'osym', tur: 'secme', donem: '2024' };
  const iidb = { kurum: 'iidb', tur: 'gys', donem: '2024' };
  const iptaller = (profil, tarih) => arsivKararlari(icraArsivi, profil, tarih).map((karar) => karar.soruNo);
  assert.deepEqual(iptaller(osym, '2024-12-26'), []);
  assert.deepEqual(iptaller(osym, '2024-12-27'), [37]);
  assert.deepEqual(iptaller(osym, '2025-02-04'), [37, 26]);
  assert.deepEqual(iptaller(iidb, '2025-02-04'), []);
});
