# Kapsam TTK-1: 6102 sayılı Türk Ticaret Kanunu, icra:ttk-tbk bölümünde henüz aktif sorusu olmayan maddeler
import json, re
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))


def alinti(kod, no, idxs=(0,)):
    d = mev(kod)
    m = next(x for x in d['maddeler'] if x['no'] == no)
    parts = []
    for i in idxs:
        if i >= len(m['fikralar']):
            continue
        f = m['fikralar'][i]
        f = re.sub(r'^Madde\s+.*?\s[\u2014\u2013-]\s+', '', f, count=1)
        f = re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        f = re.sub(r'\s*\([^()]*[\u2013\u2014][^()]*\)', '', f)
        parts.append(f.strip())
    t_ = ' '.join(parts)
    if not t_.strip() and idxs != tuple(range(len(m['fikralar']))):
        return alinti(kod, no, tuple(range(len(m['fikralar']))))
    assert '\u2014' not in t_ and '\u2013' not in t_, (kod, no, t_)
    return t_


OVR = {
 21: (['Tüzel kişi adına hareket eden organın üyeleri veya ortakları'], ['Tüzel kişinin bütün pay sahipleri ve alacaklıları', 'Tüzel kişinin denetçisi ile ticaret sicili müdürü', 'Tüzel kişi hesabına iş gören bütün çalışanlar', 'Tüzel kişinin faaliyetinden yararlanan üçüncü kişiler', 'Tüzel kişinin ortaklarının kanuni mirasçıları', 'Tüzel kişinin kuruluşunda imza atan tanıklar']),
 25: (['Mahkeme, yabancı taraflar bakımından da resen karar verebilir.'], None),
 37: (['Belirli bölgede sürekli olarak tacir adına aracılık eden veya sözleşme yapan kimseye'], None),
 43: (['Doğduğu tarihten itibaren faiz öder, gerekirse tazminat verir.'], None),
 45: (['Acentenin bulunduğu yerdeki asliye ticaret mahkemesi'], ['Acentenin bulunduğu yerdeki ticaret sicili müdürlüğü', 'Müvekkilin bulunduğu yerdeki asliye hukuk mahkemesi', 'Acentenin bulunduğu yerdeki sulh hukuk mahkemesi', 'Müvekkilin merkezindeki ticaret odası yönetim kurulu', 'Acentenin bulunduğu yerdeki noterlik', 'Müvekkilin merkezindeki ticaret sicili müdürlüğü']),
 47: (['Sözleşme dolayısıyla aldığı ve zilyetliğinde bulunan taşınırlar ve kıymetli evrak'], ['Müvekkilin bütün taşınmazları ve banka hesapları', 'Müvekkilin işletmesinin tamamı ve ticaret unvanı', 'Acentenin sözleşmeden önce edindiği bütün malları', 'Müvekkilin sözleşme dışı kalan bütün alacakları', 'Müvekkilin kasasında bulunan nakit paraları']),
 60: (['Eski şirketin devamı niteliğindedir.'], None),
 66: (['Yazılı yapılır; imzalar noterce onaylanır veya sicil müdürü huzurunda atılır.'], None),
 67: (['Adi şirket hükmünde sayılır.'], None),
 82: (['Şirkete karşı takip semeresiz kalmışsa veya şirket sona ermişse'], ['Karar kesinleştiği anda, ortakların onayı alınmadan', 'Ortaklardan biri icra emrinin tebliğine onay verirse', 'Karar tarihinden itibaren otuz gün geçmişse', 'Şirket yönetim kurulu istemde bulunmuşsa', 'Ortak, noter aracılığıyla ihtar edilmişse']),
 94: (['Feshi kabul etmeyip o ortağı çıkararak şirketi devam ettirebilirler.'], None),
 95: (['Fesih yerine şirketin işlerinin davacı ortağa bırakılmasına karar verebilir.'], None),
 109: (['Taşınmazlar, oybirliği ile başka şekil belirlenmedikçe açık artırmayla satılır.'], None),
 111: (['Muhtemel haklara yetecek tutarı alıkoymak şartıyla geçici dağıtım yapabilir.'], None),
 117: (['İş yılı sonunda envanter, bilanço ve finansal tabloları inceleyebilir.'], None),
 131: (['Şirket merkezinin bulunacağı yerdeki asliye ticaret mahkemesi'], ['Şirket merkezinin bulunacağı yerdeki sulh hukuk mahkemesi', 'Şirket merkezinin bulunacağı yerdeki ticaret sicili müdürlüğü', 'Kurucuların belirleyeceği hakem heyeti', 'Ticaret ve sanayi odasının meslek komitesi', 'Şirketin ilk genel kurulunun seçeceği bilirkişi', 'Şirket merkezinin bulunacağı yerdeki noterlik']),
 133: (['Genel kurulca onaylanması ve tescil edilmesi'], None),
 135: (['Vadesi gelmiş taahhüt borcunu ifa etmedikçe şirkete borçlanamaz.'], None),
 138: (['Şirket kendi paylarını taahhüt edemez.'], None),
 145: (['Pay sahibi olmayan bir kişiyi de temsilci olarak yollayabilir.'], None),
 148: (['Toplantıda hazır bulunup olumsuz oy veren ve muhalefetini tutanağa geçirten pay sahibi', 'Yönetim kurulu', 'Kararın yerine getirilmesi kişisel sorumluluğuna yol açacaksa yönetim kurulu üyesi'], ['Şirketin alacaklıları ve çalışanları', 'Şirket denetçisi ve ticaret sicili müdürü', 'Karara olumlu oy veren pay sahipleri', 'Şirketle ticari ilişkisi bulunan gerçek kişiler', 'Şirketin pay sahibi olmayan üçüncü kişileri', 'Şirket merkezinin bulunduğu yerdeki ticaret odası']),
 165: (['Ortaklar şirket borçlarından sorumlu olmayıp sermaye paylarını ödemekle yükümlüdür.'], None),
 167: (['Sermaye azaltımı dışında ortaklara pay bedeli geri verilemez.'], None),
 171: (['Üçte iki oy çoğunluğu ile esas sermayenin salt çoğunluğunun birlikte bulunması'], None),
 178: (['Hamil kötüniyetli değilse ve iktisapta ağır kusuru yoksa'], None),
 181: (['Evet; muhatap bir sonraki günde yeniden ibrazı isteyebilir.'], None),
 185: (['El ile imza atılması gerekir; mekanik araç imza yerine kullanılamaz.'], None),
 195: (['Sözleşmenin yapıldığına ve eşyanın taşıyıcıca teslim alındığına'], None),
 196: (['Kararlaştırılan sürede, yoksa makul süre içinde'], None),
 197: (['Sorumluluktan kurtulma hâllerinden ve sınırlamalarından yararlanamaz.'], None),
}

_n = [0]
COVER = set()
K = '6102 sayılı Türk Ticaret Kanunu’na göre'


def t(sev, tur, mno, nos, soru, dogru, yanlis, acik):
    _n[0] += 1
    yanlis = [(lambda x: x[:1].upper() + x[1:])(re.sub(r'\b[Yy]alnız(?:ca)? ', '', y)) for y in yanlis]
    for n, _ in nos:
        COVER.add(n)
    if _n[0] in OVR:
        dogru, y2 = OVR[_n[0]]
        if y2:
            yanlis = y2
    elif len(dogru) == 1 and '; ' in dogru[0]:
        yo = sum(map(len, yanlis)) / len(yanlis)
        if len(dogru[0]) / yo > 1.8:
            c0 = dogru[0].split('; ')[0]
            if len(c0) >= 0.7 * yo:
                dogru = [c0 if c0.endswith('.') else c0 + '.']
    d = mev('6102')
    lbl = '6102 s. Türk Ticaret Kanunu m. ' + mno
    al = ' | '.join(alinti('6102', n, ix) for n, ix in nos)
    for s in dogru + yanlis + [soru, acik]:
        assert '\u2014' not in s and '\u2013' not in s, (_n[0], s)
    assert len(yanlis) >= 5, _n[0]
    assert len(set(dogru + yanlis)) == len(dogru + yanlis), _n[0]
    ms = []
    for n, _ in nos:
        if n not in ms:
            ms.append(n)
    OUT.append({
        'id': 'kapsam-ttk1-%03d' % _n[0], 'kanun': '6102', 'bolum': 'icra:ttk-tbk', 'seviye': sev, 'tur': tur,
        'surum': '2026-12-11', 'kaynakTuru': 'ozgun', 'madde': lbl,
        'maddeler': [dict(kanun='6102', madde=m) for m in ms],
        'kaynak': f"{d['ad']} ({lbl}); yerel resmî metin: {d['mevzuatUrl']}",
        'mevzuatUrl': d['mevzuatUrl'], 'mevzuatAlinti': al,
        'soru': soru, 'dogru': dogru, 'yanlis': yanlis, 'aciklama': acik, 'guven': 95})


# ---- Genel hükümler, ticaret sicili, ticaret unvanı ----
t('kolay', 'madde', '3', [('3', (0,))],
  f'{K}, aşağıdakilerden hangisi “ticari iş” sayılır?',
  ['Kanunda düzenlenen konularla bir ticari işletmeyi ilgilendiren her türlü işlem ve fiil'],
  ['Tacirler arasında yapılan her türlü yazılı sözleşme', 'Ticaret siciline kayıtlı kişilerin yaptığı bütün hukuki işlemler', 'Bedeli belli bir tutarı aşan alım satım işlemleri', 'Ticaret mahkemesinde görülen her türlü dava', 'Noter huzurunda yapılan ticari nitelikli işlemler'],
  'TTK m. 3 uyarınca bu Kanunda düzenlenen hususlarla bir ticari işletmeyi ilgilendiren bütün işlem ve fiiller ticari işlerdendir.')

t('orta', 'vaka-yorum', '6', [('6', (0,))],
  'İki tacir, aralarındaki ticari sözleşmeye, ticari hükümler koyan kanunda öngörülen zamanaşımı süresini kısaltan bir madde koymuştur. Kanunda bu konuda aksine bir düzenleme bulunmamaktadır.\n**Buna göre bu sözleşme hükmü hakkında aşağıdakilerden hangisi söylenebilir?**',
  ['Zamanaşımı süreleri sözleşmeyle değiştirilemediğinden hüküm geçerli olmaz.'],
  ['Süre karşılıklı rızayla kısaltılabileceğinden hüküm geçerlidir.', 'Süre kısaltması ancak noter onayıyla geçerli olur.', 'Hüküm yalnızca ticaret mahkemesi onayıyla geçerli olur.', 'Süre kısaltılabilir, ancak uzatılamaz.', 'Hüküm, ticaret odasına bildirilirse geçerli olur.'],
  'TTK m. 6 uyarınca ticari hükümler koyan kanunlarda öngörülen zamanaşımı süreleri, kanunda aksine düzenleme yoksa sözleşme ile değiştirilemez; sözleşme hükmü bu nedenle geçersizdir.')

t('orta', 'madde', '10', [('10', (0,))],
  f'{K}, aksine sözleşme bulunmadığı takdirde, belli bir vadesi olmayan ticari borcun faizi hangi andan itibaren işlemeye başlar?',
  ['İhtar gününden itibaren'],
  ['Borcun doğduğu günden itibaren', 'Dava açıldığı günden itibaren', 'İcra takibinin başladığı günden itibaren', 'Borcun doğduğu yılı izleyen yılbaşından itibaren', 'Temerrüt ihtarının tebliğini izleyen otuzuncu günden itibaren'],
  'TTK m. 10 uyarınca aksine sözleşme yoksa ticari borcun faizi, vadenin bitiminden, belli bir vade yoksa ihtar gününden itibaren işlemeye başlar.')

t('orta', 'vaka-yorum', '10', [('10', (0,))],
  'Bir tacir, belli bir vadeye bağlanmış ticari alacağını vade günü ödenmediği hâlde ihtar çekmeden beklemiştir. Taraflar arasında faize ilişkin ayrı bir sözleşme yoktur.\n**Buna göre bu alacağa faiz hangi tarihten itibaren işler?**',
  ['Vadenin bittiği tarihten itibaren'],
  ['İhtarname çekildiği tarihten itibaren', 'Alacağın doğduğu tarihten itibaren', 'Dava açıldığı tarihten itibaren', 'Vadeyi izleyen otuzuncu günden itibaren', 'Alacağın muaccel olduğu yılın sonundan itibaren'],
  'TTK m. 10 uyarınca aksine sözleşme yoksa ticari borcun faizi vadenin bitiminden başlar; ihtar günü ancak belli bir vade bulunmadığında esas alınır.')

t('orta', 'madde', '17 ve 44', [('17', (0,)), ('44', (1,))],
  f'{K}, donatma iştirakinin ticaret unvanı ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Ortak donatanlardan en az birinin adı ve soyadı ya da geminin adı ile iştirak ibaresini içerir.'],
  ['Ortak donatanların tümünün adı ve soyadı kısaltılarak yazılır.', 'Yalnızca iştirak ibaresinden oluşur, ad ve soyadı içermez.', 'Gemi adı kısaltılarak yazılabilir, soyadları kısaltılamaz.', 'Ticaret sicili müdürlüğünün belirleyeceği bir ad kullanılır.', 'Gemi sahibi olmayan ortakların unvanı esas alınır.'],
  'TTK m. 17 uyarınca tacire ilişkin hükümler donatma iştirakine de uygulanır. m. 44/2 uyarınca donatma iştirakinin ticaret unvanı, ortak donatanlardan en az birinin adı ve soyadını veya deniz ticaretinde kullanılan geminin adını ve donatma iştirakini gösteren bir ibareyi içerir; soyadları ve gemi adı kısaltılamaz.')

t('orta', 'madde', '29', [('29', (0, 1))],
  f'{K}, ticaret siciline tescil isteminin şekli ve dilekçe sahibinin kimliğinin ispatı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Tescil istemi dilekçe ile yapılır; imza noterlikçe onaylıysa kimliğin ayrıca ispatına gerek kalmaz.'],
  ['Tescil istemi sözlü yapılabilir; kimlik her durumda ibraz edilir.', 'Tescil istemi noter aracılığıyla yapılır; dilekçe aranmaz.', 'Dilekçe sahibi kimliğini ancak tanık beyanıyla ispat edebilir.', 'İstem iki tacirin ortak imzasıyla yapılır; kimlik ispatı aranmaz.', 'Dilekçedeki imzanın onaylanmış olması, kimliğin ispatı için yeterli sayılmaz.'],
  'TTK m. 29 uyarınca tescil istemi dilekçe ile yapılır ve dilekçe sahibi kimliğini ispat etmek zorundadır; dilekçedeki imza noterlikçe onaylanmışsa kimliğin ayrıca ispatlanmasına gerek yoktur.')

t('kolay', 'madde', '30/1', [('30', (0,))],
  f'{K}, kanunda aksine hüküm bulunmadıkça, ticaret siciline tescili isteme süresi kaç gündür?',
  ['On beş gün'],
  ['Yedi gün', 'On gün', 'Yirmi gün', 'Otuz gün', 'Kırk beş gün'],
  'TTK m. 30/1 uyarınca kanunda aksine hüküm bulunmadıkça tescili isteme süresi onbeş gündür.')

t('orta', 'vaka-yorum', '30', [('30', (0, 2))],
  'Bir tacir, ticaret sicili müdürlüğünün yetki çevresi dışında oturmaktadır ve tescili gereken bir olgunun gerçekleştiği tarihten itibaren tescil için başvuracaktır.\n**Buna göre bu tacirin tescili isteme süresi ne kadardır?**',
  ['Bir ay'],
  ['On beş gün', 'Yirmi gün', 'İki ay', 'Kırk beş gün', 'Üç ay'],
  'TTK m. 30/1 uyarınca genel tescili isteme süresi onbeş gündür; m. 30/3 uyarınca ticaret sicili müdürlüğünün yetki çevresi dışında oturanlar için bu süre bir aydır.')

t('zor', 'madde', '30/2', [('30', (1,))],
  f'{K}, tescili gerekli işlemin tamamlanması bir senet veya belgenin düzenlenmesine bağlıysa tescili isteme süresi hangi andan başlar?',
  ['Senet veya belgenin düzenlendiği tarihten'],
  ['İşlemin yapılmasına karar verildiği tarihten', 'Senedin tebliğ edildiği tarihten', 'Belgenin ticaret siciline verildiği tarihten', 'İşlemi izleyen takvim yılının başından', 'İlgilinin işlemi öğrendiği tarihten'],
  'TTK m. 30/2 uyarınca süre, tescili gerekli işlemin veya olgunun gerçekleştiği; tamamlanması bir senet veya belgenin düzenlenmesine bağlı olan durumlarda bu senet veya belgenin düzenlendiği tarihten başlar.')

t('orta', 'vaka-yorum', '37', [('37', (0,))],
  'Ticaret sicilindeki kayıt ile Türkiye Ticaret Sicili Gazetesinde ilan edilen bilgi arasında aykırılık bulunmaktadır. Gerçek durumu bilmeyen bir üçüncü kişi, ilan edilen duruma güvenerek işlem yapmıştır.\n**Buna göre bu kişinin durumu aşağıdakilerden hangisidir?**',
  ['Gerçek durumu bildiği ispat edilmedikçe ilan edilen duruma güveni korunur.'],
  ['Sicil kaydı esas alındığından işlem geçersiz sayılır.', 'Güveni korunmaz, yalnızca tazminat isteyebilir.', 'İlan edilen durum hiçbir hâlde üçüncü kişiye karşı ileri sürülemez.', 'Güveni, ancak mahkeme kararıyla korunur.', 'Ticaret sicili müdürlüğü işlemi iptal eder.'],
  'TTK m. 37 uyarınca tescil kaydı ile ilan edilen durum arasında aykırılık varsa, tescil edilmiş gerçek durumu bildikleri ispat edilmediği sürece üçüncü kişilerin ilan edilen duruma güvenleri korunur.')

t('kolay', 'madde', '41', [('41', (0,))],
  f'{K}, gerçek kişi olan tacirin ticaret unvanı neyden oluşur?',
  ['Kısaltılmadan yazılacak adı ve soyadından, yapabileceği eklerle birlikte'],
  ['Yalnızca işletmenin konusunu gösteren ibareden', 'Adının ilk harfi ile tam soyadından', 'Ticaret siciline tescil edilen işletme adından', 'Ticaret odasının belirlediği bir unvandan', 'İşletme merkezinin bulunduğu yerin adından'],
  'TTK m. 41 uyarınca gerçek kişi olan tacirin ticaret unvanı, 46. maddeye uygun olarak yapabileceği ekler ile kısaltılmadan yazılacak adı ve soyadından oluşur.')

t('orta', 'madde', '48', [('48', (0, 2))],
  f'{K}, merkezi yabancı ülkede bulunan bir işletmenin Türkiye’deki şubesinin ticaret unvanında aşağıdakilerden hangisinin gösterilmesi şarttır?',
  ['Merkezin ve şubenin bulunduğu yerlerin ve şube olduğunun'],
  ['Merkezin kuruluş tarihinin ve sermaye tutarının', 'Şube müdürünün adının ve soyadının', 'Şubenin tescil tarihinin ve sicil numarasının', 'Merkezin bulunduğu ülkenin vergi numarasının', 'Şubenin açıldığı yıla ilişkin faaliyet belgesinin'],
  'TTK m. 48/3 uyarınca merkezi yabancı ülkede bulunan bir işletmenin Türkiye’deki şubesinin ticaret unvanında, merkezin ve şubenin bulunduğu yerlerin ve şube olduğunun gösterilmesi şarttır.')

t('orta', 'madde', '49', [('49', (0, 1))],
  f'{K}, ticaret unvanının devri ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['İşletmenin devri, aksi açıkça kabul edilmedikçe unvanın da devri sonucunu doğurur.'],
  ['Ticaret unvanı işletmeden ayrı olarak devredilebilir.', 'İşletmenin devri, unvanın devrini hiçbir hâlde kapsamaz.', 'Devralan, unvanı ancak ek yaparak kullanabilir.', 'Unvanın devri için ticaret odasının izni gerekir.', 'Unvan, devir hâlinde kendiliğinden sicilden silinir.'],
  'TTK m. 49 uyarınca ticaret unvanı işletmeden ayrı olarak devredilemez; işletmenin devri aksi açıkça kabul edilmedikçe unvanın da devri sonucunu doğurur ve devralan unvanı aynen kullanma hakkına sahiptir.')

# ---- Haksız rekabet ----
t('orta', 'madde', '54', [('54', (0, 1))],
  f'{K}, haksız rekabete ilişkin hükümlerin amacı aşağıdakilerden hangisidir?',
  ['Bütün katılanların menfaatine, dürüst ve bozulmamış rekabetin sağlanması'],
  ['Tacirlerin ticari sırlarının devlet tarafından korunması', 'Yabancı yatırımcıların piyasaya girişinin kolaylaştırılması', 'Fiyatların kanunla belirlenmesi', 'Pazar paylarının eşit dağıtılması', 'Tüketici şikâyetlerinin idari yoldan çözülmesi'],
  'TTK m. 54/1 uyarınca haksız rekabete ilişkin hükümlerin amacı, bütün katılanların menfaatine, dürüst ve bozulmamış rekabetin sağlanmasıdır.')

t('orta', 'madde', '56/1', [('56', (0,))],
  f'{K}, haksız rekabet sebebiyle zarar gören kimse aşağıdakilerden hangisini isteyebilir?',
  ['Haksız rekabetin men’ini', 'Fiilin haksız olup olmadığının tespitini', 'Kusur varsa zarar ve ziyanın tazminini'],
  ['Rakibin ticaret unvanının sicilden silinmesini', 'Rakibin işletmesinin kapatılmasını', 'Rakibin ticari defterlerinin devrini', 'Rakibin hapis cezasına çarptırılmasını', 'Rakip hakkında idari para cezası verilmesini', 'Rakibin işletmesinin kayyuma devrini'],
  'TTK m. 56/1 uyarınca haksız rekabetten zarar gören; fiilin haksız olup olmadığının tespitini, haksız rekabetin men’ini, maddi durumun ortadan kaldırılmasını, kusur varsa tazminatı ve koşulları varsa manevi tazminatı isteyebilir.')

t('zor', 'capraz-madde', '56/2 ve 56/3', [('56', (1, 2))],
  f'{K}, ekonomik çıkarları haksız rekabet yüzünden zarar gören müşterilerin açabileceği davalarla ilgili aşağıdakilerden hangisi doğrudur?',
  ['Birinci fıkradaki davaları açabilirler, ancak araç ve malların imhasını isteyemezler.'],
  ['Hiçbir dava açamazlar, yalnızca şikâyette bulunabilirler.', 'Araç ve malların imhası dâhil tüm davaları açabilirler.', 'Davayı yalnızca ticaret odaları aracılığıyla açabilirler.', 'Yalnızca tespit davası açabilirler.', 'Dava açma hakları yalnızca tacir müşterilere tanınmıştır.'],
  'TTK m. 56/2 uyarınca ekonomik çıkarları zarar gören veya böyle bir tehlikeyle karşılaşabilecek müşteriler de birinci fıkradaki davaları açabilirler; ancak araçların ve malların imhasını isteyemezler.')

t('orta', 'madde', '57', [('57', (0, 1))],
  f'{K}, haksız rekabet fiili işçiler veya çalışanlar tarafından görevleri sırasında işlenmişse, çalıştıranlara karşı hangi davalar açılabilir?',
  ['Tespit, men ve maddi durumun ortadan kaldırılması davaları'],
  ['Maddi ve manevi tazminat davaları', 'Yalnızca kusura dayalı tazminat davası', 'Hiçbir dava, çünkü çalıştıran sorumlu olmaz', 'Yalnızca ceza davası', 'Çalıştıranın ticaret unvanının iptali davası'],
  'TTK m. 57 uyarınca 56/1 (a), (b) ve (c) bentlerindeki tespit, men ve ortadan kaldırma davaları çalıştıranlara karşı da açılabilir; (d) ve (e) bentlerindeki tazminat davaları hakkında Türk Borçlar Kanunu hükümleri uygulanır.')

t('orta', 'madde', '59', [('59', (0,))],
  f'{K}, haksız rekabet davasında hükmün ilanı ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Mahkeme, davayı kazanan tarafın istemiyle hükmün kesinleşmesinden sonra ilanına karar verebilir; gider haksız çıkan taraftan alınır.'],
  ['Hüküm kendiliğinden ilan edilir, gideri Devlet karşılar.', 'İlan, hüküm verildiği anda kesinleşmeyi beklemeden yapılır.', 'İlanın şeklini ve kapsamını davacı belirler.', 'İlan gideri davayı kazanan taraftan alınır.', 'İlana ancak Ticaret Bakanlığı karar verebilir.'],
  'TTK m. 59 uyarınca mahkeme, davayı kazanan tarafın istemiyle, gideri haksız çıkan taraftan alınmak üzere hükmün kesinleşmesinden sonra ilanına karar verebilir; ilanın şeklini ve kapsamını mahkeme belirler.')

