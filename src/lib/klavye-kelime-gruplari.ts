// Hız testinin kelime grupları. Listeler bu site için derlendi; başka bir siteden alınmadı.
import { EN_SIK_TURKCE_KELIMELER } from './klavye-calisma-modlari';

const bol = (s: string) => s.split(/\s+/).filter(Boolean);

export const KELIME_GRUPLARI: { id: string; ad: string; kelimeler: string[] }[] = [
  { id: 'hukuk', ad: 'Hukuk terimleri', kelimeler: bol(`
    dava davacı davalı sanık müşteki katılan vekil müdafi mahkeme duruşma celse tutanak karar hüküm ilam
    temyiz istinaf itiraz kesinleşme tebligat tebellüğ ihtar ihbarname müzekkere talimat istinabe bilirkişi
    keşif tanık delil ifade sorgu gözaltı tutuklama tahliye iddianame mütalaa beraat mahkûmiyet erteleme
    zamanaşımı yetki görev husumet ıslah feragat kabul sulh arabuluculuk uzlaşma icra iflas haciz rehin
    ipotek alacaklı borçlu nafaka velayet vesayet miras tereke tapu kadastro ecrimisil tazminat kusur
    illiyet ehliyet muvazaa hile ikrah gabin zilyetlik mülkiyet irtifak intifa şufa ihtiyati tedbir
    teminat harç masraf avans kanun yönetmelik tüzük genelge yargılama mevzuat içtihat emsal gerekçe`) },
  { id: 'iller', ad: 'Türkiye illeri', kelimeler: bol(`
    Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis
    Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir
    Gaziantep Giresun Gümüşhane Hakkâri Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri
    Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde
    Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat
    Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis
    Osmaniye Düzce`) },
  { id: 'yazim', ad: 'Sık yanlış yazılan kelimeler', kelimeler: bol(`
    herkes yalnız yanlış birkaç hiçbir birçok herhâlde tabii hâlâ hâlbuki oysaki itibarıyla unvan doküman
    inisiyatif orijinal sürpriz egzoz laboratuvar sarımsak kapora müteahhit mütevazı tıraş şarj kuaför şoför
    poğaça eşofman kolonya makine entelektüel ataşe mahsur mahzur hâkim mahkûm kâtip rüzgâr resmî millî
    müsait iddia parantez süpürge aferin dinozor kirpik kravat sandviç supap zerzevat ayrıca yanıltıcı`) },
  { id: 'uzun', ad: 'Uzun kelimeler', kelimeler: bol(`
    değerlendirilmesi kesinleştirilmiş yetkilendirilmiş görevlendirilen uygulanabilirlik sorumluluklarımız
    yararlandırılacak gerçekleştirilmesi yürürlükten kaldırılmıştır bilgilendirilmesine sonuçlandırılmayan
    yapılandırılması ilişkilendirilen soruşturulmasına kovuşturulabilir cezalandırılacağı belgelendirilmesi
    temsilcilerinden yükümlülüklerini karşılaştırılmalı onaylanmamışsa düzenlenebileceği müracaatlarında
    kararlaştırılmışsa iletişimsizlikten anlaşmazlıkların memuriyetlerinden kamulaştırılması
    özelleştirilmiş şeffaflaştırılması kurumsallaşmanın dijitalleştirilen numaralandırılmış`) },
  { id: 'zor', ad: 'Zor kelimeler', kelimeler: bol(`
    öğrenciliğimizden ışıklandırılmış çözümsüzlüğün şüphelendikçe ağırbaşlılık yüzölçümü göğüslemek
    büyüteçler çağrışımsız ığdırlı şıpsevdilik ürküntüsüz öğütülmüş çığırtkanlık güçsüzleştirme
    müsamahakârlık tahakkümü mütekabiliyet müteselsilen münhasıran muhtemelen mükellefiyet teşebbüsü
    mülahaza tahkikat mutazarrır müteveffa gayrimenkul ahkâm şerhiyle muhdesat hüccet mukabeleten`) },
  { id: 'sik', ad: 'En sık Türkçe kelimeler', kelimeler: [...EN_SIK_TURKCE_KELIMELER] },
  { id: 'ingilizce', ad: 'İngilizce yaygın kelimeler', kelimeler: bol(`
    the be to of and a in that have it is for not on with he as you do at this but his by from they we say
    her she or an will my one all would there their what so up out if about who get which go me when make
    can like time no just him know take people into year your good some could them see other than then now
    look only come its over think also back after use two how our work first well way even new want because
    any these give day most us`) },
];

/** Beklenen metne göre yanlış yazılan kelime sayısı. Süre dolduğunda yarım kalan doğru kelime sayılmaz. */
export function yanlisKelimeSayisi(beklenen: string, yazilan: string): number {
  const hedef = beklenen.trim().split(/\s+/);
  const kelimeler = yazilan.trim() ? yazilan.trim().split(/\s+/) : [];
  const yarimSon = !/\s$/.test(yazilan);
  return kelimeler.filter((k, i) => k !== hedef[i] && !(yarimSon && i === kelimeler.length - 1 && hedef[i]?.startsWith(k))).length;
}

/** Seviye oyunu: her seviye 3 dakika (uygulama sınavı süresi); hedef her seviyede 10 kelime artar, 7. seviye 90 kelimedir. */
export const SEVIYE_SAYISI = 21;
export const SEVIYE_SURE_SN = 180;
export const seviyeHedefi = (seviye: number) => 30 + (seviye - 1) * 10;

export const kelimeGrubu = (id: string) => KELIME_GRUPLARI.find(g => g.id === id) || KELIME_GRUPLARI[0];

/** Aynı kelime art arda gelmeden rastgele bir akış üretir. */
export function grupAkisi(kelimeler: string[], adet: number, rastgele: () => number = Math.random): string {
  const cikti: string[] = [];
  while (cikti.length < adet) {
    const k = kelimeler[Math.floor(rastgele() * kelimeler.length)];
    if (k !== cikti[cikti.length - 1] || kelimeler.length === 1) cikti.push(k);
  }
  return cikti.join(' ');
}
