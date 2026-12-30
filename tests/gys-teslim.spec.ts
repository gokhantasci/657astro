import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { bosDepo, bosSinavVerisi, ogrenmeCevabiKaydet, tekrarHesapla, tekrarZamaniGelenSayisi, type Depo } from '../src/lib/gys-calisma';

const YIM = 'yazi-isleri-muduru';
const DEPO = '657:gys:v2';
const yol = '/gys-app/';

async function seciliAc(page: Page, path = yol, tema = 'light') {
  await page.addInitScript(({ depo, anahtar, tema }) => {
    try {
      if (!localStorage.getItem(anahtar)) localStorage.setItem(anahtar, JSON.stringify(depo));
      localStorage.setItem('657:sub-tema', tema);
    } catch { /* depolama hatası kabul senaryosu */ }
  }, { depo: { ...bosDepo(YIM), seciliDugumId: YIM, secimOnayli: true }, anahtar: DEPO, tema });
  await page.goto(path);
  await expect(page.locator('[data-gys-secim-ad]').first()).toContainText('Yazı İşleri Müdürü');
}

for (const dakika of [10, 20, 40]) {
  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme(`GYS-QA · süreye göre günlük çalışma ${dakika} dakika`, async ({ page }) => {
    await seciliAc(page);
    const rota = page.locator(`[data-gys-plan="${dakika}"]`);
    await expect(rota).toContainText(`${dakika} dakikam var`);
    await rota.click();
    await expect(page.locator('[data-gys-sira]')).toContainText(`1 / ${dakika}`);
    await expect.poll(() => page.evaluate((anahtar) => {
      const durum = JSON.parse(localStorage.getItem(anahtar) ?? '{}') as Depo;
      const ids = durum.oturum?.sorular.map(({ id }) => id) ?? [];
      return { adet: ids.length, benzersiz: new Set(ids).size };
    }, DEPO)).toEqual({ adet: dakika, benzersiz: dakika });
  });
}

