import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import {
  aaFinansHtmlCoz,
  beklentiHaberiUret,
  beklentileriBirlestir,
  tcmbPkaMetniniCoz,
  type EnflasyonAktifDonem,
} from '../src/lib/enflasyon-anket';
import { enflasyonFarki } from '../src/lib/enflasyon';
import anketler from '../src/data/enflasyon-anketleri.json' with { type: 'json' };
import beklentiler from '../src/data/enflasyon-beklentileri.json' with { type: 'json' };

const ORNEK_TCMB_METIN = `
PİYASA KATILIMCILARI ANKETİ
Piyasa Katılımcıları Anketi | Kasım 2026
2026 yılı Kasım ayı Piyasa Katılımcıları Anketi, reel sektör ve finansal sektör temsilcilerinden oluşan 70 katılımcı tarafından yanıtlanmış ve sonuçlar katılımcıların yanıtları toplulaştırılarak değerlendirilmiştir(1).
(1) 2026 yılı Kasım ayı Piyasa Katılımcıları Anketi, 09– 11 Kasım 2026 tarihleri arasında uygulanmıştır.
5
Piyasa Katılımcıları Anketi | Kasım 2026
Tüketici enflasyonu beklentiniz nedir? (%)
1,09
0,84
3,58
30,04
24,04
23,57
18,02
12,15
Bankalararası döviz piyasası ABD Dolar kuru beklentiniz nedir? (TL)
50,7323
51,6146
60,7654
Yıllık cari işlemler dengesi beklentiniz nedir?
-46,1
-43,9
Yıllık GSYH büyüme beklentiniz nedir? (%)
2,9
3,9
Cari Ay Sonu BİST Repo ve Ters-Repo Pazarı'nda oluşan gecelik faiz oranı beklentiniz nedir? (%)
35,91
İlk Toplantı İkinci Toplantı
35,00
34,30
33,37
Önümüzdeki Para Politikası Kurulu toplantıları için politika faiz oranı beklentiniz nedir? (%)
`;

const ORNEK_AA_HTML = `<!doctype html><html><head>
<title>AA Finans&#x27;ın kasım ayı Enflasyon Beklenti Anketi sonuçlandı</title>
<meta property="article:published_time" content="2026-11-27T16:13:55.293" />
</head><body>
<h1>AA Finans&#x27;ın kasım ayı Enflasyon Beklenti Anketi sonuçlandı</h1>
<p>AA Finans'ın, TÜİK tarafından açıklanacak kasım enflasyon verilerine ilişkin beklenti anketi, 20 ekonomistin katılımıyla sonuçlandı. Ankete katılan ekonomistlerin kasım ayı aylık enflasyon beklentilerinin ortalaması yüzde 1,13 oldu. Ekonomistlerin kasım ayı için enflasyon beklentileri yüzde 0,80 ile yüzde 1,80 arasında yer aldı. Yıllık enflasyonun kasımda yüzde 30,10'a çıkması bekleniyor. Öte yandan, ekonomistlerin yıl sonu enflasyon beklentilerinin ortalaması yüzde 29,94 oldu.</p>
</body></html>`;

const ORNEK_DONEM: EnflasyonAktifDonem = {
  kayitTarihi: '2026-11-03',
  kaynakUrl: 'https://veriportali.tuik.gov.tr/tr/press/58291',
  endeksTabani: '2025=100',
  baslik: '2026 Temmuz - Aralık Dönemi',
  kisa: '2026 Temmuz-Aralık',
  baz_endeks: { yil: 2026, ay: 6, deger: 129.99 },
  toplu_sozlesme: { ad: '8. Dönem Toplu Sözleşmesi', yil: 2026, ay: 7, zam: 7 },
  sonraki_zam: { yil: 2027, ay: 1, zam: 5 },
  aylar: [
    { yil: 2026, ay: 7, degisim: 1.78, endeks: 132.31 },
    { yil: 2026, ay: 8, degisim: 1.84, endeks: 134.75 },
    { yil: 2026, ay: 9, degisim: 1.84, endeks: 137.23 },
    { yil: 2026, ay: 10, degisim: 2.58, endeks: 140.77 },
    { yil: 2026, ay: 11 },
    { yil: 2026, ay: 12 },
  ],
  kaynak: 'TÜİK',
};

