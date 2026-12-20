# K-882 pasif çalışma hattı

Durum için bu dizinde `py -3 -X utf8 -B health.py` çalıştırın. Ağ veya model çağrısı yapmaz. İşçi dört dakika, panel yirmi dakika güncellenmezse veya son panel okuması başarısızsa uyarır. Eski panel görüntüsünden işlem önermez. Çıkış kodu 0 kontrolün sağlıklı olduğunu gösterir. Gerçek üretim için ayrıca `mode` değerini kontrol edin.

K-1099 ile varsayılan çalışma biçimi `checks-only`. Bu kip model çağırmaz, soru üretmez, panele yazmaz. Dakikada en fazla 120 kaydın biçim ve seçenek yapısını tarar. Değişen dosyada eski denetim sonucunu geçersiz kılar. Tarama bittiğinde değişmeyen dosyaları tekrar kuyruğa almaz. İşaretler içerik hatası veya hukuki karar sayılmaz.

`queues.py` iki geliştirici kapsamını ayrı ayrı okur. Kapsamların toplamlarını toplayarak raporlamayın. Her sorguda benzersiz kimlik sayısı toplamla örtüşmelidir. Yedi proje için OPEN ve REOPENED listelerini ayrıca karşılaştırır. Yalnız başarılı okuma `queues.json` dosyasını değiştirir. Bu dosya mevcutsa zamanlayıcı 15 dakikalık aralıkla yeniler. Son girişim ve veri yaşı `worker.json` içindeki panel alanındadır. Başarısız okumada son iyi dosya yalnız geçmiş kanıttır. Yerel kuyrukta kimlik bilgisi, yorum veya soru metni tutulmaz.

- `independent` bağımsız Dot incelemesi bekleyen FIXED kayıtlarıdır. Eksik kanıt alanlarını ve canlı kabul ölçütlerini kontrol edin. Karar yalnız ilgili kartta yetkili bağımsız denetçiye aittir.
- `rework` yeniden açılmış düzeltmeleri gösterir. `owned` işleri devralmadan önce sahibiyle görüşün. `available` için kartı tekrar okuyun, öncelik ve faz bağımlılıklarını denetleyin, ardından atomik sahiplenin. Bu dosya sahiplik vermez.
- `--allow-generation` yalnız ayrıca etkinleştirilen pasif üretim turudur. Zamanlayıcıya eklenmemiştir. Hüküm ve kaynak izleri doğrulanır, taslak kotası 30 dakikada en fazla bir ve 24 saatte iki iş olarak kalır. Taslak denetimi yeni işten önce gelir. Sağlayıcı hatası diğer kontrolleri durdurmaz. İletim hatasında aynı taslağın bağımsız incelemesi 30 dakika sonra bir kez daha denenebilir. Başarısız üretim, belirsiz kesinti ve benzerlik işaretleri beklemede kalır. Değişmeyen durum panele tekrar gönderilmez.

Python 3.14, ijson ve PyMuPDF, Node, mevcut denetim-merkezi Antigravity bağlantısı ve Claude Pro oturumu gerektirir. Canlı bankaya yazıcı içermez. Özel veriler ve sicil %LOCALAPPDATA%\657-gys-master içinde kalır.

1. inventory.py arşivi salt okunur tarar. Yeniden çalıştırma aynı özetle işlem yapmaz. Banka değişmişse refresh.py geçici bir karşılaştırma üretir ve yalnız eşleşmeleri tek işlemde günceller. Arşiv farklıysa durur.
2. pgm.pdf dosyasını pipeline.py içindeki PGM adresinden yerel sicil klasörüne alın. Mevzuat ve ilan özeti sabittir. Değişiklikte bağımsız yeniden inceleme gerekir.
3. review.py yalnız özgün pilotu ve kamuya açık madde metinlerini kör denetime yollar. pipeline.py yerel makbuzu işler. test_pipeline.py yarış, yeniden başlatma ve kalite testleridir.
4. schedule.ps1 kullanıcı düzeyindeki mevcut Windows görevini bir dakikalık aralığa getirir. worker.py bir tur çalıştırır. İşletim sistemi ve kullanıcı oturumu açık olmalıdır. PAUSE adlı dosya sonraki turu durdurur. Disable-ScheduledTask -TaskName 657-GYS-K882-Passive ile görev devre dışı bırakılabilir. Testler için bu dizinde `py -3 -X utf8 -B -m unittest discover` çalıştırın.
5. worker.json son tur, jobs kota, audit aşama makbuzları, trace kaynak izidir. Kod sadece izin listesindeki 657 fıkralarını özgün vaka üretimine açar. Tükenirse başka maddeye kendiliğinden geçmez. Yanlış veya eksik çıktılar revizyonda kalır. Son mevzuat, lisans ve kapsam teyidi, geniş semantik tarama ve Dot onayı olmadan yayın yoktur.

