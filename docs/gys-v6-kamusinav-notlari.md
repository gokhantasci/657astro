# kamusinav.com portalı: gruplama notları ve GYS'ye uyarlama

Tarih: 02.12.2026. Kullanıcının oturumu açık portal (portal.kamusinav.com) incelendi; yalnız okundu, hiçbir şey değiştirilmedi.
Ücretli (VIP) ekranlar açılmadı. Amaç tasarımı kopyalamak değil, bilgi mimarisini ve seçim akışını öğrenmektir; görsel dil
V6 prototipinde kalır.

## Portalın menü grupları

| Grup | Ögeler | GYS karşılığı |
| --- | --- | --- |
| (üst) | Anasayfa, Puan Sıralama, Gurur Tablomuz | Çalış. Sıralama ve onur tablosu **alınmaz** (spesifikasyon: kişisel sıralama ve oyunlaştırma yok). |
| Çalış | Tüm Konular, Tüm Testler, Rastgele Sorular, Deneme Sınavları, Deneme Oluştur | Konular, Soru çöz, Denemeler |
| Tekrar Et | Kaydedilen Sorular, Yanlış Çözülen Soru, Cevap Anahtarları (Testler, Online Denemeler, Oluşturulan Denemeler) | Tekrar (hatalı, kaydedilen), Gelişim (deneme sonuçları) |
| Yarış | Zamana Karşı Yarış, Düello, Sertifikalarım | 60 saniye yarışı, canlı sınav (anonim). Düello ve sertifika **alınmaz**. |
| Analiz | İstatistiklerim, deneme/soru/test istatistikleri, İstatistikleri Sıfırla, Strateji Asistanı | Gelişim |
| Hesap | Ayarlar, şifre, siparişler, mesajlar, üyelik | Yok (GYS üyeliksiz, veri tarayıcıda) |

Sonuç: GYS'nin yatay menüsü (Çalış · Soru çöz · Konular · Denemeler · Tekrar · Mülakat · Gelişim · Kaynaklar) bu grupları
zaten karşılıyor; yeni menü gerekmiyor. Eksik olan, menülerin **içindeki seçim akışı** ve konu sayfasının yapısı.

## Öğrenilen akışlar

1. **Konu seçerek test (Rastgele Sorular):** "Hangi konulardan? Birden fazla seçebilirsin; boş bırakırsan tüm konular"
   arama kutulu çoklu seçim → soru sayısı (20/40/60/100) → "Testi başlat". Ayrıca "Sınırsız çöz".
2. **Tüm Konular:** "35 konudan 0 tanesini bitirdin" ilerlemesi, konu araması, Tümü/Kalan/Tamamlanan süzgeci, konu kartında soru sayısı.
3. **Konu sayfası:** sekmeler: Konu Anlatımı, Konu Özeti, Podcast, Testler. Testler sekmesinde konu ~10 soruluk numaralı
   testlere bölünür (Test 1…6), "6 testten 0 tanesini çözdün", Tümü/Çözülmedi/Çözüldü süzgeci.
4. **Tüm Testler:** önce konu çipleri ("Konunu seç, testini çöz"), sonra testler. Bir konunun altındaki testler alt başlıkla
   adlandırılır (ör. "Süre, Tarih ve Sayısal Bilgiler", "Kolay Sorular", "Zor Sorular", "Cezalar").
5. **Yanlış çözülenler:** konu bazında satır, soru sayısı, "Tekrar çöz"; ayrıca "Yanlışlarımdan deneme oluştur".

## GYS'ye uygulananlar

- **Soru çöz:** 1) Hangi derslerden? (çoklu seçim, arama, boşsa bütün dersler) → 2) Hangi alt başlıklardan? (seçilen
  derslerin bölümleri; boşsa dersin tamamı) → 3) zorluk, soru sayısı, şık, geçiş → canlı özet ("2 ders · 3 alt başlık ·
  86 soru") ve Testi başlat / Sınırsız çöz. Seçimler hatırlanır.
- **Konular:** ilerleme özeti ("40 konudan N tanesini bitirdin"), arama, Tümü/Kalan/Tamamlanan süzgeci, her konuda test
  ilerlemesi. Konu ayrıntısı sekmeli: Testler (10 soruluk numaralı testler, çözüldü durumu ve doğru sayısı), Özet, Kartlar,
  Mevzuat.
- Tekrar merkezi zaten konu bazında; değişiklik yok.
