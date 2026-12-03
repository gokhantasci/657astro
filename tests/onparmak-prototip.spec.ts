import { test, expect } from '@playwright/test';

const PROTO_URL = '/dosyalar/onparmak-tasarim-prototipi.html';

test.describe('657 On Parmak — Faz 1 (16 Ekran) Tasarım Prototipi', () => {
  test('16 ekran rehberi üzerinden tüm ekranlar hatasız ve taşmasız açılır', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(PROTO_URL);
    await expect(page.locator('#main h1')).toContainText('On Parmak Klavye');

    for (let num = 1; num <= 16; num++) {
      await page.getByRole('button', { name: '16 Ekran Prototip Rehberi' }).first().click();
      const dlg = page.locator('#guideDialog');
      await expect(dlg).toBeVisible();
      await dlg.locator(`button[data-guide-jump="${num}"]`).click();
      await expect(dlg).toBeHidden();
      await expect(page.locator('#main h1')).toBeVisible();

      const bounds = await page.evaluate(() => {
        const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const clips: string[] = [];
        document.querySelectorAll('.vk-wrap').forEach((wrap) => {
          const wr = wrap.getBoundingClientRect();
          const pr = wrap.parentElement?.getBoundingClientRect();
          if (pr && (wr.left < pr.left - 1 || wr.right > pr.right + 1)) {
            clips.push(`vk-wrap overflow (${wr.left}..${wr.right} vs ${pr.left}..${pr.right})`);
          }
          wrap.querySelectorAll('.vk-key').forEach((k) => {
            const kr = k.getBoundingClientRect();
            if (kr.left < wr.left - 1 || kr.right > wr.right + 1) {
              clips.push(`vk-key "${k.textContent}" overflow`);
            }
          });
        });
        return { docOverflow, clips };
      });
      expect(bounds.docOverflow).toBeLessThanOrEqual(1);
      expect(bounds.clips).toEqual([]);
    }

    expect(errors).toEqual([]);
  });

  test('Ana sayfa varsayılan 657 Klasik ile çalışır ve Resmî Sınav değerlendirmesini üretir', async ({ page }) => {
    await page.goto(PROTO_URL);
    await page.locator('details summary').first().click();
    await page.locator('input[data-setting="countdownOn"]').uncheck();

    await page.getByRole('button', { name: /Çalışmayı başlat/ }).click();
    await expect(page.locator('#classicSource')).toBeVisible();
    const ta = page.locator('#typingInput');
    await expect(ta).toBeVisible();

    await ta.fill('adalet toplum duzeni kanun karar ');
    await page.getByRole('button', { name: /Bitir ve Değerlendir/ }).click();
    await expect(page.locator('#main')).toContainText('Resmî Kâtiplik Puanı (90 Net Barajı)');
    await expect(page.locator('svg.line-chart')).toBeVisible();
  });

  test('Hız Testi sade form yapısı türe göre alanları doğru gösterir ve kapatır', async ({ page }) => {
    await page.goto(PROTO_URL);
    await page.locator('nav.topnav button[data-go="speed"]').click();
    await expect(page.locator('#spMode')).toBeVisible();
    await expect(page.locator('#spDur')).toBeVisible();
    await expect(page.locator('#spCustomDur')).toHaveCount(0);

    await page.locator('#spDur').selectOption('custom');
    await expect(page.locator('#spCustomDur')).toBeVisible();

    await page.locator('#spMode').selectOption('count');
    await expect(page.locator('#spCnt')).toBeVisible();
    await expect(page.locator('#spDur')).toHaveCount(0);

    await page.locator('#spMode').selectOption('free');
    await expect(page.locator('#spCnt')).toHaveCount(0);
    await page.getByRole('button', { name: /Çalışmayı başlat/ }).click();
    await page.locator('#typingInput').fill('serbest zen denemesi');
    await page.getByRole('button', { name: /Bitir ve Değerlendir/ }).click();
    await expect(page.locator('.stat-box', { hasText: 'Doğruluk' }).locator('strong')).toHaveText('—');
  });

  test('Satır üzerinde, Kelime akışı, Rehberli, Kör ve Zen stilleri doğru çalışır', async ({ page }) => {
    await page.goto(PROTO_URL);

    // 1) Satır Üzerinde (Monkeytype tarzı): ayrı textarea olmamalı, fazladan harf extra olmalı
    await page.getByRole('button', { name: '16 Ekran Prototip Rehberi' }).first().click();
    await page.locator('#guideDialog button[data-guide-jump="5"]').click();
    await expect(page.locator('textarea#typingInput')).toHaveCount(0);
    await expect(page.locator('#inlineStage')).toBeVisible();
    const firstWord = await page.locator('#inlineTarget .mt-word').first().innerText();
    await page.locator('#inlineStage').click();
    await page.keyboard.type(firstWord + 'zzz'); // kelimenin tamamı + fazladan harf: kelime boyundan bağımsız olarak 'extra' oluşur
    await expect(page.locator('#inlineTarget .mt-ch.extra')).toContainText('z');

    // 2) Kelime Akışı (10FastFingers tarzı): boşluk ile sonraki kelimeye geçiş
    await page.getByRole('button', { name: '16 Ekran Prototip Rehberi' }).first().click();
    await page.locator('#guideDialog button[data-guide-jump="6"]').click();
    const streamWords = page.locator('#wordStream .stream-word');
    const w0 = await streamWords.nth(0).innerText();
    const w1 = await streamWords.nth(1).innerText();
    await expect(streamWords.nth(0)).toHaveClass(/current/);
    await page.locator('#typingInput').type(w0 + ' ');
    await expect(streamWords.nth(0)).toHaveClass(/ok/);
    await expect(streamWords.nth(1)).toHaveClass(/current/);
    await expect(streamWords.nth(1)).toHaveText(w1);

    // 3) Rehberli Yazma (Ders ekranı): sanal klavye aktif tuş ve parmak gösterir
    await page.getByRole('button', { name: '16 Ekran Prototip Rehberi' }).first().click();
    await page.locator('#guideDialog button[data-guide-jump="10"]').click();
    await expect(page.locator('.vk-key.target-key')).toHaveCount(1);
    await expect(page.locator('#vkSlot')).toContainText('Sıradaki parmak:');

    // 4) Kör Yazma: canlı skor gizli, masked textarea
    await page.locator('button[popovertarget="moreMenu"]').click();
    await page.locator('#moreMenu button[data-go="styles"]').click();
    await page.locator('button[data-launch-style="blind"]').click();
    await expect(page.locator('#typingInput.blind-input')).toBeVisible();
    await expect(page.locator('#liveStrip')).toContainText('Canlı skor gizli');
  });

  test('F, Q ve E klavye dersleri taşmadan sığar ve E klavye TS 13771 notu içerir', async ({ page }) => {
    await page.setViewportSize({ width: 1120, height: 900 });
    await page.goto(PROTO_URL);

    // F Klavye
    await page.locator('button[data-go="lessons-f"]').first().click();
    await expect(page.locator('#main h1')).toContainText('F Klavye dersleri');
    await expect(page.locator('.vk-wrap')).toContainText('ğ');
    const fClip = await page.evaluate(() => {
      const w = document.querySelector('.vk-wrap')!.getBoundingClientRect();
      const p = document.querySelector('.vk-wrap')!.parentElement!.getBoundingClientRect();
      return w.left >= p.left - 1 && w.right <= p.right + 1;
    });
    expect(fClip).toBe(true);

    // Q Klavye
    await page.locator('button[data-go="lessons-q"]').first().click();
    await expect(page.locator('#main h1')).toContainText('Q Klavye dersleri');
    await expect(page.locator('.vk-wrap')).toContainText('q');

    // E Klavye (TS 13771 doğrulama notu zorunlu, tahminî tuş haritası yok)
    await page.locator('button[data-go="lessons-e"]').first().click();
    await expect(page.locator('#main h1')).toContainText('E Klavye dersleri');
    await expect(page.locator('.notice-box.e-box')).toContainText('TSE TS 13771');
  });

  test('Tema değişimi (Açık/Koyu/Nord) ve tipografi ayarları kalıcıdır', async ({ page }) => {
    await page.goto(PROTO_URL);
    await page.locator('button[popovertarget="moreMenu"]').click();
    await page.locator('#moreMenu button[data-go="settings"]').click();

    await page.locator('button[data-set-theme="nord"]').click();
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'nord');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');

    await page.locator('select[data-setting="cursorStyle"]').selectOption('block');
    await page.reload();
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'nord');
    await expect(page.locator('body')).toHaveAttribute('data-cursor', 'block');
  });

  test('Masaüstü, tablet ve mobilde sanal klavye dahil yatay taşma oluşmaz', async ({ page }) => {
    const viewports = [
      { width: 1440, height: 900 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ];
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto(PROTO_URL);
      await page.locator('button[data-go="lessons-f"]').first().click();
      const overflow = await page.evaluate(() => {
        const docDiff = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const w = document.querySelector('.vk-wrap')?.getBoundingClientRect();
        const p = document.querySelector('.vk-wrap')?.parentElement?.getBoundingClientRect();
        const vkOk = !w || !p || (w.left >= p.left - 1 && w.right <= p.right + 1);
        return { docDiff, vkOk };
      });
      expect(overflow.docDiff).toBeLessThanOrEqual(1);
      expect(overflow.vkOk).toBe(true);
    }
  });
});
