# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from gece_f_lib import *

def g176():
    B = 'adalet-genelge-176'
    G = 'Adalet Bakanlığının 176 sayılı Adli Görüşme Odaları konulu Genelgesine göre, '
    Q(B,'orta','genelge','sayfa-4',
      'yılda bir kez Cumhuriyet başsavcısı, adalet komisyonu başkanı ve ilgili Cumhuriyet savcılarının katılımıyla değerlendirme toplantısı yapılması ... AGO\'yu kullanması öngörülen',
      G + 'AGO\'ların işleyişinin ve etkin kullanımının sağlanması amacıyla yapılacak değerlendirme toplantısı **hangi sıklıkla** yapılır ve toplantıya, Cumhuriyet başsavcısı, adalet komisyonu başkanı ve ilgili Cumhuriyet savcılarının yanı sıra kimler davet edilir?',
      ['Yılda bir kez; AGO\'yu kullanması öngörülen hâkimler'],
      ['Üç ayda bir; AGO\'yu kullanması öngörülen hâkimler','Altı ayda bir; barolar ve avukatlar','Yılda bir kez; Adalet Bakanlığı müfettişleri','Ayda bir; AGO\'da görevli uzmanlar','Yılda iki kez; adli tıp uzmanları'],
      '176 sayılı Genelgenin son bölümünde AGO\'ların işleyişi ve etkin kullanımı için yılda bir kez Cumhuriyet başsavcısı, adalet komisyonu başkanı ve ilgili Cumhuriyet savcılarının katılımıyla değerlendirme toplantısı yapılması, toplantıya AGO\'yu kullanması öngörülen hâkimlerin de davet edilmesi istenmiştir.')

    Q(B,'orta','genelge','sayfa-2',
      'ÇİM ve AGO birbirini tamamlayan ve destekleyen uygulamalardır',
      G + '**Çocuk İzlem Merkezi (ÇİM) ile Adli Görüşme Odası (AGO)** uygulamalarının birbirine göre durumu aşağıdakilerden hangisidir?',
      ['Birbirini tamamlayan ve destekleyen uygulamalardır.'],
      ['Birbirinin yerini alan ve biri varken diğeri kullanılamayan uygulamalardır.','Yalnızca hukuk mahkemelerinde kullanılan, birbirinden bağımsız uygulamalardır.','Yalnızca şüpheli ve sanıkların ifadesi için kullanılan uygulamalardır.','Yalnızca Cumhuriyet başsavcılığının izniyle birlikte kullanılabilen uygulamalardır.','Biri soruşturma, diğeri yalnızca infaz aşaması için öngörülen uygulamalardır.'],
      '176 sayılı Genelge, ÇİM ve AGO\'nun temel amacının mağdur ifadesinin uzman eşliğinde rahat bir ortamda alınması ve mağdurun ikincil örselenmesinin önlenmesi olduğunu belirterek bunların birbirini tamamlayan ve destekleyen uygulamalar olduğunu ifade eder.')

    Q(B,'zor','vaka','sayfa-2',
      'mağdur beyanının mutlaka AGO\'da alınması ... bunun için oluşturulmuş ÇİM ve benzeri özel merkezlerde alınması',
      'Bir soruşturmada, 5237 sayılı Kanunun 102 nci maddesinin birinci fıkrası kapsamındaki bir cinsel saldırı suçunda fail ile mağdurun yüz yüze gelmemesi gerektiği değerlendirilmiştir.\n**Adalet Bakanlığının 176 sayılı Genelgesine göre, mağdur beyanı nerede alınmalıdır?**',
      ['AGO\'da'],
      ['Yalnızca duruşma salonunda','Mağdurun evinde','Cumhuriyet başsavcılığı kalem odasında','Yalnızca ÇİM\'de, AGO\'da alınamaz','Adli tıp kurumu muayene odasında'],
      'Genelge, 5237 sayılı Kanunun 102 ve 103 üncü maddelerinin birinci fıkralarına ilişkin soruşturma ve kovuşturmalarda fail ile mağdurun yüz yüze gelmemesi ya da beyanın özel ortamda alınması gerektiği değerlendirilen durumlarda mağdur beyanının mutlaka AGO\'da alınmasını, ikinci fıkralara ilişkin soruşturmalarda ise ÇİM ve benzeri özel merkezlerde alınmasını istemiştir.')

    Q(B,'zor','madde','sayfa-2',
      'bunun için oluşturulmuş ÇİM ve benzeri özel merkezlerde alınması',
      G + '5237 sayılı Kanunun 102 ve 103 üncü maddelerinin **ikinci fıkralarına** ilişkin soruşturmalarda mağdur beyanı Cumhuriyet savcısının nezaretinde hangi ortamda alınır?',
      ['Bunun için oluşturulmuş ÇİM ve benzeri özel merkezlerde'],
      ['Yalnızca duruşma salonunda','Hâkim odasında','Karakol sorgu odasında','Mağdurun işyerinde','Yalnızca SEGBİS salonunda'],
      'Genelgenin 4 numaralı maddesi uyarınca 5237 sayılı Kanunun 102 ve 103 üncü maddelerinin ikinci fıkralarına ilişkin soruşturmalarda mağdur beyanı Cumhuriyet savcısının nezaretinde bunun için oluşturulmuş ÇİM ve benzeri özel merkezlerde alınır.')

    Q(B,'orta','madde','sayfa-3',
      'AGO randevularının UYAP sistemi ... mümkün olduğu kadar önceden talep edilmesi',
      G + '**AGO randevuları** nasıl talep edilmelidir?',
      ['UYAP sistemi üzerinden mümkün olduğu kadar önceden'],
      ['Yalnızca telefonla, görüşme günü sabahı','Yalnızca dilekçe ile Adalet Bakanlığından','UYAP dışında faks yoluyla görüşme günü','Mağdurun kendisi tarafından doğrudan uzmandan','Duruşma gününden sonra kayıt altına alınarak'],
      'Genelgenin 11 numaralı maddesi, uzman tarafından nitelikli bir görüşme yapılabilmesi ve hazırlıkların tamamlanabilmesi için AGO randevularının UYAP sistemi üzerinden mümkün olduğu kadar önceden talep edilmesini istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'ifade veya beyanın alınacağı saat öncesinde AGO\'da hazır olunması gerektiği hususunda ... mümkün olduğu ölçüde davetiyelere AGO broşürünün eklenmesi',
      G + 'ifade ve beyanının AGO\'da alınmasına karar verilen çocuk veya mağdurlar için çıkarılacak davetiyelerde **aşağıdakilerden hangisi** yapılmalıdır?',
      ['Mümkün olduğu ölçüde davetiyelere AGO broşürü eklenmelidir.'],
      ['Davetiyeye yalnızca tebliğ tarihi yazılmalı, AGO\'dan söz edilmemelidir.','Davetiyeler mağdurun failine de aynı gün tebliğ edilmelidir.','Davetiyeye mağdurun sorulacak soruların listesi eklenmelidir.','Davetiye yalnızca Cumhuriyet başsavcısınca imzalanmalıdır.','Davetiyeler yalnızca kolluk marifetiyle sözlü olarak iletilmelidir.'],
      'Genelgenin 13 numaralı maddesi uyarınca davetiyelerde ifade veya beyanın alınacağı saat öncesinde AGO\'da hazır olunması gerektiği hususunda meşruhat verilmesi ve mümkün olduğu ölçüde davetiyelere AGO broşürünün eklenmesi istenmiştir.')

    Q(B,'orta','madde','sayfa-3',
      'çocukların uzun süre bekletilerek ikincil örselenmelerine mahal verilmemesi',
      G + 'AGO\'da dinlenmek üzere uzman tarafından hazırlanan çocuklar bakımından **aşağıdakilerden hangisi** istenmiştir?',
      ['Mutlaka belirlenen saatte beyanlarının alınması ve uzun süre bekletilmemeleri'],
      ['Duruşma bitene kadar bekletilmeleri','Avukatlar hazır oluncaya kadar süresiz beklemeleri','Beyanın başka bir güne ertelenmesi','Beyanlarının duruşma sonunda tüm tanıklarla birlikte alınması','Beklerken fail ile aynı bekleme salonunda tutulmaları'],
      'Genelgenin 16 numaralı maddesi, AGO\'da dinlenmek üzere hazırlanan çocukların mutlaka belirlenen saatte dinlenmesini ve uzun süre bekletilerek ikincil örselenmelerine mahal verilmemesini istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'yaşı, gelişimi ve bireysel özellikleri dikkate alınarak bizzat',
      G + 'adli görüşme sırasında Cumhuriyet savcısı, hâkim veya avukat tarafından sorulması istenen sorular, çocuk veya mağdurun yaşı, gelişimi ve bireysel özellikleri dikkate alınarak **kim tarafından** yöneltilir?',
      ['Bizzat uzman tarafından'],
      ['Doğrudan soruyu isteyen hâkim tarafından','Doğrudan soruyu isteyen avukat tarafından','Zabıt katibi tarafından','Kolluk görevlisi tarafından','Mağdur vekili tarafından'],
      'Genelgenin 17 numaralı maddesi uyarınca sorular çocuk veya mağdurun yaşı, gelişimi ve bireysel özellikleri dikkate alınarak bizzat uzman tarafından yöneltilir.')

    Q(B,'orta','madde','sayfa-4',
      'çocuk hakkında alınabilecek koruyucu ve destekleyici tedbirlerin önerilmesi',
      G + 'adli görüşme sonrasında uzman tarafından hazırlanan adli görüşme raporunda **aşağıdakilerden hangisinin** yer alması istenmiştir?',
      ['Çocuk hakkında alınabilecek koruyucu ve destekleyici tedbirlerin önerilmesi'],
      ['Sanığın cezasının belirlenmesine ilişkin görüş','Çocuğun velayetinin kime verileceği','Suçun hukuki nitelendirmesine ilişkin karar','Müdafiin ücretine ilişkin öneri','Mağdurun tazminat miktarının tespiti'],
      'Genelgenin 19 numaralı maddesi, adli görüşme sonrasında uzman tarafından hazırlanan raporda çocuk hakkında alınabilecek koruyucu ve destekleyici tedbirlerin önerilmesini istemektedir.')

    Q(B,'orta','madde','sayfa-3',
      'Özellikle ilk defa suç işleyen çocuklar başta olmak',
      G + 'AGO\'nun kullanılması bakımından **özellikle** hangi çocukların soruşturma aşamasındaki ifadelerinin alınmasında mümkün olduğu kadar AGO\'dan yararlanılması istenmiştir?',
      ['Özellikle ilk defa suç işleyen, suça sürüklenen çocukların'],
      ['Yalnızca tekerrür hâlindeki suça sürüklenen çocukların','Yalnızca on iki yaşını doldurmuş çocukların','Yalnızca tutuklu çocukların','Yalnızca ağır cezalık işlerdeki çocukların','Yalnızca kamu görevlisi çocuklarının'],
      'Genelgenin 9/a maddesi, özellikle ilk defa suç işleyen çocuklar başta olmak üzere suça sürüklenen çocukların soruşturma aşamasındaki ifadelerinin alınmasında mümkün olduğu kadar AGO\'nun kullanılmasını istemiştir.')

    Q(B,'orta','madde','sayfa-3',
      'hukuk muhakemesinde de çocukların duruşma sırasında tanık olarak beyanlarının alınmasında',
      G + 'ceza yargılaması dışında **hukuk muhakemesinde** AGO hangi amaçla kullanılabilir?',
      ['Çocukların duruşma sırasında tanık olarak beyanlarının alınmasında'],
      ['Yalnızca tapu iptal davalarında bilirkişi incelemesinde','Yalnızca icra takiplerinde borçlunun ifadesinin alınmasında','Yalnızca tebligat işlemlerinde','Yalnızca ticari davalarda bilirkişi raporunun sunulmasında','Hukuk mahkemelerinde hiçbir hâlde kullanılamaz'],
      'Genelgenin 10 numaralı maddesi, ceza yargılaması dışında boşanma, velayet ve çocukla kişisel ilişki tesisine ilişkin davalar başta olmak üzere hukuk muhakemesinde de çocukların duruşma sırasında tanık olarak beyanlarının alınmasında AGO\'nun kullanılabileceğini hatırlatmaktadır.')

    Q(B,'kolay','genelge','sayfa-1',
      'Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığı',
      'Adalet Bakanlığının 176 sayılı Adli Görüşme Odaları konulu Genelgesi **hangi birim tarafından** düzenlenmiştir?',
      ['Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığı'],
      ['Bilgi İşlem Dairesi Başkanlığı','Ceza İşleri Genel Müdürlüğü','Hukuk İşleri Genel Müdürlüğü','Personel Genel Müdürlüğü','Strateji Geliştirme Dairesi Başkanlığı'],
      '176 sayılı Genelge, Adalet Bakanlığı Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığı tarafından 01.04.2021 tarihli yazıyla düzenlenmiştir.')

