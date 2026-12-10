# -*- coding: utf-8 -*-
from gece_d_02_lib import Q
K = '63'
CBK = '63 sayılı Suç Mağdurlarının Desteklenmesine Dair Cumhurbaşkanlığı Kararnamesi'

Q(K,'kolay','madde','m2',
 'd) Mağdur: Suç nedeniyle fiziksel, ruhsal veya ekonomik olarak doğrudan zarar gören gerçek kişiyi,',
 CBK+'’ne göre, aşağıdakilerden hangisi __mağdur__ olarak tanımlanmıştır?\n**Bu Kararnamenin uygulanmasında “mağdur” ifadesi neyi ifade eder?**',
 ['Suç nedeniyle fiziksel, ruhsal veya ekonomik olarak doğrudan zarar gören gerçek kişiyi'],
 ['Suç nedeniyle yalnızca fiziksel olarak zarar gören gerçek ve tüzel kişileri',
  'Suç nedeniyle dolaylı olarak zarar gören gerçek kişileri',
  'Suçtan zarar gören ve şikâyetçi olduğunu yazılı bildiren gerçek kişiyi',
  'Suç nedeniyle yalnızca ekonomik olarak zarar gören gerçek ve tüzel kişileri',
  'Hakkında soruşturma yürütülen suç nedeniyle tanık sıfatıyla dinlenen kişiyi'],
 'm. 2/1-(d) uyarınca mağdur, suç nedeniyle fiziksel, ruhsal veya ekonomik olarak doğrudan zarar gören gerçek kişidir; tüzel kişiler ve dolaylı zarar görenler tanıma girmez.', fikra='d')

Q(K,'kolay','madde','m2',
 'c) Başkanlık: Adalet Bakanlığı Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığını,',
 CBK+'’ne göre, Kararnamede geçen “Başkanlık” ifadesi aşağıdakilerden hangisini ifade eder?',
 ['Adalet Bakanlığı Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığını'],
 ['Adalet Bakanlığı Ceza ve Tevkifevleri Genel Müdürlüğünü',
  'Adalet Bakanlığı Hukuk İşleri Genel Müdürlüğünü',
  'Adalet Bakanlığı Personel Genel Müdürlüğünü',
  'Adalet Bakanlığı Strateji Geliştirme Başkanlığını',
  'Adalet Bakanlığı Rehberlik ve Teftiş Başkanlığını'],
 'm. 2/1-(c) uyarınca Başkanlık, Adalet Bakanlığı Adli Destek ve Mağdur Hizmetleri Dairesi Başkanlığıdır.', fikra='c')

Q(K,'kolay','madde','m2',
 'a) Adli destek görevlisi: Adalet Bakanlığı ve adliye bünyesinde psikolog, pedagog ve sosyal çalışmacı kadrolarında çalışanları,',
 CBK+'’ne göre, aşağıdakilerden hangileri __adli destek görevlisi__ sayılır?',
 ['Adliye bünyesinde psikolog kadrosunda çalışanlar','Adliye bünyesinde pedagog kadrosunda çalışanlar','Adliye bünyesinde sosyal çalışmacı kadrosunda çalışanlar'],
 ['Adliye bünyesinde zabıt katibi kadrosunda çalışanlar','Adliye bünyesinde yazı işleri müdürü kadrosunda çalışanlar','Adliye bünyesinde icra müdürü kadrosunda çalışanlar',
  'Cumhuriyet savcıları','Adliye bünyesinde mübaşir kadrosunda çalışanlar','Adliye bünyesinde şoför kadrosunda çalışanlar'],
 'm. 2/1-(a) uyarınca adli destek görevlisi, Adalet Bakanlığı ve adliye bünyesinde psikolog, pedagog ve sosyal çalışmacı kadrolarında çalışanlardır.', fikra='a')

Q(K,'orta','madde','m2',
 'ç) Kırılgan grup: Bu Cumhurbaşkanlığı Kararnamesi gereğince adli destek görevlileri tarafından yapılan bireysel değerlendirme sonucunda suçtan daha fazla etkilendiği ve korunması gerektiği tespit edilen mağdurlar ile adli sisteme dâhil olan çocukları,',
 CBK+'’ne göre, aşağıdakilerden hangisi __kırılgan grup__ tanımına uygundur?',
 ['Adli destek görevlilerince yapılan bireysel değerlendirme sonucunda suçtan daha fazla etkilendiği ve korunması gerektiği tespit edilen mağdurlar ile adli sisteme dâhil olan çocuklar'],
 ['Kolluk birimlerince yapılan ön değerlendirme sonucunda suçtan daha fazla etkilendiği belirlenen tüm yetişkin mağdurlar',
  'Yaşı, cinsiyeti veya engellilik durumu nedeniyle kendiliğinden bu gruba dâhil sayılan tüm mağdurlar',
  'Cumhuriyet savcısınca koruma kararı verilen mağdurlar ile suça sürüklenen çocuklar',
  'Adli destek görevlilerince yapılan bireysel değerlendirme sonucunda gelir düzeyi düşük bulunan mağdurlar',
  'Müdürlüğe başvuran tüm mağdurlar ile tanık sıfatıyla dinlenen kişiler'],
 'm. 2/1-(ç) uyarınca kırılgan grup, adli destek görevlilerince yapılan bireysel değerlendirme sonucunda suçtan daha fazla etkilendiği ve korunması gerektiği tespit edilen mağdurlar ile adli sisteme dâhil olan çocuklardır. Kırılgan grup niteliği otomatik değil, bireysel değerlendirmeyle belirlenir.', fikra='ç')

