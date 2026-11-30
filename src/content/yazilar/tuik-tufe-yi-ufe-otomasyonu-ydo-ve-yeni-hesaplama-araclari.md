---
title: "TÜİK TÜFE ve Yİ-ÜFE Verileri Artık Otomatik İşleniyor: Yeniden Değerleme Oranı, Alım Gücü ve Sözleşme Endeksleme Araçları Yayında"
description: "TÜİK bültenleri yayımlandığı anda otomatik çekiliyor; Ekim Yİ-ÜFE 12 aylık ortalamasıyla Yeniden Değerleme Oranı, Alım Gücü ve TÜFE+Yİ-ÜFE Sözleşme Endeksleme araçları açıldı."
date: "2026-12-01"
updated: "2026-12-01"
kategori: ["Ekonomi", "Araçlar", "Haberler"]
odakAnahtar: "tüfe yi-üfe yeniden değerleme oranı"
hedefAnahtarlar: ["tüfe yi-üfe hesaplama", "yeniden değerleme oranı hesaplama", "paranın alım gücü hesaplama"]
etiketler: ["enflasyon farkı", "kira artışı", "uygulama rehberi"]
kaynak: "https://veriportali.tuik.gov.tr/tr/press/58291"
gorsel: "./gorseller/kapak-tuik-otomasyon-ydo.jpg"
gorselAlt: "TÜİK TÜFE ve Yİ-ÜFE verilerinin otomatik senkronizasyonu, Yeniden Değerleme Oranı ve endeksleme hesaplayıcıları kapak illüstrasyonu"
---

