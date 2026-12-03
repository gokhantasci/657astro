---
title: "Yargılama Gideri Hesap Makinesi: Tebligat Ücretlerini Kendi Güncelleyen Uygulama"
description: "Yargılama Gideri uygulaması tebligat, e yazışma, KEP ve posta ücretlerini hesaplar, tarife değişince ücretleri internetten kendiliğinden yeniler. Tek exe, kurulum gerekmez."
date: "2026-03-14"
updated: "2026-12-04"
kategori: ["Programlar"]
odakAnahtar: "yargılama gideri hesaplama"
hedefAnahtarlar: ["yargılama gideri hesaplama", "tebligat ücretleri", "yargılama gideri hesap makinesi"]
etiketler: ["tebligat ücretleri", "yargılama gideri", "uygulama rehberi", "yargı harçları"]
kaynak: "https://657.com.tr/yeni-yargilama-gideri-hesap-makinesi/"
gorsel: "./gorseller/yargilama-gideri-uygulamasi-ana-ekran.png"
gorselAlt: "Yargılama Gideri uygulamasının ana ekranı: tebligat, elektronik tebligat, e yazışma ve KEP ücretleri, sonuç dökümü ve diğer giderler"
---

Yargılama Gideri, dosyalarda tebligat ve diğer yargılama giderlerini toplayıp dökümünü çıkaran bir Windows uygulamasıdır. Tek bir `.exe` dosyasıdır, kurulum gerektirmez. Tebligat ücretleri her değiştiğinde uygulamanın yeniden yayınlanması gerekmez. Uygulama güncel ücret tablosunu 657.com.tr'den kendisi alır.

**İndirme:** [Yargılama Gideri 2.0.4 (yargilama-gideri.exe, 6,5 MB)](https://657.com.tr/dosyalar/uygulamalar/yargilama-gideri.exe)

![Yargılama Gideri uygulamasının ana ekranı: tebligat, elektronik tebligat, e yazışma ve KEP ücretleri, sonuç dökümü ve diğer giderler](./gorseller/yargilama-gideri-uygulamasi-ana-ekran.png)

## Uygulama ne yapar?

Sol tarafta dört ücret grubu bulunur: tebligat, elektronik tebligat, e yazışma ve KEP. Her grupta geçmiş ve güncel tarife dönemleri tarihleriyle sıralanır. İşlem tarihini seçersiniz, uygulama o tarihte geçerli ücreti gösterir. Kaç adet tebligat çıkarıldığını yanındaki sayaçtan girersiniz.

- **Sonuç dökümü:** Girdiğiniz adetler ücretleriyle çarpılır ve metin olarak dökülür. "Kopyala" ile UYAP'a ya da tutanağa yapıştırabilir, "Kaydet" ile saklayabilirsiniz.
- **Diğer giderler:** Posta, ATK, keşif, keşif harcı, uzlaştırmacı ve bilirkişi giderleri ayrı satırlarda girilir. "Yeni Gider Ekle" ile kendi kalemlerinizi eklersiniz.
- **Excel yükleme:** Tebligat sorgulama ekranında sağ tuşla dışa aktardığınız Excel dosyasını yükleyerek adetleri tek seferde doldurabilirsiniz.
- **Görünümler:** Pencere büyük, orta ve mini boyutlarda kullanılabilir. Saydamlık ayarı ile başka pencerelerin üstünde açık tutulabilir.
- **Eskiler ve kayıtlar:** Üst sekmelerden eski tarife dönemlerine ve kaydettiğiniz hesaplara ulaşılır.

## Ücretler kendiliğinden güncellenir

Uygulama açılırken tebligat ücret tablosunu 657.com.tr'den okur. Tablonun sürümü bilgisayarınızdaki kayıttan farklıysa yeni ücretler indirilir ve bir sonraki hesapta kullanılır. İnternet yoksa en son indirilen tablo çalışır. Bu sürümde 1 Ekim 2026'dan geçerli 300 TL posta ücreti ile güncel elektronik tebligat, e yazışma ve KEP ücretleri tabloya işlenmiştir.

## Yeni sürümü nasıl alırım?

2.0.4 sürümü yayınlandı. Eski bir sürüm kullanıyorsanız uygulama açılışta güncelleme olduğunu bildirir. Bildirim gelmezse yukarıdaki bağlantıdan dosyayı indirip eskisinin yerine koyabilirsiniz. Hesaplarınız ve ayarlarınız `%APPDATA%\YargilamaGideriApp` klasöründe durduğu için dosyayı değiştirmek bunları silmez.

## Kullanırken dikkat edilecekler

- Windows ilk çalıştırmada "bilinmeyen yayıncı" uyarısı verebilir. "Ek bilgi" ve "Yine de çalıştır" ile devam edilir. Dosyanın özetini (SHA-256) [indirme sayfasında](/dosyalar/) karşılaştırabilirsiniz.
- Ücretler resmî tarifeden alınır, ancak döküm hazırlık amaçlıdır. Dosyaya işlemeden önce tutarı kontrol edin.
- Eski çevrimdışı sürüm hâlâ [bu sayfada](/yargilama-gideri-hesap-makinesi/) duruyor. Tarayıcıda hesap yapmak isterseniz [web aracını](/yargilamagideri/) kullanabilirsiniz.

Diğer masaüstü uygulamalarımız için [Dosyalar](/dosyalar/) bölümüne bakın.
