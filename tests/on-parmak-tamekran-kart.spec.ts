import { test, expect } from '@playwright/test';

const url = '/on-parmak-app/sinav/?grup=pgm-2026&metin=1&sure=180&mod=imlasiz&klavye=e';
const wrongWords = ['oluşturan', 'yokluğudur', 'tutulan', 'hırsızlık', 'sorumluluklarınıyerinegetiremediklerimizdenmişsiniz'];

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 320, height: 700 }]) {
  test(`Hatalı kelime kartı hizalama ve taşma (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript((words) => {
      const aktif = Object.fromEntries(words.map((kelime, index) => [kelime, {
        kelime, hataSayisi: 9 - index, tekrarDogru: index === 1 ? 0 : 3, tekrarToplam: index === 1 ? 0 : 4,
        sonHata: '2026-12-17T12:00:00Z',
      }]));
      localStorage.setItem('657:onparmak:hatali-kelimeler', JSON.stringify({ aktif, ustalasilanlar: [] }));
    }, [wrongWords[4], ...wrongWords.slice(0,4)]);
    await page.goto(url);
    const preview = page.locator('.op-hk-kart');
    await expect(preview).toHaveCount(4);
    await expect(preview.first()).toContainText(wrongWords[4]);
    await expect(preview.first()).toContainText('9 hata');
    await verifyCards(preview, '.op-hk-kart__ust strong', '.op-hk-oran');
    await page.goto('/on-parmak-app/hatali-kelimeler/');
    const detail = page.locator('.hk-kart');
    await expect(detail).toHaveCount(5);
    await expect(detail.first()).toContainText(wrongWords[4]);
    await verifyCards(detail, '.hk-kart__ust strong', '.hk-kart__meta');
  });
}

async function verifyCards(cards: import('@playwright/test').Locator, word: string, stats: string) {
  const geometry = await cards.evaluateAll((nodes, selectors) => nodes.map(card => {
    const title = card.querySelector(selectors.word)!;
    const meta = card.querySelector(selectors.stats)!;
    return { column: meta.getBoundingClientRect().top >= title.getBoundingClientRect().bottom - 1,
      overflow: card.scrollWidth - card.clientWidth, metaOverflow: meta.scrollWidth - meta.clientWidth };
  }), { word, stats });
  expect(geometry.every(item => item.column && item.overflow <= 1 && item.metaOverflow <= 1)).toBe(true);
}

for (const viewport of [{ width: 2560, height: 1440 }, { width: 1280, height: 720 }, { width: 390, height: 844 }]) {
  test(`Çalışma tam ekranında alan paylaşımı (${viewport.width}x${viewport.height})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    if (viewport.width === 390) await page.addInitScript(() => {
      Object.defineProperty(Element.prototype, 'requestFullscreen', { configurable: true, value: async () => { throw new Error('fallback'); } });
    });
    await page.goto(url);
    await expect(page.locator('[data-op-hedef]')).not.toBeEmpty();
    await expect(page.locator('[data-op-sahne]')).toHaveAttribute('data-oturum-modu','calisma');
    const toggle = page.locator('[data-op-kb-toggle]');
    if (await toggle.getAttribute('aria-pressed') === 'true') await toggle.click();
    await page.locator('[data-op-tamekran]').click();
    await expect(page.locator('[data-op-tamekran-cik]')).toBeVisible();
    await expect.poll(async () => measure(page)).toMatchObject({ filled: true, noOverlap: true, fieldsUsable: true });
    await toggle.click();
    await expect(page.locator('[data-op-klavye]')).toBeVisible();
    await expect.poll(async () => measure(page)).toMatchObject({ filled: true, noOverlap: true, fieldsUsable: true });
    await toggle.click();
    await page.locator('[data-op-tamekran-cik]').click();
    await expect(page.locator('[data-op-tamekran-cik]')).toBeHidden();
  });
}

async function measure(page: import('@playwright/test').Page) {
  return page.locator('[data-op-sahne]').evaluate(stage => {
    const target = stage.querySelector('[data-op-hedef]')!.getBoundingClientRect();
    const input = stage.querySelector('[data-op-giris]')!.getBoundingClientRect();
    const frame = stage.querySelector('.op-sinav-cerceve')!.getBoundingClientRect();
    const rect = stage.getBoundingClientRect();
    const keyboard = stage.querySelector('[data-op-klavye]') as HTMLElement;
    const last = !keyboard.hidden ? keyboard.getBoundingClientRect() : frame;
    return { filled: last.bottom + stage.scrollTop >= rect.bottom - 24,
      noOverlap: target.bottom <= input.top + 2,
      fieldsUsable: target.height >= 130 && input.height >= 100,
      scene: Math.round(rect.height), target: Math.round(target.height), input: Math.round(input.height), bottom: Math.round(last.bottom - rect.bottom) };
  });
}


