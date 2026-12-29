import { adimDersleri } from '../lib/onparmak-adim-dersleri';
import { sahneOlustur } from '../lib/onparmak-sahne';
import { metinAlaniAyarla } from '../lib/onparmak-metin-alani';
import { sinavDersleri } from '../lib/onparmak-sinav-dersleri';
import { aracKullanildi } from './hesaplama-sayaci';
import { GECMIS_KAYIT_SINIRI } from '../lib/onparmak-gecmis-yedek';
import { platformSayacYenile } from './platform-sayac';
import { gunlukTusSay } from '../lib/onparmak-gunluk';
import { elRehberi } from './on-parmak-eller';
import { tercihKaydet, tercihOku, zayifTuslarV2Kaydet } from '../lib/onparmak-depo';
import { hataliCalismaKaydet } from '../lib/klavye-hatali-kelimeler';
import { kronometreSesiCal, sesProfiliOku, tusVurusSesiCal, yeniYaziSesi } from '../lib/onparmak-ses';
import { telemetriVuruslariKaydet } from '../lib/onparmak-telemetri';
import type { TusVurusu } from '../lib/klavye-analiz';
import { HEDEF_EGZERSIZLER } from '../lib/klavye-calisma-modlari';
import { DOGRULUK_HEDEFI, TEMIZ_TUR_HEDEFI, DERS_MIN_SURE_MS, dersAsamasi, dersTuru, duzeneUyarla, ileriDersler, type Ders, type KlavyeDuzeni } from '../lib/onparmak-ders-akisi';

