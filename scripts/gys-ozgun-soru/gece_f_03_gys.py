# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from gece_f_lib import *
B = 'gys'
G = 'Adalet Bakanlığı Personeli Görevde Yükselme ve Ünvan Değişikliği Yönetmeliği’ne göre, '

def ana():
    Q(B,'orta','madde','m9',
     'yazılı sınav tarihinden en az kırk beş gün önce duyurulur. Başvuru süresi en az beş iş günü olarak belirlenir',
     G + 'atama yapılacak boş kadroların ili, sınıfı, unvanı, derecesi ve sayısı yazılı sınav tarihinden **en az kaç gün önce** duyurulur?',
     ['Kırk beş gün'],['On gün','Onbeş gün','Otuz gün','Altmış gün','Doksan gün'],
     'Yönetmelik m. 9 uyarınca atama yapılacak boş kadroların ili, sınıfı, unvanı, derecesi ve sayısı yazılı sınav tarihinden en az kırk beş gün önce duyurulur.')

    Q(B,'orta','madde','m9',
     'Başvuru süresi en az beş iş günü olarak belirlenir',
     G + 'görevde yükselme sınavı duyurusunda belirlenecek **başvuru süresi en az ne kadar** olmalıdır?',
     ['Beş iş günü'],['Üç iş günü','Yedi iş günü','On iş günü','Onbeş gün','Otuz gün'],
     'Yönetmelik m. 9 uyarınca başvuru süresi en az beş iş günü olarak belirlenir. İş günü, ulusal bayram ile genel ve hafta sonu tatil günleri hariç diğer günlerdir (m. 4).',
     ek=['m4'])

    Q(B,'zor','vaka','m9',
     'Birden fazla unvana veya aynı unvan için birden fazla yere yapılan başvurular geçersiz sayılır',
     'Bir zabıt katibi, görevde yükselme sınavı duyurusunda yer alan iki ayrı unvan için ayrı ayrı başvuru yapmıştır.\n**Adalet Bakanlığı Personeli Görevde Yükselme ve Ünvan Değişikliği Yönetmeliği’ne göre, bu başvurular hakkında aşağıdakilerden hangisi doğrudur?**',
     ['Birden fazla unvana yapılan başvurular geçersiz sayılır.'],
     ['Başvurulardan ilki geçerli sayılır.','Başvurulardan sonuncusu geçerli sayılır.','Aday tercihine göre iki unvanda da sınava girebilir.','Başvurular yalnızca merkez teşkilatı kadroları için geçerli olur.','Sınav kurulu aday adına tek unvan seçer.'],
     'Yönetmelik m. 9 uyarınca personel, başvuru şartlarını taşıdığı farklı unvanlı kadrolardan sadece biri için başvurabilir; birden fazla unvana veya aynı unvan için birden fazla yere yapılan başvurular geçersiz sayılır.')

    Q(B,'zor','madde','m9',
     'Aylıksız izinde bulunanlar ile ilgili mevzuat uyarınca verilmesi zorunlu olan izinleri kullanmakta olanların da sınava katılmaları mümkündür',
     G + 'görevde yükselme sınavına başvuru bakımından **aylıksız izinde bulunanlar** için aşağıdakilerden hangisi geçerlidir?',
     ['Sınava katılmaları mümkündür.'],
     ['Sınava katılamazlar.','Yalnızca yazılı sınava katılabilirler.','Yalnızca sözlü sınava katılabilirler.','Başvuru için izinlerini sonlandırmaları zorunludur.','Yalnızca taşra kadroları için başvurabilirler.'],
     'Yönetmelik m. 9 uyarınca aylıksız izinde bulunanlar ile ilgili mevzuat uyarınca verilmesi zorunlu olan izinleri kullanmakta olanların da sınava katılmaları mümkündür.')

    Q(B,'orta','madde','m15',
     'Sınav yüz tam puan üzerinden değerlendirilir ve en az altmış puan alanlar başarılı sayılır',
     G + 'görevde yükselme **yazılı sınavında** yüz tam puan üzerinden **en az kaç puan** alanlar başarılı sayılır?',
     ['Altmış puan'],['Elli puan','Elli beş puan','Yetmiş puan','Yetmiş beş puan','Seksen puan'],
     'Yönetmelik m. 15 uyarınca yazılı sınav yüz tam puan üzerinden değerlendirilir ve en az altmış puan alanlar başarılı sayılır. Sözlü sınavda başarı sınırı ise yüz üzerinden yetmiştir (m. 15/A).',
     ek=['m15a'])

    Q(B,'orta','madde','m15a',
     'Sözlü sınavda yüz üzerinden yetmiş ve üzeri puan alanlar başarılı sayılır',
     G + 'görevde yükselme **sözlü sınavında** yüz üzerinden **en az kaç puan** alanlar başarılı sayılır?',
     ['Yetmiş puan'],['Elli puan','Altmış puan','Yetmiş beş puan','Seksen puan','Doksan puan'],
     'Yönetmelik m. 15/A uyarınca sözlü sınavda yüz üzerinden yetmiş ve üzeri puan alanlar başarılı sayılır; puan, kurul üyelerinin verdiği puanların aritmetik ortalamasıdır.')

    Q(B,'zor','madde','m15a',
     'ilan edilen kadro sayısının bir buçuk katı aday sözlü sınava alınır',
     G + 'yazılı sınavda en yüksek puan alan adaydan başlamak üzere ilan edilen kadro sayısının **kaç katı** aday sözlü sınava alınır?',
     ['Bir buçuk katı'],['Bir katı','İki katı','İki buçuk katı','Üç katı','Beş katı'],
     'Yönetmelik m. 15/A uyarınca yazılı sınavda en yüksek puan alan adaydan başlamak üzere ilan edilen kadro sayısının bir buçuk katı aday sözlü sınava alınır; tam sayıyı sağlamaması hâlinde yukarı tamamlanır ve son adayla aynı puana sahip olanların tamamı sınava alınır.')

    Q(B,'zor','madde','m15a',
     'Özgüveni, ikna kabiliyeti ve inandırıcılığı (15 puan) ... Bilimsel ve teknolojik gelişmelere açıklığı',
     G + 'sözlü sınavda **bilimsel ve teknolojik gelişmelere açıklık** ile **özgüven, ikna kabiliyeti ve inandırıcılık** ölçütlerinin puan değerleri **sırasıyla** aşağıdakilerden hangisidir?',
     ['10 puan - 15 puan'],['10 puan - 20 puan','15 puan - 10 puan','20 puan - 15 puan','15 puan - 15 puan','20 puan - 20 puan'],
     'Yönetmelik m. 15/A uyarınca bilimsel ve teknolojik gelişmelere açıklığı 10, özgüveni, ikna kabiliyeti ve inandırıcılığı 15 puan üzerinden değerlendirilir. Sınav konularına ilişkin bilgi düzeyi, kavrayıp özetleme ve ifade yeteneği ile liyakat ölçütleri ise 20\'şer puandır.')

    Q(B,'zor','madde','m15b',
     'Başarı puanlarının eşit olması hâlinde, sırasıyla; a) Hizmet süresi fazla olanlara, b) Daha üst öğrenimi bitirmiş olanlara, c) Üst öğrenim mezuniyet notu yüksek olanlara',
     G + 'başarı puanlarının eşit olması hâlinde başarı sıralamasında **sırasıyla** aşağıdakilerden hangisine öncelik verilir?',
     ['Hizmet süresi fazla olanlara, daha üst öğrenimi bitirmiş olanlara, üst öğrenim mezuniyet notu yüksek olanlara'],
     ['Daha üst öğrenimi bitirmiş olanlara, hizmet süresi fazla olanlara, üst öğrenim mezuniyet notu yüksek olanlara','Yaşça büyük olanlara, hizmet süresi fazla olanlara, daha üst öğrenimi bitirmiş olanlara','Üst öğrenim mezuniyet notu yüksek olanlara, hizmet süresi fazla olanlara, daha üst öğrenimi bitirmiş olanlara','Kura çekilerek belirlenen adaylara, hizmet süresi fazla olanlara','Sözlü sınav puanı yüksek olanlara, yaşça büyük olanlara'],
     'Yönetmelik m. 15/B uyarınca başarı puanı yazılı ve sözlü sınav puanlarının aritmetik ortalamasıdır. Eşitlik hâlinde sırasıyla hizmet süresi fazla olanlara, daha üst öğrenimi bitirmiş olanlara, üst öğrenim mezuniyet notu yüksek olanlara öncelik verilir.')

    Q(B,'zor','madde','m15b',
     'asıl aday sayısını geçmeyecek sayıda personel, başarı sıralaması listesinde yedek olarak belirlenebilir',
     G + 'görevde yükselme sınavında başarılı olmasına rağmen ilan edilen kadro sayısı nedeniyle ataması yapılamayacak personelden **kaç kişiye kadar** yedek olarak belirlenebilir?',
     ['Asıl aday sayısını geçmeyecek sayıda'],['Asıl aday sayısının iki katına kadar','Asıl aday sayısının yarısına kadar','Beş kişiyi geçmeyecek sayıda','Yalnızca bir kişi','Sınırsız sayıda'],
     'Yönetmelik m. 15/B son fıkrası uyarınca başarılı olup kadro sayısı nedeniyle atanamayacak personelden asıl aday sayısını geçmeyecek sayıda personel başarı sıralaması listesinde yedek olarak belirlenebilir.')

    Q(B,'orta','madde','m16',
     'Yazılı sınav kurulu; Personel Genel Müdürü veya Personel Genel Müdür Yardımcılarından birinin başkanlığında, Bakanlıkta görevli hâkim ve savcı sınıfından dört üyenin katılımıyla toplam beş asıl üyeden oluşur',
     G + '**yazılı sınav kurulu** kaç asıl üyeden oluşur ve kurulun başkanlığını kim yapar?',
     ['Beş asıl üye; Personel Genel Müdürü veya Personel Genel Müdür Yardımcılarından biri'],
     ['Üç asıl üye; Bakan Yardımcısı','Yedi asıl üye; Hukuk İşleri Genel Müdürü','Beş asıl üye; Bakan Yardımcısı','Dört asıl üye; Teftiş Kurulu Başkanı','Altı asıl üye; Personel Genel Müdürü'],
     'Yönetmelik m. 16 uyarınca yazılı sınav kurulu, Personel Genel Müdürü veya Personel Genel Müdür Yardımcılarından birinin başkanlığında, Bakanlıkta görevli hâkim ve savcı sınıfından dört üyenin katılımıyla toplam beş asıl üyeden oluşur.')

    Q(B,'zor','madde','m16',
     'Sözlü sınav kurulu; Personel Genel Müdür Yardımcılarından birinin başkanlığında',
     G + '**sözlü sınav kurulunun** başkanlığını aşağıdakilerden hangisi yapar?',
     ['Personel Genel Müdür Yardımcılarından biri'],['Personel Genel Müdürü','Bakan Yardımcısı','Hukuk İşleri Genel Müdürü','Teftiş Kurulu Başkanı','Adalet komisyonu başkanı'],
     'Yönetmelik m. 16 uyarınca sözlü sınav kurulu, Personel Genel Müdür Yardımcılarından birinin başkanlığında, Bakanlıkta görevli hâkim ve savcı sınıfından dört üyenin katılımıyla toplam beş asıl üyeden oluşur. Yazılı sınav kurulunda ise başkan Personel Genel Müdürü veya yardımcılarından biri olabilir.')

    Q(B,'zor','madde','m16',
     'Sınav kurulları kurul üye tam sayısı ile toplanır ve oy çokluğuyla karar alır',
     G + 'sınav kurullarının toplantı ve karar nisabı aşağıdakilerden hangisidir?',
     ['Üye tam sayısı ile toplanır, oy çokluğuyla karar alır.'],
     ['Salt çoğunlukla toplanır, oy birliğiyle karar alır.','Üye tam sayısının üçte ikisi ile toplanır, oy çokluğuyla karar alır.','Üye tam sayısı ile toplanır, oy birliğiyle karar alır.','Başkan ve iki üye ile toplanır, başkanın oyuyla karar alır.','Salt çoğunlukla toplanır, üçte iki çoğunlukla karar alır.'],
     'Yönetmelik m. 16 uyarınca sınav kurulları kurul üye tam sayısı ile toplanır ve oy çokluğuyla karar alır.')

    Q(B,'zor','vaka','m16',
     'kendilerinin veya eşlerinin ikinci dereceye kadar (bu derece dâhil) kan veya kayın hısımlarının katıldıkları görevde yükselme sınavının sınav kurullarında görev alamazlar',
     'Bir sınav kurulu üyesinin eşinin kardeşi (ikinci derece kayın hısmı), görevde yükselme sınavına başvurmuştur.\n**Adalet Bakanlığı Personeli Görevde Yükselme ve Ünvan Değişikliği Yönetmeliği’ne göre, bu üye hakkında aşağıdakilerden hangisi doğrudur?**',
     ['Bu sınavın sınav kurulunda görev alamaz; yerine Bakanlıkça belirlenecek üye katılır.'],
     ['Yalnızca oylamaya katılamaz, kurulda görev alabilir.','Başkanın izniyle kurulda görev alabilir.','Yalnızca sözlü sınav kurulunda görev alamaz.','Üçüncü dereceden itibaren yasak başladığından görev alabilir.','Sınav iptal edilir.'],
     'Yönetmelik m. 16 uyarınca sınav kurulunun başkan ve üyeleri, kendilerinin veya eşlerinin ikinci dereceye kadar (bu derece dâhil) kan veya kayın hısımlarının katıldıkları sınavın kurullarında görev alamaz; bu durumda sınav kuruluna Bakanlıkça belirlenecek üye veya üyeler katılır.')

    Q(B,'orta','madde','m16',
     'Sınav kurullarının sekretarya hizmetleri Personel Genel Müdürlüğünce yürütülür',
     G + 'sınav kurullarının **sekretarya hizmetlerini** hangi birim yürütür?',
     ['Personel Genel Müdürlüğü'],['Hukuk İşleri Genel Müdürlüğü','Teftiş Kurulu Başkanlığı','Bilgi İşlem Dairesi Başkanlığı','Strateji Geliştirme Dairesi Başkanlığı','Adalet komisyonu başkanlığı'],
     'Yönetmelik m. 16 uyarınca sınav kurullarının sekretarya hizmetleri Personel Genel Müdürlüğünce yürütülür.')

    Q(B,'zor','madde','m20',
     'Sınav sonuçlarının ilanından itibaren beş iş günü içerisinde sınav kuruluna itiraz edilebilir. İtiraz başvuruları on iş günü içerisinde sınav kurulunca incelenerek kesin olarak karara bağlanır',
     G + '**sözlü sınav sonuçlarına** itiraz süresi ile itirazların sınav kurulunca karara bağlanma süresi **sırasıyla** aşağıdakilerden hangisidir?',
     ['İlanından itibaren beş iş günü - on iş günü'],
     ['İlanından itibaren üç iş günü - beş iş günü','İlanından itibaren yedi gün - on beş gün','İlanından itibaren on iş günü - otuz gün','İlanından itibaren beş iş günü - otuz gün','İlanından itibaren iki iş günü - on iş günü'],
     'Yönetmelik m. 20 uyarınca sözlü sınav sonuçlarının ilanından itibaren beş iş günü içerisinde sınav kuruluna itiraz edilebilir; itirazlar on iş günü içinde sınav kurulunca incelenerek kesin olarak karara bağlanır.')

    Q(B,'zor','madde','m20',
     'Yazılı sınav sorularından hatalı olduğu kabul edilenler, değerlendirme dışı bırakılarak geçerli soruların puan değerinin yeniden saptanması suretiyle puanlama yapılır',
     G + 'yazılı sınav sorularından hatalı olduğu kabul edilenler bakımından **nasıl bir puanlama** yapılır?',
     ['Soru değerlendirme dışı bırakılır, geçerli soruların puan değeri yeniden saptanır.'],
     ['Soru herkese doğru sayılır.','Soru için tüm adaylara ek süre verilir.','Soru iptal edilmez, yalnızca düzeltme ilanı yapılır.','Sınav tümüyle iptal edilir.','Hatalı soru yanlış cevap olarak sayılır.'],
     'Yönetmelik m. 20 son fıkrası uyarınca yazılı sınav sorularından hatalı olduğu kabul edilenler değerlendirme dışı bırakılarak geçerli soruların puan değerinin yeniden saptanması suretiyle puanlama yapılır.')

    Q(B,'zor','madde','m22',
     'Tercihte bulunmayanlar ile ilan edilen mahal sayısı kadar tercihte bulunmaması sebebiyle atanamayanlar, atanma haklarından vazgeçmiş sayılırlar',
     G + 'görevde yükselme sınavında başarılı olup **tercihte bulunmayan** personel hakkında aşağıdakilerden hangisi doğrudur?',
     ['Atanma haklarından vazgeçmiş sayılır.'],
     ['Sınav kurulunca en yakın boş kadroya atanır.','Yedek listesine alınır ve ilk boşalan kadroya atanır.','Tercih yapması için ek süre verilir.','Merkez teşkilatı kadrolarına atanır.','Sınavı tekrar etmek zorunda kalmadan sonraki sınavda doğrudan atanır.'],
     'Yönetmelik m. 22 uyarınca tercihte bulunmayanlar ile ilan edilen mahal sayısı kadar tercihte bulunmaması sebebiyle atanamayanlar atanma haklarından vazgeçmiş sayılır.')

    Q(B,'zor','vaka','m22',
     'Haklarında atama şartlarının kaybedilmesini gerektirecek nitelikteki eylemlerinden dolayı adlî veya idarî bir kovuşturma veya soruşturma bulunanların atamaları kovuşturma ve soruşturma sonuçlanıncaya kadar bekletilir',
     'Görevde yükselme sınavını kazanan bir personel hakkında, atama şartlarının kaybedilmesini gerektirecek nitelikte bir eylemi nedeniyle disiplin soruşturması sürmektedir.\n**Adalet Bakanlığı Personeli Görevde Yükselme ve Ünvan Değişikliği Yönetmeliği’ne göre, bu personelin ataması nasıl yapılır?**',
     ['Soruşturma sonuçlanıncaya kadar bekletilir.'],
     ['Soruşturmaya bakılmaksızın derhâl yapılır.','Sınav sonucu iptal edilir.','Yedek adaya devredilir.','Personel görevinden uzaklaştırılır.','Atama yalnızca merkez teşkilatına yapılır.'],
     'Yönetmelik m. 22 uyarınca haklarında atama şartlarının kaybedilmesini gerektirecek nitelikteki eylemlerinden dolayı adlî veya idarî bir kovuşturma ya da soruşturma bulunanların atamaları, kovuşturma ve soruşturma sonuçlanıncaya kadar bekletilir.')

    Q(B,'zor','madde','m22',
     'başarı sıralamasının kesinleştiği tarihten itibaren altı aylık süreyi aşmamak üzere',
     G + 'boş kalan veya boşalan kadrolara, belirlenmiş ise yedekler arasından başarı listesindeki sıralamaya göre atama yapılabilmesi için başarı sıralamasının kesinleştiği tarihten itibaren **en çok ne kadar süre** geçmiş olmalıdır?',
     ['Altı ay'],['Üç ay','Dokuz ay','Bir yıl','İki yıl','Otuz gün'],
     'Yönetmelik m. 22 uyarınca boş kalan veya boşalan kadrolara başarı sıralamasının kesinleştiği tarihten itibaren altı aylık süreyi aşmamak üzere aynı unvanlı kadrolar için yapılacak müteakip sınava ilişkin duyuruya kadar yedekler arasından atama yapılabilir.')

    Q(B,'zor','madde','m8',
     'Yazı işleri müdürü kadrosuna atanabilmek için; a) En az dört yıllık yüksekokul, fakülte veya adalet yüksekokulu, meslek yüksekokullarının adalet bölümü veya adalet meslek eğitimi ön lisans programı mezunu olmak. b) En az yedi yılı zabıt kâtibi kadrosunda olmak üzere toplam en az on yıl hizmeti bulunmak',
     G + 'görevde yükselme suretiyle **yazı işleri müdürü** kadrosuna atanabilmek için hizmet süresi bakımından aranan şart aşağıdakilerden hangisidir?',
     ['En az yedi yılı zabıt kâtibi kadrosunda olmak üzere toplam en az on yıl hizmet'],
     ['En az üç yılı zabıt kâtibi kadrosunda olmak üzere toplam en az beş yıl hizmet','En az beş yılı zabıt kâtibi kadrosunda olmak üzere toplam en az sekiz yıl hizmet','En az on yılı zabıt kâtibi kadrosunda olmak üzere toplam en az on beş yıl hizmet','En az yedi yılı şef kadrosunda olmak üzere toplam en az on yıl hizmet','En az iki yılı memur kadrosunda olmak üzere toplam en az üç yıl hizmet'],
     'Yönetmelik m. 8/B-3 uyarınca yazı işleri müdürü kadrosuna atanabilmek için en az dört yıllık yükseköğrenim (veya adalet yüksekokulu, adalet meslek yüksekokulu mezunu) olmak ve en az yedi yılı zabıt kâtibi kadrosunda olmak üzere toplam en az on yıl hizmeti bulunmak gerekir.')

    Q(B,'zor','madde','m8',
     'Zabıt kâtibi kadrosuna atanabilmek için; a) En az lise veya dengi okul mezunu olmak. b) Adalet Bakanlığı Memur Sınav, Atama ve Nakil Yönetmeliği uyarınca yapılacak uygulamalı sınavda başarılı olmak. c) Teknisyen yardımcısı, hizmetli, aşçı, kaloriferci, bekçi ve dağıtıcı kadrolarında ayrı ayrı veya birlikte en az bir yıl olmak üzere toplam en az iki yıl hizmeti bulunmak',
     G + 'görevde yükselme suretiyle **zabıt kâtibi** kadrosuna atanabilmek için aşağıdakilerden hangisi aranır?',
     ['Adalet Bakanlığı Memur Sınav, Atama ve Nakil Yönetmeliği uyarınca yapılacak uygulamalı sınavda başarılı olmak'],
     ['En az yedi yıl memur kadrosunda çalışmış olmak','Hukuk fakültesi mezunu olmak','Avukatlık ruhsatına sahip olmak','En az iki programlama dilini bildiğini belgelemek','Koruma ve güvenlik görevlisi olarak en az üç yıl çalışmış olmak'],
     'Yönetmelik m. 8/B-13 uyarınca zabıt kâtibi kadrosuna atanabilmek için en az lise veya dengi okul mezunu olmak, Memur Sınav, Atama ve Nakil Yönetmeliği uyarınca yapılacak uygulamalı sınavda başarılı olmak ve teknisyen yardımcısı, hizmetli, aşçı, kaloriferci, bekçi ve dağıtıcı kadrolarında toplam en az iki yıl (bunun en az bir yılı) hizmeti bulunmak gerekir.')

    Q(B,'zor','madde','m8',
     'Çözümleyici kadrosuna atanabilmek için; a) En az dört yıllık yüksekokul veya fakültelerin; bilgisayar, yazılım, elektrik, elektronik, elektrik-elektronik, elektronik ve haberleşme, endüstri, fizik, matematik mühendislikleri ile matematik, fizik veya istatistik bölümlerinden mezun olmak. b) Programcı veya istatistikçi kadrolarında ayrı ayrı veya birlikte en az iki yıl olmak üzere toplam en az üç yıl hizmeti bulunmak. c) En az iki programlama dilini bildiğini belgelemek',
     G + 'görevde yükselme suretiyle **çözümleyici** kadrosuna atanabilmek için programlama dili bakımından aranan şart aşağıdakilerden hangisidir?',
     ['En az iki programlama dilini bildiğini belgelemek'],
     ['En az bir programlama dilini bildiğini belgelemek','En az üç programlama dilini bildiğini belgelemek','Programlama dili bilgisi aranmaz','En az dört programlama dilini bildiğini belgelemek','Yalnızca yabancı dil sertifikası sunmak'],
     'Yönetmelik m. 8/B-9 uyarınca çözümleyici kadrosuna atanabilmek için ilgili mühendislik veya fen bölümlerinden mezun olmak, programcı veya istatistikçi kadrolarında toplam en az üç yıl (bunun en az iki yılı) hizmeti bulunmak ve en az iki programlama dilini bildiğini belgelemek gerekir. Programcı kadrosunda ise en az bir programlama dili aranır (m. 25).',
     ek=['m25'])

    Q(B,'zor','madde','m8',
     'Türk İşaret Dili Yeterlilik Sınavından en az 70 puan almış olmak',
     G + 'görevde yükselme suretiyle **işaret dili tercümanı** kadrosuna atanabilmek için Türk İşaret Dili Yeterlilik Sınavından **en az kaç puan** almış olmak (diğer seçenek şartlar saklı kalmak üzere) yeterlidir?',
     ['70 puan'],['50 puan','60 puan','75 puan','80 puan','90 puan'],
     'Yönetmelik m. 8/B-16 uyarınca işaret dili tercümanı kadrosuna atanabilmek için en az lise veya dengi okul mezunu olmanın yanında Millî Eğitim Bakanlığınca geçerliliği kabul edilmiş Türk İşaret Dili Yeterlilik Sınavından en az 70 puan almış olmak veya kurs bitirme belgesi ya da Türk İşaret Dili Tercümanlık Sertifikasına sahip olmak gerekir.')

    Q(B,'zor','madde','m8',
     'Koruma ve güvenlik görevlisi kadrosunda en az üç yıl olmak üzere toplam en az beş yıl hizmeti bulunmak',
     G + 'görevde yükselme suretiyle **koruma ve güvenlik şefi ve koruma ve güvenlik amiri** kadrosuna atanabilmek için hizmet süresi bakımından aşağıdakilerden hangisi aranır?',
     ['Koruma ve güvenlik görevlisi kadrosunda en az üç yıl olmak üzere toplam en az beş yıl hizmet'],
     ['Koruma ve güvenlik görevlisi kadrosunda en az iki yıl olmak üzere toplam en az üç yıl hizmet','Koruma ve güvenlik görevlisi kadrosunda en az beş yıl olmak üzere toplam en az sekiz yıl hizmet','Şef kadrosunda en az üç yıl olmak üzere toplam en az beş yıl hizmet','Memur kadrosunda en az yedi yıl olmak üzere toplam en az on yıl hizmet','Koruma ve güvenlik görevlisi kadrosunda en az bir yıl olmak üzere toplam en az iki yıl hizmet'],
     'Yönetmelik m. 8/B-10 uyarınca bu kadrolara atanabilmek için en az iki yıllık yükseköğrenim mezunu olmak, koruma ve güvenlik görevlisi kadrosunda en az üç yıl olmak üzere toplam en az beş yıl hizmeti bulunmak ve 5188 sayılı Kanundaki şartları taşımak gerekir.')

    Q(B,'zor','madde','m8',
     'Görevde yükselme yazılı sınavının son başvuru tarihinden önceki son üç yıl içerisinde denetim elemanlarınca hakkında zayıf rapor düzenlenmemiş olmak',
     G + 'görevde yükselme suretiyle atanmada aranan genel şartlardan biri olarak, yazılı sınavın son başvuru tarihinden önceki **son kaç yıl içerisinde** denetim elemanlarınca hakkında zayıf rapor düzenlenmemiş olmak gerekir?',
     ['Son üç yıl'],['Son bir yıl','Son iki yıl','Son beş yıl','Son yedi yıl','Son on yıl'],
     'Yönetmelik m. 8/A-1 uyarınca görevde yükselme yazılı sınavının son başvuru tarihinden önceki son üç yıl içerisinde denetim elemanlarınca hakkında zayıf rapor düzenlenmemiş olmak genel şartlardandır.')

    Q(B,'zor','madde','m25',
     'Yapılacak sınavın son başvuru tarihi itibarıyla 5 yıl içerisinde alınmış, YDS/e-YDS’den en az (B) düzeyinde',
     G + 'unvan değişikliği suretiyle **mütercim** kadrosuna atanabilmek için yabancı dil belgesi bakımından aşağıdakilerden hangisi aranır?',
     ['Sınavın son başvuru tarihi itibarıyla 5 yıl içerisinde alınmış, YDS/e-YDS’den en az (B) düzeyinde puan'],
     ['Sınavın son başvuru tarihi itibarıyla 3 yıl içerisinde alınmış, YDS/e-YDS’den en az (A) düzeyinde puan','Sınavın son başvuru tarihi itibarıyla 5 yıl içerisinde alınmış, YDS/e-YDS’den en az (C) düzeyinde puan','Sınavın son başvuru tarihi itibarıyla 10 yıl içerisinde alınmış, YDS/e-YDS’den en az (B) düzeyinde puan','Süre sınırı olmaksızın alınmış, YDS/e-YDS’den en az (D) düzeyinde puan','Yabancı dil belgesi aranmaz'],
     'Yönetmelik m. 25 uyarınca mütercim kadrosuna atanabilmek için ilgili bölümlerden mezun olmak, sınavın son başvuru tarihi itibarıyla 5 yıl içerisinde alınmış YDS/e-YDS’den en az (B) düzeyinde ya da buna denk uluslararası geçerliliği bulunan bir belgeye sahip olmak ve unvan değişikliği sınavında başarılı olmak gerekir.')

    Q(B,'zor','madde','m25',
     'Bu Yönetmelik kapsamındaki personelden doktora öğrenimini bitirmiş olanlar, unvan değişikliği sınavına katılmaksızın öğrenimle ihraz edilen görevlere atanabilirler',
     G + '**doktora öğrenimini bitirmiş** olan personel, unvan değişikliği bakımından aşağıdakilerden hangisinden yararlanır?',
     ['Unvan değişikliği sınavına katılmaksızın öğrenimle ihraz edilen görevlere atanabilir.'],
     ['Yalnızca yazılı sınavdan muaf tutulur.','Yalnızca sözlü sınavdan muaf tutulur.','Sınavda ek puan alır.','Yedek listesinin başına alınır.','Hiçbir kolaylıktan yararlanamaz.'],
     'Yönetmelik m. 25 uyarınca bu Yönetmelik kapsamındaki personelden doktora öğrenimini bitirmiş olanlar, unvan değişikliği sınavına katılmaksızın öğrenimle ihraz edilen görevlere atanabilirler.')

    Q(B,'zor','madde','m2',
     'Türkiye Adalet Akademisi, Adlî Tıp Kurumu Başkanlığı, Ceza İnfaz Kurumları ve Tutukevleri, Denetimli Serbestlik Müdürlükleri, Ceza İnfaz Kurumları ve Tutukevleri Personeli Eğitim Merkezleri ile icra personelini kapsamaz',
     G + 'aşağıdakilerden hangisi Yönetmeliğin **kapsamında yer almaz**?',
     ['Denetimli Serbestlik Müdürlükleri','Ceza İnfaz Kurumları ve Tutukevleri','Adlî Tıp Kurumu Başkanlığı'],
     ['Adalet Bakanlığı merkez teşkilatında görevli memurlar','Adalet Bakanlığı taşra teşkilatında görevli memurlar','657 sayılı Kanuna tabi zabıt kâtipleri','657 sayılı Kanuna tabi yazı işleri müdürleri','Adalet komisyonlarında görevli 657 sayılı Kanuna tabi memurlar'],
     'Yönetmelik m. 2 uyarınca Yönetmelik, Adalet Bakanlığı merkez ve taşra teşkilatında 657 sayılı Kanuna tabi personeli kapsar; Türkiye Adalet Akademisi, Adlî Tıp Kurumu Başkanlığı, Ceza İnfaz Kurumları ve Tutukevleri, Denetimli Serbestlik Müdürlükleri, eğitim merkezleri ile icra personelini kapsamaz.')

    Q(B,'orta','madde','m4',
     'Hizmet süresi: Aylıksız izinli olarak geçen süreler hariç, muvazzaf askerlikte geçen süreler dahil olmak üzere',
     G + '**hizmet süresi** hesabında aşağıdakilerden hangisi doğrudur?',
     ['Aylıksız izinli olarak geçen süreler hariç, muvazzaf askerlikte geçen süreler dâhildir.'],
     ['Aylıksız izinli olarak geçen süreler dâhil, muvazzaf askerlikte geçen süreler hariçtir.','Aylıksız izinli geçen süreler ile muvazzaf askerlikte geçen süreler dâhildir.','Aylıksız izinli geçen süreler ile muvazzaf askerlikte geçen süreler hariçtir.','Yalnızca Bakanlıkta fiilen çalışılan süreler esas alınır.','Yalnızca son görev yerinde çalışılan süreler esas alınır.'],
     'Yönetmelik m. 4 uyarınca hizmet süresi, aylıksız izinli olarak geçen süreler hariç, muvazzaf askerlikte geçen süreler dâhil olmak üzere Adalet Bakanlığı merkez ve taşra teşkilatı, bağlı ve ilgili kuruluşları ile 657 sayılı Kanunun 68 inci maddesinin (B) bendinde belirtilen kamu kurum ve kuruluşlarında fiilen çalışılan süreleri ifade eder.')

    Q(B,'orta','madde','m24',
     'ilk defa açıktan atama ile 24/11/1994 tarihli ve 4046 sayılı Kanun hükümlerine göre özelleştirilen kuruluşlardan yapılacak ilk atamalarda uygulanmaz',
     G + 'aşağıdakilerden hangisinde Yönetmelik hükümleri **uygulanmaz**?',
     ['İlk defa açıktan atamada'],['Görevde yükselme suretiyle yapılan atamalarda','Unvan değişikliği suretiyle yapılan atamalarda','Yedek listesinden yapılan atamalarda','Taşra kadrolarına yapılan görevde yükselme atamalarında','Merkez teşkilatı kadrolarına yapılan görevde yükselme atamalarında'],
     'Yönetmelik m. 24 uyarınca Yönetmelik hükümleri ilk defa açıktan atama ile 4046 sayılı Kanun hükümlerine göre özelleştirilen kuruluşlardan yapılacak ilk atamalarda uygulanmaz.')

    Q(B,'zor','madde','m17',
     'taşra kadroları için yapılacak yazılı sınavlarda sınav başvurularının alınması, evrakların incelenmesi ve Bakanlığa gönderilmesi gibi duyuruda belirtilen bir kısım görevlerini ilgili adalet komisyonları aracılığıyla yürütebilir',
     G + 'taşra kadroları için yapılacak yazılı sınavlarda sınav başvurularının alınması, evrakların incelenmesi ve Bakanlığa gönderilmesi gibi görevleri **hangi kurul, kimler aracılığıyla** yürütebilir?',
     ['Yazılı sınav kurulu; ilgili adalet komisyonları aracılığıyla'],
     ['Sözlü sınav kurulu; ilgili adalet komisyonları aracılığıyla','Yazılı sınav kurulu; Cumhuriyet başsavcılıkları aracılığıyla','Yazılı sınav kurulu; valilikler aracılığıyla','Sözlü sınav kurulu; Cumhuriyet başsavcılıkları aracılığıyla','Personel Genel Müdürlüğü; barolar aracılığıyla'],
     'Yönetmelik m. 17 uyarınca yazılı sınav kurulu, taşra kadroları için yapılacak yazılı sınavlarda duyuruda belirtilen bir kısım görevlerini (başvuruların alınması, evrakların incelenmesi ve Bakanlığa gönderilmesi gibi) ilgili adalet komisyonları aracılığıyla yürütebilir.')

    Q(B,'orta','madde','m26',
     'Kamu Kurum ve Kuruluşlarında Görevde Yükselme ve Unvan Değişikliği Esaslarına Dair Genel Yönetmelik hükümleri uygulanır',
     G + 'Yönetmelikte **hüküm bulunmayan hâllerde** hangi düzenleme hükümleri uygulanır?',
     ['Kamu Kurum ve Kuruluşlarında Görevde Yükselme ve Unvan Değişikliği Esaslarına Dair Genel Yönetmelik'],
     ['Devlet Memurları Sınav Yönetmeliği','Kamu Görevlileri Etik Davranış İlkeleri Yönetmeliği','Adalet Bakanlığı Disiplin Yönetmeliği','Türkiye Adalet Akademisi Yönetmeliği','Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik'],
     'Yönetmelik m. 26 uyarınca bu Yönetmelikte hüküm bulunmayan hâllerde Kamu Kurum ve Kuruluşlarında Görevde Yükselme ve Unvan Değişikliği Esaslarına Dair Genel Yönetmelik hükümleri uygulanır.')

if __name__ == '__main__':
    ana()
    yaz('gece-f-gys.tmp.json')
