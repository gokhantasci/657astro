# 657astro GYS ve ÜDS denetim bulgularını uygula

Çalışma dizini `D:\Yazılım\657astro`. Ana kaynak [GYS kapsamlı denetim ve devir raporu](gys-uygulama-denetimi-2026-12-14.md). Denetim kartı K-851, mevcut içerik çalışması K-824. Hedef, rapordaki D1–D8 paketlerini uygulamak ve her paketi ölçülebilir kanıtla kapatmak.

## İş sırası ve ortak kapanış kuralı

1. **D1 → D2 → D3 sırasıyla tamamlanacak.** Üçü de kendi kabul kriterlerini karşılamadan D4–D8’e geçme. Bu bir uygulama görevi. Yalnız inceleme veya planla paketi kapatma.
2. Sonra D4, D5, D6, D7 ve D8’i bağımlılık sırasıyla ele al. Board protokolünü uygula. Her pakette değişen dosyaları, önce/sonra davranışını, test çıktısını ve açık kalan doğrulamaları kaydet.
3. Başlangıçta mevcut çalışma ağacını ve test sonucunu kaydet. Denetim anında Playwright sonucu 26 geçti, 11 başarısız, 1 atlandı. Bugünkü koşuyu esas al. Eski metni arayan bir test ile gerçek davranış hatasını ayır. Beklentiyi ancak yeni ürün sözleşmesini doğrulayan bir testle değiştir.
4. Yerel ve staging doğrulamasında sentetik veri kullan. Üretim dağıtımı, canlı sır döndürme ve gerçek kullanıcıları kapsayan pilot ayrı yetkilendirme gerektirir. GYS değişikliklerinde ortak On Parmak servis davranışını regresyonla koru.

Her paket için aşağıdaki hedef testleri çalıştır. Etkilenen paket serisinin sonunda ortak kontrolleri de çalıştır:

- `npm run check`
- `node scripts/gys-dogrula.mjs`
- `node scripts/gys-kapsam-denetim.mjs`
- `npx playwright test tests/gys-cikmis-sorular.spec.ts tests/gys-eski-havuz.spec.ts tests/gys-v6.spec.ts tests/gys-pgm-2025.spec.ts tests/mobil-onparmak-gys.spec.ts`

Mevcut testlerin yakalamadığı yeni davranış için belirtilen regresyon senaryolarını ekle. Servis testlerini yalıtılmış Flask uygulaması ve geçici veritabanıyla çalıştır. Mevcut Python test düzeninde ilgili modülü çalıştır ve tam komutu paketin kapanış notuna koy.

## D1 · P0 · Resmî arşiv ile çalışma varyantını ayır

2023 ve 2025 arşivlerinde resmî soru kaydını, çalışma varyantını ve güncel mevzuata göre uyarlamayı ayrı kimlik ve yayın türleriyle modelle. Denetimde yapısal fark bulunan 590 kaydı sınıflandır. Önce `c25-gys1-6` ve `c23-gys1-12` örneklerini ele al.

**Kabul kriterleri**

- Resmî kayıtta kurum, sınav tarihi, grup/unvan, A/B kitapçığı, soru numarası, sayfa, kaynak belge, yayımlanan anahtar ve itiraz/iptal durumu izlenebilir.
- “Resmî kitapçık” görünümü yalnız doğrulanmış özgün seçenek kümesini ve sırasını kullanır. Karıştırılmış çalışma şıkları kendi sürümüne ve kararlı seçenek kimliklerine bağlanır.
- Kesinleşmiş itiraz sonucu elde edilemeyen kayıtta doğrulanan ilk anahtar ve belirsizlik gösterilir. Şıkları teyit edilemeyen kayıt puanlı resmî benzetimden çıkarılır ve inceleme kuyruğuna alınır.
- Eski soru URL’leri kayıt, açıklamalı arşiv durumu veya eşdeğer yeni adrese ulaşır. Yayımlanan havuz ve arama indeksinin kimlikleri tutarlıdır.

**Testler** `gys-cikmis-sorular.spec.ts`, `gys-eski-havuz.spec.ts`, `gys-pgm-2025.spec.ts` ve iki veri denetim betiği. İki örnek soru için kaynak, anahtar, seçenek sırası ve arşiv/varyant ayrımı regresyonu ekle. A/B eşleme, iptal, doğrulanmamış itiraz, filtreleme ve eski URL kabulünü çalıştır.

## D2 · P0 · Canlı yönetim yetkisi ve sonuç mahremiyeti

Canlı etkinlik yönetimini güvenli biçimde kapatılabilir yap. GYS’nin herkese açık sonuç sözleşmesini ortak On Parmak sıralama sözleşmesinden ayır.

**Kabul kriterleri**

