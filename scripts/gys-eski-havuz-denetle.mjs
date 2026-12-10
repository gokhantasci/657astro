import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const [dizin, raporDosyasi] = process.argv.slice(2);
if (!dizin || !raporDosyasi) {
  throw new Error('Kullanım: node scripts/gys-eski-havuz-denetle.mjs <eski dosyaların dizini> <yerel rapor dosyası>');
}

const jsonOku = dosya => JSON.parse(readFileSync(dosya, 'utf8').replace(/^\uFEFF/, ''));
const dosyalar = readdirSync(dizin).filter(ad => ad.endsWith('.json')).map(ad => resolve(dizin, ad));
const kaynaklar = dosyalar.map(yol => ({ yol, veri: jsonOku(yol) }));
const icerik = kaynaklar.find(({ veri }) => Array.isArray(veri.topics) && !Array.isArray(veri.questions));
const soru = kaynaklar.find(({ veri }) => Array.isArray(veri.questions));
if (dosyalar.length !== 2 || !icerik || !soru) throw new Error('İki JSON bekleniyor: konu/profil dizini ve soru ana dosyası.');

const veriDizini = new URL('../src/data/', import.meta.url);
const paketler = readdirSync(veriDizini).filter(ad => /^gys-sorular.*\.json$/.test(ad)).sort();
const mevcut = paketler.flatMap(ad => jsonOku(new URL(ad, veriDizini)));
const aktarilanlar = new Map(mevcut.filter(kayit => !kayit.pasif && kayit.arsivSoruId)
  .map(kayit => [kayit.arsivSoruId, kayit]));
const aktarilanTekrarlar = new Map(mevcut.filter(kayit => kayit.pasif && kayit.arsivSoruId
  && /(?:^|-)tekrar(?:-|$)|sistemde-tekrar/iu.test(String(kayit.pasifNeden || '')))
  .map(kayit => [kayit.arsivSoruId, kayit]));
const kapsamDisindakiler = new Map(mevcut.filter(kayit => kayit.pasif && kayit.arsivSoruId
  && kayit.pasifNeden === 'kapsam-disi')
  .map(kayit => [kayit.arsivSoruId, kayit]));
const konular = new Map(icerik.veri.topics.map(konu => [konu.id, konu]));
const profiller = new Map(Object.entries(icerik.veri.profiles));
const eskiSorular = soru.veri.questions;
const eskiKimlikler = new Set(eskiSorular.map(kayit => kayit.id));
const kimlikSayilari = new Map();
for (const { id } of eskiSorular) kimlikSayilari.set(id, (kimlikSayilari.get(id) ?? 0) + 1);