t('orta', 'madde', '60', [('60', (0,))],
  f'{K}, haksız rekabet davaları, hakkın doğumunun öğrenildiği günden ve her hâlde doğumundan itibaren hangi sürelerin geçmesiyle zamanaşımına uğrar?',
  ['Bir yıl ve üç yıl'],
  ['Altı ay ve bir yıl', 'İki yıl ve beş yıl', 'Bir yıl ve beş yıl', 'Üç yıl ve on yıl', 'Otuz gün ve bir yıl'],
  'TTK m. 60 uyarınca 56. maddedeki davalar, hakkın doğumunun öğrenildiği günden itibaren bir yıl ve her hâlde doğumundan itibaren üç yıl geçmekle zamanaşımına uğrar; ceza kanunundaki daha uzun süre varsa o süre hukuk davaları için de geçerlidir.')

t('zor', 'vaka-yorum', '60', [('60', (0,))],
  'Bir tacirin haksız rekabet fiili, aynı zamanda Türk Ceza Kanunu uyarınca daha uzun dava zamanaşımı süresine tabi bir suç oluşturmaktadır. Zarar gören, hukuk davasını bu daha uzun süre içinde açmıştır.\n**Buna göre hukuk davası bakımından aşağıdakilerden hangisi söylenebilir?**',
  ['Ceza kanunundaki daha uzun süre, hukuk davası için de geçerlidir.'],
  ['Hukuk davası her hâlde üç yıllık süreyle sınırlıdır.', 'Hukuk davası ancak bir yıllık süre içinde açılabilir.', 'Süre, ceza davasının sonuçlanmasıyla yeniden başlar.', 'Hukuk davası zamanaşımına uğramaz.', 'Ceza zamanaşımı hukuk davasını etkilemez.'],
  'TTK m. 60 uyarınca haksız rekabet fiili aynı zamanda Türk Ceza Kanunu gereğince daha uzun dava zamanaşımına tabi bir suç niteliğindeyse, bu süre hukuk davaları için de geçerli olur.')

t('orta', 'madde', '63', [('63', (0,))],
  f'{K}, tüzel kişilerin işlerini görmeleri sırasında bir haksız rekabet fiili işlenirse ceza hükümleri kimlere uygulanır?',
  ['Tüzel kişi adına hareket eden veya etmesi gereken organın üyeleri ya da ortaklara'],
  ['Tüzel kişinin tüm pay sahiplerine', 'Yalnızca tüzel kişinin kendisine', 'Tüzel kişinin alacaklılarına', 'Ticaret sicili müdürüne', 'Tüzel kişinin denetçisine'],
  'TTK m. 63 uyarınca tüzel kişilerin işlerini görmeleri sırasında bir haksız rekabet fiili işlenirse 62. madde hükmü, tüzel kişi adına hareket eden veya etmesi gerekmiş olan organın üyeleri veya ortakları hakkında uygulanır.')

# ---- Ticari defterler, bilanço ----
t('orta', 'madde', '65', [('65', (0, 2))],
  f'{K}, ticari defterlerin tutulması ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Defterler Türkçe tutulur; bir kayıt, önceki içeriği belirlenemeyecek şekilde çizilemez.'],
  ['Defterler yabancı dilde tutulabilir; kayıtlar silinerek düzeltilebilir.', 'Kısaltma ve semboller anlamları belirtilmeden kullanılabilir.', 'Defterler ancak noter huzurunda tutulabilir.', 'Kayıt sırasında mı sonra mı yapıldığı anlaşılmayan değiştirmeler serbesttir.', 'Defter kayıtları yıllık olarak toplu biçimde yapılır.'],
  'TTK m. 65 uyarınca defterler ve gerekli diğer kayıtlar Türkçe tutulur; bir yazım veya kayıt, önceki içeriği belirlenemeyecek şekilde çizilemez ve değiştirilemez, kayıt sırasında mı sonra mı yapıldığı anlaşılmayan değiştirmeler yasaktır.')

t('orta', 'madde', '74', [('74', (0, 1, 2))],
  f'{K}, Türkiye Muhasebe Standartlarında aksi öngörülmedikçe, bilançonun aktifine kalem konulamayan hâller aşağıdakilerden hangileridir?',
  ['İşletmenin kuruluşu ve özkaynak sağlanması için yapılan harcamalar', 'Bedelsiz elde edilmiş maddi olmayan duran varlıklar', 'Sigorta sözleşmelerinin yapılması için gerekli giderler'],
  ['Satın alınan taşınmazların bedeli', 'İşletmenin kasasındaki nakit para', 'Satın alınan ticari mallar', 'Vadesi gelmemiş ticari senet alacakları', 'Bedeli ödenmiş makine ve teçhizat', 'Tahsil edilebilir ticari alacaklar'],
  'TTK m. 74 uyarınca kuruluş ve özkaynak sağlama harcamaları, bedelsiz elde edilmiş maddi olmayan duran varlıklar ile sigorta sözleşmelerinin yapılması için gerekli giderler, Türkiye Muhasebe Standartlarında aksi öngörülmedikçe aktifleştirilemez.')

t('zor', 'madde', '77', [('77', (0,))],
  f'{K}, bono, poliçe ve çek düzenlenmesinden, kefalet ve aval gibi işlemlerden doğan sorumluluklar pasifte gösterilmemişse nasıl açıklanır?',
  ['Bilançonun altında veya ekte açıklanır.'],
  ['Hiç açıklanmaz, yalnızca defterlere kaydedilir.', 'Ticaret sicili müdürlüğüne ayrıca bildirilir.', 'Yıllık faaliyet raporunun sonunda gösterilir.', 'Gelir tablosunun giderler bölümünde gösterilir.', 'Denetçi raporunda gösterilir.'],
  'TTK m. 77 uyarınca bu sorumluluklar pasifte gösterilmemişse bilançonun altında veya ekte Türkiye Muhasebe Standartlarına göre açıklanır.')

t('orta', 'madde', '83', [('83', (0,))],
  f'{K}, ticari uyuşmazlıklarda mahkemenin ticari defterlerin ibrazına karar verme yetkisi ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Mahkeme, tarafların yabancı olması hâlinde de resen veya taraf isteğiyle defterlerin ibrazına karar verebilir.'],
  ['Mahkeme ibraz kararını yalnızca iki tarafın birlikte istemesiyle verebilir.', 'Yabancı tarafların defterleri ibraz edilemez.', 'İbraz kararı yalnızca ticaret sicili müdürlüğünce verilir.', 'Mahkeme defterlerin ibrazına resen karar veremez.', 'İbraz kararı yalnızca ceza davalarında verilebilir.'],
  'TTK m. 83/1 uyarınca ticari uyuşmazlıklarda mahkeme, yabancı gerçek veya tüzel kişi bile olsalar, tarafların ticari defterlerinin ibrazına resen veya taraflardan birinin istemi üzerine karar verebilir.')

t('zor', 'madde', '85', [('85', (0,))],
  f'{K}, mahkemenin ticari defterlerin teslimine ve tüm içeriğinin incelenmesine karar verebildiği uyuşmazlıklar aşağıdakilerden hangileridir?',
  ['Mirasa ilişkin uyuşmazlıklar', 'Mal ortaklığına ilişkin uyuşmazlıklar', 'Şirket tasfiyesine ilişkin uyuşmazlıklar'],
  ['Kira bedelinin tespitine ilişkin uyuşmazlıklar', 'Tüketici işlemlerinden doğan uyuşmazlıklar', 'Vergi uyuşmazlıkları', 'Sigorta tazminatına ilişkin uyuşmazlıklar', 'Marka tescili uyuşmazlıkları', 'İş sözleşmesinden doğan uyuşmazlıklar'],
  'TTK m. 85 uyarınca malvarlığı hukukuna ilişkin olan, özellikle mirasa, mal ortaklığına ve şirket tasfiyesine ilişkin uyuşmazlıklarda mahkeme ticari defterlerin teslimine ve bütün içeriklerinin incelenmesine karar verebilir.')

t('orta', 'madde', '84', [('84', (0,))],
  f'{K}, bir hukuki uyuşmazlıkta ticari defterler ibraz edilmişse inceleme nasıl yapılır?',
  ['Defterlerin uyuşmazlıkla ilgili kısımları tarafların katılımıyla incelenir.'],
  ['Defterler yalnızca bilirkişi tarafından, taraflar olmaksızın incelenir.', 'Defterlerin tamamı karşı tarafa teslim edilir.', 'Defterler incelenmeden özetleri esas alınır.', 'İnceleme yalnızca ticaret odası temsilcisi huzurunda yapılır.', 'Defterlerin uyuşmazlıkla ilgisiz bölümleri de herkese açılır.'],
  'TTK m. 84/1 uyarınca ibraz edilen defterlerin uyuşmazlıkla ilgili kısımları tarafların katılımı ile incelenir; gerekli görülürse ilgili yapraklardan suret alınır.')

# ---- Cari hesap ----
t('kolay', 'madde', '89', [('89', (0, 1))],
  f'{K}, cari hesap sözleşmesi ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Yazılı yapılmadıkça geçerli olmaz.'],
  ['Sözlü olarak da geçerli biçimde yapılabilir.', 'Ancak noter huzurunda yapılabilir.', 'Ticaret siciline tescil edilmedikçe geçerli olmaz.', 'Üç tanığın huzurunda yapılmalıdır.', 'Yalnızca tacirler arasında kurulabilir.'],
  'TTK m. 89 uyarınca cari hesap sözleşmesi, iki kişinin alacaklarını teker teker istemekten karşılıklı vazgeçerek kalem kalem alacak ve borç şekline çevirmesini düzenleyen sözleşmedir ve yazılı yapılmadıkça geçerli olmaz.')

t('orta', 'madde', '91 ve 93', [('91', (0,)), ('93', (0,))],
  f'{K}, cari hesaba geçirilemeyecek alacaklar aşağıdakilerden hangileridir?',
  ['Takas edilemeyen alacaklar', 'Belirli bir amaca harcanmak üzere teslim olunan paradan doğan alacaklar', 'Ayrıca emre hazır tutulmak üzere teslim edilen mallardan doğan alacaklar'],
  ['Bedeli alınamayan ticari senetlerden doğan alacaklar', 'Komisyon sözleşmesinden doğan ücret alacakları', 'Faiz alacakları', 'Vadesi gelmiş ticari alacaklar', 'Sözleşmenin yapılmasından önce doğmuş alacaklar', 'Tarafların onayladığı alacaklar'],
  'TTK m. 93 uyarınca takas edilemeyen alacaklarla, belirli bir amaca harcanmak veya ayrıca emre hazır tutulmak üzere teslim olunan para ve mallardan doğan alacaklar cari hesaba geçirilemez. m. 91 uyarınca bedeli alınamayan ticari senet sahibine geri verilerek cari hesaptan silinir.')

t('orta', 'vaka-yorum', '94', [('94', (1,))],
  'Cari hesap sözleşmesinde hesap devresi konusunda hüküm ve ticari teamül bulunmamaktadır. Taraflardan biri, yıl sonunda hesabın kapatıldığını gösteren artan tutar cetvelini almış, ancak hiçbir itirazda bulunmamıştır.\n**Buna göre bu tarafın durumu aşağıdakilerden hangisidir?**',
  ['Cetveli aldığı tarihten itibaren bir ay içinde itiraz etmezse bakiyeyi kabul etmiş sayılır.'],
  ['Cetveli aldığı tarihten itibaren yedi gün içinde itiraz etmezse bakiyeyi kabul etmiş sayılır.', 'İtiraz süresi bir yıldır ve sessizlik kabul sayılmaz.', 'Bakiye, ancak yazılı kabulle bağlayıcı olur.', 'Cetveli aldığı tarihten itibaren üç ay içinde itiraz etmesi gerekir.', 'Bakiye ancak mahkeme kararıyla kesinleşir.'],
  'TTK m. 94/2 uyarınca hesap devresi hakkında sözleşme veya ticari teamül yoksa her takvim yılının son günü hesabın kapatılması günü sayılır; artan tutarı gösteren cetveli alan taraf, aldığı tarihten itibaren bir ay içinde itirazda bulunmazsa bakiyeyi kabul etmiş sayılır.')

t('zor', 'madde', '96', [('96', (0,))],
  f'{K}, cari hesap sözleşmesinde taraflar faizlerin ana paraya eklenmesini (bileşik faiz) kararlaştırırken hangi sınıra uymak zorundadır?',
  ['Faizlerin ana paraya eklenmesi dönemi üç aydan aşağı olamaz.'],
  ['Faizlerin ana paraya eklenmesi dönemi bir aydan aşağı olamaz.', 'Faizlerin ana paraya eklenmesi dönemi altı aydan aşağı olamaz.', 'Bileşik faiz hiçbir hâlde kararlaştırılamaz.', 'Faiz oranı yasal faizin yarısını aşamaz.', 'Ana paraya ekleme yılda bir kez zorunludur.'],
  'TTK m. 96/1 uyarınca taraflar, üç aydan aşağı olmamak şartıyla diledikleri andan başlamak üzere faizlerin ana paraya eklenmesini kararlaştırabilirler.')

t('orta', 'madde', '97', [('97', (0,))],
  f'{K}, cari hesaba geçirilen alacak ve borç kalemleri hakkında aşağıdakilerden hangisi doğrudur?',
  ['Ayrılmaz bir bütün oluşturur; hesap kesilmeden taraflar alacaklı veya borçlu sayılamaz.'],
  ['Her kalem ayrı ayrı muaccel olur ve ayrı dava konusu edilir.', 'Kalemler cari hesap kesilmeden de tek tek takas edilir.', 'Taraflar her kalem için ayrı faiz isteyebilir.', 'Kalemler cari hesabın kesilmesinden sonra ayrılır.', 'Hesabın kesilmesi, kalemlerin bütünlüğünü sona erdirmez.'],
  'TTK m. 97 uyarınca cari hesaba geçirilen alacak ve borç kalemleri ayrılmaz bir bütün oluşturur; cari hesabın kesilmesinden önce taraflardan hiçbiri alacaklı veya borçlu sayılamaz, hukuki durumu sözleşme sonundaki hesabın kesilmesi belirler.')

t('orta', 'madde', '98', [('98', (0,))],
  f'{K}, cari hesap sözleşmesini sona erdiren hâller aşağıdakilerden hangileridir?',
  ['Kararlaştırılan sürenin sona ermesi', 'Süre kararlaştırılmamışsa taraflardan birinin fesih ihbarında bulunması', 'Taraflardan birinin iflas etmesi'],
  ['Taraflardan birinin ticari unvanını değiştirmesi', 'Bir tarafın işletme merkezini taşıması', 'Hesap devresinin sona ermesi', 'Taraflardan birinin vergi borcunun doğması', 'Cari hesap bakiyesinin sıfırlanması', 'Taraflardan birinin başka bir ortaklığa katılması'],
  'TTK m. 98 uyarınca cari hesap sözleşmesi, kararlaştırılan sürenin sona ermesi, süre kararlaştırılmamışsa taraflardan birinin fesih ihbarında bulunması veya taraflardan birinin iflas etmesi hâllerinde sona erer.')

t('orta', 'madde', '99', [('99', (0,))],
  f'{K}, süreli cari hesap sözleşmesinde taraflardan biri süre içinde ölür veya kısıtlanırsa sözleşme nasıl feshedilebilir?',
  ['Her iki taraf ve kanuni temsilciler ile halefler on gün önceden haber vererek feshedebilir.'],
  ['Yalnızca sağ kalan taraf otuz gün önceden haber vererek feshedebilir.', 'Sözleşme kendiliğinden sona erer, fesih gerekmez.', 'Mahkeme kararı olmadan feshedilemez.', 'Fesih için üç ay önceden bildirim şarttır.', 'Sözleşme sürenin sonuna kadar feshedilemez.'],
  'TTK m. 99 uyarınca sözleşme süreliyse ve taraflardan biri bu süre içinde ölür veya kısıtlanırsa, her iki taraf ve kanuni temsilcileriyle halefleri on gün önceden haber vermek şartıyla sözleşmeyi feshedebilir.')

t('zor', 'vaka-yorum', '100', [('100', (0, 1))],
  'Bir cari hesap sözleşmesinde taraflardan birinin alacaklısı, o tarafa ait artan tutarı haczettirmiş ve haciz borçluya tebliğ edilmiştir. Borçlu taraf haczi kaldırtmamıştır.\n**Buna göre diğer tarafın hakkı için aşağıdakilerden hangisi söylenebilir?**',
  ['Haczin tebliğinden sonra on beş gün içinde kaldırılmazsa sözleşmeyi feshedebilir.'],
  ['Haczin tebliğinden sonra otuz gün içinde kaldırılmazsa sözleşmeyi feshedebilir.', 'Haciz sözleşmeyi kendiliğinden sona erdirir.', 'Fesih hakkı ancak mahkeme kararıyla doğar.', 'Hesap kapatılmaz, yeni kalemler serbestçe yazılır.', 'Haciz, sözleşmenin devamını etkilemez ve fesih mümkün değildir.'],
  'TTK m. 100 uyarınca haczettirildiği gün hesap kapatılarak artan tutar saptanır; borcundan dolayı haciz tebliğ edilen taraf onbeş gün içinde haczi kaldırtmazsa diğer taraf sözleşmeyi feshedebilir.')

t('orta', 'madde', '101', [('101', (0,))],
  f'{K}, cari hesabın tasfiyesine, artan tutara veya hesap hata ve yanılmalarına ilişkin davalar, cari hesap sözleşmesinin sona ermesinden itibaren kaç yıl geçmekle zamanaşımına uğrar?',
  ['Beş yıl'],
  ['Bir yıl', 'İki yıl', 'On yıl', 'Üç yıl', 'Yirmi yıl'],
  'TTK m. 101 uyarınca bu davalar cari hesap sözleşmesinin sona ermesinden itibaren beş yıl geçmekle zamanaşımına uğrar.')

# ---- Acente ----
t('orta', 'madde', '102', [('102', (0,))],
  f'{K}, acente kime denir?',
  ['Belirli yer veya bölgede sürekli olarak ticari işletmeyi ilgilendiren sözleşmelerde aracılık etmeyi veya tacir adına yapmayı meslek edinen kimseye'],
  ['İşletmeye bağlı hukuki konuma sahip olarak sözleşme yapan çalışana', 'Tacirin ticari mümessili olarak atanan kimseye', 'Kendi adına ve hesabına sürekli mal alıp satan kimseye', 'Yalnızca tek bir işlem için aracılık eden kimseye', 'Tacirin satış memuru olarak çalışan kimseye'],
  'TTK m. 102/1 uyarınca ticari mümessil, ticari vekil, satış memuru veya işletme çalışanı gibi işletmeye bağlı bir hukuki konuma sahip olmaksızın, sözleşmeye dayanarak belirli bir yer veya bölgede sürekli olarak ticari işletmeyi ilgilendiren sözleşmelerde aracılık etmeyi veya bunları tacir adına yapmayı meslek edinen kimseye acente denir.')

t('orta', 'madde', '104', [('104', (0,))],
  f'{K}, yazılı olarak aksi kararlaştırılmadıkça acentelik ilişkisinde inhisar (münhasırlık) ilkesi nasıl işler?',
  ['Müvekkil aynı yer ve ticaret dalında birden fazla acente atayamaz; acente de rakip birden çok işletme için çalışamaz.'],
  ['Müvekkil aynı bölgede dilediği kadar acente atayabilir.', 'Acente rakip işletmeler hesabına serbestçe çalışabilir.', 'İnhisar ancak ticaret siciline tescille doğar.', 'Yalnızca müvekkil bağlıdır, acente bağlı değildir.', 'İnhisar, yazılı olarak kararlaştırılmışsa geçerli olur.'],
  'TTK m. 104 uyarınca yazılı olarak aksi kararlaştırılmadıkça müvekkil aynı zamanda ve aynı yer veya bölge içinde aynı ticaret dalıyla ilgili olarak birden fazla acente atayamaz; acente de aynı yer veya bölgede birbiriyle rekabet eden birden çok işletme hesabına acentelik yapamaz.')

t('orta', 'madde', '105 ve 106', [('105', (0,)), ('106', (0,))],
  f'{K}, müvekkilin özel ve yazılı izni olmadan acentenin yetkili olmadığı işlemler aşağıdakilerden hangileridir?',
  ['Bizzat teslim etmediği malların bedelini kabul etmek', 'Bizzat ödemediği malları teslim almak', 'Bu işlemlerden doğan alacağı yenilemek'],
  ['Hakkı koruyan ihtar ve ihbarları müvekkil adına yapmak', 'Protesto çekmek', 'Müvekkil adına bu sözleşmelerden doğan uyuşmazlıkta dava açmak', 'Aracılık ettiği sözleşmelerle ilgili ihbarları kabul etmek', 'Üçüncü kişilerden gelen ihtarları kabul etmek', 'Sözleşmelerin yapılmasında müvekkile bilgi vermek'],
  'TTK m. 106 uyarınca müvekkilin özel ve yazılı izni olmadan acente, bizzat teslim etmediği malların bedelini kabule, bedelini bizzat ödemediği malları teslim almaya yetkili değildir ve bu işlemlerden doğan alacağı yenileyemez veya miktarını indiremez. m. 105 uyarınca hakkı koruyan beyanlar ile dava hakkı acentenin yetkisindedir.')

t('orta', 'madde', '107', [('107', (0, 1))],
  f'{K}, acentenin müvekkili adına sözleşme yapma yetkisi ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Özel ve yazılı yetki almadan müvekkili adına sözleşme yapamaz; yetki belgesinin acente tarafından tescil ve ilan ettirilmesi zorunludur.'],
  ['Acente kural olarak müvekkili adına sözleşme yapmaya yetkilidir.', 'Yetki belgesinin tescil ve ilanı, müvekkilin yükümlülüğündedir.', 'Yetki sözlü olarak da verilebilir.', 'Yetki belgesinin tescili isteğe bağlıdır.', 'Yetki belgesi yalnızca noterde saklanır.'],
  'TTK m. 107 uyarınca özel ve yazılı yetki almadan acente müvekkili adına sözleşme yapmaya yetkili değildir; sözleşme yapma yetkisi veren belgelerin acente tarafından tescil ve ilan ettirilmesi zorunludur.')

t('orta', 'vaka-yorum', '108', [('108', (0,))],
  'Bir acente, yetkisi olmadığı hâlde müvekkili adına bir sözleşme yapmıştır. Müvekkil, bu durumu haber almasına rağmen sözleşmeye icazet vermemiştir.\n**Buna göre sözleşmeden kim sorumlu olur?**',
  ['Acentenin kendisi'],
  ['Müvekkil', 'Müvekkil ve acente yarı yarıya', 'Üçüncü kişinin kendisi', 'Ticaret sicili müdürlüğü', 'Acentenin bağlı olduğu ticaret odası'],
  'TTK m. 108 uyarınca acente, yetkisi olmaksızın veya yetki sınırlarını aşarak müvekkili adına sözleşme yaparsa, müvekkil haber alır almaz icazet verebilir; vermediği takdirde acente sözleşmeden kendisi sorumlu olur.')

t('orta', 'madde', '110', [('110', (0,))],
  f'{K}, acentenin müvekkiline zamanında bildirmek zorunda olduğu hususlar aşağıdakilerden hangileridir?',
  ['Bölgedeki piyasanın ve müşterilerin finansal durumu', 'Yapılan işlemlere ilişkin müvekkili ilgilendiren hususlar', 'Üçüncü kişilerin kabule yetkili olduğu beyanları'],
  ['Acentenin kişisel mali durumu', 'Acentenin diğer müvekkillerinin ticari sırları', 'Acentenin vergi beyannamesi içeriği', 'Rakip acentelerin komisyon oranları', 'Acentenin aile durumundaki değişiklikler', 'Müvekkilin vergi dairesine olan borçları'],
  'TTK m. 110/1 uyarınca acente, üçüncü kişilerin kabule yetkili olduğu beyanlarını, bölgesindeki piyasanın ve müşterilerin finansal durumunu, şartlarını, bunlarda meydana gelen değişiklikleri ve yapılan işlemlere ilişkin müvekkili ilgilendiren bütün hususları ona zamanında bildirmek zorundadır.')

t('orta', 'madde', '112', [('112', (0,))],
  f'{K}, müvekkile ait parayı göndermek veya teslim etmekle yükümlü olan acente bunu yapmazsa ne olur?',
  ['Yükümlülüğün doğduğu tarihten itibaren faiz öder, gerekirse ayrıca tazminat verir.'],
  ['Yalnızca anaparayı öder, faiz ödemez.', 'Acentelik sözleşmesi kendiliğinden sona erer.', 'Faiz, dava tarihinden itibaren işler.', 'Acente yalnızca idari para cezası öder.', 'Müvekkil ancak sözleşmeyi feshedebilir, faiz isteyemez.'],
  'TTK m. 112 uyarınca acente, müvekkiline ait parayı göndermek veya teslim etmekle yükümlü olup yapmazsa, yükümlülüğün doğduğu tarihten itibaren faiz ödemek ve gerekirse ayrıca tazminat vermek zorundadır.')