- Yönetim sırrı veya gerekli yapılandırma eksikse yönetim eylemi kapalıdır ve operatör durumu teşhis edebilir. Yetkili eylem ayrı rol ve olay iziyle sınırlandırılır.
- GYS public yanıtı yalnız izin verilen toplu alanları içerir. Bireysel skor, rumuz, ayrıntı ve tarayıcı tanımlayıcısı public yanıt, önbellek ve istemci durumunda açığa çıkmaz.
- Grup eşiği belgelenir. Başlangıç eşiği 10 geçerli farklı girişimdir. Eşiğin altındaki dağılım gizlenir.
- On Parmak’ın mevcut sıralama ve tarih aralığı sözleşmesi regresyon testinden geçer.

**Testler** Flask servis testlerinde eksik yapılandırma, yetkisiz/yetkili yönetim, küçük/yeterli grup, public yanıt alanları ve önbellek başlıkları. Playwright’ta `gys-v6.spec.ts` canlı görünümü ve `mobil-onparmak-gys.spec.ts` ortak kabuk. GYS ve On Parmak yanıtlarını ayrı fixture’larla doğrula.

## D3 · P0 · Canlı etkinliğin sonuç sözleşmesini düzelt

Mevcut birikimli çalışma verisini doğru adlandırılmış bir çalışma özeti olarak sun. Bu paketin kapanış kapsamı mevcut özeti düzeltmek ve doğrulanmamış kıyaslamayı kaldırmaktır. Gerçek ortak deneme ayrı ürün kararıdır. Açılacaksa aynı sınav formu, etkinliğe bağlı girişim, sunucu zamanı ve sunucuda puanlama gerektirir.

**Kabul kriterleri**

- Ekran, verinin aynı etkinlikte alınmış puan mı yoksa önceki çalışma özeti mi olduğunu açıkça bildirir. Önceki birikimli istatistikler yeni etkinliğin sonucu olarak görünmez.
- Çalışma özeti için boş veri, servis hatası, etkinlik durumu ve kaydedilen sonuç anlaşılırdır. Gönderim özelliği korunuyorsa tekrar denemede aynı kayıt çoğalmaz.
- Karşılaştırmalı puan yalnız D2’nin toplu veri sözleşmesiyle ve doğrulanmış girişimlerden oluşabilir.

**Testler** Flask fixture’larında etkinlik ve sonuç eşlemesi, kapanmış etkinlik ve tekrar teslim. Playwright’ta önceki çalışma verisi bulunan ve bulunmayan aday, servis kesintisi ve canlı ekran metinleri. Gerçek ortak deneme uygulanırsa süre dolumu, yenileme, çift teslim ve sunucu puanıyla ek uçtan uca kabul.

## D4 · P1 · Soru kalite kapısı ve sınav kapsamı

18.391 aktif kaydın güncel anlık görüntüsünü yeniden ölç. Rapordaki 10 boş ÜDS yaprağını, 98 seviye şeması sapmasını ve kesik/editoryal not niteliğindeki açıklamaları incele. 120 kayıtlık tabakalı içerik pilotunu kaynak ve risk bazında yürüt.

**Kabul kriterleri**

- Her unvan/yıl için resmî kota, kullanılabilir soru sayısı ve açık kapsam raporlanır. Eksik kapsamlı deneme daha başlamadan doğru adla gösterilir.
- Açıklama, kaynak, sürüm, inceleme ve yürürlük durumları ayrı doğrulanır. Mevzuat dışı dersler uygun kaynak türüyle işlem görür. Mevzuat doğrulaması sonuçsuz kalan kayıt açık statü taşır.
- Pilotun örnekleme yöntemi, inceleyici ve gerekçesi kaydedilir. Kritik yanlış anahtar veya kapsam bulguları düzeltilir ya da ilgili soru karantinaya alınır. Revizyon geçmişi ve eski sonuçların kaydı korunur.

**Testler** İki veri denetim betiği, `gys-cikmis-sorular.spec.ts`, `gys-eski-havuz.spec.ts`, `gys-pgm-2025.spec.ts`, `gys-meb8-inkilap.spec.ts`. Yer tutucu açıklama, geçersiz seviye, eski mevzuat, iptal, kota açığı, baraj ve puanlama için regresyon.

## D5 · P1 · Erişilebilir aday akışı

İlk giriş, üst menü, soru çözme, deneme, sonuç ve Gelişim odağını düzelt. Mobil üst çubuk kırpılmasını ve deneme alt eylemlerinin içeriği örtmesini gider.

**Kabul kriterleri**

- 320, 375, 414 ve 768 px ile masaüstünde temel kontroller görünür ve erişilebilir. Ana dokunma hedefleri proje standardı olan 44×44 CSS px’i karşılar.
- Soru girişinde, seçenek değişiminde, sonraki soruda, bitirme onayından dönüşte ve sonuç ekranında odak öngörülebilir. İlk seçimden klavyeyle çıkış ve başladığı yere dönüş çalışır.
- Açık, koyu ve Nord temalarında WCAG 2.2 AA kontrast hedefleri sağlanır. Gelişim tablosu klavyeyle kullanılabilir. Soru seçimi, sayaç eşikleri ve sonuç mesajları ekran okuyucuda anlaşılır.

