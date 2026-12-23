# 657.com.tr Haber ve Rehber Yazım Kılavuzu (SEO · AIO · GEO · AEO)

Bu kılavuz, 657.com.tr üzerinde yayımlanan tüm haber, duyuru ve rehberlerin **hem insansı ve akıcı bir Türkçe ekonomi/kamu haberi dilinde** hem de arama ve yapay zekâ yanıt motorları (Google, Bing, ChatGPT, Perplexity, Gemini) için **en yüksek kalite skorunda (85+/100)** üretilmesini sağlar.

## 1. Altın Kurallar (Ton ve Üslup)
- **Robotik dilden kaçın:** *"Ortak yönetim kaydından otomatik hazırlanmıştır"*, *"max(0; ...)"* gibi yazılım/sistem ifadeleri yerine doğrudan okuyucuya (memur, sözleşmeli, emekli, aday) hitap eden açık, net, profesyonel Türkçe kullan.
- **İlk paragrafta doğrudan yanıt (AEO):** Okuyucu ilk 2–3 cümlede ana rakamı, tarihi veya kuralı öğrenmelidir.
- **Resmî dayanak (GEO / Güven):** Her rakam ve kuralda resmî kaynak (Resmî Gazete, HMB Genelgesi, TÜİK, PGM, CTE, HSK, ÖSYM) adı ve bağlantısı verilir.
- **Eyleme geçirici iç bağlantılar:** Yazı içinde ilgili hesaplama robotuna (`/memur-maas-hesaplama/`, `/enflasyon-farki-hesaplama-robotu/`, `/hukuki-sure-hesaplama/`, `gys.657.com.tr`, `onparmak.657.com.tr`) en az 2 doğal bağlantı verilir.

## 2. Zorunlu Yapı (Minimum 85/100 Skor İçin)
1. **Frontmatter:**
   - `title`: Net, yıl ve konu içeren başlık (50–68 karakter).
   - `description`: 90–160 karakter arası, özetleyici ve tıklanabilir açıklama.
   - `odakAnahtar`: Yazının birincil odak anahtar kelimesi (örn. `"memur maaşı hesaplama"`).
   - `hedefAnahtarlar`: En fazla **3** adet (`1..3`) arama terimi dizisi (örn. `["memur maaş hesaplama", "2026 memur maaşı", "enflasyon farkı"]`). `Article` ve `WebPage` JSON-LD `keywords` alanı buradan beslenir (`3`'ten fazla olamaz).
   - `etiketler`: İlişkili arşiv kümeleri (`/yazilar/etiket/<etiket>/`).
   - `date` (ve varsa `updated`), `kategori`, `kaynak`.
2. **İçerik İskeleti (En az 300 kelime, en az 2 adet `##` alt başlık):**
   - **Giriş (Spot):** Ne oldu, kimleri ilgilendiriyor, yürürlük tarihi nedir? Odak anahtar kelime ilk paragrafta doğal biçimde geçer.
   - **`##` Rakamlar / Şartlar / Tablo:** Taranabilir Markdown tablo veya madde listesi.
   - **`##` Uygulamada Ne Değişiyor? / Nasıl Hesaplanır?:** Memur ve emeklinin günlük hayatına etkisi + ilgili 657.com.tr araç bağlantıları.
   - **`##` Resmî Kaynak:** Dayanak genelge / kanun bağlantısı.
3. **Sorular ve cevaplar (`sorular`, 24.12.2026’dan itibaren her haberde zorunlu, 4–6 adet):**
   - Frontmatter’a `sorular:` altında `soru` ve `cevap` çiftleri yazılır; sayfa bunları yazının sonunda gösterir ve FAQPage olarak yayımlar. Gövdeye ayrıca soru başlığı eklenmez.
   - Soru, okurun Google’a yazacağı biçimdedir ve yıl ile konuyu içerir: *“2027 yılında ikinci çocuk için doğum yardımı ne kadar?”*. *“Bu ne anlama geliyor?”* gibi bağlamsız sorular yazılmaz.
   - Cevabın ilk cümlesi rakamı, tarihi veya “evet/hayır”ı verir; yazı okunmadan da anlaşılır, 1–3 cümledir.
   - Cevap yalnız haberin resmî kaynağına dayanır. Kaynağın söylemediği şey tahmin edilmez; “kararda belirtilmiyor” denir.
   - Ne kadar, ne zaman, kimler, şartlar ve başvuru nereden soruları önceliklidir.

## 3. Otomatik Kalite ve Strateji Denetimi
Site geneli strateji belgesi [rakip-analizi-ve-seo-anahtar-kelimeler.md](./rakip-analizi-ve-seo-anahtar-kelimeler.md) ve [`src/data/seo-strateji.json`](../src/data/seo-strateji.json) içinde tutulur. Yeni yazı ekledikten sonra eksik etiket/hedef kelimeleri tamamlamak ve tüm arşivi + araçları doğrulamak için:
```bash
node scripts/yazi-etiket-ata.mjs --eksikleri
node scripts/yazi-skorla.mjs
```
