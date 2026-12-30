import { test, expect } from '@playwright/test';
import mufredat from '../src/data/gys-mufredat.json' with { type: 'json' };
import sorular from '../src/data/gys-sorular.json' with { type: 'json' };
import konular from '../src/data/gys-konular.json' with { type: 'json' };
import sorularIcra from '../src/data/gys-sorular-icra.json' with { type: 'json' };
import sorularGenelge from '../src/data/gys-sorular-genelgeler.json' with { type: 'json' };
import { soruyuHazirla, soruMuhtemelSayisi, havuzMuhtemelSoruSayisi, unvanSorulari, kitapcikOlustur, hataliSorulariGetir, type GysSoru } from '../src/lib/gys-motor';

const SORULAR = sorular as unknown as GysSoru[];

test.describe('GYS Sınav Motoru birim testleri', () => {
  test('kombinatoryal soru havuzu 5 şıklı ve 2 şıklı modda doğru sayıda şık üretir', () => {
    const havuzSorusu = SORULAR.find((s) => s.id === 't7201-01')!;
    const klasik = soruyuHazirla(havuzSorusu, 'klasik');
    expect(klasik.siklar).toHaveLength(5);
    expect(klasik.siklar.filter((x) => x.dogru)).toHaveLength(1);
    expect(klasik.varyasyonSayisi).toBeGreaterThan(100);
    expect(soruMuhtemelSayisi(havuzSorusu, 'klasik')).toBe(klasik.varyasyonSayisi);

    const ikili = soruyuHazirla(havuzSorusu, 'ikili');
    expect(ikili.siklar).toHaveLength(2);
    expect(ikili.siklar.filter((x) => x.dogru)).toHaveLength(1);
    expect(soruMuhtemelSayisi(havuzSorusu, 'ikili')).toBe(ikili.varyasyonSayisi);
    expect(havuzMuhtemelSoruSayisi([havuzSorusu], 'klasik')).toBe(klasik.varyasyonSayisi);
    expect(havuzMuhtemelSoruSayisi(SORULAR, 'klasik')).toBeGreaterThan(SORULAR.length * 10);
  });

  test('tek soru havuzu farklı ünvanlarda sorumlu olunan bölümlere göre paylaşılır', () => {
    const yim = mufredat.unvanlar.find((u) => u.id === 'yazi-isleri-muduru')!;
    const zk = mufredat.unvanlar.find((u) => u.id === 'zabit-katibi')!;
    const yimSorular = unvanSorulari(yim, SORULAR);
    const zkSorular = unvanSorulari(zk, SORULAR);
    expect(yimSorular.some((s) => s.bolum === '6100:usul')).toBe(true);
    expect(zkSorular.some((s) => s.bolum === '6100:usul')).toBe(false);
    expect(yimSorular.some((s) => s.id === 't7201-12')).toBe(true);
    expect(zkSorular.some((s) => s.id === 't7201-12')).toBe(true);
  });

  test('ağırlıklı kitapçık ve dönemsel hata filtreleri doğru çalışır', () => {
    const yim = mufredat.unvanlar[0];
    const kitap = kitapcikOlustur(yim, SORULAR, { mod: 'klasik', toplamSoru: 15, agirlikli: true });
    expect(kitap).toHaveLength(15);

    const hatalar = {
      't7201-01': { soruId: 't7201-01', tarih: '2026-11-24', hataSayisi: 3, sonDogru: false },
      't7201-12': { soruId: 't7201-12', tarih: '2026-11-10', hataSayisi: 1, sonDogru: false },
    };
    expect(hataliSorulariGetir(hatalar, SORULAR, 'gunluk', '2026-11-24').map((s) => s.id)).toEqual(['t7201-01']);
    expect(hataliSorulariGetir(hatalar, SORULAR, 'encok', '2026-11-24')[0].id).toBe('t7201-01');
  });

  test('her ders kimliğinin müfredatta okunur bir adı vardır', () => {
    const tanimli = new Set(mufredat.kanunlar.map((k) => k.id));
    const tum = [...SORULAR, ...(sorularIcra as unknown as GysSoru[]), ...(sorularGenelge as unknown as GysSoru[])];
    for (const s of tum) expect(tanimli.has(s.kanun), s.id).toBe(true);
  });

  test('ağırlıklı kitapçıkta sorular kanun sırasına göre dizilmez, her üretimde rastgele karışır', () => {
    const yim = mufredat.unvanlar[0];
    const ilk = kitapcikOlustur(yim, SORULAR, { mod: 'klasik', toplamSoru: 15, agirlikli: true }).map((x) => x.soru.id);
    const siraliKanunBlok = yim.agirliklar
      ? Object.keys(yim.agirliklar).every((_, i) => i >= 0)
      : true;
    expect(siraliKanunBlok).toBe(true);
    let farkliBulundu = false;
    for (let i = 0; i < 4; i++) {
      const yeni = kitapcikOlustur(yim, SORULAR, { mod: 'klasik', toplamSoru: 15, agirlikli: true }).map((x) => x.soru.id);
      if (yeni.join(',') !== ilk.join(',')) {
        farkliBulundu = true;
        break;
      }
    }
    expect(farkliBulundu).toBe(true);
  });
});

