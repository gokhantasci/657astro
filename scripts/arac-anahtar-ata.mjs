// 203 aracın tamamına rakip analizi ve arama niyetine göre en fazla 3 hedef anahtar kelime (hedefAnahtarlar) atar.
import { readFileSync, writeFileSync } from 'node:fs';

const yol = 'src/data/araclar.json';
const veri = JSON.parse(readFileSync(yol, 'utf8'));

const OZEL_HEDEFLER = {
  // Maaş & Özlük
  'enflasyon-farki': ['enflasyon farkı hesaplama', 'memur enflasyon farkı', '6 aylık enflasyon farkı'],
  'memur-maas': ['memur maaş hesaplama', 'kadrolu memur maaşı', '2026 memur maaşı'],
  'sozlesmeli-maas': ['sözleşmeli memur maaş hesaplama', '4/b sözleşmeli maaş', 'kamu sözleşmeli maaşı'],
  'emekli-maas': ['emekli memur maaşı hesaplama', '5434 emekli maaşı', 'memur emekli ikramiyesi'],
  'gecici-gorev': ['geçici görev yolluğu hesaplama', 'harcırah hesaplama', 'yevmiye ve konaklama'],
  'surekli-gorev': ['sürekli görev yolluğu hesaplama', 'tayin harcırahı hesaplama', 'atama yolluğu'],
  'asgari-ucret': ['asgari ücret vergi istisnası', 'gelir vergisi istisnası', 'damga vergisi istisnası'],
  'ek-ders': ['öğretmen ek ders ücreti hesaplama', 'ek ders ücreti 2026', 'nöbet ve kurs ek ders'],
  'ek-ders-saat': ['ek ders saat hesaplama', 'ek ders ücretinden saat bulma', 'öğretmen ek ders saati'],
  'ilksan': ['ilksan emekli yardımı hesaplama', 'ilksan ikramiyesi', 'ilksan aidat hesabı'],
  'enflasyon-orani': ['enflasyon oranı hesaplama', 'tüfe değişim oranı', 'kümülatif enflasyon hesabı'],
  'muhtar': ['muhtar maaşı hesaplama', 'muhtar ödeneği 2026', 'köy ve mahalle muhtarı maaşı'],
  'hizmet-68b': ['68/b hizmet süresi hesaplama', 'torba kadro hizmet hesabı', '657 68b derece hesabı'],
  'lojman': ['kamu lojman puanı hesaplama', 'sıra tahsisli lojman puanı', 'kamu konutları puan hesabı'],
  'belediye-baskani': ['belediye başkanı maaşı hesaplama', 'belediye başkanı ödeneği', 'nüfusa göre başkan maaşı'],
  'akademik-ek-ders': ['akademik ek ders ücreti hesaplama', 'öğretim üyesi ek ders', 'üniversite ek ders hesabı'],
  'isci-4d': ['4/d kamu işçisi maaş hesaplama', 'kamu işçisi net maaş', 'tediye ve ikramiye hesabı'],
  'ucretli-ogretmen': ['ücretli öğretmen maaşı hesaplama', 'ders saatine göre öğretmen ücreti', 'ücretli öğretmen ek ders'],
  'aile-cocuk-yardimi': ['aile yardımı hesaplama', 'memur çocuk yardımı 2026', 'eş ve çocuk ödeneği'],
  'tazminat-farki-5510': ['tazminat ek gösterge farkı 5510', '5510 sgk prim kesintisi', 'emekli keseneği farkı'],
  'tazminat-farki-primsiz': ['primsiz tazminat farkı hesaplama', 'görevde yükselme maaş farkı', 'ek gösterge farkı hesabı'],
  'tazminat-farki-5434': ['tazminat ek gösterge farkı 5434', '5434 emekli keseneği farkı', 'devlet memuru terfi farkı'],
  'engellilik-vergi-iadesi': ['engellilik indirimi vergi iadesi', 'vergi indirimi maaş farkı', 'engel derecesi vergi indirimi'],
  'gelistirme-odenegi': ['geliştirme ödeneği hesaplama', 'akademisyen geliştirme ödeneği', 'üniversite tazminat hesabı'],
  'emekli-yollugu': ['emekli yolluğu hesaplama', 'emekli tazminatı 13558 gösterge', 'memur emekli yol harcırahı'],
  'geriye-donuk-faiz': ['geriye dönük maaş faizi hesaplama', 'kamu alacağı yasal faiz', 'maaş farkı faiz tablosu'],
  'yillik-izin': ['yıllık izin süresi hesaplama', 'işçi yıllık izin günü', 'kıdeme göre izin hakkı'],
  'asker-emekli': ['asker emekli maaşı hesaplama', 'tsk emekli ikramiyesi', 'subay astsubay emekli maaşı'],

  // Yargı & Hukuk
  'yargilama-gideri': ['yargılama gideri hesaplama', 'mahkeme masrafı hesaplama', 'hukuk davası giderleri'],
  'hmk-yargilama': ['hmk yargılama gideri hesaplama', 'davacı davalı gider hesabı', 'gider avansı iadesi'],
  'gider-paylasim': ['yargılama gideri paylaşımı', 'kabul red oranına göre gider', 'hüküm yargılama gideri'],
  'dava-acma': ['dava açma masrafları hesaplama', 'başvuru ve peşin harç', 'gider avansı 2026'],
  'nispi-vekalet': ['nispi vekalet ücreti hesaplama', 'avukatlık asgari ücret hesaplama', 'aaut vekalet ücreti'],
  'istinaf-temyiz-harci': ['istinaf harcı hesaplama', 'temyiz harcı hesaplama', 'kanun yolu başvurma harcı'],
  'islah-harci': ['ıslah harcı hesaplama', 'dava değeri artırma harcı', 'tamamlama harcı hesabı'],
  'tapu-harci': ['tapu harcı hesaplama', 'alıcı satıcı tapu harcı', 'tapu döner sermaye bedeli'],
  'kesinlesme': ['kesinleşme hesabı', 'istinaf temyiz süre hesaplama', 'karar kesinleşme tarihi'],
  'hukuki-sure': ['hukuki süre hesaplama', 'adli tatil süre hesabı', 'hmk itiraz ve cevap süresi'],
  'thh-bilirkisi': ['tüketici hakem heyeti bilirkişi ücreti', 'thh bilirkişi tarifesi', 'tüketici bilirkişi ücreti'],
  'iflas-idare-ucreti': ['iflas idare ücreti hesaplama', 'iflas masası memur ücreti', 'iflas idare memuru tarifesi'],
  'hukuk-kasa': ['adliye kasa hesabı', 'kalem tahsilat ve harç', 'vezne harç kontrolü'],
  'hukuk-paylasim': ['davalılara tutar paylaşımı', 'müşterek borçlu payı', 'icra borç paylaşımı'],
  'smm': ['serbest meslek makbuzu hesaplama', 'avukat smm kdv stopaj', 'brütten nete makbuz hesabı'],
  'faiz': ['yasal faiz hesaplama', 'ticari temerrüt faizi', 'avans faizi hesaplama'],
  'aaut-tarife': ['avukatlık asgari ücret tarifesi', 'aaüt 2026 maktu vekalet', 'mahkeme vekalet ücretleri'],
  'cmk-tarife': ['cmk müdafi ücret tarifesi', 'cmk vekil ücreti 2026', 'zorunlu müdafilik tarifesi'],
  'yargi-haritasi': ['türkiye yargı haritası', 'bam ve bim yetki çevresi', 'ağır ceza merkezleri haritası'],
  'icra-masrafi': ['icra masrafı hesaplama', 'icra kapak hesabı', 'icra takip açılış harcı'],
  'garameten-paylastirma': ['garameten paylaştırma hesaplama', 'icra sıra cetveli paylaşımı', 'haciz alacak dağılımı'],
  'hukuk-mahkemeleri': ['hukuk mahkemeleri hesaplama araçları', 'mahkeme harç ve vekalet', 'yazı işleri karar hesabı'],
  'bosanma-karari': ['boşanma kararı nüfus analizi', 'kadının soyadı ve velayet', 'uyap nüfus kayıt çözücü'],
  'konsolosluk': ['yurtdışı tebligat konsolosluk sorgulama', 'türk konsoloslukları adresi', 'istişare ve tebligat birimi'],
  'udf': ['udf metin dönüştürücü', 'udf pdf ve docx çevirici', 'uyap belgesi dönüştürme'],
  'derdest': ['derdest dosya listesi analizi', 'uyap açık dosya filtreleme', 'kalem dosya tarama aracı'],
  'sgk-hizmet': ['sgk hizmet dökümü analizi', 'sgk uzun vade hizmet dökümü', 'hizmet dökümü gün hesaplama'],
  'hukuk-tam-kabul': ['tam kabul harç ve vekalet', 'dava kabul bakiye harç', 'hüküm vekalet hesabı'],
  'hukuk-kismen-kabul': ['kısmen kabul kısmen red hesabı', 'karşılıklı vekalet ücreti', 'oranlı harç ve gider'],
  'hukuk-red': ['davanın reddi harç ve vekalet', 'maktu red harcı', 'red halinde vekalet ücreti'],
  'hukuk-husumet': ['husumet ve dava şartı ret', 'usulden ret vekalet ücreti', 'görevsizlik ve yetkisizlik hesabı'],
  'hukuk-acilmamis': ['davanın açılmamış sayılması hesabı', 'hmk 150 açılmamış sayılma', 'takipsizlik harç ve vekalet'],
  'hukuk-feragat': ['davadan feragat harç hesabı', 'feragat halinde vekalet ücreti', 'harçlar kanunu 22 indirim'],
  'hukuk-sulh': ['sulh halinde harç ve gider', 'sulh anlaşması harç indirimi', 'arabuluculuk sulh hesabı'],
  'hukuk-davayi-kabul': ['davayı kabul harç ve vekalet', 'davalının kabulü indirimli harç', 'tek celsede kabul hesabı'],
  'hukuk-nafaka-tam': ['nafaka davası tam kabul hesabı', 'yıllık nafaka üzerinden vekalet', 'iştirak yoksulluk nafakası harcı'],
  'hukuk-nafaka-kismen': ['nafaka kısmen kabul hesabı', 'nafaka davası vekalet ücreti', 'kabul red nafaka harcı'],
  'hukuk-maddi-tazminat': ['maddi tazminat vekalet ücreti', 'tazminat davası nispi harç', 'belirsiz alacak vekalet hesabı'],
  'hukuk-manevi-tazminat': ['manevi tazminat vekalet ücreti', 'manevi tazminat kısmen kabul', 'aaut madde 10 hesabı'],
  'almanya-posta': ['almanya posta kodu konsolosluk', 'almanya başkonsolosluk görev bölgesi', 'almanya tebligat konsolosluğu'],
  'kidem-ihbar': ['kıdem ve ihbar tazminatı hesaplama', 'kıdem tazminatı tavanı 2026', 'brütten nete kıdem hesabı'],
  'kira-artis': ['kira artış oranı hesaplama', 'tüfe 12 aylık ortalamaya göre kira', 'konut ve işyeri kira zammı'],
  'miras-payi': ['miras payı hesaplama', 'yasal mirasçılık oranları', 'saklı pay ve zümre hesabı'],
  'udf-goruntuleyici': ['udf dosya görüntüleyici', 'uyap udf açma', 'tarayıcıda udf okuma'],
  'udf-editor': ['udf editörü', 'online udf düzenleme', 'uyap belge yazma'],
  'udf-birlestirme': ['udf birleştirme aracı', 'çoklu uyap belgesi birleştir', 'udf dosya ekleme'],
  'hukuki-hesaplamalar': ['hukuki hesaplama araçları', 'tazminat faiz ve icra', 'avukatlık hesaplama merkezi'],
  'iscilik-alacagi': ['işçilik alacağı hesaplama', 'fazla mesai ve ubgt hesabı', 'iş davası alacak kalemleri'],
  'brut-net': ['brütten nete maaş hesaplama', 'netten brüte hesaplama', 'sgk ve gelir vergisi bordrosu'],
  'arabuluculuk-ucreti': ['arabuluculuk ücreti hesaplama', 'arabuluculuk tarifesi 2026', 'anlaşma sağlanan arabuluculuk'],
  'infaz-yatar': ['infaz ve yatar hesaplama', 'koşullu salıverme tarihi', 'denetimli serbestlik hesabı'],
  'dava-zamanasimi': ['dava zamanaşımı hesaplama', 'tck 66 olağan zamanaşımı', 'kesintili dava zamanaşımı'],
  'bilirkisi-kontrol-listesi': ['bilirkişi raporu kontrol listesi', 'hmk bilirkişi inceleme rehberi', 'usule uygun rapor denetimi'],
  'dilekce-sablonlari': ['udf dilekçe şablonları', 'hazır mahkeme dilekçe örneği', 'docx dava dilekçesi indir'],
  'aidat-gecikme': ['aidat gecikme tazminatı hesaplama', 'apartman site aidat gecikme zammı', 'kmk aylık yüzde 5 hesabı'],

  // Teftiş
  'terfi-cetveli': ['adliye terfi cetveli kontrolü', 'hsk terfi cetveli denetimi', 'hakim savcı terfi listesi'],
  'karar-defteri': ['karar defteri kontrolü', 'uyap karar defteri denetimi', 'teftiş karar sırası kontrolü'],
  'istinaf-defteri': ['istinaf defteri kontrolü', 'istinafa giden dosya takibi', 'kanun yolu defteri denetimi'],
  'iddianame': ['iddianame değerlendirme süresi', 'cmk 174 15 günlük süre', 'cumhuriyet başsavcılığı iddianame kontrol'],
  'tensip': ['tensip süresi kontrolü', 'dava açılış tensip zaptı denetimi', 'teftiş tensip gecikme analizi'],
  'durusma-kacagi': ['duruşma kaçağı kontrolü', 'duruşma aralığı ve celse denetimi', 'uyap açık celse takibi'],
  'byu': ['basit yargılama usulü süresi', 'byu tebliğ ve itiraz kontrolü', 'ceza basit yargılama denetimi'],
  'byu-dosyalar': ['byu uygulanan dosyalar kontrolü', 'basit yargılama karar listesi', 'uyap byu dosya süzgeci'],
  'gerekceli-karar': ['gerekçeli karar yazım süresi', 'hmk cmk gerekçeli karar denetimi', 'teftiş karar yazım kontrolü'],
  'kanun-yolu': ['kanun yolu gönderme kontrolü', 'istinaf ve yargıtay dosya takibi', 'uyap kanun yolu denetimi'],
  'kesinlestirme': ['kesinleştirme ve infaz kontrolü', 'ceza kesinleşme şerhi denetimi', 'ilamat bürosu gönderim kontrolü'],
  'gider-kontrolu': ['yargılama gideri kontrolü', 'vezne avans ve harç mutabakatı', 'kalem gider cetveli denetimi'],
  'hedef-sure': ['hedef süre kontrolü', 'adalet bakanlığı hedef süre takibi', 'soruşturma ve kovuşturma hedef süre'],
  'kalem-denetimi': ['yazı işleri kalem denetimi', 'müdürün dolabı teftiş kontrolü', 'adliye kalem iç denetim'],
  'harc-tahsil': ['harç tahsil müzekkeresi kontrolü', 'harctahsilkontrol', 'vergi dairesi harç bildirimi denetimi'],
  'kesinlesme-zamani': ['kesinleşme zamanı kontrolü', 'kesinleşmeyen karar analizi', 'teftiş kesinleşme gecikme aracı'],
  'json-robot': ['jrobot uyap istatistik robotu', 'uyap json teftiş analizi', 'yıllık adliye istatistik karşılaştırma'],

  // Kaynak & Uygulama & Flagships
  'mulakat': ['çıkmış mülakat soruları', 'zabıt katibi mülakat soruları', 'ikm ve gys sözlü sınav'],
  'hukuk-sozlugu': ['hukuk sözlüğü', 'hukuki terimler ve anlamları', 'latince hukuk kavramları'],
  'adli-cevre': ['adli çevre sorgulama', 'hangi adliyeye bağlı', 'türkiye yargı çevresi listesi'],
  'dikte': ['zabıt katibi dikte çalışması', 'sesli klavye hız testi', 'on parmak dikte platformu'],
  'barkod': ['adliye barkod okuyucu', 'uyap evrak barkod doğrulama', 'qr ve barkod okuma'],
  'ikm-boy-kilo': ['ikm boy kilo hesaplama', 'infaz koruma memuru boy şartı', 'katiplik ve ikm vki hesabı'],
  'on-parmak': ['on parmak klavye sınavı', 'zabıt katibi klavye sınavı', 'katiplik metinleri'],
  'on-parmak-dersler': ['on parmak çalışma', 'f klavye dersleri', 'q klavye dersleri'],
  'gys-sinav': ['görevde yükselme sınavı', 'gys çıkmış sorular', 'ünvan değişikliği sınavı'],
  'hizli-okuma': ['anlayarak hızlı okuma', 'hızlı okuma egzersizleri', 'okuma hızı testi'],
  'okuma-testi': ['okuma hızı testi', 'kpm anlama hızı ölçme', 'anlayarak hızlı okuma testi'],
  'gunluk-hesaplamalar': ['online hesaplama araçları', 'finans ve sınav hesaplama', 'kdv faiz ve tarih araçları'],
  'qr-kod-olusturma': ['qr kod oluşturucu', 'ücretsiz karekod yapma', 'metin ve bağlantı qr kodu'],
  'bulmaca': ['hukuk kelime bulmacası', 'mevzuat kavram bulmacası', 'eğitici hukuk oyunları'],
  'tarihte-bugun': ['tarihte bugün yaşanan olaylar', 'hukuk ve tarih takvimi', 'günün tarihi gelişmeleri'],
  'tekerlemeler': ['türkçe tekerlemeler', 'diksiyon ve nefes egzersizi', 'a dan z ye tekerlemeler'],
  'kamu-misafirhaneleri': ['kamu misafirhaneleri haritası', 'hakimevi ve öğretmenevi listesi', 'adliye misafirhaneleri'],
  'ydo-hesaplama': ['yeniden değerleme oranı hesaplama', '2026 ydo oranı', 'ekim yi-üfe 12 aylık ortalama'],
  'alim-gucu-hesaplama': ['paranın alım gücü hesaplama', 'geçmiş enflasyon hesaplama', 'tüfe ile para değeri'],
  'endeksleme-hesaplama': ['tüfe üfe endeksleme hesaplama', 'sözleşme fiyat farkı hesabı', 'karma enflasyon oranı'],
};

