import json
D = 'd:/Yazılım/657astro/scripts/gys-ozgun-soru/'
exec(compile(open(D + 'gece-a-02-lib.py', encoding='utf-8').read(), 'lib', 'exec'))

def _trl(c):
    return {'I': 'ı', 'İ': 'i'}.get(c, c.lower())

def _kanun_adi(soru):
    if 'Kanun' in soru:
        return soru
    lines = soru.split('\n')
    # kök satırı (kalın) ya da boşluklu ilk satır
    if lines[-1].startswith('**') and not any('- - - -' in l for l in lines):
        c = lines[-1][2:]
        if c.startswith('Buna göre '):
            c = c[len('Buna göre '):]
        lines[-1] = '**Türk Ticaret Kanunu’na göre, ' + _trl(c[0]) + c[1:]
    else:
        l0 = lines[0]
        lines[0] = 'Türk Ticaret Kanunu’na göre, ' + _trl(l0[0]) + l0[1:]
    return '\n'.join(lines)

_n = [0]
def t(sev, tur, nos, soru, dogru, yanlis, acik):
    """nos: madde listesi; 'no' tüm fıkralar, 'no:i,j' belirli fıkra indeksleri."""
    _n[0] += 1
    pairs, labels = [], []
    for x in nos:
        if ':' in x:
            no, ix = x.split(':')
            idxs = tuple(int(i) for i in ix.split(','))
        else:
            no = x
            idxs = tuple(range(min(len(mev('6102')['maddeler'][0]['fikralar']) and
                                   len(next(m for m in mev('6102')['maddeler'] if m['no'] == no)['fikralar']), 16)))
        pairs.append((no, idxs)); labels.append(no)
    soru = _kanun_adi(soru)
    lbl = '6102 s. Türk Ticaret Kanunu m. ' + ', '.join(labels)
    Q('icra-ttk-%03d' % _n[0], '6102', 'icra:ttk-tbk', 'icra', sev, tur, lbl,
      [('6102', n) for n in labels], pairs, soru, dogru, yanlis, acik)

# ---------------- Ticari işletme ve tacir ----------------
t('kolay', 'madde', ['11'],
  '**Türk Ticaret Kanunu’na göre ticari işletme ile esnaf işletmesi arasındaki sınır hangi işlemle belirlenir?**',
  ['Cumhurbaşkanı kararıyla'],
  ['Kanunla', 'Yönetmelikle', 'Ticaret sicili müdürünün kararıyla', 'Türkiye Odalar ve Borsalar Birliği kararıyla', 'Vergi Usul Kanunu hükümleriyle', 'Asliye ticaret mahkemesi kararıyla'],
  'TTK m. 11/2 uyarınca ticari işletme ile esnaf işletmesi arasındaki sınır Cumhurbaşkanı kararıyla belirlenir.')

t('orta', 'madde', ['11'],
  '**Bir ticari işletmenin bütün hâlinde devrine ilişkin sözleşmede aksi öngörülmemişse, devir sözleşmesinin içerdiği kabul edilen unsurlar aşağıdakilerden hangileridir?**',
  ['Duran malvarlığı', 'Kiracılık hakkı', 'Ticaret unvanı ile diğer fikrî mülkiyet hakları'],
  ['İşletmenin tüm vergi borçları', 'İşletmenin banka kredi borçları', 'Ortakların kişisel malvarlığı', 'Çalışanların kıdem tazminatı alacakları', 'Üçüncü kişilere ait emanet mallar', 'İşletmenin önceki dönem idari para cezaları'],
  'TTK m. 11/3 uyarınca aksi öngörülmemişse devir sözleşmesinin duran malvarlığını, işletme değerini, kiracılık hakkını, ticaret unvanı ile diğer fikrî mülkiyet haklarını ve sürekli olarak işletmeye özgülenen malvarlığı unsurlarını içerdiği kabul olunur. Borçlar bu listede yer almaz.')

t('orta', 'madde', ['11'],
  '**Ticari işletmeyi bir bütün hâlinde konu alan sözleşmeler hangi şartlara tabidir?**',
  ['Yazılı yapılır; ticaret siciline tescil ve ilan edilir.'],
  ['Noter senedi ile yapılır; tescil edilmez.', 'Sözlü yapılabilir; yalnızca ilan edilir.', 'Yazılı yapılır; yalnızca tescil edilir.', 'Sözlü yapılır; ticaret siciline tescil edilir.', 'Resmî senet şarttır; ilan edilmez.', 'Şekle tabi değildir; tescil ihtiyaridir.'],
  'TTK m. 11/3 son cümleye göre bu sözleşmeler yazılı olarak yapılır, ticaret siciline tescil ve ilan edilir.')

t('kolay', 'madde', ['12'],
  '**Türk Ticaret Kanunu’na göre bir ticari işletmeyi hangi biçimde işleten kişiye tacir denir?**',
  ['Kısmen de olsa kendi adına işleten'],
  ['Yalnızca tamamını kendi adına işleten', 'Başkası adına ve hesabına işleten', 'Yalnızca ticaret siciline kayıtlı olarak işleten', 'Yalnızca sermaye şirketi biçiminde işleten', 'Sadece vergi mükellefi sıfatıyla işleten'],
  'TTK m. 12/1: bir ticari işletmeyi, kısmen de olsa, kendi adına işleten kişiye tacir denir.')

t('orta', 'vaka-yorum', ['12'],
  'A, bir ticari işletme kurup açtığını gazete ve radyo aracılığıyla halka bildirmiş, ancak henüz fiilen faaliyete geçmemiştir.\n**Buna göre A’nın durumu ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Fiilen işletmeye başlamamış olsa bile tacir sayılır.'],
  ['Faaliyete başlayana kadar tacir sayılmaz.', 'Ancak ticaret siciline tescil olunca tacir sayılır.', 'Esnaf sayılır.', 'Ancak bir yıl geçince tacir sayılır.', 'Mahkeme karar verene kadar tacir sayılmaz.'],
  'TTK m. 12/2 uyarınca ticari işletme kurup açtığını ilan araçlarıyla halka bildiren kimse, fiilen işletmeye başlamamış olsa bile tacir sayılır.')

t('zor', 'madde', ['12'],
  'Hukuken var sayılmayan bir şirket adına ortak sıfatıyla işlemlerde bulunan kişinin sorumluluğu ile ilgili Türk Ticaret Kanunu hükmü gereğince;\n**bu kişi iyiniyetli üçüncü kişilere karşı nasıl sorumlu olur?**',
  ['Tacir gibi sorumlu olur.'],
  ['Esnaf gibi sorumlu olur.', 'Yalnızca sermaye payı kadar sorumlu olur.', 'Hiçbir şekilde sorumlu olmaz.', 'Sadece şirket adına sorumlu olur.', 'Yalnızca ceza hükümleri yönünden sorumlu olur.'],
  'TTK m. 12/3: bir ticari işletme açmış gibi hukuken var sayılmayan bir şirket adına ortak sıfatıyla işlem yapan kimse, iyiniyetli üçüncü kişilere karşı tacir gibi sorumlu olur.')

t('orta', 'vaka-yorum', ['13'],
  'Küçük bir çocuğa ait ticari işletmeyi, çocuğun yasal temsilcisi olan anne çocuk adına işletmektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Tacir sıfatı çocuğa aittir; anne ceza hükümleri yönünden tacir gibi sorumludur.'],
  ['Tacir sıfatı anneye aittir; çocuk tacir sayılmaz.', 'Hem anne hem çocuk tacir sayılır.', 'Anne hiçbir hâlde sorumlu tutulamaz.', 'Tacir sıfatı vasiyet makamına aittir.', 'İşletme esnaf işletmesi sayılır.'],
  'TTK m. 13: küçük ve kısıtlılara ait işletmeyi onlar adına işleten yasal temsilci tacir sayılmaz; tacir sıfatı temsil edilene aittir. Yasal temsilci yalnız ceza hükümleri yönünden tacir gibi sorumlu olur.')

t('zor', 'madde', ['14'],
  '**Kanundan doğan bir yasağa aykırı şekilde bir ticari işletmeyi işleten kişi ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Tacir sayılır; hukuki, cezai ve disiplin sorumluluğu saklıdır.'],
  ['Tacir sayılmaz; yalnızca cezai sorumluluğu doğar.', 'Esnaf sayılır; disiplin sorumluluğu doğmaz.', 'Tacir sayılır; hiçbir sorumluluğu doğmaz.', 'Tacir sayılmaz; işlemleri kendiliğinden geçersizdir.', 'Yalnızca vergi sorumluluğu doğar.'],
  'TTK m. 14: kanundan veya yargı kararından doğan yasağa aykırı ticari işletme işleten kişi de tacir sayılır; hukuki, cezai ve disipline ilişkin sorumluluk saklıdır.')

t('dip', 'capraz-madde', ['15', '20', '53'],
  '**Türk Ticaret Kanunu’na göre esnaf için de uygulanacağı açıkça hükme bağlanan, tacirlere özgü maddeler aşağıdakilerden hangisidir?**',
  ['20 ve 53. maddeler'],
  ['18 ve 53. maddeler', '20 ve 40. maddeler', '19 ve 22. maddeler', '21 ve 53. maddeler', '12 ve 20. maddeler', '40 ve 46. maddeler'],
  'TTK m. 15 uyarınca tacirlere özgü 20 (ücret isteme hakkı) ve 53 (işletme adı) maddeleri ile TMK m. 950/2 esnafa da uygulanır. Madde 53 işletme adının tescilini düzenler.')

t('orta', 'madde', ['16'],
  '**Türk Ticaret Kanunu’na göre aşağıdakilerden hangisi bir ticari işletmeyi işletse de kendisi tacir sayılmaz?**',
  ['Belediye', 'Kamu yararına çalışan dernek', 'Gelirinin yarısından fazlasını kamu görevi niteliğindeki işlere harcayan vakıf'],
  ['Anonim şirket', 'Limited şirket', 'Amacına varmak için ticari işletme işleten vakıf', 'Amacına varmak için ticari işletme işleten dernek', 'Ticari şekilde işletilmek üzere kamu tüzel kişisince kurulan kuruluş'],
  'TTK m. 16/2: Devlet, il özel idaresi, belediye, köy ve diğer kamu tüzel kişileri ile kamu yararına çalışan dernekler ve gelirinin yarısından fazlasını kamu görevi niteliğindeki işlere harcayan vakıflar tacir sayılmaz. Ticaret şirketleri ve m. 16/1’deki kuruluşlar tacirdir.')

t('kolay', 'madde', ['18'],
  '**Türk Ticaret Kanunu’na göre tacirin yükümlülükleri arasında aşağıdakilerden hangileri sayılmıştır?**',
  ['Kanuna uygun bir ticaret unvanı seçmek', 'Ticari işletmesini ticaret siciline tescil ettirmek', 'Gerekli ticari defterleri tutmak'],
  ['Vergi levhasını işyerine asmak', 'Sermayesini bankaya bloke etmek', 'Noterden yetki belgesi almak', 'Oda aidatını peşin ödemek', 'Her yıl faaliyet izni yenilemek'],
  'TTK m. 18/1 uyarınca tacir, kanuna uygun ticaret unvanı seçmek, işletmesini ticaret siciline tescil ettirmek ve gerekli ticari defterleri tutmakla yükümlüdür; ayrıca her türlü borcu için iflasa tabidir.')

t('orta', 'madde', ['18'],
  '**Tacirler arasında diğer tarafı temerrüde düşürmeye ilişkin ihbar veya ihtarlar aşağıdaki yollardan hangileriyle yapılır?**',
  ['Noter aracılığıyla', 'Taahhütlü mektupla', 'Güvenli elektronik imza kullanılarak kayıtlı elektronik posta sistemi ile'],
  ['Adi elektronik posta ile', 'Kısa mesaj yoluyla', 'Sözlü bildirimle', 'Alelade posta ile', 'Ticaret sicili müdürlüğü aracılığıyla'],
  'TTK m. 18/3: tacirler arasında temerrüde düşürme, fesih ve sözleşmeden dönmeye ilişkin ihbar ve ihtarlar noter aracılığıyla, taahhütlü mektupla, telgrafla veya güvenli elektronik imzalı KEP ile yapılır.')

t('orta', 'vaka-yorum', ['19'],
  'Tacir Ali, işyeri ile ilgisi olmayan kendi konutu için mobilya satın alırken satıcıya bunun ticari işletmesiyle ilgili olmadığını işlem anında açıkça bildirmiştir.\n**Buna göre bu borç ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Borç adi sayılır.'],
  ['Tacir olduğu için borç her hâlde ticari sayılır.', 'Bildirim yazılı olmadığından borç ticari sayılır.', 'Borç yalnızca esnaf borcu sayılır.', 'Mahkeme karar verene kadar borcun niteliği belirsizdir.', 'Borç ancak ticaret siciline şerh edilirse adi sayılır.'],
  'TTK m. 19/1: tacirin borçlarının ticari olması asıldır; ancak gerçek kişi tacir işlemi yaptığı anda bunun ticari işletmesiyle ilgili olmadığını diğer tarafa açıkça bildirirse borç adi sayılır. Hükümde yazılılık şartı aranmaz.')

t('orta', 'madde', ['19'],
  '**Taraflardan yalnız biri için ticari iş niteliğinde olan sözleşme, kanunda aksine hüküm bulunmadıkça diğer taraf bakımından nasıl nitelendirilir?**',
  ['Diğeri için de ticari iş sayılır.'],
  ['Diğeri için adi iş sayılır.', 'Diğeri için esnaf işi sayılır.', 'Taraflar ayrı ayrı nitelendirilir.', 'Geçersiz sayılır.', 'Diğer taraf isterse ticari sayılır.'],
  'TTK m. 19/2 uyarınca taraflardan yalnız biri için ticari iş niteliğinde olan sözleşmeler, kanunda aksine hüküm bulunmadıkça diğeri için de ticari iş sayılır.')

t('zor', 'madde', ['20'],
  '**Türk Ticaret Kanunu’na göre tacirin verdiği avanslar ve yaptığı giderler için faize hak kazandığı an aşağıdakilerden hangisidir?**',
  ['Ödeme tarihi'],
  ['Dava tarihi', 'İhtar tarihi', 'Fatura düzenleme tarihi', 'Vade tarihi', 'Defterlere kayıt tarihi'],
  'TTK m. 20/1: tacir, verdiği avanslar ve yaptığı giderler için ödeme tarihinden itibaren faize hak kazanır.')

t('kolay', 'madde', ['21'],
  '**Fatura alan kişi, faturanın içeriğine aldığı tarihten itibaren en geç kaç gün içinde itiraz etmezse içeriği kabul etmiş sayılır?**',
  ['Sekiz gün'],
  ['Üç gün', 'Beş gün', 'Yedi gün', 'On beş gün', 'Otuz gün', 'Altmış gün'],
  'TTK m. 21/2 uyarınca fatura alan kişi, aldığı tarihten itibaren sekiz gün içinde itiraz etmezse faturanın içeriğini kabul etmiş sayılır.')

t('zor', 'vaka-yorum', ['21'],
  'Bir satış sözleşmesi telefonla kurulmuş, satıcı sözleşme içeriğini doğrulayan yazıyı alıcıya göndermiş ve alıcı yazıyı almıştır.\n**Alıcı bu yazının alındığı tarihten itibaren sekiz gün içinde itiraz etmezse sonuç aşağıdakilerden hangisidir?**',
  ['Yazının sözleşmeye uygun olduğunu kabul etmiş sayılır.'],
  ['Sözleşme kendiliğinden sona erer.', 'Sözleşme yazılı olmadığından geçersiz sayılır.', 'Sözleşme noterde tekrar yapılmak zorundadır.', 'Alıcı sekiz gün içinde itiraz süresini uzatabilir.', 'Alıcının sessizliği hiçbir hukuki sonuç doğurmaz.'],
  'TTK m. 21/3: telefonla veya benzeri araçlarla kurulan sözleşmelerin içeriğini doğrulayan yazıyı alan kişi, sekiz gün içinde itiraz etmezse teyit mektubunun sözleşmeye uygun olduğunu kabul etmiş sayılır.')

t('akademik', 'vaka-yorum', ['22'],
  'Tacir B, sözleşmede kararlaştırılan sözleşme cezasının fahiş olduğunu ileri sürerek Türk Borçlar Kanunu’nda öngörülen hâllerde mahkemeden indirim talep etmiştir.\n**Buna göre B’nin talebi ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Tacir sıfatını haiz borçlu olduğundan indirim isteyemez.'],
  ['Her tacir borçlu indirim isteyebilir.', 'Yalnızca cezanın yarısı kadar indirim isteyebilir.', 'İndirim ancak hakem kararıyla mümkündür.', 'Yalnızca esnaf olan borçlu indirim isteyemez.', 'İndirim yalnızca ceza alacaklısının rızasıyla yapılır.'],
  'TTK m. 22: tacir sıfatını haiz borçlu, TBK m. 121/2, 182/3 ve 525’te yazılı hâllerde aşırı ücret veya ceza kararlaştırıldığı iddiasıyla ücret veya sözleşme cezasının indirilmesini mahkemeden isteyemez.')

# ---------------- Ticaret sicili ----------------
t('kolay', 'madde', ['24'],
  '**Türk Ticaret Kanunu’na göre ticaret sicili müdürlükleri il merkezlerinde hangi kuruluşlarda faaliyet gösterecek şekilde kurulur?**',
  ['Ticaret ve sanayi odaları ile ticaret odalarında'],
  ['Asliye ticaret mahkemelerinde', 'Vergi dairelerinde', 'Noterliklerde', 'Belediyelerde', 'Esnaf ve sanatkârlar odalarında'],
  'TTK m. 24/1 uyarınca ticaret sicili müdürlükleri il merkezindeki ticaret ve sanayi odaları ile ticaret odalarında faaliyet gösterecek şekilde kurulur.')

t('orta', 'madde', ['25'],
  '**Ticaret sicilinin tutulmasından doğan zararlardan kimler müteselsilen sorumludur?**',
  ['Devlet ve ilgili oda'],
  ['Yalnızca sicil müdürü', 'Yalnızca Devlet', 'Sicil müdürü ve müdür yardımcısı', 'Yalnızca ilgili oda', 'Tescil isteyen ve ilgili oda'],
  'TTK m. 25/2: ticaret sicilinin tutulmasından doğan bütün zararlardan Devlet ve ilgili oda müteselsilen sorumludur; Devlet ve atamaya yetkili kurum kusurlulara rücu eder.')

t('orta', 'madde', ['27'],
  '**Harca tabi işlerde ticaret siciline tescil anının saptanmasında hangi tarih belirleyicidir?**',
  ['Harç makbuzunun tarihi'],
  ['Dilekçenin verildiği tarih', 'Sicil müdürünün imza tarihi', 'İlanın yayımlandığı tarih', 'Noter onay tarihi', 'Gazetenin basım tarihi', 'Kuruluş sözleşmesinin tarihi'],
  'TTK m. 27/1: harca tabi işlerde tescil anının saptanmasında harç makbuzunun tarihi belirleyicidir.')

t('zor', 'madde', ['27'],
  '**Kurumlar vergisi mükellefi olup ticaret siciline tescil için başvuran mükellef bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Başvuru evrakının bir sureti vergi dairesine intikal ettirilir; işe başlamayı bildirme yükümlülüğü yerine getirilmiş sayılır.'],
  ['Ayrıca vergi dairesine kendisi başvurmak zorundadır.', 'Başvuru evrakı noter aracılığıyla vergi dairesine gönderilir.', 'Vergi dairesine bildirim yalnızca oda tarafından yapılır.', 'Tescil, vergi dairesinin onayına bağlıdır.', 'Bildirim yükümlülüğü tescilden bir yıl sonra doğar.'],
  'TTK m. 27/2 uyarınca sicil müdürlükleri başvuru evrakının birer suretini ilgili vergi dairesine intikal ettirir; bu mükelleflerin işe başlamayı bildirme yükümlülükleri yerine getirilmiş sayılır.')

