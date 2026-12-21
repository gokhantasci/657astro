# GYS · P01, P02 ve P03-v2 kabulü

21 Aralık 2026 TSİ · K-1151 ve K-1152 · 657astro · codex/k1151-gys-paket · taban 221a6a42

## Beş sorunun yerel teslimi

[Dot paketleri ve yazışmalar](https://denetim.657.com.tr/findings/fnd_42bf8d223c32101c7cdc79f6) geliştirici kimliğiyle okundu. İnceleme dalında her yama ayrı committe. Üç girdinin SHA-256, git apply --check, ters uygulama ve fark kontrolleri geçti. Yerel toplu kabul aşağıda. Üretime gönderim yapılmadı.

| Paket | Kaynak ve değişiklik | Commit | Yama SHA-256 |
|---|---|---|---|
| P01 | 00111 [7201 m.29](https://www.mevzuat.gov.tr/MevzuatMetin/1.3.7201.pdf#page=10) eş zamanlılık iması giderildi. 00821 [5235 m.21](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5235.pdf#page=7) her iki olası doğru yanıtın gerekçesi açıklandı. | 5dd285df | 09fd8ceb69ea5914189aa09df7c6224204730fd8a90d3603128ea54c994ccc4c |
| P02 | [5393 m.28 ve 29](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5393.pdf#page=16) 07545 görev sonrası iki ve bir yıl ayrımı. 07546 ardışık üç birleşim günü ile bir yıl içindeki toplantıların yarısı alternatifleri. Her ikisinde soru, doğru, dört yanlış ve gerekçe değişti. | 1338b25f | 5defa30c9ebf2ff334e65f33d124d68eb3cb216ce101095b4ecb7c63162edfa0 |
| P03-v2 | 03126 [CMK m.253/4](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5271.pdf#page=102) kanunî temsilci ayrımı. Kök, madde, alıntı ve açıklama değişti. 03124 kapsam dışı. | 90220e25 | f3f270a5a6ac01bbe5cc2867e00f817e1191a3ee977123bbf2848d2d8af5a1c3 |

## Ölçümler

- 95 paket, 37.137 kaynak kaydı. 18.154 etkin, 18.983 pasif. Tabanın üretilmiş bankasıyla ve canlıyla karşılaştırmada aynı sıra ve kimlikler, tam içerik farkı yalnız yukarıdaki beş soru. Depoda önceden izlenen 18.227 satırlı JSON eskimişti. Güncel kaynaklardan yeniden üretildiğinde o dosyayla fark daha geniştir. Aradaki 73 kayıt daha önce pasifleştirilmişti.
- Kaynak paketi SHA-256 5a81da214fcf4ef8af88623e4add1297c45ff56eab7d755f8bedaafe6db5dbe6. Künye temizliği sonrası iki yerel kamu dosyası birebir aynı. SHA-256 12a97de74f69935e3b4328729b6bb68a4d12161f9616e1b4047dd1235934d0e6. Kimlik dizini ve beş sorunun ders parçaları aynı 7b3078ac7320 sürümünde.
- Gerçek motor, beş soru × dört mod × 2.000 tohum. 40.000 seçim, her seferinde tek doğru. Klasik modda tek anahtarlı sorularda 120, iki olası doğru metni olan 00821’de 240 dizilim. Her harf konumu, seçenek tekilliği ve açıklama tutarlılığı sınandı.
- Ön derleme ve Astro denetimi 725 dosya, 0 hata ve 0 uyarı. İlk derlemede C ile D arasında dosya taşıması EXDEV verdi. Ön derlenmiş aynı kaynağın D üzerindeki kopyasında Astro 41.523 sayfayı 11 dakika 28 saniyede tamamladı. Künye temizleyici 2.680 dosyayı işledi. Mevcut 81 metin uyarısı ayrıca incelenmeli. Beş soru HTML’sinde ve iki genel JSON’da bu izler yok. Sınavlar sayfasında “kamu sınavları” ifadesi eşleşiyor.
- Edge 1366 ve mobil WebKit 375 pikselde her soru için bir doğru ve bir yanlış tıklama. 20/20 sonuç, açıklama, JSON-LD ve yatay taşma kontrolü geçti. Bunlar yerel gerçek statik HTML üzerinde, fiziksel telefon veya canlı kabul yapılmadı.
- Genel testin ilk koşusu 73/76. Temiz 221a6a42 kaynaklarından aynı üç hata bağımsız üretildi. Durum raporu yeniden oluşturuldu. 419 etkin ve 39 pasif 6284 kaydı ayrı denetlendi. Her kopyanın etkin aslı, madde bağı ve yanıtı eşleştirildi. 10 referans korundu. PGM dalı İcra’dan ayrıldı. İki 5395 kimliği yalnız F/G/H içinde. 1.412 İcra sorusu ile ayrı 492 havuzundaki asıl kaydın yerine geçen pasif gece-a-492-006 kontrol edildi. Son genel test 76/76.
- Tekrar için temiz dalda npm ci, node scripts/gys-paketle.mjs, node --test tests/gys-*.test.mjs ve npm run build. Ek motor ve tarayıcı betikleri iş klasöründen depo kökünde node ile çalıştırılır. Motor karşılaştırması 221a6a42 geçmişini gerektirir.

## Canlı yeniden ölçüm

- 16.35.44 ve 16.36.17 TSİ. [Tam kamu paketi](https://gys.657.com.tr/veri/gys-soru-havuzu.json) 18.154 kimlik, SHA-256 202a3cf88b79171f58a48e7b41415aeb4c7cbe1857bf116971cd22163d71f721, sürüm 462487b46195. Beş yama henüz canlıda yok.
- [1CBK](https://denetim.657.com.tr/findings/fnd_026784fb0ed5cfc5e36c0423) için 40/40 pasif API kaydı genel paket, kimlik dizini ve ortak dersten çıkarılmış. 50 merkez adayı pasif. Temiz Edge ve doğrudan HTTP ile 11 eski adres 404, iki düzeltilen sayfa 200. 07300 ile 07314 açıklamaları API, ortak ders ve HTML’de eşleşti. 22 profilde 20 tohumla canlı veri ve aday veri ayrı ayrı 440 kitapçık ve 30.400 seçim verdi. Yasaklı kimlik yok. Bu kontrol örneklemdir. cmt_4ccda5b01455bdaf7f1deb4e.
- [K-955 ayrı takibi](https://denetim.657.com.tr/findings/fnd_88eb80a1b7cf4336d9a1d1fd) 03124 API’de pasif, canlı pakette ve sayfada hâlâ etkin. P03-v2 içine alınmadı. cmt_4b112569ad49b44095e21249.

## Yayın koşulu

Canlı ve ana dal farkı tekrar kontrol edilmeli. Ayrı yetkili yayıncı ve güncel bağımsız kabul gereklidir. Yayın sonrası her iki paket, kimlik ve ders sürümleri ile beş sayfanın yanıtları yeniden okunmalıdır. Geri almada son sağlıklı sürüm korunmalı, pasif sorular açılmamalıdır. Bu rapor bağımsız onay veya yayın izni değildir.
