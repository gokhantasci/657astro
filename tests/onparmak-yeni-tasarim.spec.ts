import { test, expect } from '@playwright/test';

async function mockApi(page: any) {
  // Yerelde düello sunucusu açık değildir.
  await page.route('**/api/rooms', (route: any) => route.fulfill({ contentType: 'application/json', body: '{"rooms":[]}' }));
  await page.route('**/_657-servis/api/**', (route: any) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        gys: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        onparmak: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
        secili: { bugun: 0, buHafta: 0, buAy: 0, buYil: 0, toplam: 0 },
      }),
    })
  );
}

test.describe('657 On Parmak — Yeni Tasarım Canlı Uygulama Doğrulaması', () => {
  test('Tüm yeni rotalar hatasız yüklenir ve Açık/Koyu/Nord temaları çalışır', async ({ page }) => {
    await mockApi(page);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    const rotalar = [
      '/on-parmak-app/',
      '/on-parmak-app/sinav/',
      '/on-parmak-app/hiz-testi/',
      '/on-parmak-app/egzersizler/',
      '/on-parmak-app/gecmis/',
      '/on-parmak-app/dersler/',
      '/on-parmak-app/dersler/f-klavye/',
      '/on-parmak-app/dersler/q-klavye/',
      '/on-parmak-app/dersler/e-klavye/',
      '/on-parmak-app/arsiv/',
      '/on-parmak-app/metin-yazdir/',
      '/on-parmak-app/oyunlar/',
      '/on-parmak-app/zorluk-siralamasi/',
      '/on-parmak-app/kriterler/',
    ];

    for (const r of rotalar) {
      await page.goto(r);
      await expect(page.locator('html')).toHaveAttribute('data-sub-tema', 'onparmak');
      await expect(page.locator('h1').first()).toBeVisible();
    }

    // Ana Sayfa'da altta yazma sahnesi görünmemeli; Diğer ▾ menüsü butonun hemen altında açılmalı
    await page.goto('/on-parmak-app/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://onparmak.657.com.tr/');
    await expect(page.locator('[data-op-sahne]')).toHaveCount(0);

    const moreBtn = page.locator('.op-tabnav__more-btn');
    await moreBtn.click();
    const moreMenu = page.locator('#op-more-menu');
    await expect(moreMenu).toBeVisible();
    const [br, mr] = await Promise.all([moreBtn.boundingBox(), moreMenu.boundingBox()]);
    expect(br && mr).toBeTruthy();
    expect(Math.abs(mr!.x - br!.x)).toBeLessThan(80);
    expect(mr!.y).toBeGreaterThanOrEqual(br!.y + br!.height);
    expect(mr!.y).toBeLessThanOrEqual(br!.y + br!.height + 24);
    await moreBtn.click();

    // Açık -> Koyu -> Nord tema geçişi
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.locator('[data-sub-tema-btn]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('[data-sub-tema-btn]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'nord');
    await page.locator('[data-sub-tema-btn]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Ana Sayfa searchable metin seçici + Çalışmayı başlat -> /on-parmak-app/sinav/
    const anaAra = page.locator('[data-ana-metin-ara]');
    await expect(anaAra).toHaveValue(/^\d+ - /, { timeout: 15000 });
    await anaAra.click();
    await anaAra.fill('15 -');
    const anaEslesen = page.locator('[data-ana-metin-liste] .op-metin-liste__item').first();
    await expect(anaEslesen).toContainText('15 -');
    await anaEslesen.dispatchEvent('mousedown');
    await page.locator('[data-ana-sure]').selectOption('60');
    await page.locator('[data-ana-kb="q"]').click();
    await page.locator('[data-ana-baslat]').click();

    await expect(page).toHaveURL(/\/on-parmak-app\/sinav\/\?/);
    await expect(page.locator('[data-op-yukleniyor]')).toBeHidden({ timeout: 15000 });
    await expect(page.locator('[data-op-metin]')).toHaveValue('14');
    await expect(page.locator('[data-op-kalan]')).toHaveText('01:00');
    await expect(page.locator('[data-op-klavye-duzen="q"]')).toHaveAttribute('aria-pressed', 'true');

    // Ana sayfadan Çalışmayı başlat -> sınavdaki Çalışmayı başlat gibi başlangıç modalını açmalı
    const baslangicModal = page.locator('[data-op-tamekran-onay]');
    await expect(baslangicModal).toBeVisible();
    await baslangicModal.getByRole('button', { name: 'Çalışma Modunda Kal' }).click();
    await expect(baslangicModal).toBeHidden();

    // Sınav sayfasında da searchable metin combobox'ı çalışmalı
    const metinAra = page.locator('[data-op-metin-ara]');
    await metinAra.click();
    await metinAra.fill('3 -');
    const eslesen = page.locator('[data-op-metin-liste] .op-metin-liste__item').first();
    await expect(eslesen).toContainText('3 -');
    await eslesen.dispatchEvent('mousedown');
    await expect(page.locator('[data-op-metin]')).toHaveValue('2');
    await expect(page.locator('[data-op-metin-liste]')).toBeHidden();

    // Arşiv sayfasında metin içi kelime araması vurgulu sonuçlar ve doğrudan sınav bağlantısı göstermeli
    await page.goto('/on-parmak-app/arsiv/');
    await expect(page.locator('[data-op-sahne]')).toHaveCount(0);
    await page.locator('[data-ar-ara]').fill('adalet');
    await expect(page.locator('[data-ar-sonuc-panel]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-ar-sonuc-liste] .ar-sonuc-item').first()).toBeVisible();
    await expect(page.locator('[data-ar-sonuc-liste] mark').first()).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Hız Testi (/on-parmak-app/hiz-testi/) satır içi ve Zen modlarında çalışır, geçmişe kaydeder', async ({ page }) => {
    await mockApi(page);
    await page.goto('/on-parmak-app/hiz-testi/');
    await expect(page.locator('[data-ht-mode="text"]')).toBeVisible();

    // Satır üzerinde (Monkeytype) modunda başlat
    await page.locator('[data-ht-style="satirici"]').click();
    await page.locator('[data-ht-start]').click();
    await expect(page.locator('#htInlineStage')).toBeVisible();
    await page.locator('#htInlineStage').click();
    await page.keyboard.type('adalet karar ');
    await page.locator('[data-ht-finish]').click();
    await expect(page.locator('[data-ht-res-acc]')).toContainText('%');

    // Zen modu: doğruluk '—' olmalı
    await page.locator('[data-ht-back]').click();
    await page.locator('[data-ht-mode="free"]').click();
    await page.locator('[data-ht-start]').click();
    await page.locator('#htInput').fill('serbest deneme metni');
    await page.locator('[data-ht-finish]').click();
    await expect(page.locator('[data-ht-res-acc]')).toHaveText('—');

    // Geçmiş sayfasında kayıt görünmeli
    await page.goto('/on-parmak-app/gecmis/');
    await expect(page.locator('[data-g-tablo]')).toContainText('Serbest Yazma (Zen)');
  });

  test('Hız testi sonradan düzeltilen hatalı kelimeyi bulur ve süresiz tekrar başlatır', async ({ page }) => {
    await mockApi(page);
    await page.goto('/on-parmak-app/hiz-testi/');
    await page.locator('[data-ht-mode="custom"]').click();
    await page.locator('[data-ht-style="klasik"]').click();
    await page.locator('#htCustom').fill('ışık masa ışık');
    await page.locator('[data-ht-start]').click();
    const input = page.locator('#htInput');
    await input.fill('isik');
    await input.fill('ışık ');
    await page.locator('[data-ht-finish]').click();
    await expect(page.locator('.ht-odak li')).toHaveText(/ışık/);
    await expect(page.getByRole('link', { name: 'Zayıf Tuşları Çalış' })).toHaveAttribute('href', /yontem=zayif-tus&klavye=[fqe]/);
    await page.getByRole('button', { name: 'Bu Kelimeleri Çalış' }).click();
    await expect(page.locator('#htSource')).toHaveText('ışık ışık ışık');
    await expect(page.locator('#htClock')).toHaveText('00:00');
    await page.locator('#htInput').fill('ışık ışık ışık');
    await expect(page.getByRole('heading', { name: 'Hatalı Kelime Tekrarı Sonucu' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Bu Kelimeleri Çalış' })).toHaveCount(0);
  });

  test('Beceri egzersizleri klavye düzeni ve tarih işaretleriyle çalışır', async ({ page }) => {
    await mockApi(page);
    await page.goto('/on-parmak-app/egzersizler/');
    await expect(page.getByRole('heading', { name: 'Belirli bir beceriyi çalış' })).toBeVisible();
    await page.getByRole('button', { name: 'E Klavye' }).click();
    await page.getByRole('link', { name: /Tarih, Saat ve Dosya No/ }).click();
    await expect(page).toHaveURL(/yontem=tarih-saat&sure=60&klavye=e/);
    await expect(page.locator('[data-op-kaynak-bilgi]')).toHaveText('Tarih, Saat ve Dosya No');
    await expect(page.locator('[data-op-hedef]')).toContainText('09:30');
    const sol = async (duzen: string) => {
      await page.goto(`/on-parmak-app/sinav/?yontem=sol-el&klavye=${duzen}`);
      await expect(page.locator('[data-op-kaynak-bilgi]')).toHaveText('Sol El Kontrolü');
      return page.locator('[data-op-hedef]').textContent();
    };
    const q = await sol('q');
    const e = await sol('e');
    expect(q).not.toBe(e);
  });

  test('E Klavye (TS 13771) gerçek parmak rehberli klavyeyi gösterir ve F/Q/E sanal klavyesi hiçbir ekranda taşmaz', async ({ page }) => {
    await mockApi(page);

    // E Klavye dersler sayfası: gerçek TS 13771 tuş haritası
    await page.goto('/on-parmak-app/dersler/e-klavye/');
    await expect(page.locator('[data-d-duzen="e"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.op-kb .op-kb__key[data-key="e"]')).toBeVisible();
    await expect(page.locator('.op-kb .op-kb__key[data-key="ğ"]')).toBeVisible();
    await expect(page.locator('.op-kb .op-kb__key[data-key="l"]')).toBeVisible();
    await expect(page.locator('.op-kb .op-kb__key[data-key="p"]')).toBeVisible();

    // F ve E dersler responsive + taşmasız klavye
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      for (const rota of ['/on-parmak-app/dersler/f-klavye/', '/on-parmak-app/dersler/e-klavye/']) {
        await page.goto(rota);
        const check = await page.evaluate(() => {
          const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          const kb = document.querySelector('.op-kb')?.getBoundingClientRect();
          const parent = document.querySelector('.op-kb')?.parentElement?.getBoundingClientRect();
          const kbOk = !kb || !parent || (kb.left >= parent.left - 1 && kb.right <= parent.right + 1);
          return { docOverflow, kbOk };
        });
        expect(check.docOverflow).toBeLessThanOrEqual(1);
        expect(check.kbOk).toBe(true);
      }
    }
  });

  test('Metin Seç ve Yazdır sayfasında punto, rastgele metin, köşe site adresi, özel metin ve baskı çağrısı çalışır', async ({ page }) => {
    await mockApi(page);
    await page.addInitScript(() => {
      (window as unknown as { __yazdirSayisi: number; print: () => void }).__yazdirSayisi = 0;
      window.print = () => {
        (window as unknown as { __yazdirSayisi: number }).__yazdirSayisi += 1;
      };
    });

    await page.goto('/on-parmak-app/arsiv/');
    await page.locator('[data-ar-grup-id="pgm-2026"]').getByRole('link', { name: 'Yazdır' }).click();
    await expect(page).toHaveURL(/\/on-parmak-app\/metin-yazdir\/\?grup=pgm-2026$/);
    await expect(page.locator('[data-my-grup]')).toHaveValue('pgm-2026');
    await expect(page.locator('[data-my-site-adres]')).toHaveText('onparmak.657.com.tr');
    const govde = page.locator('[data-my-kagit-govde]');
    await expect(govde).not.toBeEmpty({ timeout: 15000 });
    await expect(govde).toContainText('suç toplumda');

    // Punto artır / azalt + yenilemede kalıcılık
    await expect(page.locator('[data-my-punto-deger]')).toHaveText('13 pt');
    await page.locator('[data-my-punto-artir]').click();
    await page.locator('[data-my-punto-artir]').click();
    await expect(page.locator('[data-my-punto-deger]')).toHaveText('15 pt');
    expect(await govde.evaluate((el) => el.style.fontSize)).toBe('15pt');

    await page.locator('[data-my-punto-azalt]').click();
    await expect(page.locator('[data-my-punto-deger]')).toHaveText('14 pt');
    expect(await govde.evaluate((el) => el.style.fontSize)).toBe('14pt');

    await page.reload();
    await expect(page.locator('[data-my-punto-deger]')).toHaveText('14 pt');
    await expect(govde).not.toBeEmpty({ timeout: 15000 });

    // Rastgele metin getir (mevcuttan farklı metin gelir)
    const ilkBaslik = await page.locator('[data-my-kagit-baslik]').innerText();
    await page.locator('[data-my-rastgele]').click();
    await expect(page.locator('[data-my-kagit-baslik]')).not.toHaveText(ilkBaslik);

    // Tüm arşivden rastgele
    await page.locator('[data-my-rastgele-tumu]').click();
    await expect(page.locator('[data-my-grup]')).toHaveValue('tumu');
    await expect(govde).not.toBeEmpty();

    // Kendi metnim modu
    await page.locator('[data-my-mod="ozel"]').click();
    await page.locator('[data-my-ozel-baslik]').fill('Deneme Tutanağı');
    await page.locator('[data-my-ozel-metin]').fill('Mahkeme kaleminde yazılan örnek çalışma metnidir.');
    await expect(page.locator('[data-my-kagit-baslik]')).toHaveText('Deneme Tutanağı');
    await expect(govde).toContainText('Mahkeme kaleminde yazılan örnek çalışma metnidir.');

    // Başlık gizlense bile köşedeki site adresi görünür kalır
    await page.locator('[data-my-baslik-goster]').uncheck();
    await expect(page.locator('[data-my-kagit-meta]')).toBeHidden();
    await expect(page.locator('[data-my-site-adres]')).toBeVisible();

    // Yazdır butonu window.print() tetikler
    await page.locator('[data-my-yazdir]').click();
    expect(await page.evaluate(() => (window as unknown as { __yazdirSayisi: number }).__yazdirSayisi)).toBe(1);

    // 390px mobilde yatay taşma yok
    await page.setViewportSize({ width: 390, height: 844 });
    const tasma = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(tasma).toBeLessThanOrEqual(1);
  });
});
