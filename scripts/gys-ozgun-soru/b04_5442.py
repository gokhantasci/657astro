import yapi
yapi.TAG = 'b04'
from yapi import *
L = []
K = '5442'
b = 'ortak:5442-il-idaresi'
T = '5442 sayılı İl İdaresi Kanunu’na göre, '

def A(*a, **k):
    L.append(Q(K, b, *a, **k))

A('kolay', 'madde', '5442 s.K. m. 1', [('5442', '1')],
 'Türkiye, merkezi idare kuruluşu bakımından coğrafya durumuna, iktisadi şartlara ve kamu hizmetlerinin gereklerine göre illere; iller ilçelere ve ilçeler de bucaklara bölünmüştür.',
 T + 'Türkiye, merkezî idare kuruluşu bakımından coğrafya durumuna, iktisadî şartlara ve kamu hizmetlerinin gereklerine göre - - - - bölünmüştür; bunlar da kendi içinde - - - - ve - - - - bölünmüştür.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['illere - ilçelere - bucaklara'],
 ['bölgelere - illere - ilçelere', 'illere - bucaklara - köylere', 'bölgelere - ilçelere - köylere', 'illere - belediyelere - köylere'],
 '5442 sayılı Kanun m. 1 uyarınca Türkiye, merkezî idare kuruluşu bakımından coğrafya durumuna, iktisadî şartlara ve kamu hizmetlerinin gereklerine göre illere; iller ilçelere ve ilçeler de bucaklara bölünmüştür.')

A('orta', 'madde', '5442 s.K. m. 2', [('5442', '2')],
 'İl ve ilçe kurulması, kaldırılması, merkezlerinin belirtilmesi, adlarının değiştirilmesi, bir ilçenin başka bir il\'e bağlanması kanun ile; Bucak kurulması, kaldırılması, merkezinin belirtilmesi, il ilçe ve bucak sınırlarının ve bucak adlarının değiştirilmesi bir köyün veya kasabanın veya bucağın başka bir il ve ilçeye bağlanması, mühim mevki ve tabii arazi adlarının değiştirilmesi Cumhurbaşkanı onayı ile',
 T + 'il ve ilçe kurulması ile bucak kurulması hangi işlemle yapılır?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['İl ve ilçe kurulması kanun ile, bucak kurulması Cumhurbaşkanı onayı ile yapılır.'],
 ['İl ve ilçe kurulması Cumhurbaşkanı onayı ile, bucak kurulması kanun ile yapılır.', 'İl, ilçe ve bucak kurulmasının üçü de yalnızca İçişleri Bakanlığı kararıyla yapılır.', 'İl ve ilçe kurulması valilik kararıyla, bucak kurulması kaymakamlık kararıyla yapılır.', 'İl, ilçe ve bucak kurulmasının üçü de Cumhurbaşkanı onayı ile yapılır.'],
 '5442 sayılı Kanun m. 2 uyarınca il ve ilçe kurulması, kaldırılması, merkezlerinin belirtilmesi ve adlarının değiştirilmesi kanun ile; bucak kurulması, kaldırılması ve bucak adlarının değiştirilmesi gibi işlemler Cumhurbaşkanı onayı ile yapılır.')

A('orta', 'madde', '5442 s.K. m. 3', [('5442', '3')],
 'İllerin idaresi yetki genişliği esasına dayanır. İllerde genel idare teşkilatı il, ilçe ve bucak bölümlerine uygun olarak düzenlenir.',
 T + 'illerin idaresi hangi esasa dayanır?\n**Bu esas aşağıdakilerden hangisidir?**',
 ['Yetki genişliği'],
 ['Yerinden yönetim', 'Hiyerarşik yetki toplulaşması', 'Görev bölümü', 'Vesayet'],
 '5442 sayılı Kanun m. 3 uyarınca illerin idaresi yetki genişliği esasına dayanır; illerde genel idare teşkilatı il, ilçe ve bucak bölümlerine uygun olarak düzenlenir.')

