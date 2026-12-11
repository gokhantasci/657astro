# 6098 TBK: ikinci kapsam turu (m. 379 ve sonrası: ödünç, hizmet, eser, yayım, vekâlet, komisyon, saklama, kefalet, ortaklık)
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
        f = re.sub(r'^MADDE\s+\d+\S*\s+', '', f, count=1)
        f = re.sub(r'^\((?:De[gğ]i[sş]ik|Ek|Mülga)[^)]*\)\s*', '', f)
        f = re.sub(r'\s*\([^()]*[\u2013\u2014][^()]*\)', '', f)
        parts.append(f.strip())
    t_ = ' '.join(parts)
    assert '\u2014' not in t_ and '\u2013' not in t_, (kod, no, t_)
    return t_


_n = [0]
K = '6098 sayılı Türk Borçlar Kanunu’na göre'


def t(sev, tur, nos, soru, dogru, yanlis, acik, lbl=None):
    _n[0] += 1
    if lbl is None:
        parts = []
        for no, ix in nos:
            nf = len(next(x for x in mev('6098')['maddeler'] if x['no'] == no)['fikralar'])
            parts.append(f'{no}/{ix[0] + 1}' if len(ix) == 1 and nf > 1 else no)
        lbl = ', '.join(parts)
    lbl = '6098 s. Türk Borçlar Kanunu m. ' + lbl
    ms = []
    for no, _ in nos:
        if no not in ms:
            ms.append(no)
    Q('kapsam-tbk2-%03d' % _n[0], '6098', 'icra:ttk-tbk', '6098', sev, tur, lbl,
      [('6098', m) for m in ms], nos, soru, dogru, yanlis, acik)


# ---------------- Ödünç sözleşmeleri ----------------
t('kolay', 'madde', [('379', (0,))],
  f'{K}, kullanım ödüncü sözleşmesinde ödünç alanın, şeyi kullandıktan sonra üstlendiği borç aşağıdakilerden hangisidir?',
  ['O şeyi ödünç verene geri vermek'],
  ['Aynı nitelik ve miktarda şeyi geri vermek', 'Kullanım karşılığı uygun bir bedel ödemek', 'Şeyin mülkiyetini ödünç verene devretmek', 'Şeyin değerini sigorta ettirmek', 'Şeyi satıp bedelini ödünç verene vermek', 'Kullanım karşılığı faiz ödemek'],
  'TBK m. 379 uyarınca kullanım ödüncünde ödünç veren şeyin karşılıksız kullanılmasını bırakır, ödünç alan da şeyi kullandıktan sonra geri vermeyi üstlenir. Aynı nitelik ve miktarda şey iadesi tüketim ödüncünün konusudur.')

t('orta', 'vaka-yorum', [('380', (1, 2))],
  'Bir kişi, arkadaşından karşılıksız kullanmak üzere aldığı kamerayı arkadaşına sormadan kardeşine kullandırmıştır. Kamera, kardeşin elinde beklenmedik bir kaza sonucu zarar görmüştür. Kamera kullandırılmasaydı bu zarar doğmayacaktır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Ödünç alan, beklenmedik hâlden doğan zarardan da sorumludur.'],
  ['Ödünç alan, beklenmedik hâlden doğan zarardan sorumlu tutulamaz.', 'Ödünç alan, ancak ağır kusuru varsa sorumlu olur.', 'Zararı ödünç veren ile ödünç alan eşit paylaşır.', 'Zarardan yalnızca kamerayı kullanan kardeş sorumlu olur.', 'Ödünç alan, kameranın rayiç değerinin yarısından sorumlu olur.', 'Ödünç verenin onayı sonradan alınırsa sorumluluk doğmaz.'],
  'TBK m. 380/1 uyarınca ödünç alan konuyu başkasına kullandıramaz. m. 380/2 uyarınca bu hükümlere aykırı davranan, beklenmedik hâllerden doğan zararlardan da sorumludur; yalnızca hükümlere uysa bile zararın doğacağını ispat ederse kurtulur.')

t('zor', 'madde', [('380', (2,))],
  f'{K}, ödünç konusunu sözleşmeye aykırı kullanan ödünç alan, beklenmedik hâlden doğan zarar bakımından hangi durumu ispat ederse sorumluluktan kurtulur?',
  ['Hükümlere uysa bile zararın doğacağını'],
  ['Zararın ödünç verenin kusuruyla arttığını', 'Aykırı kullanımın ödünç verene bildirildiğini', 'Zararın önemsiz bir miktarda kaldığını', 'Şeyin sigortalı olduğunu', 'Kendisine hiçbir kusur yüklenemeyeceğini', 'Zararın yarısını önceden ödediğini'],
  'TBK m. 380/2 uyarınca aykırı davranan ödünç alan, bu hükümlere uymuş olsaydı bile zararın doğacağını ispat ederse sorumluluktan kurtulur.')

t('orta', 'madde', [('381', (0, 1))],
  f'{K}, ödünç alanın giderlere ilişkin yükümlülük ve hakları bakımından aşağıdakilerden hangileri doğrudur?',
  ['Ödünç konusunun olağan bakım ve koruma giderlerini ödünç alan karşılar.', 'Ödünç verenin yararına yapmak zorunda kaldığı olağanüstü giderlerin ödenmesini ödünç alan isteyebilir.', 'Olağan bakım ve koruma giderleri ödünç alanın üstlendiği yükümlülüktür.'],
  ['Olağan bakım giderlerini ödünç veren karşılar.', 'Olağanüstü giderler ödünç alan tarafından ödünç verene yüklenemez.', 'Olağanüstü giderler yarı yarıya paylaşılır.', 'Olağan giderler hâkimin belirlediği oranda bölüştürülür.', 'Olağanüstü giderlerin ödenmesi ancak ödünç verenin önceden onayıyla istenebilir.', 'Giderlerin hiçbiri ödünç alandan istenemez.'],
  'TBK m. 381 uyarınca ödünç alan olağan bakım ve koruma giderlerini karşılar; ödünç verenin yararına yapmak zorunda kaldığı olağanüstü giderlerin ödenmesini ise isteyebilir.')

t('kolay', 'madde', [('382', (0,))],
  f'{K}, bir şeyi birlikte ödünç alanların sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Müteselsilen sorumlu olurlar.'],
  ['Eşit paylarla sorumlu olurlar.', 'Yararlanma oranlarında sorumlu olurlar.', 'Kullanımı fiilen yapan sorumlu olur.', 'Yaşça en büyük olan sorumlu olur.', 'Ödünç verenin seçeceği biri sorumlu olur.', 'Ancak ikincil sorumluluk söz konusu olur.'],
  'TBK m. 382 uyarınca bir şeyi birlikte ödünç alanlar ondan müteselsilen sorumludur.')

t('orta', 'madde', [('383', (0, 1))],
  f'{K}, kullanma için süre öngörülmeyen kullanım ödüncünde ödünç veren, şeyi süresinden önce hangi hâllerde geri isteyebilir?',
  ['Ödünç alan şeyi sözleşmeye aykırı kullanırsa', 'Ödünç alan şeyi kullanmak için başka birine verirse', 'Önceden bilinmeyen bir durum yüzünden ödünç verenin ivedi gereksinimi doğarsa'],
  ['Ödünç alanın mali durumu bozulursa', 'Ödünç alan yerleşim yerini değiştirirse', 'Ödünç veren şeyi satmak isterse', 'Ödünç alan şeyi kullanma bedeli ödemezse', 'Şeyin değeri düşerse', 'Ödünç alanın birlikte yaşadığı kişi değişirse'],
  'TBK m. 383/2 uyarınca ödünç alanın şeyi sözleşmeye aykırı kullanması, bozması veya başkasına vermesi ya da önceden bilinmeyen bir durum yüzünden ödünç verenin ivedi gereksinimi doğması hâlinde ödünç veren şeyi daha önce geri isteyebilir.')

t('orta', 'vaka-yorum', [('384', (0,))],
  'Bir kişi komşusuna bahçe aletlerini, ne kadar süreyle ve ne amaçla kullanılacağını belirtmeksizin karşılıksız vermiştir. Aradan birkaç hafta geçmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Ödünç veren, aletleri dilediği zaman geri isteyebilir.'],
  ['Ödünç veren, aletleri ancak altı ay sonra geri isteyebilir.', 'Ödünç veren, aletleri geri istemek için önce hâkimden izin almalıdır.', 'Ödünç veren, aletleri yalnızca ödünç alanın rızasıyla geri alabilir.', 'Ödünç veren, aletleri iki haftalık önel vererek geri isteyebilir.', 'Ödünç veren, aletleri ancak ödünç alan işini bitirince geri isteyebilir.', 'Sözleşme, süre belirlenmediği için hükümsüzdür.'],
  'TBK m. 384 uyarınca ödünç konusu, kullanım süresi ve amacı belirlenmeden verilmişse ödünç veren onu dilediği zaman geri isteyebilir.')

t('orta', 'madde', [('385', (0,))],
  f'{K}, kullanım ödüncü sözleşmesinin kendiliğinden sona erdiği hâl aşağıdakilerden hangisidir?',
  ['Ödünç alanın ölümü'],
  ['Ödünç verenin ölümü', 'Ödünç verenin fiil ehliyetini kaybetmesi', 'Ödünç alanın yerleşim yerini değiştirmesi', 'Ödünç konusunun değerinin düşmesi', 'Ödünç verenin iflası', 'Ödünç alanın evlenmesi'],
  'TBK m. 385 uyarınca kullanım ödüncü sözleşmesi ödünç alanın ölmesiyle kendiliğinden sona erer.')

t('kolay', 'madde', [('386', (0,))],
  f'{K}, tüketim ödüncü sözleşmesinde ödünç alanın geri vermeyi üstlendiği şey aşağıdakilerden hangisidir?',
  ['Aynı nitelik ve miktarda şey'],
  ['Aldığı şeyin bizzat kendisi', 'Aldığı şeyin değerinin yarısı', 'Şeyin kullanım bedeli', 'Hâkimin belirleyeceği miktarda şey', 'Aldığı şeyin iki katı', 'Şeyin piyasa fiyatı kadar para'],
  'TBK m. 386 uyarınca tüketim ödüncünde ödünç veren parayı veya tüketilebilen bir şeyi devreder; ödünç alan aynı nitelik ve miktarda şeyi geri vermeyi üstlenir.')

t('orta', 'vaka-yorum', [('387', (0, 1))],
  'A, arkadaşı B’ye faiz konusunda hiçbir şey söylemeden para ödünç vermiştir. Ayrıca bir ticaret şirketi olan C, yine faizden söz etmeksizin bir tacir olan D’ye ticari amaçla para vermiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['A faiz isteyemez; C faiz isteyebilir.'],
  ['A faiz isteyebilir; C faiz isteyemez.', 'A ve C faiz isteyemez.', 'A ve C faiz isteyebilir.', 'A faiz isteyemez; C ancak hâkim kararıyla faiz isteyebilir.', 'A ancak yazılı ihtarla faiz isteyebilir; C faiz isteyemez.', 'A ve C yalnızca yasal faizin yarısını isteyebilir.'],
  'TBK m. 387 uyarınca ticari olmayan tüketim ödüncünde taraflarca kararlaştırılmadıkça faiz istenemez; ticari tüketim ödüncünde ise kararlaştırılmamış olsa bile faiz istenebilir.')

t('orta', 'madde', [('388', (0, 1, 2))],
  f'{K}, tüketim ödüncü sözleşmesinde faize ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Faiz oranı belirlenmemişse ödünç alma zamanında ve yerinde o tür ödünçlerde geçerli oran uygulanır.', 'Aksine hüküm yoksa belirlenen faiz yıllık olarak ödenir.', 'Faizin anaparaya eklenerek yeniden faiz yürütülmesi kararlaştırılamaz.'],
  ['Faiz oranı belirlenmemişse faiz yürütülemez.', 'Aksine hüküm yoksa faiz altı ayda bir ödenir.', 'Faizin anaparaya eklenerek yeniden faiz yürütülmesi yazılı şartla kararlaştırılabilir.', 'Faiz oranı belirlenmemişse hâkim her olayda oranı serbestçe belirler.', 'Faiz, ödünç alma tarihinden sonraki yılbaşında ödenir.', 'Faiz oranı belirlenmemişse yasal faizin iki katı uygulanır.'],
  'TBK m. 388 uyarınca faiz oranı belirlenmemişse ödünç alma zamanında ve yerinde geçerli oran uygulanır, aksine hüküm yoksa faiz yıllık ödenir ve anaparaya eklenerek yeniden faiz yürütülmesi kararlaştırılamaz.')

t('orta', 'madde', [('389', (0,))],
  f'{K}, ödünç alanın ödünç konusunun teslimine ve ödünç verenin bu şeyin teslim alınmasına ilişkin istemleri, diğer tarafın temerrüde düşmesinden başlayarak ne kadar sürede zamanaşımına uğrar?',
  ['Altı ay'],
  ['Otuz gün', 'Üç ay', 'Bir yıl', 'İki yıl', 'Beş yıl', 'On yıl'],
  'TBK m. 389 uyarınca teslim ve teslim alma istemleri, diğer tarafın bu konuda temerrüde düşmesinden başlayarak altı ayın geçmesiyle zamanaşımına uğrar.')

t('zor', 'vaka-yorum', [('390', (0, 1))],
  'Bir banka tüketim ödüncü sözleşmesi yapmış, ancak para teslim edilmeden önce ödünç alanın ödeme güçsüzlüğüne düştüğünü öğrenmiştir. Ödünç alan, sözleşmenin kurulmasından önce bu durumda olduğunu gizlemiştir.\n**Buna göre bankanın hukuki durumu aşağıdakilerden hangisidir?**',
  ['Ödünç konusunun tesliminden kaçınabilir.'],
  ['Ödünç konusunu teslim etmek zorundadır.', 'Ancak hâkim izniyle teslimden kaçınabilir.', 'Teslimden kaçınamaz, yalnızca teminat isteyebilir.', 'Sözleşme kendiliğinden hükümsüz olur.', 'Ancak ödünç alandan ek faiz isteyerek teslim edebilir.', 'Teslimden kaçınmak için otuz gün önceden bildirim yapmalıdır.'],
  'TBK m. 390 uyarınca ödünç alan sözleşmeden sonra ödeme güçsüzlüğüne düşerse ödünç veren teslimden kaçınabilir; sözleşmeden önce bu durumda olduğunu daha sonra öğrenmişse de aynı hakka sahiptir.')

t('orta', 'madde', [('391', (0,))],
  f'{K}, tüketim ödüncünde sözleşmede kararlaştırılan para yerine ödünç alana kıymetli evrak veya ticari mal verilmişse borcun tutarı hangi değer üzerinden hesaplanır?',
  ['Teslim zamanı ve yerindeki borsa veya piyasa değeri'],
  ['Sözleşmenin kurulduğu andaki nominal değer', 'İade zamanı ve yerindeki piyasa değeri', 'Tarafların sonradan belirleyeceği değer', 'Ödünç verenin maliyet bedeli', 'Hâkimin takdir edeceği değer', 'Ödünç alanın satış bedeli'],
  'TBK m. 391 uyarınca kıymetli evrak veya ticari mal verilmişse borcun tutarı, bunların teslim zamanı ve yerindeki borsa ya da piyasa değeri üzerinden hesaplanır; aksine sözleşme geçersizdir.')

t('orta', 'madde', [('392', (0,))],
  f'{K}, ödüncün geri verilmesi için gün, bildirim süresi veya geri istendiği anda muaccel olacağı kararlaştırılmamışsa ödünç alan ilk istemden başlayarak ne kadar süre geçmedikçe ödüncü geri vermekle yükümlü değildir?',
  ['Altı hafta'],
  ['Üç gün', 'On beş gün', 'Bir ay', 'İki ay', 'Altı ay', 'Bir yıl'],
  'TBK m. 392 uyarınca bu hâllerde ödünç alan, ilk istemden başlayarak altı hafta geçmedikçe ödüncü geri vermekle yükümlü değildir.')

# ---------------- Hizmet sözleşmesi ----------------
t('kolay', 'madde', [('393', (0, 1))],
  f'{K}, hizmet sözleşmesinin tanımında işçinin işverene karşı konumu bakımından aşağıdaki unsurlardan hangisi aranır?',
  ['Bağımlılık'],
  ['Eşitlik', 'Ortaklık', 'Bağımsızlık', 'Yönetim yetkisi', 'Teminat verme', 'Sermaye koyma'],
  'TBK m. 393 uyarınca hizmet sözleşmesinde işçi, işverene bağımlı olarak belirli veya belirsiz süreyle işgörmeyi, işveren de zamana veya yapılan işe göre ücret ödemeyi üstlenir; kısmi süreli ve düzenli işgörme de hizmet sözleşmesidir.')

t('orta', 'madde', [('394', (0, 1, 2))],
  f'{K}, hizmet sözleşmesinin kurulması ve geçerliliğine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Kanunda aksine hüküm olmadıkça özel bir şekle bağlı değildir.', 'Ücret karşılığı yapılabilecek bir işin işveren tarafından kabul edilmesiyle sözleşme kurulmuş sayılır.', 'Geçersizliği sonradan anlaşılan sözleşme, ilişki kaldırılıncaya kadar geçerli sözleşme gibi sonuç doğurur.'],
  ['Geçerli olması için yazılı yapılması zorunludur.', 'Kabul edilen işin karşılığında sözleşme ancak yazılı belgeyle kurulabilir.', 'Geçersizliği anlaşılan sözleşme geçmişe etkili olarak tüm sonuçlarını kaybeder.', 'Noter huzurunda yapılmayan sözleşme hüküm doğurmaz.', 'Deneme süresi içinde sözleşme geçerli olmaz.', 'Geçersizliği sonradan anlaşılan sözleşme sonuç doğurmaz.'],
  'TBK m. 394 uyarınca hizmet sözleşmesi kural olarak şekle bağlı değildir; ücret karşılığı yapılabilecek işin işverence kabul edilmesiyle sözleşme kurulmuş sayılır; geçersizliği sonradan anlaşılan sözleşme hizmet ilişkisi ortadan kaldırılıncaya kadar geçerli sözleşmenin hüküm ve sonuçlarını doğurur.')

t('orta', 'vaka-yorum', [('396', (2, 3))],
  'Bir işçi, hizmet ilişkisi devam ederken akşam saatlerinde işvereninin rakibi olan bir işletmede ücret karşılığında çalışmaya başlamıştır. İşçi ayrıca işyerinde öğrendiği üretim sırlarını kendi yararına kullanmaktadır.\n**Buna göre bu davranışlar TBK bakımından aşağıdakilerden hangisini ihlal eder?**',
  ['İşçinin sadakat borcunu'],
  ['İşçinin rekabet yasağı sözleşmesinden doğan borcunu', 'İşverenin gözetme borcunu', 'İşçinin bizzat ifa borcunu', 'İşçinin hesap verme borcunu', 'İşçinin fazla çalışma borcunu', 'İşçinin teslim borcunu'],
  'TBK m. 396/3 ve 396/4 uyarınca işçi, hizmet ilişkisi sürdükçe sadakat borcuna aykırı biçimde ücret karşılığı üçüncü kişiye hizmette bulunamaz, işverenle rekabete giremez ve öğrendiği iş ve üretim sırlarını kendi yararına kullanamaz.')

t('orta', 'madde', [('396', (3,))],
  f'{K}, işçinin iş gördüğü sırada öğrendiği üretim ve iş sırlarını saklama yükümlülüğü hizmet ilişkisi sona erdikten sonra hangi ölçüde devam eder?',
  ['İşverenin haklı menfaatinin korunması için gerekli olduğu ölçüde'],
  ['Sözleşmenin sona ermesinden itibaren bir yıl boyunca', 'İşçinin yeni işyerinde çalıştığı süre boyunca', 'Rekabet yasağı kararlaştırılmışsa iki yıl boyunca', 'İşverenin yazılı talebiyle beş yıl boyunca', 'Sır niteliğindeki bilgiler yazılı kaydedilmişse süresiz', 'Sözleşmenin sona ermesiyle birlikte kendiliğinden biter'],
  'TBK m. 396/4 uyarınca işçi, işverenin haklı menfaatinin korunması için gerekli olduğu ölçüde hizmet ilişkisinin sona ermesinden sonra da sır saklamakla yükümlüdür.')

t('orta', 'madde', [('397', (0, 1))],
  f'{K}, işçinin üçüncü kişiden işveren için aldığı şeyler ve hizmetin ifasından elde ettiği şeyler bakımından yükümlülüğü aşağıdakilerden hangisidir?',
  ['Derhâl işverene teslim etmek'],
  ['Ay sonunda işverene teslim etmek', 'İşverenin istemesini beklemek', 'Yarısını kendisinde alıkoymak', 'Otuz gün içinde işverene teslim etmek', 'Yıl sonunda toplu olarak hesap vermek', 'Hizmet ilişkisi sona erince teslim etmek'],
  'TBK m. 397 uyarınca işçi, üçüncü kişiden işveren için aldığı şeyleri, özellikle paraları ve hizmetin ifasından elde ettiği şeyleri derhâl işverene teslim etmek ve hesap vermekle yükümlüdür.')

t('orta', 'madde', [('398', (0,))],
  f'{K}, normal çalışma süresinin üzerindeki çalışmanın işçi bakımından zorunlu hâle gelebilmesi için aşağıdakilerden hangileri birlikte aranır?',
  ['Normal süreden fazla çalışmayı gerektiren bir işin yerine getirilmesi zorunluluğunun doğması', 'İşçinin bunu yapabilecek durumda bulunması', 'İşçinin kaçınmasının dürüstlük kurallarına aykırı olması'],
  ['İşçinin yazılı onay vermesi', 'İşverenin ayrıca ücret avansı ödemesi', 'İş müfettişinin önceden izin vermesi', 'Çalışmanın yılda otuz günü aşmaması', 'İşçinin sendika üyesi olmaması', 'Toplu iş sözleşmesinin bulunması'],
  'TBK m. 398/1 uyarınca fazla çalışma işçinin rızasıyla yapılır; ancak işin gereği zorunluluk doğar, işçi bunu yapabilecek durumda bulunur ve kaçınması dürüstlük kurallarına aykırı olursa işçi, karşılığı verilmek koşuluyla fazla çalışmayı yerine getirmekle yükümlüdür.')

t('orta', 'madde', [('399', (0,))],
  f'{K}, işverenin işçilerin işyerindeki davranışlarına ilişkin genel düzenleme yapma ve talimat verme yetkisine karşılık işçilerin uyma yükümlülüğünün ölçüsü aşağıdakilerden hangisidir?',
  ['Dürüstlük kurallarının gerektirdiği ölçü'],
  ['İşverenin takdir ettiği ölçü', 'İşçinin kişisel görüşü ölçüsü', 'Yalnızca yazılı talimatlarla sınırlı ölçü', 'Toplu iş sözleşmesinin öngördüğü ölçü', 'Mahkemenin belirleyeceği ölçü', 'İşyeri âdetinin bağlayıcı olduğu ölçü'],
  'TBK m. 399 uyarınca işçiler, işverenin genel düzenleme ve özel talimatlarına dürüstlük kurallarının gerektirdiği ölçüde uymak zorundadır.')

t('orta', 'madde', [('400', (0, 1))],
  f'{K}, işçinin işverene kusuruyla verdiği zarardan doğan sorumluluğunun belirlenmesinde aşağıdakilerden hangileri göz önünde tutulur?',
  ['İşin tehlikeli olup olmaması', 'İşin uzmanlık ve eğitim gerektirip gerektirmemesi', 'İşçinin işveren tarafından bilinen veya bilinmesi gereken yetenek ve nitelikleri'],
  ['İşçinin işyerindeki kıdem süresinin uzunluğu', 'İşçinin aldığı ücretin miktarı', 'İşverenin sigorta yaptırıp yaptırmadığı', 'İşçinin aile yükümlülükleri', 'İşyerinin büyüklüğü', 'İşçinin sendika üyeliği'],
  'TBK m. 400/2 uyarınca işçinin sorumluluğu belirlenirken işin tehlikeli olup olmaması, uzmanlık ve eğitim gerektirip gerektirmemesi ile işçinin işverence bilinen veya bilinmesi gereken yetenek ve nitelikleri göz önünde tutulur.')

t('orta', 'madde', [('401', (0,))],
  f'{K}, işçinin ücreti hizmet sözleşmesinde ya da toplu iş sözleşmesinde belirlenmemişse işveren hangi ücreti ödemekle yükümlüdür?',
  ['Asgari ücretten az olmamak üzere emsal ücreti'],
  ['Asgari ücretin yarısını', 'İşverenin belirleyeceği ücreti', 'Asgari ücretin iki katını', 'İşçinin önceki işindeki ücreti', 'Hâkimin belirleyeceği tutarı aşmamak üzere asgari ücreti', 'Yerel âdetin öngördüğü ücretin yarısını'],
  'TBK m. 401 uyarınca ücret sözleşmede veya toplu iş sözleşmesinde belirlenmemişse işveren, asgari ücretten az olmamak üzere emsal ücreti ödemekle yükümlüdür.')

t('orta', 'madde', [('405', (0, 1))],
  f'{K}, işçilerin özel ikramiyeyi isteme hakkının hangi hâllerde doğduğu ve hizmet sözleşmesinin ikramiyenin verildiği dönemden önce sona ermesi hâlinde ikramiyenin ne olacağı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Hak, anlaşma, çalışma şartı veya tek taraflı taahhüt varsa doğar; çalıştığı süreye yansıyan bölüm ödenir.'],
  ['Hak, her bayramda kendiliğinden doğar; çalıştığı süreye bakılmaksızın tamamı ödenir.', 'Hak, yalnızca yazılı anlaşmayla doğar; sözleşme sona ermişse ikramiye hiç ödenmez.', 'Hak, işyeri âdetiyle doğar; çalıştığı sürenin yarısı oranında ödenir.', 'Hak, kâr elde edilmişse doğar; sözleşme sona ermişse ödenmez.', 'Hak, hâkim kararıyla doğar; çalıştığı süreye yansıyan bölüm iki yıl sonra ödenir.', 'Hak, işçinin yazılı talebiyle doğar; ikramiye dönemi sonunda tamamı ödenir.'],
  'TBK m. 405 uyarınca işveren özel günler dolayısıyla ikramiye verebilir; istem hakkı anlaşma, çalışma şartı veya işverenin tek taraflı taahhüdü hâlinde doğar. Sözleşme ikramiyenin verildiği dönemden önce sona ermişse ikramiyenin çalışılan süreye yansıyan bölümü ödenir.')

t('orta', 'madde', [('406', (0,))],
  f'{K}, aksine âdet olmadıkça işçiye ücret hangi dönemlerde ödenir?',
  ['Her ayın sonunda'],
  ['Her haftanın sonunda', 'Her on beş günde bir', 'Her ayın başında', 'Her üç ayın sonunda', 'Her altı ayın sonunda', 'Her yılın sonunda'],
  'TBK m. 406/1 uyarınca aksine âdet olmadıkça işçiye ücret her ayın sonunda ödenir; sözleşmeyle daha kısa ödeme süreleri belirlenebilir.')

