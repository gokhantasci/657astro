# -*- coding: utf-8 -*-
from gece_d_02_lib import Q
K = '6245'
H = '6245 sayılı Harcırah Kanunu'

Q(K,'kolay','madde','m2',
 'Reisicumhurun memleket iç ve dışındaki seyahatleri dolayısiyle vâkı bilcümle masrafları bu kanun hükümlerine tabi tutulmaksızın ödenir.',
 H+'’na göre, Reisicumhurun memleket iç ve dışındaki seyahatleri dolayısıyla doğan bütün masrafları nasıl ödenir?',
 ['Bu Kanun hükümlerine tabi tutulmaksızın ödenir.'],
 ['Bu Kanunun 4 üncü derecedeki memurlara ilişkin hükümlerine göre ödenir.',
  'Bu Kanunun yurt dışı gündeliklerine ilişkin hükümlerine göre ödenir.',
  'Maliye Bakanlığınca belirlenecek esaslara göre ödenir.',
  'Bu Kanundaki yol masrafı ve yevmiye hükümlerine göre ödenir.',
  'Yalnızca gerçek masraf üzerinden ve belge karşılığında ödenir.'],
 'm. 2 uyarınca Reisicumhurun memleket iç ve dışındaki seyahatleri dolayısıyla doğan bütün masrafları bu Kanun hükümlerine tabi tutulmaksızın ödenir.', fikra=None)

Q(K,'orta','madde','m3',
 'c. Memur: Personel kanunları hükümlerine göre aylık alan kimseleri (Yardımcı hizmetler sınıfına dahil personel hariç);',
 H+' m. 3’e göre, “memur” aşağıdakilerden hangisi olarak tanımlanmıştır?',
 ['Personel kanunları hükümlerine göre aylık alan kimseler (yardımcı hizmetler sınıfına dâhil personel hariç)'],
 ['Personel kanunları hükümlerine göre aylık alan kimseler (yardımcı hizmetler sınıfına dâhil personel dâhil)',
  'Kurumlarda yalnız ödenek mukabili çalışan kimseler',
  'İş kanunlarına göre işçi sayılan kimseler',
  'Kurumlarda çalıştırılan tarım ve orman işçileri',
  'Kurumlarca geçici bir vazife ile görevlendirilen ve aylık almayan kimseler'],
 'm. 3/c uyarınca memur, personel kanunları hükümlerine göre aylık alan kimselerdir; yardımcı hizmetler sınıfına dâhil personel bu tanımın dışındadır ve m. 3/d uyarınca hizmetli sayılır.', fikra='c')

Q(K,'orta','madde','m3',
 'd. Hizmetli: Personel kanunlarına göre yardımcı hizmetler sınıfına dahil personeli, kurumlarda yalnız ödenek mukabili çalışanlarla kurumlarda çalıştırılan tarım ve orman işçilerini ve iş kanunlarına göre işçi sayılan kimseleri;',
 H+' m. 3’e göre, aşağıdakilerden hangileri “hizmetli” kapsamında sayılır?',
 ['Personel kanunlarına göre yardımcı hizmetler sınıfına dâhil personel','Kurumlarda yalnız ödenek mukabili çalışanlar','Kurumlarda çalıştırılan tarım ve orman işçileri','İş kanunlarına göre işçi sayılan kimseler'],
 ['Personel kanunlarına göre genel idare hizmetleri sınıfında aylık alan personel','Personel kanunlarına göre teknik hizmetler sınıfında aylık alan personel',
  'Personel kanunlarına göre sağlık hizmetleri sınıfında aylık alan personel','Personel kanunlarına göre avukatlık hizmetleri sınıfında aylık alan personel',
  'Personel kanunlarına göre eğitim ve öğretim hizmetleri sınıfında aylık alan personel'],
 'm. 3/d uyarınca hizmetli; yardımcı hizmetler sınıfına dâhil personeli, kurumlarda yalnız ödenek mukabili çalışanları, tarım ve orman işçilerini ve iş kanunlarına göre işçi sayılan kimseleri ifade eder. Aylık alan diğer sınıf personeli m. 3/c uyarınca memurdur.', fikra='d')

