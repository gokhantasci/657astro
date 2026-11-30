# 657.com.tr Site Geneli Rakip Analizi ve SEO Anahtar Kelime Stratejisi (En Fazla 3 Hedef Anahtar Kuralı)

**Tarih:** 01.12.2026  
**Tek Doğruluk Kaynağı:** [`src/data/seo-strateji.json`](../src/data/seo-strateji.json) · [`src/lib/seo-strateji.ts`](../src/lib/seo-strateji.ts) · [`src/data/araclar.json`](../src/data/araclar.json)

## 1. Temel İlke: En Fazla 3 Hedef Anahtar Kelime

Anahtar kelime yamyamlığını (cannibalization) ve anahtar doldurma riskini önlemek için **657.com.tr** ekosistemindeki her varlık **1 ila 3 arası (en fazla 3)** net arama terimine odaklanır:

| Katman | Doğrulama Kaynağı | Hedef Sınırı | Yapısal Veri / Çıktı |
| --- | --- | --- | --- |
| **Site Geneli (`siteGeneli.anaHedefler`)** | `src/lib/seo-strateji.ts` | En fazla 3 | `Organization.knowsAbout`, `WebSite.keywords` & `about`, `llms.txt` |
| **Hizmetler (`hizmetler`)** | `src/lib/seo-strateji.ts` (21 hizmet) | 1..3 | `Layout.astro` / `SubdomainLayout.astro` → `WebPage` & `WebApplication` `keywords` + `about` |
| **Araçlar (`araclar.json`)** | `src/lib/tools.ts` Zod `.min(1).max(3)` (203 araç) | 1..3 | `arac.hedefAnahtarlar` → otomatik `WebApplication` & `WebPage` JSON-LD + arama indeksi |
| **Haber & Rehberler (`yazilar/*.md`)** | `src/content.config.ts` Zod `.max(3)` (413 yazı) | `odakAnahtar` (1) + `hedefAnahtarlar` (1..3) | `Article.about` + `Article.keywords` + `WebPage` JSON-LD |

## 2. Site Geneli Ana Hedefler

1. `memur maaş hesaplama`
2. `yargı harcı hesaplama`
3. `on parmak klavye sınavı`

## 3. Dikey Bazlı Rakip Analizi ve Rekabet Avantajları (9 Dikey)

1. **Memur Maaşı, Enflasyon Farkı ve Özlük:** Rakipler `memurlar.net`, `ozkansoft.com`, `memurobotu.com`. Farkımız: 308+ ünvan, 4/B ve 5434/5510 ayrımı, TCMB beklenti anketli canlı enflasyon farkı ve 14 günlük katsayı farkı.
2. **On Parmak Klavye Sınavı, Dersler ve Kâtiplik Metinleri:** Rakipler `m5bilisim.com`, `hizliparmak.com`, `katiponline.com`. Farkımız: 521 PGM/CTE/HSK resmî metni, %25 anlam bütünlüğü ve 22 atlanan kelime denetimi, 6 alternatif çalışma modu, ms tuş/parmak/ikili vuruş ısı haritası ve 19 F/Q Daktilografi dersi.
3. **UDF Editörü, Dönüştürücü ve Hazır Dilekçe Şablonları:** Rakipler `uyap.gov.tr` (Java), `udf.web.tr`, `udf.org.tr`, `talhayayla.av.tr`. Farkımız: Java gerektirmeden tarayıcıda koyu/açık tema UDF açma, düzenleme, çoklu birleştirme, Word/PDF aktarımı ve 22 hazır UDF/DOCX dilekçe.
4. **Yargı Harçları, Vekâlet Ücreti, Kesinleşme ve Süreler:** Rakipler `barobirlik.org.tr`, `imer.av.tr`, `hukuksoft.com`. Farkımız: adli tatil ve resmî tatil otomatik ötelemesi, 1993–2026 tarihli tarife arşivleri, TCK 66–67 zamanaşımı ve 13 dava sonucu senaryosu.
5. **Adliye Teftiş Kontrolü ve Yazı İşleri Denetimi:** Rakipler kurum içi Excel makroları. Farkımız: 17 adet gizlilik odaklı yerel UYAP denetim aracı (`Karar Defteri`, `İstinaf`, `JRobot`, `Harç Tahsil`, `Müdürün Dolabı`).
6. **Görevde Yükselme (GYS) ve Mülakat:** Rakipler `kamusinav.com`, `terfigys.com`, `sinav.memurlar.net`. Farkımız: üyelik/ücret duvarı olmadan bakanlık ve ünvan ağacına göre mevzuat soruları, canlı sınav, baskı PDF kitapçık ve sözlü mülakat kartları.
7. **Hukuk Sözlüğü, Adli Çevre ve Kamu Misafirhaneleri:** Rakipler `kamumisafirhaneleri.org`, `hsk.gov.tr`, sözlük siteleri. Farkımız: ilçe-mahkeme anlık yargı çevresi sorgulama (`/adlicevre/`, `/yargi-haritasi/`), 81 il haritalı sosyal tesis rehberi (`/kamu-misafirhaneleri/`) ve hızlı hukuk sözlüğü.
8. **Anlayarak Hızlı Okuma ve Yerel AI Asistan:** Rakipler `m5bilisim.com` (hızlı okuma), harici bulut LLM sohbetleri. Farkımız: 24 ücretsiz göz/okuma egzersizi + cihazda çalışan WebGPU asistanı (`/asistan/`).
9. **Günlük Hesaplamalar:** Rakipler `hesaplama.net`, `hesapkurdu.com`. Farkımız: reklamsız, paylaşılabilir URL'li 60+ KPSS/ALES/faiz/KDV/sağlık hesaplayıcısı.

## 4. Kalıcılık ve Otomatik Denetim Komutları

- Yeni veya düzenlenmiş yazılara eksik `odakAnahtar` ve en fazla 3 `hedefAnahtarlar` atama (`prebuild` ve `predev` içinde otomatik çalışır):
  ```bash
  node scripts/yazi-etiket-ata.mjs --eksikleri
  ```
- Yeni araç eklendiğinde 3 hedef anahtar kelime üretme:
  ```bash
  node scripts/arac-anahtar-ata.mjs
  ```
- Tüm 413 yazı, 203 araç, 21 hizmet ve site geneli hedeflerin `1..3` sınırını doğrulama (ihlalde sıfır dışı çıkış kodu döner):
  ```bash
  node scripts/yazi-skorla.mjs
  ```