Q(K,'orta','madde','m1',
 'Bu Cumhurbaşkanlığı Kararnamesi, soruşturması ve kovuşturması Türkiye’de yürütülen suçlar nedeniyle ortaya çıkan mağduriyetler hakkında uygulanır.',
 CBK+'’nin uygulama alanı bakımından, aşağıdakilerden hangisi doğrudur?',
 ['Soruşturması ve kovuşturması Türkiye’de yürütülen suçlar nedeniyle ortaya çıkan mağduriyetler hakkında uygulanır.'],
 ['Yalnızca Türk vatandaşı mağdurlar hakkında uygulanır.',
  'Suçun nerede işlendiğine bakılmaksızın tüm mağduriyetler hakkında uygulanır.',
  'Yalnızca hakkında kesinleşmiş mahkûmiyet kararı verilen suçlar nedeniyle ortaya çıkan mağduriyetler hakkında uygulanır.',
  'Yalnızca soruşturması tamamlanmış suçlar nedeniyle ortaya çıkan mağduriyetler hakkında uygulanır.',
  'Yalnızca ağır ceza mahkemesinin görev alanına giren suçlar nedeniyle ortaya çıkan mağduriyetler hakkında uygulanır.'],
 'm. 1/2 uyarınca Kararname, soruşturması ve kovuşturması Türkiye’de yürütülen suçlar nedeniyle ortaya çıkan mağduriyetler hakkında uygulanır.', fikra='2')

Q(K,'orta','capraz-madde','m3',
 '(6) Mağdurların, bu Cumhurbaşkanlığı Kararnamesindeki hizmet ve yardımlardan faydalanabilmesi için kolluğa, Cumhuriyet başsavcılığına veya müdürlüğe başvurması gerekir. ... (7) Bu Cumhurbaşkanlığı Kararnamesi kapsamında yer alan hizmetlerin sunumunda, başvuru şartı çocuklar için aranmaz',
 CBK+'’ne göre, hizmet ve yardımlardan faydalanmak isteyen mağdurlar ile çocuklar bakımından aşağıdakilerden hangisi doğrudur?',
 ['Mağdurların kolluğa, Cumhuriyet başsavcılığına veya müdürlüğe başvurması gerekir; başvuru şartı çocuklar için aranmaz.'],
 ['Mağdurların yalnızca mahkemeye başvurması gerekir; başvuru şartı çocuklar için de aranır.',
  'Mağdurların yalnızca müdürlüğe başvurması gerekir; başvuru şartı çocuklar için de aranır.',
  'Mağdurların başvurması gerekmez; hizmetler kolluk tarafından resen sunulur.',
  'Mağdurların kolluğa başvurması gerekir; başvuru şartı çocuklar için yalnızca on beş yaşından küçükler bakımından aranmaz.',
  'Mağdurların Başkanlığa başvurması gerekir; başvuru şartı çocuklar için aranmaz.'],
 'm. 3/6 uyarınca mağdurun kolluğa, Cumhuriyet başsavcılığına veya müdürlüğe başvurması gerekir. m. 3/7 uyarınca başvuru şartı çocuklar için aranmaz ve çocuğun yüksek yararı ilkesi gözetilir.', fikra='6-7')

Q(K,'orta','madde','m3',
 'Bu bilgiler, kanunlarda öngörülen hâller dışında hiçbir kurum ve kişiye verilmez.',
 CBK+'’ne göre, görev alanların mağdura ilişkin kişisel verilerin gizliliğini korumak zorunda olması bakımından, bu bilgiler hangi hâllerde kurum ve kişilere verilebilir?',
 ['Yalnızca kanunlarda öngörülen hâllerde'],
 ['Yalnızca mağdurun yazılı rızası bulunduğunda',
  'Kamu kurumlarının talebi hâlinde her koşulda',
  'Yalnızca Başkanlığın izni bulunduğunda',
  'Yalnızca hizmet sunumunun etkinliği için gerekli görüldüğünde',
  'Yalnızca Cumhuriyet başsavcılığının talebi hâlinde'],
 'm. 3/5 uyarınca görev alanlar mağdura ilişkin kişisel verilerin gizliliğini korumak zorundadır; bu bilgiler kanunlarda öngörülen hâller dışında hiçbir kurum ve kişiye verilmez.', fikra='5')

Q(K,'kolay','madde','m3',
 '(8) Mağdurlara sunulan yardım ve destek hizmetlerinde sivil toplum kuruluşları ile gönüllü gerçek ve tüzel kişilerden de yararlanılabilir.',
 CBK+'’ne göre, mağdurlara sunulan yardım ve destek hizmetlerinde aşağıdakilerden hangilerinden yararlanılabilir?',
 ['Sivil toplum kuruluşlarından','Gönüllü gerçek kişilerden','Gönüllü tüzel kişilerden'],
 ['Yalnızca kamu kurumu niteliğindeki meslek kuruluşlarından','Yalnızca ücret karşılığı hizmet veren özel şirketlerden','Yalnızca barolardan',
  'Yalnızca belediye şirketlerinden','Yalnızca siyasi parti temsilciliklerinden'],
 'm. 3/8 uyarınca yardım ve destek hizmetlerinde sivil toplum kuruluşları ile gönüllü gerçek ve tüzel kişilerden de yararlanılabilir.', fikra='8')

Q(K,'kolay','madde','m4',
 '(3) Mağdura, kolluk veya Cumhuriyet başsavcılığı tarafından ihbar veya şikayetine ilişkin yazılı bir belge verilir.',
 CBK+'’ne göre, mağdura ihbar veya şikayetine ilişkin yazılı belgeyi aşağıdakilerden hangisi verir?',
 ['Kolluk veya Cumhuriyet başsavcılığı'],
 ['Adli destek görevlisi','Müdürlük','Başkanlık','Adalet komisyonu','Danışma Kurulu'],
 'm. 4/3 uyarınca mağdura, kolluk veya Cumhuriyet başsavcılığı tarafından ihbar veya şikayetine ilişkin yazılı bir belge verilir.', fikra='3')

