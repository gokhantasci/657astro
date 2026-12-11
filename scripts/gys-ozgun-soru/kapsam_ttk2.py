# Kapsam TTK2: 6102 sayılı TTK'da (icra:ttk-tbk) aktif sorusu olmayan Dördüncü Kitap Altıncı Kısım, Beşinci Kitap (Deniz Ticareti: gemi, donatan, kaptan)
# ve Altıncı Kitap (Sigorta Hukuku) ile Son Hükümler maddeleri
import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))


def alinti(kod, no, idxs=(0,)):
    d = mev(kod)
    m = next(x for x in d['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        f = m['fikralar'][i]
        f = re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        f = re.sub(r'\s*\([^()]*[\u2013\u2014][^()]*\)', '', f)
        parts.append(f.strip())
    t_ = ' '.join(parts)
    assert '\u2014' not in t_ and '\u2013' not in t_, (kod, no, t_)
    return t_


_n = [0]
COVER = set()


def t(sev, tur, nos, soru, dogru, yanlis, acik):
    """nos: [(madde, (fikra indeksleri))]"""
    _n[0] += 1
    kod = '6102'
    d = mev(kod)
    ms = []
    for no, _ in nos:
        COVER.add(no)
        if no not in ms:
            ms.append(no)
    lbl = '6102 s. Türk Ticaret Kanunu m. ' + ', '.join(ms)
    al = ' | '.join(alinti(kod, no, ix) for no, ix in nos)
    for s in dogru + yanlis + [soru, acik]:
        assert '\u2014' not in s and '\u2013' not in s, (_n[0], s)
    assert len(yanlis) >= 5, _n[0]
    assert len(set(dogru + yanlis)) == len(dogru + yanlis), _n[0]
    OUT.append({
        'id': 'kapsam-ttk2-%03d' % _n[0], 'kanun': 'icra', 'bolum': 'icra:ttk-tbk', 'seviye': sev, 'tur': tur,
        'surum': '2026-12-11', 'kaynakTuru': 'ozgun', 'madde': lbl,
        'maddeler': [dict(kanun='6102', madde=m) for m in ms],
        'kaynak': f"{d['ad']} ({lbl}); yerel resmî metin: {d['mevzuatUrl']}",
        'mevzuatUrl': d['mevzuatUrl'], 'mevzuatAlinti': al,
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95})


K = '6102 sayılı Türk Ticaret Kanunu’na göre'

# ---------------- Taşıma işleri komisyonculuğu (917-930) ----------------
t('kolay', 'madde', [('917', (0,))],
  f'{K}, taşıma işleri komisyonculuğu sözleşmesiyle komisyoncu aşağıdakilerden hangisini üstlenir?',
  ['Eşyanın taşıtılmasını'],
  ['Eşyanın bizzat taşınmasını', 'Eşyanın satışına aracılık etmeyi', 'Eşyanın depoda muhafazasını', 'Eşyanın kiralanmasına aracılık etmeyi', 'Taşıma aracının sahibi adına işletilmesini'],
  'TTK m. 917/1 uyarınca taşıma işleri komisyonculuğu sözleşmesiyle komisyoncu eşya taşıtmayı üstlenir; gönderen de kararlaştırılan ücreti ödeme borcu altına girer.')

t('kolay', 'madde', [('917', (1, 2))],
  f'{K}, taşıma işleri komisyonculuğuna ilişkin aşağıdaki ifadelerden hangileri doğrudur?',
  ['Bir ticari işletme faaliyetidir.', 'Özel hükümler saklı kalmak üzere taşıma sözleşmesi hükümleri kıyasen uygulanır.'],
  ['Esnaf faaliyeti sayılır.', 'Yalnız gerçek kişilerce yürütülebilir.', 'Bir serbest meslek faaliyetidir.', 'Taşıma sözleşmesi hükümleri hiçbir hâlde uygulanmaz.', 'Gönderen ücret ödeme borcu altına girmez.', 'Komisyoncu eşyayı bizzat taşımak zorundadır.'],
  'TTK m. 917/2 taşıma işleri komisyonculuğunu ticari işletme faaliyeti sayar; m. 917/3 uyarınca özel hükümler saklı kalmak üzere komisyonculuk ve eşyanın taşınması konularında taşıma sözleşmesi hükümleri de uygulanır.')

t('orta', 'madde', [('918', (0, 1, 2, 3, 4, 5))],
  f'{K}, eşyanın taşıtılması borcunun kapsamında aşağıdakilerden hangileri yer alır?',
  ['Taşıma araçlarını ve taşıma yolunu belirlemek', 'Taşımayı fiilen gerçekleştirecek taşıyıcıyı seçmek', 'Taşıyıcıya gerekli bilgi ve talimatı vermek', 'Gönderenin tazminat haklarını teminat altına almak'],
  ['Eşyanın satış bedelini belirlemek', 'Gönderilenin ödeme gücünü denetlemek', 'Eşyanın gümrük vergisini kendi hesabına ödemek', 'Taşıma ücretini taşıyıcı adına tahsil etmek', 'Eşyayı gönderilen adına kabul etmek'],
  'TTK m. 918/1 eşyanın taşıtılması borcunu taşıma işinin örgütlenmesi olarak tanımlar; araç ve yolun belirlenmesi, taşıyıcının seçilmesi, bilgi ve talimat verilmesi ile gönderenin tazminat haklarının teminat altına alınması bu borcun kapsamındadır.')

t('zor', 'madde', [('918', (6,))],
  f'{K}, taşıma işleri komisyoncusunun yükümlülüğüne eşyanın sigortalanması, ambalajlanması, işaretlenmesi ve gümrüklenmesi gibi edimler de girdiğinde, aksi öngörülmedikçe komisyoncu bu edimler bakımından ne ile yükümlüdür?',
  ['Bu edimlerin yerine getirilmesi için gereken sözleşmeleri yapmakla'],
  ['Bu edimleri bizzat yerine getirmekle', 'Bu edimlerin sonucunu garanti etmekle', 'Bu edimlerin giderlerini kendi malvarlığından karşılamakla', 'Bu edimleri taşıyıcı adına yerine getirmekle', 'Bu edimleri gönderilene devretmekle'],
  'TTK m. 918/2 uyarınca bu başkaca edimler komisyoncunun yükümlülük kapsamına girer; ancak aksi öngörülmedikçe komisyoncu yalnızca bu edimlerin yerine getirilmesi için gereken sözleşmeleri yapmakla yükümlüdür.')

t('orta', 'madde', [('918', (7, 8))],
  f'{K}, taşıma işleri komisyoncusunun edimlerini yerine getirirken uyması gereken kurallar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Gönderenin menfaatlerini gözetmek ve talimatlarına uymakla yükümlüdür.'],
  ['Gönderenin talimatına uymak zorunda değildir.', 'Yalnızca kendi menfaatini gözetmekle yükümlüdür.', 'Sözleşmeleri her hâlde gönderen adına yapmak zorundadır.', 'Gerekli sözleşmeleri yalnızca yazılı yetkiyle yapabilir.', 'Taşıyıcının menfaatini önceleyerek hareket eder.'],
  'TTK m. 918/3 uyarınca komisyoncu gerekli sözleşmeleri kendi adına veya yetki almışsa gönderen adına yapar; m. 918/4 uyarınca gönderenin menfaatlerini gözetmek ve talimatlarına uymakla yükümlüdür.')

t('zor', 'vaka-yorum', [('919', (1, 2, 3, 4, 5))],
  'Bir gönderen, eşyasını taşıtması için taşıma işleri komisyoncusuna vermiştir. Eşya yetersiz ambalajlanmış olup bu yüzden komisyoncu bir zarara uğramıştır. Gönderene bir kusur yüklenememektedir.\n**Buna göre gönderenin komisyoncuya karşı durumu aşağıdakilerden hangisidir?**',
  ['Kusuru olmasa da komisyoncunun giderlerini ve zararını karşılamakla yükümlüdür.'],
  ['Kusuru bulunmadığı için sorumlu tutulamaz.', 'Yalnızca ağır kusuru hâlinde sorumlu olur.', 'Zararın yarısını karşılamakla yükümlüdür.', 'Komisyoncunun zararını ancak hâkim kararıyla öder.', 'Yalnızca ambalaj bedelini geri ödemekle yükümlüdür.'],
  'TTK m. 919/2 uyarınca gönderen, kendisine kusur yüklenmese bile yetersiz ambalajlanma ve işaretlenmeden, tehlike hakkında yeterli bilgi verilmemesinden ve belgelerdeki eksiklik veya gerçeğe aykırılıktan kaynaklanan giderleri ve zararı karşılamakla yükümlüdür.')

t('kolay', 'madde', [('920', (0,))],
  f'{K}, taşıma işleri komisyoncusunun ücreti hangi anın gerçekleşmesi üzerine ödenir?',
  ['Eşyanın taşıyıcıya veya taşıyana teslimi'],
  ['Eşyanın varma yerine ulaşması', 'Eşyanın gönderilene teslimi', 'Sözleşmenin yapıldığı an', 'Taşıma belgesinin düzenlenmesinden otuz gün sonra', 'Taşımanın sona ermesinden sonra hesabın kesinleşmesi'],
  'TTK m. 920 uyarınca eşyanın taşıyıcıya veya taşıyana teslimi üzerine komisyoncunun ücreti ödenir.')

t('zor', 'vaka-yorum', [('921', (0,))],
  'Bir taşıma işleri komisyoncusu ile gönderen, taşıma giderlerini de içeren tek bir bedel üzerinde anlaşmıştır.\n**Buna göre komisyoncunun hukuki durumu aşağıdakilerden hangisi gibi değerlendirilir?**',
  ['Taşıyıcının hak ve yükümlülüklerine sahip olur.'],
  ['Gönderenin vekili sayılır.', 'Giderleri ayrıca isteme hakkını kaybeder.', 'Taşıma sorumluluğundan kurtulur.', 'Komisyoncu sıfatını kaybederek acente olur.', 'Taşıyıcının yardımcısı sayılır.'],
  'TTK m. 921 uyarınca ücret olarak taşıma giderlerini de içeren tek bedel kararlaştırılmışsa komisyoncu, taşımaya ilişkin olarak taşıyıcının veya taşıyanın hak ve yükümlülüklerine sahip olur; giderlerin ödenmesini ancak bunun olağan olduğu hâllerde isteyebilir.')

t('orta', 'madde', [('923', (0,))],
  f'{K}, taşıma işleri komisyoncusunun eşya üzerindeki hapis hakkı hangi alacakları kapsar?',
  ['Sözleşmeden doğan bütün alacakları için'],
  ['Yalnızca ücret alacağı için', 'Taşıyıcıya ödediği bedeller için', 'Yaptığı giderler için', 'Muaccel ücret alacağı için', 'Hapis hakkı tanınmamıştır.'],
  'TTK m. 923 uyarınca komisyoncu, sözleşmeden doğan bütün alacakları için Türk Medenî Kanununun 950 ilâ 953 üncü maddeleri uyarınca eşya üzerinde hapis hakkına sahiptir.')

t('orta', 'madde', [('926', (0,))],
  f'{K}, taşıma işleri komisyoncusu eşyanın taşınmasını bizzat üstlenirse aşağıdakilerden hangisi doğrudur?',
  ['Taşımadan doğan hak ve yükümlülükler bakımından taşıyıcı sayılır.'],
  ['Komisyoncu sıfatı sona erer ve sözleşme geçersiz olur.', 'Yalnızca olağan taşıma ücretini isteyebilir.', 'Gönderenin yazılı onayı olmadıkça bu hakkı kullanamaz.', 'Taşıma sorumluluğundan yararlanamaz.', 'Taşıma ücretinin yarısını isteyebilir.'],
  'TTK m. 926 uyarınca komisyoncu eşyanın taşınmasını bizzat üstlenebilir; bu hâlde taşıyıcı veya taşıyan sayılır ve kendi faaliyeti için isteyeceği ücretin yanı sıra olağan taşıma ücretini de isteyebilir.')

t('orta', 'madde', [('927', (0, 1))],
  f'{K}, taşıma işleri komisyoncusunun kendi hesabına yapılmış taşıma sözleşmesine dayanarak eşyayı başka bir gönderenin eşyasıyla birlikte taşıttığı hâlde aşağıdakilerden hangisi uygulanır?',
  ['Toplama yükün taşınması konusunda taşıyıcının hak ve yükümlülüklerine sahip olur.'],
  ['Bunun için her gönderenin ayrı ayrı onayı aranır.', 'Komisyoncu yalnızca ücret isteyebilir.', 'Toplama yük yasaktır ve taşıma geçersiz olur.', 'Komisyoncu hapis hakkını kaybeder.', 'Sorumluluk gönderenlere eşit oranda paylaştırılır.'],
  'TTK m. 927 komisyoncuya toplama yük hakkı tanır; bu hakkı kullanırsa toplama yükün taşınması konusunda taşıyıcının veya taşıyanın hak ve yükümlülüklerine sahip olur.')

t('zor', 'madde', [('928', (0, 1))],
  f'{K}, taşıma işleri komisyoncusunun zilyetliğinde bulunan malın zıyaından veya hasarından kaynaklanmayan bir zarardan sorumluluğuna ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Yalnızca kendisine düşen eşyanın taşıtılması yükümlülüğünü ihlal etmesi hâlinde sorumludur.'],
  ['Her hâlde kusursuz sorumludur.', 'Hiçbir hâlde sorumlu tutulamaz.', 'Tedbirli tacir özenine rağmen önlenemeyen zarardan da sorumludur.', 'Yalnızca kasten yol açtığı zarardan sorumludur.', 'Yalnızca taşıyıcının kusuru hâlinde sorumludur.'],
  'TTK m. 928/2 uyarınca komisyoncu, zilyetliğindeki malın zıyaından veya hasarından kaynaklanmayan zarardan yalnızca 918. madde uyarınca kendisine düşen bir yükümlülüğü ihlal etmesi hâlinde sorumludur; tedbirli bir tacirin göstereceği özene rağmen zarar önlenemeyecekse sorumluluktan kurtulur.')

t('orta', 'madde', [('929', (0, 1, 2, 3))],
  f'{K}, taşıma işleri komisyoncusu görevlerini yapmaları sırasındaki fiil ve ihmallerinden kendi fiil ve ihmali gibi kimler bakımından sorumludur?',
  ['Kendi adamları', 'Taşımanın yerine getirilmesi için yararlandığı kişiler'],
  ['Gönderenin adamları', 'Gönderilenin adamları', 'Taşıma sırasında eşyaya zarar veren üçüncü kişiler', 'Gümrük idaresinin görevlileri', 'Eşyanın sigortacısı'],
  'TTK m. 929 uyarınca komisyoncu, kendi adamlarının ve taşımanın yerine getirilmesi için yararlandığı kişilerin görevlerini yapmaları sırasındaki fiil ve ihmallerinden kendi fiil ve ihmali gibi sorumludur.')

t('orta', 'capraz-madde', [('930', (0,)), ('1420', (0,)), ('1482', (0,))],
  f'{K}, taşıma işleri komisyonculuğundan doğan istemlerin, sigorta sözleşmesinden doğan istemlerin (alacağın muaccel olduğu tarihten itibaren) ve sorumluluk sigortasında sigortacıya yöneltilecek tazminat istemlerinin zamanaşımı süreleri sırasıyla aşağıdakilerden hangisidir?',
  ['Bir yıl - iki yıl - on yıl'],
  ['Bir yıl - altı yıl - on yıl', 'İki yıl - bir yıl - altı yıl', 'Bir yıl - iki yıl - altı yıl', 'Altı ay - iki yıl - on yıl', 'İki yıl - altı yıl - on yıl'],
  'TTK m. 930 taşıma işleri komisyonculuğundan doğan istemleri bir yılda; m. 1420 sigorta sözleşmesinden doğan istemleri alacağın muaccel olduğu tarihten başlayarak iki yılda; m. 1482 sorumluluk sigortasında sigortacıya yöneltilecek tazminat istemlerini sigorta konusu olaydan itibaren on yılda zamanaşımına uğratır.')

# ---------------- Gemi (931-953) ----------------
t('orta', 'vaka-yorum', [('931', (0,))],
  'Kendiliğinden hareket etme imkânı bulunmayan, yedekte çekilerek suda kullanılan, yüzme özelliği olan ve pek küçük olmayan büyük bir yük dubası bulunmaktadır.\n**TTK bakımından bu araç aşağıdakilerden hangisi olarak değerlendirilir?**',
  ['Gemi sayılır; kendiliğinden hareket imkânı aranmaz.'],
  ['Gemi sayılmaz; kendi makinesiyle hareket etmesi şarttır.', 'Gemi sayılmaz; taşınır eşya olarak kabul edilir.', 'Sicile kayıtlıysa gemi sayılır, değilse sayılmaz.', 'Gemi sayılır; ancak denizde kullanılırsa.', 'Tonilato sınırını aşarsa gemi sayılır.'],
  'TTK m. 931/1 uyarınca tahsis edildiği amaç suda hareket etmesini gerektiren, yüzme özelliği bulunan ve pek küçük olmayan her araç, kendiliğinden hareket etmesi imkânı bulunmasa da gemi sayılır.')

t('orta', 'madde', [('931', (1,))],
  f'{K}, bir geminin ticaret gemisi sayılması bakımından hangi ölçüt esastır?',
  ['Suda ekonomik menfaat amacına tahsis veya fiilen kullanım'],
  ['Yük taşımacılığında kullanılması zorunluluğu', 'Donatanın tacir sıfatını taşıması zorunluluğu', 'Ticaret siciline kayıtlı bulunması zorunluluğu', 'Yabancı limanlara sefer yapması zorunluluğu', 'Belirli bir tonilatoyu aşması zorunluluğu'],
  'TTK m. 931/2 uyarınca suda ekonomik menfaat sağlama amacına tahsis edilen veya fiilen böyle bir amaç için kullanılan her gemi, kimin tarafından ve kimin adına veya hesabına kullanılırsa kullanılsın ticaret gemisi sayılır.')

t('zor', 'madde', [('932', (1,))],
  f'{K}, geminin teşkilatı, yükleme durumu, yakıtı, kumanyası, gemi adamlarının yeterliği ve sayısı bakımından yapacağı yolculuğun tehlikelerine karşı koyabilecek nitelikte olması hangi kavram içinde değerlendirilir?',
  ['Yola elverişlilik'],
  ['Denize elverişlilik', 'Yüke elverişlilik', 'Tamire değmezlik', 'Bağlama limanına elverişlilik', 'Bayrak çekmeye elverişlilik'],
  'TTK m. 932/2 uyarınca denize elverişli gemi, teşkilatı, yükleme durumu, yakıtı, kumanyası, gemi adamlarının yeterliği ve sayısı bakımından yapacağı yolculuğun tehlikelerine karşı koyabilecek niteliklere sahipse yola elverişli sayılır. Gövde, makine, kazan gibi esas kısımlara ilişkin ölçüt ise denize elverişliliktir (m. 932/1).')

t('zor', 'madde', [('932', (0, 2))],
  f'{K}, “denize elverişli” ve “yüke elverişli” kavramlarına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Gövde, genel donatım, makine ve kazan gibi esas kısımlar denize elverişliliğin ölçütüdür.', 'Soğutma tesisatı dâhil eşya taşımada kullanılan kısımların eşyanın kabulüne, taşınmasına ve muhafazasına elverişli olması yüke elverişliliği ifade eder.'],
  ['Gemi adamlarının sayısı denize elverişliliğin ölçütüdür.', 'Yükleme durumu yüke elverişliliğin tek ölçütüdür.', 'Tamamıyla anormal tehlikelere karşı koyabilmek de aranır.', 'Yakıt ve kumanya yüke elverişliliği belirler.', 'Denize elverişlilik yalnızca yeni inşa edilen gemiler için aranır.'],
  'TTK m. 932/1 denize elverişliliği esas kısımlar bakımından, m. 932/3 yüke elverişliliği eşya taşımada kullanılan kısımlar bakımından tanımlar; her iki tanımda da tamamıyla anormal tehlikeler hariç tutulmuştur.')

t('orta', 'madde', [('933', (0, 1, 2, 3))],
  f'{K}, tamir giderleri bakımından hangi hâlde gemi “tamire değmez gemi” sayılır?',
  ['Tamir giderleri geminin önceki değerinin dörtte üçünü aşacaksa'],
  ['Tamir giderleri geminin önceki değerinin yarısını aşacaksa', 'Tamir giderleri geminin önceki değerinin üçte ikisini aşacaksa', 'Tamir giderleri geminin önceki değerinin beşte dördünü aşacaksa', 'Tamir giderleri geminin önceki değerine eşit olacaksa', 'Tamir giderleri geminin önceki değerinin dörtte birini aşacaksa'],
  'TTK m. 933/1-b uyarınca tamir giderleri, eski ve yeni farkı gözetilmeksizin, geminin önceki değerinin dörtte üçünü aşacaksa gemi tamire değmez gemi sayılır.')

