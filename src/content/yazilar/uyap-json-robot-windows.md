---
title: "UYAP JSON Robot (jRobot) Windows Sürümü: Dosya İstatistikleri ve Excel Aktarımı"
description: "jRobot ile UYAP dosya kayıtlarını filtreleyin, karar sürelerini inceleyin, Excel ve HTML verilerini eşleştirin. Windows uygulamasını indirin."
date: "2026-12-03"
kategori: ["Programlar", "Teftiş Rehberleri"]
odakAnahtar: "UYAP JSON Robot"
hedefAnahtarlar: ["jRobot", "UYAP dosya istatistikleri", "Excel veri birleştirme"]
etiketler: ["uyap", "teftiş", "windows"]
gorsel: "./gorseller/jrobot-windows-istatistik.png"
gorselAlt: "jRobot İstatistikçi ekranında tarih filtreleri, 36 örnek dosyanın ortalama karar süresi ve statü dağılımı"
---

UYAP JSON Robot (jRobot), dosya kayıtlarını incelemek ve raporlamak için hazırlanmış bir Windows uygulamasıdır. Desteklenen UYAP sorgularından alınan kayıtları veya daha önce kaydettiğiniz bir JSON dosyasını kullanabilirsiniz. Örneğin belirli bir birimde üç aylık dönemde açılan dosyaları listeleyebilir, statü dağılımını görebilir ve seçtiğiniz kayıtları Excel’e aktarabilirsiniz.

**[jRobot’u indir · Windows 64 bit (.exe, 67,9 MB)](https://github.com/gokhantasci/657astro/releases/download/jrobot-windows-1.0.0/UYAPJsonRobot.exe)**

İndirdiğiniz `UYAPJsonRobot.exe` dosyasını açarak başlayabilirsiniz. Uygulamanın iç tarayıcısı Microsoft Edge WebView2 kullanır. Bu derleme dijital imza taşımadığı için Windows yayıncı uyarısı gösterebilir. [Sürüm sayfasında](https://github.com/gokhantasci/657astro/releases/tag/jrobot-windows-1.0.0) dosyanın SHA-256 özeti yer alır.

## Dosyaları filtreleyin ve istatistik çıkarın

**İstatistikleri Aç** düğmesiyle İstatistikçi ekranına geçin. Açılış veya karar tarihine, birime ve seçtiğiniz kayıt alanlarına göre filtre uygulayabilirsiniz. Ekran, filtreye uyan dosya sayısını, ortalama karar süresini ve geçersiz karar tarihi sayısını gösterir. Dosyaları statüye, karar yılına veya kayıtlarınızda mevcutsa suç alanına göre gruplandırabilirsiniz. Grafikte bir gruba tıklayarak o gruptaki dosyaları inceleyebilirsiniz.

**İstatistik Sihirbazı** ile hazır rapor şablonlarını çalıştırabilir veya tabloya alınacak sütunları seçebilirsiniz. Sonuçları ekrandaki arama ve filtrelerle daraltıp Excel’e aktarabilir, grafik özetini CSV olarak indirebilir veya kayıtların JSON yedeğini alabilirsiniz.

## Excel ve HTML tablolarını mevcut kayıtlarla birleştirin

**Harici Veri Birleştir** ekranında Excel, CSV veya HTM/HTML dosyalarını seçin. Kaynak tablodaki eşleştirme ve aktarım sütunlarını ayrı ayrı belirleyin. Örneğin bir karar defterindeki ek bilgiyi aktarırken **Dosya No** ile **Karar No** alanlarını birlikte kullanabilirsiniz. Aktarımı yalnızca boş alanları dolduracak biçimde çalıştırabilir ve eşleşmeyen satırları incelemek için Excel’e aktarabilirsiniz.

![jRobot Harici Veri Birleştir ekranında örnek CSV dosyası, birim seçimi ve eşleştirme ayarları](./gorseller/jrobot-windows-birlestir.png)

## Kayıtları inceleyin ve çalışma kopyasını düzenleyin

Dosya tablosunda bir satıra çift tıklayarak kayıt düzenleyicisini açabilirsiniz. Burada kayıttaki alanları arayabilir, bir değeri düzeltebilir veya inceleme notu gibi yeni bir alan ekleyebilirsiniz. Düzenlemeler jRobot’taki çalışma kopyasına kaydedilir. Ekran görüntülerindeki dosya numaraları ve birimler örnek veridir.

![jRobot kayıt düzenleyicisinde örnek dosya numarası, karar numarası, açılış tarihi ve yeni alan ekleme bölümü](./gorseller/jrobot-windows-kayit.png)

## İlk çalışmanızı başlatın

1. `UYAPJsonRobot.exe` dosyasını açın ve **İstatistikleri Aç** düğmesine basın.
2. Elinizde bir kayıt yedeği varsa **JSON Yükle** ile içe aktarın. UYAP’tan kayıt almak için uygulamanın **UYAP** düğmesini kullanın ve yetkiniz kapsamındaki desteklenen sorguyu çalıştırın. Yakalama durumunu **Yakalanan veriler** düğmesinden takip edebilirsiniz.
3. Tarih aralığını ve birimi seçip **Uygula** düğmesine basın. Sonuçları **Dosyaları incele** ile açın ve ihtiyacınız olan tabloyu indirin.

jRobot, 657.com.tr tarafından sunulan bir yardımcı uygulamadır. UYAP erişimi kurumunuzun bağlantı koşullarına ve kullanıcı yetkilerinize bağlıdır. Yedekleri, Excel çıktıları ve ekran görüntülerini kurumunuzun veri paylaşım kurallarına göre saklayın.
