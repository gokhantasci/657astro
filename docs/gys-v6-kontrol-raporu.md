# GYS 657 · V6 karşılaştırmalı kontrol raporu

Tarih: 02.12.2026 · Dal: `gys-v6` · Ön analiz: `docs/gys-v6-faz0-analiz.md`

Bu rapor, eski sürümdeki her işlevin V6'da nerede olduğunu ve nasıl doğrulandığını gösterir. "Test" sütunu
`tests/` altındaki Playwright testine karşılık gelir. **K**: korundu, **K+**: korundu ve geliştirildi, **D**: kullanıcı
kararı ya da spesifikasyon gereği davranış değişti.

## 1. Mevcut işlevler

| İşlev | V6'daki yeri | Durum | Test |
| --- | --- | --- | --- |
| Sınav/unvan seçimi, arama, "Hepsi" | Sınav seçim sihirbazı (header düğmesi); her adımda arama, bütün katalogda arama, "tamamı" seçeneği | K+ | `gys-v6` sihirbaz, `gys` 1, `subdomain-apps` 1 |
| Seçim ve ayarların hatırlanması | `657:gys:v2` | K | `gys` 1, `gys-v6` sihirbaz |
| Ders, zorluk, adet, 5/2 şık, çoklu seçim | Soru çöz (`/#soru-coz`) | K+ (çoklu seçim eskiden devreye girmiyordu, düzeldi) | `gys-pgm-2025` D02 |
| Testi başlat, sınırsız, hızlı 10, zayıf dersim, kaydettiklerim, hatalarımı çöz | Ana sayfa "Çalışma yöntemleri" + odak ekranı | K | `gys-v6` |
| 60 saniye yarışı ve yarış puanı (+10/−3) | Ana sayfa, Denemeler | K | — (motor değişmedi) |
| Süreli deneme (80 soru/100 dk GYS, 60/75 ÜDS, baraj 60) | Denemeler → ayrı deneme motoru | D: geri bildirim sınav sonuna bırakıldı | `gys-v6` deneme |
| Önceki soru, cevabın yeniden sayılmaması | Odak ekranı alt çubuk, ← kısayolu | K+ | `gys-v6` soru ekranı |
| Sonuç, baraj değerlendirmesi, yanlışları tekrar | Sonuç ekranı | K | `gys` 1, `gys-pgm-2025` D02 |
| Açıklama, mevzuat alıntısı, yanlış şık gerekçeleri, dayanak, sürüm, mevzuat bağlantısı | Geri bildirim kutusu (iki yana yaslı, tam genişlik) | K | `gys` 1 |
| Otomatik geçiş | Soru geçişi ayarı | D: yalnız doğru cevapta, 3 sn, "Bu soruda bekle" | `gys-v6` soru ekranı |
| Kısayollar A–E, 1–5, →, K | Odak ekranı | K+ (Enter, ←; deneme: M işaretle) | `gys-v6` |
| Şık modu ve soru geçişi (test sırasında) | Odak ekranında ⚙ Ayarlar: 5 şık / 2 şık / çoklu seçim, geçiş, tema; cevaplanmamış sorulara hemen uygulanır | K+ | `gys-v6` soru ekranı |
| Soruyu kaydet, hata/telif bildirimi, soru sayfası | Odak ekranı araç satırı | K | `gys-v6` |
| Topluluk sorusu uyarısı ve oylama | Odak ekranı | K | — (değişmedi) |
| Hatalı sorular + dönem süzgeçleri + en çok yanlış | Tekrar merkezi, konu bazında | K+ | `gys-v6` tekrar |
| Kaydedilen sorular | Tekrar merkezi, konu bazında, kaldırma | K+ | `gys-v6` |
| İstatistikleri sıfırla | Gelişim (yalnız seçili sınav, sayfa içi onay) | D: artık sınav başına | — |
| Performansım (ders bazlı) | Gelişim (`/performans/`) | K+ (dönemler, grafik, denemeler) | `subdomain-apps` 1 |
| Günlük sayaç (50) | Günlük hedef, değiştirilebilir | K+ | — |
| Tamamlanan konu sayısı | Konular | K | — |
| Konu özetleri (kitapçıklar) | Konular + okuma ekranı (içindekiler, kaldığın yer) | K+ | `gys-v6` okuma |
| Baskı kitapçığı (ağırlıklı/özel, 10–80, 5/2 şık, yazdır, HTML) | Kaynaklar; resmî kitapçık düzeni | K+ | `gys` 2, `gys-v6` baskı |
| Kategori araçları (mevzuat, süreler, cezalar, kartlar, rastgele X; renkli/siyah-beyaz) | Kaynaklar; rastgele X resmî düzende | K+ | `gys-pgm-2025` D03 |
| JSON indir, mevzuat listesi .txt | Stüdyo, İlanlar | K | — |
| Soru stüdyosu, kendi listem, onaya gönder, onay bekleyenleri çöz | `/studyo/` | K | `subdomain-apps` 1 |
| Mülakat (2.239 soru, çekiliş, arama, bildiklerim, tekrar) | Mülakat ana kategorisi | K+ / D: menüden tıklayınca 2 şıklı test başlar; liste ve araçlar panelde | `gys-v6` mülakat |
| Canlı sınav, skor gönderimi, yönetici planlama | `/canli-sinav/` | D: kişisel sıralama gizli, anonim dağılım | `gys-v6` genişlik/canlı |
| İlanlar, mevzuat, sınav takvimi, rehber yazılar | `/ilanlar/` | K | `subdomain-apps` 1 |
| Platform sayacı (bugün/hafta/ay/yıl/toplam) | Ana sayfa "Platform istatistikleri" | K | — |
| Derin bağlantılar `?secim/konu/soru/ders/baslat` ve eski `#gys-*` adresleri | Aynı | K | `gys` 2, `subdomain-apps` 1–2 |
| Statik `/sinav/`, `/konu/`, `/soru/` sayfaları, canonical, JSON-LD, site haritası | Aynı (V6 kabuğu) | K | `gys` 3 |
| Açık/koyu tema | Header | K | `subdomain-apps` 1 |