t('orta', 'madde', ['28'],
  '**Bir hususun tescilini istemeye birden çok kimse zorunlu ve yetkiliyse, kanunda aksine hüküm yoksa bunlardan birinin talebi üzerine yapılan tescil nasıl değerlendirilir?**',
  ['Tümü tarafından istenmiş sayılır.'],
  ['Yalnızca talep edenin lehine sonuç doğurur.', 'Diğerlerinin yazılı onayı gelince geçerli olur.', 'Geçici tescil sayılır.', 'Çoğunluk sağlanmadıkça yapılamaz.', 'Mahkeme onayına bağlıdır.'],
  'TTK m. 28/2: birden çok kimse tescili istemeye zorunlu ve yetkili ise, bunlardan birinin talebi üzerine yapılan tescil tümü tarafından istenmiş sayılır.')

t('orta', 'madde', ['31'],
  '**Tescilin dayandığı olgu veya işlemler tamamen veya kısmen sona erer ya da ortadan kalkarsa sicildeki kayıt ne olur?**',
  ['Kısmen veya tamamen silinir.'],
  ['Hiçbir değişiklik yapılmaz.', 'Yalnızca ilan edilir.', 'Üç yıl sonra silinir.', 'Mahkeme kararı olmadan silinemez.', 'Yalnızca şerh düşülür.'],
  'TTK m. 31/2: tescilin dayandığı olgu veya işlemler tamamen veya kısmen sona erer ya da ortadan kalkarsa sicildeki kayıt kısmen yahut tamamen silinir; 27 ila 30. maddeler burada da geçerlidir.')

t('orta', 'madde', ['32'],
  '**Ticaret sicili müdürünün tescil için yaptığı incelemede, tescil edilecek hususlarda aşağıdaki şartlardan hangileri aranır?**',
  ['Gerçeği tam olarak yansıtması', 'Üçüncü kişilerde yanlış izlenim yaratmaması', 'Kamu düzenine aykırı olmaması'],
  ['Bakanlık temsilcisinin onayını taşıması', 'Noter huzurunda düzenlenmiş olması', 'Oda yönetim kurulu kararına dayanması', 'Üç tacir tanığın bildirimine dayanması', 'En az on yıllık işletme geçmişi bulunması'],
  'TTK m. 32/3 uyarınca tescil edilecek hususların gerçeği tam olarak yansıtması, üçüncü kişilerde yanlış izlenim yaratmaması ve kamu düzenine aykırı olmaması şarttır.')

t('zor', 'madde', ['32'],
  'Çözümü bir mahkeme kararına bağlı olan bir husus ilgililerin istemi üzerine geçici olarak tescil edilmiştir.\n**İlgililer en az kaç ay içinde mahkemeye başvurduklarını veya anlaştıklarını ispat etmezlerse geçici tescil resen silinir?**',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Dört ay', 'Altı ay', 'Bir yıl'],
  'TTK m. 32/4: geçici tescil, ilgililer üç ay içinde mahkemeye başvurduklarını veya aralarında anlaştıklarını ispat etmezlerse resen silinir.')

t('orta', 'madde', ['33'],
  '**Tescil için süre verilmesine rağmen kaçınma sebepleri süresi içinde bildirildiğinde, tescilin gerekli olup olmadığına hangi merci karar verir?**',
  ['Sicilin bulunduğu yerdeki asliye ticaret mahkemesi'],
  ['Sulh hukuk mahkemesi', 'Ticaret sicili müdürlüğü üst kurulu', 'Mahallin en büyük mülki amiri', 'İlgili oda yönetim kurulu', 'Bölge adliye mahkemesi', 'Tüketici mahkemesi'],
  'TTK m. 33/3 uyarınca süresi içinde kaçınma sebepleri bildirildiğinde sicilin bulunduğu yerde ticari davalara bakmakla görevli asliye ticaret mahkemesi dosya üzerinde inceleme yaparak karar verir.')

t('orta', 'madde', ['34'],
  'Ticaret sicili müdürlüğünün tescil, değişiklik veya silinme istemlerine ilişkin kararlarına karşı itiraz, tebliğden itibaren - - - - içinde sicilin bulunduğu yerdeki - - - - dilekçe ile yapılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['sekiz gün - asliye ticaret mahkemesine'],
  ['yedi gün - asliye ticaret mahkemesine', 'on beş gün - asliye ticaret mahkemesine', 'sekiz gün - sulh hukuk mahkemesine', 'otuz gün - asliye ticaret mahkemesine', 'on beş gün - sulh hukuk mahkemesine', 'bir ay - bölge adliye mahkemesine'],
  'TTK m. 34/1 uyarınca ilgililer, sicil müdürlüğü kararlarına karşı tebliğlerinden itibaren sekiz gün içinde asliye ticaret mahkemesine dilekçe ile itiraz edebilirler.')

t('zor', 'vaka-yorum', ['34'],
  'Sicil müdürünün bir tescil kararı, sicilde kayıtlı hususlara ilişkin üçüncü bir kişinin menfaatlerine aykırıdır ve karara itiraz edilmiştir.\n**Bu itirazın mahkemece incelenmesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Dosya üzerinden incelenir; ancak itiraz eden ile üçüncü kişi de dinlenir.'],
  ['Yalnızca itiraz eden dinlenir.', 'Duruşma yapılmadan üçüncü kişi dinlenmeksizin karar verilir.', 'Sicil müdürü tanık olarak dinlenir.', 'Dosya üzerinden inceleme yasaktır.', 'Üçüncü kişi davaya katılamaz.'],
  'TTK m. 34/2: itiraz dosya üzerinden incelenir; ancak sicil müdürünün kararı, üçüncü kişilerin sicilde kayıtlı hususlara ilişkin menfaatlerine aykırı ise itiraz edenle üçüncü kişi de dinlenir.')

t('kolay', 'madde', ['35'],
  '**Ticaret siciline tescil edilen hususlar Türkiye genelinde hangi araçla ilan edilir?**',
  ['Türkiye Ticaret Sicili Gazetesi'],
  ['Resmî Gazete', 'Ticaret Odası Bülteni', 'Borsa İstanbul Bülteni', 'Yerel gazete', 'Vergi Dairesi İlan Panosu'],
  'TTK m. 35/4: ilan, Türkiye genelinde sicil kayıtlarının ilanına özgü Türkiye Ticaret Sicili Gazetesi ile yapılır.')

t('orta', 'madde', ['35'],
  '**Ticaret sicilinin açıklığı ilkesi bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Herkes sicil içeriğini ve saklanan belgeleri inceleyebilir, giderini ödeyerek onaylı suret alabilir.'],
  ['Sicili yalnızca tacirler inceleyebilir.', 'İnceleme için hukuki yarar ispatı gerekir.', 'Onaylı suret yalnızca mahkemece verilir.', 'Belgeler yalnızca oda üyelerine açıktır.', 'Sicil içeriği yalnızca ilan edildikten bir yıl sonra incelenebilir.'],
  'TTK m. 35/2: herkes ticaret sicilinin içeriğini ve müdürlükte saklanan tüm senet ve belgeleri inceleyebilir; giderini ödeyerek onaylı suretlerini alabilir.')

t('zor', 'madde', ['36'],
  '**Tescilin Türkiye Ticaret Sicili Gazetesinde ilanı hâlinde, sicil kayıtları üçüncü kişiler hakkında hukuki sonuçlarını ne zaman doğurur?**',
  ['İlanın yayımlandığı günü izleyen iş gününden itibaren'],
  ['Tescil tarihinden itibaren', 'İlanın yayımlandığı gün saat 00.00’dan itibaren', 'İlandan yedi gün sonra', 'İlandan otuz gün sonra', 'İlanı izleyen ayın başından itibaren', 'Harç makbuzu tarihinden itibaren'],
  'TTK m. 36/1: ticaret sicili kayıtları üçüncü kişiler hakkında, tescilin Türkiye Ticaret Sicili Gazetesinde ilan edildiği (ilanın tamamı aynı nüshada yayımlanmamışsa son kısmının yayımlandığı) günü izleyen iş gününden itibaren hukuki sonuçlarını doğurur.')

t('akademik', 'vaka-yorum', ['36'],
  'Tescili zorunlu olan bir husus ticaret siciline tescil edilmemiştir. Tacir, bu hususu üçüncü kişiye karşı ileri sürmek istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Ancak üçüncü kişinin bunu bildiği veya bilmesi gerektiği ispat edilirse ileri sürülebilir.'],
  ['Her hâlde ileri sürülebilir.', 'Hiçbir şekilde ileri sürülemez.', 'Yalnızca ilan edilmişse ileri sürülebilir.', 'Mahkemenin izniyle ileri sürülebilir.', 'Üçüncü kişinin bilmediği ispat edilirse ileri sürülebilir.'],
  'TTK m. 36/4: tescili zorunlu olduğu hâlde tescil edilmemiş bir husus, ancak üçüncü kişilerin bunu bildikleri veya bilmeleri gerektiği ispat edildiği takdirde onlara karşı ileri sürülebilir.')

t('orta', 'madde', ['36'],
  '**Kendilerine karşı sonuç doğurmaya başlayan sicil kayıtlarını bilmediklerine dair üçüncü kişilerin iddiaları bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Dinlenmez.'],
  ['Yazılı delille ispat edilirse dinlenir.', 'Mahkemece resen dinlenir.', 'Yalnızca tacir olmayanlar için dinlenir.', 'İlan tarihinden bir yıl sonra dinlenir.', 'Yemin teklif edilerek dinlenir.'],
  'TTK m. 36/3: üçüncü kişilerin, kendilerine karşı sonuç doğurmaya başlayan sicil kayıtlarını bilmediklerine ilişkin iddiaları dinlenmez.')

t('kolay', 'madde', ['40'],
  'Her tacir, ticari işletmenin açıldığı günden itibaren - - - - içinde ticari işletmesini ve seçtiği ticaret unvanını işletme merkezinin bulunduğu yer ticaret siciline tescil ve ilan ettirir.\n**Bu hükümde boş bırakılan yere aşağıdakilerden hangisi getirilmelidir?**',
  ['on beş gün'],
  ['üç gün', 'yedi gün', 'otuz gün', 'kırk beş gün', 'altmış gün', 'bir yıl'],
  'TTK m. 40/1: tacir, ticari işletmenin açıldığı günden itibaren on beş gün içinde işletmesini ve ticaret unvanını işletme merkezinin bulunduğu yer ticaret siciline tescil ve ilan ettirir.')

t('orta', 'madde', ['40'],
  '**Merkezi Türkiye’de bulunan bir ticari işletmenin şubeleri ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Şubeler de bulundukları yerin ticaret siciline tescil ve ilan olunur.'],
  ['Şubeler yalnızca merkezin siciline işlenir.', 'Şubeler tescile tabi değildir.', 'Şubeler yalnızca ilan edilir, tescil edilmez.', 'Şubeler yalnızca oda siciline kaydedilir.', 'Şubeler ancak yurt dışında tescil edilir.'],
  'TTK m. 40/3: merkezi Türkiye’de bulunan ticari işletmelerin şubeleri de bulundukları yerin ticaret siciline tescil ve ilan olunur.')

t('orta', 'madde', ['39'],
  '**Tacirin işletmesiyle ilgili düzenlediği ticari mektuplarda aşağıdakilerden hangileri gösterilir?**',
  ['Sicil numarası', 'Ticaret unvanı', 'İşletmesinin merkezi'],
  ['Yetkili kişinin T.C. kimlik numarası', 'İşletmenin banka hesap numarası', 'İşletmedeki çalışan sayısı', 'Son yıllık ciro tutarı', 'Oda sicil derecesi'],
  'TTK m. 39/2: ticari mektuplarda ve defter kayıtlarının dayandığı belgelerde tacirin sicil numarası, ticaret unvanı, işletmesinin merkezi ile (yükümlüyse) internet sitesi adresi gösterilir.')

# ---------------- Ticaret unvanı ----------------
t('kolay', 'madde', ['41'],
  '**Gerçek kişi olan tacirin ticaret unvanı nelerden oluşur?**',
  ['Kısaltılmadan yazılacak adı ve soyadından, yapabileceği eklerle birlikte'],
  ['Yalnızca soyadından', 'Adının baş harfi ve soyadından', 'Yalnızca işletme adından', 'Vergi numarasından', 'Mesleğini gösteren ibareden'],
  'TTK m. 41: gerçek kişi olan tacirin ticaret unvanı, 46. maddeye uygun eklerle birlikte kısaltılmadan yazılacak adı ve soyadından oluşur.')

t('zor', 'madde', ['42'],
  '**Adi veya sermayesi paylara bölünmüş komandit şirketlerin ticaret unvanları bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Komanditer ortakların adları ve soyadları unvanda bulunamaz.'],
  ['Bütün komanditer ortakların adları unvanda yer almak zorundadır.', 'Komandite ortakların adı unvanda yer alamaz.', 'Unvan yalnızca işletme konusundan oluşur.', 'Şirket türü gösterilmez.', 'Komanditer ortak isterse adı unvanda kullanılabilir.'],
  'TTK m. 42/2: komandit şirketlerin unvanı komandite ortaklardan en az birinin adı ve soyadıyla şirketi ve türünü gösteren ibareyi içerir; komanditer ortakların adları, soyadları veya unvanları bulunamaz.')

t('orta', 'vaka-yorum', ['43'],
  'Ahmet Yılmaz’ın kurduğu limited şirket, ticaret unvanında kendi adını ve soyadını kullanmak istemektedir.\n**Şirket türünü gösteren ibare ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['“Limited şirket” ibaresi kısaltılmadan yazılmalıdır.'],
  ['“Ltd.” şeklinde kısaltılabilir.', '“Ltd. Şti.” şeklinde yazılabilir.', 'İbare yazılması zorunlu değildir.', 'Yalnızca baş harflerle yazılabilir.', 'İbare yerine işletme konusu yazılabilir.'],
  'TTK m. 43/2: anonim, limited ve kooperatif şirketlerin unvanında şirket türü ibareleri bulunmalıdır; unvanda gerçek bir kişinin adı veya soyadı yer alıyorsa bu ibareler kısaltma yapılarak yazılamaz.')

t('orta', 'madde', ['43'],
  '**Anonim, limited ve kooperatif şirketler ticaret unvanlarını hangi şartla serbestçe seçebilirler?**',
  ['İşletme konusu gösterilmek şartıyla'],
  ['Sermayenin yarısı ödenmek şartıyla', 'Odanın onayı alınmak şartıyla', 'Yalnızca ortak adı kullanılmak şartıyla', 'Noter onayı yapılmak şartıyla', 'Bakanlık izni alınmak şartıyla'],
  'TTK m. 43/1: bu şirketler, işletme konusu gösterilmek ve 46. madde hükmü saklı kalmak şartıyla ticaret unvanlarını serbestçe seçebilirler.')

t('orta', 'madde', ['44'],
  '**Ticari işletmeye sahip dernek, vakıf ve diğer tüzel kişilerin ticaret unvanı aşağıdakilerden hangisidir?**',
  ['Adları'],
  ['Kurucularının adı soyadı', 'Yöneticilerinin adı soyadı', 'İşletme konuları', 'Kuruluş tarihleri', 'Sicil numaraları'],
  'TTK m. 44/1: ticari işletmeye sahip dernek, vakıf ve diğer tüzel kişilerin ticaret unvanları adlarıdır.')

t('zor', 'madde', ['45'],
  '**Bir ticaret unvanının Türkiye’nin herhangi bir sicil dairesinde daha önce tescil edilmiş başka bir unvandan ayırt edilmesi gerektiğinde ne yapılır?**',
  ['Unvana ek yapılır.'],
  ['Tescil istemi reddedilir.', 'Unvan resen silinir.', 'Kıdemli unvana şube statüsü verilir.', 'Unvanın sahibi mahkemece değiştirilir.', 'Yeni unvan Cumhurbaşkanı onayına sunulur.'],
  'TTK m. 45/1: bir ticaret unvanına, daha önce tescil edilmiş diğer bir unvandan ayırt edilmesi için gerekli olduğu takdirde ek yapılır.')

t('orta', 'vaka-yorum', ['46'],
  'Tek başına ticaret yapan gerçek kişi tacir, unvanına “ve Ortakları” eki koydurmak istemektedir.\n**Bu istem ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Şirket bulunduğu izlenimi uyandırdığından yapılamaz.'],
  ['Yalnızca oda onayıyla yapılabilir.', 'Bu ek serbestçe yapılabilir.', 'Ek yalnızca bir yıl süreyle kullanılabilir.', 'Ek ancak ilan edilirse yapılabilir.', 'Ek yalnızca şube unvanında kullanılabilir.'],
  'TTK m. 46/2: tek başlarına ticaret yapan gerçek kişiler ticaret unvanlarına bir şirketin var olduğu izlenimini uyandıracak ekler yapamazlar.')

t('orta', 'madde', ['46'],
  '**Aşağıdaki kelimelerden hangileri bir ticaret unvanına ancak Cumhurbaşkanı kararıyla konabilir?**',
  ['Türk', 'Türkiye', 'Cumhuriyet', 'Millî'],
  ['Devlet', 'Ulusal', 'Vatan', 'Anadolu', 'Halk', 'Bayrak'],
  'TTK m. 46/3: “Türk”, “Türkiye”, “Cumhuriyet” ve “Millî” kelimeleri bir ticaret unvanına ancak Cumhurbaşkanı kararıyla konabilir.')

t('zor', 'madde', ['48'],
  '**Merkezi yabancı ülkede bulunan bir işletmenin Türkiye’deki şubesinin ticaret unvanında hangi hususların gösterilmesi şarttır?**',
  ['Merkezin ve şubenin bulunduğu yerler ile şube olduğu'],
  ['Yalnızca merkezin ülkesi', 'Yalnızca şube müdürünün adı', 'Merkezin sermaye tutarı', 'Yalnızca şube olduğu', 'Yetkili temsilcinin uyruğu'],
  'TTK m. 48/3: merkezi yabancı ülkede bulunan işletmenin Türkiye’deki şubesinin ticaret unvanında merkezin ve şubenin bulunduğu yerlerin ve şube olduğunun gösterilmesi şarttır.')

t('orta', 'vaka-yorum', ['49'],
  'Bir tacir, işletmesini elinde tutarak yalnızca ticaret unvanını başka bir kişiye devretmek istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Ticaret unvanı işletmeden ayrı olarak devredilemez.'],
  ['Unvan serbestçe devredilebilir.', 'Unvan yalnızca noter senediyle devredilebilir.', 'Unvan oda onayıyla devredilebilir.', 'Unvan yalnızca ticaret şirketlerinde devredilemez.', 'Unvan en çok beş yıl süreyle devredilebilir.'],
  'TTK m. 49/1: ticaret unvanı işletmeden ayrı olarak başkasına devredilemez. Madde 49/2 uyarınca işletmenin devri, aksi açıkça kabul edilmedikçe unvanın devri sonucunu doğurur.')

t('dip', 'madde', ['47'],
  '**Ticari işletme sahibinin veya bir ortağın ticaret unvanında yer alan adı kanunen değişirse veya yetkili makamlarca değiştirilirse unvan bakımından ne olur?**',
  ['Unvan olduğu gibi kalabilir.'],
  ['Unvan derhâl değiştirilmek zorundadır.', 'Unvan resen silinir.', 'Yeni ad için mahkeme kararı gerekir.', 'Unvanın iki katı ek harç yatırılır.', 'Unvan üç ay sonra geçersiz olur.'],
  'TTK m. 47/1: işletme sahibinin veya ortağın unvanında yer alan adı kanunen değişir veya yetkili makamlarca değiştirilirse unvan olduğu gibi kalabilir.')

