import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const URL = '/dosyalar/gys-657-prototip.html';
const SHOT_DIR = 'C:/Users/gokha/.gemini/antigravity/brain/473cb977-c0c2-4e2e-91fc-7b0e14124226/scratch/gys-screenshots';

async function checkNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const res = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  expect(res.scrollW).toBeLessThanOrEqual(res.innerW + 1);
}

test.describe('GYS 657 Mobil Öncelikli Tek Dosya HTML Prototipi', () => {
  test('JS kapalıyken bile anlamlı temel HTML içeriği görünür', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(URL);
    await expect(page.locator('#static-fallback h1')).toContainText('GYS 657');
    await expect(page.locator('#static-fallback')).toContainText('Adalet Bakanlığı 2025 PGM');
    await expect(page.getByText(/JavaScript/i)).toBeVisible();
    await context.close();
  });

  test('Mobil (390x844): İlk giriş, 5 sekme, Dersler/Madde çözme, Cevap kontrolü, Devam Et kalıcılığı, Ayarlar, Kitapçıklar ve İlerlemem', async ({ page }) => {
    fs.mkdirSync(SHOT_DIR, { recursive: true });
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (err) => errors.push(String(err)));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(URL);
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Adım 1: Kurum seçimi
    await expect(page.locator('main h1')).toHaveText('Kurumunu Seç');
    await checkNoHorizontalOverflow(page);
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-01-onboarding.png') });
    await page.getByRole('button', { name: /Adalet Bakanlığı/i }).click();

    // Adım 2: Sınav türü
    await expect(page.locator('main h1')).toHaveText('Sınav Türünü Seç');
    await page.getByRole('button', { name: /Görevde Yükselme/i }).click();

    // Adım 3: Unvan seçimi — Ek-1 / Ek-2 kullanıcıya gösterilmemeli
    await expect(page.locator('main h1')).toHaveText('Unvanını Seç');
    const titleListText = await page.locator('.choice-list').innerText();
    expect(titleListText).not.toMatch(/\bEk-[12]\b/);
    await expect(page.locator('.choice-list')).toContainText('Yazı İşleri Müdürü');
    await expect(page.locator('.choice-list')).toContainText('Şef');
    await page.getByRole('button', { name: /Yazı İşleri Müdürü/i }).click();

    // Adım 4: Seçimi hatırla + Tamamla
    await expect(page.locator('main h1')).toHaveText('Hazırsın');
    const rememberChk = page.locator('#onb-remember-chk');
    await expect(rememberChk).toBeChecked();
    await page.locator('#onb-finish-btn').click();

    // Ana Sayfa render ve sayfa yenilemede onboarding atlama
    await expect(page.locator('#start-heading')).toContainText('Yazı İşleri Müdürü');
    await expect(page.locator('#platform-stats-heading')).toBeVisible();
    await expect(page.locator('main')).toContainText('Demo');
    await checkNoHorizontalOverflow(page);

    await page.reload();
    await expect(page.locator('#start-heading')).toContainText('Yazı İşleri Müdürü');
    await expect(page.locator('#bottom-nav')).toBeVisible();

    // Ayarlar çekmecesi (<dialog>) aç, şık=2 ve soru sayısı=10 yap
    await page.locator('#open-settings-btn').click();
    const settingsDlg = page.locator('#settings-dialog');
    await expect(settingsDlg).toBeVisible();
    await page.locator('#set-count').selectOption('10');
    await page.locator('#set-optcount').selectOption('2');
    await page.locator('#settings-save-btn').click();
    await expect(settingsDlg).toBeHidden();

    // Dersler sekmesi: Genel Konular / Mevzuat Konuları, Arama, Tümünü Aç, Belirli Madde Çöz
    await page.locator('#bottom-nav').getByRole('button', { name: 'Dersler' }).click();
    await expect(page.locator('main h1')).toHaveText('Dersler ve Müfredat');
    await expect(page.locator('.group-title', { hasText: 'Genel Konular' })).toBeVisible();
    await expect(page.locator('.group-title', { hasText: 'Mevzuat Konuları' })).toBeVisible();
    await checkNoHorizontalOverflow(page);
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-02-dersler.png') });

    await page.locator('#course-search-input').fill('657 sayılı Devlet Memurları Kanunu');
    await page.locator('[data-cgroup="mevzuat"]').click();
    await expect(page.locator('.group-title', { hasText: 'Genel Konular' })).toHaveCount(0);
    await expect(page.locator('.tree details[open]').first()).toBeVisible();
    await page.getByRole('button', { name: 'Bu maddeden çöz' }).first().click();

    // Soru çözme ekranı: 2 şık uygulanmış olmalı, cevap seç + kontrol et + kaydet + bildir + çık
    await expect(page.locator('.q-card')).toBeVisible();
    await expect(page.locator('.options .opt')).toHaveCount(2);
    await checkNoHorizontalOverflow(page);
    await page.locator('.options .opt').first().click();
    await page.locator('#quiz-check-btn').click();
    await expect(page.locator('.explain')).toBeVisible();
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-03-quiz-checked.png') });

    // Kaydet + Rapor modalı
    await page.locator('#quiz-save-btn').click();
    await expect(page.locator('#quiz-save-btn')).toHaveText('Kaydedildi');
    await page.locator('#quiz-report-btn').click();
    await expect(page.locator('#report-dialog')).toBeVisible();
    await page.locator('#report-note').fill('Test bildirimi açıklaması en az on karakter.');
    await page.locator('#report-form button[type="submit"]').click();
    await expect(page.locator('#report-dialog')).toBeHidden();

    // Sonraki soruya geçmeden ya da geçip yarıda çıkış -> Devam Et testi
    await page.locator('#quiz-exit-btn').click();
    await expect(page.locator('#resume-heading')).toBeVisible();
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-04-home-resume.png') });

    // Sayfa yenileme sonrası Kaldığım yerden devam et korunuyor mu?
    await page.reload();
    await expect(page.locator('#resume-heading')).toBeVisible();
    await expect(page.locator('.resume-meta')).toContainText('1 /');
    await page.getByRole('button', { name: 'Kaldığım yerden devam et' }).click();
    await expect(page.locator('.explain')).toBeVisible();

    // Testi bitir -> Sonuç ekranı
    await page.locator('#quiz-end-early-btn').click();
    await expect(page.locator('main')).toContainText('Test Tamamlandı');
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-05a-result.png') });

    // Ana Sayfaya dön -> Testler sekmesi & 8 mod + 2. yarım çalışma oluşturma
    await page.locator('main [data-nav="home"]').click();
    await page.locator('#bottom-nav [data-nav="tests"]').click();
    await expect(page.locator('main h1')).toHaveText('Test Modları');
    await expect(page.locator('.mode-card')).toHaveCount(8);
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-05-tests.png') });

    // 60 saniye yarışı başlat ve ilk soruda çık -> yarım çalışma
    await page.locator('[data-mode="race60"]').click();
    await expect(page.locator('#quiz-timer-val')).toBeVisible();
    await page.locator('#quiz-exit-btn').click();

    // Kitapçıklar sekmesi -> filtre + kitapçık aç -> 2. yarım çalışma -> Devam Eden Çalışmalarım
    await page.locator('#bottom-nav').getByRole('button', { name: 'Kitapçıklar' }).click();
    await expect(page.locator('main h1')).toHaveText('Kitapçıklar');
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-07-booklets.png') });
    await page.locator('[data-open-resource="deadlines"]').click();
    await expect(page.locator('#resource-dialog')).toBeVisible();
    await page.locator('#resource-close-btn').click();
    await page.locator('[data-open-booklet]').first().click();
    await expect(page.locator('.q-card')).toBeVisible();
    await page.locator('#quiz-exit-btn').click();

    await expect(page.locator('#ongoing-heading')).toHaveText('Devam Eden Çalışmalarım');

    // İlerlemem sekmesi -> kişisel istatistikler
    await page.locator('#bottom-nav').getByRole('button', { name: 'İlerlemem' }).click();
    await expect(page.locator('main h1')).toHaveText('Kişisel İlerlemem');
    await expect(page.locator('main')).toContainText('Tamamlanan Testler');
    await checkNoHorizontalOverflow(page);
    await page.screenshot({ path: path.join(SHOT_DIR, 'mob-06-progress.png') });

    // 375x667 iPhone SE kontrolü
    await page.setViewportSize({ width: 375, height: 667 });
    await page.locator('#bottom-nav').getByRole('button', { name: 'Ana Sayfa' }).click();
    await checkNoHorizontalOverflow(page);

    expect(errors).toEqual([]);
  });

  test('Masaüstü (1440x900): Sidebar navigasyonu, temiz hiyerarşi ve sıfır taşma', async ({ page }) => {
    fs.mkdirSync(SHOT_DIR, { recursive: true });
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (err) => errors.push(String(err)));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await page.evaluate(() => {
      localStorage.setItem(
        'gys657_state_v1',
        JSON.stringify({
          version: 1,
          userId: 'test-user',
          prefs: { institutionId: 'adalet-bakanligi', examTypeId: 'adalet-pgm-gys', titleId: 'yazi-isleri-muduru', remembered: true, theme: 'light' },
          settings: { questionCount: 20, durationMin: 0, optionCount: 5, difficulty: '', order: 'shuffle', instantCheck: false },
          sessions: [],
          activeSessionId: null,
          savedIds: {},
          questionStats: {},
          dailyStats: {},
          reports: [],
        })
      );
    });
    await page.reload();

    await expect(page.locator('#sidebar-nav')).toBeVisible();
    await expect(page.locator('#bottom-nav')).toBeHidden();
    await checkNoHorizontalOverflow(page);
    await page.screenshot({ path: path.join(SHOT_DIR, 'desk-01-home.png') });

    // Dersler + Soru başlat + 5 şık + Sağ çekmece açık ekran görüntüsü
    await page.locator('#open-settings-btn').click();
    await expect(page.locator('#settings-dialog')).toBeVisible();
    await page.screenshot({ path: path.join(SHOT_DIR, 'desk-02-settings-drawer.png') });
    await page.locator('#settings-close-btn').click();

    await page.locator('#sidebar-nav').getByRole('button', { name: 'Dersler' }).click();
    await expect(page.locator('main h1')).toHaveText('Dersler ve Müfredat');
    await checkNoHorizontalOverflow(page);

    await page.locator('#sidebar-nav').getByRole('button', { name: 'Ana Sayfa' }).click();
    await page.locator('#home-quick-start').click();
    await expect(page.locator('.options .opt')).toHaveCount(5);
    await checkNoHorizontalOverflow(page);
    await page.screenshot({ path: path.join(SHOT_DIR, 'desk-03-quiz.png') });

    expect(errors).toEqual([]);
  });
});
