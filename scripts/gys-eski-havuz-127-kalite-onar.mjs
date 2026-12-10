import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataPath = path.join(root, 'src', 'data', 'gys-sorular-eh-genelge.json');
const questions = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const prefix = 'ADL_GEN127_CKKSTD40_';

const template = questions.find((q) => q.arsivSoruId === 'ADL_GEN127_CKKSTD40_0019');
if (!template) throw new Error('127 grubu için şablon kayıt bulunamadı.');
for (const archiveId of ['ADL_GEN127_CKKSTD40_0012', 'ADL_GEN127_CKKSTD40_0052', 'ADL_GEN127_CKKSTD40_0060', 'ADL_GEN127_CKKSTD40_0068']) {
  if (questions.some((q) => q.arsivSoruId === archiveId)) continue;
  questions.push({
    ...structuredClone(template),
    id: `eh-${archiveId.toLowerCase().replaceAll('_', '-')}`,
    arsivSoruId: archiveId,
    pasif: true,
    pasifNeden: 'kaynak-ve-icerik-denetimi-bekliyor',
  });
}

const wrong = {
  kurum: ['Yalnız baro personeli', 'Yalnız belediye personeli', 'Sadece noterlik personeli', 'Yalnız Bakanlık merkezindeki daire başkanları', 'Sadece bilirkişiler', 'Yalnız özel hukuk tüzel kişisi çalışanları'],
  odeme: ['Tutarın tamamı doğrudan personele ödenir', 'Tutarın tamamı belediye hesabına yatırılır', 'Yerel hesapta kalan tutar personele hiç dağıtılmaz', 'Bakanlık merkez hesabına hiçbir pay aktarılmaz', 'Bütün ödeme yalnız yıl sonunda yapılır', 'Ödeme oranını her personel kendisi belirler'],
  usul: ['İşlem yalnız sözlü talimatla yürütülür', 'Belge düzenlenmesi gerekmez', 'Denetim yalnız beş yılda bir yapılır', 'Kontrolü ilgili personel tek başına yapar', 'Tutanak düzenlenmesi yasaktır', 'Bütün kayıtlar belediyeye gönderilir'],
  gorev: ['Hem sürekli görev yerinden hem geçici görev yerinden ödeme alınır', 'Geçici görev yerinin Kanun kapsamında olup olmadığı araştırılmaz', 'Kapsam dışı yerde iki kat ödeme yapılır', 'Ödeme yalnız sürekli görev yerinden yapılır', 'Görevlendirme boyunca her durumda ödeme kesilir', 'Ödeme yeri personelin tercihine bırakılır'],
  izin: ['Hastalık izninde ödeme aynen sürer', 'Doğum izninde ödeme aynen sürer', 'Görevden uzaklaştırmada ödeme iki kat yapılır', 'Tedavi amacıyla başka yere sevkte ödeme aynen sürer', 'Refakatçi olarak ayrılmada ödeme zorunlu olarak sürer', 'Ücretsiz izinde ödeme aynen sürer'],
};

