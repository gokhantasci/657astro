import { test, expect } from '@playwright/test';

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('GYS bağımsız subdomain sitesi (/gys-app/): light varsayılan tema, çalışan hash sekmeleri, çoklu bakanlık ağacı ve canlı sınav', async ({ page }) => {
  await page.goto('/gys-app/');
  await expect(page.locator('html')).toHaveAttribute('data-sub-tema', 'gys');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.gys-ust__marka')).toHaveAttribute('aria-label', '657 GYS ana sayfa');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://gys.657.com.tr/');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/gys-manifest.webmanifest');
  await expect(page.locator('.bar__nav a', { hasText: 'Teftiş' })).toHaveCount(0);

  // Adalet 2025 PGM sihirbazı: ilk ziyarette açık, sınav türleri bir sonraki adımda
  const secici = page.locator('[data-gys-sihirbaz]');
  await expect(secici).toBeVisible();
  await expect(secici).toContainText('Adalet Bakanlığı');
  await expect(secici).toContainText('Millî Eğitim Bakanlığı');
  await secici.locator('[data-sh-sec="kurum-adalet"]').click();
  await expect(secici).not.toContainText('Millî Eğitim Bakanlığı');
  await secici.locator('[data-sh-sec="adalet-bakanligi"]').click();
  await expect(secici).toContainText('Görevde Yükselme Sınavı');
  await expect(secici).toContainText('Ünvan Değişikliği Sınavı');
  await secici.locator('[data-sh-sec="adalet-pgm-gys"]').click();
  await secici.locator('[data-sh-sec="zabit-katibi"]').click();
  await secici.locator('[data-sh-devam]').click();
  await expect(secici).toBeHidden();

  // Tema geçişi: light -> dark (açık/koyu tema korunur)
  await page.locator('[data-sub-tema-btn]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-sub-tema-btn]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nord');
  await page.locator('[data-sub-tema-btn]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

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

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('GYS sınavı yalnızca bir sonraki düzeyi açar ve son kategoriden tıklamada doğrudan sınavı başlatır', async ({ page }) => {
  await page.route((url) => url.pathname.startsWith('/adalet-bakanligi/') || url.pathname === '/', async (route) => {
    const url = new URL(route.request().url());
    url.pathname = '/gys-app' + url.pathname;
    await route.fulfill({ response: await route.fetch({ url: url.href }) });
  });

  const sinav = '/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/';
  const alan = sinav + 'yazi-isleri-muduru-alan/';
  const tebligat = alan + 'yim-tebligat/';
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(sinav);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yazı İşleri Müdürü');
  await expect(page).toHaveTitle(/^Yazı İşleri Müdürü /);
  const kategoriler = page.getByRole('region', { name: 'Sınav konuları' });
  // Unvan sayfası ilandaki iki grubu ve altındaki 23 konuyu birlikte gösterir.
  await expect(kategoriler.locator('[data-gys-kategori]')).toHaveCount(23);
  await expect(kategoriler.locator('a[href^="/soru/"]')).toHaveCount(0);

  await kategoriler.getByRole('link', { name: /Görevin Niteliğiyle İlgili Konular/ }).click();
  await expect(page).toHaveURL(alan);
  await expect(kategoriler.getByRole('link')).toHaveCount(12);
  await expect(kategoriler.locator('a[href^="/soru/"]')).toHaveCount(0);

  await kategoriler.getByRole('link', { name: /7201 sayılı Tebligat Kanunu/ }).click();
  await expect(page).toHaveURL(tebligat);
  await expect(kategoriler.getByRole('link')).toHaveCount(2);
  await expect(kategoriler.locator('a[href^="/soru/"]')).toHaveCount(0);

  const konum = page.getByRole('navigation', { name: 'Konum' });
  await expect(konum.getByRole('link', { name: 'Yazı İşleri Müdürü', exact: true })).toHaveAttribute('href', sinav);
  await expect(konum.locator('[aria-current="page"]')).toHaveAttribute('href', tebligat);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  const elektronikBag = kategoriler.getByRole('link', { name: /Elektronik Tebligat/ });
  await expect(elektronikBag).toHaveAttribute('href', /^\/(?:gys-app\/)?\?secim=yim-7201-uets&baslat=1$/);
  const havuzKimlikleri: string[] = JSON.parse((await elektronikBag.locator('[data-gys-alt-ids]').getAttribute('data-gys-alt-ids'))!);
  const gecerliSoruYollari = havuzKimlikleri.map((id) => `/soru/${id}/`);
  await elektronikBag.click();
  await expect(page.locator('[data-gys-soru-metin]')).toBeVisible();
  expect(gecerliSoruYollari).toContain(await page.locator('[data-gys-soru-sayfa]').getAttribute('href'));

  // Doğrudan bağlantı da aynı havuzdan test açar.
  await page.goto('/?secim=yim-7201-uets&baslat=1');
  await expect(page.locator('[data-gys-soru-metin]')).toBeVisible();
  expect(gecerliSoruYollari).toContain(await page.locator('[data-gys-soru-sayfa]').getAttribute('href'));

  // Başka bir ünvan sayfasında da soru listesi değil alt kategoriler ve başlatma kartı görünür.
  await page.goto('/adalet-bakanligi/gys/merkez/sube-muduru-merkez/');
  await expect(kategoriler.locator('a[href^="/soru/"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Bu sınavdan test çöz' })).toHaveAttribute('href', /^\/(?:gys-app\/)?\?secim=sube-muduru-merkez&baslat=1$/);
});

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak bağımsız subdomain sitesi (/on-parmak-app/): light tema, arşiv yüklemesi, 90 kelime barajı ve canlı sınav', async ({ page }) => {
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

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak odakta mod seçimini sorar ve normal görünümde yazmaya döner', async ({ page }) => {
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden();
  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });

  await expect(onay).toBeHidden();
  await page.locator('[data-op-hedef]').focus();
  await page.keyboard.press('Tab');
  await expect(onay).toBeVisible();
  await expect(onay.getByRole('button', { name: 'Çalışma Modunda Kal' })).toBeFocused();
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

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak tam ekran onayı tarayıcı engellerse sayfa içi tam ekrana geçer', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      value: () => Promise.reject(new DOMException('Test', 'NotAllowedError')),
    });
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden();
  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });

  await giris.click();
  await expect(onay).toBeVisible();
  await onay.getByRole('button', { name: 'Çalışma Modu (Tam Ekran)' }).click();
  await expect(onay).toBeHidden();
  await expect(page.locator('[data-op-sahne]')).toHaveClass(/is-tamekran/);
  await expect(giris).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-op-tamekran]')).toHaveAttribute('aria-pressed', 'false');
  await expect(onay).toBeHidden();
});

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak Sınav Modu ayarları, 5 sn geri sayım, otomatik salon sesi ve doğru/yanlış bilgisini gizleme', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      value: () => Promise.reject(new DOMException('Test', 'NotAllowedError')),
    });
  });
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden();

  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });
  const sahne = page.locator('[data-op-sahne]');

  await giris.click();
  await expect(onay).toBeVisible();
  await onay.locator('[data-op-modal-kart="sinav"]').click();
  await expect(onay.locator('[data-op-sinav-ayarlar-alani]')).toBeVisible();
  await onay.locator('[data-op-sure-goster-sec]').selectOption('0');
  await onay.locator('[data-op-ortam-ses-sec]').selectOption('1');
  await onay.locator('[data-op-sinav-tamekran-sec]').selectOption('1');
  await onay.getByRole('button', { name: 'Sınav Modunu Başlat' }).click();

  await expect(onay).toBeHidden();
  await expect(sahne).toHaveAttribute('data-oturum-modu', 'sinav');
  await expect(sahne).toHaveAttribute('data-sure-gizli', 'true');
  await expect(page.locator('[data-op-perde]')).toBeVisible();
  await expect(page.locator('[data-op-perde-mesaj]')).toHaveText('UYGULAMA BAŞLIYOR');

  // 5 saniyelik geri sayım bitince sınav başlar ve salon klavye ortam sesi otomatik çalışır.
  await expect(page.locator('[data-op-perde]')).toBeHidden({ timeout: 8000 });
  await expect(sahne).toHaveAttribute('data-op-ortam-caliyor', 'true');
  await expect(page.locator('.op-uygulama-etiket')).toBeVisible();
  await expect(page.locator('.op-hud__metrikler')).toBeHidden();
  await expect(page.locator('.op-hud__sure')).toBeHidden();
  await expect(page.locator('[data-op-baraj]')).toBeHidden();
  await expect(page.locator('[data-op-klavye]')).toBeHidden();

  // Sınav sırasında yazarken hedef metinde doğru/yanlış vurgusu yapılmaz.
  const ilkKelimeler = (await page.locator('[data-op-hedef]').innerText()).trim().split(/\s+/).slice(0, 3);
  await giris.fill(`${ilkKelimeler[0]} hataliword123 `);
  await expect(page.locator('[data-op-hedef] .op-w--ok')).toHaveCount(0);
  await expect(page.locator('[data-op-hedef] .op-w--err')).toHaveCount(0);

  // Sınav bitince salon sesi durur ve Uygulama Sonuç Tutanağı açılır.
  await page.locator('[data-op-bitir]').click();
  await expect(sahne).toHaveAttribute('data-op-ortam-caliyor', 'false');
  await expect(page.locator('[data-op-sonuc]')).toBeVisible();
  await expect(page.locator('[data-op-sonuc]')).toContainText('Uygulama Sonuç Tutanağı');

  // M5 #sg4 görünüm kuralları: Süre göster seçiliyken siyah "Süre: 180", sola yaslı paragraf girintisi ve mercan X kapatma
  await page.locator('[data-op-oturum-modu="sinav"]').click();
  await expect(onay).toBeVisible();
  await onay.locator('[data-op-sure-goster-sec]').selectOption('1');
  await onay.locator('[data-op-kaydirma-sec]').selectOption('minimum');
  await onay.getByRole('button', { name: 'Sınav Modunu Başlat' }).click();
  await expect(page.locator('.op-hud__sure')).toBeVisible();
  await expect(page.locator('[data-op-sure-etiket]')).toHaveText('Süre:');
  await expect(page.locator('[data-op-kalan]')).toHaveText(/^\d+$/);
  await expect(page.locator('.op-hizli-bar')).toBeHidden();
  const stil = await page.locator('[data-op-hedef]').evaluate((el) => {
    const cs = getComputedStyle(el);
    return { textAlign: cs.textAlign, textIndent: cs.textIndent };
  });
  expect(stil).toEqual({ textAlign: 'left', textIndent: '20px' });
  await page.locator('[data-op-sinav-kapat]').click();
  await expect(sahne).toHaveAttribute('data-oturum-modu', 'calisma');
});

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak sayacı sınav başlar başlamaz bir kez artar, duraklatma ve bitişte çift sayılmaz', async ({ page }) => {
  const postlar: { istekId: string; metinId: string }[] = [];
  let toplam = 0;

  await page.route('**/_657-servis/api/klavye-istatistik*', async (route) => {
    if (route.request().method() === 'POST') {
      const govde = route.request().postDataJSON() as { istekId: string; metinId: string };
      postlar.push({ istekId: govde.istekId, metinId: govde.metinId });
      toplam += 1;
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ enZorMetinler: [] }) });
      return;
    }
    const metinId = new URL(route.request().url()).searchParams.get('metinId') || 'pgm-2026:1';
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        secili: { metinId, bugun: toplam, buHafta: toplam, buAy: toplam, buYil: toplam, toplam, ortalamaHataOrani: 0, ortalamaNet: 0, basariOrani: 0 },
        enZorMetinler: [],
      }),
    });
  });

  await page.route('**/_657-servis/api/platform-sayac*', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: toplam, buHafta: toplam, buAy: toplam, buYil: toplam, toplam },
      }),
    });
  });

  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 15000 });
  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });

  await giris.click();
  await expect(onay).toBeVisible();
  await onay.getByRole('button', { name: 'Çalışma Modunda Kal' }).click();
  await expect(onay).toBeHidden();
  expect(postlar).toHaveLength(0);

  // Sınav başladığı anda (ilk harfte) sayaç 1 kez artar, bitirmeyi beklemez.
  await giris.click();
  await giris.pressSequentially('a');
  await expect(giris).toHaveValue('a');
  await expect.poll(() => postlar.length).toBe(1);
  expect(postlar[0].istekId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  await expect(page.locator('[data-op-metin-sayac]')).toContainText('Bugün: 1');

  // Duraklat -> Devam et -> Bitir akışında çift sayılmaz.
  await page.locator('[data-op-duraklat]').click();
  await page.locator('[data-op-duraklat]').click();
  await page.locator('[data-op-bitir]').click();
  await expect(page.locator('[data-op-sonuc]')).toBeVisible();
  expect(postlar).toHaveLength(1);
  await expect(page.locator('[data-op-metin-sayac]')).toContainText('Bugün: 1');
});

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak sonuç tutanağı çift hesap, grafik, klavye ısı haritası, parmak ve ikili analiz gösterir', async ({ page }) => {
  await page.route('**/_657-servis/api/onparmak-sayac*', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        bugun: 0,
        buHafta: 0,
        buAy: 0,
        buYil: 0,
        toplam: 0,
        enZorMetinler: [],
      }),
    });
  });

  await page.route('**/_657-servis/api/platform-sayac*', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    });
  });

  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 15000 });
  const giris = page.getByRole('textbox', { name: 'Sınav yazma alanı' });
  const onay = page.getByRole('dialog', { name: 'Nasıl başlamak istersiniz?' });

  await giris.click();
  await expect(onay).toBeVisible();
  await onay.getByRole('button', { name: 'Çalışma Modunda Kal' }).click();
  await expect(onay).toBeHidden();

  await giris.click();
  await giris.pressSequentially('adalet bakanligi personeli ', { delay: 35 });

  await page.locator('[data-op-bitir]').click();
  const sonuc = page.locator('[data-op-sonuc]');
  await expect(sonuc).toBeVisible();

  await expect(sonuc).toContainText('BOŞLUK HESABI (KÂTİPLİK)');
  await expect(sonuc).toContainText('VURUŞ HESABI (ŞAMPİYONA)');
  await expect(sonuc).toContainText('HIZ VE HATALAR');
  await expect(sonuc.locator('svg.op-chart')).toBeVisible();
  await expect(sonuc).toContainText('VURUŞ HIZI ANALİZİ (ms)');
  await expect(sonuc.locator('[data-op-isi-tus="a"] small')).toHaveText(/^\d+$/);
  await expect(sonuc).toContainText('PARMAK HIZI ANALİZİ (ms)');
  await expect(sonuc).toContainText('En Hızlı Parmak');
  await expect(sonuc).toContainText('En Yavaş Parmak');
  await expect(sonuc).toContainText('İKİLİ VURUŞ ANALİZİ (ms)');
  await expect(sonuc).toContainText('Aynı parmak');
  await expect(sonuc).toContainText('Aynı el');
  await expect(sonuc).toContainText('El değişimi');

  const yatayTasma = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  );
  expect(yatayTasma).toBe(true);

  const hizBtn = sonuc.locator('[data-op-hiz-calis]');
  await expect(hizBtn).toBeVisible();
  await hizBtn.click();
  await expect(sonuc).toBeHidden();
});

