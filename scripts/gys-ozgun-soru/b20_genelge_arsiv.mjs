// Adalet Bakanlığı arşiv genelgeleri (25/1, 27, 28/1, 161) soruları. Kaynak: src/content/belgeler/genelge/*.md
// Çalıştırma: node scripts/gys-ozgun-soru/b20_genelge_arsiv.mjs  (src/data/gys-sorular-genelge-arsiv.json dosyasını yeniden yazar)
import fs from 'node:fs';
const OUT = new URL('../../src/data/gys-sorular-genelge-arsiv.json', import.meta.url);
const URL_ = 'https://657.com.tr/adalet-bakanligi-genelgeleri/';
const G = {
  '25/1': "Adalet Bakanlığı 25/1 No'lu Resmi Yazışmalar Genelgesi’ne göre, ",
  27: "Adalet Bakanlığı 27 No'lu Adliyelerde ve Duruşmalarda Güvenlik ve Düzenin Sağlanması Genelgesi’ne göre, ",
  '28/1': "Adalet Bakanlığı 28/1 No'lu Kalem Hizmetlerinin Denetlenmesi Genelgesi’ne göre, ",
  161: "Adalet Bakanlığı 161 No'lu Şüpheli-Sanık Karar Takip Formları Genelgesi’ne göre, " };
const L = [];
const sayac = {};
const S = (no, seviye, soru, dogru, yanlis, acik) => {
  const k = String(no).replace('/', '-'); sayac[k] = (sayac[k] || 0) + 1;
  L.push({ id: `gen-arsiv-${k}-${String(sayac[k]).padStart(3, '0')}`, kanun: 'genelge', bolum: 'genelge:arsiv', seviye, tur: 'genelge',
    soru: G[no] + soru, dogru: [dogru], yanlis, kaynak: `Adalet Bakanlığı ${no} No'lu Genelge`, mevzuatUrl: URL_,
    aciklama: `${no} No'lu Genelge uyarınca ${acik}`, surum: '2025-08-20', maddeler: [{ kanun: 'genelge', madde: String(no) }] });
};

// 25/1
S('25/1','orta','merkez ve bağlı ilçe Cumhuriyet savcılarının Bakanlıkla olan yazışmaları aksi istenmedikçe hangi yolla yapılır?',
  'Bağlı bulundukları ağır ceza Cumhuriyet başsavcılığı aracılığıyla', ['Doğrudan Bakanlığa gönderilerek','Bölge adliye mahkemesi başkanlığı aracılığıyla','Hâkimler ve Savcılar Kurulu aracılığıyla','Baro başkanlığı aracılığıyla'],
  'merkez ve bağlı ilçe Cumhuriyet savcılarının Bakanlıkla olan yazışmaları, aksi istenmedikçe mutlaka bağlı bulundukları ağır ceza Cumhuriyet başsavcılığı aracılık edilerek yapılır.');
S('25/1','orta','Bakanlıkla yapılan yazışmalarda yazıyı imzalayan kişi hakkında hangi bilgilerin belirtilmesi gerekir?',
  'Adı, soyadı, unvanı, sicil numarası ve görev yeri', ['Yalnızca adı ve soyadı','Yalnızca unvanı ve görev yeri','Adı, soyadı ve T.C. kimlik numarası','Yalnızca sicil numarası'],
  'yazıyı imzalayanın adı, soyadı, unvanı, sicil numarası ve görev yeri belirtilir.');
S('25/1','zor','Cumhurbaşkanlığı, TBMM, Başbakanlık, Genelkurmay Başkanlığı, diğer bakanlıklar ve uluslararası kurumlarla yapılacak soruşturma kapsamı dışındaki yazışmalar nasıl yürütülür?',
  'Bakanlık aracı kılınmak suretiyle', ['Doğrudan ilgili kurumla','Bölge adliye mahkemesi aracılığıyla','Ağır ceza mahkemesi aracılığıyla','Valilik aracılığıyla'],
  'bu kurumlarla yapılacak ve soruşturma kapsamı dışında kalan yazışmalar Bakanlık aracı kılınmak suretiyle yerine getirilir.');
S('25/1','zor','Bakanlıktan gönderilen yazılara ilişkin zarflar kim tarafından açılır?',
  'Bizzat Cumhuriyet başsavcıları veya görevlendireceği bir Cumhuriyet savcısı tarafından ya da onların gözetiminde', ['Yalnızca yazı işleri müdürü tarafından','Yalnızca zabıt katibi tarafından','Yalnızca mübaşir tarafından','Yalnızca evrak memuru tarafından'],
  'zarflar bizzat Cumhuriyet başsavcıları veya görevlendireceği bir Cumhuriyet savcısı tarafından ya da onların gözetiminde açılır, geliş tarihi yazılır ve evrak ilgili birimlere havale edilir.');
