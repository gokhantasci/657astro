# Kurum duyuruları için Windows yedeği

Bu araç Windows oturumu açıkken herkese açık duyuru özetini 15 dakikada bir okur. Kontrol tarihi 45 dakika gerideyse veya özete iki denemede ulaşılamazsa en son yerel taramanın üzerinden en az 30 dakika geçmesini bekler. Ardından kurum tarayıcısını ayrı bir dizinde çalıştırır. Görev GitHub’a yazmaz, siteyi derlemez ve sosyal paylaşım yapmaz.

## Kurulum

Node bağımlılıklarını kurduğunuz temiz 657astro kopyasında PowerShell ile çalıştırın. Sabit bir dizin kullanın. Kurulu görevi başka bir kopyadan yeniden kaydetmeyin.

```powershell
Set-Location scripts/duyuru-yedek
node hazirla.mjs
node --test .yerel/kontrol.test.mjs
./.yerel/kur.ps1
Get-ScheduledTaskInfo -TaskName 657-K1157-Duyuru-Yedek
```

İlk çalıştırma bir dakika sonra başlar. Windows Görev Zamanlayıcı aynı anda ikinci örneğe izin vermez. Manuel çift başlangıçlar için ayrıca adlandırılmış kanal kilidi vardır. Görevde parola veya GitHub erişim anahtarı kullanılmaz. Oturum kapalıysa bu yerel yedek çalışmaz.

## Kabul ve geri dönüş

- `.yerel/durum.json` en son ölçümü, `.yerel/aday.json` doğrulanmış kopyanın dizin numarasını ve dört dosyanın SHA-256 değerini gösterir. `CANLI_GUNCEL` son taramanın yeni olduğunu gösterir. `YEREL_INCELEME` yayına hazır olma veya yayın onayı sayılmaz.
- Kaynak başarısı %95'in altındaysa, katalog küçüldüyse, akış ve ilk beş eşleşmiyorsa veya bağlantılar güvenilir kurum alanının dışına çıktıysa son sağlıklı paket korunur. 12 dakikayı aşan alt süreç durdurulur. Aynı hedef için mevcut tarayıcının bağlantı sınırı ve artan bekleme kuralı kullanılır.
- Güncellemeden önce canlı kontrol zamanını tekrar okuyun. Aynı veya daha yeni veri varsa eski adayı kullanmayın. Bağımsız içerik kontrolü ve yayın koşulları ayrıca uygulanır.
- Görevi durdurmak için `Disable-ScheduledTask -TaskName 657-K1157-Duyuru-Yedek` komutunu kullanın. Çalışan turu ve son adayı kontrol edin. Yeni sürüm için kaynak betikleri yeni bir temiz dizinden hazırlayın. Eski kopya ve veriler otomatik silinmez.
