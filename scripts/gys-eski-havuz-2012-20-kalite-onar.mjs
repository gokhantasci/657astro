import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const edits = new Map([
  ['genelge-bigmgenelgeler-0369-76a47808', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre ÇİM konusunda eğitim verilmesi veya bilgilendirilmesi öngörülen kamu görevlileri arasında hangileri yer alır?',
    dogru: ['Öğretmenler', 'Sosyal çalışma görevlileri', 'Sağlık personeli', 'Din görevlileri', 'Kolluk görevlileri'],
    yanlis: ['İcra memurları', 'Vergi müfettişleri', 'Tapu sicil müdürleri', 'Gümrük muhafaza memurları', 'Belediye zabıta amirleri', 'Noterler'],
    oz: 'Çocuklarla ilgili alanlarda görev yapan öğretmen, sosyal çalışma görevlisi, sağlık personeli ve din görevlisi gibi kamu görevlileri ile kolluk görevlilerinin eğitilmesi veya bilgilendirilmesi öngörülür.',
  }],
  ['genelge-bigmgenelgeler-0370-e030c633', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre mülkî idare amirlerinin ÇİM işleyişine ilişkin görevleri hangileridir?',
    dogru: ['Mekân ve personel tahsisi dâhil gereken tedbirleri almak', 'Merkezin işleyişini takip etmek', 'Üçer aylık dönemler hâlinde rapor hazırlanmasını sağlamak', 'Raporları Kurula sunulmak üzere Sağlık Bakanlığına göndermek'],
    yanlis: ['Adli raporları bizzat düzenlemek', 'Cumhuriyet savcısı yerine ifade almak', 'Kurulun sekretaryasını yürütmek', 'ÇİM personelinin adli denetimini tek başına yapmak', 'Sağlık kurulu raporunu onaylamak', 'Genelge hükümlerini değiştirmek'],
    oz: 'Mülkî idare amiri gerekli yerel tedbirleri alır, işleyişi izler ve üçer aylık raporların Sağlık Bakanlığına gönderilmesini sağlar.',
  }],
  ['genelge-bigmgenelgeler-0371-c88d19c2', {
    page: 1,
    soru: '2012/20 sayılı Genelgeye göre ÇİM Yönetim ve Koordinasyon Kurulunda temsil edilen kurumlar hangileridir?',
    dogru: ['Adalet Bakanlığı', 'Aile ve Sosyal Politikalar Bakanlığı', 'İçişleri Bakanlığı', 'Millî Eğitim Bakanlığı', 'Diyanet İşleri Başkanlığı', 'Adli Tıp Kurumu Başkanlığı'],
    yanlis: ['Sayıştay Başkanlığı', 'Yüksek Seçim Kurulu', 'Rekabet Kurumu', 'Bankacılık Düzenleme ve Denetleme Kurumu', 'Türkiye Barolar Birliği', 'Yükseköğretim Kurulu'],
    oz: 'Kurul, Sağlık Bakanlığı Müsteşarı veya yardımcısının başkanlığında Genelgede sayılan bakanlık ve başkanlık temsilcilerinden oluşur.',
  }],
  ['genelge-bigmgenelgeler-0372-7528b98e', {
    page: 1,
    soru: '2012/20 sayılı Genelgeye göre Kurul toplantılarına davet edilebilecek kişi veya kuruluşlar hangileridir?',
    dogru: ['Yargıtay Başkanlığı temsilcisi', 'Hâkimler ve Savcılar Yüksek Kurulu temsilcisi', 'İlgili il Cumhuriyet başsavcılığı temsilcisi', 'Üniversite temsilcileri', 'Sivil toplum kuruluşu temsilcileri', 'Meslek birliği temsilcileri'],
    yanlis: ['Her ağır ceza mahkemesi başkanı zorunlu üye olarak', 'Her belediye başkanı zorunlu üye olarak', 'Bütün noterler zorunlu üye olarak', 'Tüm baro başkanları sürekli üye olarak', 'Her okul müdürü zorunlu üye olarak', 'Bütün özel hastane yöneticileri sürekli üye olarak'],
    oz: 'Genelgede sürekli üyelikten ayrı olarak yargı kurumları ile katkı sağlayabilecek kamu, üniversite, sivil toplum, meslek birliği, uluslararası kuruluş ve özel sektör temsilcilerinin davet edilebileceği belirtilir.',
  }],
  ['genelge-bigmgenelgeler-0373-dd58c2a0', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre cinsel istismar mağduru çocuklara ilişkin soruşturmalarda gözetilecek amaç ve ilkeler hangileridir?',
    dogru: ['Çocuğun etkin biçimde korunması', 'İkincil mağduriyetin önlenmesi', 'Adli ve tıbbi işlemlerin eğitimli kişilerce yapılması', 'Adli ve tıbbi işlemlerin tek seferde yapılmasının hedeflenmesi', 'İstismarı önleyici tedbirlerin alınması'],
    yanlis: ['Çocuğun farklı kurumlarda tekrar tekrar dinlenmesi', 'Adli ve tıbbi süreçlerin birbirinden koparılması', 'Gizliliğin kaldırılması', 'Her işlemin farklı tarihlerde yapılmasının zorunlu tutulması', 'Eğitimsiz personel görevlendirilmesi', 'Soruşturmanın belediyeye devredilmesi'],
    oz: 'Genelge, etkin koruma ve ikincil mağduriyetin önlenmesi için işlemlerin eğitimli kişilerce ve tek seferde yapılmasını esas alır.',
  }],
  ['genelge-bigmgenelgeler-0374-1518a76e', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre cinsel istismara maruz kalan çocuğa ilişkin sağlık kurulu hakkında hangileri doğrudur?',
    dogru: ['ÇİM veya uygun üniversite çocuk koruma birimi bünyesinde oluşturulabilir', 'Adli tıp mevzuatına uygun oluşturulur', 'İlgili uzmanlar kurulda yer alır', 'Çocuğun beden sağlığının bozulup bozulmadığına ilişkin rapor verebilir', 'Çocuğun ruh sağlığının bozulup bozulmadığına ilişkin rapor verebilir'],
    yanlis: ['Yalnız idari personelden oluşur', 'Belediye meclisi kararıyla kurulur', 'Sadece mali zarar hesabı yapar', 'Adli tıp mevzuatından bağımsız çalışır', 'Yalnız kolluk görevlilerinden oluşur', 'Çocuğun yeniden tekrar tekrar dinlenmesini amaçlar'],
    oz: 'Sağlık kurulu, adli tıp mevzuatına uygun biçimde ilgili uzmanlardan oluşturulur ve beden veya ruh sağlığının bozulup bozulmadığına ilişkin rapor verir.',
  }],
  ['genelge-bigmgenelgeler-0375-5058d5d8', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre ÇİM personelinin görev ve yetkilerine ilişkin düzenlemeler nasıl yapılır?',
    dogru: ['Sağlık Bakanlığı tarafından hazırlanır', 'ÇİM Yönetim ve Koordinasyon Kurulunun onayıyla yapılır', 'Hizmetlerde farklı uygulamalara yer vermeyecek standartlar gözetilir', 'Genelgede belirtilen hususlar esas alınır', 'Gerektiğinde Kurulca belirlenen esaslar dikkate alınır'],
    yanlis: ['Her ÇİM tarafından bağımsız hazırlanır', 'Yalnız belediye meclisinin onayıyla yürürlüğe girer', 'Cumhuriyet başsavcılığı tarafından tek başına hazırlanır', 'Standart bir uygulama aranmaz', 'Sağlık Bakanlığının hiçbir rolü yoktur', 'Kurul onayı kesinlikle aranmaz'],
    oz: 'Görev ve yetki düzenlemelerini Sağlık Bakanlığı hazırlar; Kurul onaylar ve hizmetlerin belirli standartlarda yürütülmesi sağlanır.',
  }],
  ['genelge-bigmgenelgeler-0376-e044f6fd', {
    page: 1,
    soru: '2012/20 sayılı Genelgeye göre Kurulun çalışma ve koordinasyonuna ilişkin hangileri doğrudur?',
    dogru: ['Kurula Sağlık Bakanlığı Müsteşarı veya yardımcısı başkanlık eder', 'Kurulun çalışma usul ve esaslarını Kurul belirler', 'Sekretarya hizmetlerini Sağlık Bakanlığı yürütür', 'Kararların uygulanmasının takibini Sağlık Bakanlığı yürütür', 'Kurumlar arası koordinasyonu Sağlık Bakanlığı yürütür'],
    yanlis: ['Kurula Yargıtay Başkanı zorunlu olarak başkanlık eder', 'Sekretaryayı her yıl başka bir belediye yürütür', 'Kurul kararlarının takibi Türkiye Barolar Birliğine aittir', 'Çalışma esaslarını her ÇİM ayrı belirler', 'Sağlık Bakanlığının koordinasyon görevi yoktur', 'Kurul yalnız adli personelden oluşur'],
    oz: 'Başkanlık, usul ve esasların belirlenmesi, sekretarya ile takip ve koordinasyon görevleri Genelgede açıkça paylaştırılmıştır.',
  }],
  ['genelge-bigmgenelgeler-0377-ce1a8b70', {
    page: 1,
    soru: '2012/20 sayılı Genelgede ÇİM kurulmasının temel amaçları arasında hangileri sayılmıştır?',
    dogru: ['Cinsel istismara uğramış çocukların ikincil örselenmesini asgariye indirmek', 'Adli işlemleri eğitimli kişilerin bulunduğu bir merkezde gerçekleştirmek', 'Tıbbi işlemleri eğitimli kişilerin bulunduğu bir merkezde gerçekleştirmek', 'Adli ve tıbbi işlemleri tek seferde gerçekleştirmeyi sağlamak'],
    yanlis: ['Çocuğu her kurumda ayrı ayrı dinlemek', 'Soruşturmayı sağlık personeline devretmek', 'Gizliliği kaldırmak', 'Yalnız idari istatistik üretmek', 'Çocuğun ailesini süreçten tamamen dışlamak', 'Adli ve tıbbi işlemleri birbirinden koparmak'],
    oz: 'ÇİM modeli, ikincil örselenmeyi azaltmak ve adli-tıbbi işlemleri eğitimli kişilerce tek merkezde ve tek seferde yürütmek için kurulmuştur.',
  }],
  ['genelge-bigmgenelgeler-0378-96f9f93f', {
    page: 1,
    soru: '2012/20 sayılı Genelgeye göre mağdur çocuğun yaşadığı travmayı şiddetlendirebilecek durumlar hangileridir?',
    dogru: ['Kolluk, adli merciler ve sağlık kurumlarınca ayrı ayrı değerlendirilmesi', 'Yaşadıklarını defalarca anlatmak zorunda bırakılması', 'Gizliliğin yeterince sağlanamaması', 'Görüşmecinin çocuğun ruhsal durumunu gözetebilecek eğitime sahip olmaması'],
    yanlis: ['İşlemlerin eğitimli kişilerce tek seferde yapılması', 'Gizliliğin korunması', 'Kurumlar arası koordinasyon sağlanması', 'Çocuğun ikincil mağduriyetinin önlenmesi', 'Uygun uzmanlardan sağlık kurulu oluşturulması', 'ÇİM personeline eğitim verilmesi'],
    oz: 'Genelge; tekrarlı değerlendirme ve anlatım, gizlilik eksikliği ve yetersiz eğitimli görüşmeciyi travmayı ağırlaştıran unsurlar olarak belirtir.',
  }],
  ['genelge-bigmgenelgeler-0379-788adbb0', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre üniversitelerdeki çocuk koruma birimi veya merkezlerinde soruşturma işlemi yapılabilmesi için hangileri aranır?',
    dogru: ['Sağlık Bakanlığının ÇİM işleyişine dair usul ve esaslarının dikkate alınması', 'Birimin veya merkezin tamamlanmış gerekli özelliklere sahip olması', 'Hâkimler ve Savcılar Yüksek Kurulu kararına uygun hareket edilmesi'],
    yanlis: ['Yalnız rektörün sözlü izni', 'Belediye meclisinin onayı', 'Baro başkanının görevlendirmesi', 'Sağlık Bakanlığı ölçütlerinin göz ardı edilmesi', 'Herhangi bir uzman bulunmaması', 'Soruşturmanın noter tarafından yürütülmesi'],
    oz: 'Üniversite birimlerinde işlem yapılabilmesi, ÇİM usul ve esaslarına uygun tamamlanmış özellikler ile ilgili Kurul kararına uyulmasına bağlanmıştır.',
  }],
  ['genelge-bigmgenelgeler-0380-b68e5128', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre ÇİM çalışmalarının yürütülmesi için ilgili kamu kurum ve kuruluşlarınca öncelikle sağlanacak destekler hangileridir?',
    dogru: ['Personel desteği', 'Araç desteği', 'Gereç desteği', 'Her türlü donanım desteği', 'İhtiyaç duyulan diğer destek ve yardımlar'],
    yanlis: ['Yalnız reklam bütçesi', 'Siyasi parti personeli', 'Özel amaçlı makam aracı tahsisi', 'Genelge dışı disiplin cezası', 'Çocuğun tekrar dinlenmesine yönelik ekip', 'Adli yetkinin belediyeye devri'],
    oz: 'İlgili kamu kurum ve kuruluşları personel, araç, gereç, donanım ve ihtiyaç duyulan diğer desteği öncelikle sağlar.',
  }],
  ['genelge-bigmgenelgeler-0381-65e23d2d', {
    page: 2,
    soru: '2012/20 sayılı Genelgeye göre mülkî idare amirlerince hazırlatılacak ÇİM raporları hakkında hangileri doğrudur?',
    dogru: ['Üçer aylık dönemler hâlinde hazırlanır', 'Uygulamadaki aksaklıkları içerir', 'Çözüm yollarını içerir', 'Kurula sunulmak üzere hazırlanır', 'Sağlık Bakanlığına gönderilir'],
    yanlis: ['Her gün hazırlanır', 'Yalnız personel isimlerini içerir', 'Doğrudan Yargıtaya gönderilir', 'Belediye meclisine sunulur', 'Aksaklıkların rapora yazılması yasaktır', 'Çözüm önerilerine yer verilmez'],
    oz: 'Raporlama üçer aylıktır; aksaklık ve çözüm yollarını içerir ve Kurula sunulmak üzere Sağlık Bakanlığına gönderilir.',
  }],
  ['genelge-bigmgenelgeler-0384-b0f6713f', {
    page: 1,
    soru: 'Bir çocuk, olayları farklı kurumlarda tekrar tekrar anlatmak zorunda kalmış ve kendisiyle görüşen personelin çocukla görüşme eğitimi bulunmadığı anlaşılmıştır. 2012/20 sayılı Genelgeye göre travmayı azaltmak için hangileri yapılmalıdır?',
    dogru: ['Adli ve tıbbi işlemler mümkün olduğunca tek seferde yürütülmelidir', 'Görüşmeler çocukla görüşme yeterliliğine sahip eğitimli kişilerce yapılmalıdır', 'Çocuğun gizliliği korunmalıdır', 'Kurumlar arasında koordinasyon sağlanmalıdır'],
    yanlis: ['Çocuk her kurumda yeniden dinlenmelidir', 'Görüşmecinin eğitimi önemsenmemelidir', 'Gizlilik kaldırılmalıdır', 'Adli ve tıbbi işlemler birbirinden tamamen koparılmalıdır', 'Süreç farklı tarihlere zorunlu olarak yayılmalıdır', 'Çocuğun ruhsal durumu dikkate alınmamalıdır'],
    oz: 'Tekrarlı anlatım, gizlilik yetersizliği ve eğitimsiz görüşmeci travmayı şiddetlendirir; ÇİM yaklaşımı bunları azaltmayı hedefler.',
  }],
]);