S('25/1','kolay','resmi yazışmalar hangi yönetmelik hükümlerine uygun olarak yapılır?',
  'Resmi Yazışmalarda Uygulanacak Esas ve Usuller Hakkında Yönetmelik', ['Adli Yargı Yazı İşleri Yönetmeliği','Suç Eşyası Yönetmeliği','Ceza İnfaz Kurumları Yönetmeliği','Kamu Görevlileri Etik Davranış İlkeleri Yönetmeliği'],
  'resmi yazışmalar, 2/11/2004 tarihli Resmi Yazışmalarda Uygulanacak Esas ve Usuller Hakkında Yönetmelik hükümlerine uygun olarak yapılır.');
S('25/1','orta','Anayasa’ya göre hâkimler ve savcılar idari görevleri yönünden hangi makama bağlıdır?',
  'Adalet Bakanlığına', ['Yargıtay Başkanlığına','Danıştay Başkanlığına','Hâkimler ve Savcılar Kuruluna','Cumhurbaşkanlığına'],
  'Anayasa’nın 140. maddesinin altıncı fıkrası uyarınca hâkimler ve savcılar idari görevleri yönünden Adalet Bakanlığına bağlıdır.');

// 27
S(27,'orta','adliye binası içerisinde ve duruşma başladıktan sonra duruşma salonunda ses veya görüntülü kayıt ya da nakil olanağı sağlayan aletlerle ilgili hangisi doğrudur?',
  'Kullanılamaz; CMK 180/5 ve 196/4 hükümleri saklıdır', ['Mahkeme izni olmadan her zaman kullanılabilir','Yalnızca basın mensupları kullanabilir','Yalnızca avukatlar kullanabilir','Yalnızca kamuya açık duruşmalarda serbesttir'],
  'CMK 183 uyarınca adliye binası içerisinde ve duruşma başladıktan sonra duruşma salonunda her türlü sesli veya görüntülü kayıt veya nakil olanağı sağlayan aletler, CMK 180/5 ve 196/4 hükümleri saklı kalmak üzere kullanılamaz.');
S(27,'orta','duruşmanın düzenini sağlamak kimin görevidir?',
  'Mahkeme başkanı veya hâkim', ['Cumhuriyet savcısı','Zabıt katibi','Adliye güvenlik amiri','Baro temsilcisi'],
  'CMK 203 uyarınca duruşmanın düzeni mahkeme başkanı veya hâkim tarafından sağlanır.');
S(27,'zor','duruşmanın düzenini bozan kişi salondan çıkarılırken direnç gösterir veya karışıklıklara neden olursa ne yapılır?',
  'Yakalanır ve hâkim veya mahkeme kararıyla, avukatlar hariç, derhâl dört güne kadar disiplin hapsine konulabilir', ['Yalnızca uyarılır','Üç aya kadar hapis cezasına çevrilir','On güne kadar disiplin hapsine konulur','Yalnızca adli para cezası verilir'],
  'kişi yakalanır ve hâkim veya mahkeme tarafından, avukatlar hariç, derhâl dört güne kadar disiplin hapsine konulabilir.');
S(27,'zor','disiplin hapsi uygulaması hangi kişiler hakkında yapılmaz?',
  'Çocuklar ve avukatlar', ['Yalnızca kadınlar','Yalnızca 65 yaşını dolduranlar','Yalnızca tanıklar','Yalnızca sanıklar'],
  'CMK 203 uyarınca avukatlar hariç kişilere dört güne kadar disiplin hapsi verilebilir; çocuklar hakkında disiplin hapsi uygulanmaz.');
S(27,'orta','kapalı duruşmanın içeriği hakkında hangisi doğrudur?',
  'Hiçbir iletişim aracıyla yayımlanamaz', ['Mahkemenin izniyle yayımlanabilir','Yalnızca yazılı basında yayımlanabilir','Yalnızca duruşma bittikten sonra yayımlanabilir','Taraflar isterse yayımlanabilir'],
  'CMK 187 uyarınca kapalı duruşmanın içeriği hiçbir iletişim aracıyla yayımlanamaz.');
