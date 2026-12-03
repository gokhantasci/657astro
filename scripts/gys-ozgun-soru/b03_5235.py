import yapi
yapi.TAG = 'b03'
from yapi import *
L = []
K = '5235'
T = '5235 sayılı Adlî Yargı İlk Derece Mahkemeleri ile Bölge Adliye Mahkemelerinin Kuruluş, Görev ve Yetkileri Hakkında Kanun’a göre, '

# =================== 5235:adli-yargi ===================
b = '5235:adli-yargi'
L.append(Q(K, b, 'kolay', 'madde', '5235 s.K. m. 2, m. 3', [('5235', '2'), ('5235', '3')],
 'Adlî yargı ilk derece mahkemeleri, hukuk ve ceza mahkemeleridir. / Adlî yargı ikinci derece mahkemeleri, bölge adliye mahkemeleridir.',
 T + 'adlî yargı ilk derece mahkemeleri ve ikinci derece mahkemeleri ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['İlk derece mahkemeleri hukuk ve ceza mahkemeleridir; ikinci derece mahkemeleri bölge adliye mahkemeleridir.'],
 ['İlk derece mahkemeleri yalnızca sulh mahkemeleridir; ikinci derece mahkemeleri Yargıtaydır.', 'İlk derece mahkemeleri bölge adliye mahkemeleridir; ikinci derece mahkemeleri hukuk ve ceza mahkemeleridir.', 'İlk derece mahkemeleri hukuk, ceza ve idare mahkemeleridir; ikinci derece mahkemeleri Danıştaydır.', 'İlk derece mahkemeleri asliye mahkemeleridir; ikinci derece mahkemeleri ağır ceza mahkemeleridir.'],
 '5235 sayılı Kanun m. 2 ve m. 3 uyarınca adlî yargı ilk derece mahkemeleri hukuk ve ceza mahkemeleri, ikinci derece mahkemeleri ise bölge adliye mahkemeleridir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 5', [('5235', '5')],
 'Hukuk mahkemeleri, her il merkezi ile bölgelerin coğrafî durumları ve iş yoğunluğu göz önünde tutularak belirlenen ilçelerde Hâkimler ve Savcılar Yüksek Kurulunun olumlu görüşü alınarak Adalet Bakanlığınca kurulur. Sulh hukuk ve asliye hukuk mahkemeleri tek hâkimlidir.',
 T + 'hukuk mahkemelerinin kuruluşu ve hâkim sayısı ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Hukuk mahkemeleri Hâkimler ve Savcılar Yüksek Kurulunun olumlu görüşü alınarak Adalet Bakanlığınca kurulur; sulh hukuk ve asliye hukuk mahkemeleri tek hâkimlidir.'],
 ['Hukuk mahkemeleri Hâkimler ve Savcılar Yüksek Kurulunca kurulur; sulh hukuk ve asliye hukuk mahkemeleri heyet hâlinde çalışır.', 'Hukuk mahkemeleri Yargıtayın olumlu görüşü alınarak Adalet Bakanlığınca kurulur; asliye hukuk mahkemeleri bir başkan ve iki üyeden oluşur.', 'Hukuk mahkemeleri valiliklerin teklifi üzerine kurulur; sulh hukuk mahkemeleri bir başkan ve bir üyeden oluşur.', 'Hukuk mahkemeleri yalnızca il merkezlerinde kurulabilir ve ilçelerde kurulamaz.'],
 '5235 sayılı Kanun m. 5 uyarınca hukuk mahkemeleri, her il merkezi ile belirlenen ilçelerde Hâkimler ve Savcılar Yüksek Kurulunun olumlu görüşü alınarak Adalet Bakanlığınca kurulur; sulh hukuk ve asliye hukuk mahkemeleri tek hâkimlidir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 6', [('5235', '6')],
 'Asliye hukuk mahkemeleri, sulh hukuk mahkemelerinin görevleri dışında kalan ve özel hukuk ilişkilerinden doğan her türlü dava ve işler ile kanunların verdiği diğer dava ve işlere bakar.',
 T + 'sulh hukuk mahkemelerinin görevleri dışında kalan ve özel hukuk ilişkilerinden doğan her türlü dava ve işlere hangi mahkeme bakar?\n**Bu davalara bakmakla görevli mahkeme aşağıdakilerden hangisidir?**',
 ['Asliye hukuk mahkemesi'],
 ['Asliye ceza mahkemesi', 'Sulh ceza hâkimliği', 'Bölge adliye mahkemesi hukuk dairesi', 'Ağır ceza mahkemesi'],
 '5235 sayılı Kanun m. 6 uyarınca asliye hukuk mahkemeleri, sulh hukuk mahkemelerinin görevleri dışında kalan ve özel hukuk ilişkilerinden doğan her türlü dava ve işler ile kanunların verdiği diğer dava ve işlere bakar.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 7', [('5235', '7')],
 'Hukuk mahkemelerinin yargı çevresi, bulundukları il merkezi ve ilçeler ile bunlara adlî yönden bağlanan ilçelerin idarî sınırlarıdır. Ancak özel kanunlarla kurulanlar da dâhil olmak üzere, hukuk mahkemelerinin yargı çevresi, il ve ilçe sınırlarına bakılmaksızın Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Kurulunca belirlenebilir.',
 T + 'hukuk mahkemelerinin yargı çevresi ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Yargı çevresi, bulundukları il merkezi ve ilçeler ile adlî yönden bağlanan ilçelerin idarî sınırlarıdır; il ve ilçe sınırlarına bakılmaksızın Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Kurulunca da belirlenebilir.'],
 ['Yargı çevresi yalnızca il sınırlarıdır ve hiçbir hâlde farklı belirlenemez.', 'Yargı çevresi, Yargıtay Başkanlar Kurulu kararıyla il ve ilçe sınırlarından bağımsız belirlenir.', 'Yargı çevresi, yalnızca bölge adliye mahkemesi başkanının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunca belirlenir.', 'Yargı çevresi, Adalet Bakanlığı tarafından kendiliğinden ve Hâkimler ve Savcılar Kurulunun görüşü alınmadan belirlenir.'],
 '5235 sayılı Kanun m. 7 uyarınca hukuk mahkemelerinin yargı çevresi il merkezi, ilçeler ve adlî yönden bağlanan ilçelerin idarî sınırlarıdır; ancak Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Kurulunca il ve ilçe sınırlarına bakılmaksızın da belirlenebilir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 10', [('5235', '10')],
 'Kanunların ayrıca görevli kıldığı hâller saklı kalmak üzere, yürütülen soruşturmalarda hâkim tarafından verilmesi gerekli kararları almak, işleri yapmak ve bunlara karşı yapılan itirazları incelemek amacıyla sulh ceza hâkimliği kurulmuştur.',
 T + 'yürütülen soruşturmalarda hâkim tarafından verilmesi gerekli kararları almak, işleri yapmak ve bunlara karşı yapılan itirazları incelemek amacıyla hangi birim kurulmuştur?\n**Bu birim aşağıdakilerden hangisidir?**',
 ['Sulh ceza hâkimliği'],
 ['Asliye ceza mahkemesi', 'Ağır ceza mahkemesi', 'Cumhuriyet başsavcılığı', 'Bölge adliye mahkemesi ceza dairesi'],
 '5235 sayılı Kanun m. 10 uyarınca yürütülen soruşturmalarda hâkim tarafından verilmesi gerekli kararları almak, işleri yapmak ve bunlara karşı yapılan itirazları incelemek amacıyla sulh ceza hâkimliği kurulmuştur.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 10', [('5235', '10')],
 'Müstakilen sulh ceza hâkimliğinde görevlendirilen hâkimler, adli yargı adalet komisyonlarınca başka mahkemelerde veya işlerde görevlendirilemez. Sulh ceza hâkimliğinde bir yazı işleri müdürü ile yeteri kadar personel bulunur.',
 T + 'sulh ceza hâkimliği ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Müstakilen sulh ceza hâkimliğinde görevlendirilen hâkimler, adlî yargı adalet komisyonlarınca başka mahkemelerde veya işlerde görevlendirilemez.'],
 ['Müstakilen sulh ceza hâkimliğinde görevlendirilen hâkimler, adlî yargı adalet komisyonlarınca ihtiyaç hâlinde başka mahkemelerde görevlendirilebilir.', 'Sulh ceza hâkimliğinde yazı işleri müdürü bulunmaz.', 'Her ilçede birden fazla sulh ceza hâkimliği kurulması yasaktır.', 'Sulh ceza hâkimlikleri yalnızca ağır ceza mahkemesi bulunan yerlerde kurulabilir.'],
 '5235 sayılı Kanun m. 10 uyarınca müstakilen sulh ceza hâkimliğinde görevlendirilen hâkimler adlî yargı adalet komisyonlarınca başka mahkemelerde veya işlerde görevlendirilemez; sulh ceza hâkimliğinde bir yazı işleri müdürü ile yeteri kadar personel bulunur.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 11', [('5235', '11')],
 'Kanunların ayrıca görevli kıldığı hâller saklı kalmak üzere, sulh ceza hâkimliği ve ağır ceza mahkemelerinin görevleri dışında kalan dava ve işlere asliye ceza mahkemelerince bakılır.',
 T + 'sulh ceza hâkimliği ve ağır ceza mahkemelerinin görevleri dışında kalan dava ve işlere hangi mahkemece bakılır?\n**Bu davalara bakmakla görevli mahkeme aşağıdakilerden hangisidir?**',
 ['Asliye ceza mahkemesi'],
 ['Sulh hukuk mahkemesi', 'Asliye hukuk mahkemesi', 'Bölge adliye mahkemesi ceza dairesi', 'Yargıtay ceza dairesi'],
 '5235 sayılı Kanun m. 11 uyarınca sulh ceza hâkimliği ve ağır ceza mahkemelerinin görevleri dışında kalan dava ve işlere asliye ceza mahkemelerince bakılır.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 12', [('5235', '12')],
 'ağırlaştırılmış müebbet hapis, müebbet hapis ve on yıldan fazla hapis cezalarını gerektiren suçlarla ilgili dava ve işlere bakmakla ağır ceza mahkemeleri görevlidir.',
 T + 'ağır ceza mahkemeleri, kanunların ayrıca görevli kıldığı hâller saklı kalmak üzere hangi cezaları gerektiren suçlarla ilgili dava ve işlere bakmakla görevlidir?\n**Bu cezalar aşağıdakilerden hangisidir?**',
 ['Ağırlaştırılmış müebbet hapis, müebbet hapis ve on yıldan fazla hapis cezaları'],
 ['Ağırlaştırılmış müebbet hapis, müebbet hapis ve beş yıldan fazla hapis cezaları', 'Yalnızca ağırlaştırılmış müebbet hapis ve müebbet hapis cezaları', 'Müebbet hapis ve yirmi yıldan fazla hapis cezaları', 'On yıla kadar hapis cezaları'],
 '5235 sayılı Kanun m. 12 uyarınca ağır ceza mahkemeleri, ağırlaştırılmış müebbet hapis, müebbet hapis ve on yıldan fazla hapis cezalarını gerektiren suçlarla ilgili dava ve işlere bakmakla görevlidir.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 14', [('5235', '14')],
 'Mahkemelerin görevlerinin belirlenmesinde ağırlaştırıcı veya hafifletici nedenler gözetilmeksizin kanunda yer alan suçun cezasının üst sınırı göz önünde bulundurulur.',
 T + 'mahkemelerin görevlerinin belirlenmesinde suçun cezası bakımından esas alınan ölçüt aşağıdakilerden hangisidir?',
 ['Ağırlaştırıcı veya hafifletici nedenler gözetilmeksizin kanunda yer alan suçun cezasının üst sınırı'],
 ['Ağırlaştırıcı veya hafifletici nedenler gözetilerek hesaplanan fiilî ceza', 'Kanunda yer alan suçun cezasının alt sınırı', 'Suçun cezasının alt ve üst sınırlarının ortalaması', 'Savcılığın iddianamede talep ettiği ceza miktarı'],
 '5235 sayılı Kanun m. 14 uyarınca mahkemelerin görevlerinin belirlenmesinde ağırlaştırıcı veya hafifletici nedenler gözetilmeksizin kanunda yer alan suçun cezasının üst sınırı göz önünde bulundurulur.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 16', [('5235', '16')],
 'Mahkeme kuruluşu bulunan her il merkezi ve ilçede o il veya ilçenin adı ile anılan bir Cumhuriyet başsavcılığı kurulur. / Gerekli görülen yerlerde Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunun kararıyla bir veya birden fazla Cumhuriyet başsavcıvekili atanır.',
 T + 'Cumhuriyet başsavcıvekili atanması ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Gerekli görülen yerlerde Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunun kararıyla bir veya birden fazla Cumhuriyet başsavcıvekili atanır.'],
 ['Cumhuriyet başsavcıvekili, Cumhuriyet başsavcısının önerisi üzerine valilikçe atanır.', 'Her başsavcılıkta yalnızca bir Cumhuriyet başsavcıvekili atanabilir.', 'Cumhuriyet başsavcıvekili, Yargıtay Cumhuriyet Başsavcılığının kararıyla atanır.', 'Cumhuriyet başsavcıvekili, ağır ceza mahkemesi başkanının önerisiyle atanır.'],
 '5235 sayılı Kanun m. 16 uyarınca gerekli görülen yerlerde Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunun kararıyla bir veya birden fazla Cumhuriyet başsavcıvekili atanır.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 17', [('5235', '17')],
 'Cumhuriyet başsavcılığının görevleri şunlardır: Kamu davasının açılmasına yer olup olmadığına karar vermek üzere soruşturma yapmak veya yaptırmak, / Kanun hükümlerine göre, yargılama faaliyetlerini kamu adına izlemek, bunlara katılmak ve gerektiğinde kanun yollarına başvurmak, / Kesinleşen mahkeme kararlarının yerine getirilmesi ile ilgili işlemleri yapmak ve izlemek, / Kanunlarla verilen diğer görevleri yapmak.',
 T + 'Cumhuriyet başsavcılığının görevleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Hâkimlerin sicil raporlarını düzenlemek ve terfi kararlarını vermek'],
 ['Kamu davasının açılmasına yer olup olmadığına karar vermek üzere soruşturma yapmak veya yaptırmak', 'Yargılama faaliyetlerini kamu adına izlemek, bunlara katılmak ve gerektiğinde kanun yollarına başvurmak', 'Kesinleşen mahkeme kararlarının yerine getirilmesi ile ilgili işlemleri yapmak ve izlemek', 'Kanunlarla verilen diğer görevleri yapmak'],
 '5235 sayılı Kanun m. 17 uyarınca Cumhuriyet başsavcılığı soruşturma yapar veya yaptırır, yargılama faaliyetlerini kamu adına izler ve kanun yollarına başvurur, kesinleşen kararların yerine getirilmesine ilişkin işlemleri yapar ve izler. Hâkimlerin sicil ve terfi işlemleri başsavcılığın görevleri arasında yer almaz.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 19', [('5235', '19')],
 'Aynı yerde görev yapan birden çok Cumhuriyet başsavcıvekili bulunduğunda, Cumhuriyet başsavcısına vekâlet edecek olanı Cumhuriyet başsavcısı belirler.',
 T + 'aynı yerde görev yapan birden çok Cumhuriyet başsavcıvekili bulunduğunda, Cumhuriyet başsavcısının yokluğunda ona vekâlet edecek olanı kim belirler?\n**Bu yetki aşağıdakilerden hangisine aittir?**',
 ['Cumhuriyet başsavcısı'],
 ['Hâkimler ve Savcılar Yüksek Kurulu', 'Adalet Bakanlığı', 'Ağır ceza mahkemesi başkanı', 'Adlî yargı ilk derece mahkemesi adalet komisyonu'],
 '5235 sayılı Kanun m. 19 uyarınca aynı yerde görev yapan birden çok Cumhuriyet başsavcıvekili bulunduğunda, Cumhuriyet başsavcısına vekâlet edecek olanı Cumhuriyet başsavcısı belirler.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 22', [('5235', '22')],
 'Kanunlarda Cumhuriyet savcılığının görev yapacağı belirtilen mahkemelerdeki duruşmalara, Cumhuriyet başsavcısı, görevlendireceği Cumhuriyet başsavcıvekili veya Cumhuriyet savcısı katılır. Gerektiğinde duruşmalara birden çok Cumhuriyet savcısı katılabilir.',
 T + 'Cumhuriyet savcılığının görev yapacağı belirtilen mahkemelerdeki duruşmalara kim katılır?\n**Bu duruşmalara katılacak kişi aşağıdakilerden hangisidir?**',
 ['Cumhuriyet başsavcısı veya görevlendireceği Cumhuriyet başsavcıvekili ya da Cumhuriyet savcısı'],
 ['Yalnızca yazı işleri müdürü', 'Yalnızca Adalet Bakanlığının görevlendirdiği müfettiş', 'Yalnızca Hâkimler ve Savcılar Yüksek Kurulunca görevlendirilen savcı', 'Yalnızca bölge adliye mahkemesi Cumhuriyet başsavcısı'],
 '5235 sayılı Kanun m. 22 uyarınca duruşmalara Cumhuriyet başsavcısı veya görevlendireceği Cumhuriyet başsavcıvekili ya da Cumhuriyet savcısı katılır; gerektiğinde birden çok Cumhuriyet savcısı katılabilir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 26', [('5235', '26')],
 'Bölge adliye mahkemeleri, başkanlık, ceza daireleri başkanlar kurulu, hukuk daireleri başkanlar kurulu, daireler, bölge adliye mahkemesi Cumhuriyet başsavcılığı, bölge adliye mahkemesi adalet komisyonu ve müdürlüklerden oluşur.',
 T + 'bölge adliye mahkemelerinin oluşumunda yer alan birimler arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Genel kurul', 'Hukuk ve ceza daireleri ortak başkanlar kurulu'],
 ['Başkanlık', 'Ceza daireleri başkanlar kurulu', 'Bölge adliye mahkemesi Cumhuriyet başsavcılığı', 'Bölge adliye mahkemesi adalet komisyonu', 'Müdürlükler'],
 '5235 sayılı Kanun m. 26 uyarınca bölge adliye mahkemeleri başkanlık, ceza daireleri başkanlar kurulu, hukuk daireleri başkanlar kurulu, daireler, Cumhuriyet başsavcılığı, adalet komisyonu ve müdürlüklerden oluşur; genel kurul veya ortak başkanlar kurulu bu sayma içinde yer almaz.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 29', [('5235', '29')],
 'Her bölge adliye mahkemesinde en az üç hukuk ve en az iki ceza dairesi bulunur. Gerekli hâllerde dairelerin sayısı, Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunca artırılıp azaltılabilir.',
 T + 'her bölge adliye mahkemesinde en az kaç hukuk ve kaç ceza dairesi bulunur?\n**Bu daire sayıları aşağıdakilerden hangisidir?**',
 ['En az üç hukuk ve en az iki ceza dairesi'],
 ['En az iki hukuk ve en az üç ceza dairesi', 'En az iki hukuk ve en az iki ceza dairesi', 'En az üç hukuk ve en az üç ceza dairesi', 'En az beş hukuk ve en az iki ceza dairesi'],
 '5235 sayılı Kanun m. 29 uyarınca her bölge adliye mahkemesinde en az üç hukuk ve en az iki ceza dairesi bulunur; daire sayısı gerekli hâllerde Adalet Bakanlığının önerisi üzerine Hâkimler ve Savcılar Yüksek Kurulunca artırılıp azaltılabilir.'))

