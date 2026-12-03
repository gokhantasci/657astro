import yapi
yapi.TAG = 'b16'
from yapi import *
L = []
def Z(kod, bolum, *a, **k): L.append(Q(kod, bolum, *a, **k))
K = '2576 sayılı Bölge İdare, İdare ve Vergi Mahkemeleri Kuruluşu ve Görevleri Hakkında Kanun’a göre, '
B = '2576:bim-idare-vergi'
def S(seviye, madde, n, alinti, soru, dogru, yanlis, acik):
    Z('2576', B, seviye, 'madde', '2576 s.K. m.' + madde, [('2576', n)], alinti, K + soru, dogru, yanlis, '2576 s.K. m.' + madde + ' uyarınca ' + acik)

S('zor','5','5','Tahkim yolu öngörülen imtiyaz şartlaşma ve sözleşmelerinden doğan uyuşmazlıklardan hariç, kamu hizmetlerinden birinin yürütülmesi için yapılan idarî sözleşmelerden dolayı taraflar arasında çıkan uyuşmazlıklara ilişkin davaları',
  'idare mahkemeleri aşağıdaki davalardan hangisini çözümler?', ['Tahkim yolu öngörülen imtiyaz sözleşmeleri hariç, kamu hizmetinin yürütülmesi için yapılan idari sözleşmelerden doğan uyuşmazlıklara ilişkin davaları'],
  ['Tahkim yolu öngörülen imtiyaz şartlaşma ve sözleşmelerinden doğan uyuşmazlıklara ilişkin davaları','Belediye vergi ve harçlarına ilişkin davaları','Amme alacaklarının tahsil usulüne ilişkin davaları','Ceza mahkemelerinin kararlarına karşı açılan davaları'],
  'idare mahkemeleri, tahkim yolu öngörülen imtiyaz şartlaşma ve sözleşmelerinden doğan uyuşmazlıklar hariç, kamu hizmetlerinden birinin yürütülmesi için yapılan idari sözleşmelerden doğan uyuşmazlıklara ilişkin davaları çözümler.')
S('orta','5','5','Özel Kanunlarda Danıştayın görevli olduğu belirtilen ve İdari Yargılama Usulü Kanunu ile idare mahkemelerinin görevli kılınmış bulunduğu davaları çözümler',
  'özel kanunlarda Danıştayın görevli olduğu belirtilen ancak İdari Yargılama Usulü Kanunu ile idare mahkemelerinin görevli kılındığı davaları hangi mahkeme çözümler?', ['İdare mahkemeleri'],
  ['Vergi mahkemeleri','Bölge idare mahkemeleri','Asliye hukuk mahkemeleri','Danıştay Başkanlar Kurulu'],
  'özel kanunlarda Danıştayın görevli olduğu belirtilen ve İdari Yargılama Usulü Kanunu ile idare mahkemelerinin görevli kılındığı davaları idare mahkemeleri çözümler.')
S('orta','6','6','Genel bütçeye, il özel idareleri, belediye ve köylere ait vergi, resim ve harçlar ile benzeri mali yükümler ve bunların zam ve cezaları ile tarifelere ilişkin davaları',
  'vergi mahkemeleri aşağıdaki davalardan hangisini çözümler?', ['Belediyelere ait vergi, resim ve harçlar ile bunların zam ve cezalarına ilişkin davaları'],
  ['Kamu görevlilerinin disiplin cezalarına ilişkin davaları','Kamulaştırma bedeline ilişkin davaları','İhale iptal davalarını','Öğrenci disiplin işlemlerine karşı açılan davaları'],
  'vergi mahkemeleri genel bütçeye, il özel idarelerine, belediye ve köylere ait vergi, resim ve harçlar ile benzeri mali yükümler, bunların zam ve cezaları ile tarifelere ilişkin davaları çözümler.')
