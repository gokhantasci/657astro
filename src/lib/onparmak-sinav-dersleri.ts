import type { Ders, KlavyeDuzeni } from './onparmak-ders-akisi.ts';

/**
 * 2019–2026 sınav metinlerinin en sık 300 harf geçişi, 300 kelimesi ve kelime sonları önceki derslerle
 * karşılaştırıldı; hiç ya da çok az çalıştırılanlar bu beş derste toplandı. Cümleler özgündür.
 */
const DERSLER = [
  { id: 'gecis', baslik: 'Sınavda sık, derste seyrek geçişler', tuslar: 'iğ uğ ıy ng hl üy pt öl yn öy yr üv şy dö',
    aciklama: 'Sınav metinlerinde sık geçen ama önceki derslerde az karşılaştığınız harf çiftlerini yan yana çalışın.',
    metinler: [
      'iğ uğ ıy ng ii hl zi üy pt çu öl yn öy yr eh pi om üv ud uc zd şy ep nr dö',
      'değil diğer çoğu doğru kıyas hangi ihlal gizli büyük kaptan iptal çukur bölüm aynı böyle ayrı tehdit tipik toplum güven kudret suçu yazdı eşya sepet sonra dönem tehlike şehir cephe kapı ipucu izdivaç omuz komşu ödül köydü hudut mevcut sonucu vücudu',
      'Böyle bir ihlal, aynı bölümde ayrı ayrı yazdığı diğer eşyayı da kapsar. Güven duygusu, toplumun büyük çoğunluğu için dönemden döneme değişir.' ] },
  { id: 'kavram', baslik: 'Kâtiplik metinlerinin ortak kelimeleri', tuslar: 'olduğu · bakımından · hakkında · herhangi · tüzel kişi',
    aciklama: 'Konu değişse de her sınav metninde karşınıza çıkan bağlayıcı kelimeleri tek hamlede yazın.',
    metinler: [
      'olduğu ilgili diğer kişi sahip örneğin özel bazı önemli başka aynı ilişkin kabul ortaya ilk fazla sadece yerine yani dolayı farklı belli yeni neden nasıl',
      'bakımından hakkında değildir hareket üzerinde herhangi nedeniyle dışında olduğunu bulunan edilir gerekir vardır kişilerin toplumsal hukuku kamu tüzel maddi fiil haksızlık',
      'Tüzel kişi, kanunun öngördüğü işlemler bakımından sahip olduğu organlar aracılığıyla hareket eder. Herhangi bir uyuşmazlık nedeniyle sorumluluk doğması için fiilin kime ait olduğunun ortaya konulması gerekir.' ] },
  { id: 'ek', baslik: 'Uzun kelimede ek zinciri', tuslar: '-maktadır · -mektedir · -ilmesi · -larının · -lerinden',
    aciklama: 'Uzun kelimeyi harf harf değil, kök ve ek olarak bölüp yazın; hız düşerse ekin başında kısa durun.',
    metinler: [
      'bulunmaktadır gerekmektedir oluşturmaktadır edilmektedir görülmektedir sağlanmaktadır verilmektedir yapılmaktadır istenmektedir çalışılmaktadır',
      'gerçekleşmesi kullanılması uygulanması tamamlanması belirlenmesi incelenmesi kurallarının hareketlerin taraflardan belgelerinden birimlerince aracılığıyla',
      'Başvuruların süresinde tamamlanması gerekmektedir. Belgelerin incelenmesi sırasında taraflardan ek açıklama istenmektedir. Kuralların uygulanması, birimlerin görevlerini zamanında yerine getirmesine bağlı bulunmaktadır.' ] },
  { id: 'isaretli-harf', baslik: 'Şapkalı harfler ve seyrek büyük harfler', tuslar: 'â î û · O F L R Z J · kesme işareti',
    aciklama: 'F ve Q klavyede şapka için Shift ile 3’e, ardından harfe basın. Büyük harfte karşı elin Shift tuşunu kullanın.',
    metinler: [
      'hâkim kâtip lâyiha resmî hukukî adlî malî kanunî mahkûm mefhûm sükûn dükkân kâğıt ilân',
      'Ordu Osmaniye Fatih Fethiye Lüleburgaz Lapseki Rize Refahiye Zonguldak Zile Jale Japonya Ocak Oda Liste Rapor Zarf Form',
      'Resmî yazıyı Rize’deki kâtip hazırladı. Zonguldak’a gönderilen Ocak raporu, Fatih’teki malî birime Osman Laçin’in imzasıyla ulaştı.' ] },
  { id: 'dayaniklilik', baslik: 'Üç dakikalık dayanıklılık', tuslar: 'Kesintisiz metin · Sabit tempo', grup: 110,
    aciklama: 'Sınav süresi kadar durmadan yazın. İlk dakikayı hızlı açmak yerine son dakikaya aynı tempoyla girin.',
    metinler: [
      'Duruşma salonunda tutanağı yazan görevli, konuşulanları kendi yorumunu katmadan kayda geçirir. Söylenen her cümlenin aynen yazılması gerekmez; ancak anlamı değiştirecek bir eksiklik bırakılmaz. Hâkimin yazdırdığı bölümler ile tarafların kendi anlatımları birbirinden ayrı tutulur. Tanığın kimliği tespit edildikten sonra olayla ilgili bilgisi sorulur ve verdiği cevaplar sırasıyla yazılır. Tutanak tamamlandığında ilgililere okunur, düzeltilmesini istedikleri bir yer varsa bu husus da ayrıca belirtilir. Böylece dosyayı sonradan inceleyen kişi, o gün salonda neyin konuşulduğunu ve hangi kararın verildiğini açık biçimde görebilir. Yazım sırasında tereddüt edilen bir ad ya da tarih mutlaka yeniden sorulur, çünkü küçük bir hata ileride büyük bir gecikmeye yol açabilir.',
      'Bir kuruma verilen dilekçe önce kayda alınır, sonra konusuna göre ilgili birime gönderilir. Kayıt numarası, başvurunun hangi aşamada olduğunu izlemeyi kolaylaştırır. Birim, eksik bir belge gördüğünde başvuru sahibinden bunu tamamlamasını ister ve bunun için makul bir süre tanır. Süre içinde cevap gelmezse dosya eldeki bilgilerle değerlendirilir. Verilen karar gerekçesiyle birlikte yazılı olarak bildirilir; karara karşı hangi mercie, ne kadar sürede başvurulabileceği de yazıda gösterilir. Bu düzen hem çalışanın işini kolaylaştırır hem de vatandaşın hakkını korur. Dosyaların tarih sırasına göre saklanması, yıllar sonra bir bilgiye ihtiyaç duyulduğunda aranan belgeye kısa sürede ulaşılmasını sağlar. Özenle tutulan bir arşiv, iyi işleyen bir kurumun en sade göstergesidir.',
      'Klavyede kalıcı hız, parmakların doğru tuşa her seferinde aynı yoldan gitmesiyle kazanılır. Gözünüz metinde kaldıkça bir sonraki kelimeyi önceden görür, elinizi ona göre hazırlarsınız. Zorlandığınız bir kelimede durup silmek yerine ritmi bozmadan devam etmek çoğu zaman daha az kayıp verir. Uzun bir metinde yorgunluk genellikle ikinci dakikanın sonunda başlar; omuzlar yükselir, bilekler masaya yaslanır ve hata sayısı artar. Bunu fark ettiğinizde tuşlara daha hafif basın, nefesinizi düzenleyin ve temponuzu bir an için düşürün. Son dakikaya aynı düzenle giren kişi, başlangıçta çok hızlı yazıp sonradan yavaşlayan kişiden daha yüksek bir sonuç alır. Her gün kısa ama düzenli çalışmak, haftada bir kez saatlerce çalışmaktan daha verimlidir.' ] },
] as const;

const SEVIYE = ['Kısa tur', 'Uygulama turu', 'Metin turu'];

export function sinavDersleri(duzen: KlavyeDuzeni, ilkNo: number): Ders[] {
  return DERSLER.map((d, i) => ({
    id: `${duzen}-sinav-${d.id}`, duzen, baslik: `Ders ${ilkNo + i}: ${d.baslik}`, aciklama: d.aciklama, tuslar: d.tuslar,
    grup: 'grup' in d ? d.grup : undefined,
    seviyeler: d.metinler.map((metin, s) => ({ metin, ad: 'grup' in d ? `${s + 1}. metin` : SEVIYE[s] })),
  }));
}