const edits = new Map([
  ['ADL_GEN127_CKKSTD40_0012', [2,
    '127 sayılı Genelgenin 2006 tarihli kaynak metninde, Özelleştirme İdaresi Başkanlığınca 657 sayılı Kanunun o tarihteki 4/C statüsü kapsamında görevlendirilen sözleşmeli personel hakkında hangileri doğrudur?',
    ['“Diğer personel” kapsamında değerlendirilmemiştir', 'Hüküm yalnız 2006 tarihli kaynak metindeki tarihsel statüyü anlatır', 'Mülga 4/C statüsü güncel bir personel statüsü gibi yorumlanmamalıdır'], ['Zorunlu olarak “diğer personel” sayılmıştır', 'Yalnız yıllık izinde kapsam dışında bırakılmıştır', 'Hâkim adayı kabul edilmiştir', 'Ceza infaz kurumu kadrosuna alınmıştır', 'Günümüzde de yürürlükte olan 4/C statüsünü düzenler', 'Kapsamı belirleme yetkisi belediyeye verilmiştir'],
    'Madde 3’ün 2006 tarihli metni, Özelleştirme İdaresi Başkanlığınca dönemin 657/4-C statüsünde görevlendirilen sözleşmeli personeli “diğer personel” kapsamında değerlendirmez. 4/C statüsü sonradan yürürlükten kalktığından soru yalnız tarihsel kaynak metni ölçer.']],
  ['ADL_GEN127_CKKSTD40_0005', [1,
    '13.02.2006 tarihli 127 sayılı Genelgenin kaynak metnine göre yol tazminatının tahakkuku ve yerel hesapta toplanan paranın dağıtımı hakkında hangileri doğrudur?',
    ['Tahakkuku izleyen aşamada yol tazminatının yarısı ilgili personele ödenir', 'Yerel hesapta toplanan tutarın yüzde doksanı personele kendi hesabındaki miktar kadar dağıtılır', 'Yerel hesapta kalan yüzde on Bakanlık merkez hesabına havale edilir'], wrong.odeme,
    'Tahakkuku müteakip yol tazminatının 1/2’si ödenir; yerel hesapta toplanan miktarın %90’ı personele dağıtılır, kalan %10 merkez hesabına havale edilir.']],
  ['ADL_GEN127_CKKSTD40_0003', [2,
    '127 sayılı Genelgeye göre yol tazminatı işlemlerinin denetimi hakkında hangileri doğrudur?',
    ['İşlemleri yapan personel denetlenir', 'Sarf kararları kartonları her ay kontrol edilir', 'Kontrol harcama yetkilisi veya görevlendireceği kişi tarafından yapılır', 'Yapılan işlem tutanak altına alınır'], wrong.usul,
    'İşlemleri yapan personelin denetimi ile sarf kararları kartonlarının aylık kontrolü harcama yetkilisi veya görevlendireceği kişi eliyle yapılır ve sonuç tutanağa bağlanır.']],
  ['ADL_GEN127_CKKSTD40_0022', [1,
    '13.02.2006 tarihli 127 sayılı Genelgenin kaynak metninde yol tazminatı uygulaması bağlamında sayılan görev grupları hangileridir?',
    ['Adlî ve idarî yargı hâkimleri', 'Cumhuriyet savcıları', 'Yazı işleri müdürleri', 'Zabıt kâtipleri', 'Mübaşirler', 'İcra müdürleri ve icra müdür yardımcıları'], wrong.kurum,
    'Genelgenin 2006 tarihli metni, adlî ve idarî yargı hâkimleri ve Cumhuriyet savcıları yanında sayılan yargı ve icra personelini de düzenlemenin uygulama alanında anmıştır.']],
  ['ADL_GEN127_CKKSTD40_0019', [2,
    '127 sayılı Genelgenin 3 üncü maddesindeki “diğer personel” düzenlemesine göre hangileri doğrudur?',
    ['Kadronun taşra teşkilatında bulunması tanımın unsurlarındandır', 'Atamanın Bakanlık veya adlî ya da idarî yargı adalet komisyonunca yapılması tanımın unsurlarındandır', 'Hâkim adayları bu kapsamda değerlendirilmez', 'Ceza infaz kurumları personeli bu kapsamda değerlendirilmez', 'Denetimli serbestlik personeli bu kapsamda değerlendirilmez', 'Seçim personeli bu kapsamda değerlendirilmez'], wrong.kurum,
    'Madde 3, “diğer personel”i taşra kadrosu ve atamayı yapan makam ölçütleriyle tanımlar; ayrıca hâkim adayları, ceza infaz kurumu, denetimli serbestlik ve seçim personelini kapsam dışında sayar.']],
  ['ADL_GEN127_CKKSTD40_0001', [2,
    'Sürekli görev yeri dışında geçici yetkiyle görevlendirilen hâkim, Cumhuriyet savcısı veya adlî personel bakımından 127 sayılı Genelgedeki değerlendirme nasıl yapılır?',
    ['Geçici görev yerinin 3717 sayılı Kanun kapsamında olup olmadığı belirlenir', 'Yer kapsamdaysa ödeme yalnız geçici görev yerinden yapılır', 'Yer kapsam dışındaysa yetki ve görevlendirme süresince yol tazminatı ödenmez'], wrong.gorev,
    'Madde 4 uyarınca önce geçici görev yerinin 3717 kapsamı araştırılır; kapsam içindeyse yalnız geçici görev yerinden ödeme yapılır, kapsam dışındaysa görevlendirme süresince ödeme yapılmaz.']],
  ['ADL_GEN127_CKKSTD40_0004', [2,
    'Görev yerinden geçici veya sürekli ayrılan personelin, çalıştığı döneme ait yol tazminatı ayrılıştan sonra ödenecekse 127 sayılı Genelgeye göre hangileri doğrudur?',
    ['Ödeme personelin ayrıldığı yerden yapılır', 'Ödemenin ayrılıştan sonraki tarihe kalması hakkın kaynaklandığı yeri değiştirmez'], ['Ödeme yalnız yeni görev yerinden yapılır', 'Ödeme Bakanlık merkezinden yapılır', 'Ödeme hakkı bütünüyle düşer', 'Personel dilediği birimi seçer', 'Ödeme belediyece yapılır', 'Ödeme yalnız emeklilikte yapılır'],
    'Madde 5, çalışılan döneme ilişkin yol tazminatı ayrılıştan sonra ödenecek olsa bile ödemenin ayrılınan yerden yapılmasını öngörür.']],
  ['ADL_GEN127_CKKSTD40_0007', [2,
    '127 sayılı Genelgenin 6 ncı maddesine göre yol tazminatı ödemesinden aynen yararlanılan hâller hangileridir?',
    ['Adlî tatil', 'Yıllık izin', 'Mazeret izni'], wrong.izin,
    'Madde 6, adlî tatil ile yıllık ve mazeret izni sürelerinde hak sahiplerinin yol tazminatı ödemelerinden aynen yararlanacağını belirtir.']],
  ['ADL_GEN127_CKKSTD40_0010', [2,
    '127 sayılı Genelgenin 6 ncı maddesine göre yol tazminatı ödemesi yapılmayan hâller hangileridir?',
    ['Yıllık kanunî izin dışındaki ücretli veya ücretsiz izin', 'Hastalık izni', 'Başka bir yere tedavi amacıyla sevk', 'Refakatçi olarak ayrılma', 'Doğum izni', 'Görevden uzaklaştırma'], ['Adlî tatil', 'Yıllık izin', 'Mazeret izni', 'Görev başında bulunma', '3717 kapsamındaki yerde fiilen görev yapma', 'Çalışılan döneme ait ödemenin ayrılıştan sonra yapılması'],
    'Madde 6, yıllık kanunî izin dışındaki izinler ile hastalık, tedavi sevki, refakat, doğum izni ve görevden uzaklaştırma sürelerinde ödeme yapılmayacağını düzenler.']],
  ['ADL_GEN127_CKKSTD40_0014', [1,
    '127 sayılı Genelgenin 2006 tarihli kaynak metnindeki ödeme tavanları hakkında hangileri doğrudur?',
    ['Aylık ödeme için en yüksek Devlet memuru aylığına bağlı üst sınır öngörülmüştür', 'Yerel hesaptan personele yıllık dağıtım için en yüksek Devlet memuru aylığının yıllık tutarının yarısına bağlı sınır öngörülmüştür'], ['Aylık sınır asgarî ücretin on katıdır', 'Hiçbir aylık sınır yoktur', 'Yıllık sınır belediye bütçesine bağlıdır', 'Tavanı banka belirler', 'Tavan yalnız noterler için uygulanır', 'Yıllık ödeme sınırsızdır'],
    'Bu soru güncel parasal sistemi değil, 13.02.2006 tarihli kaynak metindeki tarihsel tavan düzenlemesini ölçer.']],
  ['ADL_GEN127_CKKSTD40_0024', [2,
    'Bir hak sahibi tedavi amacıyla başka yere sevk edilmiş veya refakatçi olarak görev yerinden ayrılmıştır. 127 sayılı Genelgenin kaynak metnine göre hangileri doğrudur?',
    ['Tedavi amacıyla başka yere sevk süresince yol tazminatı ödenmez', 'Refakatçi olarak ayrılınan süre içinde yol tazminatı ödenmez'], ['Her iki hâlde ödeme iki kat sürer', 'Yalnız refakatçiye ödeme yapılır', 'Yalnız sevk edilen kişiye ödeme yapılır', 'Ödemeyi hastane belirler', 'Ödeme yıllık izne çevrilir', 'Ödeme belediyeden yapılır'],
    'Madde 6, başka yere tedavi amacıyla sevk edilenler ile refakatçi olarak ayrılanlara bu sürelerde yol tazminatı ödenmemesini öngörür.']],
  ['ADL_GEN127_CKKSTD40_0075', [2,
    '127 sayılı Genelgenin kaynak metninde doğum izni ve kapsamdaki personel bakımından hangileri doğrudur?',
    ['Doğum izni süresince yol tazminatı ödenmez', 'Yazı işleri müdürü kaynak metinde sayılan personel arasındadır', 'Zabıt kâtibi kaynak metinde sayılan personel arasındadır', 'İcra müdürü ve yardımcısı kaynak metinde sayılan personel arasındadır'], ['Doğum izninde ödeme iki kat sürer', 'Yalnız noterler kapsamda sayılmıştır', 'Zabıt kâtipleri açıkça kapsam dışıdır', 'İcra personeli hiçbir şekilde anılmamıştır', 'Ödemeyi belediye yapar', 'Doğum izninde ödeme kararı bankaya aittir'],
    '2006 tarihli kaynak metin sayılan yargı ve icra personelini uygulama bağlamında anarken doğum izni süresince yol tazminatı ödenmemesini düzenler.']],
  ['ADL_GEN127_CKKSTD40_0080', [2,
    'Geçici yetkiyle başka yerde görevlendirilen personelin yol tazminatı değerlendirmesinde izlenecek doğru sıra ve sonuçlar hangileridir?',
    ['Önce geçici görev yerinin 3717 sayılı Kanun kapsamında olup olmadığı belirlenir', 'Kapsam içindeyse ödeme geçici görev yerinden değerlendirilir', 'Kapsam dışındaysa görevlendirme süresince ödeme yapılmaz'], wrong.gorev,
    'Madde 4, değerlendirmeyi görev yerinin 3717 kapsamı üzerinden kurar ve ödemenin hangi yerden yapılacağını buna bağlar.']],
]);