A('orta', 'madde', '5442 s.K. m. 4', [('5442', '4')],
 'İl genel idaresinin başı ve mercii validir. Bakanlıkların kuruluş mevzuatına göre illerde lüzumu kadar teşkilat bulunur. Bu teşkilatın her birinin başında bulunanlar il idare şube başkanlarıdır. / Bu teşkilat valinin emri altındadır.',
 T + 'il genel idaresinin başı ve mercii kimdir ve bakanlıkların illerdeki teşkilatının başında bulunanlara ne ad verilir?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['İl genel idaresinin başı ve mercii validir; teşkilatın başında bulunanlar il idare şube başkanlarıdır.'],
 ['İl genel idaresinin başı ve mercii il özel idaresi genel sekreteridir; teşkilatın başında bulunanlar il müdürleridir.', 'İl genel idaresinin başı ve mercii belediye başkanıdır; teşkilatın başında bulunanlar daire başkanlarıdır.', 'İl genel idaresinin başı ve mercii İçişleri Bakanıdır; teşkilatın başında bulunanlar vali muavinleridir.', 'İl genel idaresinin başı ve mercii il genel meclisi başkanıdır; teşkilatın başında bulunanlar encümen üyeleridir.'],
 '5442 sayılı Kanun m. 4 uyarınca il genel idaresinin başı ve mercii validir; bakanlıkların illerdeki teşkilatının başında bulunanlar il idare şube başkanlarıdır ve bu teşkilat valinin emri altındadır.')

A('orta', 'madde', '5442 s.K. m. 5', [('5442', '5')],
 'İllerde, valilerin tayin ve tesbit ettiği işlerde yardımcılığını ve valinin bulunmadığı zamanlarda vekilliğini yapmak üzere vali muavinleri bulunur. Valiliğin yazı işlerinin düzenlenmesinden de vali muavini sorumludur.',
 T + 'illerde valinin bulunmadığı zamanlarda vekilliğini kim yapar ve valiliğin yazı işlerinin düzenlenmesinden kim sorumludur?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Valinin bulunmadığı zamanlarda vekilliği vali muavini yapar; valiliğin yazı işlerinin düzenlenmesinden de vali muavini sorumludur.'],
 ['Valinin bulunmadığı zamanlarda vekilliği il özel idaresi genel sekreteri yapar; yazı işlerinden il defterdarı sorumludur.', 'Valinin bulunmadığı zamanlarda vekilliği merkez ilçe kaymakamı yapar; yazı işlerinden il emniyet müdürü sorumludur.', 'Valinin bulunmadığı zamanlarda vekilliği en kıdemli il idare şube başkanı yapar; yazı işlerinden il genel meclisi başkanı sorumludur.', 'Valinin bulunmadığı zamanlarda vekilliği belediye başkanı yapar; yazı işlerinden encümen sorumludur.'],
 '5442 sayılı Kanun m. 5 uyarınca illerde valilerin tayin ve tespit ettiği işlerde yardımcılığını ve valinin bulunmadığı zamanlarda vekilliğini yapmak üzere vali muavinleri bulunur; valiliğin yazı işlerinin düzenlenmesinden de vali muavini sorumludur.')

A('orta', 'madde', '5442 s.K. m. 9', [('5442', '9')],
 'Vali, ilde Cumhurbaşkanının temsilcisi ve idari yürütme vasıtasıdır. Bu sıfatla : A) Valiler, ilin genel idaresinden Cumhurbaşkanına karşı sorumludur.',
 T + 'vali ilde kimin temsilcisi ve idarî yürütme vasıtasıdır ve ilin genel idaresinden kime karşı sorumludur?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['İlde Cumhurbaşkanının temsilcisi ve idarî yürütme vasıtasıdır; ilin genel idaresinden Cumhurbaşkanına karşı sorumludur.'],
 ['İlde İçişleri Bakanının temsilcisi ve yargı yürütme vasıtasıdır; ilin genel idaresinden Bakanlar Kuruluna karşı sorumludur.', 'İlde Türkiye Büyük Millet Meclisinin temsilcisi ve idarî yürütme vasıtasıdır; ilin genel idaresinden Meclis Başkanlığına karşı sorumludur.', 'İlde il genel meclisinin temsilcisi ve idarî yürütme vasıtasıdır; ilin genel idaresinden il genel meclisine karşı sorumludur.', 'İlde Adalet Bakanının temsilcisi ve adlî yürütme vasıtasıdır; ilin genel idaresinden Hâkimler ve Savcılar Kuruluna karşı sorumludur.'],
 '5442 sayılı Kanun m. 9 uyarınca vali ilde Cumhurbaşkanının temsilcisi ve idarî yürütme vasıtasıdır; valiler ilin genel idaresinden Cumhurbaşkanına karşı sorumludur.')

