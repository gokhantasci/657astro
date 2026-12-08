import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import mufredat from '../src/data/gys-mufredat.json' with { type: 'json' };
import { dugumSorulari, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

// Resmî olarak yayımlanmış geçmiş sınav soruları (ÖDSGM). Veri testi: sunucu gerektirmez.
const dataDir = path.resolve(import.meta.dirname, '../src/data');
const tumDosyalar = fs.readdirSync(dataDir).filter((f) => /^gys-sorular.*\.json$/.test(f)).sort();
const cikmisDosyalar = tumDosyalar.filter((f) => /^gys-sorular-cikmis-\d{4}.*\.json$/.test(f));
const oku = (f: string): GysSoru[] => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
const tumSorular = tumDosyalar.flatMap(oku);

// ÜDS konu düğümleri sorulara bölüm yerine soruKimlikleri ile bağlanır; ikisi de ağaca bağlı sayılır.
function agacBolumleri(d: GysAgacDugum, acc = new Set<string>()) {
  d.bolumler?.forEach((b) => acc.add(b));
  (d as { soruKimlikleri?: string[] }).soruKimlikleri?.forEach((k) => acc.add('id:' + k));
  d.cocuklar?.forEach((c) => agacBolumleri(c, acc));
  return acc;
}
const bolumler = agacBolumleri((agac as { kok: GysAgacDugum }).kok);
const kanunlar = new Set((mufredat as { kanunlar: { id: string }[] }).kanunlar.map((k) => k.id));

test.describe('Çıkmış sınav soruları (ÖDSGM)', () => {
  test('dosyalar ayrıştırılır, her kayıt şemaya uyar ve ağaçtaki bir konuya bağlanır', () => {
    expect(cikmisDosyalar).toEqual(expect.arrayContaining(['gys-sorular-cikmis-2025.json', 'gys-sorular-cikmis-2023.json']));
    for (const f of cikmisDosyalar) {
      const sorular = oku(f);
      expect(sorular.length, f).toBeGreaterThan(100);
      for (const s of sorular) {
        const yer = `${f} ${s.id}`;
        for (const alan of ['id', 'kanun', 'bolum', 'seviye', 'tur', 'madde', 'surum', 'kaynak', 'soru', 'aciklama'] as const) {
          expect(typeof s[alan], `${yer} ${alan}`).toBe('string');
          expect((s[alan] as string).trim().length, `${yer} ${alan}`).toBeGreaterThan(0);
        }
        expect(s.tur, yer).toBe('cikmis');
        expect(['kolay', 'orta', 'zor', 'akademik', 'dip'], yer).toContain(s.seviye);
        expect(s.dogru, yer).toHaveLength(1);
        expect(s.yanlis.length, yer).toBeGreaterThanOrEqual(4);
        const siklar = [...s.dogru, ...s.yanlis].map((x) => x.trim().toLocaleLowerCase('tr-TR'));
        expect(new Set(siklar).size, `${yer} yinelenen şık`).toBe(siklar.length);
        expect(siklar.every((x) => x.length > 0), yer).toBe(true);
        // Pasif (kalite nedeniyle yayından alınmış) kayıtlar ağaçta aranmaz.
        if (!(s as { pasif?: boolean }).pasif) expect(bolumler.has(s.bolum) || bolumler.has('id:' + s.id), `${yer} bolum ${s.bolum}`).toBe(true);
        expect(kanunlar.has(s.kanun), `${yer} kanun ${s.kanun}`).toBe(true);
        expect(s.kaynak, yer).toMatch(/ÖDSGM/);
        expect(s.kaynak, yer).toMatch(/https:\/\/(cdn\.eba\.gov\.tr|odsgm\.meb\.gov\.tr)\//);
      }
    }
  });

  test('çıkmış sınav uyarlamaları ve çalışma soruları genel ders havuzlarına katılır', () => {
    const uyarlamalar = oku('gys-sorular-kurum-cikmis-uyarlanmis.json');
    const sinavlar = uyarlamalar.filter((s) => s.kaynakTuru === 'cikmis-uyarlanmis');
    expect(sinavlar.map((s) => s.kaynakKurum)).toEqual(expect.arrayContaining([
      'MEB AÖL', 'Atatürk Üniversitesi AÖF', 'MEB Personel Genel Müdürlüğü', 'İçişleri Bakanlığı / MEB ÖDSGM',
    ]));
    const havuz = dugumSorulari(agac.kok as GysAgacDugum, tumSorular);
    const havuzKimlikleri = new Set(havuz.map((s) => s.id));
    for (const bolum of ['ortak:inkilap-guvenlik', 'ortak:turkce-yazisma', 'ortak:halkla-iliskiler']) {
      expect(havuz.some((s) => s.bolum === bolum && s.tur === 'cikmis'), bolum).toBe(true);
      expect(sinavlar.some((s) => s.bolum === bolum), bolum).toBe(true);
    }
    for (const s of uyarlamalar) {
      expect(havuzKimlikleri.has(s.id), s.id).toBe(true);
      const calisma = s.kaynakSinav?.includes('çalışma soruları');
      // Soru türü motorun geçerli "cikmis-benzeri" değerini kullanır;
      // resmî çalışma / çıkmış sınav ayrımı kaynakTuru alanında korunur.
      expect(s.tur, s.id).toBe('cikmis-benzeri');
      expect(s.kaynakTuru, s.id).toBe(calisma ? 'resmi-calisma' : 'cikmis-uyarlanmis');
      expect(['ortak:inkilap-guvenlik', 'ortak:turkce-yazisma', 'ortak:halkla-iliskiler']).toContain(s.bolum);
      expect(s.dogru, s.id).toHaveLength(1);
      expect(s.yanlis.length, s.id).toBeGreaterThanOrEqual(4);
      expect(s.guven ?? 0, s.id).toBeGreaterThanOrEqual(85);
      expect(s.kaynak, s.id).toMatch(/https:\/\//);
    }
  });

  test('her son kategoride en az bir aktif soru vardır', () => {
    const bos: string[] = [];
    function gez(d: GysAgacDugum, yol: string[]) {
      const yeniYol = [...yol, d.ad];
      if (!d.cocuklar?.length && dugumSorulari(d, tumSorular).length === 0) {
        bos.push(yeniYol.join(' > '));
      }
      d.cocuklar?.forEach((c) => gez(c, yeniYol));
    }
    gez((agac as { kok: GysAgacDugum }).kok, []);
    expect(bos).toEqual([]);
  });

  test('kimlikler bütün soru paketlerinde tekildir', () => {
    const gorulen = new Map<string, string>();
    for (const f of tumDosyalar) {
      for (const s of oku(f)) {
        expect(gorulen.has(s.id), `${s.id} hem ${gorulen.get(s.id)} hem ${f}`).toBe(false);
        gorulen.set(s.id, f);
      }
    }
  });

  test('doğru şık, PDF son sayfasındaki cevap anahtarıyla eşleşir (örnekler)', () => {
    const s25 = new Map(oku('gys-sorular-cikmis-2025.json').map((s) => [s.id, s]));
    const s23 = new Map(oku('gys-sorular-cikmis-2023.json').map((s) => [s.id, s]));
    // 1. Grup Şube Müdürü A kitapçığı: 1-E, 52-D; 6. Grup Sosyal Çalışmacı A: 51-B.
    const ornekler: [Map<string, GysSoru>, string, string, string][] = [
      [s25, 'c25-gys1-1', 'Devletin temel amaç ve görevleri', '1. Grup Şube Müdürü S.1 (E)'],
      [s25, 'c25-gys1-52', 'altı aydan iki yıla', '1. Grup Şube Müdürü S.52 (D)'],
      [s25, 'c25-uds6-51', 'Otuz', 'ÜDS 6. Grup Sosyal Çalışmacı S.51 (B)'],
      // 19.08.2023 ÜDS 3. Grup Elektrik Teknikeri A kitapçığı: 39-C (DA seri motor)
      [s23, 'c23-uds3-39', 'DA seri motor', 'ÜDS 3. Grup Elektrik Teknikeri S.39 (C)'],
    ];
    for (const [harita, id, dogru, kaynak] of ornekler) {
      const s = harita.get(id);
      expect(s, id).toBeTruthy();
      expect(s!.dogru[0]).toBe(dogru);
      expect(s!.kaynak).toContain(kaynak);
    }
  });

  test('iptal edilen soru alınmamıştır (19.08.2023 ÜDS Avukat S.9)', () => {
    const s23 = oku('gys-sorular-cikmis-2023.json');
    expect(s23.some((s) => /ÜDS 1\. Grup Avukat S\.9 \(/.test(s.kaynak))).toBe(false);
  });
});

test('kitapçık araması yılı, unvanı ve sınav türünü birlikte süzer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/gys-app/sorular/#resmi-kitapciklar');

  const arsiv = page.locator('#resmi-kitapciklar');
  const ara = arsiv.getByRole('searchbox', { name: 'Kitapçıklarda ara' });
  const ilkOturum = arsiv.locator('details').filter({ hasText: '30.11.2025' });
  await ilkOturum.locator('summary').click();

  await ara.fill('2020 uds bilgisayar teknikeri');
  await expect(arsiv.getByRole('status')).toHaveText('2 arşiv kaydı');
  await expect(arsiv.locator('details:visible[open]')).toHaveCount(2);
  await expect(arsiv.getByRole('link', { name: /09\.12\.2020.*RAR/ })).toBeVisible();
  await expect(ilkOturum).toBeHidden();
  await expect(page.getByRole('searchbox', { name: 'Sorularda ara' })).toHaveValue('');

  await ara.fill('2025 yazi isleri muduru');
  await expect(arsiv.getByRole('status')).toHaveText('1 arşiv kaydı');
  await expect(ilkOturum.getByRole('link', { name: /Yazı İşleri Müdürü · A kitapçığı/ })).toBeVisible();
  await expect(ilkOturum.getByRole('link', { name: /Şube Müdürü · A kitapçığı/ })).toBeHidden();

  await ara.fill('eşleşmeyen unvan');
  await expect(arsiv.getByRole('status')).toHaveText('Aramanıza uygun kitapçık bulunamadı.');
  await ara.clear();
  await expect(arsiv.locator('details:visible[open]')).toHaveCount(1);
  await expect(ilkOturum).toHaveAttribute('open', '');
});

test('soru stüdyosu yazım kalıbını ve gerçek soru görünümünü gösterir', async ({ page }) => {
  await page.goto('/gys-app/studyo/');
  const rehber = page.getByRole('region', { name: 'Soru yazım rehberi' });
  await rehber.getByText('ÖDSGM soru kalıpları ve örnekler').click();
  await expect(rehber.getByText(/967 soru incelendi/)).toBeVisible();
  await expect(rehber.getByText(/aşağıdakilerden hangisi Personel ve Prensipler Genel Müdürlüğünün görevleri arasında/)).toBeVisible();

  const soru = page.locator('[data-gys-ekle-soru]');
  await soru.fill('1 sayılı Kararname m.8 (Birim) hükmüne göre, “Birimin görevleri şunlardır” arasında hangisi yer alır?');
  await page.locator('[data-gys-ekle-dogru]').fill('Birinci işlem');
  await page.locator('[data-gys-ekle-yanlis]').fill('İkinci işlem\nÜçüncü işlem\nDördüncü işlem\nBeşinci işlem');
  await rehber.getByRole('button', { name: 'Önizle ve biçimi denetle' }).click();
  await expect(rehber.getByText(/Başlığı parantezde veya tırnakta tekrarlamak/)).toBeVisible();

  await soru.fill('Aşağıdakilerden hangisi **Personel ve Prensipler Genel Müdürlüğünün görevleri** arasında yer almaz?');
  await rehber.getByRole('button', { name: 'Önizle ve biçimi denetle' }).click();
  const onizleme = rehber.locator('#gys-soru-onizleme');
  await expect(onizleme.getByRole('status')).toHaveText('Olumsuz kök');
  await expect(onizleme.locator('strong')).toHaveText('Personel ve Prensipler Genel Müdürlüğünün görevleri');
  await expect(onizleme.locator('u')).toHaveText('yer almaz?');
  await expect(onizleme.locator('ol li')).toHaveCount(5);
});
