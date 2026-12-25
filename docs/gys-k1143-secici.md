# K-1143 · GYS sınav seçimi ve konu kapsamı

> **Güncel kurallar: [GYS-KURALLAR.md](GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

21 Aralık 2026 · Yerel kabul · Ana dal tabanı `45e3aa58`

## Seçici

19 üst başlık altında 179 sınav, unvan veya rehber yolu var. Bunların 156’sında soru sayısı tanımlı. 23'ü sayı belirtilmeyen çalışma rehberi. Sayılar ayrı resmî kurum, benzersiz unvan veya onaylı deneme sayısı olarak yorumlanmamalı.

| Seçenek | Konu | Bankadaki eşleşme | Yerel kullanım |
| --- | ---: | ---: | --- |
| HMGS | 20 | 7.600 | Konu çalışması |
| İYÖS | 20 | 6.670 | Konu çalışması |
| Uzlaştırmacı | 7 | 25 | CMK 253–255 ile sınırlı çalışma |
| Arabuluculuk | 13 | 0 | 2022 kapsam önizlemesi |
| MTS / MTSK | 4 | 0 | 2026 kapsam önizlemesi |

Kapsam ağacı SHA-256 `d671f8bf747c9fea259c3dae9c177c7c4f1205ae1acea8b07ae5b6769acc9988`. Aynı soru farklı profillerde bulunabilir. Çalışma sayıları bağımsız mevzuat denetimi anlamına gelmez. İlk canlı görüntüdeki 2.202 Arabuluculuk eşleşmesi kullanılmadı. Henüz bağımsız kabulü olmayan MTSK adayları bankaya eklenmedi.

## Kaynak ve kapsam

- [ÖSYM 2026](https://dokuman.osym.gov.tr/web/2026/8/2026-hmgs-yos-basvuru-kilavuzu-cgu7rr-10132141.pdf#page=4), [Arabuluculuk 2022](https://dokuman.osym.gov.tr/pdfdokuman/2022/ARABULUCULUK/kilavuz19102022.pdf), [Uzlaştırmacı 2021](https://alternatifcozumler.adalet.gov.tr/Resimler/SayfaDokuman/275202116275905%20%C5%9EUBAT%202021%20TAR%C4%B0HL%C4%B0%20DUYURU%20PDF.pdf), [MEB MTSK](https://odsgm.meb.gov.tr/www/motorlu-tasit-surucu-kursiyerleri-e-sinav-basvuru-ve-uygulama-kilavuzu-2026/icerik/1531). MTS, önceki ehliyet çalışmasına göre MTSK olarak yorumlandı. Tarihli kapsamlar yeni sınav ilanı sayılmaz.
- [SGK Ek-4](https://karaman.sgk.gov.tr/Download/DownloadFile?d=ea282857-f3e8-4060-9df6-a157e4249e13&f=c9c38fd5-8eaf-42c1-be4f-39eb8854f50e.pdf#page=8) şef 20, memur 11 başlık. Her biri 30 genel ve 70 kurum sorusu.
- [TKGM ilanı](https://tkgm.gov.tr/duyurular/tapu-ve-kadastro-genel-mudurlugu-gorevde-yukselme-ve-unvan-degisikligi-sinav-ilani) doğrudan okundu. Bulut eklerine erişim kurulamadığı için [Ek-1 kopyası](https://www.tapumevzuati.com.tr/gys-uds-2027/belgeler/ek1-sinav-gruplari-kadro-dagilimi.pdf) ve [Ek-3 kopyası](https://www.tapumevzuati.com.tr/gys-uds-2027/belgeler/ek3-sinav-konulari.pdf) kullanıldı. Arşiv Memuru 19, Tekniker merkez ve taşra 27’şer başlık. Orijinal dosya eşitliği açık.
- [Bursa Uludağ Üniversitesi](https://uludag.edu.tr/dosyalar/personel/ilanlar/2026/Idari/GYUDS_2026/gyuds_2026_kilavuz.pdf) dört GYS cetveli 50’şer soru. 18 meslek/öğrenim satırına ilişkin ÜDS bilgisi görev alanıyla sınırlı.
- [CTE](https://cte.adalet.gov.tr/Home/SayfaDetay/gorevde-yukselme-ve-unvan-degisikligi-sinav-ilani07082025062033) 20, [GSB](https://pgm.gsb.gov.tr/HaberDetaylari/4/295991/2026-yili-gorevde-yukselme-ve-unvan-degisikligi-sinavi-duyurusu.aspx) 21, [Gazi Üniversitesi](https://personel.gazi.edu.tr/view/announcement/324326) 47 unvan veya alan yolu.
- [İçişleri](https://www.icisleri.gov.tr/personel/icisleri-bakanligi-bakanlik-merkez-ve-tasra-teskilati-personeli-gorevde-yukselme-ve-unvan-degisikligi-sinav-duyurusu) 9 GYS ve 11 ÜDS unvanı. Ortak konular geçici çalışma listesi. Unvan bazında Ek-5 ve Ek-6 kontrolü kaldı. Sağlık, DSİ, MEB ve MPİ dahil bazı kurumlar hâlâ grup düzeyinde.

## Kabul ve sonraki işlem

- `node scripts/gys-k1143-secici.mjs` ile kimlik, başlık ve kota kontrolü. Derlenmiş ağacı da sınamak için ilk parametre olarak üretilen `veri/gys-agac.json` dosyasını verin.
- Gerçek GysSayfa ve veri uçlarıyla yerel Astro derlemesi. Edge 1366 ve WebKit 375 pikselde 179’ar yol, her birinde 13 ayrıntı kontrolü, HMGS araması, seçim kalıcılığı ve PGM’ye dönüş geçti. Yalıtılmış ortamda platform sayacı servisi bulunmadığından 404 döndü. Veri uçlarında hata yok. Fiziksel telefon testi yapılmadı.
- Soru sayısı dolsa bile yeni profiller bağımsız kabul gelinceye kadar çalışma modunda. Üç TKGM profilinin ortak sorularla hatalı tam denemeye dönüşmesi engellendi. Yerel tam plan sayısı 15, tamamı PGM. 12 PGM ÜDS profilinde 80 dakika ve Tekniker Makine düzeltmesi korundu.
- Bu kapsamın yayın ve bağımsız kabul kaydı ayrıdır. K-963 adaylarında Dot'un kaynak ve çeldirici notları giderilmeli. Soru üretimi, onay ve yayın işlemi yapılmadı.
