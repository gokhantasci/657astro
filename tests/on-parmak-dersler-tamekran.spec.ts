import { test, expect } from '@playwright/test';

const url = '/on-parmak-app/dersler/';

for (const viewport of [
  { width: 2560, height: 1440 },
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
]) {
  test(`Dersler tam ekran yerleşim, klavye ve odak (${viewport.width}x${viewport.height})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    if (viewport.width === 390) {
      await page.addInitScript(() => {
        Object.defineProperty(Element.prototype, 'requestFullscreen', {
          configurable: true,
          value: async () => {
            throw new Error('fallback');
          },
        });
      });
    }
    await page.goto(url);
    const sahne = page.locator('[data-d-sahne]');
    const btn = page.locator('[data-d-tamekran]');
    const giris = page.locator('[data-d-giris]');
    const kbToggle = page.locator('[data-d-kb-toggle]');
    const kb = page.locator('[data-d-sahne-kb]');

    await expect(btn).toBeVisible();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(btn).toHaveText('Tam ekran');

    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(btn).toHaveText('✕ Tam Ekrandan Çık (Esc)');
    await expect(giris).toBeFocused();

    if (viewport.width === 390) {
      await expect(sahne).toHaveClass(/is-tamekran/);
    }

    const measure = async () =>
      sahne.evaluate((stage) => {
        const s = stage.getBoundingClientRect();
        const header = stage.querySelector('.dr-sahne__ust')!.getBoundingClientRect();
        const hedef = stage.querySelector('[data-d-hedef]')!.getBoundingClientRect();
        const inp = stage.querySelector('[data-d-giris]')!.getBoundingClientRect();
        const kbd = stage.querySelector('[data-d-sahne-kb]') as HTMLElement;
        const kbdRect = kbd.hidden ? null : kbd.getBoundingClientRect();
        return {
          fillsHeight: s.height >= window.innerHeight - 2,
          noHOverflow: stage.scrollWidth <= stage.clientWidth + 1,
          headerTop: header.top >= s.top - 2,
          hedefBelowHeader: hedef.top >= header.bottom - 2,
          inputBelowHedef: inp.top >= hedef.bottom - 2,
          kbBelowInput: !kbdRect || kbdRect.top >= inp.bottom - 2,
        };
      });

    await expect.poll(measure).toMatchObject({
      fillsHeight: true,
      noHOverflow: true,
      headerTop: true,
      hedefBelowHeader: true,
      inputBelowHedef: true,
      kbBelowInput: true,
    });

    // Sanal klavye kapat/aç tam ekran içinde taşmadan çalışır
    await kbToggle.click();
    await expect(kb).toBeHidden();
    await expect.poll(measure).toMatchObject({ fillsHeight: true, noHOverflow: true, inputBelowHedef: true });
    await kbToggle.click();
    await expect(kb).toBeVisible();

    // Tam ekrandayken yazma çalışır ve ilk karakter doğru ilerler
    const ilkHarf = (await page.locator('[data-d-hedef] .dr-ch--cur').textContent()) ?? '';
    expect(ilkHarf.length).toBeGreaterThan(0);
    await giris.click();
    await page.keyboard.type(ilkHarf);
    await expect(page.locator('[data-d-hedef] .dr-ch--ok')).toHaveCount(1);

    // Çıkış (390px'te Esc ile CSS yedek çıkışı, masaüstünde düğme ile çıkış)
    if (viewport.width === 390) {
      await page.keyboard.press('Escape');
    } else {
      await btn.click();
    }
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(btn).toHaveText('Tam ekran');
    await expect(sahne).not.toHaveClass(/is-tamekran/);
    await expect(btn).toBeFocused();
  });
}
