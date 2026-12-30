// GYS V6: kategori ağacı, sınav yoluna göre veri, tekrar merkezi, deneme motoru, okuma ekranları ve göç.
// Kabul ölçütleri: docs/gys-v6-faz0-analiz.md ve kullanıcı spesifikasyonu (02.12.2026).
import { test, expect, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import agacVeri from '../src/data/gys-agac.json' with { type: 'json' };
import mulakatVeri from '../src/data/mulakat.json' with { type: 'json' };
import mulakatCeldiricilerVeri from '../src/data/mulakat-celdiriciler.json' with { type: 'json' };
import sorular from '../src/data/gys-sorular.json' with { type: 'json' };
import type { GysAgacDugum, GysSoru, HazirSoru } from '../src/lib/gys-motor';
import { adimEtiketi, agaciDogrula, kapsamDugumu, secilebilirCocuklar, sihirbazYolu, yolAnahtari } from '../src/lib/gys-kategori';
import { mulakatCeldiricileriUret, mulakatKategorisi } from '../src/lib/gys-mulakat-celdirici';
import { soruDuzMetin, soruMetniHtml } from '../src/lib/gys-soru-bicim';
import {
  bekleyenHatalar,
  bosSinavVerisi,
  cevapKaydet,
  denemeDegerlendir,
  depoTemizle,
  dersDurumlari,
  enCokYanlis,
  hataDonemSuz,
  konuyaGoreGrupla,
  paketAc,
  paketle,
  sikKimligi,
  v1denGoc,
  zayifKonular,
} from '../src/lib/gys-calisma';

const KOK = (agacVeri as { kok: GysAgacDugum }).kok;
const SORULAR = sorular as unknown as GysSoru[];
/** Bütün soru paketleri (kategori sayfaları ve kitapçık hepsini kullanır). */
const TUM_SORULAR: GysSoru[] = readdirSync('src/data')
  .filter((f) => /^gys-sorular.*\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(`src/data/${f}`, 'utf8')) as GysSoru[]);
// Kitapçık metni biçim imlerinden (__vurgu__, **kalın**) ve satır sonlarından bağımsız karşılaştırılır.
const sade = (m: string) => m.replace(/[_*]+/g, '').replace(/\s+/g, '');
const YIM = 'tumu/adalet-bakanligi/adalet-pgm-gys/yazi-isleri-muduru';

test.describe('GYS V6 · saf mantık', () => {
  test('kategori ağacı geçerli, derinlik sabit değil, ünite istatistiği unvana yazılır', () => {
    expect(agaciDogrula(KOK)).toEqual([]);
    expect(adimEtiketi(KOK)).toBe('Kurum');
    const gys = secilebilirCocuklar(secilebilirCocuklar(KOK)[0]);
    expect(adimEtiketi(secilebilirCocuklar(KOK)[0])).toBe('Sınav türü');
    expect(adimEtiketi(gys[0])).toBe('Unvan');
    expect(kapsamDugumu(KOK, 'yim-7201-uets').id).toBe('yazi-isleri-muduru');
    expect(yolAnahtari(KOK, 'yim-7201-uets')).toBe(YIM);
    expect(sihirbazYolu(KOK, 'yazi-isleri-muduru')).toEqual(['adalet-bakanligi', 'adalet-pgm-gys', 'yazi-isleri-muduru']);

    // Sekiz seviyeli yapay ağaç: sihirbaz yolu bütün seviyeleri taşır.
    const dugum = (id: string, tur: string, cocuklar: GysAgacDugum[] = []): GysAgacDugum => ({ id, ad: id, tur, cocuklar });
    const derin = dugum('k', 'kok', [dugum('b', 'bakanlik', [dugum('gm', 'genel_mudurluk', [dugum('s', 'sinav', [dugum('t', 'teskilat', [dugum('u', 'unvan', [dugum('au', 'alt_unvan', [dugum('d', 'donem', [dugum('g', 'grup')])])])])])])])]);
    expect(sihirbazYolu(derin, 'g')).toEqual(['b', 'gm', 's', 't', 'u', 'au', 'd', 'g']);
    expect(adimEtiketi(yolBul(derin, 'd'))).toBe('Sınav grubu');

    // Yinelenen kimlik ve döngü derlemeyi durdurur.
    const cift = dugum('k', 'kok', [dugum('a', 'kurum'), dugum('a', 'kurum')]);
    expect(agaciDogrula(cift).join()).toContain('Yinelenen kimlik: a');
    const dongu = dugum('k', 'kok');
    const ara = dugum('x', 'kurum', [dongu]);
    dongu.cocuklar = [ara];
    expect(agaciDogrula(dongu).join()).toContain('Döngü');
  });

  test('aktif tekrar listesi ile geçmiş yanlışlar ayrıdır; konu grubu boş üretilmez', () => {
    const v = bosSinavVerisi();
    cevapKaydet(v, 't7201-01', false, '2026-12-01');
    cevapKaydet(v, 't7201-01', false, '2026-12-02');
    cevapKaydet(v, 't7201-02', false, '2026-12-02');
    // Aynı soru iki kez yanlış: listede bir kez.
    expect(bekleyenHatalar(v).sort()).toEqual(['t7201-01', 't7201-02']);
    expect(v.hatalar['t7201-01'].hataSayisi).toBe(2);
    cevapKaydet(v, 't7201-01', true, '2026-12-02');
    expect(bekleyenHatalar(v)).toEqual(['t7201-02']);
    // Doğru cevap geçmişi silmez.
    expect(v.gecmis['t7201-01']).toEqual({ cozum: 3, dogru: 1, yanlis: 2 });
    expect(enCokYanlis(v, () => true)[0].soruId).toBe('t7201-01');
    expect(hataDonemSuz(v, bekleyenHatalar(v), 'gunluk', '2026-12-02')).toEqual(['t7201-02']);
    expect(hataDonemSuz(v, bekleyenHatalar(v), 'gunluk', '2026-12-09')).toEqual([]);
    expect(hataDonemSuz(v, bekleyenHatalar(v), 'haftalik', '2026-12-08')).toEqual(['t7201-02']);

    const konu = (id: string) => (id.startsWith('a') ? 'anayasa' : id.startsWith('t') ? '7201' : undefined);
    expect(konuyaGoreGrupla(['t1', 'a1', 't2', 'x'], konu)).toEqual([
      { konu: '7201', ids: ['t1', 't2'] },
      { konu: 'anayasa', ids: ['a1'] },
    ]);
    expect(konuyaGoreGrupla([], konu)).toEqual([]);
  });

  test('zayıf konu yalnız yeterli veride ve eşik altında belirlenir', () => {
    const v = bosSinavVerisi();
    for (let i = 0; i < 9; i++) cevapKaydet(v, `a${i}`, false, '2026-12-02');
    expect(zayifKonular(dersDurumlari(v, () => 'anayasa'))).toEqual([]);
    cevapKaydet(v, 'a9', true, '2026-12-02');
    const z = zayifKonular(dersDurumlari(v, () => 'anayasa'));
    expect(z.map((x) => [x.konu, x.oran, x.cozum])).toEqual([['anayasa', 10, 10]]);
  });

  test('v1 verisi seçili sınava bir kez aktarılır; deneme puanı ve şık kimliği kararlıdır', () => {
    const v1 = {
      durum: { seciliDugumId: 'yazi-isleri-muduru', secimOnayli: true, toplamCozulen: 12, toplamDogru: 9, tercih: { adet: '10', mod: 'ikili', seviye: '' }, hatalar: { 't7201-01': { soruId: 't7201-01', tarih: '2026-11-30', hataSayisi: 2, sonDogru: false } }, soruGecmisi: { 't7201-01': { cozum: 3, dogru: 1, yanlis: 2 } } },
      kayitli: ['t7201-05'],
      bugun: { tarih: '2026-12-02', adet: 4 },
      otomatik: '1',
    };
    const d = v1denGoc(v1, 'tumu', (id) => id === 'yazi-isleri-muduru', (id) => yolAnahtari(KOK, id), '2026-12-02');
    expect(d.seciliDugumId).toBe('yazi-isleri-muduru');
    expect(d.otomatikGecis).toBe(true);
    expect(d.tercih).toMatchObject({ adet: '10', mod: 'ikili' });
    expect(Object.keys(d.sinavlar)).toEqual([YIM]);
    expect(d.sinavlar[YIM]).toMatchObject({ cozum: 12, dogru: 9, kayitli: ['t7201-05'] });
    expect(d.sinavlar[YIM].gunluk['2026-12-02'].cozum).toBe(4);
    expect(bekleyenHatalar(d.sinavlar[YIM])).toEqual(['t7201-01']);
    expect(d.goc?.anahtar).toBe(YIM);
    // Bozuk kayıt temizlenir, geçerli alan korunur.
    const t = depoTemizle({ ...d, gunlukHedef: -4, tercih: { adet: '999' } }, 'tumu', () => true);
    expect(t.gunlukHedef).toBe(50);
    expect(t.tercih.adet).toBe('20');
    expect(t.sinavlar[YIM].cozum).toBe(12);

    const s = { cokluSecim: false, dogruHarf: 'B', dogruHarfler: ['B'] };
    const c = { cokluSecim: true, dogruHarf: 'A', dogruHarfler: ['A', 'C'] };
    expect(denemeDegerlendir([s, s, s, c], { '0': 'B', '1': 'C', '3': 'C,A' })).toEqual({ toplam: 4, dogru: 2, yanlis: 1, bos: 1, puan: 50 });

    expect(sikKimligi('  Tebligat  Kanunu ')).toBe(sikKimligi('tebligat kanunu'));
    expect(sikKimligi('A')).not.toBe(sikKimligi('B'));
    expect(sikKimligi('x')).toMatch(/^[0-9a-f]{8}$/);

    const h: HazirSoru = { soru: SORULAR[0], siklar: [{ harf: 'A', metin: 'y', dogru: false }, { harf: 'B', metin: 'd', dogru: true }], dogruHarf: 'B', dogruHarfler: ['B'], cokluSecim: false, varyasyonSayisi: 9 };
    const geri = paketAc(paketle(h, true), (id) => SORULAR.find((x) => x.id === id));
    expect(geri?.siklar.map((x) => x.metin)).toEqual(['y', 'd']);
    expect(paketAc({ ...paketle(h, true), id: 'yok' }, () => undefined)).toBeNull();
  });
});

