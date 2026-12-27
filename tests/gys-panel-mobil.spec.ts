import { test, expect } from '@playwright/test';

test('Eski kayıtlı adayda hazırlık kartları tam genişlikte ve başlık okunaklı kalır', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.addInitScript(() => {
    const path = 'tumu/osym-hukuk-meslek/uzlastirmaci-sinavi';
    localStorage.setItem('657:gys:v2', JSON.stringify({
      surum: 2, sinavlar: { [path]: {cozum: 10, dogru: 5} },
    }));
  });
  await page.goto('/gys-app/#/panel/uzlastirmaci-sinavi');
  await expect(page.locator('.desk .previousEntry')).toBeVisible({timeout: 30000});
  await page.evaluate(() => document.fonts.ready.then(() => true));
  for (const width of [320, 360, 375, 390, 430, 760]) {
    await page.setViewportSize({width, height: 844});
    const issues = await page.locator('.desk').evaluate(desk => {
      const errors: string[] = [];
      const cards = desk.querySelectorAll<HTMLElement>(':scope > aside > section, :scope > .subjects');
      for (const card of cards) {
        if (Math.abs(card.offsetWidth - desk.clientWidth) > 2 || card.scrollWidth > card.clientWidth + 1)
          errors.push(card.querySelector('h2')?.innerText || 'Kart');
      }
      for (const el of document.querySelectorAll('.cap h1, .facts b, .desk h2')) {
        const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (nodes.nextNode()) {
          const text = nodes.currentNode;
          for (const word of (text.textContent || '').matchAll(/[\p{L}\p{N}]+/gu)) {
            const range = document.createRange();
            range.setStart(text, word.index!);
            range.setEnd(text, word.index! + word[0].length);
            if (range.getClientRects().length > 1) errors.push(word[0]);
          }
        }
      }
      return errors;
    });
    expect(issues, width + ' px').toEqual([]);
  }
});
