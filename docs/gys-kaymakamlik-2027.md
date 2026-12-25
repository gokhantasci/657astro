# Kaymakamlık 2027: resmî kapsam ve soru bankası açık matrisi

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

Kart K-970, denetim kaydı `fnd_07d787dfe4fa300f6258477a`. Durum 18.12.2026: Faz 1 (kaynak doğrulama ve açık analizi). Sitede henüz Kaymakamlık profili yoktur; aktif yayın Dot bağımsız denetimi ve operatör onayından sonra yapılır.

## Resmî kaynak

ÖSYM, 2027 İçişleri Bakanlığı Kaymakam Adaylığı Giriş Sınavı (2027-Kaymakamlık) Başvuru Kılavuzu:
https://dokuman.osym.gov.tr/web/2026/11/basvuru-kilavuzu-4r2wm5-30141217.pdf

ÖSYM duyurusu (01.12.2026): https://www.osym.gov.tr/2027-kaymakamlik-sinavi-basvurularin-alinmasi-20261130141830380

İçişleri Bakanlığı ilanı (`kaymakam_2027.pdf`) 18.12.2026 tarihinde HTTP 500 döndü; yeniden okunacak.

| Bilgi | Değer | Kılavuz sayfası |
|---|---|---|
| Sınav tarihi ve yeri | 31.01.2027, Ankara/Çankaya (062) | PDF s.2 |
| Başlama ve süre | 10.15, 165 dakika | PDF s.2 |
| Başvuru şartı | KPSSP32 en az 70 (2025 veya 2026 KPSS), 01.01.1992 ve sonrası doğum | PDF s.2 |
| Ön başvuru | 01–07.12.2026 (ücret 01–08.12.2026) | PDF s.2 |
| Nihai başvuru | 16–21.12.2026, geç başvuru 29.12.2026 | PDF s.2 |
| Kadro | 60; nihai başvuru en fazla 20 katı (1.200 aday) | PDF s.2 |
| Testler | Genel Yetenek ve Genel Kültür 38 soru, Alan Bilgisi 82 soru | PDF s.4 |
| Ham puan | Doğru sayısından yanlış sayısının dörtte biri çıkarılır | PDF s.4 |
| Sınav puanı | Ham puanlar toplamı 100 üzerinden; toplam sıfırdan küçükse puan hesaplanmaz | PDF s.4 |
| Baraj ve mülakat | 70 ve üzeri sıralanır; kadronun 4 katı (240) ve 240. ile eşit puanlılar mülakata çağrılır | PDF s.4–5 |
| Telif | Sorular ÖSYM'ye aittir, izinsiz kopyalanamaz ve yayımlanamaz (5846 sayılı Kanun) | PDF s.4 |

Kılavuzda şık sayısı ve sonuç tarihi yazmaz. ÖSYM çoktan seçmeli sınavlarında beş şık kullanılır; profil bunu "kılavuzda yazmıyor" notuyla taşımalıdır.

## Kota ve bankadaki karşılık

Banka sayıları 18.12.2026 yerel çalışma ağacından, pasif olmayan sorularla sayıldı (`kanun` ve `bolum` alanı). "Kullanılabilir" yalnız konu eşleşmesini gösterir; her sorunun Kaymakamlık kapsamına uygunluğu ayrıca denetlenmelidir.

| Test | Konu | Kota | Bankadaki karşılık | Durum |
|---|---|---|---|---|
| GY/GK | Türkçe | 20 | `ortak/turkce-yazisma` 333 (resmî yazışma ve dil bilgisi ağırlıklı) | Kısmi. ÖSYM tipi anlam, paragraf ve anlatım bozukluğu soruları yok |
| GY/GK | Atatürk İlkeleri ve İnkılap Tarihi | 5 | `ortak/inkilap-guvenlik` 421 | Var. Millî güvenlik soruları ayıklanmalı |
| GY/GK | Türkiye'nin Sosyo-Ekonomik Yapısı | 8 | 0 | Yok |
| GY/GK | Türkiye'de Demokratikleşme ve İnsan Hakları | 5 | 0 (Anayasa temel haklar soruları kısmen yakın) | Yok |
| Alan | Anayasa Hukuku | 20 | `anayasa` 826 | Var. Anayasa hukuku genel teorisi (devlet biçimleri, hükümet sistemleri, anayasa yargısı kuramı) ayrıca kontrol edilmeli |
| Alan | İdare Hukuku | 22 | `657` 1.482, `2577` 350 | Kısmi. İdari işlem, kamu hizmeti, kolluk, idari sözleşme, idarenin sorumluluğu, kamu malları ve kamulaştırma (2942) genel kavram soruları yok |
| Alan | Türkiye'nin İdari Yapısı | 16 | `1-cbk-devlet` 154, `5442-il-idaresi` 236 | Kısmi. Merkezî idarenin taşra teşkilatı, bağlı/ilgili kuruluşlar, kamu tüzel kişiliği soruları sınırlı |
| Alan | Türkiye'de Mahalli İdareler | 13 | `5393-belediye` 474, `5302-il-ozel` 339 | Kısmi. 5216 Büyükşehir ve 442 Köy Kanunu soruları yok |
| Alan | Ekonomi | 11 | 0 (`5018` 330 kamu maliyesi kanunudur, iktisat değildir) | Yok |

120 sorunun 25'i (Anayasa 20, İnkılap 5) mevcut bankadan karşılanabilir. İdare hukuku, idari yapı, mahalli idareler ve Türkçe (71 soru) kısmen karşılanır. Sosyo-ekonomik yapı, insan hakları ve ekonomi (24 soru) hiç karşılanmaz. Sosyo-ekonomik yapı, insan hakları, ekonomi, ÖSYM tipi Türkçe, idare hukuku genel kavramları, 5216 ve 442 için özgün soru üretimi gerekir.

## Faz 2 için kurallar

- Sınav, Adalet PGM ağacından ayrı bir kurum düğümüdür (İçişleri Bakanlığı). İdari hâkimlik ayrı daldır, buraya karıştırılmaz.
- Profil: 120 soru, 165 dakika, beş şık, doğru eksi yanlışın dörtte biri, 100 ölçeği, 70 baraj, 240 kişilik mülakat sırası. `sinavTarihi: "2027-01-31"` resmî tarih olarak girilir; çalışma planında kilitli görünür.
- Benzetim sonucu "resmî puan" iddiası taşımaz; negatif toplamda puan gösterilmez, kontenjan ve aday sayısı ayrı yazılır.
- ÖSYM çıkmış soruları kopyalanmaz, OCR yapılmaz; yalnız resmî bağlantı ve özgün benzer soru.
- Ortak soru kimliği yalnız aynı mevzuat maddesi ve aynı yürürlük sürümü için kullanılır; açık alanlar ayrı üretilir ve 85 puan kalite kapısından geçer.
- Havuz kotayı karşılamadan profil "tamamlandı" gibi gösterilmez.