def g124():
    B = 'adalet-genelge-124-1'
    G = 'Adalet Bakanlığının 124/1 sayılı UYAP Uygulamaları konulu Genelgesine göre, '
    Q(B,'orta','genelge','sayfa-2',
      'Her adliyede ihtiyac karsilayacak nispette tarama biriminin',
      G + '**her adliyede** ihtiyacı karşılayacak ölçüde hangi birimin oluşturulması istenmiştir?',
      ['Tarama birimi'],['Arşiv birimi','Tebligat birimi','Bilirkişi birimi','Elektronik ilan birimi','Eğitim birimi'],
      'Genelgenin 4 numaralı maddesi her adliyede ihtiyacı karşılayacak nispette tarama biriminin oluşturulmasını istemektedir.')

    Q(B,'zor','genelge','sayfa-2',
      'bir celiski olmasi halinde UYAP kayitlarina itibar edilmesi',
      G + 'UYAP kapsamındaki bilgiler ile fiziki ortamdaki bilgiler arasında **çelişki** bulunması hâlinde hangisine itibar edilmesi istenmiştir?',
      ['UYAP kayıtlarına'],['Fiziki ortamdaki bilgilere','Daha eski tarihli kayda','Daha yeni tarihli kayda','Atamaya yetkili âmirin tercihine','Taraf beyanına'],
      'Genelgenin 9 numaralı maddesi uyarınca UYAP kapsamındaki bilgiler ile fiziki ortamdaki bilgiler arasında çelişkiye mahal verilmemesi, çelişki olması hâlinde UYAP kayıtlarına itibar edilmesi gerekir.')

    Q(B,'zor','capraz-madde','sayfa-2',
      '205 inci maddesi uyarinca guvenli elektronik imzali belgeye itibar edilmesi',
      G + 'UYAP kapsamında güvenli elektronik imzalı belge ile aynı konuda elle atılan imzalı belge arasında çelişki bulunması durumunda **6100 sayılı Hukuk Muhakemeleri Kanununun 205 inci maddesi uyarınca** hangi belgeye itibar edilir?',
      ['Güvenli elektronik imzalı belgeye'],['Elle atılan imzalı belgeye','İki belgenin de geçersiz sayılmasına','Daha önce düzenlenen belgeye','Noterce onaylanan belgeye','Sonradan düzenlenen belgeye'],
      'Genelgenin 12 numaralı maddesi, güvenli elektronik imzalı belge ile elle atılan imzalı belge arasında çelişki olması durumunda 6100 sayılı Kanunun 205 inci maddesi uyarınca güvenli elektronik imzalı belgeye itibar edilmesini istemektedir.')

    Q(B,'orta','madde','sayfa-2',
      'ayrica elle atilan imza ile imzalanmis aslinin istenmemesi',
      G + 'güvenli elektronik imza ile imzalanarak UYAP üzerinden gönderilen belgeler bakımından **aşağıdakilerden hangisi** istenmiştir?',
      ['Elle atılan imza ile imzalanmış aslının ayrıca istenmemesi'],
      ['Aslının noterce onaylatılması','Aslının on gün içinde posta ile gönderilmesi','Elle atılan imzalı aslının ayrıca istenmesi','Belgenin kurumda mühürlenerek iade edilmesi','Belgenin yalnızca fotokopisinin kabul edilmesi'],
      'Genelgenin 13 numaralı maddesi, güvenli elektronik imza ile imzalanarak UYAP üzerinden gönderilen belgelerin ayrıca elle atılan imza ile imzalanmış aslının istenmemesini istemektedir.')

    Q(B,'zor','madde','sayfa-2',
      'vurulduktan sonra ilgisine gore hakim, savci veya gorevlendirdigi yaz isleri muduru tarafindan imzalanarak',
      G + 'elektronik ortamdan fiziki örnek çıkartılması gereken hâllerde, belgenin çıktısı üzerine "Elektronik imzalı aslı ile aynıdır" kaşesi vurulduktan sonra **kimler tarafından** imzalanıp mühürlenir?',
      ['İlgisine göre hâkim, savcı veya görevlendirdiği yazı işleri müdürü'],
      ['Yalnızca zabıt katibi','Yalnızca mübaşir','Yalnızca bilgi işlem personeli','İlgisine göre hâkim, savcı veya görevlendirdiği zabıt katibi','Yalnızca Cumhuriyet başsavcısı'],
      'Genelgenin 11 numaralı maddesi uyarınca elektronik ortamdan fiziki örnek çıkartılması gereken hâllerde çıktının üzerine "Elektronik imzalı aslı ile aynıdır" kaşesi vurulduktan sonra ilgisine göre hâkim, savcı veya görevlendirdiği yazı işleri müdürü tarafından imzalanarak mühürlenir.')

    Q(B,'orta','madde','sayfa-3',
      'Her turlu bilirkisilik islemlerinin, UYAP Bilirkisi Bilgi Sistemi',
      G + 'her türlü bilirkişilik işlemlerinin **hangi sistem üzerinden** yapılması istenmiştir?',
      ['UYAP Bilirkişi Bilgi Sistemi'],['SEGBİS','Elektronik Tebligat Sistemi','e-Devlet Kapısı','Ulusal Yargı Ağı Çevrim İçi Duruşma Sistemi','Vatandaş Portalı yalnızca'],
      'Genelgenin 19 numaralı maddesi, her türlü bilirkişilik işlemlerinin UYAP Bilirkişi Bilgi Sistemi üzerinden yapılmasını istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'Bolge adliye mahkemesi Cumhuriyet bassavciliklari ile agir ceza merkezi Cumhuriyet bassavciliklarinda Cumhuriyet savcisinin; b) Bolge idare mahkemesi baskanliklarinda, idari yargi hakiminin',
      G + '**UYAP Birim Sorumlusu** olarak bölge idare mahkemesi başkanlıklarında aşağıdakilerden hangisi görevlendirilir?',
      ['İdari yargı hâkimi'],['Cumhuriyet savcısı','Yazı işleri müdürü','Bilgi işlem müdürü','Adli yargı hâkimi','Mübaşir'],
      'Genelgenin 23 numaralı maddesi uyarınca UYAP Birim Sorumlusu olarak bölge adliye mahkemesi Cumhuriyet başsavcılıkları ile ağır ceza merkezi Cumhuriyet başsavcılıklarında Cumhuriyet savcısı, bölge idare mahkemesi başkanlıklarında idari yargı hâkimi görevlendirilir.')

    Q(B,'orta','madde','sayfa-3',
      'UYAP sisteminde yer alan elektronik ilan sistemine',
      G + 'yargı birimleri tarafından yapılan ilanların ayrıca hangi sisteme aktarılması istenmiştir?',
      ['UYAP sisteminde yer alan elektronik ilan sistemine'],['Resmî Gazete elektronik sistemine','Basın İlan Kurumu portalına','Ulusal Yargı Ağı çevrim içi duruşma sistemine','Vatandaş portalı bilgilendirme sistemine','UYAP SMS sistemine'],
      'Genelgenin 18 numaralı maddesi, yargı birimleri tarafından yapılan ilanların ayrıca UYAP sisteminde yer alan elektronik ilan sistemine aktarılmasını istemektedir.')

    Q(B,'orta','madde','sayfa-3',
      'is listelerindeki islerini bitirmeleri',
      G + 'görevi veya görev yeri değişen, emekli olan veya meslekle ilişiği kesilen kullanıcıların birimlerinden ayrılmadan önce **ne yapmaları** istenmiştir?',
      ['İş listelerindeki işlerini bitirmeleri'],['İş listelerini boş bırakıp ayrılmaları','İşlerini yeni görevlilere sözlü bildirmeleri','Elektronik imza cihazını başkasına devretmeleri','Parolalarını yeni görevliye vermeleri','İşleri yalnızca fiziki olarak teslim etmeleri'],
      'Genelgenin 17 numaralı maddesi, görevi veya görev yeri değişen, emekli olan veya meslekle ilişiği kesilen kullanıcıların birimlerinden ayrılmadan önce iş listelerindeki işlerini bitirmelerini istemektedir.')

    Q(B,'zor','madde','sayfa-2',
      'nufus, adres, tapu, sabika kaydi, yurt disi adres bilgisi',
      G + 'UYAP üzerinden sağlanan aşağıdaki bilgilerden hangisi **örnek olarak sayılmıştır** (bunların temini için ayrıca fiziki yazışma yapılmaması istenmiştir)?',
      ['Sabıka kaydı','Tapu bilgisi','Nüfus bilgisi'],
      ['Araç tescil belgesi','Vergi levhası','Sosyal güvenlik prim belgesi','Banka hesap ekstresi','Gümrük beyannamesi'],
      'Genelgenin 7 numaralı maddesi, UYAP üzerinden sağlanan nüfus, adres, tapu, sabıka kaydı, yurt dışı adres bilgisi gibi bilgi ve belgelerin temini için ayrıca fiziki yazışma yapılmamasını istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'UYAP SMS sisteminin etkin bir sekilde kullanilmasinin saglanmasi',
      G + 'yargının şeffaflığı ve vatandaşların kendileriyle ilgili yargılama faaliyetlerinden haberdar edilmesi bakımından **hangi sistemin** etkin kullanımı istenmiştir?',
      ['UYAP SMS sistemi'],['Elektronik tebligat sistemi','SEGBİS','Bilirkişi bilgi sistemi','Elektronik ilan sistemi','Ulusal yargı ağı çevrim içi duruşma sistemi'],
      'Genelgenin 22 numaralı maddesi, vatandaşların yargılama faaliyetlerinden haberdar edilmesine olanak sağlayan UYAP SMS sisteminin etkin kullanılmasını istemektedir.')