function yolBul(kok: GysAgacDugum, id: string): GysAgacDugum {
  if (kok.id === id) return kok;
  for (const c of kok.cocuklar ?? []) {
    try {
      return yolBul(c, id);
    } catch {
      /* devam */
    }
  }
  throw new Error(id);
}

// ---------------------------------------------------------------------------
// Tarayıcı akışları
// ---------------------------------------------------------------------------
async function depoYaz(page: Page, depo: unknown) {
  await page.evaluate((d) => localStorage.setItem('657:gys:v2', JSON.stringify(d)), depo);
}
async function depoOku(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('657:gys:v2') || 'null'));
}
async function sihirbazlaSec(page: Page, ...ids: string[]) {
  const sh = page.locator('[data-gys-sihirbaz]');
  await expect(sh).toBeVisible();
  for (const id of ['kurum-adalet', ...ids]) {
    await sh.locator(`[data-sh-sec="${id}"]`).click();
    if (id === ids.at(-1)) await sh.locator('[data-sh-devam]').click();
  }
  await expect(sh).toBeHidden();
}
/** Şu anki sorunun doğru harfi (oturum kaydından). */
async function dogruHarf(page: Page): Promise<string> {
  const sira = await page.locator('[data-gys-sira]').textContent();
  const idx = Number(sira?.match(/\d+/)?.[0] ?? 1) - 1;
  await expect.poll(async () => (await depoOku(page)).oturum?.idx).toBe(idx);
  return (await depoOku(page)).oturum.sorular[idx].dogruHarf;
}
async function yanlisHarf(page: Page): Promise<string> {
  await expect.poll(async () => Boolean((await depoOku(page)).oturum)).toBe(true);
  const d = await depoOku(page);
  const s = d.oturum.sorular[d.oturum.idx];
  return s.siklar.find((x: { dogru: boolean }) => !x.dogru).harf;
}
/** Depoyu yazıp sayfayı baştan yükler (yalnız karma değişen adres yeniden yüklemez). */
async function depoylaAc(page: Page, depo: unknown, yol = '/gys-app/') {
  await page.goto('/gys-app/');
  await depoYaz(page, depo);
  await page.goto('about:blank');
  await page.goto(yol);
}
const temizBasla = async (page: Page, yol = '/gys-app/') => {
  await page.goto(yol);
  await page.evaluate(() => localStorage.clear());
  await page.goto(yol);
};
const yaziIsleriYolu = '/gys-app/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/';
async function hizliOnBaslat(page: Page) {
  await page.goto(yaziIsleriYolu);
  await page.getByRole('link', { name: /Hızlı 10 soru/ }).click();
  await expect(page.locator('[data-gys-sahne]')).toBeVisible();
}
const seciliDepo = (sinavlar: Record<string, unknown> = {}, ek: Record<string, unknown> = {}) => ({
  surum: 2,
  seciliDugumId: 'yazi-isleri-muduru',
  secimOnayli: true,
  tercih: { adet: '10', mod: 'klasik', seviye: '', kanun: '' },
  gunlukHedef: 50,
  otomatikGecis: false,
  sinavlar,
  oturum: null,
  okuma: { konum: {}, kartTekrar: [], notKayitli: [] },
  ...ek,
});