A('orta', 'madde', '5442 s.K. m. 11', [('5442', '11')],
 'Vali, il sınırları içinde bulunan genel ve özel bütün kolluk kuvvet ve teşkilatının amiridir. Suç işlenmesini önlemek, kamu düzen ve güvenini korumak için gereken tedbirleri alır.',
 T + 'vali il sınırları içinde hangi kuvvet ve teşkilatın amiridir?\n**Bu kuvvet ve teşkilat aşağıdakilerden hangisidir?**',
 ['Genel ve özel bütün kolluk kuvvet ve teşkilatı'],
 ['Yalnızca genel kolluk kuvvetleri', 'Yalnızca belediye zabıtası ve özel güvenlik görevlileri', 'Askerî birlikler ve askerî fabrika ve müesseseler', 'Ceza ve tevkifevlerinin infaz koruma teşkilatı'],
 '5442 sayılı Kanun m. 11/A uyarınca vali, il sınırları içinde bulunan genel ve özel bütün kolluk kuvvet ve teşkilatının amiridir. Askerî birlikler ise m. 4 uyarınca valinin emri altındaki teşkilat dışında tutulmuştur.')

A('zor', 'madde', '5442 s.K. m. 13', [('5442', '13')],
 'Vali / Bakanlıklar ve tüzelkişiliği haiz genel müdürlüklerin il teşkilatında çalışan bütün memur ve müstahdemlerinin en büyük amiridir. / Memurin Kanunundaki usulüne göre savunmasını aldıktan sonra uyarma, kınama ve beş günlüğe kadar aylıktan kesme cezaları vererek uygular. / Valilerce re\'sen verilen cezalar, kesindir.',
 T + 'valinin, Bakanlıklar ve tüzelkişiliği haiz genel müdürlüklerin il teşkilatında çalışan memurlar hakkında savunmalarını aldıktan sonra kendisi verebileceği disiplin cezalarından biri aşağıdakilerden hangisidir?',
 ['Uyarma', 'Kınama', 'Beş günlüğe kadar aylıktan kesme'],
 ['Kademe ilerlemesinin durdurulması', 'Devlet memurluğundan çıkarma', 'On günlük aylıktan kesme', 'Kademe ilerlemesinin durdurulması ve aylıktan kesme'],
 '5442 sayılı Kanun m. 13 uyarınca vali, memurların savunmasını aldıktan sonra uyarma, kınama ve beş günlüğe kadar aylıktan kesme cezalarını verebilir; daha ağır disiplin cezaları için özel kanunu hükümlerine göre teklif ve talepte bulunur. Valilerce resen verilen cezalar kesindir.')

A('zor', 'madde', '5442 s.K. m. 16', [('5442', '16')],
 'Valiler, denetlemeleri sırasında iş başında kalmalarında mahzur gördükleri bütün memur ve müstahdemlere sorumluluğu altında işten elçektirilebilirler ve hizmetin aksamaması için gereken tedbirleri aldırırlar. Bu takdirde işi gerekçesiyle ait olduğu makama derhal bildirirler.',
 T + 'valilerin denetlemeleri sırasında iş başında kalmalarında sakınca gördükleri memur ve müstahdemleri işten el çektirmeleri hâlinde yapmaları gereken işlem aşağıdakilerden hangisidir?',
 ['İşi gerekçesiyle ait olduğu makama derhal bildirmek'],
 ['İşi gerekçesiyle birlikte on beş gün içinde Cumhurbaşkanlığına bildirmek', 'İşi gerekçesiyle birlikte Danıştaya bildirerek onay almak', 'İşi bir ay içinde il disiplin kuruluna bildirmek', 'İşi yalnızca ilgili memurun amirine sözlü olarak iletmek'],
 '5442 sayılı Kanun m. 16 uyarınca valiler, denetlemeleri sırasında iş başında kalmalarında sakınca gördükleri memur ve müstahdemleri sorumluluğu altında işten el çektirebilir, hizmetin aksamaması için gereken tedbirleri aldırır ve işi gerekçesiyle ait olduğu makama derhal bildirir.')

A('zor', 'madde', '5442 s.K. m. 18', [('5442', '18')],
 'Valiler, vali muavini ile kaymakamların, il idare şube başkanlarının ve il ve bölge muhakemat müdürlerinin, genel ve özel kolluk amirlerinin birinci derecede, diğer memurların ikinci derecede sicil amiridirler.',
 T + 'valiler hangi görevlilerin birinci derecede sicil amiridir?\n**Aşağıdakilerden hangisi valinin birinci derecede sicil amiri olduğu görevlilerden biridir?**',
 ['Kaymakamlar'],
 ['İl müdürlüklerinde görevli şef ve memurlar', 'Okul öğretmenleri', 'Kaymakamlıkta görevli yazı işleri memurları', 'İlçe belediye başkanları'],
 '5442 sayılı Kanun m. 18 uyarınca valiler, vali muavini ile kaymakamların, il idare şube başkanlarının, il ve bölge muhakemat müdürlerinin ve genel ve özel kolluk amirlerinin birinci derecede, diğer memurların ise ikinci derecede sicil amiridir.')