test('On Parmak ders çalışması (/on-parmak-app/dersler/) ilk tuşta sayacı bir kez artırır, sonraki harflerde çift saymaz, yeni seviyede tekrar sayar', async ({ page }) => {
  const postlar: { istekId: string; metinId: string }[] = [];
  const seviyeSayaci = new Map<string, number>();

  await page.route('**/_657-servis/api/klavye-istatistik*', async (route) => {
    if (route.request().method() === 'POST') {
      const govde = route.request().postDataJSON() as { istekId: string; metinId: string };
      postlar.push({ istekId: govde.istekId, metinId: govde.metinId });
      seviyeSayaci.set(govde.metinId, (seviyeSayaci.get(govde.metinId) ?? 0) + 1);
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ enZorMetinler: [] }) });
      return;
    }
    const metinId = new URL(route.request().url()).searchParams.get('metinId') || 'ders-f-adim-1:1';
    const sayi = seviyeSayaci.get(metinId) ?? 0;
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        secili: { metinId, bugun: sayi, buHafta: sayi, buAy: sayi, buYil: sayi, toplam: sayi, ortalamaHataOrani: 0, ortalamaNet: 0, basariOrani: 0 },
        enZorMetinler: [],
      }),
    });
  });

  await page.route('**/_657-servis/api/platform-sayac*', async (route) => {
    const toplam = postlar.length;
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: toplam, buHafta: toplam, buAy: toplam, buYil: toplam, toplam },
      }),
    });
  });

  await page.goto('/on-parmak-app/dersler/');
  await expect(page.locator('[data-platform-sayac="onparmak"]')).toBeVisible();
  expect(postlar).toHaveLength(0);

  const giris = page.locator('[data-d-giris]');
  await giris.click();
  await giris.pressSequentially('ak ka', { delay: 20 });

  await expect.poll(() => postlar.length).toBe(1);
  expect(postlar[0].metinId).toBe('ders-f-adim-1:1');
  expect(postlar[0].istekId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  await expect(page.locator('[data-d-sayac]')).toContainText('Bugün: 1 · Toplam: 1');
  await expect(page.locator('[data-platform-sayac="onparmak"] [data-ps-bugun]')).toHaveText('1');

  // Seviye 2'ye geçip ilk harfe basınca yeni deneme olarak tekrar sayılır
  await page.locator('[data-d-seviyeler] button').nth(1).click();
  await giris.click();
  await giris.pressSequentially('em');
  await expect.poll(() => postlar.length).toBe(2);
  expect(postlar[1].metinId).toBe('ders-f-adim-1:2');
  await expect(page.locator('[data-platform-sayac="onparmak"] [data-ps-toplam]')).toHaveText('2');
});

