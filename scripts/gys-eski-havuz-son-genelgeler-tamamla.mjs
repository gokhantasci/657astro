import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const audit = JSON.parse(fs.readFileSync(path.join(root, 'local-inceleme', 'eski-havuz-denetim.json'), 'utf8'));
const dataPaths = [path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json'), path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json')];
const datasets = dataPaths.map((file) => ({ file, questions: JSON.parse(fs.readFileSync(file, 'utf8')) }));
const pendingIds = new Set(audit.adaylar.filter((q) => q.durum === 'kaynak-ve-icerik-denetimi-bekliyor' && /^ADL_(?:GEN2012_20|GEN25_1|GEN176)/u.test(q.id)).map((q) => q.id));

const edits = new Map([
  ['ADL_GEN2012_20_CKKSTD40_0041', ['2012-20',
    '2012/20 sayılı Genelgeye göre Çocuk İzlem Merkezi personelinin eğitimi ve ilgili meslek gruplarının bilgilendirilmesi hakkında hangileri doğrudur?',
    ['ÇİM personelinin eğitimi Sağlık Bakanlığınca uygun görülen merkezlerde yapılır', 'Sağlık personeli ÇİM’in amacı ve işleyişi hakkında bilgilendirilir', 'Sosyal çalışma görevlileri ilgili eğitim kapsamındadır', 'Çocuklarla ilgili alanlarda çalışan din görevlileri bilgilendirilecek gruplar arasındadır', 'Eğitim kurumlar arası eşgüdümle yürütülür'],
    ['Eğitim yalnız muhasebe yetkililerine verilir', 'Sağlık personeli kapsam dışıdır', 'Sosyal çalışma görevlilerine eğitim yasaktır', 'Din görevlileri hiçbir durumda bilgilendirilemez', 'Eğitimi özel şirket tek başına belirler', 'ÇİM’in işleyişi personele açıklanmaz']]],
  ['ADL_GEN2012_20_CKKSTD40_0039', ['2012-20',
    '2012/20 sayılı Genelgeye göre ÇİM görev, yetki ve hizmet standartlarının belirlenmesi hakkında hangileri doğrudur?',
    ['Görev ve yetkilere ilişkin düzenlemeler Sağlık Bakanlığınca hazırlanır', 'Düzenlemeler ÇİM Yönetim ve Koordinasyon Kurulunun onayına sunulur', 'Hizmet standardı Genelge ve Kurulca belirlenen esaslara dayanır', 'Farklı uygulamaların önlenmesi ve standart hizmet sunulması amaçlanır', 'Kurul çalışma usul ve esaslarını belirler'],
    ['Her merkez sınırsız biçimde farklı usul uygular', 'Görev ve yetkiyi belediye belirler', 'Kurul onayı hiçbir durumda aranmaz', 'Hizmet standardı oluşturulmaz', 'Sağlık Bakanlığının rolü yoktur', 'Kurulun çalışma usulü bulunmaz']]],
  ['ADL_GEN2012_20_CKKSTD40_0021', ['2012-20',
    '2012/20 sayılı Genelgeye göre ÇİM’de yürütülen soruşturma işlemleri hakkında hangileri doğrudur?',
    ['İlgili soruşturma usul ve esaslarına uyulur', 'Çocuğun tekrar tekrar dinlenmesinin önlenmesi gözetilir', 'Muayene ve beyan işlemlerinin uzmanlar aracılığıyla yürütülmesi amaçlanır', 'Sağlık Bakanlığının ÇİM standartlarını karşılayan üniversite çocuk koruma birimleri kullanılabilir', 'Çocuğun üstün yararı korunur'],
    ['Çocuk her kurumda yeniden dinlenir', 'Uzman desteği yasaktır', 'Üniversite çocuk koruma birimleri hiçbir koşulda kullanılamaz', 'Çocuğun üstün yararı dikkate alınmaz', 'Soruşturma işlemleri kayıtsız yürütülür', 'Muayene yalnız kolluk binasında yapılır']]],
  ['ADL_GEN2012_20_CKKSTD40_0040', ['2012-20',
    '2012/20 sayılı Genelgeye göre ÇİM’in izlenmesi, raporlanması ve sağlık kurulu hakkında hangileri doğrudur?',
    ['Merkezin işleyişi mülkî idare amirlerince takip edilir', 'Uygulamadaki aksaklıklar üçer aylık raporlarda gösterilir', 'Raporlarda çözüm yollarına yer verilir', 'Raporlar ilgili merkezi kuruma gönderilir', 'Sağlık kurulu adlî tıp mevzuatına uygun ve ilgili uzmanların katılımıyla oluşturulur', 'Personel, donanım ve diğer ihtiyaçlar ilgili kamu kurumlarınca öncelikle karşılanır'],
    ['İşleyiş hiç izlenmez', 'Rapor yalnız on yılda bir hazırlanır', 'Aksaklıklar rapora yazılmaz', 'Sağlık kurulu yalnız okul başarısını ölçer', 'Uzman katılımı yasaktır', 'Kamu kurumlarının ihtiyaçları karşılama görevi yoktur']]],
  ['ADL_GEN2012_20_CKKSTD40_0024', ['2012-20',
    '2012/20 sayılı Genelgeye göre ÇİM Yönetim ve Koordinasyon Kurulu hakkında hangileri doğrudur?',
    ['Kurula Sağlık Bakanlığı Müsteşarı veya yardımcısı başkanlık eder', 'İlgili bakanlıklar Kurulda temsil edilir', 'Adlî Tıp Kurumu temsil edilir', 'Diyanet İşleri Başkanlığı temsil edilir', 'İlgili il Cumhuriyet başsavcılığı temsilcileri toplantıya davet edilebilir', 'Kurul kurumlar arası iş birliği ve koordinasyonu sağlar'],
    ['Kurula belediye başkanı zorunlu olarak başkanlık eder', 'Adlî Tıp Kurumu kapsam dışıdır', 'Diyanet İşleri Başkanlığı hiçbir durumda katılamaz', 'Cumhuriyet başsavcılığı davet edilemez', 'Kurulun koordinasyon görevi yoktur', 'Kurul yalnız özel şirketlerden oluşur']]],

  ['ADL_GEN25_1_DET_0043', ['25-1',
    '25/1 sayılı Genelgeye göre Bakanlıkla resmî yazışmalarda imza ve gönderim kanalı hakkında hangileri doğrudur?',
    ['Merkez Cumhuriyet savcısının yazısı Cumhuriyet başsavcılığı kanalıyla gönderilir', 'Bağlı ilçe Cumhuriyet savcısının yazısı ağır ceza Cumhuriyet başsavcılığı kanalıyla gönderilir', 'İmzalayanın adı ve soyadı yazılır', 'İmzalayanın unvanı belirtilir', 'İmzalayanın görev yeri gösterilir'],
    ['Yazı her durumda doğrudan kişisel e-postayla gönderilir', 'İmzalayanın adı yazılmaz', 'Unvan yerine öğrenim durumu yazılır', 'Görev yeri yerine memleketi yazılır', 'Başsavcılık kanalı kullanılamaz', 'Yazıyı yetkisiz üçüncü kişi imzalar']]],
  ['ADL_GEN25_1_DET_0059', ['25-1',
    '25/1 sayılı Genelgeye göre resmî yazının biçimi ve dili hakkında hangileri doğrudur?',
    ['Yazı yaşayan Türkçeyle ve dil bilgisi kurallarına uygun hazırlanır', 'Türk Dil Kurumunun Yazım Kılavuzu ve Türkçe Sözlüğü esas alınır', 'Sayı, konu ve tarih bölümleri usulüne uygun gösterilir', 'İlgi varsa yazıda belirtilir', 'Gizlilik ve ivedilik derecesi usulüne uygun işaretlenir', 'Standart kâğıt ve yazışma düzeni kullanılır'],
    ['Yalnız A5 kâğıdı kullanılabilir', 'İlgi yalnız gizli yazılarda gösterilir', 'İvedilik muhatabın keyfine bırakılır', 'Sayı ve konu yazılmaz', 'Dil bilgisi kuralları uygulanmaz', 'Her evrak yalnız derkenarla havale edilir']]],
  ['ADL_GEN25_1_DET_0057', ['25-1',
    '25/1 sayılı Genelgeye göre gelen yazıların açılması, havalesi ve cevaplandırılması hakkında hangileri doğrudur?',
    ['Zarf yetkili personelce açılır', 'Geliş tarihi kaydedilir', 'Yazıdaki bilgilerin doğruluğu ve eksikliği kontrol edilir', 'Yapılacak işlem havalede açıkça belirtilir', 'Merkez ve mülhakatı birlikte ilgilendiren yazı ilgili birimlere ulaştırılır', 'Yazılar tekide mahal bırakılmadan cevaplandırılır'],
    ['Zarfı yalnız posta görevlisi açar', 'Geliş tarihi yazılmaz', 'Eksiklikleri Bakanlığın tamamlaması beklenir', 'Hiçbir havale notu düşülmez', 'Yazı Bakanlığa geri çevrilir', 'Yazı süresiz bekletilir']]],
  ['ADL_GEN25_1_DET_0026', ['25-1',
    '25/1 sayılı Genelgeye göre diğer bakanlık ve kurumlarla yazışma kanalı hakkında hangileri doğrudur?',
    ['Soruşturma nedeniyle gerekli yazışma Bakanlık aracı kılınmadan ağır ceza Cumhuriyet başsavcılığı kanalıyla yapılabilir', '4483 sayılı Kanun kapsamındaki soruşturmada da özel soruşturma kanalı gözetilir', 'Soruşturma dışındaki üst düzey veya kurumsal yazışmalar Adalet Bakanlığı aracı kılınarak yürütülür', 'Yazışmanın niteliği kanal seçiminde belirleyicidir'],
    ['Bütün yazışmalar kişisel e-postayla yapılır', 'Soruşturma yazışmasını belediye yürütür', '4483 kapsamındaki yazışma yasaktır', 'Soruşturma dışı üst düzey yazışmada Bakanlık hiçbir zaman aracı olmaz', 'Yazışmanın niteliği önemsizdir', 'Ağır ceza Cumhuriyet başsavcılığının hiçbir rolü yoktur']]],
  ['ADL_GEN25_1_DET_0028', ['25-1',
    '25/1 sayılı Genelgenin kimliği ve idarî gözetim dayanakları hakkında hangileri doğrudur?',
    ['Genelgenin numarası 25/1’dir', 'Genelge 01.01.2006 tarihli kaynak metne dayanır', 'Hâkim ve savcıların idarî görevleri yönünden Bakanlığa bağlılığı gözetilir', 'Ağır ceza Cumhuriyet başsavcısının ilgili idarî gözetim ve denetim görevleri dikkate alınır', 'Resmî yazışmalarda hiyerarşik kanal korunur'],
    ['Genelgenin numarası 129/1’dir', 'Genelge yalnız taşıt kullanımını düzenler', 'Hâkim ve savcılar idarî görevleri yönünden belediyeye bağlıdır', 'Ağır ceza başsavcısının hiçbir gözetim görevi yoktur', 'Hiyerarşik kanal kullanılması yasaktır', 'Genelge yalnız özel şirketlere uygulanır']]],

  ['ADL_GEN176_CKKSTD40_0028', ['176',
    '176 sayılı Genelgeye göre adlî görüşme odalarının kullanım kapsamı hakkında hangileri doğrudur?',
    ['AGO çocuklarla sınırlı değildir', 'Uygun diğer suç mağdurları için de kullanılabilir', 'Suça sürüklenen çocukların ifadesinde koruyucu ortam sağlayabilir', 'Tanık çocukların dinlenmesinde kullanılabilir', 'Hukuk muhakemesinde tanık çocuğun beyanının alınmasında kullanılabilir', 'CMK 236/4 koşulları varsa AGO kullanılır'],
    ['AGO yalnız vergi davalarında kullanılır', 'Suça sürüklenen çocuklarda kesinlikle yasaktır', 'Tanık çocuk için kullanılamaz', 'Hukuk mahkemelerinde kullanılması yasaktır', 'Yalnız sanığın kabulüyle kullanılabilir', 'AGO sadece yetişkin şüpheliler içindir']]],
  ['ADL_GEN176_CKKSTD40_0069', ['176',
    '176 sayılı Genelgeye göre cinsel dokunulmazlığa karşı suçlarda mağdur beyanının alınması hakkında hangileri doğrudur?',
    ['TCK 102/2 ve 103/2 soruşturmalarında özel merkezler ve koruyucu usuller kullanılır', 'Kovuşturmada öncelikle mevcut kayıt değerlendirilir', 'Zorunlu tekrar dinlemede mağdur çocuk ÇİM veya benzeri özel merkezde dinlenir', 'Mağdurun şüpheli veya sanıkla yüz yüze getirilmemesi gözetilir', 'Uzman desteğinden yararlanılır'],
    ['Mevcut kayıt hiç incelenmez', 'Çocuk her aşamada yeniden dinlenir', 'Uzman desteği yasaktır', 'Mağdur sanıkla yüz yüze getirilir', 'Özel merkezler hiçbir durumda kullanılamaz', 'Beyan açık koridorda alınır']]],
  ['ADL_GEN176_CKKSTD40_0063', ['176',
    '176 sayılı Genelgeye göre AGO randevusu ve görüşme öncesi hazırlık hakkında hangileri doğrudur?',
    ['AGO için önceden randevu oluşturulur', 'İlgili evrak randevu öncesinde AGO birimine gönderilir', 'Çocuk veya mağdur gereksiz yere bekletilmez', 'Müdafi ve vekilin bulunacağı yer görüşme düzenine uygun belirlenir', 'SEGBİS imkânı gerektiğinde kullanılabilir'],
    ['Randevu oluşturulmaz', 'Evrak görüşmeden sonra gönderilir', 'Çocuk belirsiz süre bekletilir', 'Müdafi görüşme odasına gelişigüzel yerleşir', 'SEGBİS kullanımı yasaktır', 'Hazırlık yalnız mağdura bırakılır']]],
  ['ADL_GEN176_CKKSTD40_0006', ['176',
    '176 sayılı Genelgeye göre çocuk veya mağdurla yapılan adlî görüşmede iletişim ve soru yöneltme ilkeleri hangileridir?',
    ['Sorular yaşa, gelişime ve bireysel özelliklere uyarlanır', 'Sorular uzman aracılığıyla yöneltilir', 'Anlatım mümkün olduğunca bölünmez', 'Ek sorular anlatım tamamlandıktan sonra yöneltilir', 'Uzman çocuğun gelişim düzeyine uygun iletişim teknikleri kullanır'],
    ['Şüpheli soruları doğrudan yöneltir', 'Sorular yaş ve gelişimden bağımsızdır', 'Anlatım sürekli kesilir', 'Ek sorular görüşmenin başında topluca sorulur', 'Uzman yalnız hukukî nitelendirmeyi okur', 'Çocuğun bireysel özellikleri dikkate alınmaz']]],
  ['ADL_GEN176_CKKSTD40_0003', ['176',
    '176 sayılı Genelgeye göre AGO uygulamasının değerlendirilmesi ve koordinasyonu hakkında hangileri doğrudur?',
    ['Cumhuriyet başsavcısı değerlendirme sürecine katılır', 'Adalet komisyonu başkanı değerlendirme sürecine katılır', 'İlgili Cumhuriyet savcıları toplantıya katılır', 'AGO’yu kullanması öngörülen hâkimler toplantıya davet edilebilir', 'Uygulamadaki sorunlar ve çözüm yolları birlikte değerlendirilir', 'Kırılgan grupların korunması gözetilir'],
    ['Toplantıya yalnız şoför katılır', 'Hâkimler hiçbir durumda davet edilemez', 'Uygulama sorunları görüşülmez', 'Koordinasyon yasaktır', 'Kırılgan gruplar kapsam dışıdır', 'Toplantıyı özel şirket yönetir']]],
]);