function otomatikHedefUret(t) {
  const id = t.id;
  if (OZEL_HEDEFLER[id]) return OZEL_HEDEFLER[id];

  // Hızlı okuma alt egzersizleri / çalışmaları
  if (id.startsWith('okuma-')) {
    const ad = t.title.toLocaleLowerCase('tr-TR');
    return [`${ad} hızlı okuma egzersizi`, 'göz kasları ve görme alanı', 'anlayarak hızlı okuma'];
  }

  // Günlük hesaplamalar (/hesaplamalar/...)
  const baz = t.title.replace(/\s*\(arşiv\)\s*/gi, '').replace(/\?/g, '').trim().toLocaleLowerCase('tr-TR');
  const kurallar = {
    'kelime-sayaci': ['kelime ve karakter sayacı', 'metin kelime sayısı hesaplama', 'boşluksuz karakter sayma'],
    'kus-dili': ['kuş dili çevirici', 'kuş dili dönüştürücü', 'eğlenceli metin çeviri'],
    'osmanlica': ['osmanlıca harf dönüştürücü', 'latinceden osmanlıcaya çeviri', 'osmanlı türkçesi klavye'],
    'ip-adresim': ['ip adresim nedir', 'genel ip adresi sorgulama', 'ipv4 ve ipv6 öğrenme'],
    'md5-sha1': ['md5 sha1 sha256 hesaplama', 'metin hash özeti üretme', 'kriptografik doğrulama aracı'],
    'rastgele-sayi': ['rastgele sayı üretici', 'kura ve çekiliş sayısı', 'aralık içi random sayı'],
    'tarih-farki': ['iki tarih arası gün hesaplama', 'tarih farkı hesaplama', 'yaş ve süre günü bulma'],
    'cin-takvimi': ['çin takvimi cinsiyet hesaplama', 'çin takvimine göre bebek cinsiyeti', 'anne yaşı gebelik ayı'],
    'klima-btu': ['klima btu hesaplama', 'oda metrekaresine göre klima', 'ideal klima kapasitesi hesabı'],
    'roma-rakamlari': ['roma rakamları çevirici', 'sayıyı roma rakamına çevirme', 'latin rakamları hesaplama'],
    'rus-takvimi': ['rus takvimi cinsiyet hesaplama', 'rus takvimiyle bebek tahmini', 'geleneksel takvim hesabı'],
    'cekilis': ['online çekiliş aracı', 'isim listesinden kura çekme', 'adil kazanan belirleme'],
    'parola-olusturma': ['güçlü parola oluşturucu', 'rastgele şifre üretici', 'güvenli şifre oluşturma'],
    'vki': ['vücut kitle indeksi hesaplama', 'boy kilo endeksi bki', 'ideal kilo hesaplama'],
    'gebelik-haftasi': ['gebelik haftası hesaplama', 'tahmini doğum tarihi hesabı', 'son adet tarihine göre gebelik'],
    'gunluk-kalori-ihtiyaci': ['günlük kalori ihtiyacı hesaplama', 'bazal metabolizma hızı', 'kilo alma verme kalorisi'],
    'gunluk-su-ihtiyaci': ['günlük su ihtiyacı hesaplama', 'kiloya göre günlük su', 'sağlıklı sıvı tüketimi'],
    'kan-grubu': ['bebek kan grubu hesaplama', 'anne baba kan grubu uyumu', 'olası kan grubu tahmini'],
    'sigara-maliyeti': ['sigara maliyeti hesaplama', 'bırakılan sigara tasarrufu', 'yıllık sigara masrafı'],
    'vucut-kan-hacmi': ['vücut kan hacmi hesaplama', 'nadler formülü kan miktarı', 'boy kiloya göre kan hacmi'],
    'burc': ['doğum tarihine göre burç', 'burç hesaplama ve yükselen', 'güneş burcu bulma'],
    'cin-burcu': ['çin burcu hesaplama', 'doğum yılına göre çin burcu', '12 hayvanlı çin takvimi'],
    'doga-burcu': ['doğa burcu hesaplama', 'ağaç ve doğa burçları', 'alternatif burç analizi'],
    'ders-notu': ['ders notu ortalaması hesaplama', 'vize final geçme notu', 'yüzlük sistem ders notu'],
    'lise-mezuniyet-puani': ['lise mezuniyet puanı hesaplama', 'diploma notu hesaplama', 'lise ortalama puan hesabı'],
    'obp': ['obp hesaplama', 'ortaöğretim başarı puanı', 'yks diploma ek puanı'],
    'takdir-tesekkur': ['takdir teşekkür hesaplama', 'karne ortalaması belgesi', 'e-okul takdir hesabı'],
    'universite-not-ortalamasi': ['üniversite gano agno hesaplama', 'kredili not ortalaması', 'dönemlik gpa hesaplama'],
    'ales-puani': ['ales puan hesaplama', 'ösym ales net ve puan', 'sözel sayısal eşit ağırlık ales'],
    'dgs-puani': ['dgs puan hesaplama', 'dikey geçiş net ve obp', 'önlisans tamamlama puanı'],
    'kpss-puani': ['kpss puan hesaplama', 'kpss lisans p3 p1 p2', 'gy gk netiyle kpss puanı'],
    'lys-puani': ['lys puan hesaplama', 'arşiv lys mf tm ts', 'eski ösym yerleştirme hesabı'],
    'teog-puani': ['teog puan hesaplama', 'arşiv teog yep puanı', 'merkezi sınav lise puanı'],
    'yds-puani': ['yds puan hesaplama', 'yökdil ve yds net hesabı', 'dil tazminatı düzey puanı'],
    'ygs-puani': ['ygs puan hesaplama', 'arşiv ygs 1-6 puanları', 'eski temel yeterlilik hesabı'],
    'altin': ['altın hesaplama', 'gram çeyrek yarım altın tutarı', 'anlık altın değeri hesaplama'],
    'basit-faiz': ['basit faiz hesaplama', 'günlük aylık yıllık basit faiz', 'anapara getiri hesabı'],
    'bilesik-faiz': ['bileşik faiz hesaplama', 'bileşik getiri ve birikim', 'faiz üstüne faiz hesabı'],
    'doviz': ['döviz hesaplama', 'dolar euro tl çevirici', 'kur çarpımı hesaplama'],
    'kredi-odeme-plani': ['kredi hesaplama ve ödeme planı', 'aylık taksit ve toplam faiz', 'kkdf bsmv dahil kredi'],
    'kredi-karti-gecikme-faizi': ['kredi kartı gecikme faizi hesaplama', 'asgari ödeme gecikme tutarı', 'akdi ve temerrüt kart faizi'],
    'kredi-refinansman': ['kredi refinansman hesaplama', 'kredi yapılandırma karlılık', 'erken kapama karşılaştırması'],
    'mevduat-faizi': ['mevduat faizi hesaplama', 'vadeli mevduat net getiri', 'stopaj sonrası mevduat kazancı'],
    'repo-getirisi': ['repo getirisi hesaplama', 'gecelik repo net kazancı', 'stopajlı repo faizi hesabı'],
    'yuzde': ['yüzde hesaplama', 'oran ve artış azalış yüzdesi', 'bir sayının yüzdesini bulma'],
    'kdv': ['kdv hesaplama', 'kdv dahil ve hariç tutar', 'yüzde 1 10 20 kdv hesabı'],
    'altin-oran': ['altın oran hesaplama', '1.618 phi oranı hesabı', 'uzun kısa kenar altın oran'],
    'desi': ['kargo desi hesaplama', 'en boy yükseklik desi formülü', 'kargo hacim ağırlığı'],
    'faktoriyel': ['faktöriyel hesaplama', 'n! değer hesabı', 'matematik faktöriyel aracı'],
    'inc': ['inç santimetre çevirici', 'ekran boyutu inç cm hesabı', 'inch to cm dönüştürücü'],
    'indirim': ['indirim hesaplama', 'yüzde indirimli fiyat bulma', 'iskonto ve tasarruf tutarı'],
    'karekok': ['karekök hesaplama', 'tam kare ve yaklaşık kök', 'matematik karekök aracı'],
    'kombinasyon': ['kombinasyon hesaplama', 'c(n,r) alt küme sayısı', 'olasılık kombinasyon hesabı'],
    'logaritma': ['logaritma hesaplama', 'taban ve doğal logaritma ln', 'log10 matematik hesabı'],
    'mil': ['mil kilometre çevirici', 'kara mili ve km dönüşümü', 'hız ve mesafe çevirici'],
    'obeb': ['ebob obeb hesaplama', 'en büyük ortak bölen bulma', 'iki sayının ebobu'],
    'okek': ['ekok okek hesaplama', 'en küçük ortak kat bulma', 'iki sayının ekoku'],
    'permutasyon': ['permütasyon hesaplama', 'p(n,r) sıralama sayısı', 'faktöriyel permütasyon aracı'],
    'kare-cevre-alan': ['kare alan ve çevre hesaplama', 'kenar uzunluğundan kare hesabı', 'geometri alan hesabı'],
    'dikdortgen-cevre-alan': ['dikdörtgen alan ve çevre hesaplama', 'iki kenardan alan bulma', 'dikdörtgen köşegen hesabı'],
    'daire-cevre-alan': ['daire alan ve çevre hesaplama', 'yarıçaptan daire alanı', 'pi formülü çember çevresi'],
    'gelir-vergisi': ['gelir vergisi dilimi hesaplama', '2026 vergi tarifesi hesabı', 'ücret dışı ve ücret vergi dilimi'],
    'issizlik-odenegi': ['işsizlik ödeneği hesaplama', 'işkur işsizlik maaşı tutarı', 'prim gününe göre ödenek süresi'],
  };
  if (kurallar[id]) return kurallar[id];
  return [baz, `${baz} aracı`, 'online hesaplama'];
}

const guncellenen = veri.araclar.map((t) => {
  const hedef = otomatikHedefUret(t).map((k) => k.trim()).filter(Boolean).slice(0, 3);
  if (hedef.length < 1 || hedef.length > 3) {
    throw new Error(`Geçersiz hedefAnahtarlar (${t.id}): ${JSON.stringify(hedef)}`);
  }
  // Mevcut arama keywords alanını temizce koruyup hedef anahtarları arama indeksinde öne al
  const parcalar = [
    ...hedef,
    ...String(t.keywords || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ];
  const goruldu = new Set();
  const tekil = [];
  for (const p of parcalar) {
    const kucuk = p.toLocaleLowerCase('tr-TR');
    if (goruldu.has(kucuk)) continue;
    goruldu.add(kucuk);
    tekil.push(p);
  }
  return {
    ...t,
    hedefAnahtarlar: hedef,
    keywords: tekil.slice(0, 12).join(', '),
  };
});

writeFileSync(yol, JSON.stringify({ ...veri, araclar: guncellenen }, null, 2) + '\n', 'utf8');
console.log(`Toplam ${guncellenen.length} araç hedefAnahtarlar (1..3) ile güncellendi.`);
