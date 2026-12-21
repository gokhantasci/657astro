---
title: "UYAP Doküman Editörü güncel sürümleri (Windows v5.4.20, macOS v5.4.21) ve sorun çözümleri"
description: "UYAP Doküman Editörü Windows, macOS (Intel ve Apple Silicon), Pardus/Debian, Android ve iOS güncel resmî indirme bağlantıları, Java notları ve siyah ekran / imzalama sorun çözümleri."
date: "2026-12-21"
kategori: ["Haberler", "Adalet"]
odakAnahtar: "UYAP Doküman Editörü indir"
hedefAnahtarlar: ["UYAP Doküman Editörü indir", "UYAP Editör v5.4.21", "UDF editörü"]
etiketler: ["uyap", "udf editörü", "e-imza", "adalet bakanlığı"]
kaynak: "https://www.uyap.gov.tr/UYAP-Editor"
---

Adalet Bakanlığı **UYAP Doküman Editörü** (Kelime İşlemci) için Windows, macOS, Pardus/Debian ve mobil cihazlara ait tüm güncel resmî sürümler tek tabloda toplandı. Ayrıca tarayıcıda kurulum gerektirmeden UDF belgelerini görüntülemek ve dönüştürmek için [657 UDF Editörü](https://udf.657.com.tr/) aracını da kullanabilirsiniz.

## Platforma göre güncel sürümler ve indirme bağlantıları

| Platform | Sürüm | Önemli Not | Bağlantı |
| --- | --- | --- | --- |
| Windows (EXE) | `v5.4.20` | Windows kurulum paketi | [İndir](https://rayp.adalet.gov.tr/resimler/2/dosya/UKI_V5.4.20.exe) |
| Windows (MSI) | `v5.4.20` | Toplu/kurumsal MSI paketi | [İndir](https://rayp.adalet.gov.tr/resimler/2/dosya/UKI_V5.4.20.msi) |
| macOS (Intel / x86_64) | `v5.4.21` | Harici Java gerekmez | [İndir](https://rayp.adalet.gov.tr/resimler/2/dosya/UyapDokumanEditoru-Intel-5.4.21.zip) |
| macOS (Apple Silicon / ARM64) | `v5.4.21` | Harici Java gerekmez | [İndir](https://rayp.adalet.gov.tr/resimler/2/dosya/UyapDokumanEditoru-AppleSilicon-5.4.21.zip) |
| macOS (Big Sur 11 ve öncesi) | `v5.4.20` | Uyumlu Java gerekir | [İndir](https://rayp.adalet.gov.tr/resimler/2/dosya/UyapDokumanEditoru.zip) |
| Pardus ve Debian (amd64) | `v5.4.20` | Yazdırma için `cups-bsd` gerekir | [İndir](https://rayp.adalet.gov.tr/resimler/2/dosya/uyapeditor_5.4.20_amd64.zip) |
| Android | Mağaza sürümü | Google Play | [Google Play](https://play.google.com/store/apps/details?id=tr.gov.uyap.editor) |
| iOS | Mağaza sürümü | App Store | [App Store](https://apps.apple.com/tr/app/uyap-dok%C3%BCman-edit%C3%B6r/id1481849944) |

## İşletim sistemine özel bilgilendirmeler

- **macOS (Intel / Apple Silicon):** Güncel x86_64 ve ARM64 sürümleri indirildiğinde **harici Java kurulumuna gerek yoktur**. Yalnızca **Big Sur 11 ve öncesi** macOS cihazlarda uyumlu Java sürümü ayrıca kurulmalıdır.
- **Pardus ve Debian tabanlı sistemler:** Yazıcıdan çıktı alabilmek için bilgisayarda `cups-bsd` paketinin yüklü olması gerekir. Pardus 17.2 için ilgili paket resmî ZIP dosyasının içine eklenmiştir.

## Siyah ekran, açılmama ve imzalama sorunu nasıl çözülür?

Resmî duyuruda paylaşılan 3 adımlı çözüm sırası şöyledir:

1. **Son sürümü doğrulayın:** E-imza ve mobil imza işlemlerinin çalışması için bilgisayarınızda UYAP Doküman Editörü’nün en güncel sürümünün kurulu olduğundan emin olun.
2. **`.uki` önbellek dosyalarını temizleyin:**
   - **Windows 7 ve üzeri:** `C:\Kullanıcılar\<KullanıcıAdınız>\.uki` klasöründeki `acilisdegerleri.xml` ve `tercihler.xml` dosyalarını silin.
   - **macOS:** Finder’da `Git → Ana Klasör` yolundan gizli `.uki` klasörünü görünür yapıp (`Cmd + Shift + .`), içindeki `acilisdegerleri.xml`, `lastOpened.xml` ve `tercihler.xml` dosyalarını silin; ardından programı yönetici olarak çalıştırın.
3. **Temiz yeniden kurulum:** Sorun sürerse Denetim Masası’ndan UYAP Kelime İşlemci’yi kaldırıp bilgisayarı yeniden başlatın. `C:\Uyap` içindeki kişisel yedeklerinizi aldıktan sonra klasörü silin ve yukarıdaki tablodan güncel kurulumu yeniden yapın.

## İlgili 657 araçları

- [657 UDF Editörü (tarayıcıda aç, dönüştür, KVKK incele)](https://udf.657.com.tr/)
- [657 Dosyalar (masaüstü araçları)](/dosyalar/)

*Kaynak: [UYAP Doküman Editörü Resmî İndirme Sayfası](https://www.uyap.gov.tr/UYAP-Editor). Yeni sürümler 657.com.tr tarafından düzenli olarak takip edilmektedir.*
