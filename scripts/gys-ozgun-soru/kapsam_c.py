# Kapsam girdisi C: 5018, 7126, 5176 (Etik Yönetmeliği), 6245 ve 6331 sayılı mevzuatta hiç aktif sorusu bulunmayan maddeler.
# Çıktı: src/data/gys-sorular-ozgun-kapsam-c.json (id öneki kapsam-c-NNN)
import json, re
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
        parts.append(f.strip().replace('\u2013', '-').replace('\u2014', '-'))
    t = ' '.join(parts)
    assert t, (kod, no, idxs)
    return t

KOD = {
    '5018': ('5018:mali', '5018', '5018 s.K. '),
    '7126': ('7126:sivil-savunma', 'guvenlik', '7126 s.K. '),
    '5176': ('ortak:etik', 'ortak', 'Etik Davranış İlkeleri Yön. '),
    '6245': ('6245:harcirah', '4734', '6245 s.K. '),
    '6331': ('uds:isg', 'uds', '6331 s.K. '),
}
K18 = '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu’na göre, '
K71 = '7126 sayılı Sivil Savunma Kanunu’na göre, '
K76 = 'Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik’e göre, '
K62 = '6245 sayılı Harcırah Kanunu’na göre, '
K63 = '6331 sayılı İş Sağlığı ve Güvenliği Kanunu’na göre, '
_n = [0]
def t(kod, sev, tur, lbl, nos, soru, dogru, yanlis, acik):
    _n[0] += 1
    bolum, kanun, pre = KOD[kod]
    Q('kapsam-c-%03d' % _n[0], kod, bolum, kanun, sev, tur, pre + lbl,
      [(kod, n) for n, _ in nos], nos, soru, dogru, yanlis, acik)

# ===================== 6331 =====================
t('6331', 'orta', 'madde', 'm. 25/A', [('25/A', (1,))],
  K63 + 'ölümlü iş kazası meydana gelen maden işyerlerinde kusuru yargı kararı ile tespit edilen işveren, mahkeme tarafından kaç yıl süreyle kamu ihalelerine katılmaktan yasaklanır?',
  ['İki yıl'],
  ['Bir yıl', 'Üç yıl', 'Beş yıl', 'Yedi yıl', 'On yıl', 'Altı ay'],
  '6331 s.K. m. 25/A uyarınca ölümlü iş kazası meydana gelen maden işyerlerinde kusuru yargı kararı ile tespit edilen işveren, mahkeme tarafından iki yıl süreyle kamu ihalelerine katılmaktan yasaklanır.')

t('6331', 'zor', 'vaka-yorum', 'm. 25/A', [('25/A', (1,))],
  'Bir maden işyerinde ölümlü iş kazası meydana gelmiş, işverenin kusuru yargı kararı ile tespit edilmiş ve işveren hakkında kamu ihalelerinden yasaklama kararı verilmiştir.\n**Buna göre 6331 sayılı Kanun bakımından aşağıdakilerden hangileri doğrudur?**',
  ['Yasaklama kararını mahkeme verir.', 'Kararın bir örneği işverenin siciline işlenmek üzere Kamu İhale Kurumuna gönderilir.', 'Karar Kamu İhale Kurumunun internet sayfasında ilan edilir.'],
  ['Yasaklama kararını Çalışma ve Sosyal Güvenlik Bakanlığı verir.', 'Yasaklama kararını Sayıştay verir.', 'Karar işverene tebliğ edilir ve ilan edilmez.', 'Yasaklama süresi işverenin talebiyle kısaltılabilir.', 'Kararın bir örneği Sosyal Güvenlik Kurumuna gönderilir.', 'Karar ticaret sicili gazetesinde yayımlanır.'],
  '6331 s.K. m. 25/A uyarınca yasaklama mahkeme tarafından yapılır; kararın bir örneği işverenin siciline işlenmek üzere Kamu İhale Kurumuna gönderilir ve Kurumun internet sayfasında ilan edilir.')

t('6331', 'zor', 'capraz-madde', 'm. 25/A', [('25/A', (1,))],
  K63 + 'ölümlü iş kazası sebebiyle maden işvereni hakkında verilen ihale yasağı, hangi kanunun 26 ncı maddesinin ikinci fıkrasında sayılanlarla birlikte uygulanır?',
  ['4735 sayılı Kamu İhale Sözleşmeleri Kanunu'],
  ['4734 sayılı Kamu İhale Kanunu', '2886 sayılı Devlet İhale Kanunu', '4857 sayılı İş Kanunu', '5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu', '6098 sayılı Türk Borçlar Kanunu', '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu'],
  '6331 s.K. m. 25/A uyarınca işveren, 4735 sayılı Kamu İhale Sözleşmeleri Kanununun 26 ncı maddesinin ikinci fıkrasında sayılanlarla birlikte kamu ihalelerine katılmaktan yasaklanır.')

t('6331', 'orta', 'madde', 'm. 32', [('32', (0, 1))],
  K63 + 'geçici iş ilişkisi kurulan işveren, 4857 sayılı İş Kanununun 7 nci maddesinin birinci fıkrasının son cümlesine göre işçiye karşı hangi hakka sahiptir?',
  ['İşçiye talimat verme hakkına'],
  ['İşçiyi işten çıkarma hakkına', 'İşçinin ücretini belirleme hakkına', 'İşçiye disiplin cezası verme hakkına', 'İşçiyi kalıcı olarak devralma hakkına', 'İşçinin yıllık iznini belirleme hakkına', 'İşçiye kıdem tazminatı ödeme hakkına'],
  '6331 s.K. m. 32/a ile 4857 sayılı Kanunun 7 nci maddesinin birinci fıkrasının son cümlesi değiştirilmiş; geçici iş ilişkisi kurulan işverenin işçiye talimat verme hakkına sahip olduğu belirtilmiştir.')

t('6331', 'zor', 'madde', 'm. 32', [('32', (2,))],
  K63 + '4857 sayılı İş Kanununun 25 inci maddesinin birinci fıkrasının (II) numaralı bendinin (d) alt bendi değiştirilerek, ahlak ve iyi niyet kurallarına uymayan hâller arasında aşağıdakilerden hangileri sayılmıştır?',
  ['İşçinin işyerine sarhoş olarak gelmesi', 'İşçinin işyerine uyuşturucu madde almış olarak gelmesi', 'İşçinin işyerinde sarhoş edici veya uyuşturucu maddeleri kullanması'],
  ['İşçinin yıllık izin kullanması', 'İşçinin sendika üyesi olması', 'İşçinin fazla çalışmayı kabul etmemesi', 'İşçinin iş göremezlik raporu alması', 'İşçinin iş sözleşmesinin yazılı yapılmamış olması', 'İşçinin ücretini geç talep etmesi'],
  '6331 s.K. m. 32/b ile 4857 sayılı Kanun m. 25/II-(d) bendindeki ibare, işyerine sarhoş yahut uyuşturucu madde almış olarak gelmesi ya da işyerinde bu maddeleri kullanması şeklinde değiştirilmiştir.')

t('6331', 'zor', 'madde', 'm. 32', [('32', (3,))],
  K63 + '4857 sayılı İş Kanununun 71 inci maddesinin üçüncü fıkrasında geçen “hafif işler” ibaresinden sonra gelmek üzere hangi ibare eklenmiştir?',
  ['Onaltı yaşını doldurmuş fakat onsekiz yaşını bitirmemiş genç işçilerin hangi çeşit işlerde çalıştırılabilecekleri'],
  ['Ondört yaşını doldurmuş fakat onbeş yaşını bitirmemiş çocukların hangi çeşit işlerde çalıştırılabilecekleri', 'Onbeş yaşını doldurmuş fakat onsekiz yaşını bitirmemiş genç işçilerin hangi çeşit işlerde çalıştırılabilecekleri', 'Onsekiz yaşını doldurmuş fakat yirmi yaşını bitirmemiş genç işçilerin hangi çeşit işlerde çalıştırılabilecekleri', 'Onaltı yaşını doldurmuş fakat yirmi yaşını bitirmemiş genç işçilerin hangi saatlerde çalıştırılabilecekleri', 'Onaltı yaşını doldurmuş genç işçilerin gece çalıştırılma esasları', 'Ondört yaşını doldurmuş çocukların hangi sürelerle çalıştırılabilecekleri'],
  '6331 s.K. m. 32/c ile 4857 sayılı Kanunun 71 inci maddesinin üçüncü fıkrasındaki “hafif işler” ibaresinden sonra “onaltı yaşını doldurmuş fakat onsekiz yaşını bitirmemiş genç işçilerin hangi çeşit işlerde çalıştırılabilecekleri” ibaresi eklenmiştir.')

t('6331', 'kolay', 'madde', 'm. 33', [('33', (0,))],
  K63 + '190 sayılı Genel Kadro ve Usulü Hakkında Kanun Hükmünde Kararnamenin eki (I) sayılı cetvelin Çalışma ve Sosyal Güvenlik Bakanlığına ait bölümünde yer alan “Baş İş Müfettişi” unvanlı kadrolar hangi unvanlı olarak değiştirilmiştir?',
  ['İş Başmüfettişi'],
  ['İş Müfettişi', 'İş Müfettiş Yardımcısı', 'Başmüfettiş', 'İş Sağlığı ve Güvenliği Uzmanı', 'İş Başdenetçisi', 'Baş Denetçi'],
  '6331 s.K. m. 33 uyarınca 190 sayılı KHK eki (I) sayılı cetvelin Çalışma ve Sosyal Güvenlik Bakanlığına ait bölümünde yer alan “Baş İş Müfettişi” unvanlı kadrolar “İş Başmüfettişi” olarak değiştirilmiştir.')

t('6331', 'orta', 'madde', 'm. 34', [('34', (0,))],
  K63 + '190 sayılı KHK eki (I) sayılı cetvelin Çalışma ve Sosyal Güvenlik Bakanlığına ait bölümüne eklenmek üzere kadroları ihdas edilen listeler aşağıdakilerden hangileridir?',
  ['(I) sayılı liste', '(II) sayılı liste', '(III) sayılı liste'],
  ['(IV) sayılı liste', '(V) sayılı liste', '(VI) sayılı liste', '(VII) sayılı liste', '(VIII) sayılı liste', '(IX) sayılı liste'],
  '6331 s.K. m. 34 uyarınca ekli (I), (II) ve (III) sayılı listelerde yer alan kadrolar ihdas edilmiş; ekli (IV) sayılı listede yer alan kadrolar ise iptal edilerek cetvelden çıkarılmıştır.')

t('6331', 'orta', 'capraz-madde', 'm. 35 ve m. 36', [('35', (0,)), ('36', (0,))],
  K63 + 'madde 35 ve madde 36 hükümlerinde “yerine işlenmiştir” denilerek ilgili oldukları belirtilen kanunlar aşağıdakilerden hangileridir?',
  ['657 sayılı Devlet Memurları Kanunu', '3146 sayılı Çalışma ve Sosyal Güvenlik Bakanlığının Teşkilat ve Görevleri Hakkında Kanun'],
  ['4857 sayılı İş Kanunu', '5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu', '506 sayılı Sosyal Sigortalar Kanunu', '4688 sayılı Kamu Görevlileri Sendikaları Kanunu', '6356 sayılı Sendikalar ve Toplu İş Sözleşmesi Kanunu', '1475 sayılı İş Kanunu'],
  '6331 s.K. m. 35, 657 sayılı Devlet Memurları Kanunu ile; m. 36 ise 3146 sayılı Çalışma ve Sosyal Güvenlik Bakanlığının Teşkilat ve Görevleri Hakkında Kanunla ilgili olup yerine işlenmiştir.')

t('6331', 'zor', 'madde', 'm. 37', [('37', (0, 4))],
  K63 + 'yürürlükten kaldırılan 4857 sayılı İş Kanunu maddeleri arasında aşağıdakilerden hangileri yer alır?',
  ['77 nci madde', '85 inci madde', '105 inci madde'],
  ['82 nci madde', '90 ıncı madde', '96 ncı madde', '104 üncü madde', '76 ncı madde', '106 ncı madde'],
  '6331 s.K. m. 37/ç uyarınca 4857 sayılı Kanunun 77, 78, 79, 80, 81, 83, 84, 85, 86, 87, 88, 89, 95, 105 ve geçici 2 nci maddeleri yürürlükten kaldırılmıştır; 82, 90, 96, 104, 76 ve 106 ncı maddeler bu listede yoktur.')

t('6331', 'orta', 'madde', 'm. 37', [('37', (3,))],
  K63 + '4857 sayılı İş Kanununun 69 uncu maddesinin hangi fıkraları yürürlükten kaldırılmıştır?',
  ['Dördüncü, beşinci ve altıncı fıkraları'],
  ['Birinci ve ikinci fıkraları', 'Üçüncü ve dördüncü fıkraları', 'İkinci, üçüncü ve dördüncü fıkraları', 'Beşinci ve yedinci fıkraları', 'Birinci, ikinci ve üçüncü fıkraları', 'Altıncı ve yedinci fıkraları'],
  '6331 s.K. m. 37/c uyarınca 4857 sayılı Kanunun 69 uncu maddesinin dördüncü, beşinci ve altıncı fıkraları yürürlükten kaldırılmıştır.')

t('6331', 'zor', 'madde', 'Ek Madde 1', [('Ek Madde 1', (1,))],
  K63 + 'mevzuatta Ulusal İş Sağlığı ve Güvenliği Konseyine yapılmış olan atıflar hangi kuruma veya mercie yapılmış sayılır?',
  ['Cumhurbaşkanınca belirlenen kurul veya mercie'],
  ['Çalışma ve Sosyal Güvenlik Bakanlığına', 'Sosyal Güvenlik Kurumu Yönetim Kuruluna', 'İş Sağlığı ve Güvenliği Genel Müdürlüğüne', 'Yüksek Çalışma Kuruluna', 'Sağlık Bakanlığı Halk Sağlığı Genel Müdürlüğüne', 'Türkiye Büyük Millet Meclisi Sağlık Komisyonuna'],
  '6331 s.K. Ek Madde 1 uyarınca mevzuatta Ulusal İş Sağlığı ve Güvenliği Konseyine yapılmış olan atıflar, Cumhurbaşkanınca belirlenen kurul veya merciye yapılmış sayılır.')

t('6331', 'zor', 'madde', 'm. 38', [('38', (0, 3))],
  K63 + '6 ncı ve 7 nci maddelerin, 50’den az çalışanı olan tehlikeli ve çok tehlikeli sınıfta yer alan işyerleri için yürürlüğe giriş tarihi aşağıdakilerden hangisidir?',
  ['1/1/2014'],
  ['1/1/2013', '1/7/2013', '1/1/2015', '1/7/2014', '1/1/2016', '1/7/2012'],
  '6331 s.K. m. 38/a-(2) uyarınca 6 ncı ve 7 nci maddeler, 50’den az çalışanı olan tehlikeli ve çok tehlikeli sınıfta yer alan işyerleri için 1/1/2014 tarihinde yürürlüğe girer.')

t('6331', 'orta', 'madde', 'm. 38', [('38', (5, 6))],
  K63 + 'aksi belirtilmeyen diğer maddeler hangi tarihte yürürlüğe girer?',
  ['Yayımı tarihinden itibaren altı ay sonra'],
  ['Yayımı tarihinde', 'Yayımı tarihinden itibaren üç ay sonra', 'Yayımı tarihinden itibaren bir yıl sonra', 'Yayımı tarihinden itibaren iki yıl sonra', 'Yayımı tarihini izleyen yılbaşında', 'Yayımı tarihinden itibaren on beş gün sonra'],
  '6331 s.K. m. 38/c uyarınca bu Kanunun diğer maddeleri yayımı tarihinden itibaren altı ay sonra yürürlüğe girer; 9, 31, 33, 34, 35, 36 ve 38 inci maddeler ile bazı geçici maddeler ise yayımı tarihinde yürürlüğe girmiştir.')

# ===================== 6245 =====================
t('6245', 'zor', 'madde', 'Ek Madde 1', [('Ek Madde 1', (2,))],
  K62 + '“kadro derecesi” veya “kadro aylık dereceleri” ibareleri, 7 nci maddenin hangi fıkrasında yer alan esaslar çerçevesinde uygulanır?',
  ['Birinci fıkrasında'],
  ['İkinci fıkrasında', 'Üçüncü fıkrasında', 'Dördüncü fıkrasında', 'Beşinci fıkrasında', 'Altıncı fıkrasında', 'Yedinci fıkrasında'],
  '6245 s.K. Ek Madde 1 uyarınca Kanunda “kadro derecesi” veya “kadro aylık dereceleri” olarak geçen ibareler 7 nci maddenin birinci fıkrasında yer alan esaslar çerçevesinde uygulanır.')

t('6245', 'zor', 'madde', 'Ek Madde 2', [('Ek Madde 2', (3,))],
  K62 + 'düzenleyici ve denetleyici kurumların başkan ve üyeleri ile personelinin yurt içi geçici görevlendirmelerinde belgelendirilen konaklama gideri, müstahak olunan gündelik tutarının inceleme, ön araştırma, denetim veya soruşturma görevlerinde ve diğer görevlendirmelerde kaç katını geçmemek üzere ödenir? Aşağıdakilerden hangisi __sırasıyla__ doğrudur?',
  ['Beş katı, dört katı'],
  ['Dört katı, beş katı', 'Üç katı, iki katı', 'Altı katı, beş katı', 'Beş katı, üç katı', 'Dört katı, üç katı', 'Yedi katı, beş katı'],
  '6245 s.K. Ek Madde 2/3 uyarınca konaklama gideri, belge bedelini aşmamak ve müstahak olunan gündelik tutarının, inceleme, ön araştırma, denetim veya soruşturma görevlendirmelerinde beş katını, diğerlerinde dört katını geçmemek üzere ödenir.')

