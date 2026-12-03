import yapi
yapi.TAG = 'b17'
from yapi import *
L = []
B = 'uyap:ortak'
CMK = '5271 sayılı Ceza Muhakemesi Kanunu’na göre, '
HMK = '6100 sayılı Hukuk Muhakemeleri Kanunu’na göre, '
ADL = 'Adli Yargı Adalet Komisyonları Yazı İşleri Yönetmeliği’ne göre, '
IDR = 'İdari Yargı Adalet Komisyonları Yazı İşleri Yönetmeliği’ne göre, '
def S(kod, on, etiket, seviye, madde, alinti, soru, dogru, yanlis, acik):
    L.append(Q(kod, B, seviye, 'madde', etiket + ' m. ' + madde, [(kod, madde)], alinti, on + soru, dogru, yanlis, etiket + ' m. ' + madde + ' uyarınca ' + acik))

# HMK 445
S('6100',HMK,'HMK','kolay','445','Elektronik ortamda yapılan işlemlerde süre gün sonunda biter',
  'elektronik ortamda yapılan işlemlerde süre ne zaman biter?', ['Gün sonunda'],
  ['Mesai saati sonunda','Ertesi günün mesai başlangıcında','Saat 17.00’de','Takip eden iş gününün sonunda'],
  'elektronik ortamda yapılan işlemlerde süre gün sonunda biter.')
S('6100',HMK,'HMK','orta','445','Güvenli elektronik imza ile oluşturulan tutanak ve belgeler ayrıca fizikî olarak gönderilmez, belge örneği aranmaz',
  'güvenli elektronik imza ile oluşturulan tutanak ve belgeler hakkında aşağıdakilerden hangisi doğrudur?', ['Ayrıca fiziki olarak gönderilmez, belge örneği aranmaz'],
  ['Ayrıca fiziki olarak da gönderilmesi zorunludur','Noter onaylı örneği aranır','Yalnızca mahkeme başkanının izniyle gönderilir','Altı ay içinde aslının ibrazı istenir'],
  'güvenli elektronik imzayla oluşturulan tutanak ve belgeler ayrıca fiziki olarak gönderilmez ve belge örneği aranmaz.')
S('6100',HMK,'HMK','orta','445','Elektronik ortamdan fizikî örnek çıkartılması gereken hâllerde tutanak veya belgenin aslının aynı olduğu belirtilerek hâkim veya görevlendirdiği yazı işleri müdürü tarafından imzalanır ve mühürlenir',
  'elektronik ortamdan fiziki örnek çıkarılması gerektiğinde tutanak veya belgenin aslının aynı olduğu belirtilerek kim tarafından imzalanır ve mühürlenir?', ['Hâkim veya görevlendirdiği yazı işleri müdürü'],
  ['Zabıt katibi','Cumhuriyet savcısı','Mübaşir','Adalet komisyonu başkanı'],
  'fiziki örnek, aslının aynı olduğu belirtilerek hâkim veya görevlendirdiği yazı işleri müdürü tarafından imzalanır ve mühürlenir.')
S('6100',HMK,'HMK','orta','445','UYAP’ın kullanılmasına dair usul ve esaslar yönetmelikle düzenlenir',
  'mahkemelerde UYAP’ın kullanılmasına dair usul ve esaslar nasıl düzenlenir?', ['Yönetmelikle'],
  ['Kanunla','Cumhurbaşkanlığı kararnamesiyle','Hâkimler ve Savcılar Kurulu genelgesiyle','Yargıtay kararıyla'],
  'mahkemelerde görülen dava, çekişmesiz yargı, geçici hukuki koruma ve diğer işlemlerde UYAP’ın kullanılmasına dair usul ve esaslar yönetmelikle düzenlenir.')