S('orta','6','6','(a) bendindeki konularda 6183 sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanunun uygulanmasına ilişkin davaları',
  'vergi mahkemelerinin görevine aşağıdaki kanunlardan hangisinin uygulanmasına ilişkin davalar girer?', ['6183 sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanun'],
  ['2577 sayılı İdari Yargılama Usulü Kanunu','492 sayılı Harçlar Kanunu','657 sayılı Devlet Memurları Kanunu','5018 sayılı Kamu Mali Yönetimi ve Kontrol Kanunu'],
  'vergi mahkemeleri, vergi, resim ve harç konularında 6183 sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanunun uygulanmasına ilişkin davaları da çözümler.')
S('zor','7','7','Konusu dört yüz seksen altı bin Türk Lirasını aşmayan; idari işlemlere karşı açılan iptal davaları ve tam yargı davaları',
  'idare mahkemelerinde tek hâkimle çözümlenecek davalardan biri aşağıdakilerden hangisidir?', ['Konusu dört yüz seksen altı bin Türk Lirasını aşmayan idari işlemlere karşı açılan iptal ve tam yargı davaları'],
  ['Düzenleyici işlemlere karşı açılan davalar','Konusu dört yüz seksen altı bin Türk Lirasını aşan iptal davaları','Konusu dört yüz seksen altı bin Türk Lirasını aşan tam yargı davaları','Danıştayda ilk derecede çözümlenecek davalar'],
  'düzenleyici işlemlere karşı açılanlar hariç, konusu dört yüz seksen altı bin Türk Lirasını aşmayan idari işlemlere karşı açılan iptal ve tam yargı davaları idare mahkemesi hâkimlerinden biri tarafından çözümlenir.')
S('orta','7','7','Kamu görevlileri hakkında tesis edilen geçici görevlendirme, yolluk, lojman ve izin işlemlerine karşı açılan davalar',
  'idare mahkemesi hâkimlerinden biri tarafından çözümlenecek davalar arasında aşağıdakilerden hangisi yer alır?', ['Kamu görevlileri hakkında tesis edilen geçici görevlendirme, yolluk, lojman ve izin işlemlerine karşı açılan davalar'],
  ['Kamu görevlilerinin sürekli görev yerinin değiştirilmesine ilişkin davalar','Kamu görevlilerinin disiplin cezası olarak devlet memurluğundan çıkarılmasına ilişkin davalar','Kamu görevlilerinin kadrosuzluk nedeniyle açığa alınmasına ilişkin davalar','Kamu görevlilerinin toplu sözleşme uyuşmazlıkları'],
  'kamu görevlileri hakkında tesis edilen geçici görevlendirme, yolluk, lojman ve izin işlemlerine karşı açılan davalar tek hâkimle çözümlenir.')
S('orta','7','7','Kamu görevlilerine verilen uyarma cezasına karşı açılan davalar',
  'kamu görevlilerine verilen hangi disiplin cezasına karşı açılan davalar idare mahkemesinde tek hâkimle çözümlenir?', ['Uyarma cezası'],
  ['Kınama cezası','Aylıktan kesme cezası','Kademe ilerlemesinin durdurulması cezası','Devlet memurluğundan çıkarma cezası'],
  'kamu görevlilerine verilen uyarma cezasına karşı açılan davalar idare mahkemesi hâkimlerinden biri tarafından çözümlenir; diğer disiplin cezaları bu sayıma girmez.')
S('zor','7','7','İlköğretim, ortaöğretim ve yükseköğretim öğrencileri hakkında tesis edilen uzaklaştırma ve ilişik kesme sonucunu doğuranlar hariç disiplin cezası ile sınıf geçme, not tespiti, yurt, kredi ve burs işlemlerine karşı açılan davalar',
  'öğrencilere ilişkin hangi işlemlere karşı açılan davalar tek hâkimle çözümlenmez?', ['Uzaklaştırma ve ilişik kesme sonucunu doğuran disiplin cezaları'],
  ['Sınıf geçme işlemleri','Not tespiti işlemleri','Yurt işlemleri','Kredi ve burs işlemleri'],
  'öğrenciler hakkında tesis edilen uzaklaştırma ve ilişik kesme sonucunu doğuranlar hariç disiplin cezası ile sınıf geçme, not tespiti, yurt, kredi ve burs işlemlerine karşı açılan davalar tek hâkimle çözümlenir.')
