---
title: "UYAP JSON Robot (jRobot) Windows Sürümü: Dosya İstatistikleri ve Excel Aktarımı"
description: "jRobot’un yerleşik tarayıcısıyla UYAP Ceza Web’de dosya yılına göre sorgu yapın. Dosya, karar ve teftiş istatistiklerini inceleyin, Excel’e aktarın."
date: "2026-12-03"
kategori: ["Programlar", "Teftiş Rehberleri"]
odakAnahtar: "UYAP JSON Robot"
hedefAnahtarlar: ["jRobot", "UYAP dosya istatistikleri", "Excel veri birleştirme"]
etiketler: ["uyap", "teftiş", "windows"]
gorsel: "./gorseller/jrobot-windows-istatistik.png"
gorselAlt: "jRobot İstatistikçi ekranında tarih filtreleri, 36 örnek dosyanın ortalama karar süresi ve statü dağılımı"
---

UYAP JSON Robot (jRobot), UYAP Ceza Web’de yaptığınız dosya sorgularının sonuçlarını bir araya getirip incelemenizi sağlayan bir Windows uygulamasıdır. UYAP bilgisayarlarında kullanılan Chrome veya Edge’e ayrıca eklenti kurmanız gerekmez. jRobot’un içinde Microsoft Edge WebView2 tabanlı bir tarayıcı bulunur ve jRobot eklentisi bu yerleşik tarayıcıda hazır gelir. UYAP’a programın içinden giriş yaparak çalışırsınız.

