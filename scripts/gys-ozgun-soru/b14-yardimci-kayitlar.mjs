// 3071, 4982, 2577, 492 ve 5275 için süre, ceza ve hatırlatma kartı kayıtları.
// Metinler public/dosyalar/gys-mevzuat/ altındaki resmî kanun metninden alındı.
// Çalıştırma: node scripts/gys-ozgun-soru/b14-yardimci-kayitlar.mjs  (yeniden çalıştırmak kayıtları günceller, çoğaltmaz)
import fs from 'node:fs';
import path from 'node:path';
import { loadAllRecords, DATA_DIR } from '../../local-inceleme/kayitlar.mjs';
import { denetle, soruSayaci } from '../../local-inceleme/kurallar.mjs';

const U = (k) => `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${k}&MevzuatTur=1&MevzuatTertip=5`;
const SURUM = '2025-08-20';
const B = { 3071: ['3071:dilekce'], 4982: ['4982:bilgi-edinme'], 492: ['492:harclar'], 5275: ['5275:infaz'], 5070: ['5070:e-imza'], 2576: ['2576:bim-idare-vergi'], '2577a': ['2577:birinci-bolum'], '2577b': ['2577:ikinci-ucuncu-bolum'], 2577: ['2577:birinci-bolum', '2577:ikinci-ucuncu-bolum'] };
const IS = 'Özel istisna öngörülmemiştir.';

// id, kanun, bolumler, madde, konu, sure, birim, baslangic, istisna
const S = (id, kanun, bol, madde, konu, sure, birim, baslangic, istisna = IS) =>
  ({ id: 'sur-oz-' + id, bolumler: B[bol], kanun, madde, konu, sure, birim, baslangic, istisna, mevzuatUrl: U(kanun), surum: SURUM });
