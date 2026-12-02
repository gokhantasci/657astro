# GYS 657 · V6 tasarımına geçiş: Faz 0 analizi

Tarih: 02.12.2026. Kaynak: bu depodaki çalışan kod (`gys.657.com.tr` bu depodan derlenir, canlıda 200 döner).
Referans: `gys-657-prototip-v6.html` (onaylı tasarım) ve V6 anlatım prototipi.

Bu belge kod yazmadan önceki envanterdir. Her mevcut işlevin yeni tasarımdaki yeri, prototiple çakışan noktalar,
veri göçü ve geri dönüş planı burada tutulur. Faz sonlarındaki karşılaştırmalı kontrol raporu bu tabloyu esas alır.

## 1. Mevcut mimari özeti

| Katman | Dosya | Not |
| --- | --- | --- |
| Uygulama kabuğu | `src/components/GysSayfa.astro` (606 satır) | Tek bileşen; `/`, `/mulakat/`, `/canli-sinav/`, `/performans/`, `/studyo/`, `/ilanlar/` farklı başlangıç paneliyle derlenir. |
| Uygulama betiği | `src/scripts/gys.ts` (1.557 satır) | Seçici, test akışı, hatalar, performans, kitapçık, stüdyo, topluluk, kısayollar. Tek kapanış (closure) içinde. |
| Saf motor | `src/lib/gys-motor.ts` | Şık üretimi (kombinatoryal), havuz, hatalı soru filtreleri, ağırlıklı kitapçık. Testli. |
| Yayın/SEO | `src/lib/gys-yayin.ts`, `src/pages/gys-app/*` | Statik `/sinav/`, `/konu/`, `/soru/` sayfaları, site haritası, robots. |
| Belge üretici | `src/lib/gys-belge-uretici.ts`, `src/scripts/gys-belgeler.ts`, `GysKategoriAraclari.astro` | Mevzuat kitapçığı, süreler, cezalar, kartlar, rastgele soru PDF/HTML. |
| Diğer modüller | `gys-mulakat.ts`, `canli-sinav.ts`, `gys-kategori-istatistik.ts`, `platform-sayac.ts` | |
| Sunucu | `services/oneriler/gys_metrics.py`, `live_exam_api.py` (Flask + SQLite, `/_657-servis/api/...`) | Soru istatistiği, topluluk soruları, oy, bildirim, canlı sınav, platform sayacı. |
| PWA | `public/gys-manifest.webmanifest`, `public/sw.js` (ana siteyle ortak) | |
| Stil | `src/styles/gys.css` (490 satır), `tokens.css` | Kapsayıcı şu an `max-width: 1180px`. |
| Testler | `tests/gys.spec.ts`, `gys-pgm-2025.spec.ts`, `gys-prototip.spec.ts`, `subdomain-apps.spec.ts` | |

Not: `public/dosyalar/gys-657-prototip.html` (commit 8cdffba) ayrı, daha önceki bir prototiptir; V6 değildir.

## 2. URL envanteri (korunacak)