test('on-parmak-app/dersler F ve Q klavye düzeni butonlarında yalnızca seçili düzen basılı görünür', async ({ page }) => {
  await page.route('**/_657-servis/api/platform-sayac*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    })
  );

  await page.goto('/on-parmak-app/dersler/');

  const btnF = page.locator('[data-d-duzen="f"]');
  const btnQ = page.locator('[data-d-duzen="q"]');

  await expect(btnF).toHaveAttribute('aria-pressed', 'true');
  await expect(btnF).not.toHaveClass(/\bbtn--quiet\b/);
  await expect(btnQ).toHaveAttribute('aria-pressed', 'false');
  await expect(btnQ).toHaveClass(/\bbtn--quiet\b/);

  await btnQ.click();
  await expect(btnQ).toHaveAttribute('aria-pressed', 'true');
  await expect(btnQ).not.toHaveClass(/\bbtn--quiet\b/);
  await expect(btnF).toHaveAttribute('aria-pressed', 'false');
  await expect(btnF).toHaveClass(/\bbtn--quiet\b/);

  const fBg = await btnF.evaluate((el) => getComputedStyle(el).backgroundColor);
  const qBg = await btnQ.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(fBg).not.toBe(qBg);

  await btnF.click();
  await expect(btnF).toHaveAttribute('aria-pressed', 'true');
  await expect(btnF).not.toHaveClass(/\bbtn--quiet\b/);
  await expect(btnQ).toHaveAttribute('aria-pressed', 'false');
  await expect(btnQ).toHaveClass(/\bbtn--quiet\b/);
});