t('zor', 'vaka-yorum', [('933', (0, 1, 2, 3))],
  'Denize elverişsiz hâle gelen bir gemi, bulunduğu yerde hiç tamir edilememektedir ve tamir edilebileceği bir limana da götürülememektedir.\n**TTK bakımından bu gemi aşağıdakilerden hangisi olarak nitelenir?**',
  ['Tamir kabul etmez gemi'],
  ['Tamire değmez gemi', 'Yola elverişsiz gemi', 'Yüke elverişsiz gemi', 'Terk edilmiş gemi', 'Müşterek avaryaya uğramış gemi'],
  'TTK m. 933/1-a uyarınca tamiri hiç veya bulunduğu yerde mümkün değilse ve tamir edilebileceği bir limana götürülemezse gemi tamir kabul etmez gemi sayılır. Tamire değmez gemi ise tamir giderlerinin önceki değerin dörtte üçünü aşması hâlidir.')

t('kolay', 'madde', [('934', (0,))],
  f'{K}, aşağıdakilerden hangileri “gemi adamları” kavramına dâhil değildir?',
  ['Geminin sigortacısı', 'Geminin yükleyicisi', 'Gemi acentesi'],
  ['Kaptan', 'Gemi zabitleri', 'Tayfalar', 'Gemide çalıştırılan aşçı', 'Gemide çalıştırılan makine personeli'],
  'TTK m. 934 uyarınca gemi adamları kaptan, gemi zabitleri, tayfalar ve gemide çalıştırılan diğer kişilerdir; sigortacı, yükleyici ve gemi acentesi bu kavrama girmez.')

t('orta', 'madde', [('936', (0,)), ('937', (1,))],
  f'{K}, gemilerin hukuki niteliğine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Sicile kayıtlı olup olmadıklarına bakılmaksızın bütün gemiler taşınır eşyadandır.'],
  ['Yalnızca sicile kayıtlı gemiler taşınır eşyadandır.', 'Bütün gemiler taşınmaz sayılır.', 'Yapı hâlindeki gemiler taşınır sayılmaz.', 'Gemi sicilleri tapu sicilinin bir parçasıdır.', 'Gemiler yalnızca Türk Medenî Kanununun miras hükümleri bakımından taşınırdır.'],
  'TTK m. 936 uyarınca sicile kayıtlı olup olmadıklarına bakılmaksızın bütün gemiler taşınır eşyadandır. m. 937/2 yalnızca belirli Türk Medenî Kanunu hükümlerinin uygulanmasında yapı hâlinde veya tamamlanmış gemileri taşınmaz, gemi sicillerini ise tapu sicili yerine geçen sicil olarak kabul eder.')

t('orta', 'madde', [('938', (0,))],
  f'{K}, geminin ilk Türk malikinin gemiye vereceği ada ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Serbestçe seçilir; başka gemi adlarından farklı olmalıdır.'],
  ['Yalnızca yetkili makamca belirlenir ve tescil edilir.', 'Türkçe sözcüklerden oluşmak zorundadır.', 'Aynı ad birden fazla gemiye verilebilir.', 'Sicil müdürlüğünce verilen numaradan ibarettir.', 'Bağlama limanının adıyla aynı olmalıdır.'],
  'TTK m. 938/1 uyarınca geminin ilk Türk maliki gemiye dilediği adı vermekte serbesttir; şu kadar ki seçilen ad karıştırılmaya yol açmayacak şekilde başka gemilerin adlarından farklı olmalıdır.')

t('orta', 'madde', [('939', (0,))],
  f'{K}, sicile kayıtlı bir geminin hangi bilgilerinin geminin üzerine silinmez, bozulmaz ve kolayca okunacak harflerle yazılması zorunludur?',
  ['Adı bordanın her iki yanına, adı ile bağlama limanı kıçına'],
  ['Adı yalnızca kıçına, bağlama limanı bordaya', 'Yalnızca sicil numarası bordanın bir yanına', 'Donatanın adı bordanın her iki yanına', 'Adı ile sicil numarası pruvaya', 'Adı ve bayrağı yalnızca bordanın sancak tarafına'],
  'TTK m. 939 uyarınca sicile kayıtlı bir geminin bordasının her iki tarafına adı, kıçına da adı ile bağlama limanı silinmez, bozulmaz ve kolayca okunacak harflerle yazılır.')

t('zor', 'vaka-yorum', [('940', (1, 2, 3, 4, 5))],
  'Paylı mülkiyet hâlinde bir gemi dört kişiye aittir. Payların yüzde altmışı Türk vatandaşı iki kişiye, yüzde kırkı yabancı uyruklu iki kişiye aittir.\n**Buna göre geminin durumu aşağıdakilerden hangisidir?**',
  ['Payların çoğunluğu Türk vatandaşına ait olduğundan Türk gemisi sayılır.'],
  ['Maliklerin yarısı yabancı olduğundan Türk gemisi sayılmaz.', 'Tüm maliklerin Türk vatandaşı olması gerektiğinden Türk gemisi sayılmaz.', 'Yalnızca payların dörtte üçü Türk vatandaşına aitse Türk gemisi sayılır.', 'Türk vatandaşlarının oy çoğunluğu bulunmadığından Türk gemisi sayılmaz.', 'Türk gemisi sayılması için ticaret siciline kayıt şartı aranır.'],
  'TTK m. 940/2 yalnız Türk vatandaşının malik olduğu gemiyi Türk gemisi sayar; m. 940/3-a uyarınca paylı mülkiyet hâlinde payların çoğunluğunun Türk vatandaşı olması şartıyla gemi Türk gemisi sayılır.')

t('zor', 'madde', [('940', (6, 8))],
  f'{K}, Türk ticaret şirketlerine ait gemilerin Türk gemisi sayılması için aşağıdaki şartlardan hangileri bir arada aranır?',
  ['Şirketi yönetmeye yetkili olanların çoğunluğunun Türk vatandaşı olması', 'Şirket sözleşmesine göre oy çoğunluğunun Türk ortaklarda bulunması'],
  ['Şirketin yalnızca Türk vatandaşlarınca kurulmuş olması', 'Şirket sermayesinin tamamının Türk ortaklara ait olması', 'Yönetim organı üyelerinin tamamının Türk vatandaşı olması', 'Şirket merkezinin bağlama limanında bulunması', 'Şirketin ticaret siciline kayıtlı gemisinin yüz tonilatodan büyük olması'],
  'TTK m. 940/4-b uyarınca Türk ticaret şirketlerine ait gemiler, şirketi yönetmeye yetkili olanların çoğunluğunun Türk vatandaşı olması ve şirket sözleşmesine göre oy çoğunluğunun Türk ortaklarda bulunması şartıyla Türk gemisi sayılır.')

t('zor', 'madde', [('941', (0,))],
  f'{K}, bir Türk gemisinin Türk Bayrağı çekme hakkını kaybedeceği kişilere kendi adlarına işletilmek üzere bırakılması hâlinde, yabancı bayrak çekmesine izin verilebilmesi için bırakma süresi en az ne kadar olmalıdır?',
  ['Bir yıl'],
  ['Altı ay', 'İki yıl', 'Üç yıl', 'Üç ay', 'Beş yıl'],
  'TTK m. 941/1 uyarınca Türk gemisi, kendilerine ait olduğu takdirde Türk Bayrağı çekme hakkını kaybedeceği kişilere en az bir yıl süreyle kendi adlarına işletilmek üzere bırakılmışsa, malikin istemi üzerine bırakma süresince yabancı bayrak çekmesine izin verilebilir.')

t('zor', 'madde', [('942', (0,))],
  f'{K}, bir geminin Türk Bayrağı çekme hakkı için aranan şartlardan birinin ortadan kalkması ve bunun gecikmeksizin bildirilmesi hâlinde, gemiye en çok ne kadar süre için daha Türk Bayrağı çekme izni verilebilir?',
  ['Altı ay'],
  ['Üç ay', 'Bir yıl', 'On beş gün', 'Bir ay', 'İki yıl'],
  'TTK m. 942 uyarınca şartlardan birinin ortadan kalkmasıyla gemi Türk Bayrağı çekme hakkını kaybeder; bu durum gecikmeksizin bildirilir ve en çok altı ay için daha geminin Türk Bayrağı çekmesine izin verilebilir.')

t('orta', 'madde', [('943', (0, 1, 2))],
  f'{K}, gemi tasdiknamesine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Geminin Türk Bayrağını çekme hakkını ispat eder.', 'Alınmadıkça Türk Bayrağını çekme hakkı kullanılamaz.', 'Yolculuk sırasında devamlı olarak gemide bulundurulur.'],
  ['Yalnızca yabancı limanlarda yolculuk yapan gemiler için düzenlenir.', 'Geminin sicil kaydının yerine geçerek tapu sicilini sona erdirir.', 'Bir yıl sonunda kendiliğinden geçerliliğini yitirir.', 'Yalnızca donatanın işyerinde saklanır.', 'Her yolculuk için yeniden düzenlenir.'],
  'TTK m. 943 uyarınca Türk Bayrağını çekme hakkı gemi tasdiknamesi ile ispat olunur; tasdikname alınmadıkça bu hak kullanılamaz; tasdikname, onaylı özeti veya bayrak şahadetnamesi yolculuk sırasında devamlı olarak gemide bulundurulur.')

t('zor', 'madde', [('944', (0,))],
  f'{K}, Türkiye dışında bulunan bir gemi Türk Bayrağını çekme hakkını elde ederse, bulunduğu yerdeki Türk konsolosunca düzenlenen bayrak şahadetnamesi düzenlendiği günden itibaren en çok ne kadar süre için geçerlidir?',
  ['Bir yıl'],
  ['Altı ay', 'İki yıl', 'Üç ay', 'Üç yıl', 'On sekiz ay'],
  'TTK m. 944/1 uyarınca bayrak şahadetnamesi gemi tasdiknamesi yerine geçer ve düzenlendiği günden itibaren ancak bir yıl için geçerlidir.')

t('zor', 'madde', [('945', (0,))],
  f'{K}, gemi tasdiknamesine ve bayrak şahadetnamesine ihtiyaç olmaksızın Türk Bayrağı çekebilen gemiler bakımından aşağıdaki büyüklük ölçütlerinden hangisi doğrudur?',
  ['On sekiz gros tonilatodan küçük gemiler'],
  ['Elli gros tonilatodan küçük gemiler', 'On gros tonilatodan küçük gemiler', 'Yüz gros tonilatodan küçük gemiler', 'Beş gros tonilatodan küçük gemiler', 'Yirmi beş gros tonilatodan küçük gemiler'],
  'TTK m. 945 uyarınca on sekiz gros tonilatodan küçük gemiler ile m. 935/2-a bendinde yazılı gemiler, gemi tasdiknamesine ve bayrak şahadetnamesine ihtiyaç olmaksızın Türk Bayrağı çekebilirler.')

t('kolay', 'madde', [('946', (0,))],
  f'{K}, bir geminin bağlama limanı aşağıdakilerden hangisidir?',
  ['O gemiye ait seferlerin yönetildiği yer'],
  ['Geminin inşa edildiği tersane', 'Geminin ilk sicile kaydedildiği liman', 'Geminin yükünü en çok boşalttığı liman', 'Kaptanın ikametgâhının bulunduğu yer', 'Geminin yılın çoğunda demirli bulunduğu liman'],
  'TTK m. 946 uyarınca bir geminin bağlama limanı o gemiye ait seferlerin yönetildiği yerdir.')

t('zor', 'madde', [('952', (0,))],
  f'{K}, Türk Bayrağı çekme hakkı olmadığı hâlde bayrak çeken veya tasdikname ve şahadetname almadan bayrak çeken geminin kaptanına ilişkin cezai hükümlerin işlendiği yer bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yabancı ülkede veya açık denizde işlenseler de cezalandırılır.'],
  ['Türk limanlarında işlenen fiiller cezalandırılır.', 'Türk vatandaşınca işlenen fiiller cezalandırılır.', 'Açık denizde işlenen fiiller cezalandırılmaz.', 'Yabancı ülkede işlenenler şikâyete bağlıdır.', 'Bağlama limanında işlenen fiiller cezalandırılır.'],
  'TTK m. 952 uyarınca 947 ve 948. maddelerde öngörülen fiiller yabancı bir ülkede veya açık denizde bir Türk veya yabancı tarafından işlenmiş olsa bile cezalandırılır.')

# ---------------- Donatan ve donatma iştiraki (1061-1087) ----------------
t('kolay', 'madde', [('1061', (0,))],
  f'{K}, donatan kime denir?',
  ['Gemisini menfaat sağlamak amacıyla suda kullanan gemi malikine'],
  ['Gemiyi inşa eden tersane sahibine', 'Gemiyi yalnızca kiraya veren kişiye', 'Gemideki yükün sahibine', 'Gemiyi sevk ve idare eden kişiye', 'Geminin sigorta ettirenine'],
  'TTK m. 1061/1 uyarınca donatan, gemisini menfaat sağlamak amacıyla suda kullanan gemi malikine denir.')

t('orta', 'vaka-yorum', [('1061', (1,))],
  'Bir şirket, malik olmadığı bir gemiyi menfaat sağlamak amacıyla suda kendi adına kaptan aracılığıyla kullanmaktadır.\n**Bu şirketin üçüncü kişilerle ilişkilerindeki durumu aşağıdakilerden hangisidir?**',
  ['Donatan sayılır.'],
  ['Yalnızca gemi acentesi sayılır.', 'Donatan sayılabilmesi için gemiyi satın alması gerekir.', 'Geminin maliki ile birlikte donatan sayılmaz.', 'Yalnızca taşıyan sayılır, donatan sayılmaz.', 'Gemi müdürü sayılır.'],
  'TTK m. 1061/2 uyarınca kendisinin olmayan bir gemiyi menfaat sağlamak amacıyla suda kendi adına bizzat veya kaptan aracılığıyla kullanan kişi, üçüncü kişilerle olan ilişkilerinde donatan sayılır.')

t('zor', 'madde', [('1062', (0,))],
  f'{K}, donatan aşağıdaki kişilerden hangilerinin görevlerini yerine getirirken işledikleri kusur sonucunda üçüncü kişilere verdiği zararlardan sorumludur?',
  ['Gemi adamları', 'Zorunlu danışman kılavuz', 'İsteğe bağlı kılavuz'],
  ['Yükleyicinin işçileri', 'Gemi acentesinin çalışanları', 'Liman işletmesinin personeli', 'Yük sigortacısının eksperleri', 'Gönderilenin temsilcileri'],
  'TTK m. 1062/1 uyarınca donatan, gemi adamlarının, zorunlu danışman kılavuzun veya isteğe bağlı kılavuzun görevlerini yerine getirirken işledikleri kusur sonucunda üçüncü kişilere verdiği zararlardan sorumludur.')

t('orta', 'madde', [('1063', (0,))],
  f'{K}, donatan aleyhine bu sıfatı dolayısıyla açılacak davada, genel yetkili mahkemenin yanında hangi yer mahkemesinde de dava açılabilir?',
  ['Geminin bağlama limanının bulunduğu yer mahkemesinde'],
  ['Geminin inşa edildiği yer mahkemesinde', 'Yükün boşaltıldığı limanın bulunduğu yer mahkemesinde', 'Geminin kazaya uğradığı yer mahkemesinde', 'Kaptanın ikametgâhının bulunduğu yer mahkemesinde', 'Geminin sigortalandığı yer mahkemesinde'],
  'TTK m. 1063 uyarınca donatan aleyhine, bu sıfatı dolayısıyla herhangi bir alacaktan dolayı geminin bağlama limanının bulunduğu yer mahkemesinde de dava açılabilir.')

t('orta', 'madde', [('1064', (0, 1))],
  f'{K}, donatma iştirakine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Paylı mülkiyetteki gemi sözleşmeyle tüm paydaşlar adına işletilirse iştirak vardır.'],
  ['Tek kişinin malik olduğu gemi için de iştirak kurulabilir.', 'Geminin maliki ticaret şirketleri için de iştirak hükümleri uygulanır.', 'İştirak yalnızca elbirliği mülkiyetinde kurulabilir ve sözleşme aranmaz.', 'İştirak için paydaşlar arasında sözleşme yapılması gerekmez.', 'İştirak yalnızca geminin kiracıları tarafından kurulabilir.'],
  'TTK m. 1064/1 birden çok kişinin paylı mülkiyet şeklinde malik oldukları gemiyi, menfaat sağlamak amacıyla aralarındaki sözleşme gereğince hepsi adına ve hesabına suda kullanmalarını donatma iştiraki sayar; m. 1064/2 tek başına gemi maliki ticaret şirketlerine bu hükümleri uygulamaz.')

t('orta', 'madde', [('1065', (0,))],
  f'{K}, donatma iştirakinin yapılmasını izleyen en çok kaç gün içinde iştirak ticaret ve gemi sicillerine tescil edilir?',
  ['On beş gün'],
  ['Yedi gün', 'On gün', 'Otuz gün', 'Kırk beş gün', 'İki ay'],
  'TTK m. 1065/1 uyarınca donatma iştirakinin yapılmasını izleyen on beş gün içinde iştirak ticaret ve gemi sicillerine tescil edilir.')

t('zor', 'madde', [('1065', (1, 2, 3, 4, 5, 6, 7))],
  f'{K}, donatma iştirakinin tescilinde ticaret ve gemi sicillerine aşağıdakilerden hangisi kaydedilmez?',
  ['Paydaş donatanların borç durumu', 'Gemi alacaklılarının listesi', 'Geminin sigorta bedeli'],
  ['Paydaş donatanların yerleşim yerleri ve vatandaşlıkları', 'İştirakin unvanı ve merkezi', 'İştirakin konusu', 'Her paydaş donatanın gemi payının miktarı', 'İştiraki temsile yetkili kişilerin imza yetkisinin biçimi'],
  'TTK m. 1065/2 uyarınca paydaş donatanların adları, yerleşim yerleri ve vatandaşlıkları, iştirakin unvanı ve merkezi, konusu, her paydaşın pay miktarı ile temsile yetkili kişilerin ad ve soyadları ve imza yetkisinin biçimi kaydedilir.')

t('orta', 'madde', [('1066', (0,))],
  f'{K}, paydaş donatanlar arasındaki hukuki ilişkiler ile donatma iştirakinin temsili öncelikle neye tabidir?',
  ['Paydaşlar arasındaki sözleşme hükümlerine'],
  ['Gemi müdürünün kararlarına', 'Kaptanın talimatlarına', 'Ticaret sicil müdürlüğünün düzenlemelerine', 'Geminin bağlama limanındaki mahkemenin kararlarına', 'Deniz ticaretine ilişkin ticari teamüle'],
  'TTK m. 1066 uyarınca paydaş donatanlar arasındaki hukuki ilişkiler ile iştirakin temsili, paydaşlar arasındaki sözleşme hükümlerine tabidir; sözleşmede hüküm bulunmayan durumlarda 1067 ilâ 1087. maddeler uygulanır.')

t('zor', 'madde', [('1067', (0, 1))],
  f'{K}, donatma iştirakinde aşağıdaki kararlardan hangileri oybirliği ile alınır?',
  ['İştirak sözleşmesinin değiştirilmesine ilişkin kararlar', 'Sözleşmeye aykırı kararlar', 'İştirakin amacına yabancı kararlar'],
  ['İştirakin olağan işlerinin yürütülmesine ilişkin kararlar', 'Gemi müdürünün görevden alınmasına ilişkin karar', 'İştirakin feshine ilişkin karar', 'Gemi müdürünün hesap vermesine ilişkin karar', 'Kazancın dağıtılmasına ilişkin karar'],
  'TTK m. 1067/1 iştirak işlerinin paydaş donatanların oy çoğunluğu ile alacakları kararlara göre yürütüleceğini; m. 1067/2 ise iştirak sözleşmesinin değiştirilmesine ilişkin veya sözleşmeye aykırı ya da iştirakin amacına yabancı kararların oybirliği ile alınacağını belirtir.')

t('orta', 'madde', [('1068', (0, 1, 2))],
  f'{K}, donatma iştirakinde gemi müdürüne ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Oy çoğunluğu ile atanabilir.', 'Paydaş olmayan kişinin atanması için oybirliği şarttır.', 'Atanması ve görevden alınması sicillere tescil olunur.'],
  ['Atanması için daima oybirliği aranır.', 'Görevden alınması için mahkeme kararı gerekir.', 'Görevden alınması paydaşların oybirliğine bağlıdır.', 'Gemi müdürü paydaş donatanlar arasından seçilir.', 'Atanması gemi sicline tescil olunur, ticaret siciline olunmaz.'],
  'TTK m. 1068 uyarınca gemi müdürü oy çoğunluğu ile atanabilir; paydaş olmayan müdür için oybirliği şarttır; sözleşmeden doğan hakları saklı kalmak üzere her zaman oy çoğunluğuyla görevden alınabilir; atanması ve görevden alınması ticaret ve gemi sicillerine tescil olunur.')

