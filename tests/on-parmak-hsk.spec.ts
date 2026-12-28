import { expect, test } from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('657:onparmak:tercihler:v1',JSON.stringify({sure:60,imla:'imlasiz',klavye:'q'})));
  await page.route('**/_657-servis/api/**',route=>{
    const metinId=new URL(route.request().url()).searchParams.get('metinId');
    const secili = {metinId,toplam:metinId==='hsk-2027:1'?3:0,ortalamaNet:105.5,bugun:0,buHafta:0,buAy:0,buYil:0};
    return route.fulfill({json:metinId?{secili}:{}});
  });
});
test('HSK için süre ve imla, arşiv sayısı ve sunucu ortalaması',async({page})=>{
  await page.goto('/on-parmak-app/sinav/?grup=hsk-2027&metin=1');
  await expect(page.locator('[data-op-tekrar]')).toHaveText('4 sınavda kullanıldı');
  await expect(page.locator('[data-op-ortalama]')).toContainText('105,5 net');
  await expect(page.locator('[data-op-ilanlar]')).toContainText('CTE 2019 (24. metin)');
  await expect(page.locator('[data-op-hizli-sure]')).toHaveValue('180');
  await expect(page.locator('[data-op-hizli-mod]')).toHaveValue('imlali');
  await expect(page.locator('[data-op-bilgi]')).toContainText('3 dk');
  await page.locator('[data-op-hizli-sure]').selectOption('60');
  await expect(page.locator('[data-op-hizli-sure]')).toHaveValue('60');
  await page.locator('#op-grup').selectOption('hsk-2022');
  await expect(page.locator('[data-op-hizli-sure]')).toHaveValue('180');
  await expect(page.locator('[data-op-ortalama]')).toHaveText('Henüz sonuç yok');
});

test('Ana sayfada sınav öncesi ve sonrası, hız testinde HSK ayarı',async({page})=>{
  await page.clock.setFixedTime(new Date('2027-01-08T09:00:00+03:00'));
  await page.goto('/on-parmak-app/');
  await expect(page.locator('[data-sinav-kalan]')).toHaveText('Sınava 1 gün 1 saat kaldı');
  await page.locator('[data-ana-grup]').selectOption('hsk-2027');
  await expect(page.locator('[data-ana-sure]')).toHaveValue('180');
  await expect(page.locator('[data-ana-mod]')).toHaveValue('imlali');
  await page.clock.setFixedTime(new Date('2027-01-09T10:00:00+03:00'));
  await page.reload();
  await expect(page.locator('[data-sinav-kalan]')).toBeHidden();
  await page.goto('/on-parmak-app/hiz-testi/?grup=hsk-2027&metin=1');
  await expect(page.locator('#htDur')).toHaveValue('180');
  await expect(page.locator('#htImla')).toHaveValue('imlali');
});

test('el tercihi ders, oyun ve hız testinde ortak',async({page})=>{
  await page.setViewportSize({width:1920,height:1080});
  await page.goto('/on-parmak-app/dersler/');
  const btn=page.locator('[data-op-eller]');
  await expect(btn).toHaveAttribute('aria-pressed','false');
  await btn.click();
  await expect(page.locator('[data-op-el]:visible')).toHaveCount(2);
  await page.goto('/on-parmak-app/oyunlar/');
  await expect(btn).toHaveAttribute('aria-pressed','true');
  await btn.click();
  await page.goto('/on-parmak-app/hiz-testi/?grup=hsk-2027&metin=1');
  await page.locator('[data-ht-start]').click();
  await expect(btn).toBeVisible();
  await expect(btn).toHaveAttribute('aria-pressed','false');
  await btn.click();
  await expect(page.locator('[data-parmak="2"] .el-tus')).toHaveText('S');
});
