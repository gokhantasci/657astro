// Mülakat sorularının konu başlığı: kitap bölümleri ve sayfadaki konu süzgeci aynı kuralı kullanır.
// Kaynak veride konu alanı yoktur; soru metnindeki terimlerden bulunur, hiçbirine uymayan soru genel kültürdür.
export interface MulakatKonusu {
  id: string;
  ad: string;
  /** Meslek ve mevzuat bilgisi ya da genel kültür. */
  meslek: boolean;
}

/** Kitaptaki ve süzgeçteki sıra. */
export const MULAKAT_KONULARI: MulakatKonusu[] = [
  { id: 'devlet', ad: 'Anayasa ve devlet teşkilatı', meslek: true },
  { id: 'memur', ad: 'Devlet memurluğu, disiplin ve etik', meslek: true },
  { id: 'yazi', ad: 'Yazı işleri, UYAP ve resmî yazışma', meslek: true },
  { id: 'tebligat', ad: 'Tebligat', meslek: true },
  { id: 'hukuk', ad: 'Hukuk davaları ve medeni hukuk', meslek: true },
  { id: 'ceza', ad: 'Ceza hukuku, ceza muhakemesi ve infaz', meslek: true },
  { id: 'icra', ad: 'İcra ve iflas', meslek: true },
  { id: 'tarih', ad: 'Atatürk, inkılap ve Türk tarihi', meslek: false },
  { id: 'cografya', ad: 'Türkiye ve dünya coğrafyası', meslek: false },
  { id: 'edebiyat', ad: 'Edebiyat, sanat ve dil', meslek: false },
  { id: 'genel', ad: 'Güncel konular ve genel kültür', meslek: false },
];

/** Sıra önemlidir: dar konular (icra, tebligat) genel hukuk terimlerinden önce denenir. */
const KURALLAR: [string, RegExp][] = [
  ['icra', /icra (?!kurul|vekil)|icra[- ]?iflas|iflas|haciz|haczed|ihalenin feshi|takip talebi|ödeme emri|konkordato|yediemin/],
  ['tebligat', /tebligat|tebliğ|mazbata/],
  ['tarih', /atatürk|mustafa kemal|osmanlı|selçuklu|göktürk|(?:^|\s)hun |uygur|kurtuluş savaş|milli mücadele|millî mücadele|antlaşma|antlaşması|kongresi|inkılap|inkılâp|lozan|mondros|sevr|sakarya|malazgirt|padişah|sultan|halife|meşrutiyet|tanzimat|islahat|beylik|savaşı|ilk türk|türk devlet|tarihte|fetih|fethe|fatih|yeniçeri|divan-ı|nutuk|istiklal (marşı|mahkeme)|misak|(?:^|\s)kut[ -]|hz\. |peygamber/],
  ['edebiyat', /roman|şair|şiir|yazarı|eserin|eseri |edebiyat|destan|ressam|heykel|tiyatro|senfoni|beste|bestekâr|opera|film|yönetmen(i|in)\b|yazım|noktalama|cümle|atasöz|deyim|anlamına gelen|eş anlam|nobel edebiyat|tablosu|masal/],
  ['ceza', /\bcmk|\btck|ceza|suç|savcı|şüpheli|sanık|tutuk|gözaltı|iddianame|hükümlü|infaz|beraat|soruşturma|kovuşturma|uzlaştır|mağdur|müdafi|yakalama|adli kontrol|adli sicil|takipsizlik/],
  ['memur', /\b657\b|memur|disiplin|etik|sözleşmeli personel|emekli|yıllık izin|mazeret izni|refakat izni|doğum izni|aylıksız izin|aday|kademe|mal bildirim|sendika|(?:^|\s)amir|\b4483\b|vekâleten atan|görevde yükselme/],
  ['yazi', /uyap|segbis|yazışma|yazı işleri|kalem|zabıt|tutanak|müzekkere|esas no|esas defter|kartoton|karton|e-imza|elektronik imza|güvenli elektronik|arşiv|mübaşir|paraf|üst yazı|ön büro|dosya|müdürlüğün|adliye|cübbe|cüppe|bilgisayar|klavye|excel|word|dilekçe|harç/],
  ['devlet', /anayasa|tbmm|türkiye büyük millet|cumhurbaşkan|milletvekil|danıştay|sayıştay|yargıtay|hsk|hâkimler ve savcılar|egemenlik|yasama|yürütme|kuvvetler ayrılı|bakanlı|bakanı|kanun(?!i)|seçim|seçme|referandum|olağanüstü hâl|olağanüstü hal|vatandaşlı|temel hak|valilik|vali |belediye|muhtar|idari|idare|bütçe|kamu|negatif statü|siyasi parti|kararname|yönetmelik/],
  ['hukuk', /\bhmk|dava|istinaf|temyiz|mahkeme|medeni|miras|vesayet|velayet|boşan|nafaka|kişilik|fiil ehliyet|hak ehliyet|bilirkişi|keşif|tanık|duruşma|hâkim|hakim|sulh|arabulucu|tahkim|feragat|kesin hüküm|ihtiyati|yargı|hukuk|noter|tapu|vekil|avukat|evlen|evlat|(?:^|\s)vasi|kısıtlı|reşit/],
  ['cografya', /başkent|\bgöl|nehir|nehri|ırmak|akarsu|dağı|dağlar|coğrafi|nüfus|(?:^|\s)kıta|\bada(sı|ları)|bayrağ|komşu|boğaz|deniz|ilimiz|ilçe|hangi (il|ilde|ilin|ilimizde)\b|\bil hangisi|bölgesi|bölgemiz|plaka|(?:^|\s)ova|rakım|hangi ülke|ülkenin|ülkesi|sınırları içinde|sınır kapı|iklim|barajı|yanardağ|para birimi/],
];

const onbellek = new Map<string, MulakatKonusu>();
export function mulakatKonusu(soru: string): MulakatKonusu {
  let k = onbellek.get(soru);
  if (!k) {
    const metin = soru.toLocaleLowerCase('tr-TR');
    const id = KURALLAR.find(([, kural]) => kural.test(metin))?.[0] ?? 'genel';
    k = MULAKAT_KONULARI.find((x) => x.id === id)!;
    onbellek.set(soru, k);
  }
  return k;
}

/** Soruları konu sırasına dizer; az soruluk kitapta on bir küçük bölüm yerine iki ana başlık kullanılır. */
export function mulakatBolumle<T>(kayitlar: T[], metin: (x: T) => string): { grup: string; kayit: T }[] {
  const sira = new Map(MULAKAT_KONULARI.map((k, i) => [k.id, i]));
  return kayitlar
    .map((kayit, i) => ({ kayit, i, konu: mulakatKonusu(metin(kayit)) }))
    .sort((a, b) => sira.get(a.konu.id)! - sira.get(b.konu.id)! || a.i - b.i)
    .map(({ kayit, konu }) => ({ kayit, grup: kayitlar.length >= 60 ? konu.ad : konu.meslek ? 'Meslek ve mevzuat bilgisi' : 'Tarih, coğrafya ve genel kültür' }));
}