L.append(Q(K, b, 'dip', 'madde', '5235 s.K. m. 35/A', [('5235', '35/A')],
 'İstinaf incelemesi için dosya kendisine gönderilen ilgili hukuk dairesi, bir ay içinde yapacağı ön inceleme sonucunda iş bölümü bakımından kendisini görevli görmez ise gerekçesiyle birlikte dosyayı görevli olduğu kanısına vardığı ilgili hukuk dairesine gönderir. / Gönderme kararı üzerine dosya kendisine gelen hukuk dairesi, iki hafta içinde yapacağı ön inceleme sonucunda görevli olmadığı kanaatine varırsa, varsa geçici hukuki koruma tedbirlerine dair talepler hakkında da karar vermek suretiyle dosyayı hukuk daireleri başkanlar kuruluna gönderir.',
 T + 'bölge adliye mahkemesi hukuk dairelerinde iş bölümü incelemesi ile ilgili;\n**istinaf incelemesi için dosya kendisine gönderilen hukuk dairesi - - - - içinde yapacağı ön inceleme sonucunda iş bölümü bakımından kendisini görevli görmezse dosyayı ilgili hukuk dairesine gönderir; gönderme kararı üzerine dosya kendisine gelen hukuk dairesi - - - - içinde yapacağı ön incelemede görevli olmadığı kanaatine varırsa dosyayı hukuk daireleri başkanlar kuruluna gönderir. Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['bir ay - iki hafta'],
 ['iki hafta - bir ay', 'bir ay - bir ay', 'on beş gün - bir hafta', 'iki ay - bir ay'],
 '5235 sayılı Kanun m. 35/A uyarınca istinaf incelemesi için dosya gönderilen hukuk dairesi bir ay içinde, gönderme kararı üzerine dosya kendisine gelen hukuk dairesi ise iki hafta içinde ön inceleme yapar; kurulun iş bölümüne ilişkin kararı kesindir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 33, m. 36, m. 37', [('5235', '33'), ('5235', '36'), ('5235', '37')],
 'Bölge adliye mahkemesi ceza dairelerinin görevleri şunlardır: Adlî yargı ilk derece ceza mahkemelerince verilen ve kesin olmayan hüküm ve kararlara karşı yapılacak başvuruları inceleyip karara bağlamak, / Yargı çevresi içerisinde bulunan adlî yargı ilk derece ceza mahkemeleri arasındaki yetki ve görev uyuşmazlıklarını çözmek',
 T + 'bölge adliye mahkemesi ceza dairelerinin görevleri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Yargıtay ceza dairelerinin kararlarına karşı yapılan başvuruları incelemek'],
 ['Adlî yargı ilk derece ceza mahkemelerince verilen ve kesin olmayan hüküm ve kararlara karşı yapılacak başvuruları inceleyip karara bağlamak', 'Yargı çevresi içerisinde bulunan adlî yargı ilk derece ceza mahkemeleri arasındaki yetki ve görev uyuşmazlıklarını çözmek', 'Yargı çevresindeki ilk derece ceza mahkemesi hâkimlerinin davayı görmeye hukukî veya fiilî engellerinin çıkması hâlinde davanın başka bir ceza mahkemesine nakli hakkında karar vermek', 'Kanunlarla verilen diğer görevleri yapmak'],
 '5235 sayılı Kanun m. 37 uyarınca bölge adliye mahkemesi ceza daireleri ilk derece ceza mahkemelerinin kesin olmayan hüküm ve kararlarına karşı başvuruları inceler, yargı çevresindeki ceza mahkemeleri arasındaki yetki ve görev uyuşmazlıklarını çözer ve gerektiğinde davanın nakli hakkında karar verir. Yargıtay kararlarına karşı başvuru incelemek bu görevler arasında yer almaz.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 44', [('5235', '44')],
 'Cumhuriyet savcıları ise hâkimlik ve savcılık mesleğinde fiilen en az sekiz yıl görev yapmış ve üstün başarısı ile bölge adliye mahkemesinde yararlı olacağı anlaşılmış bulunan adli yargı hâkim ve savcıları arasından Hâkimler ve Savcılar Yüksek Kurulunca atanır.',
 T + 'bölge adliye mahkemesi Cumhuriyet savcılarının atanabilmesi için hâkimlik ve savcılık mesleğinde fiilen en az kaç yıl görev yapmış olmaları ve üstün başarısı ile bölge adliye mahkemesinde yararlı olacağının anlaşılmış bulunması gerekir?\n**Bu süre aşağıdakilerden hangisidir?**',
 ['En az sekiz yıl'],
 ['En az beş yıl', 'En az on yıl', 'En az on beş yıl', 'En az üç yıl'],
 '5235 sayılı Kanun m. 44 uyarınca bölge adliye mahkemesi Cumhuriyet savcıları, hâkimlik ve savcılık mesleğinde fiilen en az sekiz yıl görev yapmış ve üstün başarısı ile bölge adliye mahkemesinde yararlı olacağı anlaşılmış adlî yargı hâkim ve savcıları arasından Hâkimler ve Savcılar Yüksek Kurulunca atanır.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 46', [('5235', '46')],
 'Her daire, bir başkan ve iki üyenin katılmasıyla toplanır. Görüşmeler gizli yapılır, kararlar çoğunlukla verilir.',
 T + 'bölge adliye mahkemesi daireleri hangi üye sayısıyla toplanır ve görüşmeler nasıl yapılır?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Bir başkan ve iki üyenin katılmasıyla toplanır; görüşmeler gizli yapılır, kararlar çoğunlukla verilir.'],
 ['Bir başkan ve dört üyenin katılmasıyla toplanır; görüşmeler açık yapılır.', 'Yalnızca başkan ve bir üyenin katılmasıyla toplanır; kararlar oybirliğiyle verilir.', 'Bir başkan ve iki üyenin katılmasıyla toplanır; görüşmeler açık yapılır.', 'En az beş üyenin katılmasıyla toplanır; kararlar oybirliğiyle verilir.'],
 '5235 sayılı Kanun m. 46 uyarınca her daire bir başkan ve iki üyenin katılmasıyla toplanır, görüşmeler gizli yapılır ve kararlar çoğunlukla verilir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 48', [('5235', '48')],
 'Bölge adliye mahkemeleri ve bölge adliye mahkemeleri Cumhuriyet başsavcılıkları ile bölge adliye mahkemeleri adalet komisyonlarının denetimleri, ilgisine göre Hâkimler ve Savcılar Yüksek Kurulu başmüfettişleri veya adalet başmüfettişlerince yapılır.',
 T + 'bölge adliye mahkemeleri, Cumhuriyet başsavcılıkları ve adalet komisyonlarının denetimi kimlerce yapılır?\n**Bu denetimi yapacak olanlar aşağıdakilerden hangisidir?**',
 ['İlgisine göre Hâkimler ve Savcılar Yüksek Kurulu başmüfettişleri veya adalet başmüfettişleri'],
 ['Yalnızca Yargıtay Cumhuriyet Başsavcılığı müfettişleri ile Sayıştay denetçileri', 'Yalnızca ilgili bölge adliye mahkemesi başkanları ile daire başkanları', 'Yalnızca Adalet Bakanlığı Personel Genel Müdürlüğü müfettişleri', 'Yalnızca Danıştay tetkik hâkimleri ile Yargıtay raportörleri'],
 '5235 sayılı Kanun m. 48 uyarınca bölge adliye mahkemeleri, Cumhuriyet başsavcılıkları ve adalet komisyonlarının denetimleri ilgisine göre Hâkimler ve Savcılar Yüksek Kurulu başmüfettişleri veya adalet başmüfettişlerince yapılır.'))