Q(K,'orta','vaka','m4',
 '(2) Mağdurla yapılan sözlü veya yazılı iletişimde, mağdurun anlama veya kendini ifade etme kabiliyetini etkileyen yaş, gelişim düzeyi, engellilik gibi durumları dikkate alınır ve anlaşılır bir dil kullanılır.',
 'Bir müdürlük görevlisi, işitme engelli bir mağdurla ve gelişim düzeyi yaşından geri olan bir başka mağdurla sözlü iletişim kuracaktır.\n**'+CBK+'’ne göre, görevlinin iletişimde izleyeceği yol aşağıdakilerden hangisidir?**',
 ['Mağdurun anlama veya kendini ifade etme kabiliyetini etkileyen durumlar dikkate alınır ve anlaşılır bir dil kullanılır.'],
 ['Hukuki terimler değiştirilmeden kullanılır; mağdurun durumu iletişim biçimini etkilemez.',
  'İletişim yalnızca yazılı olarak yürütülür ve mağdurun durumu dikkate alınmaz.',
  'İletişim, mağdurun avukatı bulunmadıkça kurulmaz.',
  'Yalnızca yaşı küçük olan mağdurun durumu dikkate alınır; engellilik dikkate alınmaz.',
  'İletişim yalnızca Cumhuriyet savcısı huzurunda yürütülür.'],
 'm. 4/2 uyarınca iletişimde mağdurun anlama veya kendini ifade etme kabiliyetini etkileyen yaş, gelişim düzeyi, engellilik gibi durumlar dikkate alınır ve anlaşılır bir dil kullanılır.', fikra='2')

Q(K,'kolay','vaka','m5',
 '(1) Mağdura veya aile bireylerine yönelik bir saldırı ihtimalinin bulunması halinde, bu kişilerin başvurusu üzerine suçun tekrarının veya başkaca bir suçun işlenmesinin önlenmesi için kolluk birimlerince gerekli tedbirler alınır.',
 'Bir mağdurun ve aile bireylerinin kendilerine yönelik saldırı ihtimali bulunduğunu belirterek başvuruda bulunduğu varsayılmaktadır.\n**'+CBK+'’ne göre, suçun tekrarının veya başkaca bir suçun işlenmesinin önlenmesi için gerekli tedbirleri aşağıdakilerden hangisi alır?**',
 ['Kolluk birimleri'],
 ['Müdürlük','Başkanlık','Danışma Kurulu','Adli destek görevlisi','Sağlık Bakanlığı'],
 'm. 5/1 uyarınca saldırı ihtimali bulunması hâlinde, mağdur veya aile bireylerinin başvurusu üzerine gerekli tedbirler kolluk birimlerince alınır.', fikra='1')

Q(K,'zor','madde','m6',
 'Kasten öldürme ve bu suça teşebbüs, neticesi sebebiyle ağırlaşmış yaralama, çocuğun cinsel istismarı, nitelikli cinsel saldırı ve neticesi sebebiyle ağırlaşmış işkence suçlarından mağdur olanlara aşağıdaki hizmetler sunulur:',
 CBK+' m. 6’da yer alan ve bazı mağdurlara yönelik hizmetlerden yararlanabilecek mağdurlar bakımından, aşağıdakilerden hangileri bu hizmetlerin sunulduğu suçlardan mağdur olanlar arasında yer alır?',
 ['Kasten öldürme suçundan mağdur olanlar','Çocuğun cinsel istismarı suçundan mağdur olanlar','Nitelikli cinsel saldırı suçundan mağdur olanlar'],
 ['Hırsızlık suçundan mağdur olanlar','Dolandırıcılık suçundan mağdur olanlar','Hakaret suçundan mağdur olanlar',
  'Basit yaralama suçundan mağdur olanlar','Tehdit suçundan mağdur olanlar','Güveni kötüye kullanma suçundan mağdur olanlar'],
 'm. 6/1 uyarınca bazı mağdurlara yönelik hizmetler; kasten öldürme ve bu suça teşebbüs, neticesi sebebiyle ağırlaşmış yaralama, çocuğun cinsel istismarı, nitelikli cinsel saldırı ve neticesi sebebiyle ağırlaşmış işkence suçlarından mağdur olanlara sunulur.', fikra='1')

Q(K,'zor','madde','m6',
 'a) Ceza muhakemesinin zorunlu kıldığı durumlar hariç olmak üzere, soruşturma veya kovuşturma işlemlerinin yapıldığı yerlerde, şüpheli veya sanıkla mağdurun temasını önleyici tedbirler alınır. ... Kolluk birimince yapılan değerlendirme sonucunda gerekli koruyucu ve önleyici tedbirler alınır, mağdur için tehlike oluşturabilecek hallerde mağdura bilgi verilir.',
 CBK+' m. 6’da sayılan mağdurlara sunulan hizmetlerle ilgili olarak, aşağıdakilerden hangisi __yanlıştır__?',
 ['Ceza muhakemesinin zorunlu kıldığı durumlarda dahi şüpheli veya sanıkla mağdurun teması engellenir.'],
 ['Soruşturma veya kovuşturma işlemlerinin yapıldığı yerlerde şüpheli veya sanıkla mağdurun temasını önleyici tedbirler alınır.',
  'Tutuklu veya hükümlülerin tahliyesine ya da firarına ilişkin bilgiler ceza infaz kurumu müdürlüğünce mağdurun bulunduğu yer kolluk birimine bildirilir.',
  'Mağdur için tehlike oluşturabilecek hâllerde mağdura bilgi verilir.',
  'Mağdurlar, kamu kurum ve kuruluşları ile belediyelerin ekonomik ve sosyal desteklerinden öncelikli olarak yararlandırılır.',
  'Mağdurların meslek edinmeleri amacıyla düzenlenen kursa katılmalarında mağdurlara öncelik tanınır.'],
 'm. 6/1-(a) uyarınca temasın önlenmesi tedbirleri, ceza muhakemesinin zorunlu kıldığı durumlar hariç olmak üzere alınır. Bu nedenle zorunlu hâllerde dahi temasın engelleneceğini söyleyen ifade yanlıştır; diğer seçenekler m. 6/1-(a), (b), (c) ve (ç) hükümleriyle uyumludur.', fikra='1')

