---
title: "Dikte 657 v1.2.0 Yayımlandı: 1,99 MiB Hafif Masaüstü Uygulaması ve Kullanım Kılavuzu"
description: "Telefondan bilgisayara hızlı metin aktarımı sunan Dikte 657, CAS tarzı yeni native Windows arayüzüyle 155 MiB'tan 1,99 MiB'a indi. İndirme, SHA-256 ve adım adım kullanım kılavuzu."
date: "2026-12-13"
kategori: ["Programlar", "Araçlar", "Haberler"]
odakAnahtar: "dikte 657 masaüstü uygulaması"
hedefAnahtarlar: ["dikte 657", "telefondan bilgisayara yazı gönderme", "sesle yazı yazma"]
etiketler: ["dikte", "windows uygulaması", "kullanım kılavuzu"]
kaynak: "https://dikte.657.com.tr/"
gorsel: "./gorseller/kapak-dikte-657-v120.png"
gorselAlt: "Dikte 657 web arayüzü ve yeni v1.2.0 Windows uygulaması indirme ekranı"
---

Telefondan bilgisayara güvenli ve hızlı metin aktarımı sağlayan **[Dikte 657](https://dikte.657.com.tr/)**, masaüstü uygulaması **v1.2.0** sürümüyle tamamen yenilendi. Önceki **155 MiB** boyutundaki paket yerine, gömülü tarayıcı motoru içermeyen native Windows (WPF / .NET Framework 4.6.2) mimarisiyle **1,99 MiB** tek dosya (`.exe`) hâline getirildi.

## Sürüm ve Doğrulama Bilgileri

| Bilgi | Değer |
|---|---|
| Ürün | Dikte 657 |
| Güncel sürüm | **v1.2.0** |
| Dosya boyutu | **1,99 MiB** (`2.085.888 bayt`) |
| Gereksinim | Windows 7 SP1 / 10 / 11 (.NET Framework 4.6.2) |
| İndirme | [dikte.exe indir](https://dikte.657.com.tr/downloads/dikte.exe) |
| Doğrulama dosyası | [dikte.exe.sha256](https://dikte.657.com.tr/downloads/dikte.exe.sha256) |
| Sürüm bildirimi | [version.json](https://dikte.657.com.tr/downloads/version.json) |
| SHA-256 | `b2a656c02cae84960d673aa13d1c0929f891e66f25cf0b2ec19127c55220fc8d` |

## v1.2.0 ile Neler Değişti?

- **%98,7 daha küçük paket:** 155 MiB yerine yalnızca **1,99 MiB** tek-EXE.
- **CAS koyu ve açık tema:** Üst çubuktaki tema düğmesiyle gözü yormayan koyu ve açık arayüz arasında anında geçiş.
- **Sürüm kontrol dosyaları:** Otomatik ve manuel doğrulama için [`version.json`](https://dikte.657.com.tr/downloads/version.json) ve [`dikte.exe.sha256`](https://dikte.657.com.tr/downloads/dikte.exe.sha256) canlı olarak yayımlanıyor.
- **Onaylı eşleştirme:** Her yeni telefon bağlantısı bilgisayar penceresinden açık kullanıcı onayı gerektirir.

## Adım Adım Kullanım Kılavuzu

### 1. İndirme ve SHA-256 Doğrulama
1. [dikte.657.com.tr](https://dikte.657.com.tr/#kullanim-rehberi) adresinden **`Windows uygulamasını indir`** düğmesine tıklayın.
2. İsterseniz PowerShell'de indirdiğiniz dosyanın özetini kontrol edin:
   ```powershell
   Get-FileHash .\dikte.exe -Algorithm SHA256
   ```
   Çıktının yukarıdaki SHA-256 değeriyle (`b2a656c02cae84960d673aa13d1c0929f891e66f25cf0b2ec19127c55220fc8d`) birebir eşleşmesi gerekir.

### 2. Oturum Başlatma ve Telefon Eşleştirme
1. **`dikte.exe`** dosyasını çalıştırın (kurulum gerektirmez).
2. Uygulama açıldığında ekranda otomatik olarak **QR kodu** ve **altı haneli davet kodu** oluşturulur.
3. Telefonunuzun kamerasıyla QR kodunu okutun veya tarayıcıdan [dikte.657.com.tr](https://dikte.657.com.tr/) → **Kodla katıl** sekmesine altı haneli kodu girin.
4. Bilgisayar ekranında beliren eşleşme isteğini onaylayın.

### 3. Metin ve Dikte Aktarımı
1. Telefon klavyesinin **mikrofon (sesle yazma)** tuşuyla veya doğrudan yazarak metninizi oluşturun.
2. Gönderdiğiniz metin anında bilgisayar penceresindeki alana düşer.
3. Bilgisayar üzerinden tek tıkla panoya kopyalayıp Word, UYAP Doküman Editörü veya istediğiniz uygulamaya yapıştırabilirsiniz.

### 4. Güvenli Güncelleme
Uygulamanın sağ üst durum çubuğunda kurulu sürüm (`v1.2.0`) yer alır. Yeni bir sürüm yayımlandığında [`version.json`](https://dikte.657.com.tr/downloads/version.json) üzerinden sürüm numarası, boyut ve SHA-256 özetini karşılaştırarak güncel `dikte.exe` dosyasını indirebilirsiniz.

> Kurulum yapmak istemiyorsanız tüm işlemler [dikte.657.com.tr](https://dikte.657.com.tr/) üzerinden doğrudan tarayıcıda da kullanılabilir.