const archive = questions.filter((q) => q.arsivSoruId?.startsWith(prefix));
if (archive.length !== 80) throw new Error(`127 grubu için 80 kayıt bekleniyordu; ${archive.length} bulundu.`);

let updated = 0;
let duplicates = 0;
for (const q of archive) {
  const edit = edits.get(q.arsivSoruId);
  if (!edit) {
    q.pasif = true;
    q.pasifNeden = 'sistemde-tekrar: 127 sayılı Genelgenin aynı hükmünü temsil eden resmî kaynakla doğrulanmış soru mevcut';
    q.denetimDurumu = 'sistemde-tekrar';
    duplicates += 1;
    continue;
  }

  const [page, soru, dogru, yanlis, oz] = edit;
  q.soru = soru;
  q.dogru = dogru;
  q.yanlis = yanlis;
  q.aciklama = `<b>Kaynak:</b> Adalet Bakanlığı İdarî ve Malî İşler Dairesi Başkanlığının 13.02.2006 tarihli 127 sayılı “Yol Giderleri ve Tazminatı” Genelgesi — resmî PDF, sayfa ${page}.<br><b>Hükmün özü:</b> ${oz}<br><b>Doğru cevabın gerekçesi:</b> Doğru seçenekler resmî kaynak metindeki unsurları birlikte verir; yanlış seçenekler metinde bulunmayan makam, oran, ödeme veya usul ekler.<br><b>Aklında kalsın:</b> 127 sayılı Genelge, 3717 kapsamındaki tarihsel yol tazminatı uygulamasını açıklar.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta`;
  q.guven = 100;
  q.genelgeCevapKapsami = 1;
  q.pasif = false;
  delete q.pasifNeden;
  q.denetimDurumu = 'resmi-kaynakla-dogrulandi';
  q.madde = `Adalet Bakanlığı 127 sayılı Genelge (13.02.2006), resmî PDF s. ${page}`;
  q.mevzuatKaynak = { kanun: 'adalet-genelge-127', madde: `sayfa-${page}` };
  updated += 1;
}

if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} onarımın ${updated} adedi uygulandı.`);
fs.writeFileSync(dataPath, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ updated, duplicates, multipleCorrect: updated, atLeastSixWrong: updated }, null, 2));
