# Kurum haberleri — 5 Kasım 2026

Resmî Bakanlık arşivinde 5 Kasım haberleri varken kayıtlı akışın son tarihi 4 Kasım'dı. GitHub'ın saatlik tam yayın işi 5 Kasım'da 03:25 ve 12:09 UTC gibi aralıklı zamanlarda çalışmıştı; cron tanımı kesin çalışma saati garantisi vermiyor. Eski ön yüz yalnız derleme sırasında JSON okuyordu; açık sayfa yeni haber sorgulamıyordu. Cloudflare önbelleği de HTML'in eski sürümünü tutabiliyor.

`scripts/haberler.mjs` artık eski listeyle birlikte `src/data/haber-akisi.json` dosyasına son kaynak kontrol zamanı, kaynak başarı/hata sonuçları ve haberleri yazar. Okunamayan kaynakların önceki kayıtları korunur; hiçbir kaynak okunamazsa mevcut akış değiştirilmez ve iş hata verir.


Ön yüz, açık sayfada beş dakikada bir ve sekmeye dönüldüğünde depodaki güncel akışı kontrol eder. Kaynak `raw.githubusercontent.com/gokhantasci/657astro/main/src/data/haber-akisi.json`; bu servis erişilemezse sitedeki `/haber-akisi.json` yedeği kullanılır. Beş dakikalık sorgu anahtarı CDN'deki önceki kontrol kopyasından ayrılır. İki kaynağa da erişilemezse mevcut liste korunur ve açıklama gösterilir. “Son kaynak kontrolü” sunucunun resmî kaynakları kontrol ettiği zamandır; tarayıcının yenile düğmesine basılma zamanı değildir. İki saatten eski kontrolde gecikme uyarısı gösterilir.

Yeni kayıtlar yalnız bilinen kurum kaynaklarından ve HTTPS resmî kurum alan adlarından kabul edilir; başlıklar HTML olarak çalıştırılmaz. Kaynak filtresi ve beşli sayfalama yeni veriye uygulanmaya devam eder. En güncel aynı başlık tekilleştirilir. Daha eski bir akışla mevcut yeni haberler geri alınmaz.

Cloudflare API erişimi bu oturumda yok: mevcut Wrangler oturumu süresi dolmuş ve yenilenemiyor. Yayın sonrası önbellek temizleme secret'ları da eksik. Yeni ön yüzün mevcut eski HTML önbelleğine hemen ulaşması için Cloudflare'de HTML önbelleğinin temizlenmesi gerekir; yeni sürüm sorgulu adresle ayrıca doğrulanabilir.

## K-952 · 17 Aralık 2026

Canlı sayfa ve akış dosyası son taramayı 17.23 TSİ olarak gösterdi. 297 kaynak sonucundan 128'i başarılıydı. 168 Personel kaynağı bağlantı hatası, bir X kaydı boş metin bildirdi. Başarısız işaretlenen beş Personel arşivinin doğrudan HTTP isteği 200 döndü. Bu ölçüm GitHub tarayıcısındaki taşıma hatasının nedenini saptamıyor. Yeni tarayıcı, bağlantı hatasında mevcut güvenli neden kodunu kayda geçirir. [Canlı akış](https://657.com.tr/haber-akisi.json)

GitHub koşusu 50027534092 iki haber veri dosyasındaki rebase çakışmasıyla durdu. Haberler iş akışı üç haber veri dosyasının tek otomatik yazıcısı oldu. X kaynağı bu işe taşındı. Yayın işi son kaydedilmiş akışı kullanır. Bu düzen, haber ve Pages iş akışları arasındaki veri çakışmasını kaldırır. Statik haber sayfası, son derlemede kullanılan taramanın kapsamını ve tarama iki saatten eskiyse gecikmeyi gösterir. [Başarısız koşu](https://github.com/gokhantasci/657astro/actions/runs/50027534092)

Dot'un 17.12 tarihli 657 günlük raporu rep_963e886de4d6bb69899265aa okundu. Bu arıza için eşleşen bulgu yoktu. Geliştirici rolü yeni bulgu oluşturmaya çalıştığında API 403 döndürdü. Yerel kart K-952, merkezi bulgu açılması, yeni iş akışı ve bağımsız kabul bekliyor.

Yerel kabulde Edge 2/2 geçti. Gerçek kurum haberleri rotası kaynak sayısını gösterdi ve açık sekmede iki saat eşiği aşılınca gecikme metni görünür oldu. Node kaynak ve URL testleri 12/12. İki YAML dosyasında üç haber veri dosyası için tek otomatik yazıcı ve X beslemesi doğrulandı. Edge JSON SHA-256 9e55604f3fc724240837ca38f8dbcaf9eaf2d6de7dd001458cd9fc005f16a8c0. Eski ana sayfa paneline ait selektör testi mevcut ana sayfada ilgili panel bulunmadığı için kapsam dışı kaldı. Canlı iş akışı ve Personel tarama başarısı ayrıca ölçülecek.

19 Aralık K-1023 mutabakatında bağlantı hata kodu `c2bb618a`, sayfa kaynak sayısı ve gecikme uyarısı `fd907a06`, tek haber yazıcısı `a176e672` ile yerel tarihe alındı. 13 Node ve iki yerel Edge kabulü geçti. YAML denetiminde üç veri dosyasının tek yazıcısı, X beslemesi ve `main` checkout’u doğrulandı. Canlı iş akışı ve bağımsız kabul açık.