t('kolay', 'madde', ['50'],
  '**Usulen tescil ve ilan edilmiş ticaret unvanını kullanma hakkı kime aittir?**',
  ['Yalnızca sahibine'],
  ['Aynı sektördeki tüm tacirlere', 'Bağlı olduğu odaya', 'Aynı ildeki tüm işletmelere', 'Sicil müdürlüğüne', 'Önce başvuran herkese'],
  'TTK m. 50/1: usulen tescil ve ilan edilmiş olan ticaret unvanını kullanma hakkı sadece sahibine aittir.')

t('orta', 'madde', ['51'],
  '**Bir ticaret unvanının tescil edilmediğini veya kanuna aykırı kullanıldığını görevleri sırasında öğrenen aşağıdakilerden hangileri durumu yetkili makamlara bildirmek zorundadır?**',
  ['Noterler', 'Ticaret ve sanayi odaları', 'Türk Patent Enstitüsü'],
  ['Barolar', 'Bankalar', 'Sigorta şirketleri', 'Borsa İstanbul', 'Serbest muhasebeci mali müşavirler odaları'],
  'TTK m. 51/1: mahkemeler, memurlar, ticaret ve sanayi odaları, noterler ve Türk Patent Enstitüsü görevlerini yaparken bu durumu öğrenirse yetkili makamlara bildirmek zorundadır.')

t('zor', 'madde', ['52'],
  '**Ticaret unvanına tecavüz edilen kişi, aşağıdakilerden hangilerini isteyebilir?**',
  ['Tecavüzün tespitini ve yasaklanmasını', 'Zarar varsa maddi ve manevi tazminatı', 'Kararın gazete ile yayımlanmasını'],
  ['Mütecavizin işletmesinin kapatılmasını', 'Mütecavizin tacir sıfatının kaldırılmasını', 'Unvanın kendisine devredilmesini', 'Mütecavizin tüm mallarına ihtiyati haciz konulmasını', 'Mütecavizin hapis cezasına çarptırılmasını'],
  'TTK m. 52 uyarınca hak sahibi tecavüzün tespitini, yasaklanmasını, tescilli unvanın değiştirilmesini veya silinmesini, maddi durumun ortadan kaldırılmasını, araç ve malların imhasını ve tazminatı isteyebilir; mahkeme kararın gazete ile yayımlanmasına da karar verebilir.')

# ---------------- Ticari defterler ----------------
t('orta', 'madde', ['64:2'],
  '**Fiziki ortamda tutulan yevmiye defteri, defteri kebir ve envanter defterinin kuruluş sırasındaki açılış onayı kim tarafından yapılır?**',
  ['Noter'],
  ['Ticaret sicili müdürü', 'Asliye ticaret mahkemesi hâkimi', 'Vergi dairesi müdürü', 'Oda yönetim kurulu', 'Yeminli mali müşavir', 'Sulh hukuk hâkimi'],
  'TTK m. 64/3: bu defterlerin açılış onayları kuruluş sırasında ve kullanılmaya başlanmadan önce noter tarafından yapılır. Anonim ve limited şirketlerde ticaret siciline tescil sırasında onay ticaret sicili müdürlüklerince yapılır.')

t('zor', 'madde', ['64:2'],
  '**Anonim ve limited şirketlerin ticaret siciline tescili sırasında defterlerin açılış onaylarını hangi makam yapar?**',
  ['Ticaret sicili müdürlüğü'],
  ['Noter', 'Asliye ticaret mahkemesi', 'Vergi dairesi', 'Oda yönetim kurulu', 'Yeminli mali müşavir', 'Hâkim'],
  'TTK m. 64/3: anonim ve limited şirketlerin ticaret siciline tescili sırasında defterlerin açılış onayları ticaret sicili müdürlükleri tarafından yapılır.')

t('zor', 'madde', ['64:2'],
  '**Fiziki ortamda tutulan defterlerin izleyen faaliyet dönemlerindeki açılış onayı hangi süre içinde noter onayına sunulmalıdır?**',
  ['Kullanılacağı faaliyet döneminin ilk ayından önceki ayın sonuna kadar'],
  ['Faaliyet döneminin ilk ayının sonuna kadar', 'Faaliyet döneminin ilk üç ayı içinde', 'Önceki dönemin altıncı ayının sonuna kadar', 'Faaliyet döneminin ilk ayının onbeşine kadar', 'Dönem kapandıktan sonra otuz gün içinde'],
  'TTK m. 64/3: izleyen faaliyet dönemlerindeki açılış onayları, defterlerin kullanılacağı faaliyet döneminin ilk ayından önceki ayın sonuna kadar notere yaptırılır.')

t('dip', 'madde', ['64:2'],
  'Yevmiye defterinin kapanış onayı izleyen faaliyet döneminin - - - - ayının sonuna kadar, yönetim kurulu karar defterinin kapanış onayı ise izleyen faaliyet döneminin - - - - ayının sonuna kadar notere yaptırılır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['altıncı - birinci'],
  ['birinci - altıncı', 'üçüncü - birinci', 'altıncı - üçüncü', 'on ikinci - altıncı', 'dokuzuncu - ikinci', 'birinci - birinci'],
  'TTK m. 64/3: yevmiye defterinin kapanış onayı izleyen faaliyet döneminin altıncı ayının sonuna, yönetim kurulu karar defterinin kapanış onayı ise izleyen faaliyet döneminin birinci ayının sonuna kadar notere yaptırılır.')

t('zor', 'madde', ['64:2'],
  '**Yeterli yaprakları bulunmak kaydıyla izleyen faaliyet dönemlerinde yeni açılış onayı yaptırılmaksızın kullanılmaya devam edilebilen defter aşağıdakilerden hangisidir?**',
  ['Pay defteri'],
  ['Yevmiye defteri', 'Defteri kebir', 'Envanter defteri', 'Yönetim kurulu karar defteri', 'Yevmiye defteri ile defteri kebir', 'Envanter defteri ile yönetim kurulu karar defteri'],
  'TTK m. 64/3: pay defteri ile genel kurul toplantı ve müzakere defteri, yeterli yaprakları bulunmak kaydıyla izleyen faaliyet dönemlerinde açılış onayı yaptırılmaksızın kullanılabilir. Yönetim kurulu karar defteri bu kapsamda değildir.')

t('orta', 'madde', ['64:2'],
  '**Ticari defterlerin elektronik ortamda tutulması hâlinde onay yönünden aşağıdakilerden hangisi doğrudur?**',
  ['Defterlerin açılışında ve yevmiye ile yönetim kurulu karar defterinin kapanışında noter veya sicil müdürlüğü onayı aranmaz.'],
  ['Her yıl noter onayı aranır.', 'Yalnızca kapanışta noter onayı aranır.', 'Yalnızca açılışta noter onayı aranır.', 'Mahkeme onayı zorunludur.', 'Defterlerin elektronik ortamda tutulması yasaktır.'],
  'TTK m. 64/3 sonu: ticari defterlerin elektronik ortamda tutulması hâlinde açılışlarında ve yevmiye defteri ile yönetim kurulu karar defterinin kapanışında noter veya ticaret sicili müdürlüğü onayı aranmaz.')

t('kolay', 'madde', ['65'],
  '**Ticari defterler ve gerekli diğer kayıtlar hangi dilde tutulur?**',
  ['Türkçe'],
  ['Tacirin seçtiği dilde', 'Türkçe veya İngilizce', 'Ortakların çoğunluğunun dilinde', 'İşletmenin faaliyet gösterdiği ülkenin dilinde', 'Latince'],
  'TTK m. 65/1: defterler ve gerekli diğer kayıtlar Türkçe tutulur. Kısaltma, rakam, harf ve sembol kullanılırsa anlamları açıkça belirtilmelidir.')

t('orta', 'vaka-yorum', ['65'],
  'Bir tacirin muhasebe görevlisi, defterdeki hatalı bir kaydı mürekkeple karalayarak yerine yeni kayıt yazmış ve önceki içerik okunamaz hâle gelmiştir.\n**Buna göre bu işlemle ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Önceki içeriği belirlenemeyecek şekilde çizme ve değiştirme yasaktır.'],
  ['Hatalı kayıtlar bu şekilde düzeltilebilir.', 'Düzeltme için noter onayı yeterlidir.', 'Düzeltme yalnızca dönem sonunda yapılabilir.', 'Yalnızca yevmiye defterinde yasaktır.', 'Düzeltme yalnızca yazılı ortamda yasaktır.'],
  'TTK m. 65/3: bir yazım veya kayıt, önceki içeriği belirlenemeyecek şekilde çizilemez ve değiştirilemez; kayıt sırasında mı sonra mı yapıldığı anlaşılmayan değiştirmeler yasaktır.')

t('orta', 'madde', ['66'],
  '**Faaliyet dönemi veya başka bir kanuni terimle hesap yılı en çok kaç ay olabilir?**',
  ['On iki ay'],
  ['Altı ay', 'Dokuz ay', 'On beş ay', 'On sekiz ay', 'Yirmi dört ay'],
  'TTK m. 66/2: faaliyet dönemi veya başka bir kanuni terimle hesap yılı oniki ayı geçemez.')

t('zor', 'madde', ['66'],
  '**Maddi duran malvarlığı, ham ve yardımcı maddeler ile işletme malzemeleri değişmeyen miktar ve değerle envantere alınabilir. Bu durumda kural olarak ne sıklıkla fiziksel sayım yapılması zorunludur?**',
  ['Üç yılda bir'],
  ['Her yıl', 'İki yılda bir', 'Beş yılda bir', 'On yılda bir', 'Her faaliyet döneminin yarısında'],
  'TTK m. 66/3: bu varlıklar değişmeyen miktar ve değerle envantere alınsa da kural olarak üç yılda bir fiziksel sayım yapılması zorunludur.')

t('orta', 'madde', ['68'],
  '**Türk Ticaret Kanunu’na göre yılsonu finansal tablolarını hangi belgeler oluşturur?**',
  ['Bilanço ile gelir tablosu'],
  ['Bilanço ile nakit akış tablosu', 'Gelir tablosu ile envanter listesi', 'Envanter ile yevmiye defteri', 'Bilanço ile yönetim kurulu raporu', 'Yalnızca bilanço', 'Mizan ile defteri kebir'],
  'TTK m. 68/3: bilanço ile gelir tablosu yılsonu finansal tablolarını oluşturur.')

t('zor', 'madde', ['69'],
  '**Yılsonu finansal tabloların düzenlenmesine ilişkin ilkeler arasında aşağıdakilerden hangileri yer alır?**',
  ['Türkiye Muhasebe Standartlarına uyulması', 'Açık ve anlaşılır olması', 'Düzenli işletme faaliyeti akışının gerektirdiği sürede çıkarılması'],
  ['Noter huzurunda düzenlenmesi', 'Sicil müdürlüğünün onayına sunulması', 'Yönetim kurulunun oybirliği ile onaylanması', 'Her hâlde bağımsız denetimden geçirilmesi', 'Yabancı para birimiyle tutulması'],
  'TTK m. 69/1: yılsonu finansal tablolar TMS’ye uyularak düzenlenmeli, açık ve anlaşılır olmalı ve düzenli işletme faaliyeti akışının gerekli kıldığı süre içinde çıkarılmalıdır.')

t('orta', 'capraz-madde', ['70', '71'],
  '**Türk Ticaret Kanunu’na göre yılsonu finansal tabloları hangi dil ve para birimiyle düzenlenir ve kim tarafından nasıl imzalanır?**',
  ['Türkçe ve Türk Lirası ile; tacir tarafından tarih atılarak imzalanır.'],
  ['Türkçe ve Amerikan doları ile; noter tarafından imzalanır.', 'Türkçe ve Türk Lirası ile; yalnızca denetçi tarafından imzalanır.', 'Tacirin seçtiği dil ve para ile; imzasız saklanır.', 'Türkçe ve Türk Lirası ile; sicil müdürü tarafından imzalanır.', 'İngilizce ve Euro ile; tacir tarafından imzalanır.'],
  'TTK m. 70/1: yılsonu finansal tabloları Türkçe ve Türk Lirası ile düzenlenir (diğer kanunlardaki istisnalar saklı). Madde 71: finansal tablolar tacir tarafından tarih atılarak imzalanır.')

t('zor', 'madde', ['72'],
  '**Finansal tablolarda aşağıdakilerden hangileri birbiriyle mahsup edilemez?**',
  ['Aktif kalemler ile pasif kalemler', 'Giderler ile gelirler', 'Taşınmazlara ilişkin haklar ile bunlarla ilgili yükler'],
  ['Cari yıl kârı ile önceki yıl zararı', 'Alacak senetleri ile ticari borçlar toplamı', 'Kasa hesabı ile banka hesabı', 'Nakit girişleri ile nakit çıkışları', 'Stok artışı ile satış maliyeti'],
  'TTK m. 72/2: aktif kalemler pasif kalemlerle, giderler gelirlerle, taşınmazlara ilişkin haklar bunlarla ilgili yüklerle mahsup edilemez.')

t('orta', 'madde', ['82'],
  '**Ticari defterler, envanterler, finansal tablolar ile alınan ve gönderilen ticari mektuplar gibi belgeler kaç yıl saklanır?**',
  ['On yıl'],
  ['Beş yıl', 'Yedi yıl', 'On beş yıl', 'Yirmi yıl', 'Üç yıl'],
  'TTK m. 82/5: birinci fıkranın (a) ile (d) bentlerinde öngörülen belgeler on yıl saklanır.')

t('zor', 'madde', ['82'],
  '**Ticari defter ve belgeler için saklama süresi hangi andan başlar?**',
  ['İlgili işlemin yapıldığı takvim yılının bitişiyle'],
  ['Defterin açılış onayı tarihinden', 'Kaydın yapıldığı günden', 'Tescil tarihinden', 'Vergi beyannamesinin verildiği tarihten', 'Defterin kapanış onayı tarihinden'],
  'TTK m. 82/6: saklama süresi, ticari defterlere son kaydın yapıldığı, envanterin çıkarıldığı, finansal tabloların hazırlandığı gibi hâllerde ilgili takvim yılının bitişiyle başlar.')

t('orta', 'madde', ['83'],
  '**Ticari uyuşmazlıklarda tarafların ticari defterlerinin ibrazına kimin karar verebileceği ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Mahkeme, resen veya taraflardan birinin istemi üzerine karar verebilir.'],
  ['Yalnızca karşı tarafın rızası ile karar verilebilir.', 'Yalnızca ticaret sicili müdürü karar verebilir.', 'Yabancı tacirlerin defterleri hiçbir hâlde istenemez.', 'Yalnızca iddia eden tarafın defteri istenebilir.', 'Mahkeme ancak noter kararıyla ibraz ettirir.'],
  'TTK m. 83/1: ticari uyuşmazlıklarda mahkeme, yabancı gerçek veya tüzel kişi bile olsalar, tarafların ticari defterlerinin ibrazına resen veya taraflardan birinin istemi üzerine karar verebilir.')

t('akademik', 'capraz-madde', ['84', '85'],
  '**Ticari defterlerin tümüyle incelenmesine ilişkin hüküm bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Özellikle miras, mal ortaklığı ve şirket tasfiyesine ilişkin uyuşmazlıklarda mahkeme defterlerin tümünün incelenmesine karar verebilir.'],
  ['Defterlerin tümü her uyuşmazlıkta incelenir.', 'Defterlerin yalnızca ilgili kısımları incelenir; tümünün incelenmesi yasaktır.', 'Defterlerin tümü yalnızca ceza davalarında incelenir.', 'Defter incelemesi yalnızca vergi mahkemesinde yapılır.', 'Defterler yalnızca bir tarafın katılımıyla incelenir.'],
  'TTK m. 84’e göre defterlerin yalnızca uyuşmazlıkla ilgili kısımları tarafların katılımı ile incelenir. Ancak m. 85 uyarınca malvarlığı hukukuna ilişkin, özellikle miras, mal ortaklığı ve şirket tasfiyesi uyuşmazlıklarında mahkeme defterlerin teslimine ve bütün içeriklerinin incelenmesine karar verebilir.')

t('orta', 'madde', ['86'],
  '**Saklanması zorunlu belgeleri yalnızca görüntü veya başka bir veri taşıyıcısı aracılığıyla ibraz edebilen kişinin yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Giderleri kendisine ait olmak üzere okunabilmesi için yardımcı araçları hazır bulundurmak'],
  ['Belgelerin okunmasını karşı taraftan istemek', 'Giderleri karşı tarafa ait olmak üzere yardımcı araç sağlamak', 'Belgeleri noterce yeniden düzenletmek', 'Yardımcı araçları yalnızca mahkemeden talep etmek', 'Belgeleri yok etmek'],
  'TTK m. 86/1: bu kimse, giderleri kendisine ait olmak üzere belgelerin okunabilmesi için gerekli yardımcı araçları kullanıma hazır bulundurmakla yükümlüdür; gerekirse okunabilen kopyaları sunar.')

t('dip', 'madde', ['87'],
  '**İşletmesini ticaret siciline tescil ettirmekle yükümlü işletme sahipleri bakımından ticari defterlere ilişkin Kısım hükümleri hangi andan itibaren geçerlidir?**',
  ['Ticaret siciline tescil ettirme yükümlülüğünün doğduğu andan'],
  ['İşletme açıldıktan bir yıl sonra', 'İlk bilançonun düzenlendiği andan', 'İlk vergi beyannamesinin verildiği andan', 'Ticaret unvanının ilanından üç ay sonra', 'Defterlerin noter onayından otuz gün sonra'],
  'TTK m. 87: işletmesini ticaret siciline tescil ettirmekle yükümlü işletme sahipleri için bu Kısım hükümleri, tescil ettirme yükümlülüğünün doğduğu andan itibaren geçerlidir.')

# ---------------- Anonim şirket ----------------
t('kolay', 'madde', ['329'],
  '**Türk Ticaret Kanunu’na göre anonim şirketin pay sahipleri kime karşı ve neyle sorumludur?**',
  ['Şirkete karşı, taahhüt ettikleri sermaye payları ile'],
  ['Alacaklılara karşı, tüm kişisel malvarlıklarıyla', 'Şirkete karşı, sınırsız ve müteselsil olarak', 'Yönetim kuruluna karşı, ödenmiş sermayenin iki katıyla', 'Üçüncü kişilere karşı, ortaklık oranlarıyla', 'Yalnızca şirket alacaklılarına karşı, taahhüt ettikleri paylarla'],
  'TTK m. 329/2: pay sahipleri sadece taahhüt etmiş oldukları sermaye payları ile ve şirkete karşı sorumludur.')

t('orta', 'madde', ['335'],
  '**Anonim şirket nasıl kurulur?**',
  ['Kurucuların sermayenin tamamını ödemeyi şartsız taahhüt ettikleri esas sözleşmede kurma iradelerini açıklamalarıyla'],
  ['Genel kurulun ilk toplantısında alacağı kararla', 'Yönetim kurulunun seçilmesiyle', 'Sermayenin yarısının ödenmesiyle', 'Yalnızca ticaret siciline başvuruyla', 'Bakanlık onayıyla'],
  'TTK m. 335/1: şirket, kurucuların sermayenin tamamını ödemeyi şartsız taahhüt ettikleri, imzalarının noterce onaylandığı veya sicil müdürü huzurunda imzaladığı esas sözleşmede anonim şirket kurma iradelerini açıklamalarıyla kurulur.')

