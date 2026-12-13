---
title: "Dolap v1.1.3: Adliye Dosya, Hatırlatma ve Takvim Takip Uygulaması"
description: "Birim bazlı esas/karar takibi, resmî ve adli tatil işaretli takvim, canlı 657 tatil/tebligat senkronu, otomatik günlük yedek ve CAS koyu/açık temasıyla yenilenen Dolap."
date: "2026-12-13"
kategori: ["Programlar", "Araçlar", "Haberler"]
odakAnahtar: "dolap dosya takip"
hedefAnahtarlar: ["dolap dosya takip", "adliye hatırlatma programı", "müdürün dolabı"]
etiketler: ["dolap", "windows uygulaması", "dosya takibi"]
kaynak: "https://657.com.tr/dosyalar/"
---

**Dolap** (Müdürün Dolabı), adliye birimlerinde dosya, hatırlatma, duruşma ve günlük iş takibini tek yerde toplamak için geliştirilmiş **4,24 MiB** tek dosya (`.exe`) Windows uygulamasıdır. **v1.1.3** sürümüyle tamamen **CAS koyu ve açık tema** standardına geçirildi ve `657.com.tr` ortak veri kaynaklarına bağlandı.

## Sürüm ve Doğrulama Bilgileri

| Bilgi | Değer |
|---|---|
| Ürün | Dolap |
| Güncel sürüm | **v1.1.3** |
| Dosya boyutu | **4,24 MiB** (`4.443.136 bayt`) |
| Gereksinim | Windows 10 / 11 (.NET Framework 4.7.2) |
| İndirme | [dolap.exe indir](https://657.com.tr/dosyalar/uygulamalar/dolap.exe) |
| SHA-256 | `8f20f17bccfad007dc6434e0805603c94ac30666fb24a0567a1e8eb65b79ba9a` |

## v1.1.3 ile Neler Yenilendi?

- **CAS koyu ve açık tema:** Tüm paneller, menüler, uyarılar ve formlar `657.com.tr` CAS standardıyla uyumlu.
- **Sadeleşmiş yapı:** Harici gömülü uygulama modülleri kaldırıldı; diğer 657 araçları **[657 Başlat](https://657.com.tr/657-baslat-masaustu-uygulama-merkezi/)** üzerinden bağımsız olarak çalışır.
- **Renkli tatil işaretli takvim:** Açılır takvimde **resmî tatiller kırmızı**, **hafta sonları kehribar** ve **adli tatil günleri mavi** olarak belirgin biçimde işaretlenir.
- **Ortak canlı kaynaklar:** Resmî tatiller (`tatiller.json`) ve tebligat ücretleri (`tebligat-ucretleri.json`) diğer 657 uygulamalarıyla aynı canlı kaynaktan (GitHub yedekli) güncellenir.
- **Hızlı klavye akışı:** `Esas No` alanında `2026/1` yazıp **`Enter`** veya **`Tab`** bastığınızda doğrudan **`Karar No`** alanına geçer; `/` tuşu yıl ve sıra kutuları arasında hızlı geçiş sağlar.
- **Bağımsız jRobot bağlantısı:** Ayarlar → Veri ve yedek altındaki **UYAP JSON Robot'u aç** düğmesi doğrudan güncel bağımsız `UYAPJsonRobot.exe` dosyasını başlatır.
- **Ortak bildirim ve yedek:** Günde bir kez ortak canlı geri sayım / özel gün bildirimi gösterir ve her gün otomatik veritabanı yedeği alır (son 30 yedek saklanır).

## İndirme ve Başlatma

[dolap.exe](https://657.com.tr/dosyalar/uygulamalar/dolap.exe) dosyasını doğrudan indirebilir veya **[657 Başlat](https://657.com.tr/657-baslat-masaustu-uygulama-merkezi/)** üzerinden kurup tek tıkla güncel tutabilirsiniz.