t('6245', 'zor', 'madde', 'Ek Madde 2', [('Ek Madde 2', (2,))],
  K62 + 'düzenleyici ve denetleyici kurum personelinden mevzuatı uyarınca inceleme, ön araştırma, denetim veya soruşturma göreviyle yetkili olanların bu görevleri nedeniyle memuriyet mahalli dışına yurt içi geçici görevlendirmelerinde 33 üncü maddenin hangi fıkrası hükümleri uygulanır?',
  ['(b) fıkrası'],
  ['(a) fıkrası', '(c) fıkrası', '(ç) fıkrası', '(d) fıkrası', '(e) fıkrası', '(f) fıkrası'],
  '6245 s.K. Ek Madde 2/2 uyarınca bu kurumların personelinden inceleme, ön araştırma, denetim veya soruşturma göreviyle yetkili olanların yurt içi geçici görevlendirmelerinde 33 üncü maddenin (b) fıkrası hükümleri uygulanır.')

t('6245', 'orta', 'madde', 'Ek Madde 3', [('Ek Madde 3', (1,))],
  K62 + '5510 sayılı Kanunun 4 üncü maddesinin birinci fıkrasının (c) bendi kapsamındaki sigortalıların, yurt içinde tedavilerinin yapılamaması nedeniyle yurt dışına gönderilmesi hâlinde refakatçilerin konaklama bedelleri hangi koşullarla ödenir?',
  ['Yurt dışında tedavi süresi ile sınırlı olarak', 'Ödenen bedelin belgelendirilmesi koşuluyla', 'Sosyal Güvenlik Kurumunca ödenecek gündeliklere ilave olarak'],
  ['Yurt içi gündelik tutarını aşmamak koşuluyla', 'Konaklama süresi otuz günü geçmemek koşuluyla', 'Hastanın aynı odada kalması koşuluyla', 'Sağlık kurulu raporunun her ay yenilenmesi koşuluyla', 'Sosyal Güvenlik Kurumunca ödenecek gündeliklerin yerine', 'Refakatçinin kamu görevlisi olmaması koşuluyla'],
  '6245 s.K. Ek Madde 3/1 uyarınca refakatçilerin ödedikleri konaklama bedelleri, yurt dışında tedavi süresi ile sınırlı olmak ve belgelendirilmek koşuluyla, 5510 sayılı Kanun m. 66 gereği Sosyal Güvenlik Kurumunca ödenecek gündeliklere ilave olarak ve Kurumca her gün için ödenecek yurt dışı gündelik tutarını geçmemek üzere ilgililerin kurumları tarafından ödenir.')

t('6245', 'zor', 'madde', 'Ek Madde 3', [('Ek Madde 3', (3,))],
  K62 + 'yurt dışında tedavi gönderilen hastaların refakatçileri bakımından, Ek Madde 3’ün yürürlüğe girdiği tarihten önceki döneme ilişkin konaklama bedelinin ödenebilmesi için hak sahiplerinin kurumlarına ne kadar süre içinde başvurması gerekir?',
  ['Maddenin yürürlük tarihinden itibaren bir yıl içinde'],
  ['Maddenin yürürlük tarihinden itibaren üç ay içinde', 'Maddenin yürürlük tarihinden itibaren altı ay içinde', 'Maddenin yürürlük tarihinden itibaren iki yıl içinde', 'Maddenin yürürlük tarihinden itibaren beş yıl içinde', 'Maddenin yürürlük tarihinden itibaren otuz gün içinde', 'Tedavinin sona ermesinden itibaren bir yıl içinde'],
  '6245 s.K. Ek Madde 3/3 uyarınca bu madde kapsamındaki geçmiş döneme ilişkin konaklama bedelinin ödenebilmesi için hak sahiplerince maddenin yürürlük tarihinden itibaren bir yıl içinde kurumlarına müracaat edilmesi gerekir; konaklama giderleri tedavi gören kişinin ilgili olduğu kurum tarafından karşılanır.')

t('6245', 'zor', 'madde', 'Geçici Madde 3', [('Geçici Madde 3', (1, 2, 3))],
  K62 + 'dış seyahatlerde yer değiştirme masrafına ilişkin 47 nci madde uyarınca yapılan ödemelerin yeniden değerlendirilmesi sonucunda ilgililere döviz olarak fazla ödendiği tespit edilen miktar, hangi biçimde tahsil olunur?',
  ['Kanunun yayımı tarihindeki kur üzerinden Türk Lirası karşılığı aylık eşit taksitlerle bir yıl zarfında'],
  ['Kanunun yayımı tarihindeki kur üzerinden Türk Lirası karşılığı tek seferde otuz gün içinde', 'Ödeme tarihindeki kur üzerinden aylık eşit taksitlerle iki yıl zarfında', 'Kanunun yayımı tarihindeki kur üzerinden üç eşit taksitle altı ay zarfında', 'Döviz olarak yıllık eşit taksitlerle beş yıl zarfında', 'Sayıştay ilamı kesinleşinceye kadar tahsilat yapılmaksızın', 'Kanunun yayımı tarihindeki kur üzerinden aylıklardan yüzde onluk kesintiyle on yıl zarfında'],
  '6245 s.K. Geçici Madde 3/2 uyarınca döviz olarak fazla ödendiği tespit olunan miktarın Kanunun yayımı tarihindeki kur üzerinden Türk Lirası karşılığı, aylık eşit taksitlerle bir yıl zarfında saymanlıklarca tahsil olunur; değerlendirme sonucunda ilgililere ödeme yapılmaz.')

t('6245', 'zor', 'madde', 'Geçici Madde 5', [('Geçici Madde 5', (1, 6))],
  K62 + 'başka yere naklen ataması yapılıp harcırah talep etmediklerine ilişkin yazılı beyanda bulunmaları gibi belirtilen sebeplerle harcırah ödenmemiş olanlara, başvurmaları durumunda müstahak oldukları harcırah, başvuru tarihinden itibaren ne kadar süre içinde ödenir?',
  ['Üç ay içinde'],
  ['Bir ay içinde', 'İki ay içinde', 'Altı ay içinde', 'Dokuz ay içinde', 'On iki ay içinde', 'On beş gün içinde'],
  '6245 s.K. Geçici Madde 5 uyarınca harcırah ödenmemiş olanlara, kendilerinin veya ölümleri hâlinde kanunî mirasçılarının başvurmaları durumunda, başvuru tarihinden itibaren üç ay içinde müstahak oldukları harcırah ödenir.')

t('6245', 'zor', 'madde', 'Geçici Madde 5', [('Geçici Madde 5', (6,))],
  K62 + 'geçmişe yönelik harcırah ödenmesine ilişkin hükme göre ödeme yapılırken hangi faiz uygulanır?',
  ['Ödendiği yılda yürürlükte olan kanunî faiz oranı'],
  ['Atandıkları yılda yürürlükte olan kanunî faiz oranı', 'Ticari işlerde uygulanan avans faiz oranı', 'Yeniden değerleme oranı', 'Tüketici fiyatları endeksi artış oranı', 'Merkez Bankası reeskont faiz oranı', 'Başvuru tarihindeki mevduat faiz oranı'],
  '6245 s.K. Geçici Madde 5 uyarınca ödeme, ödendiği yılda yürürlükte olan kanunî faiz oranı uygulanmak suretiyle yapılır.')

t('6245', 'zor', 'madde', 'Geçici Madde 6', [('Geçici Madde 6', (1,))],
  K62 + 'düzenleyici ve denetleyici kurumların başkan ve üyeleri ile diğer kurum personeline usulüne uygun yapılan geçici görevlendirmelerde, belirtilen dönemde gündelik, konaklama ve ulaşım giderleri olarak fazla yapılan ödemeler hakkında aşağıdakilerden hangileri uygulanır?',
  ['Borç çıkarılamaz.', 'Çıkarılmış olan borç tutarlarının tahsilinden vazgeçilir.', 'Borç takibi işlemine son verilir.'],
  ['Fazla ödemeler on iki eşit taksitle tahsil edilir.', 'Fazla ödemeler ilgililerin aylıklarından kesilir.', 'Fazla ödemeler kanunî faiziyle geri alınır.', 'Fazla ödemeler Sayıştay ilamıyla tahsil edilir.', 'Fazla ödemeler kurum bütçesine gider yazılır.', 'Fazla ödemeler için ilgililere yazılı uyarı yapılır.'],
  '6245 s.K. Geçici Madde 6 uyarınca düzenleyici ve denetleyici kurumlarda 1/1/2006-27/3/2009 arasında fazla yapılan ödemeler hakkında borç çıkarılamaz, çıkarılmış borç tutarlarının tahsilinden vazgeçilerek borç takibi işlemine son verilir.')

t('6245', 'orta', 'madde', 'm. 62', [('62', (0,))],
  K62 + 'bu Kanuna muhalif diğer hükümlerin durumu aşağıdakilerden hangisidir?',
  ['Bu Kanunla kaldırılmıştır.'],
  ['Kanunun yürürlüğünden iki yıl sonra kaldırılacaktır.', 'Özel kanunlarda uygulanmaya devam eder.', 'Bakanlar Kurulu kararıyla kaldırılabilir.', 'Muhalif hükümler yeni bir düzenleme yapılıncaya kadar uygulanır.', 'Saklı tutulmuştur.', 'Yalnız askeri personel bakımından uygulanır.'],
  '6245 s.K. m. 62 uyarınca sayılan kanunlarla birlikte bu Kanuna muhalif diğer hükümler kaldırılmıştır.')

t('6245', 'orta', 'madde', 'm. 63', [('63', (0,))],
  K62 + 'sayılan kanunların hizalarında gösterilen madde ve fıkralarının hangi hükümleri kaldırılmıştır?',
  ['Harcırah, hayvan mubayaası, hayvan yem bedeli veya bu maksatla zaruri masraf verilmesine ilişkin hükümleri'],
  ['Memur aylıklarına ve zamlarına ilişkin hükümleri', 'Disiplin cezalarına ve zamanaşımına ilişkin hükümleri', 'Emeklilik ikramiyesine ve kıdem tazminatına ilişkin hükümleri', 'Kadro ve unvanlara ilişkin hükümleri', 'İstimlak bedeline ve tapu işlemlerine ilişkin hükümleri', 'Yargılama usulüne ve görevli mahkemeye ilişkin hükümleri'],
  '6245 s.K. m. 63 uyarınca sayılan kanunların hizalarında gösterilen madde ve fıkralarının harcırah, hayvan mubayaası, hayvan yem bedeli veya bu maksatla zaruri masraf verilmesine mütaallik olan hükümleri kaldırılmıştır.')

t('6245', 'orta', 'madde', 'm. 64', [('64', (0,))],
  K62 + 'harcırah mevzuu ile alakalı hükümler hangi kanunlarda yer alabilir?',
  ['Bu Kanuna ek olarak çıkacak kanunlarda'],
  ['Cumhurbaşkanlığı kararnamelerinde', 'Yönetmeliklerde', 'Genelgelerde', 'Bakanlıkların tebliğlerinde', 'Kurumların iç yönergelerinde', 'Belediye meclisi kararlarında'],
  '6245 s.K. m. 64 uyarınca harcırah mevzuu ile alakalı hükümler ancak bu kanuna ek olarak çıkacak kanunlarda yer alır.')

t('6245', 'kolay', 'madde', 'm. 65', [('65', (0,))],
  K62 + 'bu Kanun hangi tarihten itibaren yürürlüktedir?',
  ['1 Mart 1954'],
  ['10 Şubat 1954', '1 Nisan 1954', '10 Mart 1954', '1 Ocak 1955', '1 Mart 1955', '1 Mart 1953'],
  '6245 s.K. m. 65 uyarınca bu Kanun 1 Mart 1954 tarihinden itibaren mer’idir.')

t('6245', 'zor', 'madde', 'm. 66', [('66', (23,))],
  K62 + '27 nci maddeye bağlı (1) sayılı cetvelin açıklamalarına göre, yolculukta müstehak olunan mevki ücretinden daha pahalı mevki ile seyahat edilmesi hâlinde ödeme nasıl yapılır?',
  ['Müstehak olunan mevki ücretinden fazlası ödenmez.'],
  ['Mevkiler arasındaki fark amirin onayıyla ödenir.', 'Mevkiler arasındaki farkın yarısı ödenir.', 'Gerçekleşen yol masrafının tamamı ödenir.', 'Fark tutarı gündeliğe ilave edilerek ödenir.', 'Daha pahalı mevki ile seyahat edilemez.', 'Fark tutarı ilgili kurumun döner sermayesinden ödenir.'],
  '6245 s.K. m. 66 ekli cetvelin 3 numaralı açıklaması uyarınca müstehak oldukları mevki ücretinden fazla bir şey ödenmemek şartıyla daha pahalı mevki ile seyahat edilebilir.')

t('6245', 'zor', 'madde', 'm. 66', [('66', (25,))],
  K62 + '27 nci maddeye bağlı (1) sayılı cetvelin açıklamalarına göre özel otomobilleriyle seyahat edenlere ödeme bakımından aşağıdakilerden hangisi doğrudur?',
  ['Müstehak oldukları taşıt ücreti ile bu taşıta göre geçecek günler için verilmesi gereken gündelikten fazla ödeme yapılmaz.'],
  ['Özel otomobilin yakıt gideri belgelendirilmeksizin tam olarak ödenir.', 'Gündelik ödenmez, yalnızca yakıt bedeli ödenir.', 'Müstehak oldukları taşıt ücretinin iki katı ödenir.', 'Gündeliğe ek olarak otomobil kullanım bedeli ödenir.', 'Özel otomobille seyahat edenlere herhangi bir ödeme yapılamaz.', 'Taşıt ücreti ödenir ancak gündelik ödemesi ertelenir.'],
  '6245 s.K. m. 66 ekli cetvelin 5 numaralı açıklaması uyarınca özel otomobilleriyle seyahat edenlere, müstehak oldukları taşıt ücreti ile bu taşıta göre geçecek günler için verilmesi gereken gündelikten fazla ödeme yapılmaz.')

# ===================== 7126 =====================
t('7126', 'orta', 'madde', 'm. 4', [('4', (0,))],
  K71 + 'kanunun şümulüne giren hizmet ve faaliyetlerin İçişleri Bakanlığında planlanması ve icrası sırasında diğer bakanlıklarla işbirliği ve karşılıklı yardım hususları nasıl tespit olunur?',
  ['Cumhurbaşkanınca çıkarılan yönetmelik ile'],
  ['İçişleri Bakanlığınca çıkarılan genelge ile', 'Valiliklerce çıkarılan talimat ile', 'Belediye meclisi kararı ile', 'Sayıştay Başkanlığı kararı ile', 'Bakanlıklar arası protokol ile', 'Türkiye Büyük Millet Meclisi kararı ile'],
  '7126 s.K. m. 4 uyarınca işbirliği ve karşılıklı yardım hususları Cumhurbaşkanınca çıkarılan yönetmelik ile tespit olunur.')

t('7126', 'orta', 'madde', 'm. 10', [('10', (1,))],
  K71 + 'mahallin en büyük mülkiye amiri sivil savunma hizmetlerinin planlanması ve karşılıklı yardım hususlarında kimlerle iş birliği yapar?',
  ['Mahallin garnizon kumandanı, yoksa en büyük askeri amiri ile'],
  ['Mahallin belediye başkanı ile', 'Mahallin en büyük emniyet amiri ile', 'İl jandarma komutanı ile', 'Mahallin Cumhuriyet başsavcısı ile', 'İl sağlık müdürü ile', 'Mahallin en büyük mali amiri ile'],
  '7126 s.K. m. 10 uyarınca mahallin en büyük mülkiye amiri, mahallin garnizon kumandanı ve yoksa en büyük askeri amiri ile iş birliği yapar.')

t('7126', 'zor', 'vaka-yorum', 'm. 10', [('10', (1,))],
  'Bir ilde sivil savunma hizmetlerinin planlanmasında askeri makamların yardımı gündeme gelmiştir.\n**7126 sayılı Kanuna göre askeri makamlarca sivil savunmaya yapılacak yardımlarda aşağıdakilerden hangisi gözönünde tutulur?**',
  ['Muharebe görevinin aksatılmaması'],
  ['Yardımın bedelinin il özel idaresince ödenmesi', 'Yardımın belediye başkanının onayına bağlanması', 'Yardımın yalnızca barış zamanında yapılması', 'Yardımın Cumhurbaşkanlığınca sınırlandırılması', 'Yardım talebinin yazılı olarak yenilenmesi', 'Yardımın garnizon dışına çıkarılmaması'],
  '7126 s.K. m. 10 uyarınca askeri makamlarca sivil savunmaya yapılacak yardımlarda muharebe görevinin aksatılmaması gözönünde tutulur.')

t('7126', 'orta', 'madde', 'm. 21', [('21', (0,))],
  K71 + 'hassas bölgeler içerisinde bulunan il ve ilçelerdeki sivil savunma teşkilat, tesisat, vasıta, hizmet ve faaliyetlerini planlamak ve gerçekleştirmekle yükümlü olanlar kimlerdir?',
  ['İlgili il ve ilçelerin valileri ve kaymakamları'],
  ['Belediye başkanları ve muhtarlar', 'İl emniyet müdürleri ve jandarma komutanları', 'İl özel idare genel sekreterleri', 'Garnizon komutanları', 'İl sağlık müdürleri ve hastane başhekimleri', 'Cumhuriyet başsavcıları ve sulh ceza hâkimleri'],
  '7126 s.K. m. 21 uyarınca hassas bölgeler içerisinde bulunan vilayet ve kazaların vali ve kaymakamları, sivil savunma teşkilat, tesisat, vasıta, hizmet ve faaliyetlerini planlamak ve gerçekleştirmekle mükelleftir; bunları her safhada icra, takip ve murakabe etmeye de salahiyetlidirler.')