t('zor', 'madde', [('406', (2,))],
  f'{K}, ücrete ek olarak cirodan veya kârdan pay verilmesi kararlaştırılan hâllerde payın ne zaman belirlenerek ödenmesi şarttır?',
  ['Hesap dönemini izleyen en geç üç ay içinde'],
  ['Hesap dönemini izleyen en geç otuz gün içinde', 'Hesap dönemini izleyen en geç altı ay içinde', 'Hesap dönemi bitmeden', 'Hesap dönemini izleyen en geç bir yıl içinde', 'Hesap dönemi sonundaki ilk iş günü', 'Hesap dönemini izleyen en geç iki ay içinde'],
  'TBK m. 406/3 uyarınca asıl ücrete ek olarak cirodan veya kârdan pay verilmesi kararlaştırılmışsa pay, hesap dönemini izleyen en geç üç ay içinde belirlenerek ödenmelidir. Muacceliyet için m. 442/3 de aynı süreyi öngörür.')

t('orta', 'madde', [('406', (3,))],
  f'{K}, işçinin zorunlu ihtiyacı ortaya çıktığında işverenin hangi koşulla avans vermekle yükümlü olduğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Hakkaniyet gereği ödeyebilecek durumda ise hizmetiyle orantılı avans vermekle yükümlüdür.'],
  ['İşçinin yazılı talebi bulunursa her hâlde bir aylık ücret tutarında avans vermekle yükümlüdür.', 'İşverenin onayı varsa ancak yılda bir kez avans verebilir.', 'İşçinin kıdemi bir yılı doldurmuşsa ücretinin yarısı kadar avans vermelidir.', 'Avansı yalnızca toplu iş sözleşmesi öngörüyorsa vermekle yükümlüdür.', 'Avansı faizsiz vermek ve iki yıl içinde tahsil etmekle yükümlüdür.', 'İşçinin sağlık sorunu varsa ücretin iki katı kadar avans vermelidir.'],
  'TBK m. 406/4 uyarınca işveren, işçinin zorunlu ihtiyacının ortaya çıkması hâlinde ve hakkaniyet gereği ödeyebilecek durumda ise hizmetiyle orantılı olarak avans vermekle yükümlüdür.')

t('zor', 'madde', [('407', (1,))],
  f'{K}, işverenin işçiden olan alacağını ücret borcuyla takas etmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['İşçinin rızası olmadıkça takas edemez; ancak işçinin kasten sebep olduğu, yargı kararıyla sabit zarardan doğan alacaklar ücretin haczedilebilir kısmı kadar takas edilebilir.'],
  ['İşçinin rızası olmadıkça takas edemez; işçinin kasten verdiği zararlar için dahi takas yapılamaz.', 'İşçinin rızası aranmaksızın her alacağını ücretin yarısı oranında takas edebilir.', 'İşçinin kusurlu olduğu her zararı ücretin haczedilebilir kısmı kadar takas edebilir.', 'İşçinin rızası olmadıkça takas edemez; yalnızca işçinin ağır kusurundan doğan zararlar takas edilebilir.', 'İşçinin yazılı rızası alınmışsa ücretin tamamı takas edilebilir.', 'İşverenin takas hakkı yalnızca iş sözleşmesi sona erdikten sonra doğar.'],
  'TBK m. 407/2 uyarınca işveren, işçiden olan alacağı ile ücret borcunu işçinin rızası olmadıkça takas edemez; ancak işçinin kasten sebebiyet verdiği, yargı kararıyla sabit zarardan doğan alacaklar ücretin haczedilebilir kısmı kadar takas edilebilir.')

t('orta', 'madde', [('407', (2,))],
  f'{K}, ücretin işveren lehine kullanılacağına ilişkin anlaşmaların hukuki durumu aşağıdakilerden hangisidir?',
  ['Geçersizdir.'],
  ['Yazılı yapılmışsa geçerlidir.', 'İşçinin rızasıyla geçerlidir.', 'Hâkim onayıyla geçerli olur.', 'Ücretin yarısını aşmayan kısmı için geçerlidir.', 'Toplu iş sözleşmesine dayanıyorsa geçerlidir.', 'Bir yıllık süreyle geçerlidir.'],
  'TBK m. 407/3 uyarınca ücretin işveren lehine kullanılacağına ilişkin anlaşmalar geçersizdir.')

t('orta', 'vaka-yorum', [('408', (0,))],
  'Bir işveren, işçisine işyerinin kapısını kapatarak kusuruyla işgörmesini engellemiştir. İşçi bu süre içinde başka bir işte çalışarak gelir elde etmiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İşveren ücreti öder; işçinin başka işten kazandığı yarar ücretinden indirilir.'],
  ['İşveren ücreti ödemek zorunda değildir.', 'İşveren ücreti öder; işçiden bu işgörmeyi sonradan yerine getirmesini isteyebilir.', 'İşveren ücretin yarısını öder; başka işten kazanılan gelir indirilmez.', 'İşveren ücreti öder; başka işten kazanılan gelir tamamen işverene geçer.', 'İşveren ancak hâkim kararıyla ücreti ödemekle yükümlü olur.', 'İşveren ücreti öder; işçi bu süre için izinli sayılır.'],
  'TBK m. 408 uyarınca işveren işgörmeyi kusuruyla engellerse işçiye ücretini öder ve işgörmeyi sonradan isteyemez; ancak işçinin engelleme sebebiyle yapmaktan kurtulduğu giderler ile başka bir işten kazandığı veya kazanmaktan bilerek kaçındığı yararlar ücretinden indirilir.')

t('zor', 'madde', [('409', (0,))],
  f'{K}, uzun süreli bir hizmet ilişkisinde işçi kusuru olmaksızın iş gördüğü süreye oranla kısa bir süre işgörme edimini yerine getiremezse aşağıdakilerden hangisi doğrudur?',
  ['İşveren, başka yolla karşılanmadıkça o süre için hakkaniyete uygun bir ücret öder.'],
  ['İşveren, ücret ödemekle yükümlü değildir.', 'İşveren, ücretin tamamını her hâlde öder.', 'İşveren, yalnızca asgari ücretin yarısını öder.', 'İşveren, ücreti işçinin ileride çalışarak telafi etmesi şartıyla öder.', 'İşveren, ancak toplu iş sözleşmesi varsa ücret öder.', 'İşveren, ücretin dörtte birini ödemekle yükümlüdür.'],
  'TBK m. 409 uyarınca uzun süreli hizmet ilişkisinde işçi hastalık, askerlik veya kanundan doğan çalışma gibi sebeplerle kusuru olmaksızın kısa süre işgörme edimini yerine getiremezse işveren, başka bir yolla karşılanmadığı takdirde o süre için hakkaniyete uygun bir ücret öder.')

t('orta', 'madde', [('412', (0, 1))],
  f'{K}, parça başına veya götürü çalışan işçiye her işin başlamasından önce birim ücretini bildirmeyen işveren hangi ücreti ödemekle yükümlüdür?',
  ['Aynı veya benzer bir iş için belirlenmiş birim ücreti'],
  ['Asgari ücretin yarısını', 'İşçinin talep edeceği birim ücreti', 'Önceki ayın ortalama ücretini', 'Hâkimin belirleyeceği birim ücreti', 'İşverenin sonradan belirleyeceği birim ücreti', 'Sektördeki en düşük birim ücreti'],
  'TBK m. 412 uyarınca işveren her işin başlamasından önce birim ücretini bildirmekle yükümlüdür; bildirmezse aynı veya benzer iş için belirlenmiş birim ücreti öder.')

t('orta', 'madde', [('413', (0, 1))],
  f'{K}, aksine anlaşma veya yerel âdet yoksa işin görülmesi için gerekli araç ve malzemeyi kim sağlamakla yükümlüdür ve işçi kendi araç veya malzemesini işe özgülerse ne olur?',
  ['İşveren sağlar; işçinin araç ve malzemesi özgülenirse işveren uygun bir karşılık öder.'],
  ['İşçi sağlar; işveren ayrıca bir karşılık ödemek zorunda değildir.', 'İşveren sağlar; işçinin araç ve malzemesi özgülenirse işveren karşılık ödemez.', 'İşçi ile işveren eşit oranda sağlar; karşılık ödenmez.', 'İşçi sağlar; işveren araçların değerinin yarısını öder.', 'İşveren sağlar; işçinin araç ve malzemesi özgülenirse işveren aylık ücretin yarısını öder.', 'İşçi sağlar; araç yıpranmışsa işveren yeni araç alır.'],
  'TBK m. 413 uyarınca aksine anlaşma veya yerel âdet yoksa işveren gerekli araç ve malzemeyi sağlamakla yükümlüdür; işçi işverenle anlaşarak kendi araç veya malzemesini özgülerse işveren bunun için uygun bir karşılık öder.')

t('zor', 'madde', [('414', (1, 2))],
  f'{K}, işçinin zorunlu harcamalarına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Zorunlu harcamaların işçi tarafından bizzat karşılanmasına ilişkin anlaşmalar geçersizdir.'],
  ['Zorunlu harcamalar yazılı anlaşmayla tamamen işçiye yüklenebilir.', 'Götürü ödeme zorunlu harcamalardan az olabilir.', 'Zorunlu harcamaların yarısı işçiye yüklenebilir.', 'Harcamalar yalnızca işyeri dışında çalışmada ödenir.', 'Götürü ödeme ancak haftalık olarak yapılabilir.', 'Zorunlu harcamalar hâkim onayı olmadan işçiye yüklenemez.'],
  'TBK m. 414/3 uyarınca zorunlu harcamaların kısmen veya tamamen işçi tarafından karşılanmasına ilişkin anlaşmalar geçersizdir; m. 414/2 uyarınca götürü ödeme zorunlu harcamaları karşılayacak miktardan az olamaz.')

t('orta', 'madde', [('415', (1,))],
  f'{K}, işçi işverenle anlaşarak işin görülmesinde kendi motorlu aracını kullanıyorsa işveren hizmet için kullanıldığı ölçüde aşağıdakilerden hangilerini ödemekle yükümlüdür?',
  ['Araçla ilgili vergiyi', 'Zorunlu mali sorumluluk sigortası primini', 'Aracın yıpranması karşılığında uygun bir tazminatı'],
  ['Aracın satın alma bedelini', 'Aracın ruhsat harcını ve noter masrafını', 'İşçinin kişisel kaza sigortası primini', 'Aracın ikinci el değer kaybının tamamını', 'Aracın park ve otoyol ücretlerinin yarısını', 'Aracın kasko sigortası primini'],
  'TBK m. 415/2 uyarınca işveren, işçinin kendi motorlu aracını kullanması hâlinde araçla ilgili vergiyi, zorunlu mali sorumluluk sigortası primini ve yıpranma karşılığı uygun tazminatı hizmet için kullanıldığı ölçüde öder.')

t('orta', 'madde', [('416', (0, 1))],
  f'{K}, sözleşmeden doğan borçlarını yerine getirmek için düzenli masraf yapan işçiye avans en az hangi aralıklarla verilir?',
  ['En az ayda bir'],
  ['En az haftada bir', 'En az on beş günde bir', 'En az üç ayda bir', 'En az altı ayda bir', 'En az yılda bir', 'Her iş günü sonunda'],
  'TBK m. 416/2 uyarınca işçi sözleşmeden doğan borçlarını yerine getirmek için düzenli olarak masraf yapıyorsa kendisine en az ayda bir olmak üzere belirli aralıklarla uygun bir avans verilir.')

t('orta', 'madde', [('417', (0, 1, 2))],
  f'{K}, işverenin işçinin kişiliğinin korunmasına ve iş sağlığı ve güvenliğine ilişkin yükümlülükleri bakımından aşağıdakilerden hangileri doğrudur?',
  ['İşçilerin psikolojik ve cinsel tacize uğramamaları için gerekli önlemleri almakla yükümlüdür.', 'İşyerinde iş sağlığı ve güvenliği için gerekli her türlü önlemi almak ve araç gereçleri noksansız bulundurmakla yükümlüdür.', 'İşçinin ölümü veya vücut bütünlüğünün zedelenmesine bağlı zararların tazmini sözleşmeye aykırılık sorumluluğuna tabidir.'],
  ['İşçinin ölümüne bağlı zararlar yalnızca haksız fiil hükümlerine tabidir.', 'Taciz önlemleri yalnızca yazılı şikâyet hâlinde alınır.', 'İş sağlığı ve güvenliği önlemlerine uyma yükümlülüğü yalnızca işverene aittir.', 'İşçinin kişisel verileri işverence serbestçe kullanılabilir.', 'İşveren, kişilik haklarının ihlalinden ancak ağır kusurla sorumlu olur.', 'İşçilerin güvenliği için önlem almak yalnızca tehlikeli işlerde zorunludur.'],
  'TBK m. 417 uyarınca işveren işçinin kişiliğini korumak, psikolojik ve cinsel tacizi önlemek ve iş sağlığı ve güvenliği önlemlerini almakla yükümlüdür; işçiler de bu önlemlere uymak zorundadır. Ölüm, vücut bütünlüğünün zedelenmesi veya kişilik haklarının ihlali zararlarının tazmini sözleşmeye aykırılıktan doğan sorumluluk hükümlerine tabidir.')

t('zor', 'madde', [('418', (1,))],
  f'{K}, kusuru olmaksızın hastalık veya kazayla işgörme edimini yerine getiremeyen ve sosyal sigorta yardımlarından yararlanamayan işçinin bakım ve tedavisini işveren, bir yıla kadar çalışmış işçi için ne kadar süreyle sağlamak zorundadır?',
  ['İki hafta'],
  ['Bir hafta', 'Üç hafta', 'Dört hafta', 'Altı hafta', 'İki ay', 'Otuz gün'],
  'TBK m. 418/2 uyarınca bu hâlde işveren, bir yıla kadar çalışmış işçinin bakımını ve tedavisini iki hafta süreyle sağlamak zorundadır; bir yılı aşan her hizmet yılı için süre ikişer gün artırılır ve dört haftayı aşamaz.')

t('orta', 'madde', [('419', (0,))],
  f'{K}, işverenin işçiye ait kişisel verileri hangi ölçüde kullanabileceği bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yalnızca işçinin işe yatkınlığıyla ilgili veya sözleşmenin ifası için zorunlu olduğu ölçüde'],
  ['İşverenin gerekli gördüğü her ölçüde', 'İşçinin yazılı rızası olmaksızın hiçbir ölçüde', 'Ticari faaliyetin gerektirdiği her ölçüde', 'Üçüncü kişilere aktarılmak koşuluyla her ölçüde', 'İş sağlığı bakımından yararlı olabilecek her ölçüde', 'Sözleşmenin sona ermesinden sonra her ölçüde'],
  'TBK m. 419 uyarınca işveren işçiye ait kişisel verileri ancak işçinin işe yatkınlığıyla ilgili veya hizmet sözleşmesinin ifası için zorunlu olduğu ölçüde kullanabilir; özel kanun hükümleri saklıdır.')

t('zor', 'madde', [('420', (1, 2))],
  f'{K}, işçinin işverenden alacağına ilişkin ibra sözleşmesinin geçerli olabilmesi için aşağıdakilerden hangileri aranır?',
  ['İbranın yazılı olması', 'Sözleşmenin sona ermesinden başlayarak en az bir aylık sürenin geçmiş olması', 'Ödemenin hak tutarına nazaran noksansız ve banka aracılığıyla yapılması'],
  ['İbranın noter huzurunda düzenlenmesi', 'Sözleşmenin sona ermesinden başlayarak en az üç aylık sürenin geçmesi', 'İşçinin iki tanık önünde beyanda bulunması', 'Ödemenin işyerinde nakden ve imza karşılığı yapılması', 'İbra konusu alacağın yalnızca türünün belirtilmesi', 'İş müfettişinin onayının alınması'],
  'TBK m. 420/2 uyarınca ibra sözleşmesi yazılı olmalı, sözleşmenin sona ermesinden başlayarak en az bir ay geçmeli, alacağın türü ve miktarı açıkça belirtilmeli, ödeme hak tutarına nazaran noksansız ve banka aracılığıyla yapılmalıdır; aksi hâlde ibra kesin olarak hükümsüzdür.')

t('zor', 'vaka-yorum', [('420', (1, 2))],
  'Bir işçi, hizmet sözleşmesinin sona erdiği gün işvereninin hazırladığı ibraname başlıklı belgeyi imzalamıştır. Belgede alacak türleri ve miktarları açıkça yazılıdır ve ödeme banka aracılığıyla eksiksiz yapılmıştır.\n**Buna göre bu ibranamenin durumu aşağıdakilerden hangisidir?**',
  ['Sözleşmenin sona ermesinden en az bir ay geçmediği için kesin olarak hükümsüzdür.'],
  ['Alacak türleri açık olduğu için geçerlidir.', 'Ödeme bankadan yapıldığı için geçerlidir.', 'İşçi bir ay içinde itiraz etmezse geçerli olur.', 'Yalnızca ödenen miktar için geçerlidir.', 'Hâkim onayıyla geçerli hâle gelir.', 'Ancak işçinin yazılı rızası varsa iptal edilebilir.'],
  'TBK m. 420/2 uyarınca ibra sözleşmesi, sözleşmenin sona ermesinden başlayarak en az bir aylık sürenin geçmiş bulunması koşulunu da taşımalıdır; bu unsurları taşımayan ibra sözleşmeleri kesin olarak hükümsüzdür.')

t('orta', 'madde', [('420', (0,))],
  f'{K}, hizmet sözleşmelerine konulan ceza koşulunun hangi hâlde geçersiz olduğu aşağıdakilerden hangisidir?',
  ['Yalnızca işçi aleyhine konulmuşsa'],
  ['Hem işçi hem işveren aleyhine konulmuşsa', 'İşçinin ücretinin yarısını aşıyorsa', 'Yazılı olarak kararlaştırılmışsa', 'Belirli süreli sözleşmede yer almışsa', 'İşverenin rızasıyla konulmuşsa', 'Rekabet yasağına bağlanmışsa'],
  'TBK m. 420/1 uyarınca hizmet sözleşmelerine sadece işçi aleyhine konulan ceza koşulu geçersizdir.')

t('orta', 'madde', [('421', (0, 1))],
  f'{K}, belirsiz süreli hizmet sözleşmesinin feshi hâlinde işveren, bildirim süresi içinde işçiye ücretinde kesinti olmaksızın günde ne kadar iş arama izni vermekle yükümlüdür?',
  ['İki saat'],
  ['Bir saat', 'Üç saat', 'Dört saat', 'Yarım gün', 'Bir tam gün', 'Haftada iki gün'],
  'TBK m. 421/2 uyarınca işveren belirsiz süreli hizmet sözleşmesinin feshi hâlinde bildirim süresi içinde işçiye ücretinde kesinti olmaksızın günde iki saat iş arama izni vermekle yükümlüdür.')

t('orta', 'madde', [('422', (0,))],
  f'{K}, işverenin en az bir yıl çalışmış işçilere yılda en az kaç hafta ücretli yıllık izin vermekle yükümlü olduğu ve bu sürenin hangi işçiler için daha uzun olduğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['İki hafta; onsekiz yaşından küçük ve elli yaşından büyük işçiler için üç hafta'],
  ['İki hafta; onsekiz yaşından küçük işçiler için dört hafta', 'Üç hafta; elli yaşından büyük işçiler için dört hafta', 'Bir hafta; onsekiz yaşından küçük işçiler için iki hafta', 'Dört hafta; elli yaşından büyük işçiler için altı hafta', 'İki hafta; yalnızca elli yaşından büyük işçiler için üç hafta', 'Üç hafta; onsekiz yaşından küçük işçiler için iki hafta'],
  'TBK m. 422 uyarınca en az bir yıl çalışmış işçilere yılda en az iki hafta, onsekiz yaşından küçük ve elli yaşından büyük işçilere en az üç hafta ücretli yıllık izin verilir. Bu, Kanunun öngördüğü alt sınırdır; özel kanun hükümleri ayrıca uygulanabilir.')

t('zor', 'madde', [('423', (0, 1, 2))],
  f'{K}, yıllık ücretli izin süresinden indirim yapılmasına ilişkin aşağıdakilerden hangileri doğrudur?',
  ['İşçi kendi kusuruyla bir hizmet yılında toplam bir aydan uzun süre çalışmazsa her tam ay için bir gün indirim yapılabilir.', 'İşçi kusuru olmaksızın hastalık veya kaza gibi sebeplerle en çok üç ay çalışamazsa indirim yapılamaz.', 'Gebelik ve doğum sebebiyle en çok üç ay çalışamayan kadın işçinin iznine indirim yapılamaz.'],
  ['İşçinin kusuruyla çalışmadığı her gün için bir gün indirim yapılır.', 'Kusursuz hastalık hâlinde bir aydan fazla çalışılmayan süre için indirim yapılır.', 'Gebelik sebebiyle iki ay çalışamayan kadın işçinin iznine indirim yapılır.', 'Kusursuz sebeplerle altı aya kadar çalışılamayan sürede indirim yapılamaz.', 'Kusuru bulunan işçinin yıllık izin hakkı tamamen sona erer.', 'İndirim yasağı toplu iş sözleşmesiyle işçi aleyhine değiştirilebilir.'],
  'TBK m. 423 uyarınca işçinin kusuruyla bir hizmet yılında toplam bir aydan uzun süre çalışmaması hâlinde çalışılmayan her tam ay için bir gün indirim yapılabilir; kusursuz kişisel sebeplerle en çok üç ay ve gebelik ile doğum sebebiyle en çok üç ay işgörememe hâllerinde indirim yapılamaz; işçi aleyhine aksi düzenleme yapılamaz.')

t('orta', 'madde', [('424', (0, 1))],
  f'{K}, yıllık ücretli izinlerin kullanılmasına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['İzinler kural olarak aralıksız verilir, tarafların anlaşmasıyla ikiye bölünebilir.'],
  ['İzinler kural olarak üçe bölünerek verilir.', 'İzinler yalnızca işverenin takdiriyle ikiye bölünebilir.', 'İzin tarihlerini işçi tek başına belirler.', 'İzin tarihleri işçinin isteği gözetilmeksizin belirlenir.', 'İzinler yıl sonunda toplu olarak kullandırılır.', 'İzin tarihlerini hâkim belirler.'],
  'TBK m. 424 uyarınca yıllık ücretli izinler kural olarak aralıksız verilir, tarafların anlaşmasıyla ikiye bölünebilir; izin tarihlerini işveren, işyerinin menfaatleriyle bağdaştığı ölçüde işçinin isteklerini göz önünde tutarak belirler.')

t('orta', 'madde', [('425', (0, 1, 2))],
  f'{K}, yıllık ücretli izinle ilgili aşağıdakilerden hangileri doğrudur?',
  ['İşveren izin ücretini işçi izne başlamadan önce peşin olarak ödemek veya avans vermekle yükümlüdür.', 'İşçi, hizmet ilişkisi sürerken para karşılığında yıllık izin hakkından feragat edemez.', 'Sözleşme sona erince kullanılmayan izne ait ücretin zamanaşımı, sözleşmenin sona erdiği tarihte işlemeye başlar.'],
  ['İşveren izin ücretini işçi izinden döndükten sonra öder.', 'İşçi, ek bir ödeme karşılığında yıllık izin hakkından feragat edebilir.', 'Kullanılmayan izin ücretinin zamanaşımı izin hakkının doğduğu yıl sonunda işlemeye başlar.', 'Kullanılmayan izin ücreti, sözleşmenin sona erdiği tarihten önceki son ücret üzerinden ödenir.', 'İzin ücreti yalnızca işçinin yazılı talebiyle peşin ödenir.', 'Kullanılmayan izin ücreti işçinin ölümü hâlinde hak sahiplerine ödenmez.'],
  'TBK m. 425 uyarınca izin ücreti izne başlamadan önce peşin ödenir veya avans verilir; hizmet ilişkisi sürerken izin hakkından feragat edilemez; sona erme hâlinde kullanılmayan izin ücreti sona erme tarihindeki ücret üzerinden ödenir ve zamanaşımı sona erme tarihinde işlemeye başlar.')

t('orta', 'madde', [('426', (0, 1, 2))],
  f'{K}, hizmet belgesine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['İşveren işçinin isteği üzerine her zaman işin türünü ve süresini içeren belge vermekle yükümlüdür.', 'İşçinin açıkça istemesi hâlinde belgede becerisi ile tutum ve davranışları da belirtilir.', 'Belgenin zamanında verilmemesinden veya yanlış bilgi içermesinden zarar gören işçi veya yeni işveren tazminat isteyebilir.'],
  ['İşveren belgeyi yalnızca sözleşme sona erdiğinde vermekle yükümlüdür.', 'Belgede işçinin becerisi her hâlde işverence yazılır.', 'Yanlış bilgi içeren belge nedeniyle yalnızca işçi tazminat isteyebilir.', 'Hizmet belgesi vermek işverenin takdirindedir.', 'Belgenin verilmemesi hâlinde tazminat istenemez.', 'Belgede ücret miktarı yazılması zorunludur.'],
  'TBK m. 426 uyarınca işveren, işçinin isteği üzerine her zaman işin türünü ve süresini içeren hizmet belgesi verir; işçi açıkça isterse beceri ile tutum ve davranışlar da yazılır; zamanında verilmemesi veya yanlış bilgi nedeniyle zarar gören işçi ya da yeni işveren eski işverenden tazminat isteyebilir.')

t('zor', 'madde', [('427', (1, 2, 3))],
  f'{K}, işyerinin hukuki bir işlemle devri hâlinde, devirden önce doğmuş ve devir tarihinde ödenmesi gereken borçlardan devreden işverenin sorumluluğu devir tarihinden itibaren ne kadar süreyle sınırlıdır?',
  ['İki yıl'],
  ['Altı ay', 'Bir yıl', 'Üç yıl', 'Beş yıl', 'On yıl', 'Devir tarihinden itibaren sınırsızdır'],
  'TBK m. 428 uyarınca devirden önce doğmuş ve devir tarihinde ödenmesi gereken borçlardan devreden ve devralan işveren müteselsilen sorumludur; ancak devreden işverenin sorumluluğu devir tarihinden itibaren iki yıl ile sınırlıdır.', lbl='428')

t('zor', 'capraz-madde', [('427', (1, 2)), ('429', (0, 1))],
  f'{K}, işyerinin devri ile hizmet sözleşmesinin devri karşılaştırıldığında aşağıdakilerden hangisi doğrudur?',
  ['Hizmet sözleşmesinin sürekli olarak devri işçinin yazılı rızasına bağlıdır; işyerinin devrinde sözleşmeler hak ve borçlarıyla devralana geçer.'],
  ['Hizmet sözleşmesinin devri işçinin sözlü rızasıyla da yapılabilir; işyerinin devrinde sözleşmeler sona erer.', 'Her iki devirde de işçinin yazılı rızası aranır.', 'Her iki devirde de işçinin rızası aranmaz.', 'İşyerinin devrinde işçinin hizmet süresi devralanın işe başlama tarihinden itibaren sayılır.', 'Hizmet sözleşmesinin devrinde işçi, devralanın işe başladığı tarihe göre kıdem kazanır.', 'İşyeri devrinde yalnızca belirsiz süreli sözleşmeler devralana geçer.'],
  'TBK m. 428 uyarınca işyerinin devrinde hizmet sözleşmeleri bütün hak ve borçlarıyla devralana geçer. m. 429 uyarınca hizmet sözleşmesi ancak işçinin yazılı rızasıyla sürekli olarak başka işverene devredilebilir. Her iki hâlde de hizmet süresine bağlı haklarda devreden işveren yanında işe başlama tarihi esas alınır.', lbl='428, 429')