A('orta', 'madde', '5442 s.K. m. 21', [('5442', '21')],
 'İl idare şube başkanları kendi şubelerine taallük eden işlerin yürütülmesinden ve şubeleri memur ve müstahdemlerinin kanun, Cumhurbaşkanlığı kararnamesi ve diğer mevzuatta belirtilen ödev ve görevlerinin sürat ve intizamla yapılmasından valiye karşı sorumludurlar.',
 T + 'il idare şube başkanları kendi şubelerine ait işlerin yürütülmesinden kime karşı sorumludur?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Valiye karşı'],
 ['Yalnızca bağlı oldukları bakana karşı', 'İl genel meclisine karşı', 'Yalnızca kaymakama karşı', 'Cumhuriyet başsavcısına karşı'],
 '5442 sayılı Kanun m. 21 uyarınca il idare şube başkanları kendi şubelerine ait işlerin yürütülmesinden ve şube personelinin görevlerinin sürat ve intizamla yapılmasından valiye karşı sorumludur.')

A('dip', 'madde', '5442 s.K. m. 23', [('5442', '23')],
 'İl idare şube başkanları ve kaymakamlar vali tarafından re\'sen verilen emirlerin kanun, Cumhurbaşkanlığı kararnamesi ve diğer mevzuat ile Cumhurbaşkanınca alınmış bulunan karar ve tedbirlere uygun olmadığı içtihadında bulundukları takdirde keyfiyeti valiye yazarlar. Vali, emrin mevzuata uygun bulunduğunda israr ederse yazılı olarak emir verir ve aynı zamanda işi ilgili mercie yazar. Cevap gelinceye kadar valinin verdiği emir kendi sorumluluğu altında uygulanır.',
 T + 'bir il idare şube başkanı, valinin resen verdiği emrin mevzuata uygun olmadığı kanaatindedir ve durumu valiye yazmıştır. Vali emrin mevzuata uygun olduğunda ısrar etmektedir.\n**Bu durumda yapılacak işlem aşağıdakilerden hangisidir?**',
 ['Vali yazılı emir verir ve işi ilgili mercie yazar; cevap gelinceye kadar emir valinin sorumluluğu altında uygulanır.'],
 ['Vali ısrar edemez; emir derhal geri alınır ve işlem ilgili şube başkanının görüşüne göre yürütülür.', 'Vali yazılı emir verir; ancak emir cevap gelinceye kadar şube başkanının sorumluluğu altında uygulanır.', 'Vali sözlü emir verir ve emrin uygulanması şube başkanının takdirine bırakılır.', 'Vali yazılı emir verir; işi ilgili mercie yazmaz ve emir hemen uygulanır.'],
 '5442 sayılı Kanun m. 23 uyarınca vali emrin mevzuata uygun olduğunda ısrar ederse yazılı olarak emir verir ve aynı zamanda işi ilgili mercie yazar; cevap gelinceye kadar valinin verdiği emir kendi sorumluluğu altında uygulanır.')

A('zor', 'madde', '5442 s.K. m. 24', [('5442', '24')],
 'Vali, yılda dört defadan az olmamak üzere lüzum gördüğü zamanlarda idarede birliğin sağlanması, işlerin gözden geçirilerek düzenleştirilmesi, teşkilatın ahenkli çalışması için gereken tedbirlerin alınmasını görüşmek ve kararlaştırmak amaciyle idare şube başkanlarını heyet halinde toplar. Bu toplantıda alınan kararların yürütülmesi bütün idare şubeleri için mecburidir.',
 T + 'vali, idarede birliğin sağlanması ve teşkilatın ahenkli çalışması için gereken tedbirleri görüşmek ve kararlaştırmak amacıyla il idare şube başkanlarını yılda - - - - toplar.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
 ['dört defadan az olmamak üzere heyet hâlinde'],
 ['iki defadan az olmamak üzere heyet hâlinde', 'yılda bir defa ve yalnızca Cumhurbaşkanlığının izniyle', 'altı defadan fazla olmamak üzere heyet hâlinde', 'yalnızca olağanüstü hâllerde heyet hâlinde'],
 '5442 sayılı Kanun m. 24 uyarınca vali, yılda dört defadan az olmamak üzere lüzum gördüğü zamanlarda idare şube başkanlarını heyet hâlinde toplar; bu toplantıda alınan kararların yürütülmesi bütün idare şubeleri için mecburidir.')