t('7126', 'orta', 'madde', 'm. 22', [('22', (0,))],
  K71 + 'resmî daire, müessese ve teşekküllerle belediyeler ve özel müessese ve teşekküllerin, sivil savunma hizmet ve faaliyetlerinin planlanması ve yürütülmesi sırasındaki yükümlülüğü aşağıdakilerden hangisidir?',
  ['Sivil savunma bakımından yapılan işbirliği ve yardım isteklerini yerine getirmek'],
  ['Yardım isteklerini bedel karşılığında değerlendirmek', 'Yardım isteklerini mahalli mülki amirin onayına sunmak', 'Yardım isteklerini kendi bütçe imkânları ölçüsünde karşılamak', 'İşbirliği taleplerini Cumhurbaşkanlığına bildirmek', 'Yardım taleplerini gönüllülük esasına göre değerlendirmek', 'Yardım taleplerini yargı kararına bağlamak'],
  '7126 s.K. m. 22 uyarınca bu kuruluşlar, sivil savunma bakımından vaki işbirliği ve yardım isteklerini yerine getirmekle mükelleftir.')

t('7126', 'kolay', 'madde', 'm. 31', [('31', (1,))],
  K71 + 'Sivil Savunma Teşkilatı hangi teşkilatlardan ibarettir?',
  ['Merkez ve taşra teşkilatından'],
  ['Merkez, taşra ve yurt dışı teşkilatından', 'Merkez ve bölge teşkilatından', 'Merkez, bölge ve mahalli teşkilattan', 'Merkez teşkilatı ve gönüllü teşkilatından', 'Taşra ve gönüllü teşkilatından', 'Merkez, taşra ve askeri teşkilattan'],
  '7126 s.K. m. 31 uyarınca Sivil Savunma Teşkilatı, merkez ve taşra teşkilatından ibarettir.')

t('7126', 'orta', 'madde', 'm. 33', [('33', (1, 2, 3))],
  K71 + 'aşağıdakilerden hangileri sivil savunma mahalli kuvvetleri arasında sayılmıştır?',
  ['Şehir ve kasaba sivil savunma teşkilleri', 'Korunma kılavuzları', 'Resmî ve hususi müesseselerin sivil savunma teşkilleri'],
  ['Hassas bölge muhafız birlikleri', 'Gönüllü arama kurtarma dernekleri', 'İl özel idare itfaiye birlikleri', 'Jandarma komuta kademeleri', 'Askeri garnizon birlikleri', 'Belediye zabıta teşkilatı'],
  '7126 s.K. m. 33 uyarınca sivil savunma mahalli kuvvetleri; şehir ve kasaba sivil savunma teşkilleri ile korunma kılavuzlarından ve resmî ve hususi müesseselerin sivil savunma teşkillerinden ibarettir.')

t('7126', 'orta', 'vaka-yorum', 'm. 42', [('42', (0,))],
  'Hassas bölgede halkın mal ve can emniyetini sağlamak üzere kurulacak bir sivil savunma tesisi için özel kişiye ait bir taşınmaza ihtiyaç duyulmuştur.\n**7126 sayılı Kanuna göre bu taşınmaz bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Taşınmaz istimlak edilebilir.'],
  ['Taşınmaz kiralama yoluyla edinilebilir ancak istimlak edilemez.', 'Taşınmaz belediyeye devredilmeden kullanılamaz.', 'Taşınmaz malikinin rızası olmaksızın edinilemez.', 'Taşınmaz geçici olarak müsadere edilebilir.', 'Taşınmaz bedelsiz olarak tahsis edilebilir.', 'Taşınmaz ancak Cumhurbaşkanı kararıyla istimlak edilebilir.'],
  '7126 s.K. m. 42 uyarınca halkın mal ve can emniyetini sağlamak maksadıyla hassas bölgelerde vücuda getirilecek sivil savunma tesisleri için lüzumlu gayrimenkuller istimlak edilebilir.')

t('7126', 'orta', 'madde', 'm. 47', [('47', (1,))],
  K71 + 'tatbiki ilan olunan sivil savunma tedbirlerine riayet etmeyen vatandaşlar ile resmî veya hususi daire, müessese ve teşekküllerin mesul amirleri hakkında, fiilleri suç oluşturmadığı takdirde hangi yaptırım uygulanır?',
  ['Kabahatler Kanununun 32 nci maddesine göre idarî para cezası verilir.'],
  ['Disiplin cezası verilir.', 'Altı aya kadar hapis cezası verilir.', 'Tazminat ödemeye mahkûm edilir.', 'Yazılı uyarı yapılır ve işlem yapılmaz.', 'Mal varlığı değerlerine el konulur.', 'Faaliyet izni iptal edilir.'],
  '7126 s.K. m. 47 uyarınca ilan olunan sivil savunma tedbirlerine riayet etmeyenlere, fiilleri suç oluşturmadığı takdirde Kabahatler Kanununun 32 nci maddesine göre idarî para cezası verilir.')

t('7126', 'zor', 'madde', 'm. 47', [('47', (1,))],
  K71 + 'ilan olunan sivil savunma tedbirlerine uyulmaması hâlinde idarî para cezası verilebilecek olanlar arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Vatandaşlar', 'Resmî daire, müessese ve teşekküllerin mesul amirleri', 'Hususi daire, müessese ve teşekküllerin mesul amirleri'],
  ['Askeri birliklerin komutanları', 'Siyasi parti genel başkanları', 'Vali ve kaymakamlar', 'Cumhuriyet savcıları', 'Sivil savunma uzmanları', 'Yabancı misyon mensupları'],
  '7126 s.K. m. 47 uyarınca tedbirlere riayet etmeyen bütün vatandaşlarla resmî veya hususi daire, müessese ve teşekküllerin mesul amirlerine idarî para cezası verilir.')

t('7126', 'zor', 'madde', 'm. 53', [('53', (1,))],
  K71 + 'hassas bölgelerde 13 üncü maddede yazılı mükelleflerin listesinde olan değişiklikleri merciine haber vermeyen mahalle ve köy muhtarları hakkında idarî para cezası verilebilmesi için haber verme süresi kaç gündür?',
  ['Otuz gün'],
  ['Yedi gün', 'On beş gün', 'Kırk beş gün', 'Altmış gün', 'Doksan gün', 'Üç gün'],
  '7126 s.K. m. 53 uyarınca mükelleflerin tam listesini talep vukuunda ilgili makamlara bildirmeyenlerle değişiklikleri otuz gün içinde merciine haber vermeyen mahalle ve köy muhtarları hakkında idarî para cezası verilir.')

t('7126', 'orta', 'madde', 'm. 53', [('53', (2,))],
  K71 + 'bu Kanunda yazılı olan idarî para cezalarını kim verir?',
  ['Mahallî mülkî amir'],
  ['Sulh ceza hâkimi', 'Cumhuriyet savcısı', 'İdare mahkemesi', 'Belediye encümeni', 'İl genel meclisi', 'Mahallin en büyük askeri amiri'],
  '7126 s.K. m. 53/2 uyarınca bu Kanunda yazılı olan idarî para cezaları mahallî mülkî amir tarafından verilir.')

t('7126', 'orta', 'madde', 'm. 57', [('57', (0,))],
  K71 + 'Kanunda yazılı suçları seferde veya fevkalade hallerde işleyenler hakkında verilecek ceza nasıl artırılır?',
  ['İki misli artırılır.'],
  ['Yarı oranında artırılır.', 'Üçte bir oranında artırılır.', 'Üç misli artırılır.', 'Dört misli artırılır.', 'Üçte iki oranında artırılır.', 'Beş misli artırılır.'],
  '7126 s.K. m. 57 uyarınca Kanunda yazılı suçları seferde veya fevkalade hallerde işleyenler hakkında verilecek ceza iki misli artırılır.')

t('7126', 'zor', 'madde', 'm. 59', [('59', (0,))],
  K71 + 'bu kanunun yürürlüğe girdiği tarihten itibaren yürürlükten kaldırılan kanunlar arasında aşağıdakilerden hangileri yer alır?',
  ['3502 sayılı Hava Taarruzlarına Karşı Korunma Kanunu', '3992 sayılı Kanun', '4656 sayılı şehir, kasaba ve köylerin tahliye veya seyrekleştirilmesi hakkındaki kanun'],
  ['1624 sayılı Dahiliye Vekaleti Teşkilat Kanunu', '3656 sayılı Devlet memurları aylıklarının tevhit ve teadülüne dair Kanun', '4445 sayılı Kanun', '3659 sayılı Kanun', '5728 sayılı Kanun', '3046 sayılı Kanun'],
  '7126 s.K. m. 59 uyarınca 3502 sayılı Hava Taarruzlarına Karşı Korunma Kanunu, buna ek 5593 sayılı Kanunun 1 ve 2 nci maddeleri, 3992 sayılı Kanun ve 4656 sayılı kanun mer’iyetten kaldırılmıştır; 1624 sayılı Kanun kaldırılmamış, ona ek kanunlarla kurulan teşkilat kaldırılmıştır.')

t('7126', 'kolay', 'madde', 'm. 61', [('61', (0,))],
  K71 + 'bu Kanun hangi tarihte mer’iyete girer?',
  ['28 Şubat 1959'],
  ['20 Eylül 1960', '28 Şubat 1960', '1 Mart 1959', '21 Ekim 1960', '28 Ocak 1959', '1 Ocak 1959'],
  '7126 s.K. m. 61 uyarınca bu Kanun 28 Şubat 1959 tarihinde mer’iyete girer.')

t('7126', 'orta', 'madde', 'Ek Madde 4', [('Ek Madde 4', (1,))],
  K71 + 'Sivil Savunma Teşkilatı kadrolarına tercihan kimler tayin olunur?',
  ['Emekli subaylar'],
  ['Emekli astsubaylar', 'Emekli polis memurları', 'Emekli öğretmenler', 'Emekli sağlık personeli', 'Emekli jandarma uzman çavuşları', 'Gönüllü sivil savunma ekipleri üyeleri'],
  '7126 s.K. Ek Madde 4 uyarınca Sivil Savunma Teşkilatı kadrolarına tercihan emekli subaylar tayin olunur.')

t('7126', 'zor', 'madde', 'Ek Madde 6', [('Ek Madde 6', (1, 3))],
  K71 + 'sivil savunma personelinin terfi, nakil, cezalandırma ve denetlenmeleri hangi düzenleme ile tespit olunur?',
  ['İçişleri Bakanlığınca hazırlanacak tüzükle'],
  ['Cumhurbaşkanlığı genelgesiyle', 'Valiliklerce çıkarılacak yönergeyle', 'Yüksek Disiplin Kurulu kararıyla', 'Sayıştay Başkanlığı tebliğiyle', 'İlgili kamu kurumlarınca hazırlanacak yönetmelikle', 'Belediye meclisi kararıyla'],
  '7126 s.K. Ek Madde 6/3 uyarınca sivil savunma personelinin terfi, nakil, cezalandırma ve denetlenmeleri İçişleri Bakanlığınca hazırlanacak tüzükle tespit olunur.')

t('7126', 'zor', 'madde', 'Ek Madde 6', [('Ek Madde 6', (1,))],
  K71 + 'sivil savunma kadrolarına personel atamaları kimler tarafından yapılır?',
  ['İlgili kamu kurum ve kuruluşları'],
  ['Valilikler', 'Sayıştay Başkanlığı', 'Mahallî mülkî amirler', 'Garnizon komutanlıkları', 'Belediye başkanlıkları', 'Cumhurbaşkanlığı İdari İşler Başkanlığı'],
  '7126 s.K. Ek Madde 6/1 uyarınca bu Kanun hükümlerine göre ihdas edilen sivil savunma kadrolarına personel atamaları ilgili kamu kurum ve kuruluşlarınca yapılır.')

t('7126', 'orta', 'madde', 'Ek Madde 7', [('Ek Madde 7', (1,))],
  K71 + 'sivil savunma personelinin görev, yetki ve sorumlulukları ile iş bölümüne göre unvanları hangi düzenlemede belirtilir?',
  ['İçişleri Bakanlığınca yapılacak bir yönetmelikte'],
  ['Cumhurbaşkanlığı kararnamesinde', 'Bütçe kanununda', 'Valiliklerce çıkarılacak talimatta', 'Sayıştay genelgesinde', 'Belediye meclisi kararında', 'Garnizon komutanlığı emrinde'],
  '7126 s.K. Ek Madde 7 uyarınca sivil savunma personelinin görev, yetki ve sorumlulukları ile iş bölümüne göre unvanları ve diğer hususlar İçişleri Bakanlığınca yapılacak bir yönetmelikte belirtilir.')

t('7126', 'orta', 'madde', 'Ek Madde 8', [('Ek Madde 8', (1,))],
  K71 + 'gönüllü kişi ve kuruluşların sivil savunma hizmetlerine katılımı hangi esaslar çerçevesinde gerçekleşir?',
  ['İçişleri Bakanlığınca belirlenecek esaslar çerçevesinde sivil savunma teşkilatının eşgüdümünde'],
  ['Valiliklerce belirlenecek esaslar çerçevesinde belediyelerin eşgüdümünde', 'Gönüllü kuruluşların kendi tüzükleri çerçevesinde bağımsız olarak', 'Cumhurbaşkanlığınca belirlenecek esaslar çerçevesinde garnizonların eşgüdümünde', 'Sayıştayca belirlenecek esaslar çerçevesinde il özel idarelerinin eşgüdümünde', 'Mahallî mülkî amirin onayı çerçevesinde muhtarlıkların eşgüdümünde', 'Kızılay Genel Merkezince belirlenecek esaslar çerçevesinde'],
  '7126 s.K. Ek Madde 8 uyarınca gönüllü kişi ve kuruluşlar İçişleri Bakanlığınca belirlenecek esaslar çerçevesinde sivil savunma teşkilatının eşgüdümünde sivil savunma hizmetlerine katılabilirler.')

t('7126', 'orta', 'madde', 'Ek Madde 9', [('Ek Madde 9', (1,))],
  K71 + 'kamu kurum ve kuruluşları ile özel kuruluşların yangınla mücadele bakımından yükümlülükleri arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Mevcut personelden yangın ekipleri kurmak', 'Yangın önleme ve söndürme planlarını hazırlamak', 'Kuruluşun özelliğine göre gerekli araç, gereç ve malzemeyi hazır bulundurmak'],
  ['Yangın sigortası yaptırmak', 'İtfaiye teşkilatı kurmak', 'Yangın tatbikatını her ay yapmak', 'Yangın eğitimini belediyeden satın almak', 'Yangın raporunu Cumhurbaşkanlığına sunmak', 'Yangın söndürme gönüllülerini maaşa bağlamak'],
  '7126 s.K. Ek Madde 9/1 uyarınca kamu kurum ve kuruluşları ile özel kuruluşlar mevcut personelden ekiplerini kurmak, yangın önleme ve söndürme planlarını hazırlamak ve kuruluşun özelliğine göre gerekli araç, gereç ve malzemeyi hazır bulundurmak zorundadır.')

t('7126', 'orta', 'madde', 'Ek Madde 9', [('Ek Madde 9', (2,))],
  K71 + 'yangınla mücadeleye ilişkin hususların uygulanması hangi düzenlemeyle belirlenir?',
  ['Cumhurbaşkanınca çıkarılan yönetmelikle'],
  ['İçişleri Bakanlığı genelgesiyle', 'Valilik kararıyla', 'Belediye meclisi kararıyla', 'Orman Genel Müdürlüğü tebliğiyle', 'Kanun hükmünde kararnameyle', 'Sayıştay kararıyla'],
  '7126 s.K. Ek Madde 9/2 uyarınca bu maddenin uygulanmasına ilişkin hususlar Cumhurbaşkanınca çıkarılan yönetmelikle düzenlenir.')

t('7126', 'zor', 'madde', 'Ek Madde 10', [('Ek Madde 10', (1,))],
  K71 + 'illerde yapılacak arama, kurtarma ve haberleşme hizmetlerinin giderlerinin karşılanması için hangi bütçelere yeterli ödenek konulur?',
  ['İl özel idare bütçelerine'],
  ['Belediye bütçelerine', 'Genel bütçeye', 'Valilik döner sermaye bütçelerine', 'Sayıştay bütçesine', 'Mahalli mülki amirlik bütçelerine', 'Muhtarlık bütçelerine'],
  '7126 s.K. Ek Madde 10 uyarınca illerde yapılacak arama, kurtarma ve haberleşme hizmetlerinin gerektirdiği giderlerin karşılanması için il özel idare bütçelerine yeterli ödenek konulur.')

t('7126', 'zor', 'madde', 'Ek Madde 12', [('Ek Madde 12', (2,))],
  K71 + 'sivil savunma arama ve kurtarma hizmetlerinde çalıştırılacak personel ne kadar süreyle sözleşme yaparak göreve başlar ve sonraki yıllık sözleşmeler en çok hangi yaşa kadar uzatılabilir? Aşağıdakilerden hangisi __sırasıyla__ doğrudur?',
  ['Bir yıl, kırk beş yaş'],
  ['İki yıl, kırk beş yaş', 'Bir yıl, elli yaş', 'Üç yıl, kırk yaş', 'Bir yıl, kırk yaş', 'Altı ay, kırk beş yaş', 'İki yıl, elli yaş'],
  '7126 s.K. Ek Madde 12/2 uyarınca arama ve kurtarma hizmetlerinde çalıştırılacak personel 1 yıl süreyle sözleşme yaparak göreve başlar; görevlerine devam etmeleri uygun görülenlerin sözleşmeleri birer yıllık yapılmak kaydıyla azami 45 yaşına girdikleri tarihe kadar uzatılabilir.')

t('7126', 'zor', 'madde', 'Ek Madde 12', [('Ek Madde 12', (4,))],
  K71 + 'sözleşme süresini bitirip ayrılan arama ve kurtarma personeline verilen ikramiye hesabında en çok kaç yıllık hizmet süresi dikkate alınır?',
  ['On yıl'],
  ['Beş yıl', 'Yedi yıl', 'Onbeş yıl', 'Yirmi yıl', 'Otuz yıl', 'Üç yıl'],
  '7126 s.K. Ek Madde 12/4 uyarınca ikramiye hesabında 10 yıldan fazla olan süreler dikkate alınmaz.')

