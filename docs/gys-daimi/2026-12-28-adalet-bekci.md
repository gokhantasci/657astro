# Adalet · İcra ve ÜDS · 28.12.2026

İcra GYS ve seçme sınavlarının beşer soruluk Türk Kültür ve Medeniyetleri ünitelerine ortak:turk-kultur bağlandı. Altı aday henüz pasif olduğu için bu değişiklik deneme kotasını doldurmuyor. Ayrı İcra pilot kayıtları değişmedi. uds:matematik iki İcra profiline, elektrik-elektronik, inşaat ve makine mühendis ve teknikerlerine, ayrıca bilgisayar teknikerine bağlı.

## Arşivden özgünleştirilen adaylar

KS kamusinav_sorular.txt, ST sorular.txt kaynağını gösterir. 21 kimlikten yalnız kazanım alındı. Aynı kazanıma ait kimlikler birleştirildi. MEB OGM Materyal sayfa bağlantıları her soruda yer alıyor. 18 aday farklı sağlayıcının kör çözümünü ve puanını bekliyor.

| Kimlik | Arşiv | Konu |
|---|---|---|
| akt-adalet-kultur-001 | KS:18787, KS:18887 | Türkiye Selçuklularında taşra yönetimi |
| akt-adalet-kultur-002 | KS:18793 | Türklerde devlet teşkilatı, Tablo 1.4 |
| akt-adalet-kultur-003 | KS:2773 | Türklerde ekonomi ve Ahilik |
| akt-adalet-kultur-004 | KS:18914 | İslam medeniyetinde süsleme sanatları |
| akt-adalet-kultur-005 | KS:18792 | Kutadgu Bilig’de kavramlar ve kişiler |
| akt-adalet-kultur-006 | KS:18794 | Türkiye Selçuklularında ikta sistemi |
| akt-adalet-mat-001 | KS:52664 | Kesişimdeki eleman sayısı |
| akt-adalet-mat-002 | KS:52665 | Bir kümenin tümleyeni |
| akt-adalet-mat-003 | KS:29739, KS:30674 | Çarpma yoluyla sayma |
| akt-adalet-mat-004 | ST:110008 | Farklı görevler için sıralı seçim |
| akt-adalet-mat-005 | ST:69608, ST:69917 | Yarı açık aralıkta tam sayı sayma |
| akt-adalet-mat-006 | ST:69668 | İki doğrusal sınırın ortak çözümü |
| akt-adalet-mat-007 | ST:69531 | Mutlak değerde iki çözüm |
| akt-adalet-mat-008 | ST:69537 | 5 ve 9 ile birlikte bölünebilme |
| akt-adalet-mat-009 | ST:69598 | 12 ile bölünebilme |
| akt-adalet-mat-010 | ST:69461 | Basamakların yer değiştirmesi |
| akt-adalet-mat-011 | KS:20674 | Ters yazılan sayıların toplamı |
| akt-adalet-mat-012 | ST:69548 | Bölme işleminde kalan |

## CMK kör çözüm ve inceleme

Üreten openrouter/prime-intellect/intellect-4:free, inceleyen Codex. Anahtarsız çözüm beşinde de anahtarla uyuştu. [5271 sayılı Ceza Muhakemesi Kanunu](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5271.pdf) üzerinden tam maddeler kontrol edildi. Sütunlar doğruluk, kök, seçenek ve açıklama sırasındadır. Beş kayıt da eşik altında ve pasif.

| Kimlik | Dayanak ve kör yanıt | Puan | Gerekçe ve sonraki düzeltme |
|---|---|---|---|
| akt-5271-cmk-0001 | 160/2 · Maddî gerçeğin araştırılması | 34 + 19 + 17 + 11 = 81 | İlke anlaşılır ancak ülkesellik ve aleniyet kolay eleniyor. Savcının lehe delili koruma görevini kısa olayla ölç. |
| akt-5271-cmk-0002 | 2/1-e · Soruşturma | 35 + 16 + 15 + 11 = 77 | Kök “göre” sözcüğünü tekrarlıyor. Sorgu ve itiraz evre değil. İddianamenin düzenlenmesi ile kabulü arasındaki farkı ölç. |
| akt-5271-cmk-0003 | 35/2 · Koruma tedbirleri hariç hazır bulunamayan ilgiliye tebliğ | 35 + 20 + 13 + 11 = 79 | Dahil ve hariç seçenekleri birbirini ele veriyor. Farklı karar ve muhatapları olan kısa olaylar kullan. |
| akt-5271-cmk-0004 | 38/A-8 · Hâkim, Cumhuriyet savcısı veya görevlendirilen yetkili kişi | 35 + 17 + 11 + 11 = 74 | Uzun ortak başlangıç her şıkta yineleniyor. Görevlendirilebilen unvanlar belirsizlik yaratıyor. Yetkinin kaynağını ve mühür koşulunu ayır. |
| akt-5271-cmk-0005 | 34/1 · Karşı oyu dışlayan ifade yanlış | 35 + 13 + 10 + 10 = 68 | Olumsuz kökte hangi niteliğin arandığı eksik. 230. maddeye ilişkin iki eş anlamlı seçenek var. Karar örneği üzerinden yeniden kur. |

## Kontroller ve sınırlar

- 12 matematik sonucu yeniden hesaplandı. 180 matematik ve 26 kültür şık kümesinde seçenekler benzersiz. Biçim denetimi, bağımsız içerik onayı sağlamaz.
- Yerel motor bu ağaçta yok. Paket kural komutu modül bulamadı. Mevcut ortak kurallar.mjs salt okunur çağrıldığında 23 kayıtta hata yok, CMK 0004 için K15 bilgi notu var.
- Paket ve durum doğrulaması, 6 bağımsız test dosyası ve 86 Node testi geçti. Etkin 18.245 soru değişmedi. Kapsam denetimi 845 ihlal bildiriyor. Genel doğrulamada ağaç ve kart sorunları sürüyor.
- Merkezi API bağlantısı kurulamadı. Panel aracının onay gereksinimi nedeniyle açık bulgular, yorumlar ve Dot raporu doğrulanamadı. Yerel P0 listesindeki iki çocuk koruma kaydında bildirilen seçenek kusurları mevcut sürümde görünmüyor.
- Sırada bağımsız denetim, beş CMK maddesinde aynı kazanımı ölçen mevcut sorularla karşılaştırma ve kalan sınavların ilan bazında kapsam incelemesi var. Yayın yapılmadı.
