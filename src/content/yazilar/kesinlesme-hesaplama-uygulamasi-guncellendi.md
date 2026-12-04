---
title: "Kesinleşme Hesapla Uygulaması: Tebliğden Kesinleşme Tarihini Bulun"
description: "Kesinleşme Hesapla, tebliğ tarihi, süre ve mahkeme türüne göre kesinleşme tarihini bulan tek exe uygulamadır. Kurulum gerekmez, renk teması seçilebilir."
date: "2026-04-07"
updated: "2026-12-04"
kategori: ["Programlar"]
odakAnahtar: "kesinleşme hesaplama uygulaması"
hedefAnahtarlar: ["kesinleşme hesaplama uygulaması", "kesinleşme tarihi hesaplama", "kesinleşme hesapla"]
etiketler: ["kesinleşme", "uygulama rehberi", "süre hesaplama"]
kaynak: "https://657.com.tr/kesinlesme-hesaplama-uygulamasi-guncellendi/"
gorsel: "./gorseller/kesinlesme-hesapla-uygulamasi-sonuc.png"
gorselAlt: "Kesinleşme Hesapla uygulamasında tebliğ tarihi, süre ve mahkeme türü girildikten sonra kesinleşme tarihinin gösterildiği ekran"
---

Kesinleşme Hesapla, bir kararın kesinleşme tarihini tebliğ tarihinden hesaplayan küçük bir Windows uygulamasıdır. Tek bir `.exe` dosyasıdır, kurulum gerektirmez. Arayüz yeniden tasarlandı ve [sitedeki kesinleşme hesaplama aracıyla](/kesinlesme-hesaplama/) aynı mantığı kullanır.

**İndirme:** [Kesinleşme Hesapla 2.0 (kesinlesme.exe, 0,85 MB)](https://657.com.tr/dosyalar/uygulamalar/kesinlesme.exe)

![Kesinleşme Hesapla uygulamasının açılış ekranı: tebliğ tarihi, süre, mahkeme türü ve hesaplama düğmeleri](./gorseller/kesinlesme-hesapla-uygulamasi-ana-ekran.png)

## Uygulama ne yapar?

"Tebliğ ve Süre" bölümünde üç bilgi girilir.

- **Tebliğ tarihi:** Takvim düğmesiyle seçilir ya da elle yazılır. Açılışta bugünün tarihi hazır gelir.
- **Süre:** Sayı ve birim olarak girilir (örneğin 2 hafta).
- **Mahkeme türü:** Listeden seçilir, örneğin "Ceza Mahkemeleri (2 hafta)".

"Hesapla (F6)" düğmesine basınca "Açıklamalar" bölümünde kesinleşme tarihi, haftanın günü ve kaç gün sonra olduğu yazar. Örneğin 4 Aralık 2026 tebliğ tarihi ve 2 haftalık süre için sonuç "19.12.2026 (Cumartesi), 15 gün sonra" olarak görünür. "Temizle" alanları sıfırlar.

![Kesinleşme Hesapla uygulamasında hesaplanmış kesinleşme tarihi: 19.12.2026 Cumartesi, 15 gün sonra](./gorseller/kesinlesme-hesapla-uygulamasi-sonuc.png)

## Diğer özellikler

- **Yaklaşan resmî tatil:** Pencerenin üstünde bir sonraki resmî tatile kaç gün kaldığı yazar.
- **Yapılacaklar (F7) ve Ekle (F5):** Hesapladığınız tarihleri bir listeye ekleyip sonra bakabilirsiniz.
- **Palet ve font:** Renk teması ve yazı tipi üstteki düğmelerden değiştirilir.
- **Son haberler:** Üst şeritte 657.com.tr haberleri akar. Uygulama açılışta yalnızca sürüm ve haber bilgisini okur.

## Kullanırken dikkat edilecekler

- Windows ilk çalıştırmada "bilinmeyen yayıncı" uyarısı verebilir. "Ek bilgi" ve "Yine de çalıştır" ile devam edilir. Dosyanın özetini (SHA-256) [indirme sayfasında](/dosyalar/) karşılaştırabilirsiniz.
- Hesap hazırlık amaçlıdır. Kesinleşme tarihini dosyadaki tebliğ belgesi ve ilgili kanun hükmüyle ayrıca kontrol edin.
- Eski ve daha büyük sürüm de [Dosyalar](/dosyalar/) bölümünde durur.