t('orta', 'madde', [('430', (1,))],
  f'{K}, belirli süreli hizmet sözleşmesi süresinin bitiminden sonra örtülü olarak sürdürülürse sözleşmenin durumu aşağıdakilerden hangisidir?',
  ['Belirsiz süreli sözleşmeye dönüşür.'],
  ['Aynı süreyle yenilenmiş sayılır.', 'Kendiliğinden sona erer.', 'Altı ay süreyle uzamış sayılır.', 'Ancak yazılı anlaşmayla devam edebilir.', 'Hâkim onayıyla belirsiz süreli olur.', 'Bir yıl süreli sözleşmeye dönüşür.'],
  'TBK m. 430/2 uyarınca belirli süreli sözleşme süresinin bitiminden sonra örtülü olarak sürdürülüyorsa belirsiz süreli sözleşmeye dönüşür; esaslı bir sebep varsa üst üste belirli süreli sözleşme kurulabilir.')

t('zor', 'madde', [('430', (2,))],
  f'{K}, on yıldan uzun süreli hizmet sözleşmesini taraflardan her biri on yıl geçtikten sonra hangi bildirim süresine uyarak feshedebilir?',
  ['Altı aylık fesih bildirim süresine uyarak'],
  ['Bir aylık fesih bildirim süresine uyarak', 'İki aylık fesih bildirim süresine uyarak', 'Üç aylık fesih bildirim süresine uyarak', 'Dokuz aylık fesih bildirim süresine uyarak', 'Bir yıllık fesih bildirim süresine uyarak', 'Bildirim süresine uymaksızın derhâl'],
  'TBK m. 430/3 uyarınca taraflardan her biri on yıldan uzun süreli hizmet sözleşmesini on yıl geçtikten sonra altı aylık fesih bildirim süresine uyarak feshedebilir; fesih ancak bu süreyi izleyen aybaşında hüküm ifade eder.')

t('orta', 'madde', [('434', (0,))],
  f'{K}, hizmet sözleşmesinin fesih hakkının kötüye kullanılarak sona erdirilmesi hâlinde işveren, işçiye hangi tutarda tazminat ödemekle yükümlüdür?',
  ['Fesih bildirim süresine ait ücretin üç katı'],
  ['Fesih bildirim süresine ait ücretin yarısı', 'Fesih bildirim süresine ait ücretin iki katı', 'Altı aylık ücret', 'Fesih bildirim süresine ait ücretin dört katı', 'Bir yıllık ücret', 'Üç aylık ücret'],
  'TBK m. 434 uyarınca fesih hakkının kötüye kullanılarak sözleşmenin sona erdirilmesi hâlinde işveren, işçiye fesih bildirim süresine ait ücretin üç katı tutarında tazminat öder.')

t('orta', 'madde', [('435', (0, 1))],
  f'{K}, hizmet sözleşmesini haklı sebeple derhâl fesheden taraf sebebi nasıl bildirmek zorundadır ve haklı sebep nasıl belirlenir?',
  ['Yazılı olarak bildirir; dürüstlük kurallarına göre hizmet ilişkisinin sürdürülmesi beklenemeyen durumlar haklı sebeptir.'],
  ['Sözlü olarak bildirir; yalnızca kanunda sayılan durumlar haklı sebeptir.', 'Noter aracılığıyla bildirir; sözleşmede yazılı durumlar haklı sebeptir.', 'Yazılı olarak bildirir; yalnızca işverenin kusurlu davranışları haklı sebeptir.', 'Sözlü olarak bildirir; tarafların kararlaştırdığı durumlar haklı sebeptir.', 'Hâkime başvurarak bildirir; yalnızca ağır kusur haklı sebeptir.', 'Yazılı olarak bildirir; yalnızca işçinin devamsızlığı haklı sebeptir.'],
  'TBK m. 435 uyarınca taraflardan her biri haklı sebeple sözleşmeyi derhâl feshedebilir ve fesih sebebini yazılı bildirmek zorundadır; dürüstlük kurallarına göre hizmet ilişkisini sürdürmesi beklenemeyecek bütün durum ve koşullar haklı sebep sayılır.')

t('orta', 'vaka-yorum', [('436', (0,))],
  'Bir işveren ödeme güçsüzlüğüne düşmüş ve işçilerin sözleşmeden doğan hakları, kendisine verilen uygun süre içinde güvenceye bağlanmamıştır.\n**Buna göre işçilerin durumu aşağıdakilerden hangisidir?**',
  ['Sözleşmeyi derhâl feshedebilirler.'],
  ['Sözleşmeyi ancak bildirim süresine uyarak feshedebilirler.', 'Sözleşmeyi yalnızca hâkim kararıyla feshedebilirler.', 'Ücretlerinin yarısıyla çalışmaya devam etmek zorundadırlar.', 'Sözleşme kendiliğinden sona erer.', 'Sözleşmeyi ancak bir yıl sonra feshedebilirler.', 'Fesih için işverenin yazılı onayı aranır.'],
  'TBK m. 436 uyarınca işverenin ödeme güçsüzlüğüne düşmesi hâlinde işçi, sözleşmeden doğan hakları uygun bir süre içinde güvenceye bağlanmazsa sözleşmeyi derhâl feshedebilir.')

t('zor', 'madde', [('438', (0, 2))],
  f'{K}, işverenin haklı sebep olmaksızın hizmet sözleşmesini derhâl feshetmesi hâlinde hâkimin ayrıca takdir edebileceği tazminatın üst sınırı aşağıdakilerden hangisidir?',
  ['İşçinin altı aylık ücreti'],
  ['İşçinin üç aylık ücreti', 'İşçinin bir yıllık ücreti', 'Fesih bildirim süresine ait ücret', 'İşçinin dört aylık ücreti', 'İşçinin iki yıllık ücreti', 'İşçinin kıdem yılı kadar aylık ücreti'],
  'TBK m. 438/3 uyarınca hâkim bütün durum ve koşulları göz önünde tutarak ayrıca bir tazminata karar verebilir; belirlenecek tazminat işçinin altı aylık ücretinden fazla olamaz.')

t('zor', 'madde', [('439', (0, 2))],
  f'{K}, işçinin haklı sebep olmaksızın işe başlamaması veya aniden işi bırakması hâlinde işveren hangi tazminatı isteyebilir ve bu hakkını hangi süre içinde kullanmak zorundadır?',
  ['Aylık ücretin dörtte birine eşit tazminat; otuz gün içinde'],
  ['Aylık ücretin yarısına eşit tazminat; otuz gün içinde', 'Aylık ücretin dörtte birine eşit tazminat; altmış gün içinde', 'Aylık ücretin tamamına eşit tazminat; otuz gün içinde', 'Aylık ücretin dörtte birine eşit tazminat; altı ay içinde', 'Aylık ücretin üçte birine eşit tazminat; on beş gün içinde', 'Üç aylık ücrete eşit tazminat; otuz gün içinde'],
  'TBK m. 439/1 uyarınca işveren aylık ücretin dörtte birine eşit tazminat isteme hakkına sahiptir; m. 439/3 uyarınca bu hakkını işe başlamamanın veya işi bırakmanın üzerinden başlayarak otuz gün içinde dava veya takip yoluyla kullanmak zorundadır, aksi hâlde hak düşer.')

t('orta', 'madde', [('440', (0,))],
  f'{K}, işçinin ölümü hâlinde işverenin sağ kalan eşine ve ergin olmayan çocuklarına yapmakla yükümlü olduğu ödeme, hizmet ilişkisi beş yıldan uzun sürmüşse kaç aylık ücret tutarındadır?',
  ['İki aylık'],
  ['Bir aylık', 'Üç aylık', 'Dört aylık', 'Altı aylık', 'Bir yıllık', 'Yarım aylık'],
  'TBK m. 440 uyarınca işveren işçinin sağ kalan eşine ve ergin olmayan çocuklarına, yoksa bakmakla yükümlü olduğu kişilere ölüm gününden başlayarak bir aylık, hizmet ilişkisi beş yıldan uzun sürmüşse iki aylık ücret tutarında ödeme yapar.')

t('orta', 'madde', [('441', (0, 1))],
  f'{K}, işverenin ölümü hâlinde hizmet sözleşmesinin durumu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Ağırlıklı olarak işverenin kişiliği dikkate alınarak kurulmuşsa kendiliğinden sona erer; işçi hakkaniyete uygun tazminat isteyebilir.'],
  ['Her durumda kendiliğinden sona erer ve işçi tazminat isteyemez.', 'Her durumda sona ermez; mirasçılar sözleşmeyi bir yıl içinde feshedebilir.', 'Ağırlıklı olarak işverenin kişiliği dikkate alınmışsa mirasçılar sözleşmeyi sürdürmek zorundadır.', 'Kendiliğinden sona erer; işçi yalnızca bir aylık ücret isteyebilir.', 'Sözleşme sona ermez; işçi derhâl fesih hakkını kullanabilir.', 'Sözleşme yalnızca belirli süreli ise sona erer.'],
  'TBK m. 441 uyarınca işverenin ölümü hâlinde mirasçıları onun yerini alır; ancak hizmet sözleşmesi ağırlıklı olarak işverenin kişiliği dikkate alınarak kurulmuşsa onun ölümüyle kendiliğinden sona erer ve işçi uğradığı zarar için mirasçılardan hakkaniyete uygun tazminat isteyebilir.')

t('zor', 'madde', [('442', (1,))],
  f'{K}, hizmet sözleşmesinin sona ermesiyle muaccel olan borçların muacceliyet anı, işçinin aracılığıyla kurulan ilişkilerde üçüncü kişinin borcu sözleşmenin sona ermesinden sonra ifa edilecekse yazılı anlaşmayla en çok ne kadar süreye kadar ertelenebilir?',
  ['Altı aya kadar'],
  ['Üç aya kadar', 'Bir yıla kadar', 'İki yıla kadar', 'Beş yıla kadar', 'Otuz güne kadar', 'On yıla kadar'],
  'TBK m. 442/2 uyarınca muacceliyet anı, üçüncü kişinin üstlendiği borç sözleşmenin sona ermesinden sonra ifa edilecekse altı aya, dönemsel edimlerde bir yıla, sigorta sözleşmelerinde veya ifası altı aydan uzun sürece yayılmış işlerde iki yıla kadar yazılı anlaşmayla ertelenebilir.')

t('orta', 'madde', [('443', (0, 1, 2))],
  f'{K}, hizmet sözleşmesinin sona ermesinde tarafların geri verme yükümlülüğüne ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Taraflardan her biri, diğerinin hesabına hizmetle ilişkili olarak aldığı şeyleri geri vermekle yükümlüdür.', 'İşçi, motorlu taşıtları ve trafik izin belgelerini geri vermekle yükümlüdür.', 'Tarafların hapis hakları saklıdır.'],
  ['İşçinin geri verme yükümlülüğü yalnızca yazılı taleple doğar.', 'İşçi alacaklarından fazla ücret ve masraf avanslarını geri vermek zorunda değildir.', 'Tarafların hapis hakları sözleşmenin sona ermesiyle ortadan kalkar.', 'Geri verme yükümlülüğü yalnızca işçiye aittir.', 'İşveren, işçinin eşyalarını sözleşme sona erince derhâl imha edebilir.', 'Geri verme borcu otuz günlük süre geçince kendiliğinden düşer.'],
  'TBK m. 443 uyarınca sözleşmenin sona ermesi hâlinde taraflardan her biri diğerinin hesabına hizmetle ilişkili olarak aldığı şeyleri geri verir; işçi özellikle motorlu taşıtları, trafik izin belgelerini ve alacaklarından fazla olan avansları geri verir; tarafların hapis hakları saklıdır.')

t('zor', 'madde', [('444', (1,))],
  f'{K}, işçinin sözleşmenin sona ermesinden sonraki rekabet yasağı kaydının geçerli olabilmesi için hizmet ilişkisinin işçiye hangi imkânı sağlaması gerekir?',
  ['Müşteri çevresi, üretim sırları veya işverenin yaptığı işler hakkında bilgi edinme imkânı'],
  ['İşverenin işyerinde yönetici olarak görev yapma imkânı', 'Ortaklık payı edinme imkânı', 'Yurt dışında eğitim alma imkânı', 'İşverenin taşınmazlarını kullanma imkânı', 'Sendikal faaliyette bulunma imkânı', 'Ücret dışında ikramiye alma imkânı'],
  'TBK m. 444/2 uyarınca rekabet yasağı kaydı, ancak hizmet ilişkisi işçiye müşteri çevresi, üretim sırları veya işverenin yaptığı işler hakkında bilgi edinme imkânı sağlıyorsa ve bu bilgilerin kullanılması işverenin önemli bir zararına sebep olacaksa geçerlidir.')

t('orta', 'madde', [('444', (0,))],
  f'{K}, işçinin işverene karşı sözleşmenin sona ermesinden sonra rekabet etmekten kaçınmayı üstlenebilmesi için aşağıdaki koşullardan hangileri birlikte aranır?',
  ['İşçinin fiil ehliyetine sahip olması', 'Yasağın yazılı olarak üstlenilmesi', 'Sözleşmenin sona ermesinden sonraki dönemi kapsaması'],
  ['İşçinin on yıldan fazla çalışmış olması', 'İşverenin ayrıca bedel ödemesi', 'Rekabet yasağının noter huzurunda yapılması', 'İşçinin yönetici kadrosunda bulunması', 'İşverenin ticaret siciline kayıtlı olması', 'Sözleşmenin belirsiz süreli olması'],
  'TBK m. 444/1 uyarınca fiil ehliyetine sahip işçi, işverene karşı sözleşmenin sona ermesinden sonra herhangi bir biçimde onunla rekabet etmekten kaçınmayı yazılı olarak üstlenebilir.')

t('orta', 'madde', [('446', (1,))],
  f'{K}, rekabet yasağına aykırı davranışın ceza koşuluna bağlandığı ve sözleşmede aksine hüküm bulunmadığı hâlde işçinin durumu aşağıdakilerden hangisidir?',
  ['Ceza koşulunu ödeyerek yasağa ilişkin borcundan kurtulur; miktarı aşan zararı gidermek zorundadır.'],
  ['Ceza koşulunu ödeyerek borcundan kurtulur; miktarı aşan zarardan sorumlu olmaz.', 'Ceza koşulunu ödese bile yasağa uymakla yükümlü kalır.', 'Ceza koşulunun yarısını ödeyerek borcundan kurtulur.', 'Ceza koşulu yerine yalnızca ek zararı ödemekle yükümlüdür.', 'Ceza koşulunu iki katı olarak ödemek zorundadır.', 'Ceza koşulunu ödemekle yetkili makama bildirimde bulunur.'],
  'TBK m. 446/2 uyarınca aykırı davranış ceza koşuluna bağlanmışsa ve aksine hüküm yoksa işçi, öngörülen miktarı ödeyerek rekabet yasağına ilişkin borcundan kurtulabilir; ancak miktarı aşan zararı gidermek zorundadır.')

t('zor', 'madde', [('447', (0, 1))],
  f'{K}, rekabet yasağının sona erdiği hâller aşağıdakilerden hangileridir?',
  ['İşverenin yasağın sürdürülmesinde gerçek yararının bulunmadığının belirlenmesi', 'Sözleşmenin haklı sebep olmaksızın işveren tarafından feshedilmesi', 'Sözleşmenin işverene yüklenebilen bir nedenle işçi tarafından feshedilmesi'],
  ['İşçinin yeni işyerinde ücretinin artması', 'İşverenin işletmesini başka bir ile taşıması', 'Sözleşmenin işçi tarafından haklı sebep olmaksızın feshedilmesi', 'İşçinin yaşının elliyi aşması', 'İşverenin ortaklarının değişmesi', 'Rekabet yasağı kaydının üç yıl geçmesi'],
  'TBK m. 447 uyarınca işverenin yasağın sürdürülmesinde gerçek bir yararının olmadığı belirlenirse veya sözleşme haklı sebep olmaksızın işveren tarafından ya da işverene yüklenebilen bir nedenle işçi tarafından feshedilirse rekabet yasağı sona erer.')

t('orta', 'madde', [('448', (0,))],
  f'{K}, pazarlamacılık sözleşmesinde pazarlamacının işlemlere hangi yer ve hesap bakımından aracılık ettiği aşağıdakilerden hangisidir?',
  ['Ticari işletme sahibi işveren hesabına ve işletmesinin dışında'],
  ['Kendi hesabına ve işletmenin içinde', 'Üçüncü kişi hesabına ve işletmenin içinde', 'Ticari işletme sahibi işveren hesabına ve yalnızca işletmenin içinde', 'Kendi hesabına ve işletmenin dışında', 'Ortaklık hesabına ve işletmenin dışında', 'Müşteri hesabına ve işyerinin dışında'],
  'TBK m. 448 uyarınca pazarlamacılık sözleşmesinde pazarlamacı sürekli olarak, ticari işletme sahibi işveren hesabına ve işletmesinin dışında her türlü işlemin yapılmasına aracılık etmeyi veya yazılı anlaşmada belirtilen işlemleri yapmayı üstlenir.')

t('zor', 'madde', [('451', (0, 1))],
  f'{K}, pazarlamacının müşterilerin ödememelerinden sorumlu olacağına ilişkin anlaşmalar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Kesin olarak hükümsüzdür; ancak kendi müşteri çevresiyle işlemde, uygun ek komisyon karşılığında her işlemdeki zararın dörtte birini geçmemek üzere yazılı olarak üstlenilebilir.'],
  ['Geçerlidir; zarar sınırsız olarak pazarlamacıya yüklenebilir.', 'Kesin olarak hükümsüzdür; hiçbir istisna kabul edilmez.', 'Geçerlidir; zararın yarısına kadar yazılı olarak üstlenilebilir.', 'Yalnızca sözlü olarak geçerlidir.', 'Ancak hâkim onayıyla geçerli olabilir.', 'Ek komisyon ödenmesi koşuluyla zararın tamamına kadar üstlenilebilir.'],
  'TBK m. 451/1 uyarınca pazarlamacının müşterilerin ödememesinden sorumlu olacağına ilişkin anlaşmalar kesin olarak hükümsüzdür. m. 451/2 uyarınca kendi müşteri çevresiyle işlem yapan pazarlamacı, uygun bir ek komisyon kararlaştırılması koşuluyla her işlemde işverenin zararının dörtte birini geçmemek üzere karşılamayı yazılı olarak üstlenebilir.')

t('orta', 'madde', [('454', (2,))],
  f'{K}, pazarlamacılık sözleşmesinde deneme süresi için ödenecek ücret serbestçe kararlaştırılabilir; ancak deneme süresi en çok ne kadar olabilir?',
  ['İki ay'],
  ['Bir ay', 'Üç ay', 'Dört ay', 'Altı ay', 'On beş gün', 'Bir yıl'],
  'TBK m. 454/3 uyarınca deneme süresi için ödenecek ücret serbestçe kararlaştırılabilir; ancak deneme süresi iki ayı geçemez.')

t('orta', 'madde', [('459', (0, 1))],
  f'{K}, komisyonu sabit ücretin en az beşte birini oluşturan ve önemli mevsimlik dalgalanmalardan etkilenen pazarlamacılık sözleşmesinde, yeni mevsim sırasında feshe ilişkin fesih süresi aşağıdakilerden hangisidir?',
  ['İki aylık fesih süresi'],
  ['Bir aylık fesih süresi', 'Üç aylık fesih süresi', 'Altı aylık fesih süresi', 'On beş günlük fesih süresi', 'Bir yıllık fesih süresi', 'Bildirim süresi aranmaz'],
  'TBK m. 459 uyarınca komisyon sabit ücretin en az beşte birini oluşturuyor ve önemli mevsimlik dalgalanmalardan etkileniyorsa taraflar yeni mevsim sırasında iki aylık fesih süresine uyarak sözleşmeyi feshedebilir.')

t('orta', 'madde', [('461', (0,))],
  f'{K}, evde hizmet sözleşmesinde işçinin işi nerede görmeyi üstlendiği aşağıdakilerden hangisidir?',
  ['Kendi evinde veya belirleyeceği başka bir yerde'],
  ['Yalnızca işverenin işyerinde', 'İşverenin belirleyeceği atölyede', 'Müşterilerin bulunduğu yerde', 'Yalnızca kendi evinde', 'İşverenin evinde', 'Sendikanın gösterdiği yerde'],
  'TBK m. 461 uyarınca evde hizmet sözleşmesi, işçinin işverenin verdiği işi kendi evinde veya belirleyeceği başka bir yerde, bizzat veya aile bireyleriyle birlikte ücret karşılığında görmeyi üstlendiği sözleşmedir.')

t('orta', 'madde', [('465', (0,))],
  f'{K}, evde hizmet sözleşmesinde işveren, işçinin teslim ettiği ürünün ayıplarını teslimden başlayarak ne kadar süre içinde işçiye bildirmelidir?',
  ['Bir hafta içinde'],
  ['Üç gün içinde', 'On beş gün içinde', 'Bir ay içinde', 'İki ay içinde', 'Altı ay içinde', 'Bir yıl içinde'],
  'TBK m. 465 uyarınca işveren, ürünü inceler ve varsa ayıpları teslimden başlayarak bir hafta içinde bildirir; süresinde bildirim yapılmazsa ürün mevcut durumuyla kabul edilmiş sayılır.')

t('orta', 'madde', [('466', (0,))],
  f'{K}, evde hizmet sözleşmesinde işçi işveren tarafından aralıksız çalıştırılıyorsa yapılan işin ücreti hangi dönemlerde ödenir?',
  ['On beş günde bir veya işçinin rızasıyla ayda bir'],
  ['Haftada bir veya işçinin rızasıyla ayda bir', 'Her ayın sonunda, işçi rıza gösterse bile değiştirilemez', 'On beş günde bir veya işçinin rızasıyla üç ayda bir', 'Ürünün her tesliminde', 'Her yıl sonunda toplu olarak', 'On günde bir veya işçinin rızasıyla iki ayda bir'],
  'TBK m. 466/1 uyarınca işçi işveren tarafından aralıksız çalıştırılıyorsa ücret on beş günde bir veya işçinin rızasıyla ayda bir; aralıklı çalıştırılıyorsa ürünün her tesliminde ödenir.')

# ---------------- Eser sözleşmesi ----------------
t('kolay', 'madde', [('470', (0,))],
  f'{K}, eser sözleşmesinde yüklenicinin üstlendiği edim aşağıdakilerden hangisidir?',
  ['Bir eser meydana getirmek'],
  ['İşsahibi hesabına vekâlet görmek', 'Bir şeyin kullanımını bırakmak', 'İşsahibine bağımlı olarak çalışmak', 'Bir malın mülkiyetini devretmek', 'Bir şeyi güvenli yerde saklamak', 'Taraflar arasında sözleşme kurulmasına aracılık etmek'],
  'TBK m. 470 uyarınca eser sözleşmesi, yüklenicinin bir eser meydana getirmeyi, işsahibinin de bunun karşılığında bir bedel ödemeyi üstlendiği sözleşmedir.')

t('orta', 'madde', [('471', (2, 3))],
  f'{K}, yüklenicinin eseri bizzat yapma yükümlülüğü ve araç gereç sağlama borcu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Kişisel özellikleri önem taşımıyorsa işi başkasına yaptırabilir; aksine âdet veya anlaşma yoksa araç ve gereçleri kendisi sağlar.'],
  ['İşi her durumda bizzat yapmak zorundadır; araç ve gereçleri işsahibi sağlar.', 'İşi her durumda başkasına yaptırabilir; araç ve gereçleri işsahibi sağlar.', 'Kişisel özellikleri önem taşısa da işi başkasına yaptırabilir; araç ve gereçleri kendisi sağlar.', 'İşi yalnızca işsahibinin yazılı izniyle başkasına yaptırabilir; araç gereçler işsahibine aittir.', 'Kişisel özellikleri önem taşımıyorsa işi başkasına yaptırabilir; araç gereçleri işsahibi sağlar.', 'İşi bizzat yapmak zorundadır; araç ve gereçleri kendisi sağlar.'],
  'TBK m. 471/3 uyarınca yüklenici eseri kendisi veya kendi yönetimi altında yaptırmakla yükümlüdür; kişisel özellikleri önem taşımıyorsa işi başkasına da yaptırabilir. m. 471/4 uyarınca aksine âdet veya anlaşma yoksa araç ve gereçleri kendisi sağlar.')

t('orta', 'madde', [('472', (0, 1))],
  f'{K}, eser sözleşmesinde malzemeyi kimin sağladığına göre yüklenicinin sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Malzemeyi yüklenici sağlamışsa ayıplı olması yüzünden işsahibine karşı satıcı gibi sorumlu olur.'],
  ['Malzemeyi yüklenici sağlamışsa ayıptan sorumlu olmaz.', 'Malzemeyi işsahibi sağlamışsa yüklenici hesap vermekle yükümlü değildir.', 'Malzemeyi işsahibi sağlamışsa yüklenici artanı kendisine alabilir.', 'Malzemeyi yüklenici sağlamışsa kiracı gibi sorumlu olur.', 'Malzemeyi yüklenici sağlamışsa vekil gibi sorumlu olur.', 'Malzemeyi işsahibi sağlamışsa satıcı gibi sorumlu olur.'],
  'TBK m. 472/1 uyarınca malzeme yüklenici tarafından sağlanmışsa yüklenici, ayıplı olması yüzünden işsahibine karşı satıcı gibi sorumludur. m. 472/2 uyarınca işsahibinin sağladığı malzemeyi özenle kullanmak, hesap vermek ve artanı geri vermek zorundadır.')

t('orta', 'vaka-yorum', [('472', (2,))],
  'Bir yüklenici, işsahibinin sağladığı malzemenin ayıplı olduğunu eser yapılırken fark etmiş, ancak bu durumu işsahibine bildirmeden işi sürdürmüştür.\n**Buna göre yüklenicinin durumu aşağıdakilerden hangisidir?**',
  ['Bildirmediği için bundan doğacak sonuçlardan sorumlu olur.'],
  ['Malzemeyi işsahibi sağladığı için hiçbir sorumluluk taşımaz.', 'Yalnızca malzemenin bedelinden sorumlu olur.', 'İş bitince bildirmesi hâlinde sorumluluktan kurtulur.', 'Sorumluluğu ancak ağır kusuru varsa doğar.', 'İşsahibi ile eşit oranda sorumlu olur.', 'Sorumluluğu kabul tarihinden iki yıl sonra doğar.'],
  'TBK m. 472/3 uyarınca işsahibinin sağladığı malzemenin veya gösterdiği yerin ayıplı olduğu anlaşılırsa yüklenici bu durumu hemen işsahibine bildirmek zorundadır; bildirmezse bundan doğacak sonuçlardan sorumlu olur.')

t('orta', 'madde', [('473', (0,))],
  f'{K}, yüklenicinin işi geciktirmesi nedeniyle kararlaştırılan zamanda bitiremeyeceği açıkça anlaşılırsa işsahibi ne yapabilir?',
  ['Teslim gününü beklemeden sözleşmeden dönebilir.'],
  ['Teslim gününü bekleyip ancak o zaman sözleşmeden dönebilir.', 'Bedelin yarısını ödeyerek sözleşmeden dönebilir.', 'Hâkimden süre isteyerek işi kendisi bitirebilir.', 'Yalnızca bedelden indirim isteyebilir.', 'Sözleşmeyi yalnızca noter aracılığıyla feshedebilir.', 'Eseri olduğu gibi kabul etmek zorundadır.'],
  'TBK m. 473/1 uyarınca yüklenicinin işe zamanında başlamaması veya işi geciktirmesi nedeniyle kararlaştırılan zamanda bitiremeyeceği açıkça anlaşılırsa işsahibi, teslim için belirlenen günü beklemek zorunda olmaksızın sözleşmeden dönebilir.')

