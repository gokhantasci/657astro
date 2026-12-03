---
title: "Yasal Faiz ve Yeniden Değerleme Oranıyla Kümülatif Hesaplama Aracı Yayında"
description: "Bir tutarı ve tarih aralığını girin; aynı paranın yasal faizle ve yıllık yeniden değerleme oranıyla (YDO) ne olacağını yan yana, kümülatif tabloyla görün. Araç nasıl çalışır, örnek hesap."
date: "2026-12-03"
kategori: ["Araç Rehberleri", "Hukuk", "Faiz"]
odakAnahtar: "yasal faiz ve yeniden değerleme oranı"
hedefAnahtarlar: ["yasal faiz ve yeniden değerleme oranı", "ydo ile tutar güncelleme", "kümülatif faiz hesaplama"]
etiketler: ["yargı harçları", "uygulama rehberi"]
kaynak: "https://657.com.tr/yasal-faiz-ve-yeniden-degerleme-hesaplama/"
gorsel: "./gorseller/kapak-alacak-faiz-kira.jpg"
gorselAlt: "Faiz ve alacak hesaplamalarını temsil eden 657.com.tr kapak görseli"
---

Bir alacağın, harcın ya da cezanın belirli bir tarihten bugüne ne kadar tuttuğu sorusu iki farklı yoldan cevaplanır: **yasal faiz** işletmek ya da tutarı **yeniden değerleme oranıyla** (YDO) güncellemek. İki yöntem birbirinden çok farklı sonuç verir. Yeni eklediğimiz [Yasal Faiz ve Yeniden Değerleme ile Kümülatif Hesaplama](/yasal-faiz-ve-yeniden-degerleme-hesaplama/) aracı, aynı tutarı ve aynı tarih aralığını iki yöntemle yan yana hesaplar.

## Araç ne yapar?

Üç bilgi girersiniz: **tutar**, **başlangıç tarihi** ve **bitiş tarihi**. Araç şunları gösterir:

- **Yasal faiz:** Tutara günlük işleyen basit faiz ve anapara + faiz toplamı. Faiz oranı değiştiği tarihlerde dönem ayrı satıra bölünür.
- **Yeniden değerleme:** Her yıl başında uygulanan YDO ile zincirleme büyüyen tutar, toplam artış tutarı ve toplam artış oranı.
- **Fark:** Yeniden değerlemeyle bulunan tutarla anapara + yasal faiz arasındaki fark.
- **Kümülatif tablo:** Başlangıç, her yıl başı ve bitiş tarihinde iki yöntemin ulaştığı tutar.

## Yöntemler nasıl işler?

**Yasal faiz** basit faizdir: anapara × yıllık oran × gün sayısı / (365 × 100). Başlangıç günü dahil, bitiş günü hariç sayılır; faiz kendi kendine işlemez (bileşik değildir). Oranlar 3095 sayılı Kanun ve ilgili Cumhurbaşkanı Kararları doğrultusunda araçtaki verilerden alınır.

**Yeniden değerleme oranı** (VUK mükerrer 298/B), bir yılın **Ekim ayındaki** Yİ-ÜFE on iki aylık ortalama değişimidir ve **izleyen yılın 1 Ocak'ında** uygulanır. Örneğin 2025 oranı olan %25,49, 1 Ocak 2026'da tutara işlenir. Oranlar yıl yıl bileşik olarak çarpılır: tutar × (1 + 2024 oranı) × (1 + 2025 oranı) gibi.

Araç, yeniden değerlemeyi **kıst uygulamadan** yalnızca yıl başlarında yapar. Başlangıç tarihiniz 1 Ocak ise o günkü oran tutara eklenmez (tutar zaten o günün tutarıdır); bitiş tarihiniz 1 Ocak ise o gün uygulanan oran dahil edilir. Henüz açıklanmamış bir yılın oranı tahmin edilmez; sonuç alanında hangi oranın uygulanmadığı yazılır.

## Örnek 1: 100.000 TL, 01.01.2024 – 01.01.2025

- **Yasal faiz:** 152 gün %9 ve 214 gün %24 üzerinden toplam **17.819,18 TL**. Anapara + faiz: **117.819,18 TL**.
- **Yeniden değerleme:** 2024 oranı %43,93, 01.01.2025'te uygulanır: 100.000 × 1,4393 = **143.930,00 TL**.
- **Fark:** 143.930,00 − 117.819,18 = **26.110,82 TL** (yeniden değerleme lehine).

## Örnek 2: 100.000 TL, 01.01.2024 – 30.06.2026

- **Yasal faiz:** 911 gün boyunca basit faiz: **53.654,79 TL**. Anapara + faiz: **153.654,79 TL**.
- **Yeniden değerleme:** 01.01.2025'te %43,93, 01.01.2026'da %25,49 uygulanır: 100.000 × 1,4393 × 1,2549 = **180.617,76 TL** (toplam artış %80,62).
- **Fark:** **26.962,97 TL**.

Kümülatif tablo bu örnekte dört satırdan oluşur: başlangıç, 01.01.2025, 01.01.2026 ve bitiş. Her satırda o tarihe kadar biriken yasal faiz ve yeniden değerlemeli tutar görünür.

## Ne zaman hangisi kullanılır?

Hangi yöntemin uygulanacağını **kanun, sözleşme ya da mahkeme kararı** belirler; araç bu seçimi yapmaz, yalnızca iki hesabı karşılaştırır. Genel olarak yasal faiz alacağın temerrüt süresine bağlı gecikme bedelini, yeniden değerleme ise maktu vergi, harç ve idari para cezaları gibi tutarların her yıl güncellenmesini anlatır. Ticari temerrüt, avans ve TTK 1530 gibi farklı faiz türlerini ayrı ayrı görmek için [Yasal ve ticari faiz hesaplama](/faiz-hesaplama/) aracını, tüm yıllara ait YDO oranlarını görmek için [Yeniden Değerleme Oranı Hesaplama](/yeniden-degerleme-orani-hesaplama/) sayfasını kullanabilirsiniz.

## Sınırlar

- Otomatik yasal faiz verisi 01.01.2024'ten başlar; bu tarihten önceki aralıklarda yeniden değerleme yine hesaplanır, faiz alanında nedeni yazılır.
- Faiz ile yeniden değerleme **birbirine eklenmez**; araç iki ayrı senaryoyu karşılaştırır.
- Ara ödeme, kısmi ödeme ve değişen anapara desteklenmez.

Hesabınızı yapmak için: [Yasal Faiz ve Yeniden Değerleme ile Kümülatif Hesaplama](/yasal-faiz-ve-yeniden-degerleme-hesaplama/).
