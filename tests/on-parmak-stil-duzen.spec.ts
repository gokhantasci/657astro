import { expect, test } from '@playwright/test';

// Sekiz yazma stili, üç klavye düzeninde de aynı doğru yazıyı aynı puanla kaydetmeli.
const STILLER = ['klasik', 'akis', 'satirici', 'tek-kelime', 'kayan-satir', 'rehberli', 'kor', 'zen'];
for (const klavye of ['f', 'q', 'e']) {
  test(`sekiz stil ${klavye.toUpperCase()} klavyede ölçümü aynı tutar`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/_657-servis/api/**', (r) => r.fulfill({ json: { donemler: {}, aktif: 1, siralar: {} } }));
    const hatalar: string[] = [];
    page.on('pageerror', (e) => hatalar.push(e.message));
    for (const stil of STILLER) {
      await page.goto(`/on-parmak-app/sinav/?id=cte-2026-3&sure=180&mod=imlasiz&klavye=${klavye}&ekran=${stil}&oturum=calisma&plan=1&baslat=1`);
      const hedef = page.locator('[data-op-hedef]');
      if (stil !== 'zen') await expect(hedef).not.toBeEmpty(); // Zen serbest yazımdır, hedef metin göstermez.
      const kelimeler = await page.evaluate(async () => {
        const p = await (await fetch('/veri/klavye-metinleri.json')).json();
        const g = p.gruplar.find((x: { id: string }) => x.id === 'cte-2026');
        return p.metinler[g.ogeler[2].t].toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşüâîû0-9]+/g, ' ').trim().split(' ').slice(0, 6);
      });
      await page.locator('[data-op-giris]').focus();
      await page.keyboard.type(`${kelimeler.join(' ')} `);
      await page.locator('[data-op-bitir]').click();
      await expect(page.locator('[data-op-sonuc]'), stil).toBeVisible();
      const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]')[0]);
      expect({ stil: kayit.stil, klavye: kayit.klavye, dogru: kayit.dogru, hatali: kayit.hatali }).toEqual({ stil, klavye, dogru: 6, hatali: 0 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), stil).toBeLessThanOrEqual(0);
    }
    expect(hatalar).toEqual([]);
  });
}