# ===================== 5176 (Etik Davranış İlkeleri Yönetmeliği) =====================
t('5176', 'orta', 'madde', 'm. 1', [('1', (0,))],
  K76 + 'aşağıdakilerden hangileri Yönetmeliğin amaçları arasında __sayılmamıştır__?',
  ['Kamu görevlilerine uygulanacak disiplin cezalarını belirlemek', 'Kamu görevlilerinin mali ve sosyal haklarını düzenlemek', 'Kamu görevlilerinin atanma şartlarını belirlemek'],
  ['Kamuda etik kültürünü yerleştirmek', 'Kamu görevlilerinin uymaları gereken etik davranış ilkelerini belirlemek', 'Kamu yönetimine halkın güvenini artırmak', 'Toplumu kamu görevlilerinden beklemeye hakkı olduğu davranışlar konusunda bilgilendirmek', 'Kurula başvuru usul ve esaslarını düzenlemek', 'Kamu görevlilerine etik ilkelere uygun davranış göstermeleri açısından yardımcı olmak'],
  'Etik Yönetmeliği m. 1 uyarınca amaç; kamuda etik kültürünü yerleştirmek, etik davranış ilkelerini belirlemek, kamu görevlilerine yardımcı olmak, kamu yönetimine halkın güvenini artırmak, toplumu bilgilendirmek ve Kurula başvuru usul ve esaslarını düzenlemektir. Disiplin cezası, mali haklar ve atanma şartları amaçlar arasında yoktur.')

t('5176', 'orta', 'madde', 'm. 3', [('3', (0,))],
  K76 + 'Yönetmelik, 5176 sayılı Kanunun hangi maddelerine dayanılarak hazırlanmıştır?',
  ['3 ve 7 nci maddeleri'],
  ['1 ve 2 nci maddeleri', '2 ve 5 inci maddeleri', '4 ve 6 ncı maddeleri', '5 ve 8 inci maddeleri', '6 ve 9 uncu maddeleri', '7 ve 10 uncu maddeleri'],
  'Etik Yönetmeliği m. 3 uyarınca Yönetmelik, 5176 sayılı Kanunun 3 ve 7 nci maddelerine dayanılarak hazırlanmıştır.')

t('5176', 'orta', 'madde', 'm. 4', [('4', (6,))],
  K76 + '“başvuru sahibi” aşağıdakilerden hangisini ifade eder?',
  ['Kanun kapsamında başvuru hakkını kullanarak Kurula veya yetkili disiplin kurullarına başvuran gerçek kişileri'],
  ['Kanun kapsamında Kurula başvuran tüzel kişileri', 'Kurul tarafından resen incelenen kamu görevlilerini', 'Kurum ve kuruluşlar adına başvuruda bulunan yöneticileri', 'Disiplin kuruluna sevk edilen kamu görevlilerini', 'Kurula veya mahkemelere başvuran gerçek ve tüzel kişileri', 'Kurulun raportörlüğünü yapan kamu görevlilerini'],
  'Etik Yönetmeliği m. 4/f uyarınca başvuru sahibi, Kanun kapsamında başvuru hakkını kullanarak Kurula veya yetkili disiplin kurullarına başvuran gerçek kişileri ifade eder.')

t('5176', 'zor', 'madde', 'm. 4', [('4', (7,))],
  K76 + '“bilgi” aşağıdakilerden hangisini ifade eder?',
  ['Kurum ve kuruluşların kayıtlarında yer alan, 5176 sayılı Kanun kapsamında yapılacak inceleme ve araştırmalara ilişkin her türlü veriyi'],
  ['Kurum ve kuruluşların sahip oldukları, inceleme ve araştırmalarla ilgili yazılı, basılı veya çoğaltılmış dosya ve evrakı', 'Kurulun kayıtlarında yer alan, başvuru sahibine ilişkin her türlü veriyi', 'Kurul üyelerinin inceleme sırasında tuttuğu kişisel notları', 'Kurum ve kuruluşların kayıtlarında yer alan disiplin soruşturmalarına ilişkin her türlü veriyi', 'Başvuru sahibinin dilekçesinde belirttiği beyanları', 'Kurum ve kuruluşların personeline ilişkin özlük kayıtlarını'],
  'Etik Yönetmeliği m. 4/g uyarınca bilgi, kurum ve kuruluşların kayıtlarında yer alan 5176 sayılı Kanun kapsamında yapılacak inceleme ve araştırmalara ilişkin her türlü veridir. Yazılı, basılı veya çoğaltılmış dosya ve evrak ise “belge” tanımına girer.')

t('5176', 'orta', 'madde', 'm. 7', [('7', (0,))],
  K76 + 'kamu kurum ve kuruluşlarının yöneticileri ve diğer personelinin hizmet standartlarına uyma ilkesi bakımından yükümlülükleri arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Kamu hizmetlerini belirlenen standartlara ve süreçlere uygun şekilde yürütmek', 'Hizmetten yararlananlara gerekli açıklayıcı bilgileri vermek', 'Hizmetten yararlananları hizmet süreci boyunca aydınlatmak'],
  ['Hizmetten yararlananlara bilgiyi talep etmeleri hâlinde vermek', 'Hizmetten yararlananlardan gerekçeli talep belgesi istemek', 'Hizmeti başvuru sırasına bakılmaksızın yürütmek', 'Hizmet süreci tamamlandıktan sonra bilgilendirme yapmak', 'Hizmeti amirin kişisel tercihlerine göre yürütmek', 'Kurum standartlarını her yıl yeniden belirlemek'],
  'Etik Yönetmeliği m. 7 uyarınca yöneticiler ve diğer personel, kamu hizmetlerini belirlenen standartlara ve süreçlere uygun şekilde yürütür; hizmetten yararlananlara gerekli açıklayıcı bilgileri vererek onları hizmet süreci boyunca aydınlatır.')

t('5176', 'kolay', 'madde', 'm. 8', [('8', (0,))],
  K76 + 'kamu görevlileri, çalıştıkları kurum veya kuruluşun amaçlarına ve misyonuna uygun davranırken hangi doğrultuda hareket ederler?',
  ['Ülkenin çıkarları, toplumun refahı ve kurumlarının hizmet idealleri doğrultusunda'],
  ['Amirlerinin kişisel tercihleri ve kurumun gelir hedefleri doğrultusunda', 'Kurumun mali çıkarları ve personelin sosyal hakları doğrultusunda', 'Meslek örgütlerinin beklentileri ve kamuoyu yoklamaları doğrultusunda', 'Siyasi otoritenin talepleri ve idarenin takdiri doğrultusunda', 'Yerel yönetimlerin öncelikleri ve bölgesel kalkınma hedefleri doğrultusunda', 'Hizmetten yararlananların bireysel istekleri doğrultusunda'],
  'Etik Yönetmeliği m. 8 uyarınca kamu görevlileri, ülkenin çıkarları, toplumun refahı ve kurumlarının hizmet idealleri doğrultusunda hareket ederler.')

t('5176', 'orta', 'vaka-yorum', 'm. 9', [('9', (0,))],
  'Bir kamu görevlisi, hizmetten yararlanmak için başvuran bir vatandaşa siyasi düşüncesi nedeniyle diğer başvuranlardan farklı muamele yapmıştır.\n**Bu davranış, Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik’teki hangi ilkeye aykırıdır?**',
  ['Dürüstlük ve tarafsızlık'],
  ['Savurganlıktan kaçınma', 'Amaç ve misyona bağlılık', 'Hizmet standartlarına uyma', 'Kamu mallarının ve kaynaklarının kullanımı', 'Eski kamu görevlileriyle ilişkiler', 'Personeli bilgilendirme'],
  'Etik Yönetmeliği m. 9/1 uyarınca kamu görevlileri hizmetlerden yararlandırmada dil, din, felsefi inanç, siyasi düşünce, ırk, cinsiyet ve benzeri sebeplerle ayrım yapamazlar; bu durum dürüstlük ve tarafsızlık ilkesine aykırıdır.')

t('5176', 'orta', 'madde', 'm. 9', [('9', (1,))],
  K76 + 'kamu görevlileri takdir yetkilerini nasıl kullanırlar?',
  ['Kamu yararı ve hizmet gerekleri doğrultusunda, keyfilikten uzak, tarafsızlık ve eşitlik ilkelerine uygun olarak'],
  ['Kurum yararı ve amir beklentileri doğrultusunda, esnek ve gerektiğinde ayrıcalıklı olarak', 'Hizmetten yararlananların talepleri doğrultusunda, hızlı ve gerekçesiz olarak', 'Kamu yararı doğrultusunda, kıdem ve unvan farklarını gözeterek', 'Kurumsal etik ilkeler doğrultusunda, önceki uygulamalara bağlı kalarak', 'Üst yöneticinin sözlü talimatı doğrultusunda, öncelik sırasını belirleyerek', 'Hizmet gerekleri doğrultusunda, siyasi tercihleri dikkate alarak'],
  'Etik Yönetmeliği m. 9/2 uyarınca kamu görevlileri takdir yetkilerini, kamu yararı ve hizmet gerekleri doğrultusunda, her türlü keyfilikten uzak, tarafsızlık ve eşitlik ilkelerine uygun olarak kullanırlar.')

t('5176', 'zor', 'madde', 'm. 9', [('9', (2,))],
  K76 + 'kamu görevlilerinin yapamayacakları davranışlar arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Gerçek veya tüzel kişilere öncelikli, ayrıcalıklı ve taraflı muamele yapmak', 'Herhangi bir siyasi parti, kişi veya zümrenin yararını veya zararını hedef alan davranışta bulunmak', 'Kamu makamlarının mevzuata uygun politika, karar ve eylemlerini engellemek'],
  ['Takdir yetkisini kamu yararı doğrultusunda kullanmak', 'Hizmetten yararlananlara eşit davranmak', 'Görevini yasallık ilkesine göre yürütmek', 'İnsan hak ve özgürlüklerini gözetmek', 'Fırsat eşitliğini sağlayıcı uygulamalar yapmak', 'Mevzuata uygun politikaların uygulanmasına yardımcı olmak'],
  'Etik Yönetmeliği m. 9/3 uyarınca kamu görevlileri, gerçek veya tüzel kişilere öncelikli, ayrıcalıklı, taraflı ve eşitlik ilkesine aykırı muamele yapamaz, siyasi parti, kişi veya zümrenin yararını ya da zararını hedef alan davranışta bulunamaz ve kamu makamlarının mevzuata uygun politika, karar ve eylemlerini engelleyemez.')

t('5176', 'orta', 'vaka-yorum', 'm. 11', [('11', (0,))],
  'Bir kurumda başvuruda bulunan vatandaşın talebi, görevlinin yetkisi dışında kalmaktadır.\n**Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik’e göre görevli ne yapmalıdır?**',
  ['Nazik ve saygılı davranarak vatandaşı ilgili birime veya yetkiliye yönlendirmelidir.'],
  ['Başvuruyu işleme almaksızın iade etmelidir.', 'Konuyu kendi takdirine göre sonuçlandırmalıdır.', 'Vatandaştan yazılı başvuru isteyerek görüşmeyi sonlandırmalıdır.', 'Konuyu Kamu Görevlileri Etik Kuruluna bildirmelidir.', 'Vatandaşı kurumdan ayrılmaya davet etmelidir.', 'Talebi amirin dönüşüne kadar bekletmelidir.'],
  'Etik Yönetmeliği m. 11 uyarınca kamu görevlileri hizmetten yararlananlara karşı nazik ve saygılı davranır, gerekli ilgiyi gösterir; konu yetkilerinin dışındaysa ilgili birime veya yetkiliye yönlendirir.')

t('5176', 'orta', 'madde', 'm. 16', [('16', (0,))],
  K76 + 'kamu görevlilerinin kamu bina ve taşıtları ile diğer kamu malları ve kaynaklarına ilişkin yükümlülükleri arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Kamusal amaçlar ve hizmet gerekleri dışında kullanmamak ve kullandırmamak', 'Kamu mallarını ve kaynaklarını korumak', 'Her an hizmete hazır halde bulundurmak için gerekli tedbirleri almak'],
  ['Mesai saati dışında kişisel işlerde kullanmak', 'Kullanım bedelini ödemek koşuluyla özel amaçla kullanmak', 'Yakınlarının kullanımına açmak', 'Kullanım kayıtlarını tutmaktan kaçınmak', 'Bakım yükümlülüğünü teknik personele bırakmak', 'Kullanımı amirin takdirine bırakmak'],
  'Etik Yönetmeliği m. 16 uyarınca kamu görevlileri kamu mallarını kamusal amaçlar ve hizmet gerekleri dışında kullanamaz ve kullandıramaz, bunları korur ve her an hizmete hazır halde bulundurmak için gerekli tedbirleri alırlar.')

t('5176', 'kolay', 'madde', 'm. 17', [('17', (0,))],
  K76 + 'kamu görevlileri mesai süresini, kamu mallarını, kaynaklarını, işgücünü ve imkânlarını kullanırken nasıl davranırlar?',
  ['Etkin, verimli ve tutumlu'],
  ['Hızlı, esnek ve tasarruflu', 'Etkin, güvenli ve gizli', 'Verimli, esnek ve görünür', 'Planlı, ölçülü ve şeffaf', 'Titiz, hızlı ve ekonomik', 'Tarafsız, eşit ve ölçülü'],
  'Etik Yönetmeliği m. 17 uyarınca kamu görevlileri israf ve savurganlıktan kaçınır; mesai süresini, kamu mallarını, kaynaklarını, işgücünü ve imkânlarını kullanırken etkin, verimli ve tutumlu davranırlar.')

t('5176', 'zor', 'vaka-yorum', 'm. 18', [('18', (0,))],
  'Bir daire müdürü, yetkisi bulunmadığı hâlde basına kurumu adına tazminat ödeneceğine dair taahhütte bulunmuş ve gerçek dışı beyanat vermiştir.\n**Bu davranış, Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik’teki hangi ilkeye aykırıdır?**',
  ['Bağlayıcı açıklamalar ve gerçek dışı beyan'],
  ['Hizmet standartlarına uyma', 'Savurganlıktan kaçınma', 'Nezaket ve saygı', 'Yöneticilerin hesap verme sorumluluğu', 'Bilgi verme, saydamlık ve katılımcılık', 'Eski kamu görevlileriyle ilişkiler'],
  'Etik Yönetmeliği m. 18 uyarınca kamu görevlileri yetkilerini aşarak çalıştıkları kurumlarını bağlayıcı açıklama, taahhüt, vaat veya girişimlerde bulunamaz, aldatıcı ve gerçek dışı beyanat veremezler.')

t('5176', 'orta', 'madde', 'm. 18', [('18', (0,))],
  K76 + 'kamu görevlilerinin yetkilerini aşarak çalıştıkları kurumlarını bağlayacak biçimde yapamayacakları işlemler arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Taahhütte bulunmak', 'Vaatte bulunmak', 'Bağlayıcı açıklama yapmak'],
  ['Yetkisi dâhilinde bilgi vermek', 'Hizmet standartlarını duyurmak', 'Faaliyet raporunu paylaşmak', 'Bilgi edinme başvurusunu cevaplamak', 'Mevzuata uygun görüş bildirmek', 'Kamuoyunu hizmetler hakkında aydınlatmak'],
  'Etik Yönetmeliği m. 18 uyarınca kamu görevlileri yetkilerini aşarak çalıştıkları kurumlarını bağlayıcı açıklama, taahhüt, vaat veya girişimlerde bulunamazlar.')

t('5176', 'orta', 'madde', 'm. 19', [('19', (0,))],
  K76 + 'kamu görevlileri, gerçek ve tüzel kişilerin talep etmesi hâlinde istenen bilgi veya belgeleri hangi kanunda belirlenen istisnalar dışında verirler?',
  ['4982 sayılı Bilgi Edinme Hakkı Kanunu'],
  ['6698 sayılı Kişisel Verilerin Korunması Kanunu', '657 sayılı Devlet Memurları Kanunu', '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun', '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu', '2577 sayılı İdari Yargılama Usulü Kanunu', '5237 sayılı Türk Ceza Kanunu'],
  'Etik Yönetmeliği m. 19/1 uyarınca kamu görevlileri istenen bilgi veya belgeleri, 4982 sayılı Bilgi Edinme Hakkı Kanununda belirlenen istisnalar dışında, usulüne uygun olarak verirler.')

t('5176', 'orta', 'madde', 'm. 19', [('19', (1,))],
  K76 + 'üst yöneticiler, ilgili kanunların izin verdiği çerçevede kamuoyunun bilgisine sunmakla yükümlü oldukları hususlar arasında aşağıdakilerden hangileri yer alır?',
  ['Kurumlarının ihale süreçleri', 'Faaliyet raporları', 'Denetim raporları'],
  ['Personelin özlük dosyaları', 'Disiplin soruşturma dosyaları', 'Personelin mal bildirimleri', 'Kurum içi yazışma taslakları', 'Personelin sağlık kayıtları', 'Sicil raporları'],
  'Etik Yönetmeliği m. 19/2 uyarınca üst yöneticiler, ilgili kanunların izin verdiği çerçevede kurumlarının ihale süreçlerini, faaliyet ve denetim raporlarını uygun araçlarla kamuoyunun bilgisine sunarlar.')

