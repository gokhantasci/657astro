import yapi
yapi.TAG = 'b06'
from yapi import *
L = []
K = '5302'
b = 'ortak:5302-il-ozel'
T = '5302 sayılı İl Özel İdaresi Kanunu’na göre, '

def A(*a, **k):
    L.append(Q(K, b, *a, **k))

A('kolay', 'madde', '5302 s.K. m. 3', [('5302', '3')],
 'İl özel idaresinin organları: İl genel meclisini, il encümenini ve valiyi, ifade eder.',
 T + 'il özel idaresinin organları aşağıdakilerden hangisinde doğru sıralanmıştır?',
 ['İl genel meclisi, il encümeni ve vali'],
 ['İl genel meclisi, il encümeni ve genel sekreter', 'İl genel meclisi, denetim komisyonu ve vali', 'İl encümeni, genel sekreter ve vali yardımcısı', 'İl genel meclisi, belediye meclisi ve vali'],
 '5302 sayılı Kanun m. 3/b uyarınca il özel idaresinin organları il genel meclisi, il encümeni ve validir.')

A('orta', 'madde', '5302 s.K. m. 9', [('5302', '9')],
 'İl genel meclisi, il özel idaresinin karar organıdır ve ilgili kanunda gösterilen esas ve usullere göre ildeki seçmenler tarafından seçilmiş üyelerden oluşur.',
 T + 'il özel idaresinin karar organı aşağıdakilerden hangisidir?',
 ['İl genel meclisi'],
 ['İl encümeni', 'Vali', 'Genel sekreter', 'Denetim komisyonu'],
 '5302 sayılı Kanun m. 9 uyarınca il genel meclisi, il özel idaresinin karar organıdır ve ildeki seçmenler tarafından seçilmiş üyelerden oluşur.')

A('orta', 'madde', '5302 s.K. m. 10', [('5302', '10')],
 'Stratejik plân ile yatırım ve çalışma programlarını, il özel idaresi faaliyetlerini ve personelinin performans ölçütlerini görüşmek ve karara bağlamak. / Bütçe ve kesinhesabı kabul etmek / Borçlanmaya karar vermek. / Şartlı bağışları kabul etmek.',
 T + 'il genel meclisinin görev ve yetkileri arasında aşağıdakilerden hangisi __sayılmamıştır__?',
 ['Kanunlarda öngörülen cezaları vermek'],
 ['Bütçe ve kesinhesabı kabul etmek', 'Borçlanmaya karar vermek', 'Şartlı bağışları kabul etmek', 'Stratejik plân ile yatırım ve çalışma programlarını görüşmek ve karara bağlamak'],
 '5302 sayılı Kanun m. 10 uyarınca stratejik plân, bütçe ve kesinhesap, borçlanma ve şartlı bağışlar il genel meclisinin yetkisindedir. Kanunlarda öngörülen cezaları vermek ise m. 26/e uyarınca il encümeninin görevidir.')

A('orta', 'madde', '5302 s.K. m. 11', [('5302', '11')],
 'İl genel meclisi, seçim sonuçlarının ilânını izleyen beşinci gün kendiliğinden toplanır. Bu toplantıda meclise en yaşlı üye başkanlık eder.',
 T + 'il genel meclisi seçim sonuçlarının ilânını izleyen kaçıncı gün kendiliğinden toplanır ve bu toplantıda meclise kim başkanlık eder?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Beşinci gün; en yaşlı üye başkanlık eder.'],
 ['Üçüncü gün; vali başkanlık eder.', 'Yedinci gün; en genç üye başkanlık eder.', 'Beşinci gün; genel sekreter başkanlık eder.', 'Onuncu gün; en kıdemli encümen üyesi başkanlık eder.'],
 '5302 sayılı Kanun m. 11 uyarınca il genel meclisi seçim sonuçlarının ilânını izleyen beşinci gün kendiliğinden toplanır ve bu toplantıda meclise en yaşlı üye başkanlık eder.')