# =================== yargi:komisyon-orgut (5235 kısmı) ===================
b = 'yargi:komisyon-orgut'
L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 23', [('5235', '23')],
 'Ağır ceza mahkemelerinin bulunduğu yargı çevresinde görev yapmak üzere bir adlî yargı ilk derece mahkemesi adalet komisyonu kurulur. Bu komisyonun kuruluş şekli, görev ve yetkileri hakkında 24.2.1983 tarihli ve 2802 sayılı Hâkimler ve Savcılar Kanununun 113 ilâ 115 inci maddeleri uygulanır.',
 T + 'adlî yargı ilk derece mahkemesi adalet komisyonunun kurulması ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Ağır ceza mahkemelerinin bulunduğu yargı çevresinde görev yapmak üzere bir adalet komisyonu kurulur; kuruluşu, görev ve yetkileri hakkında 2802 sayılı Kanunun ilgili hükümleri uygulanır.'],
 ['Her asliye hukuk mahkemesinin yargı çevresinde ayrı bir adalet komisyonu kurulur; kuruluşu 657 sayılı Kanuna tabidir.', 'Adalet komisyonu yalnızca bölge adliye mahkemesinin bulunduğu yerde kurulur ve ilk derece mahkemelerinde komisyon bulunmaz.', 'Adalet komisyonu, sulh hukuk mahkemelerinin bulunduğu her ilçede kurulur ve 2802 sayılı Kanun hükümleri uygulanmaz.', 'Ağır ceza mahkemelerinin bulunduğu yargı çevresinde bir komisyon kurulur; kuruluşu Adalet Bakanlığı yönetmeliğine tabidir.'],
 '5235 sayılı Kanun m. 23 uyarınca ağır ceza mahkemelerinin bulunduğu yargı çevresinde görev yapmak üzere bir adlî yargı ilk derece mahkemesi adalet komisyonu kurulur; komisyonun kuruluş şekli, görev ve yetkileri hakkında 2802 sayılı Hâkimler ve Savcılar Kanununun 113 ilâ 115 inci maddeleri uygulanır.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 24', [('5235', '24')],
 'Her mahkemede bir yazı işleri müdürlüğü kurulur. Her Cumhuriyet başsavcılığında, yazı işleri müdürlüğü ile Adalet Bakanlığınca gerekli görülen yerlerde ayrıca idarî, malî ve teknik işlerle ilgili müdürlükler kurulur. Her müdürlükte bir müdür ile yeterli sayıda memur bulunur.',
 T + 'adlî yargı ilk derece mahkemeleri ve Cumhuriyet başsavcılıklarında müdürlüklerin kurulması ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Her mahkemede bir yazı işleri müdürlüğü kurulur; her Cumhuriyet başsavcılığında yazı işleri müdürlüğü ile Adalet Bakanlığınca gerekli görülen yerlerde idarî, malî ve teknik işlerle ilgili müdürlükler kurulur.'],
 ['Yalnızca Cumhuriyet başsavcılıklarında yazı işleri müdürlüğü kurulur; mahkemelerde müdürlük kurulmaz ve idarî işler müdürlüğü kurulamaz.', 'Her mahkemede ve her Cumhuriyet başsavcılığında idarî, malî ve teknik işler müdürlüklerinin üçü de zorunlu olarak kurulur.', 'Müdürlükler yalnızca Hâkimler ve Savcılar Yüksek Kurulunun kararıyla ve ilgili adalet komisyonunun önerisiyle kurulur.', 'Her mahkemede bir yazı işleri müdürlüğü kurulur; her müdürlükte iki müdür ile yeterli sayıda memur bulunur.'],
 '5235 sayılı Kanun m. 24 uyarınca her mahkemede bir yazı işleri müdürlüğü, her Cumhuriyet başsavcılığında ise yazı işleri müdürlüğü ile Adalet Bakanlığınca gerekli görülen yerlerde ayrıca idarî, malî ve teknik işlerle ilgili müdürlükler kurulur.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 31', [('5235', '31')],
 'Komisyon, bölge adliye mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen bir asıl üye ile bölge adliye mahkemesi Cumhuriyet başsavcısından oluşur. Hâkimler ve Savcılar Yüksek Kurulu ayrıca daire başkan veya üyeleri arasından bir yedek üye belirler.',
 T + 'bölge adliye mahkemesi adalet komisyonunun oluşumu ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Komisyon, bölge adliye mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen bir asıl üye ile bölge adliye mahkemesi Cumhuriyet başsavcısından oluşur.'],
 ['Komisyon, bölge adliye mahkemesi başkanının başkanlığında, Adalet Bakanlığınca belirlenen iki asıl üyeden oluşur.', 'Komisyon, bölge adliye mahkemesi Cumhuriyet başsavcısının başkanlığında, bütün daire başkanlarından oluşur.', 'Komisyon, bölge adliye mahkemesi başkanı ile iki Cumhuriyet savcısından oluşur.', 'Komisyon, Yargıtay Cumhuriyet başsavcısının başkanlığında, üç daire üyesinden oluşur.'],
 '5235 sayılı Kanun m. 31 uyarınca bölge adliye mahkemesi adalet komisyonu, bölge adliye mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen bir asıl üye ile bölge adliye mahkemesi Cumhuriyet başsavcısından oluşur; ayrıca bir yedek üye belirlenir.'))

