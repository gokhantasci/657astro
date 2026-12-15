import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { dugumBul, dugumSorulari, resmiDenemePlani, soruyuHazirla, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

const { kok } = JSON.parse(readFileSync('src/data/gys-agac.json', 'utf8')) as { kok: GysAgacDugum };
const havuz = JSON.parse(readFileSync('public/dosyalar/gys-sorular-havuz.json', 'utf8')) as GysSoru[];
const gida = 'uds-muhendis-gida';
const mimar = 'uds-mimar';
const gys = ['adli-destek-muduru', 'adli-destek-mudur-yardimcisi'];
const uds = ['uds-sosyal-calismaci', 'uds-psikolog', 'uds-pedagog'];
const gidaKota = [8, 10, 5, 4, 3, 2, 2, 2, 12];
const mimarKota = [3, 6, 10, 10, 10, 5, 4];
const yeniAlanKotalari: Record<string, { kod: string; eklenen: number[]; ilan: number[] }> = {
  'uds-sosyal-calismaci': { kod: 'sc', eklenen: [4, 4, 4, 4, 4, 4, 4, 7], ilan: [4, 4, 4, 4, 4, 4, 4, 8] },
  'uds-psikolog': { kod: 'psi', eklenen: [2, 2, 4, 5, 5, 4, 3, 5], ilan: [4, 4, 5, 5, 5, 4, 4, 5] },
  'uds-pedagog': { kod: 'ped', eklenen: [3, 5, 4, 4, 5, 4, 4, 4], ilan: [5, 5, 5, 4, 5, 4, 4, 4] },
};
const seed = (baslangic: number) => () => {
  baslangic = (Math.imul(baslangic, 1664525) + 1013904223) >>> 0;
  return baslangic / 4294967296;
};

for (const id of [gida, mimar, ...gys, ...uds]) {
  test(`${id} için 100 tohumda ilan ve alt kota dağılımı`, () => {
    const dugum = dugumBul(kok, id)!;
    const adaylar = dugumSorulari(dugum, havuz);
    const alan = dugum.cocuklar!.find((d) => d.id.endsWith('-alan'))!;
    const teknik = id === gida || id === mimar;
    const gysMi = gys.includes(id);
    const yeniAlan = yeniAlanKotalari[id];
    if (teknik) {
      expect(alan.cocuklar!.map((d) => d.soruKotasi)).toEqual(id === gida ? gidaKota : mimarKota);
      expect(dugumSorulari(alan, adaylar).filter((s) => s.id.startsWith('uds-ozgun-'))).toHaveLength(48);
    }
    const aile = alan.cocuklar!.find((d) => /-aile-kadin$|-k12-aile-ve-kadin/.test(d.id));
    const cocuk = alan.cocuklar!.find((d) => /-cocuk$|-k11-cocuk-hukukuna/.test(d.id));
    if (yeniAlan) {
      const meslek = alan.cocuklar!.slice(0, 8);
      expect(meslek.map((d) => d.soruKotasi)).toEqual(yeniAlan.ilan);
      const soruOnEki = `uds-ozgun-${yeniAlan.kod}-`;
      const kayitlar = meslek.map((d) => dugumSorulari(d, adaylar).filter((s) => s.id.startsWith(soruOnEki)));
      expect(kayitlar.map((sorular) => sorular.length)).toEqual(yeniAlan.eklenen);
      for (const s of kayitlar.flat()) {
        expect(s.bolum).toBe(`uds:${id.slice(4)}`);
        expect(s.kaynakTuru).toBe('ozgun');
        expect(s.kaynak).toMatch(/^https:\/\//);
        expect(s.kaynakKurum).toBeTruthy();
        expect(s.dogruGerekce).toBeTruthy();
        expect(s.dogru).toHaveLength(1);
        expect(s.yanlis).toHaveLength(4);
        expect(Object.keys(s.yanlisGerekceler ?? {}).sort()).toEqual([...s.yanlis].sort());
      }
    }
    if (!teknik) {
      expect(aile!.cocuklar!.map((d) => d.soruKotasi)).toEqual(gysMi ? [2, 2, 1, 1, 1] : [1, 1, 1, 1, 1]);
      expect(cocuk!.soruKotasi).toBe(gysMi ? 7 : 5);
      expect(cocuk!.cocuklar!.map((d) => d.soruKotasi)).toEqual([undefined, undefined, undefined, undefined]);
      const normlar = ['4787', '6284', '6284-uygulama-yon', '6284-sonim-yon', '6284-teknik-takip-yon'];
      aile!.cocuklar!.forEach((norm, i) => {
        expect(dugumSorulari(norm, adaylar).every((s) => s.maddeler?.every((m) => m.kanun === normlar[i]))).toBe(true);
      });
    }
    for (let tohum = 1; tohum <= 100; tohum += 1) {
      const rng = seed(tohum);
      const plan = resmiDenemePlani(dugum, adaylar, rng);
      expect(new Set(plan.sorular.map((s) => s.id)).size).toBe(plan.sorular.length);
      expect(plan.resmiAdet).toBe(gysMi ? 80 : 60);
      const alanAdet = plan.tabakalar.filter((d) => d.grup === alan.id).reduce((t, d) => t + d.secilen, 0);
      expect(plan.tam).toBe(true);
      expect(alanAdet).toBe(48);
      expect(plan.sorular.length - alanAdet).toBe(gysMi ? 32 : 12);
      expect(plan.tabakalar.every((d) => d.kota === d.secilen)).toBe(true);
      for (const soru of plan.sorular) {
        const hazir = soruyuHazirla(soru, 'klasik', rng);
        expect(hazir.dogruHarfler).toHaveLength(1);
        expect(new Set(hazir.siklar.map((s) => s.metin.toLocaleLowerCase('tr').trim())).size).toBe(5);
        expect(soru.dogru).toContain(hazir.siklar.find((s) => s.harf === hazir.dogruHarfler[0])?.metin);
      }
    }
    if (teknik || yeniAlan) {
      const eksik = resmiDenemePlani(dugum, adaylar.filter((s) => !s.id.startsWith('uds-ozgun-')));
      expect(eksik.tam).toBe(false);
      if (yeniAlan) {
        expect(eksik.sorular).toHaveLength(60 - yeniAlan.eklenen.reduce((a, b) => a + b, 0));
      }
    }
  });
}

const iyuk = '/gys-app/sinav/yazi-isleri-muduru/yazi-isleri-muduru-alan/yim-2577-iyuk/';
const aileRota = '/gys-app/sinav/adli-destek-muduru/adli-destek-muduru-alan/admm-aile-kadin/';
const pdfTurleri = [
  ['mevzuat', iyuk], ['sureler', iyuk], ['cezalar', aileRota], ['kartlar-indir', iyuk], ['kitapcik', iyuk],
] as const;

for (const [tur, rota] of pdfTurleri) {
  test(`gerçek A4 PDF indirme: ${tur}`, async ({ page }, bilgi) => {
    await page.goto(rota);
    await page.locator('[data-gys-kaynak-ac]').click();
    if (tur === 'kitapcik') {
      await page.locator('[data-gys-deneme-ac]').click();
      await page.locator('[name="kitapcik-adet"]').fill('99999');
      await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
      await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('Havuz sınırı.');
      const belge = page.frameLocator('[data-gys-belge-onizleme]');
      const kimlikler = await belge.locator('.dk-kok[data-soru-id]').evaluateAll((kokler) =>
        kokler.map((k) => k.getAttribute('data-soru-id')));
      expect(kimlikler.length).toBeGreaterThan(0);
      expect(new Set(kimlikler).size).toBe(kimlikler.length);
      await expect(belge.locator('.dk-anahtar li')).toHaveCount(kimlikler.length);
    } else {
      await page.locator(`[data-gys-belge="${tur}"]`).click();
    }
    const bekle = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PDF indir', exact: true }).click();
    const sonuc = await bekle;
    expect(sonuc.suggestedFilename()).toMatch(/\.pdf$/);
    const yol = bilgi.outputPath(`${tur}.pdf`);
    await sonuc.saveAs(yol);
    const bayt = readFileSync(yol);
    expect(bayt.subarray(0, 5).toString()).toBe('%PDF-');
    expect(bayt.toString('latin1')).toMatch(/\/MediaBox\s*\[0 0 595\.28 841\.89\]/);
    const ac = page.getByRole('link', { name: 'PDF dosyasını aç' });
    await expect(ac).toBeVisible();
    const mime = await ac.evaluate(async (a) => (await fetch((a as HTMLAnchorElement).href)).headers.get('content-type'));
    expect(mime).toBe('application/pdf');
  });
}

test('eksik ÜDS havuzunda ilan adedi pratik kitapçık olarak açılır ve genel konuda mevzuat gizlidir', async ({ page }) => {
  await page.goto('/gys-app/sinav/uds-tekniker-insaat/');
  await page.locator('[data-gys-kaynak-ac]').click();
  await page.locator('[data-gys-deneme-ac]').click();
  await expect(page.locator('[data-gys-deneme-form]')).not.toContainText('sınavdaki gibi');
  await page.locator('[name="kitapcik-adet"]').fill('60');
  await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
  await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('Konu pratiği.');
  const teknik = dugumBul(kok, gida)!.cocuklar!.find((g) => g.id.endsWith('-alan'))!.cocuklar![0];
  await page.goto(`/gys-app/sinav/${gida}/${gida}-alan/${teknik.id}/`);
  await page.locator('[data-gys-kaynak-ac]').click();
  await expect(page.locator('[data-gys-belge="mevzuat"]')).toHaveCount(0);
});

for (const id of uds) {
  test(`${id} tarayıcıda ilan kotasına göre 60 soruluk kitapçık açar`, async ({ page }) => {
    await page.goto(`/gys-app/sinav/${id}/`);
    await page.locator('[data-gys-kaynak-ac]').click();
    await page.locator('[data-gys-deneme-ac]').click();
    await page.locator('[data-gys-deneme-form] label', { hasText: 'sınavdaki gibi' }).click();
    await page.getByRole('button', { name: 'Kitapçığı oluştur', exact: true }).click();
    await expect(page.locator('[data-gys-belge-bilgi]')).toContainText('60 soruluk deneme kitapçığı');
    await expect(page.locator('[data-gys-belge-bilgi]')).not.toContainText('Konu pratiği.');
    const belge = page.frameLocator('[data-gys-belge-onizleme]');
    await expect(belge.locator('.dk-kok[data-soru-id]')).toHaveCount(60);
    await expect(belge.locator('.dk-anahtar li')).toHaveCount(60);
  });
}

test('özgün alan sorusunun açıklaması ve akademik kaynağı yayımlanır', async ({ page }) => {
  const id = 'uds-ozgun-psi-01-01';
  const soru = havuz.find((s) => s.id === id)!;
  await page.goto(`/gys-app/soru/${id}/`);
  await page.getByText('Cevabı ve açıklamayı göster').click();
  await expect(page.locator('.gys-cevap__ic')).toContainText(soru.dogru[0]);
  await expect(page.getByRole('link', { name: /Kaynağı aç/ })).toHaveAttribute('href', soru.kaynak);
  expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')).toContain(soru.kaynak);
});