t('orta', 'madde', '114', [('114', (0,))],
  f'{K}, acente kurulan işlem yerine getirildiğinde ücrete hak kazanmışken, üçüncü kişinin işlemi yerine getirmeyeceği kesinleşirse ücret hakkı ne olur?',
  ['Ücret hakkı düşer ve ödenmiş tutarlar geri verilir.'],
  ['Ücret hakkı korunur, ödenmiş tutarlar geri verilmez.', 'Ücretin yarısı acentede kalır.', 'Acente ücreti müvekkile ödünç olarak bırakır.', 'Ücret ancak mahkeme kararıyla düşer.', 'Müvekkil ücrete ek olarak tazminat öder.'],
  'TTK m. 114/2 uyarınca üçüncü kişinin işlemi yerine getirmeyeceği kesinleşirse acentenin ücret hakkı düşer; ödenmiş tutarlar geri verilir.')

t('orta', 'madde', '115', [('115', (0,))],
  f'{K}, acentelik sözleşmesinde ücret miktarı belirlenmemiş ve ticari teamül de yoksa ücret kim tarafından belirlenir?',
  ['Acentenin bulunduğu yerdeki asliye ticaret mahkemesi'],
  ['Ticaret sicili müdürlüğü', 'Müvekkil tek başına', 'Ticaret ve sanayi odası yönetim kurulu', 'Noter', 'Sulh hukuk mahkemesi'],
  'TTK m. 115 uyarınca sözleşmede hüküm yoksa ücretin miktarı, acentenin bulunduğu yerdeki ticari teamüle, teamül de yoksa hâlin gereğine göre o yerdeki asliye ticaret mahkemesince belirlenir.')

t('zor', 'madde', '116', [('116', (0,))],
  f'{K}, acentenin hak kazandığı ücretin en geç ne zaman ödenmesi gerekir?',
  ['Doğumundan itibaren en geç üç ay içinde ve her hâlde sözleşmenin sona erdiği tarihte'],
  ['Doğumundan itibaren en geç bir ay içinde ve her hâlde yıl sonunda', 'Doğumundan itibaren en geç altı ay içinde ve her hâlde dava tarihinde', 'Doğumundan itibaren en geç on beş gün içinde', 'Sözleşmenin sona ermesinden bir yıl sonra', 'Doğumundan itibaren en geç iki ay içinde ve her hâlde hesap dönemi sonunda'],
  'TTK m. 116/1 uyarınca acentenin hak kazandığı ücretin, doğumu tarihinden itibaren en geç üç ay içinde ve her hâlde sözleşmenin sona erdiği tarihte ödenmesi gerekir.')

t('orta', 'madde', '119', [('119', (0,))],
  f'{K}, acentenin müvekkilindeki alacakları ödeninceye kadar hapis hakkı hangi mallar üzerindedir?',
  ['Acentelik sözleşmesi dolayısıyla alıp zilyetliğinde bulunan taşınırlar ve kıymetli evrak'],
  ['Müvekkilin tüm taşınmazları', 'Müvekkilin banka hesapları', 'Müvekkilin işletmesinin tamamı', 'Acentenin sözleşmeden önce edindiği tüm mallar', 'Müvekkilin ticaret unvanı'],
  'TTK m. 119/1 uyarınca acente, müvekkilindeki bütün alacakları ödeninceye kadar, acentelik sözleşmesi dolayısıyla alıp zilyet olmakta devam ettiği taşınırlar ve kıymetli evrak ile eşyayı temsil eden senetle kullanabildiği mallar üzerinde hapis hakkına sahiptir.')

t('orta', 'madde', '121', [('121', (0, 1))],
  f'{K}, belirsiz süreli acentelik sözleşmesini taraflardan her biri ne kadar önceden ihbarda bulunmak şartıyla feshedebilir?',
  ['Üç ay önceden'],
  ['Bir ay önceden', 'On beş gün önceden', 'Altı ay önceden', 'Bir yıl önceden', 'Otuz gün önceden'],
  'TTK m. 121/1 uyarınca belirsiz süreli acentelik sözleşmesini taraflardan her biri üç ay önceden ihbarda bulunmak şartıyla feshedebilir; belirli süreli olsa bile haklı sebeplerle her zaman feshedilebilir.')

t('orta', 'vaka-yorum', '121', [('121', (1,))],
  'Belirli süre için yapılmış bir acentelik sözleşmesinin süresi dolmuş, taraflar sözleşmeyi uygulamaya devam etmiştir.\n**Buna göre sözleşmenin durumu aşağıdakilerden hangisidir?**',
  ['Belirsiz süreli hâle gelir.'],
  ['Kendiliğinden sona ermiş sayılır.', 'Aynı süre için yenilenmiş sayılır.', 'Bir yıl süreyle uzamış sayılır.', 'Yeniden yazılı sözleşme yapılmadıkça geçersiz olur.', 'Yalnızca müvekkil için bağlayıcı olur.'],
  'TTK m. 121/2 uyarınca belirli süre için yapılan bir acentelik sözleşmesinin süre dolduktan sonra uygulanmaya devam edilmesi hâlinde sözleşme belirsiz süreli hâle gelir.')

t('zor', 'madde', '122', [('122', (1, 3))],
  f'{K}, acentenin denkleştirme (tazminat) isteminin sınırı ve süresi ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Tazminat son beş yıllık ortalama yıllık komisyonu aşamaz; istem sona ermeden itibaren bir yıl içinde ileri sürülmelidir.'],
  ['Tazminat son üç yıllık ortalamayı aşamaz; istem iki yıl içinde ileri sürülmelidir.', 'Tazminatın üst sınırı yoktur; istem on yıl içinde ileri sürülebilir.', 'Tazminat son yılın komisyonunun iki katını aşamaz.', 'Denkleştirme isteminden önceden vazgeçilebilir.', 'Tazminat, sözleşmenin sona ermesinden itibaren altı ay içinde istenmelidir.'],
  'TTK m. 122/2 uyarınca tazminat, acentenin son beş yıllık faaliyeti sonucu aldığı yıllık komisyon veya diğer ödemelerin ortalamasını aşamaz; m. 122/4 uyarınca denkleştirme isteminden önceden vazgeçilemez ve istemin sözleşme ilişkisinin sona ermesinden itibaren bir yıl içinde ileri sürülmesi gerekir.')

t('zor', 'vaka-yorum', '122', [('122', (2,))],
  'Müvekkilin feshi haklı gösterecek bir eylemi bulunmadığı hâlde, bir acente acentelik sözleşmesini kendisi feshetmiştir. Acente sonrasında denkleştirme (tazminat) istemiştir.\n**Buna göre acentenin bu isteminin durumu aşağıdakilerden hangisidir?**',
  ['Acente denkleştirme isteminde bulunamaz.'],
  ['Acente tazminatın yarısını isteyebilir.', 'Acente son yıl komisyonu kadar tazminat isteyebilir.', 'Acente tazminatı ancak mahkeme kararıyla isteyebilir.', 'Acente tazminat yerine ücret isteyebilir.', 'Acente tazminatı iki yıl içinde isteyebilir.'],
  'TTK m. 122/3 uyarınca müvekkilin feshi haklı gösterecek bir eylemi olmadan acente sözleşmeyi feshetmişse veya acentenin kusuru sebebiyle sözleşme müvekkil tarafından haklı sebeplerle feshedilmişse acente denkleştirme isteminde bulunamaz.')

t('zor', 'madde', '123', [('123', (0,))],
  f'{K}, acentenin sözleşme ilişkisinin sona ermesinden sonrası için faaliyetlerini sınırlayan rekabet yasağı anlaşması en çok ne kadar süre için yapılabilir?',
  ['İlişkinin bitiminden itibaren iki yıl'],
  ['İlişkinin bitiminden itibaren altı ay', 'İlişkinin bitiminden itibaren bir yıl', 'İlişkinin bitiminden itibaren üç yıl', 'İlişkinin bitiminden itibaren beş yıl', 'Süre sınırı yoktur, taraflarca serbestçe belirlenir'],
  'TTK m. 123 uyarınca anlaşmanın yazılı şekilde yapılması ve müvekkilce imzalanmış belgenin acenteye verilmesi gerekir; anlaşma en çok ilişkinin bitiminden itibaren iki yıllık süre için yapılabilir ve yalnızca acenteye bırakılmış bölgeye veya müşteri çevresine ilişkin olabilir.')

# ---- Birleşme, bölünme, tür değiştirme, şirketler topluluğu ----
t('orta', 'madde', '134', [('134', (0,))],
  f'{K}, ticaret şirketlerinin birleşme, bölünme ve tür değiştirmesine ilişkin hükümler hangi madde aralığında düzenlenmiştir?',
  ['134 ilâ 194 üncü maddeler'],
  ['64 ilâ 88 inci maddeler', '102 ilâ 123 üncü maddeler', '195 ilâ 210 uncu maddeler', '211 ilâ 303 üncü maddeler', '329 ilâ 562 nci maddeler'],
  'TTK m. 134/1 uyarınca ticaret şirketlerinin birleşmelerine, bölünmelerine ve tür değiştirmelerine 134 ilâ 194 üncü maddeler uygulanır.')

t('zor', 'madde', '137', [('137', (0, 1))],
  f'{K}, aşağıdaki birleşmelerden hangisi geçerli değildir?',
  ['Sermaye şirketinin devrolunan şirket olarak, devralan kollektif şirketle birleşmesi', 'Kooperatifin devrolunan şirket olarak, devralan komandit şirketle birleşmesi'],
  ['Sermaye şirketinin başka bir sermaye şirketiyle birleşmesi', 'Sermaye şirketinin bir kooperatifle birleşmesi', 'Kollektif şirketin devrolunan şirket olarak sermaye şirketiyle birleşmesi', 'Kollektif şirketin başka bir kollektif şirketle birleşmesi', 'Komandit şirketin devrolunan şirket olarak kooperatifle birleşmesi', 'Kooperatifin başka bir kooperatifle birleşmesi'],
  'TTK m. 137 uyarınca sermaye şirketleri ve kooperatifler, kollektif ve komandit şirketlerle ancak kendilerinin devralan şirket olması şartıyla birleşebilir; şahıs şirketleri ise sermaye şirketleri ve kooperatiflerle ancak devrolunan şirket olmaları şartıyla birleşebilirler. Bu nedenle sermaye şirketinin veya kooperatifin devrolunan, kollektif ya da komandit şirketin devralan olduğu birleşmeler geçerli değildir.')

t('orta', 'madde', '145', [('145', (0,))],
  f'{K}, birleşme sözleşmesinin şekli ve onaylanması ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Yazılı yapılır; yönetim organlarınca imzalanır ve genel kurullarca onaylanır.'],
  ['Noter senedi şeklinde yapılır; yönetim organlarınca onaylanır.', 'Sözlü yapılabilir; ticaret siciline tescille geçerli olur.', 'Yazılı yapılır; ticaret odasınca onaylanır.', 'Yazılı yapılır; yalnızca devralan şirketin genel kurulu onaylar.', 'Yazılı yapılır; mahkeme onayı olmadan geçerli olmaz.'],
  'TTK m. 145 uyarınca birleşme sözleşmesi yazılı şekilde yapılır; birleşmeye katılan şirketlerin yönetim organlarınca imzalanır ve genel kurulları tarafından onaylanır.')

t('orta', 'madde', '146', [('146', (0, 1, 2, 3))],
  f'{K}, birleşme sözleşmesinde aşağıdakilerden hangileri bulunmak zorundadır?',
  ['Birleşmeye katılan şirketlerin ticaret unvanları, hukuki türleri ve merkezleri', 'Şirket paylarının değişim oranı ve öngörülmüşse denkleştirme tutarı', 'İmtiyazlı pay ve intifa senedi sahiplerine tanınan haklar'],
  ['Yönetim kurulu üyelerinin son beş yıllık mali durumu', 'Şirketlerin son üç yıllık kâr dağıtım oranları', 'Birleşme sonrası kurulacak şirketin personel sayısı', 'Şirket paylarının borsadaki geçmiş fiyatları', 'Her şirketin vergi dairesi ve vergi numarası', 'Birleşme sonrası şirket merkezinin kira bedeli'],
  'TTK m. 146/1 uyarınca birleşme sözleşmesi; katılan şirketlerin ticaret unvanları, hukuki türleri ve merkezlerini, şirket paylarının değişim oranını ve öngörülmüşse denkleştirme tutarını, imtiyazlı ve oydan yoksun pay sahipleriyle intifa senedi sahiplerine tanınan hakları içermek zorundadır.')

t('kolay', 'madde', '154', [('154', (0,))],
  f'{K}, birleşme kararı nerede ilan olunur?',
  ['Türkiye Ticaret Sicili Gazetesinde'],
  ['Resmî Gazetede', 'Ulusal bir günlük gazetede', 'Ticaret odasının internet sitesinde', 'Ticaret Bakanlığı bülteninde', 'Sadece alacaklılara tebliğ yoluyla'],
  'TTK m. 154 uyarınca birleşme kararı Türkiye Ticaret Sicili Gazetesinde ilan olunur.')

t('orta', 'madde', '160', [('160', (0,))],
  f'{K}, geçerli bölünmelerle ilgili aşağıdakilerden hangisi doğrudur?',
  ['Sermaye şirketleri ve kooperatifler, sermaye şirketlerine ve kooperatiflere bölünebilir.'],
  ['Kollektif şirketler sermaye şirketlerine bölünebilir.', 'Komandit şirketler kooperatiflere bölünebilir.', 'Kooperatifler yalnızca kollektif şirketlere bölünebilir.', 'Bölünme yalnızca sermaye şirketleri arasında yapılabilir.', 'Sermaye şirketleri kollektif şirketlere bölünebilir.'],
  'TTK m. 160 uyarınca sermaye şirketleri ve kooperatifler sermaye şirketlerine ve kooperatiflere bölünebilirler.')

t('orta', 'madde', '167', [('167', (0,))],
  f'{K}, bölünme sözleşmesi ve bölünme planında aşağıdakilerden hangileri bulunmalıdır?',
  ['Aktif ve pasif malvarlığı konularının bölümlere ayrılması ve tahsisi', 'Payların değişim oranı ve gerekirse ödenecek denkleştirme tutarı', 'Katılan şirketlerin ticaret unvanları, merkezleri ve türleri'],
  ['Yönetim kurulu üyelerinin hesabına yatırılacak teminat', 'Bölünmeye katılan şirketlerin vergi borçlarının silinmesi', 'Şirket ortaklarının kişisel mal varlıkları', 'Bölünme sonrası kurulacak şirketin reklam stratejisi', 'Alacaklıların ödeme planına onay vermeleri', 'Şirket paylarının yeniden değerleme tarihleri'],
  'TTK m. 167/1 uyarınca bölünme sözleşmesi ve planı özellikle bölünmeye katılan şirketlerin ticaret unvanlarını, merkezlerini ve türlerini, aktif ve pasif malvarlığı konularının bölümlere ayrılmasını ve tahsisini, payların değişim oranını ve gerekirse denkleştirme tutarını içerir.')

t('orta', 'madde', '180', [('180', (0,))],
  f'{K}, tür değiştirme sonucunda yeni türe dönüştürülen şirketin hukuki durumu nasıldır?',
  ['Eskisinin devamıdır.'],
  ['Eski şirketin sona ermesiyle yeni bir tüzel kişilik doğar.', 'Eski şirketin borçlarından sorumlu olmayan yeni bir şirkettir.', 'Yeniden kuruluş işlemleri tamamlanıncaya kadar tüzel kişiliği yoktur.', 'Mahkeme kararıyla eski şirkete bağlanır.', 'Eski şirketin alacak ve borçlarını devralan ayrı bir şirkettir.'],
  'TTK m. 180 uyarınca bir şirket hukuki şeklini değiştirebilir ve yeni türe dönüştürülen şirket eskisinin devamıdır.')

t('zor', 'madde', '181', [('181', (0,))],
  f'{K}, aşağıdaki tür değiştirmelerden hangileri geçerlidir?',
  ['Kollektif şirketin kooperatife dönüşmesi', 'Komandit şirketin sermaye şirketine dönüşmesi', 'Kooperatifin sermaye şirketine dönüşmesi'],
  ['Kooperatifin kollektif şirkete dönüşmesi', 'Kooperatifin komandit şirkete dönüşmesi', 'Sermaye şirketinin kollektif şirkete dönüşmesi', 'Sermaye şirketinin komandit şirkete dönüşmesi', 'Komandit şirketin tek kişilik işletmeye dönüşmesi', 'Limited şirketin kooperatif birliğine dönüşmesi'],
  'TTK m. 181 uyarınca sermaye şirketi başka bir sermaye şirketine veya kooperatife; kollektif şirket sermaye şirketine, kooperatife veya komandit şirkete; komandit şirket sermaye şirketine, kooperatife veya kollektif şirkete; kooperatif ise yalnızca sermaye şirketine dönüşebilir.')

t('orta', 'madde', '182', [('182', (0, 1))],
  f'{K}, kollektif şirketin komandit şirkete dönüşmesi hangi yollarla gerçekleşebilir?',
  ['Kollektif şirkete bir komanditerin girmesi', 'Bir ortağın komanditer olması'],
  ['Tüm komanditerlerin şirketten çıkması', 'Tüm komanditerlerin komandite olması', 'Şirketin merkezini taşıması', 'Şirket unvanına “komandit” ibaresi eklenmesi', 'Ortak sayısının ikiye düşmesi', 'Şirket sermayesinin artırılması'],
  'TTK m. 182/1 uyarınca kollektif şirket, kollektif şirkete bir komanditerin girmesi veya bir ortağın komanditer olması hâlinde komandit şirkete dönüşebilir; komandit şirketin kollektif şirkete dönüşmesi ise tüm komanditerlerin çıkması veya komandite olmasıyla gerçekleşir.')

t('orta', 'madde', '185', [('185', (0,))],
  f'{K}, tür değiştirme planında aşağıdakilerden hangileri yer alır?',
  ['Şirketin tür değiştirmeden önceki ve sonraki ticaret unvanı ile merkezi', 'Yeni türün şirket sözleşmesi', 'Ortakların tür değiştirmeden sonra sahip olacakları payların sayısı, cinsi ve tutarı'],
  ['Alacaklıların ödeme takvimi', 'Yönetim kurulu üyelerinin ücret listesi', 'Şirketin vergi borçlarına ilişkin yapılandırma planı', 'Şirket çalışanlarının kıdem tazminatı hesapları', 'Tür değiştirme için mahkemeden alınan izin belgesi', 'Ticaret odasından alınan faaliyet belgesi'],
  'TTK m. 185/1 uyarınca tür değiştirme planı, şirketin tür değiştirmeden önceki ve sonraki ticaret unvanını, merkezini ve yeni türe ilişkin ibareyi, yeni türün şirket sözleşmesini ve ortakların sahip olacakları payların sayısını, cinsini ve tutarını içerir.')

t('zor', 'madde', '203', [('203', (0,))],
  f'{K}, hâkim şirketin yönetim kurulunun bağlı şirkete bağlayıcı talimat verebilmesi için hâkim şirketin bağlı sermaye şirketindeki pay ve oy hakkı oranı en az ne olmalıdır?',
  ['Doğrudan veya dolaylı olarak yüzde yüz'],
  ['Yüzde elli bir', 'Yüzde altmış yedi', 'Yüzde yetmiş beş', 'Yüzde doksan', 'Yüzde yüzün altında olup çoğunluğu oluşturan oran'],
  'TTK m. 203/1 uyarınca bir ticaret şirketi bir sermaye şirketinin paylarının ve oy haklarının doğrudan veya dolaylı olarak yüzde yüzüne sahipse, hâkim şirketin yönetim kurulu topluluğun somut politikalarının gereği olmak şartıyla bağlı şirkete talimat verebilir ve bağlı şirketin organları talimata uymak zorundadır.')

# ---- Kollektif şirket ----
t('kolay', 'madde', '211', [('211', (0,))],
  f'{K}, kollektif şirket aşağıdakilerden hangisidir?',
  ['Ticari işletmeyi bir ticaret unvanı altında işletmek amacıyla gerçek kişiler arasında kurulan ve hiçbir ortağın sorumluluğu sınırlanmamış şirkettir.'],
  ['Tüzel kişilerin de ortak olabildiği ve sorumluluğun sermaye ile sınırlı olduğu şirkettir.', 'Ortaklarından bir veya birkaçının sorumluluğu sınırlı olan şirkettir.', 'Sermayesi paylara bölünmüş, ortakları yalnızca sermaye borcuyla sorumlu şirkettir.', 'Ticari işletme işletmeyen kişiler arasında kurulan şirkettir.', 'Ortaklarının sorumluluğu yalnızca esas sermaye payıyla sınırlı şirkettir.'],
  'TTK m. 211 uyarınca kollektif şirket, ticari bir işletmeyi bir ticaret unvanı altında işletmek amacıyla gerçek kişiler arasında kurulan ve ortaklarından hiçbirinin sorumluluğu şirket alacaklılarına karşı sınırlanmamış olan şirkettir.')

t('orta', 'madde', '212', [('212', (0,))],
  f'{K}, kollektif şirket sözleşmesinin şekli ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Yazılı yapılır; imzaların noterce onaylanması veya sicil müdürü ya da yardımcısı huzurunda imzalanması şarttır.'],
  ['Sözlü yapılabilir, tescille geçerli olur.', 'Yalnızca noter senedi şeklinde yapılabilir.', 'Yazılı yapılması yeterlidir, imza onayı aranmaz.', 'Ticaret odası yönetim kurulunun onayı gerekir.', 'Tüm ortakların mahkemede beyanı gerekir.'],
  'TTK m. 212 uyarınca kollektif şirket sözleşmesi yazılı şekle tabidir; ayrıca sözleşmedeki imzaların noterce onaylanması veya sözleşmenin ticaret sicili müdürü yahut yardımcısı huzurunda imzalanması şarttır.')

t('orta', 'madde', '214', [('214', (0,))],
  f'{K}, sözleşmesi kanuni şekilde yapılmamış veya zorunlu kayıtlardan biri eksik ya da geçersiz olan kollektif şirket hangi hükümlere tabi olur?',
  ['Adi şirket hükmünde sayılır; Türk Borçlar Kanunundaki adi şirket hükümleri uygulanır.'],
  ['Kendiliğinden sona ermiş sayılır.', 'Komandit şirket hükümlerine tabi olur.', 'Limited şirket hükümlerine tabi olur.', 'Tescil edilinceye kadar tüzel kişiliği askıdadır.', 'Hükümsüz olur ve ortaklar sorumlu tutulmaz.'],
  'TTK m. 214/1 uyarınca sözleşmesi kanuni şekilde yapılmamış veya konması zorunlu kayıtlardan biri veya bazıları eksik yahut geçersiz olan kollektif şirket adi şirket hükmündedir ve hakkında Türk Borçlar Kanununun adi şirkete ilişkin hükümleri uygulanır.')

t('orta', 'madde', '215', [('215', (0,))],
  f'{K}, kollektif şirketi kuranlar şirket sözleşmesinin noterlikçe onaylı suretini onay tarihinden itibaren kaç gün içinde ticaret siciline vererek tescil istemek zorundadır?',
  ['On beş gün'],
  ['Yedi gün', 'Otuz gün', 'Kırk beş gün', 'Altmış gün', 'İki ay'],
  'TTK m. 215/1 uyarınca kollektif şirketi kuranlar, sözleşmenin noterlikçe onaylı bir suretini onay tarihinden itibaren onbeş gün içinde şirket merkezinin bulunduğu yerdeki ticaret siciline vererek tescilini istemek zorundadır.')

t('orta', 'vaka-yorum', '216', [('216', (0,))],
  'Bir kollektif şirketin ortakları, tescil yükümlülüğünü yerine getirmeden şirket adına işlere başlamış ve üçüncü kişilerle sözleşme yapmıştır.\n**Buna göre ortakların girişilen işlerden dolayı sorumluluğu aşağıdakilerden hangisidir?**',
  ['Üçüncü kişilere karşı müteselsilen sorumludurlar.'],
  ['Yalnızca şirket tüzel kişiliği sorumludur.', 'Yalnızca sözleşmeyi imzalayan ortak sorumludur.', 'Sorumlulukları sermaye payları ile sınırlıdır.', 'Tescil yapılana kadar sorumlu değillerdir.', 'Üçüncü kişilere karşı kusurlarına göre ayrı ayrı sorumludurlar.'],
  'TTK m. 216/1 uyarınca tescil yükümlülüğü yerine getirilmeksizin şirket adına işlere başlanmışsa ortaklar giriştikleri işlerden dolayı üçüncü kişilere karşı müteselsilen sorumludur.')

