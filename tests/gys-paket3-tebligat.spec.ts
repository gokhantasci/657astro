import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { rastgeleSoruKitapcikHtml, kartlarKitapcikHtml, surelerTablosuHtml } from '../src/lib/gys-belge-uretici';

const ROOT = path.resolve(import.meta.dirname, '..');
const aktifSorular = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/dosyalar/gys-sorular-havuz.json'), 'utf8'));
const tebligatSorular = aktifSorular.filter((q: { kanun: string }) => q.kanun === '7201');
const kartlar = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/gys-kartlar.json'), 'utf8'));
const sureler = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/gys-sureler.json'), 'utf8'));
const tebligatSayfasi = '/gys-app/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/yazi-isleri-muduru-alan/yim-tebligat/';

test.describe('Paket 3: Tebligat kitapçığı, kartlar, süreler ve topluluk istatistik tutarlılığı', () => {
  test('fnd_46d51880 + fnd_2c794cde: 5/10/20/40/80/tümü kitapçık, kart ve süre tablosu baskı eşitliği', async () => {
    for (const n of [5, 10, 20, 40, 80, tebligatSorular.length]) {
      const { html, uretilenSayi } = rastgeleSoruKitapcikHtml(tebligatSorular, n, {
        kategoriAd: '7201 Tebligat Kanunu',
        kategoriYol: '7201 Tebligat',
        tarih: '16/12/2026',
      });
      expect(uretilenSayi).toBe(Math.min(n, tebligatSorular.length));
      expect(html).not.toMatch(/\b[A-E]\s*(?:şıkkında|şıkkıdır|seçeneğinde|seçeneğidir)\b/i);
    }

    const tebKartlar = kartlar.filter((k: { id: string }) =>
      ['krt-7201-tuzel-vekil', 'krt-7201-usul-ayni-konut', 'krt-7201-m21', 'krt-7201-mazbata'].includes(k.id),
    );
    const kartHtml = kartlarKitapcikHtml(tebKartlar, { kategoriAd: '7201', kategoriYol: '7201', tarih: '16/12/2026' });
    expect(kartHtml).toContain('sanıklara tebliğine ilişkin özel hükümler saklıdır');
    expect(kartHtml).toContain('yalnız adreste bulunmama hâlinde ve mümkün oldukça');
    expect(kartHtml).not.toMatch(/muhatabın lehine|muhatap lehine/i);

    const tebSureler = sureler.filter((s: { id: string }) =>
      ['sur-7201-25a', 'sur-7201-35-son', 'sur-tebligat-yon-33-saklama', 'sur-tebligat-yon-33-ihbarname'].includes(s.id),
    );
    const sureHtml = surelerTablosuHtml(tebSureler, { kategoriAd: '7201', kategoriYol: '7201', tarih: '16/12/2026' });
    expect(sureHtml).toContain('1 Aralık');
    expect(sureHtml).toContain('7201 s.K. m.35/son');
    expect(sureHtml).toContain('Tebligat Yönetmeliği m.33/1');
    expect(sureHtml).toContain('Tebligat Yönetmeliği m.33/2');
  });

  test('fnd_7f836510: Tebligat sayfasında izole 60 geçmiş + 5 bu yıl (4 doğru) fixture ve ağ hatasında Bilinmiyor davranışı', async ({ page }) => {
    const tId = tebligatSorular[0].id;
    const tId2 = tebligatSorular[1].id;

    // 1. İzole fixture: 60 geçmiş + 5 bu yıl (4 doğru / 1 yanlış) = 65 toplam (40 doğru -> %62), yıllık 5 (%80)
    await page.route('**/_657-servis/api/platform-sayac', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          gys: { bugun: 5, buHafta: 5, buAy: 5, buYil: 5, buYilDogru: 4, buYilOran: 80, toplam: 65, toplamDogru: 40, toplamOran: 61.5, yil: 2026, saatDilimi: 'Europe/Istanbul' },
        }),
      }),
    );
    await page.route('**/_657-servis/api/gys/soru', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          yil: 2026,
          saatDilimi: 'Europe/Istanbul',
          sorular: { [tId]: { cozum: 64, dogru: 40, yanlis: 24 }, [tId2]: { cozum: 1, dogru: 0, yanlis: 1 } },
          buYilSorular: { [tId]: { cozum: 4, dogru: 4, yanlis: 0 }, [tId2]: { cozum: 1, dogru: 0, yanlis: 1 } },
        }),
      }),
    );

    const resp = await page.goto(tebligatSayfasi);
    expect(resp?.status()).toBe(200);
    await expect(page.locator('[data-gki-t-yil]')).toContainText('Kategori (2026): 5 çözüm, %80 doğru');
    await expect(page.locator('[data-gki-t-kategori]')).toContainText('Kategori tüm zamanlar: 65 çözüm, %62 doğru (40/65)');
    await expect(page.locator('[data-gki-t-donem]')).toContainText('Tüm GYS platformu (2026, TSİ)');
    await expect(page.locator('[data-gki-t-donem]')).toContainText('Tüm zamanlar 65');

    // 2. Ağ hatası senaryosu: asla 0 göstermemeli, Bilinmiyor göstermeli; kullanıcı yerel verisi korunmalı
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await page.route('**/_657-servis/api/platform-sayac', (route) => route.abort('failed'));
    await page.route('**/_657-servis/api/gys/soru', (route) => route.abort('failed'));
    await page.reload();
    await expect(page.locator('[data-gki-t-yil]')).toContainText('Bilinmiyor');
    await expect(page.locator('[data-gki-t-kategori]')).toContainText(/Bilinmiyor/i);
    await expect(page.locator('[data-gki-t-donem]')).toContainText(/Bilinmiyor/i);
  });

  test('Tebligat sayfası eski çözüm sayısını korur ve eksik doğruluk oranını açıklar', async ({ page }) => {
    const id = tebligatSorular[0].id;
    await page.route('**/_657-servis/api/platform-sayac', route => route.fulfill({
      json: {
        gys: {
          bugun: 2, buHafta: 52, buAy: 52, buYil: 52, buYilDogru: 1, buYilOran: null,
          buYilSonucuBilinmeyen: 50, toplam: 52, toplamDogru: 33, toplamOran: 63.5, yil: 2026,
        },
      },
    }));
    await page.route('**/_657-servis/api/gys/soru', route => route.fulfill({
      json: {
        yil: 2026, sorular: { [id]: { cozum: 52, dogru: 33, yanlis: 19 } },
        buYilSorular: { [id]: { cozum: 52, dogru: 1, yanlis: 1, sonucuBilinmeyen: 50, oran: null } },
      },
    }));

    const response = await page.goto(tebligatSayfasi);
    expect(response?.status()).toBe(200);
    await expect(page.locator('[data-gki-t-yil]')).toHaveText('Kategori (2026): 52 çözüm · doğruluk verisi eksik');
    await expect(page.locator('[data-gki-t-kategori]')).toContainText('52 çözüm · %63 doğru (33/52)');
    await expect(page.locator('[data-gki-t-donem]')).toContainText('Bu yıl 52 (doğruluk verisi eksik)');
  });
});
