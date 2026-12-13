---
title: "Barkod 657 v2.1.0 Yayımlandı: 1,97 MiB CAS Tasarımlı Barkod Okuyucu ve Kullanım Kılavuzu"
description: "Telefon kamerasını anlık barkod okuyucuya çeviren Barkod 657, CAS koyu/açık tema, canlı günlük ve toplam tarama sayaçları ve 1,97 MiB tek-EXE mimarisiyle yenilendi."
date: "2026-12-13"
kategori: ["Programlar", "Araçlar", "Haberler"]
odakAnahtar: "barkod 657"
hedefAnahtarlar: ["barkod 657", "telefon barkod okuyucu", "uyap barkod okutma"]
etiketler: ["barkod", "windows uygulaması", "kullanım kılavuzu"]
kaynak: "https://barkod.657.com.tr/"
gorsel: "./gorseller/kapak-barkod-657-v210.png"
gorselAlt: "Barkod 657 v2.1.0 CAS koyu tema web arayüzü, canlı bugün ve toplam tarama sayaçları"
---

Telefon kamerasını bilgisayara kablosuz barkod okuyucu olarak bağlayan **[Barkod 657](https://barkod.657.com.tr/)**, **v2.1.0** sürümüyle tamamen yenilendi. Önceki **155 MiB** boyutundaki paket yerine native Windows (WPF / .NET Framework 4.6.2) mimarisiyle **1,97 MiB** tek dosya (`.exe`) hâline getirildi. Tüm web ve masaüstü arayüzleri **CAS koyu ve açık tema** standardına geçirildi.

## Sürüm ve Doğrulama Bilgileri

| Bilgi | Değer |
|---|---|
| Ürün | Barkod 657 |
| Güncel sürüm | **v2.1.0** |
| Dosya boyutu | **1,97 MiB** (`2.068.480 bayt`) |
| Gereksinim | Windows 7 SP1 / 10 / 11 (.NET Framework 4.6.2) |
| İndirme | [barkod.exe indir](https://barkod.657.com.tr/downloads/barkod.exe) |
| Doğrulama dosyası | [barkod.exe.sha256](https://barkod.657.com.tr/downloads/barkod.exe.sha256) |
| Sürüm bildirimi | [version.json](https://barkod.657.com.tr/downloads/version.json) |
| SHA-256 | `cc35012ecef59486fe27d6beb721c051dfee05215baf8a2b3df133a0a26835e0` |

## v2.1.0 ile Neler Değişti?

- **%98,7 daha küçük paket:** 155 MiB yerine yalnızca **1,97 MiB** tek-EXE.
- **CAS koyu ve açık tema:** Hem masaüstü uygulamasında hem [barkod.657.com.tr](https://barkod.657.com.tr/) ve mobil tarayıcıda tutarlı CAS arayüzü.
- **Canlı günlük ve toplam sayaçlar:** Uygulama ve web arayüzünde Türkiye saatine göre **Bugün taranan** ve **Toplam taranan** barkod sayıları anlık olarak gösterilir.
- **Sürüm kontrolü:** [`version.json`](https://barkod.657.com.tr/downloads/version.json) ve [`barkod.exe.sha256`](https://barkod.657.com.tr/downloads/barkod.exe.sha256) canlı olarak yayımlanıyor.
- **Sadeleştirme:** PTT tarafındaki Turnstile engeli nedeniyle çalışmayan takip ve test sayfaları tamamen kaldırıldı.

## Adım Adım Kullanım Kılavuzu

### 1. İndirme ve SHA-256 Doğrulama
1. [barkod.657.com.tr](https://barkod.657.com.tr/) adresinden **`barkod.exe indir (v2.1.0)`** düğmesine tıklayın.
2. İsterseniz PowerShell'de dosya özetini doğrulayın:
   ```powershell
   Get-FileHash .\barkod.exe -Algorithm SHA256
   ```
   Çıktının `cc35012ecef59486fe27d6beb721c051dfee05215baf8a2b3df133a0a26835e0` değeriyle birebir eşleşmesi gerekir.

### 2. Telefon Eşleştirme (QR veya 6 Haneli Kod)
1. **`barkod.exe`** dosyasını çalıştırın (kurulum gerektirmez).
2. Masaüstü penceresinde **Bugün taranan / Toplam taranan** sayaçlarının hemen altında **QR kodu** ve **altı haneli bağlantı kodu** görünür.
3. Telefon kamerasıyla QR kodunu okutun veya tarayıcıdan [barkod.657.com.tr/scan.html](https://barkod.657.com.tr/scan.html) ekranını açıp altı haneli kodu girin.

![Barkod 657 mobil bağlantı kodu ekranı](./gorseller/barkod-657-mobil-tarama-v210.png)

### 3. Barkod Okutma
1. Bilgisayarda barkodun yazılmasını istediğiniz kutucuğa (Excel, UYAP veya herhangi bir metin alanı) tıklayın.
2. Telefon kamerasıyla barkodu okutun.
3. Okunan barkod anında etkin alana yazılıp `Enter` tuşu gönderilir; masaüstü penceresindeki geçmiş listesi ile canlı **Bugün / Toplam** sayaçları güncellenir.