Q(K,'orta','vaka','m6',
 '1) Yerleşim yerini değiştirmek zorunda kalan mağdurların talepleri halinde, kendilerinin ya da birlikte ikamet ettikleri aile bireylerinin çalıştıkları kamu kurum ve kuruluşlarının kadro, pozisyon ve teşkilat durumu gözönünde bulundurularak görev yerleri değiştirilir.',
 'Yaşadığı mağduriyet nedeniyle yerleşim yerini değiştirmek zorunda kalan ve bir kamu kurumunda çalışan bir mağdur, talepte bulunmuştur.\n**'+CBK+' m. 6’ya göre, bu mağdurun görev yeri bakımından aşağıdakilerden hangisi uygulanır?**',
 ['Kurumun kadro, pozisyon ve teşkilat durumu gözönünde bulundurularak görev yeri değiştirilir.'],
 ['Kurumun kadro durumuna bakılmaksızın görev yeri değiştirilir.',
  'Mağdurun talebi aranmaksızın görev yeri resen değiştirilir.',
  'Görev yeri değiştirilemez; yalnızca izin verilebilir.',
  'Görev yeri, yalnızca Adalet Bakanlığı personeli bakımından değiştirilir.',
  'Görev yeri, ancak kolluk biriminin yazılı bildirimi üzerine değiştirilir.'],
 'm. 6/1-(d)(1) uyarınca yerleşim yerini değiştirmek zorunda kalan mağdurların talepleri halinde, görev yerleri çalıştıkları kamu kurum ve kuruluşlarının kadro, pozisyon ve teşkilat durumu gözönünde bulundurularak değiştirilir.', fikra='1/d/1')

Q(K,'zor','madde','m6',
 '2) Yerleşim yerini değiştirmek zorunda kalan özel hukuk hükümlerine tabi çalışan mağdurların talepleri halinde, kendilerinin ya da birlikte ikamet ettikleri aile bireylerinin aynı işverene ait başka işyerlerinde çalışmaları sağlanabilir.',
 CBK+' m. 6’ya göre, yerleşim yerini değiştirmek zorunda kalan __özel hukuk hükümlerine tabi çalışan__ mağdurların talepleri halinde aşağıdakilerden hangisi sağlanabilir?',
 ['Kendilerinin ya da birlikte ikamet ettikleri aile bireylerinin aynı işverene ait başka işyerlerinde çalışmaları'],
 ['Kendilerinin kamu kurumlarına naklen atanmaları',
  'İş sözleşmelerinin Bakanlıkça feshedilmesi ve tazminatın Hazinece ödenmesi',
  'Kendilerinin farklı bir işverene Başkanlıkça yerleştirilmeleri',
  'Çalışma yerlerinin yargı kararıyla belirlenmesi',
  'Belediyelerin iş yerlerinde zorunlu olarak istihdam edilmeleri'],
 'm. 6/1-(d)(2) uyarınca özel hukuk hükümlerine tabi çalışan mağdurların talepleri halinde, kendilerinin ya da birlikte ikamet ettikleri aile bireylerinin aynı işverene ait başka işyerlerinde çalışmaları sağlanabilir.', fikra='1/d/2')

Q(K,'zor','madde','m6',
 'Buna ilişkin usul ve esaslar, Milli Eğitim Bakanlığı ve Yükseköğretim Kurulu tarafından birlikte çıkarılan yönetmelikle düzenlenir.',
 CBK+' m. 6’ya göre, yerleşim yerini veya okulunu değiştirmek zorunda kalan mağdurların aynı türde eğitim veren okullara devamlarına ilişkin usul ve esaslar aşağıdakilerden hangisiyle düzenlenir?',
 ['Milli Eğitim Bakanlığı ve Yükseköğretim Kurulu tarafından birlikte çıkarılan yönetmelikle'],
 ['Adalet Bakanlığınca çıkarılan yönetmelikle','Başkanlıkça yayımlanan genelgeyle','Danışma Kurulunun alacağı kararla',
  'Aile ve Sosyal Hizmetler Bakanlığınca çıkarılan yönergeyle','Yükseköğretim Kurulunun tek başına çıkaracağı yönetmelikle'],
 'm. 6/1-(d)(3) uyarınca ilgili usul ve esaslar, Milli Eğitim Bakanlığı ve Yükseköğretim Kurulu tarafından birlikte çıkarılan yönetmelikle düzenlenir. Aynı hükme göre yeni eğitim kurumunda ihtiyaç duyulması halinde mağdura rehberlik hizmetleri verilir.', fikra='1/d/3')

Q(K,'zor','madde','m7',
 'Adli sisteme dahil olan çocuklar ile cinsel dokunulmazlığa karşı işlenen suçlardan veya aile içi şiddet, terör ve insan ticareti suçlarından mağdur olanların başvurmaları halinde müdürlük bünyesinde çalışan adli destek görevlileri tarafından bu maddedeki hizmetlerin sunulması amacıyla bireysel değerlendirme yapılır.',
 CBK+' m. 7/1 uyarınca, başvurmaları halinde müdürlük bünyesinde çalışan adli destek görevlilerince bireysel değerlendirme yapılacak mağdurlar bakımından aşağıdakilerden hangileri doğrudur?',
 ['Aile içi şiddet suçlarından mağdur olanlar','Terör suçlarından mağdur olanlar','İnsan ticareti suçlarından mağdur olanlar'],
 ['Hırsızlık suçundan mağdur olanlar','Dolandırıcılık suçundan mağdur olanlar','Hakaret suçundan mağdur olanlar',
  'Basit yaralama suçundan mağdur olanlar','Bilişim sistemine girme suçundan mağdur olanlar','Mala zarar verme suçundan mağdur olanlar'],
 'm. 7/1 uyarınca adli sisteme dâhil olan çocuklar ile cinsel dokunulmazlığa karşı işlenen suçlardan veya aile içi şiddet, terör ve insan ticareti suçlarından mağdur olanların başvurmaları hâlinde bireysel değerlendirme yapılır.', fikra='1')