t('orta', 'madde', '219', [('219', (0,))],
  f'{K}, yönetim işleri şirket sözleşmesiyle bir ortağa verilmişse bu ortağın görevden alınması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Diğer ortaklar tarafından görevden alınamaz; haklı sebeplerde mahkeme kararı ile yetkisi sınırlandırılabilir veya geri alınabilir.'],
  ['Ortakların çoğunluğunun kararıyla her zaman görevden alınabilir.', 'Ancak oybirliğiyle görevden alınabilir.', 'Haklı sebep olsa bile görevden alınamaz.', 'Ticaret sicili müdürü tarafından görevden alınabilir.', 'Görevden alma, yalnızca iflas hâlinde mümkündür.'],
  'TTK m. 219 uyarınca yönetim işleri şirket sözleşmesiyle bir ortağa verilmişse onun yönetim hak ve görevi diğer ortaklar tarafından sınırlandırılamaz ve kendisi görevden alınamaz; ancak haklı sebeplerde ortaklardan birinin istemiyle mahkeme kararıyla sınırlandırılabilir veya geri alınabilir. Basiretsizlik, ağır ihmal veya iktidarsızlık haklı sebep sayılır.')

t('orta', 'madde', '220', [('220', (0,))],
  f'{K}, yönetim işleri şirket sözleşmesi yapıldıktan sonra alınan bir kararla bir ortağa verilmişse bu ortak nasıl görevden alınır?',
  ['Ortakların çoğunluğunun kararıyla görevden alınabilir.'],
  ['Ancak oybirliğiyle görevden alınabilir.', 'Ticaret sicili müdürlüğünün kararıyla görevden alınabilir.', 'Görevden alınamaz, yalnızca yetkisi daraltılabilir.', 'Ortakların üçte iki çoğunluğuyla görevden alınabilir.', 'Ancak mahkeme kararıyla görevden alınabilir.'],
  'TTK m. 220 uyarınca yönetim işleri şirket sözleşmesi yapıldıktan sonra alınan bir kararla bir ortağa verilmişse o ortak ortakların çoğunluğunun kararıyla görevden alınabilir; çoğunluk elde edilemezse her ortak mahkemeye başvurabilir.')

t('zor', 'madde', '223', [('223', (0,))],
  f'{K}, kollektif şirketi yönetenlerin aşağıdaki işlemlerden hangilerini yapabilmesi için ayrıca özel yetkiye sahip olması gerekir?',
  ['Bağışta bulunmak', 'Kefil olmak', 'Üçüncü kişi lehine garanti vermek', 'Ticari mümessil tayin etmek'],
  ['Şirket konusuna giren olağan malların satışı', 'Şirketin olağan işlemleri için sulh olmak', 'Olağan işlerle sınırlı feragat etmek', 'Şirket hesabına tahsilat yapmak', 'Şirketin olağan işlemleri için tahkime gitmek', 'Şirket konusuna giren mal alımı yapmak'],
  'TTK m. 223/1 uyarınca yönetim, olağan işlem ve işlerle sınırlıdır; bağışta bulunmak, kefil olmak, üçüncü kişi lehine garanti vermek, ticari mümessil tayin etmek gibi işlemler olağan yönetim kapsamında değildir.')

t('orta', 'madde', '225', [('225', (0,))],
  f'{K}, kollektif şirkette yönetim hakkı bulunmayan ortağın denetim hakkı ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Şirket işlerini bizzat öğrenme, belge ve defterleri inceleme hakkı vardır; bu hakkı kaldıran sözleşme geçersizdir.'],
  ['Denetim hakkı yalnızca yönetici ortaklara tanınmıştır.', 'Denetim hakkı sözleşmeyle kaldırılabilir.', 'Defterleri yalnızca bir bilirkişi aracılığıyla inceleyebilir.', 'Denetim hakkı ancak mahkeme izniyle kullanılabilir.', 'Ortak yalnızca yıllık bilançoyu görebilir.'],
  'TTK m. 225 uyarınca bir ortak yönetim hakkını ve görevini haiz olmasa da şirket işlerinin gidişi hakkında bizzat bilgi edinmek, belgeleri ve defterleri incelemek hakkını haizdir; buna aykırı sözleşme geçersizdir.')

t('orta', 'madde', '226', [('226', (0, 1, 2))],
  f'{K}, kollektif şirkette ortakların oy hakkı ve karar nisapları ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Her ortağın bir oy hakkı vardır; şirket sözleşmesinin değiştirilmesi oybirliğiyle, diğer kararlar aksi yoksa çoğunlukla alınır.'],
  ['Oy hakkı sermaye payına göre belirlenir; tüm kararlar oybirliğiyle alınır.', 'Her ortağın bir oy hakkı vardır; sözleşme değişikliği salt çoğunlukla yapılır.', 'Oy hakkı yalnızca yönetici ortaklara aittir.', 'Oy hakkı sözleşmeyle ortaklar arasında farklı düzenlenebilir.', 'Sözleşme değişikliği ortakların üçte iki çoğunluğuyla yapılır.'],
  'TTK m. 226 uyarınca her ortak bir oy hakkına sahiptir ve buna aykırı sözleşme geçersizdir; şirket sözleşmesinin değiştirilmesine ilişkin kararlar oybirliğiyle, diğer kararlar kanunda veya sözleşmede aksine hüküm yoksa ortakların çoğunluğunun oylarıyla verilir.')

t('orta', 'madde', '229', [('229', (0,))],
  f'{K}, kollektif şirkette sermayenin zararla eksilen kısmının tamamlanması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Oybirliği ile karar alınmadıkça hiçbir ortak sermayesinden eksilen kısmı tamamlamaya zorlanamaz.'],
  ['Her ortak, eksilen kısmı payı oranında tamamlamak zorundadır.', 'Eksilen kısım çoğunluk kararıyla tamamlatılabilir.', 'Eksilen kısım, yönetici ortaklarca kişisel mallarıyla tamamlanır.', 'Eksilen kısım yıl sonunda yedek akçeden karşılanır.', 'Sermaye eksilmesi hâlinde şirket kendiliğinden sona erer.'],
  'TTK m. 229 uyarınca ortaklar oybirliği ile karar almadıkça hiçbir ortak sermayesinden eksilen kısmı tamamlamaya zorlanamaz; sermayenin zararla eksilen kısmı aksine karar yoksa gerçekleşecek kâr ile kapatılır.')

t('orta', 'madde', '230', [('230', (0,))],
  f'{K}, kollektif şirkette rekabet yasağına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Ortak, diğer ortakların izni olmadan şirketin yaptığı türden bir işi kendi veya başkası hesabına yapamaz.'],
  ['Ortak, şirketin türünden işleri serbestçe yapabilir.', 'Rekabet yasağı yalnızca yönetici ortaklara uygulanır.', 'Rekabet yasağı ancak sözleşmeyle konulabilir.', 'Ortak, sorumluluğu sınırlandırılmamış ortak olarak aynı türden işlerle uğraşan şirkete girebilir.', 'Yasak, şirketin sona ermesinden beş yıl sonra da devam eder.'],
  'TTK m. 230/1 uyarınca bir ortak, ortağı olduğu şirketin yaptığı ticari işler türünden bir işi diğer ortakların izni olmaksızın kendi veya başkası hesabına yapamayacağı gibi aynı tür işlerle uğraşan bir şirkete sorumluluğu sınırlandırılmamış ortak olarak giremez.')

t('zor', 'madde', '231', [('231', (1,))],
  f'{K}, rekabet yasağına aykırı hareket eden ortağa karşı şirketin seçimlik haklarını kullanma hakkı hangi sürelerin geçmesiyle zamanaşımına uğrar?',
  ['Öğrenildiği tarihten üç ay ve her hâlde işlemin yapıldığı tarihten bir yıl'],
  ['Öğrenildiği tarihten bir ay ve her hâlde işlemin yapıldığı tarihten altı ay', 'Öğrenildiği tarihten altı ay ve her hâlde işlemin yapıldığı tarihten iki yıl', 'Öğrenildiği tarihten bir yıl ve her hâlde işlemin yapıldığı tarihten beş yıl', 'Öğrenildiği tarihten üç yıl ve her hâlde işlemin yapıldığı tarihten on yıl', 'Öğrenildiği tarihten otuz gün ve her hâlde işlemin yapıldığı tarihten üç ay'],
  'TTK m. 231/2 uyarınca bu hak, işlemin yapıldığının veya ortağın diğer bir şirkete girdiğinin öğrenildiği tarihten başlayarak üç ay ve her hâlde işlemin yapıldığı tarihten itibaren bir yıl sonra zamanaşımına uğrar.')

t('kolay', 'madde', '232', [('232', (0,))],
  f'{K}, kollektif şirket tüzel kişiliği hangi andan itibaren kazanır?',
  ['Ticaret siciline tescil ile'],
  ['Şirket sözleşmesinin imzalanmasıyla', 'Şirketin ilk işlemini yapmasıyla', 'Sözleşmenin ilanından otuz gün sonra', 'Vergi levhasının alınmasıyla', 'Ticaret odasına kayıtla'],
  'TTK m. 232 uyarınca kollektif şirket ticaret siciline tescil ile tüzel kişilik kazanır; aksine sözleşme üçüncü kişilere karşı geçersizdir.')

t('orta', 'madde', '233', [('233', (0,))],
  f'{K}, kollektif şirketi temsile yetkili kimsenin yetkisini sınırlayan şartlar iyiniyetli üçüncü kişilere karşı nasıl sonuç doğurur?',
  ['İyiniyetli üçüncü kişilere karşı ileri sürülemez.'],
  ['Tescil edilmeseler de üçüncü kişilere karşı geçerlidir.', 'Üçüncü kişiler sınırlamayı öğrenmeye zorunludur.', 'Sınırlama, ancak noter onayıyla geçerli olur.', 'Üçüncü kişi sınırlamayı bilmese de işlem geçersiz olur.', 'Sınırlama, tüm işlemlerde mahkeme kararıyla geçerli olur.'],
  'TTK m. 233/1 uyarınca temsile yetkili kimse işletme konusuna giren her işlemi şirket adına yapabilir; bu yetkiyi sınırlayan her şart iyiniyetli üçüncü kişilere karşı ileri sürülemez.')

t('orta', 'madde', '236', [('236', (0, 1))],
  f'{K}, kollektif şirkete sonradan giren ortağın girme tarihinden önce doğmuş borçlar bakımından durumu nedir?',
  ['Diğer ortaklarla birlikte müteselsilen ve bütün malvarlığı ile sorumludur.'],
  ['Yalnızca girişinden sonra doğan borçlardan sorumludur.', 'Yalnızca sermaye payı oranında sorumludur.', 'Eski borçlardan sorumlu olmaz.', 'Eski borçlardan yalnızca yönetici ortaklar sorumludur.', 'Sorumluluğu iki yıl ile sınırlıdır.'],
  'TTK m. 236/2 uyarınca şirkete yeni giren kişi, girme tarihinden evvel doğmuş olsa bile şirketin borçlarından ve taahhütlerinden diğer ortaklarla birlikte müteselsilen ve bütün malvarlığı ile sorumludur.')

t('orta', 'madde', '237', [('237', (0,))],
  f'{K}, kollektif şirketin borçlarından dolayı ortaklara başvurulması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Birinci derecede şirket sorumludur; şirkete karşı takip semeresiz kalmışsa veya şirket sona ermişse ortaklara başvurulabilir.'],
  ['Alacaklı doğrudan ortaklara başvurabilir.', 'Şirket sona erse bile ortaklara başvurulamaz.', 'Ortakların kişisel mallarına ihtiyati haciz konulamaz.', 'Ortaklar, yalnızca sermaye payı kadar sorumludur.', 'Alacaklı önce tüm ortakların iflasını istemek zorundadır.'],
  'TTK m. 237/1 uyarınca şirketin borçlarından birinci derecede şirket sorumludur; şirkete karşı yapılan icra takibi semeresiz kalmış veya şirket herhangi bir sebeple sona ermişse ortak aleyhine dava açılabilir ve takip yapılabilir.')

t('orta', 'madde', '238', [('238', (0,))],
  f'{K}, yalnız şirket aleyhine alınmış mahkeme kararı ortaklar hakkında hangi hâllerde icra edilebilir?',
  ['Şirket hakkındaki takip semeresiz kalmışsa veya şirket sona ermişse'],
  ['Karar kesinleştiği anda', 'Ortaklardan biri onay verirse', 'Karar tarihinden otuz gün geçmişse', 'Şirket yönetim kurulu istemişse', 'Ortak ihtar edilmişse'],
  'TTK m. 238/1 uyarınca yalnız şirket aleyhine alınmış mahkeme kararı, şirket hakkındaki takip semeresiz kalmadıkça veya şirket herhangi bir sebeple sona ermedikçe ortaklar hakkında icra edilemez.')

t('orta', 'madde', '239', [('239', (0,)), ('241', (0,))],
  f'{K}, kollektif şirketin iflası hâlinde ortakların hakları ve şirket mallarına başvuru ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Şirket alacaklıları alacaklarını almadıkça ortakların kişisel alacaklıları şirket mallarına başvuramaz.'],
  ['Ortaklar koydukları sermaye için masaya girebilir.', 'Ortakların kişisel alacaklıları şirket mallarına öncelikle başvurabilir.', 'Ortaklar, işlemiş faizleri için masaya giremez.', 'Şirketin iflası ortakların iflasını kendiliğinden doğurur.', 'Ortaklar, giderleri için masaya giremez.'],
  'TTK m. 239 uyarınca şirket alacaklıları alacaklarını almadıkça ortakların kişisel alacaklıları şirket mallarına başvuramaz; m. 241 uyarınca ortaklar koydukları sermaye ve işleyen faizler için masaya giremez, ancak işlemiş faizler, ücretler ve şirket lehine giderler için herhangi bir alacaklı gibi masaya girebilir.')

t('orta', 'madde', '240', [('240', (0,))],
  f'{K}, kollektif şirketin iflası ortakların iflası bakımından nasıl sonuç doğurur?',
  ['Ortakların iflasını gerektirmez.'],
  ['Ortakların iflasını kendiliğinden doğurur.', 'Yalnızca yönetici ortakların iflasına yol açar.', 'Ortakların kişisel mallarına başvuruyu engeller.', 'Şirket alacaklılarının ortaklara başvurusunu sona erdirir.', 'Ortakların şirketten çıkarılmasını zorunlu kılar.'],
  'TTK m. 240/1 uyarınca şirketin iflası ortakların iflasını gerektirmez; ancak depo kararına rağmen para yatırılmazsa alacaklı, ortakların şirketle birlikte iflasına karar verilmesini mahkemeden isteyebilir.')

t('orta', 'madde', '242', [('242', (0,))],
  f'{K}, kollektif şirkette takas ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Şirkete borçlu olan kimse, borcunu ortaklardan birinden olan alacağı ile takas edemez.'],
  ['Şirkete borçlu olan kişi, borcunu ortaklardan birinden olan alacağıyla takas edebilir.', 'Ortak, kişisel alacaklısına olan borcunu şirketin alacağıyla takas edebilir.', 'Şirket alacaklısı, hiçbir hâlde ortak borçlusuyla takas yapamaz.', 'Takas ancak mahkeme kararıyla yapılabilir.', 'Takas, yalnızca şirketin sona ermesinden sonra mümkündür.'],
  'TTK m. 242/1 uyarınca şirkete borçlu olan kimse bu borcunu ortaklardan birinden olan alacağı ile takas edemez; m. 242/2 uyarınca bir ortak da kişisel alacaklısına olan borcunu şirketin aynı kişideki alacağı ile takas edemez.')

t('orta', 'madde', '243', [('243', (0,))],
  f'{K}, kollektif şirketi sona erdiren sebepler aşağıdakilerden hangileridir?',
  ['Konkordato ile sonuçlanmış olsa bile şirketin iflası', 'Şirketin başka bir şirketle birleşmesi', 'Sermayenin üçte ikisinin kaybedilmesine rağmen tamamlanmasına karar verilmemesi'],
  ['Ortaklardan birinin şirket unvanını değiştirmesi', 'Şirket merkezinin il dışına taşınması', 'Yönetici ortağın görev süresinin dolması', 'Şirketin vergi mükellefiyetinin sona ermesi', 'Şirket sermayesinin beşte birinin kaybedilmesi', 'Bir ortağın şirket sözleşmesine itiraz etmesi'],
  'TTK m. 243/1 uyarınca kollektif şirket, konkordato ile sonuçlanmış olsa bile şirketin iflası, sermayenin tamamının veya üçte ikisinin kaybedilmesine rağmen tamamlanmasına veya yetinmeye karar verilmemesi, başka bir şirketle birleşme gibi sebeplerle sona erer.')

t('orta', 'madde', '245', [('245', (0,))],
  f'{K}, kollektif şirkette haklı sebep sayılan hâllerden biri aşağıdakilerden hangisidir?',
  ['Bir ortağın kişisel menfaatleri uğruna şirketin ticaret unvanını veya mallarını kötüye kullanması', 'Bir ortağın kendisine düşen asli görevleri ve borçları yerine getirmemesi', 'Bir ortağın yönetim işlerinde veya hesapların çıkarılmasında şirkete ihanet etmesi'],
  ['Bir ortağın şirket sözleşmesinin değiştirilmesi için oy kullanması', 'Bir ortağın yıllık izne ayrılması', 'Bir ortağın şirketten kâr payı talep etmesi', 'Bir ortağın şirketin kararına karşı muhalefet şerhi vermesi', 'Bir ortağın şirket defterlerini incelemesi', 'Bir ortağın ikametgâhını değiştirmesi'],
  'TTK m. 245/1 uyarınca bir ortağın şirkete ihaneti, asli görev ve borçlarını yerine getirmemesi, unvanı veya malları kişisel menfaati için kötüye kullanması ve sürekli hastalık gibi nedenlerle işleri yapma yeteneğini kaybetmesi haklı sebepler arasındadır.')

t('orta', 'madde', '246', [('246', (0,))],
  f'{K}, sermaye koyma borcunun yerine getirilmemesinden dolayı kollektif şirketin feshi için dava açılabilmesinden önce ne yapılması gerekir?',
  ['Ortağa noter aracılığıyla uygun süreyi içeren bir ihbar gönderilir.'],
  ['Ortak hakkında icra takibi başlatılır.', 'Ticaret sicili müdürlüğüne şikâyette bulunulur.', 'Genel kurul toplantısı yapılır.', 'Ortağın borcu bankaya depo edilir.', 'Ortağın payı üçüncü kişilere devredilir.'],
  'TTK m. 246 uyarınca sermaye koyma borcunun yerine getirilmemesinden dolayı fesih davası açabilmek için önce ortağa noter aracılığıyla uygun süreyi içeren bir ihbar gönderilir; ihbar, verilen süre içinde borcun yerine getirilmesi ihtarını da içerir.')

t('zor', 'madde', '248', [('248', (0, 1))],
  f'{K}, kollektif şirketin süresinin uzatılmasına ilişkin karara bir ortağın kişisel alacaklısı hangi süre içinde itiraz edebilir?',
  ['Uzatma kararının ilanı tarihinden itibaren on beş gün içinde'],
  ['Uzatma kararının ilanı tarihinden itibaren yedi gün içinde', 'Uzatma kararının ilanı tarihinden itibaren otuz gün içinde', 'Uzatma kararının ilanı tarihinden itibaren bir yıl içinde', 'Uzatma kararından itibaren iki ay içinde', 'Uzatma kararının tebliğinden itibaren altı ay içinde'],
  'TTK m. 248/2 uyarınca alacaklı, mahkeme kararı veya o nitelikte belgeye ya da kesinleşmiş icra takibine dayanmalı ve uzatma kararının ilanı tarihinden itibaren onbeş gün içinde itirazın noter aracılığıyla tebliği için notere başvurmalıdır.')

t('zor', 'madde', '249', [('249', (0,))],
  f'{K}, bir ortağın kişisel alacaklısı, borçlu ortağın kişisel mallarından ve şirketteki kâr payından alacağını alamazsa şirketin feshini hangi şartla isteyebilir?',
  ['Altı ay önceden ihbarda bulunmak ve hesap yılı sonu için hüküm ifade etmek üzere'],
  ['Üç ay önceden ihbarda bulunmak ve hemen hüküm ifade etmek üzere', 'On beş gün önceden ihbarda bulunmak şartıyla', 'Bir yıl önceden ihbarda bulunmak şartıyla', 'Hiçbir ihbar yapmadan mahkemeye başvurarak', 'Altı ay önceden ihbarda bulunmak ve sürenin bitiminde hüküm ifade etmek üzere'],
  'TTK m. 249/1 uyarınca ortağın kişisel alacaklısı, borçlunun kişisel mallarından ve kâr payından alacağını alamazsa tasfiye sonunda borçlu ortağa düşecek paya haciz koydurmaya ve altı ay önce ihbarda bulunmak ve hesap yılı sonu için hüküm ifade etmek üzere şirketin feshini istemeye yetkilidir.')

t('orta', 'vaka-yorum', '253', [('253', (0,))],
  'Kollektif şirketin ortaklarından biri ölmüştür. Şirket sözleşmesinde şirketin ölen ortağın mirasçılarıyla devam edeceğine ilişkin bir düzenleme yoktur.\n**Buna göre şirketin mirasçılarla devamı için aşağıdakilerden hangisi gereklidir?**',
  ['Mirasçılarla diğer ortakların oybirliği ile karar vermeleri'],
  ['Mirasçıların tamamının tek başına karar vermesi', 'Diğer ortakların çoğunluk kararı', 'Mahkemenin izni', 'Ticaret sicili müdürünün onayı', 'Ölen ortağın vasiyeti'],
  'TTK m. 253/1 uyarınca şirket sözleşmesinde şirketin ölen ortağın mirasçılarıyla devam edeceğine ilişkin düzenleme yoksa, mirasçılarla diğer ortakların oybirliği ile verecekleri karar üzerine şirket bunlar arasında devam edebilir.')

t('orta', 'madde', '254', [('254', (0,))],
  f'{K}, kollektif şirkette ortaklardan birinin iflası hâlinde müflis ortak hakkında aşağıdakilerden hangisi uygulanabilir?',
  ['Müflis ortak şirketten çıkarılabilir; şirket diğer ortaklar arasında devam eder ve müflisin payı masaya ödenir.'],
  ['Müflis ortak şirketten kendiliğinden çıkmış sayılır.', 'Müflis ortak şirketten çıkarılamaz.', 'Şirket her hâlde sona erer.', 'Müflis ortağın payı diğer ortaklara bedelsiz geçer.', 'Müflis ortak, yönetim hakkını korumak zorundadır.'],
  'TTK m. 254/1 uyarınca ortaklardan birinin iflası hâlinde müflis ortak şirketten çıkarılabilir; bu takdirde şirket diğer ortaklar arasında devam eder ve müflisin payı masaya ödenir; ancak sözleşmeyle ortakların bu hakkı kaldırılabilir.')

t('orta', 'madde', '255', [('255', (0, 1))],
  f'{K}, kollektif şirketten çıkarılan ortak, çıkarma kararının noter aracılığıyla tebliğinden itibaren ne kadar süre içinde çıkarılmanın iptali davasını açabilir?',
  ['Üç aylık hak düşürücü süre içinde'],
  ['On beş günlük hak düşürücü süre içinde', 'Bir aylık hak düşürücü süre içinde', 'Altı aylık hak düşürücü süre içinde', 'Bir yıllık hak düşürücü süre içinde', 'Üç aylık zamanaşımı süresi içinde'],
  'TTK m. 255/2 uyarınca çıkarılan ortak, bu kararın noter aracılığıyla tebliğinden itibaren üç aylık hak düşürücü süre içinde şirkete karşı çıkarılmanın iptali davasını açabilir.')

t('orta', 'madde', '256', [('256', (0,))],
  f'{K}, süresiz kollektif şirkette ortaklardan biri feshi ihbar ederse diğer ortakların hakkı nedir?',
  ['Feshi kabul etmeyip o ortağı çıkararak şirketin kendi aralarında devamına karar verebilirler.'],
  ['Feshi kabul etmek zorundadırlar.', 'Şirketin devamı için mahkemeden izin almak zorundadırlar.', 'Ortağı yalnızca ücret ödeyerek çıkarabilirler.', 'Şirketi tasfiyesiz olarak devralabilirler.', 'Şirket her hâlde sona erer.'],
  'TTK m. 256/1 uyarınca süresiz şirketlerde ortaklardan biri feshi ihbar ederse diğer ortaklar feshi kabul etmeyerek o ortağı şirketten çıkarıp şirketin kendi aralarında devam etmesine karar verebilirler.')

t('orta', 'madde', '257', [('257', (0,))],
  f'{K}, yalnız iki kişiden oluşan kollektif şirkette ortaklardan birinin çıkarılmasını gerektiren haklı sebep varsa mahkeme ne yapabilir?',
  ['Fesih ve tasfiye yerine şirketin iş ve işlemlerinin davacı ortağa bırakılmasına ve diğer ortağın çıkarılmasına karar verebilir.'],
  ['Şirketin kendiliğinden sona erdiğine karar verir.', 'Her iki ortağı da şirketten çıkarır.', 'Şirketi kayyım yönetimine devreder.', 'Şirketi komandit şirkete çevirir.', 'Davalı ortağın payını bedelsiz devreder.'],
  'TTK m. 257/1 uyarınca iki kişiden oluşan kollektif şirkette ortaklardan birinin çıkarılmasını gerektiren haklı sebepler varsa diğer ortağın istemi üzerine mahkeme, fesih ve tasfiyeye karar vermeksizin şirketin bütün iş ve işlemlerinin davacı ortağa bırakılmasına ve diğer ortağın çıkarılmasına karar verebilir.')