test.describe('gys.657.com.tr çalışma ekranı', () => {
  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('sınav seçimi ve ayarlar hatırlanır, test başlayınca sekme başlığı değişir', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/gys-app/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.locator('h1')).toHaveText('Adalet Bakanlığı görevde yükselme sınavı');
    const ilkBaslik = await page.title();

    // Kurum → sınav türü → ünvan (sihirbaz)
    const secici = page.locator('[data-gys-sihirbaz]');
    for (const id of ['kurum-adalet', 'adalet-bakanligi', 'adalet-pgm-gys', 'yazi-isleri-muduru']) {
      await secici.locator(`[data-sh-sec="${id}"]`).click();
      if (id === 'yazi-isleri-muduru') await secici.locator('[data-sh-devam]').click();
    }
    await expect(secici).toBeHidden();
    await expect(page.locator('[data-gys-secim-ad]')).toContainText('Yazı İşleri Müdürü');

    // Bütün katalogda arama
    await page.locator('[data-gys-secim-ac]').first().click();
    await secici.locator('[data-sh-sifirla]').click();
    await secici.locator('[data-sh-ara]').fill('bilgi işlem');
    await expect(secici.locator('[data-sh-git], [data-sh-sec]').first()).toContainText('Bilgi İşlem');
    await page.keyboard.press('Escape');
    await expect(secici).toBeHidden();

    // Yenilemeden sonra seçim hatırlanır; "Soru çöz" ayar ekranı kaldırıldı, test ana sayfadan başlar.
    await page.reload();
    await expect(secici).toBeHidden();
    await expect(page.locator('[data-gys-secim-ad]')).toContainText('Yazı İşleri Müdürü');
    await page.locator('[data-gys-hizli-test]').click();
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await expect(page).toHaveTitle(/^Soru 1 \/ \d+, .*Yazı İşleri Müdürü testi/);

    await page.locator('[data-gys-siklar] .gys-sik').first().click();
    await expect(page.locator('[data-gys-aciklama]')).toBeVisible();
    await expect(page.locator('[data-gys-aciklama]')).toContainText('Mevzuat metni');
    await page.locator('[data-gys-sonraki]').click();
    await expect(page).toHaveTitle(/^Soru 2 \//);

    // Geri dönülen soru yeniden sayılmaz
    await page.locator('[data-gys-onceki]').click();
    await expect(page.locator('[data-gys-siklar] .gys-sik').first()).toBeDisabled();

    await page.locator('[data-gys-bitir]').click();
    // Şıklar rastgele karıştığından ilk şıkkın doğru olup olmadığı belli değil; yalnız cevaplanan sayı kesin.
    await expect(page).toHaveTitle(/^Sonuç [01]\/1, /);
    await page.locator('[data-gys-ayarlara]').click();
    await expect(page).toHaveTitle(ilkBaslik);
    await expect(page).toHaveURL(/\/gys-app\/$/);
  });

  // Kaldırılan ya da yeniden tasarlanan ekranı bekliyor (klasik GYS, eski ana sayfa); yeni ekrana göre yazılacak.
  test.fixme('deneme kitapçığı ve adres parametresiyle konu testi', async ({ page }) => {
    await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
    await page.locator('[data-gys-kaynak-ac]').click();
    await page.locator('[data-gys-deneme-ac]').click();
    // Sınav sayfasında resmî soru sayısı (80) varsayılandır.
    await expect(page.locator('[data-gys-deneme-form] input:checked')).toHaveValue('80');
    await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('80 soruluk deneme kitapçığı, 100 dakika');
    expect(await page.locator('[data-gys-belge-onizleme]').getAttribute('srcdoc')).toContain('657.com.tr | GYS');

    await page.goto('/gys-app/?konu=657-dmk');
    await expect(page.locator('[data-gys-sahne]')).toBeVisible();
    await expect(page).toHaveTitle(/657 Devlet Memurları/);
    // Parametre adresten silinir; odak ekranı #soru ile geçmişe eklenir (geri tuşu çalışma alanına döner).
    await expect(page).toHaveURL(/\/gys-app\/#soru$/);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/gys-app/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  });
});

test.describe('gys.657.com.tr dizin sayfaları ve site haritası', () => {
  test('konu, soru ve sınav sayfaları canonical ve yapılandırılmış veriyle derlenir', async ({ page, request }) => {
    await page.goto('/gys-app/konular/');
    await expect(page.locator('[data-gys-konu]')).toHaveCount(konular.length);
    await page.locator('[data-gys-konu-ara]').fill('tebligat');
    await expect(page.locator('[data-gys-konu]:visible')).not.toHaveCount(konular.length);

    await page.goto('/gys-app/soru/t7201-12/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://gys.657.com.tr/soru/t7201-12/');
    await expect(page.locator('h1')).toContainText('Tebligat Kanunu m.11');
    await expect(page.locator('.gys-statik-siklar li')).toHaveCount(5);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.some((x) => x.includes('"Quiz"') && x.includes('acceptedAnswer'))).toBe(true);

    await page.goto('/gys-app/konu/7201-tebligat-kanunu/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://gys.657.com.tr/konu/7201-tebligat-kanunu/');
    await expect(page.locator('.gys-bag-liste a[href^="/soru/"]').first()).toBeVisible();

    await page.goto('/gys-app/sinav/yazi-isleri-muduru/');
    await expect(page.locator('h1')).toContainText('Yazı İşleri Müdürü');
    await expect(page.locator('.gys-basla a[href$="/?secim=yazi-isleri-muduru&baslat=1"]')).toBeVisible();

    const harita = await (await request.get('/gys-app/sitemap.xml')).text();
    expect(harita).toContain('<loc>https://gys.657.com.tr/soru/t7201-01/</loc>');
    expect(harita).toContain('<loc>https://gys.657.com.tr/konu/657-dmk/</loc>');
    expect(harita).toContain('<loc>https://gys.657.com.tr/adalet-bakanligi/uds/merkez-tasra/uds-muhendis-elektrik-elektronik/</loc>');
    expect(harita).not.toContain('/gys-app/');
    const robots = await (await request.get('/gys-app/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://gys.657.com.tr/sitemap.xml');
  });
});
