import { test, expect } from '@playwright/test';

test('iki yerel oyuncu aynı adla sohbet eder, daveti reddeder veya kabul eder',async({browser,baseURL})=>{
  test.skip(baseURL!=='http://127.0.0.1:48127' || process.env.ONPARMAK_YEREL_DUELLO!=='1','İki yerel servis gerekir');
  test.setTimeout(55000);
  const [a,b]=await Promise.all([browser.newPage(),browser.newPage()]);
  try {
    for(const p of [a,b]){
      await p.addInitScript(()=>localStorage.setItem('657:onparmak:kimlik',crypto.randomUUID()));
      await p.goto(baseURL+'/duello/');
      await expect(p.locator('[data-du-izin]')).not.toBeChecked();
      await p.locator('[data-du-izin]').check();
      await expect(p.locator('#duName')).toHaveAttribute('readonly','');
      await expect(p.locator('[data-op-ad-btn] span')).toHaveText(await p.locator('#duName').inputValue());
    }
    const ad=await a.locator('#duName').inputValue();
    const mesaj='Merhaba çalışma arkadaşları '+crypto.randomUUID().slice(0,6);
    await a.locator('#gs-metin').fill(mesaj);
    await a.locator('[data-gs-form] button').click();
    await expect(a.locator('[data-gs-liste] li').filter({hasText:mesaj}).locator('strong')).toHaveText(ad);
    await expect(b.locator('#duOnline')).toContainText(ad,{timeout:9000});
    await b.locator('[data-du-izin]').uncheck();
    await expect(b.locator('#duOnline')).toContainText('kapalı');
    await b.locator('[data-du-izin]').check();
    const davet = b.locator('#duOnline div').filter({hasText:ad}).getByRole('button');
    await davet.click();
    await expect(a.locator('[data-op-davet]')).toBeVisible({timeout:9000});
    await a.locator('[data-ret]').click();
    await expect(b.locator('#rmChatList')).toContainText('reddedildi',{timeout:6000});
    await b.close();
    const c=await browser.newPage();
    try {
      await c.addInitScript(()=>localStorage.setItem('657:onparmak:kimlik',crypto.randomUUID()));
      await c.goto(baseURL+'/duello/');
      await c.locator('#duOnline div').filter({hasText:ad}).getByRole('button').click();
      await expect(a.locator('[data-op-davet]')).toBeVisible({timeout:9000});
      await a.locator('[data-kabul]').click();
      await expect(a.locator('#duRoomView')).toBeVisible();
      await expect(c.locator('#duRoomView')).toContainText(ad);
    } finally {await c.close();}
  } finally { await a.close(); await b.close(); }
});