t('orta', 'madde', ['336'],
  '**Kuruluş belgelerinin birer nüshası şirket tarafından kaç yıl süreyle saklanır?**',
  ['Beş yıl'],
  ['İki yıl', 'Üç yıl', 'Yedi yıl', 'On yıl', 'On beş yıl'],
  'TTK m. 336/1: kuruluş belgeleri sicil dosyasına konulur ve birer nüshaları şirket tarafından beş yıl süreyle saklanır.')

t('orta', 'madde', ['337'],
  '**Anonim şirkette kurucu kimdir?**',
  ['Pay taahhüt edip esas sözleşmeyi imzalayan gerçek ve tüzel kişiler'],
  ['Yalnızca ilk yönetim kurulu üyeleri', 'Yalnızca sermayenin çoğunluğunu taahhüt edenler', 'Esas sözleşmeyi onaylayan noter', 'Yalnızca gerçek kişiler', 'Şirketi sicile tescil ettiren kişi'],
  'TTK m. 337/1: pay taahhüt edip esas sözleşmeyi imzalayan gerçek ve tüzel kişiler kurucudur. Kurucular işlemi üçüncü kişi hesabına yaparsa bu kişi de kuruluştan doğan sorumluluk bakımından kurucu sayılır.')

t('zor', 'vaka-yorum', ['338'],
  'Bir anonim şirkette payların devri sonucu pay sahibi sayısı bire düşmüştür.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Pay sahibi durumu yedi gün içinde yönetim kuruluna yazılı bildirir; yönetim kurulu bildirimden itibaren yedi gün içinde tescil ve ilan ettirir.'],
  ['Pay sahibi on beş gün içinde bildirir; yönetim kurulu otuz gün içinde tescil ettirir.', 'Pay sahibi yedi gün içinde bildirir; yönetim kurulu on beş gün içinde tescil ettirir.', 'Pay sahibi otuz gün içinde bildirir; yönetim kurulu yedi gün içinde tescil ettirir.', 'Bildirim zorunlu değildir; şirket kendiliğinden sona erer.', 'Pay sahibi yedi gün içinde bildirir; tescil yapılmaz, yalnızca ilan edilir.'],
  'TTK m. 338/2: pay sahibi sayısı bire düşerse durum, işlem tarihinden itibaren yedi gün içinde yönetim kuruluna yazılı bildirilir; yönetim kurulu bildirimi aldığı tarihten itibaren yedi gün içinde şirketin tek pay sahipli olduğunu tescil ve ilan ettirir.')

t('zor', 'madde', ['338'],
  '**Anonim şirketin kendi payını iktisabı ile tek pay sahipliği arasındaki ilişki bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Şirket, tek pay sahibi olacak şekilde kendi payını iktisap edemez.'],
  ['Şirket her hâlde kendi paylarının tamamını iktisap edebilir.', 'Şirket yalnızca genel kurul kararıyla tek pay sahibi olabilir.', 'Tek pay sahipli anonim şirket kurulamaz.', 'Şirket tek pay sahibi olabilir; ancak tescil edemez.', 'İktisap yalnızca yönetim kurulu kararıyla yapılır.'],
  'TTK m. 338/3: şirket, tek pay sahibi olacak şekilde kendi payını iktisap edemez; ettiremez.')

t('orta', 'madde', ['339'],
  '**Anonim şirketin esas sözleşmesinde aşağıdakilerden hangileri yer almak zorundadır?**',
  ['Şirketin ticaret unvanı ve merkezinin bulunacağı yer', 'Şirketin işletme konusu', 'Şirketin sermayesi ile her payın itibarî değeri'],
  ['Pay sahiplerinin medeni halleri', 'Şirketin son üç yıllık bilançosu', 'Bağımsız denetçinin özgeçmişi', 'Kurucuların kimlik fotokopileri', 'İlk yıl için kâr tahmini'],
  'TTK m. 339/2 uyarınca esas sözleşmeye şirketin ticaret unvanı ve merkezi, işletme konusu, sermayesi ile her payın itibarî değeri ve ödeme şekil ve şartları gibi hususlar yazılır.')

t('zor', 'madde', ['340'],
  '**Anonim şirketin esas sözleşmesi, Kanunun anonim şirketlere ilişkin hükümlerinden hangi şartla sapabilir?**',
  ['Kanunda buna açıkça izin verilmişse'],
  ['Genel kurul oybirliği ile karar verirse', 'Yönetim kurulu uygun görürse', 'Sicil müdürü onaylarsa', 'Pay sahiplerinin çoğunluğu kabul ederse', 'Hiçbir şart aranmaksızın serbestçe'],
  'TTK m. 340/1: esas sözleşme, anonim şirketlere ilişkin hükümlerden ancak Kanunda buna açıkça izin verilmişse sapabilir.')

t('orta', 'madde', ['342'],
  '**Aşağıdakilerden hangileri anonim şirkette sermaye olarak konulamaz?**',
  ['Hizmet edimleri', 'Ticari itibar', 'Vadesi gelmemiş alacaklar', 'Kişisel emek'],
  ['Fikrî mülkiyet hakları', 'Üzerinde haciz bulunmayan devredilebilir taşınmazlar', 'Sanal ortamlar', 'Üzerinde tedbir bulunmayan nakden değerlendirilebilen makineler', 'Devredilebilen marka hakları'],
  'TTK m. 342/1: fikrî mülkiyet hakları ve sanal ortamlar dâhil nakden değerlendirilebilen ve devrolunabilen malvarlığı unsurları ayni sermaye olabilir; hizmet edimleri, kişisel emek, ticari itibar ve vadesi gelmemiş alacaklar sermaye olamaz.')

t('orta', 'madde', ['343'],
  '**Anonim şirkette konulan ayni sermayeye değer biçmek üzere bilirkişileri hangi merci atar?**',
  ['Şirket merkezinin bulunacağı yerdeki asliye ticaret mahkemesi'],
  ['Ticaret sicili müdürlüğü', 'Şirketin yönetim kurulu', 'Noter', 'Sulh hukuk mahkemesi', 'İlgili ticaret odası', 'Vergi dairesi'],
  'TTK m. 343/1: ayni sermaye ve devralınacak işletme ve ayınlara, şirket merkezinin bulunacağı yerdeki asliye ticaret mahkemesince atanan bilirkişilerce değer biçilir; mahkemenin onayladığı bilirkişi kararı kesindir.')

t('zor', 'madde', ['344'],
  'Nakden taahhüt edilen payların itibarî değerlerinin en az yüzde - - - - tescilden önce, gerisi şirketin tescilini izleyen - - - - içinde ödenir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yirmibeşi - yirmidört ay'],
  ['ellisi - yirmidört ay', 'yirmibeşi - oniki ay', 'onu - yirmidört ay', 'yirmibeşi - otuz altı ay', 'yüzü - oniki ay', 'ellisi - altı ay'],
  'TTK m. 344/1: nakden taahhüt edilen payların itibarî değerlerinin en az yüzde yirmibeşi tescilden önce, gerisi şirketin tescilini izleyen yirmidört ay içinde ödenir. Çıkarma primlerinin tamamı tescilden önce ödenir.')

t('zor', 'madde', ['345'],
  '**Anonim şirket, esas sözleşmenin noter onayı veya sicil müdürü huzurunda imzalanma tarihinden itibaren ne kadar süre içinde tüzel kişilik kazanamazsa nakdî ödemeler bankaca sahiplerine geri verilir?**',
  ['Üç ay'],
  ['Bir ay', 'Altı ay', 'On iki ay', 'Yirmi dört ay', 'On beş gün'],
  'TTK m. 345/2: şirket, noter onayı veya sicil müdürü huzurunda imza tarihinden itibaren üç ay içinde tüzel kişilik kazanamazsa, bedeller banka tarafından sahiplerine geri verilir.')

t('orta', 'madde', ['347'],
  '**Anonim şirkette payların itibarî değerinden aşağı bedelle çıkarılması ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['İtibarî değerinden aşağı bedelle pay çıkarılamaz.'],
  ['Genel kurul kararıyla çıkarılabilir.', 'Esas sözleşmede hüküm varsa çıkarılabilir.', 'Yalnızca halka açık şirketlerde çıkarılabilir.', 'Mahkeme izniyle çıkarılabilir.', 'Yönetim kurulu kararıyla çıkarılabilir.'],
  'TTK m. 347: itibarî değerinden aşağı bedelle pay çıkarılamaz. Yüksek bedelle çıkarılması için esas sözleşmede hüküm veya genel kurul kararı bulunmalıdır.')

t('akademik', 'madde', ['348'],
  '**Kuruculara kuruluşta harcadıkları emek karşılığı intifa senetleri bağlamında dağıtılabilir kârdan en çok hangi pay ödenebilir?**',
  ['Yedek akçe ile pay sahipleri için yüzde beş kâr payı ayrıldıktan sonra kalanın onda biri'],
  ['Dağıtılabilir kârın tamamının onda biri', 'Yedek akçe ayrıldıktan sonra kalanın beşte biri', 'Pay sahiplerine yüzde on kâr payı ayrıldıktan sonra kalanın onda biri', 'Dağıtılabilir kârın yarısı', 'Sermayenin yüzde beşi'],
  'TTK m. 348/1: dağıtılabilir kârdan 519/1’deki yedek akçe ile pay sahipleri için yüzde beş kâr payı ayrıldıktan sonra kalanın en çok onda biri intifa senetleri bağlamında kuruculara ödenebilir.')

t('orta', 'madde', ['352'],
  '**Pay taahhüdünün şirketin tescilinden önce devri şirkete karşı nasıl sonuç doğurur?**',
  ['Geçersizdir.'],
  ['Geçerlidir.', 'Yönetim kurulu onayıyla geçerli olur.', 'Yalnızca kısmen geçerlidir.', 'Genel kurul onayıyla geçerli olur.', 'Noter onayıyla geçerli olur.'],
  'TTK m. 352: pay taahhüdünün şirketin tescilinden önce devri şirkete karşı geçersizdir.')

t('akademik', 'madde', ['353'],
  '**Anonim şirketin kuruluşunda kanuna aykırı hareket edilmesi hâlinde şirketin feshi davası, tescil ve ilandan itibaren hangi süre içinde açılmalıdır?**',
  ['Üç aylık hak düşürücü süre içinde'],
  ['Bir aylık hak düşürücü süre içinde', 'Altı aylık zamanaşımı süresi içinde', 'Bir yıllık hak düşürücü süre içinde', 'On günlük süre içinde', 'Süre sınırı yoktur'],
  'TTK m. 353/1 ve 353/4: anonim şirketin butlanına veya yokluğuna karar verilemez; kanuna aykırılık hâlinde feshine karar verilebilir ve dava, tescil ve ilandan itibaren üç aylık hak düşürücü süre içinde açılmalıdır.')

t('zor', 'madde', ['359'],
  '**Bir tüzel kişi anonim şirketin yönetim kuruluna üye seçilirse tescil ve ilanda nasıl hareket edilir?**',
  ['Tüzel kişiyle birlikte, adına hareket edecek yalnızca bir gerçek kişi de tescil ve ilan olunur.'],
  ['Tüzel kişinin tüm yöneticileri tescil edilir.', 'Yalnızca tüzel kişi tescil edilir.', 'Tüzel kişi yönetim kuruluna üye seçilemez.', 'Gerçek kişi sayısı sınırlı değildir.', 'Tüzel kişi adına iki gerçek kişi tescil edilir.'],
  'TTK m. 359/2: tüzel kişi yönetim kuruluna üye seçilirse, tüzel kişiyle birlikte tüzel kişi adına, tüzel kişi tarafından belirlenen sadece bir gerçek kişi de tescil ve ilan olunur; yalnız bu kişi toplantılara katılıp oy kullanır.')

t('kolay', 'madde', ['362'],
  '**Anonim şirkette yönetim kurulu üyeleri en çok kaç yıl süreyle görev yapmak üzere seçilir?**',
  ['Üç yıl'],
  ['Bir yıl', 'İki yıl', 'Dört yıl', 'Beş yıl', 'Altı yıl'],
  'TTK m. 362/1: yönetim kurulu üyeleri en çok üç yıl süreyle görev yapmak üzere seçilir; esas sözleşmede aksine hüküm yoksa aynı kişi yeniden seçilebilir.')

t('zor', 'vaka-yorum', ['363'],
  'Bir anonim şirket yönetim kurulu üyesinin iflasına karar verilmiştir.\n**Bu üyenin üyeliği bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Herhangi bir işleme gerek olmaksızın kendiliğinden sona erer.'],
  ['Genel kurul kararıyla sona erer.', 'Yönetim kurulunun kararıyla sona erer.', 'Mahkeme kararıyla sona erer.', 'Üyelik devam eder.', 'Sicil müdürü kararıyla sona erer.'],
  'TTK m. 363/2: yönetim kurulu üyelerinden birinin iflasına karar verilir veya ehliyeti kısıtlanırsa bu kişinin üyeliği, herhangi bir işleme gerek olmaksızın kendiliğinden sona erer.')

t('orta', 'madde', ['364'],
  '**Esas sözleşmeyle atanmış yönetim kurulu üyeleri hangi organın kararıyla her zaman görevden alınabilir?**',
  ['Genel kurul'],
  ['Denetçi', 'Yönetim kurulu başkanı', 'Ticaret sicili müdürü', 'Bakanlık', 'Asliye ticaret mahkemesi'],
  'TTK m. 364/1: yönetim kurulu üyeleri, esas sözleşmeyle atanmış olsalar dahi, genel kurul kararıyla her zaman görevden alınabilirler.')

t('orta', 'madde', ['367'],
  '**Anonim şirkette yönetim devredilmediği takdirde yönetim yetkisi kime aittir?**',
  ['Yönetim kurulunun tüm üyelerine'],
  ['Yalnızca yönetim kurulu başkanına', 'Genel kurula', 'Denetçiye', 'Genel müdüre', 'Yalnızca başkan vekiline'],
  'TTK m. 367/2: yönetim, devredilmediği takdirde yönetim kurulunun tüm üyelerine aittir. Devir, esas sözleşmeye konulacak hüküm ve iç yönerge ile mümkündür.')

t('orta', 'madde', ['370'],
  '**Yönetim kurulu tek kişiden oluşmuyorsa ve esas sözleşmede aksi öngörülmemişse temsil yetkisi nasıl kullanılır?**',
  ['Çift imza ile yönetim kuruluna aittir.'],
  ['Tek imza ile başkana aittir.', 'Yönetim kurulu kararıyla genel kurula aittir.', 'Genel müdüre aittir.', 'Denetçi ile birlikte kullanılır.', 'Pay sahiplerinin çoğunluğuyla kullanılır.'],
  'TTK m. 370/1: esas sözleşmede aksi öngörülmemiş veya yönetim kurulu tek kişiden oluşmuyorsa temsil yetkisi çift imza ile kullanılmak üzere yönetim kuruluna aittir.')

t('akademik', 'vaka-yorum', ['371'],
  'Bir anonim şirketin temsile yetkili yöneticisi, işletme konusu dışında kalan bir işlem yapmıştır. Üçüncü kişi, işlemin işletme konusu dışında olduğunu bilmemektedir ve bilebilecek durumda da değildir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['İşlem şirketi bağlar.'],
  ['İşlem şirketi bağlamaz.', 'İşlem ancak genel kurul onayıyla bağlar.', 'İşlem kendiliğinden geçersizdir.', 'Esas sözleşmenin ilan edilmesi tek başına işlemi geçersiz kılar.', 'İşlem yalnızca yönetim kurulu üyelerini bağlar.'],
  'TTK m. 371/2: temsile yetkili olanların işletme konusu dışında yaptıkları işlemler de şirketi bağlar; meğerki üçüncü kişinin bunu bildiği veya bilebilecek durumda olduğu ispat edilsin. Esas sözleşmenin ilanı bu ispat için tek başına yeterli değildir.')

t('akademik', 'vaka-yorum', ['371'],
  'Bir anonim şirketin temsil yetkisi iç düzenlemeyle sınırlandırılmıştır; bu sınırlama ticaret siciline tescil edilmemiştir.\n**Sınırlama iyiniyetli üçüncü kişilere karşı ne sonuç doğurur?**',
  ['Hüküm ifade etmez.'],
  ['Her hâlde bağlayıcıdır.', 'Üçüncü kişilere karşı yalnızca mahkeme onayıyla bağlayıcıdır.', 'Yalnızca ilan edilmişse bağlayıcıdır.', 'Üçüncü kişilerin kusuruna bakılmaksızın bağlayıcıdır.', 'Yalnızca yazılı yapılmışsa bağlayıcıdır.'],
  'TTK m. 371/3: temsil yetkisinin sınırlandırılması iyiniyetli üçüncü kişilere karşı hüküm ifade etmez; yalnızca merkez veya şubenin işlerine özgülenme veya birlikte kullanma konusundaki tescil ve ilan edilmiş sınırlamalar geçerlidir.')

t('orta', 'madde', ['373'],
  '**Yönetim kurulu, temsile yetkili kişileri ve temsil şeklini gösteren kararını nasıl ticaret siciline verir?**',
  ['Noterce onaylanmış suretini tescil ve ilan edilmek üzere verir.'],
  ['Genel kurul kararıyla birlikte oda onayıyla verir.', 'Yalnızca ilan için verir; tescil edilmez.', 'Mahkeme onayıyla verir.', 'Sözlü bildirimle verir.', 'Vergi dairesi onaylı olarak verir.'],
  'TTK m. 373/1: yönetim kurulu, temsile yetkili kişileri ve bunların temsil şekillerini gösterir kararının noterce onaylanmış suretini, tescil ve ilan edilmek üzere ticaret siciline verir.')

t('zor', 'capraz-madde', ['375', '408'],
  '**Aşağıdakilerden hangileri yönetim kurulunun değil, genel kurulun devredilemez görev ve yetkileri arasındadır?**',
  ['Esas sözleşmenin değiştirilmesi', 'Denetçinin seçimi ve görevden alınması', 'Yıllık kâr üzerinde tasarruf kararı verilmesi'],
  ['Şirketin üst düzeyde yönetimi ve talimatların verilmesi', 'Müdürlerin atanması ve görevden alınması', 'Şirket yönetim teşkilatının belirlenmesi', 'Yönetim kurulu karar defterinin tutulması', 'Borca batıklık durumunda mahkemeye bildirimde bulunulması'],
  'TTK m. 408/2 uyarınca esas sözleşmenin değiştirilmesi, denetçinin seçimi ve görevden alınması ve yıllık kâr üzerinde tasarruf genel kurulun devredilemez yetkilerindendir. Diğer şıklar m. 375’te yönetim kurulunun devredilemez görevleri olarak sayılmıştır.')

t('zor', 'madde', ['376'],
  '**Son yıllık bilançoya göre sermaye ile kanuni yedek akçeler toplamının üçte ikisinin zarar sebebiyle karşılıksız kaldığı anlaşıldığında, derhâl toplantıya çağrılan genel kurul sermayenin üçte biri ile yetinme veya sermayenin tamamlanmasına karar vermezse sonuç aşağıdakilerden hangisi olur?**',
  ['Şirket kendiliğinden sona erer.'],
  ['Yönetim kurulu görevden alınır.', 'Şirket mahkeme kararıyla feshedilir.', 'Sicil müdürü şirketi resen siler.', 'Şirket bir yıl daha faaliyetine devam eder.', 'Denetçi şirketi devralır.'],
  'TTK m. 376/2: son yıllık bilançoya göre sermaye ile kanuni yedek akçeler toplamının üçte ikisinin zarar sebebiyle karşılıksız kaldığı anlaşılırsa, derhâl toplantıya çağrılan genel kurul sermayenin üçte biri ile yetinme veya sermayenin tamamlanmasına karar vermediği takdirde şirket kendiliğinden sona erer.')