t('5176', 'zor', 'madde', 'm. 19', [('19', (2,))],
  K76 + 'kamu hizmetleri ile ilgili temel kararların hazırlanması ve uygulanması aşamalarında, aksine yasal hüküm olmadıkça kamu görevlileri hangi hususa dikkat ederler?',
  ['Karardan doğrudan ya da dolaylı olarak etkilenecek olanların katkıda bulunmasını sağlamaya'],
  ['Kararların üst yönetici tarafından alınmasını sağlamaya', 'Kararların kamuoyundan gizli tutulmasını sağlamaya', 'Kararların uygulanmasını ilgili kişilerin onayına bağlamaya', 'Karardan etkilenecek olanlara karar sonrası bilgi vermeye', 'Kararların oy çokluğuyla alınmasını sağlamaya', 'Karardan etkilenecek olanlardan muvafakat alınmasına'],
  'Etik Yönetmeliği m. 19/3 uyarınca kamu görevlileri, temel kararların hazırlanması, olgunlaştırılması, alınması ve uygulanması aşamalarına, aksine yasal hüküm olmadıkça, karardan doğrudan ya da dolaylı olarak etkilenecek olanların katkıda bulunmasını sağlamaya dikkat ederler.')

t('5176', 'zor', 'madde', 'm. 20', [('20', (3,))],
  K76 + 'yönetici kamu görevlilerinin personeline karşı etik davranış ilkeleri konusundaki yükümlülükleri arasında aşağıdakilerden hangileri sayılmıştır?',
  ['Uygun eğitimi sağlamak', 'Etik davranış ilkelerine uyulup uyulmadığını gözetlemek', 'Geliriyle bağdaşmayan yaşantısını izlemek', 'Etik davranış konusunda rehberlik etmek'],
  ['Personelin mal varlığını resen araştırmak', 'Etik ihlallerinde savunma almaksızın işlem yapmak', 'İhlalleri doğrudan yargıya bildirmek', 'Personelin etik sözleşmelerini noterde onaylatmak', 'Her yıl etik sınavı düzenlemek', 'Personelin özel yaşamına ilişkin kayıtları kamuoyuyla paylaşmak'],
  'Etik Yönetmeliği m. 20/4 uyarınca yönetici kamu görevlileri, personeline etik davranış ilkeleri konusunda uygun eğitimi sağlamak, bu ilkelere uyulup uyulmadığını gözetlemek, geliriyle bağdaşmayan yaşantısını izlemek ve etik davranış konusunda rehberlik etmekle yükümlüdür.')

t('5176', 'zor', 'madde', 'm. 20', [('20', (2,))],
  K76 + 'yönetici kamu görevlilerinin yetkisi içindeki personelin yolsuzluk yapmasını önlemek için alacakları tedbirler aşağıdakilerden hangilerini kapsar?',
  ['Yasal ve idari düzenlemeleri uygulamayı', 'Kişisel davranışlarıyla personeline örnek olmayı', 'Personelin karşı karşıya kaldığı mali ve diğer zorluklar konusunda dikkatli davranmayı'],
  ['Personelin banka hesaplarını denetlemeyi', 'Personeli düzenli aralıklarla görev yerinden değiştirmeyi', 'Personele ek ödeme yapmayı', 'Kurum dışı ilişkileri yasaklamayı', 'Yolsuzluk ihbarlarını kamuoyuna duyurmayı', 'Personelin mal bildirimlerini yayımlamayı'],
  'Etik Yönetmeliği m. 20/3 uyarınca bu tedbirler; yasal ve idari düzenlemeleri uygulamayı, eğitim ve bilgilendirme konusunda uygun çalışmalar yapmayı, personelin karşı karşıya kaldığı mali ve diğer zorluklar konusunda dikkatli davranmayı ve kişisel davranışlarıyla personeline örnek olmayı kapsar.')

t('5176', 'orta', 'madde', 'm. 21', [('21', (1,))],
  K76 + 'kamu görevlerinden ayrılan kişilere, ilgili kanunlardaki hükümler ve süreler saklı kalmak kaydıyla, daha önce görev yaptıkları kurum veya kuruluştan hangi görev veya işler verilemez?',
  ['Yüklenicilik', 'Komisyonculuk', 'Bilirkişilik'],
  ['Hizmet belgesi düzenlenmesi', 'Kıdem tazminatı ödenmesi', 'Emekli aylığı bağlanması', 'Özlük dosyasının teslimi', 'İlişik kesme belgesi verilmesi', 'Kamu konutundan yararlandırılması'],
  'Etik Yönetmeliği m. 21/2 uyarınca kamu görevlerinden ayrılan kişilere daha önce görev yaptıkları kurum veya kuruluştan doğrudan veya dolaylı olarak herhangi bir yüklenicilik, komisyonculuk, temsilcilik, bilirkişilik, aracılık veya benzeri görev ve iş verilemez.')

t('5176', 'orta', 'vaka-yorum', 'm. 21', [('21', (0,))],
  'Bir kurum yöneticisi, kurumdan emekli olan eski bir meslektaşını kamu hizmetlerinden diğer vatandaşlara tanınmayan kolaylıklarla yararlandırmıştır.\n**Bu davranış, Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik’teki hangi ilkeye aykırıdır?**',
  ['Eski kamu görevlileriyle ilişkiler'],
  ['Amaç ve misyona bağlılık', 'Hizmet standartlarına uyma', 'Savurganlıktan kaçınma', 'Personeli bilgilendirme', 'Kurumsal etik ilkeleri', 'Görüş bildirme'],
  'Etik Yönetmeliği m. 21/1 uyarınca kamu görevlileri, eski kamu görevlilerini kamu hizmetlerinden ayrıcalıklı bir şekilde faydalandıramaz, onlara imtiyazlı muamelede bulunamaz.')

t('5176', 'orta', 'madde', 'm. 23', [('23', (1,))],
  K76 + 'Kanun kapsamındaki kamu görevlileri “Etik Sözleşme” belgesini ne kadar süre içinde imzalamakla yükümlüdürler?',
  ['Bir ay içinde'],
  ['On beş gün içinde', 'İki ay içinde', 'Üç ay içinde', 'Altı ay içinde', 'Bir yıl içinde', 'Yedi gün içinde'],
  'Etik Yönetmeliği m. 23/2 uyarınca kamu görevlileri bir ay içinde Ek-1’de yer alan “Etik Sözleşme” belgesini imzalamakla yükümlüdürler; belge personelin özlük dosyasına konur.')

t('5176', 'orta', 'madde', 'm. 23', [('23', (0,))],
  K76 + 'Yönetmelikte belirtilen etik davranış ilkeleri bakımından aşağıdakilerden hangisi doğrudur?',
  ['Kamu görevlilerinin istihdamını düzenleyen mevzuat hükümlerinin bir parçasını oluşturur.'],
  ['Bağlayıcılığı olmayan tavsiye niteliğindedir.', 'Disiplin mevzuatının yerine geçer.', 'Ceza mevzuatına ek yaptırım getirir.', 'Kurul kararıyla ayrıca yürürlüğe girer.', 'Kurumsal etik ilkesi bulunan kurumlarda uygulanır.', 'Kamu görevlilerinin atanma şartlarını belirler.'],
  'Etik Yönetmeliği m. 23/1 uyarınca etik davranış ilkeleri, kamu görevlilerinin istihdamını düzenleyen mevzuat hükümlerinin bir parçasını oluşturur.')

t('5176', 'zor', 'madde', 'm. 23', [('23', (2,))],
  K76 + 'kurum ve kuruluşların yetkili sicil amirleri, personelin sicil ve performansını ayrıca hangi açıdan da değerlendirirler?',
  ['Etik davranış ilkelerine uygunluk açısından'],
  ['Disiplin cezası alıp almadığı açısından', 'Etik Sözleşmeyi zamanında imzalayıp imzalamadığı açısından', 'Kurum içi eğitimlere katılım açısından', 'Mal bildirimini yapıp yapmadığı açısından', 'Kurumsal bağlılık düzeyi açısından', 'Mesai saatlerine uyum açısından'],
  'Etik Yönetmeliği m. 23/3 uyarınca yetkili sicil amirleri, personelin sicil ve performansını etik davranış ilkelerine uygunluk açısından da değerlendirirler.')

t('5176', 'orta', 'madde', 'm. 24', [('24', (0,))],
  K76 + 'kamu kurum ve kuruluşlarında istihdam edilen her düzeydeki personel, etik davranış ilkeleri ve sorumlulukları hakkında nasıl bilgilendirilir?',
  ['İstihdama ilişkin koşulların bir parçası olarak'],
  ['Görev süresi sonunda yazılı olarak', 'Talep etmesi hâlinde', 'İlk disiplin soruşturmasında', 'Yıllık izin döneminde', 'Kurul tarafından yapılan denetim sırasında', 'Terfi aşamasında'],
  'Etik Yönetmeliği m. 24 uyarınca her düzeydeki personel, istihdama ilişkin koşulların bir parçası olarak etik davranış ilkeleri ve bu ilkelere ilişkin sorumlulukları hakkında bilgilendirilir.')

t('5176', 'orta', 'madde', 'm. 26', [('26', (0,))],
  K76 + 'kurum ve kuruluşlar, yürüttükleri hizmetin niteliğine göre kendi kurumsal etik davranış ilkelerini düzenleyerek kimin inceleme ve onayına sunabilir?',
  ['Kamu Görevlileri Etik Kurulunun'],
  ['Cumhurbaşkanlığının', 'Sayıştay Başkanlığının', 'İlgili bakanlığın', 'Bilgi Edinme Değerlendirme Kurulunun', 'Disiplin kurulunun', 'Türkiye Büyük Millet Meclisi Başkanlığının'],
  'Etik Yönetmeliği m. 26 uyarınca kurum ve kuruluşlar, yürüttükleri hizmetin veya görevin niteliğine göre kendi kurumsal etik davranış ilkelerini düzenlemek üzere Kurulun inceleme ve onayına sunabilir.')

t('5176', 'orta', 'madde', 'm. 27', [('27', (0,))],
  K76 + 'Kurulun başvuru konusu ile ilgili olarak istediği bilgi ve belgeleri süresi içinde vermek zorunda olanlar aşağıdakilerden hangileridir?',
  ['Bakanlıklar', 'Diğer kamu kurum ve kuruluşları'],
  ['Siyasi partiler', 'Medya kuruluşları', 'Başvuru sahibinin yakınları', 'Uluslararası kuruluşlar', 'Dernekler', 'Meslek odaları'],
  'Etik Yönetmeliği m. 27/1 uyarınca bakanlıklar ve diğer kamu kurum ve kuruluşları, Kurulun başvuru konusu ile ilgili olarak istediği bilgi ve belgeleri süresi içinde vermek zorundadırlar.')

t('5176', 'zor', 'madde', 'm. 27', [('27', (1,))],
  K76 + 'Kurul, bilgi almak üzere kimlerden ilgili temsilcileri çağırma yetkisine sahiptir?',
  ['Yönetmelik kapsamındaki kuruluşlardan', 'Özel kuruluşlardan'],
  ['Siyasi partilerden', 'Yabancı devlet temsilciliklerinden', 'Mahkemelerden', 'Meslek odalarının üyelerinden', 'Başvuru sahibinin yakınlarından', 'Kamu görevlilerinin sendika üyelerinden'],
  'Etik Yönetmeliği m. 27/2 uyarınca Kurul, bu Yönetmelik kapsamındaki kuruluşlardan ve özel kuruluşlardan ilgili temsilcileri çağırıp bilgi alma yetkisine sahiptir.')

t('5176', 'orta', 'madde', 'm. 28', [('28', (1,))],
  K76 + 'Kurul yapacağı inceleme ve araştırmayı en geç ne kadar süre içinde sonuçlandırır?',
  ['Üç ay içinde'],
  ['Bir ay içinde', 'İki ay içinde', 'Altı ay içinde', 'Dokuz ay içinde', 'On iki ay içinde', 'Kırk beş gün içinde'],
  'Etik Yönetmeliği m. 28/2 uyarınca Kurul inceleme ve araştırmayı en geç üç ay içinde sonuçlandırır.')

t('5176', 'orta', 'madde', 'm. 28', [('28', (1,))],
  K76 + 'Kurul, inceleme ve araştırmasını hangi çerçevede yürütür?',
  ['Etik davranış ilkelerinin ihlal edilip edilmediği çerçevesinde'],
  ['Disiplin suçu işlenip işlenmediği çerçevesinde', 'Cezai sorumluluk bulunup bulunmadığı çerçevesinde', 'Mali zarar doğup doğmadığı çerçevesinde', 'Sicil notunun değiştirilip değiştirilmeyeceği çerçevesinde', 'Kurum yönetiminin kararlarına uygunluk çerçevesinde', 'Görev tanımına uygunluk çerçevesinde'],
  'Etik Yönetmeliği m. 28/2 uyarınca Kurul inceleme ve araştırmasını etik davranış ilkelerinin ihlal edilip edilmediği çerçevesinde yürütür.')

t('5176', 'orta', 'madde', 'm. 30', [('30', (0,))],
  K76 + 'Kurulun, kurum ve kuruluşların uygulamada karşılaştıkları sorunlara yönelik yetkisi aşağıdakilerden hangisidir?',
  ['Görüş bildirmek'],
  ['Disiplin cezası vermek', 'Tazminata hükmetmek', 'Kadro ihdas etmek', 'Soruşturma izni vermek', 'İdarî para cezası uygulamak', 'Atama yapmak'],
  'Etik Yönetmeliği m. 30 uyarınca Kurul, kurum ve kuruluşların etik davranış ilkeleri konusunda uygulamada karşılaştıkları sorunlara yönelik olarak görüş bildirmeye yetkilidir.')

t('5176', 'orta', 'madde', 'm. 34', [('34', (0,))],
  K76 + 'başvurunun elektronik posta yoluyla yapılması hâlinde, başvuru tarihi hangi tarih sayılır?',
  ['Başvurunun Kurulun elektronik posta adresine ulaştığı tarih'],
  ['Başvurunun gönderildiği tarih', 'Başvurunun Kurul tarafından okunduğu tarih', 'Başvurunun kayda geçirildiği tarihi izleyen gün', 'Başvuru sahibinin kimliğinin doğrulandığı tarih', 'Başvurunun raportöre havale edildiği tarih', 'Başvurunun Kurul gündemine alındığı tarih'],
  'Etik Yönetmeliği m. 34 uyarınca elektronik posta yolu ile yapılacak başvurularda, başvurunun Kurulun elektronik posta adresine ulaştığı tarih başvuru tarihidir.')

t('5176', 'zor', 'madde', 'm. 34', [('34', (0,))],
  K76 + 'Türkiye’de oturan yabancıların elektronik posta yoluyla yaptıkları başvurularda hangi bilgiler gösterilir?',
  ['Pasaport numarası ve uyruğu'],
  ['Vergi kimlik numarası ve mesleği', 'Oturma izni süresi ve adresi', 'Doğum yeri ve ana adı', 'Konsolosluk kayıt numarası ve eğitim durumu', 'Pasaport fotokopisi ve oturum izni', 'Yabancı kimlik numarası ve doğum tarihi'],
  'Etik Yönetmeliği m. 34 uyarınca Türkiye’de oturan yabancıların elektronik posta yoluyla yaptıkları başvurularda pasaport numarası ve uyruğu gösterilir.')

t('5176', 'orta', 'madde', 'm. 36', [('36', (0, 1))],
  K76 + 'Kurulun resen inceleme yetkisini kullanması hâlinde, Başkanca görevlendirilen bir üyenin veya raportörün gözetiminde toplanan bilgilerle hazırlanan rapor kime sunulur?',
  ['Kurul Başkanına'],
  ['Cumhurbaşkanına', 'İlgili kurumun disiplin kuruluna', 'Kamu görevlisinin üst amirine', 'Adalet Bakanlığına', 'Cumhuriyet başsavcılığına', 'Sayıştay Başkanlığına'],
  'Etik Yönetmeliği m. 36/a uyarınca Kurul Başkanınca görevlendirilecek bir üyenin veya raportörün gözetiminde gerekli bilgiler toplanarak hazırlanan rapor Başkana sunulur.')

t('5176', 'zor', 'vaka-yorum', 'm. 36', [('36', (0,))],
  'Kamu Görevlileri Etik Kurulu, kendi inceleme yetkisi içinde bulunan bir kamu görevlisinin etik ilkelere aykırı davrandığını basın yoluyla öğrenmiştir. Ortada herhangi bir başvuru yoktur.\n**Yönetmeliğe göre Kurul aşağıdakilerden hangisini yapabilir?**',
  ['Resen inceleme yetkisini kullanabilir.'],
  ['Başvuru yapılmadığı için inceleme yapamaz.', 'İlgili kurumun disiplin kuruluna bildirmekle yetinmek zorundadır.', 'Başvuru süresinin dolmasını beklemek zorundadır.', 'Cumhuriyet başsavcılığından izin almak zorundadır.', 'Kurum amirinin yazılı talebini beklemek zorundadır.', 'Konuyu Cumhurbaşkanlığına devretmek zorundadır.'],
  'Etik Yönetmeliği m. 36/1 uyarınca Kurulun inceleme yetkisi içinde bulunan bir kamu görevlisinin etik ilkelere aykırı davrandığının çeşitli yollarla öğrenilmesi üzerine Kurul resen inceleme yetkisini kullanabilir.')

t('5176', 'orta', 'madde', 'm. 37', [('37', (0,))],
  K76 + 'Kurul hangi çoğunlukla toplanır ve karar verir?',
  ['Üye tam sayısının salt çoğunluğu ile'],
  ['Üye tam sayısının üçte ikisi ile', 'Üye tam sayısının beşte üçü ile', 'Üye tam sayısının dörtte üçü ile', 'Toplantıya katılan üyelerin salt çoğunluğu ile', 'Üye tam sayısının üçte biri ile', 'Üye tam sayısının oybirliği ile'],
  'Etik Yönetmeliği m. 37/1 uyarınca Kurul, Başkan veya vekil olarak belirlediği Üyenin Başkanlığında üye tam sayısının salt çoğunluğu ile toplanır ve aynı çoğunlukla karar verir.')

