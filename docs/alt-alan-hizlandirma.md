# Alt alan adı hızlandırma (onparmak / gys)

`onparmak.657.com.tr` ve `gys.657.com.tr` adresleri 03.12.2026 tarihinde kenar (edge)
hızlandırmasına alındı. Bu belge önceki mimariyi, yapılan değişikliği ve geri dönüş
adımlarını kaydeder.

## 1. Yavaşlığın nedeni

Alt alan adlarının DNS kaydı GitHub Pages'e değil, eski Hestia sunucusuna
(`204.168.163.107`) bakar. Sunucudaki nginx, gelen isteği olduğu gibi
`https://657.com.tr/<uygulama>/` adresine proxy'ler. Yani her sayfa isteği şu
zincirden geçiyordu:

```
ziyaretçi → Cloudflare → nginx (204.168.163.107) → https://657.com.tr/<app>/
         → Cloudflare (ikinci kez) → 657-yonlendirme Worker → GitHub Pages
```

İki Cloudflare turu, arada bir TLS el sıkışması ve tek iş parçacıklı nginx hop'u
TTFB'yi 0,9–2,0 saniyeye çıkarıyordu. Aynı sayfanın doğrudan adresi
(`657.com.tr/on-parmak-app/`) ise 0,25–0,5 saniyede açılıyordu.

### Ölçümler (öncesi)

| Adres | TTFB |
|---|---|
| `657.com.tr` (kök) | 208–338 ms |
| `657.com.tr/on-parmak-app/` | 250–440 ms |
| `onparmak.657.com.tr/` | 1285–1537 ms |
| `657.com.tr/gys-app/` | 470–540 ms |
| `gys.657.com.tr/` | 896–1014 ms |

## 2. Yeni mimari

Alt alan adları artık nginx'e hiç uğramıyor. Cloudflare'deki
`alt-alan-hizlandir` Worker'ı isteği doğrudan `657.com.tr/<uygulama>/...`
adresine eşliyor ve sonucu kenarda önbelleğe alıyor:

```
ziyaretçi → Cloudflare → alt-alan-hizlandir Worker → 657.com.tr/<app>/...
                                  ↳ kenar önbelleği (HIT ise kaynağa hiç gitmez)
```

Eşleşmeyen yollar (`/_657-servis/`, bilinmeyen adresler, POST istekleri)
`fetch(req)` ile eskisi gibi nginx'e bırakılır; davranış değişmez.

- Worker kaynağı: `cloudflare/alt-alan-hizlandir.js`
- Worker adı: `alt-alan-hizlandir`
- Rotalar: `onparmak.657.com.tr/*`, `gys.657.com.tr/*`

### Yol eşlemesi

Eşleme, sunucudaki `nginx.ssl.conf_onparmak` ve `nginx.ssl.conf_gys` dosyalarının
birebir karşılığıdır:

| Alt alan adı yolu | Hedef |
|---|---|
| `/` | `/<app>/` |
| `/sitemap.xml`, `/robots.txt` | `/<app>/sitemap.xml`, `/<app>/robots.txt` |
| `/konu/…`, `/soru/…`, `/mulakat/…` (gys) | `/<app>/konu/…`, `/<app>/soru/…` ve `/<app>/mulakat/…` (eğik çizgisiz `/mulakat/<unvan>` → 301 `/mulakat/<unvan>/`) |
| `/sinav/<unvan>/…` (22 PGM profili) | Sorguyu koruyan 301 ile `/adalet-bakanligi/<gys veya uds>/<teşkilat>/<unvan>/…` |
| `/adalet-bakanligi/<gys veya uds>/<teşkilat>/<unvan>/…` | `/gys-app/adalet-bakanligi/…` |
| `/dersler` (onparmak) | 301 → `/dersler/` |
| `/_astro/`, `/veri/`, `/og/`, `/fonts/`, `/assets/` | kök yolda kalır |
| `sw.js`, manifestler, favicon, logo | kök yolda kalır |
| diğer her şey | nginx'e bırakılır (eski davranış) |

K-873 için önce statik site paketindeki canonical hedefler hazır olmalıdır. Ardından Worker giriş modülü `cloudflare/alt-alan-hizlandir.js` ve `gys-profil-yolu.mjs` bağımlılığı mevcut Worker paketine birlikte alınır. Canlı eski profil adresi `Location` başlığıyla 301, hedef adres ilk istekte 200 vermelidir. Worker devre dışı kalırsa statik eski sayfa canonical bağlantı ve HTML yönlendirmesi sunar. Canonical profilleri nginx üzerinden sunmak için `/adalet-bakanligi/` yolu da statik GYS dizinine eşlenmelidir.

Worker paketini yerelde üretip sözdizimini denetlemek için aşağıdaki komutlar kullanılabilir.

```sh
npx rolldown cloudflare/alt-alan-hizlandir.js --file .astro/alt-alan-hizlandir.mjs --format esm --platform neutral
node --check .astro/alt-alan-hizlandir.mjs
```

### Önbellek süreleri

| Yol | Süre |
|---|---|
| `/_astro/*` | 1 yıl |
| görsel ve font | 30 gün |
| `/veri/*`, `*.json`, `*.xml`, `*.txt`, `*.webmanifest` | 5 dakika |
| HTML | 60 saniye (tarayıcıya `max-age=0, must-revalidate`) |

HTML 60 saniye kenarda tutulur, tarayıcı ise her seferinde doğrular. Böylece
yayından sonra en fazla 1 dakika eski içerik görünür; yayın iş akışındaki
`purge_everything` adımı bu pencereyi zaten sıfırlar.

## 3. Önbellek anahtarı neden alt alan adı