t('zor', 'madde', [('1069', (0,))],
  f'{K}, gemi müdürünün yönetim yetkisi bakımından hangi işler için önceden donatma iştirakinin kararının alınması gerekir?',
  ['Olağanüstü tamirler', 'Kaptanın atanması', 'Kaptanın görevden alınması'],
  ['Geminin yakıt ve kumanya ihtiyacının karşılanması', 'Olağan bakım ve onarım işleri', 'Gemi adamlarına ücret ödenmesi', 'İştirak defterinin tutulması', 'Paydaşlara bilgi verilmesi'],
  'TTK m. 1069/1 uyarınca gemi müdürünün yönetme hakkı m. 1070’e tabidir; ancak olağanüstü tamirler veya kaptanın atanması ve görevden alınması için önceden donatma iştirakinin kararının alınması gerekir.')

t('zor', 'vaka-yorum', [('1070', (1,))],
  'Bir donatma iştirakinde paydaş donatanlardan biri, gemi kaptanına gemiyi belirli bir limana yöneltmesi yönünde talimat vermiştir. Gemi müdürü bu talimata uyulmamasını istemektedir.\n**TTK’ya göre kaptanın durumu aşağıdakilerden hangisidir?**',
  ['Yalnızca gemi müdürünün emir ve talimatlarına uymakla yükümlüdür; paydaş donatanın talimatına uymak zorunda değildir.'],
  ['Her paydaş donatanın talimatına uymakla yükümlüdür.', 'Paydaşların çoğunluğunun talimatına uymak zorundadır.', 'Hem müdürün hem paydaşların talimatına eşit ölçüde uyar.', 'Yalnızca iştirak sözleşmesinde gösterilen paydaşın talimatına uyar.', 'Talimata uyup uymamakta tamamen serbesttir.'],
  'TTK m. 1070/2 uyarınca kaptan, sadece gemi müdürünün emir ve talimatlarına uymakla yükümlü olup paydaş donatanlardan herhangi birinin vereceği talimata uymak zorunda değildir.')

t('zor', 'madde', [('1070', (0, 3))],
  f'{K}, gemi müdürü kendisine özel bir yetki verilmedikçe aşağıdakilerden hangilerini yapamaz?',
  ['İştirak adına kambiyo taahhüdünde bulunmak', 'İştirak adına ödünç para almak', 'Gemiyi satmak veya rehnetmek suretiyle tasarrufta bulunmak'],
  ['Geminin donatılması ve bakımı için sözleşme yapmak', 'İşlerden doğan davalarda iştiraki temsil etmek', 'İşler dolayısıyla ödenen paraları toplamak', 'Olağan işlerin gerektirdiği hukuki tasarrufları yapmak', 'Üçüncü kişilerle olağan işlemleri gerçekleştirmek'],
  'TTK m. 1070/1 gemi müdürünü olağan işlerin gerektirdiği işlem ve tasarruflar ile paraları toplamaya yetkili kılar; m. 1070/4 ise özel yetki olmadıkça kambiyo taahhüdü, ödünç para alma ve gemi veya payları satma ya da rehnetmeyi yasaklar.')

t('orta', 'madde', [('1072', (0,))],
  f'{K}, gemi müdürünün kanuni temsil yetkisinin donatma iştirakince sınırlandırılması kimlere karşı ileri sürülebilir?',
  ['İşlemin yapıldığı anda sınırlamayı bilen üçüncü kişilere'],
  ['Bütün üçüncü kişilere', 'Yalnızca ticaret siciline tescilli üçüncü kişilere', 'Yalnızca sınırlamayı bilmesi gereken üçüncü kişilere', 'İşlemden sonra sınırlamayı öğrenen üçüncü kişilere', 'Yalnızca iştirakin paydaşlarına'],
  'TTK m. 1072 uyarınca gemi müdürünün kanuni temsil yetkisinin sınırlandırılması, donatma iştiraki tarafından ancak işlemin yapıldığı anda bunu bilen üçüncü kişilere karşı ileri sürülebilir.')

t('orta', 'madde', [('1074', (0,))],
  f'{K}, donatma iştirakinde gemi müdürünün defter ve belgelere ilişkin yükümlülüğü aşağıdakilerden hangisidir?',
  ['İştirak işlerine ilişkin ayrı bir defter tutmak ve belgeleri düzenli şekilde saklamak'],
  ['İştirak işlerini ticari defterlere işlemekle yetinmek', 'Defteri yalnızca takvim yılı sonunda düzenlemek', 'Belgeleri yalnızca mahkeme isterse saklamak', 'Defteri sicil müdürlüğünde saklamak', 'Yalnızca aldığı belgeleri saklamak, verdiklerinin suretini tutmamak'],
  'TTK m. 1074 uyarınca gemi müdürü, iştirak işlerine ilişkin ayrı bir defter tutmak ve iştirak işleri dolayısıyla aldığı belgeleri ve verdiği belgelerin suretlerini düzenli bir şekilde saklamak zorundadır.')

t('zor', 'madde', [('1075', (1,))],
  f'{K}, donatma iştirakinde gemi müdürünün hesap vermesine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Hesap her zaman istenebilir; çoğunluk onayı karşı oyluların itirazını düşürmez.'],
  ['Hesap takvim yılı sonunda istenebilir; çoğunluk onayı itirazı düşürür.', 'Çoğunluğun onayı bütün paydaşlar bakımından kesin sonuç doğurur.', 'Hesap verme mahkeme kararıyla istenebilir; onay itirazı düşürür.', 'Hesabın onaylanması için oybirliği gerekir; itiraz hakkı düşer.', 'Karşı oy veren paydaş üç ay içinde itiraz edebilir; hesap sonra istenir.'],
  'TTK m. 1075/2 uyarınca gemi müdürünün hesap vermesine her zaman karar verilebilir; verilen hesabın çoğunlukça onaylanması ve işlerin uygun bulunması, karara karşı oy verenlerin itiraz haklarını düşürmez.')

t('orta', 'madde', [('1076', (0, 1)), ('1077', (0,))],
  f'{K}, donatma iştirakinde kazancın ve zararın dağıtılması ile giderlere katılma bakımından aşağıdakilerden hangisi doğrudur?',
  ['Kazanç, zarar ve giderler payları oranında; hesap yıl sonunda yapılır.'],
  ['Kazanç ve zarar eşit dağıtılır; hesap yıl sonunda yapılır.', 'Giderlere yalnızca gemi müdürü katılır; hesap yıl sonunda yapılır.', 'Kazanç ve zarar paya göre dağıtılır; hesap altı ayda bir yapılır.', 'Kazanç paya göre, zarar eşit dağıtılır; hesap yıl sonunda yapılır.', 'Kazanç ve zarar paya göre dağıtılır; hesap yalnızca fesihte yapılır.'],
  'TTK m. 1076 uyarınca iştirakin kazancı ve zararı paydaşlara gemideki paylarına göre dağıtılır, hesap takvim yılı sonunda yapılır; m. 1077/1 uyarınca giderlere de paylar oranında katılınır.')

t('zor', 'vaka-yorum', [('1077', (1,))],
  'Bir donatma iştirakinde paydaş A, kendisine düşen gider payını ödemeyince diğer paydaşlar bu tutarı A hesabına avans olarak vermiştir.\n**A’nın temerrüt faizi ödeme yükümlülüğü ne zaman başlar?**',
  ['Avansların verildiği tarihten itibaren'],
  ['Gider payının ihtarla istendiği tarihten itibaren', 'Takvim yılının sonundan itibaren', 'Avansın iadesi için dava açıldığı tarihten itibaren', 'İştirakin kararla fesih tarihinden itibaren', 'Gemi müdürünün hesap verdiği tarihten itibaren'],
  'TTK m. 1077/2 uyarınca paydaşın gider payını ödememesi hâlinde bu paranın diğer paydaşlarca onun hesabına avans verilmesi durumunda borçlu paydaşın temerrüt faizi ödeme yükümlülüğü avansların verildiği tarihten itibaren başlar.')

t('orta', 'capraz-madde', [('1078', (0, 1)), ('1084', (0,)), ('1085', (0,))],
  f'{K}, aşağıdakilerden hangisi donatma iştirakinin sona ermesine sebep olur?',
  ['İştirak hakkında iflasın açılması'],
  ['Paydaş donatanlardan birinin ölümü', 'Paydaş donatanlardan birinin iflası', 'Paydaş donatanlardan birinin payını devretmesi', 'Paydaşlardan birinin şahsında herhangi bir değişiklik meydana gelmesi', 'Paydaşlardan birinin gemideki payının cebrî icra yoluyla satılması'],
  'TTK m. 1084 iştirak hakkında iflasın açılmasını sona erme sebebi sayar; m. 1085 paydaşlardan birinin ölümü veya iflasının, m. 1078 ise paydaşın şahsındaki değişikliğin iştirakin sona ermesine sebep olmayacağını belirtir.')

t('orta', 'madde', [('1080', (0,))],
  f'{K}, deniz alacaklarından sorumluluğun sınırlandırılmasıyla ilgili hükümler saklı kalmak üzere paydaş donatanlar iştirakin borçlarından dolayı üçüncü kişilere karşı nasıl sorumludur?',
  ['İştirak payları oranında şahsen sorumludurlar.'],
  ['Müteselsilen sorumludurlar.', 'Yalnızca iştirak malvarlığı ile sorumludurlar.', 'Eşit paylarla sorumludurlar.', 'Yalnızca gemi müdürü sorumludur.', 'Yalnızca çoğunluk paydaşları sorumludur.'],
  'TTK m. 1080 uyarınca paydaş donatanlar, iştirakin borçlarından dolayı üçüncü kişilere karşı iştirak payları oranında şahsen sorumludurlar.')

t('zor', 'vaka-yorum', [('1081', (0,))],
  'Bir paydaş donatan iştirak payını devretmiş, ancak devri diğer donatanlara veya gemi müdürüne bildirmemiştir. Bildirimden önce doğan borçlar için diğer paydaşlar kendisine başvurmak istemektedir.\n**Devreden paydaşın durumu nedir?**',
  ['Bildirmedikçe paydaş sayılır ve önceki borçlardan sorumlu olur.'],
  ['Devirden sonra hiçbir borçtan sorumlu olmaz.', 'Yalnızca devralan kişi borçlardan sorumlu olur.', 'Devir hükümsüz sayılır ve paydaşlık sürer.', 'Bildirim yapılmadığı için zararın yarısından sorumludur.', 'Mahkeme kararına kadar yalnızca devralan sorumludur.'],
  'TTK m. 1081/1 uyarınca iştirak payını devreden paydaş, iktisap edenle birlikte devri diğer donatanlara veya gemi müdürüne bildirmedikçe onlarla olan ilişkilerinde paydaş sayılır ve bildirimden önce doğan bütün borçlardan paydaş sıfatıyla sorumlu olur.')

t('orta', 'madde', [('1082', (0,))],
  f'{K}, donatma iştirakinin feshine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Çoğunluk kararıyla fesih olunur; geminin devri kararı da fesih sayılır.'],
  ['Fesih ancak oybirliği kararıyla mümkündür; devir fesih sayılmaz.', 'Fesih için mahkeme kararı gerekir; devir kararı fesih sayılmaz.', 'Fesih kararını gemi müdürü verir; devir kararı fesih sayılmaz.', 'Fesih yalnızca takvim yılı sonunda yapılır; devir fesih sayılmaz.', 'Fesih çoğunlukla olur; geminin devri kararı fesih sayılmaz.'],
  'TTK m. 1082 uyarınca donatma iştiraki çoğunluk kararı ile fesih olunabilir; geminin devri hakkındaki karar da iştirakin feshi kararı hükmündedir.')

t('zor', 'madde', [('1083', (0, 3))],
  f'{K}, iştirakten çıkmak isteyen paydaşın hakları bakımından aşağıdakilerden hangisi doğrudur?',
  ['Haklı sebeple çıkmasına izin istenir; verilmezse feshi mahkemeden istenir.'],
  ['Gerekçe göstermeden her zaman iştirakten çıkabilir.', 'Haklı sebep olsa bile iştirakten çıkması mümkün değildir.', 'Çıkma hakkını yalnızca iştirak sözleşmesi tanıyabilir.', 'Çıkma hakkının paydaş aleyhine sınırlandırılması geçerlidir.', 'Haklı sebep yalnızca paydaşın ölümü hâlinde söz konusudur.'],
  'TTK m. 1083/1 uyarınca her paydaş, haklı sebebe dayanarak iştirakten çıkmasına izin verilmesini isteyebilir; izin verilmezse mahkemeden iştirakin feshini isteyebilir. m. 1083/4 uyarınca paydaşlar aleyhine değiştirilmesi sonucunu doğuran sözleşme şartları geçersizdir.')

t('orta', 'madde', [('1086', (0,))],
  f'{K}, donatma iştirakinin feshi yahut geminin devri kararlaştırıldığında gemi nasıl satılır?',
  ['Açık artırmayla'],
  ['Pazarlıkla', 'Paydaşlar arasında kura çekilerek', 'Kapalı teklif usulüyle', 'Gemi müdürünün seçeceği alıcıya doğrudan', 'Sicil müdürlüğünün belirleyeceği fiyatla'],
  'TTK m. 1086/1 uyarınca donatma iştirakinin feshi yahut geminin devri kararlaştırılmışsa gemi açık artırmayla satılır ve iştirak tasfiye olunur.')

t('orta', 'madde', [('1087', (0,))],
  f'{K}, paydaş donatanlar aleyhine bu sıfatları dolayısıyla açılacak davada hangi yer mahkemesi de yetkilidir?',
  ['Geminin bağlama limanının bulunduğu yer mahkemesi'],
  ['Yükün teslim edildiği yer mahkemesi', 'Gemi müdürünün yerleşim yeri mahkemesi', 'Gemi sicilinin tutulduğu en yakın limanın mahkemesi', 'Paydaşlardan en büyük paya sahip olanın yerleşim yeri mahkemesi', 'Kazanın meydana geldiği yer mahkemesi'],
  'TTK m. 1087 uyarınca paydaş donatanlar aleyhine bu sıfatları dolayısıyla herhangi bir alacaktan dolayı geminin bağlama limanının bulunduğu yer mahkemesinde de dava açılabilir.')

# ---------------- Kaptan (1088-1118) ----------------
t('kolay', 'madde', [('1088', (0,))],
  f'{K}, kaptanın bütün işlerinde, özellikle ifası kendisine düşen sözleşmelerin yerine getirilmesinde göstermesi gereken özen düzeyi nedir?',
  ['Tedbirli bir kaptan gibi hareket etmek'],
  ['Basiretli bir tacir gibi hareket etmek', 'Dürüst bir kişi gibi hareket etmek', 'Tedbirli bir donatan gibi hareket etmek', 'Ortalama bir gemi adamı gibi hareket etmek', 'Kendi işlerinde gösterdiği özeni göstermek'],
  'TTK m. 1088 uyarınca kaptan, bütün işlerinde, özellikle ifası kendisine düşen sözleşmelerin yerine getirilmesinde tedbirli bir kaptan gibi hareket etmek zorundadır.')

t('zor', 'vaka-yorum', [('1089', (1, 2))],
  'Bir kaptan, donatanın açık emrine uyarak yüklemeyi kurallara aykırı yapmış ve yük zarar görmüştür. Donatan, kaptana yaptığı hatayı bilerek bu emri vermiştir.\n**Buna göre sorumluluk bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Emre uymak kaptanı kurtarmaz; bilerek emir veren donatan da sorumludur.'],
  ['Donatanın emri kaptanı sorumluluktan tamamen kurtarır.', 'Yalnızca donatan sorumlu olur, kaptan sorumlu tutulamaz.', 'Yalnızca kaptan sorumlu olur, donatan sorumlu tutulamaz.', 'Sorumluluk gemi zabitlerine geçer, kaptan kurtulur.', 'Kaptanın sorumluluğu emre uyduğu ölçüde azalır.'],
  'TTK m. 1089/2 uyarınca donatanın emrine uyması kaptanı sorumluluktan kurtarmaz; m. 1089/3 uyarınca durumu bilerek kaptana emir vermiş olan donatan da sorumludur.')

t('orta', 'madde', [('1090', (0,))],
  f'{K}, kaptan yola çıkmadan önce aşağıdakilerden hangilerine dikkat etmek zorundadır?',
  ['Geminin denize ve yola elverişli olmasına', 'Gemiye, gemi adamlarına ve yüke ait belgelerin gemide bulunmasına'],
  ['Geminin bağlama limanına ulaşmasına', 'Geminin yeniden sigortalanmasına', 'Donatma iştirakinin tescil edilmiş olmasına', 'Yük bedelinin peşin tahsil edilmesine', 'Geminin yeni bayrak çekmesine'],
  'TTK m. 1090 uyarınca kaptan, yola çıkmadan önce geminin denize ve yola elverişli olmasına ve gemiye, gemi adamlarına ve yüke ait belgelerin gemide bulunmasına dikkat etmek zorundadır.')

t('zor', 'madde', [('1091', (0, 1))],
  f'{K}, kaptanın yükleme ve boşaltmaya ilişkin dikkat yükümlülüğü kapsamında aşağıdakilerden hangileri yer alır?',
  ['Yükleme ve boşaltma araçlarının amaçlarına uygun durumda olması', 'İstifin denizcilikte geçerli kurallara uygun yapılması', 'Geminin aşırı derecede yüklenmemesi'],
  ['Yükün sigorta bedelinin belirlenmesi', 'Navlunun peşin tahsil edilmesi', 'Yüklenen eşyanın piyasa değerinin hesaplanması', 'Gönderilenin ödeme gücünün araştırılması', 'Gemi sicilinin güncellenmesi'],
  'TTK m. 1091 uyarınca kaptan, yükleme ve boşaltma araçlarının amaca uygun durumda olmasına, istifin özel istifçilerce yapılsa bile denizcilik kurallarına uygun gerçekleşmesine, geminin aşırı yüklenmemesine, gerekli safranın bulunmasına ve ambarların eşyayı kabule ve korumaya elverişli donatılmasına dikkat etmek zorundadır.')

t('orta', 'madde', [('1092', (0, 1))],
  f'{K}, kaptan yabancı bir ülkede bulunduğu sırada hangi zararları tazmin ile yükümlüdür?',
  ['O ülkenin kolluk, vergi ve gümrük kurallarına uymamasından doğan zararları', 'Gemisine harp kaçağı niteliğini bildiği veya bilmesi gereken eşyayı yüklemesinden doğan zararları'],
  ['Yabancı limanda ortaya çıkan her türlü doğal afet zararını', 'Geminin yabancı ülkede satılmasından doğan zararı', 'Donatanın yabancı ülkedeki kâr kaybını', 'Yabancı ülke para biriminin değer kaybından doğan zararı', 'Yükleyicinin ticari kâr kaybını'],
  'TTK m. 1092 uyarınca kaptan, yabancı ülkede kolluk, vergi ve gümrük kurallarına uymamasından doğan zararları ve harp kaçağı niteliğinde olduğunu bildiği veya bilmesi gereken eşyayı yüklemesinden doğan zararı tazmin ile yükümlüdür.')

t('orta', 'madde', [('1093', (0,))],
  f'{K}, gemi kalkmaya hazır olunca kaptan ne yapmak zorundadır?',
  ['Elverişli ilk fırsatta yola çıkmak'],
  ['Donatandan yazılı onay beklemek', 'Yük sahiplerinin toplantısını beklemek', 'Hava şartları ne olursa olsun hemen yola çıkmak', 'Bağlama limanındaki mahkemeden izin almak', 'En az bir günlük bekleme süresine uymak'],
  'TTK m. 1093/1 uyarınca kaptan, gemi kalkmaya hazır olunca elverişli ilk fırsatta yola çıkmak zorundadır.')

t('zor', 'vaka-yorum', [('1094', (0, 2))],
  'Bir gemide yükleme başlamış ve devam etmektedir. Kaptan ile ikinci kaptan, zorunlu bir sebep olmaksızın aynı anda karaya çıkmak istemektedir.\n**6102 sayılı TTK’ya göre kaptan ve ikinci kaptanın gemiden ayrılması bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Yükleme başladıktan boşaltma bitinceye kadar ikisi aynı anda gemiden ayrılamaz.'],
  ['Kaptan ayrılmakta serbesttir, yalnızca ikinci kaptan gemide kalır.', 'Yalnızca gece saatlerinde ayrılamazlar.', 'Donatana haber vermek şartıyla birlikte ayrılabilirler.', 'Yükleme bittikten sonra bu yasak başlar.', 'Yasak yalnızca denizde seyir sırasında uygulanır.'],
  'TTK m. 1094/1 uyarınca yükleme başladıktan boşaltma bitinceye kadar zorunlu bir sebep bulunmadıkça kaptan, ikinci kaptanla birlikte aynı zamanda gemiden ayrılamaz; ayrılmak zorunda kalırsa uygun birisini yerine vekil bırakır.')