t('orta', 'madde', [('474', (0, 1))],
  f'{K}, eserin tesliminden sonra işsahibinin ayıplara ilişkin yükümlülüğü ve tarafların bilirkişi incelemesi isteme hakkı bakımından aşağıdakilerden hangisi doğrudur?',
  ['İşsahibi eseri işlerin olağan akışına göre imkân bulur bulmaz gözden geçirmeli ve ayıpları uygun sürede bildirmelidir; taraflardan her biri giderini karşılayarak bilirkişi incelemesi isteyebilir.'],
  ['İşsahibi eseri teslimden sonra bir yıl içinde gözden geçirmelidir; bilirkişi incelemesini yalnızca yüklenici isteyebilir.', 'İşsahibi ayıpları ancak yıl sonunda bildirebilir; bilirkişi incelemesi yalnızca hâkim kararıyla yapılır.', 'İşsahibi ayıpları teslimden başlayarak yedi gün içinde bildirmelidir; bilirkişi incelemesi masrafını yüklenici karşılar.', 'İşsahibi ayıpları bildirme yükümlülüğü altında değildir; bilirkişi incelemesi yalnızca işsahibi tarafından istenebilir.', 'İşsahibi eseri gözden geçirmek için noter marifetiyle tutanak düzenlemelidir; bilirkişi tarafından rapor düzenlenmez.', 'İşsahibi ayıpları ancak üç ay sonra bildirebilir; bilirkişi giderlerini işsahibi karşılar.'],
  'TBK m. 474 uyarınca işsahibi, eserin tesliminden sonra işlerin olağan akışına göre imkân bulur bulmaz eseri gözden geçirmek ve ayıpları uygun süre içinde yükleniciye bildirmek zorundadır; taraflardan her biri giderini karşılayarak bilirkişi incelemesi ve rapor isteyebilir.')

t('orta', 'madde', [('475', (0, 1, 2, 3))],
  f'{K}, eserdeki ayıp sebebiyle yüklenicinin sorumlu olduğu hâllerde işsahibinin seçimlik hakları aşağıdakilerden hangileridir?',
  ['Sözleşmeden dönme', 'Eseri alıkoyup ayıp oranında bedelden indirim isteme', 'Aşırı masraf gerektirmiyorsa eserin ücretsiz onarılmasını isteme'],
  ['Yüklenicinin yerine eseri üçüncü kişiye yaptırıp masrafı yükleniciden isteme', 'Sözleşmeyi uyarlama davası açma', 'Bedelin iki katı tutarında ceza isteme', 'Ayıp sebebiyle eseri yeniden yapılmak üzere yükleniciye bırakıp bedeli iade almama', 'Teslim edilen eseri satma ve bedelinden pay alma', 'Yüklenicinin ortaklık payını devralma'],
  'TBK m. 475/1 uyarınca işsahibi, sözleşmeden dönme, ayıp oranında bedelden indirim veya aşırı masraf gerektirmiyorsa eserin ücretsiz onarılmasını seçimlik hak olarak kullanabilir; genel hükümlere göre tazminat isteme hakkı saklıdır.')

t('zor', 'madde', [('475', (5,))],
  f'{K}, eser işsahibinin taşınmazı üzerinde yapılmış ve sökülüp kaldırılması aşırı zarar doğuracaksa işsahibi ayıp sebebiyle aşağıdaki haklardan hangisini kullanamaz?',
  ['Sözleşmeden dönme'],
  ['Bedelden indirim isteme', 'Ücretsiz onarım isteme', 'Genel hükümlere göre tazminat isteme', 'Ayıbı bildirme', 'Bilirkişi incelemesi isteme', 'Ayıp oranında bedelin iade edilmesini isteme'],
  'TBK m. 475/6 uyarınca eser işsahibinin taşınmazı üzerinde yapılmış ve sökülüp kaldırılması aşırı zarar doğuracaksa işsahibi sözleşmeden dönme hakkını kullanamaz.')

t('zor', 'madde', [('476', (0,))],
  f'{K}, eserin ayıplı olması, yüklenicinin açık ihtarına rağmen işsahibinin verdiği talimattan doğmuşsa işsahibinin ayıptan doğan hakları bakımından aşağıdakilerden hangisi doğrudur?',
  ['İşsahibi ayıba bağlı haklarını kullanamaz.'],
  ['İşsahibi yalnızca bedelden indirim isteyebilir.', 'İşsahibi yalnızca sözleşmeden dönebilir.', 'İşsahibi ücretsiz onarımı isteyebilir.', 'İşsahibi haklarını ancak hâkim izniyle kullanabilir.', 'İşsahibi tazminatın yarısını isteyebilir.', 'İşsahibi haklarını bir yıl sonra kullanabilir.'],
  'TBK m. 476 uyarınca eserin ayıplı olması, yüklenicinin açıkça yaptığı ihtara karşın işsahibinin verdiği talimattan doğmuşsa veya başka bir sebeple işsahibine yüklenebilirse işsahibi eserin ayıplı olmasından doğan haklarını kullanamaz.')

t('zor', 'madde', [('477', (0, 1, 2))],
  f'{K}, eserin kabulünün yüklenicinin sorumluluğuna etkisi bakımından aşağıdakilerden hangileri doğrudur?',
  ['Eserin açıkça veya örtülü kabulünden sonra yüklenici sorumluluktan kurtulur.', 'Yüklenicinin kasten gizlediği ve usulüne göre gözden geçirmede fark edilemeyecek ayıplardan sorumluluk devam eder.', 'İşsahibi gözden geçirmeyi ve bildirimi ihmal ederse eseri kabul etmiş sayılır.'],
  ['Kabulden sonra yüklenici beş yıl boyunca her ayıptan sorumlu kalır.', 'Kasten gizlenen ayıplar da kabulle birlikte sorumluluğu sona erdirir.', 'Sonradan ortaya çıkan ayıp hâlinde bildirim yükümlülüğü yoktur.', 'Gözden geçirmenin ihmali eserin kabul edilmediği anlamına gelir.', 'Örtülü kabul yüklenicinin sorumluluğunu etkilemez.', 'Kabul yazılı yapılmadıkça sorumluluk sona ermez.'],
  'TBK m. 477 uyarınca eserin açıkça veya örtülü kabulünden sonra yüklenici sorumluluktan kurtulur; ancak kasten gizlenen ve gözden geçirmede fark edilemeyecek ayıplar için sorumluluk devam eder; işsahibi gözden geçirmeyi ve bildirimi ihmal ederse eseri kabul etmiş sayılır.')

t('orta', 'madde', [('478', (0,))],
  f'{K}, ayıplı eser sebebiyle açılacak davalar teslim tarihinden başlayarak taşınmaz yapılar dışındaki eserlerde, taşınmaz yapılarda ve yüklenicinin ağır kusuru varsa sırasıyla hangi sürelerin geçmesiyle zamanaşımına uğrar?',
  ['İki yıl, beş yıl ve yirmi yıl'],
  ['Bir yıl, iki yıl ve on yıl', 'İki yıl, on yıl ve yirmi yıl', 'Beş yıl, on yıl ve yirmi yıl', 'İki yıl, beş yıl ve on yıl', 'Bir yıl, beş yıl ve yirmi yıl', 'Altı ay, iki yıl ve beş yıl'],
  'TBK m. 478 uyarınca ayıplı eser sebebiyle açılacak davalar teslim tarihinden başlayarak taşınmaz yapılar dışındaki eserlerde iki yıl, taşınmaz yapılarda beş yıl, yüklenicinin ağır kusuru varsa eserin niteliğine bakılmaksızın yirmi yıl geçmesiyle zamanaşımına uğrar.')

t('orta', 'madde', [('479', (0, 1))],
  f'{K}, eser sözleşmesinde işsahibinin bedel ödeme borcu hangi anda muaccel olur?',
  ['Eserin teslimi anında'],
  ['Eserin yapılmasına başlandığı anda', 'Sözleşmenin kurulduğu anda', 'Eserin kabulünden bir ay sonra', 'Eserin yarısının tamamlandığı anda', 'Eserin kabulünü izleyen yılın başında', 'İşsahibinin ayıpları bildirme süresi dolunca'],
  'TBK m. 479 uyarınca işsahibinin bedel ödeme borcu eserin teslimi anında muaccel olur; parça parça teslim ve bedel parçalara göre belirlenmişse her parçanın bedeli onun teslimi anında muaccel olur.')

t('zor', 'madde', [('480', (0, 1))],
  f'{K}, götürü bedelle yapılan eser sözleşmesinde başlangıçta öngörülemeyen durumlar nedeniyle eserin yapılması son derece güçleşirse yüklenici aşağıdaki haklardan hangisini kullanabilir?',
  ['Hâkimden sözleşmenin yeni koşullara uyarlanmasını isteyebilir.'],
  ['Bedelin artırılmasını doğrudan işsahibinden isteyebilir.', 'Eserin yapılmasını durdurup bedelin yarısını isteyebilir.', 'Bedelin artırılmasını yalnızca yazılı ihtarla isteyebilir.', 'Sözleşmeyi bildirim yapmaksızın fesih edebilir.', 'Eseri üçüncü kişiye devredebilir.', 'Bedeli kendiliğinden yüzde yirmi artırabilir.'],
  'TBK m. 480/1 ve 480/2 uyarınca götürü bedelde yüklenici kural olarak bedelin artırılmasını isteyemez; ancak başlangıçta öngörülemeyen veya taraflarca göz önünde tutulmayan durumlar eserin yapılmasını son derece güçleştirirse yüklenici hâkimden sözleşmenin yeni koşullara uyarlanmasını, bu mümkün değilse sözleşmeden dönmeyi isteyebilir.')

t('orta', 'vaka-yorum', [('480', (0, 2))],
  'Bir yüklenici, bir evin boyanmasını götürü bedelle üstlenmiştir. İş, tahmin edilenden daha az malzeme ve emekle tamamlanmıştır.\n**Buna göre işsahibinin ödeme yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Belirlenen bedelin tamamını ödemekle yükümlüdür.'],
  ['Yalnızca fiilen harcanan emek ve masrafı öder.', 'Bedelden yüzde yirmi indirim isteyebilir.', 'Bedelin yarısını öder.', 'Hâkimden bedelin indirilmesini isteyebilir.', 'Bedeli ancak yüklenicinin yazılı izniyle indirebilir.', 'Bedelin iki katını öder.'],
  'TBK m. 480/3 uyarınca eser öngörülenden az emek ve masrafı gerektirmiş olsa bile işsahibi, belirlenen bedelin tamamını ödemekle yükümlüdür.')

t('orta', 'madde', [('481', (0,))],
  f'{K}, eserin bedeli önceden belirlenmemiş veya yaklaşık olarak belirlenmişse bedel nasıl belirlenir?',
  ['Yapıldığı yer ve zamanda eserin değerine ve yüklenicinin giderine bakılarak'],
  ['İşsahibinin takdirine göre', 'Yüklenicinin istediği tutarda', 'Eserin teslim tarihindeki asgari ücrete göre', 'Hâkimin belirleyeceği oranda yarı yarıya', 'Sözleşmenin kurulduğu yıldaki ortalama fiyata göre', 'Yalnızca yüklenicinin giderine bakılarak'],
  'TBK m. 481 uyarınca eserin bedeli önceden belirlenmemiş veya yaklaşık olarak belirlenmişse bedel, eserin yapıldığı yer ve zamandaki değerine ve yüklenicinin giderine bakılarak belirlenir.')

t('zor', 'madde', [('482', (0, 1))],
  f'{K}, yaklaşık olarak belirlenen bedelin işsahibinin kusuru olmaksızın aşırı ölçüde aşılacağı anlaşılırsa eser henüz tamamlanmamışken işsahibi hangi hakka sahiptir?',
  ['Sözleşmeden dönebilir.'],
  ['Eser tamamlanmadan hiçbir hak kullanamaz.', 'Aşan kısmı yükleniciye ödemek zorundadır.', 'Yalnızca bedelin yarısını ödeyerek sözleşmeyi sürdürebilir.', 'Eseri üçüncü kişiye yaptırabilir.', 'Hâkimden bedelin iki katı tazminat isteyebilir.', 'Ancak eser tamamlandıktan sonra sözleşmeden dönebilir.'],
  'TBK m. 482/1 uyarınca başlangıçta yaklaşık olarak belirlenen bedelin işsahibinin kusuru olmaksızın aşırı ölçüde aşılacağı anlaşılırsa işsahibi, eser henüz tamamlanmadan veya tamamlandıktan sonra sözleşmeden dönebilir.')

t('zor', 'madde', [('483', (0, 1))],
  f'{K}, eser teslimden önce beklenmedik olay sonucu yok olur ve işsahibi eseri teslim almada temerrüde düşmemişse yüklenicinin durumu aşağıdakilerden hangisidir?',
  ['Yaptığı işin ücretini ve giderlerinin ödenmesini isteyemez; malzemeye gelen hasar onu sağlayana aittir.'],
  ['Yaptığı işin ücretini işsahibinden isteyebilir; hasar işsahibine aittir.', 'Yalnızca giderlerinin yarısını isteyebilir.', 'Yaptığı işin değerini isteyebilir; hasar yükleniciye aittir.', 'Malzemeyi sağlayan taraf ne olursa olsun hasarı yüklenici üstlenir.', 'Ücretin yarısını isteyebilir; malzeme hasarı eşit paylaşılır.', 'Hâkimin takdir edeceği bir tazminat isteyebilir.'],
  'TBK m. 483/1 uyarınca eser teslimden önce beklenmedik olay sonucu yok olursa işsahibi eseri teslim almada temerrüde düşmedikçe yüklenici yaptığı işin ücretini ve giderlerinin ödenmesini isteyemez; malzemeye gelen hasar onu sağlayana ait olur.')

t('orta', 'madde', [('484', (0,))],
  f'{K}, işsahibi eserin tamamlanmasından önce sözleşmeyi hangi koşullarla feshedebilir?',
  ['Yapılmış kısmın karşılığını ödemek ve yüklenicinin bütün zararlarını gidermek koşuluyla'],
  ['Yalnızca yapılmış kısmın karşılığını ödemek koşuluyla', 'Yüklenicinin yazılı onayını almak koşuluyla', 'Bedelin yarısını peşin ödemek koşuluyla', 'Hâkimden izin almak koşuluyla', 'Yalnızca yüklenicinin zararlarını gidermek koşuluyla', 'Altı ay önceden bildirimde bulunmak koşuluyla'],
  'TBK m. 484 uyarınca işsahibi, eserin tamamlanmasından önce yapılmış olan kısmın karşılığını ödemek ve yüklenicinin bütün zararlarını gidermek koşuluyla sözleşmeyi feshedebilir.')

t('orta', 'madde', [('486', (0,))],
  f'{K}, yüklenicinin kişisel özellikleri göz önünde tutularak yapılmış eser sözleşmesi hangi hâllerde kendiliğinden sona erer?',
  ['Yüklenicinin ölümü veya kusuru olmaksızın eseri tamamlama yeteneğini kaybetmesi'],
  ['Yüklenicinin yerleşim yerini değiştirmesi', 'İşsahibinin ölümü', 'Yüklenicinin işi geciktirmesi', 'Eserin değerinin artması', 'İşsahibinin mali durumunun bozulması', 'Yüklenicinin başka bir iş üstlenmesi'],
  'TBK m. 486 uyarınca yüklenicinin kişisel özellikleri göz önünde tutularak yapılan sözleşme, onun ölümü veya kusuru olmaksızın eseri tamamlama yeteneğini kaybetmesi hâlinde kendiliğinden sona erer; işsahibi tamamlanan kısımdan yararlanabilecekse onu kabul edip karşılığını verir.')

# ---------------- Yayım sözleşmesi ----------------
t('orta', 'madde', [('488', (0,))],
  f'{K}, yayım sözleşmesinin geçerliliği hangi şekil şartına bağlıdır?',
  ['Yazılı şekilde yapılmış olması'],
  ['Noter huzurunda düzenlenmiş olması', 'Resmî şekilde yapılmış olması', 'İki tanık önünde yapılmış olması', 'Ticaret siciline tescil edilmiş olması', 'Telif hakları kurumunca onaylanmış olması', 'Şekle bağlı olmaması'],
  'TBK m. 488 uyarınca yayım sözleşmesinin geçerliliği yazılı şekilde yapılmış olmasına bağlıdır.')

t('orta', 'madde', [('490', (2,))],
  f'{K}, yayımlatan toplama bir eserin kendisine ait bölümlerini veya dergilerde çıkan uzun yazılarını, yayımın bitmesinden başlayarak en az ne kadar süre geçmedikçe yeniden yayımlatamaz?',
  ['Üç ay'],
  ['Bir ay', 'Altı ay', 'Bir yıl', 'İki yıl', 'On beş gün', 'Beş yıl'],
  'TBK m. 490/3 uyarınca yayımlatan, toplama bir eserin kendisine ait bölümlerini veya dergilerde çıkan uzun yazılarını yayımın bitmesinden başlayarak üç ay geçmedikçe yeniden yayımlatamaz.')

t('orta', 'madde', [('491', (0,))],
  f'{K}, yayım sözleşmesinde basım sayısı belirtilmemişse yayımcının kaç basım yapma hakkı vardır?',
  ['Ancak bir basım'],
  ['İki basım', 'Üç basım', 'Beş basım', 'Sınırsız sayıda basım', 'Yayımlatanın belirleyeceği sayıda basım', 'Eserin satış hızına göre belirlenecek sayıda basım'],
  'TBK m. 491/1 uyarınca sözleşmede basım sayısı belirtilmemişse yayımcının ancak bir basım yapma hakkı vardır.')

t('orta', 'madde', [('495', (0,))],
  f'{K}, çeviri hakkının yayımcıya geçebilmesi hangi koşula bağlıdır?',
  ['Bunun sözleşmede açıkça belirtilmiş olması'],
  ['Eserin yabancı dilde yayımlanmış olması', 'Yayımcının çeviri giderlerini karşılaması', 'Telif hakları kurumunun izin vermesi', 'Eser sahibinin ölümü', 'Eserin en az iki basım yapması', 'Yayımcının yabancı uyruklu olması'],
  'TBK m. 495 uyarınca çeviri hakkının yayımcıya geçebilmesi, bunun sözleşmede açıkça belirtilmiş olmasına bağlıdır.')

t('zor', 'vaka-yorum', [('498', (0, 1))],
  'Bir eser sahibi, el yazması olarak teslim ettiği eserin yayımcıda beklenmedik bir yangında yok olduğunu öğrenmiştir. Eser sahibinin bilgisayarında eserin bir kopyası bulunmaktadır.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Yayımcı bedeli ödemekle yükümlüdür; eser sahibi kopyayı yayımcıya vermelidir ve uygun karşılık isteyebilir.'],
  ['Yayımcı bedel ödemekle yükümlü değildir; eser sahibi kopyayı vermek zorunda değildir.', 'Yayımcı bedelin yarısını öder; eser sahibi kopyayı vermek zorundadır.', 'Yayımcı bedeli öder; eser sahibi kopyayı karşılıksız vermek zorundadır.', 'Sözleşme kendiliğinden sona erer; yayımcı tazminat öder.', 'Yayımcı bedeli öder; eser sahibi kopyayı yayımcıya vermek zorunda değildir.', 'Bedeli yalnızca yayımcının kusuru varsa öder.'],
  'TBK m. 498 uyarınca eser yayımcıya teslimden sonra beklenmedik hâl sonucu yok olsa bile yayımcı bedeli ödemekle yükümlüdür; eserin başka bir örneği eser sahibindeyse onu yayımcıya vermesi gerekir ve her iki durumda da uygun bir karşılık isteyebilir.')

# ---------------- Vekâlet ----------------
t('orta', 'madde', [('502', (0, 1, 2))],
  f'{K}, vekâlet sözleşmesine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Vekil, vekâlet verenin bir işini görmeyi veya işlemini yapmayı üstlenir.', 'Vekâlet hükümleri, niteliklerine uygun düştükleri ölçüde düzenlenmemiş işgörme sözleşmelerine de uygulanır.', 'Sözleşme veya teamül varsa vekil ücrete hak kazanır.'],
  ['Vekil her hâlde ücrete hak kazanır.', 'Vekâlet hükümleri yalnızca avukatlık sözleşmelerine uygulanır.', 'Vekâlet sözleşmesi yazılı yapılmadıkça geçerli olmaz.', 'Vekil, vekâlet verenin bağımlısı olarak çalışır.', 'Vekâlet hükümleri hizmet sözleşmelerine uygulanamaz.', 'Vekil ücrete ancak noter onayıyla hak kazanır.'],
  'TBK m. 502 uyarınca vekâlet sözleşmesinde vekil, vekâlet verenin bir işini görmeyi veya işlemini yapmayı üstlenir; vekâlet hükümleri niteliklerine uygun düştükleri ölçüde düzenlenmemiş işgörme sözleşmelerine de uygulanır; sözleşme veya teamül varsa vekil ücrete hak kazanır.')

t('orta', 'vaka-yorum', [('503', (0,))],
  'Bir avukata, mesleğinin gereği olan bir iş görülmesi önerilmiştir. Avukat, öneriyi hemen reddetmemiş ve herhangi bir cevap da vermemiştir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Vekâlet sözleşmesi kurulmuş sayılır.'],
  ['Vekâlet sözleşmesi kurulmuş sayılmaz.', 'Vekâlet sözleşmesi ancak yazılı kabulle kurulur.', 'Avukatın kabulü için üç günlük süre işler.', 'Sözleşme hâkim onayıyla kurulmuş sayılır.', 'Avukat yalnızca danışmanlık borcu altına girer.', 'Sözleşme ancak ücret kararlaştırılırsa kurulur.'],
  'TBK m. 503 uyarınca kendisine bir işin görülmesi önerilen kişi, bu işi görme konusunda resmî sıfata sahipse veya işin yapılması mesleğinin gereği ise ya da bu gibi işleri kabul edeceğini duyurmuşsa, öneri hemen reddedilmedikçe vekâlet sözleşmesi kurulmuş sayılır.')

t('orta', 'madde', [('505', (0, 1))],
  f'{K}, vekilin vekâlet verenin açık talimatından ayrılabilmesi için aşağıdakilerden hangisi gerekir?',
  ['Vekâlet verenden izin alma imkânının bulunmaması ve onun da durumu bilseydi izin vereceğinin açık olması'],
  ['Vekilin kendi görüşüne göre talimatı yerinde bulmaması', 'Vekâlet verenin sonradan onay vereceğinin umulması', 'İşin vekile daha kârlı görünmesi', 'Vekilin yazılı bildirimde bulunması', 'Üçüncü kişinin talimatın değiştirilmesini istemesi', 'Vekâlet verenin bir hafta içinde cevap vermemesi'],
  'TBK m. 505/1 uyarınca vekil açık talimata uymakla yükümlüdür; ancak vekâlet verenden izin alma imkânı bulunmadığında ve durumu bilseydi onun da izin vereceği açık olan hâllerde talimattan ayrılabilir. Diğer durumlarda talimattan ayrılırsa zararı karşılamadıkça borcunu ifa etmiş olmaz.')

t('orta', 'madde', [('506', (0,))],
  f'{K}, vekilin işi başkasına yaptırabilmesi hangi hâllerde mümkündür?',
  ['Vekile yetki verildiği veya durumun zorunlu ya da teamülün mümkün kıldığı hâllerde'],
  ['Her hâlde ve vekâlet verenin bilgisi olmaksızın', 'Yalnızca vekâlet verenin yazılı onayı varsa', 'Yalnızca hâkim izni alınmışsa', 'Yalnızca iş ücretli yapılıyorsa', 'Yalnızca vekil hastalanırsa', 'Yalnızca yerleşim yeri değişirse'],
  'TBK m. 506/1 uyarınca vekil vekâlet borcunu bizzat ifa etmekle yükümlüdür; ancak vekile yetki verildiği veya durumun zorunlu ya da teamülün mümkün kıldığı hâllerde işi başkasına yaptırabilir.')

t('zor', 'madde', [('507', (0, 1, 2))],
  f'{K}, vekilin işi başkasına gördürmesi hâlinde sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yetkisi dışına çıkarak gördürmüşse kendisi yapmış gibi sorumludur; vekâlet vermeye yetkiliyse yalnızca seçmede ve talimat vermede özen göstermekle yükümlüdür.'],
  ['Yetkisi dışına çıkarak gördürmüşse hiçbir sorumluluk taşımaz; vekâlet vermeye yetkiliyse kendisi yapmış gibi sorumludur.', 'Her iki hâlde de yalnızca seçmede özen göstermekle yükümlüdür.', 'Her iki hâlde de kendisi yapmış gibi sorumludur.', 'Yetkisi dışına çıkarsa yalnızca zararın yarısından sorumludur; yetkiliyse sorumluluk taşımaz.', 'Vekâlet veren, yerine geçen kişiye doğrudan başvuramaz.', 'Vekâlet vermeye yetkiliyse yalnızca talimat vermede özen göstermekle yükümlüdür.'],
  'TBK m. 507 uyarınca vekil yetkisi dışına çıkarak işi başkasına gördürdüğünde onun fiilinden kendisi yapmış gibi sorumludur; başkasına vekâlet vermeye yetkili ise yalnızca seçmede ve talimat vermede gerekli özeni göstermekle yükümlüdür; vekâlet veren, yerine geçen kişiye karşı haklarını doğrudan ileri sürebilir.')

t('orta', 'madde', [('508', (0, 1))],
  f'{K}, vekilin vekâlet verene tesliminde geciktiği para bakımından yükümlülüğü aşağıdakilerden hangisidir?',
  ['Geciktiği paranın faizini de ödemek'],
  ['Paranın iki katını ödemek', 'Yalnızca anaparayı ödemek', 'Yalnızca ceza koşulunu ödemek', 'Paranın yarısını ödemek', 'Faizi ancak ihtar çekilmişse ödemek', 'Hiçbir ek ödeme yapmamak'],
  'TBK m. 508/2 uyarınca vekil, vekâlet verene tesliminde geciktiği paranın faizini de ödemekle yükümlüdür.')

t('zor', 'madde', [('509', (0, 1))],
  f'{K}, vekilin kendi adına ve vekâlet veren hesabına gördüğü işlerden doğan üçüncü kişilerdeki alacağı vekâlet verene hangi anda kendiliğinden geçer?',
  ['Vekâlet verenin vekile karşı bütün borçlarını ifa ettiği anda'],
  ['Vekilin alacağı tahsil ettiği anda', 'İşin tamamlandığı anda', 'Vekâlet verenin yazılı talebi anında', 'Vekilin iflasına karar verildiği anda', 'Üçüncü kişinin borcu muaccel olduğu anda', 'Vekâlet sözleşmesinin kurulduğu anda'],
  'TBK m. 509/1 uyarınca vekilin kendi adına ve vekâlet veren hesabına gördüğü işlerden doğan üçüncü kişilerdeki alacağı, vekâlet verenin vekile karşı bütün borçlarını ifa ettiği anda kendiliğinden vekâlet verene geçer; vekilin iflasında vekâlet veren bunu iflas masasına karşı da ileri sürebilir.')