S('orta','7','7','1/7/1976 tarihli ve 2022 sayılı 65 Yaşını Doldurmuş Muhtaç, Güçsüz ve Kimsesiz Türk Vatandaşlarına Aylık Bağlanması Hakkında Kanunun uygulanmasından doğan davalar',
  'aşağıdaki kanunlardan hangisinin uygulanmasından doğan davalar idare mahkemesi hâkimlerinden biri tarafından çözümlenir?', ['2022 sayılı 65 Yaşını Doldurmuş Muhtaç, Güçsüz ve Kimsesiz Türk Vatandaşlarına Aylık Bağlanması Hakkında Kanun'],
  ['5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu','4857 sayılı İş Kanunu','5434 sayılı Türkiye Cumhuriyeti Emekli Sandığı Kanunu','3294 sayılı Sosyal Yardımlaşma ve Dayanışmayı Teşvik Kanunu'],
  '2022 sayılı Kanunun uygulanmasından doğan davalar idare mahkemesi hâkimlerinden biri tarafından çözümlenir.')
S('zor','7','7','6 ncı maddenin (a) ve (b) bentlerinde belirtilen uyuşmazlıklardan kaynaklanan toplam değeri dört yüz seksen altı bin Türk Lirasını aşmayan davalar, vergi mahkemesi hâkimlerinden biri tarafından çözümlenir',
  'vergi mahkemelerinde tek hâkimle çözümlenecek davalar için parasal sınır aşağıdakilerden hangisidir?', ['Toplam değeri dört yüz seksen altı bin Türk Lirasını aşmayan davalar'],
  ['Toplam değeri iki yüz bin Türk Lirasını aşmayan davalar','Toplam değeri bir milyon Türk Lirasını aşmayan davalar','Toplam değeri yüz bin Türk Lirasını aşmayan davalar','Parasal sınır öngörülmemiştir'],
  '6. maddenin (a) ve (b) bentlerindeki uyuşmazlıklardan kaynaklanan toplam değeri dört yüz seksen altı bin Türk Lirasını aşmayan davalar vergi mahkemesi hâkimlerinden biri tarafından çözümlenir.')
S('orta','7','7','Bu tür davaların hakimler arasında dağılımına ilişkin esaslar, işlerde denge sağlanacak biçimde mahkeme başkanı tarafından önceden tespit edilir',
  'tek hâkimle çözümlenecek davaların hâkimler arasında dağılımına ilişkin esasları kim belirler?', ['Mahkeme başkanı'],
  ['Hâkimler ve Savcılar Kurulu','Adalet Bakanlığı','Bölge idare mahkemesi başkanı','Danıştay Başkanlar Kurulu'],
  'tek hâkimle çözümlenecek davaların hâkimler arasında dağılımına ilişkin esaslar, işlerde denge sağlanacak biçimde mahkeme başkanı tarafından önceden tespit edilir.')
S('kolay','11','11','Üyeler, bulundukları mahkemelerde başkanlar tarafından kendilerine verilen dosyaları geciktirmeden inceleyerek mahkeme kuruluna gerekli açıklamaları yaparlar',
  'mahkeme üyelerinin görevlerinden biri aşağıdakilerden hangisidir?', ['Başkan tarafından verilen dosyaları geciktirmeden inceleyip mahkeme kuruluna gerekli açıklamaları yapmak'],
  ['Mahkemenin yıllık iş durumu raporunu bölge idare mahkemesine vermek','Mahkeme memurlarının görevlerine devamını sağlamak','Duruşmaları yönetmek','Mahkemenin bütçesini hazırlamak'],
  'üyeler kendilerine verilen dosyaları geciktirmeden inceler, mahkeme kuruluna açıklama yapar, oylarını verir ve kararları yazar; duruşmayı yönetmek ve yıllık rapor vermek başkanın görevidir.')
