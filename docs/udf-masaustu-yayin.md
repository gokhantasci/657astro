# UDF Belge Stüdyosu dağıtımı

Masaüstü kaynağı UdfBelgeStudyosuCAS deposunda. Windows paketi için dosya kartı, 657 Başlat manifesti, sürüm JSON'u ve SHA-256 dosyası aynı EXE ile birlikte güncellenir. Bu dosyalar public/dosyalar/uygulamalar altında tutulur. Site kartı src/data/dosyalar.json içindedir.

## Mac önizlemesi

Apple Silicon ve Intel paketleri büyük olduğu için Git geçmişine alınmaz. macOS/pack.py ile hazırlanan iki ZIP dosyasını yerelde .astro/udf-macos altına kopyalayın. Dosya adları ve özetler src/data/udf-macos.json ile eşleşmelidir. Geliştirme sunucusunda /dosyalar/#udf-belge-studyosu adresi iki paket hazır olduğunda imzasız test uyarısını gösterir. Test indirmeleri canlı sayacı artırmaz.

## Yayına geçiş

1. Her mimaride imzalı ve noter işlemi tamamlanmış uygulamayı gerçek macOS üzerinde doğrulayın. Kılavuz ve dönüşüm senaryoları masaüstü deposundaki README içinde.
2. Kabul edilen ZIP dosyalarının adlarını, boyutlarını ve SHA-256 değerlerini kaydedin. Dosyaları izinli yayın sırasında 657astro deposunun udf-v<sürüm> sürümüne ekleyin. Dışarıdan indirmeyi ve iki özeti bağımsız olarak doğrulayın.
3. Yalnız bu kontrollerden sonra src/data/udf-macos.json içindeki approved alanını true yapın. Onay beklerken üretim sayfasında macOS için web editörü bağlantısı kalır.
4. `node --test tests/udf-surum.node.mjs` ve `npx playwright test tests/udf-surum.spec.ts` ile doğrulayın. Tam site derlemesi, yayın penceresi ve bağımsız kabul kuralları ayrıca geçerlidir.