Türkiye İstatistik Kurumu (**TÜİK**) tarafından her ayın 3’ünde (hafta sonu veya tatile rastlaması hâlinde ilk iş günü saat **10.00**’da) yayımlanan **Tüketici Fiyat Endeksi (TÜFE)** ve **Yurt İçi Üretici Fiyat Endeksi (Yİ-ÜFE)** bültenleri artık 657.com.tr altyapısına **tam otomatik** olarak işleniyor. En son [58291 sayılı Ekim 2026 TÜFE bülteni](https://veriportali.tuik.gov.tr/tr/press/58291) ve [58035 sayılı Ekim 2026 Yİ-ÜFE bülteni](https://veriportali.tuik.gov.tr/tr/press/58035) doğrudan resmî Excel tablolarından çekilerek sitenin tüm hesaplama motorlarına aktarıldı.

Yeni kurulan zamanlanmış otomasyon, resmî yayın günlerinde saat **10.01**’den itibaren TÜİK Veri Portalı’nı periyodik olarak denetliyor; yeni ayın TÜFE ve Yİ-ÜFE tabloları yayımlanır yayımlanmaz indirip doğrulayarak **enflasyon farkı**, **kira artış sınırı**, **yeniden değerleme oranı**, **alım gücü** ve **aylık haberleri** insan müdahalesi olmadan güncelliyor.

## Ekim 12 Aylık Ortalama ile Yeniden Değerleme Oranı (YDO) Enflasyon Hesabına Katıldı

213 sayılı Vergi Usul Kanunu’nun (**VUK**) mükerrer 298/B maddesi uyarınca **Yeniden Değerleme Oranı (YDO)**, ilgili yılın Ekim ayı dâhil son **12 aylık ortalama Yİ-ÜFE** artış oranından hesaplanıyor. Yapılan güncellemeyle birlikte [**Enflasyon Farkı Hesaplama Robotu**](/enflasyon-farki-hesaplama-robotu/) artık yalnızca memur maaş zammı ve enflasyon farkını değil; Ekim Yİ-ÜFE 12 aylık ortalamasına göre **Yeniden Değerleme Oranı (%27,83)**, Ekim TÜFE 12 aylık ortalaması (**%31,23**) ve gelecek yıl YDO ön projeksiyonunu da aynı ekranda karşılaştırmalı olarak gösteriyor.

| Gösterge (Ekim 2026 Resmî Veri) | Değer | Dayandığı Bülten | Kullanıldığı Hesaplama |
| --- | ---: | --- | --- |
| **Aylık TÜFE Değişimi** | %2,58 | TÜFE (`58291`, 2025=100: 140,77) | Memur 6 aylık enflasyon farkı & emekli zammı |
| **TÜFE 12 Aylık Ortalama** | %31,23 | TÜFE (`58291`) | Kasım 2026 kira artış yasal üst sınırı (TBK m.344) |
| **Aylık Yİ-ÜFE Değişimi** | %1,65 | Yİ-ÜFE (`58035`, 2003=100: 5.998,51) | Sözleşme endeksleme ve gelecek yıl YDO projeksiyonu |
| **Yİ-ÜFE 12 Aylık Ortalama (YDO)** | **%27,83** | Yİ-ÜFE (`58035`) / VUK 599 | 2026 yılı Yeniden Değerleme Oranı (2027 harç/vergi/ceza baz oranı) |

## TÜFE ve Yİ-ÜFE Verilerinden Neler Hesaplanabilir? (Yeni Açılan Araçlar)

Resmî aylık TÜFE ve Yİ-ÜFE serilerinin 2005’ten bugüne eksiksiz aktarılmasıyla birlikte 657.com.tr’de üç yeni hesaplama aracı daha yayına alındı:

1. [**Yeniden Değerleme Oranı (YDO) Hesaplama Aracı**](/yeniden-degerleme-orani-hesaplama/): 2005–2026 yılları arasındaki tüm resmî Ekim Yİ-ÜFE 12 aylık ortalamalarıyla maktu harç, vergi dilimi veya idari para cezası tutarlarını güncelleyin; ayrıca **Kasım 2026 – Ekim 2027** ayları için kendi Yİ-ÜFE tahminlerinizi girerek gelecek yılın YDO oranını VUK m. 298/B formülüyle önceden hesaplayın.
2. [**Geçmiş Enflasyon ve Paranın Alım Gücü Hesaplama**](/gecmis-enflasyon-alim-gucu-hesaplama/): Ocak 2005’ten bugüne herhangi iki ay arasında resmî **TÜFE (2025=100)** ve **Yİ-ÜFE (2003=100)** endekslerine göre birikimli enflasyonu, paranın bugünkü eşdeğer TL değerini ve alım gücü kaybını yan yana görün.
3. [**TÜFE / Yİ-ÜFE Sözleşme Fiyat Farkı ve Endeksleme Hesaplama**](/tufe-yi-ufe-endeksleme-hesaplama/): Ticari anlaşmalar, hizmet bedelleri ve hak edişler için yaygın kullanılan **%50 TÜFE + %50 Yİ-ÜFE**, **%100 Yİ-ÜFE**, **%100 TÜFE** veya özel ağırlıklarla sözleşme güncelleme tutarını hesaplayın.

Bunun yanında mevcut [**Enflasyon Farkı Hesaplama Robotu**](/enflasyon-farki-hesaplama-robotu/) ve [**Kira Artış Hesaplama (TBK m.344)**](/kira-artis-hesaplama/) araçları da her ay TÜİK’in yeni bülteni yayımlandığı anda otomatik güncellenen aynı merkezi veriden beslenmeye devam ediyor.

## Resmî Kaynaklar

- [TÜİK Tüketici Fiyat Endeksi (TÜFE), Ekim 2026 (Bülten 58291)](https://veriportali.tuik.gov.tr/tr/press/58291)
- [TÜİK Yurt İçi Üretici Fiyat Endeksi (Yİ-ÜFE), Ekim 2026 (Bülten 58035)](https://veriportali.tuik.gov.tr/tr/press/58035)
- [VUK Sıra No: 599 ile %27,83 Yeniden Değerleme Oranı Resmî Gazete Analizi](/2026-yili-yeniden-degerleme-orani-resmi-gazetede-yayimlandi-vuk-599/)
