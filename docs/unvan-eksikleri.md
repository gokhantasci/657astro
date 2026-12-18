# Memurlar.net unvan kıyası ve eksik unvanlar (K-975)

Gözlem: 18.12.2026. Memurlar.net maaş robotunun kadrolu unvan listesi (240 unvan) bizim hesap motorundaki unvanlarla birebir kıyaslandı. Liste `src/data/memurlar-unvan-listesi.json` içindedir ve `scripts/maas-robot-izleme.mjs --aylik` her ay yeniler. Memurlar.net yalnız kıyas ve sağlama kaynağıdır.

## Bulgu

- Eski aylık kıyas yalnız Ozkansoft'a bakıyordu. Gevşek kelime eşleşmesi yüzünden ("Hakim" kelimesi "Hakim Adayı" ile eşleşiyordu) "eksik 0" raporluyordu. Ters yönlü eşleşme kaldırıldı, memurlar.net listesi aylık kıyasa eklendi.
- 240 unvandan 36'sı motorda yoktu. İkisi yalnız ad farkıydı (Baş Komiser, Polis/Başpolis): `esAdlar` ile eşlendi.
- Bunlardan 30 unvan eklendi, 4 unvan gerekçeyle bekliyor. Eklenen her unvan yıllık en düşük ve en yüksek maaş yayınına, arşive ve site haritasına kendiliğinden girer.
- Emekli: 308 eski unvanın hepsinde emekli örneği zaten vardı. Eklenen 657 tabanlı unvanlar emekli sayfasını kendiliğinden alır. Ücret/tazminat göstergeli ve kıstas rejimlerinde 5434 emekli aylığı matrahı doğrulanmadığından emekli örneği üretilmez. Sayfa bunu boş örnekle gösterir, tahmin üretilmez.

## Nasıl eklendi

1. `scripts/kaynak/memurlar-ayri-cek.py` eksik unvanların bütün koşullarını 1, 9 ve 13. derecelerde çeker. Kaynak koşul adını Windows-1254 ile bekler. UTF-8 gönderilen koşulda sessizce varsayılan koşulu hesaplıyordu; eski önbellekte sekiz hâkim koşulunun aynı sonucu vermesinin nedeni buydu.
2. `scripts/kaynak/memurlar-ayri-kalem-uret.py` her bordroyu motor alanlarına eşler: makam, görev, temsil, fazla mesai, tayin, denetim, üniversite kalemleri. Ücret göstergesi, tazminat göstergesi, taban aylık ilave ödemesi, sözleşme ücreti ve AFAD ilave ücreti `ekKalemler` olarak girer. Emekli keseneği ve GSS matrahı, kaynak bordrodaki iki primden çözülür (`tazminatPrimGostergesi` ya da `primGosterge` + `primTaban`).
3. Her kalem, toplam gelir, iki prim ve gelir vergisi matrahı kaynakla kuruşu kuruşuna tutmadıkça koşul yayımlanmaz. `tests/memurlar-ayri.spec.ts` 75 bordroyu yeniden hesaplayıp karşılaştırır.
4. Vergi ayrımı kaynağın "Gelir Vergisi Matrahı" satırıyla sağlandı. Ücret göstergesi, taban aylık ilave ödemesi, sözleşme ücreti ve ilave ücretler vergiye tabidir. Tazminat göstergesi, 657 tazminatları gibi yalnız damga vergisine tabidir.

## Kanundan kurulan unvan

| Unvan | Dayanak |
|---|---|
| Hâkim ve Savcı Yardımcısı (eski adıyla hâkim adayı) | 2802 m.106/3: kıstas aylığın %25'i ek ödeme. m.106/5: 375 sayılı KHK ödemeleri yapılmaz, taban aylığı sürer. m.106/7: ek ödeme damga dışında vergi ve kesintiye tabi değildir. Kıstas göstergesi `src/data/ayri-rejim.json` içindedir (2025: 128.200, 2026: 129.625). Yeni yıl girilmeden hesaplanmaz. |

Bilinçli fark: Memurlar.net hâkim yardımcısının ek ödemesini gelir vergisine ve emekli keseneği matrahına katıyor. Biz 2802 m.106/7'ye uyuyoruz. Brüt tutarlar aynıdır, kesintiler farklıdır.