t('akademik', 'madde', ['376'],
  '**Sermaye ile kanuni yedek akçeler toplamının yarısının zarar sebebiyle karşılıksız kaldığı anlaşıldığında yönetim kurulunun yükümlülüğü aşağıdakilerden hangisidir?**',
  ['Genel kurulu hemen toplantıya çağırıp iyileştirici önlemleri sunmak'],
  ['Şirketi derhâl tasfiyeye sokmak', 'İflas talep etmek', 'Sermayeyi yönetim kurulu kararıyla azaltmak', 'Ticaret sicili müdürlüğüne yazılı dilekçeyle başvurmak', 'Yalnızca denetçiye bildirimde bulunmak'],
  'TTK m. 376/1: sermaye ile kanuni yedek akçeler toplamının yarısı zarar sebebiyle karşılıksız kalmışsa yönetim kurulu genel kurulu hemen toplantıya çağırır ve uygun gördüğü iyileştirici önlemleri sunar.')

t('akademik', 'madde', ['379'],
  'Anonim şirket, kendi paylarını esas veya çıkarılmış sermayesinin - - - - aşan miktarda ivazlı olarak iktisap edemez; iktisap için genel kurulun yönetim kurulunu yetkilendirmesi gerekir ve bu yetki en çok - - - - için geçerlidir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['onda birini - beş yıl'],
  ['beşte birini - beş yıl', 'onda birini - üç yıl', 'yarısını - beş yıl', 'onda birini - on yıl', 'üçte birini - iki yıl', 'yüzde yirmisini - bir yıl'],
  'TTK m. 379/1-2: şirket kendi paylarını esas veya çıkarılmış sermayenin onda birini aşan miktarda ivazlı iktisap ve rehin alamaz; genel kurulun yönetim kurulunu yetkilendirmesi şarttır ve bu yetki en çok beş yıl için geçerlidir.')

t('dip', 'capraz-madde', ['384', '385'],
  '**Anonim şirketin kendi paylarını iktisabında elden çıkarma süreleri bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kanuna aykırı iktisap edilen paylar en geç altı ay içinde, istisnaen iktisap edilen paylar ise en geç üç yıl içinde elden çıkarılır.'],
  ['Her iki hâlde de payların en geç bir yıl içinde elden çıkarılması gerekir.', 'Kanuna aykırı iktisap edilen paylar üç yıl, istisnaen iktisap edilenler altı ay içinde elden çıkarılır.', 'Kanuna aykırı iktisap edilen paylar iki yıl içinde elden çıkarılır.', 'Her iki hâlde de elden çıkarma süresi on yıldır.', 'Kanuna aykırı iktisap edilen paylar için süre sınırı yoktur.'],
  'TTK m. 385: 379 ila 381’e aykırı iktisap edilen veya rehin alınan paylar en geç altı ay içinde elden çıkarılır. Madde 384: 382 (b)-(d) ve 383’e göre iktisap edilen paylar iktisaptan itibaren en geç üç yıl içinde elden çıkarılır.')

t('zor', 'madde', ['388'],
  '**Anonim şirketin kendi paylarını taahhüt etmesi ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Şirket kendi paylarını taahhüt edemez.'],
  ['Genel kurul kararıyla taahhüt edebilir.', 'Esas sözleşmede izin varsa taahhüt edebilir.', 'Yalnızca yönetim kurulu izniyle taahhüt edebilir.', 'Yalnızca halka açık şirket taahhüt edebilir.', 'Mahkeme izniyle taahhüt edebilir.'],
  'TTK m. 388/1: şirket kendi paylarını taahhüt edemez. Üçüncü kişinin kendi adına fakat şirket hesabına taahhüdü de şirketin taahhüdü sayılır.')

t('zor', 'vaka-yorum', ['390'],
  'Yönetim kurulunda bir öneri oylanmış ve oylar eşit çıkmıştır. Konu gelecek toplantıya bırakılmış, ikinci toplantıda da oylar eşit çıkmıştır.\n**Buna göre öneri ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Öneri reddedilmiş sayılır.'],
  ['Başkanın oyu üstün sayılır.', 'Öneri kabul edilmiş sayılır.', 'Konu genel kurula götürülür.', 'Konu üçüncü kez gelecek toplantıya bırakılır.', 'En yaşlı üyenin oyu belirleyicidir.'],
  'TTK m. 390/3: oylar eşit olduğu takdirde o konu gelecek toplantıya bırakılır; ikinci toplantıda da eşitlik olursa öneri reddedilmiş sayılır.')

t('orta', 'madde', ['390'],
  '**Yönetim kurulu toplantılarında üyelerin birbirlerini temsilen oy vermeleri veya vekil aracılığıyla toplantıya katılmaları ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Üyeler birbirlerini temsilen oy veremez, toplantılara vekil aracılığıyla katılamaz.'],
  ['Vekâletname ile oy kullanılabilir.', 'Başkan vekilin oyu birden fazla sayılır.', 'Yönetim kurulu üyeleri yalnızca yazılı vekâletle katılabilir.', 'Başka üye adına oy kullanmak serbesttir.', 'Esas sözleşme ile vekil üye atanabilir.'],
  'TTK m. 390/2: yönetim kurulu üyeleri birbirlerini temsilen oy veremeyecekleri gibi, toplantılara vekil aracılığıyla da katılamazlar.')

t('zor', 'madde', ['396'],
  'Yönetim kurulu üyesinin rekabet yasağına aykırı hareketi hâlinde şirketin tazminat ve benzeri hakları, diğer üyelerin öğrenmelerinden itibaren - - - - ve her hâlde gerçekleşmesinden itibaren - - - - geçince zamanaşımına uğrar.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['üç ay - bir yıl'],
  ['bir ay - altı ay', 'altı ay - iki yıl', 'üç ay - beş yıl', 'bir yıl - on yıl', 'iki ay - bir yıl', 'üç ay - üç yıl'],
  'TTK m. 396/3: bu haklar, işlemlerin yapıldığını veya üyenin başka bir şirkete girdiğini diğer üyelerin öğrendikleri tarihten itibaren üç ay ve her hâlde gerçekleşmesinden itibaren bir yıl geçince zamanaşımına uğrar.')

t('zor', 'madde', ['395'],
  '**Yönetim kurulu üyesinin, genel kuruldan izin almadan şirketle kendisi veya başkası adına işlem yapması hâlinde aşağıdakilerden hangisi doğrudur?**',
  ['Şirket işlemin batıl olduğunu ileri sürebilir; diğer taraf böyle bir iddiada bulunamaz.'],
  ['İşlem her iki taraf bakımından geçerlidir.', 'Her iki taraf da işlemin batıl olduğunu ileri sürebilir.', 'Yalnızca diğer taraf batıllığı ileri sürebilir.', 'İşlem otomatik olarak iptal edilir.', 'İşlem ancak sicil müdürü kararıyla batıl olur.'],
  'TTK m. 395/1: yönetim kurulu üyesi genel kuruldan izin almadan şirketle kendisi veya başkası adına işlem yapamaz; aksi hâlde şirket işlemin batıl olduğunu ileri sürebilir, diğer taraf böyle bir iddiada bulunamaz.')

# ---------------- Genel kurul ----------------
t('kolay', 'madde', ['409'],
  '**Anonim şirkette olağan genel kurul toplantısı her faaliyet dönemi sonundan itibaren en geç ne kadar süre içinde yapılır?**',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Dört ay', 'Altı ay', 'Dokuz ay'],
  'TTK m. 409/1: olağan toplantı her faaliyet dönemi sonundan itibaren üç ay içinde yapılır.')

t('orta', 'madde', ['411'],
  '**Halka açık olmayan anonim şirkette, yönetim kurulundan genel kurulu toplantıya çağırmasını isteme hakkına sahip pay sahipleri sermayenin en az ne kadarını temsil etmelidir?**',
  ['Onda birini'],
  ['Yirmide birini', 'Beşte birini', 'Dörtte birini', 'Yarısını', 'Üçte birini'],
  'TTK m. 411/1: sermayenin en az onda birini, halka açık şirketlerde yirmide birini oluşturan pay sahipleri yönetim kurulundan genel kurulu toplantıya çağırmasını isteyebilir.')

t('zor', 'madde', ['411'],
  '**Yönetim kurulu pay sahiplerinin çağrı istemini kabul ederse genel kurul en geç kaç gün içinde yapılacak şekilde toplantıya çağrılır?**',
  ['Kırk beş gün'],
  ['On beş gün', 'Otuz gün', 'Altmış gün', 'Doksan gün', 'Yedi gün'],
  'TTK m. 411/4: yönetim kurulu çağrıyı kabul ettiği takdirde genel kurul en geç kırkbeş gün içinde yapılacak şekilde toplantıya çağrılır; aksi hâlde çağrı istem sahiplerince yapılır.')

t('zor', 'madde', ['412'],
  '**Pay sahiplerinin çağrı istemine yönetim kurulunca yedi iş günü içinde olumlu cevap verilmezse hangi merci genel kurulun toplantıya çağrılmasına karar verebilir?**',
  ['Şirket merkezinin bulunduğu yerdeki asliye ticaret mahkemesi'],
  ['Sulh hukuk mahkemesi', 'Ticaret sicili müdürlüğü', 'Noter', 'İlgili ticaret odası', 'Bölge adliye mahkemesi'],
  'TTK m. 412/1: istem reddedilir veya yedi iş günü içinde olumlu cevap verilmezse şirket merkezinin bulunduğu yerdeki asliye ticaret mahkemesi genel kurulun toplantıya çağrılmasına karar verebilir; karar kesindir.')

t('zor', 'vaka-yorum', ['413'],
  'Bir genel kurul toplantısında gündemde yalnızca yılsonu finansal tablolarının müzakeresi maddesi bulunmaktadır. Pay sahipleri yönetim kurulu üyelerinin görevden alınması ve yenilerinin seçimini görüşmek istemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Yönetim kurulu üyelerinin görevden alınması ve seçimi finansal tabloların müzakeresi maddesiyle ilgili sayılır.'],
  ['Gündemde bulunmadığı için görüşülemez.', 'Oybirliği olmadan görüşülemez.', 'Ancak çağrısız genel kurulda görüşülebilir.', 'Yalnızca olağanüstü toplantıda görüşülebilir.', 'Mahkeme izni gerekir.'],
  'TTK m. 413/3: yönetim kurulu üyelerinin görevden alınmaları ve yenilerinin seçimi yılsonu finansal tablolarının müzakeresi maddesiyle ilgili sayılır. Gündemde bulunmayan diğer konular m. 413/2 uyarınca müzakere edilemez.')

t('kolay', 'madde', ['414'],
  '**Genel kurul toplantıya, ilan ve toplantı günleri hariç olmak üzere toplantı tarihinden en az ne kadar önce çağrılır?**',
  ['İki hafta'],
  ['Bir hafta', 'On gün', 'Üç hafta', 'Bir ay', 'Kırk beş gün'],
  'TTK m. 414/1: çağrı, ilan ve toplantı günleri hariç olmak üzere toplantı tarihinden en az iki hafta önce, şirketin internet sitesinde ve Türkiye Ticaret Sicili Gazetesinde yayımlanan ilanla yapılır.')

t('akademik', 'vaka-yorum', ['416:0'],
  'Bir anonim şirketin bütün pay sahipleri çağrı usulüne uymadan bir araya gelerek genel kurul toplantısı yapmak istemekte, aralarından hiçbiri itiraz etmemektedir.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Toplantı nisabı bulunduğu sürece genel kurul olarak toplanıp karar alabilirler.'],
  ['Çağrı yapılmadıkça karar alınamaz.', 'Yalnızca olağanüstü karar alabilirler.', 'Mahkeme izni olmadan toplanamazlar.', 'Alınan kararlar kendiliğinden iptal edilebilir sayılır.', 'Yalnızca yönetim kurulu çağırabilir.'],
  'TTK m. 416/1: bütün payların sahipleri veya temsilcileri, aralarından biri itirazda bulunmadığı takdirde çağrıya ilişkin usule uymaksızın genel kurul olarak toplanabilir ve nisap varolduğu sürece karar alabilir.')

t('orta', 'madde', ['418'],
  '**Anonim şirket genel kurulları, kanunda veya esas sözleşmede daha ağır nisap öngörülmedikçe, sermayenin en az ne kadarını karşılayan payların sahiplerinin varlığıyla toplanır?**',
  ['Dörtte birini'],
  ['Onda birini', 'Üçte birini', 'Yarısını', 'Üçte ikisini', 'Beşte birini'],
  'TTK m. 418/1: genel kurullar, aksine daha ağır nisap öngörülmedikçe sermayenin en az dörtte birini karşılayan payların sahiplerinin varlığıyla toplanır; ilk toplantıda nisap sağlanamazsa ikinci toplantı için nisap aranmaz.')

t('akademik', 'madde', ['421:0'],
  'Esas sözleşmeyi değiştiren kararlar, aksine hüküm yoksa şirket sermayesinin en az - - - - temsil edildiği genel kurulda alınır. İlk toplantıda nisap sağlanamazsa en geç bir ay içinde yapılacak ikinci toplantı için nisap sermayenin en az - - - - toplantıda temsil edilmesidir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['yarısının - üçte birinin'],
  ['dörtte birinin - onda birinin', 'üçte ikisinin - yarısının', 'yarısının - dörtte birinin', 'üçte birinin - onda birinin', 'yarısının - yarısının', 'tamamının - yarısının'],
  'TTK m. 421/1: esas sözleşme değişikliği için ilk toplantıda sermayenin en az yarısı, ikinci toplantıda en az üçte biri temsil edilmelidir.')

t('akademik', 'madde', ['421:0'],
  '**Aşağıdaki esas sözleşme değişikliği kararlarından hangileri sermayenin tümünü oluşturan payların sahiplerinin veya temsilcilerinin oybirliğiyle alınır?**',
  ['Bilanço zararlarının kapatılması için yükümlülük ve ikincil yükümlülük koyan kararlar', 'Şirket merkezinin yurt dışına taşınmasına ilişkin kararlar'],
  ['Sermayenin artırılmasına ilişkin kararlar', 'Birleşmeye ilişkin kararlar', 'Bölünmeye ilişkin kararlar', 'Tür değiştirmeye ilişkin kararlar', 'Kayıtlı sermaye tavanının yükseltilmesine ilişkin kararlar'],
  'TTK m. 421/2: bilanço zararlarının kapatılması için yükümlülük ve ikincil yükümlülük koyan kararlar ile merkezin yurt dışına taşınmasına ilişkin kararlar oybirliğiyle alınır. Sermaye artırımı, birleşme, bölünme ve tür değiştirme kararları ise ağırlaştırılmış toplantı nisabına bağlıdır.')

t('orta', 'madde', ['423'],
  '**Genel kurul kararlarının toplantıda hazır bulunmayan veya olumsuz oy veren pay sahipleri bakımından etkisi nedir?**',
  ['Onlar hakkında da geçerlidir.'],
  ['Onlar hakkında geçerli değildir.', 'Yalnızca yazılı itiraz ettilerse geçersizdir.', 'Ancak onayları alınırsa geçerlidir.', 'Yalnızca olumsuz oy verenleri bağlamaz.', 'Mahkeme onayıyla geçerli olur.'],
  'TTK m. 423/1: genel kurul tarafından verilen kararlar toplantıda hazır bulunmayan veya olumsuz oy veren pay sahipleri hakkında da geçerlidir.')

t('akademik', 'madde', ['424'],
  '**Bilançonun onaylanmasına ilişkin genel kurul kararı, aksine açıklık yoksa hangi sonucu doğurur?**',
  ['Yönetim kurulu üyelerinin, yöneticilerin ve denetçilerin ibrası'],
  ['Yalnızca denetçinin ibrası', 'Pay sahiplerinin kâr payı haklarının düşmesi', 'Yönetim kurulunun görevden alınması', 'Şirketin feshi', 'Sermayenin yarı oranında artırılması'],
  'TTK m. 424/1: bilançonun onaylanmasına ilişkin genel kurul kararı, aksine açıklık bulunmadığı takdirde yönetim kurulu üyelerinin, yöneticilerin ve denetçilerin ibrası sonucunu doğurur; bilinçli hareket edilmişse onama ibra etkisini doğurmaz.')

t('zor', 'madde', ['425'],
  '**Pay sahibinin genel kurulda temsilcisi olması bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Temsilcinin pay sahibi olmasını öngören esas sözleşme hükmü geçersizdir.'],
  ['Temsilcinin pay sahibi olması zorunludur.', 'Temsilci yalnızca yönetim kurulu üyesi olabilir.', 'Temsilci yalnızca avukat olabilir.', 'Temsilci olarak yalnızca eş atanabilir.', 'Pay sahibi genel kurula kendisi katılamaz.'],
  'TTK m. 425/1: pay sahibi, genel kurula kendisi katılabileceği gibi pay sahibi olan veya olmayan bir kişiyi temsilci olarak yollayabilir; temsilcinin pay sahibi olmasını öngören esas sözleşme hükmü geçersizdir.')

t('zor', 'madde', ['436'],
  '**Yönetim kurulu üyeleri ile yönetimde görevli imza yetkisini haiz kişiler hangi genel kurul kararlarında kendilerine ait paylardan doğan oy haklarını kullanamaz?**',
  ['Yönetim kurulu üyelerinin ibra edilmelerine ilişkin kararlarda'],
  ['Finansal tabloların onaylanmasına ilişkin kararlarda', 'Esas sözleşme değişikliği kararlarında', 'Denetçi seçimine ilişkin kararlarda', 'Kâr dağıtımına ilişkin kararlarda', 'Sermaye artırımına ilişkin kararlarda'],
  'TTK m. 436/2: yönetim kurulu üyeleri ile yönetimde görevli imza yetkisini haiz kişiler, yönetim kurulu üyelerinin ibra edilmelerine ilişkin kararlarda kendilerine ait paylardan doğan oy haklarını kullanamaz.')

t('zor', 'madde', ['437'],
  '**Finansal tablolar, yönetim kurulunun yıllık faaliyet raporu ve denetleme raporları genel kurul toplantısından en az ne kadar önce pay sahiplerinin incelemesine hazır bulundurulur?**',
  ['On beş gün'],
  ['Üç gün', 'Yedi gün', 'Otuz gün', 'Kırk beş gün', 'İki hafta'],
  'TTK m. 437/1: bu belgeler genel kurul toplantısından en az onbeş gün önce şirketin merkez ve şubelerinde pay sahiplerinin incelemesine hazır bulundurulur.')

t('akademik', 'madde', ['439:0'],
  '**Genel kurulun özel denetim istemini reddetmesi hâlinde, yeterli oranda pay sahibi ne kadar süre içinde asliye ticaret mahkemesinden özel denetçi atanmasını isteyebilir?**',
  ['Üç ay'],
  ['Otuz gün', 'İki ay', 'Altı ay', 'Bir yıl', 'On beş gün'],
  'TTK m. 439/1: genel kurulun özel denetim istemini reddetmesi hâlinde sermayenin en az onda birini (halka açıklarda yirmide birini) oluşturan pay sahipleri üç ay içinde asliye ticaret mahkemesinden özel denetçi atanmasını isteyebilir.')

t('orta', 'madde', ['445'],
  '**Kanun veya esas sözleşme hükümlerine ve özellikle dürüstlük kuralına aykırı genel kurul kararları aleyhine iptal davası, karar tarihinden itibaren ne kadar süre içinde açılır?**',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Altı ay', 'Bir yıl', 'On gün'],
  'TTK m. 445/1: iptal davası, karar tarihinden itibaren üç ay içinde şirket merkezinin bulunduğu yerdeki asliye ticaret mahkemesinde açılır.')