S(27,'orta','duruşmalarda düzeni sağlamak için adliye binalarında hangi tedbirler alınır?',
  'Bina içinde ve dışında gerekli güvenlik önlemleri alınır; düzeni bozan ve suç işleyenler hakkında kanuni işlemler yapılır', ['Yalnızca duruşma salonlarında önlem alınır','Güvenlik önlemi alınmaz','Yalnızca bina dışında önlem alınır','Yalnızca hâkimler için önlem alınır'],
  'adliye binalarında meydana gelebilecek olayların önlenmesi amacıyla bina içinde ve dışında gerekli güvenlik önlemleri alınır, düzeni bozan ve suç işleyenler hakkında gereken kanuni işlemler yapılır.');

// 28/1
S('28/1','zor','mahkemelerin kasa ve para hesabı ile icra ve iflas dairelerinin hesap ve işlemleri Cumhuriyet savcıları tarafından hangi aralıklarla denetlenir?',
  'Birincisi ocak ayında olmak üzere en az üç ayda bir; kuşku duyulduğunda derhâl', ['Yılda bir','Altı ayda bir','Her ay','Yalnızca şikâyet olduğunda'],
  'mahkemeler kasa ve para hesabı ile icra ve iflas daireleri hesap ve işlemleri birincisi ocak ayında olmak üzere en az üç ayda bir düzenli aralıklarla, kuşku duyulduğunda ise derhâl denetlenir.');
S('28/1','orta','mahkemeler ile icra ve iflas dairelerinin kasa ve para denetimlerinde ayrıca hangi hususun dikkate alınması gerekir?',
  'İşlemlerin UYAP üzerinden yürütülüp yürütülmediğinin', ['Hâkimin kıdem durumunun','Personelin yıllık izin durumunun','Bina yaşının','Dosyaların boyutunun'],
  'işlemlerin UYAP üzerinden yürütülüp yürütülmediği yapılacak denetimlerde dikkate alınır.');
S('28/1','orta','Cumhuriyet savcılığı kalem hizmetleri, emanet daireleri ve adalet kütüphaneleri kim tarafından denetlenir?',
  'Cumhuriyet savcısı tarafından', ['Yazı işleri müdürü tarafından','Baro başkanı tarafından','Mali işler müdürü tarafından','Bilgi işlem müdürü tarafından'],
  'Cumhuriyet savcılığı kalem hizmetleri ile emanet daireleri ve adalet kütüphaneleri Cumhuriyet savcısı tarafından yetkileri kapsamında uygun aralıklarla, kuşku duyulduğunda derhâl denetlenir.');
S('28/1','zor','suç eşyası ile ilgili işlemler kimin gözetim ve denetimi altında hangi birimce yürütülür?',
  'Cumhuriyet başsavcılığının sürekli gözetim ve denetimi altında adalet emanet dairesince', ['Mahkeme başkanının denetiminde yazı işleri müdürlüğünce','Kolluğun denetiminde muhafaza birimince','Bölge adliye mahkemesi denetiminde kalem müdürlüğünce','Hâkimler ve Savcılar Kurulu denetiminde arşivce'],
  'Suç Eşyası Yönetmeliği uyarınca suç eşyası ile ilgili işlemler Cumhuriyet başsavcılığının sürekli gözetim ve denetimi altında adalet emanet dairesince yürütülür.');
S('28/1','orta','icra ve iflas daireleri Cumhuriyet savcılarınca ne sıklıkla denetlenir?',
  'Yılda en az bir kez; ayrıca sürekli denetim altındadır', ['Beş yılda bir','Her ay','Yalnızca şikâyet üzerine','İki yılda bir'],
  'İcra ve İflas Kanunu Yönetmeliği uyarınca icra ve iflas daireleri Cumhuriyet savcılarınca yılda en az bir kez denetlenir ve Cumhuriyet savcılarının sürekli denetimi altındadır.');
S('28/1','orta','denetimler sırasında ilgili mevzuata aykırı işlemler tespit edilirse ne yapılır?',
  'Gereğine tevessül edilir', ['Denetim sonlandırılır','Yalnızca bir sonraki denetim beklenir','Bakanlığa bildirilmeden dosya kapatılır','İşlem olduğu gibi bırakılır'],
  'ilgili mevzuata aykırı olarak yapılan işlemlerin tespiti hâlinde gereğine tevessül edilir.');