A('zor', 'madde', '5442 s.K. m. 25', [('5442', '25')],
 'Valiler, ilin yönetim, ekonomi, sağlık ve sosyal yardım, kültür ve bayındırlık işleriyle ilgili hizmetlerin ahenkli olarak yürütülmesi için alınması gereken en uygun tedbirler görüşülmek üzere kaymakamları yılda bir defa toplantıya çağırır.',
 T + 'valiler, ilin yönetim, ekonomi, sağlık ve sosyal yardım, kültür ve bayındırlık işleriyle ilgili hizmetlerin ahenkli yürütülmesi için alınacak tedbirleri görüşmek üzere kaymakamları kaç defa toplantıya çağırır?\n**Bu toplantı sayısı aşağıdakilerden hangisidir?**',
 ['Yılda bir defa'],
 ['Yılda iki defa', 'Yılda dört defa', 'Üç ayda bir', 'Her ay'],
 '5442 sayılı Kanun m. 25 uyarınca valiler, ilin hizmetlerinin ahenkli yürütülmesi için alınması gereken tedbirleri görüşmek üzere kaymakamları yılda bir defa toplantıya çağırır. İl idare şube başkanlarını heyet hâlinde toplama sayısı ise m. 24’te yılda dört defadan az olmamak üzere düzenlenmiştir.')

A('orta', 'madde', '5442 s.K. m. 26', [('5442', '26')],
 'Valiler, her yıl münasip gördükleri zamanlarda ilin bütün ilçe ve bucaklarını ve sırasiyle programa alınan köylerini ve il içindeki teşkilatı teftiş ederler. / İlin idari, mali, ekonomik, kültürel, sağlık ve sosyal durumu ve Cumhurbaşkanınca alınmış bulunan karar ve tedbirlerin sonuçları ve bunların halk üzerindeki etkileri hakkında yıl sonunda veya lüzum gördükleri sair zamanlarda Cumhurbaşkanlığına ve ilgili Bakanlıklara rapor verirler.',
 T + 'valiler ilin idarî, malî, ekonomik, kültürel, sağlık ve sosyal durumu hakkında yıl sonunda veya lüzum gördükleri zamanlarda hangi makamlara rapor verir?\n**Bu makamlar aşağıdakilerden hangisidir?**',
 ['Cumhurbaşkanlığına ve ilgili Bakanlıklara'],
 ['Yalnızca il genel meclisine', 'Türkiye Büyük Millet Meclisi Başkanlığına ve Sayıştaya', 'Yalnızca Danıştay Başkanlığına', 'İl özel idaresi encümenine ve belediye başkanlarına'],
 '5442 sayılı Kanun m. 26 uyarınca valiler, ilin idarî, malî, ekonomik, kültürel, sağlık ve sosyal durumu ile alınmış karar ve tedbirlerin sonuçları hakkında yıl sonunda veya lüzum gördükleri zamanlarda Cumhurbaşkanlığına ve ilgili Bakanlıklara rapor verir.')

A('kolay', 'madde', '5442 s.K. m. 27', [('5442', '27')],
 'İlçe genel idaresinin başı ve mercii kaymakamdır. Kaymakam, ilçede Cumhurbaşkanının idari yürütme vasıtasıdır İlçenin genel idaresinden kaymakam sorumludur.',
 T + 'ilçe genel idaresinin başı ve mercii kimdir?\n**Bu görevli aşağıdakilerden hangisidir?**',
 ['Kaymakam'],
 ['Vali muavini', 'İlçe belediye başkanı', 'İlçe emniyet müdürü', 'İlçe müftüsü'],
 '5442 sayılı Kanun m. 27 uyarınca ilçe genel idaresinin başı ve mercii kaymakamdır; kaymakam ilçede Cumhurbaşkanının idarî yürütme vasıtasıdır ve ilçenin genel idaresinden sorumludur.')

if __name__ == '__main__':
    print(len(L), 'soru')
    for h in HATALAR: print('HATA', h)
    print('toplam', kaydet(L))
