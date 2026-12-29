import { test, expect } from '@playwright/test';

test.beforeEach(async ({page}) => {
  await page.route('**/_657-servis/api/**', route => route.fulfill({json:{}}));
  await page.route('http://127.0.0.1:3025/**', route => route.abort());
});
test('yerel davet kodu korunur', async ({page}) => {
  await page.goto('/duello/?code=ABCDEF');
  await expect(page.locator('#duJoinCode')).toHaveValue('ABCDEF');
});
test('egzersiz seçimi doğrudan yazma alanını açar', async ({page}) => {
  await page.goto('/on-parmak-app/egzersizler/');
  await page.locator('[data-ex-base*="yontem=hece"]').click();
  await expect(page.locator('[data-op-egzersiz-adi]')).toHaveText('Hece & Ritim');
  await expect(page.locator('[data-op-egzersiz]')).toBeInViewport();
  await expect(page.locator('[data-op-giris]')).toBeFocused();
  await page.locator('[data-op-egzersiz] a').click();
  await page.locator('[data-ex-base*="turkce-harfler"]').click();
  await expect(page).toHaveURL(/egzersiz=1/);
  await expect(page.locator('[data-op-egzersiz-adi]')).toHaveText('Türkçe Harf Geçişleri');
  await expect(page.locator('[data-op-hedef]')).toContainText('ılık');
  await expect(page.locator('[data-op-giris]')).toBeFocused();
});
test('ilk çalışmadan önce boş bir kart gösterilmez', async ({page}) => {
  await page.goto('/on-parmak-app/gecmis/');
  await expect(page.locator('[data-recap-basla]')).toBeVisible();
  await expect(page.locator('[data-recap-kart]')).toBeHidden();
});
test('koyu tema yalnız ekranda geçerli', async ({page}) => {
  await page.goto('/on-parmak-app/metin-yazdir/');
  await page.evaluate(()=>document.documentElement.setAttribute('data-theme','dark'));
  const kagit=page.locator('.my-kagit').first();
  await expect(kagit).not.toHaveCSS('background-color','rgb(255, 255, 255)');
  await page.emulateMedia({media:'print'});
  await expect(kagit).toHaveCSS('background-color','rgb(255, 255, 255)');
});
for (const tam of ['0','1']) test('geri sayım tüm pencereyi kaplar, tam ekran '+tam, async ({page}) => {
  await page.setViewportSize({width:1357,height:1276});
  await page.goto('/on-parmak-app/sinav/?grup=hsk-2027&metin=1');
  await expect(page.locator('[data-op-hizli-mod]')).toHaveValue('imlali');
  await page.locator('[data-op-giris]').click();
  await page.locator('[name=opModalMod][value=sinav]').check();
  await page.locator('[data-op-sinav-tamekran-sec]').selectOption(tam);
  await page.locator('[data-op-modal-sinav-btn]').click();
  const perde=page.locator('[data-op-perde]');
  await expect(perde).toBeVisible();
  if(tam==='1') await expect(page.locator('[data-op-sahne]:is(:fullscreen,.is-tamekran)')).toBeVisible();
  expect(await page.evaluate(()=>[2,innerHeight/2,innerHeight-3].every(y=>!!document.elementFromPoint(innerWidth/2,y)?.closest('[data-op-perde]')))).toBe(true);
  await expect(perde).toBeHidden({timeout:7500});
  await expect(page.locator('[data-op-giris]')).toBeFocused();
});