S('6100',HMK,'HMK','kolay','445','Ulusal Yargı Ağı Bilişim Sistemi (UYAP), adalet hizmetlerinin elektronik ortamda yürütülmesi amacıyla oluşturulan bilişim sistemidir',
  'Ulusal Yargı Ağı Bilişim Sistemi (UYAP) hangi amaçla oluşturulmuştur?', ['Adalet hizmetlerinin elektronik ortamda yürütülmesi'],
  ['Mahkemelerin bütçelerinin hazırlanması','Hâkim ve savcıların atama işlemlerinin yürütülmesi','Avukatların meslek içi eğitimi','Kamu ihalelerinin elektronik yürütülmesi'],
  'UYAP, adalet hizmetlerinin elektronik ortamda yürütülmesi amacıyla oluşturulan bilişim sistemidir.')

# CMK 38/A
S('5271',CMK,'CMK','orta','38/A','Elektronik imzalı belgenin elle atılan imzalı belgeyle çelişmesi halinde UYAP’ta kayıtlı olan güvenli elektronik imzalı belge geçerli kabul edilir',
  'elektronik imzalı belgenin elle atılan imzalı belgeyle çelişmesi hâlinde hangisi geçerli kabul edilir?', ['UYAP’ta kayıtlı olan güvenli elektronik imzalı belge'],
  ['Elle atılan imzalı belge','Daha önce düzenlenen belge','Hâkimin takdir ettiği belge','İki belge de geçersiz sayılır'],
  'çelişme hâlinde UYAP’ta kayıtlı güvenli elektronik imzalı belge geçerli kabul edilir.')
S('5271',CMK,'CMK','orta','38/A','Güvenli elektronik imza ile imzalanan belge ve kararlarda, mühürleme işlemi ile kanunlarda birden fazla nüshanın düzenlenmesini öngören hükümler uygulanmaz',
  'güvenli elektronik imza ile imzalanan belge ve kararlar için aşağıdakilerden hangisi uygulanmaz?', ['Mühürleme işlemi ve birden fazla nüshanın düzenlenmesini öngören hükümler'],
  ['Elektronik ortamda saklama hükümleri','UYAP’a kaydedilmesine ilişkin hükümler','Güvenli elektronik imzaya ilişkin hükümler','Sürelerin gün sonunda bitmesine ilişkin hükümler'],
  'güvenli elektronik imzalı belge ve kararlarda mühürleme ve birden fazla nüsha düzenlenmesini öngören hükümler uygulanmaz.')
S('5271',CMK,'CMK','zor','38/A','Zorunlu nedenlerle fiziki olarak düzenlenmiş belge veya kararlar, yetkili kişilerce taranarak UYAP’a aktarılır',
  'zorunlu nedenlerle fiziki olarak düzenlenmiş belge veya kararlar nasıl işlem görür?', ['Yetkili kişilerce taranarak UYAP’a aktarılır'],
  ['Yalnızca fiziki dosyada saklanır','Yeniden elektronik ortamda düzenlenmeden işleme alınmaz','Noter onayıyla UYAP’a aktarılır','Cumhuriyet başsavcılığı arşivine gönderilir'],
  'zorunlu nedenlerle fiziki olarak düzenlenen belge veya kararlar yetkili kişilerce taranarak UYAP’a aktarılır.')
S('5271',CMK,'CMK','orta','38/A','Yargı birimlerinin ihtiyaç duyduğu nüfus, tapu, adlî sicil kaydı gibi dış bilişim sistemlerinden UYAP vasıtasıyla temin edilen bilgi, belge ve kayıtlar, zorunlu olmadıkça ayrıca fiziki olarak istenilmez',
  'nüfus, tapu ve adli sicil gibi dış bilişim sistemlerinden UYAP vasıtasıyla temin edilen belgeler hakkında ne uygulanır?', ['Zorunlu olmadıkça ayrıca fiziki olarak istenmez'],
  ['Mutlaka fiziki olarak da istenir','Noter onaylı örneği istenir','Cumhuriyet savcısının onayıyla fiziki olarak istenir','Üç gün içinde fiziki örneği tamamlanır'],
  'dış bilişim sistemlerinden UYAP vasıtasıyla temin edilen bilgi, belge ve kayıtlar zorunlu olmadıkça ayrıca fiziki olarak istenmez.')