test('tcmbPkaMetniniCoz ve aaFinansHtmlCoz anket verilerini eksiksiz ayıklar', () => {
  const tcmb = tcmbPkaMetniniCoz(ORNEK_TCMB_METIN, 'https://www.tcmb.gov.tr/pka.pdf', '2026-11-15', 'abc');
  expect(tcmb.yil).toBe(2026);
  expect(tcmb.ay).toBe(11);
  expect(tcmb.katilimci).toBe(70);
  expect(tcmb.anketTarihleri).toBe('09–11 Kasım 2026');
  expect(tcmb.cariAy).toBe(1.09);
  expect(tcmb.birAySonra).toBe(0.84);
  expect(tcmb.ikiAySonra).toBe(3.58);
  expect(tcmb.cariYilSonu).toBe(30.04);
  expect(tcmb.onIkiAySonra).toBe(24.04);
  expect(tcmb.dolarYilSonu).toBe(51.6146);
  expect(tcmb.politikaFaizi).toBe(35);

  const aa = aaFinansHtmlCoz(ORNEK_AA_HTML, 'https://www.aa.com.tr/tr/ekonomi/ornek/4140463');
  expect(aa.yil).toBe(2026);
  expect(aa.ay).toBe(11);
  expect(aa.yayinTarihi).toBe('2026-11-27');
  expect(aa.katilimci).toBe(20);
  expect(aa.aylikOrtalama).toBe(1.13);
  expect(aa.aylikMin).toBe(0.8);
  expect(aa.aylikMax).toBe(1.8);
  expect(aa.yillikBeklenti).toBe(30.1);
  expect(aa.yilSonuOrtalama).toBe(29.94);

  // Once sadece TCMB gelirse Kasim 1.09, Aralik 0.84 olur
  const sadeceTcmb = beklentileriBirlestir(ORNEK_DONEM, tcmb, null);
  expect(sadeceTcmb.aylar).toEqual([
    { yil: 2026, ay: 11, degisim: 1.09 },
    { yil: 2026, ay: 12, degisim: 0.84 },
  ]);

  // AA Finans gelince kapanan ay (Kasim) 1.13 olarak guncellenir, Aralik 0.84 kalir
  const birlesik = beklentileriBirlestir(ORNEK_DONEM, tcmb, aa);
  expect(birlesik.aylar).toEqual([
    { yil: 2026, ay: 11, degisim: 1.13 },
    { yil: 2026, ay: 12, degisim: 0.84 },
  ]);

  // Ayni ayin haberi guncellenirken date korunur, updated eklenir ve gecerli tablo uretilir
  const haber = beklentiHaberiUret({
    enflasyonAktif: ORNEK_DONEM,
    beklentiVeri: birlesik,
    tcmb,
    aa,
    katsayi: {
      memur_maas_aylik_katsayi: 1.575512,
      taban_aylik_katsayi: 25.794915,
      yan_odeme_katsayi: 0.499649,
      asgari_ucret: 28075.5,
      damga_orani_binde: 7.59,
    },
    sabitler: {
      bedelli_askerlik_gosterge: 300000,
      yeni_bedelli_askerlik_gosterge: 300000,
      muhtar_gosterge: 14750,
      seyyanen_zam_gosterge: 15965,
    },
    hesapla: enflasyonFarki,
    oncekiTarih: '2026-11-15',
  });
  expect(haber.markdown).toContain('<!-- 657:enflasyon-beklenti-otomatik -->');
  expect(haber.markdown).toContain('date: "2026-11-15"');
  expect(haber.markdown).toContain('updated: "2026-11-27"');
  expect(haber.markdown).not.toContain('| Gösterge | Beklenti |\n\n|---|---:|');
});

test('enflasyon farki robotu ve otomatik beklenti haberi canli anketlerle uyumludur', async ({ page }) => {
  await page.goto('/enflasyon-farki-hesaplama-robotu/');
  const beklenenKasim = beklentiler.aylar.find(a => a.yil === 2026 && a.ay === 11)?.degisim;
  const beklenenAralik = beklentiler.aylar.find(a => a.yil === 2026 && a.ay === 12)?.degisim;
  if (beklenenKasim !== null && beklenenKasim !== undefined) {
    await expect(page.locator('#ay-4')).toHaveValue(beklenenKasim.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }
  if (beklenenAralik !== null && beklenenAralik !== undefined) {
    await expect(page.locator('#ay-5')).toHaveValue(beklenenAralik.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }
  await expect(page.locator(`main, header`).getByRole('link', { name: 'Beklenti haberi ve analiz →' })).toHaveAttribute(
    'href',
    `/${anketler.aktifHaberSlug}/`,
  );

  await page.goto(`/${anketler.aktifHaberSlug}/`);
  await expect(page.locator('h1')).toContainText('Enflasyon Beklentisi');
  await expect(page.locator('article.article')).toContainText('AA Finans Enflasyon Beklenti Anketi');
  await expect(page.locator('article.article')).toContainText('TCMB Piyasa Katılımcıları Anketi');
});

test('TCMB PKA: sunucudaki pdftotext sütun sırasında cari açık büyüme sanılmaz', () => {
  const metin = readFileSync('tests/fixtures-tcmb-pka-202612.txt', 'utf8');
  const s = tcmbPkaMetniniCoz(metin, 'https://www.tcmb.gov.tr/pka.pdf', '2026-12-15', 'abc');
  expect([s.buyumeCariYil, s.buyumeGelecekYil]).toEqual([2.8, 3.8]);
  expect([s.dolarCariAy, s.dolarYilSonu, s.dolar12Ay]).toEqual([51.6805, 51.6805, 61.8865]);
  expect([s.cariAy, s.cariYilSonu, s.onIkiAySonra, s.politikaFaizi, s.repoFaizi]).toEqual([0.79, 29.93, 24.11, 36, 39]);
});
