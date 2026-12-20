import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root = 'http://127.0.0.1:' + (process.argv[2] || '4416');
const akis = JSON.parse(readFileSync(new URL('../src/data/haber-akisi.json',import.meta.url)));
const yeni = {
  source:'Personel', institution:'Örnek Adliyesi', date: new Date().toISOString().slice(0,10),
  url:'https://adana.adalet.gov.tr/deneme-1116', title:'Özgün1116 sınav duyurusu', tags:['Sınav'],personel:true
};
const tarih = new Date(Math.min(Date.now(), Date.parse(akis.kontrolTarihi)+60000)).toISOString();
assert.ok(tarih > akis.kontrolTarihi);
for (const [engine, width] of [[chromium,1440],[webkit,375]]) {
 const b = await engine.launch(engine===chromium ? {channel:'msedge'} : {});
 try {
  const p = await b.newPage({viewport:{width,height:850},isMobile:width<500});
  p.setDefaultTimeout(15000);
  let oran=282, ozet=0, arsiv=0;
  let zaman=tarih;
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*', async r=>{
    const u=new URL(r.request().url());
    if(u.origin===root) return r.continue();
    if(u.hostname!=='raw.githubusercontent.com') return r.abort();
    const headers={'access-control-allow-origin':'*'};
    if(u.pathname.endsWith('/duyuru-ozeti.json')){
      ozet++;
      const haberler=[{...yeni},...akis.haberler.slice(0,4)];
      if (ozet===3) haberler[0].url='javascript:alert(1)';
      return r.fulfill({headers,json:{kontrolTarihi:zaman,adet:oran,toplam:297,haberler}});
    }
    arsiv++;
    return r.fulfill({headers,json:{...akis,kontrolTarihi:tarih,haberler:[yeni,...akis.haberler]}});
  });
  await p.goto(root,{waitUntil:'domcontentloaded'});
  await p.waitForLoadState('load');
  assert.ok(ozet);
  assert.equal(await p.locator('#duyurular .sade-notice').count(),5);
  assert.ok(!(await p.locator('#duyurular').innerText()).includes('Özgün1116'));
  oran=283;
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await p.locator('#duyurular .sade-notice').filter({hasText:'Özgün1116'}).waitFor();
  assert.equal(await p.locator('#duyurular .sade-notice').count(),5);
  assert.equal(arsiv,0);
  assert.equal(await p.locator('#duyurular .sade-notice').first().evaluate(e=>getComputedStyle(e).display),'flex');
  zaman = new Date(Date.parse(tarih)+1000).toISOString();
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await p.waitForTimeout(200);
  assert.equal(ozet,3);
  assert.equal(await p.locator('#duyurular .sade-notice').first().getAttribute('href'),yeni.url);
  zaman=tarih;
  await p.goto(root+'/kurum-haberleri/',{waitUntil:'domcontentloaded'});
  await p.locator('[data-yeni-duyurular] a').filter({hasText:'Özgün1116'}).waitFor();
  assert.equal(await p.locator('[data-yeni-duyurular] a').count(),1);
  const q=p.locator('[data-haber-arama] input').first();
  await q.fill('özgün1116');
  await p.locator('[data-haber-sonuc] a').filter({hasText:'Özgün1116'}).waitFor();
  assert.equal(await p.locator('[data-haber-sonuc] a').count(),1);
  await q.fill('');
  assert.equal(await p.locator('[data-yeni-duyurular] a').first().getAttribute('href'),yeni.url);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.goto(root+'/kurum-haberleri/x/');
  await p.waitForFunction(t=>document.querySelector('[data-haber-tarama]')?.dataset.haberTarama===t,tarih);
  assert.equal(await p.locator('[data-yeni-duyurular] a').count(),0);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),width,'OK',ozet,arsiv);
 } finally {await b.close()}
}