L.append(Q(K, b, 'dip', 'madde', '5235 s.K. m. 31', [('5235', '31')],
 'Başkanın yokluğunda en kıdemli daire başkanı, Cumhuriyet başsavcısının yokluğunda Cumhuriyet başsavcıvekili ve asıl üyenin yokluğunda yedek üye komisyona katılır. Komisyon eksiksiz toplanır ve çoğunlukla karar verir.',
 T + 'bölge adliye mahkemesi adalet komisyonunda Cumhuriyet başsavcısının yokluğunda komisyona kim katılır?\n**Bu durumda komisyona katılacak kişi aşağıdakilerden hangisidir?**',
 ['Cumhuriyet başsavcıvekili'],
 ['En kıdemli Cumhuriyet savcısı', 'En kıdemli daire başkanı', 'Yedek üye', 'Yazı işleri müdürü'],
 '5235 sayılı Kanun m. 31 uyarınca başkanın yokluğunda en kıdemli daire başkanı, Cumhuriyet başsavcısının yokluğunda Cumhuriyet başsavcıvekili, asıl üyenin yokluğunda ise yedek üye komisyona katılır.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 32', [('5235', '32')],
 'Bölge adliye mahkemesi başkanlığında, dairelerinde, Cumhuriyet başsavcılığında ve adalet komisyonunda birer yazı işleri müdürlüğü, Cumhuriyet başsavcılığında ayrıca bir idarî işler müdürlüğü ile ihtiyaç duyulan diğer müdürlükler kurulur.',
 T + 'bölge adliye mahkemesi başkanlığında, dairelerinde, Cumhuriyet başsavcılığında ve adalet komisyonunda kurulan müdürlükler ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Birer yazı işleri müdürlüğü kurulur; Cumhuriyet başsavcılığında ayrıca bir idarî işler müdürlüğü ile ihtiyaç duyulan diğer müdürlükler kurulur.'],
 ['Yalnızca bölge adliye mahkemesi başkanlığında yazı işleri müdürlüğü kurulur.', 'Cumhuriyet başsavcılığında yalnızca idarî işler müdürlüğü kurulur, yazı işleri müdürlüğü kurulmaz.', 'Her birimde iki yazı işleri müdürlüğü kurulması zorunludur.', 'İdarî işler müdürlüğü yalnızca adalet komisyonunda kurulur.'],
 '5235 sayılı Kanun m. 32 uyarınca bölge adliye mahkemesi başkanlığında, dairelerinde, Cumhuriyet başsavcılığında ve adalet komisyonunda birer yazı işleri müdürlüğü, Cumhuriyet başsavcılığında ayrıca bir idarî işler müdürlüğü ile ihtiyaç duyulan diğer müdürlükler kurulur.'))

