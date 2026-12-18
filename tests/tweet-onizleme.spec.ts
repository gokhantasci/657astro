import { test, expect } from '@playwright/test';

const mediaRoot = 'https://pbs.twimg.com/media/657-test-fixture';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+XHNwAAAAASUVORK5CYII=', 'base64');

test('X önizleme orta boyut veya doğrudan CDN adresini yükler', async ({ page }) => {
  const hits: string[] = [];
  await page.route(mediaRoot + '**', route => {
    const url = new URL(route.request().url());
    const size = url.searchParams.get('name') || '';
    hits.push(size);
    return size === 'medium'
      ? route.fulfill({ status: 404, body: '' })
      : route.fulfill({ status: 200, contentType: 'image/png', body: png });
  });
  await page.goto('/kurum-haberleri/');
  const trigger = page.locator('[data-tweet-kart]').first();
  await trigger.evaluate(el => { (el as HTMLElement).dataset.tweetGorsel = 'https://pbs.twimg.com/media/657-test-fixture.jpg?name=orig'; });
  await trigger.hover();
  const image = page.locator('[data-th-gorsel]');
  await expect(image).toBeVisible();
  expect(await image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  expect(hits).toEqual(['medium', '']);
});

test('X bütün medya boyutları başarısızsa kırık resim kutusu göstermez', async ({ page }) => {
  let hits = 0;
  await page.route(mediaRoot + '**', route => { hits++; return route.fulfill({ status: 404, body: '' }); });
  await page.goto('/kurum-haberleri/');
  const trigger = page.locator('[data-tweet-kart]').first();
  await trigger.evaluate(el => { (el as HTMLElement).dataset.tweetGorsel = 'https://pbs.twimg.com/media/657-test-fixture.jpg?name=orig'; });
  await trigger.hover();
  await expect.poll(() => hits).toBe(3);
  const image = page.locator('[data-th-gorsel]');
  await expect(image).toBeHidden();
  await expect(image).not.toHaveAttribute('src', /.+/);
  await expect(page.locator('[data-th-metin]')).toContainText(/.+/);
});
