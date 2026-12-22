import {test, expect} from '@playwright/test';

for (const width of [1440, 390]) {
  test('Piyasa şeridi sürüklenip bırakılınca kaldığı yerden akar ' + width, async ({page}) => {
    await page.setViewportSize({width,height:850});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto('/', {waitUntil:'load'});
    const bant = page.locator('[data-cs-borsa-pencere]');
    const sol = () => bant.evaluate(el => el.scrollLeft);
    const box = (await bant.boundingBox())!;
    const x = box.x + box.width * 0.75, y = box.y + box.height / 2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x-110,y,{steps:5});
    await expect.poll(sol).toBe(110);
    await page.mouse.move(x-70,y);
    await expect.poll(sol).toBe(70);
    await page.mouse.up();
    await expect.poll(sol,{timeout:2500}).toBeGreaterThan(80);
    await page.mouse.down();
    const ara = await sol();
    await page.waitForTimeout(350);
    expect(await sol()).toBe(ara);
    await page.mouse.move(box.x-20,y+35,{steps:4});
    await page.mouse.up();
    await expect(bant).not.toHaveAttribute('data-surukle','');
    const son = await sol();
    await expect.poll(sol,{timeout:2500}).not.toBe(son);
  });
}

test('Azaltılmış hareket açıkken elle kaydırılır, otomatik hareket etmez', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const bant=page.locator('[data-cs-borsa-pencere]');
  const box=(await bant.boundingBox())!;
  await page.mouse.move(box.x+150,box.y+10);
  await page.mouse.down();
  await page.mouse.move(box.x+50,box.y+10);
  await page.mouse.up();
  await page.waitForTimeout(950);
  expect(await bant.evaluate(el=>el.scrollLeft)).toBe(100);
});

test('Akaryakıt bağlantısı sürükleyince açılmaz, tıklayınca çalışır', async ({page}) => {
  await page.goto('/');
  const bant = page.locator('[data-cs-borsa-pencere]');
  const link = bant.locator('[data-cs-yakit]');
  await link.evaluate(el => {
    el.addEventListener('click', e => {
      el.dataset.sonuc = e.defaultPrevented ? 'engellendi' : 'acilir';
      e.preventDefault();
    });
  });
  await bant.evaluate(el => { el.scrollLeft = el.scrollWidth; });
  const box = (await link.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+45,y,{steps:4});
  await page.mouse.up();
  await expect(link).toHaveAttribute('data-sonuc','engellendi');
  await page.mouse.click(x+45,y);
  await expect(link).toHaveAttribute('data-sonuc','acilir');
});
