import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const assets = new URL('../public/instagram-657/', import.meta.url);
const types: Record<string, string> = {
  'davet-v4.js': 'text/javascript; charset=utf-8',
  'davet-v3.css': 'text/css; charset=utf-8',
  'qr.png': 'image/png',
  'youtube.png': 'image/png',
  'x.png': 'image/png',
};

test('haftalık ayrı davetler kapanınca footer ve sayfa akışı temiz kalır', async ({ page, context }) => {
  await context.route(/https:\/\/([a-z]+\.)?657\.com\.tr\//, async route => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1)!;
    if (types[name]) {
      await route.fulfill({ contentType: types[name], body: await readFile(new URL(name, assets)) });
    } else {
      await route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html data-theme="dark"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body><div hidden><section aria-modal="true"></section></div><footer>Altbilgi</footer><script defer src="/instagram-657/davet-v4.js"></script></body></html>',
      });
    }
  });
  await page.clock.install();
  const hosts = ['657.com.tr', 'gys.657.com.tr', 'onparmak.657.com.tr', 'dikte.657.com.tr', 'barkod.657.com.tr'];
  const card = page.locator('[data-instagram657]');
  for (const [index, host] of hosts.entries()) {
    await page.setViewportSize({ width: index % 2 ? 1440 : 320, height: 820 });
    await page.goto('https://' + host + '/');
    await page.clock.runFor(4500);
    if (index < 3) {
      await expect(card).toHaveCount(1);
      await expect(card).toHaveCSS('position', 'fixed');
      await expect(card.locator('h2')).toContainText(['Instagram', 'YouTube', 'X ·'][index]);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      if (index === 0) await card.getByRole('button', { name: 'QR kartını kapat' }).click();
      else await page.keyboard.press('Escape');
      await expect(card).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    }
    await expect(card).toHaveCount(0);
    await expect(page.locator('.social657-shortcuts')).toHaveCount(0);
  }
});