Q(K,'zor','madde','m7',
 'a) Mağdurun, Cumhuriyet savcısının veya hâkimin isteği üzerine, mağdurun dinlenilmesinden önce kaygı düzeyini düşürmek amacıyla içinde bulunduğu ortamı, ilgili kişileri ve süreci açıklamak. ... c) Cumhuriyet savcısı veya hâkimin isteği üzerine sosyal inceleme raporu hazırlamak.',
 CBK+' m. 7/3’e göre, bireysel değerlendirme sonucunda kırılgan gruba girdiği tespit edilen mağdurlara adli destek görevlisi aracılığıyla sunulacak hizmetler arasında aşağıdakilerden hangisi __yer almaz__?',
 ['Mağdur adına ceza davasına katılma talebinde bulunmak','Mağdurun şüpheliyle uzlaştırılmasını sağlamak','Mağdurun avukatlık ücretini ödemek'],
 ['Mağdurun dinlenilmesinden önce kaygı düzeyini düşürmek amacıyla ortamı, ilgili kişileri ve süreci açıklamak',
  'Mağdurun kendini rahat ifade edebilmesi için gerekli tedbirlerin alınmasını Cumhuriyet savcısı veya hâkime bildirmek ve mağdur dinlenirken yanında bulunmak',
  'Cumhuriyet savcısı veya hâkimin isteği üzerine sosyal inceleme raporu hazırlamak',
  'İfade ve beyan işlemlerinin adli görüşme odasında gerçekleştirilmesini Cumhuriyet savcısı veya hâkime önermek',
  'Tedavi veya rehabilitasyona ihtiyaç duyan mağdurları yönlendirmek',
  'Adli süreç boyunca etkin desteğe ihtiyaç duyduğu değerlendirilen mağdurlara yönelik hizmetlerde vaka yönetimi uygulamak'],
 'm. 7/3 uyarınca kırılgan gruptaki mağdurlara sunulacak hizmetler (a)-(e) bentlerinde sayılmıştır: kaygıyı azaltıcı bilgilendirme, ifade sırasında yanında bulunma ve tedbir bildirme, sosyal inceleme raporu, adli görüşme odası önerisi, tedavi/rehabilitasyon yönlendirmesi ve vaka yönetimi. Dava talebi, uzlaştırma ve avukatlık ücreti bu hizmetler arasında sayılmamıştır.', fikra='3')

Q(K,'orta','madde','m7',
 '(5) Müdürlüğe başvuruda bulunan mağdurlardan korunma ihtiyacı olan çocuk, kadın, yaşlı ve engelliler, Aile ve Sosyal Hizmetler Bakanlığının il müdürlüğüne veya sosyal hizmet merkezlerine bildirilir.',
 CBK+' m. 7/5’e göre, müdürlüğe başvuruda bulunan mağdurlardan korunma ihtiyacı olan çocuk, kadın, yaşlı ve engelliler aşağıdakilerden hangisine bildirilir?',
 ['Aile ve Sosyal Hizmetler Bakanlığının il müdürlüğüne veya sosyal hizmet merkezlerine'],
 ['Sağlık Bakanlığının il müdürlüğüne veya aile sağlığı merkezlerine','Milli Eğitim Bakanlığının il müdürlüğüne veya rehberlik araştırma merkezlerine',
  'İçişleri Bakanlığı Göç İdaresi Başkanlığına','Cumhuriyet başsavcılığı infaz bürosuna','Barolar tarafından kurulan adli yardım bürolarına'],
 'm. 7/5 uyarınca müdürlüğe başvuruda bulunan mağdurlardan korunma ihtiyacı olan çocuk, kadın, yaşlı ve engelliler Aile ve Sosyal Hizmetler Bakanlığının il müdürlüğüne veya sosyal hizmet merkezlerine bildirilir.', fikra='5')

Q(K,'zor','madde','m7',
 '(6) Haklarında koruyucu ve destekleyici tedbir kararı verilemeyen mağdurlara yönelik olarak kolluk veya Cumhuriyet başsavcılığının bildirimi üzerine ya da resen mülkî idare amiri tarafından gerekli tedbirler alınır.',
 'Haklarında koruyucu ve destekleyici tedbir kararı verilemeyen mağdurlara yönelik olarak, kolluk veya Cumhuriyet başsavcılığının bildirimi üzerine ya da resen gerekli tedbirleri alacak makam aşağıdakilerden hangisidir?\n**'+CBK+' m. 7/6’ya göre cevaplayınız.**',
 ['Mülki idare amiri'],
 ['Cumhuriyet başsavcısı','Müdürlük','Adli destek görevlisi','Ceza infaz kurumu müdürü','Adalet komisyonu başkanı'],
 'm. 7/6 uyarınca haklarında koruyucu ve destekleyici tedbir kararı verilemeyen mağdurlara yönelik gerekli tedbirler, kolluk veya Cumhuriyet başsavcılığının bildirimi üzerine ya da resen mülkî idare amiri tarafından alınır.', fikra='6')

Q(K,'orta','madde','m7',
 '(4) Soruşturma veya kovuşturma sürecinin tamamlanmasından sonra destek ihtiyacı devam eden mağdurlar, ilgili kurumlara yönlendirilir.',
 CBK+' m. 7/4’e göre, soruşturma veya kovuşturma sürecinin tamamlanmasından sonra destek ihtiyacı devam eden mağdurlar bakımından aşağıdakilerden hangisi uygulanır?',
 ['İlgili kurumlara yönlendirilirler.'],
 ['Müdürlükçe süresiz olarak takip edilirler.','Hizmet sona erer ve mağdura ilişkin kayıtlar imha edilir.',
  'Yalnızca Danışma Kuruluna bildirilirler.','Mahkemenin kararıyla Başkanlığa devredilirler.','Yalnızca kolluk birimlerince izlenirler.'],
 'm. 7/4 uyarınca süreç tamamlandıktan sonra destek ihtiyacı devam eden mağdurlar ilgili kurumlara yönlendirilir.', fikra='4')

Q(K,'orta','madde','m8',
 'ifade ve beyanların özel ortamda adli destek görevlisi aracılığıyla alınması amacıyla müdürlük bünyesinde adli görüşme odaları kurulur.',
 CBK+' m. 8’e göre, ifade ve beyanların özel ortamda adli destek görevlisi aracılığıyla alınması amacıyla kurulan adli görüşme odaları aşağıdakilerden hangisinin bünyesinde kurulur?',
 ['Müdürlük'],
 ['Başkanlık','Ceza infaz kurumları','Kolluk birimleri','Barolar','Sağlık Bakanlığına bağlı hastaneler'],
 'm. 8/1 uyarınca ifade ve beyanların özel ortamda adli destek görevlisi aracılığıyla alınması amacıyla müdürlük bünyesinde adli görüşme odaları kurulur.', fikra='1')

