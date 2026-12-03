---
title: "Terfi Cetveli Sihirbazı: Hâkim Terfi İş Cetvelini Hazırlayan Uygulama"
description: "Terfi Cetveli Sihirbazı, UYAP iş cetvellerinden hâkimlerin yükselmelerine ilişkin iş cetvelini 12 adımda hazırlar. Excel çıktısı resmî şablonla birebir, veriler bilgisayarda kalır."
date: "2026-12-04"
updated: "2026-12-04"
kategori: ["Programlar"]
odakAnahtar: "terfi cetveli hazırlama"
hedefAnahtarlar: ["terfi cetveli hazırlama", "hâkim terfi iş cetveli", "terfi cetveli sihirbazı"]
etiketler: ["terfi cetveli", "iş cetveli", "uygulama rehberi", "teftiş"]
gorsel: "./gorseller/terfi-cetveli-sihirbazi-cetvel-ciktisi.png"
gorselAlt: "Terfi Cetveli Sihirbazı ile hazırlanan, devreden, gelen ve çıkan iş miktarlarının yer aldığı Adli Yargı Hâkimlerinin Yükselmelerine İlişkin İş Cetveli çıktısı"
---

Terfi Cetveli Sihirbazı, adli yargı hâkimlerinin yükselmelerine ilişkin iş cetvelini UYAP'tan alınan dosyalarla adım adım hazırlayan bir Windows uygulamasıdır. Esas, değişik iş ve talimat dosyalarının devreden, gelen ve çıkan sayılarını toplar, izahat maddelerini yazar ve sonucu Excel şablonuna doldurur. Tek bir `.exe` dosyasıdır, kurulum gerektirmez.

