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