for (const random of [0, 0.99999]) {
  test(`Ana sayfada grup ve metin rastgele seçilir (${random})`, async ({ page }) => {
    await page.addInitScript(r => {
      Math.random = () => r;
      localStorage.setItem('657:onparmak:tercihler:v1',JSON.stringify({ grupId:'pgm-2026',metinIdx:2 }));
    }, random);
    await page.route('**/_657-servis/api/**', route => route.fulfill({ json: { ad:'Sakin Kumru 41', siralar:{}, donemler:{} } }));
    const response = await page.request.get('/veri/klavye-metin-onizlemeleri.json');
    const data = await response.json();
    await page.goto('/on-parmak-app/');
    const grup = page.locator('[data-ana-grup]');
    const secilebilir = await grup.locator('option').evaluateAll(o => o.map(el => (el as HTMLOptionElement).value));
    const gruplar = data.gruplar.filter((g: any) => g.ogeler.length > 0 && secilebilir.includes(g.id));
    const expected = gruplar[Math.floor(random * gruplar.length)];
    const index = Math.floor(random * expected.ogeler.length);
    await expect(grup).toHaveValue(expected.id);
    await expect(page.locator('[data-ana-metin-ara]')).toHaveValue(new RegExp(`^${index + 1} -`));
    await expect(page.locator('[data-ml-kimlik]')).toContainText('Sakin Kumru 41');
    await page.locator('[data-ana-baslat]').click();
    await expect.poll(() => new URL(page.url()).searchParams.get('grup')).toBe(expected.id);
    await expect.poll(() => new URL(page.url()).searchParams.get('metin')).toBe(String(index + 1));
  });
}

test('Sıralama satırlarının gerçek tasarımı, takma adı ve kendi sırası görünür', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/_657-servis/api/**', route => {
    const url = new URL(route.request().url());
    return route.fulfill({ json: url.pathname.endsWith('/metin-liderlik/ben') ? {
      ad:'Dikkatli Martı 12',siralar:{tum:{sira:2,dogru:176},gun:null,hafta:null,ay:null}
    } : {donemler:{tum:[{ad:'Hızlı Martı 65',dogru:224},{ad:'Dikkatli Martı 12',dogru:176},{ad:'Çevik Leylek 67',dogru:96}]}} });
  });
  await page.goto('/on-parmak-app/?grup=pgm-2026&metin=1');
  await expect(page.locator('[data-ml-kimlik]')).toHaveText('Sıralama adınız: Dikkatli Martı 12');
  await page.getByRole('button',{name:'Metin sıralaması',exact:true}).click();
  const modal=page.locator('[data-op-liderlik]');
  await expect(modal.locator('[data-ml-rumuz]')).toHaveText('Dikkatli Martı 12');
  await expect(modal.locator('[data-ml-kendi]')).toContainText('176 doğru kelime');
  const row=modal.locator('[data-ml-donem="tum"] li').first();
  expect(await row.evaluate(el=>({display:getComputedStyle(el).display,rank:getComputedStyle(el,'::before').content,actualGap:Math.round(el.querySelector('.ml-kelime')!.getBoundingClientRect().top-el.querySelector('.ml-ad')!.getBoundingClientRect().bottom)}))).toMatchObject({display:'grid',rank:'counter(sira)',actualGap:2});
});

test('Q geçmişinde Backspace ve yavaş harflerin yoğun olduğu çalışma', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('657:onparmak:tercihler:v1',JSON.stringify({klavye:'q'}));
    localStorage.setItem('657:onparmak:telemetri:v1',JSON.stringify({q:{
      tuslar:{j:{emaMs:602,dogru:20,hata:2},h:{emaMs:450,dogru:15,hata:1},g:{emaMs:360,dogru:15,hata:2},e:{emaMs:90,dogru:35,hata:1}},
      ikililer:{},toplamVurus:90,oturumSayisi:3,backspace:{adet:25,emaMs:210,olculen:20}
    }}));
  });
  await page.route('**/_657-servis/api/**',route=>route.fulfill({json:{}}));
  await page.goto('/on-parmak-app/gecmis/');
  await expect(page.locator('.op-hm-duzeltme')).toContainText('25 kullanım');
  await expect(page.locator('.op-hm-duzeltme')).toContainText('210 ms');
  await page.getByRole('link',{name:'Yavaş Harfleri Çalış'}).click();
  await expect(page.locator('[data-op-kaynak-bilgi]')).toContainText('Yavaş harflerim: J · H · G');
  const kelimeler=(await page.locator('[data-op-hedef]').innerText()).trim().split(/\s+/);
  expect(kelimeler.length).toBe(100);
  expect(kelimeler.filter(k=>/[jhg]/i.test(k)).length).toBeGreaterThanOrEqual(90);
  expect(new Set(kelimeler).size).toBeGreaterThan(30);
});