**İndirme:** [Terfi Cetveli Sihirbazı (terfi-cetveli-sihirbazi.exe, 10,8 MB)](https://657.com.tr/dosyalar/uygulamalar/terfi-cetveli-sihirbazi.exe)

Aynı işi tarayıcıda yapmak isterseniz sitedeki [Terfi cetveli aracı](/terficetveli/) de aynı Excel şablonunu kullanır. Uygulamanın farkı, 2. ve 3. adımdaki bilgileri hatırlaması ve internet bağlantısı olmadan çalışmasıdır.

## Uygulama ne yapar?

Sihirbaz on iki adımdan oluşur. Her adımda ne gerektiği ekranda yazar ve bir sonraki adıma geçmek için gereken kontrol tamamlanmadan "Devam" düğmesi açılmaz.

| Adım | İçerik |
|---|---|
| 1 | Ünvan seçimi: hâkim, ağır ceza mahkemesi başkanı veya üye hâkim |
| 2 | İmza bloğu: hâkim ya da başkan, yazı işleri müdürü ve zabıt kâtibi adları ile sicilleri |
| 3 | Terfi bilgileri: hâkimin sicili ve adı, çalıştığı yer ve mahkeme, dönem başlangıç ve bitişi |
| 4 | UYAP "İş Cetveli (Yeni)" raporu: esas dosyaların devreden, gelen, çıkan ve aktarılan sayıları |
| 5 ve 6 | Değişik iş ve talimat dosyaları |
| 7 | İzin tablosu: yıllık izin ve diğer mazeretlerin izahata eklenmesi |
| 8 | Yakalamalı dosyalar listesi |
| 9 ile 11 | Çıkan dosya sayılarının birim bazında veya iş cetveli üzerinden doğrulanması |
| 12 | Özet ve Excel çıktısı |

![Terfi Cetveli Sihirbazı 2. adım: hâkim, yazı işleri müdürü ve zabıt kâtibi bilgilerinin girildiği ekran](./gorseller/terfi-cetveli-sihirbazi-imza-blogu.png)

Dönem tarihleri açılışta en yakın terfi dönemine göre (Mart, Temmuz veya Aralık) hazır gelir. Başlangıç, bitişten üç yıl önceye kendiliğinden ayarlanır. İsterseniz iki tarihi de elle değiştirebilirsiniz.

![Terfi Cetveli Sihirbazı 3. adım: hâkim sicili, adı, çalıştığı yer, mahkeme ve dönem tarihleri](./gorseller/terfi-cetveli-sihirbazi-terfi-bilgileri.png)

## Bu sürümde ne değişti?

1.1 sürümünde şunlar yenilendi:

- **Doldurulmuş ve biçimli Excel:** Cetvel, resmî şablonun yazı tipi, kenarlık ve birleştirilmiş hücreleriyle birebir çıkar. Önceki sürümde şablon uygulamanın yanında ayrı bir dosya olarak aranıyordu, bulunamazsa sade bir tablo üretiliyordu. Şablon artık `.exe` içinde gömülüdür.
- **Doğru satır:** Veriler, şablonda kırmızı "(Siliniz)" yer tutucusunun bulunduğu iri yazılı 10. satıra yazılır. Devreden, gelen, toplam bakılan ve çıkan sütunları esas, değişik iş ve talimat dosyalarının toplamıdır. Yerinde görülen iş yüzdesi de hesaplanır.
- **Dönem etiketi:** "( MART DÖNEMİ)", "( TEMMUZ DÖNEMİ)" veya "( ARALIK DÖNEMİ)" yazısı dönem bitiş tarihine göre kendiliğinden yazılır.
- **Hatırlanan bilgiler:** 2. ve 3. adımdaki alanlar ile dönem tarihleri bir sonraki açılışta hazır gelir. Aynı mahkeme için her dönem baştan yazmanız gerekmez.
- **Uygulama simgesi:** Pencere ve görev çubuğunda kendi simgesiyle görünür.

## Excel çıktısı nasıl görünür?

Son adımda "Excel Oluştur ve Önizle" düğmesine basın. Önizlemeyi kontrol edip dosyayı kaydedin. Aşağıdaki örnek, uydurma verilerle hazırlanmıştır.

![Terfi Cetveli Sihirbazı 12. adım: toplanan verilerin özeti ve Excel Oluştur ve Önizle düğmesi](./gorseller/terfi-cetveli-sihirbazi-ozet.png)

![Uygulamanın hazırladığı terfi cetveli: devreden, gelen, toplam bakılan ve çıkan iş miktarları, izahat maddeleri ve imza bloğu](./gorseller/terfi-cetveli-sihirbazi-cetvel-ciktisi.png)

İzahat bölümündeki bazı maddeler sizin onayınıza bırakılmıştır. Örneğin geçici görevlendirilen hâkimlerin çıkardığı dosya sayısı için "??" işareti ve "Eğer yoksa siliniz" notu bulunur. Yerinde görülen iş yüzdesi sütunundaki "(Siliniz)" ibaresi de Genel Sekreterlikçe doldurulacağı için size aittir. Cetveli imzaya göndermeden önce bu alanları kontrol edin.

## Verileriniz nerede tutulur?

Seçtiğiniz UYAP dosyaları yalnızca bilgisayarınızda okunur, hiçbir yere gönderilmez. Hatırlanan 2. ve 3. adım bilgileri de bilgisayarınızda `%LOCALAPPDATA%\TerfiCetveli\settings.json` dosyasında saklanır. Bu bilgileri silmek isterseniz o dosyayı silmeniz yeterlidir.

Uygulama açılışta yalnızca 657.com.tr'den sürüm ve duyuru bilgisini okur. Pencerenin sol altındaki "Windows ile birlikte başlat" kutusu varsayılan olarak işaretlidir. İstemiyorsanız işareti kaldırın.

## Kullanırken dikkat edilecekler

- Uygulama bir `.exe` dosyası olduğundan Windows ilk çalıştırmada "bilinmeyen yayıncı" uyarısı verebilir. "Ek bilgi" ve "Yine de çalıştır" seçeneğiyle devam edilir. Dosyanın özetini (SHA-256) [indirme sayfasında](/dosyalar/) karşılaştırabilirsiniz.
- Sayılar UYAP raporlarından okunur. Raporun sütun düzeni değişirse uygulama "dosya okunamadı" uyarısı verir. Bu durumda raporu aynı menüden yeniden dışa aktarın.
- Hesaplanan kalan ile beklenen kalan uyuşmuyorsa 4. ve 6. adımda uyarı görürsünüz. Cetvelin doğruluğu için bu uyarıları gidermeden ilerlemeyin.
- Çıktı, hazırlık amaçlı bir taslaktır. Resmî sonuç için ilgili birimin kayıtları esas alınır.

Daha önce yayınladığımız masaüstü uygulamalara [Programlar](/yazilar/) başlığı altından ulaşabilirsiniz.