t('5176', 'zor', 'madde', 'm. 37', [('37', (1,))],
  K76 + 'Kurul kararlarında aşağıdakilerden hangileri yer alır?',
  ['Başvuranın adı ve soyadı', 'Şikâyet edilen kamu görevlisinin görevi', 'Varsa azlık oyu', 'Raportörün adı ve soyadı'],
  ['Başvuranın vergi kimlik numarası', 'Şikâyet edilen kamu görevlisinin sicil notu', 'Başvuranın meslek geçmişi', 'Şikâyet edilen kişinin mal beyanı', 'Dilekçeyi yazan avukatın adı', 'Kurum yöneticisinin imzası'],
  'Etik Yönetmeliği m. 37/2 uyarınca kararlarda başvuranın adı, soyadı, şikâyet edilen kamu görevlisinin adı, soyadı, görevi, karar tarih ve sayısı, dayanılan belge ve bilgiler, savunma ve inceleme sonucu, karara katılanların ad ve imzaları, varsa azlık oyu, raportörün adı ve soyadı yer alır.')

t('5176', 'zor', 'vaka-yorum', 'm. 37', [('37', (2,))],
  'Kamu Görevlileri Etik Kurulu önündeki bir başvurunun inceleme aşamasında, başvuru konusunun yargıya götürüldüğü anlaşılmıştır.\n**Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik’e göre aşağıdakilerden hangisi yapılır?**',
  ['İnceleme bulunduğu aşamada durdurulur ve yargı kararı sonucuna göre değerlendirilir.'],
  ['İnceleme tamamlanır ve karar yargıya bildirilir.', 'Dosya ilgili kurumun disiplin kuruluna gönderilir.', 'Başvuru reddedilir ve dosya arşive kaldırılır.', 'Başvuru sahibinden yeni dilekçe istenir.', 'Kurul kararını yargı kararından önce açıklar.', 'İnceleme baştan başlatılmak üzere dosya kapatılır.'],
  'Etik Yönetmeliği m. 37/3 uyarınca incelenmekte olan başvuru konusunun yargıya götürüldüğü anlaşılırsa inceleme bulunduğu aşamada durdurulur ve yargı kararı sonucuna göre değerlendirilir.')

t('5176', 'orta', 'madde', 'Geçici Madde 1', [('Geçici Madde 1', (0,))],
  K76 + 'Yönetmeliğin Resmî Gazete’de yayımı tarihinden önce gerçekleşen etik ilkelere aykırı davranışlar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Şikâyet ve ihbar konusu yapılamaz.'],
  ['Kurum amirinin onayıyla şikâyet konusu yapılabilir.', 'Bir yıl içinde şikâyet edilmek kaydıyla incelenir.', 'Başvuru sahibine ek süre verilerek işleme alınır.', 'Etik Sözleşmeyi imzalamış personel hakkında incelenir.', 'Üst yönetici talebiyle incelenir.', 'Kurul üyelerinin oybirliğiyle incelenir.'],
  'Etik Yönetmeliği Geçici Madde 1 uyarınca Yönetmeliğin Resmî Gazete’de yayımı tarihinden önce gerçekleşen etik ilkelere aykırı davranışlar şikâyet ve ihbar konusu yapılamaz.')

t('5176', 'orta', 'capraz-madde', 'm. 23 ve Geçici Madde 2', [('23', (1,)), ('Geçici Madde 2', (0,))],
  K76 + 'Yönetmeliğin yayımı tarihinde kapsam içinde bulunan kamu görevlileri “etik sözleşme” belgesini ne kadar süre içinde imzalar?',
  ['Yayımı tarihinden itibaren üç ay içinde'],
  ['Yayımı tarihinden itibaren bir ay içinde', 'Yayımı tarihinden itibaren altı ay içinde', 'Yayımı tarihinden itibaren bir yıl içinde', 'Yayımı tarihinden itibaren on beş gün içinde', 'Yayımı tarihinden itibaren iki ay içinde', 'Göreve başladıkları tarihten itibaren üç ay içinde'],
  'Etik Yönetmeliği Geçici Madde 2 uyarınca Yönetmeliğin yayımı tarihinden itibaren üç ay içinde kapsam içindeki kamu görevlileri “etik sözleşme” belgesini imzalar; m. 23 gereği bir aylık süre ise genel kuraldır.')

t('5176', 'kolay', 'madde', 'm. 41', [('41', (0,))],
  K76 + 'Yönetmelik hangi tarihte yürürlüğe girer?',
  ['Yayımı tarihinde'],
  ['Yayımını izleyen ayın başında', 'Yayımından üç ay sonra', 'Yayımından altı ay sonra', 'Yayımını izleyen yılbaşında', 'Yayımından on beş gün sonra', 'Yayımını izleyen ikinci ayın başında'],
  'Etik Yönetmeliği m. 41 uyarınca Yönetmelik yayımı tarihinde yürürlüğe girer.')

# ===================== 5018 =====================
t('5018', 'orta', 'madde', 'm. 67', [('67', (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12))],
  K18 + 'aşağıdakilerden hangileri İç Denetim Koordinasyon Kurulunun görevleri arasında sayılmıştır?',
  ['İç denetime ilişkin denetim ve raporlama standartlarını belirlemek', 'İç denetçilerin uyacakları etik kuralları belirlemek', 'İç denetçilerin eğitim programlarını düzenlemek', 'Kalite güvence ve geliştirme programını düzenlemek'],
  ['İç denetçilerin disiplin cezalarını vermek', 'Kamu idarelerinin kesin hesaplarını düzenlemek', 'İç denetçilerin maaşlarını belirlemek', 'Harcama yetkililerinin yetkilerini devretmek', 'İç denetim birimi başkanlarını atamak', 'Kamu idarelerinin bütçelerini onaylamak'],
  '5018 s.K. m. 67 uyarınca Kurul; denetim ve raporlama standartlarını belirlemek, iç denetçilerin etik kurallarını belirlemek, eğitim programlarını düzenlemek ve kalite güvence ve geliştirme programını düzenlemek gibi görevleri yürütür. Disiplin, maaş, bütçe onayı ve atama bu görevler arasında değildir.')

t('5018', 'zor', 'madde', 'm. 67', [('67', (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12))],
  K18 + 'aşağıdakilerden hangisi İç Denetim Koordinasyon Kurulunun görevleri arasında __sayılmamıştır__?',
  ['Kamu idarelerinin iç kontrol sistemlerini kurmak ve işletmek', 'İç denetçileri kamu idarelerine doğrudan atamak', 'Harcama birimlerinin ön mali kontrol işlemlerini yürütmek'],
  ['İç denetçiler ile üst yöneticiler arasında görüş ayrılığı bulunması hâlinde anlaşmazlığın giderilmesine yardımcı olmak', 'Yolsuzluk veya usulsüzlüklerin ortadan kaldırılması için gerekli önlemlerin alınması konusunda önerilerde bulunmak', 'Risk içeren alanlarda iç denetçilere program dışı özel denetim yaptırılması için kamu idarelerine önerilerde bulunmak', 'Uluslararası uygulamalar ve denetim standartlarıyla uyumlu risk değerlendirme yöntemlerini geliştirmek', 'İç denetçilerin atanmasına ilişkin diğer usulleri belirlemek', 'Kamu idarelerinin denetim birimleri ile işbirliğini sağlamak'],
  '5018 s.K. m. 67 görev listesinde iç kontrol sistemi kurmak, doğrudan iç denetçi atamak ve ön mali kontrol yürütmek yer almaz; diğer seçenekler Kurulun görevleridir.')

t('5018', 'orta', 'madde', 'm. 67', [('67', (8,))],
  K18 + 'İç Denetim Koordinasyon Kurulu, idarelerin iç denetim raporlarını değerlendirerek sonuçlarını konsolide etmek suretiyle hazırladığı yıllık raporu kime sunar?',
  ['Hazine ve Maliye Bakanına'],
  ['Cumhurbaşkanına', 'Sayıştay Başkanına', 'Türkiye Büyük Millet Meclisi Başkanına', 'Strateji ve Bütçe Başkanına', 'İçişleri Bakanına', 'Kamu İhale Kurumu Başkanına'],
  '5018 s.K. m. 67/h uyarınca Kurul, idarelerin iç denetim raporlarını değerlendirerek sonuçlarını konsolide etmek suretiyle yıllık rapor hâlinde Hazine ve Maliye Bakanına sunar ve kamuoyuna açıklar.')

t('5018', 'zor', 'madde', 'm. 67', [('67', (9,))],
  K18 + 'işlem hacimleri ve personel sayıları dikkate alınmak suretiyle idareler ile ilçe ve belde belediyeleri için iç denetçi atanıp atanmayacağına kim karar verir?',
  ['İç Denetim Koordinasyon Kurulu'],
  ['Hazine ve Maliye Bakanlığı', 'Sayıştay', 'Üst yönetici', 'Mahallî idareler birliği', 'İçişleri Bakanlığı', 'Kamu Gözetimi Kurumu'],
  '5018 s.K. m. 67/i uyarınca işlem hacimleri ve personel sayıları dikkate alınarak idareler ile ilçe ve belde belediyeleri için iç denetçi atanıp atanmayacağına karar vermek İç Denetim Koordinasyon Kurulunun görevidir.')

t('5018', 'kolay', 'madde', 'm. 80', [('80', (0,))],
  K18 + 'Kanun hükümlerinin uygulanmasına ilişkin gerekli düzenlemeleri yapmaya hangi kurum yetkilidir?',
  ['Hazine ve Maliye Bakanlığı'],
  ['Sayıştay', 'İç Denetim Koordinasyon Kurulu', 'Strateji ve Bütçe Başkanlığı', 'Kamu İhale Kurumu', 'Cumhurbaşkanlığı İdari İşler Başkanlığı', 'Türkiye Büyük Millet Meclisi Plan ve Bütçe Komisyonu'],
  '5018 s.K. m. 80 uyarınca Kanun hükümlerinin uygulanmasına ilişkin gerekli düzenlemeleri yapmaya Hazine ve Maliye Bakanlığı yetkilidir.')

t('5018', 'zor', 'madde', 'm. 81', [('81', (1, 2, 4, 5))],
  K18 + 'aşağıdakilerden hangileri bu Kanunla yürürlükten kaldırılmıştır?',
  ['1050 sayılı Muhasebei Umumiye Kanunu ile ek ve değişiklikleri', '832 sayılı Sayıştay Kanununun 30, 32, 33, 36 ve 37 nci maddeleri', '4749 sayılı Kanunun 14 üncü maddesinin üçüncü fıkrası', '4481 sayılı Kanunun 15 inci maddesi'],
  ['6245 sayılı Harcırah Kanununun tamamı', '211 sayılı Kanunun 98 ila 106 ncı maddeleri', '4734 sayılı Kamu İhale Kanunu', '2886 sayılı Devlet İhale Kanunu', '4735 sayılı Kamu İhale Sözleşmeleri Kanununun tamamı', '3346 sayılı Kamu İktisadi Teşebbüsleri Kanunu'],
  '5018 s.K. m. 81 uyarınca 1050 sayılı Kanun, 832 sayılı Kanunun belirtilen maddeleri, 4749 sayılı Kanunun 14/3 ve 4481 sayılı Kanunun 15 inci maddesi yürürlükten kaldırılmıştır. 6245 sayılı Kanun kaldırılmamış, ona tabi olunmadığına dair istisna hükümleri kaldırılmıştır; 211 sayılı Kanunun 98 ila 106 ncı maddeleri bu kaldırmanın dışında tutulmuştur.')

t('5018', 'zor', 'capraz-madde', 'm. 81 ve m. 82', [('81', (5,)), ('82', (2,))],
  K18 + 'Kanunun 81 inci maddesinin (e) bendi, yani 4481 sayılı Kanunun 15 inci maddesini yürürlükten kaldıran hüküm hangi tarihte yürürlüğe girmiştir?',
  ['1.1.2004'],
  ['1.1.2005', '1.1.2003', '1.1.2006', '1.7.2004', '1.7.2005', '1.1.2002'],
  '5018 s.K. m. 82/b uyarınca 81 inci maddenin (e) bendi ile geçici 6 ncı madde 1.1.2004 tarihinde yürürlüğe girer; Kanunun diğer hükümleri 1.1.2005 tarihinde yürürlüğe girer.')

t('5018', 'orta', 'madde', 'm. 82', [('82', (3,))],
  K18 + 'yürürlük maddesinde ayrıca belirtilenler dışında kalan diğer hükümler hangi tarihte yürürlüğe girer?',
  ['1.1.2005'],
  ['1.1.2004', '1.1.2006', '1.7.2005', '1.1.2003', '1.7.2004', '1.1.2007'],
  '5018 s.K. m. 82/c uyarınca Kanunun diğer hükümleri 1.1.2005 tarihinde yürürlüğe girer.')

t('5018', 'orta', 'madde', 'Ek Madde 1', [('Ek Madde 1', (1,))],
  K18 + 'Türkiye Büyük Millet Meclisi ve Sayıştayın muhasebe hizmetleri, hangi makam tarafından görevlendirilen muhasebe yetkilileri tarafından yerine getirilir?',
  ['Türkiye Büyük Millet Meclisi Başkanı'],
  ['Sayıştay Başkanı', 'Hazine ve Maliye Bakanı', 'Cumhurbaşkanlığı İdari İşler Başkanı', 'İç Denetim Koordinasyon Kurulu Başkanı', 'Muhasebat Genel Müdürü', 'Strateji ve Bütçe Başkanı'],
  '5018 s.K. Ek Madde 1 uyarınca TBMM ve Sayıştayın muhasebe hizmetleri Türkiye Büyük Millet Meclisi Başkanı, Cumhurbaşkanlığı muhasebe hizmetleri ise Cumhurbaşkanlığı tarafından görevlendirilen muhasebe yetkilileri tarafından yerine getirilir.')

t('5018', 'orta', 'madde', 'Ek Madde 1', [('Ek Madde 1', (1,))],
  K18 + 'Cumhurbaşkanlığının muhasebe hizmetleri kimler tarafından yerine getirilir?',
  ['Cumhurbaşkanlığı tarafından görevlendirilen muhasebe yetkilileri'],
  ['Hazine ve Maliye Bakanlığınca görevlendirilen muhasebe yetkilileri', 'Sayıştay Başkanlığınca görevlendirilen denetçiler', 'Muhasebat Genel Müdürlüğü personeli', 'Strateji ve Bütçe Başkanlığınca görevlendirilen uzmanlar', 'İç Denetim Koordinasyon Kurulunca görevlendirilen iç denetçiler', 'Türkiye Büyük Millet Meclisi Başkanlığınca görevlendirilen muhasebe yetkilileri'],
  '5018 s.K. Ek Madde 1 uyarınca Cumhurbaşkanlığı muhasebe hizmetleri, Cumhurbaşkanlığı tarafından görevlendirilen muhasebe yetkilileri tarafından yerine getirilir.')

t('5018', 'orta', 'madde', 'Ek Madde 2', [('Ek Madde 2', (1,))],
  K18 + 'çeşitli mevzuatla kurulmuş fonların her türlü geliri nereye yatırılır?',
  ['Türkiye Cumhuriyet Merkez Bankası nezdinde Hazine ve Maliye Bakanlığı adına açılan müşterek fon hesabına'],
  ['Ziraat Bankası nezdinde Hazine ve Maliye Bakanlığı adına açılan müşterek fon hesabına', 'Türkiye Cumhuriyet Merkez Bankası nezdinde Cumhurbaşkanlığı adına açılan fon hesabına', 'Her fon adına ayrı ayrı açılan banka hesaplarına', 'Sayıştay adına açılan emanet hesabına', 'Hazine ve Maliye Bakanlığı muhasebe biriminin gelir hesabına', 'Türkiye Büyük Millet Meclisi bütçesinin gelir hesabına'],
  '5018 s.K. Ek Madde 2/1 uyarınca fonların her türlü geliri Türkiye Cumhuriyet Merkez Bankası nezdinde Hazine ve Maliye Bakanlığı adına açılan müşterek fon hesabına yatırılır.')

t('5018', 'zor', 'madde', 'Ek Madde 2', [('Ek Madde 2', (2,))],
  K18 + 'Destekleme ve Fiyat İstikrar Fonunun gelirleri, yapılan kesintilerden sonra kalan tutarlar üzerinden genel bütçenin - - - - işaretli cetveline gelir kaydedilir; Fon hizmetlerini bütçenin - - - - işaretli cetveline konulan ödeneklerle yerine getirir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['(B) - (A)'],
  ['(A) - (B)', '(B) - (C)', '(C) - (A)', '(A) - (C)', '(C) - (B)', '(B) - (B)'],
  '5018 s.K. Ek Madde 2/2 uyarınca Destekleme ve Fiyat İstikrar Fonunun gelirleri genel bütçenin (B) işaretli cetveline gelir kaydedilir; Fon, hizmetlerini bütçenin (A) işaretli cetveline konulan ödeneklerle yerine getirir.')

t('5018', 'zor', 'madde', 'Ek Madde 2', [('Ek Madde 2', (3,))],
  K18 + 'kapsam dışında bırakılan fonların müşterek fon hesabında toplanan gelirlerinden genel bütçeye gelir kaydedilecek kesintinin oran ve tutarlarını kim belirler?',
  ['Cumhurbaşkanı'],
  ['Hazine ve Maliye Bakanı', 'Türkiye Büyük Millet Meclisi', 'Sayıştay Başkanı', 'İç Denetim Koordinasyon Kurulu', 'Merkez Bankası Başkanı', 'İlgili fonun yönetim kurulu'],
  '5018 s.K. Ek Madde 2/3 uyarınca kapsam dışında bırakılan fonların müşterek fon hesabında toplanan gelirlerinden Cumhurbaşkanı tarafından belirlenecek oran ve tutarlarda kesinti yapılarak genel bütçeye gelir kaydedilebilir.')