## 2. Yeni işlevler

- Sınırsız derinlikli kategori ağacı (`lib/gys-kategori.ts`), derleme anı ağaç denetimi (yinelenen kimlik, döngü).
- Sınav yoluna göre ayrı istatistik; ünite bağlantıları unvanın kovasına yazar. v1 verisi bir kez seçili sınava aktarılır, eski anahtarlar silinmez.
- Kaldığın yerden devam: soru sırası, şık sırası, cevaplar, konum, deneme bitiş saati; yenileme ve geri tuşu.
- Ayrı deneme motoru: işaretleme, soru haritası, cevap değiştirme, gerçek saatle süre, sonuçta süzgeç ve açıklamalar.
- Hatırlatma kartı destesi: sağa/sola kaydırma, dokununca çevirme, kartı gizleme ve geri alma, rastgele sıra, cevabın açık ya da dokununca açılması, otomatik oynatma (4–12 sn) ve tarayıcının Türkçe sesiyle isteğe bağlı sesli okuma; tekrar listesi. Kısa notlar (kritik süreler, arama, kaydetme), şifreler (kart verisindeki ipucu alanı).
- Koyu tema: siyaha yakın nötr palet (mavi tonlu zemin yok).
- Topluluk istatistiği: ilk cevap sayımı ve şık metni bazında dağılım (`/api/gys/sik`), yalnız cevaptan sonra, açılır bölüm.
- PWA: yeni ad, maskable simgeler, kısayollar; veri dosyaları çevrimdışı kopyalanır; çevrimdışı ve yeni sürüm bantları.

## 3. Kabul ölçütleri

| Ölçüt | Sonuç |
| --- | --- |
| Envanter çıkarıldı, hiçbir işlev kaldırılmadı | Evet (§1). Ana sayfanın altındaki "Sınava göre çalış" ızgarası kullanıcı isteğiyle kaldırıldı; sınav sayfalarına `/sinavlar/` ve Kaynaklar'dan gidilir. |
| V6 tasarım dili, ortak 1060 px genişlik | Evet; header, menü, içerik ve alt bilgi aynı sol kenarda (`gys-v6` genişlik testi) |
| Mobil uygulama hissi, alt menü, odakta gizleme | 390 px'te yatay kaydırma yok, şıklar ≥ 48 px (`gys-v6`); gerçek cihazda denenmedi |
| Sihirbaz: sınırsız derinlik, alt alta liste, arama, geri dönüş, özet | Evet |
| Varsayılan manuel geçiş; doğruda kutlama yok; yanlışta açıklama | Evet (`gys-v6` soru ekranı) |
| Tekrar merkezi: konu bazında, sıfır hatalı konu yok, son hata çözülünce konu kalkar, geçmiş silinmez | Evet (`gys-v6` tekrar) |
| Gerçek olmayan istatistik üretimde yok | Evet; prototipteki örnek rakamlar kullanılmadı |

## 4. Bilinçli farklar ve açık işler

- **Yazı tipi:** GYS'de kullanıcı isteğiyle V6 prototipindeki sistem yazı tipi kullanılır (sitenin geri kalanı Red Hat).
- **Site adı:** `657.com.tr | GYS` (kullanıcı kuralı, AvenoxBeyin `Kurallar.md`).
- **Sunucu:** `/api/gys/sik` uç noktası ve tabloları `services/oneriler/gys_metrics.py` içinde hazır ve testli; sunucuya dağıtım
  ayrıca onay ister. Dağıtılana kadar ekranda eski "bütün cevaplar" doğru oranı gösterilir.
- **nginx:** gerek yok. Yeni görünümler `/` altında karma adrestir; simgeler `657.com.tr` üzerinden okunur.
- **İçerik:** konu özeti okuma ekranı mevcut iki kitapçıkla çalışır; diğer konularda konu sayfası ve resmî mevzuat bağlantısı vardır.
  Soru görseli veride olmadığı için görsel alanı yoktur.
- **Rakip analizi:** arama sınırlı kaldı (Faz 0 §5).
- **Prototip birebir:** ana sayfa, header, sihirbaz ve soru ekranı prototipin yapısını, metinlerini ve hesaplanan tipografi değerlerini izler (başlık üstü etiketler dahil). Tema düğmesi alt bilgiye, mülakat ana menüye taşındı. Ana sayfa h1 "Çalışma alanım"; sayfa başlığı ve açıklama değişmedi.

## 5. Geri dönüş

Bütün değişiklik `gys-v6` dalındadır. Ana dala birleşmeden önce kullanıcı onayı gerekir; geri dönüş birleşme commit'inin geri
alınmasıdır. Kullanıcı verisi için eski anahtarlar (`657:gys:durum`, `657:gys-kayitli:v1`, `657:gys-bugun:v1`,
`657:gys-otomatik:v1`) yerinde kaldığından eski sürüme dönüşte veri kaybı olmaz (dönüşten sonra yapılan V6 çalışmaları eski
sürümde görünmez).
