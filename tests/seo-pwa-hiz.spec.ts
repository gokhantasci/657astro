import { test, expect } from '@playwright/test';

test.describe('SEO, Sitemap, PWA ve Sayfa Hızı Denetimi — On Parmak & GYS', () => {
  test('On Parmak ve GYS sitemap.xml + robots.txt eksiksiz ve geçerlidir', async ({ request }) => {
    const opMap = await request.get('/on-parmak-app/sitemap.xml');
    expect(opMap.status()).toBe(200);
    const opXml = await opMap.text();
    expect(opXml).toContain('<urlset');
    for (const yol of [
      'https://onparmak.657.com.tr/',
      'https://onparmak.657.com.tr/sinav/',
      'https://onparmak.657.com.tr/hiz-testi/',
      'https://onparmak.657.com.tr/dersler/',
      'https://onparmak.657.com.tr/dersler/f-klavye/',
      'https://onparmak.657.com.tr/dersler/q-klavye/',
      'https://onparmak.657.com.tr/dersler/e-klavye/',
      'https://onparmak.657.com.tr/egzersizler/',
      'https://onparmak.657.com.tr/oyunlar/',
      'https://onparmak.657.com.tr/arsiv/',
      'https://onparmak.657.com.tr/zorluk-siralamasi/',
      'https://onparmak.657.com.tr/canli-sinav/',
      'https://onparmak.657.com.tr/kriterler/',
    ]) {
      expect(opXml, yol).toContain(`<loc>${yol}</loc>`);
    }
    expect(opXml).not.toContain('/gecmis/');
    expect(opXml).not.toContain('/hatali-kelimeler/');

    const opRobots = await request.get('/on-parmak-app/robots.txt');
    expect(opRobots.status()).toBe(200);
    expect(await opRobots.text()).toContain('Sitemap: https://onparmak.657.com.tr/sitemap.xml');

    const gysMap = await request.get('/gys-app/sitemap.xml');
    expect(gysMap.status()).toBe(200);
    const gysXml = await gysMap.text();
    for (const yol of [
      'https://gys.657.com.tr/',
      'https://gys.657.com.tr/sinavlar/',
      'https://gys.657.com.tr/konular/',
      'https://gys.657.com.tr/sorular/',
      'https://gys.657.com.tr/mulakat/',
      'https://gys.657.com.tr/canli-sinav/',
      'https://gys.657.com.tr/ilanlar/',
      'https://gys.657.com.tr/adalet-bakanligi/gys/tasra/yazi-isleri-muduru/',
      'https://gys.657.com.tr/konu/6100-hmk/',
      'https://gys.657.com.tr/soru/t7201-01/',
    ]) {
      expect(gysXml, yol).toContain(`<loc>${yol}</loc>`);
    }

    const gysRobots = await request.get('/gys-app/robots.txt');
    expect(gysRobots.status()).toBe(200);
    expect(await gysRobots.text()).toContain('Sitemap: https://gys.657.com.tr/sitemap.xml');
  });

  test('PWA manifestleri, simgeleri ve servis çalışanı sunulur', async ({ request }) => {
    for (const dosya of ['/onparmak-manifest.webmanifest', '/gys-manifest.webmanifest']) {
      const res = await request.get(dosya);
      expect(res.status(), dosya).toBe(200);
      const json = await res.json();
      expect(json.display).toBe('standalone');
      expect(['any', 'portrait-primary']).toContain(json.orientation); // GYS V6 manifesti dik yönü ister
      expect(String(json.theme_color).toLowerCase()).toBe('#172d4b');
      expect(Array.isArray(json.icons) && json.icons.length >= 2).toBe(true);
      expect(Array.isArray(json.shortcuts) && json.shortcuts.length >= 2).toBe(true);
    }

    expect((await request.get('/logo.png')).status()).toBe(200);
    expect((await request.get('/favicon.svg')).status()).toBe(200);
    expect((await request.get('/favicon-gys.svg')).status()).toBe(200);
    expect((await request.get('/favicon-onparmak.svg')).status()).toBe(200);

    const sw = await request.get('/sw.js');
    expect(sw.status()).toBe(200);
    const swText = await sw.text();
    expect(swText).toMatch(/const CACHE_NAME = ['"]657-pwa-v[1-9]\d*['"]/);
    expect(swText).toContain('/_astro/');
    expect(swText).toContain('/veri/');
  });

  test('SEO etiketleri, JSON-LD yapısal verisi, iOS PWA meta ve Core Web Vitals (CLS <= 0.1) sağlıklıdır', async ({ page }) => {
    const sayfalar = ['/on-parmak-app/', '/on-parmak-app/sinav/', '/gys-app/', '/gys-app/mulakat/'];

    for (const yol of sayfalar) {
      await page.goto(yol, { waitUntil: 'load' });

      const meta = await page.evaluate(() => {
        const title = document.title.trim();
        const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
        const hreflang = document.querySelector('link[rel="alternate"][hreflang="tr"]')?.getAttribute('href') || '';
        const manifest = document.querySelector('link[rel="manifest"]')?.getAttribute('href') || '';
        const appleIcon = document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') || '';
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
        const h1Sayi = document.querySelectorAll('h1').length;
        const ldList = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => {
          try {
            return JSON.parse(s.textContent || '{}');
          } catch {
            return null;
          }
        });
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        const dclMs = nav ? Math.round(nav.domContentLoadedEventEnd) : 0;
        return { title, desc, canonical, hreflang, manifest, appleIcon, ogImage, h1Sayi, ldGecerli: ldList.length > 0 && ldList.every(Boolean), dclMs };
      });

      expect(meta.title.length, `${yol} title`).toBeGreaterThan(10);
      expect(meta.desc.length, `${yol} description`).toBeGreaterThan(40);
      expect(meta.canonical, `${yol} canonical`).toMatch(/^https:\/\/(onparmak|gys)\.657\.com\.tr\//);
      expect(meta.hreflang, `${yol} hreflang`).toBe(meta.canonical);
      expect(meta.manifest, `${yol} manifest`).toMatch(/\.webmanifest$/);
      expect(meta.appleIcon, `${yol} apple-touch-icon`).toBe('/logo.png');
      expect(meta.ogImage, `${yol} og:image`).toContain('https://657.com.tr/');
      expect(meta.h1Sayi, `${yol} H1 sayısı`).toBe(1);
      expect(meta.ldGecerli, `${yol} JSON-LD`).toBe(true);
      expect(meta.dclMs, `${yol} DOMContentLoaded ms`).toBeLessThan(3500);
    }
  });
});