A('zor', 'madde', '5302 s.K. m. 11', [('5302', '11')],
 'Meclis, bu toplantıda, üyeleri arasından ve gizli oyla meclis başkanını, meclis birinci ve ikinci başkan vekillerini, ikisi yedek olmak üzere dört kâtip üyeyi ilk iki yıl için görev yapmak üzere seçer. İlk iki yıldan sonra seçilecek başkanlık divanı, yapılacak ilk mahallî idareler seçimlerine kadar görev yapar. Meclis başkanlık divanı seçimi üç gün içinde tamamlanır.',
 T + 'il genel meclisi ilk toplantısında üyeleri arasından gizli oyla meclis başkanı, birinci ve ikinci başkan vekilleri ile ikisi yedek olmak üzere - - - - kâtip üyeyi ilk - - - - için görev yapmak üzere seçer.\n**Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['dört - iki yıl'],
 ['iki - bir yıl', 'dört - üç yıl', 'altı - iki yıl', 'üç - dört yıl'],
 '5302 sayılı Kanun m. 11 uyarınca meclis başkanlık divanı olarak meclis başkanı, birinci ve ikinci başkan vekilleri ile ikisi yedek olmak üzere dört kâtip üye ilk iki yıl için seçilir; ilk iki yıldan sonra seçilecek divan ilk mahallî idareler seçimlerine kadar görev yapar.')

A('zor', 'madde', '5302 s.K. m. 12', [('5302', '12')],
 'İl genel meclisi, il genel meclisince belirlenecek bir aylık tatil hariç her ayın ilk haftası meclis tarafından önceden belirlenen günde mutat toplantı yerinde toplanır. Bütçe görüşmesine rastlayan toplantı süresi en çok yirmi gün, diğer toplantıların süresi en çok beş gündür.',
 T + 'il genel meclisi toplantı sürelerine ilişkin;\n**bütçe görüşmesine rastlayan toplantı süresi en çok - - - - gün, diğer toplantıların süresi ise en çok - - - - gündür. Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['yirmi - beş'],
 ['on beş - üç', 'otuz - beş', 'yirmi - on', 'kırk - yedi'],
 '5302 sayılı Kanun m. 12 uyarınca il genel meclisi her ayın ilk haftası toplanır; bütçe görüşmesine rastlayan toplantının süresi en çok yirmi gün, diğer toplantıların süresi en çok beş gündür.')

A('orta', 'madde', '5302 s.K. m. 12', [('5302', '12')],
 'İl genel meclisinin toplantıları açıktır. Meclis başkanı veya üyelerden herhangi birinin gerekçeli önerisi üzerine, toplantıya katılanların salt çoğunluğuyla kapalı oturum yapılmasına karar verilebilir.',
 T + 'il genel meclisinin toplantıları ve kapalı oturum yapılması ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Toplantılar açıktır; gerekçeli öneri üzerine toplantıya katılanların salt çoğunluğuyla kapalı oturum yapılmasına karar verilebilir.'],
 ['Toplantılar kapalıdır; vali izniyle açık oturum yapılabilir.', 'Toplantılar açıktır; kapalı oturum yalnızca valinin önerisiyle yapılabilir.', 'Toplantılar açıktır; kapalı oturuma üye tamsayısının üçte iki çoğunluğuyla karar verilebilir.', 'Toplantılar kapalıdır; yalnızca bütçe görüşmeleri açık yapılır.'],
 '5302 sayılı Kanun m. 12 uyarınca il genel meclisinin toplantıları açıktır; meclis başkanı veya üyelerden birinin gerekçeli önerisi üzerine toplantıya katılanların salt çoğunluğuyla kapalı oturum yapılmasına karar verilebilir.')