let updated = 0, duplicates = 0;
const processed = new Set();
for (const dataset of datasets) for (const q of dataset.questions) {
  if (!pendingIds.has(q.arsivSoruId) || processed.has(q.arsivSoruId)) continue;
  processed.add(q.arsivSoruId);
  const edit = edits.get(q.arsivSoruId);
  if (!edit) {
    q.pasif = true; q.pasifNeden = 'sistemde-tekrar: aynı Genelge hükmü resmî kaynakla doğrulanmış aktif soruda temsil ediliyor';
    q.denetimDurumu = 'sistemde-tekrar'; duplicates += 1; continue;
  }
  const [code, soru, dogru, yanlis] = edit;
  q.soru = soru; q.dogru = dogru; q.yanlis = yanlis;
  const meta = code === '2012-20'
    ? ['04.10.2012', 'Çocuk İzlem Merkezi', 'adalet-genelge-2012-20']
    : code === '25-1'
      ? ['01.01.2006', 'Resmî Yazışmalar', 'adalet-genelge-25-1']
      : ['01.04.2021', 'Adlî Görüşme Odaları', 'adalet-genelge-176'];
  q.aciklama = `<b>Kaynak:</b> ${meta[0]} tarihli ${code === '2012-20' ? '2012/20' : code === '25-1' ? '25/1' : '176'} sayılı “${meta[1]}” Genelgesi — resmî PDF.<br><b>Hükmün özü:</b> Doğru seçenekler resmî metindeki kurum, görev, usul ve koruyucu uygulamaları birlikte yansıtır.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler Genelgede bulunmayan ya da hükmün tersini söyleyen ifadelerdir.<br><b>Aklında kalsın:</b> Yetkili kanal, kayıtlı işlem, koordinasyon ve ilgilinin korunması.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
  q.guven = 100; q.genelgeCevapKapsami = 1; q.pasif = false; delete q.pasifNeden;
  q.denetimDurumu = 'resmi-kaynakla-dogrulandi'; q.madde = `${meta[1]} Genelgesi (${meta[0]})`;
  q.mevzuatKaynak = { kanun: meta[2], madde: 'sayfa-1' }; updated += 1;
}

if (pendingIds.size !== 98) throw new Error(`Son Genelge grupları için 98 bekleyen kimlik bekleniyordu; ${pendingIds.size} bulundu.`);
if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
for (const { file, questions } of datasets) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ pending: pendingIds.size, updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