t('zor', 'madde', ['447'],
  '**Aşağıdakilerden hangileri genel kurul kararlarının butlanını gerektirir?**',
  ['Pay sahibinin genel kurula katılma ve vazgeçilemez haklarını sınırlandıran kararlar', 'Anonim şirketin temel yapısını bozan kararlar', 'Sermayenin korunması hükümlerine aykırı kararlar'],
  ['Toplantı yeri esas sözleşmedeki yerden farklı bir şehir olan kararlar', 'Gündem ilanında yazım hatası bulunan kararlar', 'Oyların salt çoğunlukla alındığı kararlar', 'Toplantı başkanının pay sahibi olmadığı kararlar', 'Kâr payı oranının önceki yıldan düşük belirlendiği kararlar'],
  'TTK m. 447/1: pay sahibinin genel kurula katılma, asgari oy, dava ve vazgeçilemez haklarını sınırlandıran, bilgi alma ve denetleme haklarını ölçü dışında kısıtlayan, anonim şirketin temel yapısını bozan veya sermayenin korunması hükümlerine aykırı kararlar batıldır.')

t('dip', 'madde', ['448'],
  '**İptal davasında üç aylık hak düşürücü sürenin sona ermesinden önce duruşma ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Duruşmaya başlanamaz.'],
  ['Duruşmaya derhâl başlanır.', 'Yalnızca ön inceleme yapılabilir.', 'Duruşma ancak şirket onayıyla yapılabilir.', 'Birden fazla dava açıldıysa ayrı ayrı görülür.', 'Duruşma yalnızca yazılı yapılabilir.'],
  'TTK m. 448/2: iptal davasında üç aylık hak düşürücü sürenin sona ermesinden önce duruşmaya başlanamaz; birden fazla iptal davası açıldığı takdirde davalar birleştirilerek görülür.')

t('akademik', 'madde', ['456:0,1,2'],
  '**Anonim şirkette sermaye artırımı, genel kurul veya yönetim kurulu kararı tarihinden itibaren ne kadar süre içinde tescil edilemezse karar geçersiz hâle gelir?**',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Altı ay', 'Bir yıl', 'On beş gün'],
  'TTK m. 456/3: artırım, genel kurul veya yönetim kurulu kararı tarihinden itibaren üç ay içinde tescil edilemezse karar ve alınmışsa izin geçersiz hâle gelir.')

t('zor', 'madde', ['460:0'],
  '**Halka açık olmayan anonim şirkette kayıtlı sermaye sisteminde yönetim kuruluna sermayeyi artırma yetkisi en çok kaç yıl için tanınabilir?**',
  ['Beş yıl'],
  ['Bir yıl', 'İki yıl', 'Üç yıl', 'On yıl', 'Süresiz'],
  'TTK m. 460/1: kayıtlı sermaye tavanına kadar sermayeyi artırma yetkisi yönetim kuruluna en çok beş yıl için tanınabilir.')

t('akademik', 'madde', ['461'],
  '**Genel kurul kararıyla pay sahibinin rüçhan hakkı, haklı sebepler bulunduğunda en az esas sermayenin yüzde kaçının olumlu oyu ile sınırlandırılabilir veya kaldırılabilir?**',
  ['Yüzde altmış'],
  ['Yüzde elli', 'Yüzde yirmi beş', 'Yüzde yetmiş beş', 'Yüzde doksan', 'Yüzde otuz üç'],
  'TTK m. 461/2: rüçhan hakkı ancak haklı sebepler bulunduğu takdirde ve en az esas sermayenin yüzde altmışının olumlu oyu ile sınırlandırılabilir veya kaldırılabilir.')

t('dip', 'madde', ['464'],
  '**Şarta bağlı sermaye artırımında artırılan sermayenin toplam itibarî değeri en çok ne kadar olabilir?**',
  ['Sermayenin yarısı'],
  ['Sermayenin onda biri', 'Sermayenin dörtte biri', 'Sermayenin üçte ikisi', 'Sermayenin tamamı', 'Sermayenin iki katı'],
  'TTK m. 464/1: şartlı olarak artırılan sermayenin toplam itibarî değeri sermayenin yarısını aşamaz.')

# ---------------- Limited şirket ----------------
t('kolay', 'madde', ['574'],
  '**Limited şirkette ortakların sayısı en çok kaç olabilir?**',
  ['Elli'],
  ['Yirmi beş', 'Otuz', 'Yetmiş beş', 'Yüz', 'Beş yüz'],
  'TTK m. 574/1: limited şirkette ortakların sayısı elliyi aşamaz.')

t('zor', 'vaka-yorum', ['574'],
  'Bir limited şirkette ortak sayısı, payların devri sonucu bire düşmüştür.\n**Buna göre aşağıdakilerden hangisi doğrudur?**',
  ['Durum yedi gün içinde müdürlere yazıyla bildirilir; müdürler bildirimden itibaren yedinci günün sonuna kadar tek ortaklı olduğunu tescil ve ilan ettirir.'],
  ['Durum otuz gün içinde müdürlere bildirilir; müdürler on beş gün içinde tescil ettirir.', 'Durum yedi gün içinde bildirilir; müdürler otuz gün içinde tescil ettirir.', 'Şirket kendiliğinden sona erer.', 'Tescil yalnızca asliye ticaret mahkemesi kararıyla yapılır.', 'Durum on beş gün içinde bildirilir; tescil yapılmaz.'],
  'TTK m. 574/2: ortak sayısı bire düşerse durum, işlem tarihinden itibaren yedi gün içinde müdürlere yazıyla bildirilir; müdürler bildirimin alınması tarihinden başlayarak yedinci günün sonuna kadar şirketin tek ortaklı olduğunu tescil ve ilan ettirirler.')

t('orta', 'madde', ['575'],
  '**Limited şirket sözleşmesi hangi şekilde yapılır?**',
  ['Yazılı yapılır; kurucular tarafından ticaret sicili müdürlüğünde yetkilendirilmiş personelin huzurunda imzalanır.'],
  ['Sözlü yapılabilir; tescil ile geçerli olur.', 'Noter huzurunda imzalanması şarttır.', 'Yalnızca ortakların imzasıyla geçerli olur.', 'Asliye ticaret mahkemesi huzurunda imzalanır.', 'Oda yönetim kurulunun onayıyla yapılır.'],
  'TTK m. 575/1: limited şirket sözleşmesinin yazılı şekilde yapılması ve kurucular tarafından ticaret sicili müdürlüğünde yetkilendirilmiş personelin huzurunda imzalanması şarttır.')

t('orta', 'madde', ['576'],
  '**Limited şirket sözleşmesinde açıkça yer alması gereken kayıtlar aşağıdakilerden hangileridir?**',
  ['Şirketin ticaret unvanı ve merkezi', 'Şirketin işletme konusu', 'Müdürlerin adları, soyadları, unvanları ve vatandaşlıkları'],
  ['Ortakların medeni halleri', 'Şirketin ilk yıl bütçesi', 'Ortakların eğitim durumları', 'Denetçinin adres bilgileri', 'Şirket müdürünün maaşı'],
  'TTK m. 576/1: şirket sözleşmesinde ticaret unvanı ve merkez, işletme konusu, esas sermayenin itibarî tutarı ve payları, müdürlerin adları, soyadları, unvanları ve vatandaşlıkları ile ilanların şekli açıkça yer almalıdır.')

t('zor', 'capraz-madde', ['585'],
  '**Limited şirkette nakden taahhüt edilen payların itibarî değerlerinin en az yüzde yirmibeşinin tescilden önce ödenmesi şartı bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Bu şart limited şirketler bakımından uygulanmaz.'],
  ['Aynen uygulanır.', 'Yüzde ellisi için uygulanır.', 'Yalnızca halka açık limited şirketlerde uygulanır.', 'Tescilden sonra bir yıl içinde uygulanır.', 'Yalnızca tek ortaklı şirketlerde uygulanmaz.'],
  'TTK m. 585/1: anonim şirketlere ilişkin ödeme hükümleri kıyasen uygulanır; ancak nakden taahhüt edilen payların itibarî değerlerinin en az yüzde yirmibeşinin tescilden önce ödenmesi şartı limited şirketler bakımından uygulanmaz.')

t('orta', 'madde', ['587'],
  '**Limited şirket sözleşmesi, kurucuların imzalarının ticaret sicili müdürlüğünde yetkilendirilmiş personelin huzurunda imzalandığı tarihi izleyen en geç kaç gün içinde tescil ve ilan olunur?**',
  ['Otuz gün'],
  ['Yedi gün', 'On beş gün', 'Kırk beş gün', 'Altmış gün', 'Doksan gün'],
  'TTK m. 587/1: şirket sözleşmesinin tamamı, kurucuların imzalarının ticaret sicili müdürlüğünde yetkilendirilmiş personelin huzurunda imzalandığı tarihi izleyen otuz gün içinde tescil ve Türkiye Ticaret Sicili Gazetesinde ilan olunur.')

t('orta', 'madde', ['589'],
  '**Limited şirkette şirket sözleşmesinde aksi öngörülmedikçe sözleşme, esas sermayenin ne kadarını temsil eden ortakların kararıyla değiştirilebilir?**',
  ['Üçte ikisini'],
  ['Yarısını', 'Dörtte birini', 'Onda birini', 'Tamamını', 'Üçte birini'],
  'TTK m. 589/1: aksi şirket sözleşmesinde öngörülmediği takdirde şirket sözleşmesi, esas sermayenin üçte ikisini temsil eden ortakların kararıyla değiştirilebilir.')

t('zor', 'madde', ['593'],
  '**Limited şirkette esas sermaye pay senetleri hangi şekilde düzenlenir?**',
  ['İspat aracı şeklinde veya nama yazılı olarak'],
  ['Hamiline yazılı olarak', 'Yalnızca emre yazılı olarak', 'Yalnızca hamiline yazılı veya emre yazılı olarak', 'Yalnızca noter onaylı olarak', 'Pay senedi düzenlenemez'],
  'TTK m. 593/2: esas sermaye pay senetleri ispat aracı şeklinde veya nama yazılı olarak düzenlenir.')

t('zor', 'madde', ['595'],
  '**Limited şirkette esas sermaye payının devri ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Devir yazılı yapılır, imzalar noterce onanır; aksi öngörülmemişse genel kurul onayı şarttır.'],
  ['Devir sözlü yapılabilir; genel kurul onayı gerekmez.', 'Devir yalnızca ticaret sicili müdürü huzurunda yapılır.', 'Devir yönetim kurulu onayıyla geçerli olur.', 'Devir için asliye ticaret mahkemesi kararı şarttır.', 'Devir yalnızca ortaklar arasında yapılabilir.'],
  'TTK m. 595/1-2: esas sermaye payının devri ve devir borcunu doğuran işlemler yazılı şekilde yapılır ve tarafların imzaları noterce onanır; şirket sözleşmesinde aksi öngörülmemişse devir için ortaklar genel kurulunun onayı şarttır.')

t('akademik', 'madde', ['596'],
  '**Esas sermaye payının miras yoluyla geçmesi hâlinde şirket, iktisabın öğrenilmesinden itibaren ne kadar süre içinde payın geçtiği kişiyi onaylamayı reddedebilir?**',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Altı ay', 'Bir yıl', 'On beş gün'],
  'TTK m. 596/2: şirket, iktisabın öğrenilmesinden itibaren üç ay içinde esas sermaye payının geçtiği kişiyi onaylamayı reddedebilir; bunun için payları gerçek değeri üzerinden devralmayı önermesi şarttır.')

t('orta', 'madde', ['601'],
  '**Limited şirkette esas sermayenin azaltılması hâli hariç, ortaklara esas sermaye payı bedelinin geri verilmesi ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Geri verilemez ve ortaklar bu borçtan ibra da olunamaz.'],
  ['Yönetim kurulu kararıyla geri verilebilir.', 'Genel kurulun salt çoğunluğuyla geri verilebilir.', 'Yalnızca iflas hâlinde geri verilir.', 'Yalnızca borçtan ibra edilebilir.', 'Müdürlerin kararıyla geri verilebilir.'],
  'TTK m. 601: esas sermayenin azaltılması hâli hariç, ortaklara esas sermaye payı bedeli geri verilemeyeceği gibi ortaklar bu borçtan ibra da olunamazlar.')

t('zor', 'madde', ['604'],
  '**Limited şirkette ortağın şirketten ayrılmasının tescil edildiği tarihten itibaren şirket ne kadar süre içinde iflas ederse eski ortaktan da ek ödeme yükümlülüğünü yerine getirmesi istenir?**',
  ['İki yıl'],
  ['Altı ay', 'Bir yıl', 'Üç yıl', 'Beş yıl', 'On yıl'],
  'TTK m. 604/1: şirket, ortağın şirketten ayrılmasının tescil edildiği tarihten itibaren iki yıl içinde iflas etmişse eski ortaktan da ek ödeme yükümlülüğünün yerine getirilmesi istenir.')

t('orta', 'madde', ['609'],
  '**Limited şirkette esas sermayeye ve ek ödemelere faiz verilmesi ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Faiz verilemez.'],
  ['Genel kurul kararıyla verilebilir.', 'Yalnızca ek ödemelere verilebilir.', 'Yalnızca esas sermayeye verilebilir.', 'Müdürler kurulu kararıyla verilebilir.', 'Yalnızca halka açık olmayan şirkette verilebilir.'],
  'TTK m. 609/1: esas sermayeye ve ek ödemelere faiz verilemez; ancak şirket sözleşmesiyle hazırlık dönemi faizi ödenmesi öngörülebilir.')

t('akademik', 'madde', ['611'],
  '**Haksız yere kâr almış ortak ve müdürün haksız alınan kârı geri verme borcuna ilişkin şirketin geri alma hakkı, paranın alındığı tarihten itibaren kaç yıl sonra zamanaşımına uğrar; iyiniyetin varlığında ise kaç yıl sonra?**',
  ['Beş yıl - iki yıl'],
  ['İki yıl - bir yıl', 'On yıl - beş yıl', 'Üç yıl - bir yıl', 'Beş yıl - üç yıl', 'On yıl - iki yıl', 'Bir yıl - altı ay'],
  'TTK m. 611/3: şirketin haksız alınan kârı geri alma hakkı, paranın alındığı tarihten itibaren beş yıl, iyiniyetin varlığında iki yıl sonra zamanaşımına uğrar.')

t('akademik', 'madde', ['612'],
  'Limited şirket kendi esas sermaye paylarını, itibarî değerlerinin toplamı esas sermayenin yüzde - - - - aşmamak şartıyla iktisap edebilir; şirketten çıkma veya çıkarma dolayısıyla iktisapta bu sınır yüzde - - - - olarak uygulanır.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['onu - yirmi'],
  ['yirmiyi - otuz', 'onu - elli', 'beşi - on', 'yirmi beşi - elli', 'onu - on beş', 'otuzu - yetmiş'],
  'TTK m. 612/1-2: limited şirket kendi esas sermaye paylarını itibarî değerlerinin toplamı esas sermayenin yüzde onunu aşmamak şartıyla iktisap edebilir; şirketten çıkma veya çıkarma dolayısıyla iktisapta üst sınır yüzde yirmidir.')

t('zor', 'madde', ['613'],
  '**Limited şirkette ortakların şirket sırlarını koruma yükümlülüğü ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Bu yükümlülük şirket sözleşmesi veya genel kurul kararıyla kaldırılamaz.'],
  ['Şirket sözleşmesiyle kaldırılabilir.', 'Genel kurul kararıyla kaldırılabilir.', 'Yalnızca müdürler için geçerlidir.', 'Yalnızca ortaklığın sona ermesinden sonra doğar.', 'Ortaklara karşı yazılı onayla kaldırılabilir.'],
  'TTK m. 613/1: ortaklar şirket sırlarını korumakla yükümlüdür; bu yükümlülük şirket sözleşmesi veya genel kurul kararıyla kaldırılamaz.')

t('orta', 'madde', ['617:0'],
  '**Limited şirkette olağan genel kurul toplantısı her yıl hesap döneminin sona ermesinden itibaren en geç ne kadar süre içinde yapılır?**',
  ['Üç ay'],
  ['Bir ay', 'İki ay', 'Dört ay', 'Altı ay', 'On iki ay'],
  'TTK m. 617/1: olağan genel kurul toplantısı, her yıl hesap döneminin sona ermesinden itibaren üç ay içinde yapılır.')

t('zor', 'madde', ['617:1,2'],
  '**Limited şirkette genel kurul toplantı gününden en az ne kadar önce toplantıya çağrılır; şirket sözleşmesi bu süreyi en fazla kaç güne kadar kısaltabilir?**',
  ['On beş gün - on gün'],
  ['Bir hafta - üç gün', 'On beş gün - beş gün', 'Otuz gün - on beş gün', 'İki hafta - yedi gün', 'Kırk beş gün - otuz gün', 'On gün - beş gün'],
  'TTK m. 617/2: genel kurul toplantı gününden en az onbeş gün önce toplantıya çağrılır; şirket sözleşmesi bu süreyi uzatabilir veya on güne kadar kısaltabilir.')

t('orta', 'madde', ['619'],
  '**Limited şirkette şirket yönetimine katılmış bulunanlar hangi genel kurul kararlarında oy kullanamaz?**',
  ['Müdürlerin ibralarına ilişkin kararlarda'],
  ['Esas sermaye artırımına ilişkin kararlarda', 'Şirket merkezinin değiştirilmesine ilişkin kararlarda', 'Kâr payı dağıtımına ilişkin kararlarda', 'Denetçi seçimine ilişkin kararlarda', 'Şirket sözleşmesinin değiştirilmesine ilişkin kararlarda'],
  'TTK m. 619/1: herhangi bir şekilde şirket yönetimine katılmış bulunanlar, müdürlerin ibralarına ilişkin kararlarda oy kullanamazlar.')

t('zor', 'madde', ['620'],
  '**Kanun veya şirket sözleşmesinde aksi öngörülmedikçe limited şirkette genel kurul kararları hangi çoğunlukla alınır?**',
  ['Toplantıda temsil edilen oyların salt çoğunluğu ile'],
  ['Esas sermayenin üçte ikisinin oyuyla', 'Oybirliği ile', 'Toplantıda temsil edilen oyların üçte ikisi ile', 'Esas sermayenin tamamının salt çoğunluğuyla', 'Ortak sayısının üçte birinin oyuyla'],
  'TTK m. 620/1: kanun veya şirket sözleşmesinde aksi öngörülmediği takdirde, seçim kararları dâhil tüm genel kurul kararları toplantıda temsil edilen oyların salt çoğunluğu ile alınır.')

t('akademik', 'madde', ['621:0'],
  '**Limited şirkette şirket işletme konusunun değiştirilmesi kararı hangi çoğunlukla alınabilir?**',
  ['Temsil edilen oyların en az üçte ikisi ve oy hakkı bulunan esas sermayenin tamamının salt çoğunluğunun bir arada bulunmasıyla'],
  ['Yalnızca toplantıda temsil edilen oyların salt çoğunluğuyla', 'Oybirliği ile', 'Esas sermayenin onda birinin oyuyla', 'Temsil edilen oyların yarısıyla', 'Yönetim kurulunun çoğunluğuyla'],
  'TTK m. 621/1: işletme konusunun değiştirilmesi gibi önemli kararlar, temsil edilen oyların en az üçte ikisinin ve oy hakkı bulunan esas sermayenin tamamının salt çoğunluğunun bir arada bulunması hâlinde alınabilir.')