const sureler = [
  S('3071-8', '3071', 3071, '3071 s.K. m.8', 'TBMM Dilekçe Komisyonunun gönderilen dilekçeyi incelemesi ve karara bağlaması', 'altmış', 'Gün', 'Dilekçenin TBMM Dilekçe Komisyonuna gönderilmesinden itibaren', 'İlgili kamu kurum ve kuruluşları Komisyonca gönderilen dilekçeleri otuz gün içinde cevaplandırır.'),
  S('3071-8b', '3071', 3071, '3071 s.K. m.8', 'Kamu kurumlarının TBMM Dilekçe Komisyonunca gönderilen dilekçeleri cevaplandırması', 'otuz', 'Gün', 'Dilekçenin Komisyon tarafından kuruma gönderilmesinden itibaren'),
  S('4982-11', '4982', 4982, '4982 s.K. m.11', 'Kurum ve kuruluşların bilgi edinme başvurusu üzerine istenen bilgi veya belgeye erişimi sağlaması', 'on beş', 'İş Günü', 'Bilgi edinme başvurusunun yapılmasından itibaren', 'Bilgi veya belge kurum içindeki başka birimden sağlanacaksa, başka kurumun görüşü alınacaksa ya da başvuru birden fazla kurumu ilgilendiriyorsa süre otuz iş günüdür.'),
  S('4982-11b', '4982', 4982, '4982 s.K. m.11', 'Bilgi edinme başvurusunda erişim süresinin uzatıldığının ve gerekçesinin başvuru sahibine yazılı bildirilmesi', 'on beş', 'İş Günü', 'Onbeş iş günlük sürenin bitiminden önce bildirilmelidir', 'Uzatılan süre en çok otuz iş günüdür.'),
  S('4982-11c', '4982', 4982, '4982 s.K. m.11', 'Erişim maliyet tutarını ödemesi için başvuru sahibine tanınan süre; ödenmezse talepten vazgeçmiş sayılır', 'on beş', 'İş Günü', 'Maliyet tutarının idare tarafından başvuru sahibine bildirilmesinden itibaren (bu bildirimle onbeş iş günlük erişim süresi kesilir)'),
  S('4982-13', '4982', 4982, '4982 s.K. m.13', 'Bilgi edinme isteği reddedilen başvuru sahibinin yargı yoluna başvurmadan önce Bilgi Edinme Değerlendirme Kuruluna itiraz etmesi', 'on beş', 'Gün', 'Reddedilen kararın tebliğinden itibaren', 'Kurula itiraz, başvuru sahibinin idari yargıya başvurma süresini durdurur.'),
  S('4982-13b', '4982', 4982, '4982 s.K. m.13', 'Bilgi Edinme Değerlendirme Kurulunun itiraz üzerine kararını vermesi', 'otuz', 'İş Günü', 'İtirazın Kurula ulaşmasından itibaren'),
  S('4982-13c', '4982', 4982, '4982 s.K. m.13', 'Kurum ve kuruluşların Bilgi Edinme Değerlendirme Kurulunun istediği bilgi veya belgeyi vermesi', 'on beş', 'İş Günü', 'Kurulun talebinden itibaren'),
  S('4982-14', '4982', 4982, '4982 s.K. m.14', 'Bilgi Edinme Değerlendirme Kurulu üyelerinin görev süresi', 'dört', 'Yıl', 'Üyenin göreve başlamasından itibaren', 'Görev süresi sona erenler yeniden seçilebilir.'),
  S('4982-21', '4982', 4982, '4982 s.K. m.21', 'Kamu yararının gerektirdiği hâllerde kişisel bilgi veya belgenin açıklanmadan önce ilgili kişiye haber verilmesi', 'en az yedi', 'Gün', 'Bilgi veya belgenin açıklanacağı tarihten önce ilgili kişiye yazılı rıza istenmek üzere bildirimle', 'İlgili kişiden yazılı rıza alınması esastır.'),
  S('2577-6', '2577', '2577a', '2577 İYUK m.6', 'Harç veya posta ücreti verilmeden ya da eksik verilerek açılan davada eksikliğin tamamlanması', 'otuz', 'Gün', 'Eksikliğin ilgiliye tebliğinden itibaren'),
  S('2577-6b', '2577', '2577a', '2577 İYUK m.6', 'İdare veya vergi mahkemesi bulunmayan yerlerde asliye hukuk hâkimliği gibi diğer yerlere verilen dava dilekçesinin ilgili mahkeme başkanlığına gönderilmesi', 'üç', 'Gün', 'Dilekçenin verildiği yerde kaydedilmesinden itibaren (taahhütlü olarak)'),
  S('2577-7b', '2577', '2577a', '2577 İYUK m.7', 'Adresi belli olmayanlara ilanla bildirim yapılan hâllerde dava açma süresinin işlemeye başlaması', 'on beş', 'Gün', 'Son ilan tarihini izleyen günden itibaren onbeş gün sonra', 'Özel kanununda aksine hüküm varsa o hüküm uygulanır.'),
  S('2577-8', '2577', '2577a', '2577 İYUK m.8', 'Sürelerin çalışmaya ara verme (adli tatil) zamanına rastlaması hâlinde uzama', 'yedi', 'Gün', 'Ara vermenin sona erdiği günü izleyen tarihten itibaren', 'Sürenin son günü tatil gününe rastlarsa süre tatili izleyen çalışma gününün bitimine kadar uzar.'),
  S('2577-10', '2577', '2577a', '2577 İYUK m.10', 'İlgilinin idareden bir işlem yapılmasını istemesi üzerine idarenin cevap vermesi; cevap verilmezse istek reddedilmiş sayılır', 'otuz', 'Gün', 'İdari makama başvuru tarihinden itibaren', 'Cevap kesin değilse ilgili kesin cevabı bekleyebilir; bekleme süresi başvurudan itibaren dört ayı geçemez.'),
  S('2577-10b', '2577', '2577a', '2577 İYUK m.10', 'Otuz günün bitiminden sonra idarece verilen cevap üzerine dava açma süresi', 'altmış', 'Gün', 'Cevabın tebliğinden itibaren', 'Dava açılmaması veya davanın süreden reddi hâllerinde uygulanır.'),
  S('2577-13', '2577', '2577a', '2577 İYUK m.13', 'İdari eylemlerden hakları ihlal edilenlerin dava açmadan önce idareye başvurması', 'bir / beş', 'Yıl', 'Eylemin yazılı bildirim veya başka suretle öğrenildiği tarihten itibaren bir yıl; her hâlde eylem tarihinden itibaren beş yıl', 'Görevsiz adli yargıda açılan tam yargı davasının görev yönünden reddi hâlinde sonradan açılacak davada idareye başvurma şartı aranmaz.'),
  S('2577-16', '2577', '2577a', '2577 İYUK m.16', 'Tarafların kendilerine yapılan tebliğlere karşı cevap vermesi', 'otuz', 'Gün', 'Tebliğ tarihinden itibaren', 'Haklı sebeplerle, istek üzerine mahkeme kararıyla otuz günü geçmemek ve bir defaya mahsus olmak üzere uzatılabilir.'),
  S('2577-17', '2577', '2577a', '2577 İYUK m.17', 'Duruşma davetiyelerinin taraflara gönderilmesi', 'en az otuz', 'Gün', 'Duruşma gününden önce', IS),
  S('2577-19', '2577', '2577a', '2577 İYUK m.19', 'Duruşma yapıldıktan sonra karar verilmesi', 'en geç on beş', 'Gün', 'Duruşmanın yapılmasından itibaren', 'Ara kararı verilen hâllerde kararın yerine getirilmesi üzerine dosyalar öncelikle incelenir.'),
  S('2577-28', '2577', '2577a', '2577 İYUK m.28', 'İdarenin mahkeme kararının gereğini yerine getirmek üzere işlem tesis etmesi', 'en çok otuz', 'Gün', 'Kararın idareye tebliğinden itibaren', 'İdare gecikmeksizin işlem tesis etmeye mecburdur; süre hiçbir şekilde otuz günü geçemez.'),
  S('2577-45', '2577', '2577b', '2577 İYUK m.45', 'İdare ve vergi mahkemesi kararlarına karşı bölge idare mahkemesine istinaf başvurusu', 'otuz', 'Gün', 'Kararın tebliğinden itibaren', 'Parasal sınırı geçmeyen vergi, tam yargı ve iptal davalarında karar kesindir.'),
  S('2577-48', '2577', '2577b', '2577 İYUK m.48', 'Temyiz dilekçesinin 3. madde esaslarına uygun olmaması hâlinde eksikliklerin tamamlanması', 'on beş', 'Gün', 'Eksikliğin ilgiliye tebliğinden itibaren', 'Bu sürede tamamlanmazsa temyiz isteminde bulunulmamış sayılır.'),
  S('492-27', '492', 492, '492 s.K. m.27', 'Mahiyeti gereği işin sonunda hesap edilip alınması gereken maktu yargı harçlarının ödenmesi', 'on beş', 'Gün', 'Harç alacağının doğduğu tarihten itibaren', 'Diğer maktu harçlar işlem yapılmadan önce peşin ödenir.'),
  S('492-28', '492', 492, '492 s.K. m.28', 'Karar ve ilam harcının bakiyesinin ödenmesi', 'bir', 'Ay', 'Kararın tebliğinden itibaren (harcın dörtte biri peşin alınır)', 'Ölüm ve cismani zarar sebebiyle açılan maddi ve manevi tazminat davalarında peşin harç oranı yirmide birdir.'),
  S('492-28b', '492', 492, '492 s.K. m.28', 'İcra tahsil harcı ile depozito, defter tutma ve miras işlerine ait harçların ödenmesi', 'on beş', 'Gün', 'Harç alacağının doğduğu tarihten itibaren (icra tahsil harcında alacak icranın yerine getirilmesiyle doğar; depozito, defter ve miras harçlarında işin sonundan itibaren)', IS),
  S('492-36', '492', 492, '492 s.K. m.36', 'Hak edilen paranın almak için başvurulmaması hâlinde paranın Hazineye gelir kaydedilmesi', 'on', 'Yıl', 'Paranın hak edildiği tarihten itibaren', IS),
  S('492-37', '492', 492, '492 s.K. m.37', 'Süresinde ödenmeyen harçların mahkeme ve daireler tarafından vergi dairesine bildirilmesi', 'on beş', 'Gün', 'Harç ödeme süresinin sonundan itibaren', 'Harç vergi dairesince tahsil olunur.'),
  S('492-55', '492', 492, '492 s.K. m.55', 'Vergi yargısı nispi ve maktu harçlarının ilgili vergi dairesine ödenmesi', 'bir', 'Ay', 'İhbarnamenin tebliği tarihinden itibaren', 'Başvurma harcı dava dilekçesi verilirken makbuz karşılığında ödenir.'),
  S('492-56', '492', 492, '492 s.K. m.56', 'Vergi mahkemesi kararından alınan harçların mükellef lehine karar verilmesi hâlinde geri verilmesi', 'bir', 'Yıl', 'Kesin kararın tebliği tarihinden itibaren', 'Başvurma harcı geri verilmez; istek üzerine vergi borcuna mahsup edilebilir.'),
  S('5275-16a', '5275', 5275, '5275 s.K. m.16/A', 'Çocuğu bakıma muhtaç veya ağır hasta kadın hükümlünün cezasının infazının Cumhuriyet Başsavcılığınca ertelenmesi', 'bir', 'Yıl', 'Erteleme kararından itibaren', 'Erteleme süresi her defasında altı ayı geçmemek üzere en çok dört kez uzatılabilir; erteleme süresi içinde zamanaşımı işlemez.'),
  S('5275-17', '5275', 5275, '5275 s.K. m.17', 'Kasten işlenen suçlarda üç yıl, taksirle işlenen suçlarda beş yıl veya daha az hapis cezasının hükümlünün istemiyle ertelenmesi', 'bir / iki kez', 'Yıl', 'Erteleme kararından itibaren, her defasında bir yılı geçmemek üzere', 'Erteleme en fazla iki kez uygulanabilir; süre içinde kasten işlenen suçtan kamu davası açılırsa karar kaldırılır.'),
  S('5275-19', '5275', 5275, '5275 s.K. m.19', 'Hükümlünün infaz için gönderilen çağrı kâğıdının tebliği üzerine kuruma gelmesi', 'on', 'Gün', 'Çağrı kâğıdının tebliğinden itibaren', 'Gelmez, kaçar veya kaçacağına dair şüphe uyandırırsa Cumhuriyet savcısı yakalama emri çıkarır.'),
  S('5275-94', '5275', 5275, '5275 s.K. m.94', 'Mazeret izninin verilebilmesi için iyi hâlle geçirilmesi gereken hükümlülük süresi', 'onda bir', 'Hükümlülük süresi', 'Hükümlülük süresinin onda birinin iyi hâlle geçirilmesinden itibaren', 'Yol dışında on güne kadar mazeret izni verilebilir.'),
  S('5275-96', '5275', 5275, '5275 s.K. m.96', 'Koşullu salıverilmesine bir ay kalmış hükümlüye iş arama izni', 'sekiz saat / bir ay', 'Saat', 'Hükümlülük sürelerinin en az altı ayı kesintisiz geçirilip koşullu salıverilmeye bir ay kalmasından itibaren', 'Çalışma günleri içinde sekiz saate kadar izin verilebilir.'),
  S('5275-97', '5275', 5275, '5275 s.K. m.97', 'İzinden geç dönen hükümlüler hakkında TCK 292 hükümlerinin uygulanma sınırı', 'iki', 'Gün', 'İzin süresinin bitiminden itibaren', 'İki gün veya daha az geç dönenler hakkında disiplin işlemi yapılır; salgın, doğal afet, savaş ve seferberlikte ceza verilmez.'),
  S('5070-8', '5070', 5070, '5070 s.K. m.8', 'Elektronik sertifika hizmet sağlayıcısının Kuruma yapacağı bildirimden sonra faaliyete geçmesi', 'iki', 'Ay', 'Kuruma yapılan bildirimden itibaren', 'Kurum şartlardan birinin eksik olduğunu tespit ederse faaliyete geçişe izin verilmez.'),
  S('5070-19', '5070', 5070, '5070 s.K. m.19', 'İdari para cezasını gerektiren eylemlerin üçüncü kez işlenmesi hâlinde sertifika hizmet sağlayıcı tüzel kişinin faaliyet izninin iptali için bakılan dönem', 'üç', 'Yıl', 'Eylemlerin işlendikleri tarihten geriye doğru', 'Elektronik sertifika hizmet sağlama faaliyeti yerine getiren kamu kurum ve kuruluşları hakkında bu hüküm uygulanmaz (m.21).'),
  S('5070-25', '5070', 5070, '5070 s.K. m.25', 'Elektronik İmza Kanununun yürürlüğe girmesi', 'altı', 'Ay', 'Kanunun yayımı tarihinden itibaren', IS),
  S('2576-ek1', '2576', 2576, '2576 s.K. Ek m.1', 'Tek hâkimle çözümlenecek davalara ilişkin parasal sınırların yeniden değerleme oranında artırılması', 'her', 'Yıl', 'Takvim yılı başından geçerli olmak üzere, bir önceki yıla ilişkin yeniden değerleme oranında', 'Bu şekilde belirlenen sınırların bin Türk lirasını aşmayan kısımları dikkate alınmaz.'),
  S('2576-7', '2576', 2576, '2576 s.K. m.7', 'İdare mahkemesinde tek hâkimle çözümlenecek iptal ve tam yargı davalarında parasal sınır; vergi mahkemesinde tek hâkimle çözümlenecek davalarda toplam değer sınırı', 'dört yüz seksen altı bin', 'Türk Lirası', 'Dava konusunun veya toplam değerinin bu tutarı aşıp aşmadığına bakılır (Ek m.1 uyarınca her yıl yeniden değerleme oranında artırılır)', 'Düzenleyici işlemlere karşı açılan davalar tek hâkimle çözümlenmez; tek hâkimle çözümlenecek davalarda dava tarihindeki, miktar artırımında artırım tarihindeki sınır esas alınır.'),
];

