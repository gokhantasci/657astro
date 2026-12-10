# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from gece_f_lib import *
B = 'dis'

def ana():
    Q(B,'orta','madde','m10',
     'atamaya yetkili âmirce ret kararının alındığı tarihi izleyen onbeş gün içinde başka bir disiplin cezası verilebilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, ilgili disiplin kurulunca kademe ilerlemesinin durdurulması veya Devlet memurluğundan çıkarma teklifi reddedilen bir olayda atamaya yetkili âmir, **ret kararının alındığı tarihi izleyen en geç kaç gün içinde** başka bir disiplin cezası verebilir?',
     ['Onbeş gün'],['Yedi gün','Otuz gün','Kırk beş gün','Altmış gün','Bir ay','Altı ay'],
     'Yönetmelik m. 10/3 ve m. 20/2 uyarınca teklif reddedilirse atamaya yetkili âmir, ret kararının alındığı tarihi izleyen onbeş gün içinde başka bir disiplin cezası verebilir.')

    Q(B,'kolay','madde','m12',
     'Bakanlık Disiplin Kurulu, Hukuk İşleri Genel Müdürünün başkanlığında',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, **Bakanlık Disiplin Kurulunun başkanlığını** aşağıdakilerden hangisi yapar?',
     ['Hukuk İşleri Genel Müdürü'],['Personel Genel Müdürü','Ceza İşleri Genel Müdürü','Teftiş Kurulu Başkanı','Ceza ve Tevkifevleri Genel Müdürü','Bakan Yardımcısı','Strateji Geliştirme Başkanı'],
     'Yönetmelik m. 12/1 uyarınca Bakanlık Disiplin Kurulu, Hukuk İşleri Genel Müdürünün başkanlığında oluşur. Yüksek Disiplin Kuruluna ise Bakan tarafından görevlendirilen Bakan Yardımcısı başkanlık eder (m. 13).')

    Q(B,'orta','madde','m12',
     'görev süreleri iki yıldır. Süresi dolanlar yeniden görevlendirilebilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, Bakanlık Disiplin Kurulu başkan ve üyelerinin görev süreleri ile süresi dolanlara ilişkin kural aşağıdakilerden hangisidir?',
     ['Görev süreleri iki yıldır; süresi dolanlar yeniden görevlendirilebilir.'],
     ['Görev süreleri bir yıldır; süresi dolanlar yeniden görevlendirilemez.','Görev süreleri üç yıldır; süresi dolanlar yeniden görevlendirilebilir.','Görev süreleri dört yıldır; süresi dolanlar yeniden görevlendirilemez.','Görev süreleri beş yıldır; süresi dolanlar bir kez daha görevlendirilebilir.','Görev süreleri iki yıldır; süresi dolanlar yeniden görevlendirilemez.'],
     'Yönetmelik m. 12/2 uyarınca Bakanlık Disiplin Kurulu başkan ve üyelerinin görev süreleri iki yıldır ve süresi dolanlar yeniden görevlendirilebilir.')

    Q(B,'kolay','madde','m13',
     'Yüksek Disiplin Kurulu, Bakan tarafından görevlendirilen Bakan Yardımcısının başkanlığında',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, **Yüksek Disiplin Kurulunun başkanlığını** aşağıdakilerden hangisi yapar?',
     ['Bakan tarafından görevlendirilen Bakan Yardımcısı'],['Hukuk İşleri Genel Müdürü','Teftiş Kurulu Başkanı','Personel Genel Müdürü','Ceza İşleri Genel Müdürü','Ceza ve Tevkifevleri Genel Müdürü','Bakanlık Müsteşarı'],
     'Yönetmelik m. 13/1 uyarınca Yüksek Disiplin Kurulu, Bakan tarafından görevlendirilen Bakan Yardımcısının başkanlığında toplanır.')

    Q(B,'zor','madde','m13',
     'Teftiş Kurulu Başkanı, Ceza İşleri Genel Müdürü, Ceza ve Tevkifevleri Genel Müdürü, Personel Genel Müdürü ile varsa Devlet memurunun üyesi olduğu sendikanın temsilcisinden oluşur',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, aşağıdakilerden hangisi Yüksek Disiplin Kurulunun **üyeleri arasında sayılmamıştır**?',
     ['Hukuk İşleri Genel Müdürü','Strateji Geliştirme Başkanı','Bilgi İşlem Dairesi Başkanı'],
     ['Teftiş Kurulu Başkanı','Ceza İşleri Genel Müdürü','Ceza ve Tevkifevleri Genel Müdürü','Personel Genel Müdürü','Varsa Devlet memurunun üyesi olduğu sendikanın temsilcisi'],
     'Yönetmelik m. 13/1 uyarınca Yüksek Disiplin Kurulu; başkan dışında Teftiş Kurulu Başkanı, Ceza İşleri Genel Müdürü, Ceza ve Tevkifevleri Genel Müdürü, Personel Genel Müdürü ve varsa sendika temsilcisinden oluşur. Hukuk İşleri Genel Müdürü Bakanlık Disiplin Kurulunun başkanıdır (m. 12).')

    Q(B,'orta','madde','m15',
     'komisyon disiplin kurulları ise üye tam sayısı ile toplanır',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, **komisyon disiplin kurulları** toplantıyı hangi çoğunlukla yapar?',
     ['Üye tam sayısı ile'],['Üye tam sayısının salt çoğunluğu ile','Üye tam sayısının üçte ikisi ile','Üye tam sayısının dörtte üçü ile','Başkan dâhil en az üç üye ile','Üye tam sayısının beşte üçü ile'],
     'Yönetmelik m. 15/3 uyarınca Bakanlık Disiplin Kurulu ile Yüksek Disiplin Kurulu salt çoğunlukla, komisyon disiplin kurulları ise üye tam sayısı ile toplanır.')

    Q(B,'zor','madde','m15',
     'Bakanlık Disiplin Kurulu ile Yüksek Disiplin Kurulu, salt çoğunlukla',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, **Bakanlık Disiplin Kurulu ile Yüksek Disiplin Kurulunun** toplantı nisabı aşağıdakilerden hangisidir?',
     ['Salt çoğunluk'],['Üye tam sayısı','Üye tam sayısının üçte ikisi','Üye tam sayısının dörtte üçü','Üye tam sayısının beşte üçü','Başkan ve en az iki üye'],
     'Yönetmelik m. 15/3 uyarınca bu iki kurul salt çoğunlukla, komisyon disiplin kurulları ise üye tam sayısı ile toplanır.')

    Q(B,'zor','vaka','m15',
     'Oylamada çekimser kalınamaz. Başkan oyunu en son kullanır. Oyların eşitliği hâlinde başkanın bulunduğu tarafın oyu üstün sayılır',
     'Bir disiplin kurulunda oylama sonucunda oylar eşit çıkmıştır.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, bu durumda karar nasıl belirlenir?**',
     ['Başkanın bulunduğu tarafın oyu üstün sayılır.'],
     ['Oylama bir hafta içinde yenilenir.','Raportörün bulunduğu tarafın oyu üstün sayılır.','Memur lehine olan görüş kabul edilir.','Karar atamaya yetkili âmire bırakılır.','Toplantı sendika temsilcisinin oyuyla sonuçlandırılır.'],
     'Yönetmelik m. 15/3 uyarınca oylamada çekimser kalınamaz, başkan oyunu en son kullanır ve oyların eşitliği hâlinde başkanın bulunduğu tarafın oyu üstün sayılır.')

    Q(B,'orta','madde','m14',
     'üçüncü dereceye kadar (bu derece dâhil) kan ve kayın hısımlarına',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, kurul başkan ve üyeleri ile raportörler, kan ve kayın hısımlarına ilişkin kurul toplantılarına hangi dereceye kadar (bu derece dâhil) katılamaz?',
     ['Üçüncü dereceye kadar'],['Birinci dereceye kadar','İkinci dereceye kadar','Dördüncü dereceye kadar','Beşinci dereceye kadar','Yalnızca aynı derecede'],
     'Yönetmelik m. 14/1 uyarınca kurul başkan ve üyeleri ile raportörler; kendilerine, boşanmış olsalar da eşlerine ve üçüncü dereceye kadar (bu derece dâhil) kan ve kayın hısımlarına ilişkin kurul toplantılarına katılamaz.')

    Q(B,'zor','vaka','m14',
     'boşanmış olsalar da eşlerine',
     'Bir komisyon disiplin kurulu üyesi, eşinden boşanmıştır. Boşandığı eski eşi hakkındaki bir disiplin dosyası kurulda görüşülecektir.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, bu üye hakkında aşağıdakilerden hangisi söylenebilir?**',
     ['Boşanmış olsa da eski eşine ilişkin kurul toplantısına katılamaz.'],
     ['Boşanma ile yasak ortadan kalktığından toplantıya katılabilir.','Yalnızca oy kullanmaktan çekinmesi gerekir, toplantıya katılabilir.','Yalnızca toplantıya katılabilir, raportörlük yapamaz.','Eski eşin onayı hâlinde toplantıya katılabilir.','Başkanın izniyle toplantıya katılabilir.'],
     'Yönetmelik m. 14/1 uyarınca kurul başkan ve üyeleri, boşanmış olsalar da eşlerine ilişkin kurul toplantılarına katılamaz.')

    Q(B,'orta','madde','m16',
     'itiraz dilekçesi ile disiplin soruşturma dosyasının kendilerine intikalinden itibaren otuz gün içinde kararını verir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, komisyon disiplin kurulları, itiraz dilekçesi ile disiplin soruşturma dosyasının kendilerine intikalinden itibaren **en geç kaç gün içinde** kararını verir?',
     ['Otuz gün'],['On gün','Onbeş gün','Kırk beş gün','Altmış gün','Doksan gün'],
     'Yönetmelik m. 16/2 uyarınca komisyon disiplin kurulları, itiraz dilekçesi ile disiplin soruşturma dosyasının kendilerine intikalinden itibaren otuz gün içinde kararını verir.')

    Q(B,'zor','madde','m17',
     'soruşturma dosyasını aldığı tarihten itibaren otuz gün içinde, soruşturma evrakına göre karar verir ve atamaya yetkili âmire bildirir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, Bakanlık Disiplin Kurulu kademe ilerlemesinin durdurulması cezasıyla ilgili işlerde soruşturma dosyasını aldığı tarihten itibaren **en geç kaç gün içinde** karar verir ve kararı kime bildirir?',
     ['Otuz gün içinde; atamaya yetkili âmire'],
     ['Onbeş gün içinde; atamaya yetkili âmire','Otuz gün içinde; ilgili memura','Kırk beş gün içinde; disiplin âmirine','Altı ay içinde; Yüksek Disiplin Kuruluna','Otuz gün içinde; Devlet Personel Başkanlığına'],
     'Yönetmelik m. 17/3 uyarınca Bakanlık Disiplin Kurulu, kademe ilerlemesinin durdurulması cezasıyla ilgili işlerde dosyayı aldığı tarihten itibaren otuz gün içinde karar verir ve atamaya yetkili âmire bildirir. Teklif kabul edilirse ceza ivedi olarak atamaya yetkili âmirce verilir.')

    Q(B,'zor','madde','m18',
     'en geç altı ay içinde karara bağlanır',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, âmirlerin Devlet memurluğundan çıkarma cezasına ilişkin teklifleri, soruşturma dosyasının Yüksek Disiplin Kuruluna gönderilmesinden itibaren **en geç ne kadar süre içinde** karara bağlanır?',
     ['Altı ay'],['Otuz gün','Kırk beş gün','İki ay','Üç ay','Bir yıl'],
     'Yönetmelik m. 18/2 uyarınca çıkarma cezası teklifleri, dosyanın Yüksek Disiplin Kuruluna gönderilmesinden itibaren en geç altı ay içinde karara bağlanır.')

    Q(B,'orta','madde','m19',
     'Sendika temsilcisine, talebi hâlinde soruşturma dosyasından suret verilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, Bakanlık Disiplin Kurulu veya Yüksek Disiplin Kurulu toplantısına katılacak sendika temsilcisine **talebi hâlinde** aşağıdakilerden hangisi verilir?',
     ['Soruşturma dosyasından suret'],['Kurul başkanının oy pusulası','Kurul üyelerinin ayrı oy gerekçeleri','Memurun özlük dosyasının aslı','Disiplin âmirinin sicil raporu','Raportörün şahsi notları'],
     'Yönetmelik m. 19/2 uyarınca sendika temsilcisine, talebi hâlinde soruşturma dosyasından suret verilir. Temsilci görüşlerini sözlü veya yazılı bildirebilir (m. 19/3).')

    Q(B,'orta','madde','m20',
     'Disiplin Kurullarının ayrı bir ceza tayinine yetkileri yoktur. Teklifi veya itirazı kabul ya da reddeder',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin kurullarının teklif veya itiraz üzerinde yapabileceği işlem aşağıdakilerden hangisidir?',
     ['Teklifi veya itirazı kabul ya da reddetmek'],['Teklif edilen cezayı değiştirerek farklı bir ceza tayin etmek','Teklif edilen cezayı iki derece hafifletmek','Teklifi disiplin âmirine iade ederek yeniden hazırlatmak','Ceza tayininde atamaya yetkili âmirin yerini almak','İtirazı inceleyip memura yeni bir ceza vermek'],
     'Yönetmelik m. 20/1 uyarınca Yüksek Disiplin Kurulunun 657 sayılı Kanunun 125 inci maddesinin üçüncü fıkrasındaki alt ceza uygulaması hariç, disiplin kurullarının ayrı bir ceza tayinine yetkileri yoktur; teklifi veya itirazı kabul ya da reddeder.')

    Q(B,'orta','madde','m21',
     'Kararlar, karar tarihini izleyen yedi gün içinde, gerekçeli olarak',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin kurullarında kararlar, **karar tarihini izleyen en geç kaç gün içinde** gerekçeli olarak raportörlerce yazılır?',
     ['Yedi gün'],['Üç gün','Beş gün','Onbeş gün','Otuz gün','Altı ay'],
     'Yönetmelik m. 21/1 uyarınca kararlar, karar tarihini izleyen yedi gün içinde gerekçeli olarak raportörler tarafından yazılır ve başkanla üyelerce imzalanır; karşı oy gerekçeleri de kararda yer alır.')

    Q(B,'zor','madde','m21',
     'Kademe ilerlemesinin durdurulması cezasına ilişkin Bakanlık Disiplin Kurulunun kararı hariç olmak üzere, disiplin kurullarının tüm kararları, imzalandığı tarihi izleyen onbeş gün içinde ilgili memura tebliğ edilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin kurullarının kararlarının ilgili memura tebliği ile ilgili aşağıdakilerden hangisi **doğrudur**?',
     ['Kademe ilerlemesinin durdurulması cezasına ilişkin Bakanlık Disiplin Kurulu kararı hariç, kararlar imzalandığı tarihi izleyen onbeş gün içinde tebliğ edilir.'],
     ['Tüm kararlar, imzalandığı tarihi izleyen yedi gün içinde tebliğ edilir.','Tüm kararlar, karar tarihini izleyen otuz gün içinde tebliğ edilir.','Kademe ilerlemesinin durdurulması kararları da dâhil olmak üzere tüm kararlar onbeş gün içinde tebliğ edilir.','Kararlar yalnızca sendika temsilcisine tebliğ edilir.','Kararlar ilgiliye tebliğ edilmeden atamaya yetkili âmire gönderilir.'],
     'Yönetmelik m. 21/2 uyarınca kademe ilerlemesinin durdurulması cezasına ilişkin Bakanlık Disiplin Kurulunun kararı hariç, disiplin kurullarının tüm kararları imzalandığı tarihi izleyen onbeş gün içinde ilgili memura tebliğ edilir.')

    Q(B,'zor','vaka','m22',
     'Ancak, (b) bendinde yazılı şartları taşımayan ihbar ve şikâyetlerin somut delillere dayanması durumunda, konu hakkında disiplin soruşturmasına başlanır',
     'Bir memur hakkında verilen ihbar dilekçesinde başvuru sahibinin adı, soyadı, imzası, kimlik numarası ve adresi bulunmamaktadır; ancak dilekçe somut delillere dayanmaktadır.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, bu durumda aşağıdakilerden hangisi yapılır?**',
     ['Konu hakkında disiplin soruşturmasına başlanır.'],
     ['İhbar hiçbir şekilde işleme konulmaz.','İhbar sahibinden bilgilerini tamamlaması istenir ve süre verilir.','Dosya doğrudan Yüksek Disiplin Kuruluna gönderilir.','İhbar yalnızca kayda alınıp arşivlenir.','İhbar sahibine ceza uygulanır.'],
     'Yönetmelik m. 22/1-b uyarınca ad, soyad, imza, kimlik numarası ve adresi bulunmayan ihbarlar işleme konulmaz; ancak m. 22/2 uyarınca bu ihbarlar somut delillere dayanırsa disiplin soruşturmasına başlanır.')

    Q(B,'zor','madde','m22',
     'Belli bir konuyu içermeyen veya somut delile dayanmayan',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, memur hakkındaki aşağıdaki ihbar ve şikâyetlerden hangisi **işleme konulmayacaklar arasında sayılmamıştır**?',
     ['Başvuru sahibinin kimlik bilgileri tam olan ve somut delile dayanan ihbar','Daha önce şikâyet konusu yapılıp sonuçlanmış hususlarda yeni delil içeren şikâyet','Belli bir konuyu içeren ve somut delile dayanan başvuru'],
     ['Belli bir konuyu içermeyen ihbar','Somut delile dayanmayan şikâyet','Kanun yollarına başvuru sebebi olarak ileri sürülebilecek hususları içeren ihbar','Daha önce şikâyet konusu yapılıp sonuçlanmış hususlarda yeni delil içermeyen şikâyet','Vesayet altına alınmış kişilerce verilmiş ihbar'],
     'Yönetmelik m. 22/1 uyarınca belli bir konuyu içermeyen veya somut delile dayanmayan, kimlik bilgileri eksik olan, sonuçlanmış konuda yeni delil içermeyen, kanun yollarına başvuru sebebi sayılabilecek hususları içeren veya akıl hastalığı sebebiyle vesayet altına alınmış ya da bu hastalığı sağlık kurulu raporuyla belirlenmiş kişilerce verilen ihbar ve şikâyetler işleme konulmaz. Diğerleri bu listede yer almaz.')

    Q(B,'orta','madde','m23',
     'Muhakkik olarak tayin edilecek kişinin, hakkında soruşturma yapılan memurdan daha üst veya memura eşit bir görevde bulunması zorunludur',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin soruşturmasında muhakkik olarak tayin edilecek kişinin, hakkında soruşturma yapılan memura göre görev durumu nasıl olmalıdır?',
     ['Daha üst veya eşit bir görevde bulunmalıdır.'],
     ['Daha alt bir görevde bulunmalıdır.','Yalnızca bir derece üst görevde bulunmalıdır.','Yalnızca iki derece üst görevde bulunmalıdır.','Yalnızca daha üst bir görevde bulunmalıdır; eşit görev yeterli değildir.','Görev durumuna bakılmaksızın herhangi bir memur olabilir.'],
     'Yönetmelik m. 23/2 uyarınca muhakkik olarak tayin edilecek kişinin hakkında soruşturma yapılan memurdan daha üst veya memura eşit bir görevde bulunması zorunludur.')

    Q(B,'zor','vaka','m23',
     'Muhakkik, görevlendirildiği fiil veya hâl dışında yeni bir disipline aykırı fiil veya hâl tespit ederse kendiliğinden soruşturma yapamaz. Durumu disiplin âmirine yazılı olarak bildirir',
     'Bir muhakkik, kendisine verilen soruşturma görevi sırasında memurun başka bir disipline aykırı fiilini tespit etmiştir.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, muhakkik bu durumda ne yapmalıdır?**',
     ['Durumu disiplin âmirine yazılı olarak bildirmelidir.'],
     ['Yeni fiil hakkında kendiliğinden soruşturma yapmalıdır.','Yeni fiili raporuna yazmadan soruşturmayı tamamlamalıdır.','Yeni fiil için doğrudan ceza teklif etmelidir.','Durumu sözlü olarak Cumhuriyet başsavcılığına iletmelidir.','Soruşturma görevini bırakmalıdır.'],
     'Yönetmelik m. 23/3 uyarınca muhakkik, yeni bir fiil tespit ederse kendiliğinden soruşturma yapamaz, durumu disiplin âmirine yazılı bildirir; yazılı ek soruşturma izni verilirse bu konularda da soruşturma yapabilir.')

    Q(B,'zor','madde','m23',
     'kendisini görevlendiren disiplin âmirinin disiplin cezası verme yetkisi hariç bütün yetkilerini haiz olup',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, muhakkik, kendisini görevlendiren disiplin âmirinin aşağıdaki yetkilerinden hangisini **kullanamaz**?',
     ['Disiplin cezası verme yetkisini'],['Her nevi evrakı inceleme yetkisini','Tanık dinleme yetkisini','Mahallinde keşif yapma yetkisini','Soruşturma raporu düzenleme yetkisini','Hakkında soruşturma yapılan memurun savunmasını alma yetkisini'],
     'Yönetmelik m. 23/4 uyarınca muhakkik, görevlendiren âmirin disiplin cezası verme yetkisi hariç bütün yetkilerini haizdir; soruşturma konusuyla sınırlı olarak evrak inceleme, bilgi ve belge alma, tanık dinleme, keşif, savunma alma ve rapor düzenleme yetkisine sahiptir.')

    Q(B,'zor','vaka','m23',
     'Memur ölmüş ise soruşturma evrakı işlemden kaldırılır, disiplin cezası verilmiş ise uygulanmaz',
     'Hakkında disiplin soruşturması yürütülen bir memur, soruşturma sürerken ölmüştür.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, soruşturma evrakı hakkında aşağıdakilerden hangisi yapılır?**',
     ['Soruşturma evrakı işlemden kaldırılır.'],
     ['Soruşturma mirasçılar hakkında sürdürülür.','Soruşturma evrakı Yüksek Disiplin Kuruluna gönderilir.','Ceza, mirasçıların maaşından tahsil edilir.','Soruşturma evrakı Cumhuriyet başsavcılığına devredilir.','Soruşturma on yıl bekletilir.'],
     'Yönetmelik m. 23/5 uyarınca memur ölmüş ise soruşturma evrakı işlemden kaldırılır; disiplin cezası verilmiş ise uygulanmaz. Aynı fıkra uyarınca emekliye ayrılan veya memuriyetten çekilen memurlar hakkında da soruşturma yapılır.')

    Q(B,'zor','vaka','m24',
     'suça iştirak eden âmirin bir derece üzerindeki disiplin âmirince soruşturma yapılır',
     'Bir memur, Yönetmeliğe ekli cetvelde yer alan bir disiplin âmiri ile birlikte disiplin suçu işlemiştir.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, bu olayda soruşturmayı aşağıdakilerden hangisi yapar?**',
     ['Suça iştirak eden âmirin bir derece üzerindeki disiplin âmiri'],
     ['Suça iştirak eden âmirin kendisi','Suça iştirak eden âmirin bir derece altındaki disiplin âmiri','Atamaya yetkili âmir olarak Bakan','Komisyon disiplin kurulu başkanı','Bakanlık Disiplin Kurulu raportörü'],
     'Yönetmelik m. 24/1 uyarınca memurların cetveldeki disiplin âmirlerinden biriyle birlikte işledikleri disiplin suçlarında, suça iştirak eden âmirin bir derece üzerindeki disiplin âmirince soruşturma yapılır.')

    Q(B,'zor','vaka','m25',
     'Disiplin âmiri veya muhakkik, disipline aykırı fiilin mağduru veya tanığı olması hâlinde disiplin soruşturmasını yürütemez',
     'Bir disiplin âmiri, soruşturulacak fiilin tanığı olmuştur ve bunu tutanak altına almıştır.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, âmir bu tutanağı gereğini yapmak üzere öncelikle kime gönderir?**',
     ['Ekli cetvele göre kendisinin bir derece üzerindeki disiplin âmirine'],
     ['Kendisinin bir derece altındaki disiplin âmirine','Doğrudan Yüksek Disiplin Kuruluna','Soruşturmayı kendisi sürdürür','Doğrudan Cumhuriyet başsavcılığına','Komisyon disiplin kuruluna'],
     'Yönetmelik m. 25/1 uyarınca fiilin mağduru veya tanığı olan disiplin âmiri soruşturmayı yürütemez; tutanağı ekli cetvele göre kendisinin bir derece üzerindeki disiplin âmirine, yoksa bir derece alt disiplin âmirine gönderir. Muhakkik ise durumu kendisini görevlendiren disiplin âmirine bildirir.')

    Q(B,'orta','madde','m26',
     'Aynı olaydan dolayı memur hakkında adli soruşturma veya kovuşturma bulunması gerekçe gösterilerek disiplin soruşturması geciktirilemez',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, aynı olaydan dolayı memur hakkında adli soruşturma veya kovuşturma yürütülmesi, disiplin soruşturması bakımından aşağıdaki sonuçlardan hangisini doğurur?',
     ['Disiplin soruşturması bu gerekçeyle geciktirilemez.'],
     ['Disiplin soruşturması adli sürecin sonuçlanmasına kadar bekletilir.','Disiplin soruşturması hiç yapılamaz.','Disiplin soruşturması yalnızca Yüksek Disiplin Kurulunca yürütülür.','Disiplin soruşturması savcının iznine bağlıdır.','Disiplin soruşturması yalnızca mahkeme kararı kesinleştikten sonra başlar.'],
     'Yönetmelik m. 26/2 uyarınca aynı olaydan dolayı adli soruşturma veya kovuşturma bulunması gerekçe gösterilerek disiplin soruşturması geciktirilemez.')

    Q(B,'zor','vaka','m26',
     'Memurun adli soruşturma ve kovuşturma sonucunda mahkûm olması veya olmaması hâlleri de ayrıca disiplin cezası verilmesine engel teşkil etmez',
     'Bir memur, disiplin yönünden de değerlendirilen bir eylem nedeniyle ceza mahkemesinde beraat etmiştir.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, bu beraat kararının disiplin cezası verilmesine etkisi aşağıdakilerden hangisidir?**',
     ['Beraat, ayrıca disiplin cezası verilmesine engel teşkil etmez.'],
     ['Beraat kararı disiplin cezasını kesin olarak ortadan kaldırır.','Beraat hâlinde yalnızca uyarma cezası verilebilir.','Beraat kararı kesinleşene kadar disiplin cezası verilemez.','Beraat hâlinde disiplin soruşturması Yüksek Disiplin Kurulunca yeniden yapılır.','Beraat hâlinde ceza yarı oranında indirilir.'],
     'Yönetmelik m. 26/3 uyarınca memurun adli soruşturma ve kovuşturma sonucunda mahkûm olması veya olmaması hâlleri, ayrıca disiplin cezası verilmesine engel teşkil etmez.')

    Q(B,'orta','madde','m27',
     'Disipline konu olayla ilgili tanıkların ve bilirkişilerin ifadeleri yeminli olarak alınır',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disipline konu olayla ilgili tanıkların ve bilirkişilerin ifadeleri **nasıl** alınır?',
     ['Yeminli olarak'],['Yeminsiz olarak','Yalnızca yazılı beyan olarak','Yalnızca kurul huzurunda','Yalnızca sendika temsilcisi önünde','Noter onaylı bildirim olarak'],
     'Yönetmelik m. 27/3 uyarınca disipline konu olayla ilgili tanıkların ve bilirkişilerin ifadeleri yeminli olarak alınır.')

    Q(B,'zor','madde','m28',
     'yedi günden az olmamak üzere verilen süre içerisinde bizzat veya vekili aracılığıyla yazılı veya sözlü olarak savunma yapması',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, hakkında soruşturma yapılan memura savunma için verilecek süre **en az** ne kadar olmalıdır?',
     ['Yedi gün'],['Üç gün','Beş gün','Onbeş gün','Otuz gün','Bir ay'],
     'Yönetmelik m. 28/1 uyarınca memura isnat edilen fiil ve hâller açıkça belirtilerek, yedi günden az olmamak üzere verilen süre içinde bizzat veya vekili aracılığıyla yazılı veya sözlü savunma yapması bildirilir.')

    Q(B,'zor','vaka','m28',
     'Mücbir sebep hâli hariç olmak üzere memurun izinli veya raporlu olması savunma süresini uzatmaz',
     'Savunma istem yazısı tebliğ edilen memur, savunma süresi içinde sağlık raporu almıştır; mücbir sebep bulunmamaktadır.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, memurun raporlu olması savunma süresini nasıl etkiler?**',
     ['Savunma süresini uzatmaz.'],
     ['Savunma süresi rapor süresi kadar uzar.','Savunma süresi otomatik olarak yedi gün uzar.','Savunma süresi rapor bitiminden itibaren yeniden başlar.','Savunma hakkı düşer.','Savunma süresi onbeş güne çıkar.'],
     'Yönetmelik m. 28/2 uyarınca mücbir sebep hâli hariç olmak üzere memurun izinli veya raporlu olması savunma süresini uzatmaz.')

    Q(B,'zor','madde','m28',
     'Savunma istem yazısı, disiplin soruşturması kapsamında tüm deliller toplanıp, disipline aykırı fiil veya hâl somut olarak belirlendikten sonra ilgilisine tebliğ edilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, savunma istem yazısı **hangi aşamadan sonra** ilgilisine tebliğ edilir?',
     ['Tüm deliller toplanıp fiil veya hâl somut olarak belirlendikten sonra'],
     ['Soruşturmaya başlandığı gün','Muhakkik görevlendirildiği anda','İhbar dilekçesi alındığı tarihte','Kurul toplantısından hemen önce','Ceza teklifi hazırlandıktan sonra'],
     'Yönetmelik m. 28/4 uyarınca savunma istem yazısı, tüm deliller toplanıp disipline aykırı fiil veya hâl somut olarak belirlendikten sonra ilgilisine tebliğ edilir.')

    Q(B,'zor','madde','m29',
     'soruşturmayı tamamlayan disiplin âmiri on beş gün içinde bir fezleke ekinde dizi pusulasına bağladığı soruşturma dosyasını Bakanlık Disiplin Kuruluna gönderir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, kademe ilerlemesinin durdurulması cezasını gerektiren hâllerde soruşturmayı tamamlayan disiplin âmiri, dosyayı **kaç gün içinde ve hangi kurula** gönderir?',
     ['On beş gün içinde; Bakanlık Disiplin Kuruluna'],
     ['On beş gün içinde; Yüksek Disiplin Kuruluna','Otuz gün içinde; Bakanlık Disiplin Kuruluna','Yedi gün içinde; komisyon disiplin kuruluna','Otuz gün içinde; Yüksek Disiplin Kuruluna','On gün içinde; atamaya yetkili âmire'],
     'Yönetmelik m. 29/6 uyarınca kademe ilerlemesinin durdurulması cezasını gerektiren hâllerde disiplin âmiri on beş gün içinde fezleke ekinde dosyayı Bakanlık Disiplin Kuruluna gönderir. Çıkarma cezasını gerektiren hâllerde dosya ivedi olarak Yüksek Disiplin Kuruluna gönderilir (m. 29/7).')

    Q(B,'zor','madde','m29',
     'bilgi için kararın bir sureti atamaya yetkili âmire gönderilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, deliller disiplin cezası vermeye yeterli olmadığından veya 657 sayılı Kanunun 127 nci maddesindeki zamanaşımı süreleri dolduğundan disiplin cezası verilmemesine karar verilirse, bu karar memura tebliğ edildikten sonra **bilgi için** karar sureti kime gönderilir?',
     ['Atamaya yetkili âmire'],['Yüksek Disiplin Kuruluna','Devlet Personel Başkanlığına','Bakanlık Disiplin Kuruluna','Cumhuriyet başsavcılığına','Muhbire'],
     'Yönetmelik m. 29/4 uyarınca ceza verilmemesi yönündeki karar memura tebliğ edildikten sonra bilgi için kararın bir sureti atamaya yetkili âmire gönderilir.')

    Q(B,'zor','madde','m30',
     'Aynı derecede cezayı gerektiren fakat ayrı fiil ve hâller nedeniyle verilen disiplin cezalarının üçüncü uygulamasında da bir derece ağır ceza verilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, aynı derecede cezayı gerektiren fakat **ayrı fiil ve hâller** nedeniyle verilen disiplin cezalarının kaçıncı uygulamasında bir derece ağır ceza verilir?',
     ['Üçüncü uygulamasında'],['Birinci uygulamasında','İkinci uygulamasında','Dördüncü uygulamasında','Beşinci uygulamasında','Altıncı uygulamasında'],
     'Yönetmelik m. 30/1 uyarınca ayrı fiil ve hâller nedeniyle aynı derecede cezayı gerektiren disiplin cezalarının üçüncü uygulamasında da bir derece ağır ceza verilir. Tekerrüre esas cezaların kesinleşmiş olması gerekir (m. 30/2).')

    Q(B,'zor','madde','m30',
     'ancak vermeye yetkili oldukları disiplin cezası üzerinden bir alt ceza indirimi yapabilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin cezası vermeye yetkili âmirler ve disiplin kurulları **hangi indirimi** yapabilir?',
     ['Ancak vermeye yetkili oldukları disiplin cezası üzerinden bir alt ceza indirimi'],
     ['Vermeye yetkili oldukları cezadan iki alt ceza indirimi','Yetkileri dışındaki bir cezadan bir alt ceza indirimi','Cezanın yarısı oranında indirim','Cezanın üçte biri oranında indirim','Yetkilerine bakılmaksızın her cezada bir alt ceza indirimi'],
     'Yönetmelik m. 30/4 uyarınca disiplin cezası vermeye yetkili âmirler ve disiplin kurulları, ancak vermeye yetkili oldukları disiplin cezası üzerinden bir alt ceza indirimi yapabilir.')

    Q(B,'orta','madde','m31',
     'Devlet memurluğundan çıkarma cezasını gerektiren hâllerde ise altı ay içinde disiplin soruşturmasına başlanması zorunludur',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, Devlet memurluğundan çıkarma cezasını gerektiren hâllerde, fiilin öğrenildiği tarihten itibaren **en geç ne kadar süre içinde** disiplin soruşturmasına başlanması zorunludur?',
     ['Altı ay'],['Bir ay','İki ay','Üç ay','Bir yıl','İki yıl'],
     'Yönetmelik m. 31/1 uyarınca uyarma, kınama, aylıktan kesme ve kademe ilerlemesinin durdurulması gerektiren hâllerde bir ay, çıkarma gerektiren hâllerde ise altı ay içinde soruşturmaya başlanması zorunludur.')

    Q(B,'zor','madde','m31',
     'fiilin işlendiği tarihten itibaren nihayet iki yıl içinde disiplin cezası verilmediği takdirde, ceza verme yetkisi zamanaşımına uğrar',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin cezasını gerektiren fiilin işlendiği tarihten itibaren **nihayet ne kadar süre içinde** disiplin cezası verilmezse ceza verme yetkisi zamanaşımına uğrar?',
     ['İki yıl'],['Altı ay','Bir yıl','Üç yıl','Beş yıl','Sekiz yıl'],
     'Yönetmelik m. 31/2 uyarınca belirtilen sürelerde soruşturmaya başlanmazsa veya fiilin işlendiği tarihten itibaren nihayet iki yıl içinde ceza verilmezse ceza verme yetkisi zamanaşımına uğrar.')

    Q(B,'zor','vaka','m33',
     'Devlet memurluğundan çıkarma cezasını gerektiren hâllerde ise, atamaya yetkili âmirce teklifte bulunulmaz; 657 sayılı Kanunun 56 ncı maddesi gereğince işlem yapılır',
     'Bir aday memurun fiilinin Devlet memurluğundan çıkarma cezasını gerektirdiği anlaşılmıştır.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, bu durumda aşağıdakilerden hangisi yapılır?**',
     ['Atamaya yetkili âmirce teklifte bulunulmaz; 657 sayılı Kanunun 56 ncı maddesi gereğince işlem yapılır.'],
     ['Yüksek Disiplin Kuruluna çıkarma teklifi gönderilir.','Bakanlık Disiplin Kurulunca ceza tayin edilir.','Aday memur hakkında yalnızca kınama cezası verilir.','Soruşturma sonuçsuz bırakılır.','Komisyon disiplin kuruluna itiraz edilir.'],
     'Yönetmelik m. 33/3 uyarınca aday memurlar için çıkarma cezasını gerektiren hâllerde atamaya yetkili âmirce teklifte bulunulmaz; 657 sayılı Kanunun 56 ncı maddesi gereğince işlem yapılır.')

    Q(B,'kolay','madde','m35',
     'itiraz süresi, kararın disiplin cezası verilen memura tebliğinden itibaren yedi gündür',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, uyarma, kınama, aylıktan kesme ve kademe ilerlemesinin durdurulması cezalarına karşı itiraz süresi, kararın memura tebliğinden itibaren **kaç gündür**?',
     ['Yedi gün'],['Üç gün','Onbeş gün','Otuz gün','Altmış gün','Bir ay'],
     'Yönetmelik m. 35/1 uyarınca itiraz süresi kararın disiplin cezası verilen memura tebliğinden itibaren yedi gündür; süresi içinde itiraz edilmeyen veya itirazı reddedilen cezalar kesinleşir.')

    Q(B,'zor','madde','m36',
     'Aylıktan kesme cezası verildiği tarihi takip eden ay başında uygulanır',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, **aylıktan kesme cezası** ne zaman uygulanır?',
     ['Verildiği tarihi takip eden ay başında'],['Verildiği tarihte derhâl','Kesinleştiği tarihten itibaren yedi gün sonra','Verildiği tarihi izleyen onbeşinci gün','Tebliğ tarihini izleyen otuzuncu gün','Verildiği yılın sonunda'],
     'Yönetmelik m. 36/2 uyarınca disiplin cezaları verildiği tarihten itibaren hüküm ifade eder ve derhal uygulanır; aylıktan kesme cezası ise verildiği tarihi takip eden ay başında uygulanır.')

    Q(B,'zor','madde','m36',
     'Devlet memurluğundan çıkarma cezasına ilişkin kararlar ayrıca Devlet Personel Başkanlığına gönderilir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, Devlet memurluğundan çıkarma cezasına ilişkin kararlar, ilgili birimlere ek olarak **ayrıca** hangi kuruma gönderilir?',
     ['Devlet Personel Başkanlığına'],['Hâkimler ve Savcılar Kuruluna','Sayıştaya','Yüksek Seçim Kuruluna','Türkiye Adalet Akademisine','Kamu Görevlileri Etik Kuruluna'],
     'Yönetmelik m. 36/1 uyarınca disiplin kararları ilgili birimlere; Devlet memurluğundan çıkarma cezasına ilişkin kararlar ayrıca Devlet Personel Başkanlığına gönderilir.')

    Q(B,'orta','madde','m37',
     'Uyarma ve kınama cezalarında beş yıl, b) Diğer disiplin cezalarında on yıl',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, özlük dosyasına işlenen disiplin cezaları (Devlet memurluğundan çıkarma cezası hariç), cezanın uygulanma tarihinden itibaren ilgilinin başvurusu üzerine silinebilmesi için uyarma ve kınama cezalarında ile diğer disiplin cezalarında **sırasıyla** hangi sürelerin geçmesi gerekir?',
     ['Beş yıl - on yıl'],['İki yıl - beş yıl','Üç yıl - yedi yıl','Beş yıl - beş yıl','On yıl - on beş yıl','Bir yıl - üç yıl'],
     'Yönetmelik m. 37/1 uyarınca çıkarma cezası dışındaki disiplin cezaları, uygulanma tarihinden itibaren uyarma ve kınama cezalarında beş yıl, diğer disiplin cezalarında on yıl geçtikten sonra ilgilinin başvurusu üzerine atamaya yetkili âmirce özlük dosyasından silinebilir.')

    Q(B,'zor','madde','m37',
     'Bakanlık Disiplin Kurulunun mütalaası alındıktan sonra',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, kademe ilerlemesinin durdurulması cezasının özlük dosyasından çıkarılmasında hangi kurulun mütalaası alınır?',
     ['Bakanlık Disiplin Kurulunun'],['Yüksek Disiplin Kurulunun','Komisyon disiplin kurulunun','Hâkimler ve Savcılar Kurulunun','Kamu Görevlileri Etik Kurulunun','Teftiş Kurulunun'],
     'Yönetmelik m. 37/3 uyarınca kademe ilerlemesinin durdurulması cezasının özlük dosyasından çıkarılmasında Bakanlık Disiplin Kurulunun mütalaası alındıktan sonra işlem yapılır.')

    Q(B,'orta','madde','m16',
     'fiil veya hâli işlediği sırada görev yaptığı yer komisyon disiplin kuruluna itiraz edebilir',
     'Atanması adalet komisyonunca teklif edilen bir memur, disiplin âmirince verilen kınama cezasına itiraz edecektir.\n**Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, itiraz hangi komisyon disiplin kuruluna yapılır?**',
     ['Fiil veya hâli işlediği sırada görev yaptığı yerdeki komisyon disiplin kuruluna'],
     ['Şu anda görev yaptığı yerdeki komisyon disiplin kuruluna','Yüksek Disiplin Kuruluna','Bakanlık Disiplin Kuruluna','İkamet ettiği yerdeki komisyon disiplin kuruluna','İstediği adalet komisyonunun disiplin kuruluna'],
     'Yönetmelik m. 16/1 uyarınca atamaları adalet komisyonlarınca teklif edilen memurlar, uyarma, kınama ve aylıktan kesme cezalarına karşı fiil veya hâli işledikleri sırada görev yaptıkları yer komisyon disiplin kuruluna itiraz edebilir.')

    Q(B,'orta','madde','m2',
     'adli ve idari yargı hâkim ve savcıları dışında kalan Adalet Bakanlığı merkez ve taşra teşkilatlarında görevli memurlar ile sözleşmeli personel',
     'Adalet Bakanlığı Disiplin Yönetmeliği hükümleri, aşağıdakilerden hangisi hakkında **uygulanmaz**?',
     ['Adli yargı hâkim ve savcıları','İdari yargı hâkim ve savcıları'],
     ['Bakanlık merkez teşkilatında görevli memurlar','Bakanlık taşra teşkilatında görevli memurlar','Merkez teşkilatında görevli sözleşmeli personel','Taşra teşkilatında görevli sözleşmeli personel','Adalet komisyonlarında görevli memurlar'],
     'Yönetmelik m. 2 uyarınca hükümler, adli ve idari yargı hâkim ve savcıları dışında kalan Adalet Bakanlığı merkez ve taşra teşkilatlarında görevli memurlar ile sözleşmeli personel hakkında uygulanır.')

    Q(B,'zor','capraz-madde','m9',
     'disipline aykırı fiil veya hâli işlediği anda görevli olduğu yerdeki disiplin âmirleri yetkilidir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, disiplin soruşturmasının yapılması ve karara bağlanmasında **hangi yerdeki** disiplin âmirleri yetkilidir?',
     ['İlgilinin disipline aykırı fiil veya hâli işlediği anda görevli olduğu yerdeki disiplin âmirleri'],
     ['İlgilinin soruşturma sırasında görevli olduğu yerdeki disiplin âmirleri','İlgilinin ikametgâhının bulunduğu yerdeki disiplin âmirleri','Yalnızca Bakanlık merkezindeki disiplin âmirleri','İhbarın yapıldığı yerdeki disiplin âmirleri','Memurun seçtiği yerdeki disiplin âmirleri'],
     'Yönetmelik m. 9/1 uyarınca soruşturma ve karar bakımından ilgilinin fiili işlediği anda görevli olduğu yerdeki disiplin âmirleri yetkilidir. İtirazlarda da aynı yerdeki disiplin kurulu yetkilidir (m. 9/2).')

    Q(B,'orta','madde','m7',
     'İlgili Bakan Yardımcısı, Bakanlık merkez teşkilatında görevli bütün memurların Bakandan sonra gelen üst disiplin âmiridir',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, Bakanlık merkez teşkilatında görevli bütün memurların **Bakandan sonra gelen üst disiplin âmiri** aşağıdakilerden hangisidir?',
     ['İlgili Bakan Yardımcısı'],['Hukuk İşleri Genel Müdürü','Personel Genel Müdürü','Teftiş Kurulu Başkanı','İlgili birim âmiri','Atamaya yetkili âmir'],
     'Yönetmelik m. 7/2 uyarınca ilgili Bakan Yardımcısı, Bakanlık merkez teşkilatında görevli bütün memurların Bakandan sonra gelen üst disiplin âmiridir. Bakan ise merkez, taşra ve bağlı kuruluşlardaki bütün memurların üst disiplin âmiridir (m. 7/1).')

    Q(B,'zor','madde','m6',
     'birden fazla kişi olması durumunda, yapılan iş bölümüne göre ilgili olan, ilgili birden fazla ise kıdemli olan disiplin âmirliği yetkisini kullanır',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, cetvelde gösterilen disiplin âmiri unvanını taşıyan birden fazla kişi bulunması hâlinde yetkiyi kim kullanır?',
     ['Yapılan iş bölümüne göre ilgili olan; ilgili birden fazla ise kıdemli olan'],
     ['Yalnızca en yaşlı olan','Yalnızca en genç olan','Kura ile belirlenen','Bakanın belirlediği ilk kişi','Hepsi birlikte karar verir'],
     'Yönetmelik m. 6/3 uyarınca cetvelde gösterilen unvanı taşıyan birden fazla kişi varsa iş bölümüne göre ilgili olan, ilgili birden fazla ise kıdemli olan disiplin âmirliği yetkisini kullanır.')

    Q(B,'zor','madde','m8',
     'Kademe ilerlemesinin durdurulması cezası, bu Yönetmeliğin 17 nci maddesinde gösterilen usule göre, Bakanlık Disiplin Kurulunun kararı alındıktan sonra, atamaya yetkili âmirce',
     'Adalet Bakanlığı Disiplin Yönetmeliği’ne göre, **kademe ilerlemesinin durdurulması cezasını** kim verir?',
     ['Bakanlık Disiplin Kurulunun kararı alındıktan sonra atamaya yetkili âmir'],
     ['Doğrudan disiplin âmiri','Yüksek Disiplin Kurulu','Komisyon disiplin kurulu','Bakanlık Disiplin Kurulu başkanı','Muhakkik'],
     'Yönetmelik m. 8/2 uyarınca kademe ilerlemesinin durdurulması cezası, Bakanlık Disiplin Kurulunun kararı alındıktan sonra atamaya yetkili âmirce; Devlet memurluğundan çıkarma cezası ise âmirlerin isteği üzerine Yüksek Disiplin Kurulunca verilir.')

if __name__ == '__main__':
    ana()
    yaz('gece-f-dis.tmp.json')