const F_DERSLER: Ders[] = [
  {
    id: 'f-1', duzen: 'f', baslik: 'Ders 1: Temel Sıra Tuşları',
    aciklama: 'TS 2117 F klavye temel sırası: u, i, e, a, ü, t, k, m, l, y, ş.',
    tuslar: 'u i e a ü t k m l y ş',
    seviyeler: [
      { ad: 'Seviye 1: İşaret Parmakları (a, k, ü, t)', metin: 'ak ka at ta aka kata taka ata kaka tat kat tak akat katak takat ütü kütük akü ataka taka kata' },
      { ad: 'Seviye 2: Orta & Yüzük (e, m, i, l)', metin: 'em me ek ke il li el le emek etek kale kalem kilim kule liman malik millet teklif temlik ilmek' },
      { ad: 'Seviye 3: Serçe & Tam Sıra (u, y, ş)', metin: 'ul lu uy yu uş şu yaka yele yemek yetim yetki yulaf yumak şaka şale şema şule şükür uyku uşak' },
    ],
  },
  {
    id: 'f-2', duzen: 'f', baslik: 'Ders 2: Üst Sıra Tuşları',
    aciklama: 'Sol el (f, g, ğ, ı, o) ve sağ el (d, r, n, h, p) üst sıra uzanımları.',
    tuslar: 'f g ğ ı o d r n h p',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Üst Sıra (f, g, ğ, ı, o)', metin: 'fg gf go og fo of ığ ğı foya gala gıda ığdır ışık ılık odak ofis okul olgu olay olgun onay oyun' },
      { ad: 'Seviye 2: Sağ El Üst Sıra (d, r, n, h, p)', metin: 'dr rd dn nd dh hd dp pd dava delil duruşma hakim harç hukuk hüküm karar kanun noter rapor resmi' },
      { ad: 'Seviye 3: Tüm Üst Sıra Birleşimi', metin: 'fidan gafil gönül gözlem kılavuz ortak oyuk duruşma dilekçe mahkeme memur parlamento personel tanık' },
    ],
  },
  {
    id: 'f-3', duzen: 'f', baslik: 'Ders 3: Alt Sıra Tuşları',
    aciklama: 'Sol el (j, ö, v, c, ç) ve sağ el (z, s, b) alt sıra çalışması.',
    tuslar: 'j ö v c ç z s b',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Alt Sıra (j, ö, v, c, ç)', metin: 'jö öj vc cv vç çv jale jüri ödev ödül öğle önlem örnek özet özür vade vakıf vekil vergi cevap ceza' },
      { ad: 'Seviye 2: Sağ El Alt Sıra (z, s, b)', metin: 'zs sz zb bz sb bs zabıt zaman zarf cezaevi savcı savunma senet sicil sistem sözleşme suç belge büro' },
      { ad: 'Seviye 3: Tüm Alt Sıra Birleşimi', metin: 'vicdan cadde cihaz cuma cümle çaba çağrı çalışma çevre çizelge çözüm bakanlık başvuru bilirkişi bordro' },
    ],
  },
  {
    id: 'f-4', duzen: 'f', baslik: 'Ders 4: Temel Sıra ve Diğerleri',
    aciklama: 'Temel sıradan üst ve alt sıraya hızlı gidiş-dönüş kas hafızası.',
    tuslar: 'Temel + Üst + Alt',
    seviyeler: [
      { ad: 'Seviye 1: Temel + Üst Sıra Geçişi', metin: 'adalet akıl anlam arama aralık karar kanun katip makale makam memur noter onay oran rapor temel yetki' },
      { ad: 'Seviye 2: Temel + Alt Sıra Geçişi', metin: 'belge bütçe cevap ceza çaba çözüm ödev ödül örnek savcı senet sicil sözleşme vekil vergi zabıt zaman' },
      { ad: 'Seviye 3: Üç Sıra Tam Geçiş', metin: 'mahkeme kaleminde görevli zabıt katibi duruşma tutanaklarını düzenli ve hatasız biçimde sisteme kaydeder' },
    ],
  },
  {
    id: 'f-5', duzen: 'f', baslik: 'Ders 5: Diğer Tuşlar (q, w, x ve Özel)',
    aciklama: 'Sağ serçe uzanımındaki q, w, x ve nadir kullanılan harf geçişleri.',
    tuslar: 'q w x j ğ ş',
    seviyeler: [
      { ad: 'Seviye 1: Nadir Harf Egzersizi (j, ğ, ş)', metin: 'jale jandarma jelatin jest jüri ağaç ağustos ağırlık bağımsızlık çağdaş şeffaflık şikâyet şüpheli' },
      { ad: 'Seviye 2: q, w, x ve Uluslararası Terimler', metin: 'qr kod web wiki xml xss sql query widget proxy workflow quick text web sitesi xml belgesi qr tarama' },
      { ad: 'Seviye 3: Karma Uzanım Kontrolü', metin: 'jüri değerlendirme tutanağı ağaçlandırma projesi şeffaflık ilkesi web erişimi ve xml veri aktarımı' },
    ],
  },
  {
    id: 'f-6', duzen: 'f', baslik: 'Ders 6: Temel Sıra Kolay Kelimeler',
    aciklama: 'Yalnızca temel sıra harfleriyle kurulan akıcı Türkçe kelimeler.',
    tuslar: 'u i e a ü t k m l y ş',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Kelimeler', metin: 'ak al at el em et il it kat kel kil kul kut mal mat mil şal tak tam tek tel tüm yat yel yem yet' },
      { ad: 'Seviye 2: Orta Uzunlukta Kelimeler', metin: 'akıl alem amel ekmek elma emek emlak ilke ilmek kale kalem kemal kilim kule kulak kumlu leylek liman' },
      { ad: 'Seviye 3: Akıcı Cümle Ritmi', metin: 'kemal kalem ile makale yazmalı ali kilim ve yelek almalı millet emek ile yükselir yetki ve ilke temeldir' },
    ],
  },
  {
    id: 'f-7', duzen: 'f', baslik: 'Ders 7: Üst Sıra Kolay Kelimeler',
    aciklama: 'Üst sıra yoğunluklu günlük ve resmî Türkçe kelimeler.',
    tuslar: 'f g ğ ı o d r n h p',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Üst Sıra Kelimeleri', metin: 'dar fon gar han hap hız nar nur oda ofis oran pay pınar raf rıhtım rol ruh ton tur for gor hor' },
      { ad: 'Seviye 2: Resmî Kelimeler', metin: 'dava delil dilekçe duruşma ferman gıda gönül hakim harç hukuk hüküm karar kanun noter rapor resmi tanık' },
      { ad: 'Seviye 3: Üst Sıra Akıcılık', metin: 'hakim duruşma günü gelen raporları okuyup hukuka uygun nihai kararını açık duruşmada taraflara bildirdi' },
    ],
  },
  {
    id: 'f-8', duzen: 'f', baslik: 'Ders 8: Alt Sıra Kolay Kelimeler',
    aciklama: 'Alt sıra harfleriyle ritim ve parmak esnekliği.',
    tuslar: 'j ö v c ç z s b',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Alt Sıra Kelimeleri', metin: 'baz bez buz cam can caz cep çam çay çöp göz köz söz saz ses sis var vaz zam zar zevk zor' },
      { ad: 'Seviye 2: Hukuk ve Büro Kelimeleri', metin: 'başvuru belge bilirkişi bordro büro bütçe cevap ceza çaba çağrı çalışma çevre çözüm ödev ödül savcı senet' },
      { ad: 'Seviye 3: Alt Sıra Akıcılık', metin: 'savcı başvuru belgesini inceleyerek bilirkişi cevabını ve çözüm önerisini özetleyip ceza dosyasına ekledi' },
    ],
  },
  {
    id: 'f-9', duzen: 'f', baslik: 'Ders 9: Başlangıç Son Tekrar',
    aciklama: 'İlk 8 dersin tüm harflerini pekiştiren dengeli tekrar aşaması.',
    tuslar: 'Tüm Küçük Harfler',
    seviyeler: [
      { ad: 'Seviye 1: Dengeli Kelime Havuzu', metin: 'adalet bakanlık belge bilgi bütçe cevap ceza çalışma dava delil dilekçe dosya duruşma görev hakim hukuk' },
      { ad: 'Seviye 2: Uzun Kelimeler', metin: 'değerlendirme görevlendirme kesinleştirme sınıflandırma sorumluluk sürdürülebilirlik yetkilendirme yükümlülük' },
      { ad: 'Seviye 3: Akıcı Paragraf', metin: 'düzenli ve doğru teknikle yapılan on parmak çalışması hem yazım hızını artırır hem de parmak yorgunluğunu azaltır' },
    ],
  },
  {
    id: 'f-10', duzen: 'f', baslik: 'Ders 10: Harf Havuzu (A – N)',
    aciklama: 'A harfinden N harfine kadar alfabetik odaklanma çalışması.',
    tuslar: 'a b c ç d e f g ğ h ı i j k l m n',
    seviyeler: [
      { ad: 'Seviye 1: A – F Harfleri', metin: 'adalet atama başvuru belge bilirkişi celse ceza çaba çalışma dava delil dilekçe emek evrak feragat fıkra' },
      { ad: 'Seviye 2: G – J Harfleri', metin: 'gerekçe görevlendirme güven hakim harç hukuk hüküm ıslah ığdır icra iddianame iflas ilam infaz istinaf jüri' },
      { ad: 'Seviye 3: K – N Harfleri', metin: 'kadro kanun karar katip kesinleşme keşif kıdem liyakat mahkeme memur mübaşir müzekkere nafaka nakil noter' },
    ],
  },
  {
    id: 'f-11', duzen: 'f', baslik: 'Ders 11: Harf Havuzu (O – Z)',
    aciklama: 'O harfinden Z harfine kadar alfabetik odaklanma çalışması.',
    tuslar: 'o ö p r s ş t u ü v y z',
    seviyeler: [
      { ad: 'Seviye 1: O – Ş Harfleri', metin: 'onay oran ödenek ödeme emri ön inceleme personel rapor resmi savcı savunma senet sicil sulh şikâyet şüpheli' },
      { ad: 'Seviye 2: T – Ü Harfleri', metin: 'tahkikat tanık tapu tazminat tebligat tedbir temyiz tensip tutanak uyap uzlaştırma ücret ünvan üst sınır' },
      { ad: 'Seviye 3: V – Z Harfleri', metin: 'vade vekâletname vekil vergi yargı yargıtay yasal faiz yetki yıllık izin zabıt katibi zamanaşımı zorunlu' },
    ],
  },
  {
    id: 'f-12', duzen: 'f', baslik: 'Ders 12: Büyük Harf Vuruşları: İlk Adım',
    aciklama: 'Karşı el Shift tuşuyla tekil büyük harf başlangıçları.',
    tuslar: 'Sol Shift + Sağ Shift',
    seviyeler: [
      { ad: 'Seviye 1: Şehir ve Kurum Başlangıçları', metin: 'Ankara İstanbul İzmir Bursa Adana Antalya Konya Kayseri Samsun Trabzon Eskişehir Diyarbakır Erzurum Van' },
      { ad: 'Seviye 2: Kurum Kısaltmaları', metin: 'TBMM PGM CTE HSK UYAP SGK GİB TÜİK AYM YSK TDK MEB ÖSYM DPB KHK HMK CMK TCK TMK TBK İİK İYUK' },
      { ad: 'Seviye 3: Özel İsim Zinciri', metin: 'Türkiye Cumhuriyeti Adalet Bakanlığı Personel Genel Müdürlüğü Ceza ve Tevkifevleri Genel Müdürlüğü' },
    ],
  },
  {
    id: 'f-13', duzen: 'f', baslik: 'Ders 13: Büyük Harf Kelime Vuruşları: İkinci Adım',
    aciklama: 'Resmî yazışma cümlelerinde akıcı Shift kullanımı.',
    tuslar: 'Shift + Akıcı Metin',
    seviyeler: [
      { ad: 'Seviye 1: Mahkeme Adları', metin: 'Ankara Asliye Hukuk Mahkemesi İstanbul Ağır Ceza Mahkemesi İzmir Bölge Adliye Mahkemesi Danıştay Başkanlığı' },
      { ad: 'Seviye 2: Kanun Başlıkları', metin: 'Devlet Memurları Kanunu Hukuk Muhakemeleri Kanunu Ceza Muhakemesi Kanunu Tebligat Kanunu Harçlar Kanunu' },
      { ad: 'Seviye 3: Tam Resmî Cümleler', metin: 'Türkiye Cumhuriyeti Anayasası uyarınca Yargıtay ve Danıştay yüksek mahkemeler olarak görev yaparlar.' },
    ],
  },
  {
    id: 'f-14', duzen: 'f', baslik: 'Ders 14: Temel Noktalama İşaretleri',
    aciklama: 'Nokta, virgül, iki nokta, noktalı virgül ve soru işareti.',
    tuslar: '. , : ; ? !',
    seviyeler: [
      { ad: 'Seviye 1: Nokta ve Virgül', metin: 'Dava açıldı, tensip düzenlendi, tebligat çıkarıldı. Duruşma günü belirlendi, taraflar çağrıldı.' },
      { ad: 'Seviye 2: İki Nokta ve Noktalı Virgül', metin: 'Gerekçe: Deliller incelendi; tanıklar dinlendi; bilirkişi raporu alındı. Sonuç: Davanın kabulüne karar verildi.' },
      { ad: 'Seviye 3: Soru ve Ünlem', metin: 'Süre ne zaman başlar? Tebligat usulüne uygun mudur? Dikkat! Hak düşürücü süreleri mutlaka kontrol ediniz.' },
    ],
  },
  {
    id: 'f-15', duzen: 'f', baslik: 'Ders 15: Sık Kullanılan Türkçe Kelimeler',
    aciklama: 'Türkçede en yüksek frekanslı kelimelerle yüksek DKS hızı.',
    tuslar: 'Yüksek Frekans',
    seviyeler: [
      { ad: 'Seviye 1: En Sık 40 Kelime', metin: 've bir bu da de için ile olarak daha çok ne gibi ama ancak veya ise kadar göre sonra önce her tüm kendi' },
      { ad: 'Seviye 2: Resmî Metin Bağlaçları', metin: 'bu nedenle bununla birlikte buna göre dolayısıyla öte yandan ayrıca nitekim bunun yanı sıra buna karşın' },
      { ad: 'Seviye 3: Hız Paragrafı', metin: 'her aday düzenli olarak çalışma yaptığında daha hızlı ve daha doğru yazmaya başlar çünkü parmaklar kelimeleri bütün olarak tanır' },
    ],
  },
  {
    id: 'f-16', duzen: 'f', baslik: 'Ders 16: Sayılar ve Kelimeler',
    aciklama: 'Üst sayı sırası, tarihler ve kanun madde numaraları.',
    tuslar: '1 2 3 4 5 6 7 8 9 0',
    seviyeler: [
      { ad: 'Seviye 1: Temel Rakamlar', metin: '10 20 30 40 50 60 70 80 90 100 123 456 789 2024 2025 2026 2027 657 6100 5237 5271 2004 2577 4857' },
      { ad: 'Seviye 2: Tarih ve Madde', metin: '657 sayılı Kanunun 48, 54, 74 ve 154 üncü maddeleri ile 24.11.2026 tarihli 2026/1450 sayılı karar.' },
      { ad: 'Seviye 3: Parasal Tutar ve Oran', metin: '2026 yılında yeniden değerleme oranı %25,49 olup 3 dakikada 180 saniye içinde en az 90 net kelime şarttır.' },
    ],
  },
  {
    id: 'f-17', duzen: 'f', baslik: 'Ders 17: Klavye Çeyrekleri',
    aciklama: 'Sol el ağırlıklı ve sağ el ağırlıklı kelimelerle el dengesi.',
    tuslar: 'Sol El / Sağ El Dengesi',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Ağırlıklı', metin: 'aile ağaç vefa cevap cefa vade ödev övgü foya gıda ığdır ışık odak ofis olgu olay oyun öğle özet' },
      { ad: 'Seviye 2: Sağ El Ağırlıklı', metin: 'karar kanun katip kalem kilim kule liman malik millet noter rapor resmi sabır savcı senet sicil tanık' },
      { ad: 'Seviye 3: Çapraz El Ritimleri', metin: 'adalet bakanlığı personel genel müdürlüğü uygulamalı klavye sınavında ellerin dengeli çalışması hızı katlar' },
    ],
  },
  {
    id: 'f-18', duzen: 'f', baslik: 'Ders 18: Semboller ve Gelişmiş Noktalama',
    aciklama: 'Parantez, tırnak, kesme işareti, eğik çizgi ve yüzde.',
    tuslar: '( ) " \' / - %',
    seviyeler: [
      { ad: 'Seviye 1: Eğik Çizgi ve Tire', metin: '2026/1045 E. - 2026/892 K. 4/B sözleşmeli 4/D işçi 13/3 derece 1/4 kademe 68/B hizmet süresi.' },
      { ad: 'Seviye 2: Parantez ve Tırnak', metin: '657 sayılı Kanun (DMK) kapsamında "Anlam Bütünlüğü" şartı (%25 hata sınırı) esas alınır.' },
      { ad: 'Seviye 3: Tam Resmî Semboller', metin: 'T.C. Adalet Bakanlığı (PGM) 2026/1307 sayılı duyurusu: "3 dakikada en az 90 net kelime" kuralı geçerlidir.' },
    ],
  },
  {
    id: 'f-19', duzen: 'f', baslik: 'Ders 19: Gelişmiş Doğruluk',
    aciklama: 'Sıfır hata hedefiyle uzun hukuki cümleler ve sınav provası.',
    tuslar: 'Tüm Tuşlar · %98+ Doğruluk',
    seviyeler: [
      { ad: 'Seviye 1: Zor Hukuk Terimleri', metin: 'muvaffakiyet müteselsil tahakkuk taahhüt tebligat temerrüt temyiz tereddüt teşkilat tetkik tevkif zamanaşımı' },
      { ad: 'Seviye 2: Anayasa ve Yargı', metin: 'mahkemelerin bağımsızlığı ve hakimlik teminatı hukuk devletinin vazgeçilmez unsurlarıdır yargı yetkisi türk milleti adına bağımsız ve tarafsız mahkemelerce kullanılır' },
      { ad: 'Seviye 3: Final Sınav Provası', metin: 'adalet devletin temelidir hukuk devleti insan haklarına saygılı bu hak ve özgürlükleri koruyup güçlendiren her eylem ve işlemi hukuka uygun olan devlettir zabıt katibi duruşma tutanaklarını eksiksiz ve hatasız yazar' },
    ],
  },
  {
    id: 'f-20', duzen: 'f', baslik: 'Ders 20: Türkçe Sesli & İkili Harf (Digram) Akışı',
    aciklama: 'Türkçede en sık art arda gelen harf ikilileri (ar, er, la, le, da, de, ka, ke) ile ritim.',
    tuslar: 'ar er la le da de ka ke ma me',
    seviyeler: [
      { ad: 'Seviye 1: İkili Sesli-Sessiz Akışı', metin: 'ar er ir or ur la le li lo da de di ka ke ki ma me mi na ne ni ra re ri ta te ti ya ye yi' },
      { ad: 'Seviye 2: Hızlı Kök-Ek Geçişleri', metin: 'kararlar kanunlar belgeler dosyalar hakimler savcılar katipler tanıklar memurlar kurallar duruşmalar' },
      { ad: 'Seviye 3: Çapraz El Digramları', metin: 'ara karar gereği taraflara tebligat çıkarılarak belgelerin ve ek raporların dosyaya sunulmasına karar verildi' },
    ],
  },
  {
    id: 'f-21', duzen: 'f', baslik: 'Ders 21: İkiz ve Noktalı Türkçe Harfler',
    aciklama: 'Yazarken en sık karıştırılan ğ-g, ş-s, ç-c, ö-o, ü-u, ı-i geçişleri.',
    tuslar: 'ğ g ş s ç c ö o ü u ı i',
    seviyeler: [
      { ad: 'Seviye 1: İkiz Harf Kontrastı', metin: 'ağaç ağır dağ bağ sağ çağ yağ şeker şube şart şahit çaba çare seçim çözüm örnek ödev ölçü ücret üye' },
      { ad: 'Seviye 2: I ve İ Ayrımı', metin: 'sıkı silgi ılık ilik kırık kirik yazılı yazılım kayıtlı kayıp sayı sayılı yıllık yıllar bilgi bildiri' },
      { ad: 'Seviye 3: Noktalı Harf Akışı', metin: 'öğle saatinde görüşülen şüpheli şahsın şikâyeti üzerine çözüm üretilip güçlükler kısa sürede aşıldı' },
    ],
  },
  {
    id: 'f-22', duzen: 'f', baslik: 'Ders 22: Türkçe Yapım ve Çekim Ekleri Kampı',
    aciklama: 'Uzun kelimelerin sonundaki -lık, -madan, -dıkça, -bilmek eklerini tek hamlede yazma.',
    tuslar: '-lık -lik -madan -dıkça -mektedir',
    seviyeler: [
      { ad: 'Seviye 1: Sık Kullanılan Ekler', metin: 'adaletlik başkanlık bakanlık memurluk katiplik yöneticilik sorumluluk zorunluluk tarafsızlık bağımsızlık' },
      { ad: 'Seviye 2: Fiil Çekim Ekleri', metin: 'beklemeksizin gecikmeden incelendikçe değerlendirilmektedir kararlaştırılmıştır uygulanabilmektedir' },
      { ad: 'Seviye 3: Ek Zinciri Paragrafı', metin: 'yönetmelikte öngörüldüğü şekilde hazırlanabilecek belgelerin süresinde gönderilmemesi halinde sorumluluk doğar' },
    ],
  },
  {
    id: 'f-23', duzen: 'f', baslik: 'Ders 23: Yüzük ve Serçe Parmak Güçlendirme',
    aciklama: 'En zayıf iki parmağın harflerini (ş, ü, y, l, u, p, z, ö, ç) hızlandırma.',
    tuslar: 'ş ü y l u p ö ç z',
    seviyeler: [
      { ad: 'Seviye 1: Temel Güçlendirme', metin: 'şule şükür uyku uşak yulaf yumak pınar paket pazar özet özür çözüm çizelge zabıt zarf zümre şeffaf' },
      { ad: 'Seviye 2: Çapraz Serçe Geçişi', metin: 'şüpheli şahıs yüzünden yürütülen soruşturma sonucunda yazılım çözümleriyle süreç hızlıca tamamlandı' },
      { ad: 'Seviye 3: Dayanıklılık Serisi', metin: 'ülkemiz yüksek yargı organları uyum ve özen içinde çalışarak çözüm odaklı uygulamaları yürürlüğe koyar' },
    ],
  },
  {
    id: 'f-24', duzen: 'f', baslik: 'Ders 24: Uzun ve Birleşik Türkçe Kelimeler',
    aciklama: '14–24 harfli resmî metin kelimelerini takılmadan bölmeden yazma.',
    tuslar: 'Uzun Kelime Kondisyonu',
    seviyeler: [
      { ad: 'Seviye 1: 12–16 Harfli Kelimeler', metin: 'değerlendirme görevlendirme kesinleştirme sınıflandırma yetkilendirme bilgilendirme belgelendirme' },
      { ad: 'Seviye 2: 17+ Harfli Ağır Kelimeler', metin: 'soruşturulabilmektedir görevlendirilebilecekleri kararlaştırılmamıştır gerçekleştirilebilecektir' },
      { ad: 'Seviye 3: Resmî Metin Kondisyonu', metin: 'cumhuriyet başsavcılığınca yürütülen soruşturmalarda delillerin hukuka uygun değerlendirilmesi esastır' },
    ],
  },
  {
    id: 'f-25', duzen: 'f', baslik: 'Ders 25: Türkçe Tekerlemelerle Parmak Esnekliği',
    aciklama: 'Benzer ses ve hece tekrarlarıyla el koordinasyonu ve refleks hızı.',
    tuslar: 'Türkçe Tekerlemeler',
    seviyeler: [
      { ad: 'Seviye 1: Klasik Kısa Tekerlemeler', metin: 'şu köşe yaz köşesi şu köşe kış köşesi ortada su şişesi al bu takatukaları takatukacıya götür' },
      { ad: 'Seviye 2: Sessiz Harf Tekrarları', metin: 'bir berber bir berbere gel beraber bir berber dükkanı açalım demiş kartal kalkar dal sarkar dal sarkar kartal kalkar' },
      { ad: 'Seviye 3: Hızlı Ritim Tekerlemeleri', metin: 'dal sarkar kartal kalkar kartal kalkar dal sarkar kırk küp kırkının da kulpu kırık küp pınar başında pırasa' },
    ],
  },
  {
    id: 'f-26', duzen: 'f', baslik: 'Ders 26: Zabıt & İcra Kâtipliği Çekirdek Kalıpları',
    aciklama: 'Duruşma zaptı, ara karar ve icra takip metinlerinde en sık geçen kalıplar.',
    tuslar: 'Kâtiplik Kalıpları',
    seviyeler: [
      { ad: 'Seviye 1: Duruşma Kalıpları', metin: 'gereği düşünüldü açık duruşmaya son verildi dosya incelendi taraf vekillerinin yüzüne karşı karar verildi' },
      { ad: 'Seviye 2: İcra Kâtipliği Kalıpları', metin: 'ödeme emri icra emri haciz tutanağı takibin kesinleşmesi itirazın iptali menfi tespit istihkak davası' },
      { ad: 'Seviye 3: Tam Tutanak Akışı', metin: 'belirli gün ve saatte celse açıldı davacı vekili ile davalı vekili hazır bulundu açık yargılamaya devam olundu' },
    ],
  },
  {
    id: 'f-27', duzen: 'f', baslik: 'Ders 27: UYAP ve Resmî Yazışma İfadeleri',
    aciklama: 'Müzekkere, talimat ve elektronik tebligat yazışmalarında hız kazanımı.',
    tuslar: 'UYAP Resmî Yazışma',
    seviyeler: [
      { ad: 'Seviye 1: Müzekkere Başlangıçları', metin: 'ilgi sayılı yazınız gereğince mahkememiz dosyasına gönderilen evrakın sureti ekte sunulmuştur arz ederim' },
      { ad: 'Seviye 2: Talimat ve Tebligat', metin: 'elektronik tebligat adresi üzerinden yapılan bildirim usulüne uygun olup kesin süre ihtarı açıkça yazılmıştır' },
      { ad: 'Seviye 3: Yazışma Bütünlüğü', metin: 'istinaf kanun yolu açık olmak üzere verilen gerekçeli kararın taraflara tebliğine ve dosyanın arşivlenmesine' },
    ],
  },
  {
    id: 'f-28', duzen: 'f', baslik: 'Ders 28: Esas, Karar ve Kanun Numaraları',
    aciklama: 'E., K., tarih ve kanun madde sayılarını yazarken ritmi kaybetmeme.',
    tuslar: '0-9 / . - E. K.',
    seviyeler: [
      { ad: 'Seviye 1: Esas ve Karar Numaraları', metin: '2026/145 E. 2026/312 K. 2025/1089 E. 2024/774 K. 2023/42 Talimat 2022/19 Müteferrik' },
      { ad: 'Seviye 2: Kanun Maddeleri', metin: '6100 sayılı HMK 119, 150, 320 maddeleri ile 5271 sayılı CMK 231 ve 2004 sayılı İİK 62 maddesi uyarınca' },
      { ad: 'Seviye 3: Tarih ve Süre Kayıtları', metin: '01.12.2026 tarihli celsede 14 gün ve 2 hafta kesin süre verilerek duruşmanın 18.01.2027 gününe bırakılmasına' },
    ],
  },
  {
    id: 'f-29', duzen: 'f', baslik: 'Ders 29: En Sık 200 Türkçe Kelime',
    aciklama: 'Türkçede en yüksek frekanslı 200 kelimede en yüksek kelime/dk hızı.',
    tuslar: 'Top-200 Türkçe Kelime',
    seviyeler: [
      { ad: 'Seviye 1: İlk 70 Çekirdek Kelime', metin: 've bir bu da de için ile olarak daha çok ne gibi ama ancak veya ise kadar göre sonra önce her tüm kendi yıl gün zaman' },
      { ad: 'Seviye 2: Günlük & İş Kelimeleri', metin: 'alan bilgi durum düzen evrak genel görev hata hedef hizmet iş karar kayıt kural kurum metin onay oran örnek özet' },
      { ad: 'Seviye 3: Hız Akışı Sprinti', metin: 'her aday düzenli çalışma ile kısa sürede yüksek hıza ulaşabilir çünkü tekrarlanan doğru vuruşlar kas hafızasını kalıcı kılar' },
    ],
  },
  {
    id: 'f-30', duzen: 'f', baslik: 'Ders 30: Ustalık Sürümü — 120+ Net Şampiyonluk Provası',
    aciklama: '3 dakikada 120 net kelime ve %99+ doğruluk hedefleyen kesintisiz sınav provası.',
    tuslar: 'Tüm Müfredat · 120+ DKS Hedefi',
    seviyeler: [
      { ad: 'Seviye 1: Yüksek Tempo Isınma', metin: 'hukukun üstünlüğü ve yargının bağımsızlığı ilkeleri doğrultusunda yürütülen tüm adli hizmetlerde sürat ve doğruluk temel esastır' },
      { ad: 'Seviye 2: İmlasız Kâtiplik Maratonu', metin: 'cumhuriyet savcısının talimatı doğrultusunda toplanan deliller değerlendirilerek soruşturma evrakı eksiksiz biçimde düzenlenip yetkili mahkemeye tevdi edildi' },
      { ad: 'Seviye 3: Şampiyonluk Testi', metin: 'adalet teşkilatında görev yapan her zabıt ve icra katibi verilen metni göz ucuyla önceden tarayarak parmaklarını hiç kaldırmadan sabit ve kararlı bir ritimle yüz yirmi net kelimenin üzerine çıkabilir' },
    ],
  },
];