t('orta', 'madde', '259', [('259', (0, 2, 3))],
  f'{K}, bir ortağın kollektif şirketten çıkması veya çıkarılması üçüncü kişilere karşı hangi andan itibaren geçerli olur?',
  ['Tescil ve ilan tarihinden itibaren'],
  ['Çıkarma kararının alındığı tarihten itibaren', 'Çıkan ortağın bildirdiği tarihten itibaren', 'Çıkarma kararının noter aracılığıyla tebliğinden itibaren', 'Şirket sözleşmesinin değiştirildiği tarihten itibaren', 'Çıkan ortağın payını aldığı tarihten itibaren'],
  'TTK m. 259/3 uyarınca bir ortağın şirketten çıkması veya çıkarılması üçüncü kişilere karşı ancak tescil ve ilan tarihinden itibaren geçerli olur; çıkan ortak bu tarihe kadar yapılan şirket işlemlerinden üçüncü kişilere karşı sorumludur.')

t('orta', 'madde', '261', [('261', (0,)), ('260', (0,))],
  f'{K}, kollektif şirketten çıkan veya çıkarılan ortağın payı nasıl ödenir?',
  ['Ortak payını şirketten ancak nakden alabilir.'],
  ['Ortak payını ayın olarak alabilir.', 'Ortak payını şirketin mallarıyla alabilir.', 'Ortak payını yalnızca kâr payı olarak alabilir.', 'Pay, diğer ortaklara devredilerek ödenir.', 'Pay, ortağın talebine göre mal veya nakit olarak ödenir.'],
  'TTK m. 261 uyarınca çıkarılan veya çıkan ortak, m. 260 uyarınca hesaplanan payını şirketten ancak nakden alabilir.')

t('zor', 'madde', '264', [('264', (0,))],
  f'{K}, kollektif şirketin borçları için şirket alacaklılarının ortaklara karşı istem hakları, ortağın şirketten ayrılmasının veya şirketin sona erdiğinin Türkiye Ticaret Sicili Gazetesinde yayımlanmasından itibaren kaç yıl geçmekle zamanaşımına uğrar?',
  ['Üç yıl'],
  ['Bir yıl', 'İki yıl', 'Beş yıl', 'On yıl', 'Altı ay'],
  'TTK m. 264/1 uyarınca şirketin borçları için alacaklıların ortaklara ileri sürebilecekleri istem hakları, ortağın ayrılmasının, şirketin sona erdiğinin veya iflasının ilan edildiğinin Türkiye Ticaret Sicili Gazetesinde yayımlanmasından itibaren üç yıl geçmekle zamanaşımına uğrar.')

t('zor', 'madde', '265', [('265', (1,))],
  f'{K}, ortaklardan biri kollektif şirketin ticari işletmesini devralırsa alacaklılara karşı hangi zamanaşımı süresini ileri süremez ve devralma sebebiyle ayrılan ortaklar hakkında hangi süre uygulanır?',
  ['Üç yıllık süreyi ileri süremez; ayrılan ortaklar hakkında iki yıllık süre uygulanır.'],
  ['İki yıllık süreyi ileri süremez; ayrılan ortaklar hakkında üç yıllık süre uygulanır.', 'Beş yıllık süreyi ileri süremez; ayrılan ortaklar hakkında bir yıllık süre uygulanır.', 'Üç yıllık süreyi ileri sürebilir; ayrılan ortaklar hakkında süre uygulanmaz.', 'Bir yıllık süreyi ileri süremez; ayrılan ortaklar hakkında on yıllık süre uygulanır.', 'Zamanaşımı hükmü hiç uygulanmaz.'],
  'TTK m. 265/2 uyarınca bir ortak şirketin ticari işletmesini devralırsa alacaklılara karşı üç yıllık zamanaşımını ileri süremez; devralma sebebiyle ayrılan ortaklar hakkında borcun nakli hükümlerine göre iki yıllık zamanaşımı uygulanır.')

t('orta', 'madde', '268', [('268', (0, 1))],
  f'{K}, kollektif şirketin tasfiyesinde tasfiye memurlarının tasfiye süresince uymak zorunda olduğu kararlar nasıl alınır?',
  ['Ortakların tasfiyeye ilişkin oybirliğiyle verdikleri kararlar'],
  ['Ortakların çoğunluğunun verdiği kararlar', 'Yönetici ortağın verdiği kararlar', 'Ticaret sicili müdürünün verdiği kararlar', 'Mahkemenin her aşamada verdiği kararlar', 'Alacaklıların oy çokluğuyla verdiği kararlar'],
  'TTK m. 268/1 uyarınca tasfiye memurları tasfiye süresince ortakların tasfiyeye ilişkin oybirliğiyle verdikleri kararlara göre hareket ederler.')

t('orta', 'madde', '269', [('269', (0,))],
  f'{K}, tasfiye hâline giren kollektif şirket tüzel kişiliğini ve ticaret unvanını nasıl kullanır?',
  ['Tüzel kişiliğini tasfiye amacıyla sınırlı olarak korur; unvanına “tasfiye hâlinde” ibaresini ekler.'],
  ['Tüzel kişiliğini kaybeder; unvanı silinir.', 'Tüzel kişiliğini tam yetkiyle korur; unvanında değişiklik yapmaz.', 'Tüzel kişiliği ortaklar arasında paylaşılır.', 'Unvanına “iflas” ibaresini ekler.', 'Yalnızca ortaklarla ilişkilerinde tüzel kişiliğini korur.'],
  'TTK m. 269 uyarınca tasfiye hâline giren şirket, ortaklarla ilişkilerinde de ehliyeti tasfiye sonuna kadar bu amaçla sınırlı olarak tüzel kişiliğini korur ve ticaret unvanını “tasfiye hâlinde” ibaresini ekleyerek kullanır.')

t('orta', 'madde', '270', [('270', (0,))],
  f'{K}, tasfiye hâlindeki kollektif şirketin iflası mümkün müdür?',
  ['Mümkündür; tasfiye hâlinde bulunması iflasına engel olmaz.'],
  ['Mümkün değildir; tasfiye iflasın yerine geçer.', 'Yalnızca tasfiyenin başlamasından önce mümkündür.', 'Mahkemenin izniyle mümkündür.', 'Yalnızca alacaklıların oybirliğiyle mümkündür.', 'Tasfiye memurlarının onayıyla mümkündür.'],
  'TTK m. 270 uyarınca bir kollektif şirketin tasfiye hâlinde bulunması iflasına engel oluşturmaz.')

t('orta', 'madde', '273', [('273', (0, 1))],
  f'{K}, kollektif şirkette tasfiye memurları hangi yolla seçilir ve seçilmemişse kimler tasfiyeye memur sayılır?',
  ['Ortakların oybirliğiyle seçilir; seçilmemişse tüm ortaklar veya kanuni temsilcileri tasfiyeye memur sayılır.'],
  ['Ortakların çoğunluğuyla seçilir; seçilmemişse yönetim kurulu tasfiye yapar.', 'Ticaret sicili müdürü atar; ortaklar itiraz edemez.', 'Ortakların oybirliğiyle seçilir; seçilmemişse yönetici ortak tek başına tasfiye yapar.', 'Alacaklılar toplantısı seçer; seçilmemişse mahkeme atar.', 'Yalnızca mahkeme tarafından atanır.'],
  'TTK m. 273 uyarınca tasfiye memurları şirket sözleşmesiyle veya ortakların oybirliğiyle seçilir; seçilmemişse tüm ortaklar veya kanuni temsilcileri tasfiyeye memur sayılır; ortaklardan birinin istemiyle ticaret mahkemesi tasfiye memuru atayabilir.')

t('orta', 'madde', '278 ve 281', [('278', (0,)), ('281', (0, 1))],
  f'{K}, tasfiye memurlarının yetkileri bakımından aşağıdakilerden hangisi doğrudur?',
  ['Tek başına yetkili kılınmamışlarsa birlikte hareket ederler; üçüncü kişilerin beyanlarının tasfiye memurlarından yalnız birine yapılması yeterlidir.'],
  ['Her zaman tek başına hareket ederler.', 'Üçüncü kişilerin beyanları tüm tasfiye memurlarına ayrı ayrı yapılmalıdır.', 'Görevlerini diledikleri üçüncü kişiye devredebilirler.', 'Kanun yollarına başvuruda da birlikte hareket etmek zorundadırlar.', 'Birlikte hareket kuralı yalnızca mahkemece atananlar için geçerlidir.'],
  'TTK m. 278 uyarınca tek başına tasfiyeye yetkili kılınmamış tasfiye memurları birlikte hareket eder; m. 281 uyarınca üçüncü kişiler tarafından yapılacak icap, ihbar, ihtar ve tebliğ gibi beyanların tasfiye memurlarından yalnız birine yapılması yeterlidir.')

t('orta', 'madde', '279', [('279', (0,))],
  f'{K}, bir tasfiye memuru görevini başka bir tasfiye memuruna veya üçüncü kişilere devredebilir mi?',
  ['Devredemez; yalnızca belirli iş ve işlemler için vekil edebilir.'],
  ['Her zaman devredebilir.', 'Devredebilir, ancak bunu tescil ettirmek zorundadır.', 'Yalnızca ortaklardan birine devredebilir.', 'Devredemez ve vekil de atayamaz.', 'Ancak mahkeme izniyle devredebilir.'],
  'TTK m. 279 uyarınca bir tasfiye memuru görevini diğer bir tasfiye memuruna veya üçüncü kişilere devredemez; ancak belirli iş ve işlemlerin yürütülebilmesi için içlerinden birini veya bazılarını ya da üçüncü kişiyi vekil edebilirler.')

t('orta', 'madde', '284', [('284', (0,))],
  f'{K}, tasfiye memurlarının ücreti bakımından aşağıdakilerden hangisi doğrudur?',
  ['Ortaklar arasından seçilenler, sözleşmede veya kararda belirtilmedikçe ücret alamaz; ortak olmayanlar uygun ücret isteyebilir.'],
  ['Ortaklar arasından seçilenler her zaman ücret alır.', 'Ortak olmayanlar ücret kararlaştırılmadıkça ücret isteyemez.', 'Ücreti ticaret sicili müdürü belirler.', 'Ücret, tasfiye sonunda ortaklar arasında eşit bölüştürülür.', 'Tasfiye memurlarına ücret ödenmez.'],
  'TTK m. 284 uyarınca ortaklar arasından seçilen tasfiye memurları sözleşmede veya kararda belirtilmedikçe ücret alamaz; ortak olmayanlar ücret kararlaştırılmasa bile hâlin gereğine göre takdir edilecek uygun bir ücret isteyebilir.')

t('orta', 'madde', '289', [('289', (0,))],
  f'{K}, kollektif şirketin tasfiyesinde son bilançoya ortaklar hangi süre içinde mahkemeye başvurarak itiraz edebilir?',
  ['Bir ay içinde'],
  ['On beş gün içinde', 'Otuz beş gün içinde', 'İki ay içinde', 'Üç ay içinde', 'Altı ay içinde'],
  'TTK m. 289/1 uyarınca tasfiye sonunda düzenlenen son bilanço ortaklara tebliğ edilir; ortaklar bir ay içinde mahkemeye başvurarak itiraz etmezlerse bilanço kesinleşir.')

t('orta', 'madde', '292 ve 293', [('292', (0,)), ('293', (0,))],
  f'{K}, kollektif şirketin tasfiyesinde tasfiye memurlarının yeni işlem yapabilmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Tasfiyenin gereklerinden olmayan yeni işlem yapamazlar; işletme konusu kapsamındaki işlemlere ancak ortakların oybirliğiyle devam edebilirler.'],
  ['Her türlü yeni işlemi serbestçe yapabilirler.', 'İşletme konusu kapsamındaki işlemlere çoğunlukla devam edebilirler.', 'Yeni işlem yapabilmeleri için sicil müdürünün izni gerekir.', 'Yeni işlem yapmaları hâlinde sorumlulukları yoktur.', 'İşletme konusu işlemlerine yalnızca mahkeme izniyle devam edebilirler.'],
  'TTK m. 292 uyarınca tasfiye memurları tasfiyenin gereklerinden olmayan yeni bir işlem yapamaz, aksi hâlde ortaklara karşı müteselsilen sorumlu olurlar; m. 293 uyarınca işletme konusu kapsamındaki işlemlere ancak ortakların oybirliğiyle, oybirliği sağlanamazsa feshe karar vermiş mahkemenin onayıyla devam edebilirler.')

t('orta', 'madde', '294 ve 295', [('294', (0,)), ('295', (0,))],
  f'{K}, kollektif şirketin tasfiyesinde varlıkların satışı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Taşınmazlar, ortaklar oybirliğiyle başka bir şekil belirlemedikçe İcra ve İflas Kanunu uyarınca açık artırmayla satılır; önemli varlıkların toptan satışı oybirliği gerektirir.'],
  ['Taşınmazlar pazarlıkla satılır; toptan satış çoğunluk kararıyla yapılır.', 'Taşınırlar yalnızca açık artırmayla satılabilir.', 'Toptan satış için hiçbir koşul aranmaz.', 'Taşınmazların satışı ancak tasfiye memurunun kararıyla yapılır.', 'Toptan satış ortakların üçte iki çoğunluğuyla yapılır.'],
  'TTK m. 294 uyarınca taşınmazlar, ortaklar oybirliğiyle başka bir satış şekli belirlemedikçe İcra ve İflas Kanunu hükümleri uyarınca açık artırma yoluyla satılabilir; m. 295 uyarınca ortaklar oybirliğiyle karar vermedikçe önemli miktardaki şirket varlıkları toptan satılamaz, oybirliği sağlanamazsa mahkeme toptan satışa karar verebilir.')

t('orta', 'madde', '297 ve 298', [('297', (0,)), ('298', (0,))],
  f'{K}, kollektif şirketin tasfiyesinde varlık borçların tamamına yetmezse tasfiye memurları ne yapar?',
  ['Kalan şirket borçlarının ödenmesi için ortaklara başvururlar.'],
  ['Kalan borçları siler ve tasfiyeyi kapatırlar.', 'Kalan borçları alacaklılara havale ederler.', 'Alacaklıların alacaklarından vazgeçmesini beklerler.', 'Kalan borçları şirketin sermayesinden karşılarlar.', 'Ticaret sicili müdürlüğünden destek isterler.'],
  'TTK m. 298 uyarınca kollektif şirketin varlığı borçlarının tamamına yetmezse kalan şirket borçlarının ödenmesini sağlamak için tasfiye memurları ortaklara başvurur.')

t('orta', 'madde', '299 ve 300', [('299', (0,)), ('300', (0,))],
  f'{K}, kollektif şirketin tasfiyesinde mevcut paranın geçici olarak ortaklar arasında dağıtılması ve son dağıtma bakımından aşağıdakilerden hangisi doğrudur?',
  ['Tasfiye memurları, alacaklıların ve ortakların muhtemel haklarına yetecek tutarı alıkoymak şartıyla geçici dağıtım yapabilir; son dağıtma aksi yoksa para olarak yapılır.'],
  ['Geçici dağıtım hiçbir koşulda yapılamaz; son dağıtma mal olarak yapılır.', 'Geçici dağıtım yapılırken hiçbir tutar alıkonulmaz.', 'Son dağıtma, ortakların seçimine göre mal olarak yapılır.', 'Net varlık ortaklara değil alacaklılara dağıtılır.', 'Geçici dağıtım için mahkeme onayı zorunludur.'],
  'TTK m. 299 uyarınca tasfiye memurları, alacaklıların ve ortakların ileride doğması muhtemel hak ve alacaklarına yetecek tutarı alıkoymak şartıyla mevcut parayı geçici olarak ortaklar arasında dağıtabilir; m. 300 uyarınca sözleşmede aksine hüküm veya ortak kararı yoksa dağıtma para olarak yapılır.')

t('orta', 'madde', '303', [('303', (0,))],
  f'{K}, kollektif şirketin tasfiyesi sona erdiğinde şirketin ticaret unvanının sicilden silinmesi için kim neyi bildirir?',
  ['Tasfiye memurları, durumu ticaret sicili müdürlüğüne bildirir.'],
  ['Ortaklar, durumu mahkemeye bildirir.', 'Yönetim kurulu, ticaret odasına bildirir.', 'Alacaklılar, sicil müdürlüğüne başvurur.', 'Denetçi, durumu Ticaret Bakanlığına bildirir.', 'Noter, sicil müdürlüğüne resen bildirir.'],
  'TTK m. 303 uyarınca tasfiyenin sona ermesi üzerine şirketin ticaret unvanının sicilden silinmesi ve bunun tescil ve ilanı için durum tasfiye memurları tarafından ticaret sicili müdürlüğüne bildirilir.')

# ---- Komandit şirket ----
t('orta', 'madde', '304', [('304', (0, 1, 2))],
  f'{K}, komandit şirketle ilgili aşağıdakilerden hangileri doğrudur?',
  ['Sorumluluğu sınırlı olmayan ortaklara komandite denir.', 'Sorumluluğu sınırlı olan ortaklara komanditer denir.', 'Komandite ortakların gerçek kişi olması gerekir.'],
  ['Sorumluluğu sınırlı olmayan ortaklara komanditer denir.', 'Komanditer ortakların gerçek kişi olması gerekir.', 'Tüzel kişiler yalnızca komandite ortak olabilir.', 'Komandite ortakların sorumluluğu sermaye ile sınırlıdır.', 'Komanditer ortakların sorumluluğu sınırsızdır.', 'Komandite ortak tüzel kişi de olabilir.'],
  'TTK m. 304 uyarınca sorumluluğu sınırlı olmayan ortaklara komandite, sorumluluğu sınırlı olanlara komanditer denir; komandite ortakların gerçek kişi olmaları gerekir, tüzel kişiler ancak komanditer ortak olabilirler.')

t('orta', 'madde', '306', [('306', (1,))],
  f'{K}, bir şirketin komandit olup olmadığı sözleşme hükümlerinden açıkça saptanamıyorsa şirket hangi türden sayılır?',
  ['Kollektif şirket'],
  ['Komandit şirket', 'Adi şirket', 'Limited şirket', 'Anonim şirket', 'Kooperatif'],
  'TTK m. 306/2 uyarınca bir şirketin komandit olduğu açıkça saptanamıyorsa o şirket kollektif sayılır; m. 306/1 uyarınca şirketin türü sözleşme hükümlerine göre belirlenir.')

t('orta', 'madde', '307', [('307', (1,))],
  f'{K}, komanditer ortak aşağıdakilerden hangisini sermaye olarak koyamaz?',
  ['Kişisel emeğini', 'Ticari itibarını'],
  ['Parasını', 'Taşınır malını', 'Taşınmaz malını', 'Fikrî mülkiyet hakkını', 'Kıymetli evrakını', 'Alacağını'],
  'TTK m. 307/2 uyarınca bir komanditer kişisel emeğini ve ticari itibarını sermaye olarak koyamaz.')

t('orta', 'madde', '309', [('309', (1, 2))],
  f'{K}, komandit şirketin yönetimi ve komanditerlerin oy hakkı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Şirket komanditeler tarafından yönetilir; komanditerler olağanüstü iş ve yapısal değişikliklerde oy hakkını haizdir.'],
  ['Şirket komanditerler tarafından yönetilir; komanditeler oy hakkına sahip değildir.', 'Komanditerler şirket işlerini yönetmeye yetkilidir.', 'Komanditerlerin hiçbir hâlde oy hakkı yoktur.', 'Şirket sözleşmesinin değiştirilmesinde yalnız komanditeler oy kullanır.', 'Komanditerler yönetici ortakların işlerine itiraz edebilir.'],
  'TTK m. 309/2 uyarınca şirket komanditeler tarafından yönetilir; komanditerler şirket işlerini görmeye yetkili değildir ve yönetim yetkisi içindeki işlere itiraz edemez, ancak olağanüstü işlemlerde ve sözleşme değişikliği, tür değiştirme, birleşme, bölünme gibi yapısal değişikliklerde oy hakkını haizdir.')

t('orta', 'madde', '310', [('310', (0, 1))],
  f'{K}, komanditerin şirketi denetleme yetkisi ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Her komanditer iş yılı sonunda ve iş saatleri içinde envanter, bilanço ve finansal tabloları inceleyebilir; bunu bir uzmana da yaptırabilir.'],
  ['Komanditer yalnızca ortaklar kurulu toplantısında bilgi alabilir.', 'Komanditerin denetim yetkisi bulunmaz.', 'İnceleme yalnızca mahkeme kararıyla yapılabilir.', 'Komanditer incelemeyi uzmana yaptıramaz.', 'İnceleme, yıl içinde her gün serbestçe yapılabilir.'],
  'TTK m. 310 uyarınca her komanditer, iş yılı sonunda ve iş saatleri içinde şirketin envanterleriyle bilançosunun içeriğini, diğer finansal tablolarını ve bunların doğruluğunu incelemeye yetkilidir; incelemeyi bizzat yapabileceği gibi bir uzmana da yaptırabilir.')

t('zor', 'madde', '311', [('311', (0,))],
  f'{K}, kollektif ortaklardaki rekabet yasağı komanditerler bakımından nasıl uygulanır?',
  ['Rekabet yasağı komanditerlere uygulanmaz; ancak şirketle rekabet eden işletme açan komanditer, defterleri inceleme hakkını kaybeder.'],
  ['Rekabet yasağı komanditerlere aynen uygulanır.', 'Komanditer rekabet ederse şirketten çıkarılır.', 'Rekabet eden komanditer tazminat öder, ancak hakları korunur.', 'Komanditer yalnızca iznin varlığında rekabet edebilir.', 'Rekabet eden komanditerin oy hakkı düşer.'],
  'TTK m. 311 uyarınca kollektif ortaklara uygulanan rekabet yasağı komanditerler hakkında uygulanmaz; ancak komanditer şirketin işletme konusuna giren işlerle uğraşacak bir ticari işletme açar veya böyle bir işletme açan kişiyle ortak olursa şirketin belgelerini ve defterlerini inceleme hakkını kaybeder.')

t('orta', 'madde', '313 ve 314', [('313', (0,)), ('314', (0,))],
  f'{K}, komanditerlerin kâr payı ve faizleri geri verme yükümlülüğü bakımından aşağıdakilerden hangileri doğrudur?',
  ['Usulüne göre tahakkuk ettirilmiş kâr payları sonradan oluşan zararı kapatmak için geri verdirilemez.', 'Kâr gösteren bilançoya göre iyiniyetle alınmış, usulsüz tahakkuk ettirilmiş kâr payları da geri verdirilemez.'],
  ['Komanditerler aldıkları kâr paylarını her hâlde geri vermek zorundadır.', 'Komanditerler kötüniyetle alınan kâr paylarını geri vermek zorunda değildir.', 'Şirket zararı hâlinde faizler komanditerlerden her hâlde geri alınır.', 'Usulsüz tahakkuk eden kâr payları iyiniyetle alınsa da iade edilir.', 'Komanditerler kâr payını yalnızca sermaye payına göre geri verir.', 'Kâr payı iadesi yönetici ortakların kararına bağlıdır.'],
  'TTK m. 313 uyarınca komanditerler önce aldıkları ve usulüne göre tahakkuk ettirilmiş faizi ve kâr paylarını şirketin sonradan meydana gelen zararını kapatmak için geri vermeye zorunlu tutulamaz; m. 314 uyarınca kâr gösteren bilançoya göre iyiniyetle aldıkları usulsüz tahakkuk ettirilmiş kâr paylarını veya faizleri de geri vermeye zorunlu tutulamaz.')

t('orta', 'madde', '315 ve 316', [('315', (0,)), ('316', (0,))],
  f'{K}, komanditer ortak öldüğünde şirket bakımından aşağıdakilerden hangisi doğrudur?',
  ['Ölen komanditerin yerine mirasçıları geçer.'],
  ['Şirket kendiliğinden sona erer.', 'Mirasçılar şirkete ancak oybirliğiyle kabul edilir.', 'Komanditerin payı diğer ortaklara bedelsiz geçer.', 'Mirasçılar komandite ortak olarak şirkete girer.', 'Şirket, mirasçılarla tasfiye edilmek zorundadır.'],
  'TTK m. 316 uyarınca ölen bir komanditerin yerine mirasçıları geçer; m. 328 uyarınca şirket sözleşmesinde aksine hüküm yoksa komanditerin ölümü veya kısıtlanması şirketin sona ermesi sonucunu doğurmaz.')