// Noktalama ve büyük/küçük harf sınanan sorularda anlamlı olabilir.
const norm = metin => String(metin ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const anahtar = (kok, dogru) => JSON.stringify([norm(kok), norm(dogru)]);
function arsivMaddeAtfi(cozum) {
  const satirlar = String(cozum ?? '').normalize('NFC')
    .replace(/<br\s*\/?>/giu, '\n').replace(/<\/?(?:b|strong)>/giu, '')
    .replace(/(Hükmün özü|Neden doğru|Nerede karışır|Aklında kalsın)\s*:/giu, '\n$1:').split(/\r?\n/u);
  const sira = satirlar.findIndex(satir => /^\s*(?:İlgili madde|Dayanak|Mevzuat dayanağı)\s*:/iu.test(satir));
  if (sira < 0) return;
  const satir = satirlar[sira].replace(/^[^:]+:\s*/u, '');
  const devam = satirlar.slice(sira + 1).findIndex(metin => /^\s*[\p{L}][^:]{0,65}:/u.test(metin));
  const metin = norm([satir, ...satirlar.slice(sira + 1, sira + 1 + (devam < 0 ? 0 : devam))].join(' '));
  if (!metin) return;
  const numaraliListe = /^\s*İlgili madde\s*:/iu.test(satirlar[sira])
    ? metin.match(/^(?:Maddeler?\s+)?(\d{1,3}(?:(?:,\s*|\s+ve\s+)\d{1,3})*)\.?$/iu)?.[1]
    : undefined;
  if (numaraliListe) return { metin, maddeler: [...new Set(numaraliListe.match(/\d+/gu))] };
  const maddeler = [...new Set([...metin.matchAll(/(?:^|[^\p{L}])(?:(ek|geçici|mükerrer)\s+)?(?:madde\s+|m\.\s*)(\d+(?:\/[A-ZÇĞİÖŞÜ](?!\p{L}))?(?:\s*[-–]\s*\d+)?)/giu)]
    .map(([, tur, no]) => [tur, no.replace(/\s*[-–]\s*/u, '–')].filter(Boolean).join(' ').toLocaleUpperCase('tr-TR')))];
  return { metin, maddeler };
}

// Pasif ham arşiv, "sistemde zaten var" sayılmaz. Yalnızca gerçekten
// yayımlanabilir/onaylı kayıtlar tekrar kontrolüne girer.
const mevcutAnahtarlar = new Set(mevcut
  .filter(kayit => !kayit.pasif)
  .flatMap(kayit => kayit.dogru.map(dogru => anahtar(kayit.soru, dogru))));
const eskiBelirsizAlacakSorulari = [
  'ADL_03499', 'ADL_03500', 'ADL_03501', 'ADL_03514', 'ADL_03555', 'ADL_03561',
  'ADL_03570', 'ADL_03572', 'ADL_03591', 'ADL_03595', 'ADL_03611',
];
const belirsizAlacakNotu = '6100 sayılı Kanun m. 107, 7589 sayılı Kanun m. 19 ile 31.07.2026 tarihinde kaldırıldı. 7589 sayılı Kanunun geçici 1. maddesinin onuncu fıkrası, önceki tarihte açılan davalarda eski hükmün uygulanmasını öngörür. Arşiv sorusunda bu tarih ayrımı yok.';
const eskiGeciciPersonelSorulari = [
  'ADL_05054', 'ADL_05060', 'ADL_05062', 'ADL_05066', 'ADL_05068', 'ADL_05072',
  'ADL_05073', 'ADL_05076', 'ADL_05079', 'ADL_05080', 'ADL_05082', 'ADL_05083',
  'ADL_05084', 'ADL_05087', 'ADL_05095', 'ADL_05097', 'ADL_05099', 'ADL_05100',
  'ADL_05104', 'ADL_05105', 'ADL_05106', 'ADL_05108', 'ADL_06646',
];
const geciciPersonelNotu = '657 sayılı Kanun m. 4/C, 696 sayılı KHK m. 17 ile kaldırıldı ve kaldırma 7079 sayılı Kanunla aynen kabul edildi. Kayıt, 4/C geçici personel statüsünü güncel ve uygulanabilir bir istihdam şekli olarak sunuyor.';
const belediyeKurulusNotu = '5393 sayılı Kanun m. 4’te belediye kuruluş dosyası Çevre ve Şehircilik Bakanlığına gönderilir. Kuruluş hükmü AYM E.2018/117, K.2023/212 sonrasında 7551 sayılı Kanunla yeniden düzenlendi. Eski müşterek kararname veya İçişleri Bakanlığı süreci güncel metinde yok.';
const belediyeTuzelKisilikNotu = '5393 sayılı Kanun m. 11’in ilgili cümleleri AYM E.2018/117, K.2023/212 sonrasında 7551 sayılı Kanun m. 14 ile yeniden düzenlendi. Danıştay görüşü ve müşterek kararname şartı güncel metinde yok.';
const belediyeKonukeviNotu = '5393 sayılı Kanun m. 14/1-a uyarınca zorunluluk büyükşehir belediyeleri ile nüfusu 100.000’in üzerindeki belediyeler için geçerlidir. Arşiv sorusundaki 50.000 eşiği 6360 sayılı Kanunla değiştirildi.';
const bucakNotu = '6552 sayılı Kanun m. 129 ile değiştirilen 5747 sayılı Kanun m. 2/9 uyarınca bütün illerde bucaklar kaldırıldı. Arşiv sorusu bucak teşkilatının günümüzde var olduğunu varsayıyor.';
const eskiBucakSorulari = [
  'ADL_07816', 'ADL_07826', 'ADL_07835', 'ADL_07964', 'ADL_08135',
  ...Array.from({ length: 46 }, (_, i) => `ADL_0${8050 + i}`),
];
const ilOzelMeclisKarariNotu = '5302 sayılı Kanun m. 15/2’deki ısrarla kesinleşme ibaresi ile 15/3’teki özel yargı başvurusu hükmü AYM E.2005/32, K.2007/3 kararıyla iptal edildi.';
const ilOzelButceNotu = '5302 sayılı Kanun m. 45 uyarınca tasarıyı görüşüyle birlikte kasım ayının birinci gününden önce il genel meclisine il encümeni sunar. İl genel meclisi tasarıyı yıl başından önce kabul eder. Maddede yirmi günlük süre öngörülmez.';
const guncelDayanaklaCelisen = {
  ...Object.fromEntries(eskiBucakSorulari.map(id => [id, bucakNotu])),
  ADL_05997: '657 sayılı Kanun m. 105, refakat edilmezse hayatın tehlikeye girmesi hâlinin yanı sıra memurun bakmakla yükümlü olduğu yakınlarını da kapsar. Arşiv cevabı ilk koşulu bütün başvurular için zorunlu gösteriyor.',
  ADL_06014: '703 sayılı KHK m. 182 ile 657 sayılı Kanunun 108/E bendindeki sıkıyönetim ibaresi çıkarıldı. İstisna, OHAL veya genel hayata etkili afet bölgesine belirtilen usulle zorunlu olarak atananlara bölgedeki görev süreleri içinde uygulanır.',
  ADL_06565: '7578 sayılı Kanun m. 2 ile 657 sayılı Kanunun 104/A bendinde raporla çalışılabilecek son sınır doğumdan önceki üç haftadan iki haftaya çekildi. Doğum sonrası analık izni de 16 haftaya çıkarıldı.',
  ADL_08203: 'İl genel meclisinin bu sulh yetkisini düzenleyen 5302 sayılı Kanun m. 10/h, AYM E.2005/32, K.2007/3 kararıyla iptal edildi.',
  ADL_08261: ilOzelMeclisKarariNotu,
  ADL_08263: ilOzelMeclisKarariNotu,
  ...Object.fromEntries(['ADL_08449', 'ADL_08450', 'ADL_08451', 'ADL_08455'].map(id => [id, ilOzelButceNotu])),
  ...Object.fromEntries(eskiBelirsizAlacakSorulari.map(id => [id, belirsizAlacakNotu])),
  ...Object.fromEntries(eskiGeciciPersonelSorulari.map(id => [id, geciciPersonelNotu])),
  ...Object.fromEntries(['ADL_07385', 'ADL_07386', 'ADL_07387', 'ADL_07390', 'ADL_07392', 'ADL_07394', 'ADL_07395']
    .map(id => [id, belediyeKurulusNotu])),
  ADL_07424: belediyeTuzelKisilikNotu,
  ADL_07427: belediyeTuzelKisilikNotu,
  ADL_07444: belediyeKonukeviNotu,
  ADL_07445: belediyeKonukeviNotu,
  ADL_07471: '5393 sayılı Kanun m. 15 uyarınca ilgili hizmetlerin imtiyazla devrinde Danıştay görüşü yanında Çevre ve Şehircilik Bakanlığının kararı aranır.',
  ADL_07749: '5393 sayılı Kanun m. 68 uyarınca belirtilen sınırı aşan iç borçlanmada belediye meclisinin kararı ile Çevre, Şehircilik ve İklim Değişikliği Bakanlığı onayı gerekir.',
  ADL_07761: '5393 sayılı Kanun m. 71 uyarınca bütçe içinde işletme tesisi Çevre ve Şehircilik Bakanlığının iznine bağlıdır.',
  ADL_04120: '2577 sayılı Kanun m. 2/3, 703 sayılı KHK m. 185 ile yürürlükten kaldırıldı.',
  ADL_04304: '2577 sayılı Kanun m. 29/3 ve 29/5 uyarınca cevap süresini mahkeme belirler ve açıklama karar yerine getirilene kadar istenebilir.',
  ADL_2802_ONUNCU_CKKSTD40_0004: 'Bölge idare mahkemesi adalet komisyonunun görevdeki yapısını düzenleyen 2576 sayılı Kanun m. 3/G, bir yerine iki yedek üye öngörür.',
  ADL_2802_ONUNCU_CKKSTD40_0051: 'Bölge idare mahkemesi adalet komisyonunun görevdeki yapısını düzenleyen 2576 sayılı Kanun m. 3/G, bir yerine iki yedek üye öngörür.',
};
const kapsam = {
  gy_turkce: ['ortak:turkce-yazisma'],
  gk_ataturk_inkilap: ['ortak:inkilap-guvenlik'],
  gk_ataturk_ulusal_guvenlik: ['ortak:inkilap-guvenlik'],
  adalet_halkla_iliskiler: ['ortak:halkla-iliskiler'],
  yonetmelik_resmi_yazisma: ['ortak:yazisma'],
  adalet_etik_davranis_ilkeleri: ['ortak:etik'],
  kanun_3071_dilekce: ['3071:dilekce'],
  kanun_4982_bilgi_edinme: ['4982:bilgi-edinme'],
  kanun_5070_elektronik_imza: ['5070:e-imza'],
  kanun_5018_kmykk: ['5018:mali'],
  kanun_5393_belediye: ['ortak:5393-belediye'],
  kanun_5442_il_idaresi: ['ortak:5442-il-idaresi'],
  kanun_5302_il_ozel_idaresi: ['ortak:5302-il-ozel'],
  kanun_6245_harcirah: ['6245:harcirah'],
  kanun_4734_kamu_ihale: ['4734:kamu-ihale'],
  kanun_4735_ihale_sozlesmeleri: ['4735:ihale-sozlesme'],
  kanun_657_dmk: ['657:temel', '657:disiplin'],
  gk_anayasa: ['anayasa:genel-esaslar', 'anayasa:temel', 'anayasa:organlar'],
  kanun_2577_iyuk: ['2577:birinci-bolum', '2577:ikinci-ucuncu-bolum'],
  kanun_7201_tebligat: ['7201:genel', '7201:usul', '7201:elektronik', '7201:ozel', '7201:kaza-idari-mali', '7201:cezai'],
  adalet_2576_sayili_kanun: ['2576:bim-idare-vergi'],
  adalet_5235_sayili_kanun: ['5235:adli-yargi', 'yargi:komisyon-orgut'],
  adalet_2802_onuncu_kisim: ['yargi:komisyon-orgut'],
  adalet_5271_sayili_ceza_muhakemesi_kanunu: ['5271:yazi-isleri-kapsam', '5271:koruma-arama', '5271:yakalama-arama'],
  adalet_6100_sayili_hukuk_muhakemeleri_kanunu: ['6100:usul'],
  adalet_5275_sayili_ceza_ve_guvenlik_tedbirlerinin_infazi_hakkinda_kanun: ['5275:infaz'],
  adalet_1_sayili_cumhurbaskanligi_kararnamesi_adalet_bakanligi_haric: ['ortak:1-cbk-devlet'],
  adalet_1_sayili_cumhurbaskanligi_kararnamesi_adalet_bakanligi_ilgili_kisimlar: ['1cbk:adalet-merkez'],
  adalet_adalet_bakanligi_disiplin_yonetmeligi: ['adalet:disiplin-yonetmeligi'],
  adalet_adalet_bakanligi_gorevde_yukselme_yonetmeligi: ['adalet:gys-yonetmeligi'],
  adalet_adalet_bakanligi_memur_sinav_atama_ve_nakil_yonetmeligi: ['adalet:sinav-atama-nakil'],
  adalet_bam_yonetmelik_ilgili_kisimlar: ['adli:yazi-isleri-yonetmeligi', 'yargi:komisyon-orgut'],
  adalet_bam_yonetmelik_tamami: ['adli:yazi-isleri-yonetmeligi', 'yargi:komisyon-orgut'],
  adalet_bim_yonetmelik_ilgili_kisimlar: ['idari:yazi-isleri-yonetmeligi', 'yargi:komisyon-orgut'],
  adalet_bim_yonetmelik_tamami: ['idari:yazi-isleri-yonetmeligi', 'yargi:komisyon-orgut'],
  adalet_bam_uyap_madde5: ['uyap:ortak'],
  adalet_bim_uyap_madde5: ['uyap:ortak'],
  adalet_ulusal_yargi_agi_bilisim_sistemi_uyap: ['uyap:ortak'],
  adalet_segbis_ve_e_durusma: ['segbis:ceza', 'segbis:hukuk'],
  adalet_elektronik_tebligat_yonetmeligi: ['7201:elektronik'],
  adalet_tebligat_kanunu_yonetmeligi: ['7201:genel', '7201:usul', '7201:ozel', '7201:kaza-idari-mali'],
  adalet_harclar_kanunu_ilgili_kisimlar: ['492:harclar'],
  adalet_admhm_yonetmeligi: ['adli-destek:yonetmelik'],
  adalet_5395_cocuk_koruma_kanunu: ['5395:cocuk-koruma'],
  adalet_cocuk_teslimi_kisisel_iliski_yonetmeligi: ['5395:cocuk-koruma'],
  adalet_cocuk_koruma_usul_esaslar_yonetmeligi: ['5395:cocuk-koruma'],
  adalet_koruyucu_destekleyici_tedbir_yonetmeligi: ['5395:cocuk-koruma'],
  adalet_4787_aile_mahkemeleri_kanunu: ['4787:aile-mahkemeleri'],
  adalet_6284_kanun: ['6284:kadina-siddet'],
  adalet_6284_uygulama_yonetmeligi: ['6284:kadina-siddet'],
  adalet_sonim_yonetmeligi: ['6284:kadina-siddet'],
  adalet_6284_teknik_takip_yonetmeligi: ['6284:kadina-siddet'],
  adalet_63_sayili_cbk: ['63cbk:suctan-magdurlar'],
  adalet_tck_birinci_kitap: ['5237:birinci-kitap'],
  adalet_1136_onikinci_kisim: ['1136:adli-yardim'],
  adalet_2828_dorduncu_bolum: ['2828:dorduncu-bolum'],
  adalet_5510_madde_102_103: ['5510:idari-para-cezalari'],
  adalet_tmk_baslangic_kisiler: ['4721:baslangic-kisiler'],
  adalet_tmk_mulkiyet_683_687: ['4721:mulkiyet-683-687'],
  adalet_3717_yol_gideri_tazminat: ['3717:yol-gideri-tazminat'],
  adalet_ic_kontrol_on_mali_kontrol: ['5018:ic-kontrol-on-mali'],
};

const tekKanunluKonular = new Map([
  ['kanun_657_dmk', '657'], ['kanun_2577_iyuk', '2577'],
  ['adalet_2576_sayili_kanun', '2576'], ['adalet_6100_sayili_hukuk_muhakemeleri_kanunu', '6100'],
  ['adalet_5271_sayili_ceza_muhakemesi_kanunu', '5271'], ['kanun_5018_kmykk', '5018'],
  ['kanun_6245_harcirah', '6245'], ['adalet_5395_cocuk_koruma_kanunu', '5395'],
  ['adalet_5235_sayili_kanun', '5235'], ['kanun_7201_tebligat', '7201'],
  ['kanun_4734_kamu_ihale', '4734'], ['kanun_4735_ihale_sozlesmeleri', '4735'],
  ['adalet_5275_sayili_ceza_ve_guvenlik_tedbirlerinin_infazi_hakkinda_kanun', '5275'],
  ['kanun_5393_belediye', '5393'], ['kanun_5302_il_ozel_idaresi', '5302'],
  ['kanun_5442_il_idaresi', '5442'], ['kanun_4982_bilgi_edinme', '4982'],
  ['kanun_3071_dilekce', '3071'], ['kanun_5070_elektronik_imza', '5070'],
  ['adalet_tck_birinci_kitap', '5237'], ['adalet_1136_onikinci_kisim', '1136'],
  ['adalet_2828_dorduncu_bolum', '2828'], ['adalet_5510_madde_102_103', '5510'],
  ['adalet_tmk_baslangic_kisiler', '4721'], ['adalet_tmk_mulkiyet_683_687', '4721'],
  ['adalet_3717_yol_gideri_tazminat', '3717'],
]);
const tamYururlukKayitlari = new Map();
const maddeBasliklari = new Map();
const baslikAnahtari = baslik => norm(baslik).toLocaleLowerCase('tr-TR')
  .replace(/[âîû]/gu, harf => ({ â: 'a', î: 'i', û: 'u' }[harf]))
  .replace(/[.:]+$/u, '').replace(/ başlıklı düzenleme$/u, '');
for (const kanun of new Set(tekKanunluKonular.values())) {
  const belge = jsonOku(new URL(`../public/dosyalar/gys-mevzuat/${kanun}.json`, import.meta.url));
  const basliklar = new Map();
  const maddeler = new Map();
  for (const madde of belge.maddeler) {
    const anahtar = baslikAnahtari(madde.baslik);
    if (/^\d+(?:\/[A-ZÇĞİÖŞÜ])?$/u.test(madde.no) && anahtar && !/^madde \d/u.test(anahtar)) {
      const atif = { kanun, madde: madde.no, baslik: madde.baslik, kaynak: belge.mevzuatUrl };
      basliklar.set(anahtar, basliklar.has(anahtar) ? null : atif);
    }
    if (!/^\d+$/u.test(madde.no) || madde.fikralar.length !== 1) continue;
    const metin = norm(madde.fikralar[0]);
    const kayit = metin.match(/^Madde \d+\s*[-–]\s*\((Mülga|İptal|İptal madde):[^()]+\)$/u);
    if (!kayit || /yeniden düzenleme/i.test(metin)) continue;
    maddeler.set(madde.no, { kanun, madde: madde.no, metin, kaynak: belge.mevzuatUrl });
  }
  if (kanun === '5393') {
    const meclisinGorevleri = basliklar.get('meclisin görev ve yetkileri');
    if (meclisinGorevleri) basliklar.set('belediye meclisinin görev ve yetkileri', meclisinGorevleri);
  }
  tamYururlukKayitlari.set(kanun, maddeler);
  maddeBasliklari.set(kanun, basliklar);
}

const dosyaKokleri = new Map();
const hazirlik = eskiSorular.map(kayit => {
  const secenekler = Object.entries(kayit.options ?? {});
  const dogru = kayit.options?.[kayit.answer];
  const kopukProfil = (kayit.profiles ?? []).filter(id => !profiller.has(id));
  const sorunlar = [];
  if (kimlikSayilari.get(kayit.id) > 1) sorunlar.push('yinelenen-kimlik');
  if (!konular.has(kayit.topicId)) sorunlar.push('konu-dizinde-yok');
  if (kopukProfil.length) sorunlar.push('profil-dizinde-yok');
  if (!norm(kayit.text) || !norm(dogru) || kayit.answer !== kayit.correct_answer) sorunlar.push('cevap-anahtari-kontrolu');
  const siklar = secenekler.map(([, metin]) => norm(metin));
  if (siklar.length < 5 || siklar.includes('') || new Set(siklar).size !== siklar.length) sorunlar.push('secenek-kontrolu');
  if (siklar.some(metin => /^(?:yukarıdakilerin\s+)?(?:hepsi|hiçbiri|tümü)[.!]?$/iu.test(metin))) sorunlar.push('yasakli-secenek');
  if (!norm(kayit.text).endsWith('?')) sorunlar.push('kok-bicimi-kontrolu');
  const dogruAnahtari = anahtar(kayit.text, dogru);
  const bicimAnahtari = JSON.stringify([norm(kayit.text), siklar.sort()]);
  if (!dosyaKokleri.has(bicimAnahtari)) dosyaKokleri.set(bicimAnahtari, new Set());
  dosyaKokleri.get(bicimAnahtari).add(norm(dogru));
  return { kayit, sorunlar, dogruAnahtari, bicimAnahtari };
});

const gorulen = new Map();
const adaylar = hazirlik.map(({ kayit, sorunlar, dogruAnahtari, bicimAnahtari }) => {
  if (dosyaKokleri.get(bicimAnahtari).size > 1) sorunlar.push('celiskili-arsiv-cevabi');
  const ilk = gorulen.get(bicimAnahtari);
  if (!ilk) gorulen.set(bicimAnahtari, kayit.id);
  const bolumAdaylari = kapsam[kayit.topicId] ?? (/^adalet_genelge_/.test(kayit.topicId) ? ['bigm:genelgeler', 'genelge:arsiv'] : []);
  let durum = 'kaynak-ve-icerik-denetimi-bekliyor';
  if (aktarilanlar.has(kayit.id)) durum = 'aktif-havuza-aktarildi';
  else if (Object.hasOwn(guncelDayanaklaCelisen, kayit.id)) durum = 'guncel-mevzuatla-celisiyor';
  else if (kapsamDisindakiler.has(kayit.id)) durum = 'sinav-kapsami-disinda';
  else if (aktarilanTekrarlar.has(kayit.id)) durum = 'sistemde-tekrar';
  else if (sorunlar.includes('celiskili-arsiv-cevabi')) durum = 'celiskili-cevap';
  else if (ilk) durum = 'arsivde-tekrar';
  else if (mevcutAnahtarlar.has(dogruAnahtari)) durum = 'sistemde-tekrar';
  else if (!bolumAdaylari.length) durum = 'kapsam-eslemesi-bekliyor';
  const kararNotu = guncelDayanaklaCelisen[kayit.id];
  const arsivAtfi = arsivMaddeAtfi(kayit.solution);
  const kaynakKanun = tekKanunluKonular.get(kayit.topicId);
  const baslik = arsivAtfi && !arsivAtfi.maddeler.length ? baslikAnahtari(arsivAtfi.metin) : '';
  const baslikAtfi = baslik && maddeBasliklari.get(kaynakKanun)?.get(baslik);
  const yalinAtif = arsivAtfi?.metin.match(/^(?:Madde\s+|m\.\s*)(\d+)\.?$/iu);
  const yururlukIsareti = yalinAtif && tamYururlukKayitlari.get(kaynakKanun)?.get(yalinAtif[1]);
  const aktif = aktarilanlar.get(kayit.id);
  return { id: kayit.id, konu: kayit.topicId, bolumAdaylari, durum, sorunlar,
    ...(arsivAtfi ? { arsivAtfi } : {}),
    ...(baslikAtfi ? { baslikAtfi } : {}),
    ...(yururlukIsareti ? { yururlukIsareti } : {}),
    ...(aktif ? { aktifSoru: { id: aktif.id, bolum: aktif.bolum, maddeler: aktif.maddeler, kaynak: aktif.kaynak } } : {}),
    ...(ilk ? { tekrari: ilk } : {}), ...(kararNotu ? { kararNotu } : {}) };
});

const say = (liste, sec) => Object.fromEntries(Object.entries(Object.groupBy(liste, sec)).map(([k, a]) => [k, a.length]));
const rapor = {
  aciklama: 'Yerel çalışma listesi. Konu eşleşmesi ve arşiv çözümündeki atıflar aday niteliğindedir. Yürürlük işareti, yerel mevzuat metninde mülga veya iptal kaydı bulunan yalın madde atfını gösterir. Böyle bir soru yürürlük durumunun kendisini de sorabilir.',
  kaynaklar: kaynaklar.map(({ yol }) => ({ dosya: yol, sha256: createHash('sha256').update(readFileSync(yol)).digest('hex') })),
  ozet: {
    kaynakSoru: eskiSorular.length, dizinKonusu: konular.size,
    soruluKonu: new Set(eskiSorular.map(kayit => kayit.topicId)).size,
    arsivAtfiOlanSoru: adaylar.filter(kayit => kayit.arsivAtfi?.maddeler.length).length,
    basliktanEslesenSoru: adaylar.filter(kayit => kayit.baslikAtfi).length,
    mulgaVeyaIptalAtifAdayi: adaylar.filter(kayit => kayit.yururlukIsareti).length,
    dizindeKarsiliksizSoruKimligi: new Set([...profiller.values()]
      .flatMap(profil => profil.questionIds ?? []).filter(id => !eskiKimlikler.has(id))).size,
    durumlar: say(adaylar, kayit => kayit.durum),
    sorunlar: say(adaylar.flatMap(kayit => kayit.sorunlar), x => x),
  },
  profiller: [...profiller].map(([id, profil]) => {
    const baglantilar = [...new Set(profil.questionIds ?? [])];
    return { id, baglantiSayisi: baglantilar.length, kaynaktaOlmayanBaglantiSayisi: baglantilar.filter(q => !eskiKimlikler.has(q)).length };
  }),
  konular: [...konular.values()].map(konu => {
    const kayitlar = adaylar.filter(kayit => kayit.konu === konu.id);
    return { id: konu.id, ad: konu.name, dizindekiSayim: konu.questionCount, kaynakSoru: kayitlar.length, durumlar: say(kayitlar, q => q.durum) };
  }),
  adaylar,
};
const hedef = resolve(raporDosyasi);
if (dosyalar.some(dosya => dosya.toLocaleLowerCase() === hedef.toLocaleLowerCase())) {
  throw new Error('Rapor, kaynak dosyaların üzerine yazılamaz.');
}
mkdirSync(dirname(hedef), { recursive: true });
writeFileSync(hedef, JSON.stringify(rapor, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ hedef, ...rapor.ozet }, null, 2));
