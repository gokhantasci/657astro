# Onparmak düello servisi

Oda, genel sohbet ve çevrimiçi davetler için Node.js servisi. Süreç yalnızca 127.0.0.1 adresini dinler. Bu dizinde `npm ci`, ardından `node --test oda.test.js sohbet.test.js` ile kontrol edilir. Başlatmak için `npm start` kullanılır.

- `PORT` varsayılan 3025. `DUELLO_STATS_FILE` kalıcı istatistik dosyasının yoludur. Güncellemede mevcut dosya korunur.
- Sıralama adı ve davetler için öneri servisi ile bu süreçte aynı `DUELLO_AD_ANAHTARI` ortam değişkeni tanımlanır. En az 32 karakterlik rastgele değer yalnız sunucudaki gizli ayarlarda tutulur. İki serviste de doğrulanmadan istemci yayını yapılmamalıdır.
- `DUELLO_YEREL=1` yalnız yerel 48127 denemesinde kullanılır. Deneme için ayrı bir istatistik dosyası seçilir.

Statik sitenin derlenmesi bu servisleri güncellemez. Canlı değişiklik öncesinde mevcut servis sürümleri ve istatistik yolu kaydedilir. Devam eden odalar varken süreç yeniden başlatılmaz. Yayın kontrolünde iki tarayıcıyla sıralama adı, mesaj, gizlenme, daveti reddetme ve kabul etme sınanır. Geri dönüşte önceki istemci ile uyumlu servis sürümleri ve önceki ayarlar birlikte kullanılır.