L.append(Q(K, b, 'zor', 'madde', '5235 s.K. m. 42', [('5235', '42')],
 'Bölge adliye mahkemesi adalet komisyonunun görevleri şunlardır: Bölge adliye mahkemelerinin hâkim ve savcıları dışında kalan personeli hakkında, kanunlarla adlî yargı ilk derece mahkemesi adalet komisyonuna verilen tüm görevleri yerine getirmek, Kanunlarla verilen diğer görevleri yapmak.',
 T + 'bölge adliye mahkemesi adalet komisyonunun görevleri ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Bölge adliye mahkemelerinin hâkim ve savcıları dışında kalan personeli hakkında, adlî yargı ilk derece mahkemesi adalet komisyonuna verilen tüm görevleri yerine getirmek'],
 ['Bölge adliye mahkemelerinin hâkim ve savcılarının sicil ve disiplin işlemlerini yürütmek', 'İlk derece mahkemelerinin kararlarına karşı istinaf başvurularını incelemek', 'Yargıtay üyelerinin bölge adliye mahkemesine atanmasına karar vermek', 'Bölge adliye mahkemesi başkanı hakkında disiplin soruşturması yürütmek'],
 '5235 sayılı Kanun m. 42 uyarınca bölge adliye mahkemesi adalet komisyonu, bölge adliye mahkemelerinin hâkim ve savcıları dışında kalan personeli hakkında kanunlarla adlî yargı ilk derece mahkemesi adalet komisyonuna verilen tüm görevleri yerine getirir.'))