// Türkçe Q Klavye için aynı 19 ders × 3 seviye müfredatı (ilk 8 ders Q tuş dizilimine göre uyarlanmış)
const Q_DERSLER: Ders[] = [
  {
    id: 'q-1', duzen: 'q', baslik: 'Ders 1: Temel Sıra Tuşları',
    aciklama: 'Türkçe Q klavye temel sırası: a, s, d, f, g, h, j, k, l, ş, i.',
    tuslar: 'a s d f g h j k l ş i',
    seviyeler: [
      { ad: 'Seviye 1: İşaret Parmakları (f, j, g, h)', metin: 'ff jj gg hh fj jf gh hg fg hj jf gf hf gj fh jg ff jj gg hh fj gh jf hg fg hj gf jh' },
      { ad: 'Seviye 2: Orta & Yüzük (d, k, s, l)', metin: 'dk kd sl ls df kj sd kl dsl kls fsl jls sdl kld fls jls sld kds dal kal sal fal hal şal' },
      { ad: 'Seviye 3: Serçe & Tam Sıra (a, ş, i)', metin: 'ada adaş adil afiş akıl akış alan alay asıl asil aşık dahil dakika dala dalga defa delik dil hakim halk' },
    ],
  },
  {
    id: 'q-2', duzen: 'q', baslik: 'Ders 2: Üst Sıra Tuşları',
    aciklama: 'Sol el (q, w, e, r, t) ve sağ el (y, u, ı, o, p, ğ, ü) üst sıra.',
    tuslar: 'q w e r t y u ı o p ğ ü',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Üst Sıra (e, r, t)', metin: 'er re et te ter ret der ser fer ger her ker ler şer dert fert sert terk eser eter eder tere dere' },
      { ad: 'Seviye 2: Sağ El Üst Sıra (y, u, ı, o, p, ğ, ü)', metin: 'yu uy yo oy po op ığ ğı üy yü uyum oyun olay olgu okul ofis onay oran rapor personel parlamento' },
      { ad: 'Seviye 3: Tüm Üst Sıra Birleşimi', metin: 'yetki yönetim yöntem yargı yarım yıl dönümü yüksek öğretim protokol performans periyot görevli memur' },
    ],
  },
  {
    id: 'q-3', duzen: 'q', baslik: 'Ders 3: Alt Sıra Tuşları',
    aciklama: 'Sol el (z, x, c, v, b) ve sağ el (n, m, ö, ç) alt sıra.',
    tuslar: 'z x c v b n m ö ç',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Alt Sıra (z, c, v, b)', metin: 'zc cz vb bv zb bz cv vc zabıt zaman zarf ceza cevap cadde vade vakıf vekil vergi belge büro bütçe' },
      { ad: 'Seviye 2: Sağ El Alt Sıra (n, m, ö, ç)', metin: 'nm mn nö ön nç çn mö öm kanun karar mahkeme memur noter önlem örnek özet özür çaba çağrı çalışma çözüm' },
      { ad: 'Seviye 3: Tüm Alt Sıra Birleşimi', metin: 'bakanlık başvuru bilirkişi bordro cezaevi savcı savunma senet sicil sözleşme çevre çizelge çözümleme' },
    ],
  },
  {
    id: 'q-4', duzen: 'q', baslik: 'Ders 4: Temel Sıra ve Diğerleri',
    aciklama: 'Q klavye temel sırasından üst ve alt sıraya akıcı geçişler.',
    tuslar: 'Temel + Üst + Alt',
    seviyeler: [
      { ad: 'Seviye 1: Temel + Üst Sıra', metin: 'adalet aralık atama dilekçe duruşma görev hakim harç hukuk hüküm karar katip rapor resmi tanık yetki' },
      { ad: 'Seviye 2: Temel + Alt Sıra', metin: 'belge bütçe cevap ceza çaba çözüm mahkeme memur noter ödev örnek savcı senet sicil vekil vergi zabıt' },
      { ad: 'Seviye 3: Üç Sıra Tam Geçiş', metin: 'zabıt katibi duruşma ve keşiflerde hakimin yazdırdığı beyanları eksiksiz biçimde tutanağa geçirir' },
    ],
  },
  {
    id: 'q-5', duzen: 'q', baslik: 'Ders 5: Diğer Tuşlar (q, w, x, ğ, ü)',
    aciklama: 'Q klavyede sol serçe q, w, x ve sağ serçe ğ, ü uzanımları.',
    tuslar: 'q w x ğ ü ş i',
    seviyeler: [
      { ad: 'Seviye 1: Sağ Serçe (ğ, ü, ş, i)', metin: 'ağaç ağustos ağırlık bağımsızlık değer eğitim görevlendirme güçlendirme şeffaflık şikâyet şüpheli ünvan' },
      { ad: 'Seviye 2: Sol Serçe (q, w, x)', metin: 'qr kod web wiki xml xss sql query widget proxy workflow quick text web sayfası xml dosyası qr okuma' },
      { ad: 'Seviye 3: Karma Uzanım Kontrolü', metin: 'yükseköğretim güvenlik duvarı ağaçlandırma çalışması şeffaflık ilkesi ve xml veri doğrulama süreci' },
    ],
  },
  {
    id: 'q-6', duzen: 'q', baslik: 'Ders 6: Temel Sıra Kolay Kelimeler',
    aciklama: 'Q klavye temel sırası (a s d f g h j k l ş i) kelimeleri.',
    tuslar: 'a s d f g h j k l ş i',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Kelimeler', metin: 'ad af ak al aş da fa ha il is iş kal kas kaş kil kiş laf sal şal şık fak hak sak dal gal hal' },
      { ad: 'Seviye 2: Orta Uzunlukta Kelimeler', metin: 'iade idare iddia ifade iflas ihale ihmal ihsan ikaz ikbal ilah ilave ilga ilgi ilik ilke imza infaz' },
      { ad: 'Seviye 3: Temel Sıra Akıcılığı', metin: 'adil hakim dahil dakika dala dalga defa delik dil dikiş fasıl fidan gafil galip hadis halk hasıl hilal' },
    ],
  },
  {
    id: 'q-7', duzen: 'q', baslik: 'Ders 7: Üst Sıra Kolay Kelimeler',
    aciklama: 'Q klavye üst sırasıyla akıcı kelime kombinasyonları.',
    tuslar: 'e r t y u ı o p ğ ü',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Kelimeler', metin: 'er et ot oy rö ter tor tur tut top pot poy roy yer yor yur yürü türe türü öte ütü' },
      { ad: 'Seviye 2: Resmî Kelimeler', metin: 'tertip teftiş rapor yetki görev yönetim yöntem yargı yürürlük yürütme protokol periyot personel' },
      { ad: 'Seviye 3: Üst Sıra Akıcılık', metin: 'rapor görevli personel tarafından yürürlükteki yönetmelik ve protokol hükümlerine göre hazırlandı' },
    ],
  },
  {
    id: 'q-8', duzen: 'q', baslik: 'Ders 8: Alt Sıra Kolay Kelimeler',
    aciklama: 'Q klavye alt sırası (z c v b n m ö ç) kelime pratiği.',
    tuslar: 'z c v b n m ö ç',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Kelimeler', metin: 'cam can caz ban ben biz boş cam çam çan man men nam nem van ven zam zan zon' },
      { ad: 'Seviye 2: Büro ve Hukuk Kelimeleri', metin: 'bakanlık başvuru belge bilirkişi bordro büro bütçe cevap ceza çaba çalışma çevre çözüm memur noter savcı' },
      { ad: 'Seviye 3: Alt Sıra Akıcılık', metin: 'memur başvuru belgesini inceleyip bilirkişi cevabını ve çözüm önerisini ceza dosyasına kaydetti' },
    ],
  },
  // Ders 9–30 her iki klavyede de ortak Türkçe/hukuk yetkinlik müfredatıdır
  ...F_DERSLER.slice(8).map((d) => duzeneUyarla(d, 'q')),
];