S('5271',CMK,'CMK','orta','38/A','Ceza muhakemesi işlemlerinin UYAP’ta yapılmasına dair usul ve esaslar, Adalet Bakanlığı tarafından çıkarılacak yönetmelikle düzenlenir',
  'ceza muhakemesi işlemlerinin UYAP’ta yapılmasına dair usul ve esaslar hangi makam tarafından çıkarılacak yönetmelikle düzenlenir?', ['Adalet Bakanlığı'],
  ['Hâkimler ve Savcılar Kurulu','Yargıtay Başkanlığı','İçişleri Bakanlığı','Cumhurbaşkanlığı Dijital Dönüşüm Ofisi'],
  'ceza muhakemesi işlemlerinin UYAP’ta yapılmasına dair usul ve esaslar Adalet Bakanlığı tarafından çıkarılacak yönetmelikle düzenlenir.')

# Adli yargı yazı işleri m.5
S('adli-yazi',ADL,'Adli yazı işleri yön.','zor','5','Elektronik ortamda yapılacak işlemlerin, ertesi güne sarkmaması açısından saat 00:00’a kadar yapılması zorunludur',
  'elektronik ortamda yapılacak işlemlerin ertesi güne sarkmaması için hangi saate kadar yapılması zorunludur?', ['00:00'],
  ['17:00','23:00','12:00','18:00'],
  'elektronik ortamda yapılan işlemlerde süre gün sonunda biter ve ertesi güne sarkmaması için işlemlerin saat 00:00’a kadar yapılması zorunludur.')
S('adli-yazi',ADL,'Adli yazı işleri yön.','orta','5','Fizikî ortamda yapılan işlemlerde süre mesai saati sonunda biter',
  'fiziki ortamda yapılan işlemlerde süre ne zaman biter?', ['Mesai saati sonunda'],
  ['Gün sonunda','Saat 00:00’da','Ertesi günün mesai başlangıcında','İşlemin yapıldığı saatte'],
  'fiziki ortamda yapılan işlemlerde süre mesai saati sonunda biter; elektronik ortamda ise gün sonunda biter.')
S('adli-yazi',ADL,'Adli yazı işleri yön.','orta','5','Gelen evraktan sorumlu personel, UYAP üzerinden birimlere gönderilen ve iş listesine düşen belgeleri derhâl ilgili kişiye ya da doğrudan dosyasına aktarır',
  'gelen evraktan sorumlu personel, UYAP üzerinden gönderilen ve iş listesine düşen belgeleri nasıl işler?', ['Derhâl ilgili kişiye ya da doğrudan dosyasına aktarır'],
  ['Haftalık olarak toplu şekilde dosyalara aktarır','Yalnızca müdürün onayıyla aktarır','Fiziki örneğini çıkararak arşive kaldırır','Gün sonunda hâkime gönderir'],
  'gelen evraktan sorumlu personel, iş listesine düşen belgeleri derhâl ilgili kişiye ya da doğrudan dosyasına aktarır; onay gerektiren evrak ilgilinin iş listesine yönlendirilir.')
S('adli-yazi',ADL,'Adli yazı işleri yön.','orta','5','UYAP kullanıcıları iş listesini günlük olarak kontrol etmek, işlemlerin gereğini yerine getirmek',
  'UYAP kullanıcılarının iş listesine ilişkin yükümlülüğü aşağıdakilerden hangisidir?', ['İş listesini günlük olarak kontrol etmek ve işlemlerin gereğini yerine getirmek'],
  ['İş listesini haftalık kontrol etmek','İş listesini yalnızca ay sonunda kontrol etmek','İş listesini yalnızca amirin talebi üzerine kontrol etmek','İş listesini yılda bir kez kontrol etmek'],
  'UYAP kullanıcıları iş listesini günlük olarak kontrol etmek ve işlemlerin gereğini yerine getirmekle yükümlüdür.')
S('adli-yazi',ADL,'Adli yazı işleri yön.','orta','5','Taraf ve vekilleri ile diğer ilgililer güvenli elektronik imza ile imzalamak suretiyle UYAP vasıtasıyla birimlere elektronik ortamda bilgi ve belge gönderebilirler',
  'taraf ve vekilleri UYAP vasıtasıyla birimlere nasıl bilgi ve belge gönderebilir?', ['Güvenli elektronik imza ile imzalayarak elektronik ortamda'],
  ['Yalnızca fiziki olarak elden','Yalnızca iadeli taahhütlü posta ile','Yalnızca e-posta ile','Noter aracılığıyla'],
  'taraf ve vekilleri ile diğer ilgililer güvenli elektronik imza ile imzalamak suretiyle UYAP vasıtasıyla birimlere elektronik ortamda bilgi ve belge gönderebilir.')