t('orta', 'madde', [('510', (0, 1))],
  f'{K}, vekâlet verenin vekilin yaptığı giderler ve verdiği avanslar bakımından yükümlülüğü aşağıdakilerden hangisidir?',
  ['Faiziyle birlikte ödemek ve vekili yüklendiği borçlardan kurtarmak'],
  ['Yalnızca anaparayı ödemek', 'Giderlerin yarısını ödemek', 'Giderleri ancak iş sonuçlandığında ödemek', 'Giderleri yalnızca hâkim kararıyla ödemek', 'Vekilin kusuruyla yapılan giderleri de ödemek', 'Faizi kararlaştırılmışsa ödemek, borçlardan kurtarmakla yükümlü olmamak'],
  'TBK m. 510/1 uyarınca vekâlet veren, vekâletin gereği gibi ifası için vekilin yaptığı giderleri ve verdiği avansları faiziyle birlikte ödemek ve yüklendiği borçlardan onu kurtarmakla yükümlüdür.')

t('orta', 'madde', [('511', (0, 1))],
  f'{K}, bir kişiye birlikte vekâlet verenlerin ve vekâleti birlikte üstlenenlerin sorumluluğu bakımından aşağıdakilerden hangisi doğrudur?',
  ['Her ikisi de müteselsilen sorumludur.'],
  ['Her ikisi de payları oranında sorumludur.', 'Vekâlet verenler müteselsil, birlikte üstlenen vekiller payları oranında sorumludur.', 'Vekâlet verenler payları oranında, birlikte üstlenen vekiller müteselsilen sorumludur.', 'Yalnızca ilk vekâlet veren sorumludur.', 'Sorumluluk ikincil niteliktedir.', 'Yalnızca yaşça büyük olan sorumludur.'],
  'TBK m. 511 uyarınca bir kişiye birlikte vekâlet verenler vekile karşı müteselsil olarak sorumludur; vekâleti birlikte üstlenenler de vekâletin ifasından müteselsilen sorumludur.')

t('zor', 'vaka-yorum', [('514', (0,))],
  'Bir vekil, vekâlet verenin ölümünden haberi olmaksızın onun adına bir işlem yapmıştır.\n**Buna göre bu işlemden doğan sonuç aşağıdakilerden hangisidir?**',
  ['Vekâlet verenin mirasçıları, sözleşme devam ediyormuş gibi sorumludur.'],
  ['İşlem geçersizdir; vekil kendi adına sorumlu olur.', 'Mirasçılar yalnızca işlemin yarısından sorumludur.', 'İşlemden yalnızca vekil sorumlu olur.', 'İşlem ancak mirasçıların onayıyla geçerli olur.', 'Üçüncü kişi işlemden dönebilir.', 'Mirasçılar ancak yazılı bildirimden sonra sorumlu olur.'],
  'TBK m. 514 uyarınca vekilin sözleşmenin sona erdiğini öğrenmeden önce yaptığı işlerden vekâlet veren veya mirasçıları sözleşme devam ediyormuş gibi sorumludur.')

t('orta', 'madde', [('516', (0,))],
  f'{K}, kredi emri veren, kredi borcundan hangi şartla kefil gibi sorumlu olur?',
  ['Kredi emri yazılı olmalıdır ve kredi emri verilen vekâletini aşmamalıdır.'],
  ['Kredi emri sözlü de olabilir ve kredi emri verilen vekâletini aşabilir.', 'Kredi emri noter huzurunda düzenlenmelidir.', 'Kredi emri verilen ayrıca teminat göstermelidir.', 'Kredi emri yalnızca ticari işlerde yapılabilir.', 'Kredi emri üç tanık önünde yapılmalıdır.', 'Kredi emri verenin kefilliği ancak ipotekle güvence altına alınırsa doğar.'],
  'TBK m. 516 uyarınca kredi emri verilen vekâletini aşmadıkça emri veren, kredi borcundan kefil gibi sorumlu olur; ancak kredi emri yazılı olmadıkça emri veren sorumlu olmaz.')

t('orta', 'madde', [('520', (0, 1, 2))],
  f'{K}, simsarlık sözleşmesine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Simsar, sözleşmenin kurulması hâlinde ücrete hak kazanır.', 'Simsarlık sözleşmesine kural olarak vekâlet hükümleri uygulanır.', 'Taşınmazlar konusundaki simsarlık sözleşmesi yazılı şekilde yapılmadıkça geçerli olmaz.'],
  ['Simsar, sözleşme kurulmasa da ücrete hak kazanır.', 'Simsarlık sözleşmesine hizmet sözleşmesi hükümleri uygulanır.', 'Taşınmazlar konusundaki simsarlık sözleşmesi şekle bağlı değildir.', 'Taşınmaz simsarlığı resmî şekilde yapılmalıdır.', 'Simsar, sözleşmenin tarafı olur.', 'Simsarlık ücreti her zaman alıcıdan alınır.'],
  'TBK m. 520 uyarınca simsarlık sözleşmesinde simsar, taraflar arasında sözleşme kurulması imkânının hazırlanmasını veya kurulmasına aracılık etmeyi üstlenir ve sözleşmenin kurulması hâlinde ücrete hak kazanır; kural olarak vekâlet hükümleri uygulanır; taşınmazlara ilişkin simsarlık sözleşmesi yazılı şekilde yapılmadıkça geçerli olmaz.')

t('orta', 'vaka-yorum', [('521', (0, 2))],
  'Bir simsar, bir daire satışına aracılık etmek için yürüttüğü faaliyette ilan ve yol masrafları yapmıştır. Sözleşmede simsarın yapacağı giderlerin kendisine ödeneceği kararlaştırılmıştır. Satış gerçekleşmemiştir.\n**Buna göre simsarın durumu aşağıdakilerden hangisidir?**',
  ['Ücrete hak kazanamaz; ancak giderleri ödenir.'],
  ['Ücrete hak kazanır; giderleri ödenmez.', 'Ücrete ve giderlere hak kazanamaz.', 'Ücretin yarısına hak kazanır.', 'Hem ücrete hem giderlere hak kazanır.', 'Giderleri yalnızca satış gerçekleşirse ödenir.', 'Ücrete ancak hâkim kararıyla hak kazanır.'],
  'TBK m. 521/1 uyarınca simsar ancak faaliyeti sonucunda sözleşme kurulursa ücrete hak kazanır; m. 521/3 uyarınca sözleşmede simsarın yapacağı giderlerin ödeneceği kararlaştırılmışsa faaliyet sonuçsuz kalsa bile giderleri ödenir.')

t('orta', 'madde', [('523', (0,))],
  f'{K}, simsar diğer tarafın menfaatine hareket eder veya dürüstlük kurallarına aykırı olarak diğer taraftan ücret sözü alırsa hangi sonucu doğar?',
  ['Ücrete ve yaptığı giderlere ilişkin haklarını kaybeder.'],
  ['Yalnızca ücret hakkını kaybeder.', 'Yalnızca giderlere ilişkin hakkını kaybeder.', 'Ücretin yarısına hak kazanır.', 'Ücretini ancak hâkim indirimiyle alır.', 'Sözleşme kendiliğinden hükümsüz olur.', 'Ücreti iki katına çıkar.'],
  'TBK m. 523 uyarınca simsar, borcuna aykırı davranarak diğer tarafın menfaatine hareket eder veya dürüstlük kurallarına aykırı olarak diğer taraftan ücret sözü alırsa ücrete ve yaptığı giderlere ilişkin haklarını kaybeder.')

t('orta', 'madde', [('524', (0,)), ('525', (0,))],
  f'{K}, simsarlık ücretine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Evlenme simsarlığından doğan ücret hakkında dava açılamaz ve takip yapılamaz.', 'Aşırı bir ücret kararlaştırılmışsa borçlunun istemiyle hâkim ücreti hakkaniyete uygun olarak indirebilir.', 'Ücret belirlenmemişse tarifeye, tarife yoksa teamüle göre ödenir.'],
  ['Evlenme simsarlığından doğan ücret icra yoluyla tahsil edilebilir.', 'Aşırı ücret hâkim tarafından indirilemez.', 'Ücret belirlenmemişse hâkim bedeli serbestçe takdir eder.', 'Aşırı ücret yalnızca alıcının istemiyle indirilebilir.', 'Evlenme simsarlığında ücret hakkı yalnızca yazılı sözleşmeyle doğar.', 'Ücret belirlenmemişse simsar ücrete hak kazanamaz.'],
  'TBK m. 524 uyarınca evlenme simsarlığından doğan ücret hakkında dava açılamaz ve takip yapılamaz; m. 525 uyarınca aşırı ücret borçlunun istemiyle hâkimce hakkaniyete uygun biçimde indirilebilir; m. 522 uyarınca ücret belirlenmemişse tarifeye, tarife yoksa teamüle göre ödenir.', lbl='522, 524, 525')

# ---------------- Vekâletsiz işgörme ----------------
t('orta', 'madde', [('526', (0,))],
  f'{K}, vekâleti olmaksızın başkasının hesabına işgören kimse, işi hangi esaslara uygun olarak görmekle yükümlüdür?',
  ['İşsahibinin menfaatine ve varsayılan iradesine uygun olarak'],
  ['Kendi menfaatine ve kendi iradesine uygun olarak', 'İşsahibinin açık talimatına uygun olarak', 'Üçüncü kişilerin menfaatine uygun olarak', 'Hâkimin belirleyeceği esaslara uygun olarak', 'Yalnızca kamu düzenine uygun olarak', 'Yerel âdete uygun olarak'],
  'TBK m. 526 uyarınca vekâleti olmaksızın başkasının hesabına işgören, o işi işsahibinin menfaatine ve varsayılan iradesine uygun olarak görmekle yükümlüdür.')

t('zor', 'madde', [('527', (0, 1))],
  f'{K}, vekâletsiz işgörenin sorumluluğuna ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Her türlü ihmalinden sorumludur.', 'İşi işsahibinin zararını veya zarar tehlikesini gidermek için yapmışsa sorumluluğu daha hafif değerlendirilir.', 'İşsahibinin hukuka uygun yasağına karşın işi yapmışsa beklenmedik hâlden de sorumlu olur.'],
  ['Yalnızca ağır kusurundan sorumludur.', 'Zarar tehlikesini gidermek için yapmışsa sorumluluğu daha ağır değerlendirilir.', 'İşsahibinin yasağına rağmen işi yapsa bile beklenmedik hâlden sorumlu olmaz.', 'Yalnızca kasıtlı zararlardan sorumludur.', 'İşi yapmamış olsaydı bile zararın doğacağını ispat etse de sorumluluktan kurtulamaz.', 'Sorumluluğu işin sonuçlanmasıyla birlikte sona erer.'],
  'TBK m. 527 uyarınca vekâletsiz işgören her türlü ihmalinden sorumludur; işsahibinin zararını veya zarar tehlikesini gidermek amacıyla yapmışsa sorumluluğu daha hafif değerlendirilir; işsahibinin hukuka veya ahlaka aykırı olmayan yasağına rağmen işi yapmışsa beklenmedik hâlden de sorumlu olur.')

t('orta', 'vaka-yorum', [('529', (0, 1))],
  'Bir kişi, komşusu tatildeyken evinin çatısından su sızdığını fark etmiş ve komşusunun menfaatine olarak bir ustaya tamirat yaptırmıştır. Onarım gereği gibi yapılmıştır, ancak masrafları komşusu ödemeyi reddetmektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Komşu, zorunlu ve yararlı masrafları faiziyle ödemekle yükümlüdür.'],
  ['Komşu, yalnızca masrafın yarısını ödemekle yükümlüdür.', 'Komşu, hiçbir masraf ödemek zorunda değildir.', 'Komşu, masrafları faizsiz ve işgörenin kusuru varsa ödemekle yükümlüdür.', 'Komşu, masrafları ancak onay vermişse öder.', 'Komşu, yalnızca onarımın değerini öder, masrafları ödemez.', 'Komşu, onarım sonucu elde edilen yararı aşan kısmı ödemez.'],
  'TBK m. 529/1 uyarınca işin işsahibinin menfaatine yapılması hâlinde işsahibi, işgörenin durumun gereğine göre zorunlu ve yararlı bulunan bütün masrafları faiziyle ödemek ve gördüğü iş dolayısıyla üstlendiği edimleri ifa etmekle yükümlüdür; umulan sonuç gerçekleşmemiş olsa bile özenli işgören hakkında da uygulanır.')

t('orta', 'madde', [('530', (0,))],
  f'{K}, iş işsahibinin menfaatine yapılmamış olsa bile işsahibinin işgörenin masraflarını ödeme yükümlülüğünün kapsamı aşağıdakilerden hangisidir?',
  ['Zenginleştiği ölçüde'],
  ['Yapılan masrafın tamamı kadar', 'Masrafın yarısı kadar', 'Masrafın iki katı kadar', 'İşgörenin istediği ölçüde', 'Hâkimin belirleyeceği ölçüde', 'Yararlandığı sürenin yarısı kadar'],
  'TBK m. 530 uyarınca işsahibi, kendi menfaatine yapılmamış olsa bile işgörmeden doğan faydaları edinme hakkına sahiptir; ancak zenginleştiği ölçüde işgörenin masraflarını ödemek ve giriştiği borçlardan onu kurtarmakla yükümlüdür.')

# ---------------- Komisyon ----------------
t('orta', 'madde', [('532', (0,))],
  f'{K}, alım veya satım komisyonculuğunda komisyoncunun işlemleri hangi adla ve hangi hesaba yaptığı aşağıdakilerden hangisidir?',
  ['Kendi adına ve vekâlet verenin hesabına'],
  ['Vekâlet verenin adına ve hesabına', 'Kendi adına ve hesabına', 'Vekâlet verenin adına ve kendi hesabına', 'Üçüncü kişi adına ve vekâlet veren hesabına', 'Müşteri adına ve kendi hesabına', 'Ortaklık adına ve vekâlet veren hesabına'],
  'TBK m. 532 uyarınca alım veya satım komisyonculuğu, komisyoncunun ücret karşılığında kendi adına ve vekâlet verenin hesabına kıymetli evrak ve taşınırların alım veya satımını üstlendiği sözleşmedir.')

t('orta', 'madde', [('535', (0, 1))],
  f'{K}, vekâlet verenin belirlediği bedelin altında mal satan komisyoncunun durumu aşağıdakilerden hangisidir?',
  ['Malı satmasaydı vekâlet verenin daha fazla zarar göreceğini ve yeniden talimat almaya elverişli bulunmadığını ispat etmedikçe farkı gidermekle yükümlüdür.'],
  ['Hiçbir hâlde farkı gidermekle yükümlü değildir.', 'Farkın yarısını gidermekle yükümlüdür.', 'Her hâlde farkı gidermekle yükümlüdür; ispat imkânı yoktur.', 'Farkı yalnızca ağır kusuru varsa giderir.', 'Fark kadar komisyon ücretinden mahrum kalır.', 'Farkı ancak hâkim kararıyla öder.'],
  'TBK m. 535/1 uyarınca vekâlet verenin belirlediği bedelin altında mal satan komisyoncu, malı satmasaydı vekâlet verenin daha fazla zarar göreceğini ve durumun yeniden talimat almaya elverişli bulunmadığını ispat etmedikçe belirlenen bedel ile satış bedeli arasındaki farkı gidermekle yükümlüdür.')

t('zor', 'madde', [('535', (1,)), ('536', (0,))],
  f'{K}, komisyoncunun vekâlet verenin talimatından yararlanma ve veresiye satış yetkisi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Belirlenen bedelin altında mal alan veya üstünde satan komisyoncu farkı alıkoyamaz; vekâlet veren yasaklamadıkça malı satış yerindeki ticari teamüle göre veresiye de satabilir.'],
  ['Belirlenen bedelin altında mal alan komisyoncu farkı alıkoyabilir; veresiye satış her hâlde yasaktır.', 'Fark alıkonulamaz; ancak veresiye satış vekâlet verenin yazılı izniyle yapılabilir.', 'Fark yarı yarıya paylaşılır; veresiye satış teamüle bakılmaksızın serbesttir.', 'Fark alıkonulabilir; veresiye satış yalnızca peşin ödeme güvencesiyle yapılabilir.', 'Fark vekâlet verene ödenir; veresiye satış yalnızca borsada kayıtlı mallarda yapılabilir.', 'Fark komisyoncuya aittir; veresiye satış yasaklamadıkça serbesttir.'],
  'TBK m. 535/2 uyarınca belirlenen bedelin altında mal alan veya üstünde satan komisyoncu bu işlemlerden doğan farkı alıkoyamaz. m. 536 uyarınca vekâlet veren yasaklamadıkça malı satış yerindeki ticari teamüle göre veresiye de satabilir; izinsiz veresiye satışta zarara katlanır.')

t('orta', 'madde', [('537', (0,))],
  f'{K}, komisyoncunun işlemde bulunduğu borçluların ödememelerinden sorumlu olabilmesi için aşağıdaki hâllerden hangileri aranır?',
  ['Açıkça garanti vermiş olması', 'Bulunduğu yerdeki ticari teamülün bunu gerektirmesi', 'Yetkisi olmaksızın veresiye mal satmış olması'],
  ['Vekâlet verenin yazılı talep etmesi', 'İşlemin borsada yapılmış olması', 'Komisyoncunun ücretinin yarısını peşin alması', 'Mal bedelinin yüksek olması', 'Borçlunun yabancı uyruklu olması', 'İşlemin üç ayı aşan vadeyle yapılması'],
  'TBK m. 537/1 uyarınca komisyoncu, yetkisi olmaksızın veresiye mal satması dışında, işlemde bulunduğu borçluların ödememelerinden sorumlu olmaz; ancak açıkça garanti vermişse veya bulunduğu yerdeki ticari teamül gerektiriyorsa sorumlu olur.')

t('orta', 'madde', [('540', (0, 1))],
  f'{K}, komisyoncu vekâlet verene satın aldığından fazla veya sattığından eksik bir bedel bildirirse hangi sonuç doğar?',
  ['Ücret alma hakkını kaybeder.'],
  ['Ücretin yarısına hak kazanır.', 'Ücretini iki kat alır.', 'Sözleşme kendiliğinden hükümsüz olur.', 'Yalnızca masraflarını alma hakkını kaybeder.', 'Ücret alma hakkını korur, ancak faiz öder.', 'Vekâlet veren komisyoncuyu işlemin tarafı sayamaz.'],
  'TBK m. 540/1 uyarınca komisyoncu vekâlet verene karşı dürüstlük kurallarına aykırı davranır, özellikle ona satın aldığından fazla veya sattığından eksik bir bedel bildirirse ücret alma hakkını kaybeder.')

t('orta', 'madde', [('541', (0,))],
  f'{K}, komisyoncunun hapis hakkı hangi mallar üzerinde bulunur?',
  ['Sattığı malın bedeli ve satın aldığı mal üzerinde'],
  ['Yalnızca vekâlet verenin diğer mallarında', 'Yalnızca ödenmiş bedeller üzerinde', 'Vekâlet verenin bütün malvarlığında', 'Yalnızca satılamayan mallarda', 'Yalnızca borsada kayıtlı mallarda', 'Hiçbir mal üzerinde hapis hakkı yoktur'],
  'TBK m. 541 uyarınca komisyoncunun sattığı malın bedeli ve satın aldığı mal üzerinde hapis hakkı vardır.')

t('zor', 'madde', [('543', (0, 1))],
  f'{K}, borsada kayıtlı veya piyasa fiyatı bulunan malları satmaya veya satın almaya yetkili komisyoncunun kendisiyle işlem yapabilmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Aksine talimat yoksa yapabilir; işlemin yapıldığını aynı gün vekâlet verene bildirmek zorundadır.'],
  ['Aksine talimat yoksa yapabilir; işlemi bir hafta içinde bildirebilir.', 'Aksine talimat olmadıkça yapamaz.', 'Her hâlde yapabilir; bildirim yapmak zorunda değildir.', 'Yalnızca vekâlet verenin yazılı izniyle yapabilir.', 'Yapabilir; ancak alışılmış ücretini bu hâllerde isteyemez.', 'Yapabilir; işlem anındaki değer değil ilk talimat tarihindeki değer esas alınır.'],
  'TBK m. 543 uyarınca borsada kayıtlı veya piyasa fiyatı bulunan mallar için yetkili komisyoncu, aksine talimat yoksa kendisiyle işlem yapabilir; bu hâllerde işlem anındaki değerler esas alınır, alışılmış ücret ve gider isteyebilir ve işlemin yapıldığını aynı gün vekâlet verene bildirmek zorundadır.')

# ---------------- Ticari temsilci ve yardımcıları ----------------
t('orta', 'madde', [('548', (0, 1))],
  f'{K}, ticari temsilcinin yetkisine ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Açıkça yetkili kılınmadıkça taşınmazları devredemez veya bir hakla sınırlandıramaz.'],
  ['Taşınmazları işletme sahibinin bilgisi olmaksızın devredebilir.', 'Kambiyo taahhüdünde bulunamaz.', 'Yalnızca işletmenin alışılmış işlemlerini yapabilir.', 'İşletmenin amacına giren işlemleri yapamaz.', 'Taşınmazları devredebilir, ancak bir hakla sınırlandıramaz.', 'İyiniyetli üçüncü kişilere karşı yetkili sayılmaz.'],
  'TBK m. 548 uyarınca ticari temsilci iyiniyetli üçüncü kişilere karşı işletme sahibi adına kambiyo taahhüdünde bulunmaya ve işletmenin amacına giren her türlü işlemi yapmaya yetkili sayılır; açıkça yetkili kılınmadıkça taşınmazları devredemez veya bir hak ile sınırlandıramaz.')

t('zor', 'madde', [('549', (0, 1, 2, 3))],
  f'{K}, ticari temsilcinin temsil yetkisine ilişkin sınırlamaların iyiniyetli üçüncü kişilere karşı hüküm doğurması bakımından aşağıdakilerden hangileri doğrudur?',
  ['Şube ile sınırlandırma ve birlikte imza koşulu, ticaret siciline tescil edilmedikçe iyiniyetli üçüncü kişilere karşı hüküm doğurmaz.', 'Diğer sınırlamalar tescil edilmiş olsa bile iyiniyetli üçüncü kişilere karşı ileri sürülemez.', 'Birlikte imza koşulunda diğerlerinin katılımı olmaksızın tek temsilcinin imzası işletme sahibini bağlamaz.'],
  ['Her sınırlama tescilden bağımsız olarak iyiniyetli üçüncü kişilere karşı geçerlidir.', 'Diğer sınırlamalar tescil edilirse iyiniyetli üçüncü kişilere karşı ileri sürülebilir.', 'Birlikte imza koşulunda tek temsilcinin imzası işletme sahibini bağlar.', 'Şube ile sınırlandırma ancak noter onayıyla geçerlidir.', 'Tescil, sınırlamaların hiçbirinde sonuç doğurmaz.', 'Sınırlamalar yalnızca ilan edilmişse hüküm doğurur.'],
  'TBK m. 549 uyarınca temsil yetkisi bir şubenin işleriyle veya birlikte imza koşuluyla sınırlandırılabilir; bu sınırlamalar tescil edilmedikçe iyiniyetli üçüncü kişilere karşı hüküm doğurmaz, diğer sınırlamalar tescil edilmiş olsalar bile ileri sürülemez; birlikte imza koşulunda tek temsilcinin imzası işletme sahibini bağlamaz.')

t('zor', 'madde', [('550', (0, 1))],
  f'{K}, temsil yetkisinin sona ermesi bakımından iyiniyetli üçüncü kişiler için aşağıdakilerden hangisi doğrudur?',
  ['Sona erme ticaret siciline tescil ve ilan edilmediği sürece yetki iyiniyetli üçüncü kişiler için geçerliliğini korur.'],
  ['Sona erme tescilden bağımsız olarak üçüncü kişilere karşı hemen hüküm doğurur.', 'Sona ermenin yalnızca ilan edilmesi yeterlidir.', 'Sona erme ancak mahkeme kararıyla üçüncü kişilere karşı ileri sürülebilir.', 'Yetki, sona erme tarihinden otuz gün sonra geçerliliğini kaybeder.', 'Sona ermenin tescili gerekli değildir.', 'Yetkinin verildiği tescil edilmemişse sona erme de tescil edilemez.'],
  'TBK m. 550 uyarınca temsil yetkisinin verildiği tescil edilmemiş olsa bile sona erdiği tescil edilir; sona erme ticaret siciline tescil ve ilan edilmediği sürece yetki iyiniyetli üçüncü kişiler için geçerliliğini korur.')

t('orta', 'madde', [('551', (0, 1))],
  f'{K}, ticari vekilin açıkça yetkili kılınmadıkça yapamayacağı işlemler aşağıdakilerden hangileridir?',
  ['Ödünç olarak para veya benzerlerini almak', 'Kambiyo taahhüdünde bulunmak', 'Dava açmak ve açılmış davayı takip etmek'],
  ['İşletmenin alışılmış satış işlemlerini yapmak', 'Faturaları imzalamak', 'Müşterilere ödeme süresi vermek', 'İşletmenin günlük işlerini yürütmek', 'Mal teslim almak', 'Ayıp bildirimlerini kabul etmek'],
  'TBK m. 551/2 uyarınca ticari vekilin yetkisi işletmenin alışılmış bütün işlemlerini kapsar; ancak açıkça yetkili kılınmadıkça ödünç olarak para veya benzerlerini alamaz, kambiyo taahhüdünde bulunamaz, dava açamaz ve açılmış davayı takip edemez.')

t('orta', 'madde', [('552', (0, 4))],
  f'{K}, perakende satış yapan ticari işletmelerin görevlileri, kendilerine yazıyla yetki verilmedikçe satış bedellerini nerede isteyip alamazlar?',
  ['İşletme dışında ve kasa görevlileri atanmışsa işletme içinde'],
  ['İşletme içinde, her hâlde', 'Yalnızca işletme dışında', 'Hiçbir yerde, bedeli almaya yetkili sayılmazlar', 'İşletme içinde, kasa görevlisi atanmamışsa', 'Yalnızca müşterinin evinde', 'İşletmenin şubelerinde'],
  'TBK m. 552/5 uyarınca perakende ve benzeri satışlarla uğraşan işletmelerin görevli veya hizmetlileri, kendilerine yazıyla yetki verilmedikçe işletme dışında ve kasa görevlileri atanmışsa işletme içinde satış bedellerini isteyip alamazlar.')

t('orta', 'madde', [('553', (0, 1))],
  f'{K}, ticari temsilci, ticari vekil veya diğer tacir yardımcısı işletme sahibinin izni olmaksızın işletmenin yaptığı türden iş yaparsa işletme sahibi hangi hakkı kullanabilir?',
  ['Zararının giderilmesini veya bu işlerin kendi hesabına yapılmış sayılmasını isteyebilir.'],
  ['Yalnızca sözleşmeyi feshedebilir.', 'Yalnızca ücretinden kesinti yapabilir.', 'Hiçbir hak kullanamaz.', 'Yalnızca ceza koşulu isteyebilir.', 'İşleri yalnızca iptal ettirebilir.', 'Yalnızca ticari vekilin yetkisini artırabilir.'],
  'TBK m. 553/2 uyarınca buna aykırı davranılırsa işletme sahibi uğradığı zararın giderilmesini isteyebileceği gibi, bunun yerine yapılan işlerin kendi hesabına yapılmış sayılmasını ve bu işler dolayısıyla alınan ücretin verilmesini veya aynı işlerden doğan alacağın devredilmesini isteyebilir.')