t('zor', 'madde', ['623'],
  '**Limited şirketin yönetimi ve temsili ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['En azından bir ortağın şirketi yönetim hakkının ve temsil yetkisinin bulunması gerekir.'],
  ['Yönetim yalnızca üçüncü kişilere verilebilir.', 'Hiçbir ortağın yönetim hakkı bulunması gerekmez.', 'Yönetim yalnızca tüm ortaklara verilebilir.', 'Yönetim ve temsil yetkisi yalnızca genel kurula aittir.', 'Müdürlerin tamamının ortak olması zorunludur ve yönetim kurulu kurulamaz.'],
  'TTK m. 623/1: şirketin yönetimi ve temsili şirket sözleşmesi ile düzenlenir; bir veya birden fazla ortağa, tüm ortaklara veya üçüncü kişilere verilebilir, ancak en azından bir ortağın şirketi yönetim hakkı ve temsil yetkisi bulunmalıdır.')

t('zor', 'madde', ['624'],
  '**Limited şirkette birden fazla müdür bulunması ve müdürlerin kararlarında oyların eşit çıkması hâlinde aşağıdakilerden hangisi doğrudur?**',
  ['Başkanın oyu üstün sayılır.'],
  ['Konu genel kurula sunulur.', 'Karar reddedilmiş sayılır.', 'Konu bir sonraki toplantıya bırakılır.', 'En yaşlı müdürün oyu üstün sayılır.', 'Konu mahkemeye götürülür.'],
  'TTK m. 624/3: birden fazla müdürün varlığı hâlinde bunlar çoğunlukla karar alırlar; eşitlik hâlinde başkanın oyu üstün sayılır.')

t('zor', 'madde', ['626'],
  '**Limited şirketin müdürleri, şirket sözleşmesinde aksi öngörülmemiş veya diğer tüm ortaklar yazılı olarak izin vermemişse hangi faaliyette bulunamaz?**',
  ['Şirketle rekabet oluşturan bir faaliyette'],
  ['Şirket adına sözleşme imzalama', 'Genel kurula çağrı yapma', 'Yıllık finansal tabloyu hazırlama', 'Ticari vekil atanmasını önerme', 'Şirketin defterlerini tutma'],
  'TTK m. 626/2: şirket sözleşmesinde aksi öngörülmemiş veya diğer tüm ortaklar yazılı olarak izin vermemişse müdürler şirketle rekabet oluşturan bir faaliyette bulunamazlar.')

t('orta', 'madde', ['630'],
  '**Limited şirkette müdür veya müdürleri görevden alabilecek ve yönetim hakkını ve temsil yetkisini sınırlayabilecek organ aşağıdakilerden hangisidir?**',
  ['Genel kurul'],
  ['Denetçi', 'Ticaret sicili müdürü', 'Müdürler kurulu', 'Asliye ticaret mahkemesi', 'Ticaret odası yönetim kurulu'],
  'TTK m. 630/1: genel kurul, müdürü veya müdürleri görevden alabilir, yönetim hakkını ve temsil yetkisini sınırlayabilir.')

t('akademik', 'madde', ['639'],
  '**Ortaklardan biri çıkma istediği veya çıkma davası açtığı takdirde diğer ortaklar, haberin kendilerine ulaştığı tarihten itibaren ne kadar süre içinde çıkmaya katılabilir?**',
  ['Bir ay'],
  ['Yedi gün', 'On beş gün', 'Üç ay', 'Altı ay', 'Bir yıl'],
  'TTK m. 639/2: diğer ortaklardan her biri, haberin kendisine ulaştığı tarihten itibaren bir ay içinde çıkmaya katılacağını bildirebilir veya açacağı bir dava ile çıkma davasına katılabilir.')

# ---------------- Kambiyo senetleri: poliçe ----------------
t('orta', 'madde', ['671'],
  '**Türk Ticaret Kanunu’na göre bir poliçede aşağıdakilerden hangileri bulunmalıdır?**',
  ['Ödeyecek olan kişinin, muhatabın adı', 'Vade', 'Düzenleyenin imzası'],
  ['Banka tarafından verilen seri numarası', 'Karekod', 'Kayıtsız ve şartsız belirli bir bedeli ödemek vaadi', 'Düzenleyenin T.C. kimlik fotokopisi', 'Noter onay şerhi'],
  'TTK m. 671/1 uyarınca poliçe; “poliçe” kelimesini, kayıtsız ve şartsız havaleyi, muhatabın adını, vadeyi, ödeme yerini, lehtarı, düzenlenme tarih ve yerini ve düzenleyenin imzasını içerir. Seri numarası ve karekod çek, ödeme vaadi bono unsurudur.')

t('orta', 'madde', ['672'],
  '**Vadesi gösterilmeyen poliçe ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Görüldüğünde ödenmesi şart edilmiş sayılır.'],
  ['Geçersizdir.', 'Düzenlenme tarihinden bir yıl sonra ödenir.', 'Düzenlenme tarihinden otuz gün sonra ödenir.', 'Bono sayılır.', 'Mahkeme kararıyla vade belirlenir.'],
  'TTK m. 672/2: vadesi gösterilmeyen poliçenin görüldüğünde ödenmesi şart edilmiş sayılır.')

t('zor', 'madde', ['675'],
  '**Poliçeye faiz şartı konulması ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Yalnız görüldüğünde veya görüldükten belirli bir süre sonra ödenecek poliçelere konulabilir; oran gösterilmemişse yazılmamış sayılır.'],
  ['Her tür poliçeye konulabilir.', 'Yalnızca belirli günde ödenecek poliçelere konulabilir.', 'Oran gösterilmese de yasal faiz uygulanır.', 'Faiz şartı poliçeye hiçbir hâlde konulamaz.', 'Faiz şartını yalnızca ciranta koyabilir.'],
  'TTK m. 675: görüldüğünde veya görüldükten belirli bir süre sonra ödenmesi şart kılınan poliçeye düzenleyen tarafından faiz şartı konulabilir; diğer poliçelerde faiz şartı yazılmamış sayılır. Faiz oranı gösterilmemişse faiz şartı yazılmamış sayılır.')

t('orta', 'vaka-yorum', ['676'],
  'Bir poliçede bedel hem yazıyla hem rakamla gösterilmiş, ancak iki bedel arasında fark bulunmaktadır.\n**Buna göre hangi bedel geçerlidir?**',
  ['Yazı ile gösterilen bedel'],
  ['Rakamla gösterilen bedel', 'En az olan bedel', 'En çok olan bedel', 'İki bedelin ortalaması', 'Poliçe geçersizdir'],
  'TTK m. 676/1: poliçe bedeli hem yazı hem rakamla gösterilip aralarında fark bulunursa yazı ile gösterilen bedel üstün tutulur. Yalnız yazıyla veya yalnız rakamla birden çok gösterilip fark varsa en az olan bedel geçerlidir.')

t('zor', 'vaka-yorum', ['676'],
  'Bir poliçede bedel yalnızca rakamla, ancak birden çok kez ve farklı tutarlarda yazılmıştır.\n**Buna göre hangi bedel geçerli sayılır?**',
  ['En az olan bedel'],
  ['En çok olan bedel', 'İlk yazılan bedel', 'Son yazılan bedel', 'Bedellerin ortalaması', 'Poliçe geçersizdir'],
  'TTK m. 676/2: poliçe bedeli yalnız yazıyla veya yalnız rakamla birden çok gösterilmiş olup bedeller arasında fark bulunursa en az olan bedel geçerli sayılır.')

t('zor', 'madde', ['679'],
  '**Poliçeyi düzenleyenin sorumluluğuna ilişkin aşağıdakilerden hangisi doğrudur?**',
  ['Kabul edilmeme hâlinde sorumlu olmayacağını şart edebilir; ödenmemeden sorumlu olmayacağına ilişkin kayıtlar yazılmamış sayılır.'],
  ['Ödenmemeden sorumlu olmayacağını şart edebilir.', 'Hiçbir hâlde sorumluluğunu sınırlayamaz.', 'Kabul edilmemeden sorumlu olmaz; ödenmemeden de sorumlu olmaz.', 'Yalnızca ciranta sorumludur.', 'Düzenleyen yalnızca faizden sorumludur.'],
  'TTK m. 679: düzenleyen poliçenin kabul edilmemesinden ve ödenmemesinden sorumludur. Kabul edilmeme hâlinde sorumlu olmayacağını şart edebilir; ödenmemeden sorumlu olmayacağına ilişkin kayıtlar yazılmamış sayılır.')

t('orta', 'madde', ['681'],
  '**Düzenleyen poliçeye “emre yazılı değildir” ibaresini koymuşsa poliçe nasıl devredilebilir?**',
  ['Ancak alacağın temliki yoluyla'],
  ['Ciro ile', 'Zilyetliğin geçirilmesiyle', 'Beyaz ciro ile', 'Hiç devredilemez', 'Ancak noter senediyle ciro ile'],
  'TTK m. 681/2: düzenleyen poliçeye “emre yazılı değildir” ibaresini koymuşsa poliçe ancak alacağın temliki yoluyla devrolunabilir ve bu devir alacağın temlikinin hukuki sonuçlarını doğurur.')

t('orta', 'madde', ['682'],
  '**Poliçe cirosu ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Cironun bağlı tutulduğu her şart yazılmamış sayılır; kısmi ciro batıldır.'],
  ['Şartlı ciro geçerlidir.', 'Kısmi ciro geçerlidir.', 'Hamiline ciro batıldır.', 'Cironun şartlara bağlanması zorunludur.', 'Kısmi ciro yazılmamış sayılır.'],
  'TTK m. 682: ciro kayıtsız ve şartsız olmalıdır; cironun bağlı tutulduğu her şart yazılmamış sayılır, kısmi ciro batıldır, hamiline ciro beyaz ciro hükmündedir.')

t('orta', 'madde', ['683'],
  '**Cirantanın sadece imzasından ibaret olan ve lehine ciro yapılan kişinin gösterilmediği cirolara ne ad verilir?**',
  ['Beyaz ciro'],
  ['Tahsil cirosu', 'Rehin cirosu', 'Kısmi ciro', 'Hamiline ciro', 'Teminat cirosu'],
  'TTK m. 683/2: lehine ciro yapılan kişinin ciroda gösterilmesine gerek olmadığı gibi, ciro cirantanın sadece imzasından ibaret olabilir; bu cirolara beyaz ciro denir.')

t('zor', 'madde', ['685'],
  '**Poliçede ciranta, tekrar ciro edilmesini yasaklamışsa aşağıdakilerden hangisi doğrudur?**',
  ['Poliçe sonradan kendilerine ciro edilmiş kişilere karşı sorumlu olmaz.'],
  ['Ciranta kabul edilmemeden sorumlu olmaz.', 'Poliçe devredilemez ve geçersiz olur.', 'Ciranta tüm sonraki hamillere karşı sorumlu kalır.', 'Düzenleyen sorumluluktan kurtulur.', 'Poliçe alacağın temliki yoluyla bile devredilemez.'],
  'TTK m. 685/2: ciranta poliçenin tekrar ciro edilmesini yasak edebilir; bu hâlde ciranta, poliçe sonradan kendilerine ciro edilmiş kişilere karşı sorumlu olmaz.')

t('orta', 'madde', ['688'],
  '**“Bedeli tahsil içindir” veya “vekâleten” şerhini taşıyan ciroda hamilin durumu ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Poliçeden doğan bütün hakları kullanabilir; ancak poliçeyi yalnızca tahsil cirosu ile tekrar ciro edebilir.'],
  ['Poliçenin mülkiyetini kazanır ve serbestçe devredebilir.', 'Haklardan yalnızca tahsil yetkisini kullanabilir; ciro yapamaz.', 'Hakları ancak cirantanın onayıyla kullanabilir.', 'Poliçeyi her şekilde yeniden ciro edebilir.', 'Poliçe cirantaya geri verilmek zorundadır.'],
  'TTK m. 688/1: tahsil cirosunda hamil, poliçeden doğan bütün hakları kullanabilir; fakat poliçeyi ancak tahsil cirosu ile tekrar ciro edebilir.')

t('akademik', 'madde', ['690'],
  '**Poliçede ödenmeme protestosundan veya bu protestonun düzenlenmesi için öngörülmüş sürenin geçmesinden sonra yapılan ciro hangi sonucu doğurur?**',
  ['Sadece alacağın temliki hükümlerini'],
  ['Vadeden önce yapılan ciro hükümlerini', 'Beyaz ciro hükümlerini', 'Tahsil cirosu hükümlerini', 'Hiçbir hukuki sonuç doğurmaz', 'Rehin cirosu hükümlerini'],
  'TTK m. 690/1: vadenin geçmesinden sonra yapılan ciro vadeden önce yapılan cironun hükümlerini doğurur; ancak ödenmeme protestosundan veya protestonun düzenlenmesi için öngörülen sürenin geçmesinden sonra yapılan ciro sadece alacağın temliki hükümlerini doğurur.')

t('orta', 'madde', ['693'],
  '**Görüldükten belirli bir süre sonra ödenmesi şart kılınan poliçelerin, düzenlenme gününden itibaren ne kadar süre içinde kabule arz edilmesi gerekir?**',
  ['Bir yıl'],
  ['Altı ay', 'Üç ay', 'İki yıl', 'On gün', 'Otuz gün'],
  'TTK m. 693/1: görüldükten belirli bir süre sonra ödenmesi şart kılınan poliçelerin düzenlenme gününden itibaren bir yıl içinde kabule arz edilmesi gerekir; düzenleyen süreyi kısaltabilir veya uzatabilir.')

t('zor', 'madde', ['695'],
  '**Muhatabın poliçenin ön yüzüne yalnızca imzasını koyması hâlinde aşağıdakilerden hangisi doğrudur?**',
  ['Bu durum kabul hükmündedir.'],
  ['Kabul sayılmaz.', 'Aval hükmündedir.', 'Ciro hükmündedir.', 'Ödeme hükmündedir.', 'Protesto yerine geçer.'],
  'TTK m. 695/1: kabul beyanı poliçe üzerine yazılır ve muhatap tarafından imzalanır; muhatabın poliçenin ön yüzüne yalnız imzasını koyması kabul hükmündedir.')

t('zor', 'madde', ['696'],
  '**Poliçenin kabulü ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Muhatap kabulü poliçe bedelinin bir kısmı ile sınırlayabilir.'],
  ['Kabul kısmen yapılamaz.', 'Kabul her hâlde şartlı yapılabilir.', 'Kısmi kabul poliçeyi geçersiz kılar.', 'Kabul yalnızca düzenleyen tarafından yapılır.', 'Kabulün sınırlandırılması yazılmamış sayılır.'],
  'TTK m. 696/1: kabul kayıtsız şartsız olmalıdır; fakat muhatap kabulü poliçe bedelinin bir kısmı ile sınırlayabilir.')

t('orta', 'madde', ['701'],
  '**Poliçede muhatabın veya düzenleyenin imzaları hariç, poliçenin yüzüne atılan her imza hangi hükmü doğurur?**',
  ['Aval şerhi sayılır.'],
  ['Kabul sayılır.', 'Ciro sayılır.', 'Protesto sayılır.', 'Tahsil cirosu sayılır.', 'Hiçbir hüküm doğurmaz.'],
  'TTK m. 701/3: muhatabın veya düzenleyenin imzaları hariç olmak üzere poliçenin yüzüne atılan her imza aval şerhi sayılır. Kimin için verildiği belirtilmemişse aval düzenleyen için verilmiş sayılır.')

t('zor', 'madde', ['702'],
  '**Aval veren kişinin teminat altına aldığı borç şekle ait noksandan başka bir sebepten dolayı batıl olsa da aval verenin taahhüdü bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Aval verenin taahhüdü geçerlidir.'],
  ['Aval verenin taahhüdü de batıl olur.', 'Aval veren sorumlu olmaz.', 'Aval veren yalnızca yarı oranında sorumlu olur.', 'Aval veren ancak mahkeme kararıyla sorumlu olur.', 'Taahhüt yalnızca faizi kapsar.'],
  'TTK m. 702/2: aval verenin teminat altına aldığı borç, şekle ait noksandan başka bir sebepten dolayı batıl olsa da aval verenin taahhüdü geçerlidir.')

t('zor', 'madde', ['703'],
  '**Vadesi başka şekilde yazılan veya birbirini takip eden çeşitli vadeleri gösteren poliçelerin hukuki durumu aşağıdakilerden hangisidir?**',
  ['Batıldır.'],
  ['Geçerlidir.', 'Görüldüğünde ödenir sayılır.', 'En yakın vadeye göre geçerlidir.', 'En uzak vadeye göre geçerlidir.', 'Bono sayılır.'],
  'TTK m. 703/2: vadesi başka şekilde yazılan veya birbirini takip eden çeşitli vadeleri gösteren poliçeler batıldır.')

t('orta', 'madde', ['704'],
  '**Görüldüğünde ödenmek üzere düzenlenen poliçenin, düzenlenme gününden itibaren ne kadar süre içinde ödenmesi için ibrazı gerekir?**',
  ['Bir yıl'],
  ['On gün', 'Otuz gün', 'Üç ay', 'Altı ay', 'İki yıl'],
  'TTK m. 704/1: görüldüğünde ödenmek üzere düzenlenen poliçenin düzenlenme gününden itibaren bir yıl içinde ödenmesi için ibrazı gerekir; düzenleyen bu süreyi kısaltabilir veya uzatabilir.')

t('zor', 'madde', ['708'],
  '**Belirli bir günde ödenecek poliçenin hamili, poliçeyi ne zaman ödenmek üzere ibraz etmelidir?**',
  ['Ödeme gününde veya onu izleyen iki iş günü içinde'],
  ['Ödeme gününden önce', 'Ödeme gününü izleyen on gün içinde', 'Ödeme gününü izleyen bir ay içinde', 'Yalnızca ödeme gününde', 'Ödeme gününü izleyen üç iş günü içinde', 'Ödeme gününü izleyen bir yıl içinde'],
  'TTK m. 708/1: belirli bir günde veya düzenlenme gününden ya da görüldükten belirli bir süre sonra ödenecek poliçenin hamili, poliçeyi ödeme gününde veya onu izleyen iki iş günü içinde ödenmek üzere ibraz etmelidir.')

t('orta', 'madde', ['709', '710'],
  '**Poliçenin ödenmesine ilişkin aşağıdakilerden hangisi doğrudur?**',
  ['Hamil kısmi ödemeyi reddedemez; vadeden önce ödemeyi kabulle yükümlü değildir.'],
  ['Hamil kısmi ödemeyi reddedebilir; vadeden önce ödemeyi kabulle yükümlüdür.', 'Hamil kısmi ödemeyi ve vadeden önce ödemeyi reddedemez.', 'Hamil kısmi ödemeyi kabulle yükümlü değildir; vadeden önce ödemeyi kabul zorundadır.', 'Kısmi ödeme ancak noter huzurunda yapılabilir.', 'Muhatap vadeden önce ödeyemez.'],
  'TTK m. 709/2: hamil kısmi ödemeyi reddedemez. Madde 710/1: poliçenin hamili vadeden önce ödemeyi kabulle yükümlü değildir.')

t('akademik', 'madde', ['714'],
  '**Belirli bir günde ödenmesi şartını içeren poliçeden dolayı çekilecek ödememe protestosu en geç ne zaman çekilmelidir?**',
  ['Ödeme gününü izleyen iki iş günü içinde'],
  ['Ödeme gününden önce', 'Ödeme gününü izleyen on gün içinde', 'Ödeme gününü izleyen ay sonuna kadar', 'Aynı gün içinde', 'Ödeme gününü izleyen dört iş günü içinde', 'Ödeme gününü izleyen altı ay içinde'],
  'TTK m. 714/3: belirli bir günde veya düzenlenme gününden ya da görüldükten belirli bir süre sonra ödenmesi şartını içeren poliçeden dolayı çekilecek ödememe protestosunun, ödeme gününü izleyen iki iş günü içinde çekilmesi zorunludur.')