t('5018', 'zor', 'madde', 'Ek Madde 2', [('Ek Madde 2', (5,))],
  K18 + 'kanun ve kanun hükmünde kararname ile kurulanlar hariç olmak üzere, hizmet alanı kalmayan fonlar kim tarafından tasfiye edilebilir?',
  ['Cumhurbaşkanı'],
  ['Hazine ve Maliye Bakanı', 'Sayıştay Başkanı', 'Türkiye Büyük Millet Meclisi Genel Kurulu', 'Merkez Bankası Başkanlığı', 'Strateji ve Bütçe Başkanı', 'İlgili fonun yönetim kurulu'],
  '5018 s.K. Ek Madde 2/5 uyarınca kanun ve KHK ile kurulanlar hariç olmak üzere hizmet alanı kalmayan fonlar Cumhurbaşkanı tarafından tasfiye edilebilir; tasfiyeye ilişkin düzenlemeleri yapmaya ise Hazine ve Maliye Bakanı yetkilidir.')

t('5018', 'orta', 'madde', 'Ek Madde 3', [('Ek Madde 3', (1,))],
  K18 + 'FATİH Projesi kapsamında Millî Eğitim Bakanlığınca yapılacak yazılım, donanım ve ağ altyapısı gibi işlerde üst yöneticinin onayıyla en çok kaç yıla kadar gelecek yıllara yaygın yüklenmelere girişilebilir?',
  ['On beş yıla kadar'],
  ['Üç yıla kadar', 'Beş yıla kadar', 'Yedi yıla kadar', 'On yıla kadar', 'Yirmi yıla kadar', 'Otuz yıla kadar'],
  '5018 s.K. Ek Madde 3 uyarınca FATİH Projesi kapsamında MEB’ce yapılacak işlerde üst yöneticinin onayıyla 15 yıla kadar gelecek yıllara yaygın yüklenmelere girişilebilir.')

t('5018', 'orta', 'madde', 'Ek Madde 4', [('Ek Madde 4', (1, 2, 3, 4, 5, 6))],
  K18 + 'elektronik ortamda gerçekleştirilen işlemlere ilişkin olarak Hazine ve Maliye Bakanlığı aşağıdakilerden hangilerini yapmaya yetkilidir?',
  ['Defter, kayıt ve belgelerin elektronik ortamda oluşturulmasına ilişkin usul ve esasları belirlemeye', 'İşlemlerin kaynağı, bütünlüğü, gizliliği ve güvenliğinin sağlanmasına yönelik sertifika altyapısı oluşturmaya', 'Bilişim sistemlerine yönelik birlikte işlerlik standartlarına ilişkin usul ve esasları belirlemeye'],
  ['Elektronik imza sertifika hizmet sağlayıcılarını lisanslamaya', 'Elektronik ortamda yapılan işlemleri iptal etmeye', 'Kişisel verilerin yurt dışına aktarımına izin vermeye', 'Bilişim suçlarını soruşturmaya', 'Bilişim sistemleri için ayrı bütçe oluşturmaya', 'Elektronik işlemlere ilişkin disiplin cezası vermeye'],
  '5018 s.K. Ek Madde 4 uyarınca Hazine ve Maliye Bakanlığı, elektronik ortamda belge oluşturma usul ve esaslarını belirlemeye, sertifika altyapısı oluşturmaya veya mevcut altyapıları kullanmaya ve birlikte işlerlik standartlarına ilişkin usul ve esasları belirlemeye yetkilidir.')

t('5018', 'zor', 'madde', 'Ek Madde 4', [('Ek Madde 4', (7,))],
  K18 + 'Hazine ve Maliye Bakanlığı, elektronik ortamda yapılacak işlemlere ilişkin belirlemelerinde hangi kurumun uygun görüşünü alır?',
  ['Sayıştay Başkanlığının'],
  ['Kamu İhale Kurumunun', 'Bilgi Teknolojileri ve İletişim Kurumunun', 'Cumhurbaşkanlığı Dijital Dönüşüm Ofisinin', 'İç Denetim Koordinasyon Kurulunun', 'Türkiye Büyük Millet Meclisi Plan ve Bütçe Komisyonunun', 'Strateji ve Bütçe Başkanlığının'],
  '5018 s.K. Ek Madde 4/son fıkra uyarınca Hazine ve Maliye Bakanlığı, bu madde kapsamında yapacağı belirlemelerde Sayıştayın uygun görüşünü alır.')

t('5018', 'orta', 'madde', 'Ek Madde 4', [('Ek Madde 4', (1,))],
  K18 + 'Kanun kapsamında yer alan iş ve işlemlerin ortamı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Tüm iş ve işlemler elektronik ortamda gerçekleştirilebilir.'],
  ['Tüm iş ve işlemler fiziki ortamda gerçekleştirilmek zorundadır.', 'Elektronik ortamda işlem yapılması Sayıştay izni gerektirir.', 'Elektronik ortam ancak mücbir sebep hâllerinde kullanılabilir.', 'Elektronik ortamda yalnızca gelir işlemleri gerçekleştirilebilir.', 'Elektronik ortamda yapılan işlemlerin fiziki nüshası on yıl saklanmak zorundadır.', 'Elektronik ortam yalnızca genel bütçeli idarelerde kullanılabilir.'],
  '5018 s.K. Ek Madde 4/1 uyarınca bu Kanun kapsamında yer alan tüm iş ve işlemler elektronik ortamda gerçekleştirilebilir.')

t('5018', 'orta', 'madde', 'Ek Madde 5', [('Ek Madde 5', (1,))],
  K18 + 'Cumhurbaşkanlığı kararnameleriyle kurulan idarelerin bu Kanuna ekli cetvellerden hangisinde yer alacağı nerede belirtilir?',
  ['İlgili Cumhurbaşkanlığı kararnamesinde'],
  ['Hazine ve Maliye Bakanlığı genelgesinde', 'Yıllık bütçe kanununda', 'Sayıştay kararında', 'Cumhurbaşkanlığı genelgesinde', 'İdarenin teşkilat yönetmeliğinde', 'İç Denetim Koordinasyon Kurulu kararında'],
  '5018 s.K. Ek Madde 5 uyarınca Cumhurbaşkanlığı kararnameleriyle kurulan idarelerin Kanuna ekli cetvellerden hangisinde yer alacağı ilgili Cumhurbaşkanlığı kararnamesinde belirtilir.')

t('5018', 'zor', 'madde', 'Ek Madde 6', [('Ek Madde 6', (1,))],
  K18 + 'merkezi yönetim kapsamındaki kamu idarelerinin yeniden teşkilatlanması çerçevesinde yapılan ödenek aktarma işlemleri bakımından aşağıdakilerden hangisi doğrudur?',
  ['Personel giderleri hariç, 21 inci maddedeki sınırlamalara tabi değildir.'],
  ['Tüm aktarmalar 21 inci maddedeki sınırlamalara tabidir.', 'Personel giderlerine yapılan aktarmalar sınırlamadan muaftır.', 'Aktarmalar ancak Sayıştay onayıyla yapılabilir.', 'Aktarmalar yalnız bütçe kanunu değişikliğiyle yapılabilir.', 'Aktarma tutarı bütçenin yüzde onunu aşamaz.', 'Aktarma işlemleri üç ay içinde Meclise bildirilir.'],
  '5018 s.K. Ek Madde 6/1 uyarınca yeniden teşkilatlanma çerçevesindeki ödenek aktarma işlemleri, personel giderleri tertiplerinden diğer tertiplere yapılan aktarmalar hariç olmak üzere, 21 inci madde ve bütçe kanunundaki ödenek aktarma sınırlamalarına tabi değildir.')

t('5018', 'orta', 'madde', 'Ek Madde 6', [('Ek Madde 6', (2,))],
  K18 + 'kamu idarelerinin yeniden teşkilatlanmasının gerektirdiği bütçe işlemlerini yapmaya ve bütçenin uygulaması ile kesin hesapların hazırlanmasına ilişkin gerekli düzenlemeleri yapmaya kim yetkilidir?',
  ['Cumhurbaşkanı'],
  ['Hazine ve Maliye Bakanı', 'Sayıştay Başkanı', 'Türkiye Büyük Millet Meclisi Başkanı', 'Strateji ve Bütçe Başkanı', 'İç Denetim Koordinasyon Kurulu', 'İlgili idarenin üst yöneticisi'],
  '5018 s.K. Ek Madde 6/2 uyarınca kamu idarelerinin yeniden teşkilatlanmasının gerektirdiği bütçe işlemlerini yapmaya, bütçenin uygulaması ile kesin hesapların hazırlanmasına ilişkin gerekli her türlü düzenlemeyi yapmaya Cumhurbaşkanı yetkilidir.')

t('5018', 'zor', 'madde', 'Ek Madde 6', [('Ek Madde 6', (4,))],
  K18 + 'kapatılan harcama birimi ve idarelerin yılı faaliyet sonuçları nerede gösterilir?',
  ['Görev, yetki ve sorumluluklarının devredildiği idarelerin faaliyet raporlarında'],
  ['Hazine ve Maliye Bakanlığının faaliyet raporunda', 'Sayıştayın denetim raporunda', 'Kapatılan idarenin tasfiye raporunda', 'Cumhurbaşkanlığı faaliyet raporunda', 'Kesin hesap kanunu tasarısının ekinde ayrıca', 'Kapatılan idarenin son faaliyet raporunda'],
  '5018 s.K. Ek Madde 6/4 uyarınca kapatılan harcama birimi ve idareler için faaliyet raporu düzenlenmez; yılı faaliyet sonuçları görev, yetki ve sorumluluklarının devredildiği idarelerin faaliyet raporlarında gösterilir.')

t('5018', 'zor', 'vaka-yorum', 'Ek Madde 7', [('Ek Madde 7', (2,))],
  'Hazine ve Maliye Bakanlığı bilişim sistemleri bir süre çalışmamış ve bu sistemler üzerinden yürütülen bir işlem gecikmiştir.\n**5018 sayılı Kanuna göre gecikme nedeniyle ilgililere aşağıdakilerden hangisi uygulanır?**',
  ['Gecikme faizi, gecikme zammı ve ceza gibi yaptırımlar uygulanmaz.'],
  ['Gecikme faizi uygulanır ancak ceza uygulanmaz.', 'Gecikme zammı uygulanır ancak faiz uygulanmaz.', 'Yaptırımlar yarı oranında uygulanır.', 'Yaptırımlar ertelenir ve bir yıl sonra tahsil edilir.', 'İdarî para cezası kesilir.', 'Gecikme süresi kadar ek süre verilmeksizin yaptırım uygulanır.'],
  '5018 s.K. Ek Madde 7/2 uyarınca mücbir sebep hâllerinde, Hazine ve Maliye Bakanlığı bilişim sistemleri üzerinden yürütülen işlemlerde yaşanabilecek gecikme nedeniyle ilgililere gecikme faizi, gecikme zammı ve ceza gibi yaptırımlar uygulanmaz.')

t('5018', 'orta', 'madde', 'Ek Madde 7', [('Ek Madde 7', (1,))],
  K18 + 'aşağıdakilerden hangileri mücbir sebep hâli olarak sayılmıştır?',
  ['Deprem, yangın, sel gibi doğal afetler', 'Salgın hastalık', 'Hazine ve Maliye Bakanlığı bilişim sistemlerinin herhangi bir nedenle çalışmaması'],
  ['Genel seçim dönemi', 'Resmî tatil günleri', 'Personelin yıllık izne ayrılması', 'Bütçe ödeneğinin yetersizliği', 'Üst yöneticinin görevden ayrılması', 'İdarenin yeniden teşkilatlanması'],
  '5018 s.K. Ek Madde 7/1 uyarınca deprem, yangın, sel gibi doğal afetler ile salgın hastalık veya Hazine ve Maliye Bakanlığı bilişim sistemlerinin herhangi bir nedenle çalışmaması mücbir sebep hâlleridir.')

t('5018', 'orta', 'madde', 'Ek Madde 8', [('Ek Madde 8', (1,))],
  K18 + 'mevzuatta orta vadeli mali plana yapılan atıflar hangisine yapılmış sayılır?',
  ['Orta vadeli programa'],
  ['Stratejik plana', 'Performans programına', 'Yıllık programa', 'Kalkınma planına', 'Bütçe gerekçesine', 'Faaliyet raporuna'],
  '5018 s.K. Ek Madde 8 uyarınca mevzuatta orta vadeli mali plana yapılan atıflar orta vadeli programa yapılmış sayılır.')

t('5018', 'orta', 'madde', 'Ek Madde 9', [('Ek Madde 9', (1,))],
  K18 + 'tasarruf tedbirlerine aykırı iş ve işlemleri tespit edilenler hakkında hangi hükümler uygulanır ve sonuçlar kime bildirilir?',
  ['Disiplin hükümleri uygulanır; sonuç Cumhurbaşkanlığına bildirilir.'],
  ['Ceza hükümleri uygulanır; sonuç Sayıştaya bildirilir.', 'Disiplin hükümleri uygulanır; sonuç Hazine ve Maliye Bakanlığına bildirilir.', 'Mali sorumluluk hükümleri uygulanır; sonuç Cumhurbaşkanlığına bildirilir.', 'Disiplin hükümleri uygulanır; sonuç Türkiye Büyük Millet Meclisine bildirilir.', 'İdarî para cezası uygulanır; sonuç Sayıştaya bildirilir.', 'Genel hükümler uygulanır; sonuç iç denetim birimine bildirilir.'],
  '5018 s.K. Ek Madde 9 uyarınca tasarruf tedbirlerine aykırı iş ve işlemleri tespit edilenler hakkında tabi oldukları mevzuat uyarınca disiplin hükümleri uygulanır ve sonuçları idarelerince Cumhurbaşkanlığına bildirilir.')

t('5018', 'orta', 'madde', 'Geçici Madde 1', [('Geçici Madde 1', (3,))],
  K18 + 'mali yönetim ve kontrol sisteminin kurulmasına ilişkin geçiş döneminin en geç hangi tarihi geçemeyeceği belirtilmiştir?',
  ['31.12.2007'],
  ['31.12.2004', '31.12.2005', '31.12.2006', '31.12.2008', '31.12.2010', '31.12.2012'],
  '5018 s.K. Geçici Madde 1 uyarınca mali yönetim ve kontrol sisteminin kurulmasına ilişkin geçiş dönemi 31.12.2007 tarihini geçemez.')

t('5018', 'orta', 'madde', 'Geçici Madde 2', [('Geçici Madde 2', (0,))],
  K18 + 'Kanunda öngörülen tüzük, yönetmelik ve diğer düzenlemelerin en geç hangi tarihe kadar yayımlanması öngörülmüştür?',
  ['31.12.2004'],
  ['31.12.2003', '31.12.2005', '31.12.2006', '31.12.2007', '31.12.2002', '31.12.2008'],
  '5018 s.K. Geçici Madde 2 uyarınca Kanunda öngörülen tüzük, yönetmelik ve diğer düzenlemeler en geç 31.12.2004 tarihine kadar yayımlanır.')

t('5018', 'zor', 'madde', 'Geçici Madde 4', [('Geçici Madde 4', (1,))],
  K18 + 'genel bütçe kapsamındaki idarelerin kamu görevi ve hizmeti dışında kalan faaliyetleri ile fiyatlandırılabilir mal ve hizmet teslimlerinden sağlayacakları gelirleri düzenleyen kanunun en geç hangi tarihe kadar yürürlüğe konulacağı belirtilmiştir?',
  ['31.12.2007'],
  ['31.12.2004', '31.12.2005', '31.12.2006', '31.12.2008', '31.12.2009', '31.12.2010'],
  '5018 s.K. Geçici Madde 4 uyarınca genel bütçe kapsamındaki idarelerin fiyatlandırılabilir nitelikteki gelirlerini düzenleyen kanun 31.12.2007 tarihine kadar yürürlüğe konulur.')

t('5018', 'zor', 'madde', 'Geçici Madde 5', [('Geçici Madde 5', (8,))],
  K18 + '31.12.2005 tarihi itibarıyla kamu idarelerinin muhasebe hizmetlerini birinci derece sorumlu olarak yürütmekte olanlar, sertifika alamamaları hâlinde ne olur?',
  ['Kadrolarına uygun bir göreve atanırlar.'],
  ['Muhasebe yetkilisi olarak görevlerine devam ederler.', 'Görevden çıkarılırlar.', 'İç denetçi kadrolarına atanırlar.', 'Bir yıl daha sınav hakkı verilir.', 'Sayıştay denetçisi olarak atanırlar.', 'Aylıksız izne ayrılırlar.'],
  '5018 s.K. Geçici Madde 5 uyarınca bu kişiler sertifikalı muhasebe yetkilisi atanıncaya kadar görevi yürütürler; sertifika alamamaları hâlinde kadrolarına uygun bir göreve atanırlar.')

t('5018', 'orta', 'madde', 'Geçici Madde 8', [('Geçici Madde 8', (0,))],
  K18 + 'İç Denetim Koordinasyon Kurulu başkan ve üyeleri, Kanunun yayımını izleyen ne kadar süre içinde atanırlar?',
  ['İki ay içinde'],
  ['Bir ay içinde', 'Üç ay içinde', 'Altı ay içinde', 'Bir yıl içinde', 'On beş gün içinde', 'Dokuz ay içinde'],
  '5018 s.K. Geçici Madde 8 uyarınca İç Denetim Koordinasyon Kurulu başkan ve üyeleri Kanunun yayımını izleyen iki ay içerisinde atanırlar.')

t('5018', 'orta', 'madde', 'Geçici Madde 9', [('Geçici Madde 9', (0,))],
  K18 + 'diğer kanunlarla 1050 sayılı Muhasebei Umumiye Kanununa yapılan atıflar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bu Kanuna yapılmış sayılır.'],
  ['Hükümsüz kalır.', 'Sayıştay Kanununa yapılmış sayılır.', 'Hazine ve Maliye Bakanlığı düzenlemelerine yapılmış sayılır.', 'Kamu İhale Kanununa yapılmış sayılır.', '6245 sayılı Harcırah Kanununa yapılmış sayılır.', 'Cumhurbaşkanlığı kararnamelerine yapılmış sayılır.'],
  '5018 s.K. Geçici Madde 9 uyarınca diğer kanunlarla 1050 sayılı Muhasebei Umumiye Kanununa yapılan atıflar 5018 sayılı Kanuna yapılmış sayılır.')

