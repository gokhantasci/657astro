import { test, expect } from '@playwright/test';

// Kategoriye özel Sınav Mevzuat Kitabı: madde aralıklı içindekiler, mevzuat sonu şifre/süre/ceza bölümü,
// kapakta sınav bilgisi ve soru çözme barkodu.
const IYUK = '/gys-app/sinav/yazi-isleri-muduru/yazi-isleri-muduru-alan/yim-2577-iyuk/';

test('mevzuat kitabı: içindekiler madde aralıklarıyla, mevzuat sonunda notlar, kapakta sınav bilgisi ve QR', async ({ page }) => {
  await page.goto(IYUK);
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('madde');
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('kapak__qr');
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;

  // Kapak: kategoriden çıkacak soru, genel sınava oranı (2/80 = %2,5) ve ilana göre doğru başına puan (100/80 = 1,25)
  expect(html).toContain('Sınav bilgisi');
  expect(html).toContain('2 soru çıkar');
  expect(html).toContain('%2,5');
  expect(html).toContain('1,25 puan');
  // Soru çözme barkodu: satır içi SVG ve doğrudan çalışma adresi
  expect(html).toContain('Bu kategorideki soruları çözmek için barkodu taratınız');
  expect(html).toMatch(/<div class="kapak__qr"><svg/);
  expect(html).toContain('gys.657.com.tr/?secim=yim-2577-iyuk&amp;baslat=1');

  // İçindekiler: madde aralıkları (m. 1–10 gibi) ve ek bölüm bağlantısı
  expect(html).toMatch(/class="toc-aralik"/);
  expect(html).toContain('m. 1–10');
  expect(html).toContain('m. 11–20');
  expect(html).toContain('Şifreler, süreler, cezalar, kısa notlar');

  // Mevzuatın sonunda bu sınava ait kayıtlar
  expect(html).toContain('class="mev-ek"');
  expect(html).toContain('2577 sayılı İYUK');
  expect(html).toContain('Süreler ve kısa notlar');
  expect(html).toContain('Şifreler ve hatırlatma kartları');
  // Ek bölüm, madde metninden sonra gelir
  expect(html.indexOf('class="mev-ek"')).toBeGreaterThan(html.indexOf('class="kitap-metin"'));
});

test('mevzuat kitabı: konu sayfasında barkod soru çözme adresine gider, kota yazılmaz', async ({ page }) => {
  await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('kapak__qr');
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
  // Sınavın tamamı: 80 soru, doğru başına 1,25 puan
  expect(html).toContain('80 soru çıkar');
  expect(html).toContain('%100');
  expect(html).toContain('1,25 puan');
  expect(html).toContain('baslat=1');
});

test('mevzuat kitabı: basım yazı tipi seçilir, hatırlanır ve kitap belgesine uygulanır', async ({ page }) => {
  await page.goto(IYUK);
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-belge="mevzuat"]').click();
  const sec = page.locator('[data-gys-kitap-font]');
  await expect(sec).toBeVisible();
  expect(await sec.locator('option').count()).toBeGreaterThanOrEqual(5);
  // Varsayılan Georgia
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('--kitap-font:Georgia');
  await sec.selectOption('palatino');
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain("--kitap-font:'Palatino Linotype'");
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
  // Belgenin kendi araç çubuğunda da yazı tipi seçici var ve seçili değer Palatino
  expect(html).toMatch(/<option value="palatino" selected>/);
  expect(await page.evaluate(() => localStorage.getItem('657:gys:kitap-font'))).toBe('palatino');
  // Belge içindeki seçici yazı tipini anında değiştirir
  const kare = page.frameLocator('[data-gys-belge-onizleme]');
  await kare.locator('#k-font').selectOption('verdana');
  expect(await kare.locator('body').evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Verdana');
  // Sayfa yenilenince seçim korunur
  await page.reload();
  await page.locator('[data-gys-kaynak-ac]').click();
  await expect(page.locator('[data-gys-kitap-font]')).toHaveValue('palatino');
});

test('deneme kitapçığı: ders başlığı ilk soruyla kalır ve sütuna sığan sorular bölünmez', async ({ page, browser }) => {
  await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-deneme-ac]').click();
  await page.locator('[data-gys-deneme-form] label', { hasText: 'sınavdaki gibi' }).click();
  await page.evaluate(() => {
    let tohum = 7;
    Math.random = () => {
      tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0;
      return tohum / 4294967296;
    };
  });
  await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
  await expect.poll(async () => (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')) ?? '').toContain('dk-soru');
  const html = (await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc'))!;
  // Yalnız ilk ders başlığı tüm genişliktedir; sonrakiler ilk sorunun içindedir (sayfa sonunda tek başına kalmaz).
  const ayri = (html.match(/<h2 class="dk-ders">/g) ?? []).length;
  const icte = (html.match(/<div class="dk-soru"><h2 class="dk-ders">/g) ?? []).length;
  expect(ayri - icte).toBe(1);
  expect(icte).toBeGreaterThan(0);
  // Kapakta soru çözme karekodu ve yönlendirme metni.
  expect(html).toMatch(/<div class="dk-qr"><svg/);
  expect(html).toContain('Bu konulardan test çözmek için karekodu taratınız');
  expect(html).toContain('gys.657.com.tr/?secim=');

  // Bir sütundan uzun soruların devamı sonraki sütunda kalabilir.
  const sayfa = await browser.newPage({ viewport: { width: 900, height: 1100 } });
  await sayfa.setContent(html);
  await sayfa.addStyleTag({ content: 'main.dk-sorular{width:190mm;height:240mm;column-count:2;column-fill:auto;column-gap:12mm;}' });
  const sutunaSigdigiHaldeBolunen = await sayfa.locator('.dk-sorular').evaluate((sayfalar) => {
    const sutunYuksekligi = sayfalar.clientHeight;
    return Array.from(sayfalar.querySelectorAll<HTMLElement>('.dk-soru')).flatMap((soru, sira) => {
      const parcalar = Array.from(soru.getClientRects()).filter((parca) => parca.height > 0);
      if (parcalar.length < 2) return [];
      const olcum = soru.cloneNode(true) as HTMLElement;
      Object.assign(olcum.style, {
        position: 'absolute',
        visibility: 'hidden',
        width: `${parcalar[0].width}px`,
      });
      document.body.append(olcum);
      const yukseklik = olcum.getBoundingClientRect().height;
      olcum.remove();
      return yukseklik <= sutunYuksekligi ? [sira + 1] : [];
    });
  });
  expect(sutunaSigdigiHaldeBolunen).toEqual([]);
  await expect(sayfa.locator('.dk-soru')).toHaveCount(80);
  await sayfa.close();
});