| Adres | Ne | Yeni tasarımda |
| --- | --- | --- |
| `/` | Çalışma ekranı (test ayarları + hızlı başla + özet) | V6 ana sayfa "Çalışma alanım". Sunucuda üretilen h1, açıklama ve "Sınava göre çalış" bağlantıları kalır. |
| `/?secim=&konu=&soru=&ders=&baslat=1` | Statik sayfalardan derin bağlantı | Aynen korunur; ilgili odak ekranını açar. |
| `#gys-sinav-alani`, `#gys-canli-sinav`, `#gys-performans`, `#gys-studyo`, `#gys-takvim` | Eski hash adresleri | Korunur, yeni ekrana yönlenir. |
| `/sinavlar/`, `/sinav/<yol>/` | Sınav dizini ve sayfaları (22 unvan) | Korunur; V6 görünümü. |
| `/konular/`, `/konu/<id>/` | 40 konu sayfası | Korunur; konu anlatımı okuma ekranına bağlanır. |
| `/sorular/`, `/soru/<id>/` | Bütün soruların bağımsız sayfaları | Korunur (SEO'nun ana gövdesi). |
| `/mulakat/`, `/canli-sinav/`, `/performans/`, `/studyo/`, `/ilanlar/` | Paneller | Korunur. `/performans/` = "Gelişim". |
| `/sitemap.xml`, `/robots.txt`, manifest, `sw.js`, favicon | | Korunur. |

Yeni ekranlar (Tekrar merkezi, Denemeler, Kartlar/Notlar/Şifreler, Kaynaklar) için iki yol var:
(a) yeni üst düzey yol (`/tekrar/`, `/denemeler/`, `/kartlar/`, `/kaynaklar/`): her biri için sunucudaki nginx kuralına
ekleme gerekir (`docs/gys-yayin.md`); (b) mevcut `/` altında durum + `history.pushState` ile alt görünüm. Öneri: dizine
girmesi gereken (kartlar, kaynaklar) yeni yol; kişisel ekranlar (tekrar, odak soru ekranı) `/` altında, geri tuşu
`pushState` ile çalışır.

## 3. Özellik envanteri ve yeni yerleri

Durum sütunu: **K** = korunur, davranış aynı; **K+** = korunur, spesifikasyonun istediği iyileştirmeyle; **D** = spesifikasyon
gereği davranış değişir (aşağıda gerekçesi var).

### 3.1 Sınav seçimi ve tercihler

| Mevcut özellik | Kod | Yeni yer | Durum |
| --- | --- | --- | --- |
| Ağaç tabanlı sınav seçici (satır satır çip, derinlik sınırsız döngü) | `seciciCiz` | V6 sihirbazı (alt alta liste, adım izi, geri dön) | K+ |
| Her seviyede "Hepsi" seçeneği (ör. bütün GYS havuzu) | `gys-cip` Hepsi | Sihirbazda "Bu seviyenin tamamıyla çalış" satırı | K |
| Bütün ağaçta arama (yol gösterimli, klavye ↑↓ Enter) | `aramaCiz` | Sihirbazın her adımında arama + genel arama | K+ |
| Seçilen sınavın gerçek soru sayısı, süresi, barajı | `secimOzetiCiz` | Header seçim düğmesi + ana sayfa başlığı | K |
| Seçim hatırlama (`secimOnayli`) | `657:gys:durum` | Aynı, kararlı düğüm kimliğiyle | K |
| Ders, zorluk (5 seviye), adet (10/20/40/Tümü), şık modu (5/2/çoklu) hatırlanır | `tercih` | Özel test ekranı | K |
| Seçili sınavın soru sayısına göre ders listesi | `ustBilgileriGuncelle` | Aynı | K |

### 3.2 Soru çözme

| Mevcut özellik | Yeni yer | Durum |
| --- | --- | --- |
| Testi başlat, sınırsız soru, hızlı 10, zayıf dersim (en düşük oranlı dersten 15), kaydettiklerim, hatalarımı çöz | Ana sayfa "Çalışma yöntemleri" + odak ekranı | K |
| 60 saniye yarışı: 15 soru, **her soru için 60 sn**, doğru +10 / yanlış −3, yarış puanı | Ana sayfa + odak ekranı (puan sayacı korunur, yeni oyunlaştırma eklenmez) | K |
| Kombinatoryal şık üretimi; 5 şık, 2 şık, çoklu seçim ("Cevabı kontrol et") | Odak soru ekranı | K |
| Önceki soru; geri dönülen soruda cevap yeniden sayılmaz | Alt çubuk | K |
| Testi bitir, sonuç ekranı, resmî baraj değerlendirmesi (yalnız tam denemede), yanlışları tekrar çöz | Sonuç ekranı | K |
| Yanlışta: doğru şık, mevzuat alıntısı, açıklama, yanlış şık gerekçeleri, dayanak, sürüm, mevzuat bağlantısı | Geri bildirim kutusu | K |
| Doğruda "Doğru." metni + açıklama | Sade yeşil işaret; açıklama açılır olarak kalır | K+ |
| Otomatik geçiş (onay kutusu, 3 sn, **yanlışta da geçiyor**) | Soru geçişi ayarı | **D**: yalnız doğru cevapta geçer (spesifikasyon §10); süre 3 sn korunur; eski tercih taşınır |
| Kısayollar: A–E, 1–5, → sonraki, K kaydet; metin alanlarında devre dışı | Aynı | K+: Enter ve ← önceki eklenir |
| Soruyu kaydet, hata bildir, telif bildir (sunucuya), soru sayfası bağlantısı | Soru ekranının alt araç satırı ("Diğer" menüsü) | K |
| Topluluk sorusu uyarısı + cevap sonrası oy (evet/hayır) | Aynı, geri bildirimin altında | K |
| Kişisel geçmiş ("Sen: 2 doğru, 1 yanlış") ve topluluk doğru oranı | Cevap sonrası açılır topluluk bölümü | K+ (bkz. §4.3) |
| Sekme başlığında soru numarası, odak modu (`is-odak`) | Odak ekranı | K |
| Seri sayacı (sınırsız mod) | Odak ekranı üst satırı, sade metin | K |

### 3.3 Tekrar, istatistik, içerik, araçlar

| Mevcut özellik | Yeni yer | Durum |
| --- | --- | --- |
| Hatalı sorularım: Hepsi / Bugün / Bu hafta / Bu ay / En çok yanlış filtreleri, "doğru yapana kadar çöz" | Tekrar merkezi: konu bazlı gruplar + aynı tarih filtreleri | K+ |
| Hata sayacı (aktif bekleyen) | Header, ana sayfa, tekrar merkezi | K |
| İstatistikleri sıfırla (onaylı) | Gelişim ekranı, ayarlar | K |
| Performansım: ders bazlı D/Y/% + "Çalış" | Gelişim ekranı | K+ |
| Zayıf ders çipleri (oran < %80, ilk 3) | Ana sayfa "Zayıf dersim" + Gelişim | K+ (az veride değerlendirme yapılmaz) |
| Bugün çözülen / 50 hedefi, tamamlanan konu sayısı | Ana sayfa | K+ (hedef değiştirilebilir) |
| Konu özetleri (`mufredat.kitapciklar`, madde madde) + "Bu dersten soru çöz" | Kısa notlar / konu anlatımı okuma ekranı | K |
| 40 konu sayfası, 44 resmî mevzuat tam metni (`public/dosyalar/gys-mevzuat`) | Konular + okuma ekranı | K |
| 191 hatırlatma kartı (`baslik`, `ipucu`, `acilim`, `sinir`, `kaynak`, `surum`) | Kartlar odak ekranı; `ipucu` alanı **Şifreler** ekranının kaynağı | K+ (bugün yalnız PDF) |
| 241 kritik süre, 94 ceza kaydı | Kaynaklar (tablo + PDF) ve kısa notlar | K |
| Baskı kitapçığı: ağırlıklı karma / seçili ders, 10–80 soru, 5/2 şık, yazdır/PDF, HTML indir | Kaynaklar merkezi | K |
| Kategori araçları: mevzuat kitapçığı, süreler, cezalar, kartlar PDF + indir, rastgele soru; renkli ve siyah-beyaz | Kaynaklar merkezi | K |
| Seçili sınavın sorularını JSON indir, mevzuat listesini .txt indir | Kaynaklar merkezi | K |
| Soru stüdyosu: form, kendi listem (yerel), JSON indir, onaya gönder, onay bekleyenleri çöz | Kaynaklar > Soru stüdyosu (`/studyo/`) | K |
| Mülakat: 2.239 soru, 3 soruluk komisyon çekilişi, arama, mülakatta çıkanlar, tekrar listem, bildiklerim | `/mulakat/` | K |
| Canlı sınav: planlanan sınavlar, katılım, skor gönderme, sıralama, yönetici anahtarıyla planlama | `/canli-sinav/` | K (bkz. karar 3) |
| İlanlar, ek bağlantıları, çalışılacak mevzuat, sınav takvimi tablosu, 657.com.tr rehber yazıları | Kaynaklar > İlanlar ve mevzuat (`/ilanlar/`) | K |
| Platform sayacı (bugün / hafta / ay / yıl / toplam, gerçek sunucu verisi) | Ana sayfa "Platform istatistikleri" | K (prototipteki örnek rakamlar kullanılmaz) |
| Kategori istatistikleri (sınav sayfalarında) | Aynı | K |
| Açık/koyu tema (`657:sub-tema`) | Header | K |
| Statik soru/konu/sınav sayfaları, JSON-LD, canonical, site haritası | Aynı; V6 görünümü | K |

## 4. Prototip ile gerçek sistem arasındaki çakışmalar

### 4.1 Kategori ağacı
Gerçek ağaç (`gys-agac.json`, 685 düğüm, kararlı `id`): `kok → kurum → sinav (GYS/ÜDS) → unvan (22)`, altında içerik düğümleri
(`alan`, `unite`; seçilemez). Prototipteki **"Teşkilat" seviyesi gerçek verinin bir parçası değil**; Merkez/Taşra unvan adının
içinde. Sihirbaz adımları ağaçtan türetilir, adım etiketi `tur` alanından gelir (Bakanlık, Sınav türü, Unvan…). Yeni kurum ya
da ara seviye (genel müdürlük, dönem, grup) yalnız veriyle eklenir. Döngü ve yinelenen kimlik denetimi derleme anında yapılır
(bugün yinelenen kimlik yok).

### 4.2 İstatistiklerin sınava göre ayrılması
Bugün `toplamCozulen`, `hatalar`, `soruGecmisi`, kayıtlılar ve "bugün" sayacı **bütün sınavlar için ortak**. Aynı soru birden
fazla unvanın havuzunda olduğu için yalnız soru kimliğiyle ayırmak yetmez. Öneri:

- Her cevap olayı o anki tam yol kimliğiyle (`adalet-bakanligi/adalet-pgm-gys/yazi-isleri-muduru`) kaydedilir.
- Hatalı, kayıtlı, günlük ve gelişim verisi bu anahtara göre tutulur. Anahtar düğüm kimliklerinden oluşur, ad değişikliği
  geçmişi bozmaz.
- Göç: eski `657:gys:durum` silinmez, olduğu gibi yedek kalır. İçeriği bir kez, kullanıcının **o an seçili sınavına**
  aktarılır (karar 1).

### 4.3 Soruya özel topluluk dağılımı (A–E)
Şıklar her gösterimde havuzdan yeniden üretilip karıştırıldığı için **harf bazlı dağılım anlamsızdır** (bir kullanıcının
C'si diğerinin B'sidir). Dağılım şık metninin kimliğine (metin özeti) göre tutulmalı ve ekranda o an görünen şıkların
yanında gösterilmelidir. Sunucuda bugün yalnız `cozum/dogru/yanlis` sayılıyor; yeni tablo (`gys_sik_stats`) eklenir,
eski tablo değişmez.

Tekrar cevap şişirmesi: bugün her cevap sayılıyor (istek kimliği yalnız çift gönderimi engelliyor). Öneri: istemci bir soru
için **bu tarayıcıdaki ilk cevabı** gönderir. Ekranda yöntem açıkça yazılır: "Bu tarayıcılardan verilen ilk cevaplar; kişi
sayısı değildir." Geçmiş sayılar korunur, yeni sayım ayrı başlar.

### 4.4 Deneme sınavı
Bugün süreli deneme normal motorla çalışıyor ve **her soruda anında doğru/yanlış gösteriyor**. Spesifikasyon §12 geri
bildirimi sona bırakmayı istiyor: ayrı motor, işaretleme, soru haritası, boşlar, sonuç ekranında açıklamalar ve topluluk
verisi. Süreler veriden gelir: GYS **80 soru / 100 dk**, ÜDS **60 soru / 75 dk**, baraj 60 (spesifikasyondaki "80/90" örneği
koddaki yedek değerdir; veri esas alınır). Prototipteki 3 dakikalık demo kullanılmaz.

### 4.5 Kaldığın yerden devam
Bugün test yalnız bellekte; sayfa yenilenince kaybolur. Yeni `oturum` kaydı: tür, sınav yolu, ayarlar, soru kimlikleri ve
**üretilmiş şık sırası**, cevaplar, konum, deneme için bitiş zamanı. Deneme süresi gerçek saatle işler (yenilemede durmaz).

### 4.6 Gelişim grafiği
Günlük geçmiş tutulmuyor (yalnız bugünün sayısı). Grafik için gün bazlı özet eklenir; grafik ancak veri oluştukça görünür.

### 4.7 Tasarım kuralı çakışmaları
- `CLAUDE.md` başlık üstü etiketi (eyebrow) yasaklıyor; V6 prototipinde çok kullanılıyor. Varsayılan: proje kuralı uygulanır,
  bilgi alt satır/etiket olarak verilir (karar 4).
- Renkler koda gömülmez: V6 paleti `tokens.css` içinde GYS teması olarak tanımlanır, koyu tema karşılıkları eklenir.
- Kapsayıcı 1180 → 1060 px; header, içerik, odak ekranları ve footer aynı değişkeni kullanır.
- Prototipteki "Prototip", "Örnek veri" rozetleri ve `prompt()` ile hedef girme üretime girmez.

### 4.8 PWA
Manifest var; `sw.js` ana siteyle ortak, ön belleği eski yolu (`/gys/`) içeriyor, simge yalnız SVG + tek PNG. Yapılacak:
GYS ön belleği ve sürüm adı, maskable/192/512 simgeler, güncelleme bildirimi, çevrimdışı sayfa. Mevzuat ve sorular
çevrimdışı açılırsa "çevrimdışı kopya · sürüm tarihi" uyarısı gösterilir; resmî bağlantı her zaman çevrim içi kaynağa gider.

## 5. Rakip taraması (sınırlı)

Arama sonuçları zayıf kaldı; aşağıdakiler doğrulanabilen kadarıdır. "GYS Cepte", "GYS Portal", kamusinav.com sayfalarına
arama ile ulaşılamadı; doğrudan incelemeden hüküm verilmedi.

- **Sinavtime**: görevde yükselme test ve deneme listeleri; cevaplar test bitince gösteriliyor. Klasik site düzeni, mobil
  odak ekranı yok. ([kaynak](https://sinavtime.com/meb-gorevde-yukselme-denemeleri))
- **App Store hazırlık uygulamaları**: "Görevde Yükselme (Adalet)" (21 kategori, 1.050 soru), "Görevde Yükselme 2023
  (Adalet)", "CTE GYS PRO", Şube Müdürlüğü GYS uygulamaları. Ortak güçlü yan: kategori ile tek dokunuşta başlama. Ortak
  eksik: mevzuat dayanağı, açıklama ve güncellik bilgisi sınırlı.
  ([1](https://apps.apple.com/us/app/id1540527104), [2](https://apps.apple.com/us/app/id6450110044),
  [3](https://apps.apple.com/us/app/-/id6723881592))
- **memurlar.net**: görevde yükselme haber ve mevzuat kategorisi; arama sonuçlarında soru çözme ekranı görünmedi.

657'nin ayırt edici yanı korunmalı: resmî dayanak, mevzuat alıntısı, sürüm bilgisi, açıklamalı yanlış şıklar ve
yazdırılabilir kaynaklar. Rakiplerden alınacak tek şey sade, tek dokunuşla çalışmaya başlama akışıdır.

## 6. Riskler ve geri dönüş

| Risk | Önlem |
| --- | --- |
| Özellik kaybı | §3 tablosu her fazda Playwright testine dönüşür (her satır için en az bir test). |
| Kullanıcı verisinin kaybı | Eski anahtarlar silinmez, yalnız okunur; yeni şema `v2` anahtarlarında. Göç tek yönlü ve tekrarlanabilir. |
| SEO kaybı | Statik sayfalar, başlıklar, canonical ve site haritası değişmez; ana sayfa sunucuda üretilen metni korur. Derlemede adres listesi karşılaştırılır. |
| Sunucu şeması | Yalnız yeni tablo eklenir; eski uç noktalar aynı cevabı vermeye devam eder. |
| Canlıya geçiş | Bütün iş `gys-v6` dalında; ana dala birleşme kullanıcı onayıyla. Geri dönüş = birleşme commit'inin geri alınması. nginx'e yeni yol eklenirse yedek `/root/` altına alınır (Hestia `.bak` dosyalarını yükler). |
| Eşzamanlı ajan | `.agents/` altındaki başka ajan da GYS dosyalarına yazıyor; her faz öncesi `git status`/log kontrolü. |

## 7. Uygulama sırası

| Faz | İçerik | Çıktı |
| --- | --- | --- |
| 1 | Token'lar, 1060 kabuk, header + seçim düğmesi, yatay menü / mobil alt menü, ana sayfa | Ana sayfa V6, mevcut panellerin hepsi yeni kabukta erişilebilir |
| 2 | Kategori ağacı modülü + sihirbaz, `v2` tercih/istatistik deposu ve göç, soru odak ekranı, oturum kaydı, geçiş ayarı, deneme motoru | Çekirdek akışlar |
| 3 | Tekrar merkezi (konu grupları, sıfırlar gizli), kaydedilenler, zayıf konular, kartlar, kısa notlar, şifreler, konu okuma | |
| 4 | Kaynaklar merkezi (bütün PDF/HTML araçları), mülakat, canlı sınav, stüdyo, ilanlar V6 görünümünde | |
| 5 | Gelişim ekranı, şık bazlı topluluk dağılımı (sunucu), PWA | |
| 6 | Regresyon, göç, SEO, baskı, mobil testleri; karşılaştırmalı kontrol raporu | |

## 8. Kararlar (02.12.2026)

1. **Eski istatistikler**: bir kez, kullanıcının o an seçili sınavına aktarılır; eski `657:gys:durum` kaydı yedek olarak
   değişmeden kalır.
2. **Topluluk dağılımı**: şık metni bazında yeni `gys_sik_stats` tablosu kurulur; her tarayıcıdan bir soru için yalnız ilk
   cevap sayılır, yöntem ekranda yazılır. Sunucuya dağıtım ayrıca onay ister.
3. **Canlı sınav**: sınav ve skor gönderimi kalır; kişisel sıralama tablosu gizlenir, yerine anonim dağılım (ortalama,
   yüzdelik dilimler) gösterilir.
4. **Başlık üstü etiket**: önce `CLAUDE.md` kuralı seçilmişti; aynı gün kullanıcı prototipin birebir esas alınmasına karar verdi. GYS'de prototipteki başlık üstü etiketler kullanılır (yalnız GYS istisnası).
5. **Yeni ekran yolları** (açık): öneri §2'deki karma yol; yeni üst düzey yol gerekirse nginx kuralı canlıya geçişte onayla eklenir.