Q(K,'zor','madde','m9',
 'Bakanlığın talebi üzerine Sağlık Bakanlığı tarafından cinsel suç mağdurlarına yönelik hizmet veren merkezler kurulur.',
 CBK+' m. 9’a göre, cinsel suç mağdurlarının tekrarlanan mağduriyetini önlemek, adli ve tıbbi işlemlerin eğitimli görevliler tarafından tek seferde gerçekleştirilmesini temin etmek amacıyla, Adalet Bakanlığının talebi üzerine cinsel suç mağdurlarına yönelik hizmet veren merkezleri aşağıdakilerden hangisi kurar?',
 ['Sağlık Bakanlığı'],
 ['Aile ve Sosyal Hizmetler Bakanlığı','İçişleri Bakanlığı','Milli Eğitim Bakanlığı','Baro başkanlıkları','Türkiye Barolar Birliği'],
 'm. 9/1 uyarınca cinsel suç mağdurlarına yönelik hizmet veren merkezler, Bakanlığın talebi üzerine Sağlık Bakanlığı tarafından kurulur.', fikra='1')

Q(K,'orta','madde','m10',
 '(2) Adli yargı ilk derece mahkemesi adalet komisyonu bulunan yerlerde Bakanlığa bağlı olarak Cumhuriyet başsavcılığının gözetim ve denetiminde müdürlük kurulur.',
 CBK+' m. 10’a göre, adli yargı ilk derece mahkemesi adalet komisyonu bulunan yerlerde Bakanlığa bağlı olarak kurulan müdürlük, aşağıdakilerden hangisinin gözetim ve denetiminde bulunur?',
 ['Cumhuriyet başsavcılığının'],
 ['Adalet komisyonu başkanının','Bölge adliye mahkemesi başkanlar kurulunun','Başkanlığın','Valiliğin','Hâkimler ve Savcılar Kurulunun'],
 'm. 10/2 uyarınca adli yargı ilk derece mahkemesi adalet komisyonu bulunan yerlerde Bakanlığa bağlı olarak Cumhuriyet başsavcılığının gözetim ve denetiminde müdürlük kurulur.', fikra='2')

Q(K,'zor','capraz-madde','m10',
 'İş durumu ve coğrafi konum gözönüne alınarak, adalet komisyonu bulunmayan yerlerde Bakanlık onayı ile müdürlükler veya müdürlüğe bağlı bürolar kurulabilir.',
 CBK+' m. 10 ve m. 2 birlikte değerlendirildiğinde, iş durumu ve coğrafi konum gözönüne alınarak adalet komisyonu bulunmayan yerlerde aşağıdakilerden hangisi yapılabilir?',
 ['Bakanlık onayı ile müdürlükler veya müdürlüğe bağlı bürolar kurulabilir.'],
 ['Cumhuriyet başsavcılığının kararıyla müdürlükler kurulabilir.','Valilik onayı ile müdürlükler kurulabilir.',
  'Hiçbir şekilde müdürlük veya büro kurulamaz.','Yalnızca Başkanlık onayı ile büro kurulabilir; müdürlük kurulamaz.',
  'Baro başkanlığının talebi üzerine adli destek görevlisi kadrosu ihdas edilebilir.'],
 'm. 10/2 uyarınca iş durumu ve coğrafi konum gözönüne alınarak adalet komisyonu bulunmayan yerlerde Bakanlık onayı ile müdürlükler veya müdürlüğe bağlı bürolar kurulabilir. m. 2/1-(e) müdürlüğü adliye bünyesinde kurulan adli destek ve mağdur hizmetleri müdürlükleri olarak tanımlar.', fikra='2', ek=[('m2','e')])

Q(K,'zor','madde','m11',
 'a) Mağdurları kendilerine tanınan haklar ve yardımlar konusunda bilgilendirmek ve yönlendirmek. ... e) Adli süreçte tanıkların desteklenmesine yönelik hizmetleri sunmak.',
 CBK+' m. 11’e göre, aşağıdakilerden hangisi müdürlüğün görevleri arasında __sayılmamıştır__?',
 ['Mağdurlar adına ceza davası açmak','Şüpheliler hakkında soruşturma yürütmek','Mağdurlara tazminat ödemek','Adli tıp raporu düzenlemek'],
 ['Mağdurları kendilerine tanınan haklar ve yardımlar konusunda bilgilendirmek ve yönlendirmek',
  'Adli süreçte kırılgan gruba yönelik destek hizmetlerini sunmak',
  'Adli süreçte tanıkların desteklenmesine yönelik hizmetleri sunmak',
  'Mağdurların adalete erişiminin güçlendirilmesine yönelik faaliyetler yürütmek',
  'Görev alanına giren konularda toplumsal farkındalığı artırıcı faaliyetlerde bulunmak',
  'Adli süreçte görev alan adli destek görevlilerinin koordineli ve etkin şekilde çalışmalarını sağlamak'],
 'm. 11/1 uyarınca müdürlüğün görevleri bilgilendirme ve yönlendirme, kırılgan gruba destek, müdahale programları, koordinasyon, adalete erişim, tanıkların desteklenmesi, adli yardım bilgilendirmesi, işbirliği, farkındalık ve diğer görevlerdir. Dava açma, soruşturma yürütme, tazminat ödeme ve adli tıp raporu düzenleme görevleri arasında yer almaz.', fikra='1')