Q(K,'orta','madde','m3',
 'e. Aile fertleri: Memur ve hizmetlinin, harcırah verilmesini gerektiren olay sırasında evlilik bağıyla bağlı olduğu eşi ile bakmakla yükümlü olduğu usul ve füruu ve erkek ve kız kardeşlerini;',
 H+' m. 3’e göre, “aile fertleri” kapsamında aşağıdakilerden hangileri sayılır?',
 ['Harcırah verilmesini gerektiren olay sırasında evlilik bağıyla bağlı olduğu eşi','Bakmakla yükümlü olduğu usulü ve füruu','Bakmakla yükümlü olduğu erkek ve kız kardeşleri'],
 ['Evlilik bağı bulunmaksızın birlikte yaşadığı kişi','Harcırah verilmesini gerektiren olaydan önce boşandığı eski eşi','Bakmakla yükümlü olmadığı kardeşleri',
  'Bakmakla yükümlü olmadığı usulü','Yeğenleri ve amca, dayı gibi yakın akrabaları','Eşinin kardeşleri ve eşinin yeğenleri'],
 'm. 3/e uyarınca aile fertleri; harcırah verilmesini gerektiren olay sırasında evlilik bağıyla bağlı olunan eş ile bakmakla yükümlü olunan usul, füru ve erkek ve kız kardeşlerdir.', fikra='e')

Q(K,'zor','madde','m3',
 'f. Bagaj: Memur ve hizmetlinin mensup olduğu kuruma veya şahsına ait olup, resmi vazife için kullanılabilecek eşya ile yolcunun bu seyahati için ihtiyacı bulunan şahsi eşyasından mutat surette taşınması mümkün olanları;',
 H+' m. 3’e göre, “bagaj” aşağıdakilerden hangisi olarak tanımlanmıştır?',
 ['Memur ve hizmetlinin mensup olduğu kuruma veya şahsına ait olup resmi vazife için kullanılabilecek eşya ile yolcunun bu seyahati için ihtiyacı bulunan şahsi eşyasından mutat surette taşınması mümkün olanlar'],
 ['Yalnızca memur ve hizmetlinin şahsına ait olup resmi vazife için kullanılabilecek eşya',
  'Memur ve hizmetlinin aile fertlerine ait olan ve taşınması mümkün olan her türlü eşya',
  'Yalnızca kuruma ait olup resmi vazife için kullanılacak araç, gereç ve malzeme',
  'Memur ve hizmetlinin yeni memuriyet mahalline götüreceği mobilya ve beyaz eşya dâhil bütün ev eşyası',
  'Yolcunun seyahati için ihtiyacı bulunan, ağırlığı ve niteliği ne olursa olsun bütün eşyası'],
 'm. 3/f uyarınca bagaj, memur ve hizmetlinin mensup olduğu kuruma veya şahsına ait olup resmi vazife için kullanılabilecek eşya ile yolcunun bu seyahati için ihtiyacı bulunan şahsi eşyasından mutat surette taşınması mümkün olanlardır.', fikra='f')

Q(K,'orta','madde','m4',
 '5. Memur veya hizmetlinin vefatında aile fertlerine, çocuklara refakat ettirilecek memur ve hizmetlilere;',
 H+' m. 4’e göre, memur veya hizmetlinin vefatında harcırah aşağıdakilerden hangisine verilir?',
 ['Aile fertlerine'],
 ['Yalnızca vefat edenin eşine','Yalnızca vefat edenin çocuklarına','Vefat edenin mirasçılarına','Vefat edenin vasiyetle belirlediği kişilere','Vefat edenin kurumunun yönetim kuruluna'],
 'm. 4/5 uyarınca memur veya hizmetlinin vefatında aile fertlerine ve çocuklara refakat ettirilecek memur ve hizmetlilere harcırah verilir. Aile fertleri m. 3/e’de tanımlanmıştır.', fikra='5')