**[jRobot’u indir · Windows 64 bit (.exe, 67,9 MB)](https://github.com/gokhantasci/657astro/releases/download/jrobot-windows-1.0.0/UYAPJsonRobot.exe)**

İndirdiğiniz `UYAPJsonRobot.exe` dosyasını açarak başlayabilirsiniz. Bu derleme dijital imza taşımadığı için Windows yayıncı uyarısı gösterebilir. [Sürüm sayfasında](https://github.com/gokhantasci/657astro/releases/tag/jrobot-windows-1.0.0) dosyanın SHA-256 özeti yer alır.

## UYAP Ceza Web’den dosyaları yıl yıl alın

1. `UYAPJsonRobot.exe` dosyasını açın. Üstteki **UYAP** düğmesiyle giriş yapıp **Ceza Web** dosya sorgulama ekranına geçin.
2. **Açılış Tarihi** başlangıç ve bitiş alanlarına incelemek istediğiniz dönemi girin. Örneğin 2023–2025 arasında açılan dosyaları hazırlamak için **01.01.2023–31.12.2025** aralığını seçin.
3. **Dosya Yılı** alanına önce **2023** yazın ve sorgulayın. Sonuç geldikten sonra açılış tarihi aralığını olduğu gibi bırakın. Yalnızca dosya yılını **2024** olarak değiştirip yeniden sorgulayın, ardından **2025** için aynı işlemi yapın. İnceleyeceğiniz her dosya yılı için bir sorgu çalıştırın.
4. Sorguların tamamlanmasını üstteki **Yakalanan veriler** alanından takip edin. Sonra **İstatistikleri Aç** düğmesine basın. Yıl yıl gelen kayıtlar İstatistikçi ekranında birlikte görünür. Ekran önceden açıksa **Yeniden Yükle** düğmesiyle son kayıtları getirebilirsiniz.

Önceden aldığınız bir yedeğiniz varsa İstatistikçi’deki **JSON Yükle** düğmesiyle o kayıtlar üzerinden de çalışabilirsiniz.

## Hangi verileri görebilir ve indirebilirsiniz?

İstatistikçi, Ceza Web sorgusunun döndürdüğü kayıtlarla çalışır. Bir alanın tabloda ve raporda kullanılabilmesi, o bilginin sorguyla gelmesine veya sonradan çalışma kopyasına eklenmesine bağlıdır.

| İnceleme | Elde edebileceğiniz bilgiler |
| --- | --- |
| **Dosya listesi** | Esas ve karar numarası, açılış, karar ve kapanış tarihleri. Sorguda geliyorsa birim, dosya türü, dosya statüsü, talik duruşma tarihi ve diğer kayıt alanları da sütun olarak eklenebilir. |
| **Dosya hareketi ve karar süresi** | Açılış, karar ve kapanış yıllarına göre ayrı dosya sayıları, filtredeki ve toplam dosya sayısı, ortalama karar süresi ve geçersiz karar tarihi sayısı. Yıl satırından ilgili dosyaların ayrıntısına inebilirsiniz. |
| **Hâkim, savcı ve kâtip** | Hâkim başkan ve üyeleri ile savcı ve kâtip için sicil bazında dosya sayıları. Bir sicil satırına tıklayarak sayıyı oluşturan dosyaları görebilirsiniz. |
| **Statü, birim ve suç dağılımı** | Statü veya birim bazında dosya sayıları, açık dosya listesi ve suç bilgisi mevcutsa suç dağılımı. Seçilen sayısal alan için grup toplamı ve ortalama da alınabilir. Grafikteki bir gruba tıklamak ilgili dosyaları açar. |
| **Terfi tablosu** | Seçilen hâkim sicili ve teftiş aralığı için devreden, gelen, bakılan ve çıkan iş sayıları. Aynı dönemde farklı hâkim sicillerine ait görünen karar dosyaları ayrı listelenebilir ve Excel’e aktarılabilir. Devreden iş hesabı için dönemin başlangıcından önce açılan ilgili dosyaların da veri setinde bulunması gerekir. |
| **Kontrol edilecek kayıtlar** | Örneğin birleşme nedeniyle kapatılmış görünüp kapanış tarihi eksik olan, gerekçeli kararı yazıldıktan sonra 90 günü aşan veya talik duruşma tarihi eksik ya da geçmiş olan dosyalar. **Uyarılar** tablosu, dosya üzerinden kontrol edilecek kayıtları listeler ve Excel’e aktarılabilir. |

İstatistikçi’deki açılış ve karar tarihi filtrelerini, birim seçimini ve ek sütun filtrelerini birlikte kullanabilirsiniz. **İstatistik Sihirbazı** ile hazır şablonlardan başlayabilir, seçtiğiniz bir alanda kayıtları gruplayabilir, tekil değer sayabilir, toplam veya ortalama alabilirsiniz. Ayrıntı tablosunda hangi sütunların görüneceğini ve sırasını seçebilirsiniz.

- **Excel (.xlsx)** ile tüm dosya listesini, filtrelenmiş ayrıntıları veya sihirbazda seçtiğiniz sütunları indirebilirsiniz.
- **Rapor CSV** ile grafikteki grup adlarını, sonuçları ve dosya sayılarını alabilirsiniz.
- **JSON** ile çalışma kayıtlarını yedekleyebilir ve daha sonra **JSON Yükle** ile tekrar açabilirsiniz.

## Excel ve HTML tablolarını mevcut kayıtlarla birleştirin

**Harici Veri Birleştir** ekranında Excel, CSV veya HTM/HTML dosyalarını seçin. Kaynak tablodaki eşleştirme ve aktarım sütunlarını ayrı ayrı belirleyin. Örneğin bir karar defterindeki ek bilgiyi aktarırken **Dosya No** ile **Karar No** alanlarını birlikte kullanabilirsiniz. Aktarımı yalnızca boş alanları dolduracak biçimde çalıştırabilir ve eşleşmeyen satırları incelemek için Excel’e aktarabilirsiniz.

![jRobot Harici Veri Birleştir ekranında örnek CSV dosyası, birim seçimi ve eşleştirme ayarları](./gorseller/jrobot-windows-birlestir.png)

## Kayıtları inceleyin ve çalışma kopyasını düzenleyin

Dosya tablosunda bir satıra çift tıklayarak kayıt düzenleyicisini açabilirsiniz. Burada kayıttaki alanları arayabilir, bir değeri düzeltebilir veya inceleme notu gibi yeni bir alan ekleyebilirsiniz. Düzenlemeler jRobot’taki çalışma kopyasına kaydedilir. Ekran görüntülerindeki dosya numaraları ve birimler örnek veridir.

![jRobot kayıt düzenleyicisinde örnek dosya numarası, karar numarası, açılış tarihi ve yeni alan ekleme bölümü](./gorseller/jrobot-windows-kayit.png)

jRobot, 657.com.tr tarafından sunulan bir yardımcı uygulamadır. UYAP erişimi kurumunuzun bağlantı koşullarına ve kullanıcı yetkilerinize bağlıdır. Yedekleri, Excel çıktıları ve ekran görüntülerini kurumunuzun veri paylaşım kurallarına göre saklayın.