L.append(Q(K, b, 'orta', 'madde', '5235 s.K. m. 28', [('5235', '28')],
 'Bölge adliye mahkemesi ceza daireleri başkanlar kurulu ve hukuk daireleri başkanlar kurulu, bölge adliye mahkemesi başkanı ve ilgili dairelerin başkanlarından oluşur. Bölge adliye mahkemesi başkanının bulunmadığı hâllerde kurulun başkanlığını ilgili daire başkanlarından kıdemli olanı yerine getirir.',
 T + 'bölge adliye mahkemesi ceza daireleri başkanlar kurulu ve hukuk daireleri başkanlar kurulunun oluşumu ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Kurullar, bölge adliye mahkemesi başkanı ve ilgili dairelerin başkanlarından oluşur; başkanın bulunmadığı hâllerde başkanlığı ilgili daire başkanlarından kıdemli olanı yerine getirir.'],
 ['Kurullar, yalnızca ilgili dairelerin üyelerinden oluşur; başkanlığı Cumhuriyet başsavcısı yapar.', 'Kurullar, bölge adliye mahkemesi başkanı ile bütün daire üyelerinden oluşur.', 'Kurullar, Cumhuriyet başsavcısı ile iki daire başkanından oluşur; başkanın bulunmadığı hâllerde kurul toplanamaz.', 'Kurullar, hukuk ve ceza dairesi başkanlarından oluşan tek bir ortak kuruldur.'],
 '5235 sayılı Kanun m. 28 uyarınca ceza daireleri başkanlar kurulu ve hukuk daireleri başkanlar kurulu, bölge adliye mahkemesi başkanı ve ilgili dairelerin başkanlarından oluşur; başkanın bulunmadığı hâllerde kurulun başkanlığını ilgili daire başkanlarından kıdemli olanı yerine getirir.'))