S('orta','10','10','Her takvim yılı sonunda, mahkemelerindeki işlerin durumu ve bunların yürütülmesinde aksaklıklar varsa sebepleri hakkında bölge idare mahkemesi başkanlığına bir rapor verirler',
  'mahkeme başkanları her takvim yılı sonunda iş durumu raporunu kime verir?', ['Bölge idare mahkemesi başkanlığına'],
  ['Danıştay Başkanlığına','Hâkimler ve Savcılar Kuruluna','Adalet Bakanlığına','Cumhuriyet başsavcılığına'],
  'mahkeme başkanları her takvim yılı sonunda mahkemelerindeki işlerin durumu ve aksaklıkların sebepleri hakkında bölge idare mahkemesi başkanlığına rapor verir.')
S('orta','12','12','Her mahkemede bir yazı işleri müdürlüğü kurulur',
  'her mahkemede aşağıdaki müdürlüklerden hangisi kurulur?', ['Yazı işleri müdürlüğü'],
  ['İdari işler müdürlüğü','Mali işler müdürlüğü','Teknik işler müdürlüğü','İnsan kaynakları müdürlüğü'],
  'her mahkemede bir yazı işleri müdürlüğü kurulur; idari, mali ve teknik işlerle ilgili müdürlükler ise yalnızca Adalet Bakanlığınca gerekli görülen yerlerde kurulur.')
S('orta','13','13','Vergi mahkemelerinin göreve başlamasıyla bu mahkemelerin görev alanına giren konularla ilgili olarak diğer kanunlarda yer alan: a) İtiraz komisyonu, Vergiler Temyiz Komisyonu, Gümrük Hakem Kurulu deyimleri, Vergi Mahkemesi',
  'diğer kanunlarda yer alan "İtiraz komisyonu, Vergiler Temyiz Komisyonu, Gümrük Hakem Kurulu" deyimleri hangi anlamı taşır?', ['Vergi Mahkemesi'],
  ['İdare Mahkemesi','Bölge İdare Mahkemesi','Danıştay','Sayıştay'],
  'vergi mahkemelerinin göreve başlamasıyla diğer kanunlardaki itiraz komisyonu, Vergiler Temyiz Komisyonu ve Gümrük Hakem Kurulu deyimleri Vergi Mahkemesi anlamını taşır.')
S('orta','15','15','İdare ve vergi mahkemelerinin görev alanına giren ve kanunlarla çeşitli kurul ve komisyonlara verilmiş bulunan görev ve yetkiler, bu mahkemelerin göreve başladığı tarihte sona erer',
  'idare ve vergi mahkemelerinin görev alanına giren ve çeşitli kurul ve komisyonlara verilmiş olan görev ve yetkiler ne zaman sona erer?', ['Bu mahkemelerin göreve başladığı tarihte'],
  ['Kanunun yayımı tarihinde','Kanunun yayımından altı ay sonra','Danıştayın bozma kararı verdiği tarihte','Bölge idare mahkemelerinin kurulduğu tarihte'],
  'bu görev ve yetkiler, idare ve vergi mahkemelerinin göreve başladığı tarihte sona erer.')
S('kolay','16','16','Bu Kanun yayımı tarihinde yürürlüğe girer',
  'Kanun ne zaman yürürlüğe girer?', ['Yayımı tarihinde'],
  ['Yayımından bir ay sonra','Yayımından altı ay sonra','Yayımını izleyen yılbaşında','Yayımından bir yıl sonra'],
  'Kanun yayımı tarihinde yürürlüğe girer.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