const E_DERSLER: Ders[] = [
  {
    id: 'e-1',
    duzen: 'e',
    baslik: 'Ders 1: Temel Sıra Tuşları (E Klavye)',
    aciklama: 'TS 13771 E klavye orta sırası: sol elde E, A, İ, I, G ve sağ elde Ğ, L, N, R, D, V.',
    tuslar: 'e a i ı g ğ l n r d v',
    seviyeler: [
      { ad: 'Seviye 1: İşaret Parmakları (ı, g, ğ, l)', metin: 'ıl lı gı ıg ğl lğ ılı gıl lıg ağıl bağlı dağıl ağla gala alga ılga' },
      { ad: 'Seviye 2: Sol Sesli + Sağ Orta/Yüzük (e, a, i, n, r)', metin: 'ar ra an na er re in ni en ne ara ana ere ina rina eren aran iran narin derin' },
      { ad: 'Seviye 3: Tam Temel Sıra (d, v, g, ğ dahil)', metin: 'ad da ev ve de ed dal dar dev ver var vade dara dere değer gelin gelinler verir' },
    ],
  },
  {
    id: 'e-2',
    duzen: 'e',
    baslik: 'Ders 2: Üst Sıra Tuşları (E Klavye)',
    aciklama: 'Sol el üst sıra (q, j, ü, o, f) ve sağ el üst sıra (c, t, m, k, b, s, p).',
    tuslar: 'q j ü o f c t m k b s p',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Üst Sıra (ü, o, f, j, q)', metin: 'of fo üo oü ofis okul olgu olay ortak öfke ümit fidan foya jale jüri' },
      { ad: 'Seviye 2: Sağ El Üst Sıra (c, t, m, k, b, s, p)', metin: 'ct tc tm mt mk km kb bk bs sb sp ps karar kanun katip makam memur belge sistem' },
      { ad: 'Seviye 3: Tüm Üst Sıra Birleşimi', metin: 'mahkeme komisyon personel toplantı tutanak kapsamlı rapor resmi belge takibi' },
    ],
  },
  {
    id: 'e-3',
    duzen: 'e',
    baslik: 'Ders 3: Alt Sıra Tuşları (E Klavye)',
    aciklama: 'Sol el alt sıra (x, w, ö, u, h) ve sağ el alt sıra (z, ç, y, ş).',
    tuslar: 'x w ö u h z ç y ş',
    seviyeler: [
      { ad: 'Seviye 1: Sol El Alt Sıra (ö, u, h, w, x)', metin: 'öu uö uh hu hö öh hukuk hüküm huzur ödev ödül öğle önlem örnek özet özür' },
      { ad: 'Seviye 2: Sağ El Alt Sıra (z, ç, y, ş)', metin: 'zç çz zy yz yş şy zabıt zaman zarf çaba çağrı çalışma çevre çizelge çözüm yetki' },
      { ad: 'Seviye 3: Tüm Alt Sıra Birleşimi', metin: 'hukuki çözüm arayışı özverili çalışma huzurlu yaşam ve şeffaf yönetim anlayışı' },
    ],
  },
  {
    id: 'e-4',
    duzen: 'e',
    baslik: 'Ders 4: AR, AN, ER, LA, DE Digram Akışı',
    aciklama: 'E klavyenin temel hız ilkesi: sol el seslilerle sağ el sessizlerin kesintisiz ardışık geçişi.',
    tuslar: 'a e d l n r',
    seviyeler: [
      { ad: 'Seviye 1: AR & AN Çiftleri', metin: 'ar an ara ana aran aranan alan alana narin naran karar kararlar kanunlar' },
      { ad: 'Seviye 2: ER & LA & DE Çiftleri', metin: 'er la de dere dereler elma eller deler değerler adalet idare irade' },
      { ad: 'Seviye 3: Karma Digram Ritmi', metin: 'adalet erdem ve irade ile ilerleyen idareler kararlarını düzenli değerlendirir' },
    ],
  },
  {
    id: 'e-5',
    duzen: 'e',
    baslik: 'Ders 5: Diğer Tuşlar (q, w, x, j, ğ, ş)',
    aciklama: 'Sol serçe/yüzük nadir harfler (q, w, x, j) ve Türkçe özel harf geçişleri.',
    tuslar: 'q w x j ğ ş',
    seviyeler: [
      { ad: 'Seviye 1: Türkçe Özel Harfler (ğ, ş, ç, ö, ü)', metin: 'ağaç çağdaş özgürlük şeffaflık şikâyet şüpheli değerleme değerlendirme çözümleme' },
      { ad: 'Seviye 2: q, w, x ve Uluslararası Terimler', metin: 'qr kod web wiki xml query widget workflow quick text web sitesi xml belgesi' },
      { ad: 'Seviye 3: Karma Uzanım Kontrolü', metin: 'jüri değerlendirme tutanağı ağaçlandırma projesi şeffaflık ilkesi ve web erişimi' },
    ],
  },
  {
    id: 'e-6',
    duzen: 'e',
    baslik: 'Ders 6: Temel Sıra Kolay Kelimeler',
    aciklama: 'Yalnızca TS 13771 orta sıra harfleriyle kurulan akıcı Türkçe kelimeler.',
    tuslar: 'e a i ı g ğ l n r d v',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Kelimeler', metin: 'al an ar da de el en er ev il in ir la na ne var ver dal dar del der gel' },
      { ad: 'Seviye 2: Orta Uzunlukta Kelimeler', metin: 'adalet aile alan aralık değer derin devir dilek eğilim gelin idare ilke irade' },
      { ad: 'Seviye 3: Akıcı Cümle Ritmi', metin: 'ali derin irade ile ilerler eline gelen değerli belgeleri düzenli değerlendirir' },
    ],
  },
  {
    id: 'e-7',
    duzen: 'e',
    baslik: 'Ders 7: Üst Sıra Kolay Kelimeler',
    aciklama: 'Temel sıra ile üst sıra (ü, o, f, c, t, m, k, b, s, p) arasında akıcı geçişler.',
    tuslar: 'q j ü o f c t m k b s p',
    seviyeler: [
      { ad: 'Seviye 1: Günlük Kelimeler', metin: 'bak bal bas bot cam can cep fes fon kam kap kat kol kot kum mak pas pos tok' },
      { ad: 'Seviye 2: Kamu ve Hukuk Kelimeleri', metin: 'bakanlık belge destek dosya görev hakim karar katip komisyon makam memur noter' },
      { ad: 'Seviye 3: Akıcı Cümle Çalışması', metin: 'mahkeme katibi resmi tutanakları eksiksiz biçimde sisteme aktararak dosyayı tamamlar' },
    ],
  },
  {
    id: 'e-8',
    duzen: 'e',
    baslik: 'Ders 8: Alt Sıra Kolay Kelimeler',
    aciklama: 'Alt sıra (ö, u, h, z, ç, y, ş) ile tüm klavyeyi birleştiren akıcı kelimeler.',
    tuslar: 'x w ö u h z ç y ş',
    seviyeler: [
      { ad: 'Seviye 1: Kısa Kelimeler', metin: 'az öz uz hız söz yüz yaz çiz çöz şık hoş boş yol yıl zor çok güç uç' },
      { ad: 'Seviye 2: Uygulama Kelimeleri', metin: 'başvuru bilirkişi ceza çözüm duruşma hakim hukuk hüküm ödev ödül örnek şikayet' },
      { ad: 'Seviye 3: Alt Sıra Akıcılık', metin: 'memur başvuru belgesini inceleyip bilirkişi cevabını ve çözüm önerisini dosyaya kaydetti' },
    ],
  },
  ...F_DERSLER.slice(8).map((d) => duzeneUyarla(d, 'e')),
];

interface Tus { ch: string; label?: string; p: number; genis?: boolean; }
const KB_F: Tus[][] = [
  [{ ch: '1', p: 1 }, { ch: '2', p: 1 }, { ch: '3', p: 2 }, { ch: '4', p: 3 }, { ch: '5', p: 4 }, { ch: '6', p: 4 }, { ch: '7', p: 6 }, { ch: '8', p: 6 }, { ch: '9', p: 7 }, { ch: '0', p: 8 }, { ch: '/', p: 9 }, { ch: '-', p: 9 }],
  [{ ch: 'f', p: 1 }, { ch: 'g', p: 2 }, { ch: 'ğ', p: 3 }, { ch: 'ı', p: 4 }, { ch: 'o', p: 4 }, { ch: 'd', p: 6 }, { ch: 'r', p: 6 }, { ch: 'n', p: 7 }, { ch: 'h', p: 8 }, { ch: 'p', p: 9 }, { ch: 'q', p: 9 }, { ch: 'w', p: 9 }],
  [{ ch: 'u', p: 1 }, { ch: 'i', p: 2 }, { ch: 'e', p: 3 }, { ch: 'a', p: 4 }, { ch: 'ü', p: 4 }, { ch: 't', p: 6 }, { ch: 'k', p: 6 }, { ch: 'm', p: 7 }, { ch: 'l', p: 8 }, { ch: 'y', p: 9 }, { ch: 'ş', p: 9 }, { ch: 'x', p: 9 }],
  [{ ch: 'j', p: 1 }, { ch: 'ö', p: 2 }, { ch: 'v', p: 3 }, { ch: 'c', p: 4 }, { ch: 'ç', p: 4 }, { ch: 'z', p: 6 }, { ch: 's', p: 6 }, { ch: 'b', p: 7 }, { ch: '.', p: 8 }, { ch: ',', p: 9 }],
  [{ ch: ' ', label: 'Boşluk (Başparmak)', p: 5, genis: true }],
];
const KB_Q: Tus[][] = [
  [{ ch: '1', p: 1 }, { ch: '2', p: 1 }, { ch: '3', p: 2 }, { ch: '4', p: 3 }, { ch: '5', p: 4 }, { ch: '6', p: 4 }, { ch: '7', p: 6 }, { ch: '8', p: 6 }, { ch: '9', p: 7 }, { ch: '0', p: 8 }, { ch: '*', p: 9 }, { ch: '-', p: 9 }],
  [{ ch: 'q', p: 1 }, { ch: 'w', p: 2 }, { ch: 'e', p: 3 }, { ch: 'r', p: 4 }, { ch: 't', p: 4 }, { ch: 'y', p: 6 }, { ch: 'u', p: 6 }, { ch: 'ı', p: 7 }, { ch: 'o', p: 8 }, { ch: 'p', p: 9 }, { ch: 'ğ', p: 9 }, { ch: 'ü', p: 9 }],
  [{ ch: 'a', p: 1 }, { ch: 's', p: 2 }, { ch: 'd', p: 3 }, { ch: 'f', p: 4 }, { ch: 'g', p: 4 }, { ch: 'h', p: 6 }, { ch: 'j', p: 6 }, { ch: 'k', p: 7 }, { ch: 'l', p: 8 }, { ch: 'ş', p: 9 }, { ch: 'i', p: 9 }, { ch: ',', p: 9 }],
  [{ ch: 'z', p: 1 }, { ch: 'x', p: 2 }, { ch: 'c', p: 3 }, { ch: 'v', p: 4 }, { ch: 'b', p: 4 }, { ch: 'n', p: 6 }, { ch: 'm', p: 6 }, { ch: 'ö', p: 7 }, { ch: 'ç', p: 8 }, { ch: '.', p: 9 }],
  [{ ch: ' ', label: 'Boşluk (Başparmak)', p: 5, genis: true }],
];
const KB_E: Tus[][] = [
  [{ ch: '1', p: 1 }, { ch: '2', p: 2 }, { ch: '3', p: 3 }, { ch: '4', p: 4 }, { ch: '5', p: 4 }, { ch: '6', p: 6 }, { ch: '7', p: 6 }, { ch: '8', p: 7 }, { ch: '9', p: 8 }, { ch: '0', p: 9 }, { ch: '/', p: 9 }, { ch: '-', p: 9 }],
  [{ ch: 'q', p: 1 }, { ch: 'j', p: 2 }, { ch: 'ü', p: 3 }, { ch: 'o', p: 4 }, { ch: 'f', p: 4 }, { ch: 'c', p: 6 }, { ch: 't', p: 6 }, { ch: 'm', p: 7 }, { ch: 'k', p: 8 }, { ch: 'b', p: 9 }, { ch: 's', p: 9 }, { ch: 'p', p: 9 }],
  [{ ch: 'e', p: 1 }, { ch: 'a', p: 2 }, { ch: 'i', label: 'İ', p: 3 }, { ch: 'ı', label: 'I', p: 4 }, { ch: 'g', p: 4 }, { ch: 'ğ', p: 6 }, { ch: 'l', p: 6 }, { ch: 'n', p: 7 }, { ch: 'r', p: 8 }, { ch: 'd', p: 9 }, { ch: 'v', p: 9 }, { ch: ',', p: 9 }],
  [{ ch: 'x', p: 1 }, { ch: 'w', p: 2 }, { ch: 'ö', p: 3 }, { ch: 'u', p: 4 }, { ch: 'h', p: 4 }, { ch: 'z', p: 6 }, { ch: 'ç', p: 6 }, { ch: 'y', p: 7 }, { ch: 'ş', p: 8 }, { ch: '.', p: 9 }],
  [{ ch: ' ', label: 'Boşluk (Başparmak)', p: 5, genis: true }],
];
const PARMAK: Record<number, string> = {
  1: 'Sol Serçe', 2: 'Sol Yüzük', 3: 'Sol Orta', 4: 'Sol İşaret',
  5: 'Başparmak', 6: 'Sağ İşaret', 7: 'Sağ Orta', 8: 'Sağ Yüzük', 9: 'Sağ Serçe',
};
const KLAVYE = { f: KB_F, q: KB_Q, e: KB_E };
KB_F[0].unshift({ ch: '+', p: 1 });
KB_Q[0].unshift({ ch: '"', p: 1 });
// Windows Turkish F and Q use distinct Shift layers. E symbol combinations can vary by driver.
const SHIFT_TUSU: Partial<Record<KlavyeDuzeni, Record<string, string>>> = {
  f: { '!': '1', '"': '2', '^': '3', '$': '4', '%': '5', '&': '6', "'": '7', '(': '8', ')': '9', '=': '0', '?': '/', '_': '-', ':': '.', ';': ',' },
  q: { '!': '1', "'": '2', '^': '3', '+': '4', '%': '5', '&': '6', '/': '7', '(': '8', ')': '9', '=': '0', '?': '*', '_': '-', ':': '.', ';': ',' },
};

const PROG_KEY = '657:onparmak:ders-ilerleme';
const ANALIZ_KEY = '657:onparmak:ders-analiz:v1';
const STATS_KEY = '657:onparmak:metin-istatistik';
const KLAVYE_API = '/_657-servis/api/klavye-istatistik';
interface DersKaydi { yildiz: number; enIyiDks: number; dogruluk: number; deneme?: number; sonTarih?: string; temizSeri?: number; }
const tekrarGerekir = (kayit: DersKaydi) => kayit.temizSeri === undefined
  ? kayit.dogruluk < DOGRULUK_HEDEFI || kayit.yildiz < 3 : kayit.temizSeri < TEMIZ_TUR_HEDEFI;
interface YerelDersSayacKaydi { id: string; gun: string; metinId: string; }
interface TusIstatistik { dogru: number; hata: number; toplamMs: number; msAdet: number; }
interface DuzenAnaliz {
  toplamVurus: number;
  toplamHata: number;
  toplamMs: number;
  msAdet: number;
  enYuksekDks: number;
  oturumSayisi: number;
  tuslar: Record<string, TusIstatistik>;
  parmaklar: Record<string, TusIstatistik>;
}
type AnalizDepo = Record<'f' | 'q' | 'e', DuzenAnaliz>;

function bosDuzenAnaliz(): DuzenAnaliz {
  return { toplamVurus: 0, toplamHata: 0, toplamMs: 0, msAdet: 0, enYuksekDks: 0, oturumSayisi: 0, tuslar: {}, parmaklar: {} };
}