t('orta', 'madde', '318', [('318', (0, 1))],
  f'{K}, komandit şirketin temsili ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Şirket kural olarak komandite ortaklarca temsil edilir; komanditer ortak sözleşmede aksi yoksa ticari mümessil veya ticari vekil olarak atanabilir.'],
  ['Komanditer ortaklar, ortak sıfatıyla şirketi temsile yetkilidir.', 'Komandit şirketi yalnızca komanditerler temsil eder.', 'Komanditer ortak ticari mümessil olarak atanamaz.', 'Temsil yetkisi yalnızca mahkeme kararıyla verilir.', 'Komandite ortaklar şirketi temsil edemez.'],
  'TTK m. 318 uyarınca komandit şirketler kural olarak komandite ortaklar tarafından temsil edilir; komanditer ortaklar ortak sıfatıyla temsile yetkili olamaz, ancak şirket sözleşmesinde aksi yoksa ticari mümessil, ticari vekil veya seyyar tacir memuru olarak atanabilir.')

t('orta', 'madde', '319 ve 320', [('319', (0,)), ('320', (0,))],
  f'{K}, komanditer ortağın sorumluluğu ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Sorumluluğu koyduğu veya taahhüt ettiği sermayeyi aşamaz; ancak adı şirketin unvanında bulunan komanditer, üçüncü kişilere karşı komandite gibi sorumlu sayılır.'],
  ['Komanditerin sorumluluğu sınırsızdır.', 'Adı unvanda bulunan komanditer sorumluluğunu sınırlı tutar.', 'Komanditer, kişisel malvarlığıyla müteselsilen sorumludur.', 'Komanditer, yalnızca şirketin tasfiyesinde sorumlu olur.', 'Komanditerin sorumluluğu yalnızca ödediği sermaye ile sınırlıdır.'],
  'TTK m. 319 uyarınca komanditerin sorumluluğu koyduğu veya taahhüt ettiği sermaye miktarını aşamaz; m. 320 uyarınca adı şirketin unvanında bulunan komanditer, üçüncü kişilere karşı komandite bir ortak gibi sorumlu sayılır.')

t('zor', 'vaka-yorum', '321', [('321', (0,))],
  '6102 sayılı Türk Ticaret Kanunu kapsamında bir komandit şirketin komanditer ortağı, ticari mümessil veya ticari vekil olarak hareket ettiğini açıkça bildirmeksizin şirket adına bir işlem yapmıştır. İşlem karşısındaki üçüncü kişi iyiniyetlidir.\n**Buna göre komanditer ortağın bu işlem nedeniyle sorumluluğu aşağıdakilerden hangisidir?**',
  ['İyiniyetli üçüncü kişilere karşı komandite ortak gibi sorumlu olur.'],
  ['Sorumluluğu taahhüt ettiği sermaye ile sınırlı kalır.', 'Hiçbir sorumluluğu doğmaz.', 'Yalnızca şirketin sorumluluğu doğar.', 'Şirketle birlikte kusur oranında sorumlu olur.', 'İşlem geçersiz sayılır.'],
  'TTK m. 321/1 uyarınca ticari mümessil, ticari vekil veya seyyar tacir memuru olarak hareket ettiğini açıkça bildirmeksizin şirket adına işlemlerde bulunan komanditer ortak, bu işlemler nedeniyle iyiniyetli üçüncü kişilere karşı komandite ortak gibi sorumlu olur.')

t('orta', 'madde', '322', [('322', (0,))],
  f'{K}, komanditerin şirket alacaklılarına karşı sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Koymayı taahhüt ettiği sermaye borcunun henüz ödemediği tutarına kadar sorumludur; alacaklılar komanditere ancak şirket sona ermişse veya şirkete karşı takip semeresiz kalmışsa başvurabilir.'],
  ['Komanditer, her zaman doğrudan şirket alacaklılarına karşı sorumludur.', 'Komanditer, taahhüdünü ifa etmişse de sınırsız sorumludur.', 'Alacaklılar, şirket faaliyetteyken komanditere başvurabilir.', 'Komanditer, ödenen tutar kadar yeniden sermaye borcu altına girer.', 'Sorumluluk yalnızca iflas hâlinde doğar.'],
  'TTK m. 322/1 uyarınca komanditer, koymayı taahhüt ettiği sermaye borcunun henüz ödemediği tutarına kadar şirket alacaklılarına karşı sorumludur; alacaklılar şirket sona ermiş olmadıkça veya şirket aleyhine yapılan icra takibi semeresiz kalmadıkça komanditere başvuramaz.')

t('orta', 'madde', '323', [('323', (0,))],
  f'{K}, komanditerin sermayesini geri alması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sermayesini doğrudan veya dolaylı olarak geri alamaz; sermayesi azalmışsa noksan tamamlanıncaya kadar faiz veya kâr payı da isteyemez.'],
  ['Sermayesini istediği zaman geri alabilir.', 'Sermayesinin yarısını geri alabilir.', 'Sermayesi azalmışsa da kâr payı isteyebilir.', 'Sermayeyi geri aldığında şirket alacaklılarına karşı sorumluluğu sona erer.', 'Sermayeyi ancak şirketin onayıyla geri alabilir.'],
  'TTK m. 323 uyarınca komanditer sermayesini gerek doğrudan gerek faiz veya kâr payına sayılmak üzere dolayısıyla tamamen veya kısmen geri alamaz; sermayesi azalmışsa noksan tamamlanıncaya kadar faiz veya kâr payı da isteyemez, aksi hâlde aldığı para kadar şirket alacaklılarına karşı sorumlu olur.')

t('orta', 'madde', '324 ve 325', [('324', (0,)), ('325', (0,))],
  f'{K}, komandit şirketin iflası hâlinde alacaklıların komandite ortaklara başvurusu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Şirketin varlığı alacaklılara yetmezse kalan alacaklar için komanditelerin kişisel mallarına başvurulabilir.'],
  ['Komanditelerin kişisel mallarına başvurulamaz.', 'Komanditelerin sorumluluğu şirket sermayesiyle sınırlıdır.', 'Alacaklılar yalnızca komanditerlerin kişisel mallarına başvurabilir.', 'Kişisel mallara başvuru ancak mahkeme izniyle mümkündür.', 'Komanditelerin kişisel alacaklıları şirket mallarına öncelikle başvurur.'],
  'TTK m. 325/1 uyarınca şirketin varlığı şirket alacaklılarına yetmeyecek olursa bu alacaklılar geri kalan alacaklarından dolayı komanditelerin kişisel mallarına başvurabilirler; m. 324 uyarınca ortakların kişisel alacaklıları, şirket alacaklıları alacaklarını almadıkça şirket mallarına başvuramaz.')

t('orta', 'madde', '328', [('328', (0,))],
  f'{K}, kollektif şirketlerin sona ermesine ve tasfiyesine ilişkin hükümler komandit şirketlerde de uygulanır. Şirket sözleşmesinde aksine hüküm yoksa komanditerin ölümü veya kısıtlanması şirket bakımından hangi sonucu doğurur?',
  ['Şirketin sona ermesi sonucunu doğurmaz.'],
  ['Şirket kendiliğinden sona erer.', 'Şirket, ancak mahkeme kararıyla devam eder.', 'Şirket kollektif şirkete dönüşür.', 'Komandite ortaklar şirketten çıkarılır.', 'Şirket tasfiye hâline girer.'],
  'TTK m. 328 uyarınca kollektif şirketlerin sona ermesine, tasfiyesine ve ortakların çıkma ve çıkarılmasına ilişkin 243 ilâ 303 üncü madde hükümleri komandit şirketlerde de uygulanır; ancak şirket sözleşmesinde aksine hüküm bulunmadıkça komanditerin ölümü veya kısıtlanması şirketin sona ermesi sonucunu doğurmaz.')

# ---- Anonim şirket ----
t('orta', 'madde', '331', [('331', (0,))],
  f'{K}, anonim şirketler hangi amaç ve konular için kurulabilir?',
  ['Kanunen yasaklanmamış her türlü ekonomik amaç ve konu için'],
  ['Yalnızca ticari faaliyet gösteren işletmeler için', 'Ticaret Bakanlığının belirlediği sınırlı sayıdaki konular için', 'Yalnızca sermaye piyasası faaliyetleri için', 'Kâr dağıtma amacı taşıyan her türlü hizmet için', 'Esas sözleşmede sayılan beş konuyla sınırlı olarak'],
  'TTK m. 331 uyarınca anonim şirketler kanunen yasaklanmamış her türlü ekonomik amaç ve konular için kurulabilir.')

t('orta', 'madde', '338', [('338', (0, 1))],
  f'{K}, anonim şirkette pay sahibi sayısı bire düştüğünde bildirim ve tescil süreleri aşağıdakilerden hangisidir?',
  ['İşlem tarihinden itibaren yedi gün içinde yönetim kuruluna bildirim; bildirimden itibaren yedi gün içinde tescil ve ilan'],
  ['İşlem tarihinden itibaren on beş gün içinde bildirim; bildirimden itibaren otuz gün içinde tescil ve ilan', 'İşlem tarihinden itibaren üç gün içinde bildirim; bildirimden itibaren üç gün içinde tescil ve ilan', 'İşlem tarihinden itibaren otuz gün içinde bildirim; bildirimden itibaren on beş gün içinde tescil ve ilan', 'İşlem tarihinden itibaren bir ay içinde bildirim; bildirimden itibaren iki ay içinde tescil ve ilan', 'İşlem tarihinden itibaren yedi gün içinde bildirim; bildirimden itibaren bir ay içinde tescil ve ilan'],
  'TTK m. 338/2 uyarınca pay sahibi sayısı bire düşerse durum, sonucu doğuran işlem tarihinden itibaren yedi gün içinde yönetim kuruluna yazılı olarak bildirilir; yönetim kurulu bildirimi aldığı tarihten itibaren yedi gün içinde şirketin tek pay sahipli olduğunu tescil ve ilan ettirir.')

t('orta', 'madde', '338', [('338', (2,))],
  f'{K}, anonim şirketin tek pay sahibi olacak şekilde kendi payını iktisap etmesi ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Şirket, tek pay sahibi olacak şekilde kendi payını iktisap edemez ve ettiremez.'],
  ['Şirket genel kurul kararıyla bu iktisabı yapabilir.', 'Şirket bu iktisabı yalnızca bedelsiz yapabilir.', 'İktisap, yönetim kurulu kararıyla yapılabilir.', 'İktisap ancak mahkeme izniyle yapılabilir.', 'İktisap edilen paylar oy hakkı vermek şartıyla geçerli olur.'],
  'TTK m. 338/3 uyarınca şirket, tek pay sahibi olacak şekilde kendi payını iktisap edemez; ettiremez.')

t('orta', 'madde', '343', [('343', (0,))],
  f'{K}, anonim şirketin kuruluşunda konulan ayni sermayeye değer biçmek üzere bilirkişileri kim atar?',
  ['Şirket merkezinin bulunacağı yerdeki asliye ticaret mahkemesi'],
  ['Şirket merkezinin bulunacağı yerdeki sulh hukuk mahkemesi', 'Ticaret sicili müdürlüğü', 'Kurucular kurulu', 'Ticaret ve sanayi odası', 'Şirketin ilk genel kurulu'],
  'TTK m. 343/1 uyarınca konulan ayni sermaye ile kuruluş sırasında devralınacak işletmelere ve ayınlara, şirket merkezinin bulunacağı yerdeki asliye ticaret mahkemesince atanan bilirkişilerce değer biçilir.')

t('orta', 'vaka-yorum', '355', [('355', (1,))],
  'Bir anonim şirket henüz tescil edilmeden, kurucuların biri şirket adına bir kiralama sözleşmesi yapmıştır. Bu işlemin ileride kurulacak şirket adına yapıldığı açıkça bildirilmiştir ve şirket tescilinden sonra üç aylık süre içinde işlemi kabul etmiştir.\n**Buna göre bu işlemden doğan sorumluluk aşağıdakilerden hangisidir?**',
  ['Yalnız şirket sorumlu olur.'],
  ['İşlemi yapan kurucu şahsen ve müteselsilen sorumlu olur.', 'Şirket ve işlemi yapan kurucu eşit oranda sorumlu olur.', 'Tüm pay sahipleri müteselsilen sorumlu olur.', 'İşlem geçersiz sayıldığından kimse sorumlu olmaz.', 'Yönetim kurulu üyeleri kişisel olarak sorumlu olur.'],
  'TTK m. 355/2 uyarınca tescilden önce şirket adına işlem yapanlar şahsen ve müteselsilen sorumludur; ancak işlemin ileride kurulacak şirket adına yapıldığı açıkça bildirilmiş ve şirketin tescilinden sonra üç aylık süre içinde şirket tarafından kabul olunmuşsa yalnız şirket sorumlu olur.')

t('zor', 'madde', '356', [('356', (0,))],
  f'{K}, anonim şirketin tescilinden itibaren iki yıl içinde sermayenin onda birini aşan bedelle bir işletme veya aynın devralınmasına ilişkin sözleşmenin geçerli olması için ne gerekir?',
  ['Genel kurulca onaylanması ve ticaret siciline tescil edilmesi'],
  ['Yönetim kurulunca onaylanması', 'Denetçi tarafından incelenmesi', 'Noter huzurunda yapılması', 'Ticaret odasına bildirilmesi', 'Pay sahiplerinin oybirliğiyle onaylaması'],
  'TTK m. 356/1 uyarınca şirketin tescilinden itibaren iki yıl içinde bir işletme veya aynın sermayenin onda birini aşan bir bedel karşılığında devralınmasına veya kiralanmasına ilişkin sözleşmeler, genel kurulca onaylanıp ticaret siciline tescil edilmedikçe geçerli olmaz.')

t('orta', 'madde', '357', [('357', (0,))],
  f'{K}, anonim şirkette pay sahiplerine uygulanması gereken temel ilke aşağıdakilerden hangisidir?',
  ['Pay sahipleri eşit şartlarda eşit işleme tabi tutulur.'],
  ['Pay sahipleri sermaye payı oranında farklı işleme tabi tutulur.', 'Yönetim kurulu üyesi pay sahipleri öncelikle işlem görür.', 'Kurucu pay sahipleri üstün haklara sahip olur.', 'Pay sahipleri esas sözleşmeyle ayrıcalıklı sınıflara ayrılır.', 'Çoğunluk pay sahibi, tüm pay sahiplerini bağlayan işlemler yapar.'],
  'TTK m. 357 uyarınca pay sahipleri eşit şartlarda eşit işleme tabi tutulur.')

t('zor', 'madde', '358', [('358', (0,))],
  f'{K}, pay sahibinin anonim şirkete borçlanması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Vadesi gelmiş sermaye taahhüdü borcunu ifa etmedikçe ve kâr geçmiş yıl zararlarını karşılayacak düzeyde olmadıkça şirkete borçlanamaz.'],
  ['Pay sahibi her zaman şirketten ödünç alabilir.', 'Yalnızca yönetim kurulu üyesi olan pay sahipleri şirkete borçlanabilir.', 'Şirkete borçlanma genel kurul kararıyla her zaman yapılabilir.', 'Pay sahibi, ödenmiş sermayenin yarısına kadar borçlanabilir.', 'Şirkete borçlanma tamamen yasaktır.'],
  'TTK m. 358 uyarınca pay sahipleri, sermaye taahhüdünden doğan vadesi gelmiş borçlarını ifa etmedikçe ve şirketin serbest yedek akçelerle birlikte kârı geçmiş yıl zararlarını karşılayacak düzeyde olmadıkça şirkete borçlanamaz.')

t('orta', 'madde', '366', [('366', (0,))],
  f'{K}, anonim şirketin yönetim kurulu görev dağılımı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yönetim kurulu üyeleri arasından bir başkan ve en az bir başkan vekili seçer.'],
  ['Başkan yalnızca genel kurul tarafından seçilir.', 'Başkan vekili seçilmesi yasaktır.', 'Yönetim kurulu başkanı pay sahibi dışından atanır.', 'Başkan vekili ticaret sicili müdürlüğünce atanır.', 'Başkan, yönetim kurulu dışından da seçilebilir.'],
  'TTK m. 366/1 uyarınca yönetim kurulu, üyeleri arasından bir başkan ve bulunmadığı zamanlarda ona vekâlet etmek üzere en az bir başkan vekili seçer; esas sözleşmede başkan ve başkan vekilinin genel kurul tarafından seçilmesi öngörülebilir.')

t('orta', 'madde', '368', [('368', (0,)), ('372', (0, 1))],
  f'{K}, anonim şirkette imza yetkisini haiz kişiler ve ticari temsil bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yönetim kurulu ticari mümessil ve ticari vekil atayabilir; imza yetkilileri şirketin unvanı altında imza atar.'],
  ['Ticari mümessil yalnızca genel kurul tarafından atanabilir.', 'İmza yetkilileri kendi adlarıyla imza atar.', 'Yönetim kurulu ticari vekil atayamaz.', 'Şirket belgelerinde merkez ve sicil numarası gösterilmez.', 'İmza yetkisi ticaret siciline tescil edilmeden kullanılamaz.'],
  'TTK m. 368 uyarınca yönetim kurulu ticari mümessil ve ticari vekiller atayabilir; m. 372 uyarınca şirket adına imza yetkisini haiz kişiler şirketin unvanı altında imza atar ve şirket tarafından düzenlenen belgelerde merkez, sicile kayıtlı olunan yer ve sicil numarası gösterilir.')

t('orta', 'madde', '388', [('388', (0, 1, 2))],
  f'{K}, anonim şirketin kendi paylarını taahhüt etmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Şirket kendi paylarını taahhüt edemez; üçüncü kişinin kendi adına ama şirket hesabına taahhüdü de şirketin taahhüdü sayılır.'],
  ['Şirket kendi paylarını genel kurul kararıyla taahhüt edebilir.', 'Üçüncü kişinin şirket hesabına yaptığı taahhüt geçerlidir.', 'Taahhüt hâlinde şirket payları bedelsiz iktisap eder.', 'Kanuna aykırı taahhütte kurucular sorumlu tutulmaz.', 'Taahhüt yasağı yalnızca halka açık şirketler için geçerlidir.'],
  'TTK m. 388/1-2 uyarınca şirket kendi paylarını taahhüt edemez ve üçüncü kişinin veya yavru şirketin kendi adına fakat şirket hesabına şirketin payını taahhüt etmesi, şirketin kendi payını taahhüt etmesi sayılır; kanuna aykırılıkta kuruluşta kurucular, sermaye artırımlarında yönetim kurulu üyeleri payları taahhüt etmiş sayılır.')

t('orta', 'madde', '391', [('391', (0,))],
  f'{K}, anonim şirkette yönetim kurulu kararlarının batıl olduğunun tespiti istenebilir. Aşağıdakilerden hangisi batıl karar sebebidir?',
  ['Eşit işlem ilkesine aykırı olan karar', 'Pay sahiplerinin vazgeçilmez haklarını ihlal eden karar', 'Diğer organların devredilemez yetkilerinin devrine ilişkin karar'],
  ['Toplantı gündemine sunulmuş bir konuda oy çokluğuyla alınan karar', 'Şirket merkezine ilişkin kira sözleşmesinin yenilenmesi kararı', 'Yönetim kurulu başkanının seçilmesine ilişkin karar', 'Yıllık faaliyet raporunun onaylanması kararı', 'Komite kurulmasına ilişkin karar', 'Ticari vekil atanmasına ilişkin karar'],
  'TTK m. 391/1 uyarınca eşit işlem ilkesine aykırı kararlar, anonim şirketin temel yapısına uymayan veya sermayenin korunması ilkesini gözetmeyen kararlar, pay sahiplerinin vazgeçilmez haklarını ihlal eden kararlar ve diğer organların devredilemez yetkilerinin devrine ilişkin kararlar batıldır.')

t('orta', 'madde', '395', [('395', (0,))],
  f'{K}, yönetim kurulu üyesi genel kuruldan izin almadan şirketle kendisi veya başkası adına işlem yaparsa sonuç aşağıdakilerden hangisidir?',
  ['Şirket işlemin batıl olduğunu ileri sürebilir; diğer taraf bunu ileri süremez.'],
  ['İşlem kendiliğinden geçerli olur.', 'İşlemin batıl olduğunu hem şirket hem diğer taraf ileri sürebilir.', 'İşlem yönetim kurulunun onayıyla geçerli olur.', 'Yalnızca üye hakkında idari para cezası uygulanır.', 'İşlemi ticaret sicili müdürü iptal eder.'],
  'TTK m. 395/1 uyarınca yönetim kurulu üyesi, genel kuruldan izin almadan şirketle kendisi veya başkası adına herhangi bir işlem yapamaz; aksi hâlde şirket yapılan işlemin batıl olduğunu ileri sürebilir, diğer taraf böyle bir iddiada bulunamaz.')

t('zor', 'madde', '412', [('412', (0,))],
  f'{K}, pay sahiplerinin genel kurulun toplantıya çağrılması veya gündeme madde konulması istemi yönetim kurulunca reddedilirse veya isteme kaç iş günü içinde olumlu cevap verilmezse mahkemeye başvurulabilir?',
  ['Yedi iş günü'],
  ['Üç iş günü', 'On iş günü', 'On beş iş günü', 'Otuz iş günü', 'Bir hafta takvim günü'],
  'TTK m. 412/1 uyarınca pay sahiplerinin çağrı veya gündeme madde konulmasına ilişkin istemleri yönetim kurulu tarafından reddedildiği veya isteme yedi iş günü içinde olumlu cevap verilmediği takdirde, pay sahiplerinin başvurusu üzerine asliye ticaret mahkemesi genel kurulun toplantıya çağrılmasına karar verebilir.')

t('orta', 'madde', '413', [('413', (1,))],
  f'{K}, anonim şirket genel kurulunda gündemde bulunmayan konuların müzakeresi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Gündemde bulunmayan konular, kanuni istisnalar saklı kalmak üzere müzakere edilemez ve karara bağlanamaz.'],
  ['Gündemde bulunmayan konular oy çokluğuyla müzakere edilebilir.', 'Gündem dışı konular yalnızca başkanın izniyle görüşülür.', 'Gündem dışı konular, toplantı sonunda serbestçe karara bağlanır.', 'Gündemi yalnızca genel kurul toplantı başkanı belirler.', 'Gündem dışı konular için tutanağa şerh düşülmesi yeterlidir.'],
  'TTK m. 413/2 uyarınca gündemde bulunmayan konular genel kurulda müzakere edilemez ve karara bağlanamaz; kanuni istisnalar saklıdır.')

t('zor', 'madde', '420', [('420', (0,))],
  f'{K}, finansal tabloların müzakeresi ve buna bağlı konuların genel kurul toplantısında bir ay sonraya bırakılmasını hangi pay sahipleri isteyebilir?',
  ['Sermayenin onda birine, halka açık şirketlerde yirmide birine sahip pay sahipleri'],
  ['Sermayenin yarısına sahip pay sahipleri', 'Sermayenin beşte birine, halka açık şirketlerde onda birine sahip pay sahipleri', 'Sermayenin yüzde birine sahip pay sahipleri', 'Sermayenin üçte birine sahip pay sahipleri', 'Sermayenin onda birine, halka açık şirketlerde yüzde birine sahip pay sahipleri'],
  'TTK m. 420/1 uyarınca finansal tabloların müzakeresi ve buna bağlı konular, sermayenin onda birine, halka açık şirketlerde yirmide birine sahip pay sahiplerinin istemi üzerine genel kurulun karar almasına gerek olmaksızın toplantı başkanının kararıyla bir ay sonraya bırakılır.')

t('orta', 'madde', '424', [('424', (0,))],
  f'{K}, anonim şirkette bilançonun onaylanmasına ilişkin genel kurul kararının, kararda aksine açıklık yoksa sonucu aşağıdakilerden hangisidir?',
  ['Yönetim kurulu üyelerinin, yöneticilerin ve denetçilerin ibrası sonucunu doğurur.'],
  ['Yalnızca yönetim kurulu üyelerinin ibrası sonucunu doğurur.', 'Hiçbir ibra sonucu doğurmaz.', 'Yalnızca denetçilerin ibrası sonucunu doğurur.', 'Bilinçli gizlenen hususlar bakımından da ibra sonucu doğurur.', 'İbra için ayrıca ikinci bir kararın alınması gerekir.'],
  'TTK m. 424/1 uyarınca bilançonun onaylanmasına ilişkin genel kurul kararı, kararda aksine açıklık bulunmadığı takdirde yönetim kurulu üyelerinin, yöneticilerin ve denetçilerin ibrası sonucunu doğurur; bilinçli olarak belirtilmeyen veya gizlenen hususlarda onama ibra etkisini doğurmaz.')

t('orta', 'madde', '425', [('425', (0,))],
  f'{K}, anonim şirket pay sahibinin genel kurulda temsilci bulundurması bakımından aşağıdakilerden hangisi doğrudur?',
  ['Pay sahibi, pay sahibi olan veya olmayan bir kişiyi temsilci olarak yollayabilir; temsilcinin pay sahibi olmasını öngören esas sözleşme hükmü geçersizdir.'],
  ['Temsilcinin pay sahibi olması zorunludur.', 'Temsilci olarak yalnızca avukat atanabilir.', 'Temsilci, yönetim kurulu üyesi olamaz.', 'Pay sahibi genel kurula yalnızca bizzat katılabilir.', 'Temsilciyi genel kurul belirler.'],
  'TTK m. 425/1 uyarınca pay sahibi, genel kurula kendisi katılabileceği gibi pay sahibi olan veya olmayan bir kişiyi de temsilcisi olarak yollayabilir; temsilcinin pay sahibi olmasını öngören esas sözleşme hükmü geçersizdir.')