t('orta', 'madde', [('1095', (0,))],
  f'{K}, bir tehlike hâlinde kaptan gemi zabitlerine danışmışsa aşağıdakilerden hangisi doğrudur?',
  ['Zabitlerin kararıyla bağlı değildir ve alacağı önlemlerden daima kendisi sorumlu olur.'],
  ['Zabitlerin çoğunluk kararıyla bağlıdır.', 'Sorumluluk zabitlere geçer.', 'Zabitlerin kararı donatanı bağlar.', 'Sorumluluk donatanla zabitler arasında paylaşılır.', 'Kaptan kararını yazılı olarak donatandan almak zorundadır.'],
  'TTK m. 1095 uyarınca kaptan, bir tehlikenin varlığı hâlinde gemi zabitlerine danışmaya gerek görse bile verdikleri kararla bağlı değildir ve alacağı önlemlerden daima kendisi sorumlu olur.')

t('orta', 'madde', [('1096', (1, 2))],
  f'{K}, gemi jurnalinin tutulmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['İkinci kaptan tutar; liman içi küçük gemilerde tutma zorunlu değildir.'],
  ['Her yolculukta yalnızca kaptan tutar; küçük gemilerde de zorunludur.', 'Bütün gemilerde istisnasız zorunludur; donatanın görevlendirdiği kişi tutar.', 'Donatanın görevlendirdiği kişi tutar; küçük gemilerde zorunlu değildir.', 'Yalnızca denize açılan gemilerde tutulur; ikinci kaptan tutar.', 'Sicil müdürlüğü tutar; liman içi küçük gemilerde zorunlu değildir.'],
  'TTK m. 1096/2 uyarınca gemi jurnali kaptanın gözetimi altında ikinci kaptan, mazereti hâlinde bizzat kaptan veya ehil bir gemi adamı tarafından tutulur; m. 1096/3 uyarınca bir liman içinde yolculuk yapan küçük gemilerde jurnal tutma yükümlülüğü yoktur.')

t('zor', 'madde', [('1097', (0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10))],
  f'{K}, gemi jurnaline günü gününe yazılacak hususlar arasında aşağıdakilerden hangisi sayılmamıştır?',
  ['Yüklenen eşyanın satış bedeli', 'Geminin sigorta primi tutarı', 'Donatanın yıllık kâr payı'],
  ['Meteorolojik veriler', 'Geminin izlediği rota ve aldığı yol', 'Sintinelerdeki su yüksekliği', 'Kılavuzun gemiye girdiği ve ayrıldığı saatler', 'Gemi adamları arasındaki değişiklikler', 'Gemide işlenen suçlar'],
  'TTK m. 1097/1 gemi jurnaline meteorolojik veriler, rota, enlem ve boylam, sintine su yüksekliği, iskandil edilen derinlik, kılavuz saatleri, gemi adamları arasındaki değişiklikler, kazalar ile gemide işlenen suçlar ve doğum ölüm olaylarının yazılmasını öngörür; satış bedeli, sigorta primi ve kâr payı bu listede yoktur.')

t('orta', 'madde', [('1098', (0, 6))],
  f'{K}, deniz raporunun düzenlenmesine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Yurt içinde mahkemece, yurt dışında konsolosluğunca düzenlenir.'],
  ['Her yerde liman başkanlığınca düzenlenir ve onaylanır.', 'Gemi sicil müdürlüğünce düzenlenir ve saklanır.', 'Kaptan kendisi düzenler ve noterce onaylatır.', 'Donatanın başvurusu üzerine mahkemece düzenlenir.', 'Yurt dışında düzenlenmesi mümkün değildir.'],
  'TTK m. 1098/4 uyarınca deniz raporu Türkiye Cumhuriyeti sınırları içinde mahkemelerce düzenlenir; diğer yerlerde Türk bayraklı gemiler için yerel mevzuat saklı kalmak üzere Türk konsoloslukları düzenler.')

t('zor', 'vaka-yorum', [('1098', (4,))],
  'Bir gemi seyir hâlinde kazaya uğramış, kaptan ölmüştür. Gemide kaptandan sonra en yüksek rütbeli zabit bulunmaktadır.\n**Deniz raporunun düzenlettirilmesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kaptandan sonra gelen en yüksek rütbeli zabit tespit yaptırmak zorundadır.'],
  ['Rapor düzenlenmesinden vazgeçilir.', 'Donatan rapor düzenletmekle yükümlüdür.', 'Gemi müdürü rapor düzenletmek zorundadır.', 'Yalnızca gemi sigortacısı rapor düzenletebilir.', 'Rapor yalnızca varma limanında yetkili makamın talebiyle düzenlenir.'],
  'TTK m. 1098/2 uyarınca kaptan ölür veya deniz raporu düzenlettiremeyecek hâlde bulunursa gemide kaptandan sonra en yüksek rütbeli zabit tespit yaptırmak zorundadır.')

t('orta', 'madde', [('1100', (0,)), ('1101', (0,))],
  f'{K}, deniz raporunun tespiti için kaptan hangi belgelerle başvurur ve tutanağın aslı kimde saklanır?',
  ['Gemi adamları cetveli, gemi jurnali ve ilgili belgelerle; aslı mahkemece veya konsoloslukça saklanır.'],
  ['Yalnızca dilekçeyle; aslı kaptanda kalır.', 'Gemi sicil kaydıyla; aslı donatanda saklanır.', 'Yük konişmentosuyla; aslı sigortacıda saklanır.', 'Sigorta poliçesiyle; aslı gemi müdüründe saklanır.', 'Seyir haritasıyla; aslı liman idaresinde saklanır.'],
  'TTK m. 1100/1 uyarınca kaptan, bütün gemi adamlarının ad ve soyadlarını gösteren cetvel, gemi jurnali ve olayla ilgili mevcut diğer belgelerle mahkemeye veya konsolosluğa başvurur; m. 1101 uyarınca tutanağın aslı mahkemece veya konsoloslukça saklanır, ilgililere onaylı örnek verilir.')

t('orta', 'madde', [('1102', (0,))],
  f'{K}, gemi zayi olmuş olsa bile kaptan ne ölçüde donatanın menfaatlerini korumakla yükümlüdür?',
  ['Gerektiği sürece'],
  ['Hiçbir hâlde', 'Gemi zayi olmadığı sürece', 'Bağlama limanında bulunduğu sürece', 'Altı ay boyunca', 'Donatanın yazılı isteği olduğu sürece'],
  'TTK m. 1102 uyarınca kaptan, gemi zayi olsa bile, gerektiği sürece donatanın menfaatlerini korumakla yükümlüdür.')

t('zor', 'vaka-yorum', [('1103', (0, 1))],
  'Gemi henüz bağlama limanında bulunurken kaptan, özel bir yetkisi olmaksızın geminin yakıtı için bir tedarikçi ile sözleşme yapmıştır.\n**Bu işlemin donatanı bağlayıcılığı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Donatanı bağlamaz; özel yetki veya özel borçlandırıcı sebep saklıdır.'],
  ['Donatanı her hâlde bağlar; özel yetki aranmaz.', 'Kaptan bağlama limanında hiçbir işlem yapamaz.', 'Yalnızca yazılı yapılmışsa donatanı bağlar.', 'Gemi sigortalıysa donatanı bağlar; özel yetki aranmaz.', 'Yalnızca gemi adamı tutma işlemleri donatanı bağlar.'],
  'TTK m. 1103/1 uyarınca gemi bağlama limanında bulunduğu sırada kaptanın yaptığı hukuki işlemler donatanı bağlamaz; meğerki kaptan özel bir yetkiye dayanarak hareket etmiş veya borç başka bir özel borçlandırıcı sebepten doğmuş olsun. Kaptan bağlama limanında da gemi adamı tutmaya yetkilidir.')

t('zor', 'madde', [('1104', (0, 1))],
  f'{K}, gemi bağlama limanı dışında bulunduğu sırada kaptanın yetkileri arasında aşağıdakilerden hangileri yer alır?',
  ['Taşıma sözleşmeleri yapmak', 'Görevlerine giren hususlarda dava açmak'],
  ['Gemiyi satmak', 'Gemiyi rehnetmek', 'Donatma iştirakini feshetmek', 'Gemi müdürünü görevden almak', 'Gemi sicilinde değişiklik yaptırmak'],
  'TTK m. 1104/2 uyarınca taşıma sözleşmeleri yapmak ve görevlerine giren hususlarda dava açmak da kaptanın yetkisi kapsamındadır.')

t('zor', 'madde', [('1105', (0, 2))],
  f'{K}, kaptanın ödünç para veya veresiye mal alma gibi kredi işlemleri bakımından aşağıdakilerden hangisi doğrudur?',
  ['Gemiyi korumak veya yolculuğu yapmak için zorunluluk hâlinde yapabilir.'],
  ['Her hâlde ve sınırsız miktarda yapabilir.', 'Donatanın yazılı izni varsa yapabilir.', 'Kambiyo taahhüdü yetkisi kanunen kaptana aittir.', 'Bağlama limanında bulunduğu sürece yapabilir.', 'Gemi müdürünün onayıyla yapabilir.'],
  'TTK m. 1105/1 kaptanı ancak gemiyi korumak veya yolculuğu yapmak için zorunluluk bulunması hâlinde ve gerekli miktarda kredi işlemi yapmaya yetkili kılar; m. 1105/3 uyarınca kambiyo taahhüdünden donatanın sorumlu tutulması için ona açık bir temsil yetkisi verilmiş olması gerekir.')

t('orta', 'madde', [('1106', (0,))],
  f'{K}, kaptanın kanundan doğan temsil yetkisini sınırlandıran donatan, kaptan sınırlamalara uymazsa bunu kimlere karşı ileri sürebilir?',
  ['Yalnızca sınırlamaları bilen kişilere'],
  ['Bütün üçüncü kişilere', 'Yalnızca ticaret siciline tescilli kişilere', 'Yalnızca sınırlamayı bilmesi gereken kişilere', 'Yalnızca gemi adamlarına', 'Yalnızca yük ile ilgili kişilere'],
  'TTK m. 1106 uyarınca kaptanın kanundan doğan temsil yetkisini sınırlandırmış olan donatan, bu sınırlandırmalara kaptanın uymadığını sadece bunları bilen kişilere karşı ileri sürebilir.')

t('zor', 'vaka-yorum', [('1107', (0,))],
  'Bir donatan, kaptanla yaptığı sözleşmenin feshini bildirmiştir; fesih bildirim süresi devam etmektedir. Donatan, kaptanın bu sürede yetkilerini kullanmasını engellemek istemektedir.\n**TTK’ya göre donatan bu konuda ne yapabilir?**',
  ['Kaptanın bildirim süresi içinde yetkilerini kullanmasını yasaklayabilir.'],
  ['Kaptanın yetkilerini ancak mahkeme kararıyla kaldırabilir.', 'Kaptanın yetkileri fesih bildirimiyle kendiliğinden sona erer.', 'Fesih bildirim süresi içinde kaptanın yetkilerini kaldıramaz.', 'Yetkiyi kaldırmak için ticaret siciline tescil gerekir.', 'Yetkiyi yalnızca gemi müdürü kaldırabilir.'],
  'TTK m. 1107 uyarınca kaptanla yaptığı sözleşmenin feshini bildiren donatan, kaptanın fesih bildirim süresi içinde yetkilerini kullanmasını yasaklayabilir.')

t('zor', 'madde', [('1109', (0, 1))],
  f'{K}, kaptanın gemiyi sevk ve idare eden kişi sıfatıyla kanuni yetkileri dâhilinde yaptığı hukuki işlemlerden dolayı kim hak iktisap eder ve borç altına girer?',
  ['Donatan'],
  ['Kaptan şahsen', 'Gemi müdürü', 'Geminin sigortacısı', 'Yükleyen', 'Gemi acentesi'],
  'TTK m. 1109/1 uyarınca donatan, kaptanın onun adına hareket ettiğini bildirerek veya bildirmeyerek kanuni yetkileri dâhilinde yaptığı hukuki işlemlerden dolayı üçüncü kişilere karşı hak iktisap eder ve borç altına girer; kaptan ayrıca üstlenmedikçe şahsen borç altına girmez.')

t('zor', 'madde', [('1110', (3, 4))],
  f'{K}, kaptanın donatana karşı yükümlülükleri bakımından aşağıdakilerden hangileri doğrudur?',
  ['Bağlama limanına dönüşünde veya her isteyişinde donatana hesap vermek zorundadır.', 'Navlun dışında aldığı bütün paraları donatanın hesabına alacak yazmak zorundadır.'],
  ['Yalnızca takvim yılı sonunda hesap verir.', 'Taşıtandan aldığı ödülleri kendi hesabına alabilir.', 'Yükletenden aldığı tazminatı kendisine ait sayabilir.', 'Hesap vermek yalnızca mahkeme isterse söz konusudur.', 'Alınan paraları gemi müdürüne bildirmekle yetinir.'],
  'TTK m. 1110/4 uyarınca kaptan, bağlama limanına dönüşünde veya her isteyişinde donatana hesap vermek zorundadır; m. 1110/5 uyarınca taşıtandan, yükletenden ve gönderilenden ödül veya tazminat gibi navlun dışında aldığı bütün paraları donatanın hesabına alacak yazar.')

t('zor', 'vaka-yorum', [('1111', (0,))],
  'Bir kaptan, donatanın muvafakati olmaksızın kendi hesabına gemiye eşya yüklemiştir.\n**TTK’ya göre kaptanın bu yasağa uymaması hâlinde donatana karşı yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Benzer eşya için istenebilecek en yüksek navlunu ödemek'],
  ['Yüklediği eşyanın değerinin yarısını ödemek', 'Benzer eşya için olağan navlunu ödemek', 'Geminin sigorta primini ödemek', 'Hiçbir ödeme yapmadan görevden alınmak', 'Eşyanın bedelinin iki katını ödemek'],
  'TTK m. 1111 uyarınca kaptan, donatanın muvafakati olmaksızın kendi hesabına gemiye eşya yükleyemez; yasağa uymazsa benzer eşya için yükleme yerinde ve zamanında istenebilecek en yüksek navlunu donatana ödemek zorundadır.')

t('zor', 'madde', [('1112', (0, 1))],
  f'{K}, kaptan yolculuk esnasında yükle ilgili kişilerin menfaatlerini korumak için aşağıdakilerden hangilerini yapmak zorundadır?',
  ['Eşyanın en iyi şekilde korunması için mümkün olan özeni göstermek', 'Özel önlem gerektiğinde mümkünse yükle ilgililerin talimatını almak'],
  ['Yükü her hâlde bağlama limanına geri götürmek', 'Yükü derhâl satmak', 'Yük sigortacısından önceden yazılı onay almak', 'Eşyanın bozulması hâlinde donatanın kararını beklemek', 'Yük ile ilgilileri tazminat ödemekten kurtarmak'],
  'TTK m. 1112/1 kaptanı yükle ilgililerin menfaati gereği eşyanın en iyi şekilde korunması için mümkün olan özeni göstermekle, m. 1112/2 ise özel önlemler gerektiğinde bu kişilerin menfaatlerini gözetmek ve mümkünse talimatlarını almakla yükümlü kılar.')

t('zor', 'capraz-madde', [('1114', (0,)), ('1116', (0,))],
  f'{K}, müşterek avarya hâli bulunmadığında kaptanın yük üzerinde satmak, rehnetmek gibi tasarrufta bulunabilmesinin şartı aşağıdakilerden hangisidir?',
  ['Para ihtiyacının başka yolla karşılanamaması'],
  ['Donatanın her durumda yazılı onay vermesi', 'Yük sahibinin ücretsiz muvafakat vermesi', 'Geminin sigorta kapsamında bulunması', 'Yük değerinin gemi değerinden fazla olması', 'Gemi müdürünün oybirliği kararı vermesi'],
  'TTK m. 1114 kaptanın eşya üzerinde ancak yolculuğun devamı için zorunluluk bulunduğunda tasarrufta bulunabileceğini; m. 1116 ise müşterek avarya hâli yoksa para ihtiyacı başka yolla karşılanamıyorsa veya diğer önlemler donatan yönünden katlanılamayacak zarara yol açacaksa eşyayı satabileceğini düzenler.')

t('orta', 'madde', [('1115', (0,))],
  f'{K}, para ihtiyacı müşterek avaryadan kaynaklanan kaptan, değişik önlemlerden birine başvurabilecek durumdaysa hangisini seçmek zorundadır?',
  ['İlgililere en az zarar verecek olanını'],
  ['Donatana en az maliyet getirecek olanını', 'En hızlı sonuç vereni', 'Yükün satışını içereni', 'Gemiyi rehnetmeyi içereni', 'Yük sahiplerinin çoğunluğunun seçeceğini'],
  'TTK m. 1115 uyarınca kaptan, para ihtiyacı müşterek avaryadan kaynaklanıp da bunu karşılamak için değişik önlemlerden birine başvurabilecek durumda ise ilgililere en az zarar verecek olanını seçmek zorundadır.')

# ---------------- Sigorta hukuku: genel hükümler (1401-1452) ----------------
t('kolay', 'madde', [('1401', (0,))],
  f'{K}, sigortacı, kişinin para ile ölçülebilir menfaatini zarara uğratan tehlikenin meydana gelmesi hâlinde tazmin yükümlülüğünü aşağıdakilerden hangisi karşılığında üstlenir?',
  ['Bir prim'],
  ['Bir komisyon', 'Bir aidat', 'Bir depozito', 'Bir ücret', 'Bir teminat bedeli'],
  'TTK m. 1401/1 uyarınca sigorta sözleşmesi, sigortacının bir prim karşılığında kişinin para ile ölçülebilir bir menfaatini zarara uğratan tehlikenin (rizikonun) meydana gelmesi hâlinde bunu tazmin etmeyi ya da hayat süreleri sebebiyle bir para ödemeyi veya diğer edimlerde bulunmayı yükümlendiği sözleşmedir.')

t('zor', 'madde', [('1401', (1,))],
  f'{K}, ruhsatsız bir şirketle ve onun bu durumu bilinerek yapılan sigorta sözleşmeleri hakkında hangi kanun hükümleri uygulanır ve bu hüküm hangi şirketler bakımından uygulanmaz?',
  ['Türk Borçlar Kanununun 604 ve 605. maddeleri uygulanır; Türkiye’de yerleşik olmayan sigorta şirketleriyle kurulan sözleşmelerde uygulanmaz.'],
  ['Türk Medenî Kanununun 604 ve 605. maddeleri uygulanır; yabancı sermayeli şirketlerde uygulanmaz.', 'Hiçbir hüküm uygulanmaz; sözleşme kendiliğinden geçerlidir.', 'Türk Borçlar Kanununun 604 ve 605. maddeleri uygulanır; kooperatif şirketler bakımından uygulanmaz.', 'Sigortacılık mevzuatı uygulanır; yabancı şirketler de kapsama girer.', 'Türk Borçlar Kanununun 27. maddesi uygulanır; reasürans şirketleri kapsam dışıdır.'],
  'TTK m. 1401/2 uyarınca ruhsatsız bir şirket ile onun bu durumunu bilerek yapılan sigorta sözleşmeleri hakkında Türk Borçlar Kanununun 604 ve 605. maddeleri uygulanır; Türkiye’de yerleşik olmayan sigorta şirketleriyle kurulan sözleşmelerde bu hüküm uygulanmaz.')

t('orta', 'madde', [('1402', (0,))],
  f'{K}, birden çok kişinin birleşerek içlerinden herhangi birinin belli bir rizikonun gerçekleşmesi durumunda doğacak zararlarını tazmin etmeyi borçlanmaları olan karşılıklı sigorta faaliyeti hangi şirket şeklinde yürütülebilir?',
  ['Kooperatif şirket'],
  ['Anonim şirket', 'Limited şirket', 'Kollektif şirket', 'Komandit şirket', 'Sermayesi paylara bölünmüş komandit şirket'],
  'TTK m. 1402 uyarınca birden çok kişinin birleşerek içlerinden herhangi birinin belli bir rizikonun gerçekleşmesi durumunda doğacak zararlarını tazmin etmeyi borçlanmaları karşılıklı sigortadır; bu faaliyet ancak kooperatif şirket şeklinde yürütülebilir.')