t('orta', 'madde', [('554', (0, 1))],
  f'{K}, işletme sahibinin fiil ehliyetini kaybetmesi veya ölümünün ticari temsilcilerin yetkisine etkisi aşağıdakilerden hangisidir?',
  ['Yetkilerini sona erdirmez.'],
  ['Yetkileri kendiliğinden sona erer.', 'Yetkileri otuz gün sonra sona erer.', 'Yetkileri ancak mirasçıların onayıyla devam eder.', 'Yetkileri yarı yarıya daralır.', 'Yetkileri hâkim kararıyla sona erer.', 'Yetkileri yalnızca ölüm hâlinde sona erer.'],
  'TBK m. 554/2 uyarınca işletme sahibinin fiil ehliyetini kaybetmesi veya ölümü, ticari temsilcilerin, ticari vekillerin ve diğer tacir yardımcılarının yetkisini sona erdirmez; işletme sahibi yetkileri her zaman geri alabilir.')

# ---------------- Havale ----------------
t('orta', 'madde', [('555', (0,))],
  f'{K}, havale işleminde havale edenin yetkili kıldığı taraflar aşağıdakilerden hangileridir?',
  ['Havale ödeyicisi ve havale alıcısı'],
  ['Komisyoncu ve vekâlet veren', 'Kefil ve asıl borçlu', 'Saklayan ve saklatan', 'Simsar ve müşteri', 'Ödünç veren ve ödünç alan', 'Ticari temsilci ve işletme sahibi'],
  'TBK m. 555 uyarınca havale, havale edenin kendi hesabına para, kıymetli evrak veya mislî eşyayı havale alıcısına vermek üzere havale ödeyicisini, bunları kendi adına kabul etmek üzere havale alıcısını yetkili kıldığı hukuki işlemdir.')

t('orta', 'madde', [('556', (0, 1))],
  f'{K}, havale edenin havale alıcısına olan borcunun ifası amacıyla havale yapıldığında borç hangi anda sona erer?',
  ['Havale ödeyicisinin borcu ifa etmesiyle'],
  ['Havalenin yapıldığı anda', 'Havale alıcısının havaleyi kabul ettiği anda', 'Havale edenin bildirimde bulunduğu anda', 'Havale ödeyicisinin kabul beyanıyla', 'Havale tarihinden otuz gün sonra', 'Havale alıcısının havale ödeyicisine başvurduğu anda'],
  'TBK m. 556/1 uyarınca havale, havale edenin havale alıcısına olan borcunun ifası amacıyla yapılıyorsa bu borç ancak havale ödeyicisinin borcu ifa etmesiyle sona erer.')

t('zor', 'madde', [('557', (0,))],
  f'{K}, çekince belirtmeksizin havaleyi kabul eden havale ödeyicisi, havale alıcısına karşı aşağıdaki savunmalardan hangisini ileri süremez?',
  ['Havale eden ile kendisi arasındaki ilişkiden doğan savunmaları'],
  ['Havale alıcısı ile kendisi arasındaki ilişkiden doğan savunmaları', 'Havalenin içeriğinden doğan savunmaları', 'Havale alıcısı ile havale eden arasındaki ilişkiden doğan savunmaları', 'Havale ile ilgili yetki eksikliğine dayanan savunmaları', 'Havalenin şekline ilişkin savunmaları', 'Havale konusunun belirsizliğine ilişkin savunmaları'],
  'TBK m. 557 uyarınca havale ödeyicisi çekince belirtmeksizin havaleyi kabul ettiğini bildirirse ifa ile yükümlü olur ve ona karşı ancak aralarındaki ilişkiden veya havalenin içeriğinden doğan savunmaları ileri sürebilir; havale eden ile kendi arasındaki ilişkiden doğan savunmaları ileri süremez.')

t('orta', 'madde', [('559', (0, 1, 2))],
  f'{K}, havale edenin havale alıcısına verdiği yetkiyi geri alabilmesi bakımından aşağıdakilerden hangileri doğrudur?',
  ['Havale eden yetkiyi her zaman geri alabilir.', 'Havale alıcısının alacağını elde etmesi amacıyla verilen yetki geri alınamaz.', 'Havale edenin iflasında henüz kabul edilmemiş havale kendiliğinden sona erer.'],
  ['Havale eden, alacaklının yararına verilen yetkiyi de her zaman geri alabilir.', 'Yetkinin geri alınması için havale alıcısının onayı gerekir.', 'Havale edenin iflası havaleyi hiçbir hâlde sona erdirmez.', 'Havale ödeyicisi kabul beyanında bulunduktan sonra da yetki geri alınabilir.', 'Havale eden yetkiyi yalnızca noter aracılığıyla geri alabilir.', 'Yetki, ancak hâkim kararıyla geri alınabilir.'],
  'TBK m. 559 uyarınca havale eden yetkiyi her zaman geri alabilir; ancak havale alıcısının yararına, özellikle alacağını elde etmesi amacıyla verilen yetkiyi geri alamaz; havale ödeyicisi kabulü açıklamadığı sürece geri alabilir; havale edenin iflasında henüz kabul edilmemiş havale kendiliğinden sona erer.')

# ---------------- Saklama ----------------
t('kolay', 'madde', [('561', (0,))],
  f'{K}, saklama sözleşmesinde saklayanın üstlendiği borç aşağıdakilerden hangisidir?',
  ['Saklatanın bıraktığı taşınırı güvenli bir yerde koruma altına almak'],
  ['Saklatanın bıraktığı taşınmazı kiraya vermek', 'Saklatanın bıraktığı taşınırı satmak', 'Saklatanın bıraktığı taşınırı kullanmak', 'Saklatanın bıraktığı parayı faizle işletmek', 'Saklatanın adına işlem yapmak', 'Saklatanın bıraktığı taşınırın mülkiyetini devralmak'],
  'TBK m. 561 uyarınca saklama sözleşmesi, saklayanın saklatanın kendisine bıraktığı bir taşınırı güvenli bir yerde koruma altına almayı üstlendiği sözleşmedir.')

t('orta', 'madde', [('563', (0, 1))],
  f'{K}, saklayan saklatanın izni olmaksızın saklananı kullanırsa aşağıdakilerden hangisi doğrudur?',
  ['Uygun bir kullanım bedeli öder; kullanmamış olsaydı bile zararın doğacağını ispat etmedikçe beklenmedik hâl zararlarından da sorumlu olur.'],
  ['Hiçbir ödeme yapmaz; yalnızca saklananı geri verir.', 'Kullanım bedeli öder; beklenmedik hâl zararından sorumlu olmaz.', 'Saklananın değerinin yarısını öder.', 'Saklama ücretini kaybeder; başka bir sorumluluğu doğmaz.', 'Sözleşme kendiliğinden sona erer ve sorumluluk kalkar.', 'Kullanım bedelini yalnızca saklatanın talebiyle öder.'],
  'TBK m. 563 uyarınca saklayan, saklatanın izni olmadıkça saklananı kullanamaz; aykırı davranırsa uygun bir kullanım bedeli ödemekle yükümlü olduğu gibi, kullanmamış olsaydı bile zararın doğacağını ispat etmedikçe beklenmedik hâlden doğacak zararlardan da sorumlu olur.')

t('orta', 'madde', [('564', (0,))],
  f'{K}, saklama sözleşmesinde bir süre belirlenmiş olsa bile saklatanın isteği üzerine saklayanın yükümlülüğü aşağıdakilerden hangisidir?',
  ['Saklananı bütün çoğalmalarıyla birlikte geri vermek'],
  ['Süre dolana kadar saklananı geri vermemek', 'Saklananı yalnızca aslıyla geri vermek', 'Saklananı otuz gün sonra geri vermek', 'Saklananı hâkim kararıyla geri vermek', 'Saklananı yarı değeriyle geri vermek', 'Saklananı yalnızca ücret ödendiğinde geri vermek'],
  'TBK m. 564 uyarınca saklama sözleşmesinde süre belirlenmiş olsa bile saklayan, saklatanın her zaman ileri sürebileceği istem üzerine saklananı bütün çoğalmalarıyla birlikte geri vermekle yükümlüdür; saklatan ise belirlenen süre dikkate alınarak yapılan masrafları öder.')

t('zor', 'madde', [('565', (0, 1))],
  f'{K}, süre belirlenmiş saklama sözleşmesinde saklayan, saklananı sürenin sona ermesinden önce hangi hâlde geri verebilir?',
  ['Öngörülemeyen durumlar dolayısıyla sözleşmenin devamı saklanan için tehlikeli veya kendisi için zararlı olursa'],
  ['Saklatan geri alma talebinde bulunmazsa', 'Saklama ücreti ödenmezse', 'Saklayan başka bir işe girerse', 'Saklananın değeri artarsa', 'Yer değişikliği yapmak isterse', 'Her hâlde ve dilediği zaman'],
  'TBK m. 565/1 uyarınca saklayan belirlenmiş sürenin sona ermesinden önce saklananı geri veremez; ancak öngörülemeyen durumlar dolayısıyla sözleşmenin devamı saklanan için tehlikeli veya kendisi için zararlı olursa süre dolmadan da geri verebilir; süre belirlenmemişse her zaman geri verebilir.')

t('zor', 'madde', [('568', (0, 1))],
  f'{K}, üçüncü bir kişi saklanan üzerinde ayni hak iddia etse bile saklayan hangi durumlarda saklananı saklatana geri vermekle yükümlüdür?',
  ['Saklanan haczedilmedikçe veya saklayana karşı istihkak davası açılmadıkça'],
  ['Üçüncü kişi hakkını ispat edene kadar', 'Üçüncü kişi yazılı ihtar çekmedikçe', 'Her hâlde ve hiçbir koşul aranmaksızın', 'Saklatan ücreti ödemedikçe', 'Üçüncü kişinin iddiası hâkim tarafından incelenene kadar', 'Üçüncü kişi saklananın zilyetliğini devralmadıkça'],
  'TBK m. 568 uyarınca üçüncü kişi ayni hak iddia etse bile saklanan haczedilmedikçe veya saklayana karşı istihkak davası açılmadıkça saklayan onu saklatana geri vermekle yükümlüdür; haciz veya dava hâlinde durumu hemen saklatana bildirmelidir.')

t('orta', 'madde', [('570', (0, 1, 2))],
  f'{K}, saklayana bırakılan para ve diğer mislî eşya bakımından aşağıdakilerden hangileri doğrudur?',
  ['Parayı mislen geri vermek açıkça veya örtülü kararlaştırılmışsa paranın yararı ve hasarı saklayana aittir.', 'Paranın mühürsüz ve açık olarak bırakılması örtülü anlaşma sayılır.', 'Saklayan, açık yetki verilmedikçe diğer mislî eşya veya kıymetli evrak üzerinde tasarrufta bulunamaz.'],
  ['Paranın yararı ve hasarı her hâlde saklatana aittir.', 'Paranın mühürsüz bırakılması örtülü anlaşma sayılmaz.', 'Saklayan, kıymetli evrak üzerinde saklatanın bilgisi olmaksızın tasarrufta bulunabilir.', 'Mislen geri verme ancak noter onayıyla kararlaştırılabilir.', 'Paranın hasarı saklayanın ücretinden mahsup edilir.', 'Mislî eşya her durumda saklayana devredilmiş sayılır.'],
  'TBK m. 570 uyarınca saklayanın parayı aynen değil mislen geri vermesi açıkça veya örtülü kararlaştırılmışsa paranın yararı ve hasarı kendisine aittir; paranın mühürsüz ve açık bırakılması örtülü anlaşma sayılır; açıkça yetki verilmedikçe diğer mislî eşya veya kıymetli evrak üzerinde tasarruf edemez.')

t('orta', 'madde', [('573', (0, 1))],
  f'{K}, ardiyecinin aynı tür ve nitelikteki mislî şeyleri birbirine karıştırabilmesi için aşağıdakilerden hangisi gerekir?',
  ['Açıkça yetkili kılınmış olması'],
  ['Saklatanların hepsinin hazır bulunması', 'Karıştırmanın yalnızca bir kısım malda yapılması', 'Hâkim kararının bulunması', 'Karıştırma sonrası bildirim yapması', 'Malların bozulma riskinin bulunması', 'Ardiye ücretinin ödenmiş olması'],
  'TBK m. 573 uyarınca ardiyeci açıkça yetkili kılınmadıkça aynı tür ve nitelikteki mislî şeyleri birbirine karıştıramaz; yetkiye dayanılarak karıştırılanlar üzerinde saklatanlardan her biri hakkıyla orantılı pay isteyebilir.')

t('orta', 'madde', [('574', (1,))],
  f'{K}, ardiye ücreti ne zaman ödenir?',
  ['Her üç ayda bir ve her hâlde malların tümünün veya bir bölümünün geri alınması sırasında'],
  ['Her ayın sonunda', 'Her altı ayda bir', 'Yıl sonunda toplu olarak', 'Malların teslimi sırasında peşin olarak', 'Her hafta sonunda', 'Yalnızca malların tamamının geri alınması sırasında'],
  'TBK m. 574/2 uyarınca bakım, taşıma ve gümrük gibi giderler hemen; ardiye ücreti ise her üç ayda bir ve her hâlde malların tümünün veya bir bölümünün geri alınması sırasında ödenir.')

t('orta', 'madde', [('576', (0, 1))],
  f'{K}, otel, motel, pansiyon gibi yerleri işletenlerin konaklayanların getirdikleri eşyaya ilişkin sorumluluğunun, işletene veya çalışanlarına kusur yüklenmedikçe üst sınırı aşağıdakilerden hangisidir?',
  ['Her konaklayan için günlük konaklama ücretinin üç katı'],
  ['Her konaklayan için günlük konaklama ücretinin on katı', 'Her konaklayan için aylık ücretin yarısı', 'Eşyanın tam değeri', 'Her konaklayan için günlük konaklama ücretinin yarısı', 'Her oda için haftalık ücretin iki katı', 'Her konaklayan için günlük ücretin otuz katı'],
  'TBK m. 576/2 uyarınca işletenlerin sorumluluğu, kendilerine veya çalışanlarına kusur yüklenmedikçe konaklayanlardan her biri için günlük konaklama ücretinin üç katını aşamaz.')

t('orta', 'madde', [('579', (1,))],
  f'{K}, garaj ve otopark işletenlerinin sorumluluğu, kendilerine veya çalışanlarına kusur yüklenmedikçe saklananların her biri için alınan günlük saklama ücretinin kaç katını aşamaz?',
  ['On katını'],
  ['İki katını', 'Üç katını', 'Beş katını', 'Yirmi katını', 'Elli katını', 'Yüz katını'],
  'TBK m. 579/2 uyarınca garaj, otopark ve benzeri yerleri işletenlerin sorumluluğu, kendilerine veya çalışanlarına kusur yüklenmedikçe saklananların her biri için alınan günlük saklama ücretinin on katını aşamaz.')

t('zor', 'capraz-madde', [('576', (1,)), ('577', (0, 1)), ('579', (1,))],
  f'{K}, otel işletenin ve otopark işletenin sorumluluklarına ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Kıymetli eşya işletene saklanmak üzere bırakılmamışsa işleten ancak kusuru hâlinde sorumlu olur; otopark işletenin kusursuz sorumluluğu günlük saklama ücretinin on katıyla sınırlıdır.'],
  ['Kıymetli eşya bırakılmamışsa işleten kusursuz sorumludur; otopark işletenin sorumluluğu sınırsızdır.', 'Otel işletenin kusursuz sorumluluğu günlük konaklama ücretinin on katıdır; otoparkta üç katıdır.', 'Kıymetli eşyayı saklamak üzere almış işleten yalnızca konaklama ücretinin üç katından sorumlu olur.', 'Her iki işletenin sorumluluğu da günlük ücretin üç katıyla sınırlıdır.', 'Otel işleten, sorumsuzluğu ilan ederek sorumluluktan kurtulabilir.', 'Otopark işleten, sorumsuzluğu ilan ederek sorumluluktan kurtulabilir.'],
  'TBK m. 577/1 uyarınca kıymetli eşya, para veya kıymetli evrak işletene saklanmak üzere bırakılmamışsa işleten ancak kendisinin veya çalışanlarının kusuru hâlinde sorumludur; m. 579/2 uyarınca garaj ve otopark işletenlerin kusursuz sorumluluğu günlük saklama ücretinin on katıyla sınırlıdır; m. 578/2 ve m. 579/3 uyarınca sorumsuzluk ilanı sorumluluktan kurtarmaz.')

t('orta', 'madde', [('578', (0, 1))],
  f'{K}, konaklayan zararını öğrenir öğrenmez işletene bildirmezse ve işleten sorumsuzluk ilan ederse aşağıdakilerden hangisi doğrudur?',
  ['Konaklayan istem hakkını kaybeder; sorumsuzluk ilanı işleteni sorumluluktan kurtarmaz.'],
  ['Konaklayan istem hakkını korur; sorumsuzluk ilanı işleteni sorumluluktan kurtarır.', 'Konaklayan istem hakkını kaybetmez; sorumsuzluk ilanı yalnızca kıymetli eşya için geçerlidir.', 'Konaklayan istem hakkını kaybeder; sorumsuzluk ilanı da işleteni kurtarır.', 'Konaklayan ancak bir ay sonra istem hakkını kaybeder.', 'Konaklayan ilanla bağlıdır; zararını işletene yükleyemez.', 'İşleten ilan ederse sorumluluğunu yazılı koşula bağlayabilir.'],
  'TBK m. 578 uyarınca konaklayan zararını öğrenir öğrenmez işletene bildirmezse istem hakkını kaybeder; işleten sorumluluk üstlenmediğini veya kanunda gösterilmemiş bir koşula bağladığını herhangi bir yolla ilan etse bile sorumluluktan kurtulamaz.')

t('orta', 'madde', [('580', (0, 1))],
  f'{K}, otel, garaj ve otopark işletenlerinin ücret ve saklama giderlerinden doğan alacaklarını güvenceye almak için sahip oldukları hak aşağıdakilerden hangisidir?',
  ['Kendilerine bırakılan veya konulan eşya ya da hayvanlar üzerinde hapis hakkı'],
  ['Eşyayı satma hakkı', 'Eşyaya el koyma ve tasarruf hakkı', 'Rehin hakkı', 'Mülkiyet hakkı', 'Ayni hak iddia etme hakkı', 'İrtifak hakkı'],
  'TBK m. 580 uyarınca işletenler, kendilerine bırakılan veya konaklama yerlerine, garaj, otopark ve benzeri yerlere konulan eşya veya hayvanlar üzerinde ücretlerini veya saklama giderlerinden doğan alacaklarını güvenceye almak için hapis hakkına sahiptir; kiraya verenin hapis hakkı hükümleri kıyas yoluyla uygulanır.')

# ---------------- Kefalet ----------------
t('orta', 'madde', [('582', (0, 2))],
  f'{K}, kefalet sözleşmesine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Mevcut ve geçerli bir borç için yapılabilir.', 'Gelecekte doğacak veya koşula bağlı bir borç için de kurulabilir.', 'Kanundan aksi anlaşılmadıkça kefil, kendisine tanınan haklardan önceden feragat edemez.'],
  ['Yalnızca mevcut borç için yapılabilir.', 'Gelecekte doğacak borç için kefalet geçersizdir.', 'Kefil kendisine tanınan haklardan sözleşmeyle önceden feragat edebilir.', 'Koşula bağlı borç için kefalet yalnızca ticari işlerde kurulabilir.', 'Kefalet yalnızca gerçek kişiler tarafından kurulabilir.', 'Geçerli bir borç bulunmasa da kefalet sözleşmesi geçerlidir.'],
  'TBK m. 582 uyarınca kefalet sözleşmesi mevcut ve geçerli bir borç için yapılabilir; gelecekte doğacak veya koşula bağlı bir borç için de borç doğduğunda veya koşul gerçekleştiğinde hüküm ifade etmek üzere kurulabilir; kanundan aksi anlaşılmadıkça kefil bu bölümde tanınan haklardan önceden feragat edemez.')

t('zor', 'madde', [('582', (1,))],
  f'{K}, yanılma veya ehliyetsizlik sebebiyle borçlunun sorumlu olmadığı bir borç için kefil olan kişi hangi hâlde kefaletle ilgili hükümlere göre sorumlu olur?',
  ['Yükümlülük altına girdiği sırada sözleşmeyi sakatlayan eksikliği biliyorsa'],
  ['Kefalet bedelini peşin ödemişse', 'Borçlunun yakını ise', 'Eksikliği sonradan öğrenmişse', 'Alacaklı kefalete itiraz etmemişse', 'Asıl borçlu rıza göstermişse', 'Kefalet yazılı yapılmışsa'],
  'TBK m. 582/2 uyarınca yanılma veya ehliyetsizlik sebebiyle borçlunun sorumlu olmadığı bir borç için kişisel güvence veren kişi, yükümlülük altına girdiği sırada sözleşmeyi sakatlayan eksikliği biliyorsa kefaletle ilgili hükümlere göre sorumlu olur; aynı kural zamanaşımına uğramış borca kefil olan hakkında da uygulanır.')

t('orta', 'madde', [('586', (0, 1))],
  f'{K}, müteselsil kefalette alacaklının borçluyu takip etmeden kefile başvurabilmesi için aşağıdaki hâllerden hangileri aranır?',
  ['Borçlunun ifada gecikmesi ve ihtarın sonuçsuz kalması', 'Borçlunun açıkça ödeme güçsüzlüğü içinde olması'],
  ['Borçlunun yerleşim yerini değiştirmesi', 'Borçlunun ölmesi', 'Kefilin yazılı onay vermesi', 'Borcun bir yıldan fazla vadeli olması', 'Alacaklının kefile ihtar çekmesi', 'Rehnin değerinin düşmesi'],
  'TBK m. 586/1 uyarınca müteselsil kefalette alacaklı, borçluyu takip etmeden veya taşınmaz rehnini paraya çevirmeden kefili takip edebilir; ancak bunun için borçlunun ifada gecikmesi ve ihtarın sonuçsuz kalması veya açıkça ödeme güçsüzlüğü içinde olması gerekir.')

t('zor', 'madde', [('586', (1,))],
  f'{K}, alacak teslime bağlı taşınır rehni veya alacak rehni ile güvenceye alınmışsa rehnin paraya çevrilmesinden önce kefile hangi hâlde başvurulabilir?',
  ['Alacağın rehnin paraya çevrilmesiyle tamamen karşılanamayacağının önceden hâkim tarafından belirlenmesi veya borçlunun iflas etmesi ya da konkordato mehli verilmesi hâllerinde'],
  ['Kefilin yazılı onay vermesi hâlinde', 'Rehnin değerinin düşmesi hâlinde', 'Borçlunun ödemeyi reddetmesi hâlinde', 'Alacaklının ihtar çekmesi hâlinde', 'Borçlunun yerleşim yerini değiştirmesi hâlinde', 'Rehnin süresi dolması hâlinde'],
  'TBK m. 586/2 uyarınca alacak teslime bağlı taşınır rehni veya alacak rehni ile güvenceye alınmışsa rehnin paraya çevrilmesinden önce kefile başvurulamaz; ancak alacağın rehinle tamamen karşılanamayacağının önceden hâkim tarafından belirlenmesi veya borçlunun iflası ya da konkordato mehli verilmesi hâllerinde önce de kefile başvurulabilir.')

t('zor', 'madde', [('587', (0, 3))],
  f'{K}, birden çok kişinin aynı borca birlikte kefil olması ile birbirinden bağımsız olarak kefil olması arasındaki fark aşağıdakilerden hangisidir?',
  ['Birlikte kefillerde her biri kendi payı için adi kefil, diğerlerinin payı için kefile kefil gibi sorumludur; bağımsız kefillerde her biri kefalet borcunun tamamından sorumludur.'],
  ['Birlikte kefillerde her biri borcun tamamından sorumludur; bağımsız kefillerde her biri yalnızca kendi payından sorumludur.', 'Her iki hâlde de her kefil yalnızca kendi payından sorumludur.', 'Her iki hâlde de her kefil borcun tamamından müteselsilen sorumludur.', 'Birlikte kefillerde yalnızca ilk kefil sorumludur; bağımsız kefillerde sorumluluk eşit paylaşılır.', 'Bağımsız kefillerde her biri adi kefil gibi sorumludur; birlikte kefillerde sorumluluk yoktur.', 'Birlikte kefillerde sorumluluk hâkimce belirlenir; bağımsız kefillerde alacaklı seçer.'],
  'TBK m. 587/1 uyarınca aynı borca birlikte kefil olanlardan her biri kendi payı için adi kefil, diğerlerinin payı için kefile kefil gibi sorumludur. m. 587/4 uyarınca birbirinden bağımsız olarak kefil olanlardan her biri kefalet borcunun tamamından sorumludur; borcu ödeyen kefil aksine anlaşma yoksa diğerlerine paylar oranında rücu eder.')

t('orta', 'madde', [('588', (0, 1))],
  f'{K}, alacaklıya karşı kefilin borcu için güvence veren kişi aşağıdakilerden hangisidir?',
  ['Kefile kefil'],
  ['Rücua kefil', 'Müteselsil borçlu', 'Asıl borçlu', 'Havale ödeyicisi', 'Kredi emri veren', 'Borcu üstlenen'],
  'TBK m. 588/1 uyarınca alacaklıya, kefilin borcu için güvence veren kefile kefil, kefil ile birlikte adi kefil gibi sorumludur; rücua kefil ise kefilin borçludan rücu alacağı için güvence veren kefildir.')

t('zor', 'madde', [('589', (0, 1, 2, 3, 4))],
  f'{K}, kefalet sözleşmesinde aksi kararlaştırılmamışsa kefilin belirtilen azamî miktarla sınırlı olmak üzere sorumlu olduğu kalemler aşağıdakilerden hangileridir?',
  ['Asıl borç ile borçlunun kusur veya temerrüdünün yasal sonuçları', 'İşlemiş bir yıllık ve işlemekte olan yıla ait akdî faizler', 'Alacaklının önceden bildirmesi koşuluyla borçluya yönelttiği takip ve davaların masrafları'],
  ['Borçlunun kefalet sözleşmesinden önceki bütün borçları', 'Asıl borç ilişkisinin hükümsüz hâle gelmesinin sebep olduğu zarar', 'Asıl borca ilişkin ceza koşulunun tamamı', 'İşlemiş üç yıllık faizler', 'Alacaklının her türlü kişisel masrafları', 'Borçlunun diğer alacaklılara olan borçları'],
  'TBK m. 589 uyarınca kefil, aksi kararlaştırılmamışsa belirtilen azamî miktarla sınırlı olmak üzere asıl borç ile borçlunun kusur veya temerrüdünün yasal sonuçlarından, önceden bildirilen takip ve dava masraflarından ve işlemiş bir yıllık ve işlemekte olan yıla ait akdî faizlerden sorumludur; asıl borcun hükümsüzlüğünden doğan zarar ve ceza koşulundan sorumlu olacağına ilişkin anlaşmalar kesin olarak hükümsüzdür.')