// 161
S(161,'orta','şüpheli-sanık karar takip formu, yakalama emri formları ve gıyabi tutuklama kararları hangi ortamda düzenlenir?',
  'UYAP ortamında usulüne uygun ve eksiksiz bir şekilde', ['Yalnızca fiziki ortamda','KİHBİ sisteminde','Yalnızca kolluk sisteminde','Yalnızca el yazısıyla'],
  'karar takip formu, şüpheli veya sanık yakalama emri, hükümlü yakalama emri ve gıyabi tutuklama kararları UYAP ortamında usulüne uygun ve eksiksiz bir şekilde oluşturulur.');
S(161,'zor','soruşturma ve kovuşturmayı sona erdiren kesinleşmiş kararların soruşturmada görev alan kolluk birimlerine bildirilmesi nasıl yapılır?',
  '"Şüpheli-Sanık Karar Takip Formu"nun ilgili kolluğa gönderilmesi suretiyle', ['Kararın aslının posta ile gönderilmesiyle','Yalnızca sözlü bildirimle','Yalnızca gazetede ilanla','Bakanlık aracılığıyla'],
  '5320 sayılı Kanunun 16. maddesi gereği kesinleşmiş kararlar Şüpheli-Sanık Karar Takip Formunun ilgili kolluğa gönderilmesi şeklinde bildirilir.');
S(161,'zor','1/1/2012 tarihinden sonra çıkarılan yakalama emirleri bakımından hangi sistem esas alınır?',
  'Yalnızca UYAP', ['Yalnızca KİHBİ','KİHBİ ve UYAP eşit değerde','Fiziki dosya','Kolluk kayıtları'],
  '1/1/2012 tarihinden sonra çıkarılan yakalamalar için yalnızca UYAP esas alınır; öncesi için KİHBİ ve UYAP ortak incelenir.');
S(161,'orta','UYAP’a işlenen gıyabi tutuklama kararları ve yakalama emirleri hangi kriterlere göre takip edilir ve denetlenir?',
  '"Suçun işlendiği yer", "nüfusa kayıtlı olunan yer" ve "ikâmet edilen yer" kriterlerine göre', ['Yalnızca suç türüne göre','Yalnızca hâkimin sicil numarasına göre','Yalnızca yakalama tarihine göre','Yalnızca mahkeme adına göre'],
  'gıyabi tutuklama kararları ve yakalama emirleri suçun işlendiği yer, nüfusa kayıtlı olunan yer ve ikâmet edilen yer kriterlerine göre takip edilir ve sistem üzerinden arananlar raporu alınarak denetlenir.');
S(161,'zor','diğer mahkemelerden yazılan talimatlar ikmal edildikten sonra serbest bırakılması gereken kişilerin UYAP’taki yakalama emirleri ve gıyabi tutuklama müzekkereleri hakkında ne yapılır?',
  'İşlemi yapan adli makam tarafından derhâl kaldırılır', ['Esas mahkemesince kaldırılması beklenir','Bir ay sonra kendiliğinden düşer','Kolluğun kaldırması beklenir','Yeni bir talimat beklenir'],
  'talimat ikmal edildikten sonra serbest bırakılması gerekenlerin müzekkereleri ve emirleri, esas mahkemesince kaldırılacağı düşünülmeksizin işlemi yapan adli makam tarafından derhâl kaldırılarak mağduriyetlere sebebiyet verilmez.');
S(161,'orta','hükümlü hakkındaki hapis cezasının infazı için şartları oluştuğunda yakalama emrini kim çıkarır?',
  'Cumhuriyet savcısı', ['Sulh ceza hâkimi','Ceza infaz kurumu müdürü','Kolluk amiri','İnfaz hâkimi'],
  '5275 sayılı Kanunun 19. maddesi uyarınca hükümlü hakkındaki cezanın infazı için şartlar oluştuğunda Cumhuriyet savcısı tarafından yakalama emri çıkarılır.');
S(161,'orta','kaçak hakkında yokluğunda tutuklama kararı verilebileceğini hangi kanun maddesi düzenler?',
  'CMK m.248/5', ['CMK m.90','CMK m.94','CMK m.38/A','CMK m.183'],
  'Ceza Muhakemesi Kanunu’nun 248. maddesinin beşinci fıkrası, kaçak hakkında yokluğunda tutuklama kararı verilebileceğini düzenler.');

for (const s of L) {
  const hepsi = [...s.dogru, ...s.yanlis];
  if (s.yanlis.length < 4 || new Set(hepsi).size !== hepsi.length) throw new Error('şık hatası ' + s.id);
}
fs.writeFileSync(OUT, JSON.stringify(L, null, 2) + '\n');
console.log(L.length, 'arşiv genelge sorusu yazıldı');