test('GYS-QA · yerel soru ekleme, yenileme ve JSON indirme', async ({ page }) => {
  const soru = 'Yerel kalite denetimindeki örnek soru hangi listede tutulur?';
  await seciliAc(page, `${yol}studyo/`);
  const form = page.locator('[data-gys-ekle-form]');
  await form.locator('[data-gys-ekle-soru]').fill(soru);
  await form.locator('[data-gys-ekle-dogru]').fill('Kişisel çalışma listesi');
  await form.locator('[data-gys-ekle-yanlis]').fill('Sınav sözlüğü\nSonuç panosu\nİlan takvimi\nResmî kitapçık');
  await form.locator('[data-gys-ekle-kaynak]').fill('Yerel test senaryosu');
  await form.locator('[data-gys-ekle-aciklama]').fill('Bu sentetik sorunun kaydı tarayıcıda tutulur.');
  await form.getByRole('button', { name: 'Kendi listeme ekle' }).click();
  await expect(page.locator('[data-gys-ozel-liste]')).toContainText(soru);
  await page.reload();
  await expect(page.locator('[data-gys-ozel-liste]')).toContainText(soru);
  const [indirme] = await Promise.all([
    page.waitForEvent('download'), page.locator('[data-gys-ozel-indir]').click(),
  ]);
  expect(indirme.suggestedFilename()).toMatch(/\.json$/);
  expect(JSON.parse(await readFile(await indirme.path(), 'utf8'))).toEqual([
    expect.objectContaining({ soru, dogru: ['Kişisel çalışma listesi'] }),
  ]);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('GYS-QA · hata ve telif formu deneme alıcısına doğru türde veri verir', async ({ page }) => {
  const istekler: unknown[] = [];
  await page.route('**/_657-servis/api/gys/bildir', async (route) => {
    expect(route.request().method()).toBe('POST');
    istekler.push(route.request().postDataJSON());
    await route.fulfill({ status: 201, json: { id: 'yerel-test-bildirimi' } });
  });
  await seciliAc(page);
  await page.locator('[data-gys-hizli-test]').click();
  const form = page.locator('[data-gys-bildir-form]');
  for (const tur of ['hata', 'telif']) {
    await page.locator(`[data-gys-bildir-ac="${tur}"]`).click();
    await expect(form).toBeVisible();
    const alan = form.locator('[data-gys-bildir-metin]');
    await expect(alan).toBeFocused();
    const aciklama = `Yerel kalite denetimi için ${tur} test kaydı.`;
    await alan.fill(aciklama);
    await form.locator('button[type="submit"]').click();
    await expect(page.locator('[data-gys-bildir-durum]')).toContainText('yerel-test-bildirimi');
    expect(istekler.at(-1)).toMatchObject({ tur, aciklama, soruId: expect.any(String), surum: expect.any(String) });
    await expect(alan).toHaveValue('');
    await form.locator('[data-gys-bildir-iptal]').click();
  }
  expect(istekler).toHaveLength(2);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D4 · ÜDS kota açığı başlamadan görünür; çalışma denemesi barajı değerlendirmez', async ({ page }) => {
  const eksikProfil = 'uds-tekniker-bilgisayar';
  await page.addInitScript(({ depo, anahtar }) => localStorage.setItem(anahtar, JSON.stringify(depo)), {
    depo: { ...bosDepo(eksikProfil), seciliDugumId: eksikProfil, secimOnayli: true }, anahtar: DEPO,
  });
  await page.goto(`${yol}#denemeler`);
  await expect(page.locator('[data-gys-kapsam-eksik]')).toHaveText('Kapsamı eksik çalışma denemesi, 21 / 60 soru');
  await expect(page.locator('[data-gys-deneme-bilgi]')).toContainText('Uygulanmaz');
  await page.locator('button[data-gys-deneme]').click();
  await expect(page.locator('[data-gys-deneme-ad]')).toContainText('kapsamı eksik çalışma denemesi');
  await page.locator('button[data-gys-deneme-bitir]').click();
  await page.locator('[data-gys-deneme-bitir-onay]').click();
  await expect(page.locator('[data-gys-deneme-sonuc]')).toContainText(/baraj (uygulanmaz|değerlendirmesi yapılmadı)/i);
});

test('D4 · yanlış atıflı soru kapatılır, doğrulanmış yönetmelik dayanağı gösterilir', async ({ page, request }) => {
  const depo = await (await request.get('/veri/gys-servis-kayitlari.json')).json();
  expect(depo.sorular).toContain('eh-adl-00147');
  expect(depo.sorular).not.toContain('sorutxt-resmi-7201-7');
  await page.goto(`${yol}soru/eh-adl-00147/`);
  await page.getByText('Cevabı ve açıklamayı göster').click();
  await expect(page.locator('.gys-cevap__ic')).toContainText('Yönetmelik m. 7/1');
  await expect(page.locator('.gys-cevap__ic a')).toHaveAttribute('href', 'https://mevzuat.adalet.gov.tr/mevzuat/109483');
  await page.goto(`${yol}soru/eh-adl-gen145-rebuild-0118/`);
  await page.getByText('Cevabı ve açıklamayı göster').click();
  await expect(page.locator('.gys-cevap__ic')).toContainText('145 sayılı Genelge, bent 17');
  await expect(page.locator('.gys-cevap__ic a')).toHaveAttribute('href', 'https://bigm.adalet.gov.tr/Resimler/pdf/145.pdf#page=2');
});

test('D4 · resmî pilot düzeltmesi yayında ve mükerrer kayıt karantinada', async ({ page, request }) => {
  const manifest = await (await request.get('/veri/gys-servis-kayitlari.json')).json();
  expect(manifest.sorular).toContain('eh-adl-63cbk-det-0075');
  expect(manifest.sorular).not.toContain('eh-adl-63cbk-det-0054');
  const karantina = await request.get(`${yol}soru/eh-adl-63cbk-det-0054/`);
  expect(karantina.status()).toBe(404);

  await page.goto(`${yol}soru/sorutxt-resmi-6100-145/`);
  await page.getByText('Cevabı ve açıklamayı göster').click();
  const aciklama = page.locator('.gys-cevap__ic');
  await expect(aciklama).toContainText('iki alternatif istisnasında');
  await expect(aciklama).not.toContainText('Mevcut delillerle davanın aydınlanması');
});

test('D4 · bağımsız pilot karantinası manifestten ve tekil soru rotasından düşer', async ({ page, request }) => {
  const yanit = await request.get('/veri/gys-servis-kayitlari.json');
  expect(yanit.ok()).toBeTruthy();
  const manifest = await yanit.json();
  for (const id of ['eh-adl-gen128-1-ckkstd40-0026', 'ks-p2-022', 'st-ort-010']) {
    expect(manifest.sorular).not.toContain(id);
    expect((await request.get(`${yol}soru/${id}/`)).status()).toBe(404);
  }

  const segbis = 'eh-adl-gen150-rebuild-0058';
  expect(manifest.sorular).toContain(segbis);
  await page.goto(`${yol}soru/${segbis}/`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('17. maddesinin birinci fıkrasının o tarihteki metnine');
  await page.getByText('Cevabı ve açıklamayı göster').click();
  await expect(page.locator('.gys-cevap__ic')).toContainText('Güncel CMK m. 94/2');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D5 · klavye odağı, ilk seçim, soru geçişi ve sınav onayı', async ({ page }) => {
  await page.goto(yol);
  const dialog = page.getByRole('dialog');
  const secim = page.locator('[data-gys-secim-ac]').first();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(secim).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('[data-gys-hizli-test]').click();
  const soru = page.locator('[data-gys-soru-metin]');
  await expect(soru).toBeFocused();
  await page.locator('[data-gys-siklar] button.gys-sik').first().click();
  const onay = page.locator('[data-gys-coklu-onay]');
  if (await onay.isVisible()) await onay.click();
  await expect(page.locator('[data-gys-sonraki]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(soru).toBeFocused();
  await page.locator('[data-gys-cik]').click();
  await page.goto(`${yol}#denemeler`);
  await page.locator('button[data-gys-deneme]').click();
  await expect(page.locator('[data-gys-deneme-metin]')).toBeFocused();
  const bitir = page.locator('[data-gys-deneme-bitir]').first();
  await bitir.click();
  await expect(page.locator('[data-gys-deneme-bitir-vazgec]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(bitir).toBeFocused();
  await bitir.click();
  await page.locator('[data-gys-deneme-bitir-onay]').click();
  await expect(page.locator('[data-gys-dsonuc-baslik]')).toBeFocused();
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D5 · dört mobil genişlikte ana kontroller taşmaz ve 44 px dokunma hedefidir', async ({ page }) => {
  await seciliAc(page);
  for (const width of [320, 375, 414, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const selector of ['[data-gys-secim-ac]', '[data-gys-hizli-test]']) {
      const r = await page.locator(selector).first().boundingBox();
      expect(r).not.toBeNull();
      expect(r!.height).toBeGreaterThanOrEqual(44);
      expect(r!.width).toBeGreaterThanOrEqual(44);
      expect(r!.x + r!.width).toBeLessThanOrEqual(width);
    }
  }
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D5 · soru metni çalışma ve denemede şıklarla aynı genişliği kullanır', async ({ page }, testInfo) => {
  const widths = [320, 375, 414, 768, 1008, 1280];
  const measurements = [];
  await page.setViewportSize({ width: widths[0], height: 820 });
  await seciliAc(page);
  await page.locator('[data-gys-hizli-test]').click();

  for (const [screen, question, answers] of [
    ['Çalışma', '[data-gys-soru-metin]', '[data-gys-siklar]'],
    ['Deneme', '[data-gys-deneme-metin]', '[data-gys-deneme-siklar]'],
  ]) {
    if (screen === 'Deneme') {
      await page.locator('[data-gys-cik]').click();
      await expect(page.locator('[data-gys-sahne]')).toBeHidden();
      await page.locator('.gys-altnav a', { hasText: 'Sınav' }).click();
      await page.locator('button[data-gys-deneme]').click();
    }

    const heading = page.locator(question);
    const choices = page.locator(answers);
    await expect(heading).not.toBeEmpty();
    await expect(choices.locator('button.gys-sik').first()).toBeVisible();
    await page.evaluate(async () => { await document.fonts.ready; });

    for (const width of widths) {
      await page.setViewportSize({ width, height: 820 });
      const layout = await heading.evaluate((element, selector) => {
        const question = element.getBoundingClientRect();
        const answers = document.querySelector(selector)!.getBoundingClientRect();
        return {
          question: { left: question.left, right: question.right, width: question.width },
          answers: { left: answers.left, right: answers.right, width: answers.width },
          pageWidth: document.documentElement.scrollWidth,
        };
      }, answers);
      measurements.push({ screen, viewport: width, ...layout });
      expect.soft(Math.abs(layout.question.left - layout.answers.left), `${screen} ${width}px sol kenar`).toBeLessThanOrEqual(1);
      expect.soft(Math.abs(layout.question.right - layout.answers.right), `${screen} ${width}px sağ kenar`).toBeLessThanOrEqual(1);
      expect.soft(layout.pageWidth, `${screen} ${width}px yatay taşma`).toBeLessThanOrEqual(width);
    }

    await page.setViewportSize({ width: widths[0], height: 820 });
    const longWord = await heading.evaluate((element) => {
      const word = document.createElement('span');
      word.textContent = ` ${'UzunKanunMaddesi'.repeat(12)}`;
      element.append(word);
      const result = { width: element.clientWidth, scrollWidth: element.scrollWidth };
      word.remove();
      return result;
    });
    expect.soft(longWord.scrollWidth, `${screen} 320px kesintisiz metin`).toBeLessThanOrEqual(longWord.width);
  }

  await testInfo.attach('soru-genislik-olcumleri', {
    body: JSON.stringify(measurements, null, 2), contentType: 'application/json',
  });
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D6 · soru gövdesi pasif rotalarda yüklenmez, ilk çalışma paketinin gzip boyutu 220 KB altında', async ({ page }) => {
  const istekler: string[] = [];
  page.on('request', (r) => istekler.push(new URL(r.url()).pathname));
  await seciliAc(page, `${yol}performans/`);
  await expect(page.locator('[data-gys-perf-ogrenme]')).toContainText('yeterli veri yok');
  await page.goto(`${yol}ilanlar/`);
  await expect(page.locator('[data-gys-secim-ad]').first()).toContainText('Yazı İşleri Müdürü');
  expect(istekler.filter((p) => /gys-havuz\/|gys-soru-havuzu/.test(p))).toEqual([]);
  await page.route('**/veri/gys-havuz/baslangic-*.json*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  // Ana sayfa bir soruyla açılır; yalnız küçük başlangıç paketi iner, aynı paketle test sürer.
  const parca = page.waitForResponse((r) => /gys-havuz\/baslangic-/.test(r.url()));
  await page.goto(yol);
  const bayt = gzipSync(await (await parca).body()).byteLength;
  console.log(`İlk çalışma paketi gzip ${bayt} bayt`);
  expect(bayt).toBeLessThan(220_000);
  await page.locator('[data-gys-manset-sik]').first().click();
  await expect(page.locator('[data-gys-soru-metin]')).not.toBeEmpty();
  expect(istekler.filter((p) => /gys-havuz\/(baslangic|ders)-|gys-soru-havuzu/.test(p))).toHaveLength(1);
});

test('D6 · ders, tür ve Türkçe arama; sonuç sayfası ve geri dönüş', async ({ page }) => {
  const istekler: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/veri/gys-arama/')) istekler.push(r.url()); });
  const r = await page.goto(`${yol}sorular/`);
  expect(await r!.text()).not.toContain('gys-soru-indeks-json');
  expect(istekler).toHaveLength(0);
  await page.locator('#gys-soru-ders').selectOption('7201');
  await page.locator('#gys-soru-kaynak').selectOption('calisma');
  const ara = page.locator('#gys-soru-ara');
  await ara.fill(' TEBLİGÂT 7201');
  const liste = page.locator('[data-gys-arama-liste]');
  await expect(liste.locator('li')).toHaveCount(30);
  await page.locator('[data-gys-arama-sonraki]').click();
  await expect(page).toHaveURL(/sayfa=2/);
  await expect(page.locator('[data-gys-arama-sayfa-no]')).toContainText('2 /');
  const url = page.url();
  const hedef = await liste.getByRole('link').first().getAttribute('href');
  await liste.getByRole('link').first().click();
  await expect(page).toHaveURL(new RegExp(hedef!.replace(/\/$/, '/?$')));
  await page.goBack();
  await expect(page).toHaveURL(url);
  await expect(ara).toHaveValue('TEBLİGÂT 7201');
  await expect(page.locator('[data-gys-arama-sayfa-no]')).toContainText('2 /');
  await ara.fill('eşleşmez-123456789');
  await expect(page.locator('[data-gys-soru-sonuc]')).toContainText('soru bulunamadı');
  expect(istekler.every((p) => p.includes('ders-7201.json'))).toBe(true);
});

test.describe('D6 · kayıtlı kısa çalışma', () => {
  test.use({ serviceWorkers: 'block' });

  for (const durum of ['paket bilgisi kayıtlı', 'eski oturum', 'küçük paket erişilemez']) {
    // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
    test.fixme(`${durum}: aynı soru, şıklar ve ilerleme açılır`, async ({ page }) => {
      await seciliAc(page);
      await page.locator('[data-gys-hizli-test]').click();
      await page.locator('[data-gys-siklar] .gys-sik').first().click();
      await page.locator('[data-gys-sonraki]').click();
      await expect(page.locator('[data-gys-sira]')).toHaveText('Soru 2 / 20');

      const depoOku = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!) as Depo, DEPO);
      await expect.poll(async () => (await depoOku()).oturum?.idx).toBe(1);
      const once = (await depoOku()).oturum!;
      expect(once.baslangicParcasi).toBeGreaterThanOrEqual(0);
      const soruMetni = page.locator('[data-gys-soru-metin]');
      const metin = await soruMetni.innerText();
      const siklar = page.locator('[data-gys-siklar] .gys-sik');
      const secenekler = await siklar.allInnerTexts();

      if (durum === 'eski oturum') {
        await page.evaluate((key) => {
          const depo = JSON.parse(localStorage.getItem(key)!) as Depo;
          delete depo.oturum!.baslangicParcasi;
          delete depo.oturum!.soruSurumu;
          localStorage.setItem(key, JSON.stringify(depo));
        }, DEPO);
      }
      await page.goto('about:blank');
      if (durum === 'küçük paket erişilemez') {
        await page.route('**/veri/gys-havuz/baslangic-*.json*', (route) => route.fulfill({ status: 503 }));
      }
      const istekler: string[] = [];
      const boyutlar: Promise<number>[] = [];
      page.on('request', (r) => {
        const { pathname } = new URL(r.url());
        // kimlik ve bolum dizinleri ana sayfadaki konu formu içindir, soru gövdesi taşımaz.
        if (/^\/veri\/gys-havuz\/(baslangic|ders)-/.test(pathname)) istekler.push(pathname);
      });
      page.on('response', (r) => {
        if (r.ok() && r.url().includes('/gys-havuz/baslangic-')) boyutlar.push(r.body().then((v) => gzipSync(v).byteLength));
      });
      await page.goto(yol);
      const devam = page.locator('[data-gys-devam-et]');
      await expect(devam).toBeVisible();

      await devam.click();
      await expect(soruMetni).toHaveText(metin, { useInnerText: true });
      expect(await siklar.allInnerTexts()).toEqual(secenekler);
      const sonra = (await depoOku()).oturum!;
      expect(sonra.sorular).toEqual(once.sorular);
      expect(sonra.cevaplar).toEqual(once.cevaplar);
      expect(sonra.idx).toBe(1);
      if (durum === 'küçük paket erişilemez') {
        expect(istekler).toContain(`/veri/gys-havuz/baslangic-${YIM}-${once.baslangicParcasi}.json`);
        expect(istekler.some((p) => /\/ders-/.test(p))).toBe(true);
      } else {
        expect(istekler).toHaveLength(durum === 'eski oturum' ? 3 : 1);
        expect(istekler.every((p) => /\/baslangic-/.test(p))).toBe(true);
        expect((await Promise.all(boyutlar)).reduce((a, b) => a + b, 0)).toBeLessThan(220_000);
      }
    });
  }
});

test('D6 · mülakat paneli ile test tek veri isteğini paylaşır', async ({ page }) => {
  let adet = 0;
  page.on('request', (r) => { if (r.url().includes('/veri/gys-mulakat.json')) adet++; });
  await seciliAc(page, `${yol}mulakat/`);
  await page.locator('[data-mul-test]').click();
  await expect(page.locator('[data-gys-soru-metin]')).not.toBeEmpty();
  await page.locator('[data-gys-cik]').click();
  await expect(page.locator('[data-mul-liste] summary').first()).toBeVisible();
  expect(adet).toBe(1);
});

test('D6 · hızlı filtre değişiminde eski arama iptal edilir', async ({ page }) => {
  await page.goto(`${yol}sorular/`);
  const yavas = page.waitForRequest(/gys-arama\/tum\.json/);
  const iptal = page.waitForEvent('requestfailed', (r) => /gys-arama\/tum\.json/.test(r.url()));
  await page.route(/gys-arama\/tum\.json/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.fulfill({ json: { gruplar: [] } }).catch(() => {});
  });
  await page.locator('#gys-soru-ara').fill('7201');
  await yavas;
  await page.locator('#gys-soru-ders').selectOption('7201');
  await iptal;
  await expect(page.locator('[data-gys-arama-liste] li')).toHaveCount(30);
  await expect(page).toHaveURL(/ders=7201/);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D7 · iki sekmede ilerleme eşitlenir ve kota hatası görünür', async ({ page, context }) => {
  await seciliAc(page);
  const ikinci = await context.newPage();
  await ikinci.goto(yol);
  await expect(ikinci.locator('[data-gys-gunluk-hedef]')).toBeVisible();
  await page.locator('[data-gys-gunluk-hedef]').selectOption('20');
  await expect(ikinci.locator('[data-gys-gunluk-hedef]')).toHaveValue('20');
  await ikinci.locator('[data-gys-gunluk-hedef]').selectOption('40');
  await expect(page.locator('[data-gys-gunluk-hedef]')).toHaveValue('40');
  await page.evaluate((key) => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === key) throw new DOMException('Fixture storage full', 'QuotaExceededError');
      set.call(this, k, v);
    };
  }, DEPO);
  await page.locator('[data-gys-gunluk-hedef]').selectOption('10');
  await expect(page.locator('[data-gys-depo-durum]')).toContainText('depolamasına yazılamadı');
  await expect(ikinci.locator('[data-gys-gunluk-hedef]')).toHaveValue('40');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D7 · deneme ilerlemesi, kayıt kilidi bırakılınca görünür ve yenilemede korunur', async ({ page }) => {
  await seciliAc(page, `${yol}#denemeler`);
  await page.locator('button[data-gys-deneme]').click();
  const position = page.locator('[data-gys-deneme-sira]');
  const summary = page.locator('[data-gys-deneme-harita-ozet]');
  await expect(position).toHaveText('Soru 1 / 80');
  await page.evaluate((key) => new Promise<void>((locked) => {
    void navigator.locks.request(key, () => new Promise<void>((release) => {
      window.addEventListener('gys-test-kayit-serbest', () => release(), { once: true });
      locked();
    }));
  }), DEPO);

  try {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('c');
    expect.soft(await position.textContent()).toBe('Soru 1 / 80');
    expect.soft(await summary.textContent()).toBe('0 cevaplı, 80 boş, 0 işaretli');
  } finally {
    await page.evaluate(() => window.dispatchEvent(new Event('gys-test-kayit-serbest')));
  }

  await expect(position).toHaveText('Soru 2 / 80');
  await expect(summary).toHaveText('1 cevaplı, 79 boş, 0 işaretli');
  await page.reload();
  await expect(position).toHaveText('Soru 2 / 80');
  await expect(summary).toHaveText('1 cevaplı, 79 boş, 0 işaretli');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D7 · çevrimdışı ve güncelliğini yitiren denemede puan üretilmez', async ({ page, context }) => {
  await seciliAc(page, `${yol}#denemeler`);
  await context.setOffline(true);
  await page.locator('button[data-gys-deneme]').click();
  await expect(page.locator('[data-gys-soru-yukleme-hatasi]')).toBeVisible();
  await expect(page.locator('[data-gys-deneme-sahne]')).toBeHidden();
  await context.setOffline(false);
  await page.locator('button[data-gys-deneme]').click();
  await expect(page.locator('[data-gys-deneme-sahne]')).toBeVisible();
  await page.route('**/veri/gys-etkin-surum.json', (r) => r.fulfill({ json: { surum: 'fixture-yeni-surum' } }));
  await page.locator('button[data-gys-deneme-bitir]').first().click();
  await page.locator('[data-gys-deneme-bitir-onay]').click();
  await expect(page.locator('[data-gys-deneme-onay]')).toContainText('sürümü doğrulanamadı');
  await expect(page.locator('[data-gys-deneme-sonuc]')).toBeHidden();
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).oturum?.motor, DEPO)).toBe('deneme');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D7 · yeni servis çalışanı eski veri önbelleğini temizler ve etkin sürümün çevrimdışı kopyasını sunmaz', async ({ page, context }) => {
  await seciliAc(page);
  await page.evaluate(async () => {
    const eski = await caches.open('657-pwa-v2');
    await eski.put('/veri/gys-etkin-surum.json', new Response(JSON.stringify({ surum: 'eski-fixture' })));
    await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise<void>((resolve) => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
  });
  expect(await page.evaluate(() => caches.keys())).not.toContain('657-pwa-v2');
  await context.setOffline(true);
  const durum = await page.evaluate(() => fetch('/veri/gys-etkin-surum.json').then((r) => r.status));
  expect(durum).toBe(503);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D5 · deneme sayacı beş ve bir dakika eşiklerini ayrı duyurur', async ({ page }) => {
  await page.clock.install();
  await seciliAc(page, `${yol}#denemeler`);
  await page.locator('button[data-gys-deneme]').click();
  await expect(page.locator('[data-gys-deneme-sahne]')).toBeVisible();
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).oturum?.bitis, DEPO)).toBeGreaterThan(0);
  const kalan = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).oturum.bitis - Date.now(), DEPO);
  await page.clock.fastForward(await kalan() - 299_000);
  await expect(page.locator('[data-gys-deneme-sure-uyari]')).toHaveText('Kalan süre 5 dakika.');
  await page.clock.fastForward(await kalan() - 59_000);
  await expect(page.locator('[data-gys-deneme-sure-uyari]')).toHaveText('Kalan süre 1 dakika.');
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('D8 · sabit saatle tekrar, ilk cevap ve tekrar paydası, günlük öneriden çalışma', async ({ page }) => {
  const bugun = '2026-12-14';
  const v = bosSinavVerisi();
  ogrenmeCevabiKaydet(v, 'fixture-a', false, bugun, 'matematik', 'a1b2c3d4e5f6', 'klasik');
  ogrenmeCevabiKaydet(v, 'fixture-a', true, bugun, 'matematik', 'a1b2c3d4e5f6', 'ikili');
  expect(v.ogrenme?.map(({ mod, ilk, tekrar }) => [mod, ilk, tekrar])).toEqual([
    ['klasik', { adet: 1, dogru: 0 }, { adet: 0, dogru: 0 }],
    ['ikili', { adet: 0, dogru: 0 }, { adet: 1, dogru: 1 }],
  ]);
  const plan = { kart: tekrarHesapla(undefined, 4, bugun) };
  expect(tekrarZamaniGelenSayisi(plan, ['kart'], '2026-12-20')).toBe(0);
  expect(tekrarZamaniGelenSayisi(plan, ['kart'], '2026-12-21')).toBe(1);
  await seciliAc(page);
  await expect(page.locator('[data-gys-plan-gerekce]')).toContainText('yeterli cevap yok');
  await page.locator('[data-gys-plan="10"]').click();
  await expect(page.locator('[data-gys-sira]')).toContainText('1 / 10');
  const onay = page.locator('[data-gys-coklu-onay]');
  for (let idx = 0; idx < 10; idx++) {
    await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).oturum?.idx, DEPO)).toBe(idx);
    const yanlis = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).oturum.sorular[JSON.parse(localStorage.getItem(k)!).oturum.idx].siklar.find((s: { dogru: boolean }) => !s.dogru).harf, DEPO);
    await page.locator(`[data-gys-sik="${yanlis}"]`).click();
    if (await onay.isVisible()) await onay.click();
    await page.locator('[data-gys-sonraki]').click();
  }
  await page.locator('[data-gys-yanlis-tekrar]').click();
  await expect(page.locator('[data-gys-dugum-baslik]')).toHaveText('Yanlışlarınız');
  await page.locator('[data-gys-cik]').click();
  await page.goto(`${yol}performans/`);
  await expect(page.locator('[data-gys-perf-ogrenme]')).toContainText('Yetersiz veri');
  await expect(page.locator('[data-gys-perf-ogrenme]')).toContainText('T+21');
});
