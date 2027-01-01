# 657 ana sayfası

21 Aralık 2026 tarihinde onaylanan düzen · K-1174 ve K-1176

## Yerleşim

Ortak menü, etkin geri sayım, haber şeridi ve site altbilgisi Layout içinde kalır. Ana içerik iki ana bölüm etrafında düzenlenir. Mevcut işlevler ve koşullu alanlar korunur.

1. Arama kutusu ve / kısayolu, toplam görüntülenmeye göre tek satıra sığan hızlı bağlantılar ve aranabilir Tümü dizini, mevcutsa son ziyaretler ve kullanım sayaçları. Ziyaret ve sayaç değerleri gerçek veriden gelir. Kapanan ilan veya gelmeyen sayaç için örnek sayı gösterilmez.
2. (02.01.2027, kullanıcı onaylı maket) Tek satırda iki eşit sütun: solda Haberler manşeti, sağda mozaik (resmî duyuruların son beşi ve dört saniyede bir sırayla yenilenen beş X kutusu; görselli olanlar büyük). Sekmeler kalktı; uygulama, web aracı, platform ve araç grupları altta tam genişlikte. Eski sekmeli düzen: Solda Haberler, Resmî kurum duyuruları, X gönderileri ve X haberleri sekmeleri. Sağda önce masaüstü uygulaması, altında yan yana web aracı ve platform, ardından altı araç grubu ve tüm araçlara bağlantı. Arama ile bu bölüm arasındaki canlı düello şeridi, bekleyen oda olduğunda görünür. Oda sayısı, katılım bağlantıları, tüm odalar bağlantısı ve 15 saniyelik yenileme korunur. Şerit boşken alan kaplamaz.

## Davranış ve görünüm

- Ana sitede üst menü, içerik ve altbilgi aynı kenarlara hizalanır. İçerik en fazla 1310 piksel genişler. Ortak kapsayıcı 1358 pikseldir. Yan boşluklar 24 piksel, 40 rem ve altında 16 pikseldir. Sütunlar arasında 20 piksel bırakılır. 900 piksel ve altında önce gündem, ardından araçlar gelir.
- Ortak yazı tipleri ve renk değişkenleri kullanılır. Etkin sekmeyi vurgu rengi ve alt çizgi belirtir. Klavye odağı görünür kalır.
- Son on haberin kapakları, başlıkları, tarihleri ve özetleri içerikten gelir. Dokunarak, yön tuşlarıyla ve numaralı düğmelerle gezilir. Duyurulardan dönüşte son manşet korunur. Hareket azaltma tercihi dikkate alınır.
- Resmî duyurular son beş kurum kaydını gösterir. X gönderileri kurumları, X haberleri ise x-kaynaklari.json içinde haber grubuna eklenen hesapları gösterir. Her iki şeritte de on gönderi, sayfa düğmeleri, varsa görsel ve doğrulanmış etkileşim sayıları bulunur. Tümü bağlantısı seçili sekmenin arşivine gider. Sağdaki üç kartın değiştirme, indirme ve açma eylemleri korunur.

## Kabul

Yerel Astro sunucusunda masaüstü ve mobil boyutlarda `tests/home.spec.ts` içindeki “ana sayfa düzeni” testini çalıştırın. Maket verileri kullanmadan gerçek kapakların yüklendiğini, iki bölümün sırasını, sekmeler arası geçişi ve yatay taşma olmadığını doğrulayın.

## K-1178 · Sayfa bütünlüğü

- Ortak altbilgide marka ve sosyal bağlantılar, altı bağlantı grubu, kurumsal bağlantılar ve imza sırasıyla gösterilir. Menü dar ekranda üç ve iki sütuna iner. Gizlilik sayfası da aynı bileşeni kullanır.
- Manşet ile son araç grubu aynı alt çizgide biter. Kontroller kartın içinde kalır. T, 10’dan hemen sonra gelir ve haber arşivini açar. Klavye kısayolu yazı alanlarında çalışmaz.
- Başlıklarla özetler iki yana yaslanır. Görselsiz haberlerde manşet ve Yazılar dizini aynı YaziKapagi bileşenini kullanır. Otomatik geçiş beş saniyede bir çalışır. Odak, hareket azaltma tercihi ve sekme görünürlüğü dikkate alınır.
- Uygulama kartı dosya kataloğunun tamamını dolaşır. Web araçlarına Hukuk Sözlüğü dahildir.
- İlgili araçlar menüsü sekiz hedefte korunur. Form alanı, sayaçlar ve bilgi kartlarının kenarları hizalanır.
- Koyu tema siyah üzerine nötr gri yüzeyler kullanır. Görsel ve işlem renklerini kaldıran seçenek Soluk adını taşır. Tema düğmesi sıradaki seçeneği gösterir.

- X haberleri ve kurum X arşivinde kartlar 29 rem yüksekliktedir. Metin sığmadığında Daha düğmesi gönderiyi görseliyle aynı sayfada açar. Manşet şeritleri de aynı pencereyi kullanır.
