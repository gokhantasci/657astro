# K-882 pasif çalışma hattı

16 Aralık güncellemesiyle worker.py kaynak birimlerini yerelde gruplar. Banka değişirse geçici eşleştirme yapar. Kaynak izleri veya incelenen hedef değişirse işlem durur. Her yarım saat diliminde aynı açık kart için bir özet gönderir. Ham metinler gönderilmez. receipt.py son panel özetini salt okunur veritabanıyla karşılaştırıp değişmez yerel makbuz oluşturur. revise.py yalnız 104/B ilk hatalı sürümünü bir kez düzeltir.

Python 3.14, ijson ve PyMuPDF, Node, mevcut denetim-merkezi Antigravity bağlantısı ve Claude Pro oturumu gerektirir. Canlı bankaya yazıcı içermez. Özel veriler ve sicil %LOCALAPPDATA%\657-gys-master içinde kalır.

1. inventory.py arşivi salt okunur tarar. Yeniden çalıştırma aynı özetle işlem yapmaz. Banka değişmişse refresh.py geçici bir karşılaştırma üretir ve yalnız eşleşmeleri tek işlemde günceller. Arşiv farklıysa durur.
2. pgm.pdf dosyasını pipeline.py içindeki PGM adresinden yerel sicil klasörüne alın. Mevzuat ve ilan özeti sabittir. Değişiklikte bağımsız yeniden inceleme gerekir.
3. review.py yalnız özgün pilotu ve kamuya açık madde metinlerini kör denetime yollar. pipeline.py yerel makbuzu işler. test_pipeline.py yarış, yeniden başlatma ve kalite testleridir.
4. schedule.ps1 kullanıcı düzeyindeki 30 dakikalık Windows görevini kurar. worker.py bir tur çalıştırır. İşletim sistemi ve kullanıcı oturumu açık olmalıdır. Oturum kapalıyken çalışma garantisi yoktur. PAUSE adlı dosya sonraki turu durdurur. Sağlayıcı hatası otomatik durdurur. Disable-ScheduledTask -TaskName 657-GYS-K882-Passive ile görev devre dışı bırakılabilir.
5. worker.json son tur, jobs kota, audit aşama makbuzları, trace kaynak izidir. Kod sadece izin listesindeki 657 fıkralarını özgün vaka üretimine açar. Tükenirse başka maddeye kendiliğinden geçmez. Yanlış veya eksik çıktılar revizyonda kalır. Son mevzuat, lisans ve kapsam teyidi, geniş semantik tarama ve Dot onayı olmadan yayın yoktur.