A('orta', 'madde', '5302 s.K. m. 13', [('5302', '13')],
 'Gündem, meclis başkanı tarafından belirlenir ve üyelere en az üç gün önceden bildirilir. Valinin önerdiği hususlar meclisin ilk toplantısında gündeme alınır.',
 T + 'il genel meclisi gündemi ile ilgili aşağıdakilerden hangisi doğrudur?',
 ['Gündem meclis başkanı tarafından belirlenir ve üyelere en az üç gün önceden bildirilir.'],
 ['Gündem vali tarafından belirlenir ve üyelere en az yedi gün önceden bildirilir.', 'Gündem encümen tarafından belirlenir ve üyelere toplantı günü bildirilir.', 'Gündem meclis başkanı tarafından belirlenir ve üyelere en az on gün önceden bildirilir.', 'Gündem genel sekreter tarafından belirlenir ve üyelere en az bir gün önceden bildirilir.'],
 '5302 sayılı Kanun m. 13 uyarınca gündem meclis başkanı tarafından belirlenir ve üyelere en az üç gün önceden bildirilir; valinin önerdiği hususlar meclisin ilk toplantısında gündeme alınır.')

A('zor', 'madde', '5302 s.K. m. 14', [('5302', '14')],
 'İl genel meclisi, üye tam sayısının salt çoğunluğuyla toplanır ve katılanların salt çoğunluğuyla karar verir. Ancak, karar yeter sayısı, üye tam sayısının dörtte birinden az olamaz. Oylamada eşitlik çıkması durumunda meclis başkanının bulunduğu taraf çoğunluk sayılır.',
 T + 'il genel meclisinin toplantı ve karar yeter sayısı ile ilgili;\nI. Meclis, üye tam sayısının salt çoğunluğuyla toplanır.\nII. Meclis, katılanların salt çoğunluğuyla karar verir.\nIII. Karar yeter sayısı üye tam sayısının dörtte birinden az olamaz.\nIV. Oylamada eşitlik çıkması durumunda vali oy kullanır.\n**yargılarından hangileri doğrudur?**',
 ['I, II ve III'],
 ['I ve II', 'II ve IV', 'I, III ve IV', 'I, II, III ve IV'],
 '5302 sayılı Kanun m. 14 uyarınca meclis üye tam sayısının salt çoğunluğuyla toplanır, katılanların salt çoğunluğuyla karar verir ve karar yeter sayısı üye tam sayısının dörtte birinden az olamaz. Oylamada eşitlik hâlinde meclis başkanının bulunduğu taraf çoğunluk sayılır (IV yanlış).')

A('orta', 'madde', '5302 s.K. m. 17', [('5302', '17')],
 'İl genel meclisi, her yılın ocak ayında yapılacak toplantısında il özel idaresinin bir önceki yıl gelir ve giderleri ile hesap ve işlemlerinin denetimi için kendi üyeleri arasından gizli oyla ve üye sayısı üçten az, beşten çok olmamak üzere bir denetim komisyonu oluşturur.',
 T + 'il genel meclisi, her yılın ocak ayında yapılacak toplantısında denetim komisyonunu kaç üyeden oluşturur?\n**Komisyonun üye sayısı aşağıdakilerden hangisidir?**',
 ['Üçten az, beşten çok olmamak üzere'],
 ['İkiden az, dörtten çok olmamak üzere', 'Beşten az, yediden çok olmamak üzere', 'Tam olarak yedi', 'Dörtten az, onbirden çok olmamak üzere'],
 '5302 sayılı Kanun m. 17 uyarınca il genel meclisi her yılın ocak ayında kendi üyeleri arasından gizli oyla ve üye sayısı üçten az, beşten çok olmamak üzere bir denetim komisyonu oluşturur.')