t('5018', 'zor', 'madde', 'Geçici Madde 10', [('Geçici Madde 10', (0,))],
  K18 + 'ilk kez bu Kanunla Sayıştay denetimine tâbi tutulan düzenleyici ve denetleyici kurumlar ile özel bütçeli idarelerin 31.12.2005 tarihine kadar olan işlemlerinin dış denetimi hangi hükümlere göre yapılmaya devam edilir?',
  ['İlgili kanunlarındaki hükümlere'],
  ['5018 sayılı Kanunun dış denetim hükümlerine', '832 sayılı Sayıştay Kanununa', '1050 sayılı Muhasebei Umumiye Kanununa', 'Cumhurbaşkanlığı kararnamelerine', 'Hazine ve Maliye Bakanlığı düzenlemelerine', 'Yıllık bütçe kanununa'],
  '5018 s.K. Geçici Madde 10 uyarınca bu kurumların 31.12.2005 tarihine kadar olan işlemlerinin dış denetimi ilgili kanunlarındaki hükümlere göre yapılmaya devam edilir.')

t('5018', 'zor', 'madde', 'Geçici Madde 11', [('Geçici Madde 11', (1,))],
  K18 + 'kamu idarelerinde kurulmuş döner sermaye işletmeleri en geç hangi tarihe kadar yeniden yapılandırılır?',
  ['31/12/2010'],
  ['31/12/2005', '31/12/2007', '31/12/2008', '31/12/2012', '31/12/2015', '31/12/2020'],
  '5018 s.K. Geçici Madde 11/2 uyarınca kamu idarelerinde kurulmuş döner sermaye işletmeleri 31/12/2010 tarihine kadar yeniden yapılandırılır.')

t('5018', 'zor', 'madde', 'Geçici Madde 12', [('Geçici Madde 12', (0,))],
  K18 + '45 inci maddenin birinci fıkrası uyarınca Hazine adına tescil edilmesi gereken ve ilgili kamu idarelerinin mülkiyetinde bulunan taşınmazlar, idarelerin tüzel kişiliğinin sona erdiği tarihi izleyen ne kadar süre içinde tapuda resen Hazine adına tescil edilir?',
  ['Altı ay içinde'],
  ['Bir ay içinde', 'Üç ay içinde', 'Dokuz ay içinde', 'Bir yıl içinde', 'İki yıl içinde', 'On beş gün içinde'],
  '5018 s.K. Geçici Madde 12 uyarınca bu taşınmazlar, ilgili idarelerin tüzel kişiliğinin sona erdiği tarihi izleyen altı ay içinde herhangi bir işleme gerek olmaksızın tapuda resen Hazine adına tescil edilir.')

t('5018', 'zor', 'madde', 'Geçici Madde 16', [('Geçici Madde 16', (1,))],
  K18 + 'geçici 5 inci maddenin birinci fıkrasının (c), (d) ve (e) bentlerinde belirtilen kadrolarda hangi tarih itibarıyla çalışmakta olanlar da iç denetçi kadrolarına atanabilirler?',
  ['31/12/2006'],
  ['31/12/2004', '31/12/2005', '31/12/2007', '31/12/2008', '31/12/2010', '31/12/2012'],
  '5018 s.K. Geçici Madde 16 uyarınca geçici 5 inci maddenin birinci fıkrasının (c), (d) ve (e) bentlerinde belirtilen kadrolarda 31/12/2006 tarihi itibarıyla çalışmakta olanlar ile daha önce en az beş yıl bu görevde bulunanlar iç denetçi kadrolarına atanabilirler.')

t('5018', 'zor', 'madde', 'Geçici Madde 18', [('Geçici Madde 18', (1,))],
  K18 + 'genel yönetim kapsamındaki kamu idarelerinin mali tablolarının, muhasebe ve raporlama standartları ile muhasebe tekniğine uygunluk açısından denetlenebilmesine imkân tanıyan geçici hüküm hangi tarihe kadar uygulanır?',
  ['31/12/2012'],
  ['31/12/2007', '31/12/2008', '31/12/2010', '31/12/2014', '31/12/2015', '31/12/2020'],
  '5018 s.K. Geçici Madde 18 uyarınca 31/12/2012 tarihine kadar genel yönetim kapsamındaki kamu idarelerinin mali tabloları, muhasebe ve raporlama standartları ile muhasebe tekniğine uygunluk açısından denetlenebilir.')

t('5018', 'zor', 'madde', 'Geçici Madde 21', [('Geçici Madde 21', (6,))],
  K18 + 'iç denetçi kadrolarına geçici hükümlere göre atananlar, İç Denetim Koordinasyon Kurulu koordinatörlüğünde en az ne kadar süreli sertifika eğitimine tabi tutulur ve fiilen en az kaç yıl iç denetçilik yaptıktan sonra bütün idarelerin iç denetçi kadrolarına naklen atanmalarına imkân verecek sertifika sınavına girebilirler? Aşağıdakilerden hangisi __sırasıyla__ doğrudur?',
  ['İki aylık, üç yıl'],
  ['Bir aylık, üç yıl', 'İki aylık, beş yıl', 'Üç aylık, üç yıl', 'Altı aylık, iki yıl', 'İki aylık, iki yıl', 'Bir aylık, beş yıl'],
  '5018 s.K. Geçici Madde 21/6 uyarınca atananlar en az iki aylık sertifika eğitimine tabi tutulur; fiilen en az üç yıl iç denetçilik yaptıktan sonra Kurulun yapacağı sertifika sınavına girerek başarılı olanlara bütün idarelerin iç denetçi kadrolarına naklen atanmalarına imkân verecek Kamu İç Denetçi Sertifikası verilir.')

t('5018', 'orta', 'madde', 'Geçici Madde 22', [('Geçici Madde 22', (1,))],
  K18 + 'merkezi yönetim bütçesinin hazırlık ve uygulamasına ilişkin yetkileri kullanmak üzere oluşturulacak idarenin teşkilatlanması tamamlanıncaya kadar bu görev ve yetkiler hangi karar ile kimlerce kullanılabilir?',
  ['Cumhurbaşkanı kararı ile Hazine ve Maliye Bakanı veya Hazine ve Maliye Bakanlığınca'],
  ['Bakanlar Kurulu kararı ile Hazine ve Maliye Bakanı veya Bakanlığınca', 'Cumhurbaşkanı kararı ile Sayıştay Başkanı veya Sayıştayca', 'Hazine ve Maliye Bakanı kararı ile Cumhurbaşkanlığınca', 'Cumhurbaşkanı kararı ile Strateji ve Bütçe Başkanı veya Başkanlıkça', 'Kanun hükmünde kararname ile İç Denetim Koordinasyon Kurulunca', 'Cumhurbaşkanı kararı ile Türkiye Büyük Millet Meclisi Başkanlığınca'],
  '5018 s.K. Geçici Madde 22 uyarınca bu yetkiler, oluşturulacak idarenin teşkilatlanması tamamlanıncaya kadar Cumhurbaşkanı kararı ile Hazine ve Maliye Bakanı veya Hazine ve Maliye Bakanlığınca kullanılabilir.')

# ===================== Ek sorular =====================
t('5018', 'zor', 'vaka-yorum', 'm. 67', [('67', (7,))],
  'Bir kamu idaresinde iç denetçi ile üst yönetici arasında denetim sonuçları konusunda görüş ayrılığı ortaya çıkmıştır.\n**5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu’na göre İç Denetim Koordinasyon Kurulunun bu konudaki görevi aşağıdakilerden hangisidir?**',
  ['Anlaşmazlığın giderilmesine yardımcı olmak'],
  ['Üst yöneticinin kararını iptal etmek', 'İç denetçiyi görevden almak', 'Anlaşmazlığı Sayıştaya devretmek', 'İç denetçi lehine karar vermek', 'Üst yönetici hakkında disiplin soruşturması başlatmak', 'Denetim raporunu yeniden düzenlemek'],
  '5018 s.K. m. 67/g uyarınca iç denetçiler ile üst yöneticiler arasında görüş ayrılığı bulunması hâlinde anlaşmazlığın giderilmesine yardımcı olmak Kurulun görevidir.')

t('5018', 'zor', 'madde', 'Ek Madde 2', [('Ek Madde 2', (6,))],
  K18 + 'bütçe kapsamı dışındaki fonlardan kendi mevzuatına göre yapılan kesinti ile fonlar arası aktarmalardan sonra kalan tutarı ilgili fonun gider hesabına kim aktarır?',
  ['Türkiye Cumhuriyet Merkez Bankası'],
  ['Hazine ve Maliye Bakanlığı', 'Sayıştay', 'Cumhurbaşkanlığı', 'Ziraat Bankası', 'Strateji ve Bütçe Başkanlığı', 'İlgili fonun yönetim kurulu'],
  '5018 s.K. Ek Madde 2/6 uyarınca bütçe kapsamı dışındaki fonlardan kesinti ve fonlar arası aktarmalardan sonra kalan tutar, Türkiye Cumhuriyet Merkez Bankası tarafından ilgili fonun gider hesabına aktarılır.')

t('5018', 'orta', 'madde', 'Ek Madde 2', [('Ek Madde 2', (4,))],
  K18 + 'fonlar hizmet ve harcamalarını hangi esas ve usullere göre yürütürler?',
  ['Kendi mevzuatında yer alan esas ve usullere göre'],
  ['Genel bütçe kanunundaki esas ve usullere göre', 'Sayıştayın belirlediği esas ve usullere göre', 'Cumhurbaşkanlığı genelgesindeki esas ve usullere göre', 'İç Denetim Koordinasyon Kurulunun belirlediği usullere göre', 'Kamu İhale Kanunundaki esas ve usullere göre', 'Hazine ve Maliye Bakanlığının yıllık talimatındaki usullere göre'],
  '5018 s.K. Ek Madde 2/4 uyarınca fonlar, hizmet ve harcamalarını kendi mevzuatında yer alan esas ve usûllere göre yürütürler; gelirlerin tahsili, takibi, gelir kaydı, muhasebeleştirilmesi ve denetimine ilişkin süre, esas ve usûller ise Hazine ve Maliye Bakanlığı tarafından tespit edilir.')

t('5018', 'orta', 'madde', 'm. 82', [('82', (1,))],
  K18 + '30, 66, 67 ve 80 inci maddeleri hangi tarihte yürürlüğe girmiştir?',
  ['Yayımı tarihinde'],
  ['Yayımından üç ay sonra', 'Yayımından altı ay sonra', 'Yayımını izleyen yılbaşında', 'Yayımından bir yıl sonra', 'Yayımından on beş gün sonra', 'Yayımını izleyen ikinci yılbaşında'],
  '5018 s.K. m. 82/a uyarınca 30, 66, 67 ve 80 inci maddeleri ile bazı geçici maddeler yayımı tarihinde yürürlüğe girer; diğer hükümler 1.1.2005 tarihinde yürürlüğe girer.')

t('5176', 'orta', 'madde', 'm. 28', [('28', (0,))],
  K76 + 'Kurul, etik davranış ilkelerine aykırı davranış ve uygulamalar hakkında inceleme ve araştırmayı hangi yollarla başlatmaya yetkilidir?',
  ['Resen veya yapılacak başvurular üzerine'],
  ['Yalnızca üst yöneticinin talebi üzerine', 'Ancak disiplin kurulunun bildirimi üzerine', 'Cumhuriyet başsavcılığının talebi üzerine', 'Sayıştayın denetim raporu üzerine', 'Ancak yazılı ve imzalı şikâyet üzerine', 'İlgili bakanın onayı üzerine'],
  'Etik Yönetmeliği m. 28/1 uyarınca Kurul, etik davranış ilkelerine aykırı davranış ve uygulamalar hakkında resen veya yapılacak başvurular üzerine gerekli inceleme ve araştırmayı yapmaya yetkilidir.')

t('5176', 'orta', 'madde', 'm. 28', [('28', (2,))],
  K76 + 'Kurul, ayrıca kurum ve kuruluşlarda hangi konuda faaliyet, inceleme ve araştırma yapabilir?',
  ['Etik davranış ilkelerinin yerleştirilmesi ve geliştirilmesi konusunda'],
  ['Kamu görevlilerinin atanma şartlarının belirlenmesi konusunda', 'Kurumsal bütçelerin hazırlanması konusunda', 'Disiplin cezalarının uygulanması konusunda', 'Mali denetim usullerinin geliştirilmesi konusunda', 'Hizmet içi eğitim programlarının onaylanması konusunda', 'Personel rejiminin yeniden düzenlenmesi konusunda'],
  'Etik Yönetmeliği m. 28/3 uyarınca Kurul, kurum ve kuruluşlarda etik davranış ilkelerinin yerleştirilmesi ve geliştirilmesi konusunda faaliyet, inceleme ve araştırma yapabilir.')

t('5176', 'orta', 'madde', 'm. 20', [('20', (1,))],
  K76 + 'yönetici kamu görevlileri, kurumlarının amaç ve politikalarına uygun olmayan işlem veya eylemleri engellemek için ne yaparlar?',
  ['Görev ve yetkilerinin gerektirdiği önlemleri zamanında alırlar'],
  ['Ayrıntılı bir rapor hazırlayıp Kurula sunarlar', 'Üst makamın talimatını beklerler', 'İlgili personeli görevden uzaklaştırırlar', 'Önlem alınmasını yargı kararına bağlarlar', 'Konuyu kamuoyuyla paylaşırlar', 'Önlemleri yılsonunda toplu olarak alırlar'],
  'Etik Yönetmeliği m. 20/2 uyarınca yönetici kamu görevlileri, kurumlarının amaç ve politikalarına uygun olmayan işlem veya eylemleri engellemek için görev ve yetkilerinin gerektirdiği önlemleri zamanında alırlar.')

t('5176', 'orta', 'madde', 'm. 20', [('20', (0,))],
  K76 + 'kamu görevlileri, kamu hizmetlerinin yerine getirilmesi sırasındaki sorumlulukları ve yükümlülükleri konusunda nasıl davranırlar?',
  ['Hesap verebilir ve kamusal değerlendirme ve denetime her zaman açık ve hazır olurlar'],
  ['Yalnızca üst makama hesap verirler ve yargı denetimine açık olurlar', 'Hesap verme yükümlülüğünü kurum yöneticilerine bırakırlar', 'Kamusal denetimi yalnız talep hâlinde kabul ederler', 'Hesap verme sorumluluğunu yılda bir kez yerine getirirler', 'Denetim süreçlerine ancak disiplin soruşturması hâlinde katılırlar', 'Denetim taleplerini kurumsal etik ilkelerine bağlarlar'],
  'Etik Yönetmeliği m. 20/1 uyarınca kamu görevlileri, kamu hizmetlerinin yerine getirilmesi sırasında sorumlulukları ve yükümlülükleri konusunda hesap verebilir ve kamusal değerlendirme ve denetime her zaman açık ve hazır olurlar.')

t('5176', 'orta', 'madde', 'm. 34', [('34', (0,))],
  K76 + 'gerçek kişilerin Kurula elektronik posta yoluyla yaptıkları başvurularda, başvuru sahibinin hangi bilgileri belirtilir?',
  ['Adı ve soyadı ile oturma yeri veya iş adresi'],
  ['Adı ve soyadı ile vergi kimlik numarası', 'Adı ve soyadı ile doğum yeri', 'Mesleği ile imza örneği', 'Adı ve soyadı ile banka hesap numarası', 'T.C. kimlik numarası ile telefon numarası', 'Adı ve soyadı ile şikâyet edilen kişinin sicil numarası'],
  'Etik Yönetmeliği m. 34 uyarınca elektronik posta yoluyla yapılan başvurularda başvuru sahibinin adı ve soyadı, oturma yeri veya iş adresi belirtilir.')

t('6245', 'orta', 'madde', 'Ek Madde 2', [('Ek Madde 2', (1,))],
  'Düzenleyici ve denetleyici kurumlarda harcırah ödemeleri hangi kanuna göre yapılır?',
  ['6245 sayılı Harcırah Kanununa'],
  ['657 sayılı Devlet Memurları Kanununa', '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanununa', '4734 sayılı Kamu İhale Kanununa', '2802 sayılı Hâkimler ve Savcılar Kanununa', '4857 sayılı İş Kanununa', '3628 sayılı Mal Bildiriminde Bulunulması Kanununa'],
  '6245 s.K. Ek Madde 2/1 uyarınca düzenleyici ve denetleyici kurumlarda harcırah ödemeleri 6245 sayılı Harcırah Kanununa göre yapılır.')

t('7126', 'zor', 'vaka-yorum', 'Ek Madde 12', [('Ek Madde 12', (3,))],
  'Sivil savunma arama ve kurtarma ekiplerinde sözleşmeli çalışan bir personel, görevde başarısız bulunmuş ve disiplinsizlik nedeniyle görevde kalması uygun görülmemiştir.\n**7126 sayılı Sivil Savunma Kanununa göre bu personelin sözleşmesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Sözleşmesi feshedilir ve kurumla ilişiği kesilir.'],
  ['Sözleşmesi bir yıl daha uzatılır.', 'Sözleşmesi yarı ücretle sürdürülür.', 'Başka bir ile naklen atanır.', 'Sözleşmesi hâkim kararıyla feshedilir.', 'Kıdem tazminatı ödenerek görevinde bırakılır.', 'Aylıksız izne ayrılır.'],
  '7126 s.K. Ek Madde 12/3 uyarınca görevde başarısız olanlar ile disiplinsizlik ve ahlaki nedenlerle görevde kalması uygun görülmeyenlerin sözleşmeleri feshedilir; sözleşmesi feshedilen veya uzatılmayanların kurumla ilişiği kesilir.')

# ===================== Çıktı =====================
ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-c.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