const C = (id, kanun, bol, madde, fiil, kosul, yaptirimTuru, altUstSinir, birlikteAlternatif) =>
  ({ id: 'cez-oz-' + id, bolumler: B[bol], kanun, madde, fiil, kosul, yaptirimTuru, altUstSinir, birlikteAlternatif, mevzuatUrl: U(kanun), surum: SURUM });
const cezalar = [
  C('4982-29', '4982', 4982, '4982 s.K. m.29', 'Bilgi edinme hakkı Kanununun uygulanmasında ihmali, kusuru veya kastı bulunan memurlar ve kamu görevlileri', 'Kanunun uygulanmasında ihmal, kusur veya kast bulunması; fiil genel hükümlere göre suç oluşturuyorsa ayrıca ceza kovuşturması yapılır', 'Disiplin cezası', 'Kanunda ayrı bir alt veya üst sınır yoktur; görevlinin tabi olduğu mevzuattaki disiplin cezaları uygulanır', 'Ceza kovuşturması saklıdır; disiplin cezası ile birlikte uygulanabilir'),
  C('492-12', '492', 492, '492 s.K. m.12', 'Hukuk ve ticaret mahkemelerinde talik sebebiyle alınan celse harcının taraflara veya vekillere yüklenmesine rağmen ödenmemesi', 'Yüklenen celse harcının sonraki iki celsede ödenmemesi', 'Misli fazla harç', 'Ödenmeyen harç bir misli fazlasıyla alınır', 'Yine ödenmezse bu miktar üzerinden tahsil için Maliyeye tezkere yazılmasına karar verilir'),
  C('492-16', '492', 492, '492 s.K. m.16', 'Değer tayini mümkün davada dava dilekçesinde değer gösterilmemesi ve davacının değeri tespit ettirmekten kaçınması', 'Değerin gösterilmemesi ve davacıya tespit ettirildiği hâlde kaçınılması', 'Usuli yaptırım', 'Alt veya üst sınır yoktur; dava dilekçesi muameleye konmaz', 'Noksan tespit edilen değerler hakkında Kanunda ayrıca düzenleme vardır'),
  C('5275-97a', '5275', 5275, '5275 s.K. m.97/1', 'Hükümlünün izinden dönmemesi veya izin süresini iki günden fazla geçirdikten sonra dönmesi', 'Salgın hastalık, doğal afet, savaş veya seferberlik gibi zorunlu sebepler dışında izne gitmiş olması', 'Hapis (TCK 292 ve izleyen maddeler)', 'Ceza TCK 292. ve izleyen maddelerinde belirlenir; Kanun ayrıca alt veya üst sınır belirtmez', 'Özel izin hakkı da kaybedilir (m.97/3)'),
  C('5275-97b', '5275', 5275, '5275 s.K. m.97/2', 'Hükümlünün izin süresini iki gün veya daha az bir süre geçirmesi', 'İzin süresinin iki gün veya daha az aşılması', 'Disiplin işlemi', 'Ceza yaptırımı yoktur; ceza infaz kurumunda disiplin işlemi yapılır', 'Ceza yaptırımı uygulanmaz'),
  C('5275-97c', '5275', 5275, '5275 s.K. m.97/3', 'İzinden dönmeyen, iki günden fazla geçirdikten sonra dönen veya firar eden hükümlüye bir daha özel izin verilmemesi', 'İzinden dönmeme, iki günden fazla geç dönme veya firar etme', 'İzin hakkının kaybı', 'Özel izin bir daha verilmez; süre sınırı yoktur', 'TCK 292 hükümleri ile birlikte uygulanabilir'),
  C('5275-100', '5275', 5275, '5275 s.K. m.100/2', 'Hükümlünün cezanın infazını durdurmak amacıyla hastalığına kasten neden olması', 'Hastalığa kasten neden olunması; hastanede geçen sürenin cezadan indirilmesi hükmünden yararlanılamaz', 'Cezadan indirim hakkının kaybı', 'Hastanede geçen süre cezadan indirilmez', 'Cumhuriyet savcısı infaz hâkimliğinden karar verilmesini ister'),
  C('5070-16', '5070', 5070, '5070 s.K. m.16', 'İlgili kişinin rızası dışında imza oluşturma verisini veya imza oluşturma aracını elde etmek, vermek, kopyalamak, yeniden oluşturmak ya da izinsiz elde edilen araçla elektronik imza oluşturmak', 'Kişinin rızasının bulunmaması; suçun sertifika hizmet sağlayıcısı çalışanlarınca işlenmesi hâlinde ceza yarısına kadar artırılır', 'Hapis ve adli para cezası', 'Bir yıldan üç yıla kadar hapis ve elli günden az olmamak üzere adli para cezası', 'Hapis ve adli para cezası birlikte verilir'),
  C('5070-17', '5070', 5070, '5070 s.K. m.17', 'Tamamen veya kısmen sahte elektronik sertifika oluşturmak, geçerli sertifikaları taklit veya tahrif etmek ya da bu sertifikaları bilerek kullanmak', 'Sertifikanın sahte olması veya taklit ya da tahrif edilmesi; suçun sertifika hizmet sağlayıcısı çalışanlarınca işlenmesi hâlinde ceza yarısına kadar artırılır', 'Hapis ve adli para cezası', 'İki yıldan beş yıla kadar hapis ve yüz günden az olmamak üzere adli para cezası', 'Hapis ve adli para cezası birlikte verilir'),
  C('5070-18', '5070', 5070, '5070 s.K. m.18', 'Elektronik sertifika hizmet sağlayıcısının 10. maddedeki yükümlülüklerinden herhangi birini yerine getirmemesi', 'Kanunun 10. maddesindeki yükümlülüklerin ihlali', 'İdari para cezası', 'On beş bin Türk Lirasından otuz bin Türk Lirasına kadar', 'Aynı eylemin üç yıl içinde üçüncü kez işlenmesi hâlinde faaliyet izni iptal edilir (m.19)'),
  C('5070-18b', '5070', 5070, '5070 s.K. m.18', 'Elektronik sertifika hizmet sağlayıcısının 11. maddedeki yükümlülüklerden herhangi birini yerine getirmemesi', 'Kanunun 11. maddesindeki sertifika iptali yükümlülüklerinin ihlali', 'İdari para cezası', 'On iki bin Türk Lirasından yirmi bin Türk Lirasına kadar', 'Üçüncü kez işlenmesi hâlinde faaliyet izni iptal edilir (m.19)'),
];

