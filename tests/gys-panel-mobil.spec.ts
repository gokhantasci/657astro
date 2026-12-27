import { test, expect } from '@playwright/test';

test('Ayarlar bağlantısı dar ekranda çalışma ayarlarını doğrudan açar', async ({page}) => {
  await page.setViewportSize({width:320,height:640});
  await page.goto('/gys-app/#/ayarlar');
  const settings=page.getByRole('dialog',{name:'Çalışma ayarları'});
  await expect(settings).toBeVisible({timeout:25000});
  await page.keyboard.press('Escape');
  await expect(settings).toBeHidden();
  await expect(page.locator('#choiceMenu span')).toBeVisible();
  await expect(page.locator('#choiceMenu')).toHaveText(/Ayarlar/);
  await expect(page).not.toHaveURL(/#\/ayarlar/);
});

test('yalnız Ayarlar pencere açar, kapandığında sayfa, odak ve tercihler korunur', async ({page}) => {
  await page.goto('/gys-app/');
  const trigger=page.locator('#choiceMenu');
  const settings=page.getByRole('dialog',{name:'Çalışma ayarları'});
  await expect(trigger).toBeVisible({timeout:25000});
  await page.locator('#help').click();
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await trigger.click();
  await expect(settings).toBeVisible();
  await expect(page.locator('#dlg')).toBeVisible();
  await settings.locator('[name=goal]').fill('89');
  await page.keyboard.press('Escape');
  await expect(settings).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator('#dlg')).toBeVisible();
  await page.locator('#dlg .close').click();
  const footer=page.getByRole('button',{name:'Soru ve şık ayarları'});
  await footer.scrollIntoViewIfNeeded();
  const top=await page.evaluate(()=>scrollY);
  await footer.click();
  await expect(settings.locator('[name=goal]')).toHaveValue('50');
  await settings.locator('[name=exam][value="2"]').check();
  await settings.locator('[name=oral][value="2"]').check();
  await settings.locator('[name=goal]').fill('73');
  await settings.locator('[name=automatic]').check();
  await settings.getByText('Kaydet',{exact:true}).click();
  await expect(settings).toBeHidden();
  await expect(footer).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-top)).toBeLessThan(2);
  await page.reload();
  await trigger.click();
  await expect(settings.locator('[name=goal]')).toHaveValue('73');
  for(const name of ['exam','oral'])await expect(settings.locator('[name='+name+'][value="2"]')).toBeChecked();
  await expect(settings.locator('[name=automatic]')).toBeChecked();
  await settings.getByText('Vazgeç').click();
  await expect(settings).toBeHidden();
});

test('dar ekranda ayarlar soru kısayollarını durdurur, testi kapatmaz', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  await page.goto('/gys-app/#/konu/yazi-isleri-muduru/yazi-isleri-muduru-ortak-anayasa');
  await expect(page.locator('#unitStart')).toBeVisible({timeout:25000});
  await page.evaluate(()=>(window as any).practice('qa',['qa'],null,new Map(),{qa:['Soru','Bir','İki','Üç','Dört','Beş','Açıklama']}));
  const before=await page.locator('#quiz').innerText();
  await page.locator('#choiceMenu').click();
  const settings=page.getByRole('dialog');
  await expect(settings).toBeVisible();
  expect(await settings.evaluate(el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().bottom<=innerHeight)).toBe(true);
  await expect(settings.getByRole('button',{name:'Kaydet'})).toBeInViewport({ratio:1});
  await page.keyboard.press('a');
  await page.keyboard.press('k');
  await settings.getByRole('button',{name:'Kapat'}).click();
  await expect(settings).toBeHidden();
  expect(await page.locator('#quiz').innerText()).toBe(before);
  await page.locator('#choiceMenu').click();
  await page.mouse.click(3,3);
  await expect(settings).toBeHidden();
  await page.locator('#choiceMenu').click();
  await settings.locator('#oldRecords').click();
  await expect(settings).toBeHidden();
  await expect(page.locator('#previousList')).toBeVisible();
  await page.locator('#dlg .close').click();
  await expect(page.locator('#quiz')).toBeVisible();
});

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