# İdari yargı yazı işleri m.5
S('idari-yazi',IDR,'İdari yazı işleri yön.','zor','5','Kullanıcı, kendi kullanıcı adı ile yapılan tüm işlemlerden sorumlu olup kullanıcı adı, her türlü şifre, parola ve elektronik imza cihazını başkaları ile paylaşamaz',
  'UYAP kullanıcısı kendi kullanıcı adıyla yapılan işlemler bakımından aşağıdakilerden hangisine tabidir?', ['Tüm işlemlerden sorumludur; kullanıcı adı, şifre, parola ve elektronik imza cihazını başkalarıyla paylaşamaz'],
  ['Şifresini yazı işleri müdürüyle paylaşabilir','Elektronik imza cihazını görevli personele devredebilir','Başkasının yaptığı işlemlerden sorumlu tutulmaz','Yalnızca elektronik imza cihazını paylaşabilir'],
  'kullanıcı kendi kullanıcı adıyla yapılan tüm işlemlerden sorumlu olup kullanıcı adı, şifre, parola ve elektronik imza cihazını başkalarıyla paylaşamaz.')
S('idari-yazi',IDR,'İdari yazı işleri yön.','zor','5','belge veya kararın fizikî örneği alınır, güvenli elektronik imza ile imzalanmış aslının aynı olduğu belirtilerek altı; başkan, görevlendirdiği üye veya yazı işleri müdürü tarafından imzalanmak sureti ile gönderilir',
  'UYAP üzerinde hazırlanıp elektronik imzalanmış evrak dış birimlere elektronik ortamda gönderilemezse fiziki örnek kim tarafından imzalanarak gönderilir?', ['Başkan, görevlendirdiği üye veya yazı işleri müdürü'],
  ['Mübaşir','Zabıt katibi','Yalnızca Adalet Bakanlığı yetkilisi','Bölge idare mahkemesi savcısı'],
  'fiziki örnek, aslının aynı olduğu belirtilerek başkan, görevlendirdiği üye veya yazı işleri müdürü tarafından imzalanarak gönderilir.')
S('idari-yazi',IDR,'İdari yazı işleri yön.','orta','5','Fizikî olarak gelen ve gönderilen her türlü evrak, elektronik ortama aktarılarak UYAP’a kaydedilir ve ilgili birime gönderilir',
  'fiziki olarak gelen ve gönderilen evrak nasıl işlem görür?', ['Elektronik ortama aktarılarak UYAP’a kaydedilir ve ilgili birime gönderilir'],
  ['Yalnızca fiziki dosyada saklanır','Yalnızca arşive kaldırılır','Üç ay sonra elektronik ortama aktarılır','Elektronik ortama aktarılmaz'],
  'fiziki olarak gelen ve gönderilen her türlü evrak elektronik ortama aktarılarak UYAP’a kaydedilir ve ilgili birime gönderilir.')
S('idari-yazi',IDR,'İdari yazı işleri yön.','orta','5','Elektronik ortamda yapılan işlemlerde süre gün sonunda biter',
  'elektronik ortamda yapılan işlemlerde süre ne zaman biter?', ['Gün sonunda; ertesi güne sarkmaması için saat 00:00’a kadar işlem yapılmalıdır'],
  ['Mesai saati sonunda','Saat 17.30’da','Ertesi gün saat 09.00’da','İşlem tarihinden itibaren 24 saat sonra'],
  'elektronik ortamda yapılan işlemlerde süre gün sonunda biter; işlemlerin ertesi güne sarkmaması için saat 00:00’a kadar yapılması zorunludur.')

if HATALAR:
    for h in HATALAR: print('HATA', h)
else:
    print(len(L), 'soru, toplam', kaydet(L))