const K = (id, kanun, bol, baslik, ipucu, acilim, sinir, kaynak) =>
  ({ id: 'krt-oz-' + id, bolumler: B[bol], kanun, baslik, ipucu, acilim, sinir, kaynak, mevzuatUrl: U(kanun), surum: SURUM });
const kartlar = [
  K('3071-sure', '3071', 3071, 'Dilekçe Hakkı Süre Şifresi: 30 – 60', 'İdare 30 gün · TBMM Komisyonu 60 gün · Kurumlar 30 gün',
    'Dilekçe sahibine yetkili makam en geç otuz gün içinde gerekçeli cevap verir. TBMM Dilekçe Komisyonu dilekçeyi altmış günde karara bağlar; kamu kurumları Komisyonca gönderilen dilekçeyi otuz günde cevaplar.',
    'Sınavda idarenin otuz gün ile Komisyonun altmış günü karıştırılır; yargı mercilerinin görevine giren konular ile belli konu içermeyen dilekçeler incelenmez.', '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun m.6, m.7, m.8'),
  K('4982-sure', '4982', 4982, 'Bilgi Edinme Süre Şifresi: 15 – 30 – 15 – 30', 'Erişim 15 iş günü · Uzatma 30 iş günü · İtiraz 15 gün · Kurul 30 iş günü',
    'Bilgi veya belgeye erişim onbeş iş gününde sağlanır; kurum içi başka birim, başka kurum görüşü veya birden çok kurum söz konusuysa otuz iş günüdür. Reddedilen başvuru sahibi kararın tebliğinden itibaren onbeş gün içinde Kurula itiraz eder, Kurul otuz iş gününde karar verir.',
    'İş günü ile takvim günü karıştırılır: erişim ve Kurul süreleri iş günü, Kurula itiraz süresi gündür. Uzatma bildirimi onbeş iş günü bitmeden yazılı yapılmalıdır.', '4982 sayılı Bilgi Edinme Hakkı Kanunu m.11, m.13'),
  K('4982-istisna', '4982', 4982, 'Bilgi Edinme Hakkı Kapsam Dışı Bilgiler', 'Devlet sırrı · Ekonomik çıkar · İstihbarat · Soruşturma · Özel hayat · Haberleşme · Ticari sır',
    'Gizlilik dereceli Devlet sırrı, ekonomik çıkarlara zarar verecek bilgiler, istihbarat faaliyetleri, idari soruşturma ve adli soruşturma bilgileri, özel hayatın gizliliği, haberleşmenin gizliliği ile ticari sır niteliğindeki bilgiler kapsam dışıdır.',
    'Ayrılabilen bilgiler çıkarıldıktan sonra belge verilir. İstihbarat bilgisi kişinin çalışma hayatını ve meslek onurunu etkiliyorsa kapsam içindedir; tavsiye ve mütalaa talepleri kapsam dışıdır.', '4982 sayılı Bilgi Edinme Hakkı Kanunu m.9, m.16 – m.25, m.27'),
  K('2577-yetki', '2577', '2577b', 'İYUK Kamu Görevlisi Davalarında Yetkili Mahkeme', 'Atama-nakil: yeni/eski görev yeri · Görevine son: son görev yeri · Özlük: görevli olduğu yer',
    'Atama ve nakil davalarında kamu görevlisinin yeni veya eski görev yeri idare mahkemesi yetkilidir. Görevine son verilme, emeklilik ve görevden uzaklaştırmada son görev yeri; disiplin, ilerleme, sicil ve özlük haklarında görevli bulunduğu yer idare mahkemesi yetkilidir.',
    'Genel kuralda yetkili mahkeme işlemi yapan idari merciin bulunduğu yerdeki idare mahkemesidir; yetki kamu düzenindendir. Hâkim ve savcıların mali, sosyal hakları ve sicilleri için ayrı kural vardır.', '2577 sayılı İYUK m.32, m.33'),
  K('2577-dava-acma', '2577', '2577a', 'İYUK Dava Açılmış Sayılma ve Süre Başlangıcı', 'Dava kayıt tarihinde açılır · Süre tebliği izleyen günden işler',
    'Harç ve posta ücreti alındıktan sonra dilekçenin deftere kaydı yapılır ve dava bu kaydın yapıldığı tarihte açılmış sayılır. Süreler tebliğ, yayın veya ilan tarihini izleyen günden itibaren işlemeye başlar.',
    'Sürenin son günü tatile rastlarsa süre izleyen çalışma gününün bitimine kadar uzar; adli tatile rastlarsa ara vermenin bittiği günü izleyen tarihten itibaren yedi gün uzamış sayılır.', '2577 sayılı İYUK m.6, m.8'),
  K('492-odeme', '492', 492, 'Harçlar Kanunu Ödeme Zamanları Şifresi', 'Maktu peşin · Karar-ilam 1/4 peşin, kalan 1 ay · Diğerleri 15 gün',
    'Maktu harçlar işlemden önce peşin ödenir; işin sonunda hesaplananlar ve icra tahsil harcı doğumdan itibaren on beş gün içinde ödenir. Karar ve ilam harcının dörtte biri peşin, kalanı kararın tebliğinden itibaren bir ay içinde ödenir.',
    'Ölüm ve cismani zarar sebebiyle açılan tazminat davalarında peşin oran yirmide birdir. Bakiye harcın ödenmemesi hükmün tebliğine, takibe konulmasına ve kanun yollarına engel olmaz.', '492 sayılı Harçlar Kanunu m.27, m.28'),
  K('492-feragat', '492', 492, 'Harçlar Kanunu Feragat, Kabul ve Vazgeçme Oranları', 'İlk celse 1/3 · Sonra 2/3 · İcradan vazgeçme 1/2',
    'Davadan feragat, davayı kabul veya sulh muhakemenin ilk celsesinde olursa karar ve ilam harcının üçte biri, daha sonra olursa üçte ikisi alınır. İcra takibinden vazgeçilirse vazgeçilen miktara ait tahsil harcının yarısı alınır.',
    'Haczedilen mal satılıp paraya çevrildikten sonra icra takibinden vazgeçilirse tahsil harcı tam alınır. Gayrimenkul ve gemi tahliyesi icralarında tahsil harcı tarifedeki miktarın yarısıdır.', '492 sayılı Harçlar Kanunu m.22, m.23, m.24'),
  K('5275-izin', '5275', 5275, 'CGTİK İzin Türleri Şifresi: 10 – 7 – 8', 'Mazeret 10 gün · Açık kurum izni 3 ayda 7 gün · İş arama 8 saat',
    'Mazeret izni hükümlülük süresinin onda birini iyi hâlle geçirenlere yol dışında on güne kadar verilir. Açık kurum hükümlülerine üç ayda bir yol hariç yedi güne kadar izin verilir. Koşullu salıverilmesine bir ay kalan hükümlüye çalışma günlerinde sekiz saate kadar iş arama izni verilir.',
    'Yüksek güvenlikli kurumdakilere mazeret ve özel izin verilmez. Geç dönüşte iki günden fazlası TCK 292, iki gün ve altı disiplin işlemidir; izinde geçen süre hükümlülükte geçmiş sayılır.', '5275 sayılı CGTİK m.93, m.94, m.95, m.96, m.97'),
  K('5275-erteleme', '5275', 5275, 'CGTİK İnfaz Erteleme ve Yakalama Rakamları', 'Kasten 3 yıl · Taksirle 5 yıl · Çağrı 10 gün · Erteleme 1 yıl x 2',
    'Kasten işlenen suçlarda üç yıl, taksirle işlenen suçlarda beş yıl veya daha az hapis cezası hükümlünün istemiyle her defasında bir yılı geçmemek üzere en çok iki kez ertelenebilir. Çağrı kâğıdının tebliğinden itibaren on gün içinde gelmeyene yakalama emri çıkarılır.',
    'Aynı üç ve beş yıl sınırları aşılırsa doğrudan yakalama emri çıkarılır. Adli para cezasından çevrilen hapiste önce çağrı kâğıdı gönderilir. Erteleme süresinde kasten suçtan dava açılırsa ceza derhal infaz edilir.', '5275 sayılı CGTİK m.17, m.19'),
  K('5275-kurum', '5275', 5275, 'CGTİK Kurum Türleri ve Yaş Sınırları', 'Çocuk 12–18 · Gençlik 18–21 · Eğitimevi 21 yaşa kadar',
    'Çocuk kapalı kurumlarında on iki ile on sekiz yaş arası çocuklar suç türü, cinsiyet ve gelişimlerine göre ayrı bölümlerde kalır. Gençlik kurumları infaza başlandığında on sekiz yaşını bitirmiş, yirmi bir yaşını doldurmamış hükümlüler içindir. Eğitimine devam eden çocuklar yirmi bir yaşını bitirinceye kadar çocuk eğitimevinde kalabilir.',
    'Çocuk eğitimevinde firara karşı engel bulundurulmaz ve güvenlik iç güvenlik görevlilerince sağlanır. Yüksek güvenlikli kurumlarda hükümlüler bir veya üç kişilik odalarda barındırılır.', '5275 sayılı CGTİK m.9, m.11, m.12, m.15'),
  K('5070-ceza', '5070', 5070, 'E-İmza Ceza Şifresi: 1–3 ve 2–5', 'İzinsiz imza verisi 1–3 yıl · Sahte sertifika 2–5 yıl · Çalışan işlerse yarısına kadar artış',
    'İlgili kişinin rızası dışında imza oluşturma verisini veya aracını elde eden, veren, kopyalayan bir yıldan üç yıla kadar hapis ve en az elli gün adli para cezası alır. Sahte elektronik sertifika oluşturan, taklit veya tahrif eden ya da bilerek kullanan iki yıldan beş yıla kadar hapis ve en az yüz gün adli para cezası alır.',
    'Sınavda iki suçun hapis aralıkları karıştırılır: izinsiz imza verisi 1–3 yıl, sahte sertifika 2–5 yıl. Her iki suçta da suç sertifika hizmet sağlayıcısı çalışanlarınca işlenirse ceza yarısına kadar artırılır.', '5070 sayılı Elektronik İmza Kanunu m.16, m.17'),
  K('5070-idari', '5070', 5070, 'E-İmza İdari Para Cezası ve Faaliyet İzni', '10. ve 12. md. 15–30 bin TL · 11. md. 12–20 bin TL · 3 yılda 3. kez iptal',
    'Sertifika hizmet sağlayıcısı 10. madde yükümlülüklerini yerine getirmezse on beş binden otuz bin liraya, 11. madde yükümlülüklerini yerine getirmezse on iki binden yirmi bin liraya kadar idari para cezası alır. 12. madde hükümlerine aykırı hareket edenlere de on beş binden otuz bin liraya kadar ceza verilir. Eylem geriye doğru üç yıl içinde üçüncü kez işlenirse Kurum faaliyet iznini iptal eder.',
    'Sınavda 10. ve 12. madde tutarı (15–30 bin) ile 11. madde tutarı (12–20 bin) karıştırılır. Elektronik sertifika hizmet sağlama faaliyeti yürüten kamu kurumlarında faaliyet izninin iptali uygulanmaz.', '5070 sayılı Elektronik İmza Kanunu m.18, m.19, m.21'),
  K('5070-temel', '5070', 5070, 'E-İmza Temel Kavramlar ve Hukuki Sonuç', 'Güvenli e-imza = ıslak imza · Sertifika sağlayıcı bildirimden 2 ay sonra faaliyette · Denetim Kurumda',
    'Güvenli elektronik imza elle atılan imza ile aynı hukuki sonucu doğurur. Elektronik sertifika hizmet sağlayıcısı Kuruma yapacağı bildirimden iki ay sonra faaliyete geçer; denetimi Kurum yapar. Nitelikli sertifika sahibinin talebi, bilgilerin sahte veya yanlış çıkması, fiil ehliyetinin sınırlandığının, iflasının, gaipliğinin ya da ölümünün öğrenilmesi hâlinde sertifika derhâl iptal edilir.',
    'Kanunların resmî şekle veya özel merasime tabi tuttuğu işlemler ile banka teminat mektupları ve sigorta şirketi kefalet senetleri dışındaki teminat sözleşmeleri güvenli elektronik imza ile yapılamaz. Elektronik mühür imza değildir; kurum ve tüzel kişiler adına belgenin kaynağını ve bütünlüğünü garanti eder.', '5070 sayılı Elektronik İmza Kanunu m.5, m.8, m.11, m.15, Ek m.1'),
  K('2576-gorev', '2576', 2576, 'İdari Yargı Görev Şifresi: İdare – Vergi – Bölge', 'İdare: iptal + tam yargı + idari sözleşme · Vergi: vergi, resim, harç + 6183 · Bölge: istinaf',
    'İdare mahkemeleri iptal davalarını, tam yargı davalarını ve kamu hizmeti için yapılan idari sözleşmelerden doğan uyuşmazlıkları çözümler. Vergi mahkemeleri genel bütçeye, il özel idarelerine, belediye ve köylere ait vergi, resim, harç ve benzeri mali yükümlerle bunların zam ve cezalarına, ayrıca 6183 sayılı Kanunun uygulanmasına ilişkin davaları çözümler.',
    'Tahkim yolu öngörülen imtiyaz şartlaşma ve sözleşmelerinden doğan uyuşmazlıklar idare mahkemesinin görevi dışındadır. Bölge idare mahkemeleri başkanlık, başkanlar kurulu, daireler, bölge idare mahkemesi adalet komisyonu ve müdürlüklerden oluşur; en az biri idare, biri vergi olmak üzere iki daire bulunur.', '2576 sayılı Kanun m.3, m.5, m.6'),
  K('2576-tek-hakim', '2576', 2576, 'Tek Hâkim Şifresi: 486.000 TL ve Sayılı Davalar', '486.000 TL altı iptal/tam yargı · Vergide toplam değer 486.000 TL · Uyarma, izin, yolluk, lojman',
    'Düzenleyici işlemlere karşı açılanlar hariç, konusu dört yüz seksen altı bin Türk Lirasını aşmayan idari işlem iptal ve tam yargı davaları idare mahkemesinde tek hâkimle çözümlenir. Öğrenci sınıf geçme, not, yurt, kredi ve burs işlemleri; kamu görevlilerinin geçici görevlendirme, yolluk, lojman, izin işlemleri; uyarma cezası ve 2022 sayılı Kanun davaları da tek hâkimlidir. Vergi mahkemesinde 6. maddenin (a) ve (b) bentlerindeki toplam değeri aynı tutarı aşmayan davalar tek hâkimle çözümlenir.',
    'Uzaklaştırma ve ilişik kesme sonucunu doğuran öğrenci cezaları tek hâkim kapsamında değildir. Parasal sınırlar her yıl yeniden değerleme oranında artırılır ve bin liranın altındaki kısımlar dikkate alınmaz. Davaların hâkimler arasında dağılımını mahkeme başkanı önceden belirler.', '2576 sayılı Kanun m.7, Ek m.1'),
  K('2576-teskilat', '2576', 2576, 'İdari Yargı Teşkilatı ve Mahkeme Başkanı', 'Başkan: yönetir, yıllık rapor · Üye: dosyayı inceler · Her mahkemede yazı işleri müdürlüğü',
    'Mahkeme başkanları görüşme ve duruşmaları yönetir, görevlilerin düzenli çalışmasını sağlar ve her takvim yılı sonunda iş durumu raporunu bölge idare mahkemesi başkanlığına verir. Üyeler kendilerine verilen dosyaları geciktirmeden inceler, kararları yazar. Her mahkemede bir yazı işleri müdürlüğü kurulur; idari, mali ve teknik işler müdürlükleri Adalet Bakanlığınca gerekli görülen yerlerde ayrıca kurulur.',
    'Mahkemelerin kuruluşu ve yargı çevreleri Adalet Bakanlığınca belirlenir; bölge idare mahkemesi başkan ve üyeliklerine Hâkimler ve Savcılar Yüksek Kurulunca atama yapılır. İdari işler ile kalem hizmetlerinin yürütülmesine ilişkin yönetmeliği Adalet Bakanlığı çıkarır.', '2576 sayılı Kanun m.2, m.3, m.10, m.11, m.12, m.14'),
];

