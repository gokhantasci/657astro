import { test, expect } from '@playwright/test';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import strateji from '../src/data/seo-strateji.json' with { type: 'json' };
import aracKatalog from '../src/data/araclar.json' with { type: 'json' };

test.describe('Site geneli rakip analizi ve en fazla 3 hedef anahtar kelime doğrulaması', () => {
  test('seo-strateji.json site geneli, dikeyler ve hizmetler 1..3 anahtar kelime sınırına uyar', () => {
    expect(strateji.siteGeneli.anaHedefler.length).toBeGreaterThanOrEqual(1);
    expect(strateji.siteGeneli.anaHedefler.length).toBeLessThanOrEqual(3);
    expect(strateji.dikeyler.length).toBeGreaterThanOrEqual(9);
    for (const d of strateji.dikeyler) {
      expect(d.hedefAnahtarlar.length, d.id).toBeGreaterThanOrEqual(1);
      expect(d.hedefAnahtarlar.length, d.id).toBeLessThanOrEqual(3);
      expect(d.anaRakipler.length, d.id).toBeGreaterThanOrEqual(1);
    }
    expect(strateji.hizmetler.length).toBeGreaterThanOrEqual(20);
    for (const h of strateji.hizmetler) {
      expect(h.anahtarKelimeler.length, h.id).toBeGreaterThanOrEqual(1);
      expect(h.anahtarKelimeler.length, h.id).toBeLessThanOrEqual(3);
    }
  });

  test('203 aracın ve tüm izlenen haberlerin tamamı 1..3 hedef anahtar kelime taşır', () => {
    expect(aracKatalog.araclar.length).toBeGreaterThanOrEqual(203);
    for (const a of aracKatalog.araclar) {
      expect(a.hedefAnahtarlar.length, a.id).toBeGreaterThanOrEqual(1);
      expect(a.hedefAnahtarlar.length, a.id).toBeLessThanOrEqual(3);
    }

    const yazilar = execSync('git ls-files src/content/yazilar/*.md', { encoding: 'utf8' })
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    expect(yazilar.length).toBeGreaterThanOrEqual(413);
    for (const dosya of yazilar) {
      const fm = readFileSync(dosya, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      expect(fm, dosya).toMatch(/^odakAnahtar:\s*"?.+/m);
      const m = fm.match(/^hedefAnahtarlar:\s*\[([^\]]*)\]/m);
      // Anahtar kelimenin içinde virgül olabilir; yalnız tırnaklı öğeler sayılır.
      const liste = m ? [...m[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => (x[1] ?? x[2]).trim()).filter(Boolean) : [];
      expect(liste.length, dosya).toBeGreaterThanOrEqual(1);
      expect(liste.length, dosya).toBeLessThanOrEqual(3);
    }
  });

  test('anasayfa, hizmet, araç, subdomain ve yazı sayfaları <= 3 yapısal anahtar kelime yayar', async ({ page, request }) => {
    const semalar = async (yol: string) => {
      await page.goto(yol);
      const metinler = await page.locator('script[type="application/ld+json"]').allTextContents();
      return metinler.flatMap((t) => JSON.parse(t));
    };

    const homeSchemas = await semalar('/');
    const org = homeSchemas.find((s) => s['@type'] === 'Organization');
    expect(Array.isArray(org?.knowsAbout)).toBe(true);
    expect(org.knowsAbout.length).toBeGreaterThanOrEqual(5);
    const website = homeSchemas.find((s) => s['@type'] === 'WebSite');
    expect(website?.keywords).toContain('memur maaş hesaplama');
    expect(website?.keywords.split(',').length).toBeLessThanOrEqual(3);

    for (const yol of ['/memur-maas-hesaplama/', '/kesinlesme/', '/udf-editor/']) {
      const sc = await semalar(yol);
      const app = sc.find((s) => s['@type'] === 'WebApplication');
      expect(app?.keywords, yol).toBeTruthy();
      expect(app.keywords.split(',').length, yol).toBeLessThanOrEqual(3);
      expect(app?.about?.length, yol).toBeLessThanOrEqual(3);
    }

    for (const yol of ['/on-parmak-app/', '/gys-app/']) {
      const sc = await semalar(yol);
      const app = sc.find((s) => s['@type'] === 'WebApplication');
      expect(app?.keywords, yol).toBeTruthy();
      expect(app.keywords.split(',').length, yol).toBeLessThanOrEqual(3);
    }

    const articleSchemas = await semalar('/onparmak-657-klavye-sinavi-ve-ders-platformu-yayinda/');
    const wp = articleSchemas.find((s) => s['@type'] === 'WebPage');
    expect(wp?.keywords.split(',').length).toBeLessThanOrEqual(3);

    const llms = await request.get('/llms.txt');
    expect(llms.status()).toBe(200);
    const llmsTxt = await llms.text();
    expect(llmsTxt).toContain('memur maaş hesaplama');
    expect(llmsTxt).toContain('on parmak klavye sınavı');
  });
});
