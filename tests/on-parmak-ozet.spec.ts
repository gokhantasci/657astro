import { expect, test } from '@playwright/test';

test.beforeEach(async ({page})=>{
  await page.route('**/_657-servis/api/**',route=>route.fulfill({json:{}}));
});

test('özet dönem, klavye ve ölçü değişince yeniden hazırlanır',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.addInitScript(()=>{
    const kayitlar=[0,10,20].map((n,i)=>({
      tarih:new Date(Date.now()-i*5*86400000).toISOString(), metin:'Gizli', grup:'Örnek',
      sure:60, dogru:n, hatali:1, atlanan:0, net:n, dks:n, dogruluk:90, basarili:false, tur:'sinav',klavye:'q',
    }));
    localStorage.setItem('657:onparmak:gecmis',JSON.stringify(kayitlar));
    Object.defineProperty(navigator,'canShare',{value:()=>false});
  });
  await page.goto('/on-parmak-app/gecmis/');
  await expect(page.locator('[data-recap-kart]')).toBeInViewport();
  await expect(page.locator('[data-recap-indir]')).toBeEnabled();
  const bilgi=page.locator('[data-recap-bilgi]');
  await expect(bilgi).toContainText('En az 1, ortalama 11, en fazla 21');
  await expect(bilgi).not.toContainText('Gizli');
  await page.locator('[data-recap-donem]').selectOption('7');
  await page.locator('[data-recap-olcu]').selectOption('net');
  await expect(bilgi).toContainText('En az 0, ortalama 5, en fazla 10');
  const download=page.waitForEvent('download');
  await page.locator('[data-recap-indir]').click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
  await expect(page.locator('[data-recap-paylas]')).toBeHidden();
  await page.locator('[data-g-kb="e"]').click();
  await expect(page.locator('[data-recap-kart]')).toBeHidden();
  await expect(page.locator('[data-recap-indir]')).toBeDisabled();
});

test('eski tarihler, ders ayrımı ve sistem paylaşımı',async({page})=>{
  await page.addInitScript(()=>{
    const kayit={tarih:'14.12.2025 15:25',grup:'Deneme',metin:'Özel',sure:60,dogru:45,hatali:5,atlanan:0,net:40,dks:45,dogruluk:90,basarili:true,klavye:'f'};
    localStorage.setItem('657:onparmak:tercihler:v1',JSON.stringify({klavye:'e'}));
    localStorage.setItem('657:onparmak:gecmis',JSON.stringify([{...kayit,tur:'ders'},kayit,{...kayit,tur:'oyun'}]));
    Object.defineProperty(navigator,'canShare',{value:()=>true});
    Object.defineProperty(navigator,'share',{value:async({files}:ShareData)=>{
      const resim=await createImageBitmap(files![0]);
      document.documentElement.dataset.paylasim=[files!.length,files![0].type,resim.width,resim.height].join('/');
    }});
  });
  await page.goto('/on-parmak-app/gecmis/#ozet');
  await page.locator('[data-g-kb="all"]').click();
  await expect(page.locator('[data-recap-bilgi]')).toContainText('1 çalışmada toplam 50 kelime');
  await page.locator('[data-recap-paylas]').click();
  await expect(page.locator('html')).toHaveAttribute('data-paylasim','1/image/png/1080/1350');
  await expect(page.locator('[data-recap-kart]')).toHaveAccessibleName(/Klavye tercihim E klavye/);
  await page.locator('[data-recap-bicim]').selectOption('hikaye');
  await page.locator('[data-recap-paylas]').click();
  await expect(page.locator('html')).toHaveAttribute('data-paylasim','1/image/png/1080/1920');
});

test('yan rehber çalışma alanına taşmaz, tercih hatırlanır, dar ekranda gizlenir',async({page})=>{
  await page.setViewportSize({width:1920,height:1080});
  await page.goto('/on-parmak-app/sinav/?id=hsk-2027-1&sure=180&mod=imlali&klavye=q');
  const sahne=page.locator('[data-op-sahne]');
  await sahne.evaluate(el=>el.scrollIntoView());
  const eller=page.locator('[data-op-el]:visible');
  const btn=page.locator('[data-op-eller]');
  await expect(btn).toHaveAttribute('aria-pressed','false');
  await expect(eller).toHaveCount(0);
  await btn.click();
  await expect(eller).toHaveCount(2);
  await expect(page.locator('[data-parmak="2"] .el-tus')).toHaveText('S');
  const sol=(await eller.first().boundingBox())!;
  expect(sol.x+sol.width).toBeLessThan((await sahne.boundingBox())!.x);
  await btn.click();
  await expect(eller).toHaveCount(0);
  await page.reload();
  await sahne.evaluate(el=>el.scrollIntoView());
  await expect(btn).toHaveAttribute('aria-pressed','false');
  await btn.click();
  await expect(eller).toHaveCount(2);
  await page.setViewportSize({width:1366,height:800});
  await expect(btn).toBeHidden();
  await expect(eller).toHaveCount(0);
});
