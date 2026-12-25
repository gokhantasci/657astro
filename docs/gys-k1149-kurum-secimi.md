# K-1149 · GYS kurum sihirbazı ve sınav takvimi

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

21 Aralık 2026 · K-1143 ve K-1145 devamı · Bağımsız inceleme adayı

## Görünen seçimler

15 kurum kartı, 19 kaynak başlığı, 340 unvan veya rehber yolu, 9.067 düğüm. Bunlar 340 tam deneme anlamına gelmez. 15 PGM profili tam denemeye açık. Mevcut soru bankasına yazılmadı.

Kurum seçimi tek tıklamayla ilgili adıma geçer. Adalet altında PGM, icra, CTE ve hukuk sınavları, Millî Eğitim altında personel ve MTSK yer alır. Arama girişte tüm katalogda, devamında seçilen dalda yapılır. Üst adımlar ve Geri düğmesi tercih kaydetmeden çalışır. Yalnız son onay gerçek profil kimliğini kaydeder. Kurum grupları kullanıcı kayıtlarına yazılmaz.

## Sınav ve içerik ayrımı

- [ÖSYM takvimi](https://www.osym.gov.tr/Sayfa/SinavTakvimi/tr-TR) HMGS için 25 Nisan ve 26 Eylül 2027, İYÖS için 26 Eylül 2027. Konuların dayanağı [2026 kılavuzu](https://dokuman.osym.gov.tr/web/2026/8/2026-hmgs-yos-basvuru-kilavuzu-cgu7rr-10132141.pdf). Kılavuz ve tarih ayrı kaynaklar. HMGS 20 alan, İYÖS 20 alan. İlk oturum geçince ikinci tarih gelir. Saati bilinmeyen sınav için varsayımsal saat eklenmez.
- SGK 23 Ocak, TKGM 6 Şubat, DSİ 27 Mart 2027. Tarihi dolmuş ilan kişisel hedefi ezmez. İlanlı unvandan ilansız unvana geçince eski sayaç aktarılmaz.
- DSİ [Ek 2](https://cdniys.tarimorman.gov.tr/api/File/GetGaleriFile/425/DosyaGaleri/10511/ek2_ortak_sinav_konu_basliklari_ve_soru_dagilimi.pdf) ve [Ek 3](https://cdniys.tarimorman.gov.tr/api/File/GetGaleriFile/425/DosyaGaleri/10511/ek3_ogrenim_duzeyine_gore_sinav_konu_basliklari_ve_soru_dagilimi.pdf) karşılaştırıldı. 36 yolda öğrenim seviyesine göre 29, 28 veya 25 başlık, 20 ortak ve 30 alan sorusu. İki kaynak SHA-256 özeti sırasıyla `fb1d832385bfea7a214981bf633e625604c5fd79e2dc352ce4922dc954fc55ef` ve `08a23f0d6fb496eb3e7e7a66c0201f42b148bb76192e53197d01ae6c43b183c1`.
- İçişleri Ek 5 ve Ek 6 istekleri HTTP 500 verdi. Kapsamın tümü doğrulanamadı. Uzlaştırma 7 başlıkta CMK 253–255 ile sınırlı eşleşir. Arabuluculuk 13, MTSK 4 başlıkta yalnız konu önizlemesi sunar. Onaysız adaylarla deneme açılmaz.

## Yerel kabul

- Takvimden önceki tam derleme 43.480 sayfa. 18.154 soru ve 160 profil arasında 450.977 bağlantı kontrol edildi. Eksik sayfa, yanlış sayı, yanlış liste veya eksik kapsamla açılmış deneme yok. Son tarih ve sihirbaz değişiklikleri ayrıca GYS bileşeni ve gerçek veri uçlarıyla derlendi.
- Edge 1366 px ve WebKit 375 px, her birinde 340 yol ve 15 yerel logo. 68 kontrol kaydı. Arama, klavye, geri dönüş, seçimi değiştirme, konu kapsamı, aynı tarayıcıda yeniden açma ve ilan geçişi sınandı. Fiziksel telefon kullanılmadı. Ayrı test sunucusunda sayaç API'si kurulu olmadığı için sayaç 404 verdi.
- 4 takvim testi ve 7 derlenmiş sayfa testi geçti. Tek kaydırma alanı ayrıca 390 ve 785 pikselde sınandı. Geliştirme sunucusu bellek sınırına ulaştığı için son kontroller statik çıktı üzerinde tekrarlandı.
- Geri alma için bu dalın seçim ve kapsam değişikliklerini geri alın. Gerçek kimlikler ve eski yerel depolama anahtarları korunduğundan veri taşıma gerekmez. Canlı yayın ve bağımsız kabul ayrı adımlardır.

## Kurum logoları

e-Devlet kurum sayfalarının kullandığı 64 piksel WebP dosyaları 21 Aralık 2026 tarihinde alındı. Toplam 28.078 bayt. Dosyalar değiştirilmeden yerel paketlenir. Kurumları tanımayı kolaylaştırır. Uygulama bağımsızdır.

- [adalet-bakanligi](https://www.turkiye.gov.tr/adalet-bakanligi) · `adalet.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/1.1.8.0.webp)
- [milli-egitim-bakanligi](https://www.turkiye.gov.tr/milli-egitim-bakanligi) · `meb.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/21.1.8.0.webp)
- [sosyal-guvenlik-kurumu](https://www.turkiye.gov.tr/sosyal-guvenlik-kurumu) · `sgk.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/254.1.8.0.webp)
- [tapu-ve-kadastro-genel-mudurlugu](https://www.turkiye.gov.tr/tapu-ve-kadastro-genel-mudurlugu) · `tkgm.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/262.1.8.0.webp)
- [icisleri-bakanligi](https://www.turkiye.gov.tr/icisleri-bakanligi) · `icisleri.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/145.1.8.0.webp)
- [saglik-bakanligi](https://www.turkiye.gov.tr/saglik-bakanligi) · `saglik.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/29.1.8.0.webp)
- [devlet-su-isleri-genel-mudurlugu](https://www.turkiye.gov.tr/devlet-su-isleri-genel-mudurlugu) · `dsi.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/116.1.8.0.webp)
- [genclik-ve-spor-bakanligi](https://www.turkiye.gov.tr/genclik-ve-spor-bakanligi) · `gsb.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/401.1.8.0.webp)
- [gazi-universitesi](https://www.turkiye.gov.tr/gazi-universitesi) · `gazi.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/1243.1.8.0.webp)
- [bursa-uludag-universitesi](https://www.turkiye.gov.tr/bursa-uludag-universitesi) · `uludag.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/1408.1.8.0.webp)
- [gelir-idaresi-baskanligi](https://www.turkiye.gov.tr/gelir-idaresi-baskanligi) · `gib.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/14.1.8.0.webp)
- [milli-piyango-idaresi-genel-mudurlugu](https://www.turkiye.gov.tr/milli-piyango-idaresi-genel-mudurlugu) · `mpi.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/23.1.8.0.webp)
- [hazine-ve-maliye-bakanligi](https://www.turkiye.gov.tr/hazine-ve-maliye-bakanligi) · `hmb.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/32.1.8.0.webp)
- [ticaret-bakanligi](https://www.turkiye.gov.tr/ticaret-bakanligi) · `ticaret.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/15.1.8.0.webp)
- [afet-ve-acil-durum-yonetimi-baskanligi](https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-baskanligi) · `afad.webp` · [dosya](https://cdn.e-devlet.gov.tr/themes/ankara/images/logos/64webp/253.1.8.0.webp)
