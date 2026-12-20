import { test, expect } from '@playwright/test';

const path = '/on-parmak-app/duello/';
const link = 'https://onparmak.657.com.tr/duello/?code=A7K9M2';
for (const width of [390, 1366]) {
  test('Canlı oda daveti, QR, sosyal paylaşım, PIN gizliliği ve alıcı ' + width, async ({page}, info) => {
    await page.setViewportSize({width, height: 800});
    const room = {code:'A7K9M2', title:'GizliTest', status:'waiting', hasPin:true, hostId:'private-host',
      players:[{id:'private-host', name:'Test',avatar:'A'}], settings:{text:'Bu test bir düello daveti için yazıldı.'}};
    await page.route('http://127.0.0.1:3025/**', route => route.fulfill({
      json: {ok:true,rooms:[],room,playerId:'private-host',chat:[],messages:[]},
      headers:{'Access-Control-Allow-Origin':'*'}
    }));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {value:async ({url}: ShareData) => {document.body.dataset.link=url;}});
      Object.defineProperty(navigator, 'clipboard', {value:{writeText:async () => {throw new Error('denied');}}});
    });
    await page.goto(path+'?foo=private');
    await page.fill('#duName', 'Test');
    await page.fill('#duPin','567432');
    await page.fill('#duText','Bu test bir düello daveti için yazıldı.');
    await page.click('#duCreateBtn');
    await page.click('#rmInviteBtn');
    await expect(page.locator('#rmInvitePin')).toBeVisible();
    await expect(page.locator('#rmInviteLink')).toHaveValue(link);
    const qr = page.locator('#rmQr');
    await expect(qr).toBeVisible();
    await qr.screenshot({path:info.outputPath('qr-'+width+'.png')});
    expect(await page.locator('#rmInvite').evaluate(d=>d.scrollWidth <= d.clientWidth+1 && d.getBoundingClientRect().width <= innerWidth)).toBe(true);
    for(const [id,host] of Object.entries({rmWhatsApp:'wa.me',rmTelegram:'t.me',rmX:'twitter.com',rmFacebook:'www.facebook.com'})) {
      const url = new URL((await page.locator('#'+id).getAttribute('href'))!);
      expect(url.hostname).toBe(host);
      const target = url.searchParams.get('url') || url.searchParams.get('u') || url.searchParams.get('text')?.split(' ').pop();
      expect(target).toBe(link);
      expect(decodeURIComponent(url.href)).not.toMatch(/567432|private|GizliTest/);
    }
    await page.click('#rmNative');
    await expect(page.locator('body')).toHaveAttribute('data-link',link);
    await page.click('#rmInviteCopy');
    await expect(page.locator('#rmInviteNotice')).toContainText('Seçili');
    await page.keyboard.press('Escape');
    await expect(page.locator('#rmInvite')).not.toBeVisible();
    await page.goto(path+new URL(link).search);
    await expect(page.locator('#duJoinCode')).toHaveValue('A7K9M2');
    await expect(page.locator('#duJoinPin')).toHaveValue('');
    await page.fill('#duJoinPin','567432');
    await page.click('#duJoinBtn');
    await expect(page.locator('#rmCode')).toHaveText('A7K9M2');
  });
}
test('Yerel oda geçersiz davet vermez', async ({page})=>{
  await page.route('http://127.0.0.1:3025/**',r=>r.abort());
  await page.goto(path);
  await page.fill('#duText','Bu test bir düello daveti için yazıldı.');
  await page.click('#duCreateBtn');
  await expect(page.locator('#duRoomView')).toBeVisible();
  await expect(page.locator('#rmShareBtn')).toBeHidden();
  await expect(page.locator('#rmInviteBtn')).toBeHidden();
});