function analizOku(): AnalizDepo {
  try {
    const raw = JSON.parse(localStorage.getItem(ANALIZ_KEY) || '{}') as Partial<AnalizDepo>;
    return {
      f: { ...bosDuzenAnaliz(), ...(raw.f || {}), tuslar: { ...(raw.f?.tuslar || {}) }, parmaklar: { ...(raw.f?.parmaklar || {}) } },
      q: { ...bosDuzenAnaliz(), ...(raw.q || {}), tuslar: { ...(raw.q?.tuslar || {}) }, parmaklar: { ...(raw.q?.parmaklar || {}) } },
      e: { ...bosDuzenAnaliz(), ...(raw.e || {}), tuslar: { ...(raw.e?.tuslar || {}) }, parmaklar: { ...(raw.e?.parmaklar || {}) } },
    };
  } catch {
    return { f: bosDuzenAnaliz(), q: bosDuzenAnaliz(), e: bosDuzenAnaliz() };
  }
}

function analizYaz(depo: AnalizDepo) {
  try {
    localStorage.setItem(ANALIZ_KEY, JSON.stringify(depo));
  } catch {
    /* geç */
  }
}

const root = document.querySelector<HTMLElement>('[data-dersler]');
if (root) {
  const elDuzenBtns = [...document.querySelectorAll<HTMLButtonElement>('[data-d-duzen]')];
  const elListe = root.querySelector<HTMLElement>('[data-d-liste]')!;
  const elDersAra = root.querySelector<HTMLInputElement>('[data-d-ara]');
  const elMenuHead = root.querySelector<HTMLElement>('[data-d-menu-head]');
  const elFiltreBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-d-filtre]')];
  const elOzetTamamDers = root.querySelector<HTMLElement>('[data-d-tamam-ders]');
  const elOzetTamamSeviye = root.querySelector<HTMLElement>('[data-d-tamam-seviye]');
  const elOzetOrtDks = root.querySelector<HTMLElement>('[data-d-ort-dks]');
  const elOzetOrtDogruluk = root.querySelector<HTMLElement>('[data-d-ort-dogruluk]');
  const elOzetToplamYildiz = root.querySelector<HTMLElement>('[data-d-toplam-yildiz]');
  const elDuzeyEtiket = root.querySelector<HTMLElement>('[data-d-duzey-etiket]');
  const elOneriNeden = root.querySelector<HTMLElement>('[data-d-oneri-neden]');
  const elSiradakiEksikBtn = root.querySelector<HTMLButtonElement>('[data-d-siradaki-eksik]');
  const elZayifTekrarBtn = root.querySelector<HTMLButtonElement>('[data-d-zayif-tekrar]');
  const elBaslik = root.querySelector<HTMLElement>('[data-d-baslik]')!;
  const elAciklama = root.querySelector<HTMLElement>('[data-d-aciklama]')!;
  const elSeviyeler = root.querySelector<HTMLElement>('[data-d-seviyeler]')!;
  const elHedef = root.querySelector<HTMLElement>('[data-d-hedef]')!;
  const metinKutusu = elHedef.closest<HTMLElement>('[data-d-sahne]')!;
  metinAlaniAyarla(metinKutusu, [elHedef]);
  const elGiris = root.querySelector<HTMLInputElement>('[data-d-giris]')!;
  const elIlerleme = root.querySelector<HTMLElement>('[data-d-ilerleme]')!;
  const elTur = root.querySelector<HTMLElement>('[data-d-tur]')!;
  const elOdak = root.querySelector<HTMLElement>('[data-d-odak]')!;
  const elDks = root.querySelector<HTMLElement>('[data-d-dks]')!;
  const elDogruluk = root.querySelector<HTMLElement>('[data-d-dogruluk]')!;
  const elHata = root.querySelector<HTMLElement>('[data-d-hata]')!;
  const elSayac = root.querySelector<HTMLElement>('[data-d-sayac]');
  const elIpucu = root.querySelector<HTMLElement>('[data-d-ipucu]')!;
  const elTusIpucu = root.querySelector<HTMLElement>('[data-d-tus-ipucu]')!;
  const elElRehberi = root.querySelector<HTMLElement>('[data-d-el-rehberi]')!;
  const elParmakIsaretleri = [...elElRehberi.querySelectorAll<HTMLElement>('[data-parmak]')];
  const elKb = root.querySelector<HTMLElement>('[data-d-kb]')!;
  const elSonuc = root.querySelector<HTMLElement>('[data-d-sonuc]')!;
  const elKbSahne = root.querySelector<HTMLElement>('[data-d-sahne-kb]')!;
  let sahne: ReturnType<typeof sahneOlustur> | null = null;
  let sahneDuzen = '';
  const elSifirla = root.querySelector<HTMLButtonElement>('[data-d-sifirla]')!;
  const elBastanBasla = root.querySelector<HTMLButtonElement>('[data-d-bastan-basla]');
  const elAnalizDuzen = root.querySelector<HTMLElement>('[data-d-analiz-duzen]');
  const elAnalizOzet = root.querySelector<HTMLElement>('[data-d-analiz-ozet]');
  const elAnalizYorum = root.querySelector<HTMLElement>('[data-d-analiz-yorum]');
  const elParmakListe = root.querySelector<HTMLElement>('[data-d-parmak-liste]');
  const elTusListe = root.querySelector<HTMLElement>('[data-d-tus-liste]');
  const elZayifPratikBtn = root.querySelector<HTMLButtonElement>('[data-d-zayif-pratik]');
  const elKbToggle = root.querySelector<HTMLButtonElement>('[data-d-kb-toggle]');
  const elSesToggle = root.querySelector<HTMLButtonElement>('[data-d-ses-toggle]');
  const elSaatToggle = root.querySelector<HTMLButtonElement>('[data-d-saat-toggle]');
  const elSahne = root.querySelector<HTMLElement>('[data-d-sahne]')!;
  const eller = elRehberi(elSahne,elGiris);
  const elTamEkranBtn = root.querySelector<HTMLButtonElement>('[data-d-tamekran]');
  let fallbackTamEkran = false;
  let tamEkranaGiren = false;
  const kayitliTercih = tercihOku();
  let sanalKlavyeAcik = kayitliTercih.sanalKlavye;
  let dersSesAcik = kayitliTercih.ses;
  let dersSaatAcik = kayitliTercih.kronometreSesi;
  let dersSaatTimer: number | null = null;
  let dersSonTikSn = -1;

  function dersTusSesiCal(dogru: boolean) {
    if (!dersSesAcik) return;
    const profil = sesProfiliOku();
    tusVurusSesiCal(dogru, profil === 'kapali' ? 'klasik' : profil);
  }

  function dersSaatDurdur() {
    if (dersSaatTimer) {
      window.clearInterval(dersSaatTimer);
      dersSaatTimer = null;
    }
    dersSonTikSn = -1;
  }

  function dersSaatBaslat() {
    if (dersSaatTimer) return;
    dersSaatTimer = window.setInterval(() => {
      if (!baslangic) return;
      const sn = Math.floor((performance.now() - baslangic) / 1000);
      if (dersSaatAcik && sn !== dersSonTikSn) {
        dersSonTikSn = sn;
        kronometreSesiCal({ kalanSn: sn, toplamSn: 0, gecenSn: sn, artan: true });
      }
    }, 200);
  }

  function dersKlavyeDurumuUygula(acik: boolean) {
    sanalKlavyeAcik = acik;
    elKbSahne.hidden = !acik;
    elElRehberi.hidden = !acik;
    if (elKbToggle) {
      elKbToggle.setAttribute('aria-pressed', String(acik));
      elKbToggle.textContent = acik ? 'Klavye: Açık' : 'Klavye: Gizli';
    }
    tercihKaydet({ sanalKlavye: acik });
  }
  function dersSesDurumuUygula(acik: boolean) {
    dersSesAcik = acik;
    if (elSesToggle) {
      elSesToggle.setAttribute('aria-pressed', String(acik));
      elSesToggle.textContent = acik ? 'Ses: Açık' : 'Ses: Kapalı';
    }
    tercihKaydet({ ses: acik });
  }
  function dersSaatDurumuUygula(acik: boolean) {
    dersSaatAcik = acik;
    if (elSaatToggle) {
      elSaatToggle.setAttribute('aria-pressed', String(acik));
      elSaatToggle.textContent = acik ? 'Saat: Açık' : 'Saat: Kapalı';
    }
    tercihKaydet({ kronometreSesi: acik });
  }

  elKbToggle?.addEventListener('click', () => dersKlavyeDurumuUygula(!sanalKlavyeAcik));
  elSesToggle?.addEventListener('click', () => {
    dersSesDurumuUygula(!dersSesAcik);
    if (dersSesAcik) dersTusSesiCal(true);
  });
  elSaatToggle?.addEventListener('click', () => dersSaatDurumuUygula(!dersSaatAcik));
  dersKlavyeDurumuUygula(sanalKlavyeAcik);
  dersSesDurumuUygula(dersSesAcik);
  dersSaatDurumuUygula(dersSaatAcik);

  const baslangicDuzenRaw = root.dataset.baslangicDuzen;
  const ozelRotaMi = /\/(f|q|e)-klavye\/?$/.test(window.location.pathname);
  let duzen: 'f' | 'q' | 'e' = ozelRotaMi
    ? (baslangicDuzenRaw === 'q' || baslangicDuzenRaw === 'e' ? baslangicDuzenRaw : 'f')
    : tercihOku().klavye;
  elDuzenBtns.forEach((b) => {
    const aktif = b.dataset.dDuzen === duzen;
    b.setAttribute('aria-pressed', String(aktif));
    b.classList.toggle('btn--quiet', !aktif);
  });
  const dersler = { f: F_DERSLER, q: Q_DERSLER, e: E_DERSLER };
  const konuDersleri = ['turkce-harfler', 'shift-noktalama', 'tarih-saat'] as const;
  for (const d of ['f', 'q', 'e'] as const) {
    for (const konu of konuDersleri) {
      const egzersiz = HEDEF_EGZERSIZLER[konu];
      dersler[d].push({ id: `${d}-hedef-${konu}`, duzen: d,
        baslik: `Ders ${dersler[d].length + 1}: ${egzersiz.ad}`, aciklama: egzersiz.aciklama,
        tuslar: egzersiz.ad, seviyeler: egzersiz.seviyeler.map((seviye) => ({ ...seviye })) });
    }
  }
  // Üç düzende de önce tuş tuş öğreten adımlar gelir.
  const adimlar = { f: adimDersleri('f'), q: adimDersleri('q'), e: adimDersleri('e') };
  for (const d of ['q', 'e'] as const) dersler[d].push(...ileriDersler(d, dersler[d].length + 1));
  for (const d of ['f', 'q', 'e'] as const) dersler[d].push(...sinavDersleri(d, dersler[d].length + 1));
  const dersListesiAl = (d: KlavyeDuzeni): Ders[] => [...adimlar[d], ...dersler[d]];
  let aktifFiltre: 'tumu' | 'tamam' | 'eksik' = 'tumu';
  let aktifDers: Ders = dersListesiAl(duzen)[0];
  let aktifSeviyeIdx = 0;
  let aktifMetin = '';
  let ozelPratik = false;
  let konum = 0;
  let hata = 0;
  const hataliKonumlar = new Set<number>();
  let baslangic = 0;
  let sonVurusMs = 0;
  let seviyeSayildi = false;
  let turUzantisi = 0;
  let dersVuruslar: TusVurusu[] = [];
  let analizOnbellek: ReturnType<typeof analizOku> | null = null;
  let bekleyenZayifTuslar = new Map<string, number>();
  let analizKayitZamanlayici: number | null = null;

  function analizOnbellekAl() {
    if (!analizOnbellek) analizOnbellek = analizOku();
    return analizOnbellek;
  }

  function bekleyenAnaliziYaz() {
    if (analizKayitZamanlayici !== null) {
      window.clearTimeout(analizKayitZamanlayici);
      analizKayitZamanlayici = null;
    }
    if (analizOnbellek) analizYaz(analizOnbellek);
    if (bekleyenZayifTuslar.size > 0) {
      const liste = [...bekleyenZayifTuslar.entries()].map(([tus, hataSayisi]) => ({ tus, hata: hataSayisi }));
      bekleyenZayifTuslar.clear();
      try {
        zayifTuslarV2Kaydet(localStorage, duzen, liste);
      } catch {
        /* geç */
      }
    }
  }

  function analizKayitPlanla() {
    if (analizKayitZamanlayici !== null) return;
    analizKayitZamanlayici = window.setTimeout(bekleyenAnaliziYaz, 1500);
  }

  function parmakBul(harf: string): number {
    return tusCoz(harf).tus?.p ?? 0;
  }
  function tusCoz(harf: string) {
    const kucuk = harf.toLocaleLowerCase('tr-TR');
    const shiftTabani = SHIFT_TUSU[duzen]?.[harf];
    const tus = KLAVYE[duzen].flat().find((t) => t.ch === (shiftTabani ?? kucuk));
    const shift = tus && (shiftTabani || kucuk !== harf) ? (tus.p < 5 ? 'sağ' : 'sol') : undefined;
    return { tus, shift };
  }

  function vurusAnalizKaydet(hedefHarf: string, dogruMu: boolean, gecikmeMs: number) {
    const kucuk = hedefHarf === ' ' ? ' ' : hedefHarf.toLocaleLowerCase('tr-TR');
    const depo = analizOnbellekAl();
    const a = depo[duzen];
    a.toplamVurus += 1;
    if (!dogruMu) a.toplamHata += 1;
    const gecerliMs = dogruMu && gecikmeMs >= 40 && gecikmeMs <= 2500;
    if (gecerliMs) {
      a.toplamMs += gecikmeMs;
      a.msAdet += 1;
    }

    if (kucuk !== ' ') {
      const tk = a.tuslar[kucuk] || { dogru: 0, hata: 0, toplamMs: 0, msAdet: 0 };
      if (dogruMu) tk.dogru += 1;
      else tk.hata += 1;
      if (gecerliMs) {
        tk.toplamMs += gecikmeMs;
        tk.msAdet += 1;
      }
      a.tuslar[kucuk] = tk;
      if (!dogruMu) bekleyenZayifTuslar.set(kucuk, (bekleyenZayifTuslar.get(kucuk) ?? 0) + 1);
    }

    const p = parmakBul(kucuk);
    if (p > 0) {
      const pk = a.parmaklar[String(p)] || { dogru: 0, hata: 0, toplamMs: 0, msAdet: 0 };
      if (dogruMu) pk.dogru += 1;
      else pk.hata += 1;
      if (gecerliMs) {
        pk.toplamMs += gecikmeMs;
        pk.msAdet += 1;
      }
      a.parmaklar[String(p)] = pk;
    }

    analizKayitPlanla();
  }

  function analizCiz() {
    if (!elAnalizOzet || !elParmakListe || !elTusListe || !elAnalizYorum) return;
    const a = analizOnbellekAl()[duzen];
    const duzenAd = duzen === 'q' ? 'Türkçe Q Klavye' : duzen === 'e' ? 'TSE TS 13771 E Klavye' : 'TS 2117 F Klavye';
    if (elAnalizDuzen) elAnalizDuzen.textContent = duzenAd;

    const dogruVurus = Math.max(0, a.toplamVurus - a.toplamHata);
    const isabet = a.toplamVurus > 0 ? Math.round((dogruVurus / a.toplamVurus) * 100) : 100;
    const ortMs = a.msAdet > 0 ? Math.round(a.toplamMs / a.msAdet) : 0;

    elAnalizOzet.innerHTML = `
      <div class="dr-analiz__kpi"><span>Birikmiş Vuruş</span><strong>${a.toplamVurus.toLocaleString('tr-TR')}</strong><small>${a.oturumSayisi} tamamlanan seviye</small></div>
      <div class="dr-analiz__kpi"><span>Ort. Tepki Süresi</span><strong>${ortMs ? `${ortMs} ms` : '—'}</strong><small>${ortMs ? (ortMs <= 210 ? 'Akıcı tempo' : ortMs <= 320 ? 'Gelişiyor' : 'Hızlanabilir') : 'Veri bekleniyor'}</small></div>
      <div class="dr-analiz__kpi"><span>En Yüksek Hız</span><strong>${a.enYuksekDks ? `${a.enYuksekDks} DKS` : '—'}</strong><small>${duzenAd}</small></div>
      <div class="dr-analiz__kpi"><span>Genel Doğruluk</span><strong>%${isabet}</strong><small>${a.toplamHata.toLocaleString('tr-TR')} toplam hata</small></div>
    `;

    if (a.toplamVurus < 5) {
      elAnalizYorum.textContent =
        'Derslerde yazmaya başladıkça her parmağınızın ortalama tepki süresi (ms) ve hata yaptığınız tuşlar burada otomatik birikir.';
      elParmakListe.innerHTML = '<p class="dr-analiz__bos">Henüz yeterli parmak verisi yok. Yukarıdaki dersten birkaç satır yazın.</p>';
      elTusListe.innerHTML = '<p class="dr-analiz__bos">Hatalı veya yavaş bastığınız tuşlar burada listelenecek.</p>';
      if (elZayifPratikBtn) elZayifPratikBtn.hidden = true;
      return;
    }

    const parmakSatirlari = Object.entries(PARMAK)
      .map(([no, ad]) => {
        const s = a.parmaklar[no];
        const toplam = s ? s.dogru + s.hata : 0;
        const ms = s && s.msAdet > 0 ? Math.round(s.toplamMs / s.msAdet) : 0;
        const dog = toplam > 0 ? Math.round((s.dogru / toplam) * 100) : 100;
        return { no: Number(no), ad, toplam, ms, dog, hata: s?.hata || 0 };
      })
      .filter((x) => x.toplam > 0)
      .sort((x, y) => y.ms - x.ms || x.dog - y.dog);

    const maxMs = Math.max(400, ...parmakSatirlari.map((x) => x.ms));
    elParmakListe.innerHTML = parmakSatirlari
      .map((p) => {
        const yuzde = Math.min(100, Math.max(12, Math.round((p.ms / maxMs) * 100)));
        const sinif = p.dog < 90 || p.ms > 340 ? 'yavas' : p.ms > 230 || p.dog < 96 ? 'orta' : 'iyi';
        return `<div class="dr-parmak-satir">
          <span class="dr-parmak-ad">${p.ad}</span>
          <div class="dr-parmak-ray" title="${p.ad}: ${p.ms} ms, %${p.dog} doğruluk"><div class="dr-parmak-dolgu dr-parmak-dolgu--${sinif}" style="width:${yuzde}%"></div></div>
          <span class="dr-parmak-veri"><strong>${p.ms || '—'} ms</strong> · %${p.dog}</span>
        </div>`;
      })
      .join('');

    const tusSatirlari = Object.entries(a.tuslar)
      .map(([ch, s]) => {
        const toplam = s.dogru + s.hata;
        const ms = s.msAdet > 0 ? Math.round(s.toplamMs / s.msAdet) : 0;
        const hataOrani = toplam > 0 ? s.hata / toplam : 0;
        const skor = s.hata * 120 + hataOrani * 400 + ms * 0.5;
        return { ch, hata: s.hata, toplam, ms, dog: Math.round((s.dogru / Math.max(1, toplam)) * 100), pAd: PARMAK[parmakBul(ch)] || '', skor };
      })
      .filter((x) => x.toplam >= 2 && (x.hata > 0 || x.ms > 260))
      .sort((x, y) => y.skor - x.skor)
      .slice(0, 8);

    if (tusSatirlari.length > 0) {
      elTusListe.innerHTML = tusSatirlari
        .map(
          (t) => `<div class="dr-tus-kart">
            <div class="dr-tus-kart__ust">
              <span class="dr-tus-kart__harf">${t.ch.toLocaleUpperCase('tr-TR')}</span>
              <span class="dr-tus-kart__rozet">${t.hata > 0 ? `${t.hata} hata` : `${t.ms} ms`}</span>
            </div>
            <div class="dr-tus-kart__meta">%${t.dog} · ${t.ms ? `${t.ms} ms` : '—'}</div>
            <div class="dr-tus-kart__meta">${t.pAd}</div>
          </div>`
        )
        .join('');
      if (elZayifPratikBtn) elZayifPratikBtn.hidden = false;
    } else {
      elTusListe.innerHTML = '<p class="dr-analiz__bos">Harika! Şu ana kadar belirgin hatalı veya yavaş tuşunuz yok.</p>';
      if (elZayifPratikBtn) elZayifPratikBtn.hidden = true;
    }

    const enYavasParmak = parmakSatirlari[0];
    const enZayifTuslar = tusSatirlari.slice(0, 3).map((t) => t.ch.toLocaleUpperCase('tr-TR')).join(', ');
    elAnalizYorum.innerHTML =
      enYavasParmak && enZayifTuslar
        ? `<strong>Gelişim Önerisi:</strong> En yavaş çalışan parmağınız <strong>${enYavasParmak.ad}</strong> (${enYavasParmak.ms} ms · %${enYavasParmak.dog}). Özellikle <strong>${enZayifTuslar}</strong> tuşlarına odaklanmak genel hızınızı en hızlı şekilde artıracaktır.`
        : enYavasParmak
          ? `<strong>Gelişim Önerisi:</strong> <strong>${enYavasParmak.ad}</strong> parmağınız ortalama ${enYavasParmak.ms} ms ile diğer parmaklarınıza göre daha yavaş; bu parmağın tuşlarında düzenli tekrar yapın.`
          : 'Dengeli bir parmak ritminiz var; bir sonraki derse geçerek hızınızı artırabilirsiniz.';
  }

  function seviyeAnahtari(d: Ders, sIdx: number): string {
    return `${d.id}:s${sIdx + 1}`;
  }

  function dersMetinKimligi(): string {
    return `ders-${aktifDers.id}:${aktifSeviyeIdx + 1}`;
  }

  function istanbulBugun(): string {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function yeniIstekId(): string {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.floor(Math.random() * 16);
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function yerelSayacOku(): YerelDersSayacKaydi[] {
    try {
      const parsed = JSON.parse(localStorage.getItem(STATS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function yerelSayacOzeti(mid: string): { bugun: number; toplam: number } {
    const bugunStr = istanbulBugun();
    const liste = yerelSayacOku().filter((k) => k.metinId === mid);
    return {
      bugun: liste.filter((k) => k.gun === bugunStr).length,
      toplam: liste.length,
    };
  }

  async function dersSayaciniGuncelle() {
    if (!elSayac) return;
    const mid = dersMetinKimligi();
    const yerel = yerelSayacOzeti(mid);
    const yaz = (bugun: number, toplam: number) => {
      elSayac.textContent = `Bu seviye · Bugün: ${bugun.toLocaleString('tr-TR')} · Toplam: ${toplam.toLocaleString('tr-TR')}`;
    };
    yaz(yerel.bugun, yerel.toplam);
    try {
      const r = await fetch(`${KLAVYE_API}?metinId=${encodeURIComponent(mid)}`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!r.ok) return;
      const data = await r.json();
      if (ozelPratik || mid !== dersMetinKimligi()) return;
      if (data?.secili && Number(data.secili.toplam) >= yerel.toplam) {
        yaz(Number(data.secili.bugun) || 0, Number(data.secili.toplam) || 0);
      }
      void platformSayacYenile();
    } catch {
      /* çevrimdışıysa yerel sayaç gösterilmeye devam eder */
    }
  }

  async function dersBaslangicSayaciKaydet() {
    if (seviyeSayildi) return;
    seviyeSayildi = true;
    void aracKullanildi('on-parmak-dersler');
    const mid = dersMetinKimligi();
    const istekId = yeniIstekId();
    const kayitlar = yerelSayacOku();
    kayitlar.push({ id: istekId, gun: istanbulBugun(), metinId: mid });
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(kayitlar.slice(-500)));
    } catch {
      /* depolama doluysa geç */
    }
    void dersSayaciniGuncelle();
    try {
      const r = await fetch(KLAVYE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ istekId, metinId: mid, hataOrani: 0, net: 0, basarili: false }),
        signal: AbortSignal.timeout(4000),
      });
      if (r.ok) {
        void dersSayaciniGuncelle();
        void platformSayacYenile();
      }
    } catch {
      /* çevrimdışıysa yerel kayıt yeterlidir */
    }
  }

  function ilerlemeOku(): Record<string, DersKaydi> {
    try {
      return JSON.parse(localStorage.getItem(PROG_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function ilerlemeKaydet(key: string, dks: number, dogruluk: number) {
    const tum = ilerlemeOku();
    const yildiz = dogruluk >= 96 && dks >= 25 ? 3 : dogruluk >= 90 ? 2 : 1;
    const eski = tum[key];
    const oncekiSeri = Math.min(TEMIZ_TUR_HEDEFI, eski?.temizSeri ?? 0);
    const temizSeri = oncekiSeri === TEMIZ_TUR_HEDEFI || dogruluk >= DOGRULUK_HEDEFI
      ? Math.min(TEMIZ_TUR_HEDEFI, oncekiSeri + 1) : 0;
    tum[key] = {
      yildiz: Math.max(eski?.yildiz ?? 0, yildiz),
      enIyiDks: Math.max(eski?.enIyiDks ?? 0, dks),
      dogruluk: Math.max(eski?.dogruluk ?? 0, dogruluk),
      deneme: (eski?.deneme ?? 0) + 1,
      sonTarih: new Date().toISOString().slice(0, 10),
      temizSeri,
    };
    try {
      localStorage.setItem(PROG_KEY, JSON.stringify(tum));
    } catch {
      /* geç */
    }
    return temizSeri;
  }

  function kbCiz() {
    const rows = KLAVYE[duzen];
    elKb.innerHTML = '';
    for (const r of rows) {
      const div = document.createElement('div');
      div.className = 'op-kb__row';
      for (const t of r) {
        const s = document.createElement('span');
        s.className = `op-kb__key op-kb__p${t.p}${t.genis ? ' op-kb__key--space' : ''}`;
        s.dataset.key = t.ch;
        s.textContent = t.label ?? t.ch.toLocaleUpperCase('tr-TR');
        div.append(s);
      }
      elKb.append(div);
    }
    const shiftSirasi = document.createElement('div');
    shiftSirasi.className = 'op-kb__row dr-shift-sirasi';
    for (const taraf of ['sol', 'sağ']) {
      const shift = document.createElement('span');
      shift.className = 'op-kb__key dr-shift';
      shift.dataset.shift = taraf;
      shift.textContent = taraf === 'sol' ? 'Sol Shift' : 'Sağ Shift';
      shiftSirasi.append(shift);
    }
    elKb.append(shiftSirasi);
    siradakiVurgula();
  }

  function siradakiVurgula() {
    elKb.querySelectorAll('.is-next, .is-modifier').forEach((e) => e.classList.remove('is-next', 'is-modifier'));
    const ch = aktifMetin[konum];
    eller.goster(ch || '',duzen);
    if (!sahne || sahneDuzen !== duzen) {
      elKbSahne.innerHTML = '';
      sahne = sahneOlustur(elKbSahne, duzen);
      sahneDuzen = duzen;
    }
    sahne?.goster(ch || '');
    elParmakIsaretleri.forEach((isaret) => isaret.classList.remove('is-aktif', 'is-yardimci'));
    elElRehberi.hidden = !ch || !sanalKlavyeAcik;
    if (!ch) return;
    const { tus, shift } = tusCoz(ch);
    if (tus) elKb.querySelector(`.op-kb__key[data-key="${CSS.escape(tus.ch)}"]`)?.classList.add('is-next');
    if (shift) elKb.querySelector(`[data-shift="${shift}"]`)?.classList.add('is-modifier');
    elParmakIsaretleri.forEach((isaret) => {
      if (Number(isaret.dataset.parmak) === tus?.p) isaret.classList.add('is-aktif');
      if (Number(isaret.dataset.parmak) === (shift === 'sol' ? 1 : shift === 'sağ' ? 9 : 0)) isaret.classList.add('is-yardimci');
    });
    elTusIpucu.textContent = ch === ' ' ? 'Boşluk' : ch;
    elIpucu.textContent = tus ? `Parmak: ${PARMAK[tus.p]}${shift ? ` + ${shift} Shift` : ''}` : 'Bu işaretin konumu klavye düzenine göre değişebilir.';
  }

  function hedefCiz() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < aktifMetin.length; i++) {
      const span = document.createElement('span');
      span.textContent = aktifMetin[i];
      if (i < konum) span.className = 'dr-ch--ok';
      else if (i === konum) span.className = 'dr-ch--cur';
      frag.append(span);
    }
    elHedef.replaceChildren(frag);
    const imlec = elHedef.querySelector<HTMLElement>('.dr-ch--cur');
    if (imlec) elHedef.scrollTop = imlec.offsetTop - imlec.offsetHeight;
    const oran = aktifMetin.length ? Math.round((konum / aktifMetin.length) * 100) : 0;
    elIlerleme.style.width = `${oran}%`;
    elIlerleme.parentElement?.setAttribute('aria-valuenow', String(oran));
  }

  function dersOzetiHesapla(d: Ders, prog: Record<string, DersKaydi>) {
    const kayitlar = d.seviyeler.map((_, idx) => prog[seviyeAnahtari(d, idx)]).filter(Boolean) as DersKaydi[];
    const tamam = kayitlar.length;
    const toplamYildiz = kayitlar.reduce((s, k) => s + (k.yildiz || 0), 0);
    const ortDks = tamam ? Math.round(kayitlar.reduce((s, k) => s + (k.enIyiDks || 0), 0) / tamam) : 0;
    const ortDogruluk = tamam ? Math.round(kayitlar.reduce((s, k) => s + (k.dogruluk || 0), 0) / tamam) : 0;
    const tamBitti = tamam === d.seviyeler.length;
    const zayif = kayitlar.some(tekrarGerekir);
    const durum: 'tamam' | 'zayif' | 'devam' | 'yeni' =
      tamBitti && !zayif ? 'tamam' : tamBitti && zayif ? 'zayif' : tamam > 0 ? 'devam' : 'yeni';
    return { tamam, toplamYildiz, ortDks, ortDogruluk, tamBitti, zayif, durum };
  }

  function seviyeOnerisiUret(liste: Ders[], prog: Record<string, DersKaydi>) {
    const kayitliSeviyeler = liste.flatMap((d) =>
      d.seviyeler.map((_, idx) => ({ d, idx, k: prog[seviyeAnahtari(d, idx)] }))
    );
    const tamamSeviye = kayitliSeviyeler.filter((x) => Boolean(x.k));
    const tamamDers = liste.filter((d) => d.seviyeler.every((_, idx) => Boolean(prog[seviyeAnahtari(d, idx)]))).length;
    const ileriBaslangic = liste.findIndex((d) => dersAsamasi(d) === 'İleri');
    const uygulamaBaslangic = liste.findIndex((d) => dersAsamasi(d) === 'Uygulama');
    const toplamYildiz = tamamSeviye.reduce((s, x) => s + (x.k?.yildiz ?? 0), 0);
    const ortDks = tamamSeviye.length
      ? Math.round(tamamSeviye.reduce((s, x) => s + (x.k?.enIyiDks ?? 0), 0) / tamamSeviye.length)
      : 0;
    const ortDogruluk = tamamSeviye.length
      ? Math.round(tamamSeviye.reduce((s, x) => s + (x.k?.dogruluk ?? 0), 0) / tamamSeviye.length)
      : 0;

    let duzey = 'Başlangıç · Ders 1 Önerilir';
    let neden = 'Henüz tamamlanmış seviye yok; Ders 1 (Temel Sıra Tuşları) ile başlamanız önerilir.';
    if (tamamDers === liste.length && ortDks >= 45 && ortDogruluk >= 95) {
      duzey = 'Sınav Hazır · 3 Dk Resmî Prova';
      neden = `${tamamDers}/${liste.length} ders, ortalama ${ortDks} DKS ve %${ortDogruluk} doğrulukla 3 dakikalık resmî sınav moduna hazırsınız.`;
    } else if (tamamDers >= ileriBaslangic && ortDogruluk >= 92) {
      duzey = 'İleri Düzey · Hız & Kâtiplik Kalıpları';
      neden = `Ortalama ${ortDks} DKS (%${ortDogruluk} doğruluk). İleri gruptaki geçiş ve dayanıklılık derslerine odaklanın.`;
    } else if (tamamDers >= uygulamaBaslangic) {
      duzey = 'Orta Düzey · Büyük Harf & Noktalama';
      neden = `${tamamDers} ders tamamlandı (ort. ${ortDks} DKS, %${ortDogruluk}). Büyük harf, noktalama ve akıcı kelime çalışın.`;
    } else if (tamamSeviye.length > 0 && ortDogruluk < 93) {
      duzey = 'Doğruluk Odaklı Tekrar';
      neden = `Ortalama doğruluk %${ortDogruluk}; hızdan önce doğruluğu %95 üzerine çıkarmak için zayıf seviyeleri tekrar etmeniz önerilir.`;
    } else if (tamamSeviye.length > 0) {
      duzey = 'Temel Gelişim · Üst ve Alt Sıra Geçişi';
      neden = `${tamamSeviye.length}/${kayitliSeviyeler.length} seviye tamamlandı (ort. ${ortDks} DKS, %${ortDogruluk}). Eksik derslerle devam edebilirsiniz.`;
    }

    if (elOzetTamamDers) elOzetTamamDers.textContent = `${tamamDers} / ${liste.length}`;
    if (elOzetTamamSeviye) elOzetTamamSeviye.textContent = `${tamamSeviye.length} / ${kayitliSeviyeler.length}`;
    if (elOzetOrtDks) elOzetOrtDks.textContent = tamamSeviye.length ? `${ortDks} DKS` : '—';
    if (elOzetOrtDogruluk) elOzetOrtDogruluk.textContent = tamamSeviye.length ? `%${ortDogruluk}` : '—';
    if (elOzetToplamYildiz) elOzetToplamYildiz.textContent = `${toplamYildiz} / ${kayitliSeviyeler.length * 3} ★`;
    if (elDuzeyEtiket) elDuzeyEtiket.textContent = duzey;
    if (elOneriNeden) elOneriNeden.textContent = neden;

    if (elZayifTekrarBtn) elZayifTekrarBtn.hidden = !tamamSeviye.some(({ k }) => k && tekrarGerekir(k));
  }

  function seviyeleriCiz() {
    const prog = ilerlemeOku();
    elSeviyeler.innerHTML = '';
    aktifDers.seviyeler.forEach((s, idx) => {
      const k = prog[seviyeAnahtari(aktifDers, idx)];
      const btn = document.createElement('button');
      btn.type = 'button';
      const tekrar = Boolean(k && tekrarGerekir(k));
      btn.className = `dr-sev${k ? (tekrar ? ' is-retry' : ' is-done') : ''}`;
      btn.setAttribute('aria-pressed', String(idx === aktifSeviyeIdx));
      btn.title = s.ad + (k ? ` · ${k.enIyiDks} DKS · %${k.dogruluk}` : '');
      btn.textContent = `Seviye ${idx + 1}${k ? (tekrar ? ' ↻' : ' ✓') : ''}`;
      btn.setAttribute('aria-label', `Seviye ${idx + 1}${k ? (tekrar ? ', tekrar önerilir' : ', pekişti') : ''}`);
      btn.addEventListener('click', () => {
        aktifSeviyeIdx = idx;
        seviyeYukle();
      });
      elSeviyeler.append(btn);
    });
  }

  function listeCiz() {
    const liste = dersListesiAl(duzen);
    const prog = ilerlemeOku();
    seviyeOnerisiUret(liste, prog);
    if (elMenuHead) {
      elMenuHead.className = `op-ph op-ph--${duzen}`;
    }
    const sorgu = (elDersAra?.value || '').trim().toLocaleLowerCase('tr-TR');
    elListe.innerHTML = '';
    const tumDersler = new Map<string, HTMLElement>();
    liste.forEach((d, idx) => {
      const oz = dersOzetiHesapla(d, prog);
      if (aktifFiltre === 'tamam' && !oz.tamBitti) return;
      if (aktifFiltre === 'eksik' && oz.durum === 'tamam') return;
      if (sorgu) {
        const hedef = `${d.baslik} ${d.tuslar} ${d.aciklama}`.toLocaleLowerCase('tr-TR');
        if (!hedef.includes(sorgu)) return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      const sinifDurum = oz.durum === 'tamam' ? ' is-done' : oz.durum === 'zayif' ? ' is-weak' : '';
      btn.className = `dr-item${sinifDurum}${d.id === aktifDers.id ? ' is-active' : ''}`;
      const kisaAd = d.baslik.replace(/^Ders\s+\d+:\s*/i, '');
      const durumIkon = oz.durum === 'tamam' ? '✓' : oz.durum === 'zayif' ? '↻' : oz.durum === 'devam' ? `${oz.tamam}/${d.seviyeler.length}` : '›';
      btn.title = `${d.baslik} · Tuşlar: ${d.tuslar}`;
      btn.setAttribute('aria-current', d.id === aktifDers.id ? 'true' : 'false');
      btn.innerHTML = `<span class="dr-item__no" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span><span class="dr-item__ad"><span class="visually-hidden">Ders ${idx + 1}: </span>${kisaAd}</span><span class="dr-item__durum">${durumIkon}</span>`;
      btn.addEventListener('click', () => dersSec(d));
      const asama = dersAsamasi(d);
      if (!tumDersler.has(asama)) {
        const grup = document.createElement('section');
        const baslik = document.createElement('h3');
        baslik.className = 'dr-asama';
        baslik.textContent = asama;
        grup.append(baslik);
        tumDersler.set(asama, grup);
      }
      tumDersler.get(asama)!.append(btn);
    });
    for (const asama of ['Temel', 'Uygulama', 'İleri']) {
      const grup = tumDersler.get(asama);
      if (grup) elListe.append(grup);
    }
    if (!elListe.children.length) {
      elListe.innerHTML = '<p class="dr-aciklama" style="padding:12px;">Bu filtrede ders bulunmuyor.</p>';
    }
  }

  function seviyeYukle(odakla = true) {
    dersSaatDurdur();
    const sev = aktifDers.seviyeler[aktifSeviyeIdx] ?? aktifDers.seviyeler[0];
    const kayit = ilerlemeOku()[seviyeAnahtari(aktifDers, aktifSeviyeIdx)];
    const tur = dersTuru(aktifDers, aktifSeviyeIdx, kayit?.deneme ?? 0);
    aktifMetin = tur.metin;
    turUzantisi = kayit?.deneme ?? 0;
    ozelPratik = false;
    konum = 0;
    eller.sifirla();
    hata = 0;
    hataliKonumlar.clear();
    baslangic = 0;
    sonVurusMs = 0;
    seviyeSayildi = false;
    dersVuruslar = [];
    const seviyeAdi = tur.odak.length ? sev.ad.replace(/\s+\([^)]*\)$/, '') : sev.ad;
    elBaslik.textContent = `${aktifDers.baslik} — ${seviyeAdi}`;
    elAciklama.textContent = aktifDers.aciklama;
    elTur.textContent = `${dersAsamasi(aktifDers)} · ${aktifMetin.split(/\s+/).length} grup · En az 1 dk · Pekiştirme ${kayit?.temizSeri ?? 0}/${TEMIZ_TUR_HEDEFI}`;
    elOdak.textContent = tur.odak.length ? `Odak ${tur.odak.join(' · ')}. ${tur.yonerge}` : tur.yonerge;
    elDks.textContent = '0';
    elDogruluk.textContent = '%100';
    elHata.textContent = '0';
    yeniYaziSesi();
    elSonuc.hidden = true;
    elGiris.value = '';
    elGiris.disabled = false;
    seviyeleriCiz();
    hedefCiz();
    siradakiVurgula();
    void dersSayaciniGuncelle();
    if (odakla) elGiris.focus();
  }

  function dersSec(d: Ders, odakla = true) {
    aktifDers = d;
    aktifSeviyeIdx = 0;
    listeCiz();
    seviyeYukle(odakla);
  }

  function vurusIsle() {
    const val = elGiris.value.normalize('NFC');
    if (!val) return;
    elGiris.value = '';
    if (elGiris.disabled || [...val].length !== 1) return;
    if (!ozelPratik && !seviyeSayildi) void dersBaslangicSayaciKaydet();
    const son = val;
    const { tus } = tusCoz(son);
    const basilanTus = elKb.querySelector<HTMLElement>(
      `.op-kb__key[data-key="${CSS.escape(tus?.ch ?? son)}"]`
    );
    if (basilanTus) {
      basilanTus.classList.add('is-pressed');
      window.setTimeout(() => basilanTus.classList.remove('is-pressed'), 130);
    }
    const simdiMs = performance.now();
    if (!baslangic) {
      baslangic = simdiMs;
      dersSaatBaslat();
    }
    const gecikmeMs = sonVurusMs ? Math.round(simdiMs - sonVurusMs) : 0;
    sonVurusMs = simdiMs;

    const beklenen = aktifMetin[konum];
    eller.say(son,beklenen === undefined ? undefined : son === beklenen,duzen);
    gunlukTusSay(localStorage, beklenen === undefined ? undefined : son === beklenen);
    if (gecikmeMs >= 15 && gecikmeMs <= 2000 && beklenen) {
      dersVuruslar.push({
        key: son,
        dtMs: gecikmeMs,
        sn: baslangic ? Math.floor((simdiMs - baslangic) / 1000) : 0,
        beklenen,
        dogru: son === beklenen,
      });
    }
    if (son === beklenen) {
      vurusAnalizKaydet(beklenen, true, gecikmeMs);
      konum++;
      dersTusSesiCal(true);
    } else {
      vurusAnalizKaydet(beklenen, false, gecikmeMs);
      hataliKonumlar.add(konum);
      hata++;
      dersTusSesiCal(false);
      elHedef.classList.add('is-shake');
      window.setTimeout(() => elHedef.classList.remove('is-shake'), 180);
    }
    const gecenDk = Math.max((performance.now() - baslangic) / 60000, 1 / 60);
    const dks = Math.round(konum / 5 / gecenDk);
    const dogruluk = Math.floor((konum / Math.max(1, konum + hata)) * 100);
    elDks.textContent = String(dks);
    elDogruluk.textContent = `%${dogruluk}`;
    elHata.textContent = String(hata);
    if (!ozelPratik && konum >= aktifMetin.length && performance.now() - baslangic < DERS_MIN_SURE_MS) {
      aktifMetin += ` ${dersTuru(aktifDers, aktifSeviyeIdx, ++turUzantisi).metin}`;
      elTur.textContent = `${dersAsamasi(aktifDers)} · ${aktifMetin.split(/\s+/).length} grup · En az 1 dk · Devam et`;
    }
    hedefCiz();
    siradakiVurgula();
    if (konum % 5 === 0 || son !== beklenen) analizCiz();

    if (konum >= aktifMetin.length) {
      dersSaatDurdur();
      elGiris.disabled = true;
      const temizSeri = ozelPratik ? 0 : ilerlemeKaydet(seviyeAnahtari(aktifDers, aktifSeviyeIdx), dks, dogruluk);
      const aDepo = analizOnbellekAl();
      aDepo[duzen].oturumSayisi += 1;
      aDepo[duzen].enYuksekDks = Math.max(aDepo[duzen].enYuksekDks, dks);
      bekleyenAnaliziYaz();
      if (dersVuruslar.length > 0) {
        try {
          telemetriVuruslariKaydet(localStorage, duzen, dersVuruslar);
        } catch {
          /* geç */
        }
      }
      analizCiz();
      try {
        const detay: { hedef: string; yazilan: string; durum: string }[] = [];
        const hataliKelimeler: { beklenen: string; yazilan: string }[] = [];
        const re = /\S+/g;
        let match: RegExpExecArray | null;
        while ((match = re.exec(aktifMetin)) !== null) {
          const w = match[0];
          const wEnd = match.index + w.length;
          let bad = false;
          for (let idx = match.index; idx < wEnd; idx++) {
            if (hataliKonumlar.has(idx)) { bad = true; break; }
          }
          detay.push({ hedef: w, yazilan: bad ? '' : w, durum: bad ? 'yanlis' : 'dogru' });
          if (bad && hataliKelimeler.length < 40) hataliKelimeler.push({ beklenen: w, yazilan: '(ders hatası)' });
        }
        hataliCalismaKaydet(localStorage, detay, undefined, duzen);
        const gecmis = JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]');
        gecmis.unshift({
          tarih: new Date().toISOString(),
          grup: `Dersler (${duzen.toUpperCase()})`,
          metin: `${aktifDers.baslik} · ${aktifDers.seviyeler[aktifSeviyeIdx]?.ad ?? ''}`,
          sure: Math.max(1, Math.round((performance.now() - baslangic) / 1000)),
          net: Math.max(0, Math.round(konum / 5) - hata),
          dogru: Math.max(0, Math.round(konum / 5) - hata),
          hatali: hata,
          atlanan: 0,
          dks,
          dogruluk,
          basarili: dogruluk >= DOGRULUK_HEDEFI,
          klavye: duzen,
          stil: 'klasik',
          tur: 'ders',
          imla: 'imlasiz',
          hataliKelimeler,
        });
        localStorage.setItem('657:onparmak:gecmis', JSON.stringify(gecmis.slice(0, GECMIS_KAYIT_SINIRI)));
      } catch {}
      const yildiz = dogruluk >= 96 && dks >= 25 ? 3 : dogruluk >= 90 ? 2 : 1;
      const sonrakiVar = aktifSeviyeIdx + 1 < aktifDers.seviyeler.length;
      const siraliDersler = dersListesiAl(duzen);
      const sonrakiDers = siraliDersler[siraliDersler.indexOf(aktifDers) + 1];
      const hedefeUlasti = dogruluk >= DOGRULUK_HEDEFI;
      const pekisti = temizSeri === TEMIZ_TUR_HEDEFI;
      const sonucNotu = ozelPratik ? 'Zayıf tuş oturumu analizine eklendi.' : pekisti ? 'Seviye pekişti.' : hedefeUlasti
        ? `Bir tur daha %${DOGRULUK_HEDEFI} doğruluğa ulaş.` : `Pekiştirme için %${DOGRULUK_HEDEFI} doğrulukla tekrar yaz.`;
      if (!ozelPratik) elTur.textContent = `${dersAsamasi(aktifDers)} · ${aktifMetin.split(/\s+/).length} grup · Pekiştirme ${temizSeri}/${TEMIZ_TUR_HEDEFI}`;
      elSonuc.innerHTML = `
        <div role="status"><strong>${ozelPratik ? 'Özel pratik tamamlandı' : 'Tur tamamlandı'} ${'★'.repeat(yildiz)}${'☆'.repeat(3 - yildiz)}</strong>
          · ${dks} DKS · %${dogruluk} doğruluk · ${hata} hata
          <p>${sonucNotu}</p>
        </div>
        <div class="dr-sonuc-eylemler">
          <button type="button" class="${pekisti ? 'op-kb-btn' : 'op-btn-primary'}" data-d-tekrar>${ozelPratik ? 'Derse Dön' : 'Turu Tekrarla'}</button>
          ${!ozelPratik && (sonrakiVar || sonrakiDers) ? `<button type="button" class="${pekisti ? 'op-btn-primary' : 'op-kb-btn'}" data-d-sonraki>${sonrakiVar ? 'Sonraki Seviye' : 'Sonraki Ders'}</button>` : ''}
        </div>`;
      elSonuc.hidden = false;
      const tekrar = elSonuc.querySelector<HTMLButtonElement>('[data-d-tekrar]');
      tekrar?.addEventListener('click', () => seviyeYukle());
      const sonraki = elSonuc.querySelector<HTMLButtonElement>('[data-d-sonraki]');
      sonraki?.addEventListener('click', () => {
        if (sonrakiVar) {
          aktifSeviyeIdx++;
          seviyeYukle();
        } else if (sonrakiDers) dersSec(sonrakiDers);
      });
      (pekisti && sonraki ? sonraki : tekrar)?.focus();
      listeCiz();
      seviyeleriCiz();
    }
  }
  elGiris.addEventListener('input', (olay) => {
    if (!(olay as InputEvent).isComposing) vurusIsle();
  });
  elGiris.addEventListener('compositionend', vurusIsle);

  elDuzenBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      duzen = (btn.dataset.dDuzen as 'f' | 'q' | 'e') || 'f';
      const elBaslik = document.querySelector('[data-d-baslik]');
      if (elBaslik) elBaslik.textContent = `${duzen.toUpperCase()} klavye dersleri`;
      tercihKaydet({ klavye: duzen });
      elDuzenBtns.forEach((b) => {
        const aktif = b === btn;
        b.setAttribute('aria-pressed', String(aktif));
        b.classList.toggle('btn--quiet', !aktif);
      });
      kbCiz();
      dersSec(dersListesiAl(duzen)[0]);
      analizCiz();
    })
  );

  elSifirla.addEventListener('click', () => seviyeYukle());
  elBastanBasla?.addEventListener('click', () => {
    const duzenAd = duzen === 'q' ? 'Q Klavye' : duzen === 'e' ? 'E Klavye' : 'F Klavye';
    if (!window.confirm(`${duzenAd} için tüm ders ilerlemeniz, yıldızlarınız ve birikmiş tuş/parmak istatistikleriniz sıfırlanıp Ders 1'den başlansın mı?`)) {
      return;
    }
    const prog = ilerlemeOku();
    for (const key of Object.keys(prog)) {
      if (key.startsWith(`${duzen}-`)) delete prog[key];
    }
    try {
      localStorage.setItem(PROG_KEY, JSON.stringify(prog));
    } catch {
      /* geç */
    }
    const aDepo = analizOnbellekAl();
    aDepo[duzen] = bosDuzenAnaliz();
    bekleyenZayifTuslar.clear();
    analizYaz(aDepo);
    dersSec(dersListesiAl(duzen)[0]);
    analizCiz();
  });

  window.addEventListener('pagehide', bekleyenAnaliziYaz);

  elZayifPratikBtn?.addEventListener('click', () => {
    const a = analizOku()[duzen];
    const zayiflar = Object.entries(a.tuslar)
      .filter(([, s]) => s.hata > 0 || (s.msAdet > 0 && s.toplamMs / s.msAdet > 260))
      .sort(([, x], [, y]) => y.hata * 120 + (y.msAdet ? y.toplamMs / y.msAdet : 0) - (x.hata * 120 + (x.msAdet ? x.toplamMs / x.msAdet : 0)))
      .slice(0, 6)
      .map(([ch]) => ch);
    if (!zayiflar.length) return;
    const bloklar: string[] = [];
    for (let i = 0; i < 10; i++) {
      let k = '';
      for (let j = 0; j < 4; j++) {
        k += zayiflar[(i + j * 2) % zayiflar.length];
      }
      bloklar.push(k);
    }
    dersSaatDurdur();
    ozelPratik = true;
    aktifMetin = bloklar.join(' ');
    konum = 0;
    eller.sifirla();
    hata = 0;
    hataliKonumlar.clear();
    baslangic = 0;
    sonVurusMs = 0;
    seviyeSayildi = false;
    dersVuruslar = [];
    elBaslik.textContent = `Özel Zayıf Tuş Pratiği (${zayiflar.map((c) => c.toLocaleUpperCase('tr-TR')).join(', ')})`;
    elAciklama.textContent = 'En çok hata yaptığınız veya en yavaş bastığınız tuşlardan otomatik üretilen özel hız alıştırması.';
    elTur.textContent = `Özel pratik · ${aktifMetin.length} vuruş`;
    elOdak.textContent = `Odak ${zayiflar.map((harf) => harf === ' ' ? 'boşluk' : harf).join(' · ')}`;
    if (elSayac) elSayac.textContent = 'Özel pratik';
    elDks.textContent = '0';
    elDogruluk.textContent = '%100';
    elHata.textContent = '0';
    yeniYaziSesi();
    elSonuc.hidden = true;
    elGiris.value = '';
    elGiris.disabled = false;
    hedefCiz();
    siradakiVurgula();
    elGiris.scrollIntoView({ behavior: 'smooth', block: 'center' });
    elGiris.focus();
  });
  elDersAra?.addEventListener('input', () => listeCiz());

  elFiltreBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      aktifFiltre = (btn.dataset.dFiltre as 'tumu' | 'tamam' | 'eksik') || 'tumu';
      elFiltreBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      listeCiz();
    })
  );

  function eksikDerseGit(yalnizZayif = false) {
    const liste = dersListesiAl(duzen);
    const prog = ilerlemeOku();
    for (const d of liste) {
      for (let sIdx = 0; sIdx < d.seviyeler.length; sIdx++) {
        const k = prog[seviyeAnahtari(d, sIdx)];
        const uygun = yalnizZayif ? Boolean(k && tekrarGerekir(k)) : !k || k.temizSeri === 1;
        if (uygun) {
          aktifDers = d;
          aktifSeviyeIdx = sIdx;
          listeCiz();
          seviyeYukle();
          return;
        }
      }
    }
  }

  elSiradakiEksikBtn?.addEventListener('click', () => eksikDerseGit(false));
  elZayifTekrarBtn?.addEventListener('click', () => eksikDerseGit(true));

  function tamEkranAktifMi(): boolean {
    return document.fullscreenElement === elSahne || fallbackTamEkran;
  }

  function tamEkranArayuzGuncelle() {
    const aktif = tamEkranAktifMi();
    elSahne.classList.toggle('is-tamekran', fallbackTamEkran);
    eller.yenile();
    if (elTamEkranBtn) {
      elTamEkranBtn.setAttribute('aria-pressed', String(aktif));
      elTamEkranBtn.classList.toggle('dr-tamekran-btn--aktif', aktif);
      elTamEkranBtn.textContent = aktif ? '✕ Tam Ekrandan Çık (Esc)' : 'Tam ekran';
      elTamEkranBtn.title = aktif ? 'Tam ekrandan çık (Esc)' : 'Ders alanını tam ekranda aç';
    }
  }

  async function tamEkranaGir() {
    tamEkranaGiren = true;
    if (elSahne.requestFullscreen) {
      try {
        await elSahne.requestFullscreen();
        tamEkranArayuzGuncelle();
        elGiris.focus();
        return;
      } catch {
        /* Tarayıcı engellediyse CSS tam ekran moduna geç (ör. iOS veya kısıtlı ortam) */
      }
    }
    fallbackTamEkran = true;
    tamEkranArayuzGuncelle();
    elGiris.focus();
  }

  async function tamEkrandanCik(odakDondur = true) {
    const cikiliyor = tamEkranAktifMi();
    fallbackTamEkran = false;
    if (document.fullscreenElement === elSahne) {
      try {
        await document.exitFullscreen();
      } catch {
        /* geç */
      }
    }
    tamEkranArayuzGuncelle();
    if (cikiliyor && odakDondur) elTamEkranBtn?.focus();
    tamEkranaGiren = false;
  }

  elTamEkranBtn?.addEventListener('click', () => {
    if (tamEkranAktifMi()) void tamEkrandanCik();
    else void tamEkranaGir();
  });

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement !== elSahne) {
      fallbackTamEkran = false;
      tamEkranArayuzGuncelle();
      if (tamEkranaGiren) {
        tamEkranaGiren = false;
        elTamEkranBtn?.focus();
      }
    } else {
      tamEkranArayuzGuncelle();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fallbackTamEkran) {
      e.preventDefault();
      void tamEkrandanCik();
    }
  });

  kbCiz();
  dersSec(dersListesiAl(duzen)[0], false);
  analizCiz();
}