A('zor', 'madde', '5302 s.K. m. 21', [('5302', '21')],
 'Özürsüz veya izinsiz olarak arka arkaya üç birleşim günü veya bir yıl içinde yapılan toplantıların yarısına katılmayan üyenin üyeliğinin düşmesine, savunması alındıktan sonra üye tam sayısının salt çoğunluğuyla karar verilir.',
 T + 'özürsüz veya izinsiz olarak arka arkaya üç birleşim günü ya da bir yıl içinde yapılan toplantıların yarısına katılmayan il genel meclisi üyesinin üyeliğinin düşmesine kim, hangi çoğunlukla karar verir?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['İl genel meclisi, savunması alındıktan sonra üye tam sayısının salt çoğunluğuyla karar verir.'],
 ['Vali, savunması alındıktan sonra kendiliğinden karar verir.', 'İl encümeni, üye tam sayısının üçte iki çoğunluğuyla karar verir.', 'Danıştay, İçişleri Bakanlığının bildirisi üzerine karar verir.', 'İl genel meclisi, savunma almaksızın katılanların salt çoğunluğuyla karar verir.'],
 '5302 sayılı Kanun m. 21 uyarınca özürsüz veya izinsiz arka arkaya üç birleşim günü ya da bir yıl içindeki toplantıların yarısına katılmayan üyenin üyeliğinin düşmesine, savunması alındıktan sonra üye tam sayısının salt çoğunluğuyla karar verilir. Seçilme yeterliliğinin kaybında ise valinin bildirmesi üzerine Danıştay karar verir.')

A('zor', 'madde', '5302 s.K. m. 22', [('5302', '22')],
 'Kendisine kanunla verilen görevleri süresi içinde yapmayı ihmal eder ve bu durum il özel idaresine ait işleri aksatırsa, İl özel idaresine verilen görevlerle ilgisi olmayan siyasî konularda karar alırsa, İçişleri Bakanlığının bildirisi üzerine Danıştayın kararı ile feshedilir.',
 T + 'il genel meclisinin görevleriyle ilgisi olmayan siyasî konularda karar alması hâlinde meclisin feshi nasıl gerçekleşir?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['İçişleri Bakanlığının bildirisi üzerine Danıştayın kararıyla feshedilir.'],
 ['Valinin bildirisi üzerine İçişleri Bakanlığının kararıyla feshedilir.', 'Cumhurbaşkanı kararıyla doğrudan feshedilir.', 'İl encümeninin kararıyla feshedilir.', 'Yargıtay Cumhuriyet Başsavcılığının bildirisi üzerine Yargıtayın kararıyla feshedilir.'],
 '5302 sayılı Kanun m. 22 uyarınca il genel meclisi, görevlerini ihmal ederse veya görevleriyle ilgisi olmayan siyasî konularda karar alırsa İçişleri Bakanlığının bildirisi üzerine Danıştayın kararı ile feshedilir.')

A('orta', 'madde', '5302 s.K. m. 25', [('5302', '25')],
 'İl encümeni valinin başkanlığında, genel sekreter ile il genel meclisinin her yıl kendi üyeleri arasından seçeceği üç üye ve valinin her yıl birim amirleri arasından seçeceği iki üyeden oluşur. Valinin katılamadığı encümen toplantısına genel sekreter başkanlık eder.',
 T + 'il encümeni nasıl oluşur?\n**Aşağıdakilerden hangisi doğrudur?**',
 ['Valinin başkanlığında, genel sekreter ile meclisin seçeceği üç üye ve valinin birim amirleri arasından seçeceği iki üyeden oluşur.'],
 ['Valinin başkanlığında, genel sekreter ile meclisin seçeceği iki üye ve valinin birim amirleri arasından seçeceği üç üyeden oluşur.', 'Meclis başkanının başkanlığında, genel sekreter ile meclisin seçeceği beş üyeden oluşur.', 'Valinin başkanlığında, yalnızca birim amirleri arasından seçilen beş üyeden oluşur.', 'Genel sekreterin başkanlığında, meclis başkanı ile valinin seçeceği üç üyeden oluşur.'],
 '5302 sayılı Kanun m. 25 uyarınca il encümeni valinin başkanlığında, genel sekreter, il genel meclisinin her yıl kendi üyeleri arasından seçeceği üç üye ve valinin her yıl birim amirleri arasından seçeceği iki üyeden oluşur; valinin katılamadığı toplantıya genel sekreter başkanlık eder.')