Zone'da 10/10 dolu olan Cache Rules listesindeki **"657: HTML ve canlı veri — her
istekte güncel"** kuralı, `http.host eq "657.com.tr"` olan HTML/JSON isteklerine
`cache: false` veriyor. Cache API yazımı da bu kurala uyduğu için `657.com.tr`
anahtarıyla yapılan `cache.put` sessizce yok sayılıyordu (yanıt `PUT_OK`
dönüyor, ama `cache.match` hep boş kalıyordu).

Bu yüzden önbellek anahtarı, gelen isteğin kendi URL'sidir
(`https://onparmak.657.com.tr/...`). Bu host için tanımlı bir Cache Rule
olmadığından yazım çalışır ve mevcut kuralların hiçbiri değiştirilmez.

## 4. Sonuç (sonrası)

| Adres | TTFB (önbellek isabeti) |
|---|---|
| `onparmak.657.com.tr/` | 75–92 ms |
| `gys.657.com.tr/` | 90–129 ms |
| `657.com.tr/on-parmak-app/` | 97–108 ms |

Yani alt alan adları artık kök siteden yavaş değil; önceki 0,9–2,0 saniyeye göre
yaklaşık **10 kat** hızlanma var.

Doğrulanan davranışlar:

- `/dersler` → `301 https://onparmak.657.com.tr/dersler/`
- `/konular` → `301 https://gys.657.com.tr/konular/` (uygulama ön eki temizlenir)
- `/_astro/*.css`, `/sw.js`, manifestler, favicon → 200
- `/veri/gys-soru-havuzu.json` (3,2 MB) → 200, 5 dakika kenar önbelleği
- bilinmeyen adres → eski 404 davranışı (nginx)
- `/_657-servis/*` → nginx'e geçer, canlı sınav API'si etkilenmez

## 5. Geri dönüş

Tek adım yeterli: Cloudflare panelinde **Workers → Rotalar** altından
`onparmak.657.com.tr/*` ve `gys.657.com.tr/*` rotalarını silmek. İstekler yeniden
nginx'e gider ve eski (yavaş ama çalışan) zincir devreye girer. Worker silinse
bile rota kalmadığı için site açılmaya devam eder.

## 6. GYS HTML'ini küçültme (yapıldı)

`gys.657.com.tr/` HTML'i 485 KB'tı; bunun 344 KB'ı gömülü JSON
(`gys-belge-veri` 206 KB, `gys-agac-veri` 138 KB). Bu iki blok 03.12.2026'da
sayfadan çıkarıldı.

- Veri, derlemede `/veri/gys-agac.json` ve `/veri/gys-belge.json` olarak
  yayımlanır (`src/lib/gys-gomulu-veri.ts`, `src/pages/veri/gys-*.json.ts`).
- Adresteki `?v=` sürümü içeriğin SHA-256 özetinden üretilir; yayın sonrası
  tarayıcı önbelleği kendiliğinden tazelenir.
- Sayfadaki `<script id="gys-agac-veri">` / `<script id="gys-belge-veri">`
  boş kalır ve `data-kaynak` taşır. `src/scripts/gys.ts` içindeki
  `gomuluVerileriYukle()` bu blokları `gysKur()` çağrılmadan önce doldurur;
  `gysKur()` senkron kalır, böylece 1.900 satırlık kurulum kodu değişmez.
- Servis çalışanı `/veri/*` isteklerini zaten stale-while-revalidate ile
  sakladığı için çevrimdışı davranış korunur (`public/sw.js`).
- `GysKategoriAraclari.astro` ile basılan konu ve sınav sayfaları veriyi hâlâ
  satır içi taşır; orada `data-kaynak` yoktur ve yükleyici devreye girmez.

Sonuç: gys sayfaları 485 KB → **146 KB**, brotli sonrası 91 KB → **23 KB**.
Tarayıcıda doğrulandı: `/gys-app/`, `/gys-app/mulakat/`, `/gys-app/canli-sinav/`
sayfalarında iki JSON 200 ile geliyor, ağaç ve kart sayıları canlı sürümle
birebir aynı (116 kart), konsol hatası yok.

## 7. Diğer alt alan adları taraması

Aynı sorunun başka alt alan adlarında olup olmadığı 03.12.2026'da ölçüldü.

- `adliyeci`, `katipce`, `dikte`, `barkod`, `sgk`, `teftis`, `tercihrobotu`,
  `yim`, `yunusemre`, `haber`, `hts`, `tarama`, `egitim`, `testing` ve
  `admincp` doğrudan kaynak sunucudan yanıt veriyor (TTFB 0,35–0,82 sn).
  Bunlar dinamik uygulamalar; araya ikinci bir Cloudflare turu girmediği için
  hızlandırma yapılacak bir katman yok.
- `kaynak`, `minigys` ve `mudur` alt alan adları Hestia'nın boş "Success!"
  sayfasını döndürüyor (site kurulmamış) ve https'te `http://` adresine
  yönlendirdiği için sonsuz döngüye giriyor. İçerik olmadığından zararsız;
  bu adlara bir uygulama kurulursa nginx'e SSL tanımı eklenmeli.
- `udf.657.com.tr` GitHub Pages'ten geliyor, önbellek isabetinde 85 ms.
- `gys.657.com.tr/sorular/` 1,9 MB HTML (brotli 231 KB): tüm soruları tek
  sayfada listeleyen SEO sayfası. Sayfalama tasarım kararı olduğu için
  dokunulmadı.
- `gys` sayfalarının gerçek yükü artık HTML değil, her sayfada çekilen
  `/veri/gys-soru-havuzu.json` (3,2 MB ham, brotli 313 KB). Sınav bazında
  bölmek uygulama yeniden düzenlemesi gerektirir.