L.append(Q(K, b, 'zor', 'capraz-madde', '2576 s.K. m. 3/G ve 5235 s.K. m. 31', [('2576', '3/G'), ('5235', '31')],
 'Komisyon, bölge idare mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen iki asıl üyeden oluşur. / Komisyon, bölge adliye mahkemesi başkanının başkanlığında, Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenen bir asıl üye ile bölge adliye mahkemesi Cumhuriyet başsavcısından oluşur.',
 'Bölge idare mahkemesi adalet komisyonu ile bölge adliye mahkemesi adalet komisyonunun oluşumuna ilişkin;\nI. Bölge idare mahkemesi adalet komisyonu, bölge idare mahkemesi başkanının başkanlığında iki asıl üyeden oluşur.\nII. Bölge adliye mahkemesi adalet komisyonunda Cumhuriyet başsavcısı da yer alır.\nIII. Her iki komisyonun asıl üyeleri Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenir.\nIV. Bölge adliye mahkemesi adalet komisyonunda Hâkimler ve Savcılar Yüksek Kurulunca iki yedek üye belirlenir.\n**yargılarından hangileri doğrudur?**',
 ['I, II ve III'],
 ['I ve II', 'II ve IV', 'I, III ve IV', 'I, II, III ve IV'],
 '2576 sayılı Kanun m. 3/G uyarınca bölge idare mahkemesi adalet komisyonu başkan ve iki asıl üyeden oluşur (I doğru). 5235 sayılı Kanun m. 31 uyarınca bölge adliye mahkemesi adalet komisyonunda başkan, bir asıl üye ve Cumhuriyet başsavcısı yer alır (II doğru); iki komisyonun asıl üyeleri de Hâkimler ve Savcılar Yüksek Kurulunca daire başkanları arasından belirlenir (III doğru). Bölge adliye mahkemesi adalet komisyonunda ise yalnızca bir yedek üye belirlenir (IV yanlış); iki yedek üye bölge idare mahkemesi adalet komisyonuna aittir.',
 kaynakkod=['2576']))

if __name__ == '__main__':
    print(len(L), 'soru')
    for h in HATALAR: print('HATA', h)
    print('toplam', kaydet(L))