Q(K,'orta','madde','m4',
 '4. Hizmetlilerden cezaen olmamak üzere vazifelerine son verilenlere ve bunların aile fertlerine;',
 H+' m. 4’e göre, hizmetliler bakımından aşağıdakilerden hangisi doğrudur?',
 ['Cezaen olmamak üzere vazifelerine son verilenlere ve bunların aile fertlerine harcırah verilir.'],
 ['Cezaen vazifelerine son verilenlere ve bunların aile fertlerine harcırah verilir.',
  'Vazifelerine hangi sebeple olursa olsun son verilenlere harcırah verilmez.',
  'Cezaen olmamak üzere vazifelerine son verilenlere harcırah verilir, ancak aile fertlerine verilmez.',
  'Yalnızca emekliye ayrılan hizmetlilerin aile fertlerine harcırah verilir.',
  'Cezaen olmamak üzere vazifelerine son verilenlere yalnızca yol masrafı verilir.'],
 'm. 4/4 uyarınca hizmetlilerden cezaen olmamak üzere vazifelerine son verilenlere ve bunların aile fertlerine harcırah verilir; cezaen son verilenler bu kapsama girmez.', fikra='4')

Q(K,'orta','madde','m5',
 'Harcırah; yol masrafı, yevmiye, aile masrafı ve yer değiştirme masrafını ihtiva eder.',
 H+' m. 5’e göre, harcırahın unsurları arasında aşağıdakilerden hangileri yer alır?',
 ['Yol masrafı','Yevmiye','Aile masrafı','Yer değiştirme masrafı'],
 ['Konut kirası yardımı','Görev tazminatı','Fazla çalışma ücreti','Makam tazminatı','Taşınma ikramiyesi','Ek ders ücreti'],
 'm. 5 uyarınca harcırah; yol masrafı, yevmiye, aile masrafı ve yer değiştirme masrafını ihtiva eder. İlgili bunlardan birine, birkaçına veya tamamına müstahak olabilir.', fikra=None)

Q(K,'orta','madde','m6',
 'Gidip gelmeye en uygun ve kullanılması mutat olan bu yolda hem muayyen, hem gayrimuayyen tarifeli taşıt işletilmekte ise harcırah hesabında muayyen tarifeli taşıt esas alınır.',
 H+' m. 6’ya göre, gidip gelmeye en uygun ve kullanılması mutat olan yolda hem muayyen hem de gayrimuayyen tarifeli taşıt işletiliyorsa harcırah hesabında hangi taşıt esas alınır?',
 ['Muayyen tarifeli taşıt'],
 ['Gayrimuayyen tarifeli taşıt','Daha ucuz olan taşıt','Memurun tercih ettiği taşıt','Daha kısa sürede varılan taşıt','Daire amirinin seçeceği taşıt'],
 'm. 6/2 uyarınca bu yolda hem muayyen hem gayrimuayyen tarifeli taşıt işletilmekte ise harcırah hesabında muayyen tarifeli taşıt esas alınır.', fikra='2')

Q(K,'zor','madde','m6',
 'Birinci fıkraya göre takip edilmesi gereken yolun dışında bir yoldan veya kullanılması gereken taşıt aracından başka bir araçla yolculuk yapılmasının işin gereğine göre zorunlu olması halinde, bu yol ve taşıt aracına ilişkin masrafların kabulü merkezde ita amiri veya bu durumda olan amirlerin, taşrada memur veya hizmetlinin mensup olduğu kurumun ita amiri durumunda olan kimsenin veya mahallin en büyük askeri ve mülki amirinin önceden verilmiş yazılı bir emri bulunmasına bağlıdır.',
 'Bir memur, işin gereğine göre zorunlu olarak harcırah hesabında esas alınan yolun dışında bir yoldan seyahat edecektir.\n**'+H+' m. 6’ya göre, bu yol ve taşıt aracına ilişkin masrafların kabulü aşağıdakilerden hangisine bağlıdır?**',
 ['Merkezde ita amiri veya bu durumda olan amirlerin, taşrada kurumun ita amiri durumunda olan kimsenin veya mahallin en büyük askeri ve mülki amirinin önceden verilmiş yazılı bir emri bulunmasına'],
 ['Seyahat tamamlandıktan sonra düzenlenecek yazılı bir rapora','Maliye Bakanlığından alınacak izne','Yalnızca memurun beyanına ve masraf belgelerine',
  'Muhasebe yetkilisinin sözlü onayına','Kurumun denetim elemanlarının seyahat sonrası düzenleyeceği tutanağa'],
 'm. 6/4 uyarınca zorunlu hâllerde farklı yol veya taşıt masraflarının kabulü, merkezde ita amirinin, taşrada kurumun ita amiri durumunda olan kimsenin veya mahallin en büyük askeri ve mülki amirinin önceden verilmiş yazılı emrine bağlıdır.', fikra='4')