// Eski On Parmak arayüzü için yazılmıştı; 02.12.2026 yeni tasarımı tests/onparmak-yeni-tasarim.spec.ts kapsar.
test.skip('On Parmak alternatif çalışma yöntemleri: id deep-link, Satır İçi Odak, Zen, Parça Odak, Hatasız Ritim ve Silme Kilidi', async ({ page }) => {
  await page.route('**/_657-servis/api/klavye-istatistik*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        secili: { metinId: 'pgm-2022:19', bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0, ortalamaHataOrani: 0, ortalamaNet: 0, basariOrani: 0 },
        enZorMetinler: [],
      }),
    })
  );
  await page.route('**/_657-servis/api/platform-sayac*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    })
  );

  // ?id=zabit-katibi-2022-19 doğrudan 2022 Zabıt Kâtibi Metin 19'u açar
  await page.goto('/on-parmak-app/?id=zabit-katibi-2022-19');
  await expect(page.locator('[data-op-grup]')).toHaveValue('pgm-2022');
  await expect(page.locator('[data-op-metin]')).toHaveValue('18');
  await expect(page.locator('[data-op-kaynak-bilgi]')).toContainText('19 - ');

  // Önceki / Sonraki metin düğmeleri
  await page.locator('[data-op-onceki-metin]').click();
  await expect(page.locator('[data-op-metin]')).toHaveValue('17');
  await page.locator('[data-op-sonraki-metin]').click();
  await expect(page.locator('[data-op-metin]')).toHaveValue('18');

  // Satır İçi Odak + Zen Modu
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-ayar-tab="diger"]').click();
  await page.locator('[data-op-gorunum="satirici"]').click();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await expect(page.locator('[data-onparmak]')).toHaveAttribute('data-gorunum', 'satirici');
  await page.locator('[data-op-zen]').click();
  await expect(page.locator('[data-onparmak]')).toHaveAttribute('data-zen', 'true');
  await expect(page.locator('.op-ayarlar')).toBeHidden();
  await page.locator('[data-op-zen-cik]').click();
  await expect(page.locator('[data-onparmak]')).toHaveAttribute('data-zen', 'false');

  // Metni Bitirme (Kronometre ↑)
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="tamamla"]').click();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await expect(page.locator('[data-op-kalan]')).toHaveText('00:00 ↑');

  // Parça Parça (15 kelimelik blok) modu blok bitince 2. bloğa geçer
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="blok"]').click();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await expect(page.locator('[data-op-bilgi]')).toContainText('Blok 1 /');
  const ilkBlokKelimeleri = await page.locator('[data-op-hedef] .op-w').allTextContents();
  expect(ilkBlokKelimeleri.length).toBeLessThanOrEqual(15);

  const giris = page.locator('[data-op-giris]');
  await page.locator('[data-op-baslat]').evaluate(() => {
    /* modal tetiklemeden ilk odak bayrağını test etmek için Başlat butonuyla geri sayımı atla */
  });
  // İlk odak modalını normal çalışma ile kapatıp devam et
  await giris.focus();
  await page.locator('[data-op-tamekran-onay] button[value="normal"]').click();
  await giris.fill(`${ilkBlokKelimeleri.join(' ')} `);
  await expect(page.locator('[data-op-bilgi]')).toContainText('Blok 2 /');

  // Hatasız Ritim modu yanlış tuşta ilerlemez
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-yontem="hatasiz"]').click();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  const hedefIlkHarf = (await page.locator('[data-op-hedef] .op-w').first().textContent())?.[0] ?? 'a';
  const yanlisHarf = hedefIlkHarf === 'z' ? 'x' : 'z';
  await giris.focus();
  await giris.pressSequentially(yanlisHarf);
  await expect(giris).toHaveValue('');
  await giris.pressSequentially(hedefIlkHarf);
  await expect(giris).toHaveValue(hedefIlkHarf);

  // Silmeyi kilitle aktifken Backspace silmez
  await page.locator('[data-op-ayar-modal-ac]').click();
  await page.locator('[data-op-ayar-tab="diger"]').click();
  await page.locator('[data-op-silme-kilit-chk]').check();
  await page.locator('[data-op-ayar-modal] button[value="tamam"]').click();
  await giris.press('Backspace');
  await expect(giris).toHaveValue(hedefIlkHarf);
});

