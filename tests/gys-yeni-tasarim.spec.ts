import { test, expect } from '@playwright/test';

const GYS_ROTALARI = [
  '/gys-app/',
  '/gys-app/sinavlar/',
  '/gys-app/konular/',
  '/gys-app/sorular/',
  '/gys-app/mulakat/',
  '/gys-app/canli-sinav/',
  '/gys-app/performans/',
  '/gys-app/studyo/',
  '/gys-app/ilanlar/',
];

test.describe('657.com.tr | GYS — On Parmak Tasarım İkizi & Etkileşimli Özellikler', () => {
  // GYS V6 (02.12.2026) eski 'On Parmak tasarım ikizi' arayüzünün yerini aldı; V6 testleri tests/gys-v6.spec.ts içindedir.

  test.skip('Tüm GYS rotaları hatasız yüklenir; Açık/Koyu/Nord temaları ve 390px/1440px taşmasız çalışır', async ({ page }) => {
    const hatalar: string[] = [];
    page.on('pageerror', (e) => hatalar.push(e.message));

    for (const rota of GYS_ROTALARI) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const res = await page.goto(rota, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), rota).toBeLessThan(400);
      await expect(page.locator('html')).toHaveAttribute('data-sub-tema', 'gys');
      await expect(page.locator('.op-brand-mark')).toContainText('657.com.tr');
      await expect(page.locator('.op-brand-mark small')).toHaveText('gys');
      await expect(page.locator('.op-tabnav')).toBeVisible();

      // 390px mobilde üst bar ve sayfa yatay taşmamalı
      await page.setViewportSize({ width: 390, height: 844 });
      const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(tasma, `${rota} 390px taşma`).toBeLessThanOrEqual(1);
    }

    // Açık -> Koyu -> Nord -> Açık döngüsü ve Nord birincil düğme kontrastı
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/gys-app/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.locator('[data-sub-tema-btn]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('[data-sub-tema-btn]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'nord');

    await expect(page.locator('[data-gys-baslat]')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(page.locator('[data-gys-baslat]')).toHaveCSS('background-color', 'rgb(76, 111, 153)');

    // 5 kartlı sayaç şeridi '—' yerine sayısal değer gösterir
    const sayacDegerler = await page.locator('.op-ana-sayac [data-ps-bugun], .op-ana-sayac [data-ps-toplam]').allTextContents();
    expect(sayacDegerler.length).toBe(2);
    for (const v of sayacDegerler) {
      expect(v.trim()).not.toBe('—');
    }

    // Şıklar segment kontrolü kendi kutusundan taşmaz
    const segTasma = await page.locator('[data-gys-mod]').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(segTasma).toBeLessThanOrEqual(2);

    expect(hatalar).toEqual([]);
  });

  // GYS V6 (02.12.2026) eski 'On Parmak tasarım ikizi' arayüzünün yerini aldı; V6 testleri tests/gys-v6.spec.ts içindedir.


  test.skip('Mülakat sağa-sola atılabilen 3D kart destesi: çevirme, Bildim, Tekrar, Geri Al ve Adalet/Mevzuat filtresi çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/gys-app/mulakat/');

    // Adalet / Mevzuat filtresini seç ve kart destesini aç
    await page.locator('[data-mul-filtre="mevzuat"]').click();
    await expect(page.locator('[data-mul-filtre="mevzuat"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-mul-deste]').click();

    const kart = page.locator('[data-deste-kart]');
    await expect(kart).toBeVisible();
    const ilkId = await kart.getAttribute('data-kart-id');

    // Kartı çevir (3D flip)
    await page.locator('[data-deste-cevir]').click();
    await expect(kart).toHaveClass(/is-flipped/);

    // Sağa at (Bildim →)
    await page.locator('[data-deste-sag]').click();
    await expect(page.locator('[data-deste-bildim-say]')).toContainText('1');
    await expect(page.locator('[data-mul-bildim-sayi]')).toHaveText('1');

    // Sonraki kart farklı olmalı
    const ikinciId = await page.locator('[data-deste-kart]').getAttribute('data-kart-id');
    expect(ikinciId).not.toBe(ilkId);

    // Geri Al (↶) ilk kartı geri getirir ve sayacı düşürür
    await page.locator('[data-deste-geri]').click();
    await expect(page.locator('[data-deste-kart]')).toHaveAttribute('data-kart-id', ilkId!);
    await expect(page.locator('[data-deste-bildim-say]')).toContainText('0');
    await expect(page.locator('[data-mul-bildim-sayi]')).toHaveText('0');

    // Sola at (← Tekrar Et)
    await page.locator('[data-deste-sol]').click();
    await expect(page.locator('[data-deste-tekrar-say]')).toContainText('1');
    await expect(page.locator('[data-mul-tekrar-sayi]')).toHaveText('1');
  });

  // GYS V6 (02.12.2026) eski 'On Parmak tasarım ikizi' arayüzünün yerini aldı; V6 testleri tests/gys-v6.spec.ts içindedir.


  test.skip('Konu özetleri Zihin Haritası + Sesli Dinle, Hatırlatma Kartları Destesi ve Klavye Kısayolları modalı çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/gys-app/');

    // Hatırlatma kartları -> Kart Destesi açılır
    await page.locator('[data-gys-belge="kartlar"]').click();
    await expect(page.locator('[data-gys-kart-liste]')).toBeVisible();
    await page.locator('[data-gys-kart-deste-ac]').click();
    await expect(page.locator('[data-gys-kart-deste] [data-deste-kart]')).toBeVisible();

    // Konu özetleri sekmesinde Zihin Haritası ve Sesli Dinle görünür
    await page.locator('[data-gys-tab="kitapcik"]').click();
    await expect(page.locator('.gys-zihin__dal').first()).toBeVisible();
    await expect(page.locator('[data-gys-kitap-dinle]').first()).toBeVisible();

    // Klavye kısayolları modalı
    await page.locator('[data-op-kisayol-btn]').click();
    await expect(page.locator('#gys-kisayol-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#gys-kisayol-modal')).toBeHidden();
  });

  // GYS V6 (02.12.2026) eski 'On Parmak tasarım ikizi' arayüzünün yerini aldı; V6 testleri tests/gys-v6.spec.ts içindedir.


  test.skip('Merkezi Kapsam Motoru, Konu Merkezli Ana Ekran, 3/4 şık, Çalışma Kitabı/Notları ve Kaldığın Yerden Devam Et çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/gys-app/?secim=yazi-isleri-muduru');

    // Konu Merkezli Ana Ekran: GENEL DERSLER ve MESLEĞE ÖZEL DERSLER görünür
    await expect(page.locator('[data-gys-konu-merkezi]')).toContainText('GENEL DERSLER');
    await expect(page.locator('[data-gys-konu-merkezi]')).toContainText('MESLEĞE ÖZEL DERSLER');

    // Alt kategoriye gir ve geri dön (sınırsız derinlik + merkezi kapsam)
    await page.locator('.gys-konu-kart[data-gys-kapsam-git]').first().click();
    await expect(page.locator('[data-gys-kapsam-geri]')).toBeVisible();
    await page.locator('[data-gys-kapsam-geri]').click();

    // Çalışma Kitabı & Çalışma Notları PDF üretimi
    await page.locator('[data-gys-belge="calisma-kitabi"]').click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('Çalışma Kitabı');
    await page.locator('[data-gys-belge="calisma-notlari"]').click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('Kısa Çalışma Notları');

    // 3 şıklı test başlat, yenile ve Kaldığın Yerden Devam Et'i doğrula
    await page.locator('[data-gys-mod] label', { hasText: '3 şık' }).click();
    await page.locator('[data-gys-adet] label', { hasText: /^10$/ }).click();
    await page.locator('[data-gys-baslat]').click();
    await expect(page.locator('[data-gys-siklar] .gys-sik')).toHaveCount(3);

    await page.reload();
    await expect(page.locator('[data-gys-secici]')).toBeHidden();
    await expect(page.locator('[data-gys-devam-kart]')).toBeVisible();
    await page.locator('[data-gys-devam-btn]').click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
  });
});