t('orta', 'madde', ['715'],
  '**Poliçede protesto hangi merci tarafından düzenlenir?**',
  ['Noter'],
  ['Asliye ticaret mahkemesi', 'Ticaret sicili müdürlüğü', 'Banka', 'İcra müdürlüğü', 'Oda yönetim kurulu'],
  'TTK m. 715/1: protestonun 716. maddede belirtilen şekil ve surette noterlikçe düzenlenmesi gerekir.')

t('akademik', 'madde', ['723'],
  'Hamil, protesto gününü izleyen - - - - içinde kabul etmeme veya ödememe hâllerini kendi cirantasına ve düzenleyene ihbar eder; her ciranta aldığı ihbarı aldığı günü izleyen - - - - içinde kendi cirantasına ihbar eder.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['dört iş günü - iki iş günü'],
  ['iki iş günü - dört iş günü', 'sekiz gün - dört gün', 'on beş gün - yedi gün', 'bir ay - on beş gün', 'dört iş günü - dört iş günü', 'yedi gün - iki gün'],
  'TTK m. 723/1-2: hamil protesto gününü izleyen dört iş günü içinde ihbarda bulunur; her ciranta aldığı ihbarı aldığı günü izleyen iki iş günü içinde kendi cirantasına ihbar eder.')

t('orta', 'madde', ['724'],
  '**Poliçeyi düzenleyen, kabul eden, ciro eden veya aval veren kişilerin hamile karşı sorumluluğu aşağıdakilerden hangisidir?**',
  ['Müteselsil borçlu sıfatıyla sorumludurlar.'],
  ['Yalnızca sırasıyla sorumludurlar.', 'Yalnızca düzenleyen sorumludur.', 'Her biri yalnızca kendi payı kadar sorumludur.', 'Yalnızca kabul eden sorumludur.', 'Yalnızca son ciranta sorumludur.'],
  'TTK m. 724/1-2: poliçeyi düzenleyen, kabul eden, ciro eden veya aval veren kişiler hamile karşı müteselsil borçlu sıfatıyla sorumludurlar; hamil borçlanmadaki sıralarıyla bağlı olmaksızın her birine başvurabilir.')

t('dip', 'capraz-madde', ['725', '726'],
  'Hamil başvurma yoluyla poliçe bedelinin binde - - - - aşmamak üzere komisyon ücreti isteyebilir; poliçe bedelini ödemiş olan kişi ise kendisinden önce gelen borçlulardan poliçe bedelinin binde - - - - aşmamak üzere komisyon ücreti isteyebilir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['üçünü - ikisini'],
  ['ikisini - üçünü', 'beşini - üçünü', 'üçünü - üçünü', 'birini - ikisini', 'onunu - beşini', 'üçünü - beşini'],
  'TTK m. 725/1-d uyarınca hamil poliçe bedelinin binde üçünü, m. 726/1-d uyarınca poliçeyi ödeyen kişi binde ikisini aşmamak üzere komisyon ücreti isteyebilir.')

t('akademik', 'capraz-madde', ['749:0,1,2'],
  '**Poliçeden doğan zamanaşımı süreleri bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Kabul edene karşı vadeden itibaren üç yıl; hamilin cirantalara ve düzenleyene karşı süresinde çekilen protesto tarihinden itibaren bir yıl; cirantanın diğerlerine karşı altı ay'],
  ['Kabul edene karşı vadeden itibaren bir yıl; hamilin cirantalara karşı üç yıl; cirantanın diğerlerine karşı iki yıl', 'Kabul edene karşı üç yıl; hamilin cirantalara karşı altı ay; cirantanın diğerlerine karşı bir yıl', 'Tüm istemler için on yıl', 'Kabul edene karşı beş yıl; hamilin cirantalara karşı üç yıl; cirantanın diğerlerine karşı altı ay', 'Kabul edene karşı iki yıl; hamilin cirantalara karşı bir yıl; cirantanın diğerlerine karşı bir yıl'],
  'TTK m. 749: kabul edene karşı istemler vadeden itibaren üç yıl, hamilin cirantalarla düzenleyene karşı istemleri protesto tarihinden (gidersiz kaydında vadeden) itibaren bir yıl, bir cirantanın diğerlerine karşı istemleri ödeme veya dava tarihinden itibaren altı ay geçmekle zamanaşımına uğrar.')

t('orta', 'madde', ['752', '753'],
  '**Vadesi pazara veya diğer bir resmî tatil gününe rastlayan poliçe bakımından aşağıdakilerden hangisi doğrudur?**',
  ['Ödeme ancak tatili izleyen ilk iş günü istenebilir.'],
  ['Ödeme tatilden önceki iş gününde istenir.', 'Ödeme tatil gününde istenebilir.', 'Poliçe düşer.', 'Ödeme bir hafta sonra istenir.', 'Poliçe geçersiz olur.'],
  'TTK m. 752/1: vadesi pazara veya diğer bir resmî tatil gününe rastlayan poliçenin ödenmesi, ancak tatili izleyen ilk iş günü istenebilir; poliçeye ilişkin diğer işlemler de ancak iş gününde yapılır.')

t('orta', 'madde', ['761'],
  '**Zıyaa uğrayan poliçenin iptali sürecinde mahkemenin poliçeyi getirme için verdiği süre aşağıdakilerden hangisidir?**',
  ['En az üç ay, en çok bir yıl'],
  ['En az bir ay, en çok üç ay', 'En az altı ay, en çok iki yıl', 'En az bir yıl, en çok beş yıl', 'En az on gün, en çok bir ay', 'En az iki ay, en çok altı ay'],
  'TTK m. 761/1: poliçeyi getirme süresi en az üç ay ve en çok bir yıldır.')

# ---------------- Bono ----------------
t('orta', 'madde', ['776'],
  '**Aşağıdakilerden hangisi bonoda bulunması gereken, ancak poliçede bulunmayan unsurdur?**',
  ['Kayıtsız ve şartsız belirli bir bedeli ödemek vaadi'],
  ['Ödeme yeri', 'Düzenlenme tarihi', 'Düzenleyenin imzası', 'Vade', 'Kime veya kimin emrine ödeneceği'],
  'TTK m. 776: bono kayıtsız ve şartsız belirli bir bedeli ödemek vaadini içerir; poliçedeki muhatap adı bonoda bulunmaz. Ödeme yeri, düzenlenme tarihi, düzenleyenin imzası, vade ve lehtar her ikisinde de bulunur.')

t('orta', 'madde', ['777'],
  '**Vadesi gösterilmemiş bono ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Görüldüğünde ödenmesi şart olan bir bono sayılır.'],
  ['Bono sayılmaz.', 'Düzenlenme tarihinden bir yıl sonra ödenir.', 'Geçersizdir.', 'Alacağın temliki sayılır.', 'Hamilin belirleyeceği günde ödenir.'],
  'TTK m. 777/2: vadesi gösterilmemiş olan bono, görüldüğünde ödenmesi şart olan bir bono sayılır.')

t('zor', 'madde', ['779'],
  '**Bonoyu düzenleyen kişi hangi poliçe borçlusu gibi sorumludur?**',
  ['Poliçeyi kabul eden'],
  ['Poliçeyi düzenleyen', 'Poliçeye aval veren', 'Poliçeyi ciro eden', 'Poliçede muhatap olmayan', 'Araya girerek ödeyen'],
  'TTK m. 779/1: bir bonoyu düzenleyen kişi, tıpkı bir poliçeyi kabul eden gibi sorumludur.')

# ---------------- Çek ----------------
t('orta', 'madde', ['780'],
  '**Aşağıdakilerden hangileri çekte bulunması gereken unsurlardandır?**',
  ['Banka tarafından verilen seri numarası', 'Karekod', 'Muhatabın ticaret unvanı'],
  ['Vade', 'Kabul şerhi', 'Faiz oranı', 'Lehtarın kimlik numarası', 'Noter onayı'],
  'TTK m. 780/1: çek; “çek” kelimesini, kayıtsız ve şartsız havaleyi, muhatabın ticaret unvanını, ödeme yerini, düzenlenme tarih ve yerini, düzenleyenin imzasını, banka tarafından verilen seri numarasını ve karekodu içerir. Vade çekte bulunmaz.')

t('orta', 'madde', ['782'],
  '**Türkiye’de ödenecek çeklerde muhatap aşağıdakilerden hangisi olabilir?**',
  ['Yalnızca bir banka'],
  ['Herhangi bir tacir', 'Yalnızca noter', 'Yalnızca ticaret odası', 'Herhangi bir şirket', 'Yalnızca sicil müdürlüğü'],
  'TTK m. 782/1: Türkiye’de ödenecek çeklerde muhatap ancak bir banka olabilir. Diğer bir kişi üzerine düzenlenen çek yalnız havale hükmündedir.')

t('orta', 'capraz-madde', ['695', '784'],
  '**Kabul işlemi bakımından poliçe ile çek arasındaki fark aşağıdakilerden hangisidir?**',
  ['Poliçe kabule arz edilebilir; çek hakkında kabul işlemi yapılamaz ve çek üzerine yazılan kabul kaydı yazılmamış sayılır.'],
  ['Her ikisi de kabule arz edilebilir.', 'Çek kabule arz edilebilir; poliçe edilemez.', 'Her ikisinde de kabul kaydı geçerlidir.', 'Çekte kabul kaydı yazılmamış sayılmaz, poliçede ise geçerlidir ancak yalnızca düzenleyen yapabilir.', 'Her ikisinde de kabul yasaktır.'],
  'TTK m. 784/1: çek hakkında kabul işlemi yapılamaz; çek üzerine yazılmış kabul kaydı yazılmamış sayılır. Poliçe ise m. 691 ve devamı uyarınca muhatabın kabulüne arz edilebilir.')

t('orta', 'madde', ['785'],
  '**Kimin lehine düzenlendiği gösterilmemiş olan çek hangi hükümdedir?**',
  ['Hamiline yazılı çek'],
  ['Emre yazılı çek', 'Geçersiz çek', 'Nama yazılı çek', 'Havale', 'Çizgili çek'],
  'TTK m. 785/3: kimin lehine düzenlendiği gösterilmemiş olan çek, hamiline yazılı çek hükmündedir.')

t('orta', 'madde', ['786'],
  '**Çekte öngörülen faiz şartı ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Yazılmamış sayılır.'],
  ['Geçerlidir.', 'Yalnızca belirli oranlarda geçerlidir.', 'Muhatabın onayıyla geçerlidir.', 'Çeki geçersiz kılar.', 'Yalnızca ibraz süresinden sonra geçerlidir.'],
  'TTK m. 786: çekte öngörülen herhangi bir faiz şartı yazılmamış sayılır.')

t('kolay', 'madde', ['795'],
  '**Çek ne zaman ödenir?**',
  ['Görüldüğünde'],
  ['Düzenlenme tarihinden bir ay sonra', 'Düzenlenme tarihinden üç ay sonra', 'Vade gününde', 'Düzenlenme tarihinden on beş gün sonra', 'Hamilin belirleyeceği tarihte'],
  'TTK m. 795/1: çek görüldüğünde ödenir; buna aykırı herhangi bir kayıt yazılmamış hükmündedir.')

t('kolay', 'madde', ['796:0'],
  'Bir çek, düzenlendiği yerde ödenecekse - - - - ; düzenlendiği yerden başka bir yerde ödenecekse - - - - içinde muhataba ibraz edilmelidir.\n**Bu hükümde boş bırakılan yerlere aşağıdakilerden hangisi __sırasıyla__ getirilmelidir?**',
  ['on gün - bir ay'],
  ['bir ay - on gün', 'üç gün - on gün', 'on gün - üç ay', 'bir ay - üç ay', 'on beş gün - bir ay', 'yedi gün - yirmi gün'],
  'TTK m. 796/1: çek düzenlendiği yerde ödenecekse on gün, başka bir yerde ödenecekse bir ay içinde muhataba ibraz edilmelidir.')

t('akademik', 'vaka-yorum', ['796:1'],
  'Türkiye dışında düzenlenen bir çek Türkiye’de ödenecektir ve düzenlenme yeri ile ödeme yeri aynı kıtada bulunmaktadır.\n**Bu çekin muhataba ibraz süresi aşağıdakilerden hangisidir?**',
  ['Bir ay'],
  ['On gün', 'Üç ay', 'Altı ay', 'Bir yıl', 'Yirmi gün'],
  'TTK m. 796/2: ödeneceği ülkeden başka bir ülkede düzenlenen çek, düzenlenme yeri ile ödeme yeri aynı kıtada ise bir ay, ayrı kıtalarda ise üç ay içinde muhataba ibraz edilmelidir.')

t('zor', 'madde', ['799'],
  '**Çekten cayma ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Çekten cayma ancak ibraz süresi geçtikten sonra hüküm ifade eder.'],
  ['Çekten cayma her zaman hüküm ifade eder.', 'Çekten cayma ibraz süresi içinde hüküm ifade eder.', 'Çekten cayma hiçbir hâlde hüküm ifade etmez.', 'Cayma yalnızca hamiline yazılı çekte hüküm ifade eder.', 'Cayma ibraz süresinden önce noter ihbarıyla hüküm ifade eder.'],
  'TTK m. 799/1: çekten cayma ancak ibraz süresi geçtikten sonra hüküm ifade eder. Çekten cayılmamışsa muhatap, ibraz süresinin geçmesinden sonra da çeki ödeyebilir.')

t('orta', 'madde', ['800'],
  '**Çekin tedavüle çıkarılmasından sonra düzenleyenin ölümü, ehliyetini kaybetmesi veya iflası çekin geçerliliğini nasıl etkiler?**',
  ['Etkilemez.'],
  ['Çeki geçersiz kılar.', 'Çeki yalnızca iflas hâlinde geçersiz kılar.', 'Çek hamilin onayıyla geçerli kalır.', 'Çekin geçerliliği mahkeme kararına bağlıdır.', 'Çek ibraz süresi dolana kadar askıda kalır.'],
  'TTK m. 800/1: çekin tedavüle çıkarılmasından sonra düzenleyenin ölümü, medenî haklarını kullanma ehliyetini kaybetmesi veya iflası çekin geçerliliğini etkilemez.')

t('zor', 'madde', ['803', '804'],
  '**Genel olarak çizilmiş bir çek muhatap tarafından kime ödenebilir?**',
  ['Bir bankaya veya muhatabın bir müşterisine'],
  ['Herhangi bir hamile', 'Yalnızca ticaret unvanı gösterilen bankaya', 'Yalnızca düzenleyene', 'Yalnızca noterlik huzurunda lehtara', 'Yalnızca ticaret sicili müdürlüğüne'],
  'TTK m. 804/1: genel olarak çizilen bir çek, muhatap tarafından ancak bir bankaya veya muhatabın bir müşterisine ödenebilir. Özel çizilen çek yalnızca ticaret unvanı gösterilen bankaya ödenebilir.')

t('zor', 'madde', ['805'],
  '**Çekin ön yüzüne “hesaba geçirilecektir” kaydı yazılmışsa çek nasıl ödenebilir?**',
  ['Ancak hesaba alacak kaydı, takas veya hesap nakli suretiyle kayden'],
  ['Nakden', 'Hamilin istediği yöntemle', 'Yalnızca nakden ve noter huzurunda', 'Ödeme yapılamaz', 'Yalnızca düzenleyene'],
  'TTK m. 805/1: “hesaba geçirilecektir” kaydı yazılan çek, muhatap tarafından ancak hesaba alacak kaydı, takas, hesap nakli suretiyle kayden ödenebilir; bu kayıtlar ödeme yerine geçer.')

t('zor', 'madde', ['809'],
  '**Çek bakımından protesto veya buna denk olan belirleme ne zaman yapılmalıdır?**',
  ['İbraz süresinin geçmesinden önce'],
  ['İbraz süresinin geçmesinden sonra', 'Düzenlenme tarihinde', 'İbrazdan itibaren bir yıl içinde', 'Yalnızca vade günü', 'Üç yıllık zamanaşımı süresi içinde'],
  'TTK m. 809/1: protesto veya buna denk olan belirleme ibraz süresinin geçmesinden önce yapılmalıdır; ibraz sürenin son gününde yapılırsa protesto izleyen iş gününde de yapılabilir.')

t('zor', 'madde', ['812'],
  '**Sahte veya tahrif edilmiş bir çeki ödemiş olmasından doğan zarar kural olarak kime aittir?**',
  ['Muhataba'],
  ['Hamile', 'Düzenleyene', 'Ciranta', 'Aval verene', 'Devlete'],
  'TTK m. 812/1: sahte veya tahrif edilmiş bir çeki ödemiş olmasından doğan zarar muhataba aittir; meğerki düzenleyene çek defterini iyi saklamamış olması gibi bir kusur yüklenebilsin.')

t('orta', 'madde', ['814'],
  '**Hamilin cirantalara, düzenleyene ve diğer çek borçlularına karşı sahip olduğu başvurma hakları, ibraz süresinin bitiminden itibaren kaç yıl geçmekle zamanaşımına uğrar?**',
  ['Üç yıl'],
  ['Bir yıl', 'İki yıl', 'Beş yıl', 'On yıl', 'Altı ay'],
  'TTK m. 814/1: hamilin cirantalarla düzenleyene ve diğer çek borçlularına karşı sahip olduğu başvurma hakları, ibraz süresinin bitiminden itibaren üç yıl geçmekle zamanaşımına uğrar.')

t('zor', 'capraz-madde', ['789'],
  '**Çekin cirosu ile ilgili aşağıdakilerden hangisi doğrudur?**',
  ['Kısmi ciro ve muhatabın cirosu batıldır; hamiline yazılı ciro beyaz ciro hükmündedir.'],
  ['Kısmi ciro geçerlidir; muhatabın cirosu batıldır.', 'Şartlı ciro geçerlidir.', 'Hamiline yazılı ciro batıldır.', 'Muhatabın cirosu her hâlde geçerlidir.', 'Ciro yalnızca düzenleyene yapılabilir.'],
  'TTK m. 789: ciro kayıtsız ve şartsız olmalıdır; kısmi ciro ve muhatabın cirosu batıldır, hamiline yazılı ciro beyaz ciro hükmündedir, muhatap lehindeki ciro yalnız makbuz hükmündedir.')

# Ön denetimde şık uzunluğu/ipucu uyarısı alan taslaklar elenmiştir (özgün numaralar)
DROP = {3, 4, 131, 6, 7, 8, 132, 134, 137, 138, 13, 140, 142, 145, 18, 19, 20, 22, 150, 151, 158, 31, 33, 34, 161, 36, 163, 38, 165, 166, 42, 170, 44, 172, 46, 47, 173, 178, 52, 180, 54, 182, 57, 58, 59, 185, 190, 192, 68, 69, 70, 196, 197, 73, 198, 75, 76, 77, 199, 203, 81, 88, 90, 92, 95, 102, 104, 106, 110, 111, 113, 116, 117, 118, 119, 125}
OUT = [q for q in OUT if int(q['id'].split('-')[-1]) not in DROP]
for i, q in enumerate(OUT, 4):
    q['id'] = 'icra-ttk-%03d' % i

ids = [q['id'] for q in OUT]
assert len(ids) == len(set(ids))
json.dump(OUT, open('d:/Yazılım/657astro/src/data/gys-sorular-ozgun-icra-ttk.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(OUT))