Q(K,'zor','madde','m6',
 'Ancak, işin veya hizmetin gerekli kıldığı durumlarda uçak kiralamak suretiyle seyahat edilebilmesi, seyahatin yurtiçinde olması ve bu seyahatle ilgili Bakanın veya misafiri yabancı Bakanın bizzat katılması hallerinde mümkündür.',
 H+' m. 6’ya göre, işin veya hizmetin gerekli kıldığı durumlarda uçak kiralamak suretiyle seyahat edilebilmesi hangi hâllerde mümkündür?',
 ['Seyahatin yurtiçinde olması ve bu seyahatle ilgili Bakanın veya misafiri yabancı Bakanın bizzat katılması hâllerinde'],
 ['Seyahatin yurtdışında olması ve ilgili Bakan yardımcısının bizzat katılması hâllerinde','Seyahatin yurtiçinde olması ve ilgili genel müdürün bizzat katılması hâllerinde',
  'Seyahatin yurtiçinde olması ve Maliye Bakanlığının izin vermesi hâllerinde','Seyahat edenlerin sayısının beşi geçmesi hâllerinde','Muayyen tarifeli taşıtın bulunmaması hâllerinde'],
 'm. 6/5 uyarınca uçak kiralamak suretiyle seyahat, işin veya hizmetin gerekli kıldığı durumlarda, seyahatin yurtiçinde olması ve bu seyahatle ilgili Bakanın veya misafiri yabancı Bakanın bizzat katılması hâllerinde mümkündür.', fikra='5')

Q(K,'orta','madde','m7',
 'Hizmetlilerin harcırahı, aldıkları aylık ücret veya ödeneklerine; gündelik ile çalışanların harcırahı da gündeliklerinin 30 katına en yakın memur aylık tutarı üzerinden hesaplanır. Şu kadar ki (Ödenek mukabili çalışanlar hariç) bunların harcırahları hiçbir suretle 4 üncü derecedeki memurlara verilen miktarı geçemez.',
 H+' m. 7’ye göre, gündelik ile çalışan hizmetlilerin harcırahı hangi tutar üzerinden hesaplanır ve ödenek mukabili çalışanlar hariç olmak üzere üst sınırı nedir?',
 ['Gündeliklerinin 30 katına en yakın memur aylık tutarı üzerinden hesaplanır; hiçbir suretle 4 üncü derecedeki memurlara verilen miktarı geçemez.'],
 ['Gündeliklerinin 15 katına en yakın memur aylık tutarı üzerinden hesaplanır; hiçbir suretle 4 üncü derecedeki memurlara verilen miktarı geçemez.',
  'Gündeliklerinin 30 katına en yakın memur aylık tutarı üzerinden hesaplanır; hiçbir suretle 1 inci derecedeki memurlara verilen miktarı geçemez.',
  'Gündeliklerinin 30 katına en yakın memur aylık tutarı üzerinden hesaplanır; üst sınır öngörülmemiştir.',
  'Son aylık ücretlerinin yarısı üzerinden hesaplanır; hiçbir suretle 4 üncü derecedeki memurlara verilen miktarı geçemez.',
  'Gündeliklerinin 60 katına en yakın memur aylık tutarı üzerinden hesaplanır; hiçbir suretle 8 inci derecedeki memurlara verilen miktarı geçemez.'],
 'm. 7/2 uyarınca gündelik ile çalışanların harcırahı gündeliklerinin 30 katına en yakın memur aylık tutarı üzerinden hesaplanır; ödenek mukabili çalışanlar hariç bunların harcırahları hiçbir suretle 4 üncü derecedeki memurlara verilen miktarı geçemez.', fikra='2')

