import { test, expect } from '@playwright/test';

test('GYS bağımsız subdomain sitesi (/gys-app/): light varsayılan tema, çalışan hash sekmeleri, çoklu bakanlık ağacı ve canlı sınav', async ({ page }) => {
  await page.goto('/gys-app/');
  await expect(page.locator('html')).toHaveAttribute('data-sub-tema', 'gys');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.sub-brand__badge')).toHaveText('GYS · 657');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://gys.657.com.tr/');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/gys-manifest.webmanifest');
  await expect(page.locator('.bar__nav a', { hasText: 'Teftiş' })).toHaveCount(0);

  // Tema geçişi: light -> dark
  await page.locator('[data-sub-tema-btn]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-sub-tema-btn]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  // Çoklu bakanlık seçici: ilk ziyarette açık, bakanlık seçilince birimler görünür
  const secici = page.locator('[data-gys-secici]');
  await expect(secici).toBeVisible();
  await expect(secici).toContainText('Millî Eğitim Bakanlığı');
  await secici.locator('[data-gys-dugum-sec="adalet-bakanligi"]').click();
  await expect(secici).toContainText('Taşra Teşkilatı');
  await expect(secici).toContainText('Merkez Teşkilatı');

  // Hash bağlantıları ilgili sekmeyi anında açar
  await page.goto('/gys-app/#gys-studyo');
  await expect(page.locator('#gys-studyo')).toBeVisible();
  await page.goto('/gys-app/#gys-takvim');
  await expect(page.locator('#gys-takvim')).toBeVisible();
  await expect(page.locator('#gys-takvim')).toContainText('mevzuat.gov.tr');
  await page.goto('/gys-app/#gys-performans');
  await expect(page.locator('#gys-performans')).toBeVisible();
  await page.goto('/gys-app/#gys-canli-sinav');
  await expect(page.locator('#gys-canli-sinav')).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('GYS sınavı yalnızca bir sonraki düzeyi açar ve son kategoriden tıklamada doğrudan sınavı başlatır', async ({ page }) => {
  await page.route((url) => url.pathname.startsWith('/sinav/') || url.pathname === '/', async (route) => {
    const url = new URL(route.request().url());
    url.pathname = '/gys-app' + url.pathname;
    await route.fulfill({ response: await route.fetch({ url: url.href }) });
  });

  const sinav = '/sinav/yazi-isleri-muduru/';
  const tebligat = sinav + 'yim-tebligat/';
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(sinav);
  const kategoriler = page.getByRole('region', { name: 'Alt kategoriler' });
  await expect(kategoriler.getByRole('link')).toHaveCount(4);
  await expect(page.locator('main a[href^="/soru/"]')).toHaveCount(0);

  await kategoriler.getByRole('link', { name: /7201 Tebligat Kanunu/ }).click();
  await expect(page).toHaveURL(tebligat);
  await expect(kategoriler.getByRole('link')).toHaveCount(6);
  await expect(page.locator('main a[href^="/soru/"]')).toHaveCount(0);

  const konum = page.getByRole('navigation', { name: 'Konum' });
  await expect(konum.getByRole('link', { name: 'Yazı İşleri Müdürü' })).toHaveAttribute('href', sinav);
  await expect(konum.locator('[aria-current="page"]')).toHaveAttribute('href', tebligat);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  const elektronikBag = kategoriler.getByRole('link', { name: /Elektronik Tebligat/ });
  await expect(elektronikBag).toHaveAttribute('href', '/?secim=yim-7201-uets&baslat=1');
  await elektronikBag.click();
  await expect(page.locator('[data-gys-soru-metin]')).toBeVisible();
  await expect(page.locator('[data-gys-soru-sayfa]')).toHaveAttribute('href', /\/soru\/t7201-(06|07|08|09|10)\//);
  const ilkSoruHref = await page.locator('[data-gys-soru-sayfa]').getAttribute('href');

  // Aynı son kategori peş peşe açıldığında ilk soru ve sıralama rastgele yenilenir.
  await page.goto('/?secim=yim-7201-uets&baslat=1');
  await expect(page.locator('[data-gys-soru-metin]')).toBeVisible();
  await expect(page.locator('[data-gys-soru-sayfa]')).toHaveAttribute('href', /\/soru\/t7201-(06|07|08|09|10)\//);
  const ikinciSoruHref = await page.locator('[data-gys-soru-sayfa]').getAttribute('href');
  expect(ikinciSoruHref).not.toBe(ilkSoruHref);

  // Alt kategorisi bulunmayan sınav sayfasında da soru listesi değil doğrudan başlatma kartı görünür.
  await page.goto('/sinav/merkez-sube-muduru/');
  await expect(page.locator('main a[href^="/soru/"]')).toHaveCount(0);
  await expect(page.locator('main a[href="/?secim=merkez-sube-muduru&baslat=1"]').first()).toBeVisible();
});

test('On Parmak bağımsız subdomain sitesi (/on-parmak-app/): light tema, arşiv yüklemesi, 90 kelime barajı ve canlı sınav', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  await expect(page.locator('html')).toHaveAttribute('data-sub-tema', 'onparmak');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.sub-brand__badge')).toHaveText('KLAVYE · 657');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://onparmak.657.com.tr/');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/onparmak-manifest.webmanifest');
  await expect(page.locator('[data-op-baraj-metin]')).toContainText('90');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 10000 });
  await expect(page.locator('#op-canli-sinav')).toBeVisible();
  await expect(page.locator('[data-op-paket-indir]')).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('On Parmak odakta tam ekranı sorar ve normal görünümde yazmaya döner', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden();
  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Tam ekrana geçmek ister misiniz?' });

  await expect(onay).toBeHidden();
  await page.locator('[data-op-hedef]').focus();
  await page.keyboard.press('Tab');
  await expect(onay).toBeVisible();
  await expect(onay.getByRole('button', { name: 'Bu görünümde kal' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(onay).toBeHidden();
  await expect(giris).toBeFocused();
  await page.locator('[data-op-hedef]').focus();
  await giris.click();
  await expect(onay).toBeHidden();
  await giris.press('a');
  await expect(giris).toHaveValue('a');
  await expect(page.locator('[data-op-tamekran]')).toHaveAttribute('aria-pressed', 'false');
});

test('On Parmak tam ekran onayı tarayıcı engellerse sayfa içi tam ekrana geçer', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      value: () => Promise.reject(new DOMException('Test', 'NotAllowedError')),
    });
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden();
  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Tam ekrana geçmek ister misiniz?' });

  await giris.click();
  await expect(onay).toBeVisible();
  await onay.getByRole('button', { name: 'Tam ekrana geç' }).click();
  await expect(onay).toBeHidden();
  await expect(page.locator('[data-op-sahne]')).toHaveClass(/is-tamekran/);
  await expect(giris).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-op-tamekran]')).toHaveAttribute('aria-pressed', 'false');
  await expect(onay).toBeHidden();
});

test('eski /on-parmak/ ve /gys/ yönlendirmeleri sorgu ve # kısmını korur', async ({ page }) => {
  // Canlı alt alan adına gidilmez; hedef istek yakalanıp boş sayfa döner.
  await page.route(/https:\/\/(onparmak|gys)\.657\.com\.tr\/.*/, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>hedef</title>' }));
  await page.goto('/on-parmak/?grup=cte-2026&metin=2');
  await expect(page).toHaveURL('https://onparmak.657.com.tr/?grup=cte-2026&metin=2');
  await page.goto('/gys/?secim=yazi-isleri-muduru#gys-takvim');
  await expect(page).toHaveURL('https://gys.657.com.tr/?secim=yazi-isleri-muduru#gys-takvim');
});
