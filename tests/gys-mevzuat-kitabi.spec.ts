import { test, expect } from '@playwright/test';

// Kategoriye özel Sınav Mevzuat Kitabı: madde aralıklı içindekiler, mevzuat sonu şifre/süre/ceza bölümü,
// kapakta sınav bilgisi ve soru çözme barkodu.
const IYUK = '/gys-app/sinav/yazi-isleri-muduru/yazi-isleri-muduru-alan/yim-2577-iyuk/';

test('mevzuat kitabı: içindekiler madde aralıklarıyla, mevzuat sonunda notlar, kapakta sınav bilgisi ve QR', async ({ page }) => {
  await page.goto(IYUK);
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('madde');
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('kapak__qr');
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;

  // Kapak: kategoriden çıkacak soru, genel sınava oranı (2/80 = %2,5) ve ilana göre doğru başına puan (100/80 = 1,25)
  expect(html).toContain('Sınav bilgisi');
  expect(html).toContain('2 soru çıkar');
  expect(html).toContain('%2,5');
  expect(html).toContain('1,25 puan');
  // Soru çözme barkodu: satır içi SVG ve doğrudan çalışma adresi
  expect(html).toContain('Bu kategorideki soruları çözmek için barkodu taratınız');
  expect(html).toMatch(/<div class="kapak__qr"><svg/);
  expect(html).toContain('gys.657.com.tr/?secim=yim-2577-iyuk&amp;baslat=1');

  // İçindekiler: madde aralıkları (m. 1–10 gibi) ve ek bölüm bağlantısı
  expect(html).toMatch(/class="toc-aralik"/);
  expect(html).toContain('m. 1–10');
  expect(html).toContain('m. 11–20');
  expect(html).toContain('Şifreler, süreler, cezalar, kısa notlar');

  // Mevzuatın sonunda bu sınava ait kayıtlar
  expect(html).toContain('class="mev-ek"');
  expect(html).toContain('2577 sayılı İYUK');
  expect(html).toContain('Süreler ve kısa notlar');
  expect(html).toContain('Şifreler ve hatırlatma kartları');
  // Ek bölüm, madde metninden sonra gelir
  expect(html.indexOf('class="mev-ek"')).toBeGreaterThan(html.indexOf('class="kitap-metin"'));
});

test('mevzuat kitabı: 11 punto açılır, kapak, içindekiler ve metin ayrı sayfadadır, içindekiler sayfa numarası verir', async ({ page }) => {
  await page.goto(IYUK);
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  await expect(page.locator('[data-gys-boyut-etiket]')).toHaveText('11 pt');
  const bilgi = page.locator('[data-gys-belge-bilgi]');
  await expect(bilgi).toContainText(/11 pt, \d+ sayfa/);
  const kitap = page.frameLocator('[data-gys-belge-onizleme]');
  const denetle = () => kitap.locator('body').evaluate((govde) => {
    const no = (el: Element | null | undefined) => el?.closest<HTMLElement>('.sayfa')?.dataset.no;
    const satirlar = [...govde.querySelectorAll<HTMLElement>('[data-hedef]')];
    return {
      kapak: no(govde.querySelector('.mk-kapak')),
      icindekiler: no(govde.querySelector('.mk-icindekiler-ad')),
      metin: no(govde.querySelector('#bolum-1')),
      satir: satirlar.length,
      yanlis: satirlar.filter((s) => !no(s.ownerDocument.getElementById(s.dataset.hedef!)) || s.querySelector('[data-no]')!.textContent !== no(s.ownerDocument.getElementById(s.dataset.hedef!))).length,
      tasan: [...govde.querySelectorAll('.sayfa__sutun')].filter((s) => (s.lastElementChild?.getBoundingClientRect().bottom ?? 0) > s.closest('.sayfa__govde')!.getBoundingClientRect().bottom + 4).length,
    };
  });
  const ilk = await denetle();
  expect(ilk).toMatchObject({ kapak: '1', icindekiler: '2', metin: '3', yanlis: 0, tasan: 0 });
  expect(ilk.satir).toBeGreaterThan(3);

  // Art arda boyut değişiminde yalnız son boyut sayfalanır; numaralar yeniden hesaplanır.
  for (let i = 0; i < 3; i++) await page.locator('[data-gys-boyut-artir]').click();
  await expect(bilgi).toContainText(/12,5 pt|12\.5 pt/);
  await expect(bilgi).toContainText(/\d+ sayfa/);
  expect(await denetle()).toMatchObject({ kapak: '1', metin: '3', yanlis: 0, tasan: 0 });

  const [dosya] = await Promise.all([page.waitForEvent('download'), page.locator('[data-gys-belge-indir]').click()]);
  expect(dosya.suggestedFilename()).toMatch(/\.pdf$/);
});