Q(K,'zor','capraz-madde','m11',
 '(2) Cumhuriyet savcısı veya hâkim tarafından talep edilmesi halinde 3/7/2005 tarihli ve 5395 sayılı Çocuk Koruma Kanununun 15 inci maddesinin ikinci fıkrası, 22 nci maddesinin birinci ve ikinci fıkrası ile 34 üncü maddesi ve 5271 sayılı Kanunun 236 ncı maddesinin üçüncü ve dördüncü fıkrası gereğince yapılacak işlemlerde adli destek görevlisi görevlendirilir.',
 CBK+' m. 11/2’ye göre, hangi kanunlar gereğince yapılacak işlemlerde Cumhuriyet savcısı veya hâkim tarafından talep edilmesi halinde adli destek görevlisi görevlendirilir?',
 ['5395 sayılı Çocuk Koruma Kanunu ile 5271 sayılı Ceza Muhakemesi Kanunu'],
 ['5237 sayılı Türk Ceza Kanunu ile 5275 sayılı Ceza ve Güvenlik Tedbirlerinin İnfazı Hakkında Kanun',
  '6100 sayılı Hukuk Muhakemeleri Kanunu ile 2004 sayılı İcra ve İflas Kanunu',
  '4721 sayılı Türk Medeni Kanunu ile 6284 sayılı Ailenin Korunması ve Kadına Karşı Şiddetin Önlenmesine Dair Kanun',
  '2577 sayılı İdari Yargılama Usulü Kanunu ile 3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun',
  '5018 sayılı Kamu Mali Yönetimi ve Kontrol Kanunu ile 6245 sayılı Harcırah Kanunu'],
 'm. 11/2 uyarınca Cumhuriyet savcısı veya hâkim talep ederse, 5395 sayılı Çocuk Koruma Kanunu (m. 15/2, 22/1-2, 34) ve 5271 sayılı CMK (m. 236/3-4) gereğince yapılacak işlemlerde adli destek görevlisi görevlendirilir.', fikra='2')

Q(K,'orta','madde','m12',
 'Bu Cumhurbaşkanlığı Kararnamesi kapsamına giren hizmetlerin sunumuna ve hizmet sunumunda karşılaşılan sorunların çözümüne ilişkin önerilerde bulunmak üzere kamu kurum ve kuruluşlarının temsilcilerinin katılımıyla Bakanlıkta Danışma Kurulu, müdürlük bulunan yerlerde ise koordinasyon kurulu oluşturulur.',
 CBK+' m. 12’ye göre, hizmetlerin sunumuna ilişkin önerilerde bulunmak üzere kamu kurum ve kuruluşlarının temsilcilerinin katılımıyla müdürlük bulunan yerlerde aşağıdakilerden hangisi oluşturulur?',
 ['Koordinasyon kurulu'],
 ['Danışma Kurulu','Adalet komisyonu','İzleme ve değerlendirme kurulu','Yüksek koordinasyon kurulu','Mağdur hakları kurulu'],
 'm. 12/1 uyarınca Bakanlıkta Danışma Kurulu, müdürlük bulunan yerlerde ise koordinasyon kurulu oluşturulur.', fikra='1')

Q(K,'orta','madde','m12',
 'Kurul toplantılarına, görüşlerine başvurulmak üzere sivil toplum kuruluşları temsilcileri de davet edilebilir. Kurulların oluşumu ile çalışma usul ve esasları Bakanlıkça çıkarılan yönetmelikle belirlenir.',
 CBK+' m. 12’ye göre, Danışma Kurulu ve koordinasyon kurullarının oluşumu ile çalışma usul ve esasları aşağıdakilerden hangisiyle belirlenir?',
 ['Bakanlıkça çıkarılan yönetmelikle'],
 ['Cumhurbaşkanı kararıyla','Başkanlıkça çıkarılan genelgeyle','Hâkimler ve Savcılar Kurulu kararıyla','Cumhuriyet başsavcılığınca çıkarılan yönergeyle','Türkiye Büyük Millet Meclisi kararıyla'],
 'm. 12/1 uyarınca kurulların oluşumu ile çalışma usul ve esasları Bakanlıkça çıkarılan yönetmelikle belirlenir. Kurul toplantılarına görüşlerine başvurulmak üzere sivil toplum kuruluşları temsilcileri de davet edilebilir.', fikra='1')

Q(K,'zor','madde','m13',
 'Belediyeler, üniversiteler ve diğer kamu kurum ve kuruluşları mağdur hizmetlerinin sunulmasına katkı sağlamak amacıyla Bakanlık ile ortak programlar geliştirebileceği gibi ilgili mevzuatı çerçevesinde yer tahsis edebilir, hizmet binalarının inşaatı ile bakım ve onarımını yapabilir veya yaptırabilir, her türlü araç, gereç ve malzeme ihtiyaçlarını karşılayabilir.',
 CBK+' m. 13’e göre, belediyeler, üniversiteler ve diğer kamu kurum ve kuruluşları mağdur hizmetlerinin sunulmasına katkı sağlamak amacıyla aşağıdakilerden hangilerini yapabilir?',
 ['Bakanlık ile ortak programlar geliştirebilir','Hizmet binalarının inşaatı ile bakım ve onarımını yapabilir veya yaptırabilir','İlgili mevzuatı çerçevesinde yer tahsis edebilir'],
 ['Adli destek görevlilerini atayabilir','Mağdurlar hakkında bireysel değerlendirme yapabilir','Kırılgan grup tespitini kendi kararıyla yapabilir',
  'Müdürlüklerin yetki alanını belirleyebilir','Danışma Kurulunun çalışma usul ve esaslarını belirleyebilir'],
 'm. 13/1 uyarınca belediyeler, üniversiteler ve diğer kamu kurum ve kuruluşları Bakanlık ile ortak programlar geliştirebilir, yer tahsis edebilir, hizmet binalarının inşaatı ile bakım ve onarımını yapabilir veya yaptırabilir, her türlü araç, gereç ve malzeme ihtiyaçlarını karşılayabilir.', fikra='1')