let updated = 0;
for (const question of questions) {
  const edit = edits.get(question.id);
  if (!edit) continue;
  question.soru = edit.soru;
  question.dogru = edit.dogru;
  question.yanlis = edit.yanlis;
  question.aciklama = `<b>Kaynak:</b> 2012/20 sayılı Çocuk İzlem Merkezi (ÇİM) Genelgesi — Sayfa ${edit.page}.<br><b>Hükmün özü:</b> ${edit.oz}<br><b>Doğru cevabın gerekçesi:</b> Doğru seçenekler Genelgenin açık düzenlemesini birlikte yansıtır; yanlış seçenekler Genelgede bulunmayan veya hükmün tersine sonuç doğuran ifadelerdir.<br><b>Aklında kalsın:</b> ÇİM; tek merkez, eğitimli personel, gizlilik ve koordinasyon.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
  question.madde = `2012/20 sayılı Genelge, Sayfa ${edit.page}`;
  question.maddeler = [{ kanun: 'adalet-genelge-2012-20', madde: `Sayfa ${edit.page}` }];
  question.guven = 100;
  question.genelgeCevapKapsami = 1;
  question.pasif = false;
  delete question.pasifNeden;
  question.denetimDurumu = 'resmi-kaynakla-dogrulandi';
  updated += 1;
}

if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ updated, multipleCorrect: edits.size, atLeastSixWrong: edits.size }, null, 2));
