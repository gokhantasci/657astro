---
title: "Ceza Kanunları Tadında Mini Mevzuat Okuyucu ve Çevrimdışı Tek Dosya (.html) Yayında"
description: "mevzuat.gov.tr güncel 18 temel ceza kanunu; seri muhakeme, basit yargılama ve uzlaşma ikonlarıyla çevrimiçi okuyucu ve kurulumsuz tek dosya çevrimdışı sürüm."
date: "2026-12-01"
updated: "2026-12-01"
kategori: ["Araçlar", "Haberler"]
odakAnahtar: "ceza kanunları mevzuat"
hedefAnahtarlar: ["ceza kanunları mevzuat", "seri muhakeme basit yargılama uzlaşma", "çevrimdışı ceza mevzuatı"]
etiketler: ["uygulama rehberi", "adalet bakanlığı", "ceza infaz"]
kaynak: "https://www.mevzuat.gov.tr/"
gorsel: "./gorseller/kapak-mini-mevzuat.jpg"
gorselAlt: "Mini Ceza Mevzuatı okuyucu ve çevrimdışı tek dosya aracı: klasik ağaç dizini, seri muhakeme, basit yargılama ve uzlaşma ikonları illüstrasyonu"
---

Adliye çalışanlarının yıllardır masaüstünde kullandığı klasik `CezaKanunlari` yardım kitabının hızlı erişim düzenini **mevzuat.gov.tr’nin güncel 2026 metinleriyle** birleştiren [**Mini Ceza Mevzuatı Okuyucu**](/mevzuat/) 657.com.tr’de yayına alındı. Bölümde **18 temel ceza, yargılama ve infaz kanunu** yer alırken; her madde üzerinde **Seri Muhakeme (`⚡`)**, **Basit Yargılama (`⚖`)**, **Uzlaşma (`🤝`)**, **Önödeme (`💳`)** ve **Şikâyete Tabi (`📝`)** işaretleri tek bakışta görülebiliyor.

Bunun yanında internet erişimi olmayan veya dış program kurulumuna izin vermeyen Windows 7 ve üzeri adliye bilgisayarları için **kurulumsuz, sağ tuş “Engeli Kaldır” işlemi gerektirmeyen tek dosyalık çevrimdışı HTML sürümü** (`657-ceza-mevzuati.html`) de doğrudan indirilebilir hizmet olarak sunuluyor.

## Klasik Tarzda Hangi Yenilikler Sunuluyor?

- **18 Temel Kanun Güncel Metinleriyle:** 5237 sayılı [Türk Ceza Kanunu](/mevzuat/5237/), 5271 sayılı [Ceza Muhakemesi Kanunu](/mevzuat/5271/), 5275 sayılı [İnfaz Kanunu](/mevzuat/5275/), 5326 sayılı Kabahatler Kanunu, 5395 sayılı Çocuk Koruma Kanunu, 5235 sayılı Teşkilat Kanunu, 6136 SK, 5607 SK, 6284 SK, 5941 sayılı Çek Kanunu ve ilgili 18 mevzuatın güncel tam metinleri tek çatı altında toplanıyor.
- **Usul İkonları ve Anlık Süzme:** Maddeler üzerinde CMK m. 250 (**⚡ Seri Muhakeme**), CMK m. 251 (**⚖ Basit Yargılama**), CMK m. 253 (**🤝 Uzlaşma** — 7571 SK ve güncel istisnalar dahil), TCK m. 75 (**💳 Önödeme**) ve şikâyet şartı (**📝 Şikâyete Tabi**) rozetleri yer alıyor; tek tıkla yalnızca ilgili usule tabi maddeler listelenebiliyor.
- **Sol Ağaç Dizini ve Madde Atlama:** Tıpkı klasik CHM yapısındaki gibi sol tarafta **Sık Kullanılan Hükümler** (*Haksız Tahrik*, *Yaş Küçüklüğü*, *Erteleme*, *Önödeme*, *Koşullu Salıverilme* vb.) ve kanun içi bölüm ağacı bulunur; üst kutudan madde numarası yazarak doğrudan maddeye atlanır.

## Tek Dosya Çevrimdışı Sürüm ve Dahili Güncelleme Kontrolü

Eski `.chm` dosyalarında Windows güvenlik politikası gereği kullanıcının dosya özelliklerinden **“Engellemeyi Kaldır”** işaretini açması gerekirken, adliye bilgisayarlarında Python veya ek çalışma zamanları da yüklü değildir. Bu nedenle çevrimdışı paket, tüm **18 kanunu ve usul işaretlerini tek bir `.html` dosyasında** (`~1,74 MB`) barındıracak biçimde hazırlandı:

| Özellik | Eski `.chm` Yaklaşımı | 657.com.tr Tek Dosya (`.html`) |
| --- | --- | --- |
| **Windows 7 / 10 / 11 Uyumluluğu** | Engellemeyi Kaldır gerektirir | Doğrudan tarayıcıda açılır, kurulum istemez |
| **Güncelleme Denetimi** | Elle dosya takibi gerektirir | Dosya içindeki **"Güncellemeleri Kontrol Et"** düğmesi `657.com.tr/mevzuat/surum.json` üzerinden değişen kanunları bildirir |
| **Kapsam ve İşaretler** | Sabit sürüm | Tüm 18 kanunda arama, koyu/açık tema, madde kopyalama ve güncel usul ikonları |

## İlgili Araçlar ve Kaynaklar

- **Mini Mevzuat Okuyucu (Çevrimiçi):** [`/mevzuat/`](/mevzuat/)
- **Çevrimdışı Tek Dosya İndirme:** [657-ceza-mevzuati.html](/dosyalar/657-ceza-mevzuati.html)
- **Kesinleşme ve Güneş Doğuş–Batış Araçları:** [`/kesinlesme/`](/kesinlesme/) · [`/gunes-dogus-batis-saatleri/`](/gunes-dogus-batis-saatleri/)
- **Resmî Mevzuat Kaynağı:** [T.C. Cumhurbaşkanlığı Mevzuat Bilgi Sistemi](https://www.mevzuat.gov.tr/)
