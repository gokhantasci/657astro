---
title: "657 Başlat v1.1.3: Tüm Masaüstü Uygulamaları Tek Merkezde"
description: "Dikte, Barkod, Terfi Cetveli, Yargılama Gideri, Kesinleşme, Ceza Hesap, Mevzuat 657, Derdest, Dolap ve jRobot 657 uygulamalarını tek pencereden başlatan ve SHA-256 doğrulamalı güncelleyen uygulama merkezi."
date: "2026-12-13"
kategori: ["Programlar", "Araçlar", "Haberler"]
odakAnahtar: "657 başlat"
hedefAnahtarlar: ["657 başlat", "adliye uygulamaları", "657 masaüstü merkezi"]
etiketler: ["657 başlat", "windows uygulaması", "otomatik güncelleme"]
kaynak: "https://657.com.tr/dosyalar/"
---

**657 Başlat**, `657.com.tr` tarafından geliştirilen tüm Windows masaüstü araçlarını tek pencereden indirmenizi, başlatmanızı ve **SHA-256 doğrulamalı** olarak güncel tutmanızı sağlayan hafif uygulama merkezidir. Kurulum gerektirmez ve **0,82 MiB** tek dosya (`.exe`) olarak çalışır.

## Sürüm ve Doğrulama Bilgileri

| Bilgi | Değer |
|---|---|
| Ürün | 657 Başlat |
| Güncel sürüm | **v1.1.3** |
| Dosya boyutu | **0,82 MiB** (`861.184 bayt`) |
| Gereksinim | Windows 10 / 11 (.NET Framework 4.6.2) |
| İndirme | [657-baslat.exe indir](https://657.com.tr/dosyalar/uygulamalar/657-baslat.exe?v=1.1.3) |
| Uygulama manifest'i | [manifest.json](https://657.com.tr/dosyalar/uygulamalar/manifest.json) |
| SHA-256 | `6df4eda3802d90dfde501a05f9d2e3f346a0bc4e4a0d2f06837a1b62856e0fa3` |

## Öne Çıkan Özellikler

- **Otomatik keşif:** [`manifest.json`](https://657.com.tr/dosyalar/uygulamalar/manifest.json) üzerinden yayımlanan yeni araçlar **657 Başlat** penceresine otomatik olarak eklenir.
- **Tek tıkla güncelleme:** Kurulu uygulamaların sürüm farkı otomatik tespit edilir; **Tümünü Güncelle** ile SHA-256 doğrulaması yapılarak güncellenir.
- **Tam genişlikte CAS arayüz:** Pencere genişliğine göre 2–5 sütun arasında otomatik yerleşir; koyu/açık tema ve ortak yazı tipi tercihleri (`Aa`) tüm 657 uygulamalarıyla ortak (`%LOCALAPPDATA%\657\ui-prefs.json`) saklanır.
- **Canlı 657 haber şeridi ve ortak bildirim:** Üst şeritte `657.com.tr` son başlıkları akar; geri sayım ve özel gün bildirimleri tüm paket genelinde günde bir kez gösterilir.

## Merkezdeki Uygulamalar

1. **Dikte 657** (`v1.3.0`) — Telefondan bilgisayara güvenli dikte aktarımı ve çevrimdışı Whisper STT
2. **Barkod 657** (`v2.1.9`) — Telefon kamerasından anlık barkod okutma
3. **Terfi Cetveli Sihirbazı** (`v1.3.1`) — 12 adımda hâkim terfi iş cetveli
4. **Yargılama Gideri** (`v3.4.5`) — Dönem bazlı tebligat, e-tebligat, KEP ve harç hesabı
5. **Kesinleşme Hesapla** (`v3.4.1`) — Resmî ve adli tatil kontrollü süre hesabı
6. **Ceza Hesap** (`v3.1.4`) — TCK m. 61 sıra kontrollü oran, indirim ve artırım hesabı
7. **Mevzuat 657** (`v2.0.1`) — Mini Ceza Mevzuatı okuyucu
8. **Derdest** (`v1.4.1`) — Derdest dosya ve gecikmeli yargı takibi
9. **Dolap** (`v1.1.3`) — Adliye dosya, hatırlatma ve takvim takibi
10. **jRobot 657** (`v2.2.4`) — UYAP JSON Robot masaüstü kabuğu

## Hızlı Başlangıç

1. [657-baslat.exe](https://657.com.tr/dosyalar/uygulamalar/657-baslat.exe?v=1.1.3) dosyasını indirip çalıştırın.
2. İstediğiniz uygulamanın kartındaki **İndir ve Kur** düğmesine basın.
3. Kurulan uygulamalar doğrudan **Aç** düğmesiyle başlatılır; güncelleme geldiğinde sarı **Güncelle** rozeti görünür.