t('zor', 'madde', [('590', (0, 1, 2))],
  f'{K}, kefilin takibe karşı sahip olduğu korumalara ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Borçlunun iflası sebebiyle asıl borç daha önce muaccel olsa bile belirlenen vadeden önce kefile karşı takibat yapılamaz.', 'Bütün kefalet türlerinde kefil, ayni güvence karşılığında hâkimden kendisine karşı takibin durdurulmasını isteyebilir.', 'Muaccel olmanın bildirime bağlı olduğu hâllerde kefalet borcu için süre bildirimin kefile yapıldığı tarihte işlemeye başlar.'],
  ['Borçlunun iflasında kefile karşı vadeden önce takip yapılabilir.', 'Kefil, takibin durdurulmasını yalnızca müteselsil kefalette isteyebilir.', 'Muacceliyet süresi bildirimin borçluya yapıldığı tarihte işlemeye başlar.', 'Kefil, takibin durdurulmasını ayni güvence göstermeksizin isteyebilir.', 'Takibin durdurulması yalnızca alacaklının onayıyla mümkündür.', 'Kefile karşı takip, borçlunun iflasından otuz gün sonra başlar.'],
  'TBK m. 590 uyarınca borçlunun iflası sebebiyle asıl borç daha önce muaccel olsa bile belirlenen vadeden önce kefile karşı takibat yapılamaz; bütün kefalet türlerinde kefil ayni güvence karşılığında takibin durdurulmasını isteyebilir; borcun muaccel olması bildirime bağlıysa kefalet borcu için süre bildirimin kefile yapıldığı tarihte işlemeye başlar.')

t('zor', 'madde', [('591', (0, 1, 2))],
  f'{K}, kefilin asıl borçluya ait defilere ilişkin hakları bakımından aşağıdakilerden hangisi doğrudur?',
  ['Asıl borçlu kendisine ait bir defiden vazgeçmiş olsa bile kefil bunu alacaklıya karşı ileri sürebilir.'],
  ['Asıl borçlu bir defiden vazgeçmişse kefil artık bu defiyi ileri süremez.', 'Kefil asıl borçluya ait hiçbir defiyi ileri süremez.', 'Kefil defileri ileri sürmek zorunda değildir ve bundan doğan rücu hakkını kaybetmez.', 'Kefil defileri yalnızca asıl borçlunun yazılı izniyle ileri sürebilir.', 'Defilerin ileri sürülmesi yalnızca ödeme güçsüzlüğü hâlinde mümkündür.', 'Kefil defileri yalnızca borçlunun mirasçılarına karşı ileri sürebilir.'],
  'TBK m. 591/2 uyarınca asıl borçlu kendisine ait bir defiden vazgeçmiş olsa bile kefil, yine de bu defiyi alacaklıya karşı ileri sürebilir; kefil ayrıca asıl borçluya ait defileri ileri sürme hakkına sahip olduğu gibi bunları ileri sürmek zorundadır.')

t('orta', 'madde', [('593', (0, 1))],
  f'{K}, alacaklı haklı bir sebep olmaksızın kefilin ödemesini kabul etmekten kaçınırsa aşağıdakilerden hangisi doğrudur?',
  ['Kefil borcundan kurtulur; birlikte müteselsil kefalette kefillerin sorumluluğu kendilerine düşen pay miktarınca azalır.'],
  ['Kefil borcundan kurtulamaz, yalnızca faizden kurtulur.', 'Kefil hâkim kararıyla borcundan kurtulur.', 'Kefil borcun yarısından kurtulur.', 'Kefilin sorumluluğu iki katına çıkar.', 'Kefil ödemeyi yalnızca noter aracılığıyla yapabilir.', 'Alacaklı kefil aleyhine takip yapamaz, ancak kefil borçtan kurtulmaz.'],
  'TBK m. 593/2 uyarınca alacaklı haklı bir sebep olmaksızın ödemeyi kabul etmekten kaçınırsa kefil borcundan kurtulur; birlikte müteselsil kefalette ise kefillerin sorumluluğu kendilerine düşen pay miktarınca azalır.')

t('zor', 'madde', [('594', (0, 1, 2))],
  f'{K}, alacaklının kefile bildirim yükümlülüğüne ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Asıl borçlu, anaparanın veya yarım yıllık döneme ait faizin ödenmesinde altı ay gecikirse alacaklı durumu kefile bildirmelidir.', 'Borçlunun iflası veya konkordato mehli verildiği öğrenildiği anda kefile bildirilmelidir.', 'Bildirim yükümlülüğünü yerine getirmeyen alacaklı, kefilin uğradığı zarar miktarınca ona karşı haklarını kaybeder.'],
  ['Borçlunun gecikmesi bir yılı aşarsa alacaklının bildirim yükümlülüğü doğar.', 'İflas hâlinde bildirim yalnızca kefilin istemi üzerine yapılır.', 'Bildirim yükümlülüğüne aykırılık kefilin sorumluluğunu tamamen sona erdirir.', 'Alacaklının bildirim yükümlülüğü ancak yazılı sözleşmede öngörülmüşse doğar.', 'İstek hâlinde bile alacaklı kefile asıl borcun kapsamı hakkında bilgi vermek zorunda değildir.', 'Alacaklı bildirimi borçluya yapmakla yükümlüdür.'],
  'TBK m. 594 uyarınca asıl borçlu anapara veya yarım yıllık faiz ödemesinde altı ay gecikirse ve borçlunun iflası ya da konkordato mehli hâlinde alacaklı durumu kefile bildirmelidir; yükümlülüğü yerine getirmezse kefilin uğradığı zarar miktarınca ona karşı haklarını kaybeder.')

t('zor', 'madde', [('595', (0, 1, 2, 3))],
  f'{K}, kefilin asıl borçludan güvence verilmesini ve borç muaccel olmuşsa borçtan kurtarılmasını isteyebileceği hâller aşağıdakilerden hangileridir?',
  ['Asıl borçlunun kefile karşı üstlendiği yükümlülüklere aykırı davranması', 'Asıl borçlunun temerrüde düşmesi veya yerleşim yerini başka ülkeye nakletmesi', 'Borçlunun mali durumunun kötüleşmesi sonucu kefil için tehlikenin önemli ölçüde artması'],
  ['Alacaklının borcun faizini artırması', 'Kefilin yaşının elliyi aşması', 'Alacaklının yerleşim yerini değiştirmesi', 'Kefalet süresinin bir yılı aşması', 'Asıl borçlunun evlenmesi', 'Alacaklının kefile ihtarda bulunması'],
  'TBK m. 595 uyarınca kefil, asıl borçlunun kefile karşı yükümlülüklere aykırı davranması, temerrüde düşmesi veya yerleşim yerini başka ülkeye nakletmesi yüzünden takibin önemli ölçüde güçleşmesi, mali durumunun kötüleşmesi, güvencelerin değer kaybetmesi veya borçlunun kusuru sonucu tehlikenin kefaletin yapıldığı tarihe göre önemli ölçüde artması hâllerinde güvence isteyebilir.')

t('zor', 'vaka-yorum', [('597', (0, 1))],
  'Bir kefil, asıl borcun bir kısmını alacaklıya ödemiş, ancak bunu borçluya bildirmemiştir. Ödemeden haberi olmayan borçlu da aynı borcu alacaklıya yeniden ödemiştir.\n**Buna göre kefilin durumu aşağıdakilerden hangisidir?**',
  ['Rücu hakkını kaybeder; alacaklıya karşı sebepsiz zenginleşme davası hakkı saklıdır.'],
  ['Rücu hakkını korur.', 'Rücu hakkını yalnızca yarı oranında kaybeder.', 'Rücu hakkını kaybeder ve alacaklıya karşı hiçbir dava açamaz.', 'Rücu hakkını ancak hâkim kararıyla kaybeder.', 'Rücu hakkı yalnızca bir yıl sonra sona erer.', 'Borçlu iki kez ödediği için kefile karşı tazminat öder.'],
  'TBK m. 597/1 uyarınca borcu ödeyen kefil durumu borçluya bildirmek zorundadır; bildirmez ve ödemeyi bilmeyen borçlu da alacaklıya ifada bulunursa rücu hakkını kaybeder; kefilin alacaklıya karşı sebepsiz zenginleşmeden doğan dava hakkı saklıdır.')

t('zor', 'madde', [('599', (0,))],
  f'{K}, gelecekte doğacak bir borca kefalette kefil hangi hâllerde alacaklıya yazılı bildirimde bulunarak borç doğmadığı sürece kefalet sözleşmesinden dönebilir?',
  ['Borçlunun mali durumu sözleşmeden sonra önemli ölçüde bozulmuşsa veya kefilin iyiniyetle varsaydığından çok daha kötü olduğu ortaya çıkmışsa'],
  ['Alacaklı kefile ihtar çekmişse', 'Kefilin yerleşim yeri değişmişse', 'Borcun vadesi uzatılmışsa', 'Asıl borçlu başka kefil göstermişse', 'Kefalet bir yıldan fazla sürmüşse', 'Alacaklı borçluya ek kredi vermişse'],
  'TBK m. 599/1 uyarınca gelecekte doğacak bir borca kefalette borçlunun mali durumu sözleşmeden sonra önemli ölçüde bozulmuşsa veya kefalet sırasında kefilin iyiniyetle varsaydığından çok daha kötü olduğu ortaya çıkmışsa kefil, alacaklıya yazılı bildirimde bulunarak borç doğmadığı sürece her zaman sözleşmeden dönebilir; alacaklının kefalete güvenmesi sebebiyle uğradığı zararı gidermekle yükümlüdür.')

t('orta', 'madde', [('600', (0,))],
  f'{K}, süreli kefalette kefilin durumu aşağıdakilerden hangisidir?',
  ['Sürenin sonunda borcundan kurtulur.'],
  ['Sürenin sonundan sonra bir yıl daha sorumlu kalır.', 'Süre bitse de asıl borç ödenene kadar sorumlu olur.', 'Sürenin ortasında borcundan kurtulur.', 'Sürenin bitiminden sonra altı ay sorumlu olur.', 'Yalnızca alacaklının onayıyla borcundan kurtulur.', 'Sürenin sonunda borcun yarısından kurtulur.'],
  'TBK m. 600 uyarınca süreli kefalette kefil sürenin sonunda borcundan kurtulur.')

t('zor', 'madde', [('601', (0, 1, 2))],
  f'{K}, süreli olmayan kefalette asıl borç muaccel olunca kefil, alacaklıdan hangi süre içinde borçluya karşı dava ve takip haklarını kullanmasını isteyebilir ve alacaklı bunu yerine getirmezse sonuç ne olur?',
  ['Bir ay içinde; kefil borcundan kurtulur.'],
  ['Üç ay içinde; kefil borcun yarısından kurtulur.', 'Bir hafta içinde; kefil borcundan kurtulur.', 'Bir yıl içinde; kefil borcun yarısından kurtulur.', 'Altı ay içinde; kefil borcundan kurtulur.', 'Bir ay içinde; kefil faizden kurtulur.', 'On beş gün içinde; kefil yalnızca masraflardan kurtulur.'],
  'TBK m. 601 uyarınca süreli olmayan kefalette kefil, asıl borç muaccel olunca alacaklıdan bir ay içinde borçluya karşı dava ve takip haklarını kullanmasını ve ara vermeden takibe devam etmesini isteyebilir; alacaklı bu istemleri yerine getirmezse kefil borcundan kurtulur.')

t('zor', 'madde', [('602', (0,))],
  f'{K}, çalışanlara kefalette süreli olmayan kefaletin kefil tarafından hangi aralıkla ve nasıl feshedilebileceği bakımından aşağıdakilerden hangisi doğrudur?',
  ['Her üç yılda bir, ertesi yılın sonunda geçerli olmak üzere sözleşmeyi feshettiğini bildirebilir.'],
  ['Her yıl, bildirimden bir ay sonra geçerli olmak üzere sözleşmeyi feshedebilir.', 'Her beş yılda bir, bildirimin yapıldığı gün geçerli olmak üzere feshedebilir.', 'Her altı ayda bir, derhâl geçerli olmak üzere feshedebilir.', 'Her üç yılda bir, ancak alacaklının onayıyla feshedebilir.', 'Her on yılda bir, yalnızca hâkim kararıyla feshedebilir.', 'Süreli olmayan kefalet hiçbir hâlde feshedilemez.'],
  'TBK m. 602 uyarınca çalışanlara süreli olmayan kefalette kefil, her üç yılda bir, ertesi yılın sonunda geçerli olmak üzere sözleşmeyi feshettiğini bildirebilir.')

t('orta', 'madde', [('603', (0,))],
  f'{K}, kefaletin şekline, kefil olma ehliyetine ve eşin rızasına ilişkin hükümler gerçek kişilerce başka ad altında yapılan hangi sözleşmelere de uygulanır?',
  ['Kişisel güvence verilmesine ilişkin diğer sözleşmelere'],
  ['Yalnızca tüzel kişilerin yaptığı kefalet sözleşmelerine', 'Rehin sözleşmelerine', 'Bağışlama sözleşmelerine', 'Satış sözleşmelerine', 'Havale sözleşmelerine', 'Ortaklık sözleşmelerine'],
  'TBK m. 603 uyarınca kefaletin şekline, kefil olma ehliyetine ve eşin rızasına ilişkin hükümler gerçek kişilerce kişisel güvence verilmesine ilişkin olarak başka ad altında yapılan diğer sözleşmelere de uygulanır.')

# ---------------- Kumar ve bahis ----------------
t('orta', 'madde', [('604', (0, 1))],
  f'{K}, kumar ve bahisten doğan alacak bakımından aşağıdakilerden hangisi doğrudur?',
  ['Dava açılamaz ve takip yapılamaz.'],
  ['Dava açılabilir; ancak takip yapılamaz.', 'Takip yapılabilir; ancak dava açılamaz.', 'Alacak yarısı oranında dava edilebilir.', 'Yalnızca borçlunun rızasıyla takip yapılabilir.', 'Alacak ancak ticari ilişkide dava edilebilir.', 'Yalnızca bilmeden verilen avanslar için dava açılamaz.'],
  'TBK m. 604 uyarınca kumar ve bahisten doğan alacak hakkında dava açılamaz ve takip yapılamaz; kumar veya bahis için bilerek verilen avanslar ve ödünç paralar ile fiyat farkı esasına dayalı belirli vadeli satışlar hakkında da aynı hüküm uygulanır.')

t('zor', 'madde', [('605', (0, 1))],
  f'{K}, kumar ve bahis borcu için isteyerek yapılan ödemenin geri alınabilmesi için aşağıdaki hâllerden hangileri aranır?',
  ['Kumar veya bahsin usulüne göre yürütülmesinin beklenmedik olayla engellenmiş olması', 'Kumar veya bahsin usulüne göre yürütülmesinin diğer tarafın fiiliyle engellenmiş olması', 'Diğer tarafın kumar veya bahse hile karıştırmış olması'],
  ['Ödemenin yapıldığı tarihten itibaren bir yıl geçmemiş olması', 'Ödeyenin kumara zorlandığını ileri sürmesi', 'Ödemenin yüksek bir miktar olması', 'Ödemenin senetle yapılmış olması', 'Ödemenin üçüncü kişi aracılığıyla yapılmış olması', 'Borcun zamanaşımına uğramış olması'],
  'TBK m. 605/2 uyarınca kumar ve bahis borcu için isteyerek yapılan ödemeler geri alınamaz; ancak kumar veya bahsin usulüne göre yürütülmesi beklenmedik olayla veya diğer tarafın fiiliyle engellenmişse ya da diğer taraf hile karıştırmışsa ödeme geri alınabilir.')

t('orta', 'madde', [('606', (0, 1, 2))],
  f'{K}, piyango ve diğer şans oyunlarından doğan alacaklara ilişkin aşağıdakilerden hangisi doğrudur?',
  ['Düzenlenmesine kanun veya yetkili makamlarca izin verilmemişse dava açılamaz ve takip yapılamaz.'],
  ['İzin verilmemiş olsa da dava açılabilir.', 'İzin verilmemişse kumara ilişkin hükümler uygulanmaz.', 'Yabancı ülkelerde düzenlenen oyunlar Türkiye’de otomatik olarak yasal korumadan yararlanır.', 'İzinli olsa dahi dava açılamaz.', 'Alacak yalnızca bilet bedeli kadar dava edilebilir.', 'İzin yerine noter onayı yeterlidir.'],
  'TBK m. 606 uyarınca düzenlenmesine kanun veya yetkili makamlarca izin verilmiş olmadıkça piyango ve diğer şans oyunlarından doğan alacaklar hakkında dava açılamaz ve takip yapılamaz; izin verilmemiş durumlarda kumara ilişkin hükümler uygulanır; yabancı ülkelerde düzenlenenler Türkiye’de biletlerin satışına izin verilmedikçe yasal korumadan yararlanamaz.')

# ---------------- Ömür boyu gelir ve ölünceye kadar bakma ----------------
t('orta', 'madde', [('607', (0, 1, 2))],
  f'{K}, ömür boyu gelir sözleşmesine ilişkin aşağıdakilerden hangileri doğrudur?',
  ['Gelir borçlusu, içlerinden birinin veya üçüncü kişinin ömrü boyunca belirli dönemsel edimlerde bulunmayı üstlenir.', 'Aksine açık hüküm yoksa sözleşme gelir alacaklısının ömrü boyunca yapılmış sayılır.', 'Gelir borçlusunun veya üçüncü kişinin ömrüyle sınırlı gelir, aksi kararlaştırılmamışsa gelir alacaklısının mirasçılarına geçer.'],
  ['Gelir borçlusunun ömrüyle sınırlı gelir, her hâlde sona erer.', 'Aksine hüküm yoksa sözleşme gelir borçlusunun ömrü boyunca yapılmış sayılır.', 'Gelir alacaklısının mirasçılarına gelir geçmez.', 'Sözleşme en çok on yıl için kurulabilir.', 'Dönemsel edimler yalnızca para olarak ödenebilir.', 'Gelir yalnızca gelir borçlusunun ölümüyle sona erer.'],
  'TBK m. 607 uyarınca ömür boyu gelir sözleşmesinde gelir borçlusu, içlerinden birinin veya üçüncü bir kişinin ömrü boyunca belirli dönemsel edimlerde bulunmayı üstlenir; aksine açık hüküm yoksa sözleşme gelir alacaklısının ömrü boyunca yapılmış sayılır; gelir borçlusunun veya üçüncü kişinin ömrüyle sınırlı gelir, aksi kararlaştırılmamışsa gelir alacaklısının mirasçılarına geçer.')

t('orta', 'madde', [('608', (0,)), ('609', (0,))],
  f'{K}, ömür boyu gelir sözleşmesinin şekli ve sözleşmede aksi kararlaştırılmamışsa gelirin ödenme zamanı bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yazılı şekilde yapılmadıkça geçerli olmaz; gelir her altı ayda bir ve peşin olarak ödenir.'],
  ['Noter huzurunda yapılmadıkça geçerli olmaz; gelir her ay sonunda ödenir.', 'Şekle bağlı değildir; gelir her altı ayda bir ve dönem sonunda ödenir.', 'Yazılı şekilde yapılmadıkça geçerli olmaz; gelir her yıl sonunda ödenir.', 'Resmî şekilde yapılmadıkça geçerli olmaz; gelir her üç ayda bir ve peşin ödenir.', 'Yazılı şekle bağlı değildir; gelir her ay başında ödenir.', 'Yazılı şekilde yapılmadıkça geçerli olmaz; gelir her altı ayda bir ve vade sonunda ödenir.'],
  'TBK m. 608 uyarınca ömür boyu gelir sözleşmesi yazılı şekilde yapılmadıkça geçerli olmaz; m. 609 uyarınca aksi kararlaştırılmamışsa gelir her altı ayda bir ve peşin olarak ödenir.', lbl='608, 609')

t('zor', 'madde', [('609', (1,))],
  f'{K}, gelirin süresi ömrüne bağlanmış olan kişi, peşin ödeme öngörülen dönemin sona ermesinden önce ölürse o döneme ait gelir bakımından aşağıdakilerden hangisi doğrudur?',
  ['O döneme ait gelirin tamamı gelir borçlusu tarafından borçlanılmış sayılır.'],
  ['Gelir borçlusu dönemin yarısı kadar gelir öder.', 'Gelir borçlusu hiçbir ödeme yapmaz.', 'Gelir borçlusu yalnızca yaşanan gün oranında gelir öder.', 'Gelir alacaklısının mirasçıları ödemeyi geri vermek zorundadır.', 'Gelir borçlusu bir sonraki dönemin gelirini öder.', 'Gelirin tamamı hâkimin kararıyla belirlenir.'],
  'TBK m. 609/2 uyarınca gelirin süresi ömrüne bağlanmış olan kişi, peşin ödeme öngörülen dönemin sona ermesinden önce ölse bile o döneme ait gelirin tamamı gelir borçlusu tarafından borçlanılmış sayılır.')

t('orta', 'madde', [('610', (0,))],
  f'{K}, sözleşmeyle aksi kararlaştırılmamışsa ömür boyu gelir sözleşmesinden doğan haklar bakımından gelir alacaklısı aşağıdakilerden hangisini yapabilir?',
  ['Haklarını başkasına devredebilir.'],
  ['Haklarını yalnızca borçlunun onayıyla devredebilir.', 'Haklarını hiçbir hâlde devredemez.', 'Haklarını yalnızca mirasçılarına devredebilir.', 'Haklarını ancak hâkim kararıyla devredebilir.', 'Haklarını yalnızca bir yıl sonra devredebilir.', 'Haklarını yalnızca noter aracılığıyla devredebilir.'],
  'TBK m. 610 uyarınca sözleşmeyle aksi kararlaştırılmamışsa gelir alacaklısı haklarını başkasına devredebilir.')

t('orta', 'madde', [('611', (0,))],
  f'{K}, ölünceye kadar bakma sözleşmesinde bakım alacaklısının üstlendiği borç aşağıdakilerden hangisidir?',
  ['Bir malvarlığını veya bazı malvarlığı değerlerini bakım borçlusuna devretmek'],
  ['Bakım borçlusuna dönemsel gelir ödemek', 'Bakım borçlusunu ölünceye kadar bakıp gözetmek', 'Bakım borçlusuna ömür boyu konut tahsis etmek', 'Bakım borçlusuna mirasçı atamak', 'Bakım borçlusunun borçlarını üstlenmek', 'Bakım borçlusuna kefil olmak'],
  'TBK m. 611 uyarınca ölünceye kadar bakma sözleşmesi, bakım borçlusunun bakım alacaklısını ölünceye kadar bakıp gözetmeyi, bakım alacaklısının da bir malvarlığını veya bazı malvarlığı değerlerini ona devretme borcunu üstlendiği sözleşmedir.')

t('zor', 'madde', [('612', (0, 1))],
  f'{K}, ölünceye kadar bakma sözleşmesi hangi şekilde yapılmadıkça geçerli olmaz ve Devletçe tanınmış bakım kurumunca yapılırsa hangi şekil yeterlidir?',
  ['Miras sözleşmesi şeklinde yapılmadıkça geçerli olmaz; bakım kurumunca yapılırsa yazılı şekil yeterlidir.'],
  ['Yazılı şekilde yapılmadıkça geçerli olmaz; bakım kurumunca yapılırsa noter onayı gerekir.', 'Şekle bağlı değildir; bakım kurumunca yapılırsa yazılı şekil gerekir.', 'Noter huzurunda yapılmadıkça geçerli olmaz; bakım kurumunca yapılırsa şekil aranmaz.', 'Miras sözleşmesi şeklinde yapılmadıkça geçerli olmaz; bakım kurumunca yapılırsa da aynı şekil gerekir.', 'Yazılı şekilde yapılmadıkça geçerli olmaz; bakım kurumunca yapılırsa resmî şekil gerekir.', 'İki tanık önünde yapılmadıkça geçerli olmaz; bakım kurumunca yapılırsa yazılı şekil yeterlidir.'],
  'TBK m. 612 uyarınca ölünceye kadar bakma sözleşmesi, mirasçı atanmasını içermese bile miras sözleşmesi şeklinde yapılmadıkça geçerli olmaz; Devletçe tanınmış bir bakım kurumu tarafından yetkili makamların belirlediği koşullara uyularak yapılmışsa geçerliliği için yazılı şekil yeterlidir.')

t('orta', 'madde', [('613', (0,))],
  f'{K}, bakım borçlusuna bir taşınmazını devretmiş olan bakım alacaklısı, haklarını güvence altına almak üzere bu taşınmaz üzerinde hangi hakka sahiptir?',
  ['Satıcı gibi yasal ipotek hakkına'],
  ['Hapis hakkına', 'Önalım hakkına', 'Kat irtifakı hakkına', 'Geri alım hakkına', 'Oturma hakkına', 'Devralma hakkına'],
  'TBK m. 613 uyarınca bakım borçlusuna bir taşınmazını devretmiş olan bakım alacaklısı, haklarını güvence altına almak üzere bu taşınmaz üzerinde satıcı gibi yasal ipotek hakkına sahiptir.')

t('orta', 'madde', [('614', (0, 1))],
  f'{K}, ölünceye kadar bakma sözleşmesinin kurulmasıyla bakım alacaklısı hangi topluluğa katılmış olur ve bakım borçlusu özellikle neleri sağlamak zorundadır?',
  ['Bakım borçlusunun aile topluluğuna katılır; uygun gıda ve konut sağlamak, hastalığında gerekli özenle bakmak ve tedavi ettirmek zorundadır.'],
  ['Bakım borçlusunun ortaklığına katılır; yalnızca gıda sağlamak zorundadır.', 'Bakım kurumunun topluluğuna katılır; yalnızca konut sağlamak zorundadır.', 'Bakım borçlusunun aile topluluğuna katılır; tedavi giderlerini karşılamak zorunda değildir.', 'Bakım borçlusunun mirasçılarının topluluğuna katılır; yalnızca nafaka ödemek zorundadır.', 'Kendi aile topluluğunda kalır; bakım borçlusu yalnızca para yardımı yapar.', 'Bakım borçlusunun işyeri topluluğuna katılır; gıda ve konut sağlamak zorunda değildir.'],
  'TBK m. 614 uyarınca bakım alacaklısı sözleşmenin kurulmasıyla bakım borçlusunun aile topluluğuna katılmış olur; bakım borçlusu özellikle uygun gıda ve konut sağlamak, hastalığında gerekli özenle bakmak ve onu tedavi ettirmekle yükümlüdür.')

t('zor', 'madde', [('616', (0,))],
  f'{K}, ölünceye kadar bakma sözleşmesinde tarafların edimleri arasında önemli ölçüde oransızlık bulunursa diğer taraf hangi koşulla sözleşmeyi her zaman feshedebilir?',
  ['Altı ay önce bildirimde bulunmak koşuluyla'],
  ['Bir ay önce bildirimde bulunmak koşuluyla', 'Üç ay önce bildirimde bulunmak koşuluyla', 'Bir yıl önce bildirimde bulunmak koşuluyla', 'Önel vermeksizin', 'Hâkim kararı almak koşuluyla', 'On beş gün önce bildirimde bulunmak koşuluyla'],
  'TBK m. 616/1 uyarınca tarafların edimleri arasında önemli ölçüde oransızlık bulunur ve fazla alan taraf kendisine bağışta bulunulma amacı güdüldüğünü ispat edemezse diğer taraf, altı ay önce bildirimde bulunmak koşuluyla sözleşmeyi her zaman feshedebilir.')

