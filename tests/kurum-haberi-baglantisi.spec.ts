import { expect, test } from '@playwright/test';

const yazi = '/uyap-kurum-portal-kesif-ve-on-inceleme-tarihleri/';
const duyuru = 'https://uyap.gov.tr/kesif-ve-on-inceleme-tarihleri-artik-uyap-kurum-portal-da';
const baslik = 'UYAP Kurum Portal’da keşif ve ön inceleme tarihleri artık sorgulanabiliyor';

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test(`Kurum Haberleri ana liste ve arama aynı 657 haberini açar (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/kurum-haberleri/');
    const liste = page.locator('[data-haber-liste]');
    await expect(liste.locator(`a[href="${yazi}"]`)).toHaveCount(1);
    await expect(liste.getByRole('link', { name: baslik })).toHaveAttribute('href', yazi);
    const kurum = liste.locator('a[href^="https://"]').first();
    await expect(kurum).toHaveAttribute('target', '_blank');
    await page.getByRole('searchbox').fill('UYAP Kurum Portal keşif');
    const sonuc = page.locator('[data-haber-sonuc]').getByRole('link', { name: baslik });
    await expect(sonuc).toHaveAttribute('href', yazi);
    await expect(sonuc).not.toHaveAttribute('target', '_blank');
    await sonuc.click();
    await expect(page).toHaveURL(yazi);
    await expect(page.getByRole('heading', { name: baslik, level: 1 })).toBeVisible();
    await expect(page.locator(`article a[href="${duyuru}"]`).first()).toBeVisible();
  });
}
