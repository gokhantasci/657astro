# GYS önbellek, moderasyon ve veri işletimi

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

## Staging ve yayın sırası

1. Staging için statik çıktıyı ve ayrı geçici SQLite dosyasında GYS servisini aynı revizyondan kur. `dist/veri/gys-servis-kayitlari.json` dosyasını servise `GYS_KAYIT_DOSYASI` ile göster. Staging adresini şemasıyla birlikte `ONERI_ORIGINS` listesine ekle. Dosyanın yeni sürümünü aynı dizinde geçici adla yazıp atomik yeniden adlandır. Bu manifestte yalnız soru ve bölüm kodlarıyla sürüm bulunur.
2. Test veritabanını yedekle. İlk servis açılışındaki `editoryal-onay-v1` göçü önceki oy temelli onay ve retleri inceleme kuyruğuna alır. Soru gövdeleri, oy sayıları ve eski aday çalışma özetleri korunur. Canlı etkinlik anahtarı ayrı yapılandırmada kalır.
3. Kenar Worker ve statik çıktıyı sürüm olarak eşleştir. Sürüm doğrulama URL’sini, HTML, JSON, PDF, API ve hata yanıtlarını staging alan adında aşağıdaki matrisle kontrol et. Eski bir denemeyi açık bırakarak staging sürümünü değiştir. Sonuç için yeni sürüm kontrolünde önceki formdan puan üretimi durmalıdır.
4. Geri alırken önceki statik revizyonu, soru manifestini ve kenar yapılandırmasını birlikte yükle. Moderasyon göçünü test veritabanında yalnız yedekten geri al. Yeni editör kararları oluşmuşsa yedeği canlı verinin üzerine yazmadan önce göç sonrası kararları koruyan ayrı bir veri taşıma çalışması yap.

| Yanıt | Önbellek hedefi | Başlık hedefi |
| --- | --- | --- |
| GYS HTML | Tarayıcı yeniden doğrular, kısa kenar TTL | `nosniff`, `Referrer-Policy`, `DENY`, çerçeve/nesne kısıtlı CSP |
| Etkin soru sürümü | `no-store`, kenar ve SW yedeği kapalı | JSON `Content-Type`, `nosniff` |
| Soru paketi ve arama dizini | Sürüm sorgusu kenar anahtarında bulunur. Çevrimdışında aynı sürümün önceden alınmış çalışma paketi kullanılabilir. | JSON `Content-Type`, `nosniff` |
| Canlı sonuç ve GYS API | `no-store` | `nosniff`, `DENY`, `no-referrer`, servis CSP |
| GYS çalışma PDF’si ve servis kaynak PDF’si | Yanıt yoluna ait TTL. İçerik karmasıyla taşınan servis kaynak PDF’si değişmez. | PDF `Content-Type`, `nosniff`, servis PDF’sinde `SAMEORIGIN` |
| Hata ve geri çekilmiş içerik | `no-store` | Uç noktanın güvenlik başlıkları |

Her temsilci URL’de `curl.exe -sS -D - -o NUL <staging-adresi>` çalıştır. Etkin sürüm yanıtını iki kez, sürüm parametreli JSON’u iki farklı sürümle, PDF’yi ayrıca bir geçerli byte aralığıyla çağır. Staging adresi ve alınan başlıkları yayın kaydına ekle. Örnek kapsamı önce boş tarayıcı önbelleğiyle, sonra aynı bağlamda sıcak yükle ölç. HTML, CSS, JS, font ve veri toplamını ayrı yaz.

## Moderasyon ve saklama

Yetkili öneri paneline giriş yaptıktan sonra `/_657-servis/yonetim/gys-moderasyon` ekranında soru gövdesini, anahtarı, gerekçeyi ve kaynağı karşılaştır. Oy sayısı bekleyen kayıtların sırasını etkiler. Yayın, ret veya geri çekme kararında gerekçe zorunludur. Görevli editör, ortak rol ile tutulan servis denetim kaydına ek olarak kurumun iş kartında kendi inceleme kimliğini ekler. Telif, kimlik ve benzeri kişisel veri içerebilecek bildirimi ortak karta kopyalama.

- Tarayıcıda sınav seçimi, yanıt geçmişi, günlük hedef, deneme ve kart ilerlemesi saklanır. Gelişim bölümünden seçili sınavın çalışma verileri sıfırlanabilir. Tüm yerel verileri kaldırmak için GYS alan adının site verileri silinir.
- Servis, yayımlanmış soru kimliği ve sürümü, yanıt türü ve olay kimliğini doğrular. Kişisel yerel gelişim ve etkinlik takvimi ayrı çalışır. Servis istatistiğinde cevaplar kişi listesi olarak tutulmaz.
- Oy/cevap olay kimlikleri 2 gün, öneri yeniden teslim kimlikleri 7 gün, hata/telif bildirim metinleri 180 gün, moderasyon gerekçeleri 365 gün saklanır. Temizlik servis yazımı sırasında çalışır. Yazma olmayan günler için servis ortamında `flask --app app:create_app gys-saklama-temizle` komutu günlük bakım işine eklenir. Onaylı soru metni yayın içeriğidir ve geri çekme sürecine tabidir.
- Silme talebi bildirim koduyla ve gerekirse soru koduyla operatöre iletilir. Yetkili operatör bildirimi kaldırır, içerik yayındaysa kararı ve gerektiğinde anonimleştirilmiş gerekçeyi kaydeder. Yedek kopyaların son kullanma tarihleri operasyon kaydına işlenir. Kişisel bilgiyi soruya veya bildirim metnine koymama uyarısı formda gösterilir.