Q(K,'orta','vaka','m7',
 'Terfi suretiyle atananların harcırahı, terfi ettikleri aylık derecesi üzerinden ödenir.',
 'Bir memur, terfi suretiyle başka bir mahalle atanmıştır.\n**'+H+' m. 7’ye göre, bu memura ödenecek harcırah hangi aylık derecesi üzerinden hesaplanır?**',
 ['Terfi ettiği aylık derecesi üzerinden'],
 ['Terfiden önceki aylık derecesi üzerinden','Kurumun 1 inci derecesi üzerinden','Kurumun 4 üncü derecesi üzerinden','Kazanılmış hak aylık derecesinin yarısı üzerinden','Yeni görev yerindeki en kıdemsiz memurun derecesi üzerinden'],
 'm. 7/3 uyarınca terfi suretiyle atananların harcırahı, terfi ettikleri aylık derecesi üzerinden ödenir.', fikra='3')

Q(K,'zor','madde','m8',
 'Ancak, ilgili Bakanlığın teklifi ve Maliye Bakanlığının olumlu görüşü üzerine, bu gibi kimselerden icabedenlere 4 ncü dereceden daha yüksek memurlara ödenebilecek yol masrafı ve gündelik verilebilir.',
 H+' m. 8’e göre, memur veya hizmetli olmadığı hâlde kurumlarca geçici bir görevle görevlendirilenlerden icabedenlere 4 üncü dereceden daha yüksek memurlara ödenebilecek yol masrafı ve gündelik hangi şartla verilebilir?',
 ['İlgili Bakanlığın teklifi ve Maliye Bakanlığının olumlu görüşü üzerine'],
 ['Yalnızca kurumun ita amirinin onayı üzerine','Yalnızca Cumhuriyet başsavcılığının talebi üzerine','İlgili Bakanlığın teklifi üzerine, Maliye Bakanlığının görüşü aranmaksızın',
  'Sayıştayın olumlu görüşü üzerine','Hiçbir şartla verilemez'],
 'm. 8/2 uyarınca bu kimselere 4 üncü dereceden daha yüksek memurlara ödenebilecek yol masrafı ve gündelik, ilgili Bakanlığın teklifi ve Maliye Bakanlığının olumlu görüşü üzerine verilebilir.', fikra='2')

Q(K,'zor','vaka','m8',
 'Sözleşmeli olarak çalıştırılıp da sözleşmelerinde verilecek harcırah belirtilmiş olan kimseler hakkında bu madde hükmü uygulanmaz.',
 'Memur veya hizmetli olmadığı hâlde bir kurumca geçici bir görevle görevlendirilen bir kişi, sözleşmeli olarak çalıştırılmakta ve sözleşmesinde verilecek harcırah belirtilmiş bulunmaktadır.\n**'+H+' m. 8’e göre, bu kişi bakımından aşağıdakilerden hangisi doğrudur?**',
 ['Memur veya hizmetli olmayanların harcırahına ilişkin m. 8 hükmü bu kişi hakkında uygulanmaz.'],
 ['Harcırahı, 4 üncü dereceye kadar olan memurlardan birine kıyasen kurumca takdir olunur.',
  'Harcırahı, sözleşmesine bakılmaksızın 4 üncü dereceli memurun harcırahı kadar ödenir.',
  'Harcırahı, Maliye Bakanlığınca ayrıca belirlenir.',
  'Harcırah ödenmez.',
  'Harcırahı, yalnızca sözleşmede belirtilen miktarın yarısı kadar ödenir.'],
 'm. 8/3 uyarınca sözleşmeli olarak çalıştırılıp da sözleşmelerinde verilecek harcırah belirtilmiş olan kimseler hakkında m. 8 hükmü uygulanmaz.', fikra='3')

