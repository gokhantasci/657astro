---
title: "Adalet E-İmza v1.0.17: tüm platformlar için indirme, kurulum ve hata çözümleri"
description: "Adalet E-İmza v1.0.17 Windows, macOS, Ubuntu ve Linux indirme bağlantıları, gömülü Java bilgisi, 8 adımlı kurulum rehberi, sürüm geçmişi ve sık karşılaşılan hata çözümleri."
date: "2026-12-21"
kategori: ["Haberler", "Adalet"]
odakAnahtar: "Adalet E-İmza v1.0.17"
hedefAnahtarlar: ["Adalet E-İmza indir", "UYAP e-imza kurulum", "Adalet E-İmza v1.0.17"]
etiketler: ["e-imza", "uyap", "adalet bakanlığı", "uygulama rehberi"]
kaynak: "https://eimza.adalet.gov.tr/"
---

Adalet Bakanlığı Bilgi İşlem Genel Müdürlüğü tarafından geliştirilen **Adalet E-İmza** uygulaması, tarayıcı tabanlı UYAP sistemlerinde nitelikli elektronik imza işlemlerinin güvenli biçimde yapılmasını sağlayan aracı servistir. Güncel sürüm **v1.0.17** olarak yayımlanmaktadır.

## Bu sürümde ne değişti? (v1.0.17)

> Güvenlik nedeniyle, sunucu sertifikası değişikliklerinde işletim sisteminin güvendiği sertifikaların kullanılabilmesi için gerekli düzenlemeler yapıldı.

## İşletim sistemine göre indirme bağlantıları

| İşletim Sistemi | Sürüm | Paket / Gereksinim | Bağlantı |
| --- | --- | --- | --- |
| Windows | `1.0.17` | Windows 10 ve üzeri (MSI) | [İndir](https://cdn.uyap.gov.tr/framework/public/adalet-eimza-tray-1.0.17.msi) |
| macOS (Intel) | `1.0.17` | macOS 12 ve üzeri (x86_64 ZIP) | [İndir](https://cdn.uyap.gov.tr/framework/public/adalet-eimza-tray-1.0.17-mac-amd64.zip) |
| macOS (M Serisi) | `1.0.17` | macOS 12 ve üzeri (ARM64 ZIP) | [İndir](https://cdn.uyap.gov.tr/framework/public/adalet-eimza-tray-1.0.17-mac-aarch64.zip) |
| Ubuntu | `1.0.17` | Ubuntu 20.04 ve üzeri (DEB) | [İndir](https://cdn.uyap.gov.tr/framework/public/adalet-eimza-tray_1.0.17_amd64.deb) |
| Linux (Diğer) | `1.0.17` | AppImage | [İndir](https://cdn.uyap.gov.tr/framework/public/adalet-eimza-tray-1.0.17.AppImage) |

**Harici Java kurulumu gerekmez:** Adalet E-İmza, çalışması için gereken optimize edilmiş Java çalışma ortamını (Runtime) kendi içinde barındırır.

## 8 adımda kurulum

1. Yukarıdaki tablodan işletim sisteminize uygun kurulum dosyasını indirin.
2. Akıllı kart okuyucunuzun sürücüsünün bilgisayarda kurulu olduğundan emin olun.
3. Harici bir Java kurulumu yapmanız gerekmez; gerekli sürüm paket içindedir.
4. Kurulum dosyasını çalıştırıp kurulumu tamamlayın.
5. Kurulum sonrasında uygulama genellikle **10–15 saniye** içinde otomatik başlar.
6. Uygulamanın arka planda çalıştığını **Sistem Tepsi Menüsü**’ndeki Adalet E-İmza simgesinden doğrulayın.
7. Tarayıcı üzerinden UYAP imza işleminizi başlatın.
8. PIN kodunuzu girerek imzalama işlemini tamamlayın.

## Sık karşılaşılan hatalar ve çözümleri

- **Uygulama başlamıyor / bağlantı hatası:** Arka plandaki süreci kontrol edip yeniden başlatın; güvenlik duvarı veya antivirüsün engellemediğinden emin olun ve uygulamayı **yönetici olarak çalıştırın**.
- **Kart / token algılanmıyor:** Kart okuyucuyu farklı bir USB portuna takıp uygulamayı yeniden başlatın; sistem tepsisindeki **Sertifikaları Göster** menüsünü kontrol edin.
- **Tarayıcıda imza ekranı açılmıyor:** Uygulamanın sistem tepsisinde açık olduğunu doğrulayın, tarayıcıda `localhost` erişimine izin verin ve önbelleği (`Ctrl + Shift + Delete`) temizleyin.
- **Güncelleme sonrası çalışmıyor:** Eski sürümü tamamen kaldırıp bilgisayarı yeniden başlatın; yeni kurulumdan sonra **Sistem Bilgisi** menüsünden sürüm numarasını teyit edin.

## Hata kaydı (log) oluşturma ve destek

1. Uygulamada **Hata Kaydı** menüsünü açın.
2. **Başlat** düğmesine tıklayıp hatanın yaşandığı işlemi yeniden deneyin.
3. **Durdur** düğmesine basın, **Kopyala / Kaydet** ile log dosyasını alın.
4. Log dosyasını ve **Sistem Bilgisi** sürüm numaranızı kısa bir açıklamayla `yardimmasasi@adalet.gov.tr` adresine gönderin.

## Sıkça sorulan sorular

- **Adalet E-İmza ne işe yarar?** Tarayıcı tabanlı UYAP sistemlerinde kart okuyucu veya USB token üzerindeki nitelikli elektronik sertifikayı tarayıcıya güvenli biçimde aktaran arka plan servisidir.
- **Bilgisayarımda Java kurulu olmalı mı?** Hayır; uygulama optimize edilmiş Java çalışma ortamını (Runtime) kendi içinde taşır.
- **Uygulamayı kurmadan e-imza atabilir miyim?** Hayır; tarayıcının kart okuyucu donanımıyla haberleşebilmesi için uygulamanın yüklü ve çalışır durumda olması gerekir.

## Önceki sürümler ve değişiklik günlüğü

| Sürüm | Değişiklik Özeti |
| --- | --- |
| `v1.0.15` | Udf formatı için imzalama ve doğrulama desteği eklendi. |
| `v1.0.13` | Kullanıcılardan alınan geri dönüşler neticesinde performans iyileştirilmesi yapıldı. Bazı hatalar giderildi. |
| `v1.0.11` | Bazı kartlarda yaşanılan ilk okuma problemi düzeltildi. |
| `v1.0.10` | Kart okuyuculara ait sürücü kurulmadığı zamanlarda yaşanılan uygulama çökme sorunu giderildi. Geri bildirimler doğrultusunda iyileştirmeler yapıldı. |
| `v1.0.9` | E Tuğra kart okuyucularında yaşanılan sorun giderildi. Bazı iyileştirmeler yapıldı. |
| `v1.0.8` | Mac M serisi işlemcili cihazlara tam destek sağlanmıştır. Bazı kart okuyucularda yaşanan teknik aksaklıklar ve hatalar giderilmiştir. |

*Kaynak: [Adalet E-İmza Resmî Sayfası](https://eimza.adalet.gov.tr/). Yeni sürümler 657.com.tr tarafından düzenli olarak takip edilmektedir.*