A('orta', 'madde', '5302 s.K. m. 27', [('5302', '27')],
 'Encümen, haftada en az bir defa olmak üzere önceden belirlenen gün ve saatte toplanır. / Encümen üye tam sayısının salt çoğunluğuyla toplanır ve katılanların salt çoğunluğuyla karar verir. Oyların eşitliği durumunda başkanın bulunduğu taraf çoğunluk sayılır. Çekimser oy kullanılamaz.',
 T + 'il encümeninin toplanma ve karar usulü ile ilgili aşağıdakilerden hangisi __yanlıştır__?',
 ['Encümende çekimser oy kullanılabilir.'],
 ['Encümen, haftada en az bir defa önceden belirlenen gün ve saatte toplanır.', 'Encümen, üye tam sayısının salt çoğunluğuyla toplanır.', 'Encümen, katılanların salt çoğunluğuyla karar verir.', 'Oyların eşitliği durumunda başkanın bulunduğu taraf çoğunluk sayılır.'],
 '5302 sayılı Kanun m. 27 uyarınca encümende çekimser oy kullanılamaz; diğer ifadeler doğrudur.')

A('kolay', 'madde', '5302 s.K. m. 29', [('5302', '29')],
 'Vali, il özel idaresinin başı ve tüzel kişiliğinin temsilcisidir.',
 T + 'il özel idaresinin başı ve tüzel kişiliğinin temsilcisi kimdir?\n**Bu görevli aşağıdakilerden hangisidir?**',
 ['Vali'],
 ['İl genel meclisi başkanı', 'Genel sekreter', 'İl encümeni üyesi', 'Belediye başkanı'],
 '5302 sayılı Kanun m. 29 uyarınca vali, il özel idaresinin başı ve tüzel kişiliğinin temsilcisidir.')

A('orta', 'madde', '5302 s.K. m. 45', [('5302', '45')],
 'Vali tarafından hazırlanan bütçe tasarısı eylül ayı başında il encümenine sunulur. Encümen, bütçeyi inceleyerek görüşüyle birlikte kasım ayının birinci gününden önce il genel meclisine sunar.',
 T + 'vali tarafından hazırlanan bütçe tasarısı - - - - il encümenine sunulur; encümen, bütçeyi inceleyerek görüşüyle birlikte - - - - önce il genel meclisine sunar.\n**Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['eylül ayı başında - kasım ayının birinci gününden'],
 ['ekim ayı başında - aralık ayının birinci gününden', 'ağustos ayı başında - ekim ayının birinci gününden', 'eylül ayı başında - aralık ayının onbeşinden', 'kasım ayı başında - ocak ayının birinci gününden'],
 '5302 sayılı Kanun m. 45 uyarınca vali tarafından hazırlanan bütçe tasarısı eylül ayı başında il encümenine sunulur; encümen görüşüyle birlikte kasım ayının birinci gününden önce il genel meclisine sunar.')

A('zor', 'madde', '5302 s.K. m. 47', [('5302', '47')],
 'Her yıl bütçesinin kesin hesabı, vali tarafından hesap döneminin bitiminden sonra gelen mart ayı içinde encümene sunulur. Kesin hesap il genel meclisinin mayıs ayı toplantısında görüşülerek karara bağlanır.',
 T + 'kesin hesap, vali tarafından hesap döneminin bitiminden sonra gelen - - - - içinde encümene sunulur ve il genel meclisinin - - - - toplantısında görüşülerek karara bağlanır.\n**Boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
 ['mart ayı - mayıs ayı'],
 ['şubat ayı - nisan ayı', 'nisan ayı - haziran ayı', 'mart ayı - temmuz ayı', 'ocak ayı - mart ayı'],
 '5302 sayılı Kanun m. 47 uyarınca kesin hesap vali tarafından hesap döneminin bitiminden sonra gelen mart ayı içinde encümene sunulur ve il genel meclisinin mayıs ayı toplantısında görüşülerek karara bağlanır.')

if __name__ == '__main__':
    print(len(L), 'soru')
    for h in HATALAR: print('HATA', h)
    print('toplam', kaydet(L))