**Testler** `gys-v6.spec.ts`, `gys-yeni-tasarim.spec.ts`, `mobil-onparmak-gys.spec.ts`. Beş çekirdek ekranda axe, dört genişlikte Playwright ölçümü, klavye turu ve gerçek ekran okuyucu kabulü. NVDA/Edge ve VoiceOver/Safari öncelikli. Ulaşılamayan cihaz veya yardımcı teknoloji kabulünü açık kaydet.

## D6 · P1 · Önyükleme ve arama yükünü azalt

Tam soru havuzunu ilk açılıştan çıkar. Sürüm bilgili özet, ihtiyaca göre soru paketi ve ayrı arama indeksi kullan. Mülakat veri isteğini tekilleştir.

**Kabul kriterleri**

- Gelişim, İlanlar ve diğer soru gerektirmeyen açılışlar soru gövdesi indirmez. İlk çalışma yalnız gerekli kapsamı ister. Soru Bankası HTML’ine bütün indeks gömülmez.
- İlk kullanılabilir ekran için önerilen bütçe 300 KB sıkıştırılmış, ilk 10 soru için ek bütçe 220 KB sıkıştırılmış. Staging’de soğuk ve sıcak yükü aynı koşullarda karşılaştır ve varsa sapmayı ölçümle kaydet.
- Türkçe karakter, kanun numarası, birleşik filtre, boş sonuç, sayfalama ve geri dönünce arama durumunun korunması çalışır.

**Testler** `gys-cikmis-sorular.spec.ts` arşiv araması, `gys-v6.spec.ts`, `gys-pgm-2025.spec.ts`. Playwright ağ isteği ve bayt bütçesi kontrolleri, tekrar eden Mülakat çağrısı, iptal edilen arama ve yavaş ağ altında ilk sorunun kullanılabilirliğini ölç.

## D7 · P1–P2 · Veri dayanıklılığı, moderasyon ve savunma kontrolleri

Oturum ve çevrimdışı veri tutarlılığı, topluluk moderasyonu, servis şeması, başlıklar, saklama ve telemetri işlerini tamamla.

**Kabul kriterleri**

- Depolama hatası kullanıcıya görünür. Yenileme, iki sekme, sürüm yükseltme ve bağlantı kesintisinde ilerleme tutarlı kalır. Geri çekilen içerik eski önbellekten puanlı sınava girmez.
- Topluluk oyu editörün inceleme sırasını etkiler. Yayın kararını yetkili inceleyici verir. Sunucu bilinen soru/sürüm kimliklerini ve katı veri tiplerini doğrular. Teslim ve olay tekilleştirmesi doğrulanır.
- Staging’de HTML, JSON, API, PDF ve hata yanıtlarının güvenlik başlığı ve önbellek matrisi ölçülür. Kişisel veriye ilişkin saklama, silme ve aydınlatma akışı belgelenir.

**Testler** `gys-v6.spec.ts` göç, oturum ve tekrar senaryoları, `mobil-onparmak-gys.spec.ts`, Flask şema/moderasyon/saklama testleri. Playwright’ta çevrimdışı geçiş, iki sekme, depolama hatası, içerik geri çekme ve servis çalışanı güncellemesi. Staging başlık ve önbellek kontrolü.

## D8 · P2–P3 · Öğrenme ve ölçme pilotu

Mevcut tekrar, kart ve gelişim altyapısını ölçülebilir bir öğrenme akışına bağla. İlk cevap, tekrar, deneme ve sözlü alıştırma metriklerini ayır.

**Kabul kriterleri**

- Aday hedef seçebilir, geciken tekrarını görebilir, neden o konunun önerildiğini anlayabilir ve uygun çalışmayı başlatabilir.
- İlk cevap, tekrar, deneme puanı ve öğrenme kazanımı ayrı ölçülür. Metriklerde örnek sayısı, payda, sürüm ve mod görünür. Yetersiz veri açıkça belirtilir.
- T+7/T+21 değerlendirmesi aynı kazanımı ölçen farklı maddelerle tasarlanır. Pilot protokolü, örnek büyüklüğü, veri minimizasyonu ve yayın kararı belgelenir. Gerçek pilot yürütülene kadar eğitim etkisi ölçümü açık kalır.

**Testler** `gys-v6.spec.ts` tekrar, zayıf konu, kart ve gelişim testleri. Sabit saatli tekrar takvimi, ilk/tekrar cevap ayrımı, yeni maddeyle aynı kazanım ölçümü ve örnek eşiğinin altındaki görünüm için fixture testleri. Adayın öneriden ilk soruya ve sonuçtan tekrara geçişini Playwright ile doğrula.

## Nihai teslim

Her paket için kart/PR bağlantısı, kabul kriteri → kanıt eşlemesi, çalıştırılan tam komutlar, geçen/başarısız/atlanan test sayıları ve kalan doğrulamalar. Önce D1–D3 kapanışını tek bir durum tablosunda göster. Ardından D4–D8 sonuçlarını ve varsa yayın, veri göçü veya geri alma adımlarını ekle.