def g123():
    B = 'adalet-genelge-123'
    G = 'Adalet Bakanlığının 123 sayılı Bilgisayar ve Yan Donanımları Kullanma Talimatı konulu Genelgesine göre, '
    Q(B,'orta','genelge','sayfa-2',
      'batarya omrinin korunmasi icin hafta en az bir defa tam olarak sarj edilmesi',
      G + 'şahsi demirbaş olarak verilen dizüstü bilgisayarların batarya ömrünün korunması için **en az ne sıklıkla** tam olarak şarj edilmesi istenmiştir?',
      ['Haftada en az bir defa'],['Günde bir defa','Ayda bir defa','Üç ayda bir defa','Yılda bir defa','Her kullanımdan sonra'],
      'Talimatın 3 numaralı maddesi, batarya ömrünün korunması için dizüstü bilgisayarın hafta en az bir defa tam olarak şarj edilmesini ve batarya tam boşalıncaya kadar bataryadan çalışılmasını istemektedir.')

    Q(B,'orta','madde','sayfa-2',
      'yalnizca kesif ve otopsilerde kullanilmasi',
      G + 'dizüstü bilgisayarlarla birlikte kullanılmak üzere gönderilen taşınabilir yazıcılar **hangi işlemlerde** kullanılmalıdır?',
      ['Yalnızca keşif ve otopsilerde'],['Yalnızca duruşma salonlarında','Yalnızca makam odalarında','Adliye içinde her türlü yazıda','Lazer yazıcı bulunsa da tüm yazdırmalarda','Yalnızca arşiv işlemlerinde'],
      'Talimatın 4 numaralı maddesi, şarj edilebilir bataryalı taşınabilir yazıcıların verilişi amacına uygun olarak yalnızca keşif ve otopsilerde kullanılmasını istemektedir.')

    Q(B,'orta','madde','sayfa-2',
      'Adalet etki alanina (domain) ve UYAP portalina giris sifresinin hicbir sekilde baskalarina verilmemesi',
      G + 'Adalet etki alanına (domain) ve UYAP portalına giriş şifresinin **başkalarına verilmesi** hâlinde ortaya çıkacak hukuki ve cezai sorumluluk kime aittir?',
      ['Şifrenin sahibi olan kullanıcıya'],['Şifreyi kullanan üçüncü kişiye','Bilgi işlem personeline','Adliye yazı işleri müdürüne','Cumhuriyet başsavcısına','Adalet Bakanlığına'],
      'Talimatın 5 numaralı maddesi, şifrelerin hiçbir şekilde başkalarına verilmemesini ve kötü niyetli üçüncü kişilerin eline geçmesi durumunda ortaya çıkacak her türlü hukuki ve cezai sorumluluğun kullanıcıya ait olacağının bilinmesini istemektedir.')

    Q(B,'orta','madde','sayfa-2',
      'arizanin sadece teknik personel tarafindan giderilmesinin',
      G + 'lisanslı olarak yüklenmiş programlarda arıza meydana geldiğinde arızanın **kimler tarafından** giderilmesi sağlanmalıdır?',
      ['Yalnızca teknik personel tarafından'],['Kullanıcının kendisi tarafından','Yazı işleri müdürü tarafından','Tecrübeli herhangi bir personel tarafından','Cumhuriyet savcısı tarafından','Yazılım firmasının bölge temsilcisi dışında kimse tarafından'],
      'Talimatın 10 numaralı maddesi, hukuki ve cezai sorumluluk doğurması nedeniyle lisanslı olmayan programların yüklenmemesini ve lisanslı programlarda arıza meydana geldiğinde arızanın sadece teknik personel tarafından giderilmesinin sağlanmasını istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'sistem guvenligi agisindan D bolumine kaydedilmesi',
      G + 'işletim sistemi ve uygulama programlarının yüklü olduğu sabit diskin C bölümüne kişisel dosya kaydedilmeyerek, sistem güvenliği açısından **hangi bölüme** kaydedilmesi istenmiştir?',
      ['D bölümüne'],['A bölümüne','B bölümüne','E bölümüne','Masaüstüne','Çıkarılabilir belleğe yalnızca'],
      'Talimatın 12 numaralı maddesi, işletim sistemi ve uygulama programlarının yüklü olduğu sabit diskin C bölümüne kişisel dosya kaydedilmeyerek sistem güvenliği açısından D bölümüne kaydedilmesini istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'en az haftada bir defa iz birakmayacak nemli bez ile',
      G + 'masaüstü bilgisayar ve monitörlerin kullanan personel tarafından **en az ne sıklıkla** iz bırakmayacak nemli bez ile temizlenmesi istenmiştir?',
      ['Haftada bir defa'],['Her gün','Ayda bir defa','Üç ayda bir defa','Yılda iki defa','Yılda bir defa'],
      'Talimatın 20 numaralı maddesi, masaüstü bilgisayar ve monitörlerin kullanan personel tarafından en az haftada bir defa iz bırakmayacak nemli bez ile temizlenmesini, temizlik öncesinde elektrik fişinin prizden çekilmesini istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'Lazer yazicilarin 300*300 dpi',
      G + 'lazer yazıcıların hangi çözünürlük ve toner modunda kullanılması istenmiştir?',
      ['300*300 dpi çözünürlükte ve ekonomik toner modunda'],
      ['600*600 dpi çözünürlükte ve ekonomik toner modunda','1200*1200 dpi çözünürlükte ve normal toner modunda','300*300 dpi çözünürlükte ve en yüksek toner modunda','150*150 dpi çözünürlükte ve normal toner modunda','Yazıcının en yüksek çözünürlüğünde ve en koyu modunda'],
      'Talimatın 23 numaralı maddesi, lazer yazıcıların 300*300 dpi çözünürlükte ve ekonomik toner modunda kullanılmasını, daha yüksek çözünürlükte çıktı almanın gereksiz yere daha fazla toner harcamaya neden olacağının bilinmesini istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'UPS elektrik prizlerine bilgisayar ve yan donanimlari haricindeki elektrikli cihazlarin kesinlikle',
      G + 'kablo kanalları üzerinde bulunan **kırmızı renkli UPS elektrik prizlerine** aşağıdakilerden hangisi takılabilir?',
      ['Bilgisayar ve yan donanımları'],['Elektrikli ısıtıcı','Çay makinesi','Soba','Klima','Elektrikli süpürge'],
      'Talimatın 27 numaralı maddesi, kırmızı renkli UPS elektrik prizlerine bilgisayar ve yan donanımları haricindeki elektrikli cihazların kesinlikle takılmamasını istemektedir.')

    Q(B,'zor','madde','sayfa-3',
      'Mali Isler Dairesi Baskanligina teslim edilmek',
      G + 'demirbaş olarak teslim edilen dizüstü bilgisayarlar emeklilik, istifa, kurum değiştirme gibi durumlarda **hangi birime teslim edilmek üzere** tutanakla iade edilir?',
      ['İdari ve Mali İşler Dairesi Başkanlığına'],['Bilgi İşlem Dairesi Başkanlığına','Strateji Geliştirme Dairesi Başkanlığına','Personel Genel Müdürlüğüne','Hukuk İşleri Genel Müdürlüğüne','Teftiş Kurulu Başkanlığına'],
      'Talimatın 29 numaralı maddesi, demirbaş dizüstü bilgisayarların emeklilik, istifa, kurum değiştirme gibi durumlarda İdari ve Mali İşler Dairesi Başkanlığına teslim edilmek üzere tutanakla Cumhuriyet başsavcılığı veya bölge idare mahkemesi başkanlıklarına eksiksiz ve çalışır durumda iade edilmesini istemektedir.')

    Q(B,'orta','madde','sayfa-3',
      'bitmis toner kartuslarinin kesinlikle',
      G + 'lazer yazıcılara ait **bitmiş toner kartuşları** hakkında aşağıdakilerden hangisi istenmiştir?',
      ['Kesinlikle atılmaması ve orijinal kutuları içinde muhafaza edilmesi'],['Hemen çöpe atılması','Kullanıcı tarafından yeniden doldurulması','Teknik personele teslim edilmeden yakılması','Zimmetten düşülerek satılması','Yalnızca yetkili olmayan bir firmaya verilmesi'],
      'Talimatın 25 numaralı maddesi, bitmiş toner kartuşlarının kesinlikle atılmamasını ve istenildiğinde gönderilmeye hazır olacak şekilde orijinal kutuları içinde muhafaza edilmesini istemektedir.')

    Q(B,'kolay','genelge','sayfa-1',
      'bilgisayar kullanan kalem ve burolarin uygun yerlerine',
      G + 'Talimatın, bilgisayar kullanan kalem ve bürolarda **nasıl** bulundurulması istenmiştir?',
      ['Uygun yerlere asılması'],['Yalnızca dosya içinde saklanması','Yalnızca arşive kaldırılması','Yalnızca elektronik ortamda tutulması','Yalnızca yöneticilere dağıtılması','Yalnızca bilgi işlem odasında bulundurulması'],
      '123 sayılı Genelge, ekteki Talimatta belirtilen hususlara titizlikle uyulmasını, kullanıcılara gerekli tebligatın yapılmasını ve talimatın bilgisayar kullanan kalem ve büroların uygun yerlerine asılmasını istemiştir.')

