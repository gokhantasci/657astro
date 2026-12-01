---
title: "81 İl ve 973 İlçe İçin Güneş Doğuş–Batış Saatleri ve Gece Vakti Hesaplama Aracı Yayında"
description: "Tarih, il ve ilçe seçerek güneş doğuş-batış saatlerini, 1990–2015 tarihsel yaz saati geçişlerini ve TCK m. 6/1-e gece vakti aralığını hesaplayın."
date: "2026-12-01"
updated: "2026-12-01"
kategori: ["Araçlar", "Haberler"]
odakAnahtar: "güneş doğuş batış saatleri"
hedefAnahtarlar: ["güneş doğuş batış saatleri", "uyap güneş saatleri", "gece vakti hesaplama"]
etiketler: ["uygulama rehberi", "hukuki süreler", "adalet bakanlığı"]
kaynak: "https://giris.uyap.gov.tr/zaman"
gorsel: "./gorseller/kapak-gunes-dogus-batis.jpg"
gorselAlt: "Güneş doğuş ve batış saatleri ile TCK gece vakti hesaplama aracı: 81 il ve 973 ilçe için tarih ve saat dilimi illüstrasyonu"
---

Türkiye genelindeki **81 il ve 973 ilçe** için seçilen tarihteki güneşin doğuş ve batış saatlerini, yaz saati uygulamasını ve ceza hukukundaki **gece vakti** sınırlarını saniyeler içinde hesaplayan [**Güneş Doğuş ve Batış Saatleri Aracı**](/gunes-dogus-batis-saatleri/) 657.com.tr’de kullanıma sunuldu. Adli soruşturmalarda ve yargılamalarda sıkça başvurulan **UYAP Güneş Doğuş Batış Zamanı** hesaplama esaslarıyla tam uyumlu çalışan araç, tarayıcıda kuruluma veya sunucu sorgusuna ihtiyaç duymadan çalışıyor.

Ceza ve muhakeme hukukunda suçun işlendiği anın **gündüz** mü yoksa **gece vakti** mi sayıldığı; nitelikli hal uygulaması, arama veya el koyma kararlarının zamanı gibi kritik sonuçlar doğuruyor. Yeni araçla hem seçilen günün kesin değerleri hem de ilgili ayın tamamı tek tabloda görüntülenip CSV/Excel çıktısı alınabiliyor.

## Araçta Hangi Özellikler Yer Alıyor?

- **81 İl ve 973 İlçe Desteği:** İl seçildiğinde bağlı ilçeler otomatik listelenir; ilçe seçilmezse il merkezinin enlem ve boylam koordinatları esas alınır.
- **Kesin Tarih ve Aylık Tablo Senkronizasyonu:** Gün/ay/yıl seçicisiyle doğrudan tek bir güne odaklanabilir veya ay/yıl seçicileriyle o ayın tüm günlerini aynı tabloda karşılaştırabilirsiniz.
- **Tarihsel Yaz Saati Uygulaması (1990–2015):** Eski dosya ve olay tarihleri için **1990 ile 2015 yılları arasındaki 26 yaz saati başlangıç ve bitiş tarihi** dikkate alınır; **2016 ve sonrası** için sürekli `UTC+3` saat dilimi uygulanır.
- **Yaz Saati Tarihleri Penceresi:** Araç üzerindeki **"Yaz saati uygulama tarihlerini görüntüle"** düğmesiyle 1990–2015 arasındaki tüm başlangıç ve bitiş tarihleri tek pencerede incelenebilir.
- **Excel (CSV) Dışa Aktarma:** İsterseniz yalnızca seçili konuma ait aylık tabloyu, isterseniz bir ilin tüm ilçelerini kapsayan listeyi tek tıkla CSV biçiminde indirebilirsiniz.

## Türkiye Yaz Saati Uygulama Tarihleri (1990–2015) Nasıl Hesaplanıyor?

Geçmişe dönük dosyalarda yapılan en yaygın hatalardan biri, yılın yaz saati mi yoksa kış saati (`UTC+2`) döneminde mi kaldığının gözden kaçırılmasıdır. Araç, **UYAP Zaman** modülünde yer alan resmî saat geçiş takvimini uygular:

| Dönem | Uygulanan Saat Dilimi | Geçiş Kuralı |
| --- | --- | --- |
| **1990–2015 Yaz Saati Aralığı** | **UTC+3** | Başlangıç tarihinde saat **03.00’ten itibaren** 1 saat ileri alınır. |
| **1990–2015 Kış Saati Aralığı** | **UTC+2** | Bitiş tarihinde saat **04.00’ten itibaren** 1 saat geri alınır. |
| **2016 ve Sonrası** | **Sürekli UTC+3** | Yıl boyunca saat değişikliği yapılmadan `UTC+3` esas alınır. |

Örneğin Ankara Akyurt için **28.03.2015** tarihinde güneş doğuşu `05:38`, batışı `18:07` (`UTC+2`) olarak hesaplanırken; yaz saatinin başladığı **29.03.2015** günü saatlerin ileri alınmasıyla birlikte doğuş `06:37`, batış `19:08` (`UTC+3`) olur. Araç aylık tabloda yaz ve kış saati geçiş günlerini ayrıca etiketleyerek görsel uyarı verir.

## TCK m. 6/1-e Uyarınca Gece Vakti Hesabı

5237 sayılı Türk Ceza Kanunu’nun **6/1-e maddesi** uyarınca *"gece vakti"* deyiminden **güneşin batmasından bir saat sonra başlayan ve doğmasından bir saat evveline kadar devam eden zaman süresi** anlaşılır. Araç, seçilen konum ve tarih için yalnızca güneş doğuş ve batış saatlerini değil, doğuş/batış verisinden türetilen **gece vakti başlangıç (`batış + 1 saat`)** ve **gece vakti bitiş (`doğuş - 1 saat`)** saatlerini de otomatik olarak hesaplar.

## Resmî Kaynaklar ve İlgili Araçlar

- **Güneş Doğuş ve Batış Saatleri Aracı:** [`/gunes-dogus-batis-saatleri/`](/gunes-dogus-batis-saatleri/)
- **Kesinleşme Hesaplama (Adli ve Resmî Tatiller):** [`/kesinlesme/`](/kesinlesme/)
- **Hukuki Süre ve Zamanaşımı Araçları:** [`/hukuki-sure-hesaplama/`](/hukuki-sure-hesaplama/)
- **Resmî Referans:** [T.C. Adalet Bakanlığı UYAP Ortak Giriş — Güneş Doğuş Batış Zamanı](https://giris.uyap.gov.tr/zaman)