t('orta', 'madde', '434', [('434', (0, 1))],
  f'{K}, anonim şirket genel kurulunda pay sahiplerinin oy hakkı nasıl kullanılır?',
  ['Paylarının toplam itibari değeriyle orantılı olarak; her pay sahibi en az bir oy hakkına sahiptir.'],
  ['Her pay sahibi sermaye payına bakılmaksızın bir oy kullanır.', 'Oy hakkı yalnızca nama yazılı paylar için doğar.', 'Birden fazla paya sahip olanlara tanınacak oy sayısı sınırlanamaz.', 'Oy hakkı, yönetim kurulunun belirlediği oranda kullanılır.', 'Azınlık pay sahiplerinin oy hakkı bulunmaz.'],
  'TTK m. 434 uyarınca pay sahipleri oy haklarını genel kurulda paylarının toplam itibari değeriyle orantılı olarak kullanır; her pay sahibi sadece bir paya sahip olsa da en az bir oy hakkını haizdir ve birden fazla paya sahip olanlara tanınacak oy sayısı esas sözleşmeyle sınırlandırılabilir.')

t('zor', 'madde', '438', [('438', (0,1))],
  f'{K}, genel kurulun özel denetçi atanması isteğini onaylaması hâlinde şirket veya her bir pay sahibi, özel denetçi atanmasını kaç gün içinde mahkemeden isteyebilir?',
  ['Otuz gün içinde'],
  ['On gün içinde', 'On beş gün içinde', 'Kırk beş gün içinde', 'Altmış gün içinde', 'Üç ay içinde'],
  'TTK m. 438/2 uyarınca genel kurul özel denetim istemini onaylarsa, şirket veya her bir pay sahibi otuz gün içinde şirket merkezinin bulunduğu yerdeki asliye ticaret mahkemesinden bir özel denetçi atanmasını isteyebilir.')

t('orta', 'madde', '446', [('446', (0,))],
  f'{K}, anonim şirkette genel kurul kararlarının iptali davasını aşağıdakilerden hangileri açabilir?',
  ['Toplantıda hazır bulunup karara olumsuz oy veren ve muhalefetini tutanağa geçirten pay sahibi', 'Yönetim kurulu', 'Kararların yerine getirilmesi kişisel sorumluluğuna sebep olacaksa yönetim kurulu üyelerinden her biri'],
  ['Şirketin alacaklıları', 'Şirketin çalışanları', 'Ticaret sicili müdürü', 'Karara olumlu oy veren pay sahibi', 'Şirketin denetçisi', 'Şirketle ticari ilişkisi bulunan her gerçek kişi'],
  'TTK m. 446/1 uyarınca toplantıda hazır bulunup karara olumsuz oy veren ve muhalefetini tutanağa geçirten pay sahipleri, usul aykırılıklarını ileri süren pay sahipleri, yönetim kurulu ve kararların yerine getirilmesi kişisel sorumluluğuna sebep olacaksa yönetim kurulu üyelerinden her biri iptal davası açabilir.')

t('zor', 'madde', '473 ve 475', [('475', (0,))],
  f'{K}, anonim şirketin sermaye azaltımında alacaklılara verilen süre ve ödemeler yapılmadan sermaye azaltılırsa alacaklılar, azaltma işleminin tescilinin ilanından itibaren ne kadar süre içinde iptal davası açabilir?',
  ['İki yıl içinde'],
  ['Altı ay içinde', 'Bir yıl içinde', 'Üç yıl içinde', 'Beş yıl içinde', 'Otuz gün içinde'],
  'TTK m. 475/1 uyarınca sermaye, ancak alacaklılara verilen sürenin sona ermesinden ve beyan edilen alacakların ödenmesinden veya teminat altına alınmasından sonra azaltılabilir; aksi hâlde alacaklılar sermayenin azaltılması işleminin tescilinin ilan edilmesinden itibaren iki yıl içinde iptal davası açabilir.')

t('zor', 'madde', '479', [('479', (0,1))],
  f'{K}, anonim şirkette oyda imtiyazlı payların oy hakkı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bir paya en çok on beş oy hakkı tanınabilir; kurumlaşmanın gerektirdiği veya haklı sebep ispatlanan durumlarda mahkeme sınırlamadan istisna edebilir.'],
  ['Bir paya en çok beş oy hakkı tanınabilir.', 'Bir paya en çok yirmi oy hakkı tanınabilir; istisna yoktur.', 'Oyda imtiyaz, farklı itibari değerli paylara tanınabilir ve sınır yoktur.', 'Oyda imtiyaz yalnızca halka açık şirketlerde tanınabilir.', 'Bir paya en çok on oy hakkı tanınabilir; mahkeme istisna tanıyamaz.'],
  'TTK m. 479 uyarınca oyda imtiyaz eşit itibari değerdeki paylara farklı sayıda oy hakkı verilerek tanınabilir; bir paya en çok onbeş oy hakkı tanınabilir, bu sınırlama kurumlaşmanın gerektirdiği veya haklı bir sebebin ispatlandığı durumlarda mahkeme kararıyla uygulanmayabilir.')

t('orta', 'madde', '482', [('482', (0,))],
  f'{K}, anonim şirkette sermaye koyma borcunu süresi içinde yerine getirmeyen pay sahibi bakımından aşağıdakilerden hangisi doğrudur?',
  ['İhtara gerek olmaksızın temerrüt faizi öder; yönetim kurulu onu paydan doğan haklardan yoksun bırakabilir.'],
  ['Temerrüt faizi ancak ihtardan sonra işler.', 'Pay sahibi, payını kendiliğinden kaybeder.', 'Yönetim kurulu, pay sahibi hakkında hiçbir işlem yapamaz.', 'Sözleşme cezası esas sözleşmede öngörülemez.', 'Şirketin tazminat hakları ortadan kalkar.'],
  'TTK m. 482 uyarınca sermaye koyma borcunu süresi içinde yerine getirmeyen pay sahibi ihtara gerek olmaksızın temerrüt faizi öder; yönetim kurulu mütemerrit pay sahibini iştirak taahhüdünden ve yaptığı kısmi ödemelerden doğan haklarından yoksun bırakmaya ve payı satıp yerine başkasını almaya yetkilidir.')

t('zor', 'madde', '483', [('483', (0,))],
  f'{K}, anonim şirketin mütemerrit pay sahibini haklarından yoksun bırakabilmesi için yapılacak ihtarda pay sahibine ne kadar süre verilir?',
  ['Bir ay'],
  ['On beş gün', 'Kırk beş gün', 'İki ay', 'Üç ay', 'Altı ay'],
  'TTK m. 483/1 uyarınca ihtarda, mütemerrit pay sahibinin temerrüde konu olan tutarı bir ay içinde ödemesi, aksi hâlde ilgili paylara ilişkin haklarından yoksun bırakılacağı ve sözleşme cezasının isteneceği belirtilir.')

t('orta', 'madde', '484', [('484', (0, 1))],
  f'{K}, bedelleri tamamen ödenmemiş paylar için hangi pay senedi çıkarılamaz?',
  ['Hamiline yazılı pay senedi'],
  ['Nama yazılı pay senedi', 'İlmühaber', 'Oyda imtiyazlı pay senedi', 'Kâr payında imtiyazlı pay senedi', 'Kurucu intifa senedi'],
  'TTK m. 484/2 uyarınca bedelleri tamamen ödenmemiş olan paylar için hamiline yazılı pay senetleri çıkarılamaz; bu hükme aykırı olarak çıkarılanlar geçersizdir.')

t('zor', 'madde', '494 ve 498', [('494', (2,)), ('498', (0,))],
  f'{K}, borsaya kote edilmiş nama yazılı payları iktisap eden kimsenin pay sahibi olarak tanınması istemini şirket yirmi gün içinde reddetmezse sonuç aşağıdakilerden hangisidir?',
  ['Devralan, pay sahibi olarak tanınmış sayılır.'],
  ['Talep reddedilmiş sayılır.', 'Devralan, yönetim kurulu onayına kadar tanınmaz.', 'Süre yeniden başlar.', 'Devralan, yalnızca kâr payı hakkını kazanır.', 'Devir geçersiz sayılır.'],
  'TTK m. 498 uyarınca şirket, devralanın pay sahibi olarak tanınması istemini istemi aldığı tarihten itibaren yirmi gün içinde reddetmezse devralan pay sahibi olarak tanınmış sayılır.')

t('zor', 'madde', '494', [('494', (0, 1, 2))],
  f'{K}, nama yazılı payın devri için şirketin onayı gerekiyorsa ve şirket onay istemini kanunda öngörülen sürede reddetmemişse sonuç nedir? Şirketin red süresi ve onay verilmediği sürece payların mülkiyeti bakımından aşağıdakilerden hangisi doğrudur?',
  ['Onay verilmediği sürece paylar ve bağlı haklar devredende kalır; şirket istemi aldığı tarihten itibaren en geç üç ay içinde reddetmezse onay vermiş sayılır.'],
  ['Onay verilmese de paylar devralana geçer; red süresi on beş gündür.', 'Onay verilmediği sürece paylar şirkete geçer; red süresi bir aydır.', 'Onay verilmediği sürece paylar mahkemeye teslim edilir; red süresi altı aydır.', 'Onay verilmese de devralan oy hakkını kullanır; red süresi yoktur.', 'Onay verilmediği sürece paylar yönetim kuruluna bırakılır; red süresi iki aydır.'],
  'TTK m. 494 uyarınca devir için gerekli olan onay verilmediği sürece payların mülkiyeti ve paylara bağlı tüm haklar devredende kalır; şirket onaylamaya ilişkin istemi aldığı tarihten itibaren en geç üç ay içinde reddetmemişse onay vermiş sayılır.')

t('zor', 'madde', '505', [('505', (0,))],
  f'{K}, genel kurul bir menkul kıymetin çıkarılmasını ve hükümleriyle şartlarını saptama yetkisini yönetim kuruluna en çok ne kadar süre için bırakabilir?',
  ['On beş ay'],
  ['Altı ay', 'Bir yıl', 'On sekiz ay', 'İki yıl', 'Beş yıl'],
  'TTK m. 505/1 uyarınca aksi kanunda öngörülmemişse genel kurul, herhangi bir menkul kıymetin çıkarılmasını ve hükümleriyle şartlarını saptama yetkisini en çok onbeş ay için yönetim kuruluna bırakabilir.')

t('orta', 'madde', '509', [('509', (0, 1))],
  f'{K}, anonim şirkette kâr payı ve sermaye için faiz ödenmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Sermaye için faiz ödenemez; kâr payı ancak net dönem kârından ve serbest yedek akçelerden dağıtılabilir.'],
  ['Sermaye için sabit faiz ödenebilir; kâr payı ödenmiş sermayeden dağıtılabilir.', 'Sermaye için faiz yalnızca halka açık şirketlerde ödenemez.', 'Kâr payı kanuni yedek akçeden de dağıtılabilir.', 'Faiz ödemesi, genel kurul kararıyla her zaman mümkündür.', 'Kâr payı yalnızca serbest yedek akçelerden dağıtılabilir.'],
  'TTK m. 509 uyarınca sermaye için faiz ödenemez; kâr payı ancak net dönem kârından ve serbest yedek akçelerden dağıtılabilir.')

t('orta', 'madde', '511', [('511', (0,))],
  f'{K}, yönetim kurulu üyelerine kazanç payı verilebilmesi için pay sahiplerine ödenmiş sermayenin en az yüzde kaçı oranında kâr payı dağıtılmış olmalıdır?',
  ['Yüzde beş'],
  ['Yüzde iki', 'Yüzde on', 'Yüzde yirmi', 'Yüzde otuz', 'Yüzde elli'],
  'TTK m. 511 uyarınca yönetim kurulu üyelerine kazanç payları, sadece net kârdan ve ancak kanuni yedek akçe için belirli ayrım yapıldıktan ve pay sahiplerine ödenmiş sermayenin yüzde beşi oranında veya esas sözleşmede öngörülen daha yüksek bir oranda kâr payı dağıtıldıktan sonra verilebilir.')

t('zor', 'madde', '512', [('512', (0, 1))],
  f'{K}, haksız yere ve kötüniyetle kâr payı alan pay sahiplerinin aldıklarını geri verme yükümlülüğü hakkında geri alma hakkı, paranın alındığı tarihten itibaren kaç yıl geçmekle zamanaşımına uğrar?',
  ['Beş yıl'],
  ['Bir yıl', 'İki yıl', 'Üç yıl', 'On yıl', 'Altı ay'],
  'TTK m. 512 uyarınca haksız yere ve kötüniyetle kâr payı veya hazırlık dönemi faizi alan pay sahipleri bunları geri vermekle yükümlüdür; geri alma hakkı paranın alındığı tarihten itibaren beş yıl geçmekle zamanaşımına uğrar.')

t('zor', 'madde', '519', [('519', (0, 2))],
  f'{K}, anonim şirkette genel kanuni yedek akçe ayrımı ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Yıllık kârın yüzde beşi, ödenmiş sermayenin yüzde yirmisine ulaşıncaya kadar genel kanuni yedek akçeye ayrılır.'],
  ['Yıllık kârın yüzde onu, ödenmiş sermayenin yarısına ulaşıncaya kadar ayrılır.', 'Yıllık kârın yüzde beşi, ödenmiş sermayenin yüzde onuna ulaşıncaya kadar ayrılır.', 'Yıllık kârın yüzde yirmisi, sınırsız olarak ayrılır.', 'Yıllık kârın yüzde ikisi, ödenmiş sermayenin yüzde yirmisine ulaşıncaya kadar ayrılır.', 'Yıllık kârın yüzde beşi, ödenmiş sermayenin tamamına ulaşıncaya kadar ayrılır.'],
  'TTK m. 519/1 uyarınca yıllık kârın yüzde beşi, ödenmiş sermayenin yüzde yirmisine ulaşıncaya kadar genel kanuni yedek akçeye ayrılır.')

t('orta', 'madde', '529', [('529', (0,))],
  f'{K}, anonim şirketin sona erme sebeplerinden biri aşağıdakilerden hangisidir?',
  ['İşletme konusunun gerçekleşmesi veya gerçekleşmesinin imkânsız hâle gelmesi', 'Esas sözleşmede öngörülen sürenin sona ermesi', 'İflasın açılması'],
  ['Yönetim kurulu üyelerinin görev süresinin dolması', 'Şirketin merkezini başka ile taşıması', 'Bir pay sahibinin payını devretmesi', 'Şirketin unvanını değiştirmesi', 'Sermayenin artırılması', 'Denetçinin görevinin sona ermesi'],
  'TTK m. 529 uyarınca anonim şirket; esas sözleşmede öngörülen sürenin sona ermesiyle, işletme konusunun gerçekleşmesiyle veya imkânsız hâle gelmesiyle, esas sözleşmedeki sona erme sebebinin gerçekleşmesiyle, genel kurul kararıyla ve iflasın açılmasıyla sona erer.')

t('orta', 'madde', '531', [('531', (0,))],
  f'{K}, anonim şirkette haklı sebeplerle fesih davasını hangi pay sahipleri açabilir?',
  ['Sermayenin en az onda birini, halka açık şirketlerde yirmide birini temsil eden paylar sahipleri'],
  ['Sermayenin en az yarısını temsil eden pay sahipleri', 'Sermayenin en az beşte birini temsil eden pay sahipleri', 'Sermayenin en az dörtte birini, halka açık şirketlerde onda birini temsil eden pay sahipleri', 'Her pay sahibi tek başına', 'Sermayenin en az üçte ikisini temsil eden pay sahipleri'],
  'TTK m. 531/1 uyarınca haklı sebeplerin varlığında sermayenin en az onda birini ve halka açık şirketlerde yirmide birini temsil eden payların sahipleri, asliye ticaret mahkemesinden şirketin feshine karar verilmesini isteyebilir.')

t('zor', 'madde', '543', [('543', (1,))],
  f'{K}, tasfiye hâlindeki anonim şirkette alacaklılara üçüncü kez yapılan çağrı tarihinden itibaren kalan varlık kural olarak ne kadar süre geçmedikçe dağıtılamaz?',
  ['Üç ay'],
  ['Bir ay', 'Altı ay', 'Bir yıl', 'On beş gün', 'İki yıl'],
  'TTK m. 543/2 uyarınca alacaklılara üçüncü kez yapılan çağrı tarihinden itibaren üç ay geçmedikçe kalan varlık dağıtılamaz; hâl ve duruma göre alacaklılar için tehlike yoksa mahkeme üç ay geçmeden de dağıtmaya izin verebilir.')

t('zor', 'madde', '548', [('548', (0,))],
  f'{K}, süre dolumu veya genel kurul kararıyla sona ermiş anonim şirkette tasfiyeden dönülerek şirketin devam etmesi kararı, sermayenin en az yüzde kaçının oyuyla alınmalıdır?',
  ['Yüzde altmış'],
  ['Yüzde elli', 'Yüzde elli bir', 'Yüzde yetmiş beş', 'Yüzde doksan', 'Yüzde otuz üç'],
  'TTK m. 548/1 uyarınca şirket, süre dolumuyla veya genel kurul kararıyla sona ermişse, pay sahipleri arasında malvarlığının dağıtımına başlanılmadıkça genel kurul şirketin devam etmesini kararlaştırabilir; devam kararının sermayenin en az yüzde altmışının oyu ile alınması gerekir.')

# ---- Limited şirket ----
t('orta', 'madde', '573', [('573', (0, 1))],
  f'{K}, limited şirket ortaklarının şirket borçlarından sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Ortaklar şirket borçlarından sorumlu olmayıp taahhüt ettikleri esas sermaye paylarını ödemek ile sözleşmedeki ek ödeme ve yan edim yükümlülüklerini yerine getirmekle yükümlüdür.'],
  ['Ortaklar şirket borçlarından müteselsilen sorumludur.', 'Ortaklar yalnızca ek ödeme yükümlülüğünden sorumlu olur.', 'Ortaklar kişisel mal varlıklarıyla ikincil olarak sorumludur.', 'Ortaklar, esas sermayenin iki katına kadar sorumludur.', 'Şirket borçları için ortaklara doğrudan başvurulabilir.'],
  'TTK m. 573/2 uyarınca limited şirketin ortakları şirket borçlarından sorumlu olmayıp sadece taahhüt ettikleri esas sermaye paylarını ödemekle ve şirket sözleşmesinde öngörülen ek ödeme ve yan edim yükümlülüklerini yerine getirmekle yükümlüdür.')

t('orta', 'madde', '588', [('588', (0,))],
  f'{K}, limited şirket tüzel kişiliğini hangi andan itibaren kazanır?',
  ['Ticaret siciline tescil ile'],
  ['Şirket sözleşmesinin imzalanmasıyla', 'Esas sermayenin tamamının ödenmesiyle', 'Müdürlerin atanmasıyla', 'Sicil kaydının ilanından otuz gün sonra', 'İlk genel kurul toplantısıyla'],
  'TTK m. 588/1 uyarınca limited şirket ticaret siciline tescil ile tüzel kişilik kazanır.')

t('orta', 'madde', '601 ve 602', [('601', (0,)), ('602', (0,))],
  f'{K}, limited şirkette esas sermaye payı bedelinin geri verilmesi ve şirketin sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Esas sermayenin azaltılması hâli dışında ortaklara pay bedeli geri verilemez ve ortaklar bu borçtan ibra edilemez; şirket yalnızca malvarlığıyla sorumludur.'],
  ['Ortaklara pay bedeli genel kurul kararıyla her zaman geri verilebilir.', 'Ortaklar pay bedeli borcundan ibra edilebilir.', 'Şirket borçlarından ortaklar da sınırsız sorumludur.', 'Pay bedelinin geri verilmesi yalnızca iflasta mümkündür.', 'Şirket, ortakların kişisel mal varlığıyla da sorumludur.'],
  'TTK m. 601 uyarınca esas sermayenin azaltılması hâli hariç ortaklara esas sermaye payı bedeli geri verilemez, ortaklar bu borçtan ibra da olunamaz; m. 602 uyarınca şirket borç ve yükümlülükleri dolayısıyla sadece malvarlığıyla sorumludur.')

t('orta', 'madde', '609', [('609', (0,))],
  f'{K}, limited şirkette esas sermayeye ve ek ödemelere faiz verilmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Esas sermayeye ve ek ödemelere faiz verilemez; ancak şirket sözleşmesiyle hazırlık dönemi faizi öngörülebilir.'],
  ['Esas sermayeye sabit oranlı faiz verilebilir.', 'Ek ödemelere genel kurul kararıyla faiz verilebilir.', 'Hazırlık dönemi faizi hiçbir hâlde ödenemez.', 'Faiz yalnızca yönetim kurulu üyesi ortaklara verilebilir.', 'Esas sermayeye faiz yalnızca kâr varsa verilebilir.'],
  'TTK m. 609/1 uyarınca esas sermayeye ve ek ödemelere faiz verilemez; ancak şirket sözleşmesiyle hazırlık dönemi faizi ödenmesi öngörülebilir ve bu hâlde anonim şirketlere ilişkin hükümler uygulanır.')

t('orta', 'madde', '613', [('613', (0,))],
  f'{K}, limited şirket ortaklarının bağlılık yükümlülüğü bakımından aşağıdakilerden hangisi doğrudur?',
  ['Ortaklar şirket sırlarını korumakla yükümlüdür; bu yükümlülük şirket sözleşmesi veya genel kurul kararıyla kaldırılamaz.'],
  ['Sır saklama yükümlülüğü genel kurul kararıyla kaldırılabilir.', 'Ortaklar şirketin çıkarlarını gözetmek zorunda değildir.', 'Bağlılık yükümlülüğü yalnızca müdürler için geçerlidir.', 'Rekabet yasağı kanunla zorunlu tutulmuştur.', 'Sır saklama yükümlülüğü yalnızca tasfiye sırasında uygulanır.'],
  'TTK m. 613/1 uyarınca limited şirket ortakları şirket sırlarını korumakla yükümlüdür; bu yükümlülük şirket sözleşmesi veya genel kurul kararıyla kaldırılamaz.')

t('orta', 'madde', '616', [('616', (0,))],
  f'{K}, aşağıdakilerden hangileri limited şirket genel kurulunun devredilemez yetkilerindendir?',
  ['Şirket sözleşmesinin değiştirilmesi', 'Müdürlerin atanmaları ve görevden alınmaları'],
  ['Şirket adına kira sözleşmesi imzalanması', 'Şirket adına banka hesabı açılması', 'Şirketin günlük işlemlerinin yürütülmesi', 'Şirketin sigorta poliçelerinin yaptırılması', 'Şirketin muhasebe kayıtlarının tutulması', 'Şirket adına mal alım siparişi verilmesi'],
  'TTK m. 616/1 uyarınca genel kurulun devredilemez yetkileri arasında şirket sözleşmesinin değiştirilmesi, müdürlerin atanmaları ve görevden alınmaları, denetçilerin atanması ve görevden alınması, yılsonu finansal tablolarının onaylanması ve kâr payı hakkında karar verilmesi sayılmıştır.')

t('zor', 'madde', '621', [('621', (0,))],
  f'{K}, limited şirket genel kurulunda işletme konusunun değiştirilmesi gibi önemli kararlar hangi nisapla alınabilir?',
  ['Temsil edilen oyların en az üçte ikisi ve oy hakkı bulunan esas sermayenin tamamının salt çoğunluğu bir arada bulunmakla'],
  ['Temsil edilen oyların salt çoğunluğuyla', 'Esas sermayenin en az yüzde seksenini temsil eden oylarla', 'Oybirliğiyle', 'Temsil edilen oyların en az dörtte üçüyle', 'Esas sermayenin en az üçte biriyle'],
  'TTK m. 621/1 uyarınca işletme konusunun değiştirilmesi, oyda imtiyazlı esas sermaye paylarının öngörülmesi ve payların devrinin sınırlandırılması gibi kararlar, temsil edilen oyların en az üçte ikisinin ve oy hakkı bulunan esas sermayenin tamamının salt çoğunluğunun bir arada bulunması hâlinde alınabilir.')

t('orta', 'madde', '623', [('623', (0,))],
  f'{K}, limited şirketin yönetimi ve temsili bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yönetim ve temsil şirket sözleşmesiyle düzenlenir; en az bir ortağın şirketi yönetme hakkı ve temsil yetkisi bulunması gerekir.'],
  ['Yönetim ve temsil yalnızca üçüncü kişilere verilebilir.', 'Hiçbir ortağın yönetim hakkı bulunmak zorunda değildir.', 'Müdür sıfatı yalnızca gerçek kişilere verilebilir ve ortak olmak zorundadır.', 'Yönetim kanunla yönetim kuruluna bırakılmıştır.', 'Müdürler genel kurul kararı olmadan atanamaz.'],
  'TTK m. 623/1 uyarınca limited şirketin yönetimi ve temsili şirket sözleşmesi ile düzenlenir; müdür sıfatını taşıyan bir veya birden fazla ortağa, tüm ortaklara ya da üçüncü kişilere verilebilir; en azından bir ortağın şirketi yönetim hakkının ve temsil yetkisinin bulunması gerekir.')

