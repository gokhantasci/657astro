---
title: "SGK Hizmet Dökümü Analiz Aracı: Ne İşe Yarar, Nasıl Kullanılır?"
description: "e-Devlet barkodlu SGK hizmet dökümü PDF'ini veya XML dosyasını tarayıcınızda analiz eden araç: işyeri ve meslek kodu dağılımı, yıllık gün, kesintiler, 30 günü aşan aylar ve 360 gün modu. Kullanım adımları ve dikkat edilecek noktalar."
date: "2026-12-04"
updated: "2026-12-04"
kategori: ["Araç Rehberleri", "Programlar"]
odakAnahtar: "sgk hizmet dökümü analizi"
hedefAnahtarlar: ["sgk hizmet dökümü analizi", "sgk uzun vade hizmet dökümü", "hizmet dökümü gün hesaplama"]
etiketler: ["sgk hizmet dökümü", "hizmet birleştirme", "emeklilik", "meslek kodu", "araç rehberi"]
---

Uzun yıllara yayılan bir SGK hizmet dökümü, yüzlerce satırdan oluşur. Hangi işyerinde kaç gün çalışıldığını, hangi yıllarda eksik gün bulunduğunu ya da aynı ayda birden fazla işyerinden bildirim yapılıp yapılmadığını satır satır okuyarak bulmak zordur. **[SGK hizmet dökümü analizi](/sgk-hizmet-dokumu-analizi/)** aracı, e-Devlet'ten aldığınız barkodlu hizmet dökümü PDF'ini (veya SGK'nın XML çıktısını) okuyup sonuçları sekmeli tablolar halinde gösterir.

## Araç ne yapar?

Dosya seçildiğinde şu başlıklar otomatik hazırlanır:

- **Genel özet:** toplam gün, 360 günlük sistemle yıl, ay ve gün karşılığı, ilk ve son dönem, işyeri sayısı, meslek kodu sayısı ve kayıt sayısı.
- **Emeklilik göstergesi:** 4/a, 4/b ve 4/c günlerinin toplamı ile 7.200 günlük hedefe kalan gün.
- **Yıllık gün tablosu:** her yılın kaç gün olduğu, 360 günden eksik kalan yıllar ve eksik gün sayısı.
- **Kesintiler:** iki dönem arasında boş kalan aylar ve en uzun kesintisiz çalışma süresi.
- **30 günü aşan aylar:** aynı ayda birden fazla kayıt nedeniyle gün toplamı 30'u geçen dönemler. Bu satırlar Detay sekmesinde vurgulanır.
- **İşyeri, meslek kodu ve sigorta kolu tabloları:** her birinde gün sayısı ve toplam içindeki pay.
- **Detay tablosu:** bütün hizmet satırları, arama kutusuyla süzülebilir ve CSV olarak indirilebilir.
- **Meslek kodu:** e-Devlet PDF'inde meslek kodu sütunu çoğu zaman boştur; bu durumda tablolarda "Meslek kodu bildirilmemiş" olarak gösterilir.
- **Meslek kodu sözlüğü:** sayfanın altındaki arama kutusuyla kod veya meslek adından arama yapılır. Dökümdeki kodların adları da tablolarda otomatik gösterilir.

## Nasıl kullanılır?

1. e-Devlet'e giriş yapın ve **SGK Tescil ve Hizmet Dökümü / İşyeri Ünvan Listesi** hizmetini aratıp açın.
2. **Tüm SGK Hizmet Dökümü** seçeneğini seçin ve **Barkodlu Belge Oluştur** düğmesine basın. İnen PDF dosyasını kaydedin. PDF'in son sayfasındaki İşyeri Ünvan Listesi de aracın işyeri adlarını göstermesini sağlar.
3. Dosyayı sayfadaki alana bırakın ya da tıklayıp seçin. Birden fazla dosya aynı anda seçilebilir, her biri ayrı bir sonuç kartı olur. SGK'nın rapor (JasperReports) XML'i de aynı şekilde yüklenebilir.
4. Sekmelerden ilgilendiğiniz bölüme geçin. Ok tuşlarıyla da gezebilirsiniz.
5. Aynı ayda birden fazla işyerinden bildirim varsa **360 gün (ay en çok 30)** seçeneğini işaretleyin. Bu modda her ayın toplamı en çok 30 gün sayılır, fazla günler o aydaki satırlara oranlanarak dağıtılır ve bütün tablolar yeniden hesaplanır.
6. İsterseniz **CSV indir** ile tabloyu Excel'de açılacak biçimde kaydedin veya **Yazdır** ile çıktı alın.

## Verileriniz nerede işlenir?

Dosya sunucuya gönderilmez. PDF veya XML'in okunması ve hesaplama tamamen tarayıcınızda yapılır; sonuçlar yalnızca sayfanın belleğinde tutulur, tarayıcıya kaydedilmez. Sayfayı kapattığınızda veya **Temizle** düğmesine bastığınızda silinir. Hizmet dökümü T.C. kimlik numarası dahil kişisel veri içerdiği için dosyayı ve CSV çıktısını paylaşırken de dikkatli olun.

## Sonuçları yorumlarken dikkat edin

- **7.200 gün göstergesi bilgilendirme amaçlıdır.** Emeklilik hakkı; sigorta başlangıç tarihi, yaş, prim günü ve kurum gibi birçok şarta bağlıdır. Aracın gösterdiği eksik gün, kesin bir emeklilik hesabı değildir.
- **360 günlük sistem** kullanılır: yıl 360, ay 30 gün sayılır. Takvim yılı veya fiili çalışma süresiyle birebir örtüşmeyebilir.
- **30 günü aşan aylar** her zaman hata değildir. Aynı ay içinde iki işyerinde çalışma veya düzeltme bildirimi bunun olağan nedenleridir. Aracın işareti, dökümü kurumunuzla birlikte kontrol etmeniz içindir.
- **Eksik gün bildirimli kayıtlar** (döküm içinde `(*)` ile başlayan kollar) emeklilik göstergesinde ilgili kolun gününe eklenir.
- Hizmet birleştirme, borçlanma veya intibak gibi işlemler için bu araç yalnızca ön inceleme sağlar; kesin hesap için SGK veya kurumunuzun personel biriminden bilgi alın.

## Kimler için faydalı?

Personel ve mali işler birimlerinde çalışanlar, dosyasını inceleyen bilirkişiler ve kendi hizmet geçmişini düzenli görmek isteyen herkes için pratik bir ön kontrol sağlar. Hizmet dökümünüzde kesinti veya fazla gün görürseniz, ilgili dönemleri Detay sekmesinden bulup belgeleriyle birlikte kuruma başvurabilirsiniz.

**Aracı hemen deneyin:** [SGK hizmet dökümü analizi](/sgk-hizmet-dokumu-analizi/).