def g25():
    B = 'adalet-genelge-25-1'
    G = 'Adalet Bakanlığının 25/1 sayılı Resmi Yazışmalar konulu Genelgesine göre, '
    Q(B,'orta','genelge','sayfa-1',
      'aksi istenmedikce mutlak surette',
      G + 'merkez ve bağlı ilçe Cumhuriyet savcılarının Bakanlıkla olan yazışmaları, aksi istenmedikçe **hangi makam aracı kılınarak** yapılır?',
      ['Bağlı bulundukları ağır ceza Cumhuriyet başsavcılığı'],['Adalet komisyonu başkanlığı','Bölge adliye mahkemesi başkanlığı','Hâkimler ve Savcılar Kurulu','Adli yargı ilk derece mahkemeleri adalet komisyonu','Valilik'],
      'Genelgenin 1 numaralı maddesi uyarınca merkez ve bağlı ilçe Cumhuriyet savcılarının Bakanlıkla yazışmaları, aksi istenmedikçe mutlak surette bağlı bulundukları ağır ceza Cumhuriyet başsavcılığı aracı kılınmak suretiyle yapılır.')

    Q(B,'orta','madde','sayfa-2',
      'yazismalarda yarim kagit kullanilmayip A4 kagit kullanilmasi',
      G + 'yazışmalarda **hangi kâğıdın kullanılması** istenmiştir?',
      ['A4 kâğıt kullanılması, yarım kâğıt kullanılmaması'],['Yarım kâğıt kullanılması','A5 kâğıt kullanılması','Çift taraflı yarım kâğıt kullanılması','Yalnızca kurumun özel kâğıdının kullanılması','Müsvedde kâğıt kullanılması'],
      'Genelgenin 2 numaralı maddesi, yazışmalarda yarım kâğıt kullanılmayıp A4 kâğıt kullanılmasını istemektedir.')

    Q(B,'zor','madde','sayfa-2',
      'ozellikle derkenar ile evrakin havale edilmesi isleminden kacinilmasi',
      G + 'evrakın havale edilmesinde **özellikle kaçınılması** istenen işlem aşağıdakilerden hangisidir?',
      ['Derkenar ile evrakın havale edilmesi'],['Evrakın ilgili birime havale edilmesi','Gelen evrakın kayda alınması','Yazıda ilgilerin gösterilmesi','Yazıda sayı ve konu belirtilmesi','Gizlilik derecesine dikkat edilmesi'],
      'Genelgenin 2 numaralı maddesi, özellikle derkenar ile evrakın havale edilmesi işleminden kaçınılmasını istemektedir.')

    Q(B,'orta','madde','sayfa-2',
      'Turk Dil Kurumu tarafindan hazirlanan Imla Kilavuzu ve Turkce',
      G + 'yazıların hangi kaynaklar esas alınarak yazılması istenmiştir?',
      ['Türk Dil Kurumu tarafından hazırlanan İmla Kılavuzu ve Türkçe Sözlük'],['Resmî Gazete yayım kuralları','Türk Dil Kurumunun yabancı sözcük kılavuzu','Yargıtay kararlarının yazım dili','Üniversitelerin akademik yazım kılavuzu','Adalet Bakanlığının iç yazışma şablonları yalnızca'],
      'Genelgenin 2 numaralı maddesi, yazının Türk Dil Kurumu tarafından hazırlanan İmla Kılavuzu ve Türkçe Sözlük esas alınarak dilbilgisi kurallarına göre yaşayan Türkçe ile yazılmasını istemektedir.')

    Q(B,'zor','madde','sayfa-2',
      'bizzat Cumhuriyet bassavcilari veya gorevlendirecegi bir Cumhuriyet ... tarafindan ya da onlarin gozetimlerinde acilarak gelis tarihinin yazilmasi',
      G + 'Bakanlıktan gönderilen yazılara ilişkin zarflar **kimler tarafından veya kimlerin gözetiminde** açılır?',
      ['Bizzat Cumhuriyet başsavcıları veya görevlendireceği bir Cumhuriyet savcısı tarafından ya da onların gözetiminde'],
      ['Yalnızca yazı işleri müdürü tarafından','Yalnızca zabıt katibi tarafından','Yalnızca mübaşir tarafından','Yalnızca adalet komisyonu başkanı tarafından','Yalnızca bilgi işlem personeli tarafından'],
      'Genelgenin 3 numaralı maddesi uyarınca Bakanlıktan gönderilen yazılara ilişkin zarflar bizzat Cumhuriyet başsavcıları veya görevlendireceği bir Cumhuriyet savcısı tarafından ya da onların gözetiminde açılarak geliş tarihi yazılır ve yapılacak işlemler açık biçimde belirtilerek evrak ilgili birimlere havale edilir.')

    Q(B,'zor','capraz-madde','sayfa-2',
      'Bakanligimiz araci kilinmaksizin',
      G + '4483 sayılı Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanun hükümleri gereğince yapılan soruşturmalar dolayısıyla **diğer bakanlıklarla yapılacak yazışmalar** nasıl yürütülür?',
      ['Adalet Bakanlığı aracı kılınmaksızın ağır ceza Cumhuriyet başsavcıları aracılığıyla'],
      ['Adalet Bakanlığı aracı kılınarak','Hâkimler ve Savcılar Kurulu aracılığıyla','Doğrudan ilçe Cumhuriyet savcıları tarafından Cumhurbaşkanlığına','Bölge adliye mahkemesi başkanlığı aracılığıyla','Valilikler aracılığıyla'],
      'Genelgenin 4 numaralı maddesi uyarınca soruşturma kapsamı dışında kalan yazışmalar Bakanlık aracı kılınarak yapılırken, 4483 sayılı Kanun hükümleri gereğince yapılan soruşturmalar dolayısıyla diğer bakanlıklarla yapılacak yazışmalar Bakanlık aracı kılınmaksızın ağır ceza Cumhuriyet başsavcıları aracılığıyla yürütülür.')

    Q(B,'zor','madde','sayfa-1',
      'Hakimler ve savcilar idari gorevleri yonunden Adalet Bakanligina baglidirlar',
      G + 'Anayasanın 140 ıncı maddesinin altıncı fıkrası uyarınca hâkimler ve savcıların **hangi yönden** Adalet Bakanlığına bağlı oldukları belirtilmiştir?',
      ['İdari görevleri yönünden'],['Yargısal görevleri yönünden','Disiplin görevleri yönünden yalnızca','Mali görevleri yönünden yalnızca','Tüm görevleri yönünden','Yalnızca soruşturma görevleri yönünden'],
      'Genelge, Anayasanın 140 ıncı maddesinin altıncı fıkrasındaki "Hâkimler ve savcılar idari görevleri yönünden Adalet Bakanlığına bağlıdırlar" hükmüne atıf yaparak Cumhuriyet savcılarının yargıya ilişkin görevlerinin yanında idari görevlerinin de bulunduğunu belirtmektedir.')

    Q(B,'orta','madde','sayfa-2',
      'yaziyi imzalayanin adi, soyadi, unvani, sicil numaras',
      G + 'Bakanlıkla yapılan yazışmalarda **yazıyı imzalayanın hangi bilgilerinin** belirtilmesi istenmiştir?',
      ['Adı, soyadı, unvanı, sicil numarası ve görev yeri'],['Yalnızca adı ve soyadı','Yalnızca unvanı ve görev yeri','Adı, soyadı ve doğum tarihi','Adı, soyadı ve kimlik numarası','Yalnızca sicil numarası'],
      'Genelgenin 1 numaralı maddesi, Bakanlıkla yazışmalarda yazıyı imzalayanın adı, soyadı, unvanı, sicil numarası ve görev yerinin belirtilmesini istemektedir.')

if __name__ == '__main__':
    g176(); g124(); g123(); g25()
    yaz('gece-f-gen.tmp.json')