## Eklenen unvanlar (Memurlar.net bordrosuyla sağlanmış)

| Unvan | Koşul sayısı | Ödeme yapısı |
|---|---|---|
| Arama Kurtarma Teknisyeni | 4 | 657 + ayrı kalem |
| Başkanlık Müşaviri | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Cumhurbaşkanlığı Birim Başkanları | 6 | 657 + makam/temsil |
| Daire Başkanı Kit Müşavir | 1 | 657 + makam/temsil |
| Denetmen | 2 | 657 + denetim |
| Denetmen Yardımcısı | 2 | 657 + denetim |
| Denetçi-Başdenetçi | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Destek Hizmetleri Daire Başkanı | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Diş Protez Teknisyeni | 8 | Standart 657 |
| Emniyet Müdürü | 2 | 657 + fazla mesai/tayin |
| Genel Müdür Bakan Müşaviri | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Genel Sekreter | 2 | 657 + makam/temsil |
| Kit Müşaviri | 1 | Standart 657 |
| Kontrolör-Başkontrolör | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Kısım Amiri | 1 | Standart 657 |
| Müftü | 4 | Ücret ve tazminat göstergesi (aylık yok) |
| Mülkiye Müfettişi | 2 | 657 + makam/temsil |
| Müşavir | 3 | Ücret ve tazminat göstergesi (aylık yok) |
| Sosyal Güvenlik Kurumu Başkan Yardımcısı | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Sosyal Güvenlik Kurumu Başkanı | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Strateji Geliştirme Başkanı | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| TBMM Genel Sekreteri | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Tapu Kadastro Denetmen Yardımcısı | 1 | 657 + denetim |
| Tapu Kadastro Denetmeni | 1 | 657 + denetim |
| Teknik Öğretmen (THS) | 1 | Standart 657 |
| Uzman Yardımcısı (Kariyer) | 3 | Ücret ve tazminat göstergesi (aylık yok) |
| Vali | 1 | Ücret ve tazminat göstergesi (aylık yok) |
| Vali Yardımcısı | 4 | 657 + makam/temsil |
| Öğretim Görevlisi | 1 | 657 + üniversite |

## Bekleyen unvanlar

| Unvan | Gerekçe |
|---|---|
| Başbakanlık Müsteşarı | Başbakanlık 703 sayılı KHK ile 2018’de kaldırıldı; kadro bulunmadığından güncel maaş yayımlanmaz. |
| Hakim | Hâkim aylığı 2802 m.103 ile kıstas aylığın sınıf ve derece oranıdır (%41–%100); yargı ödeneği %10 ve ek tazminat (22.500–40.000 gösterge) m.106 ile damga vergisi dışında vergi ve kesintiye tabi değildir. Kıstas aylığın vergiye ve emekli keseneğine tabi kısmı resmî bordro örneği olmadan belirlenemiyor; Memurlar.net hesabı da m.106 ek tazminat göstergeleriyle çelişiyor (1. sınıfa ayrılmış hâkime 26.000 yerine 30.000). Net maaş yayımlanmaz. |
| Müsteşar | Bakanlık müsteşarlığı 703 sayılı KHK ile 2018’de kaldırıldı (yerine bakan yardımcılığı geldi); kaynak bordrodaki koşullar müfettiş kadrolarını karıştırıyor. Güncel maaş yayımlanmaz. |
| Müsteşar Yardımcısı | Bakanlık müsteşar yardımcılığı 703 sayılı KHK ile 2018’de kaldırıldı; kaynakta bordro da yok. |

## Sonraki adımlar

- Hâkim: 2802 m.103 oranları (%41–%100), yargı ödeneği (%10) ve ek tazminat (22.500–40.000 gösterge) kanundan kurulabilir. Ancak kıstas aylığın vergiye ve emekli keseneğine tabi kısmı için resmî bir hâkim bordrosu örneği gerekir.
- Asker emeklisi: `asker-emekli.json` yalnız subay rütbelerini içerir. Astsubay ve uzman erbaş emekli aylığı için 926 sayılı Kanun ek gösterge cetveli ve bir sağlama kaynağı gerekir.
- Ücret/tazminat göstergeli unvanların emekli aylığı için 5434 matrahı (emekliliğe esas gösterge ve ek gösterge) doğrulanmalıdır.