Q(K,'orta','madde','m9',
 'Naklen veya tahvilen başka bir mahalle gönderilenlere, bu tayinleri sırasında mezunen başka bir mahalde bulunsalar dahi, eski memuriyetleri mahallinden;',
 'Naklen başka bir mahalle gönderilen bir memur, tayini sırasında mezunen başka bir mahalde bulunmaktadır.\n**'+H+' m. 9’a göre, bu memura daimi vazife harcırahı hangi mahalden itibaren verilir?**',
 ['Eski memuriyeti mahallinden itibaren'],
 ['Mezunen bulunduğu mahalden itibaren','Yeni memuriyet mahallinden itibaren','İkametgâhının bulunduğu mahalden itibaren','Tayin emrinin tebliğ edildiği mahalden itibaren','Aile fertlerinin bulunduğu mahalden itibaren'],
 'm. 9/b uyarınca naklen veya tahvilen başka bir mahalle gönderilenlere, tayinleri sırasında mezunen başka bir mahalde bulunsalar dahi, daimi vazife harcırahı eski memuriyetleri mahallinden itibaren verilir.', fikra='b')

Q(K,'orta','madde','m12',
 'Ancak muvakkat vazife ile yabancı memleketlere gönderilenlerden vefat edenlerin bu suretle uhdelerinde bırakılacak fark, bunların bu kanuna göre müstahak bulundukları dış yevmiyelerin on günlüğüne tekabül eden miktarından fazla olamaz.',
 H+' m. 12’ye göre, muvakkat vazife ile yabancı memleketlere gönderilenlerden vefat edenlerin uhdelerinde bırakılacak fark, müstahak bulundukları dış yevmiyelerin kaç günlüğüne tekabül eden miktarından fazla olamaz?',
 ['On günlüğüne'],
 ['Üç günlüğüne','Beş günlüğüne','Yedi günlüğüne','On beş günlüğüne','Otuz günlüğüne'],
 'm. 12 uyarınca muvakkat vazife ile yabancı memleketlere gönderilenlerden vefat edenlerin uhdelerinde bırakılacak fark, müstahak bulundukları dış yevmiyelerin on günlüğüne tekabül eden miktarından fazla olamaz.', fikra=None)

Q(K,'orta','madde','m18',
 'a. Görevlerine ait mesleki ve sıhhi yeterliklerinin tespiti veya kurumlarınca görülecek lüzum üzerine imtihan için gönderilenlere, gidiş ve dönüşleri için yol masrafı ve gündelik ile bu amaçla gönderildikleri yerde geçen sürenin en çok yedi günü için gündelik ödenir.',
 H+' m. 18’e göre, memuriyet mahalli dışına mesleki ve sıhhi yeterliklerinin tespiti veya imtihan için gönderilenlere, gönderildikleri yerde geçen sürenin en çok kaç günü için gündelik ödenir?',
 ['Yedi günü için'],
 ['Üç günü için','Beş günü için','On günü için','On beş günü için','Otuz günü için'],
 'm. 18/a uyarınca bu amaçla gönderilenlere gidiş ve dönüşleri için yol masrafı ve gündelik ile gönderildikleri yerde geçen sürenin en çok yedi günü için gündelik ödenir.', fikra='a')

Q(K,'zor','madde','m18',
 'b. Hava değişimi maksadıyla gönderilenlere gidiş ve dönüşleri için yol masrafı ile yalnız yolda geçen süre için gündelik ödenir.',
 H+' m. 18’e göre, memuriyet mahalli dışına hava değişimi maksadıyla gönderilenlere hangi giderler ödenir?',
 ['Gidiş ve dönüşleri için yol masrafı ile yalnız yolda geçen süre için gündelik'],
 ['Gidiş ve dönüşleri için yol masrafı ile gönderildikleri yerde geçen sürenin en çok yedi günü için gündelik',
  'Yalnızca gidişleri için yol masrafı ile yolda geçen süre için gündelik',
  'Yalnızca gönderildikleri yerde geçen sürenin tamamı için gündelik',
  'Gidiş ve dönüşleri için yol masrafı ile yer değiştirme masrafı',
  'Gidiş ve dönüşleri için yol masrafı ile aile masrafı'],
 'm. 18/b uyarınca hava değişimi maksadıyla gönderilenlere gidiş ve dönüşleri için yol masrafı ile yalnız yolda geçen süre için gündelik ödenir; gönderildikleri yerde kalınan süre için gündelik verilmez.', fikra='b')