const uygula = (dosya, yeni, havuz) => {
  const yol = path.join(DATA_DIR, dosya);
  const mevcut = JSON.parse(fs.readFileSync(yol, 'utf8')).filter((x) => !x.id.includes('-oz-'));
  const tum = [...mevcut, ...yeni];
  fs.writeFileSync(yol, JSON.stringify(tum, null, 2) + '\n');
  return tum;
};
uygula('gys-sureler.json', sureler);
uygula('gys-cezalar.json', cezalar);
uygula('gys-kartlar.json', kartlar);

// Güven puanı: soru ve diğer kayıtlarla aynı kural motoru; %85 altı pasif.
const hepsi = loadAllRecords();
const sayac = soruSayaci(hepsi);
const dosyaBilgi = { sure: 'gys-sureler.json', ceza: 'gys-cezalar.json', kart: 'gys-kartlar.json' };
const yeniIdler = new Set([...sureler, ...cezalar, ...kartlar].map((x) => x.id));
const sonuc = { aktif: 0, pasif: 0 };
for (const [havuz, dosya] of Object.entries(dosyaBilgi)) {
  const yol = path.join(DATA_DIR, dosya);
  const veri = JSON.parse(fs.readFileSync(yol, 'utf8'));
  for (const k of hepsi.filter((x) => x.havuz === havuz && yeniIdler.has(x.id))) {
    const r = denetle(k, { soruSayac: sayac });
    const q = veri[k.index];
    q.guven = r.guven;
    if (r.guven < 85) { q.pasif = true; sonuc.pasif++; console.log('PASİF', k.id, r.guven, r.bulgular.filter((b) => b.seviye !== 'bilgi').map((b) => b.kural + ':' + b.mesaj.slice(0, 70)).join(' | ')); }
    else { delete q.pasif; sonuc.aktif++; }
  }
  fs.writeFileSync(yol, JSON.stringify(veri, null, 2) + '\n');
}
console.log('süre', sureler.length, 'ceza', cezalar.length, 'kart', kartlar.length, sonuc);