test('eski /on-parmak/ ve /gys/ yönlendirmeleri sorgu ve # kısmını korur', async ({ page }) => {
  // Canlı alt alan adına gidilmez; hedef istek yakalanıp boş sayfa döner.
  await page.route(/https:\/\/(onparmak|gys)\.657\.com\.tr\/.*/, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>hedef</title>' }));
  await page.goto('/on-parmak/?grup=cte-2026&metin=2');
  await expect(page).toHaveURL('https://onparmak.657.com.tr/sinav/?grup=cte-2026&metin=2');
  await page.goto('/gys/?secim=yazi-isleri-muduru#gys-takvim');
  await expect(page).toHaveURL('https://gys.657.com.tr/?secim=yazi-isleri-muduru#gys-takvim');
});

test('On Parmak kişiselleştirilmiş paylaşım bağlantısı metin ve tercihlerle birebir açılır ve yeni yöntemler çalışır', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        enZorMetinler: [],
      }),
    })
  );

  await page.goto('/on-parmak-app/?id=zabit-katibi-2022-19&sure=3dk&mod=noktalamasiz&klavye=q');
  await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 10000 });
  await expect(page.locator('[data-op-grup]')).toHaveValue('pgm-2022');
  await expect(page.locator('[data-op-metin]')).toHaveValue('18');
  await expect(page.locator('[data-op-kalan]')).toHaveText('03:00');
  await expect(page.locator('[data-op-ozet-mod]')).toHaveText('İmlasız');
  await expect(page.locator('[data-op-ozet-klavye]')).toHaveText('Türkçe Q');
  await expect(page.locator('[data-op-mod="imlasiz"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-op-klavye-duzen="q"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-op-bilgi]')).toContainText('Paylaşılan bağlantı');

  // Paylaşım kutusunu aç ve link üretimini doğrula
  await page.locator('[data-op-paylas-ac]').click();
  await expect(page.locator('[data-op-paylas-kutu]')).toBeVisible();
  await expect(page.locator('[data-op-paylas-url]')).toHaveValue(/\?id=zabit-katibi-2022-19&sure=180&mod=imlasiz.*klavye=q/);

  // Yeni rakip çalışma yöntemleri: Sık Kelime Akışı, Zayıf Tuşlarım ve Hece & Ritim
  await page.locator('[data-op-ayar-modal-ac]').click();
  for (const [yontem, beklenenBilgi] of [
    ['sik-kelime', 'Sık Kelime Akışı'],
    ['zayif-tus', 'Zayıf Tuşlarım'],
    ['hece', 'Hece & Digram Ritmi'],
  ] as const) {
    await page.locator(`[data-op-yontem="${yontem}"]`).click();
    await expect(page.locator('[data-op-bilgi]')).toContainText(beklenenBilgi);
    await expect(page.locator('[data-op-hedef] .op-w').first()).toBeVisible();
  }
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('On Parmak F/Q ders arşivi ve Türkçe klavye oyunları çalışır', async ({ page }) => {
  await page.route('**/_657-servis/api/**', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    })
  );

  await page.goto('/on-parmak-app/dersler/');
  await expect(page.locator('[data-d-liste] .dr-item')).toHaveCount(72);
  await expect(page.locator('[data-d-liste]')).toContainText('Ders 25: Türkçe Tekerlemelerle Parmak Esnekliği');
  await expect(page.locator('[data-d-liste]')).toContainText('Ders 30: Ustalık Sürümü');
  await page.locator('[data-d-duzen="q"]').click();
  await expect(page.locator('[data-d-liste] .dr-item')).toHaveCount(38);
  await expect(page.locator('[data-d-liste]')).toContainText('Metinde doğruluk ve dayanıklılık');

  // Yazma Oyunları: Kelime Yağmuru, Hız Jeti, Parmak Refleks + mobil taşma kontrolü
  await page.goto('/on-parmak-app/oyunlar/');
  await page.locator('[data-oyun-sec="jet"]').click();
  await page.locator('[data-oyun-baslat]').click();
  const ilkJetKelime = (await page.locator('.oyun-jet-hedef').textContent())?.trim() ?? '';
  expect(ilkJetKelime.length).toBeGreaterThan(0);
  await page.locator('[data-oyun-giris]').fill(ilkJetKelime);
  await expect(page.locator('[data-oyun-puan]')).not.toHaveText('0');
  await page.locator('[data-oyun-durdur]').click();
  await expect(page.locator('[data-oyun-sonuc]')).toBeVisible();

  await page.locator('[data-oyun-sec="refleks"]').click();
  await page.locator('[data-oyun-baslat]').click();
  const refleksHedef = (await page.locator('[data-oyun-refleks-hedef]').textContent())?.trim() ?? '';
  expect(refleksHedef.length).toBeGreaterThan(0);
  await page.locator('[data-oyun-giris]').fill(refleksHedef);
  await expect(page.locator('[data-oyun-puan]')).not.toHaveText('0');

  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('GYS kısa sınav sayfalarında footer ekran altına sabitlenir, uzun sayfalarda içerikle çakışmaz', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  for (const yol of [
    '/gys-app/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/',
    '/gys-app/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/yazi-isleri-muduru-alan/yim-tebligat/',
  ]) {
    await page.goto(yol);
    await page.evaluate(() => document.fonts.ready);
    const olcum = await page.evaluate(() => {
      const mainEl = document.querySelector<HTMLElement>('main#icerik')!;
      const footerEl = document.querySelector<HTMLElement>('footer.sub-footer')!;
      const mr = mainEl.getBoundingClientRect();
      const fr = footerEl.getBoundingClientRect();
      return {
        innerHeight: window.innerHeight,
        scrollHeight: document.documentElement.scrollHeight,
        mainBottom: mr.bottom,
        footerTop: fr.top,
        footerBottom: fr.bottom,
      };
    });
    expect(olcum.footerTop, `${yol} footer main ile cakismamali`).toBeGreaterThanOrEqual(olcum.mainBottom - 1);
    expect(olcum.footerBottom, `${yol} footer ekran altindan yukarida kalmamali`).toBeGreaterThanOrEqual(olcum.innerHeight - 1.5);
    expect(
      Math.abs(olcum.footerBottom - Math.max(olcum.innerHeight, olcum.scrollHeight)),
      `${yol} footer sayfa tabanina oturmali`
    ).toBeLessThanOrEqual(2);
  }

  await page.goto('/gys-app/sinavlar/');
  await page.evaluate(() => document.fonts.ready);
  const uzunOlcum = await page.evaluate(() => {
    const mainEl = document.querySelector<HTMLElement>('main#icerik')!;
    const footerEl = document.querySelector<HTMLElement>('footer.sub-footer')!;
    return {
      mainBottom: mainEl.getBoundingClientRect().bottom,
      footerTop: footerEl.getBoundingClientRect().top,
    };
  });
  expect(uzunOlcum.footerTop).toBeGreaterThanOrEqual(uzunOlcum.mainBottom - 1);

  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

// Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
test.fixme('GYS Yazı İşleri Müdürü komisyon başlıkları Ek-2/D kapsamlarını paylaşır ve ayrı kotaları korur', async ({ page }) => {
  const unvan = '/gys-app/sinav/yazi-isleri-muduru/';
  const ortak = unvan + 'yazi-isleri-muduru-ortak/';
  await page.goto(ortak);
  await page.getByRole('link', { name: /Adli ve idari yargı adalet komisyonlarının yapısı ve görevleri ile yargı örgütü/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Adli ve idari yargı adalet komisyonlarının yapısı ve görevleri ile yargı örgütü');
  await expect(page.getByRole('region', { name: 'Sınav konuları' }).getByRole('link')).toHaveCount(5);
  await expect(page.getByRole('region', { name: 'Bu kategoriyi çalış' })).toContainText('2 soru');
  const soruKimlikleri = async () => {
    const metin = await page.locator('[data-gys-kat-veri]').textContent();
    return JSON.parse(metin ?? '{}').soruIds as string[];
  };
  const ortakIds = await soruKimlikleri();
  expect(ortakIds).toEqual(expect.arrayContaining(['md-0418', 'md-0071']));
  // Kaynak denetiminde pasife alınan sorular kategori havuzuna girmez.
  for (const id of ['md-0187', 'md-1114', 'md-1162']) expect(ortakIds).not.toContain(id);
  for (const id of ['co-071', 'md-1118', 'md-1164', 'yd-092']) expect(ortakIds).not.toContain(id);
  expect(ortakIds).toHaveLength(new Set(ortakIds).size);
  // Kaynaklar modalda açılır (02.12.2026).
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  const belge = page.frameLocator('[data-gys-belge-onizleme]');
  await expect(belge.locator('.mev-bolum')).toHaveCount(5);
  await expect(belge.locator('[data-mev-kod="2709"] article')).toHaveCount(23);
  await expect(belge.locator('[data-mev-kod="adli-yazi"] article')).toHaveCount(27);
  await expect(belge.locator('[data-mev-kod="idari-yazi"] article')).toHaveCount(6);

  await page.goto(unvan + 'yazi-isleri-muduru-alan/yim-komisyon-yapisi/');
  await expect(page.getByRole('region', { name: 'Sınav konuları' }).getByRole('link')).toHaveCount(2);
  await expect(page.getByRole('region', { name: 'Bu kategoriyi çalış' })).toContainText('1 soru');
  const alanIds = await soruKimlikleri();
  expect(alanIds.length).toBeGreaterThan(0);
  expect(ortakIds).toEqual(expect.arrayContaining(alanIds));
  for (const id of ['md-0187', 'md-0418', 'md-0071', 'md-1118', 'md-1164']) expect(alanIds).not.toContain(id);
});

test('GYS kategori sayfalarında toplam soru, muhtemel soru, tarayıcı ve yıllık topluluk istatistikleri alt kategorilerle birlikte güncellenir', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      '657:gys:durum',
      JSON.stringify({
        unvanId: 'yazi-isleri-muduru',
        seciliDugumId: 'yazi-isleri-muduru',
        secimOnayli: true,
        toplamCozulen: 6,
        toplamDogru: 4,
        hatalar: {
          'c25-gys1-54': { soruId: 'c25-gys1-54', tarih: '2026-12-01', hataSayisi: 1, sonDogru: false },
        },
        soruGecmisi: {
          'c25-gys1-53': { cozum: 4, dogru: 3, yanlis: 1 },
          'c25-gys1-54': { cozum: 2, dogru: 1, yanlis: 1 },
        },
      })
    );
  });

  await page.route('**/_657-servis/api/platform-sayac*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 45, buHafta: 310, buAy: 1240, buYil: 18500, toplam: 94000 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    })
  );

  await page.route('**/_657-servis/api/gys/soru*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        sorular: {
          'c25-gys1-53': { cozum: 120, dogru: 90, yanlis: 30, oran: 75 },
          'c25-gys1-54': { cozum: 80, dogru: 50, yanlis: 30, oran: 63 },
        },
      }),
    })
  );

  const yimYol = '/gys-app/sinav/yazi-isleri-muduru/';
  const alanYol = yimYol + 'yazi-isleri-muduru-alan/';
  const tebligatYol = alanYol + 'yim-tebligat/';

  const seviyeVerileri: Array<{ yol: string; toplam: number }> = [];
  for (const yol of [yimYol, alanYol, tebligatYol]) {
    await page.goto(yol);
    await page.locator('summary', { hasText: 'Soru ve çözüm istatistikleri' }).click();
    const panel = page.locator('[data-gys-kat-ist]');
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-gki-k-cozum]')).toHaveText('6 çözüm');
    await expect(panel.locator('[data-gki-k-oran]')).toHaveText('%67 başarı');
    await expect(panel.locator('[data-gki-k-detay]')).toContainText('4D / 2Y');
    await expect(panel.locator('[data-gki-k-detay]')).toContainText('1 bekleyen hata');
    await expect(panel.locator('[data-gki-t-yil]')).toContainText('18.500 çözüm');
    await expect(panel.locator('[data-gki-t-kategori]')).toContainText('200 çözüm, %70 doğru');

    const sayilar = await panel.locator('.gys-kat-ist__deger').allTextContents();
    const parseTr = (s: string) => Number(s.replace(/\./g, '').replace(/\D+/g, ''));
    const toplam = parseTr(sayilar[0]);
    expect(toplam).toBeGreaterThan(0);
    seviyeVerileri.push({ yol, toplam });

    await expect(page.locator('.gys-alt-ist:visible').first()).toContainText('Siz: 6 çözüm, %67');
    await expect(page.locator('.gys-alt-ist:visible').first()).toContainText('Topluluk: 200 çözüm, %70');
  }

  expect(seviyeVerileri[0].toplam).toBeGreaterThan(seviyeVerileri[1].toplam);
  expect(seviyeVerileri[1].toplam).toBeGreaterThan(seviyeVerileri[2].toplam);

  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