Q(K,'zor','madde','m13',
 '(3) Bakanlıkça, üniversitelerin hukuk fakülteleri veya fakültelerin sosyal hizmet, psikoloji, rehberlik ve psikolojik danışmanlık bölümleri ile mağdurlara sunulan hizmetlerde mesleki deneyim ve tecrübe artırımını sağlamak amacıyla işbirliği yapılabilir.',
 CBK+' m. 13/3’e göre, mağdurlara sunulan hizmetlerde mesleki deneyim ve tecrübe artırımını sağlamak amacıyla Bakanlıkça aşağıdakilerden hangileri ile işbirliği yapılabilir?',
 ['Üniversitelerin hukuk fakülteleri','Fakültelerin psikoloji bölümleri','Fakültelerin rehberlik ve psikolojik danışmanlık bölümleri'],
 ['Fakültelerin işletme bölümleri','Fakültelerin maliye bölümleri','Fakültelerin siyaset bilimi bölümleri','Fakültelerin mimarlık bölümleri','Fakültelerin iktisat bölümleri','Fakültelerin kamu yönetimi bölümleri'],
 'm. 13/3 uyarınca Bakanlıkça üniversitelerin hukuk fakülteleri veya fakültelerin sosyal hizmet, psikoloji, rehberlik ve psikolojik danışmanlık bölümleri ile işbirliği yapılabilir.', fikra='3')

Q(K,'orta','madde','m14',
 '(1) Bakanlıkta ve müdürlüklerde çalışan görevliler ile ihtiyaç duyulması halinde gönüllü çalışanlara Bakanlıkça eğitim verilir.',
 CBK+' m. 14’e göre, Bakanlıkça eğitim verilecek kişiler aşağıdakilerden hangisinde doğru olarak gösterilmiştir?',
 ['Bakanlıkta ve müdürlüklerde çalışan görevliler ile ihtiyaç duyulması halinde gönüllü çalışanlar'],
 ['Yalnızca psikolog, pedagog ve sosyal çalışmacı kadrolarında çalışanlar','Yalnızca Başkanlıkta çalışan görevliler','Mağdurlar ve aile bireyleri',
  'Yalnızca baro tarafından görevlendirilen avukatlar','Yalnızca kolluk birimlerinde çalışan görevliler'],
 'm. 14/1 uyarınca Bakanlıkta ve müdürlüklerde çalışan görevliler ile ihtiyaç duyulması halinde gönüllü çalışanlara Bakanlıkça eğitim verilir.', fikra='1')

Q(K,'orta','madde','m15',
 'Müdürlük tarafından sunulan hizmetler, istatistikler, hizmet sunumuna ilişkin tespit, değerlendirme ve öneriler, rapor halinde Başkanlığa sunulur.',
 CBK+' m. 15’e göre, müdürlük tarafından sunulan hizmetler, istatistikler, hizmet sunumuna ilişkin tespit, değerlendirme ve öneriler rapor hâlinde aşağıdakilerden hangisine sunulur?',
 ['Başkanlığa'],
 ['Bakanlığa','Danışma Kuruluna','Cumhuriyet başsavcılığına','Hâkimler ve Savcılar Kuruluna','Adalet komisyonuna'],
 'm. 15/1 uyarınca müdürlük tarafından sunulan hizmetler, istatistikler ve değerlendirmeler rapor hâlinde Başkanlığa sunulur.', fikra='1')

Q(K,'zor','madde','m15',
 '(2) Başkanlık tarafından yapılan değerlendirmeler doğrultusunda; sunulan hizmetlerin etkinliğinin artırılması için, mevzuat değişiklikleri de dâhil olmak üzere yapılması gereken çalışmalara ilişkin öneriler her yıl Bakanlığa sunulur.',
 CBK+' m. 15/2’ye göre, Başkanlık tarafından yapılan değerlendirmeler doğrultusunda, mevzuat değişiklikleri de dâhil olmak üzere yapılması gereken çalışmalara ilişkin öneriler ne zaman ve kime sunulur?',
 ['Her yıl Bakanlığa'],
 ['Her ay Başkanlığa','Her yıl Danışma Kuruluna','Altı ayda bir Bakanlığa','Üç yılda bir Cumhurbaşkanlığına','Her yıl Cumhuriyet başsavcılığına'],
 'm. 15/2 uyarınca Başkanlık değerlendirmeleri doğrultusunda mevzuat değişiklikleri dâhil yapılması gereken çalışmalara ilişkin öneriler her yıl Bakanlığa sunulur.', fikra='2')

Q(K,'orta','madde','m16',
 'müdürlüklerin yetki alanı, denetimi, adli destek görevlilerinin çalışma usul ve esasları bu Cumhurbaşkanlığı Kararnamesinin yayımı tarihinden itibaren altı ay içinde Bakanlıkça çıkarılan yönetmelikle düzenlenir.',
 CBK+' m. 16’ya göre, müdürlüklerin yetki alanı, denetimi ve adli destek görevlilerinin çalışma usul ve esasları Kararnamenin yayımı tarihinden itibaren - - - - içinde Bakanlıkça çıkarılan yönetmelikle düzenlenir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
 ['altı ay'],
 ['üç ay','dokuz ay','bir yıl','otuz gün','on beş gün'],
 'm. 16/1 uyarınca müdürlüklerin yetki alanı, denetimi ve adli destek görevlilerinin çalışma usul ve esasları Kararnamenin yayımı tarihinden itibaren altı ay içinde Bakanlıkça çıkarılan yönetmelikle düzenlenir.', fikra='1')

Q(K,'orta','madde','m3',
 '(3) Mağdurun, adli sürece etkin katılım ve adalete erişim için mevzuatın öngördüğü şartlara uygun olarak kendisine vekil tayin edilmesi ve adli yardımda bulunulması isteği derhal karşılanır.',
 CBK+' m. 3’e göre, mağdurun adli sürece etkin katılım ve adalete erişim için mevzuatın öngördüğü şartlara uygun olarak kendisine vekil tayin edilmesi ve adli yardımda bulunulması isteği ne şekilde karşılanır?',
 ['Derhal karşılanır'],
 ['Başvuruyu izleyen on beş gün içinde karşılanır','Soruşturma tamamlandıktan sonra karşılanır','Baro başkanlığının talebi üzerine karşılanır',
  'Mağdurun ekonomik durumu araştırıldıktan sonra karşılanır','Kovuşturma aşamasında karşılanır'],
 'm. 3/3 uyarınca mağdurun, mevzuatın öngördüğü şartlara uygun olarak kendisine vekil tayin edilmesi ve adli yardımda bulunulması isteği derhal karşılanır.', fikra='3')