t('zor', 'vaka-yorum', [('1403', (0, 1))],
  'Bir sigortacı, sigorta ettiği menfaati bir başka sigortacıya (reasürör) yeniden sigorta ettirmiştir. Rizikonun gerçekleşmesi üzerine sigorta ettiren, tazminat için doğrudan reasürör aleyhine dava açmak istemektedir.\n**TTK’ya göre bu istem bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Reasürör doğrudan dava edilemez; sigortacının yükümlülüğü sürer.'],
  ['Sigorta ettiren reasürörü doğrudan dava edebilir.', 'Reasürans sigortacının yükümlülüğünü ortadan kaldırır.', 'Reasürans ancak sigorta ettirenin onayıyla geçerlidir.', 'Reasürörden yalnızca faiz doğrudan istenebilir.', 'Sigortacı reasüransla sorumluluktan tamamen kurtulur.'],
  'TTK m. 1403/2 uyarınca reasürans, sigortacının sigorta ettirene karşı borç ve yükümlülüklerini ortadan kaldırmaz; sigorta ettirene tekrar sigorta yapana karşı doğrudan dava açma ve istemde bulunma haklarını vermez.')

t('orta', 'madde', [('1404', (0,))],
  f'{K}, aşağıdaki zararlardan hangisini teminat altına almak amacıyla sigorta yapılamaz?',
  ['Sigorta ettirenin kamu düzenine aykırı bir fiilinden doğabilecek zarar'],
  ['Sigorta ettirenin ihmalinden doğabilecek zarar', 'Sigorta ettirenin işletmesindeki yangın zararı', 'Sigortalının eşyasının çalınmasından doğan zarar', 'Doğal afetten doğabilecek zarar', 'Sigortalının hukuka uygun faaliyetinden doğabilecek zarar'],
  'TTK m. 1404 uyarınca sigorta ettirenin veya sigortalının, kanunun emredici hükümlerine, ahlâka, kamu düzenine, kişilik haklarına aykırı bir fiilinden doğabilecek bir zararını teminat altına almak amacıyla sigorta yapılamaz.')

t('orta', 'madde', [('1405', (0,))],
  f'{K}, sigorta sözleşmesi yapmak isteyen kişinin verdiği teklifname, teklifname tarihinden itibaren kaç gün içinde reddedilmemişse sigorta sözleşmesi kurulmuş sayılır?',
  ['Otuz gün'],
  ['On beş gün', 'Yedi gün', 'On gün', 'Kırk beş gün', 'Altmış gün'],
  'TTK m. 1405/1 uyarınca sigortacıya verilen teklifname, teklifname tarihinden itibaren otuz gün içinde reddedilmemişse sigorta sözleşmesi kurulmuş sayılır.')

t('zor', 'vaka-yorum', [('1405', (1,))],
  'Bir kişi sigorta teklifnamesini verirken bir miktar ödeme yapmıştır. Sigortacı teklifi kabul etmemiş ve sözleşme yapılmamıştır.\n**TTK’ya göre bu ödemenin akıbeti aşağıdakilerden hangisidir?**',
  ['Kesinti yapılmadan faiziyle birlikte geri verilir.'],
  ['Masraf kesintisi yapılarak geri verilir.', 'Faizsiz olarak geri verilir.', 'Sigortacıda kalır ve ceza koşulu sayılır.', 'Yalnızca yarısı geri verilir.', 'Başka bir sigorta sözleşmesine mahsup edilir.'],
  'TTK m. 1405/2 uyarınca teklifnamenin verilmesi sırasında yapılan ödemeler sözleşme yapılırsa prim olarak kabul edilir veya ilk prime sayılır; sözleşme yapılmadığı takdirde kesinti yapılmadan faiziyle birlikte geri verilir.')

t('zor', 'madde', [('1406', (0, 1))],
  f'{K}, bir kişi başkası adına onu temsilen sigorta sözleşmesi yapmışsa ve temsilcinin yetkisi yoksa aşağıdakilerden hangisi doğrudur?',
  ['Temsilci ilk sigorta döneminin primlerinden sorumlu olur; adına sözleşme yapılan kişi sonradan icazet verebilir.'],
  ['Sözleşme baştan itibaren geçersiz sayılır ve temsilci sorumlu olmaz.', 'Temsil edilen sözleşmeyi hiçbir hâlde onaylayamaz.', 'Temsilci tüm sigorta süresi boyunca primlerden sorumlu olur.', 'Sigortacı tüm primlerden vazgeçmek zorundadır.', 'Temsilci yalnızca tazminattan sorumlu olur.'],
  'TTK m. 1406/1 uyarınca temsilci yetkisiz ise ilk sigorta döneminin primlerinden sorumlu olur; m. 1406/2 uyarınca adına sigorta sözleşmesi yapılan kişi rizikonun gerçekleşmesinden önce (veya m. 1458 saklı kalmak üzere sonra da) sözleşmeye sonradan icazet verebilir.')

t('orta', 'madde', [('1408', (0,))],
  f'{K}, sigorta sözleşmesinin yapılması anında sigortalanan menfaat mevcut değilse sözleşmenin akıbeti aşağıdakilerden hangisidir?',
  ['Sözleşme geçersizdir.'],
  ['Sözleşme geçerlidir, prim iade edilmez.', 'Sözleşme sonradan menfaat doğarsa kendiliğinden geçerli olur.', 'Sözleşme iptal edilebilirdir.', 'Sözleşme askıda geçersizdir.', 'Sözleşme yalnızca sigortacı için bağlayıcıdır.'],
  'TTK m. 1408/1 uyarınca sigorta sözleşmesinin yapılması anında sigortalanan menfaat mevcut değilse sözleşme geçersizdir; yapıldığı anda var olan menfaat süre içinde ortadan kalkarsa sözleşme o anda geçersiz olur.')

t('orta', 'madde', [('1409', (0, 1))],
  f'{K}, sözleşmede öngörülen rizikolardan bazılarının sigorta teminatı dışında kaldığını ispat yükü kime aittir?',
  ['Sigortacıya'],
  ['Sigorta ettirene', 'Sigortalıya', 'Lehtara', 'Zarar görene', 'Acenteye'],
  'TTK m. 1409/2 uyarınca sözleşmede öngörülen rizikolardan herhangi birinin veya bazılarının sigorta teminatı dışında kaldığını ispat yükü sigortacıya aittir.')

t('orta', 'capraz-madde', [('1410', (0,)), ('1411', (0,))],
  f'{K}, sigorta süresi sözleşmeyle kararlaştırılmamışsa süre kim tarafından belirlenir ve prim daha kısa zaman dilimlerine göre hesaplanmamışsa sigorta dönemi ne kadardır?',
  ['Süre mahkemece belirlenir; sigorta dönemi bir yıldır.'],
  ['Süre sigortacıca belirlenir; sigorta dönemi altı aydır.', 'Süre sigorta ettirence belirlenir; sigorta dönemi bir yıldır.', 'Süre mahkemece belirlenir; sigorta dönemi iki yıldır.', 'Süre kanunla beş yıl kabul edilir; sigorta dönemi bir yıldır.', 'Süre acentece belirlenir; sigorta dönemi altı aydır.'],
  'TTK m. 1410 uyarınca süre kararlaştırılmamışsa taraf iradeleri, yerel teamül ile hâl ve şartlar göz önünde bulundurularak mahkemece belirlenir; m. 1411 uyarınca prim daha kısa zaman dilimlerine göre hesaplanmamışsa sigorta dönemi bir yıldır.')

t('zor', 'madde', [('1413', (0, 1))],
  f'{K}, sigortacının konkordato ilan etmesi veya ruhsatının iptal edilmesi hâlinde sigorta ettiren bu olguları öğrendiği tarihten itibaren ne kadar süre içinde sözleşmeyi feshedebilir?',
  ['Bir ay'],
  ['On beş gün', 'Üç ay', 'Altı ay', 'Bir hafta', 'Bir yıl'],
  'TTK m. 1413/1 uyarınca sigortacının konkordato ilan etmesi, ilgili sigorta dalına ilişkin ruhsatının iptal edilmesi veya sözleşme yapma yetkisinin kaldırılması gibi hâllerde sigorta ettiren, bu olguları öğrendiği tarihten itibaren bir ay içinde sözleşmeyi feshedebilir.')

t('zor', 'madde', [('1413', (1, 2))],
  f'{K}, primlerin tamamını ödememişken sigorta ettirenin konkordato ilan etmesi hâlinde sigortacının fesih hakkına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Bir aylık bildirimle feshedebilir; zorunlu sigortalara uygulanmaz.'],
  ['Bildirim süresi olmaksızın derhâl feshedebilir.', 'Zorunlu sigortalarda da aynen uygulanır ve fesih olur.', 'Yalnızca mahkeme kararıyla feshedebilir.', 'Üç aylık bildirim süresiyle feshedebilir.', 'Fesih hakkı yalnızca hayat sigortasında vardır.'],
  'TTK m. 1413/2 uyarınca sigortacı, sigorta ettirenin konkordato ilan etmesi hâlinde öğrendiği tarihten itibaren bir aylık bildirim süresine uyarak sözleşmeyi feshedebilir; m. 1413/3 uyarınca zorunlu sigortalara ve prim ödemesinden muaf hâle gelmiş can sigortalarına bu hüküm uygulanmaz.')

t('orta', 'madde', [('1414', (0,))],
  f'{K}, sigortacı teminat kapsamında değişiklik yapmadan ayarlama şartına dayanarak primi yükseltirse sigorta ettiren sözleşmeyi hangi süre içinde feshedebilir?',
  ['Sigortacının bildirimini aldığı tarihten itibaren bir ay içinde'],
  ['Sigortacının bildirimini aldığı tarihten itibaren on beş gün içinde', 'Sigorta döneminin sonuna kadar', 'Sigortacının bildirimini aldığı tarihten itibaren üç ay içinde', 'Yeni primin ödenmesinden itibaren bir yıl içinde', 'Sigortacının bildirimini aldığı tarihten itibaren bir hafta içinde'],
  'TTK m. 1414 uyarınca sigortacı sigorta teminatının kapsamında değişiklik yapmadan ayarlama şartına dayanarak primi yükseltirse sigorta ettiren, bildirimi aldığı tarihten itibaren bir ay içinde sözleşmeyi feshedebilir.')

t('zor', 'madde', [('1417', (0,))],
  f'{K}, aciz hâline düşen veya hakkında yapılan takip semeresiz kalan sigortacıdan teminat isteyen sigorta ettiren, istemden itibaren ne kadar süre içinde teminat verilmezse sözleşmeyi feshedebilir?',
  ['Bir hafta'],
  ['On gün', 'On beş gün', 'Bir ay', 'Üç gün', 'Kırk beş gün'],
  'TTK m. 1417/1 uyarınca sigorta ettiren, aciz hâline düşen veya hakkında yapılan takip semeresiz kalan sigortacıdan taahhüdünün yerine getirileceğine ilişkin teminat isteyebilir; bu istemden itibaren bir hafta içinde teminat verilmemişse sözleşmeyi feshedebilir.')

t('zor', 'madde', [('1418', (0, 1))],
  f'{K}, sigortacının iflası hâlinde sigorta sözleşmesi ve hak sahiplerinin iflas masasına katılması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sözleşme sona erer; hak sahipleri İcra ve İflas Kanununun 206. maddesindeki üçüncü sırada katılır.'],
  ['Sözleşme devam eder; hak sahipleri birinci sırada katılır.', 'Sözleşme sona ermez; yalnızca sigorta ettiren fesih hakkını kullanabilir.', 'Sözleşme sona erer; hak sahipleri dördüncü sırada katılır.', 'Sözleşme kendiliğinden başka bir sigortacıya devredilir.', 'Sözleşme sona erer; hak sahipleri masaya katılamaz.'],
  'TTK m. 1418 uyarınca sigortacının iflası hâlinde sigorta sözleşmesi sona erer; ödenmeyen tazminatlar önce teminatlardan, sonra iflas masasından karşılanır; hak sahipleri İcra ve İflas Kanununun 206. maddesinin dördüncü fıkrasında düzenlenen üçüncü sırada katılır.')

t('kolay', 'madde', [('1419', (0,))],
  f'{K}, sigorta sözleşmesi sona erdiğinde Kanunda aksi öngörülmemişse işlemeyen günlere ait ödenmiş primlere ne olur?',
  ['Sigorta ettirene geri verilir.'],
  ['Sigortacıda kalır.', 'Yarısı sigortacıya bırakılır.', 'Sigortalının mirasçılarına ödenir.', 'Ceza koşulu olarak sigortacıda kalır.', 'Bir sonraki sigorta dönemine zorunlu olarak mahsup edilir.'],
  'TTK m. 1419 uyarınca sigorta sözleşmesi sona erdiği takdirde, Kanunda aksi öngörülmemişse, işlemeyen günlere ait ödenmiş primler sigorta ettirene geri verilir.')

t('orta', 'vaka-yorum', [('1421', (0,))],
  'Bir ithalatçı, denizde eşya taşıma işine ilişkin bir sigorta sözleşmesi yapmış, ancak primi henüz ödememiştir. Sözleşmede sorumluluğun başlangıcına ilişkin ayrı bir hüküm yoktur.\n**Sigortacı ne zaman sorumlu olmaya başlar?**',
  ['Sözleşmenin yapılmasıyla'],
  ['Primin ödenmesiyle', 'Poliçenin düzenlenmesiyle', 'Poliçenin teslim edilmesiyle', 'İlk taksidin ödenmesiyle', 'Rizikonun gerçekleştiğinin bildirilmesiyle'],
  'TTK m. 1421/1 uyarınca aksine sözleşme yoksa sigortacının sorumluluğu primin veya ilk taksidin ödenmesi ile başlar; ancak kara ve denizde eşya taşıma işlerine ilişkin sigortalarda sigortacı, sözleşmenin yapılmasıyla sorumlu olur.')

t('zor', 'madde', [('1422', (0,))],
  f'{K}, sigortacının sorumluluğu başlamadan önce, sigorta ettirenin ve sigortalının fiilleri ve etkileri olmaksızın rizikonun gerçekleşmesi imkânsızlaşmışsa sigortacı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Prime hak kazanamaz.'],
  ['Primin tamamına hak kazanır.', 'Primin yarısına hak kazanır.', 'Yalnızca masraflarını isteyebilir.', 'Sigorta döneminin sonuna kadar prime hak kazanır.', 'Tazminat ödemekle yükümlü olur.'],
  'TTK m. 1422 uyarınca sigortacının sorumluluğu başlamadan, sigorta ettirenin, sigortalının ve can sigortalarında lehtarın fiilleri ve etkileri olmaksızın rizikonun gerçekleşmesi imkânsızlaşmışsa sigortacı prime hak kazanamaz.')

t('zor', 'madde', [('1423', (2,))],
  f'{K}, sigortacının aydınlatma açıklamasını vermemesi hâlinde sigorta ettiren sözleşmenin yapılmasına ne kadar süre içinde itiraz etmezse sözleşme poliçede yazılı şartlarla yapılmış olur?',
  ['On dört gün'],
  ['Yedi gün', 'On gün', 'Otuz gün', 'On beş gün', 'Bir ay'],
  'TTK m. 1423/2 uyarınca aydınlatma açıklamasının verilmemesi hâlinde sigorta ettiren, sözleşmenin yapılmasına on dört gün içinde itiraz etmemişse sözleşme poliçede yazılı şartlarla yapılmış olur; aydınlatma açıklamasının verildiğinin ispatı sigortacıya aittir.')

t('orta', 'madde', [('1424', (0, 1, 2))],
  f'{K}, sözleşme sigortacı veya acentesi tarafından yapılmışsa sigortacı poliçeyi sözleşmenin yapılmasından itibaren en geç ne kadar süre içinde sigorta ettirene vermekle yükümlüdür?',
  ['Yirmi dört saat'],
  ['On beş gün', 'Kırk sekiz saat', 'Yedi gün', 'Bir ay', 'Otuz gün'],
  'TTK m. 1424/1 uyarınca sigortacı; sigorta sözleşmesi kendisi veya acentesi tarafından yapılmışsa sözleşmenin yapılmasından itibaren yirmi dört saat, diğer hâllerde on beş gün içinde yetkililerce imzalanmış bir poliçeyi sigorta ettirene vermekle yükümlüdür.')

t('zor', 'madde', [('1425', (1, 2))],
  f'{K}, poliçe ve eklerinin içeriği teklifnameden farklıysa aşağıdakilerden hangisi doğrudur?',
  ['Aleyhe öngörülen ve teklifnameden farklı hükümler geçersizdir.'],
  ['Poliçe hükümleri teklifnameye üstün gelir.', 'Aleyhe hükümler açıkça kabul edilmişse geçerlidir.', 'Lehe değişiklikler yeni sigorta döneminde uygulanır.', 'Farklı hükümlerin tamamı geçerlidir.', 'Aleyhe hükümler mahkeme kararıyla geçersiz olur.'],
  'TTK m. 1425/2 uyarınca poliçenin ve zeyilnâmenin eklerinin içeriği teklifnameden veya kararlaştırılan hükümlerden farklıysa, bu belgelerde yer alıp teklifnameden değişik olan ve sigorta ettirenin, sigortalının ve lehtarın aleyhine öngörülmüş hükümler geçersizdir.')

t('zor', 'madde', [('1425', (2,))],
  f'{K}, genel şartlarda sigorta ettirenin lehine bir değişiklik yapıldığında ek prim gerekiyorsa sigortacı değişiklikten itibaren en çok ne kadar süre içinde prim farkı isteyebilir?',
  ['Sekiz gün'],
  ['Yedi gün', 'On gün', 'On beş gün', 'Otuz gün', 'Bir ay'],
  'TTK m. 1425/3 uyarınca genel şartlarda lehe olan değişiklik hemen ve doğrudan uygulanır; değişiklik ek prim gerektiriyorsa sigortacı değişiklikten itibaren sekiz gün içinde prim farkı isteyebilir; sekiz gün içinde kabul edilmezse sözleşme eski genel şartlarla devam eder.')

t('zor', 'madde', [('1427', (1,))],
  f'{K}, rizikonun gerçekleşmesinden sonra sigorta tazminatı veya bedelinin muaccel olması bakımından, riziko ihbarından en geç kaç gün sonra borç muaccel olur?',
  ['Genel olarak kırk beş gün; can sigortalarında on beş gün'],
  ['Genel olarak otuz gün; can sigortalarında on gün', 'Genel olarak altmış gün; can sigortalarında otuz gün', 'Genel olarak kırk beş gün; can sigortalarında otuz gün', 'Genel olarak on beş gün; can sigortalarında yedi gün', 'Genel olarak doksan gün; can sigortalarında kırk beş gün'],
  'TTK m. 1427/2 uyarınca sigorta tazminatı veya bedeli, rizikonun gerçekleşmesini müteakip ve belgelerin verilmesinden sonra sigortacının edimine ilişkin araştırmalar bitince ve her hâlde ihbardan kırk beş gün sonra muaccel olur; can sigortaları için bu süre on beş gündür.')

t('zor', 'vaka-yorum', [('1427', (2,))],
  'Bir riziko ihbar edilmiş, ancak sigortacının araştırmaları ihbardan başlayarak üç ay içinde tamamlanamamıştır.\n**TTK’ya göre sigortacının yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Hasarın en az yüzde ellisini avans olarak ödemek'],
  ['Hasarın tamamını derhâl ödemek', 'Hasarın en az yüzde yirmi beşini avans ödemek', 'Araştırma bitene kadar ödeme yapmamak', 'Hasarın yüzde onunu faizsiz ödemek', 'Hasarın yüzde yetmiş beşini avans ödemek'],
  'TTK m. 1427/3 uyarınca araştırmalar ihbardan başlayarak üç ay içinde tamamlanamamışsa sigortacı, tazminattan veya bedelden mahsup edilmek üzere, tespit edilecek hasar miktarının veya bedelin en az yüzde ellisini avans olarak öder.')

t('zor', 'madde', [('1427', (3, 4))],
  f'{K}, sigorta tazminatı veya bedeli muaccel olduğunda sigortacının temerrüdüne ve temerrüt faizine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Borç muaccel olunca sigortacı ihtara gerek kalmaksızın temerrüde düşer.', 'Sigortacının temerrüt faizi ödeme borcundan kurtulmasını öngören sözleşme hükümleri geçersizdir.'],
  ['Sigortacı yalnızca noter ihtarıyla temerrüde düşer.', 'Temerrüt faizinden kurtulmayı öngören hükümler serbestçe kararlaştırılabilir.', 'Temerrüt için sigorta ettirenin mahkemeye başvurması gerekir.', 'Sigortacı muacceliyetten üç ay sonra temerrüde düşer.', 'Temerrüt faizi yalnızca zarar sigortalarında işler.'],
  'TTK m. 1427/4 uyarınca borç muaccel olunca sigortacı ihtara gerek kalmaksızın temerrüde düşer; m. 1427/5 uyarınca sigortacının temerrüt faizi ödeme borcundan kurtulmasını öngören sözleşme hükümleri geçersizdir.')