test.describe('GYS V6 · çalışma ekranı', () => {
  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('çalışma yöntemleri kategoriye taşınır ve sekiz yöntemin havuzu seçili kategoriye bağlı kalır', async ({ page }) => {
    const anayasaId = 'yazi-isleri-muduru-ortak-anayasa';
    const anayasaYol = yaziIsleriYolu + 'yazi-isleri-muduru-ortak/' + anayasaId + '/';
    const anayasaSorusu = SORULAR.find((s) => s.kanun === 'anayasa')!;
    const disSoru = SORULAR.find((s) => s.kanun === '7201')!;
    const v = bosSinavVerisi();
    for (const s of [anayasaSorusu, disSoru]) cevapKaydet(v, s.id, false, '2026-12-02');
    v.kayitli = [anayasaSorusu.id, disSoru.id];
    await depoylaAc(page, seciliDepo({ [YIM]: v }));
    await expect(page.getByRole('heading', { name: 'Çalışma yöntemleri' })).toHaveCount(0);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(anayasaYol);
    const alt = page.getByRole('region', { name: 'Sınav konuları' });
    const yontemler = page.getByRole('region', { name: 'Çalışma yöntemleri' });
    // "Özel test" ve "Zayıf dersim" kaldırıldı; hata ve kayıtlı soru bu kategoride olduğu için iki koşullu yöntem görünür.
    await expect(yontemler.getByRole('link')).toHaveCount(6);
    await expect(yontemler.locator('[data-gys-kategori-yontem="zayif"]')).toHaveCount(0);
    // Sayfa tek sütunda akar: başlangıç kutusu, sınav konuları, çalışma yöntemleri (kullanıcı isteği 17.12.2026).
    const basla = (await page.locator('.gys-basla').boundingBox())!;
    const konular = (await alt.boundingBox())!;
    expect(basla.y).toBeLessThan(konular.y);
    expect((await yontemler.boundingBox())!.y).toBeGreaterThan(konular.y + konular.height);
    expect(basla.x).toBe(konular.x);
    const ids = new Set<string>(JSON.parse((await page.locator('[data-gys-kat-veri]').textContent())!).soruIds);
    expect(ids.has(anayasaSorusu.id)).toBe(true);
    expect(ids.has(disSoru.id)).toBe(false);

    await page.setViewportSize({ width: 375, height: 812 });
    expect((await yontemler.boundingBox())!.y).toBeGreaterThan((await alt.boundingBox())!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

    for (const [yontem, tur, adet] of [
      ['hizli', 'test', 10],
      ['deneme', 'deneme', 6],
      ['sonsuz', 'sonsuz', 1],
      ['hata', 'hata', 1],
      ['kayitli', 'kayitli', 1],
      ['yaris', 'yaris', 15],
    ] as const) {
      await page.goto(anayasaYol);
      await yontemler.locator(`[data-gys-kategori-yontem="${yontem}"]`).click();
      await expect(page.locator(tur === 'deneme' ? '[data-gys-deneme-sahne]' : '[data-gys-sahne]')).toBeVisible();
      const oturum = (await depoOku(page)).oturum;
      expect(oturum).toMatchObject({ dugumId: anayasaId, anahtar: YIM, tur });
      expect(oturum.sorular).toHaveLength(adet);
      expect(oturum.sorular.every((s: { id: string }) => ids.has(s.id))).toBe(true);
      if (tur === 'deneme') {
        expect(oturum.sureDk).toBe(8);
        expect(oturum.resmiAdet).toBeUndefined();
      }
    }
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('ana sayfa konu kuponları resmî kotayı gösterir ve arama iki grubu filtreler', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await depoylaAc(page, seciliDepo());
    const ortak = page.locator('[data-gys-konu-grubu="ortak"]');
    const alan = page.locator('[data-gys-konu-grubu="alan"]');
    await expect(ortak).toContainText('32 soru');
    await expect(alan).toContainText('48 soru');
    await expect(ortak.locator('li')).toHaveCount(11);
    await expect(alan.locator('li')).toHaveCount(12);
    const kart = ortak.locator('li').first();
    // Başlık yalnız konu adıdır; ilerleme kota kadar baloncuk, sayılar alt satırdadır.
    await expect(kart.getByRole('heading')).toHaveText('Türkiye Cumhuriyeti Anayasası');
    await expect(kart.locator('.gys-ana-konu-kart__kota .gys-bal')).toHaveCount(6);
    await expect(kart.locator('.gys-ana-konu-kart__sayi')).toHaveText(/Sınavda 6 soru · bankada [\d.]+ soru/);
    await expect(kart).not.toContainText(/Havuzda|Bugün çözülen/);
    expect((await kart.locator('.gys-ana-konu-kart__kota').boundingBox())!.x)
      .toBeGreaterThan((await kart.getByRole('heading').boundingBox())!.x);
    expect((await ortak.boundingBox())!.x).toBeLessThan((await alan.boundingBox())!.x);

    const ara = page.getByRole('searchbox', { name: 'Sınav konularında ara' });
    await expect(page.getByRole('link', { name: 'Resmî sınav eki' })).toBeHidden();
    const aramaSiniri = (await ara.boundingBox())!;
    // Arama kutusu, altındaki grup başlığının yazısıyla aynı hizada başlar.
    expect(Math.abs(aramaSiniri.x - (await ortak.locator('h3').boundingBox())!.x)).toBeLessThanOrEqual(1);
    await ara.fill('yargi');
    await expect(ortak.locator('li:visible')).not.toHaveCount(0);
    await expect(alan.locator('li:visible')).not.toHaveCount(0);
    await ara.fill('etik davranis');
    const oneri = page.getByRole('button', { name: 'Etik Davranış İlkeleri' });
    await expect(oneri).toBeVisible();
    await expect(alan.getByText('Eşleşen konu yok.')).toBeVisible();
    await ara.press('ArrowDown');
    await expect(oneri).toBeFocused();
    await oneri.press('Enter');
    await expect(ara).toHaveValue('Etik Davranış İlkeleri');
    await expect(ortak.locator('li:visible')).toHaveCount(1);
    await ara.fill('eşleşmeyecek konu');
    await expect(ortak.getByText('Eşleşen konu yok.')).toBeVisible();
    await page.getByRole('button', { name: 'Temizle', exact: true }).click();
    await expect(ortak.locator('li:visible')).toHaveCount(11);
    await expect(alan.locator('li:visible')).toHaveCount(12);

    for (const width of [320, 375, 414, 768]) {
      await page.setViewportSize({ width, height: 844 });
      const sol = (await ortak.boundingBox())!;
      const sag = (await alan.boundingBox())!;
      if (width < 700) {
        expect(sol.x).toBe(sag.x);
        expect(sol.y).toBeLessThan(sag.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await ara.fill('etik');
    // V6 üst menüsünde ayrı 'Konular' bağlantısı yok (Bütün konular bağlantısı /konular/ sayfasına gider); eski #konular paneli adımları kaldırıldı.
    await page.goto('/gys-app/');
    await page.getByRole('link', { name: /^Atatürk İlkeleri ve İnkılâp Tarihi, Ulusal Güvenlik/ }).click();
    await expect(page).toHaveURL(/\/adalet-bakanligi\/gys\/tasra\/yazi-isleri-muduru\/yazi-isleri-muduru-ortak\/yazi-isleri-muduru-ortak-inkilap\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Atatürk İlkeleri ve İnkılâp Tarihi, Ulusal Güvenlik');
    await expect(page.getByRole('region', { name: 'Sınav konuları' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Bu kategoriden test çöz' }).click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await page.goto('/gys-app/?secim=zabit-katibi');
    await expect(alan.locator('li')).toHaveCount(9);
    await ortak.getByRole('link', { name: /^Ortak konular/ }).click();
    await expect(page).toHaveURL(/\/adalet-bakanligi\/gys\/tasra\/zabit-katibi\/zabit-katibi-ortak\/$/);
    await expect(page.getByRole('region', { name: 'Sınav konuları' })).toBeVisible();
    await page.goto('/gys-app/');
    await alan.getByRole('link', { name: /^Göreve özel konular/ }).click();
    await expect(page).toHaveURL(/\/adalet-bakanligi\/gys\/tasra\/zabit-katibi\/zabit-katibi-alan\/$/);
    await expect(page.getByRole('region', { name: 'Sınav konuları' })).toBeVisible();
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('ana sayfa: masaüstü başlatma, sıfır göstergeler ve mobil çalışma kartı', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await depoylaAc(page, seciliDepo());
    // Kişisel özet kutuları ana sayfada yoktur (kullanıcı kararı, 02.12.2026); ana sayfa bir soruyla açılır.
    await expect(page.locator('[data-gys-ana-olcu], [data-gys-hedef]')).toHaveCount(0);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Sınavlar' })).toHaveCount(0);
    await expect(page.locator('[data-gys-manset-sik]')).toHaveCount(5);
    await page.locator('[data-gys-hizli-test]').click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await page.keyboard.press(await yanlisHarf(page));
    await page.goBack();
    await expect(page.locator('[data-gys-ana-olcu], [data-gys-hedef]')).toHaveCount(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-gys-devam-et]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
  });

  for (const viewport of [{ width: 785, height: 784 }, { width: 390, height: 844 }]) {
    // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
    test.fixme(`sihirbaz: uzun unvan listesinde tek kaydırma alanı (${viewport.width}px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await temizBasla(page);
      const sh = page.locator('[data-gys-sihirbaz]');
      await sh.locator('[data-sh-sec="kurum-adalet"]').click();
      await sh.locator('[data-sh-sec="adalet-bakanligi"]').click();
      await sh.locator('[data-sh-sec="adalet-pgm-gys"]').click();
      await expect(sh.locator('h2')).toHaveText('Unvan seçin');

      const pageY = await page.evaluate(() => window.scrollY);
      const dimensions = await sh.evaluate((dialog) => {
        const content = dialog.querySelector<HTMLElement>('[data-gys-sihirbaz-ic]')!;
        return {
          outerScroll: dialog.scrollHeight > dialog.clientHeight,
          innerOverflow: getComputedStyle(content).overflowY,
          innerScroll: content.scrollHeight > content.clientHeight,
          horizontalOverflow: dialog.scrollWidth > dialog.clientWidth,
        };
      });
      expect(dimensions).toEqual({
        outerScroll: true, innerOverflow: 'visible', innerScroll: false, horizontalOverflow: false,
      });

      await sh.evaluate((dialog) => { dialog.scrollTop = dialog.scrollHeight; });
      await expect(sh.locator('[data-sh-kapat]')).toBeInViewport();
      await expect(sh.locator('[data-sh-onceki]')).toBeInViewport();
      expect(await page.evaluate(() => window.scrollY)).toBe(pageY);
      await sh.locator('[data-sh-sec="yazi-isleri-muduru"]').click();
      await sh.locator('[data-sh-devam]').click();
      await expect(sh).toBeHidden();
      await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Yazı İşleri Müdürü');

      await page.locator('[data-gys-secim-ac]').first().click();
      await sh.evaluate((dialog) => { dialog.scrollTop = dialog.scrollHeight; });
      await sh.locator('[data-sh-kapat]').click();
      await expect(sh).toBeHidden();
    });
  }

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('sihirbaz: adım adım seçim, arama, geri dönüş, hatırlama ve sınava göre ayrı istatistik', async ({ page }) => {
    await temizBasla(page);
    const sh = page.locator('[data-gys-sihirbaz]');
    await expect(sh).toBeVisible();
    await expect(sh.locator('h2')).toHaveText('Kurum seçin');
    await expect(sh.locator('.sh-kurum')).toHaveCount(15);
    await expect(sh.locator('.sh-logo img')).toHaveCount(15);
    await sh.locator('.sh-logo img').evaluateAll(els=>Promise.all(els.map(el=>(el as HTMLImageElement).decode())));
    await sh.locator('[data-sh-sec="kurum-adalet"]').focus();
    await page.keyboard.press('Enter');
    await expect(sh.locator('[data-sh-sec]')).toHaveCount(4);
    await sh.locator('[data-sh-sec="adalet-bakanligi"]').click();
    await expect(sh.locator('h2')).toHaveText('Sınav türü seçin');
    await sh.locator('[data-sh-sec="adalet-pgm-uds"]').click();
    await expect(sh.locator('h2')).toHaveText('Unvan seçin');
    // Bir kurumda arama, başka bir sınava atlatmaz.
    await sh.locator('[data-sh-ara]').fill('psikolog');
    await expect(sh.locator('[data-sh-sec]')).toHaveCount(1);
    await sh.locator('[data-sh-ara]').fill('yazı işleri');
    await expect(sh.locator('[data-sh-git="yazi-isleri-muduru"]')).toHaveCount(0);
    await sh.locator('[data-sh-ara]').fill('');
    // Önceki adımı değiştirince alt seçim temizlenir.
    await sh.locator('[data-sh-sec="uds-psikolog"]').click();
    await sh.locator('[data-sh-geri="2"]').click();
    await sh.locator('[data-sh-sec="adalet-pgm-gys"]').click();
    await expect(sh.locator('[aria-pressed="true"]')).toHaveCount(0);
    await sh.locator('[data-sh-sec="yazi-isleri-muduru"]').click();
    await expect(sh.locator('.sh-sonuc')).toContainText('Yazı İşleri Müdürü');
    await sh.locator('[data-sh-devam]').click();
    await expect(sh).toBeHidden();
    await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Yazı İşleri Müdürü');

    // Bir soru çöz: istatistik bu sınava yazılır.
    await hizliOnBaslat(page);
    await page.keyboard.press(await yanlisHarf(page));
    // Kategori sayfasından başlayan test kapanınca o sayfaya döner (02.12.2026).
    await page.locator('[data-gys-cik]').click();
    await expect(page).toHaveURL(new RegExp(yaziIsleriYolu + '$'));
    await page.goto('/gys-app/');
    expect((await depoOku(page)).sinavlar[YIM].cozum).toBe(1);

    await page.reload();
    await expect(sh).toBeHidden();
    await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Yazı İşleri Müdürü');

    // Başka sınava geçince istatistik karışmaz.
    await page.locator('[data-gys-secim-ac]').first().click();
    await expect(sh.locator('h2')).toHaveText('Seçiminizi inceleyin');
    await sh.locator('[data-sh-onceki]').click();
    await expect(sh.locator('h2')).toHaveText('Unvan seçin');
    await sh.locator('[data-sh-ara]').fill('yazı');
    await sh.getByRole('button', { name: 'Kurum değiştir' }).click();
    await expect(sh.locator('h2')).toHaveText('Kurum seçin');
    await expect(sh.locator('[data-sh-ara]')).toHaveValue('');
    await expect(sh.locator('h2')).toBeFocused();
    await sh.locator('[data-sh-kapat]').click();
    await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Yazı İşleri Müdürü');
    await page.locator('[data-gys-secim-ac]').first().click();
    await sh.locator('[data-sh-onceki]').click();
    await sh.locator('[data-sh-sec="mubasir"]').click();
    await sh.locator('[data-sh-devam]').click();
    await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Mübaşir');
    expect(Object.entries((await depoOku(page)).sinavlar).filter(([k]) => k.endsWith('/mubasir')).every(([, v]) => v.cozum === 0)).toBeTruthy();
    await page.locator('[data-gys-secim-ac]').first().click();
    await sh.locator('[data-sh-onceki]').click();
    await sh.locator('[data-sh-sec="yazi-isleri-muduru"]').click();
    await sh.locator('[data-sh-devam]').click();
    await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Yazı İşleri Müdürü');
    const depo = await depoOku(page);
    expect(depo.sinavlar[YIM].cozum).toBe(1);
    expect(Object.keys(depo.sinavlar)).toContain(YIM);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('soru ekranı: yanlışta açıklama, cevaptan önce topluluk yok, otomatik geçiş yalnız doğruda, kutlama yok', async ({ page }) => {
    await page.goto('/gys-app/');
    await depoYaz(page, seciliDepo({}, { otomatikGecis: true }));
    await page.reload();
    await hizliOnBaslat(page);
    await expect(page).toHaveURL(/#soru$/);
    await expect(page.locator('.gys-ust')).toBeHidden();
    await expect(page.locator('[data-gys-soru-istatistik]')).toBeEmpty();
    await expect(page.locator('[data-gys-sonraki]')).toBeDisabled();

    // Yanlış cevap: doğru şık yeşil, seçilen kırmızı, açıklama açık; otomatik geçiş yok.
    await page.keyboard.press(await yanlisHarf(page));
    await expect(page.locator('.gys-sik--yanlis')).toHaveCount(1);
    await expect(page.locator('.gys-sik--dogru')).toHaveCount(1);
    await expect(page.locator('[data-gys-aciklama]')).toContainText('Doğru cevap');
    await expect(page.locator('[data-gys-aciklama]')).toContainText('Mevzuat metni');
    await page.waitForTimeout(3600);
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 1 / 10');

    // Enter ile sonraki; doğru cevapta 3 sn sonra otomatik geçer, metinde tebrik yok.
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 2 / 10');
    await page.keyboard.press(await dogruHarf(page));
    await expect(page.locator('[data-gys-oto-durum]')).toContainText('saniye sonra sonraki soru');
    const metin = (await page.locator('[data-gys-sahne]').innerText()).toLocaleLowerCase('tr');
    for (const yasak of ['tebrik', 'harika', 'mükemmel', 'süper', 'bravo']) expect(metin).not.toContain(yasak);
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 3 / 10', { timeout: 6000 });

    // Soru çözerken ayarlar: 2 şıka geçiş cevaplanmamış soruya hemen uygulanır.
    await page.locator('[data-gys-ayar-ac]').click();
    await page.locator('[data-gys-odak-mod] label', { hasText: '2 şık' }).click();
    await expect(page.locator('[data-gys-siklar] .gys-sik')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-gys-ayar-panel]')).toBeHidden();
    await page.locator('[data-gys-ayar-ac]').click();
    await page.locator('[data-gys-odak-mod] label', { hasText: '5 şık' }).click();
    await page.locator('[data-gys-ayar-ac]').click();
    await expect(page.locator('[data-gys-siklar] .gys-sik')).toHaveCount(5);
    // "Bu soruda bekle" geçişi durdurur; K kaydeder; ← önceki soruya döner ve cevap yeniden sayılmaz.
    await page.keyboard.press(await dogruHarf(page));
    await page.locator('[data-gys-oto-bekle]').click();
    await page.waitForTimeout(3600);
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 3 / 10');
    await page.keyboard.press('k');
    await expect(page.locator('[data-gys-kaydet]')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 2 / 10');
    await expect(page.locator('[data-gys-siklar] .gys-sik').first()).toBeDisabled();
    const d = await depoOku(page);
    expect(d.sinavlar[YIM].cozum).toBe(3);
    expect(d.sinavlar[YIM].kayitli).toHaveLength(1);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('kaldığın yerden devam: sıra, şıklar ve cevaplar yenilemeden sonra korunur; geri tuşu odaktan çıkar', async ({ page }) => {
    await page.goto('/gys-app/');
    await depoYaz(page, seciliDepo());
    await page.reload();
    await hizliOnBaslat(page);
    const ilkMetin = await page.locator('[data-gys-soru-metin]').innerText();
    const sikMetni = () => page.locator('[data-gys-siklar] .gys-sik > span:not(.gys-sik__isaret)').allInnerTexts();
    const ilkSiklar = await sikMetni();
    await page.keyboard.press(await yanlisHarf(page));
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 2 / 10');
    await expect.poll(async () => (await depoOku(page)).oturum?.idx).toBe(1);

    // Sayfa yenilense de aynı soruda kalır.
    await page.reload();
    await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 2 / 10');
    // Geri tuşu testin açıldığı kategori sayfasına döner (yenilemeden sonra da); devam kartı çalışma alanındadır.
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(yaziIsleriYolu + '$'));
    await page.goto('/gys-app/');
    await expect(page.locator('[data-gys-sahne]')).toBeHidden();
    await expect(page.locator('[data-gys-devam]')).toContainText('Soru 2 / 10');
    await page.locator('[data-gys-devam-et]').click();
    await page.locator('[data-gys-onceki]').click();
    await expect.poll(async () => sade((await page.locator('[data-gys-soru-metin]').textContent()) ?? '')).toBe(sade(ilkMetin));
    expect(await sikMetni()).toEqual(ilkSiklar);
    await expect(page.locator('.gys-sik--yanlis')).toHaveCount(1);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('tekrar merkezi: konu bazında sayı, sıfır hatalı konu yok, doğru cevapla liste boşalır, geçmiş kalır', async ({ page }) => {
    const anayasa = SORULAR.find((s) => s.kanun === 'anayasa' && !s.pasif)!;
    const tebligat = SORULAR.filter((s) => s.kanun === '7201' && !s.pasif).slice(0, 2);
    const v = bosSinavVerisi();
    cevapKaydet(v, anayasa.id, false, '2026-12-01');
    for (const s of tebligat) cevapKaydet(v, s.id, false, '2026-12-01');
    cevapKaydet(v, tebligat[0].id, false, '2026-12-01');
    await depoylaAc(page, seciliDepo({ [YIM]: v }), '/gys-app/#tekrar');
    const liste = page.locator('[data-gys-hata-liste]');
    await expect(page.locator('[data-gys-tekrar-hata-sayi]')).toHaveText('3');
    await expect(liste.locator('.gys-grup')).toHaveCount(2);
    await expect(liste.locator('.gys-grup').first()).toContainText('2 soru');
    await expect(liste).not.toContainText('0 soru');

    // Anayasa grubunu doğru cevapla: konu listeden kalkar.
    const grup = liste.locator('.gys-grup', { hasText: '1 soru' });
    await grup.locator('[data-gys-grup-coz]').click();
    await page.keyboard.press(await dogruHarf(page));
    await page.locator('[data-gys-sonraki]').click();
    await expect(page.locator('[data-gys-sonuc]')).toContainText('tekrar listenizden çıktı');
    await page.locator('[data-gys-sonuc] [data-gys-ayarlara]').click();
    await expect(page).toHaveURL(/#tekrar$/);
    await expect(liste.locator('.gys-grup')).toHaveCount(1);
    await expect(page.locator('[data-gys-tekrar-hata-sayi]')).toHaveText('2');

    // Kalanları "doğru yapana kadar" çöz.
    await page.locator('[data-gys-hata-coz]').click();
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press(await dogruHarf(page));
      await page.keyboard.press('Enter');
    }
    await page.locator('[data-gys-sonuc] [data-gys-ayarlara]').click();
    await expect(liste).toHaveText('Tekrar edilecek hatalı soru bulunmuyor.');
    // En çok yanlış listesi geçmişi gösterir.
    await page.locator('[data-gys-hata-filtre="encok"]').click();
    await expect(liste).toContainText('2 kez yanlış');
    const d = await depoOku(page);
    expect(d.sinavlar[YIM].gecmis[tebligat[0].id].yanlis).toBe(2);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('deneme: anında geri bildirim yok, cevap değişir, işaretlenir, süre yenilemede sürer, sonuç ayrı ekranda', async ({ page }) => {
    await depoylaAc(page, seciliDepo(), '/gys-app/#denemeler');
    await expect(page.locator('[data-gys-deneme-bilgi]')).toContainText('100 dakika');
    await expect(page.locator('[data-gys-deneme-bilgi]')).toContainText('80');
    await page.locator('[data-gys-deneme]').click();
    await expect(page).toHaveURL(/#deneme$/);
    await expect(page.locator('[data-gys-deneme-sira]')).toHaveText('Soru 1 / 80');
    await expect(page.locator('[data-gys-deneme-saat]')).toHaveText(/^(1:39:5\d|1:40:00)$/);
    await page.keyboard.press('a');
    await page.keyboard.press('b');
    await expect(page.locator('[data-gys-deneme-siklar] .is-secili')).toHaveCount(1);
    await expect(page.locator('.gys-sik--dogru, .gys-sik--yanlis')).toHaveCount(0);
    await page.keyboard.press('m');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('c');
    await expect(page.locator('[data-gys-deneme-harita-ozet]')).toHaveText('2 cevaplı, 78 boş, 1 işaretli');

    await page.reload();
    await expect(page.locator('[data-gys-deneme-sira]')).toHaveText('Soru 2 / 80');
    await expect(page.locator('[data-gys-deneme-harita-ozet]')).toHaveText('2 cevaplı, 78 boş, 1 işaretli');

    await page.locator('[data-gys-deneme-bitir]').click();
    await expect(page.locator('[data-gys-deneme-onay]')).toContainText('78 boş');
    await page.locator('[data-gys-deneme-bitir-onay]').click();
    const sonuc = page.locator('[data-gys-deneme-sonuc]');
    await expect(sonuc).toBeVisible();
    await expect(sonuc).toContainText('Boş');
    await expect(sonuc.locator('.gys-dsonuc__soru')).toHaveCount(80);
    await sonuc.locator('[data-gys-dsonuc-suz="isaretli"]').click();
    await expect(sonuc.locator('.gys-dsonuc__soru:visible')).toHaveCount(1);
    const d = await depoOku(page);
    expect(d.oturum).toBeNull();
    expect(d.sinavlar[YIM].denemeler).toHaveLength(1);
    expect(d.sinavlar[YIM].denemeler[0]).toMatchObject({ toplam: 80, bos: 78, tam: true });
    expect(d.sinavlar[YIM].cozum).toBe(2);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('okuma ve tekrar kategori kapsamını ve kaynak yoksa boş listeyi korur', async ({ page }) => {
    await depoylaAc(page, seciliDepo());
    await expect(page.getByRole('heading', { name: 'Okuma ve tekrar' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Sınav ve kaynaklar' })).toHaveCount(0);
    await expect(page.locator('[data-gys-nav="/#kaynaklar"]')).toHaveCount(0);
    const ortak = yaziIsleriYolu + 'yazi-isleri-muduru-ortak/';
    const anayasa = ortak + 'yazi-isleri-muduru-ortak-anayasa/';
    await page.goto(anayasa);
    const okuma = page.getByRole('region', { name: 'Okuma ve tekrar' });
    for (const [ad, secici, cik] of [
      ['Bilgi kartları', '[data-kt-kanun]', '[data-kt-cik]'],
      ['Kısa notlar', '[data-ok-kanun]', '[data-ok-cik]'],
      ['Şifreler', '[data-ok-kanun]', '[data-ok-cik]'],
    ] as const) {
      await okuma.getByRole('link', { name: ad }).click();
      const konu = page.locator(secici);
      await expect(konu).toBeVisible();
      const degerler = () => konu.locator('option').evaluateAll((secenekler) => secenekler.map((o) => (o as HTMLOptionElement).value));
      expect(await degerler()).toEqual(['', 'anayasa']);
      await page.reload();
      await expect(konu).toBeVisible();
      expect(await degerler()).toEqual(['', 'anayasa']);
      await page.locator(cik).click();
      await expect(page).toHaveURL(anayasa);
    }
    await page.goto(yaziIsleriYolu + 'yazi-isleri-muduru-alan/yim-komisyon-yapisi/');
    await okuma.getByRole('link', { name: 'Bilgi kartları' }).click();
    await expect(page.getByText('Bu kategoriye henüz uygun kart eklenmedi.')).toBeVisible();
    await expect(page.locator('[data-kt-kart]')).toHaveCount(0);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('okuma ekranları: kart ön/arka yüz ve tekrar listesi, şifre, kısa not araması, konu özeti içindekiler', async ({ page }) => {
    await page.goto('/gys-app/');
    await depoYaz(page, seciliDepo());
    await page.goto(yaziIsleriYolu);
    const okuma = page.getByRole('region', { name: 'Okuma ve tekrar' });
    await okuma.getByRole('link', { name: 'Bilgi kartları' }).click();
    const ok = page.locator('[data-gys-okuma]');
    await expect(ok).toBeVisible();
    await expect(page.locator('.gys-ustnav')).toBeHidden();
    // Cevap varsayılan olarak görünür; dokununca açma isteğe bağlıdır.
    await expect(ok.locator('.gys-fkart__arka')).toBeVisible();
    await ok.locator('[data-kt-cevap]').selectOption('dokun');
    await expect(ok.locator('.gys-fkart__arka')).toHaveCount(0);
    await ok.locator('[data-kt-kart]').click();
    await expect(ok.locator('.gys-fkart__arka')).toBeVisible();
    await ok.locator('[data-kt-tekrar]').click();
    await expect(ok.locator('[data-kt-tekrar]')).toHaveAttribute('aria-pressed', 'true');
    const toplam = Number((await ok.locator('.gys-odak__baslik span').innerText()).split('/')[1]);
    // Kart gizlenince desteden çıkar; "Gizlenenler" süzgecinde görünür ve geri alınabilir.
    const gizlenen = await ok.locator('[data-kt-kart] h1').innerText();
    await ok.locator('[data-kt-gizle]').click();
    await expect(ok.locator('.gys-odak__baslik span')).toHaveText(`1 / ${toplam - 1}`);
    await expect(ok.locator('[data-kt-kart] h1')).not.toHaveText(gizlenen);
    await ok.locator('[data-kt-gizliler]').check();
    await expect(ok.locator('[data-kt-kart] h1')).toHaveText(gizlenen);
    await ok.locator('[data-kt-gizliler]').uncheck();
    // Cevap açık modu ve kaydırma
    await ok.locator('[data-kt-cevap]').selectOption('acik');
    await expect(ok.locator('.gys-fkart__arka')).toBeVisible();
    const kart = ok.locator('[data-kt-kart]');
    const kutu = (await kart.boundingBox())!;
    await page.mouse.move(kutu.x + kutu.width / 2, kutu.y + 60);
    await page.mouse.down();
    await page.mouse.move(kutu.x + kutu.width / 2 - 150, kutu.y + 60, { steps: 6 });
    await page.mouse.up();
    await expect(ok.locator('.gys-odak__baslik span')).toHaveText(`2 / ${toplam - 1}`);
    // Ön ve arka yüzün dörder saniyelik sürelerini tarayıcı saatinde ilerlet.
    await page.clock.install();
    await ok.locator('[data-kt-sure]').selectOption('4');
    await ok.locator('[data-kt-oynat]').click();
    await expect(ok.locator('[data-kt-oynat]')).toHaveAttribute('aria-pressed', 'true');
    await page.clock.runFor(8000);
    await expect(ok.locator('.gys-odak__baslik span')).toHaveText(`3 / ${toplam - 1}`);
    await page.keyboard.press('p');
    await expect(ok.locator('[data-kt-oynat]')).toHaveAttribute('aria-pressed', 'false');
    await ok.locator('[data-kt-cik]').click();

    await okuma.getByRole('link', { name: 'Şifreler' }).click();
    await expect(ok.locator('.gys-sifre__kod')).toBeVisible();
    await expect(ok).toContainText('esas olan yürürlükteki mevzuat metnidir');
    await ok.locator('[data-ok-cik]').click();

    await okuma.getByRole('link', { name: 'Kısa notlar' }).click();
    await ok.locator('[data-ok-ara]').fill('tebligat');
    await expect(ok.locator('.gys-not__sure')).toBeVisible();
    await expect(ok.locator('[data-ok-ara]')).toBeFocused();
    await ok.locator('[data-ok-cik]').click();

    // Konular görünümündeki özet listesi kaldırıldı; özet okuma adresi doğrudan açılır.
    await page.goto('about:blank');
    await page.goto('/gys-app/#oku-ozet-tebligat-7201-tam-ozet');
    await expect(ok.locator('.gys-icindekiler')).toContainText('6 bölüm');
    await ok.locator('.gys-icindekiler summary').click();
    await ok.locator('[data-ok-git="5"]').click();
    await expect(ok.locator('[data-ok-soru="7201"]')).toBeVisible();
    const d = await depoOku(page);
    expect(d.okuma.kartTekrar).toHaveLength(1);
    expect(d.okuma.kartGizli).toHaveLength(1);
    expect(d.okuma.kartAyar).toMatchObject({ cevapAcik: true, sure: 4, rastgele: true });
    await expect.poll(async () => (await depoOku(page)).okuma.konum['ozet:tebligat-7201-tam-ozet']).toBe(5);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('mülakat unvanın dersidir: menüde yoktur, test ayrı kovada tutulur ve toplamlara yansır', async ({ page }) => {
    await depoylaAc(page, seciliDepo());
    await expect(page.locator('.gys-ustnav [data-gys-nav="/mulakat/"]')).toHaveCount(0);
    await page.locator('[data-gys-mulakat-baslat]').first().click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await expect(page.locator('[data-gys-dugum-baslik]')).toHaveText('Yazı İşleri Müdürü mülakat testi');
    await expect(page.locator('[data-gys-siklar] .gys-sik')).toHaveCount(5);
    await expect(page.locator('[data-gys-aktif-mod]')).toHaveText('5 şık');
    await expect(page.locator('[data-gys-soru-sayfa]')).toHaveAttribute('href', /^https:\/\/657\.com\.tr\/[a-z0-9-]+\/$/);
    await page.keyboard.press(await yanlisHarf(page));
    await expect(page.locator('[data-gys-aciklama]')).toContainText('Doğru cevap');
    await expect.poll(async () => (await depoOku(page)).sinavlar['ortak/mulakat']?.cozum).toBe(1);
    const d = await depoOku(page);
    // Unvandan bağımsız ortak kova; seçili sınavın istatistiğine karışmaz.
    expect(d.sinavlar['ortak/mulakat'].cozum).toBe(1);
    expect(d.sinavlar[YIM]?.cozum ?? 0).toBe(0);
    // Ayrı saklanır ama kişinin çözülen toplamına, bugünkü sayıya ve geçmişine yansır.
    await page.goto('/gys-app/#gelisim');
    if (await page.locator('[data-gys-sahne]').isVisible()) await page.locator('[data-gys-cik]').click();
    await page.goto('/gys-app/#gelisim');
    const perf = page.locator('[data-gys-perf-ozet] tbody tr');
    await expect(perf.nth(0)).toContainText('Bugün');
    await expect(perf.nth(0).locator('td').first()).toHaveText('1');
    await expect(perf.nth(3).locator('td').first()).toHaveText('1');
    // /mulakat/ adresi soruları ve arama araçlarını gösterir, testi kendiliğinden başlatmaz.
    await page.goto('/gys-app/mulakat/');
    await expect(page.locator('[data-gys-sahne]')).toBeHidden();
    await expect(page.locator('[data-gys-panel="mulakat"]')).toBeVisible();
    await expect(page.locator('[data-mul-ara]')).toBeVisible();
    // Liste/kart değerlendirmesi de çözülen soru sayılır; aynı kart ikinci kez sayılmaz.
    await page.locator('[data-mul-liste] summary').first().click();
    await page.locator('[data-mul-l-isaret="bildim"]').first().click();
    await expect.poll(async () => (await depoOku(page)).sinavlar['ortak/mulakat'].cozum).toBe(2);
    await page.locator('[data-mul-liste] summary').first().click();
    await page.locator('[data-mul-l-isaret="tekrar"]').first().click();
    expect((await depoOku(page)).sinavlar['ortak/mulakat'].cozum).toBe(2);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('tekrar sekmesi hatalı mülakat sorularını da listeler', async ({ page }) => {
    await depoylaAc(page, seciliDepo());
    await page.locator('[data-gys-mulakat-baslat]').first().click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await page.keyboard.press(await yanlisHarf(page));
    await expect(page.locator('[data-gys-aciklama]')).toContainText('Doğru cevap');
    await page.locator('[data-gys-cik]').click();
    await page.locator('.gys-ustnav [data-gys-nav="/#tekrar"]').click();
    await expect(page.locator('[data-gys-panel="tekrar"]')).toBeVisible();
    await expect(page.locator('[data-gys-tekrar-hata-sayi]')).toHaveText('1');
    await expect(page.locator('[data-gys-hata-liste]')).toContainText('Sözlü mülakat soruları');
    await expect(page.locator('[data-gys-hata-coz]')).toBeEnabled();
  });

  test('kaynaklar modalda açılır, deneme kitapçığı kategoriyle sınırlıdır; eski Kaynaklar ve Soru çöz adresleri ana sayfaya döner', async ({ page }) => {
    await depoylaAc(page, seciliDepo(), '/gys-app/#kaynaklar');
    await expect(page).toHaveURL(/\/gys-app\/$/);
    await expect(page.locator('[data-gys-panel="kaynaklar"]')).toHaveCount(0);
    await page.goto('about:blank');
    await page.goto('/gys-app/#soru-coz');
    await expect(page).toHaveURL(/\/gys-app\/$/);
    await expect(page.locator('[data-gys-panel="coz"]')).toHaveCount(0);
    await expect(page.locator('[data-gys-nav="/#soru-coz"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Gelişimim' })).toHaveCount(0);

    const anayasa = yaziIsleriYolu + 'yazi-isleri-muduru-ortak/yazi-isleri-muduru-ortak-anayasa/';
    await page.goto(anayasa);
    await expect(page.locator('.gys-ikili .btn--quiet')).toHaveCount(0);
    // Hatalı ya da kayıtlı soru yokken bu yöntemler gizlidir.
    await expect(page.locator('[data-gys-kategori-yontem="hata"]')).toBeHidden();
    await expect(page.locator('[data-gys-kategori-yontem="kayitli"]')).toBeHidden();
    await expect(page.locator('[data-gys-kategori-yontem="hizli"]')).toBeVisible();
    const modal = page.locator('[data-gys-kaynak-modal]');
    await expect(modal).toBeHidden();
    await page.locator('[data-gys-kaynak-ac]').click();
    await expect(modal).toBeVisible();
    await expect(modal.getByRole('heading', { name: 'Kategoriye Özel İndirilebilir Kaynaklar ve PDF Araçları' })).toBeVisible();
    // Kaydı olmayan belge düğmesi gösterilmez.
    for (const ek of await modal.locator('[data-gys-belge] small').allTextContents()) expect(ek).not.toMatch(/^0 /);

    await modal.locator('[data-gys-deneme-ac]').click();
    // Kategorinin resmî kotası (6 soru) varsayılan seçenektir.
    await expect(modal.locator('[data-gys-deneme-form] input:checked')).toHaveValue('6');
    await modal.locator('[data-gys-deneme-form] input[value="10"]').check();
    await modal.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
    const kitapcik = page.frameLocator('[data-gys-belge-onizleme]');
    await expect(kitapcik.locator('.dk-soru')).toHaveCount(10);
    const kimlikler = JSON.parse((await modal.getAttribute('data-gys-soru-kimlikleri')) ?? '[]') as string[];
    const kategoriMetinleri = TUM_SORULAR.filter((s) => kimlikler.includes(s.id)).map((s) => sade(s.soru));
    for (const soru of await kitapcik.locator('.dk-kok p').allTextContents()) expect(kategoriMetinleri.some((m) => m.includes(sade(soru))), soru.slice(0, 80)).toBeTruthy();
    const kaynak = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
    expect(kaynak).toContain('KİTAPÇIK TÜRÜ');
    expect(kaynak).toContain('A SORU KİTAPÇIĞI CEVAP ANAHTARI');
    expect(kaynak).toContain('resmî sınav belgesi değildir');
    // ÖDSGM kitapçık düzeni örnek alınır ama kurum adı, logo ya da mühür kullanılmaz.
    const kapak = kaynak.slice(kaynak.indexOf('<section class="dk-kapak">'), kaynak.indexOf('</section>'));
    expect(kapak).not.toMatch(/ÖSYM|Ölçme, Değerlendirme|Millî Eğitim Bakanlığı|MİLLÎ EĞİTİM|<img/);
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();

    // Sınav sayfasında da aynı modal vardır.
    await page.goto(yaziIsleriYolu);
    await expect(page.locator('[data-gys-kaynak-ac]')).toBeVisible();
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('eski kayıt göçü: v1 verisi seçili sınava aktarılır, eski anahtar silinmez', async ({ page }) => {
    const soru = SORULAR.find((s) => s.kanun === '7201' && !(s as { pasif?: boolean }).pasif)!;
    await page.goto('/gys-app/');
    await page.evaluate((id) => {
      localStorage.clear();
      localStorage.setItem('657:gys:durum', JSON.stringify({ seciliDugumId: 'mubasir', secimOnayli: true, toplamCozulen: 7, toplamDogru: 5, tercih: { adet: '40', mod: 'klasik', seviye: '' }, hatalar: { [id]: { soruId: id, tarih: '2026-11-20', hataSayisi: 2, sonDogru: false } }, soruGecmisi: { [id]: { cozum: 2, dogru: 0, yanlis: 2 } } }));
      localStorage.setItem('657:gys-kayitli:v1', JSON.stringify([id]));
    }, soru.id);
    await page.reload();
    await expect(page.locator('[data-gys-sihirbaz]')).toBeHidden();
    await expect(page.locator('[data-gys-secim-ad]')).toHaveText('Mübaşir');
    expect(Object.entries((await depoOku(page)).sinavlar).find(([k]) => k.endsWith('/mubasir'))?.[1].cozum).toBe(7);
    // V6 ekranında hata/kayıtlı sayacı yok; aktarılan kayıt kişisel depoda aranır.
    expect(JSON.stringify(await depoOku(page))).toContain(soru.id);
    expect(await page.evaluate(() => localStorage.getItem('657:gys:durum'))).toContain('"toplamCozulen":7');
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('ortak genişlik, mobil alt menü ve odakta gizleme', async ({ page }) => {
    await page.goto('/gys-app/');
    await depoYaz(page, seciliDepo());
    await page.reload();
    const kenarlar = await page.evaluate(() =>
      ['.gys-ust__ic', '[data-gys-panel="ana"] .gys-altmenu', '.gys-cumle', '.sub-footer .container'].map((s) => {
        const el = document.querySelector(s)!;
        const r = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        return Math.round(r.left + parseFloat(st.paddingLeft));
      })
    );
    expect(new Set(kenarlar).size).toBe(1);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator('.gys-altnav')).toBeVisible();
    await page.locator('.gys-altnav a', { hasText: 'Tekrar' }).click();
    await expect(page.locator('[data-gys-panel="tekrar"]')).toBeVisible();
    await page.locator('.gys-altnav a', { hasText: 'Çalış' }).click();
    await hizliOnBaslat(page);
    await expect(page.locator('.gys-altnav')).toBeHidden();
    const sik = await page.locator('[data-gys-siklar] .gys-sik').first().boundingBox();
    expect(sik!.height).toBeGreaterThanOrEqual(48);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  });

  test('canlı GYS yalnız toplu sonucu kullanır ve eski tarayıcı rumuzunu kaldırır', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('657:canli-anonim:v1', 'Eski yerel tanımlayıcı'));
    await page.route(/\/_657-servis\/api\/canli-sinav\?/, (r) =>
      r.fulfill({
        json: { sinavlar: [
          { id: 'cs1', tur: 'gys', baslik: 'Aralık etkinliği', aciklama: '', baslangic: '2026-12-01T10:00:00+03:00', bitis: '2026-12-02T10:00:00+03:00', durum: 'bitti', dagilim: { katilimci: 10, ortalamaPuan: 60 } },
          { id: 'cs2', tur: 'gys', baslik: 'Küçük grup', baslangic: '2026-12-01T10:00:00+03:00', bitis: '2026-12-31T10:00:00+03:00', durum: 'aktif', dagilim: null, liderlik: [{ rumuz: 'Yerel fixture rumuzu', skor: 90 }] },
        ] },
      })
    );
    await page.goto('/gys-app/canli-sinav/');
    const canli = page.locator('#gys-canli-sinav');
    await expect(canli).toContainText('Yaklaşık ortalama puan');
    await expect(canli).toContainText('60');
    await expect(canli).not.toContainText('Yerel fixture rumuzu');
    await expect(canli.locator('.cs-tablo')).toHaveCount(0);
    await expect(canli.locator('input[name="rumuz"]')).toHaveCount(0);
    await expect(canli.locator('[data-cs-sonuc-form]')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('657:canli-anonim:v1'))).toBeNull();
  });

  test('çalışma etkinliği takvim arızasında yerel özeti korur ve etkinliğe göndermez', async ({ page }) => {
    const requests: string[] = [];
    await page.route(/\/_657-servis\/api\/canli-sinav/, (route) => {
      requests.push(route.request().method());
      return route.fulfill({ status: 503, json: { error: 'Sentetik servis kesintisi' } });
    });
    await page.goto('/gys-app/canli-sinav/');
    const panel = page.locator('#gys-canli-sinav');
    await expect(panel).toContainText('Bu sınav için henüz çalışma kaydı yok.');
    await expect(panel).toContainText('Etkinlik takvimine şu an ulaşılamıyor.');
    await depoYaz(page, seciliDepo({
      [YIM]: { ...bosSinavVerisi(), cozum: 12, dogru: 8, denemeler: [
        { tarih: '2026-12-01', ad: 'Önceki kişisel deneme', toplam: 10, dogru: 8, yanlis: 2, bos: 0, puan: 80, sureSn: 100, tam: false },
      ] },
    }));
    await page.reload();
    await expect(panel.locator('[data-gys-canli-ozet-cozum]')).toHaveText('12');
    await expect(panel.locator('[data-gys-canli-ozet-dogru]')).toHaveText('8');
    await expect(panel.locator('[data-gys-canli-son-deneme]')).toContainText('Önceki kişisel deneme');
    await expect(panel.locator('[data-gys-canli-ozet-bos]')).toBeHidden();
    await expect(panel.locator('[data-cs-sonuc-form]')).toHaveCount(0);
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.every((method) => method === 'GET')).toBe(true);
  });

  test('mülakat akıllı çeldirici motoru başkent, yıl ve hukuk sorularında tür/uzunluk/konu uyumlu yanlış şıklar üretir', () => {
    const uzunYasama =
      'Bir yasama dönemi içinde verilen bir yasa tasarısı veya yasa taslağının ya da bir önerinin yine o yasama dönemi içinde yasalaşamaması durumunda o yasa tasarısı yada teklifinin artık görüşülme olanağının kalmadığını açıklayan terimdir :';
    const ornek = [
      { id: '1', s: 'Portekizin başkenti?', c: 'Lizbon', m: 0 },
      { id: '2', s: 'İspanyanın başkenti?', c: 'Madrid', m: 0 },
      { id: '3', s: 'İtalyanın başkenti?', c: 'Roma', m: 0 },
      { id: '4', s: 'Japonya başkenti?', c: 'Tokyo', m: 0 },
      { id: '5', s: 'Yunanistanın başkenti?', c: 'Atina', m: 0 },
      { id: '6', s: 'Polonyanın başkenti?', c: 'Varşova', m: 0 },
      { id: '7', s: 'Yasama dönemi kadük tanımı', c: uzunYasama, m: 1 },
      { id: '8', s: 'Cumhuriyet hangi yılda ilan edildi?', c: '1923', m: 0 },
      { id: '9', s: 'Ankara hangi yılda başkent oldu?', c: '1923 yılının Ekim ayı', m: 0 },
      { id: '10', s: 'TBMM hangi yılda açıldı?', c: '1920', m: 0 },
      { id: '10b', s: 'Teşkilatı Esasiye Kanunu hangi yılda kabul edildi?', c: '1921', m: 0 },
      { id: '11', s: 'Saltanat hangi yılda kaldırıldı?', c: '1922', m: 0 },
      { id: '12', s: 'Halifelik hangi yılda kaldırıldı?', c: '1924', m: 0 },
      { id: '13', s: '657 DMK disiplin soruşturmasında uyarma savunma süresi ve zamanaşımı ilkeleri nelerdir?', c: '657 sayılı Kanuna göre savunma süresi en az yedi gün olup uyarma ve kınamada soruşturmaya bir ay içinde başlanmalıdır; aksi hâlde ceza verme yetkisi zamanaşımına uğrar.', m: 1 },
      { id: '14', s: '657 DMK aylıktan kesme ve kademe durdurma disiplin cezaları nasıl uygulanır?', c: '657 sayılı Kanuna göre aylıktan kesme brüt aylıktan otuzda bir ila sekizde bir arasında kesinti yapılarak uygulanır; kademe ilerlemesinin durdurulması ise bir ila üç yıl sürer.', m: 1 },
    ];
    expect(mulakatKategorisi(ornek[0])).toBe('baskent');
    expect(mulakatKategorisi(ornek[7])).toBe('yil');
    const ciktilar = mulakatCeldiricileriUret(ornek, 4, () => 0.1);

    expect(ciktilar[0]).toHaveLength(4);
    for (const s of ciktilar[0]) {
      expect(s.length).toBeLessThanOrEqual(32);
      expect(s).not.toMatch(/:$/);
      expect(['Madrid', 'Roma', 'Tokyo', 'Atina', 'Varşova']).toContain(s);
    }

    expect(ciktilar[7]).toHaveLength(4);
    expect(ciktilar[7].every((s) => /\b(1920|1921|1922|1924)\b/.test(s))).toBe(true);

    expect(ciktilar[13]).not.toContain('Lizbon');
    expect(ciktilar[13]).not.toContain(uzunYasama);
    expect(ciktilar[13].some((s) => s.includes('aylıktan kesme'))).toBe(true);
  });

  test('2.287 mülakat sorusu TDK ve 2026 günceldir, her soruda 4-5 temiz çeldirici bulunur ve motor başkasından karıştırmaz', () => {
    const sorularListe = mulakatVeri as { slug: string; soru: string; cevap: string; mulakat: boolean }[];
    const harita = mulakatCeldiricilerVeri as Record<string, string[]>;
    const norm = (s: string) =>
      s
        .toLocaleLowerCase('tr-TR')
        .replace(/ı/g, 'i')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    expect(sorularListe.length).toBeGreaterThanOrEqual(2287);
    expect(Object.keys(harita).length).toBeGreaterThanOrEqual(sorularListe.length);
    for (const s of sorularListe) {
      const c = s.cevap.trim();
      expect(c).not.toMatch(/:$/);
      expect(s.soru + ' ' + c).not.toMatch(/aDalet|bağımsızmıdır|kaymakam a|parçalanabileceğin!/);
      const y = harita[s.slug];
      expect(Array.isArray(y), `Eksik çeldirici: ${s.slug}`).toBe(true);
      expect(y.length).toBeGreaterThanOrEqual(4);
      expect(y.length).toBeLessThanOrEqual(5);
      const dogruN = norm(c);
      const seen = new Set<string>();
      for (const secenek of y) {
        const t = secenek.trim();
        expect(t.length).toBeGreaterThan(0);
        expect(t).not.toMatch(/:$/);
        expect(t.toLocaleLowerCase('tr-TR')).not.toMatch(/^(hepsi|hiçbiri|yukarıdakilerin hepsi)$/);
        const tn = norm(t);
        expect(tn).not.toBe(dogruN);
        expect(seen.has(tn)).toBe(false);
        seen.add(tn);
      }
    }

    const bySlug = new Map((sorularListe as { slug: string; soru: string; cevap: string; kisa?: string[] }[]).map((x) => [x.slug, x]));
    expect(bySlug.get('adalet-bakani-kimdir')?.cevap).toContain('Akın Gürlek');
    expect(bySlug.get('bm-uye-sayisi')?.kisa?.[0] ?? bySlug.get('bm-uye-sayisi')?.cevap).toBe('193');

    const sondaj = bySlug.get('turkiyenin-ilk-yerli-ve-milli-deniz-sondaj-gemisi-nedir')!;
    const [sondajYanlis] = mulakatCeldiricileriUret([{
      id: sondaj.slug,
      s: sondaj.soru,
      c: sondaj.cevap,
      k: sondaj.kisa,
      y: harita[sondaj.slug],
    }], 6);
    expect(sondajYanlis.every((opt) => opt.length <= 40)).toBe(true);
    expect(sondajYanlis.join(' ')).not.toContain('Çanakkale');
    expect(bySlug.get('turk-isbirligi-ve-koordinasyon-ajansi-baskanligi-ne-zaman-kurulmus-ve-kim-su-anda-baskanligini-yapmaktadir')?.kisa?.[0]).toBe('1992');
    expect(bySlug.get('turk-isbirligi-ve-koordinasyon-ajansi-baskanligi-ne-zaman-kurulmus-ve-kim-su-anda-baskanligini-yapmaktadir')?.cevap).not.toContain('Serkan Kayalar');
    expect(bySlug.get('yonetmelikler-nasil-duzenlenir')?.cevap).not.toMatch(/tüzüklerin/i);

    const bm = harita['bmnin-genel-merkezi-nerededir'];
    expect(bm.length).toBeGreaterThanOrEqual(4);
    expect(bm.join(' ')).not.toContain('Kademe ilerlemesinin durdurulması');
    expect(harita['genel-verici-kan-grubu-hangisidir']).toEqual(expect.arrayContaining(['A Rh(+)', 'B Rh(+)', 'AB Rh(+)']));

    const uretilen = mulakatCeldiricileriUret([
      { id: 'bmnin-genel-merkezi-nerededir', s: 'BM’nin genel merkezi nerededir?', c: 'BM’nin genel merkezi New York’tadır.', m: 0, y: bm },
      { id: 'alakasiz', s: 'Disiplin cezaları?', c: 'Kademe ilerlemesinin durdurulması', m: 1, y: ['Uyarma', 'Kınama', 'Aylıktan kesme', 'Memurluktan çıkarma'] },
    ]);
    expect(uretilen[0]).toEqual(bm);
    expect(uretilen[0]).not.toContain('Kademe ilerlemesinin durdurulması');
  });

  test('portal GYS’ye bağlanır, tekil mülakat sorusu ve arşiv güncel veriyi gösterir', async ({ page }) => {
    test.setTimeout(60000);
    await page.goto('/');
    const platform = page.getByRole('contentinfo').getByRole('link', { name: 'GYS', exact: true });
    await expect(platform).toBeVisible();
    await expect(platform).toHaveAttribute('href', 'https://gys.657.com.tr/');

    await page.goto('/adalet-bakani-kimdir/');
    await expect(page.locator('h1')).toContainText('Adalet Bakanı kimdir?');
    await expect(page.locator('main')).toContainText('Akın Gürlek');

    await page.goto('/cikmis-mulakat-sorulari/');
    await expect(page.locator('header.portal-sayfa-basligi')).toContainText(/2\.\d{3} kart/);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('kategori sayfasından soru çözülünce kategori ve üst kategori istatistikleri v2 depodan güncellenir', async ({ page }) => {
    const ortakYol = yaziIsleriYolu + 'yazi-isleri-muduru-ortak/';
    const anayasaYol = ortakYol + 'yazi-isleri-muduru-ortak-anayasa/';

    await page.goto(anayasaYol);
    await expect(page.locator('[data-gki-k-cozum]')).toHaveText('Henüz çözülmedi');
    await expect(page.locator('[data-gki-k-oran]')).toHaveText(/^0 \//);

    await page.locator('a[href*="secim=yazi-isleri-muduru-ortak-anayasa"][href*="baslat=1"]').first().click();
    await expect(page.locator('[data-gys-siklar] .gys-sik').first()).toBeVisible();
    await page.locator('[data-gys-siklar] .gys-sik').first().click();
    await expect(page.locator('[data-gys-test-sayac]')).toContainText(/1 doğru|1 yanlış/);

    await page.goto(anayasaYol);
    await expect(page.locator('[data-gki-k-cozum]')).toHaveText('1 çözüm');
    await expect(page.locator('[data-gki-k-oran]')).toHaveText(/^%(100|0) başarı$/);
    await expect(page.locator('[data-gki-k-detay]')).toContainText(/^1 \//);
    await expect(page.locator('[data-gki-k-detay]')).not.toContainText('Henüz çözülmedi');

    await page.goto(ortakYol);
    await expect(page.locator('[data-gki-k-cozum]')).toHaveText('1 çözüm');
    await expect(page.locator('a[href*="yazi-isleri-muduru-ortak-anayasa"] [data-gys-alt-ids]')).toContainText('Siz: 1 çözüm');
  });

  test('soruMetniHtml ve soruDuzMetin ÖDSGM resmî tipografisini XSS-güvenli uygular', () => {
    const ham =
      'I. İlk öncül\n' +
      'Tebligat - - - - günün sonunda - - - - sayılır.\n' +
      '**657 sayılı Kanun’a göre aşağıdakilerden hangisi __yanlıştır__ veya <script>alert(1)</script> en az kaçtır?**';
    const html = soruMetniHtml(ham);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('<span class="gys-oncul">I. İlk öncül</span>');
    expect(html).toContain('<span class="gys-bosluk" aria-label="boşluk">- - - -</span>');
    expect(html).toContain('<span class="gys-kok-satir"><strong>');
    expect(html).toContain('<u class="gys-vurgu">yanlıştır</u>');
    expect(html).toContain('<u class="gys-vurgu">en az</u>');

    const tekSatir = soruMetniHtml('657 sayılı Kanun’a göre hangisi sayılmamıştır?');
    expect(tekSatir).toContain('<u class="gys-vurgu">sayılmamıştır?</u>');
    expect(tekSatir).not.toContain('<span class="gys-oncul">');

    expect(soruDuzMetin('**Soru __metni__** - - - -')).toBe('Soru metni - - - -');
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('soru sahnesi canlı ekranda resmî ÖDSGM altı çizili vurguları gösterir', async ({ page }) => {
    await page.goto('/gys-app/?soru=dmk657-01');
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await expect(page.locator('[data-gys-soru-metin] u.gys-vurgu')).toHaveCount(2);
    await expect(page.locator('[data-gys-soru-metin] u.gys-vurgu').first()).toHaveText('en az');
    await expect(page.locator('[data-gys-soru-metin] u.gys-vurgu').nth(1)).toHaveText('en çok');
  });
});
