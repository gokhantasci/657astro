import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eski-havuz-imported.json');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const fixes = {
  'genelge-bigmgenelgeler-0019-7b44d129': {
    soru: '176 sayılı Adli Görüşme Odaları Genelgesine göre, TCK m. 103/2 kapsamındaki kovuşturmada mağdur çocuğun yeniden dinlenmesi zorunluysa beyanın alınacağı uygun yer hangisidir?',
    dogru: ['Çocuk İzlem Merkezi veya benzeri özel merkez'],
    yanlis: ['Sanıkla yüz yüze getirileceği duruşma salonu', 'Herhangi bir kolluk ifade odası', 'Noterlik işlem salonu', 'Ceza infaz kurumu görüşme odası', 'Adliye arşiv birimi', 'Baro yönetim kurulu salonu'],
    aciklama: '<b>Kaynak:</b> 176 sayılı Genelge, 7 numaralı düzenleme.<br><b>Gerekçe:</b> TCK m. 103/2 kapsamındaki kovuşturmada mağdur çocuğun yeniden dinlenmesi zorunlu olduğunda beyanın ÇİM veya benzeri özel merkezlerde alınmasına özen gösterilir. Amaç ikincil örselenmeyi azaltmaktır.'
  },
  'genelge-bigmgenelgeler-0042-c34e6791': {
    soru: '176 sayılı Adli Görüşme Odaları Genelgesine göre, yıllık AGO değerlendirme toplantısına hangi hâkimler davet edilir?',
    dogru: ["AGO'yu kullanması öngörülen hâkimler"],
    yanlis: ['Adliyedeki bütün hâkimler', 'Yalnız icra mahkemesi hâkimleri', 'Yalnız ticaret mahkemesi hâkimleri', 'Başka adliyelerde görevli tüm hâkimler', 'Emekli hâkimlerin tamamı', 'Sadece nöbetçi sulh ceza hâkimi'],
    aciklama: '<b>Kaynak:</b> 176 sayılı Genelge, 20 numaralı düzenleme.<br><b>Gerekçe:</b> Yıllık değerlendirme toplantısına AGO’yu kullanması öngörülen hâkimler davet edilir. Düzenleme, tüm hâkimlerin kendiliğinden katılımını öngörmez.'
  },
  'genelge-bigmgenelgeler-0044-861303f1': {
    soru: '176 sayılı Adli Görüşme Odaları Genelgesine göre, AGO hukuk yargılamasında hangi amaçla kullanılabilir?',
    dogru: ['Çocukların tanık olarak beyanlarının alınması'],
    yanlis: ['Ticari defterlerin bilirkişi tarafından incelenmesi', 'Taşınmaz keşfinin uzaktan yapılması', 'Noterlik belgelerinin tasdik edilmesi', 'İcra satış ilanının hazırlanması', 'Adli sicil kaydının düzeltilmesi', 'Harç tahsilatının gerçekleştirilmesi'],
    aciklama: '<b>Kaynak:</b> 176 sayılı Genelge, 10 numaralı düzenleme.<br><b>Gerekçe:</b> AGO, hukuk muhakemesinde çocukların duruşma sırasında tanık olarak beyanlarının alınmasında kullanılabilir.'
  },
  'genelge-bigmgenelgeler-0172-c60c1c06': {
    soru: '154/2 sayılı Genelgeye göre, 7406 sayılı Kanunla kadına karşı işlenmesi cezada artırım nedeni yapılan suçlardan biri hangisidir?',
    dogru: ['Tehdit'],
    yanlis: ['Taksirle öldürme', 'Hırsızlık', 'Dolandırıcılık', 'Güveni kötüye kullanma', 'İmar kirliliğine neden olma', 'Taksirle yaralama'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, giriş bölümü.<br><b>Gerekçe:</b> Genelgede; kasten öldürme, kasten yaralama, işkence, eziyet ve tehdit suçlarının kadına karşı işlenmesinin cezada artırım nedeni yapıldığı belirtilir.'
  },
  'genelge-bigmgenelgeler-0198-e326fb49': {
    soru: '154/2 sayılı Genelgeye göre, vekili bulunmayan mağdur veya şikâyetçiye barodan avukat görevlendirilmesini isteme hakkı hangi suçlarda hatırlatılır? Birden fazla seçenek işaretleyiniz.',
    dogru: ['Cinsel saldırı', 'Çocukların cinsel istismarı', 'Israrlı takip', 'Kadına karşı kasten yaralama', 'İşkence', 'Eziyet', 'Alt sınırı beş yıldan fazla hapis gerektiren suçlar'],
    yanlis: ['Trafik güvenliğini tehlikeye sokmanın bütün hâlleri', 'Basit hakaretin bütün hâlleri', 'Taksirle yaralamanın bütün hâlleri', 'İmar kirliliğine neden olmanın bütün hâlleri', 'Kabahat niteliğindeki bütün fiiller', 'Disiplin cezası gerektiren bütün eylemler'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, sayfa 2 ve 4 numaralı düzenleme.<br><b>Gerekçe:</b> Genelge, belirtilen suçlarda vekili olmayan mağdur veya şikâyetçiye barodan avukat görevlendirilmesini isteme hakkının hatırlatılmasını ister.'
  },
  'genelge-bigmgenelgeler-0265-d823ddf6': {
    soru: '154/2 sayılı Genelgeye göre; akıl hastalığı, akıl zayıflığı veya madde bağımlılığı nedeniyle toplum için tehlike oluşturan kişi hakkında hangi makama bildirim yapılır?',
    dogru: ['İlgili vesayet makamına'],
    yanlis: ['Yer barosu başkanlığına', 'Noterler birliği başkanlığına', 'Belediye encümenine', 'İcra müdürlüğüne', 'Vergi dairesine', 'Tapu müdürlüğüne'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, 16 numaralı düzenleme.<br><b>Gerekçe:</b> Toplum için tehlike oluşturan kişi hakkında TMK m. 432 ve devamı uyarınca gereği için ilgili vesayet makamına bildirim yapılır.'
  },
  'genelge-bigmgenelgeler-0276-0de39f8f': {
    soru: '154/2 sayılı Genelgeye göre, 6284 sayılı Kanun uyarınca verilen tedbir kararlarının uygulanmasına ilişkin doğru ifadeleri işaretleyiniz.',
    dogru: ['Tedbir kararı verildiği anda uygulanabilir.', 'Kararın tefhim veya tebliğ edilememesi infaza engel olmaz.', 'Karara itiraz edilmesi infaza engel olmaz.'],
    yanlis: ['Tedbir kararı ancak kesinleşince uygulanabilir.', 'Tedbir kararı tebliğden üç gün sonra uygulanabilir.', 'Karara itiraz edilmesi infazı kendiliğinden durdurur.', 'Tefhim yapılamazsa karar hükümsüz hâle gelir.', 'Uygulama için karşı tarafın yazılı kabulü gerekir.', 'İnfaz için ayrıca noter onayı alınır.'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, 19 numaralı düzenleme.<br><b>Gerekçe:</b> Tedbir kararları verildiği anda uygulanabilir; tefhim veya tebliğ edilememesi ya da karara itiraz edilmesi infaza engel değildir.'
  },
  'genelge-bigmgenelgeler-0298-0e8ae1ba': {
    soru: '154/2 sayılı Genelgeye göre, tedbir kararının ihlali sürecine ilişkin doğru ifadeleri işaretleyiniz.',
    dogru: ['Tebliğ evrakında aykırılık hâlinde zorlama hapsi uygulanacağı ihtarı yer almalıdır.', 'Kolluğun tebliğ tutanağında tebliğ tarihi ve saati açıkça yazılmalıdır.', 'Mağdurun rızasıyla alınan ilgili telefon ekran görüntüleri ihlal tutanağına eklenebilir.'],
    yanlis: ['Zorlama hapsi için tebliğde ihtar bulunması aranmaz.', 'Kolluğun tebliğ tutanağında saat bilgisine yer verilmez.', 'Telefon incelemesi mağdurun rızası aranmadan her olayda yapılır.', 'İhlal tutanağında olayın tarih ve saati gösterilmez.', 'İhlal eylemi suç oluştursa da ayrıca soruşturma yürütülmez.', 'Delil olarak yalnız şiddet uyguladığı iddia edilen kişinin beyanı alınır.'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, 21 ve 24 numaralı düzenlemeler.<br><b>Gerekçe:</b> Tebliğde zorlama hapsi ihtarı bulunmalı, kolluk tutanağı tarih ve saati göstermeli; mağdurun rızasıyla ilgili telefon kayıtları ekran görüntüsü olarak tutanağa eklenebilmelidir.'
  },
  'genelge-bigmgenelgeler-0299-e1cf7b34': {
    soru: '154/2 sayılı Genelgeye göre, 7406 sayılı Kanunla kadına karşı işlenmesi cezada artırım nedeni yapılan suçları işaretleyiniz.',
    dogru: ['Kasten öldürme', 'Kasten yaralama', 'İşkence', 'Eziyet', 'Tehdit'],
    yanlis: ['Taksirle yaralama', 'Hırsızlık', 'Dolandırıcılık', 'Güveni kötüye kullanma', 'İmar kirliliğine neden olma', 'Trafik güvenliğini tehlikeye sokma'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, giriş bölümü.<br><b>Gerekçe:</b> Genelge, 7406 sayılı Kanunla bu beş suçun kadına karşı işlenmesinin cezada artırım nedeni olarak düzenlendiğini belirtir.'
  },
  'genelge-bigmgenelgeler-0300-d30f1525': {
    soru: '154/2 sayılı Genelgeye göre, 7406 sayılı Kanunla CMK m. 100 bakımından tutuklama nedeni varsayılan katalog suçlara eklenen fiil hangisidir?',
    dogru: ['Kadına karşı kasten yaralama'],
    yanlis: ['Taksirle yaralama', 'Basit hakaret', 'Güveni kötüye kullanma', 'İmar kirliliğine neden olma', 'Taksirle öldürme', 'Mala zarar verme'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, giriş bölümü.<br><b>Gerekçe:</b> Genelge, kadına karşı işlenen kasten yaralama suçunun CMK m. 100 bakımından tutuklama nedeni varsayılan katalog suçlara alındığını açıklar.'
  },
  'genelge-bigmgenelgeler-0310-c6eae092': {
    soru: '154/2 sayılı Genelgeye göre, vekili bulunmayan mağdur veya şikâyetçiye barodan avukat görevlendirilmesini isteme hakkı hatırlatılacak suçları işaretleyiniz.',
    dogru: ['Cinsel saldırı', 'Çocukların cinsel istismarı', 'Israrlı takip', 'Kadına karşı kasten yaralama', 'İşkence', 'Eziyet'],
    yanlis: ['Taksirle yaralamanın bütün hâlleri', 'Basit hakaretin bütün hâlleri', 'Hırsızlığın bütün hâlleri', 'Dolandırıcılığın bütün hâlleri', 'İmar kirliliğine neden olma', 'Kabahat niteliğindeki bütün fiiller'],
    aciklama: '<b>Kaynak:</b> 154/2 sayılı Genelge, sayfa 2 ve 4 numaralı düzenleme.<br><b>Gerekçe:</b> Genelge, bu suçlarda vekili olmayan mağdur veya şikâyetçiye barodan avukat görevlendirilmesini isteme hakkının hatırlatılmasını öngörür. Alt sınırı beş yıldan fazla hapis gerektiren diğer suçlar da ayrıca kapsamdadır.'
  }
};

let changed = 0;
for (const question of questions) {
  const fix = fixes[question.id];
  if (!fix) continue;
  Object.assign(question, fix);
  changed += 1;
}
fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ changed, expected: Object.keys(fixes).length }, null, 2));
if (changed !== Object.keys(fixes).length) process.exit(1);