Q(K,'orta','vaka','m19',
 'Muvakkat vazife mahallinde hastalanmaları sebebiyle vazife ifa edemiyen memur ve hizmetlilere, bu sebeple vazife göremedikleri günlerin en çok yedi günü için yevmiye verilebilir. Hastanede yatırılmak suretiyle tedavi masraflarının kurumlarınca ödenmesi halinde bu günler için yevmiye verilmez.',
 'Muvakkat vazife ile gönderilen bir memur, vazife mahallinde hastalanmış ve hastanede yatırılarak tedavi edilmiştir; tedavi masrafları da kurumunca ödenmiştir.\n**'+H+' m. 19’a göre, memura hastalık nedeniyle vazife göremediği günler için yevmiye bakımından aşağıdakilerden hangisi uygulanır?**',
 ['Bu günler için yevmiye verilmez.'],
 ['Vazife göremediği günlerin tamamı için yevmiye verilir.','Vazife göremediği günlerin en çok yedi günü için yevmiye verilir.',
  'Vazife göremediği günler için yarım yevmiye verilir.','Vazife göremediği günlerin en çok otuz günü için yevmiye verilir.','Yevmiye yerine yer değiştirme masrafı verilir.'],
 'm. 19 uyarınca muvakkat vazife mahallinde hastalananlara vazife göremedikleri günlerin en çok yedi günü için yevmiye verilebilir; ancak hastanede yatırılarak tedavi masraflarının kurumlarınca ödenmesi hâlinde bu günler için yevmiye verilmez.', fikra=None)

Q(K,'orta','madde','m21',
 'Şehir ve kasaba haricinde, yatacak yeri bulunmıyan ve böyle bir yeri bulunan mahalle bir nakil vasıtası ile gidilip gelinmesi zaruri olan yerlere muvakkat vazife ile gönderilenlere, her gün için bu mahalden en yukarı köy, kasaba veya şehre kadar gidiş ve geliş mütat nakil vasıtası ücreti ödenir.',
 H+' m. 21’e göre, şehir ve kasaba haricinde yatacak yeri bulunmayan ve yatacak yeri bulunan mahalle bir nakil vasıtası ile gidilip gelinmesi zorunlu olan yerlere muvakkat vazife ile gönderilenlere aşağıdakilerden hangisi ödenir?',
 ['Her gün için, bu mahalden en yukarı köy, kasaba veya şehre kadar gidiş ve geliş mutat nakil vasıtası ücreti'],
 ['Yalnızca gidiş için nakil vasıtası ücreti','Yer değiştirme masrafı','Her gün için aile masrafı','Yalnızca ilk gün için gidiş ve geliş nakil vasıtası ücreti','Nakil vasıtası ücreti yerine yalnızca yarım yevmiye'],
 'm. 21 uyarınca bu yerlere muvakkat vazife ile gönderilenlere her gün için bu mahalden en yukarı köy, kasaba veya şehre kadar gidiş ve geliş mutat nakil vasıtası ücreti ödenir.', fikra=None)

Q(K,'zor','madde','m23',
 'Yurt içinde ve dışında tertip edilen milli ve resmi spor temasları dolayısiyle seyahat edecek sporcu ve idarecilerin bu seyahatlerine ait yol masrafları ile yevmiyeleri Cumhurbaşkanınca tesbit edilecek esaslar dairesinde ödenir.',
 H+' m. 23’e göre, yurt içinde ve dışında tertip edilen milli ve resmi spor temasları dolayısıyla seyahat edecek sporcu ve idarecilerin yol masrafları ile yevmiyeleri hangi esaslar dairesinde ödenir?',
 ['Cumhurbaşkanınca tespit edilecek esaslar dairesinde'],
 ['Maliye Bakanlığınca belirlenecek esaslar dairesinde','Gençlik ve Spor Bakanlığınca yayımlanacak yönerge esaslarında','Spor federasyonlarının kendi yönetim kurullarınca belirleyeceği esaslar dairesinde',
  'Bu Kanunun 4 üncü derecedeki memurlara ilişkin esasları dairesinde','Sayıştayca belirlenecek esaslar dairesinde'],
 'm. 23 uyarınca milli ve resmi spor temasları dolayısıyla seyahat edecek sporcu ve idarecilerin yol masrafları ile yevmiyeleri Cumhurbaşkanınca tespit edilecek esaslar dairesinde ödenir.', fikra=None)

