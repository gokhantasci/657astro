# K-1099 · Üretim ve bağımsız inceleme altyapısı

20 Aralık 2026, 23.12 TSİ. Bu teslimatın kapsamı altyapıdır. Zamanlayıcı `checks-only` ile çalışıyor. Otomatik model çağrısı, yeni soru üretimi, canlı banka değişikliği ve Dot kararı yoktur. Kapsam netleşmeden yapılan iki gerçek pasif taslak işlemi HOLD durumunda kalıyor. Ayrı taslak dosyaları proje dışına çıkarıldı. Bunlar başarı ölçütüne dahil edilmedi.

## Kök neden ve müdahale

17 Aralık 03.49 TSİ tarihli üretici alt süreç hatası, tüm işleri durduran bir dosya bırakmıştı. Alt süreç yalnız CalledProcessError kaydettiği için o andaki asıl sağlayıcı hatası kanıtlanamıyor. Görev başarılı çıkıp aynı özeti yeniden iletiyordu. Ayrıca Windows'ta bağımsız denetçi CLI boş seçenekleri kaybediyordu. Bu komut hatası tekrar üretildi ve düzeltildi. Haftalık kota sorunu ayrıca gözlendi.

Mevcut 657-GYS-K882-Passive görevinin tetik aralığı bir dakika. Çakışan tur atlanır. Bir turda en fazla 120 yapısal kontrol yapılır. Dosyanın içeriği değişirse yalnız o dosyanın sonuçları yenilenir. Windows ve kullanıcı oturumu gereklidir. İş bitince değişmeyen dosya üzerinden sahte çıktı oluşturulmaz.

## Kanıt

- 23.04 TSİ iki geliştirici görünümü 2/2 sayfa 180/180 ve 1/1 sayfa 7/7. İki ortak kayıt tekilleştirildi. Yedi projede OPEN ve REOPENED sorguları 14/14. 185 benzersiz kart içinde 107 IN_PROGRESS, 60 OPEN, 11 VERIFIED, 6 FIXED ve 1 REOPENED. Tek görünüm beş KickHex işini eksik gösteriyordu.
- 23.12 TSİ yerel sağlık kontrolü 2.520 tarama, 2.082 yerel etkin kayıt, 201 inceleme işareti, aktif şıklarda 0 metinsel doğru/yanlış kesişimi. Henüz 87 dosya tamamlanmadı. Bunlar mevzuat kontrolü veya canlı toplam değildir.
- 32 Python testi geçti. İki sayfa, filtre kayması, yetki kapsamı, son iyi makbuz, kota, duraklatma, zaman aşımı, tekrar, atomik sahiplenme, kesinti, fıkra eşlemesi ve sahte sağlayıcı testleri dahil. İki Node modülünde sözdizimi kontrolü geçti. GYS Paket 1 ve 3 için 12 Node testi ve sunucusuz kitapçık testi geçti. Varsayılan Playwright sunucusu 120 saniyede açılmadı. Bu sonuç mobil tarayıcı kabulü sayılmaz.
- Çalıştırma dizini `scripts/gys-master`. `py -3 -X utf8 -B health.py` yalnız yerel özet okur. `py -3 -X utf8 -B -m unittest discover` gerçek model çağırmaz. Üretici ve denetçi kuyruğu kotaları artırılmadı.

## Devir

23.21 TSİ güncellemesi. 23.13–23.19 arası görev, kota bekleme satırı henüz yokken durum dosyasını yazamadı. Sağlık kontrolü WORKER_STALE üretti. Yerel denetim ilerlemesi SQLite içinde korunmuştu. Eksik satır artık bekleme olmadığı anlamına geliyor. Gerçek durum dosyasına iki kez yazma ve boş kota kaydı testleriyle 34/34 test geçti. 23.20.13 ve 23.21.13 otomatik turları 0 çıkış kodu verdi. Kontrol toplamları 3.600 ve 3.720, üretim kayıt sayısı iki turda da dört, kip checks-only, panel okuması başarılı. 3.720 kontrolün 3.212'si yerelde etkin, 260 tanesi inceleme işaretli. Sağlık alarmı kalmadı.

Kuyruk 15 dakikalık aralıkla yenilenir. Bağımsız denetçi yalnız FIXED kartı yeniden okuyup kanıtı sınadıktan sonra karar verir. Kart sahipliği, içerik onayı ve yayın ayrı kalır. İşçi geri alınacaksa önce Windows görevini devre dışı bırakın. Önceki görev tanımı K1099-schedule-before.xml ve sicil yedeği K1099-before.sqlite yerel sicil dizininde tutuluyor. Eski sürümde otomatik üretim varsayılan olduğu için görev yeniden etkinleştirilmeden önce kapsam kontrol edilir.