t('orta', 'madde', [('1428', (0, 1))],
  f'{K}, kısmi tazminat ödemeleri ve kısmi zarar hâlinde fesih bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sorumluluk sigortası dışında bedelden düşülür; sigortacı ödemeden sonra feshedebilir.'],
  ['Hiçbir sigortada kısmi ödemeler sigorta bedelinden düşülmez.', 'Kısmi zararda yalnızca sigorta ettiren sözleşmeyi feshedebilir.', 'Sigortacı fesih hakkını kısmi ödemeden önce de kullanabilir.', 'Kısmi ödemeler yalnızca sorumluluk sigortasında bedelden düşülür.', 'Kısmi zarar hâlinde sözleşme kendiliğinden sona ermiş sayılır.'],
  'TTK m. 1428 uyarınca sorumluluk sigortası dışındaki sigortalarda aksine sözleşme yoksa sigorta süresi içinde yapılan kısmi tazminat ödemeleri sigorta bedelinden düşülür; kısmi zarar hâllerinde taraflar sözleşmeyi feshedebilir ancak sigortacı fesih hakkını kısmi tazminat ödemesinden sonra kullanabilir.')

t('zor', 'madde', [('1429', (0,))],
  f'{K}, sigorta ettiren, sigortalı veya bunların fiillerinden sorumlu oldukları kişiler rizikonun gerçekleşmesine kasten sebep olmuşsa sigortacı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Tazminat borcundan kurtulur ve aldığı primleri geri vermez.'],
  ['Tazminat borcundan kurtulur ve primleri geri verir.', 'Tazminatın yarısını ödemekle yükümlü olur.', 'Tazminatın tamamını öder ve sigorta ettirene rücu eder.', 'Yalnızca ağır kusur hâlinde borçtan kurtulur.', 'Prim iadesiyle birlikte tazminatı ödemekten kurtulur.'],
  'TTK m. 1429/1 uyarınca sigorta ettiren, sigortalı ve bunların hukuken fiillerinden sorumlu oldukları kişiler rizikonun gerçekleşmesine kasten sebep oldukları takdirde sigortacı tazminat borcundan kurtulur ve aldığı primleri geri vermez; ihmalden kaynaklanan zararlar ise aksine sözleşme yoksa tazmin edilir.')

t('zor', 'madde', [('1430', (0, 1, 2))],
  f'{K}, sigorta primine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Aksine sözleşme yoksa sigorta primi peşin ödenir.', 'İlk taksidin nakden ödenmesi şartıyla sonraki primler için kambiyo senedi verilebilir.', 'Sigortacının sorumluluğu başlamadan önce kararlaştırılmış primin yarısını ödeyerek sözleşmeden cayılabilir.'],
  ['Sigorta primi her hâlde taksitle ödenir.', 'İlk taksit için de kambiyo senedi verilebilir.', 'Cayma, primin tamamı ödenmeden mümkün değildir.', 'Cayma halinde kararlaştırılmış primin tamamı ödenir.', 'Sigorta primi yalnızca çekle ödenebilir.'],
  'TTK m. 1430 uyarınca aksine sözleşme yoksa prim peşin ödenir; prim nakden ödenir, ilk taksit nakden olmak şartıyla sonraki primler için kambiyo senedi verilebilir; sigorta ettiren sigortacının sorumluluğu başlamadan önce kararlaştırılmış primin yarısını ödeyerek sözleşmeden cayabilir.')

t('orta', 'madde', [('1431', (0, 2))],
  f'{K}, prim taksitle ödenecekse ilk taksit ne zaman ödenir ve riziko gerçekleşince ödenecek tazminata ilişkin primlerin durumu ne olur?',
  ['İlk taksit sözleşme yapılır yapılmaz ve poliçenin teslimi karşılığında ödenir; riziko gerçekleşince tazminata ilişkin primlerin tümü muaccel olur.'],
  ['İlk taksit rizikonun gerçekleşmesinden sonra ödenir; kalan primler silinir.', 'İlk taksit poliçeden otuz gün sonra ödenir; kalan primler vadesinde ödenir.', 'İlk taksit sigorta döneminin sonunda ödenir; primler muaccel olmaz.', 'İlk taksit sigortacının ihtarından sonra ödenir; kalan primler ayrıca istenemez.', 'İlk taksit sözleşme yapılır yapılmaz ödenir; kalan primler tazminattan düşülemez.'],
  'TTK m. 1431/1 uyarınca priminin taksitle ödenmesi kararlaştırılmışsa ilk taksidin sözleşme yapılır yapılmaz ve poliçenin teslimi karşılığında ödenmesi gerekir; m. 1431/3 uyarınca riziko gerçekleşince ödenecek tazminata veya bedele ilişkin primlerin tümü muaccel olur.')

t('zor', 'madde', [('1434', (1,))],
  f'{K}, ilk taksidi veya tamamı bir defada ödenmesi gereken prim zamanında ödenmemişse sigortacı ödeme yapılmadığı sürece sözleşmeden en geç ne kadar süre içinde cayabilir?',
  ['Vadeden başlayarak üç ay içinde'],
  ['Vadeden başlayarak on beş gün içinde', 'Vadeden başlayarak bir ay içinde', 'Vadeden başlayarak altı ay içinde', 'Vadeden başlayarak on gün içinde', 'Vadeden başlayarak bir yıl içinde'],
  'TTK m. 1434/2 uyarınca ilk taksit veya tamamı bir defada ödenmesi gereken prim zamanında ödenmemişse sigortacı, ödeme yapılmadığı sürece sözleşmeden üç ay içinde cayabilir; bu süre vadeden başlar.')

t('zor', 'madde', [('1434', (2, 3))],
  f'{K}, izleyen primlerden biri zamanında ödenmezse sigortacı hangi usulle ve ne kadar süre vererek ihtarda bulunur; bir sigorta dönemi içinde iki defa ihtar gönderilmişse sigortacının hakkı nedir?',
  ['Noter aracılığı veya iadeli taahhütlü mektupla on gün verir; iki ihtar hâlinde sigorta döneminin sonunda hüküm doğurmak üzere sözleşmeyi feshedebilir.'],
  ['Telefonla yedi gün verir; iki ihtar hâlinde derhâl feshedebilir.', 'Noter aracılığıyla otuz gün verir; iki ihtar hâlinde fesih hakkı yoktur.', 'Adi mektupla on gün verir; iki ihtar hâlinde yalnızca prim farkı isteyebilir.', 'İadeli taahhütlü mektupla on beş gün verir; iki ihtar hâlinde sözleşme kendiliğinden sona erer.', 'Noter aracılığıyla on gün verir; iki ihtar hâlinde mahkemeye başvurması gerekir.'],
  'TTK m. 1434/3 uyarınca izleyen primlerden herhangi biri ödenmezse sigortacı, noter aracılığı veya iadeli taahhütlü mektupla on günlük süre vererek ihtar eder; süre sonunda borç ödenmemişse sözleşme feshedilmiş olur. m. 1434/4 uyarınca bir sigorta dönemi içinde iki defa ihtar gönderilmişse sigortacı, sigorta döneminin sonunda hüküm doğurmak üzere sözleşmeyi feshedebilir.')

t('zor', 'madde', [('1435', (0,)), ('1436', (0, 1))],
  f'{K}, sigortacı sigorta ettirene cevaplaması için yazılı sorulardan oluşan bir liste vermişse aşağıdakilerden hangisi doğrudur?',
  ['Liste dışı hususlardan sorumluluk doğmaz; kötüniyetle saklama hâli saklıdır.'],
  ['Listede olmayan her hususu bildirmek zorundadır.', 'Liste dışında soru sorulamaz ve cevap beklenmez.', 'Sorulan hususlar önemli sayılmaz.', 'Liste dışı sözlü sorular da bağlayıcıdır.', 'Kötüniyetle saklanan hususlar sorumluluk doğurmaz.'],
  'TTK m. 1436 uyarınca sigortacı soru listesi vermişse listede yer alan sorular dışında kalan hususlara ilişkin olarak sigorta ettirene sorumluluk yüklenemez; meğerki sigorta ettiren önemli bir hususu kötüniyetle saklamış olsun. Sigortacı liste dışında yazılı ve açık sorular da sorabilir. m. 1435 uyarınca sigortacı tarafından sorulan hususlar aksi ispat edilinceye kadar önemli sayılır.')

t('zor', 'vaka-yorum', [('1438', (0,))],
  'Sigorta ettiren, sözleşmenin yapılması sırasında önemli bir hususu yanlış bildirmiştir. Ancak gerçek durumu sigortacı zaten bilmektedir. Rizikonun gerçekleşmesi üzerine sigortacı sözleşmeden cayma hakkını kullanmak istemektedir.\n**TTK’ya göre durum aşağıdakilerden hangisidir?**',
  ['Gerçek durumu bildiği için cayamaz; bunu ispat yükü sigorta ettirene aittir.'],
  ['Her hâlde cayabilir.', 'Gerçek durumu bildiğini ispat yükü sigortacıya aittir.', 'Yalnızca prim farkı isteyebilir, ancak cayamaz.', 'Cayma süresi iki yıldır.', 'Yalnızca kusurlu beyan hâlinde cayamaz.'],
  'TTK m. 1438 uyarınca bildirilmeyen veya yanlış bildirilen hususun gerçek durumu sigortacı tarafından biliniyorsa sigortacı beyan yükümlülüğünün ihlal edildiğini ileri sürerek sözleşmeden cayamaz; ispat yükü sigorta ettirene aittir.')

t('zor', 'madde', [('1439', (0,)), ('1440', (1,))],
  f'{K}, sigortacı için önemli bir husus bildirilmemiş veya yanlış bildirilmişse sigortacının hakları ve cayma bildirimi süresi aşağıdakilerden hangisidir?',
  ['Sözleşmeden cayabilir veya prim farkı isteyebilir; prim farkı on gün içinde kabul edilmezse cayılmış sayılır; cayma on beş gün içinde bildirilir.'],
  ['Yalnızca sözleşmeden cayabilir; cayma otuz gün içinde bildirilir.', 'Yalnızca prim farkı isteyebilir; prim farkı on gün içinde kabul edilmezse sözleşme sürer.', 'Sözleşmeden cayabilir; cayma bir ay içinde bildirilir.', 'Prim farkı isteyebilir; prim farkı on beş gün içinde kabul edilmezse cayılmış sayılır.', 'Sözleşmeyi derhâl feshedebilir; süre aranmaz.'],
  'TTK m. 1439/1 uyarınca sigortacı m. 1440’ta belirtilen süre içinde sözleşmeden cayabilir veya prim farkı isteyebilir; istenilen prim farkının on gün içinde kabul edilmemesi hâlinde sözleşmeden cayılmış kabul olunur. m. 1440/2 uyarınca cayma on beş gün içinde sigorta ettirene bildirilir.')

t('zor', 'madde', [('1439', (1,))],
  f'{K}, rizikonun gerçekleşmesinden sonra sigorta ettirenin kastıyla beyan yükümlülüğünün ihlal edildiği ve ihlalle gerçekleşen riziko arasında bağlantı bulunduğu belirlenirse sigortacı bakımından sonuç aşağıdakilerden hangisidir?',
  ['Sigortacının tazminat veya bedel ödeme borcu ortadan kalkar.'],
  ['Tazminat ihmalin derecesine göre indirilir.', 'Sigortacı tazminatın yarısını öder.', 'Sigortacı ödenen prim ile ödenmesi gereken prim arasındaki orana göre öder.', 'Sigortacı tazminatın tamamını öder.', 'Sigortacı yalnızca prim farkını isteyebilir.'],
  'TTK m. 1439/2 uyarınca sigorta ettirenin kusuru kast derecesinde ise beyan yükümlülüğünün ihlali ile gerçekleşen riziko arasında bağlantı varsa sigortacının tazminat veya bedel ödeme borcu ortadan kalkar; bağlantı yoksa sigortacı ödenen primle ödenmesi gereken prim arasındaki oranı dikkate alarak öder.')

t('orta', 'madde', [('1442', (0, 1, 2, 3))],
  f'{K}, sigortacının beyan yükümlülüğünün ihlali nedeniyle cayma hakkı aşağıdaki hâllerin hangilerinde kullanılamaz?',
  ['Cayma hakkının kullanılmasından açıkça veya zımnen vazgeçilmişse', 'Caymaya yol açan ihlale sigortacı sebebiyet vermişse', 'Sigortacı sorularından bazıları cevapsız bırakıldığı hâlde sözleşmeyi yapmışsa'],
  ['Sigorta ettiren ihlali kasten yapmışsa', 'Sigorta ettiren önemli hususu bildirmemişse', 'Prim farkı sigorta ettirence kabul edilmişse', 'Sözleşme poliçe ile belgelenmişse', 'Cayma bildirimi yazılı yapılmışsa'],
  'TTK m. 1442 uyarınca cayma hakkı; açıkça veya zımnen vazgeçilmişse, caymaya yol açan ihlale sigortacı sebebiyet vermişse veya sigortacı sorularından bazıları cevapsız bırakıldığı hâlde sözleşmeyi yapmışsa kullanılamaz.')

t('zor', 'madde', [('1444', (1,)), ('1445', (0,))],
  f'{K}, riziko ağırlaşması bakımından sigorta ettiren, işlemler bilgisi dışında yapılmışsa bunu öğrendiği tarihten itibaren en geç kaç gün içinde sigortacıya bildirir ve sigortacı öğrendiği tarihten itibaren ne kadar süre içinde fesih veya prim farkı hakkını kullanabilir?',
  ['On gün; bir ay'],
  ['Yedi gün; bir ay', 'On gün; on beş gün', 'On beş gün; bir ay', 'On gün; üç ay', 'Otuz gün; bir ay'],
  'TTK m. 1444/2 uyarınca işlemler sigorta ettirenin bilgisi dışında yapılmışsa bunu öğrendiği tarihten itibaren en geç on gün içinde sigortacıya bildirilir; m. 1445/1 uyarınca sigortacı öğrendiği tarihten itibaren bir ay içinde sözleşmeyi feshedebilir veya prim farkı isteyebilir, fark on gün içinde kabul edilmezse sözleşme feshedilmiş sayılır.')

t('orta', 'madde', [('1446', (0, 1, 2))],
  f'{K}, sigorta ettiren rizikonun gerçekleştiğini öğrenince ne yapar ve bildirimin yapılmaması veya geç yapılması hâlinde sonuç ne olur?',
  ['Gecikmeksizin bildirir; geç bildirim artışa yol açmışsa kusura göre indirim yapılır.'],
  ['Otuz gün içinde bildirir; gecikirse sigortacı sorumlu olmaz.', 'Bir yıl içinde bildirir; gecikme sonuç doğurmaz.', 'Noter aracılığıyla bildirir; gecikme tazminatı keser.', 'Bildirmezse sözleşme kendiliğinden sona erer.', 'Bildirmezse tazminat tamamen reddedilir.'],
  'TTK m. 1446/1 uyarınca sigorta ettiren, rizikonun gerçekleştiğini öğrenince durumu gecikmeksizin sigortacıya bildirir; m. 1446/2 uyarınca bildirimin yapılmaması veya geç yapılması ödenecek tazminatta artışa neden olmuşsa kusurun ağırlığına göre indirim yoluna gidilir; sigortacı rizikoyu fiilen öğrenmişse bu indirimden yararlanamaz (m. 1446/3).')

t('orta', 'capraz-madde', [('1450', (0,)), ('1451', (0,))],
  f'{K}, sosyal güvenlik kurumları ile yapılan sözleşmeler ile Kanunda hüküm bulunmayan sigorta sözleşmesi konuları bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sosyal güvenlik sözleşmelerine uygulanmaz; boşluklarda Türk Borçlar Kanunu uygulanır.'],
  ['Sosyal güvenlik sözleşmelerine aynen uygulanır; boşluklarda Medenî Kanun uygulanır.', 'Sosyal güvenlik sözleşmelerine zarar sigortası hükümleri uygulanır.', 'Boşluklarda hâkim örf ve âdete göre karar verir.', 'Boşluklarda Hukuk Muhakemeleri Kanunu uygulanır.', 'Sosyal güvenlik kurumlarıyla sözleşme yapılamaz.'],
  'TTK m. 1450 uyarınca sosyal güvenlik kurumları ile yapılan sözleşmeler hakkında kendi kanunlarında aksine hüküm bulunmadıkça bu Kanun hükümleri uygulanmaz; m. 1451 uyarınca bu Kanunda hüküm bulunmayan hâllerde sigorta sözleşmesi hakkında Türk Borçlar Kanunu hükümleri uygulanır.')

# ---------------- Zarar sigortaları (1453-1486) ----------------
t('orta', 'madde', [('1453', (1,))],
  f'{K}, mal sigortasında aksine sözleşme yoksa aşağıdakilerden hangileri sigorta kapsamında değildir?',
  ['Rizikonun gerçekleşmesi sonucu doğan kazanç kaybı', 'Sigorta edilen malın ayıbından doğan hasarlar'],
  ['Rizikonun gerçekleşmesi sonucu malın uğradığı fiziki zarar', 'Malın çalınmasından doğan zarar', 'Malın yangında yok olması', 'Malın tamir gideri', 'Malın taşınması sırasındaki hasar'],
  'TTK m. 1453/2 uyarınca rizikonun gerçekleşmesi sonucu doğan kazanç kaybı ile sigorta edilen malın ayıbından doğan hasarlar, aksine sözleşme yoksa, sigorta kapsamında değildir.')

t('orta', 'madde', [('1454', (0, 1))],
  f'{K}, üçüncü bir kişinin menfaatinin sigorta ettirilmesi hâlinde sigorta sözleşmesinden doğan haklar kime aittir?',
  ['Sigortalıya'],
  ['Sigorta ettirene', 'Sigortacıya', 'Acenteye', 'Lehtara ve sigorta ettirene birlikte', 'Sigorta ettirenin mirasçılarına'],
  'TTK m. 1454/1 uyarınca sigorta ettiren üçüncü bir kişinin menfaatini sigorta ettirebilir; sigorta sözleşmesinden doğan haklar sigortalıya aittir ve sigortalı, aksine sözleşme yoksa tazminatın ödenmesini sigortacıdan isteyebilir ve onu dava edebilir.')

t('zor', 'vaka-yorum', [('1456', (0, 1))],
  'Bir taşınmaz üzerinde ipotek bulunmakta ve malik taşınmazı sigorta ettirmiştir. Sigortacıya taşınmaz üzerinde sınırlı ayni hak bulunduğu bildirilmiştir. Hasar meydana gelmiş, sigortalı tazminatı kendisine ödenmesini istemektedir.\n**TTK’ya göre sigortacının durumu aşağıdakilerden hangisidir?**',
  ['Ayni hak sahiplerinin izni bulunmadıkça tazminatı sigortalıya ödeyemez.'],
  ['Tazminatı serbestçe sigortalıya ödeyebilir.', 'Tazminatı yalnızca sigorta ettirenin mirasçılarına ödeyebilir.', 'Ayni hak sahibinin izni yalnızca sözlü olarak yeterlidir ve gerekmez.', 'Tazminatı mahkeme kararı olmadan hiçbir hâlde ödeyemez.', 'Ayni hak sahibine bildirimde bulunma yükümlülüğü sigortalıya aittir.'],
  'TTK m. 1456/2 uyarınca sigortacıya mal üzerinde sınırlı ayni hak bulunduğu bildirildiği takdirde, ayni hak sahiplerinin izni bulunmadıkça sigortacı sigorta tazminatını sigortalıya ödeyemez; ayni hakkın sicille alenileştiği veya sigortacının bunu bildiği durumlarda bildirime gerek yoktur.')

t('orta', 'madde', [('1457', (0,))],
  f'{K}, sigortalı mal haczedilirse sigortacı, zamanında bilgilendirilmek şartıyla sigorta tazminatını kime ödeyerek borcundan kurtulur?',
  ['İcra müdürlüğüne'],
  ['Sigortalıya', 'Haczi isteyen alacaklıya doğrudan', 'Mahkeme veznesine', 'Sigorta ettirenin mirasçılarına', 'Gemi sicil müdürlüğüne'],
  'TTK m. 1457/1 uyarınca sigortalı mal haczedilirse sigortacı, zamanında bilgilendirilmek şartıyla, sigorta tazminatını icra müdürlüğüne ödeyerek borcundan kurtulur.')