test('mevzuat kitabı: konu sayfasında barkod soru çözme adresine gider, kota yazılmaz', async ({ page }) => {
  await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('kapak__qr');
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
  // Sınavın tamamı: 80 soru, doğru başına 1,25 puan
  expect(html).toContain('80 soru çıkar');
  expect(html).toContain('%100');
  expect(html).toContain('1,25 puan');
  expect(html).toContain('baslat=1');
});

test('mevzuat kitabı: basım yazı tipi seçilir, hatırlanır ve kitap belgesine uygulanır', async ({ page }) => {
  await page.goto(IYUK);
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  const sec = page.locator('[data-gys-kitap-font]');
  await expect(sec).toBeVisible();
  expect(await sec.locator('option').count()).toBeGreaterThanOrEqual(5);
  // Varsayılan Georgia
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('--kitap-font:Georgia');
  await sec.selectOption('palatino');
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain("--kitap-font:'Palatino Linotype'");
  const kare = page.frameLocator('[data-gys-belge-onizleme]');
  await expect.poll(() => kare.locator('.mev-fikra').first().evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Palatino');
  expect(await page.evaluate(() => localStorage.getItem('657:gys:kitap-font'))).toBe('palatino');
  // Sayfa yenilenince seçim korunur
  await page.reload();
  await page.locator('[data-gys-kaynak-ac]').click();
  await expect(page.locator('[data-gys-kitap-font]')).toHaveValue('palatino');
});

test('deneme kitapçığı: ders başlığı ilk soruyla kalır ve sütuna sığan sorular bölünmez', async ({ page }) => {
  await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-deneme-ac]').click();
  await page.locator('[data-gys-deneme-form] label', { hasText: 'sınavdaki gibi' }).click();
  await page.evaluate(() => {
    let tohum = 7;
    Math.random = () => {
      tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0;
      return tohum / 4294967296;
    };
  });
  await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('dk-soru');
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
  // Her ders başlığı ilk sorusunun içindedir (sayfa sonunda tek başına kalmaz).
  const ayri = (html.match(/<h2 class="dk-ders">/g) ?? []).length;
  const icte = (html.match(/<div class="dk-soru"><h2 class="dk-ders">/g) ?? []).length;
  expect(ayri - icte).toBe(0);
  expect(icte).toBeGreaterThan(0);
  // Kapakta soru çözme karekodu ve yönlendirme metni.
  expect(html).toMatch(/<div class="dk-qr"><svg/);
  expect(html).toContain('Bu konulardan test çözmek için karekodu taratınız');
  expect(html).toContain('gys.657.com.tr/?secim=');

  // Önizlemedeki A4 sayfalarında hiçbir soru bölünmez, sütundan ya da sayfadan taşmaz.
  const kitap = page.frameLocator('[data-gys-belge-onizleme]');
  await expect(kitap.locator('.sayfa .dk-soru')).toHaveCount(80);
  const tasan = await kitap.locator('.dk-soru').evaluateAll((sorular) => sorular.flatMap((soru, sira) => {
    const s = soru.getBoundingClientRect();
    const sayfa = soru.closest('.sayfa')!.getBoundingClientRect();
    return soru.getClientRects().length === 1 && s.top >= sayfa.top && s.bottom <= sayfa.bottom && s.right <= sayfa.right ? [] : [sira + 1];
  }));
  expect(tasan).toEqual([]);
});
