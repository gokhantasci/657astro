import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

import { chromium, webkit, devices } from 'playwright';

const url = process.argv[2];
const candidate = process.argv[3] === 'candidate';
const key = '657:onparmak:gecmis';
const record = (index, extra = {}) => ({
  tarih: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
  grup: 'Sentetik', metin: 'Metin ' + index, sure: 180, net: 90, dogru: 92,
  hatali: 2, atlanan: 0, dks: 30, dogruluk: 97.8, basarili: true,
  klavye: 'f', tur: 'calisma', imla: 'imlasiz', stil: 'klasik',
  hataliKelimeler: [{ beklenen: 'örnek', yazilan: '' }], ...extra,
});
const list = size => Array.from({ length: size }, (_, index) => record(index));
const envelope = kayitlar => ({ tur: key, surum: 1, kayitlar });
const output = [];
const assets=new Map();
for (const [engine, launcher, launchConfig, device] of [
  ['Chromium', chromium, {}, {}], ['WebKit', webkit, {}, devices['iPhone 13']],
]) {
  const browser = await launcher.launch(launchConfig);
  const newProfile = async (seed = [], writeMode = '') => {
    const context = await browser.newContext({ ...device, acceptDownloads: true, serviceWorkers:'block' });
    await context.addInitScript(({ key, seed, writeMode }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(seed));
      if (writeMode) {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, value) {
          if (name === key) {
            if (writeMode === 'denied') throw new DOMException('synthetic denial', 'QuotaExceededError');
            return;
          }
          return write.call(this, name, value);
        };
      }
    }, { key, seed, writeMode });
    await context.route('**/*',async route=>{
      const r=route.request(),u=new URL(r.url());
      if (r.method()!=='GET'||u.origin!==new URL(url).origin||/^\/(_657-servis|api)\//.test(u.pathname))return route.abort();
      if (u.origin==='https://onparmak.657.com.tr'){
        if (!['document','script','stylesheet','font','image'].includes(r.resourceType())) return route.abort();
        if (!u.pathname.startsWith('/_astro/')) return route.continue();
        if(!assets.has(u.href)){
          const res=await route.fetch({maxRedirects:0});
          console.log('GET',res.status(),u.pathname);
          if (!res.ok()) return route.continue();
          assets.set(u.href,{status:res.status(),contentType:res.headers()['content-type'],body:await res.body()});
        }
        return route.fulfill(assets.get(u.href));
      }
      return route.continue();
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'load', timeout: 35000 });
    await page.locator('[data-g-import-file]').waitFor({ state: 'attached' });
    return { context, page };
  };
  const read = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const load = async (page, payload) => {
    const dialog = page.waitForEvent('dialog', { timeout: 7000 });
    const ack = dialog.then(async d => { const message = d.message(); await d.dismiss(); return message; });
    await page.locator('[data-g-import-file]').setInputFiles({
      name: 'onparmak.json', mimeType: 'application/json',
      buffer: Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload)),
    });
    return ack;
  };
  const run = async (name, seed, payload, verify, opts = {}) => {
    const { context, page } = await newProfile(seed, opts.scenario);
    try {
      const message = await load(page, payload);
      const saved = await read(page);
      await verify(message, saved);
      if (opts.reload) {
        await page.reload({ waitUntil: 'load' });
        assert.deepEqual(await read(page), saved);
      }
      output.push({ engine, name, result: 'PASS', message, count: saved.length });
    } finally { await context.close(); }
  };
  await run('499+3', list(499), [record(600), record(601), record(602)], (m, s) => {
    assert.match(m, /1 yeni kayıt.*2 kayıt/);
    assert.equal(s.length, 500);
    assert.equal(s[499].metin, 'Metin 600');
  }, { reload: true });
  await run('500+1', list(500), [record(600)], (m, s) => {
    assert.match(m, /sınır/); assert.deepEqual(s, list(500));
  });
  await run('blocked write', list(1), [record(600)], (m, s) => {
    assert.match(m, candidate ? /doğrulanamadı/ : /reddedildi/); assert.deepEqual(s, list(1));
  }, { scenario: 'denied', reload: true });
  await run('one duplicate and one new', list(1), [record(0), record(601), record(601)], (m, s) => {
    assert.match(m, /1 yeni kayıt/); assert.equal(s.length, 2);
  }, { reload: true });
  await run('malformed JSON', list(1), '{"bad":', (m, s) => {
    assert.match(m, /Geçerli/); assert.deepEqual(s, list(1));
  });
  if (!candidate) {
    await run('malformed nested record admitted by live bundle', list(1), [record(600, { net: -5, klavye: 'x' })], (m, s) => {
      assert.match(m, /başarıyla/); assert.equal(s[1].net, -5);
    });
  } else {
    await run('transactional malformed schema', list(1), envelope([record(600), record(601, { net: -5 })]), (m, s) => {
      assert.match(m, /Geçerli/); assert.deepEqual(s, list(1));
    }, { reload: true });
    await run('nonfinite metrics and invalid enum', list(1), '[{"tarih":"2026-12-19T21:00:00Z","metin":"Bozuk","dks":1e400,"klavye":"x"}]', (m, s) => {
      assert.match(m, /Geçerli/); assert.deepEqual(s, list(1));
    });
    await run('nested word schema', list(1), envelope([record(600, { hataliKelimeler: [{ beklenen: 'x', yazilan: 42 }] })]), (m, s) => {
      assert.match(m, /Geçerli/); assert.deepEqual(s, list(1));
    });
    await run('silent no-op write', list(1), envelope([record(600)]), (m, s) => {
      assert.match(m, /doğrulanamadı/); assert.deepEqual(s, list(1));
    }, { scenario: 'noop', reload: true });
    await run('future envelope', list(1), { ...envelope([record(600)]), surum: 2 }, (m, s) => {
      assert.match(m, /Geçerli/); assert.deepEqual(s, list(1));
    });
    await run('legitimate PGM error ratio above 100', [], envelope([record(600, { dogru: 1, hatali: 4, net: 0, dogruluk: 33.3, hataOrani: 133.33, basarili: false })]), (m, s) => {
      assert.match(m, /1 yeni kayıt/); assert.equal(s[0].hataOrani, 133.33);
    }, { reload: true });
    await run('legacy absent group and nullable metrics', [], [record(600, { grup: undefined, tutarlilik: null, patlamaDks: 60 })], (m, s) => {
      assert.match(m, /1 yeni kayıt/); assert.equal(s[0].grup, ''); assert.equal(s[0].tutarlilik, null); assert.equal(s[0].patlamaDks, 60);
    });
    const { context: exporter, page } = await newProfile([record(600, { gunlukOlcumeEklendi: true })]);
    const awaitedDownload = page.waitForEvent('download', { timeout: 10000 });
    await page.locator('[data-g-json]').click();
    const download = await awaitedDownload;
    const payload = await fs.readFile(await download.path(), 'utf8');
    assert.equal(JSON.parse(payload).surum, 1);
    assert.deepEqual(JSON.parse(payload).kayitlar, [record(600)]);
    await exporter.close();
    await run('export and import into isolated profile', [], payload, (m, s) => {
      assert.match(m, /1 yeni kayıt/); assert.deepEqual(s, [record(600)]);
    }, { reload: true });
  }
  if (candidate) {
    const { context, page } = await newProfile(list(500));
    const practiceUrl = new URL('../hiz-testi/', url).href;
    page.on('pageerror',e=>console.error(engine,e.message));
    await page.goto(practiceUrl, { waitUntil: 'load' });
    const freeMode = page.locator('[data-ht-mode="free"]');
    await freeMode.or(page.locator('#htMode')).first().waitFor({state:'visible'});
    if (await freeMode.isVisible()) {
      await freeMode.click();
      assert.equal(await freeMode.getAttribute('aria-pressed'), 'true');
    } else {
      await page.locator('#htMode').selectOption('free');
    }
    const start = page.locator('[data-ht-start]');
    await start.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await page.waitForFunction(()=>{const el=document.querySelector('[data-ht-start]');const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))});
    if(device.hasTouch) await start.tap(); else await start.click();
    console.error(engine,await page.evaluate(()=>({n:document.querySelectorAll('#htInput').length,top:document.querySelector('[data-ht-start]')?.getBoundingClientRect().top, modal:document.querySelector('dialog[open]')?.id, url:location.pathname})));
    await page.locator('#htInput').fill('adalet karar');
    await page.locator('[data-ht-finish]').click();
    const records = await read(page);
    assert.equal(records.length, 500);
    assert.equal(records.filter(r => r.metin === 'Metin 498').length, 1);
    assert.equal(records.filter(r => r.tur === 'hiz').length, 1);
    output.push({ engine, name: 'normal practice after full restore', result: 'PASS', count: records.length });
    await context.close();
  }
  await browser.close();
}
console.log(JSON.stringify({ url, candidate, total: output.length, results: output }, null, 2));