t('zor', 'madde', [('1458', (0,))],
  f'{K}, sigorta koruması sözleşmenin yapılmasından önceki bir tarihten itibaren sağlanacak şekilde yapılan sigortada hangi hâlde sözleşme geçersizdir?',
  ['Rizikonun gerçekleştiğinin sigortacı ve sigorta ettiren tarafından bilinmesi'],
  ['Rizikonun gerçekleştiğinin yalnızca sigortacı tarafından bilinmesi', 'Geçmişe etkili sigortanın hiçbir hâlde yapılamaması', 'Sigorta ettirenin rizikoyu ihmal sonucu bilmemesi', 'Sigortacının geçmişe etkili sigorta için ek prim istemesi', 'Sözleşmenin poliçe düzenlenmeden yapılmış olması'],
  'TTK m. 1458/1 uyarınca sigorta geçmişe etkili yapılabilir; ancak rizikonun gerçekleştiği veya gerçekleşme ihtimalinin ortadan kalkmış olduğu, sözleşmenin yapılması sırasında sigortacı ile sigorta ettiren ve sigortadan haberi olmak şartıyla sigortalı tarafından biliniyorsa sözleşme geçersizdir.')

t('orta', 'madde', [('1460', (0,)), ('1461', (0,))],
  f'{K}, zarar sigortasında sigorta değeri ve sigorta bedeli ile sigortacının sorumluluğuna ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Sigorta değeri sigorta olunan menfaatin tam değeridir; sigortacının sorumluluğu sigorta bedeli ile sınırlıdır ve uğranılan zarardan fazlasını ödemez.'],
  ['Sigorta değeri sigorta bedeline eşittir; sigortacı bedelin tamamını her hâlde öder.', 'Sigorta değeri sigortacının belirlediği değerdir; zarar bedeli aşarsa fazlası da ödenir.', 'Sigorta bedeli sigorta değerini aşarsa fazlası sigortalıya ödenir.', 'Sigorta değeri menfaatin yarı değeridir; sorumluluk sınırsızdır.', 'Sigortacı zarara bakmaksızın sigorta bedeli kadar tazminat öder.'],
  'TTK m. 1460 uyarınca sigorta değeri sigorta olunan menfaatin tam değeridir; m. 1461/1 uyarınca sigortacının sorumluluğu sigorta bedeli ile sınırlıdır ve bedel rizikonun gerçekleştiği andaki menfaat değerini aşsa bile sigortacı uğranılan zarardan fazlasını ödemez.')

t('zor', 'vaka-yorum', [('1462', (0,))],
  'Değeri 200.000 TL olan bir makine 100.000 TL bedelle sigorta ettirilmiştir. Sözleşmede aksine bir hüküm yoktur. Makine kısmen zarar görmüş ve zarar 60.000 TL olarak tespit edilmiştir.\n**Sigortacının ödeyeceği tazminat kaç TL’dir?**',
  ['30.000 TL'],
  ['60.000 TL', '40.000 TL', '50.000 TL', '100.000 TL', '20.000 TL', '45.000 TL'],
  'TTK m. 1462 uyarınca sigorta bedeli sigorta değerinden azsa (eksik sigorta) ve menfaatin bir kısmı zarar görmüşse sigortacı, aksine sözleşme yoksa sigorta bedelinin sigorta değerine olan oranına göre tazminat öder: 100.000 / 200.000 = 1/2 oranıyla 60.000 TL zararın yarısı, yani 30.000 TL ödenir.')

t('zor', 'madde', [('1463', (0, 1))],
  f'{K}, sigorta bedelinin sigorta olunan menfaatin değerinin üstünde olması (aşkın sigorta) hâlinde aşağıdakilerden hangisi doğrudur?',
  ['Aşan kısım geçersizdir; bedel ve prim indirilir, fazla prim iade edilir.'],
  ['Aşan kısım da geçerlidir ve sigortacı tarafından ödenir.', 'Sözleşme her hâlde baştan itibaren geçersiz sayılır.', 'Aşan kısım sigortacıda kalır; yalnızca prim indirilir.', 'Aşan kısım sigortalının mirasçılarına ödenir.', 'Fazla prim iade edilmez ve bedel indirilmez.'],
  'TTK m. 1463/1 uyarınca sigorta bedeli menfaatin değerinin üstündeyse aşan kısım geçersizdir; sigorta bedeli ve primin onu karşılayan kısmı indirilir, tahsil edilmiş fazla prim geri verilir. Mali çıkar sağlamak amacıyla kötüniyetle yapılan aşkın sigorta sözleşmesi ise geçersizdir (m. 1463/2).')

t('zor', 'madde', [('1464', (0, 1))],
  f'{K}, taraflar sözleşme ile sigorta değerini belirli bir para olarak belirlemişlerse (takseli sigorta) ve takse esaslı şekilde fahişse sigortacı ne isteyebilir?',
  ['Taksenin indirilmesini'],
  ['Sözleşmenin iptalini', 'Primin iki katına çıkarılmasını', 'Sigorta ettirenin sorumluluğunun kaldırılmasını', 'Tazminatın tamamen reddedilmesini', 'Taksenin artırılmasını'],
  'TTK m. 1464 uyarınca taraflarca belirlenen para sigorta değeri için esas olur; takse esaslı şekilde fahişse sigortacı taksenin indirilmesini isteyebilir.')

t('zor', 'madde', [('1466', (0, 1))],
  f'{K}, bir menfaatin birden çok sigortacı tarafından aynı zamanda, aynı sürelerle ve aynı rizikolara karşı sigorta edilmesi (müşterek sigorta) hâlinde sigortacıların sorumluluğu nasıl belirlenir?',
  ['Menfaat değerine kadar geçerli; her sigortacı kendi bedeli oranında sorumlu.'],
  ['İlk sigortacı sorumlu olur, diğerleri sorumlu tutulamaz.', 'Sigortacılar bedellerine bakılmaksızın eşit oranda sorumlu olur.', 'En yüksek bedelli sigortacı sorumlu olur.', 'Sigorta bedellerinin toplamı kadar tazminat ödenir.', 'Sigortacılardan biri seçilir; tazminat ondan istenir.'],
  'TTK m. 1466/1 uyarınca aynı menfaat birden çok sigortacı tarafından aynı zamanda, aynı sürelerle ve aynı rizikolara karşı sigorta edilmişse sözleşmelerin hepsi ancak menfaatin değerine kadar geçerli sayılır ve sigortacılardan her biri, bedellerin toplamına göre kendi sigorta ettiği bedel oranında sorumlu olur.')

t('zor', 'madde', [('1467', (0, 1, 2, 3))],
  f'{K}, değerinin tamamı sigorta olunan bir menfaatin sonradan aynı rizikolara karşı aynı süreler için yeniden sigorta ettirilmesi (çifte sigorta) hâlinde sigorta hangi şartlarda geçerli sayılır?',
  ['Sonraki ve önceki sigortacılar onay verirse', 'Sigorta ettiren, önceki sigortadan doğan haklarını ikinci sigortacıya devir veya feragat etmişse', 'Sonraki sigortacının sorumluluğu yalnızca önceki sigortacının ödemediği tazminatla sınırlı kılınmışsa'],
  ['Sigorta ettiren ikinci sigortayı yalnızca sözlü olarak bildirmişse', 'İkinci sigortacı önceki sigortadan haberdar olduğunu beyan etmişse', 'Prim farkı peşin ödenmişse', 'İkinci sigorta farklı bir ülkede yapılmışsa', 'Önceki sigortacı sözleşmeyi feshetmişse'],
  'TTK m. 1467 uyarınca çifte sigorta ancak sonraki ve önceki sigortacıların onay vermesi, sigorta ettirenin önceki sigortadan doğan haklarını devir veya feragat etmesi (ikinci poliçeye yazılması şartıyla) ya da sonraki sigortacının yalnızca önceki sigortacının ödemediği tazminattan sorumlu tutulması (önceki sigortanın poliçeye yazılması şartıyla) hâllerinde geçerli sayılır.')

t('orta', 'vaka-yorum', [('1470', (0,))],
  'Bir kişi evini sigorta ettirmiş, sonra evi satmıştır. Sözleşmede bu konuda bir hüküm yoktur.\n**TTK’ya göre sigorta ilişkisinin durumu aşağıdakilerden hangisidir?**',
  ['Sigorta edilen menfaatin sahibi değiştiğinden, aksine sözleşme yoksa sigorta ilişkisi sona erer.'],
  ['Sigorta ilişkisi yeni malik lehine kendiliğinden devam eder.', 'Sigorta ilişkisi yalnızca sigortacının onayıyla sona erer.', 'Sigorta ilişkisi mahkeme kararıyla sona erer.', 'Sigorta ilişkisi eski malik lehine sürer.', 'Sigorta ilişkisi ancak yeni malikin yazılı bildirimiyle sona erer.'],
  'TTK m. 1470/1 uyarınca sigorta edilen menfaatin sahibinin değişmesi hâlinde, aksine sözleşme yoksa, sigorta ilişkisi sona erer.')

t('orta', 'madde', [('1471', (0, 1))],
  f'{K}, sigorta ettiren hasarın saptanmasından önce hasar konusu yerde ve malda hasarın sebebini veya miktarını belirlemeyi güçleştirecek değişiklik yaparsa, değişiklik sigortacının onayı veya zararı azaltma amacıyla yapılmamışsa ve kusurluysa sonuç ne olur?',
  ['Kusurun ağırlığına göre tazminattan indirime gidilir.'],
  ['Sigortacı tazminat borcundan tamamen kurtulur.', 'Sözleşme kendiliğinden sona erer.', 'Tazminat iki katına çıkar.', 'Sigorta ettiren yalnızca para cezası öder.', 'Sigortacı prim iadesi yapmak zorundadır.'],
  'TTK m. 1471/2 uyarınca bu yükümlülüğün kusurlu ihlalinde, ihlal ile zarar arasında illiyet bulunması şartıyla, kusurun ağırlığına göre tazminattan indirime gidilir.')

t('zor', 'capraz-madde', [('1472', (0,)), ('1491', (2,))],
  f'{K}, sigortacının tazminat ödedikten sonra sigortalının zarardan sorumlulara karşı dava hakkının tazmin ettiği bedel kadar sigortacıya geçmesi (halefiyet) hangi sigorta türünde uygulanmaz?',
  ['Hayat sigortalarında'],
  ['Mal sigortalarında', 'Yangın sigortalarında', 'Nakliyat sigortalarında', 'Sorumluluk sigortalarında', 'Hastalık sigortalarında, gerçek zararı karşılayan sağlık sigortası hâli dışında'],
  'TTK m. 1472/1 uyarınca sigortacı tazminatı ödediğinde hukuken sigortalının yerine geçer ve sorumlulara karşı dava hakkı tazmin ettiği bedel kadar sigortacıya intikal eder; m. 1491/3 uyarınca 1472. madde hayat sigortalarında uygulanmaz.')

t('orta', 'madde', [('1475', (0,))],
  f'{K}, sorumluluk sigortasında sigortalı sorumluluğunu gerektirecek olayları sigortacıya en geç ne kadar süre içinde bildirir?',
  ['On gün'],
  ['Yedi gün', 'On beş gün', 'Bir ay', 'Üç gün', 'Kırk beş gün'],
  'TTK m. 1475/1 uyarınca sigortalı sorumluluğunu gerektirecek olayları on gün içinde sigortacıya bildirir.')

t('zor', 'madde', [('1476', (0, 3))],
  f'{K}, sorumluluk sigortasında sigortacı, bildirimden itibaren kaç gün içinde zarar görenin istemleriyle ilgili işlemleri ve savunmayı üstlenip üstlenmeyeceğini sigortalıya bildirmelidir ve sigortalının sigortacının onayı olmadan yaptığı sulh sözleşmesi ne zaman sigortacıya karşı geçersiz olur?',
  ['Beş gün; bildirimden itibaren on beş gün içinde onay verilmemişse'],
  ['On gün; bildirimden itibaren otuz gün içinde onay verilmemişse', 'Beş gün; bildirimden itibaren yedi gün içinde onay verilmemişse', 'On beş gün; bildirimden itibaren beş gün içinde onay verilmemişse', 'Yedi gün; bildirimden itibaren on gün içinde onay verilmemişse', 'Otuz gün; bildirimden itibaren bir ay içinde onay verilmemişse'],
  'TTK m. 1476/1 uyarınca sigortacı, bildirimden itibaren beş gün içinde işlemlerin gerçekleştirilmesini ve savunmaya yardımı üstlenip üstlenmeyeceğini sigortalıya bildirir; m. 1476/4 uyarınca sigortalının sigortacının onayı olmadan yaptığı sulh sözleşmesi, bildirimden itibaren on beş gün içinde onay verilmemişse sigortacıya karşı geçersizdir.')

t('orta', 'madde', [('1477', (0,))],
  f'{K}, sorumluluk sigortasında sigortalının sorumluluk konusu olayı kasten gerçekleştirmesinden doğan zararlar bakımından sigortacı ne durumdadır?',
  ['Sorumlu olmaz.'],
  ['Zarar görene karşı sorumlu olur, sigortalıya rücu eder.', 'Zararın yarısından sorumlu olur.', 'Yalnızca ağır kusur hâlinde sorumlu olmaz.', 'Prim iadesi yaparak sorumlu olur.', 'Zarar gören kabul ederse sorumlu olur.'],
  'TTK m. 1477 uyarınca sigortacı, sigortalının sorumluluk konusu olayı kasten gerçekleştirmesinden doğan zararlardan sorumlu olmaz.')

t('zor', 'madde', [('1478', (0,)), ('1480', (0,))],
  f'{K}, sorumluluk sigortasında zarar gören kime karşı ve hangi süre içinde doğrudan başvurabilir; sigortacı ödeyeceği tazminatı sigorta sözleşmesinden doğan alacaklarıyla takas edebilir mi?',
  ['Sigortacıdan bedele kadar süre içinde isteyebilir; takas edilemez.'],
  ['Sigortalıdan isteyebilir; sigortacı takas edebilir.', 'Sigortacıdan süresiz isteyebilir; takas edilebilir.', 'Sigortacıdan bir yıl içinde isteyebilir; takas edilemez.', 'Bedelin üzerinde de isteyebilir; takas edilemez.', 'Mahkeme kararıyla isteyebilir; takas edilebilir.'],
  'TTK m. 1478 uyarınca zarar gören, zararın sigorta bedeline kadar olan kısmının tazminini sigorta sözleşmesi için geçerli zamanaşımı süresi içinde doğrudan sigortacıdan isteyebilir; m. 1480 uyarınca sigortacı zarar görene ödeyeceği tazminatı sigorta sözleşmesinden doğan alacakları ile takas edemez.')

t('orta', 'madde', [('1483', (0,))],
  f'{K}, sigortacılar faaliyet gösterdikleri dalların kapsamında bulunan zorunlu sigortalar bakımından hangi yükümlülük altındadır?',
  ['Zorunlu sigortaları yapmaktan kaçınamazlar.'],
  ['Zorunlu sigortaları yalnızca prim peşin ödenirse yaparlar.', 'Zorunlu sigortaları dilerlerse reddedebilirler.', 'Zorunlu sigortaları yalnızca bir yıl süreyle yaparlar.', 'Zorunlu sigortaları yalnızca sigorta ettirenin mali durumu uygunsa yaparlar.', 'Zorunlu sigorta yapma yükümlülükleri yoktur.'],
  'TTK m. 1483 uyarınca sigortacılar, diğer kanunlardaki hükümler saklı kalmak üzere, faaliyet gösterdikleri dalların kapsamında bulunan zorunlu sigortaları yapmaktan kaçınamazlar.')

t('zor', 'madde', [('1484', (0, 1))],
  f'{K}, zorunlu sigortalarda sigortacı sigortalıya karşı ifa borcundan kurtulmuş olsa da zarar gören bakımından ifa borcu hangi miktara kadar devam eder ve sigorta ilişkisinin sona ermesi zarar görene karşı ne zaman hüküm doğurur?',
  ['Zorunlu sigorta miktarına kadar; sigortacının sona erme durumunu yetkili mercilere bildirmesinden bir ay sonra'],
  ['Sigorta bedelinin iki katına kadar; bildirimden yedi gün sonra', 'Zorunlu sigorta miktarına kadar; bildirimden on beş gün sonra', 'Zarar tutarının yarısına kadar; bildirimden bir ay sonra', 'Sigortalının kusur oranına kadar; bildirimden anında', 'Sigorta bedelinin yarısına kadar; bildirimden üç ay sonra'],
  'TTK m. 1484 uyarınca sigortacının zarar gören bakımından ifa borcu zorunlu sigorta miktarına kadar devam eder; sigorta ilişkisinin sona ermesi zarar görene karşı ancak sigortacının sözleşmenin sona erdiğini veya ereceğini yetkili mercilere bildirmesinden bir ay sonra hüküm doğurur.')

# ---------------- Can sigortaları (1487-1520) ----------------
t('orta', 'madde', [('1487', (0, 1))],
  f'{K}, hayatı sigorta edilen kimse ilk primin ödenmesinden önce ölmüşse hayat sigortası sözleşmesinin durumu aşağıdakilerden hangisidir?',
  ['Sözleşme geçersizdir.'],
  ['Sözleşme geçerlidir ve bedel ödenir.', 'Sözleşme mirasçılar için devam eder.', 'Sözleşme askıda kalır.', 'Sözleşmenin yarısı geçerlidir.', 'Sözleşme yalnızca lehtar yararına geçerli sayılır.'],
  'TTK m. 1487/2 uyarınca hayatı sigorta edilen kimse ilk primin ödenmesinden önce ölmüşse sigorta sözleşmesi geçersizdir.')

t('zor', 'madde', [('1488', (0,))],
  f'{K}, birden çok kişi tarafından verilen katkı payları ile oluşturulan varlıkların, belirli bir tarihte hayatta kalanlar ve ölenin önceden belirlemiş olması hâlinde lehtarlar arasında paylaştırılması ilkesiyle kurulan düzenleme aşağıdakilerden hangisidir?',
  ['Tontin'],
  ['Reasürans', 'Takseli sigorta', 'Karşılıklı sigorta', 'Grup sigortası', 'Prim ödenmesinden muaf sigorta'],
  'TTK m. 1488 uyarınca birden çok kişi tarafından verilen katkı payları ile oluşturulan varlıkların belirli bir tarihte hayatta kalanlar ve ölenin önceden belirlemiş olması hâlinde lehtarlar arasında paylaştırılması ilkesi uyarınca tontinler kurulabilir.')

t('zor', 'madde', [('1489', (0,))],
  f'{K}, hayat sigortasında sigorta ettiren, sigortacının cayma hakkını kullanabileceğini bildirmesinden itibaren ne kadar süre içinde sözleşmeden cayabilir ve bilgilendirme yapılmamışsa cayma hakkı ne zaman sona erer?',
  ['On beş gün; ilk primin ödenmesinden bir ay sonra'],
  ['Yedi gün; ilk primin ödenmesinden on beş gün sonra', 'Otuz gün; ilk primin ödenmesinden iki ay sonra', 'On beş gün; ilk primin ödenmesinden bir yıl sonra', 'On gün; ilk primin ödenmesinden bir ay sonra', 'Bir ay; ilk primin ödenmesinden üç ay sonra'],
  'TTK m. 1489/1 uyarınca sigorta ettiren, sigortacının kendisine cayma hakkını kullanabileceğini bildirmesinden itibaren on beş gün içinde sözleşmeden cayabilir; bilgilendirme yapılmamışsa cayma hakkı ilk primin ödenmesinden bir ay sonra sona erer.')

t('zor', 'madde', [('1490', (1,))],
  f'{K}, başkasının hayatı üzerine ölüm ihtimaline karşı sigorta yapılabilmesi için aşağıdaki şartlardan hangileri aranır?',
  ['Lehtarın o kişinin hayatının devamında menfaatinin bulunması', 'Sigorta bedelinin mutat cenaze giderlerini aşması hâlinde sigortalının veya kanuni temsilcisinin yazılı izni'],
  ['Sigortalının noter huzurunda imza atması', 'Sigortalının sigortacıya doktor raporu sunması', 'Lehtarın sigortalının mirasçısı olması', 'Sigortalının onsekiz yaşını doldurması', 'Sigorta ettirenin ticaret siciline kayıtlı olması'],
  'TTK m. 1490/2 uyarınca başkasının hayatı üzerine sigorta yapılabilmesi için o kişinin hayatının devamında lehtarın menfaatinin bulunması şarttır; ayrıca ölüm ihtimaline karşı yapılan sigortalarda bedel mutat cenaze giderlerini aşarsa sigortalının veya varsa kanuni temsilcisinin yazılı izni gerekir.')

t('orta', 'madde', [('1492', (0,))],
  f'{K}, sigorta ettiren ile sigortacı arasında doktor incelemesi kararlaştırılmış olsa bile sigortacı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sigortalanacak kişiyi bu incelemeyi yaptırmaya zorlayamaz.'],
  ['Sigortalanacak kişiyi incelemeye zorlayabilir.', 'İnceleme yaptırmadan sözleşmeyi feshedebilir.', 'İnceleme masrafını sigortalıdan tahsil edebilir.', 'İnceleme sonucunu üçüncü kişilere açıklayabilir.', 'İnceleme için mahkemeden zorunlu karar alabilir.'],
  'TTK m. 1492 uyarınca sigorta ettiren ile sigortacı arasında sigorta edilecek kişinin doktor incelemesinden geçmesi kararlaştırılmış olsa bile sigortacı sigortalanacak kişiyi bu incelemeyi yaptırmaya zorlayamaz.')