Q(K,'zor','madde','m26',
 'Ancak daimi vazife ile bir tarafa gönderilmeleri takarrür edip de harcırahları ödendikten sonra izamlarından sarfınazar olunanlara bu kanuna göre müstahak bulundukları yer değiştirme masrafını tecavüz etmemek şartiyle-harcırah hesabına esas tutulan aylık veya ücretleri tutarının 1/4 ü nispetinde bir tazminat verilmekle beraber',
 'Daimi vazife ile bir tarafa gönderilmeleri kararlaştırılan ve harcırahları ödenen kişilerin sonradan gönderilmelerinden vazgeçilmiştir.\n**'+H+' m. 26’ya göre, bu kişilere yer değiştirme masrafını aşmamak şartıyla, harcırah hesabına esas tutulan aylık veya ücretleri tutarının hangi oranında tazminat verilir?**',
 ['1/4'],
 ['1/2','1/3','1/5','1/10','3/4'],
 'm. 26/2 uyarınca daimi vazife ile gönderilmeleri kararlaştırılıp harcırahları ödendikten sonra gönderilmelerinden vazgeçilenlere, yer değiştirme masrafını aşmamak şartıyla harcırah hesabına esas aylık veya ücret tutarının 1/4’ü oranında tazminat verilir.', fikra='2')

Q(K,'orta','madde','m28',
 'Acele ve zorunlu hallerde, daire amirinin onayı ile, mutat taşıt dışındaki araçlarla gidilmesi halinde bu taşıt için yapılan masraf yol masrafı olarak ödenir.',
 'Memuriyet mahalli içinde taşıt ile gidilmesi gereken bir yere görevle gönderilen bir memur, acele ve zorunlu bir durum nedeniyle mutat taşıt dışındaki bir araçla gitmiştir.\n**'+H+' m. 28’e göre, bu taşıt için yapılan masrafın yol masrafı olarak ödenebilmesi hangi şarta bağlıdır?**',
 ['Daire amirinin onayının bulunmasına'],
 ['Maliye Bakanlığının önceden izin vermesine','Mahallin en büyük mülki amirinin onayına','Yalnızca memurun yazılı beyanına','Muhasebe yetkilisinin onayına','Taşıt bedelinin bir gündeliği aşmamasına'],
 'm. 28/2 uyarınca acele ve zorunlu hâllerde, daire amirinin onayı ile mutat taşıt dışındaki araçlarla gidilmesi hâlinde bu taşıt için yapılan masraf yol masrafı olarak ödenir.', fikra='2')

Q(K,'zor','vaka','m29',
 'Tren ve vapurla yapılacak yurtdışı görev yolculuklarında aylık dereceleri 4 ve daha yukarı olanlara birinci mevki, 4 ncü dereceden aşağı olanlara ikinci mevki üzerinden',
 'Aylık derecesi 3 olan bir memur ile aylık derecesi 7 olan bir memur, trenle yurtdışı görev yolculuğuna çıkacaktır.\n**'+H+' m. 29’a göre, bu memurlara yol masrafı sırasıyla hangi mevki üzerinden ödenir?**',
 ['Birinci mevki - ikinci mevki'],
 ['İkinci mevki - ikinci mevki','Birinci mevki - birinci mevki','İkinci mevki - birinci mevki','Yataklı vagon - birinci mevki','Birinci mevki - turist sınıfı'],
 'm. 29/3 uyarınca tren ve vapurla yapılacak yurtdışı görev yolculuklarında aylık dereceleri 4 ve daha yukarı olanlara birinci mevki, 4 üncü dereceden aşağı olanlara ikinci mevki üzerinden yol masrafı ödenir. Derecesi 3 olan memur birinci mevki, derecesi 7 olan memur ikinci mevki üzerinden yararlanır.', fikra='3')
