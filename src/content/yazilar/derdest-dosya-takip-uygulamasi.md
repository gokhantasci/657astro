---
title: "Derdest v1.4.1: Derdest Dosya ve Gecikmeli Yargı Takip Uygulaması"
description: "Mahkeme kalemleri için SQLite tabanlı, Office gerektirmeyen, Excel/Word rapor üreten ve CAS koyu/açık tema ile çalışan 0,97 MiB tek-EXE derdest dosya takip uygulaması."
date: "2026-12-13"
kategori: ["Programlar", "Araçlar", "Haberler"]
odakAnahtar: "derdest dosya takip"
hedefAnahtarlar: ["derdest dosya takip", "gecikmeli yargı raporu", "mahkeme derdest excel"]
etiketler: ["derdest", "windows uygulaması", "gecikmeli yargı"]
kaynak: "https://657.com.tr/dosyalar/"
---

**Derdest**, mahkeme kalemlerinin uzun süren ve derdest dosyalarını tek ekrandan takip etmesi, gecikme nedenlerini yönetmesi ve düzenli Excel/Word raporları üretmesi için geliştirilmiş **0,97 MiB** boyutunda tek dosya (`.exe`) Windows uygulamasıdır. Microsoft Office gerektirmez ve verilerinizi yerel SQLite veritabanında saklar.

## Sürüm ve Doğrulama Bilgileri

| Bilgi | Değer |
|---|---|
| Ürün | Derdest |
| Güncel sürüm | **v1.4.1** |
| Dosya boyutu | **0,97 MiB** (`1.020.928 bayt`) |
| Gereksinim | Windows 10 / 11 (.NET Framework 4.6) |
| İndirme | [derdest.exe indir](https://657.com.tr/dosyalar/uygulamalar/derdest.exe) |
| SHA-256 | `1893088615722b81208d99015edc7dca760b9c15c48838d1a30f18b1bd456d30` |

## v1.4.1 ile Öne Çıkan Özellikler

- **CAS koyu ve açık tema:** Tüm yüzeyler, sol menü, uyarılar ve tablolar `657.com.tr` CAS renk standardına geçirildi.
- **Tek `X` ve `Diğer / Açıklama` kuralı:** Excel gecikmeli yargı raporunda bir satırda **en fazla bir** gecikme nedeni sütununa **`X`** atılır. Standart nedenlerden (`Bekletici Mesele`, `Yakalama Kararları`, `ATK Raporu` vb.) biri seçiliyse `Diğer` ve `Açıklama` boş kalır; yalnızca `Diğer` durumunda açıklama sütunu doldurulur.
- **Mevcut gecikme sebebi korunur:** Yeni Excel/JSON içe aktarmalarında daha önce girilmiş gecikme sebepleri silinmez; yalnız boş alanlar tamamlanır.
- **Çevrimdışı çalışma:** Veritabanı tamamen kendi bilgisayarınızda tutulur. İsteğe bağlı yerel ağ (LAN) duyuru özelliği yalnızca aynı ağdaki Komisyon ↔ Mahkeme iletişimi için kullanılır.
- **Yerleşik rapor şablonları:** `RaporSablonu.docx` ve `RaporSablonu.xlsx` uygulama içine gömülüdür; tek tıkla çıktı alınır.

## İndirme ve Başlatma

[derdest.exe](https://657.com.tr/dosyalar/uygulamalar/derdest.exe) dosyasını doğrudan indirebilir veya tüm araçlarla birlikte **[657 Başlat](https://657.com.tr/657-baslat-masaustu-uygulama-merkezi/)** üzerinden kurup güncel tutabilirsiniz.