t('zor', 'madde', [('1493', (1, 2, 4))],
  f'{K}, hayat sigortasında lehtar atanmasına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Sigorta ettiren, atadığı lehtarı sigortacıya bildirir.', 'Lehtarın bildirilmemesi hâlinde sigortacı iyiniyetle yaptığı ödeme ile borcundan kurtulur.', 'Lehtar atanması ve değişiklikleri sigortacının iznine bağlı değildir.'],
  ['Lehtar atanması için sigortacının yazılı onayı aranır.', 'Lehtar yalnızca gerçek kişi olabilir.', 'Lehtar değişikliği sigorta ettiren için mahkeme iznine bağlıdır.', 'Lehtar bildirilmezse sigorta sözleşmesi geçersizdir.', 'Lehtar atanması yalnızca noter huzurunda yapılabilir.'],
  'TTK m. 1493 uyarınca sigorta ettiren, gerçek ya da tüzel kişi lehine sigorta yapabilir; atadığı lehtarı sigortacıya bildirir; bildirilmemişse sigortacı iyiniyetle yaptığı ödeme ile borcundan kurtulur; lehtar atanması ve değişiklikleri sigortacının iznine bağlı değildir.')

t('zor', 'madde', [('1494', (0, 1))],
  f'{K}, ölüm rizikosuna karşı yapılan hayat sigortalarında lehtar belirtilmemişse sözleşme kimin lehine yapılmış kabul edilir?',
  ['Sigorta ettirenin mirasçıları lehine'],
  ['Sigortalının eşi lehine', 'Sigortacının seçeceği kişi lehine', 'Sigorta ettirenin alacaklıları lehine', 'Devlet lehine', 'Sigortalının çocukları lehine'],
  'TTK m. 1494/2 uyarınca ölüm rizikosuna karşı yapılan sigortalarda lehtar belirtilmemişse sözleşmenin sigorta ettirenin mirasçıları lehine, yaşama ihtimaline karşı yapılmış sigortalarda ise sigortalı lehine yapıldığı kabul olunur.')

t('orta', 'madde', [('1496', (0, 1))],
  f'{K}, grup sigortası yapılabilmesi için gruptaki kişi sayısı en az kaç olmalıdır ve sözleşmeden sonra grubun bu sayının altına düşmesi sözleşmeyi nasıl etkiler?',
  ['En az on kişi; sözleşmenin geçerliliğini etkilemez.'],
  ['En az beş kişi; sözleşme sona erer.', 'En az yirmi kişi; sözleşmenin geçerliliğini etkilemez.', 'En az on kişi; sözleşme kendiliğinden sona erer.', 'En az üç kişi; sözleşme yeniden onaylanmalıdır.', 'En az elli kişi; sözleşme feshedilebilir.'],
  'TTK m. 1496/1 uyarınca en az on kişiden oluşan, sigorta ettiren tarafından belirli kıstaslara göre kimlerden oluştuğunun belirlenebilmesi imkânı bulunan bir gruba dâhil kişiler lehine tek bir sözleşme ile sigorta yapılabilir; sözleşmenin yapılmasından sonra grubun on kişinin altına düşmesi sözleşmenin geçerliliğini etkilemez.')

t('zor', 'madde', [('1497', (0,))],
  f'{K}, sigortalının yaşının sözleşme yapılırken yanlış bildirilmesi sonucu prim düşük belirlenmişse sigorta bedeli nasıl ödenir?',
  ['Gerçek yaşa göre alınması gereken primin belirlenen prime olan oranına göre'],
  ['Sigorta bedelinin tamamı ödenir.', 'Sigorta bedelinin yarısı ödenir.', 'Sigorta bedeli hiç ödenmez.', 'Sigorta bedeli ödenen primin iki katı olarak ödenir.', 'Yalnızca ödenen primler iade edilir.'],
  'TTK m. 1497/1 uyarınca sigortalının sözleşmenin yapılması sırasında yaşının yanlış bildirilmesi sonucu prim düşük belirlenmişse sigorta bedeli, gerçek yaşa göre alınması gereken primin belirlenen prime olan oranına göre ödenir.')

t('zor', 'madde', [('1498', (0,))],
  f'{K}, hayat sigortasında sözleşmenin yapılmasından itibaren (yenilemeler dâhil) kaç yıl geçmişse sigortacı beyan yükümlülüğünün ihlali nedeniyle sözleşmeden cayamaz, yalnızca prim farkı isteyebilir (ihlal kasıtlı değilse)?',
  ['Beş yıl'],
  ['İki yıl', 'Üç yıl', 'Bir yıl', 'On yıl', 'Altı ay'],
  'TTK m. 1498/1 uyarınca sigortacı, yenilemeler de dâhil olmak üzere sözleşmenin yapılmasından itibaren beş yıl geçmişse beyan yükümlülüğünün ihlali nedeniyle sözleşmeden cayamaz, sadece prim farkı isteyebilir; meğerki ihlal kasıtlı olsun.')

t('zor', 'capraz-madde', [('1500', (0,)), ('1501', (0,)), ('1502', (0,))],
  f'{K}, sigortadan ayrılma, ödünç verme ve prim ödenmesinden muaf sigorta haklarından yararlanılabilmesi için sözleşmenin en az ne kadar süredir yürürlükte olması ve hangi primin ödenmiş olması gerekir?',
  ['En az bir yıldır yürürlükte olması ve bir yıllık primin ödenmiş olması'],
  ['En az iki yıldır yürürlükte olması ve iki yıllık primin ödenmiş olması', 'En az altı aydır yürürlükte olması ve ilk taksidin ödenmiş olması', 'En az üç yıldır yürürlükte olması ve bir yıllık primin ödenmiş olması', 'En az bir yıldır yürürlükte olması ve primlerin tamamının ödenmiş olması', 'En az beş yıldır yürürlükte olması ve bir yıllık primin ödenmiş olması'],
  'TTK m. 1500, 1501 ve 1502 uyarınca sigortadan ayrılma, ödünç alma ve prim ödenmesinden muaf sigorta hakları, en az bir yıldan beri yürürlükte bulunan ve bir yıllık primi ödenmiş olan sigorta sözleşmelerinde kullanılabilir.')

t('zor', 'madde', [('1503', (0,))],
  f'{K}, ölüm ihtimaline karşı yapılan hayat sigortasında sigortalı kaç yıldan beri devam eden sözleşmede intihar ederse sigortacı sigorta bedelini ödemekle yükümlüdür?',
  ['En az üç yıldan beri devam eden sözleşmede'],
  ['En az bir yıldan beri devam eden sözleşmede', 'En az iki yıldan beri devam eden sözleşmede', 'En az beş yıldan beri devam eden sözleşmede', 'En az altı aydan beri devam eden sözleşmede', 'En az on yıldan beri devam eden sözleşmede'],
  'TTK m. 1503/1 uyarınca sigortalı, yenilemeler dâhil en az üç yıldan beri devam eden ve ölüm ihtimaline karşı yapılan bir sözleşmede bu süre geçtikten sonra intihar ederse veya intihara teşebbüs sonucu ölürse sigortacı sigorta bedelini ödemekle yükümlüdür. Akli melekelerdeki rahatsızlık sebebiyle üç yıldan önce gerçekleşen intihar hâlinde de bedel ödenir (m. 1503/2).')

t('zor', 'madde', [('1504', (0, 1))],
  f'{K}, hayat sigortasında sigorta ettiren sigortalıyı öldürürse sigortacı bakımından, lehtar sigortalıyı öldürürse ise sigorta bedelinin akıbeti bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sigortacı bedel ödeme borcundan kurtulur; lehtar bedelden mahrum kalır ve bedel ölenin mirasçılarına ödenir.'],
  ['Sigortacı bedeli yine öder; lehtar bedelin yarısını alır.', 'Sigortacı bedelin yarısını öder; lehtar bedelden mahrum kalmaz.', 'Sigortacı borçtan kurtulur; lehtarın payı sigortacıda kalır.', 'Bedel devlete ödenir; sigortacı borçtan kurtulmaz.', 'Bedel iki katına çıkarılarak sigorta ettirenin mirasçılarına ödenir.'],
  'TTK m. 1504/1 uyarınca sigorta ettiren, sigorta bedelini ödeme borcunun doğmasını sağlamak amacıyla sigortalıyı öldürür veya öldürülmesinde suç ortaklığı ederse sigortacı bedel ödeme borcundan kurtulur; m. 1504/2 uyarınca lehtar sigortalıyı öldürmüşse veya suç ortaklığı etmişse sigorta bedelinden mahrum kalır ve bu bedel ölenin mirasçılarına ödenir.')

t('zor', 'madde', [('1505', (0, 3))],
  f'{K}, sigorta ettiren lehine sigorta sözleşmesinden doğan alacaklar haczedilir veya sigorta ettiren hakkında iflas açılırsa lehtarın sigorta ettirenin yerine taraf olabilmesi için haczi öğrendiği veya iflasın açıldığı tarihten itibaren ne kadar süre içinde sigortacıya bildirimde bulunması gerekir?',
  ['Bir ay'],
  ['On beş gün', 'Üç ay', 'Bir hafta', 'Altı ay', 'On gün'],
  'TTK m. 1505/4 uyarınca lehtarın veya eş ve çocukların, sigorta ettirenin yerine sözleşmeye taraf olabilmeleri için sigortacıya bildirimde bulunmaları şarttır; haczi öğrendikleri veya iflasın açıldığı tarihten başlayarak bir ay içinde bildirim yapmamaları hâlinde bu hak düşer.')

t('orta', 'madde', [('1507', (0,))],
  f'{K}, kaza sigortasında ölümün sigorta bedelinin ödenmesini gerektirmesi için ölüm ani olarak veya kaza tarihinden itibaren en çok ne kadar süre içinde gerçekleşmiş olmalıdır?',
  ['Bir yıl'],
  ['Altı ay', 'İki yıl', 'Üç ay', 'Üç yıl', 'Bir ay'],
  'TTK m. 1507/1 uyarınca ölüm, ani olarak veya kaza tarihinden itibaren en çok bir yıl içinde gerçekleşmiş ise sigorta bedeli sigorta ettirene yahut onun tarafından belirlenmiş kişiye ödenir.')

t('orta', 'madde', [('1509', (0,)), ('1508', (0,))],
  f'{K}, kaza sigortası bakımından aşağıdakilerden hangisi doğrudur?',
  ['Başkasının kazalarına karşı da yapılabilir; aksi yoksa tedavi giderleri ödenir.'],
  ['Sigorta ettirenin kazalarına karşı yapılabilir; tedavi giderleri ödenmez.', 'Başkasının kazalarına karşı yapılamaz; tedavi giderleri ödenir.', 'Tedavi giderleri sigorta kapsamına girmez; başkası için yapılamaz.', 'İş kazalarına karşı yapılabilir; bedel ödenir.', 'Sigortacı poliçedeki bedeli öder; tedavi giderlerini ödemez.'],
  'TTK m. 1509 uyarınca kazaya karşı sigorta, sigorta ettirenin veya başkasının uğrayabileceği kazalara karşı yapılabilir; m. 1508 uyarınca sigortacı, aksi kararlaştırılmamışsa, poliçede yazılı bedelden başka sigortalının yaptığı tedavi giderlerini de ödemekle yükümlüdür.')

t('zor', 'madde', [('1513', (0, 1, 2, 3, 4, 5))],
  f'{K}, sağlık sigortası ile sigortacının teminat verdiği hususlar arasında aşağıdakilerden hangisi sayılmamıştır?',
  ['Sigortalının ev ve işyeri kira giderleri', 'Sigortalının seyahat ve konaklama giderleri'],
  ['Hastalık sonucu gerekli hâle gelen ilaç dâhil tıbbi bakım giderleri', 'Tedavinin yatarak yapılmasının gerektiği durumlarda günlük hastane giderleri', 'Hastalık sonucu çalışamamaktan doğan günlük iş görememe parası', 'Bakıma ihtiyaç duyulması hâlinde bakım giderleri veya gündelik bakım parası', 'Gebelik ve doğum giderleri'],
  'TTK m. 1513/1 sağlık sigortasında teminatı; tıbbi bakım giderleri (ilaç, gebelik ve doğum, erken tanı), günlük hastane giderleri, günlük iş görememe parası ve bakım giderleri veya gündelik bakım parası olarak sayar; kira ve seyahat giderleri bu listede yoktur.')

t('zor', 'madde', [('1515', (0,))],
  f'{K}, lehtarı belirleyerek başkasının hastalığı üzerine sigorta yapılabilmesi için aşağıdaki şartlardan hangileri aranır?',
  ['Hastalık sahibi ile lehtar arasında bir menfaat ilişkisinin bulunması', 'Sigortalının yazılı izninin alınması', 'Sigortalı onbeş yaşını doldurmuşsa ayrıca onun da izninin alınması'],
  ['Sigortalının noter onaylı vekâletname vermesi', 'Lehtarın sigortalının kan hısmı olması', 'Sigortalının sigortacıya sağlık raporu sunması', 'Sigorta bedelinin cenaze giderini aşmaması', 'Kanuni temsilcinin lehtar olarak belirlenmiş olması'],
  'TTK m. 1515/1 uyarınca lehtarı belirleyerek başkasının hastalığı üzerine sigorta yapılabilmesi için o kimse ile lehtar arasında menfaat ilişkisi bulunması, sigortalının yazılı izninin alınması (kanuni temsilcisi varsa onun tarafından) ve sigortalı onbeş yaşını doldurmuşsa ayrıca onun da izninin alınması şarttır.')

t('orta', 'madde', [('1517', (0,))],
  f'{K}, doğum sırasında ana babadan biri için yaptırılmış hastalık veya sağlık sigortası bulunuyorsa yeni doğan bebeğin ek prim olmaksızın sigorta kapsamına girebilmesi için doğumun en geç ne kadar süre içinde sigortacıya bildirilmesi gerekir?',
  ['İki ay'],
  ['Bir ay', 'On beş gün', 'Üç ay', 'Altı ay', 'Otuz gün'],
  'TTK m. 1517/1 uyarınca doğum sırasında ana babadan biri için yaptırılmış bir hastalık veya sağlık sigortası bulunması hâlinde, aksi kararlaştırılmamışsa, doğumun tamamlanmasından itibaren bebek ek prim olmaksızın sigorta kapsamına girer; bunun için doğumun en geç iki ay içinde sigortacıya bildirilmesi gerekir. Evlat edinilen küçükler hakkında da aynı hüküm uygulanır.')

# ---------------- Son hükümler (1521-1530) ----------------
t('orta', 'madde', [('1521', (0,))],
  f'{K}, ticaret şirketlerinde ortakların veya pay sahiplerinin şirketle veya birbirleriyle şirket ortaklığından ya da pay sahipliğinden kaynaklanan davalarında hangi yargılama usulü uygulanır?',
  ['Basit yargılama usulü'],
  ['Yazılı yargılama usulü', 'Sulh hukuk mahkemelerinde görülen usul', 'Tahkim usulü', 'Çekişmesiz yargı usulü', 'İcra tetkik mercii usulü'],
  'TTK m. 1521 uyarınca ticaret şirketlerinde ortakların veya pay sahiplerinin şirketle veya birbirleriyle şirket ortaklığından veya pay sahipliğinden kaynaklanan davalarında ve şirketin yönetim kurulu üyeleri, yöneticileri, müdürleri, tasfiye memurları ya da denetçilerine karşı açılacak davalarda basit yargılama usulü uygulanır.')

t('zor', 'madde', [('1523', (1, 3, 4))],
  f'{K}, küçük ve orta ölçekli olsalar dahi büyük sermaye şirketi sayılan şirketler ile bu şirketlerin büyüklük konumunun değişmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bankalar, sigorta ve emeklilik şirketleri büyük sayılır; konum iki dönemde değişir.'],
  ['Yalnızca bankalar büyük sayılır; konum bir dönemde değişir.', 'Sigorta acenteleri büyük sayılır; konum üç dönemde değişir.', 'Halka açık şirketler büyük sayılır; konum her yıl belirlenir.', 'Emeklilik şirketleri büyük sayılmaz; konum iki dönemde değişir.', 'Anonim şirketler büyük sayılır; konum hiçbir hâlde değişmez.'],
  'TTK m. 1523/2-b uyarınca esas faaliyet konularından biri varlıkları güvenilir kişi sıfatıyla geniş bir kitle adına muhafaza etmek olan bankalar, yatırım bankaları, sigorta şirketleri, emeklilik şirketleri ve benzerleri büyük sermaye şirketi sayılır; m. 1523/3 uyarınca büyüklük ölçütlerinin bilanço günü itibarıyla birbirini izleyen iki faaliyet döneminde aşılması veya altında kalınması şirketin büyüklük yönünden konumunu değiştirir.')

t('zor', 'madde', [('1524', (1,))],
  f'{K}, denetime tabi sermaye şirketleri kuruluşlarının ticaret siciline tescili tarihinden itibaren en geç ne kadar süre içinde bir internet sitesi açmak ve bu sitenin belirli bir bölümünü kanunen yapılması gereken ilanlara özgülemek zorundadır?',
  ['Üç ay'],
  ['Bir ay', 'On beş gün', 'Altı ay', 'Bir yıl', 'Kırk beş gün'],
  'TTK m. 1524/1 uyarınca 397. maddenin dördüncü fıkrası uyarınca denetime tabi olan sermaye şirketleri, kuruluşlarının ticaret siciline tescili tarihinden itibaren üç ay içinde bir internet sitesi açmak ve bu sitenin belirli bir bölümünü şirketçe kanunen yapılması gereken ilanların yayımlanmasına özgülemek zorundadır.')

t('zor', 'madde', [('1524', (5,))],
  f'{K}, daha uzun bir süre öngörülmedikçe şirketin internet sitesine konulan bir içerik, üzerinde bulunan tarihten itibaren en az ne kadar süreyle internet sitesinde kalır?',
  ['Altı ay'],
  ['Üç ay', 'Bir yıl', 'Bir ay', 'İki yıl', 'On iki ay'],
  'TTK m. 1524/5 uyarınca bu Kanun ve ilgili diğer kanunlarda veya idari düzenlemelerde daha uzun bir süre öngörülmedikçe şirketin internet sitesine konulan bir içerik, üzerinde bulunan tarihten itibaren en az altı ay süreyle internet sitesinde kalır; aksi hâlde konulmamış sayılır.')

t('zor', 'madde', [('1526', (0, 1))],
  f'{K}, aşağıdaki senetlerden hangileri güvenli elektronik imza ile düzenlenemez?',
  ['Poliçe', 'Bono', 'Çek', 'Makbuz senedi', 'Varant'],
  ['Konişmento', 'Taşıma senedi', 'Sigorta poliçesi', 'Fatura', 'Teyit mektubu'],
  'TTK m. 1526/1 uyarınca poliçe, bono, çek, makbuz senedi, varant ve kambiyo senetlerine benzeyen senetler güvenli elektronik imza ile düzenlenemez; m. 1526/2 uyarınca konişmentonun, taşıma senedinin ve sigorta poliçesinin imzası mekanik veya elektronik herhangi bir araçla da atılabilir.')

t('orta', 'madde', [('1530', (1, 2, 3, 4, 5))],
  f'{K}, ticari işletmeler arasında mal ve hizmet tedariki amacıyla yapılan işlemlerde sözleşmede ödeme günü veya süresi belirtilmemişse borçlu, faturanın veya eş değer ödeme talebinin kendisince alınmasını takip eden kaç günlük sürenin sonunda ihtara gerek kalmaksızın mütemerrit sayılır?',
  ['Otuz günlük'],
  ['On beş günlük', 'Kırk beş günlük', 'Altmış günlük', 'Yedi günlük', 'Doksan günlük'],
  'TTK m. 1530/4-a uyarınca sözleşmede ödeme günü veya süresi belirtilmemişse borçlu, faturanın veya eş değer ödeme talebinin borçlu tarafından alınmasını takip eden otuz günlük sürenin sonunda ihtara gerek kalmaksızın mütemerrit sayılır ve alacaklı faize hak kazanır.')

# ---------------- Çıktı ----------------
OUTF = 'd:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-ttk2.json'
json.dump(OUT, open(OUTF, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
girdi = json.load(open(D + 'kapsam-girdi-ttk2.json', encoding='utf-8'))
eksik = set(girdi['6102']['eksikMaddeler'])
kap = COVER & eksik
print('soru', len(OUT), 'kapsanan madde', len(kap), '/', len(eksik))
print('girdi dışı madde:', sorted(COVER - eksik))