t('orta', 'madde', '640', [('640', (0, 1))],
  f'{K}, limited şirketten genel kurul kararıyla çıkarılan ortak, çıkarma kararının kendisine noter aracılığıyla bildirilmesinden itibaren ne kadar süre içinde iptal davası açabilir?',
  ['Üç ay içinde'],
  ['On beş gün içinde', 'Bir ay içinde', 'Altı ay içinde', 'Bir yıl içinde', 'İki ay içinde'],
  'TTK m. 640/2 uyarınca çıkarma kararına karşı ortak, kararın noter aracılığıyla kendisine bildirilmesinden itibaren üç ay içinde iptal davası açabilir.')

# ---- Kıymetli evrak, poliçe, bono, çek ----
t('kolay', 'madde', '645', [('645', (0,))],
  f'{K}, kıymetli evrak aşağıdakilerden hangisidir?',
  ['İçerdiği hak senetten ayrı olarak ileri sürülemeyen ve başkalarına devredilemeyen senettir.'],
  ['İçerdiği hak senetten bağımsız olarak devredilebilen senettir.', 'Yalnızca bir alacağı ispat eden yazılı belgedir.', 'Ticaret siciline kaydedilmiş her yazılı belgedir.', 'Para yerine geçen resmî devlet belgesidir.', 'Taraflar arasında düzenlenen her yazılı sözleşmedir.'],
  'TTK m. 645/1 uyarınca kıymetli evrak, içerdikleri hak senetten ayrı olarak ileri sürülemediği gibi başkalarına da devredilemeyen senetlerdir.')

t('orta', 'madde', '648', [('648', (0, 1))],
  f'{K}, emre yazılı senetlerin devri için aşağıdakilerden hangisi yeterlidir?',
  ['Ciro ve senedin zilyetliğinin geçirilmesi'],
  ['Alacağın temliki sözleşmesi ve noter onayı', 'Ticaret siciline tescil', 'Borçlunun yazılı onayı', 'Yalnızca senedin teslimi', 'Ciro ve borçluya ihtar'],
  'TTK m. 648/2 uyarınca devir için ciro ve senedin zilyetliğinin geçirilmesi yeterlidir.')

t('orta', 'madde', '677', [('677', (0,))],
  f'{K}, bir poliçede borçlanmaya ehil olmayan kişilerin imzası veya sahte imzalar bulunursa diğer imzaların geçerliliği bakımından sonuç nedir?',
  ['Diğer imzaların geçerliliği bundan etkilenmez.'],
  ['Poliçe tümüyle geçersiz olur.', 'Poliçedeki sonraki imzalar geçersiz olur.', 'Poliçe, alacağın temliki olarak geçerli sayılır.', 'Diğer imzalar yalnızca mahkeme kararıyla geçerli olur.', 'Poliçe, düzenleyen bakımından geçersiz olur.'],
  'TTK m. 677/1 uyarınca bir poliçe, poliçe ile borçlanmaya ehil olmayan kişilerin imzasını, sahte imzaları, hayali kişilerin imzalarını veya imzalayanı ya da adlarına imzalanmış olan kişileri bağlamayan imzaları içerirse, diğer imzaların geçerliliği bundan etkilenmez.')

t('orta', 'madde', '679', [('679', (0,))],
  f'{K}, poliçeyi düzenleyenin sorumluluğu ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Düzenleyen kabul edilmemesinden ve ödenmemesinden sorumludur; kabul edilmemeden sorumlu olmayacağını şart edebilir, ödenmemeden sorumsuzluk kaydı yazılmamış sayılır.'],
  ['Düzenleyen yalnızca kabul edilmemesinden sorumludur.', 'Düzenleyen hiçbir hâlde ödenmemeden sorumlu değildir.', 'Düzenleyen, ödenmemeden sorumlu olmayacağını şart edebilir.', 'Düzenleyen yalnızca muhatap iflas ederse sorumludur.', 'Düzenleyen, kabul edilmemeden de sorumsuzluk şartı koyamaz.'],
  'TTK m. 679/1 uyarınca düzenleyen poliçenin kabul edilmemesinden ve ödenmemesinden sorumludur; kabul edilmeme hâlinde sorumlu olmayacağını şart edebilirse de ödenmemeden sorumlu olmayacağına ilişkin kayıtlar yazılmamış sayılır.')

t('zor', 'madde', '680', [('680', (0,))],
  f'{K}, tedavüle çıkarılırken tamamen doldurulmamış bir poliçe, aradaki anlaşmalara aykırı biçimde doldurulursa bu anlaşmalara uyulmadığı iddiası hamile karşı ne zaman ileri sürülemez?',
  ['Hamil poliçeyi kötüniyetle iktisap etmemişse ve iktisap sırasında ağır bir kusuru yoksa'],
  ['Hamil poliçeyi borçludan doğrudan almışsa', 'Hamil tacir sıfatını taşıyorsa', 'Poliçenin vadesi gelmemişse', 'Poliçe noter huzurunda doldurulmuşsa', 'Hamil poliçeyi ticaret sicilinde kayıtlı biriyse'],
  'TTK m. 680 uyarınca tedavüle çıkarılırken tamamen doldurulmamış poliçe aradaki anlaşmalara aykırı doldurulursa, bu anlaşmalara uyulmadığı iddiası hamile karşı ileri sürülemez; meğerki hamil poliçeyi kötüniyetle iktisap etmiş veya iktisap sırasında kendisine ağır bir kusur isnat edilebilmiş olsun.')

t('orta', 'madde', '682', [('682', (0,))],
  f'{K}, poliçede cironun şekli ve hükmü bakımından aşağıdakilerden hangileri doğrudur?',
  ['Ciro kayıtsız ve şartsız olmalıdır.', 'Cironun bağlı tutulduğu her şart yazılmamış sayılır.', 'Kısmi ciro batıldır.', 'Hamiline ciro beyaz ciro hükmündedir.'],
  ['Kısmi ciro geçerlidir.', 'Cironun bağlı tutulduğu şart geçerlidir.', 'Hamiline ciro batıldır.', 'Ciro ancak noter huzurunda yapılabilir.', 'Ciro, tarihsiz olarak hiçbir hâlde yapılamaz.', 'Ciro, borçlunun onayına bağlıdır.'],
  'TTK m. 682 uyarınca ciro kayıtsız ve şartsız olmalıdır, cironun bağlı tutulduğu her şart yazılmamış sayılır; kısmi ciro batıldır ve hamiline ciro beyaz ciro hükmündedir.')

t('orta', 'madde', '685', [('685', (0, 1))],
  f'{K}, poliçede cirantanın sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Aksi şart edilmedikçe ciranta kabul edilmemesinden ve ödenmemesinden sorumludur; tekrar ciroyu yasaklarsa sonraki ciro edilenlere karşı sorumlu olmaz.'],
  ['Ciranta hiçbir hâlde sorumlu olmaz.', 'Ciranta yalnızca ödenmemesinden sorumludur.', 'Ciranta, sonraki ciro edilenlere karşı da tekrar ciro yasağına rağmen sorumludur.', 'Ciranta yalnızca düzenleyene karşı sorumludur.', 'Cirantanın sorumluluğu kabulden sonra başlar.'],
  'TTK m. 685 uyarınca aksi şart edilmedikçe ciranta poliçenin kabul edilmemesinden ve ödenmemesinden sorumludur; ciranta poliçenin tekrar ciro edilmesini yasak edebilir, bu hâlde senet sonradan kendilerine ciro edilmiş kişilere karşı sorumlu olmaz.')

t('orta', 'madde', '694', [('694', (0,))],
  f'{K}, muhatap poliçenin kendisine arz edildiği günü izleyen günde bir daha ibrazını isteme hakkına sahip midir?',
  ['Evet; muhatap kendisine arz edildiği günü izleyen günde bir daha ibrazı isteyebilir, ancak hamil poliçeyi muhataba bırakmak zorunda değildir.'],
  ['Hayır, muhatabın böyle bir hakkı yoktur.', 'Evet; ancak hamil poliçeyi muhataba bırakmak zorundadır.', 'Evet; ancak ibraz yedi gün sonra yapılabilir.', 'Evet; ancak yalnızca protesto çekildikten sonra.', 'Hayır; poliçe bir kez arz edildikten sonra tekrar ibraz edilemez.'],
  'TTK m. 694/1-2 uyarınca muhatap, poliçenin kendisine arz edildiği günü izleyen günde bir daha ibrazını isteyebilir; hamil kabule arz edilen poliçeyi muhataba bırakmak zorunda değildir.')

t('orta', 'madde', '700', [('700', (0, 1))],
  f'{K}, poliçede aval ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Bedelin ödenmesi aval suretiyle tamamen veya kısmen teminat altına alınabilir; aval, üçüncü kişi veya poliçede imzası bulunan kişi tarafından verilebilir.'],
  ['Aval yalnızca poliçede imzası bulunan kişilerce verilebilir.', 'Aval yalnızca bedelin tamamı için verilebilir.', 'Aval, üçüncü kişiler tarafından verilemez.', 'Aval, ancak noter onayıyla geçerli olur.', 'Aval yalnızca düzenleyen lehine verilebilir.'],
  'TTK m. 700 uyarınca poliçede bedelin ödenmesi aval suretiyle tamamen veya kısmen teminat altına alınabilir; bu teminat üçüncü bir kişi veya poliçede imzası bulunan bir kişi tarafından da verilebilir.')

t('zor', 'madde', '715 ve 716', [('715', (0,)), ('717', (0, 1))],
  f'{K}, poliçede protestonun düzenlenmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Protesto noterlikçe düzenlenir ve ayrı bir belge hâlinde düzenlenerek poliçeye bağlanır.'],
  ['Protesto ticaret sicili müdürlüğünce düzenlenir.', 'Protesto, poliçenin arka yüzüne yazılan bir şerhle yapılır.', 'Protesto yalnızca hamil tarafından düzenlenir ve noter onayı gerekmez.', 'Protesto belgesi, poliçeye bağlanmadan saklanır.', 'Protesto ancak mahkeme kararıyla düzenlenir.'],
  'TTK m. 715/1 uyarınca protestonun belirtilen şekil ve surette noterlikçe düzenlenmesi gerekir; m. 717/1 uyarınca protesto ayrı bir belge hâlinde düzenlenerek poliçeye bağlanır.')

t('orta', 'madde', '754', [('754', (0,))],
  f'{K}, poliçelerde kanuni veya yargısal ataleti (mühlet) süreleri geçerli midir?',
  ['Geçerli değildir.'],
  ['Geçerlidir; mahkeme süreleri uzatabilir.', 'Yalnızca kanuni süreler geçerlidir.', 'Yalnızca yargısal süreler geçerlidir.', 'Tarafların anlaşmasıyla geçerli olur.', 'Yalnızca bayram günleri için geçerlidir.'],
  'TTK m. 754/1 uyarınca poliçelerde kanuni veya yargısal atıfet (mühlet) süreleri geçerli değildir.')

t('orta', 'madde', '756', [('756', (0, 1))],
  f'{K}, poliçe üzerindeki beyanların imzalanması bakımından aşağıdakilerden hangisi doğrudur?',
  ['El ile imza atılması gerekir; mekanik bir araç veya resmî şahadetname imza yerine kullanılamaz.'],
  ['Mekanik araçla imza geçerlidir.', 'Elle yapılan bir işaret imza yerine geçer.', 'Resmî bir şahadetname imza yerine kullanılabilir.', 'Parmak izi her hâlde imza yerine geçer.', 'İmza yerine mühür kullanılması zorunludur.'],
  'TTK m. 756 uyarınca poliçe üzerindeki beyanların el ile imza edilmesi gerekir; el ile atılan imza yerine mekanik herhangi bir araç veya elle yapılan veya onaylanmış bir işaret ya da resmî bir şahadetname kullanılamaz.')

t('orta', 'madde', '776', [('776', (0, 1, 2, 3, 4, 5, 6, 7, 8))],
  f'{K}, bononun zorunlu unsurları arasında aşağıdakilerden hangileri yer alır?',
  ['Kayıtsız ve şartsız belirli bir bedeli ödeme vaadi', 'Düzenlenme tarihi ve yeri', 'Düzenleyenin imzası'],
  ['Kabul edenin imzası', 'Muhatabın adı', 'Kefilin adı ve adresi', 'Protesto şerhi', 'Cirantanın adı', 'Noter onayı'],
  'TTK m. 776/1 uyarınca bono; “bono” veya “emre yazılı senet” kelimesini, kayıtsız ve şartsız belirli bir bedeli ödeme vaadini, vadeyi, ödeme yerini, lehtarın adını, düzenlenme tarihini ve yerini ve düzenleyenin imzasını içerir.')

t('orta', 'madde', '784 ve 786', [('784', (0,)), ('786', (0,))],
  f'{K}, çek hakkında kabul işlemi ve faiz şartı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Çek hakkında kabul işlemi yapılamaz; çek üzerine yazılmış kabul kaydı ve çekte öngörülen faiz şartı yazılmamış sayılır.'],
  ['Çek için kabul işlemi yapılabilir; faiz şartı geçerlidir.', 'Çek üzerindeki kabul kaydı muhatabı bağlar.', 'Çekte faiz şartı yalnızca bankaca öngörülebilir.', 'Çek kabul edilebilir, faiz şartı yazılmamış sayılır.', 'Çek üzerindeki faiz şartı, hamil bakımından geçerli olur.'],
  'TTK m. 784/1 uyarınca çek hakkında kabul işlemi yapılamaz ve çek üzerine yazılmış bir kabul kaydı yazılmamış sayılır; m. 786 uyarınca çekte öngörülen herhangi bir faiz şartı yazılmamış sayılır.')

t('zor', 'madde', '789', [('789', (0, 1, 2, 3))],
  f'{K}, çekte ciro ile ilgili aşağıdakilerden hangisi doğrudur?',
  ['Muhatap lehindeki ciro yalnız makbuz hükmündedir; muhatabın cirosu ve kısmi ciro batıldır.'],
  ['Muhatap lehindeki ciro devir hükmündedir; kısmi ciro geçerlidir.', 'Ciro şartlara bağlı olarak yapılabilir ve şart geçerlidir.', 'Hamiline yazılı ciro batıldır.', 'Muhatabın cirosu geçerli bir devirdir.', 'Çekte ciro yasaktır.'],
  'TTK m. 789 uyarınca ciro kayıtsız ve şartsız olmalıdır; kısmi ciro ve muhatabın cirosu batıldır, hamiline yazılı ciro beyaz ciro hükmündedir ve muhatap lehindeki ciro yalnızca makbuz hükmündedir.')

t('zor', 'madde', '792', [('792', (0,))],
  f'{K}, çek herhangi bir suretle hamilin elinden çıkmışsa, çeki eline geçiren yeni hamil hangi hâlde çeki geri vermekle yükümlüdür?',
  ['Çeki kötüniyetle iktisap etmişse veya iktisapta ağır bir kusuru varsa'],
  ['Çeki bedelsiz iktisap etmişse', 'Çeki bir tacirden almışsa', 'Çeki ibraz süresi geçtikten sonra almışsa', 'Çeki noter huzurunda iktisap etmemişse', 'Çeki karşılıksız olduğunu biliyorsa'],
  'TTK m. 792/1 uyarınca çek herhangi bir suretle hamilin elinden çıkmış bulunursa, çeki eline geçiren yeni hamil, hakkını ispat etmişse ancak çeki kötüniyetle iktisap etmiş veya iktisapta ağır bir kusuru bulunmuşsa çeki geri vermekle yükümlüdür.')

t('orta', 'madde', '798', [('798', (0,))],
  f'{K}, çekin takas odasına ibrazı hukuken ne anlama gelir?',
  ['Ödeme için ibraz yerine geçer.'],
  ['Kabul için ibraz sayılır.', 'Protesto çekilmiş sayılır.', 'Çekin cirosu yapılmış sayılır.', 'Çek zamanaşımına uğramış sayılır.', 'Çek iptal edilmiş sayılır.'],
  'TTK m. 798 uyarınca çekin bir takas odasına ibrazı, ödeme için ibraz yerine geçer.')

t('zor', 'madde', '799 ve 800', [('799', (0,)), ('800', (0,))],
  f'{K}, çekten cayma ve düzenleyenin ölümü veya iflası hâllerinde aşağıdakilerden hangisi doğrudur?',
  ['Çekten cayma ancak ibraz süresi geçtikten sonra hüküm ifade eder; tedavüle çıkarıldıktan sonra düzenleyenin ölümü, ehliyet kaybı veya iflası çekin geçerliliğini etkilemez.'],
  ['Çekten cayma ibraz süresi içinde de hüküm ifade eder; düzenleyenin ölümü çeki geçersiz kılar.', 'Çekten cayma, ibraz süresi geçtikten sonra da hüküm ifade etmez.', 'Düzenleyenin iflası çekin geçerliliğini sona erdirir.', 'Muhatap, cayma olsa da ibraz süresi içinde ödeme yapmaz.', 'Düzenleyenin ehliyet kaybı çeki hükümsüz kılar.'],
  'TTK m. 799/1 uyarınca çekten cayma ancak ibraz süresi geçtikten sonra hüküm ifade eder; m. 800/1 uyarınca çekin tedavüle çıkarılmasından sonra düzenleyenin ölümü, medeni haklarını kullanma ehliyetini kaybetmesi veya iflası çekin geçerliliğini etkilemez.')

t('orta', 'madde', '824 ve 827', [('824', (0,)), ('827', (0, 1))],
  f'{K}, emre yazılı havale bakımından aşağıdakilerden hangisi doğrudur?',
  ['Emre yazılı havale kabul için ibraz edilemez; ibraz edilip kabulden kaçınılırsa hamilin bu sebepten başvurma hakkı yoktur.'],
  ['Emre yazılı havale kabul için ibraz edilmek zorundadır.', 'Kabulden kaçınılırsa hamil başvurma hakkına sahip olur.', 'Emre yazılı havale yalnızca hamiline yazılı olarak düzenlenir.', 'Havale kabul için yalnızca noterde ibraz edilir.', 'Emre yazılı havale kıymetli evrak sayılmaz.'],
  'TTK m. 824/1 uyarınca emre yazılı olan veya kanunen böyle sayılan kıymetli evrak emre yazılı senetlerdendir; m. 827 uyarınca emre yazılı havale kabul için ibraz edilemez, buna rağmen ibraz edilir ve kabulden de kaçınılırsa hamilin bu sebepten dolayı başvurma hakkı yoktur.')

t('orta', 'madde', '834 ve 835', [('834', (0,)), ('835', (0,))],
  f'{K}, umumi mağazalara tevdi edilen mallar karşılığında verilen makbuz senedi ve varant bakımından aşağıdakilerden hangisi doğrudur?',
  ['Varant, makbuz senedindeki kayıtları aynen içermeli ve makbuz senedine bağlı olmalıdır.'],
  ['Varant, makbuz senedinden bağımsız olarak düzenlenir.', 'Varant, makbuz senedindeki kayıtları içermek zorunda değildir.', 'Makbuz senedi, tevdi edenin adını içermez.', 'Makbuz senedi yalnızca mağaza sahibinin imzasını taşır.', 'Varant, makbuz senedinden önce düzenlenir.'],
  'TTK m. 834 uyarınca makbuz senedi tevdi edenin adı, mesleği, yerleşim yeri ve mağazanın ticaret unvanı gibi kayıtları içermelidir; m. 835 uyarınca varant da 834. maddede yazılı kayıtları aynen içermeli ve makbuz senedine bağlı olmalıdır.')

# ---- Taşıma işleri ----
t('zor', 'madde', '855', [('855', (0, 1))],
  f'{K}, taşıma hukukunda yolcunun kaza sonucu ölümü veya bedensel bütünlüğünün zedelenmesinden doğan istem hakları ile diğer zararlardan doğan istem hakları hangi sürelerde zamanaşımına uğrar?',
  ['Birincisi on yıl, ikincisi bir yıl'],
  ['Birincisi bir yıl, ikincisi iki yıl', 'Birincisi beş yıl, ikincisi iki yıl', 'Birincisi iki yıl, ikincisi altı ay', 'Birincisi on yıl, ikincisi beş yıl', 'Birincisi bir yıl, ikincisi altı ay'],
  'TTK m. 855/1 uyarınca bu Kitap hükümlerine tabi taşımalarda yolcunun bir kaza sonucu ölmesi veya bedensel bütünlüğü zedeleyen bir zarara uğraması hâlinde istem hakları on yılda, diğer zararlarda ise bir yılda zamanaşımına uğrar.')

t('orta', 'madde', '858', [('858', (0,))],
  f'{K}, iki tarafça imzalanan taşıma senedi neye kanıt oluşturur?',
  ['Taşıma sözleşmesinin yapıldığına, içeriğine ve eşyanın taşıyıcı tarafından teslim alındığına'],
  ['Eşyanın değerinin kesin olarak belirlendiğine', 'Taşıma ücretinin ödendiğine', 'Eşyanın hasarsız teslim edileceğine', 'Taşıyıcının sorumluluktan kurtulduğuna', 'Gönderilenin teslim aldığına'],
  'TTK m. 858/1 uyarınca iki tarafça imzalanan taşıma senedi, taşıma sözleşmesinin yapıldığına, içeriğine ve eşyanın taşıyıcı tarafından teslim alındığına kanıt oluşturur.')

t('orta', 'madde', '873', [('873', (0,))],
  f'{K}, taşıyıcı eşyayı hangi sürede teslim etmekle yükümlüdür?',
  ['Kararlaştırılan sürede; süre kararlaştırılmamışsa özenli bir taşıyıcıya tanınabilecek makul süre içinde'],
  ['Her durumda yirmi dört saat içinde', 'Her durumda yedi gün içinde', 'Gönderenin belirleyeceği süre içinde, süre yoksa on beş gün içinde', 'Her durumda otuz gün içinde', 'Taşıma ücretinin ödenmesinden sonraki makul süre içinde'],
  'TTK m. 873/1 uyarınca taşıyıcı eşyayı kararlaştırılan sürede, bir süre kararlaştırılmamışsa şartlar dikkate alındığında özenli bir taşıyıcıya tanınabilecek makul bir süre içinde teslim etmekle yükümlüdür.')

t('zor', 'madde', '886', [('886', (0,))],
  f'{K}, taşıyıcı zarara kasten veya pervasızca bir davranışla ve zararın meydana gelmesi ihtimalinin bilinciyle neden olmuşsa sorumluluğu bakımından sonuç nedir?',
  ['Taşıma hukukundaki sorumluluktan kurtulma hâllerinden ve sorumluluk sınırlamalarından yararlanamaz.'],
  ['Sorumluluğu taşıma ücretinin iki katıyla sınırlı olur.', 'Yalnızca sorumluluk sınırlamasından yararlanır.', 'Sorumluluktan kurtulma hâllerinden yararlanır.', 'Sorumluluğu yarı yarıya azalır.', 'Sorumluluğu zamanaşımıyla sona erer.'],
  'TTK m. 886/1 uyarınca zarara kasten veya pervasızca bir davranışla ve zararın meydana gelmesi ihtimalinin bilinciyle işlenmiş bir fiilinin veya ihmalinin sebebiyet verdiği ispat edilen taşıyıcı, bu Kısımda öngörülen sorumluluktan kurtulma hâllerinden ve sorumluluk sınırlamalarından yararlanamaz.')

t('orta', 'madde', '891', [('891', (0, 1))],
  f'{K}, taşıyıcının hapis hakkı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Taşıma sözleşmesinden doğan bütün alacakları için eşya üzerinde hapis hakkı vardır; bu hak, eşyayı zilyetliğinde bulundurduğu veya tasarruf hakkına sahip olduğu sürece devam eder.'],
  ['Hapis hakkı yalnızca taşıma ücreti alacağı için vardır.', 'Hapis hakkı eşya teslim edildikten sonra da devam eder.', 'Hapis hakkı refakat belgelerini kapsamaz.', 'Hapis hakkı ancak mahkeme izniyle kullanılır.', 'Taşıyıcının hapis hakkı bulunmaz.'],
  'TTK m. 891 uyarınca taşıyıcı, taşıma sözleşmesinden doğan bütün alacakları için eşya üzerinde hapis hakkına sahiptir; bu hak refakat belgelerini de kapsar ve taşıyıcı eşyayı zilyetliğinde bulundurduğu veya eşya üzerinde konişmento ve taşıma senedi aracılığıyla tasarruf hakkına sahip olduğu sürece devam eder.')

OUTF = 'd:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-ttk1.json'
json.dump(OUT, open(OUTF, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
girdi = json.load(open(D + 'kapsam-girdi-ttk1.json', encoding='utf-8'))
eksik = set(girdi['6102']['eksikMaddeler'])
kap = COVER & eksik
print('soru', len(OUT), 'kapsanan madde', len(kap), '/', len(eksik))
print('girdi disi:', sorted(COVER - eksik))