t('zor', 'madde', [('617', (0,))],
  f'{K}, ölünceye kadar bakma sözleşmesinden doğan borçlara aykırı davranılması sebebiyle sözleşmenin devamı çekilmez hâle gelirse taraflardan her biri ne yapabilir?',
  ['Sözleşmeyi önel vermeksizin feshedebilir.'],
  ['Sözleşmeyi ancak altı ay önel vererek feshedebilir.', 'Sözleşmeyi yalnızca bakım borçlusu feshedebilir.', 'Sözleşmeyi ancak mahkeme kararıyla feshedebilir.', 'Sözleşme kendiliğinden sona erer.', 'Sözleşmeyi bir yıl sonra feshedebilir.', 'Sözleşmeyi yalnızca bakım alacaklısı feshedebilir.'],
  'TBK m. 617/1 uyarınca sözleşmeden doğan borçlara aykırı davranılması sebebiyle sözleşmenin devamı çekilmez hâle gelir veya başka önemli sebepler devamını imkânsız hâle getirir ya da aşırı güçleştirirse taraflardan her biri sözleşmeyi önel vermeksizin feshedebilir.')

t('orta', 'madde', [('618', (0,))],
  f'{K}, bakım borçlusu ölürse bakım alacaklısı sözleşmenin feshini hangi süre içinde isteyebilir?',
  ['Bir yıl içinde'],
  ['Bir ay içinde', 'Üç ay içinde', 'Altı ay içinde', 'İki yıl içinde', 'Beş yıl içinde', 'Otuz gün içinde'],
  'TBK m. 618/1 uyarınca bakım borçlusu ölürse bakım alacaklısı bir yıl içinde sözleşmenin feshini isteyebilir.')

t('orta', 'madde', [('619', (0,))],
  f'{K}, ölünceye kadar bakma sözleşmesinde bakım alacaklısının hakkının devri bakımından aşağıdakilerden hangisi doğrudur?',
  ['Bakım alacaklısı hakkını başkasına devredemez.'],
  ['Bakım alacaklısı hakkını bakım borçlusunun onayıyla devredebilir.', 'Bakım alacaklısı hakkını mirasçılarına devredebilir.', 'Bakım alacaklısı hakkını hâkim izniyle devredebilir.', 'Bakım alacaklısı hakkını yazılı sözleşmeyle devredebilir.', 'Bakım alacaklısı hakkını yalnızca üçüncü kişiye bağışlayabilir.', 'Bakım alacaklısı hakkını bir yıl sonra devredebilir.'],
  'TBK m. 619/1 uyarınca bakım alacaklısı hakkını başkasına devredemez.')

# ---------------- Adi ortaklık ----------------
t('kolay', 'madde', [('620', (0, 1))],
  f'{K}, kanunla düzenlenmiş ortaklıkların ayırt edici niteliklerini taşımayan bir ortaklık hangi niteliktedir?',
  ['Adi ortaklık'],
  ['Anonim ortaklık', 'Limited ortaklık', 'Kollektif ortaklık', 'Komandit ortaklık', 'Kooperatif', 'Tüzel kişilikli ortaklık'],
  'TBK m. 620/2 uyarınca bir ortaklık, kanunla düzenlenmiş ortaklıkların ayırt edici niteliklerini taşımıyorsa bu bölüm hükümlerine tabi adi ortaklık sayılır.')

t('orta', 'madde', [('621', (0, 1))],
  f'{K}, adi ortaklıkta ortakların koyacakları katılım payları bakımından aşağıdakilerden hangileri doğrudur?',
  ['Para, alacak, başka bir mal veya emek olabilir.', 'Aksi kararlaştırılmamışsa ortaklığın amacının gerektirdiği önem ve nitelikte ve birbirine eşit olmak zorundadır.', 'Her ortak ortaklığa bir katılım payı koymakla yükümlüdür.'],
  ['Yalnızca para olarak koyulabilir.', 'Emek, katılım payı olarak kabul edilmez.', 'Aksi kararlaştırılmamışsa ortakların payları sermaye oranında farklı olur.', 'Katılım payı koymak ortaklar için isteğe bağlıdır.', 'Yalnızca mal olarak koyulabilir.', 'Payların eşit olması kararlaştırılsa da zorunlu değildir.'],
  'TBK m. 621 uyarınca her ortak para, alacak, başka bir mal veya emek olarak ortaklığa bir katılım payı koymakla yükümlüdür; sözleşmede aksi kararlaştırılmamışsa katılım payları ortaklığın amacının gerektirdiği önem ve nitelikte ve birbirine eşit olmak zorundadır.')

t('orta', 'madde', [('623', (0, 1, 2))],
  f'{K}, adi ortaklıkta kazanç ve zarara katılma bakımından aşağıdakilerden hangileri doğrudur?',
  ['Aksi kararlaştırılmamışsa her ortağın kazanç ve zarardaki payı eşittir.', 'Kazanç veya zarara katılım paylarından biri belirlenmişse bu belirleme diğerindeki payı da ifade eder.', 'Zarara katılmaksızın yalnız kazanca katılma anlaşması ancak yalnızca emeğini koymuş ortak için geçerlidir.'],
  ['Pay, katılım payının değerine göre belirlenir.', 'Yalnız kazanca katılma anlaşması her ortak için geçerlidir.', 'Zarar payı ayrıca yazılı kararlaştırılmak zorundadır.', 'Kazanç ve zarar payları her hâlde farklı oranlarda belirlenir.', 'Yalnız sermaye koyan ortak zarara katılmaktan kaçınabilir.', 'Eşit pay kuralı sözleşmeyle değiştirilemez.'],
  'TBK m. 623 uyarınca sözleşmede aksi kararlaştırılmamışsa her ortağın kazanç ve zarardaki payı katılım payının değerine ve niteliğine bakılmaksızın eşittir; kazanç veya zarar paylarından biri belirlenmişse diğerindeki payı da ifade eder; zarara katılmaksızın yalnız kazanca katılma anlaşması ancak katılım payı olarak yalnızca emeğini koymuş ortak için geçerlidir.')

t('orta', 'madde', [('624', (0, 1))],
  f'{K}, adi ortaklığın kararları kural olarak nasıl alınır ve sözleşmede oy çokluğu öngörülmüşse çoğunluk neye göre belirlenir?',
  ['Oybirliğiyle alınır; çoğunluk ortak sayısına göre belirlenir.'],
  ['Oy çokluğuyla alınır; çoğunluk katılım paylarına göre belirlenir.', 'Oybirliğiyle alınır; çoğunluk katılım paylarının değerine göre belirlenir.', 'Salt çoğunlukla alınır; çoğunluk ortak sayısına göre belirlenir.', 'Üçte iki çoğunlukla alınır; çoğunluk ortak sayısına göre belirlenir.', 'Yönetici ortak tek başına karar alır; çoğunluk aranmaz.', 'Oybirliğiyle alınır; çoğunluk kâr paylarına göre belirlenir.'],
  'TBK m. 624 uyarınca ortaklığın kararları bütün ortakların oybirliğiyle alınır; sözleşmede kararların oy çokluğuyla alınacağı belirtilmişse çoğunluk ortak sayısına göre belirlenir.')

t('zor', 'madde', [('625', (1, 2))],
  f'{K}, ortaklığı yönetmeye yetkili ortakların işlem yapma ve itiraz yetkisi ile olağan dışı işler bakımından aşağıdakilerden hangisi doğrudur?',
  ['Her yönetici ortak diğerleri katılmaksızın işlem yapabilir; yetkili her ortak tamamlanmadan itiraz edebilir; olağan dışı işler için ortakların oybirliği gerekir.'],
  ['Yönetici ortaklar yalnızca birlikte işlem yapabilir; olağan dışı işler için oy çokluğu yeterlidir.', 'Her yönetici ortak işlem yapabilir; ancak itiraz hakkı yoktur.', 'Genel yetkili temsilci atanması için oy çokluğu yeterlidir.', 'İtiraz yalnızca işlem tamamlandıktan sonra yapılabilir.', 'Olağan dışı işler için yönetici ortakların çoğunluğu yeterlidir.', 'Gecikmesinde sakınca olan hâllerde de oybirliği zorunludur.'],
  'TBK m. 625/2 uyarınca ortaklık ortakların tümü veya birkaçı tarafından yönetiliyorsa her biri diğerleri katılmaksızın işlem yapabilir, ancak yönetmeye yetkili her ortak işlem tamamlanmadan itiraz ederek engelleyebilir; m. 625/3 uyarınca genel yetkili temsilci atanması ve olağan dışı işlerin yürütülmesi için bütün ortakların oybirliği gerekir, gecikmesinde sakınca olan hâllerde yönetici ortaklardan her biri yetkilidir.')

t('orta', 'madde', [('628', (0, 1))],
  f'{K}, adi ortaklıkta her ortağın ortaklık işlerinde göstermekle yükümlü olduğu çaba ve özen ölçüsü aşağıdakilerden hangisidir?',
  ['Kendi işlerinde gösterdiği ölçü'],
  ['Basiretli bir tacirin göstereceği ölçü', 'Ortakların çoğunluğunun belirlediği ölçü', 'Yalnızca ağır kusurdan kaçınma ölçüsü', 'Yönetici ortağın göstereceği ölçü', 'Ortaklığın amacının gerektirdiği en yüksek ölçü', 'Uzman bir bilirkişinin belirleyeceği ölçü'],
  'TBK m. 628/1 uyarınca her ortak ortaklık işlerinde kendi işlerinde olduğu ölçüde çaba ve özen göstermekle yükümlüdür; ayrıca diğerlerine karşı kendi kusuruyla verdiği zararları başka işlerde ortaklığa sağladığı menfaatlerle mahsup ettirme hakkı olmaksızın gidermekle yükümlüdür.')

t('zor', 'madde', [('629', (0, 1, 2))],
  f'{K}, ortaklık sözleşmesiyle ortaklardan birine verilen yönetim yetkisi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Haklı bir sebep olmaksızın diğer ortaklarca kaldırılamaz ve sınırlanamaz; haklı sebep varsa her ortak kaldırabilir.'],
  ['Diğer ortaklarca her zaman serbestçe kaldırılabilir.', 'Haklı sebep varsa bile kaldırılamaz.', 'Yalnızca mahkeme kararıyla kaldırılabilir.', 'Haklı sebep ancak yönetici ortağın ölümüyle ortaya çıkar.', 'Yetki, ortakların çoğunluğu tarafından sebepsiz sınırlandırılabilir.', 'Yöneticinin görevini ihmal etmesi haklı sebep sayılmaz.'],
  'TBK m. 629 uyarınca ortaklık sözleşmesiyle ortaklardan birine verilen yönetim yetkisi, haklı bir sebep olmaksızın diğer ortaklarca kaldırılamaz ve sınırlanamaz; sözleşmede kaldırılamayacağı belirtilse bile haklı sebep varsa diğer ortaklardan her biri kaldırabilir; yönetici ortağın görevini aşırı ölçüde ihmal etmesi veya gerekli yeteneği kaybetmesi haklı sebeptir.')

t('zor', 'madde', [('630', (2,))],
  f'{K}, yönetici ortakların hesap verme yükümlülüğü ve hesap döneminin uzatılmasına ilişkin anlaşmalar bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yılda en az bir defa hesap verir ve kazanç paylarını öderler; hesap döneminin uzatılmasına ilişkin anlaşma kesin olarak hükümsüzdür.'],
  ['Altı ayda bir hesap verirler; hesap döneminin uzatılması serbestçe kararlaştırılabilir.', 'Yılda en az bir defa hesap verirler; hesap dönemi sözleşmeyle uzatılabilir.', 'İki yılda bir hesap verirler; uzatma anlaşması geçerlidir.', 'Hesap vermek yalnızca ortakların istemi hâlinde zorunludur.', 'Ortaklığı yönetenin ortak olmaması hâlinde hesap verme yükümlülüğü doğmaz.', 'Yılda en az bir defa hesap verirler; uzatma anlaşması yalnızca yazılı yapılırsa geçerlidir.'],
  'TBK m. 630/3 uyarınca yönetici ortaklar yılda en az bir defa hesap vermek ve kazanç paylarını ortaklara ödemekle yükümlüdür; hesap döneminin uzatılmasına ilişkin anlaşma kesin olarak hükümsüzdür; ortaklığı yönetenin ortaklardan biri olmaması hâlinde de aynı kural uygulanır.')

t('orta', 'madde', [('631', (0, 1))],
  f'{K}, yönetim yetkisi bulunmayan ortağın bilgi alma ve inceleme hakkına ilişkin aksine sözleşmelerin hukuki durumu aşağıdakilerden hangisidir?',
  ['Kesin olarak hükümsüzdür.'],
  ['Yazılı yapılmışsa geçerlidir.', 'Ortakların oybirliğiyle geçerli olur.', 'Yalnızca defter inceleme yönünden geçerlidir.', 'Hâkim onayıyla geçerli olur.', 'Üç yıl süreyle geçerlidir.', 'Yalnızca mali durum özeti bakımından geçerlidir.'],
  'TBK m. 631 uyarınca yönetim yetkisi olmasa bile her ortağın ortaklığın işleyişi hakkında bilgi alma, defter ve kayıtlarını inceleme, örnek alma ve mali durumu hakkında özet çıkarma hakkı vardır; aksine sözleşmeler kesin olarak hükümsüzdür.')

t('orta', 'madde', [('632', (0, 1))],
  f'{K}, adi ortaklığa yeni bir ortak alınması ve ortaklardan birinin payını tek taraflı olarak bir üçüncü kişiye devretmesi bakımından aşağıdakilerden hangisi doğrudur?',
  ['Yeni ortak alınması bütün ortakların rızasına bağlıdır; üçüncü kişi ortak sıfatını kazanamaz.'],
  ['Yeni ortak alınması çoğunluğun rızasıyla yapılabilir; üçüncü kişi ortak sıfatını kazanır.', 'Yeni ortak alınması yönetici ortağın rızasıyla yapılabilir; üçüncü kişi ortak olur.', 'Yeni ortak alınması bütün ortakların rızasına bağlıdır; üçüncü kişi yarı yetkili ortak olur.', 'Pay devri ortağın tek taraflı iradesiyle geçerlidir.', 'Yeni ortak alınması hâkim kararıyla yapılır.', 'Üçüncü kişi, ancak yönetici ortağın bildirimiyle ortak sayılır.'],
  'TBK m. 632 uyarınca ortaklığa yeni bir ortak alınması bütün ortakların rızasına bağlıdır; ortaklardan biri tek taraflı olarak bir üçüncü kişiyi ortaklıktaki payına ortak eder veya payını ona devrederse bu üçüncü kişi ortak sıfatını kazanamaz.')

t('zor', 'madde', [('634', (0, 1, 2))],
  f'{K}, bir ortağın ortaklıktan çıkması veya çıkarılması hâlinde payı ve tasfiye payının hesaplanması bakımından aşağıdakilerden hangileri doğrudur?',
  ['Payı, diğer ortaklara payları oranında kendiliğinden geçer.', 'Tasfiye payı, ortaklık sıfatının sona erdiği tarih itibarıyla mali işlerde uzman bir kişiye hesaplattırılır.', 'Tarafların uzman kişi üzerinde anlaşamaması hâlinde bu kişi hâkim tarafından atanır.'],
  ['Payı, ortaklık tasfiye edilene kadar çıkan ortakta kalır.', 'Tasfiye payı, ortaklığın kuruluş tarihindeki değere göre hesaplanır.', 'Uzmanı yalnızca çıkan ortak belirler.', 'Payı, yalnızca yönetici ortağa geçer.', 'Tasfiye payı her hâlde eşit paylara bölünerek ödenir.', 'Uzman üzerinde anlaşılamazsa çıkan ortağın payı sona erer.'],
  'TBK m. 634 uyarınca bir ortağın ortaklıktan çıkması veya çıkarılması durumunda payı diğer ortaklara payları oranında kendiliğinden geçer; tasfiye payı ortaklık sıfatının sona erdiği tarih itibarıyla mali işlerde uzman bir kişiye hesaplattırılır; tarafların anlaşamaması hâlinde bu kişiyi hâkim atar.')

t('zor', 'madde', [('637', (0, 1, 2))],
  f'{K}, ortakların üçüncü kişilerle yaptığı işlemlerde alacaklı ve borçlu olma bakımından aşağıdakilerden hangisi doğrudur?',
  ['Kendi adına ve ortaklık hesabına işlem yapan ortak üçüncü kişiye karşı bizzat alacaklı ve borçlu olur; yönetici ortağın önemli tasarruf işlemlerine ilişkin temsil yetkisi için oybirliği ve yetki belgesinde açık belirtme şarttır.'],
  ['Kendi adına işlem yapan ortak yalnızca ortaklık adına alacaklı ve borçlu olur; yönetici ortağın önemli tasarruflarında oy çokluğu yeterlidir.', 'Kendi adına işlem yapan ortak bu işlemden hiçbir şekilde sorumlu olmaz; temsil yetkisi sözlü verilebilir.', 'Ortaklık adına işlem yapan ortak yalnızca kendisi bağlanır; diğer ortaklar bağlanmaz.', 'Yönetici ortak her tasarrufta serbestçe temsil yetkisine sahiptir.', 'Önemli tasarruf işlemlerine ilişkin yetki, yönetici ortağın kararıyla yeterli olur.', 'Diğer ortaklar, ortaklık adına yapılan işlemlerden doğrudan alacaklı ve borçlu olur.'],
  'TBK m. 637 uyarınca kendi adına ve ortaklık hesabına işlem yapan ortak üçüncü kişiye karşı bizzat alacaklı ve borçlu olur; ortaklık veya bütün ortaklar adına işlem yaparsa diğer ortaklar temsil hükümlerine göre alacaklı veya borçlu olur; yönetici ortağın önemli tasarruf işlemlerine ilişkin temsil yetkisi ancak oybirliğiyle verilmiş ve yetki belgesinde açıkça belirtilmişse geçerlidir.')

t('orta', 'madde', [('638', (0, 1, 2))],
  f'{K}, adi ortaklığın malvarlığı ve alacaklıların durumu bakımından aşağıdakilerden hangileri doğrudur?',
  ['Ortaklık için edinilen şeyler, alacaklar ve ayni haklar elbirliği hâlinde bütün ortaklara aittir.', 'Bir ortağın alacaklıları, aksine hüküm yoksa haklarını ancak o ortağın tasfiyedeki payı üzerinde kullanabilir.', 'Ortaklar üçüncü kişilere karşı ortaklık ilişkisi çerçevesinde üstlendikleri borçlardan aksi kararlaştırılmamışsa müteselsilen sorumludur.'],
  ['Ortaklık malvarlığı paylı mülkiyet hâlinde ortaklara aittir.', 'Bir ortağın alacaklıları ortaklık mallarına doğrudan haciz koydurabilir.', 'Ortaklar üçüncü kişilere karşı yalnızca payları oranında sorumludur.', 'Ortaklık malvarlığı ortaklık tüzel kişiliğine aittir.', 'Ortaklar borçlardan yalnızca yönetici ortak aracılığıyla sorumlu olur.', 'Ortakların sorumluluğu yalnızca koydukları katılım payıyla sınırlıdır.'],
  'TBK m. 638 uyarınca ortaklık için edinilen veya ortaklığa devredilen şeyler, alacaklar ve ayni haklar elbirliği hâlinde bütün ortaklara aittir; bir ortağın alacaklıları aksine hüküm yoksa haklarını ancak o ortağın tasfiyedeki payı üzerinde kullanabilir; ortaklar üçüncü kişilere karşı üstlendikleri borçlardan aksi kararlaştırılmamışsa müteselsilen sorumludur.')

t('orta', 'madde', [('639', (0, 1, 2, 3, 4, 5, 6))],
  f'{K}, adi ortaklığın sona erme sebepleri arasında aşağıdakilerden hangisi sayılmamıştır?',
  ['Ortaklardan birinin yerleşim yerini değiştirmesi', 'Yönetici ortağın değişmesi', 'Ortaklık malvarlığının değerinin artması'],
  ['Ortaklık sözleşmesindeki amacın gerçekleşmesi', 'Bütün ortakların oybirliğiyle karar vermesi', 'Kararlaştırılmış sürenin bitmesi', 'Haklı sebeplerin bulunması hâlinde mahkeme kararı', 'Sözleşmede mirasçılarla sürdürme hükmü yoksa ortaklardan birinin ölmesi', 'Feshi bildirme hakkı saklı tutulmuşsa bir ortağın fesih bildirimi'],
  'TBK m. 639 uyarınca ortaklık, amacın gerçekleşmesi veya imkânsızlaşması, hüküm bulunmadığında ortaklardan birinin ölmesi, kısıtlanması veya iflası, oybirliğiyle karar, sürenin bitmesi, fesih bildirimi ve haklı sebeplerle mahkeme kararı hâllerinde sona erer; yerleşim yeri değişikliği, yönetici değişikliği veya malvarlığı değeri sona erme sebebi değildir.')

t('zor', 'madde', [('640', (0, 1, 2))],
  f'{K}, belirsiz süreli adi ortaklıkta ortaklardan her biri ne kadar önceden fesih bildiriminde bulunabilir ve fesih bildirimi ne zaman hüküm ifade eder?',
  ['Altı ay önceden; ancak hesap yılı sonunda hüküm ifade eder.'],
  ['Bir ay önceden; bildirimin yapıldığı gün hüküm ifade eder.', 'Üç ay önceden; hesap yılı sonunda hüküm ifade eder.', 'Altı ay önceden; bildirimin yapıldığı gün hüküm ifade eder.', 'Bir yıl önceden; hesap yılı sonunda hüküm ifade eder.', 'Otuz gün önceden; ay sonunda hüküm ifade eder.', 'İki yıl önceden; hesap yılı başında hüküm ifade eder.'],
  'TBK m. 640 uyarınca belirsiz süre için veya ortaklardan birinin ömrü boyunca kurulan ortaklıkta ortaklardan her biri altı ay önceden fesih bildiriminde bulunabilir; bildirim dürüstlük kurallarına aykırı ve uygun olmayan zamanda yapılamaz ve ancak hesap yılı sonunda hüküm ifade eder.')

t('orta', 'madde', [('640', (2,))],
  f'{K}, sözleşmede öngörülmüş olan sürenin bitiminden sonra ortaklık ortakların örtülü iradesiyle sürdürülürse ortaklığın durumu aşağıdakilerden hangisidir?',
  ['Belirsiz süreli ortaklığa dönüşür.'],
  ['Kendiliğinden sona erer.', 'Aynı süreyle yenilenmiş sayılır.', 'Bir yıl süreli ortaklığa dönüşür.', 'Ancak yazılı anlaşmayla devam edebilir.', 'Hâkim kararıyla yeniden kurulmuş sayılır.', 'Tasfiye hâline girer.'],
  'TBK m. 640/3 uyarınca sözleşmede öngörülmüş olan sürenin bitiminden sonra ortaklık ortakların örtülü iradesiyle sürdürülürse belirsiz süreli ortaklığa dönüşür.')

t('zor', 'madde', [('642', (0, 1))],
  f'{K}, katılım payı olarak bir şeyin mülkiyetini koyan ortak, ortaklığın sona ermesi üzerine yapılacak tasfiyede ne isteyebilir?',
  ['Koyduğu katılım payına biçilen değeri; değer belirlenmemişse konduğu zamandaki değeri'],
  ['Şeyi olduğu gibi geri alabilir.', 'Tasfiye günündeki rayiç değeri', 'Şeyin yarısını aynen geri alabilir.', 'Şeyin değerinin iki katını', 'Hiçbir şey isteyemez', 'Şeyin ortaklıkta kazandığı değer artışının tamamını'],
  'TBK m. 642 uyarınca katılım payı olarak bir şeyin mülkiyetini koyan ortak, ortaklığın sona ermesi üzerine yapılacak tasfiye sonucunda o şeyi olduğu gibi geri alamaz; koyduğu katılım payına ne değer biçilmişse o değeri isteyebilir; değer belirlenmemişse geri alma, şeyin katılım payı olarak konduğu zamandaki değeri üzerinden yapılır.')

t('zor', 'madde', [('644', (0, 1))],
  f'{K}, adi ortaklığın sona ermesi hâlinde tasfiye kimler tarafından ve nasıl yapılır?',
  ['Yönetici olmayan ortaklar da dâhil bütün ortakların elbirliğiyle; ortaklar tasfiye görevlisi atayabilir, anlaşamazlarsa hâkim atar.'],
  ['Yalnızca yönetici ortaklar tarafından; tasfiye görevlisi atanamaz.', 'Çoğunluğun kararıyla; tasfiye görevlisini yalnızca hâkim belirler.', 'Yalnızca en çok pay sahibi ortak tarafından; hâkim müdahale edemez.', 'Bütün ortakların elbirliğiyle; tasfiye görevlisini yalnızca yönetici ortak atar.', 'Ticaret sicili müdürlüğü tarafından atanan kişiyle', 'Yalnızca ortaklığın alacaklıları tarafından'],
  'TBK m. 644/1 uyarınca ortaklığın sona ermesi hâlinde tasfiye, yönetici olmayan ortaklar da dâhil bütün ortakların elbirliğiyle yapılır; m. 644/2 uyarınca ortaklar tasfiye görevlisi atayabilir, anlaşamazlarsa her biri tasfiye görevlisinin hâkim tarafından atanmasını isteyebilir.')

t('orta', 'madde', [('645', (0,))],
  f'{K}, ortaklığın sona ermesinin üçüncü kişilere karşı olan yükümlülüklere etkisi aşağıdakilerden hangisidir?',
  ['Üçüncü kişilere karşı olan yükümlülükleri değiştirmez.'],
  ['Üçüncü kişilere karşı olan yükümlülükleri kaldırır.', 'Yükümlülükleri yarı yarıya azaltır.', 'Yükümlülükleri yalnızca yönetici ortağa yükler.', 'Yükümlülükleri bir yıl sonra sona erdirir.', 'Yükümlülükleri tasfiye görevlisine devreder.', 'Yükümlülükler ancak üçüncü kişilerin onayıyla devam eder.'],
  'TBK m. 645 uyarınca ortaklığın sona ermesi üçüncü kişilere karşı olan yükümlülükleri değiştirmez.')

# Ön denetimde güveni 100 olan sorular tutulur (diğerleri elenir); kimlikler yeniden sıralanır
KEEP = {1,2,3,5,6,7,8,9,10,11,12,14,15,17,18,19,20,21,22,23,24,25,26,27,28,32,33,34,36,37,39,41,43,44,45,46,48,49,50,51,52,53,54,56,57,58,59,61,64,65,66,67,69,70,72,73,74,75,76,80,81,83,84,85,86,87,93,94,95,96,97,98,99,102,108,109,110,113,116,117,120,121,123,124,127,130,131,132,133,134,135,139,140,143,144,146,150,153,154,162,163,165,167,168,170,174,175,177,179,180,181,183,184,186,190,194,195,196,199}
OUT = [q for i, q in enumerate(OUT, 1) if i in KEEP]
for j, q in enumerate(OUT, 1):
    q['id'] = 'kapsam-tbk2-%03d' % j

with open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-kapsam-tbk2.json', 'w', encoding='utf-8') as f:
    json.dump(OUT, f, ensure_ascii=False, indent=2)
print(len(OUT), 'soru')
cov = sorted({m['madde'] for q in OUT for m in q['maddeler']}, key=lambda x: int(x))
print(len(cov), 'madde')
