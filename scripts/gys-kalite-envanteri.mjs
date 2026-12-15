import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { resmiDenemePlani } from '../src/lib/gys-motor.ts';
import { GYS_SEVIYELERI, gysAciklamaYerTutucuMu, tebligatYonetmeligiYanlisKaynakMi } from '../src/lib/gys-soru-kalite.mjs';

const kok = path.resolve(import.meta.dirname, '..');
const veri = path.join(kok, 'src/data');
const oku = (adi) => JSON.parse(fs.readFileSync(path.join(veri, adi), 'utf8'));
const duzelt = process.argv.includes('--duzelt');
const raporSecenegi = process.argv.indexOf('--rapor');
const pilotTohumu = 'gys-k853-2026-12-14';
const kaynakDosyalari = fs.readdirSync(veri).filter((f) => /^gys-sorular.*\.json$/.test(f)).sort();
const dokuman = (adi) => JSON.parse(fs.readFileSync(path.join(kok, 'docs', adi), 'utf8'));
const kohort = dokuman('gys-pilot-kohort-2026-12-14.json');
const resmiInceleme = dokuman('gys-pilot-resmi-kararlar-2026-12-14.json');
const resmiKararlar = new Map(resmiInceleme.kararlar.map((karar) => [karar.id, karar]));
const bagimsizInceleme = dokuman('gys-pilot-bagimsiz-kararlar-2026-12-15.json');
const bagimsizKararlar = new Map(bagimsizInceleme.kararlar.map((karar) => [karar.id, karar]));
const oncekiAcik = kohort.filter((q) => q.oncekiIncelemeAcik);
if (kohort.length !== 120 || new Set(kohort.map((q) => q.id)).size !== kohort.length ||
    oncekiAcik.length !== 64 || resmiKararlar.size !== resmiInceleme.kararlar.length ||
    resmiKararlar.size !== oncekiAcik.length || oncekiAcik.some((q) => !resmiKararlar.has(q.id))) {
  throw new Error('GYS pilot kohortu ve 64 resmî inceleme kararı eşleşmiyor.');
}
if (bagimsizInceleme.kararlar.length !== kohort.length || bagimsizKararlar.size !== kohort.length ||
    kohort.some(({ id, dosya }) => bagimsizKararlar.get(id)?.dosya !== dosya)) {
  throw new Error('GYS pilot kohortu ve 120 bağımsız inceleme kararı eşleşmiyor.');
}

const islenen = { seviyeler: [], aciklamalar: [], dusukGuven: [], kaynakUyusmazligi: [] };
const tum = kaynakDosyalari.flatMap((dosya) => {
  const adres = path.join(veri, dosya);
  const ham = fs.readFileSync(adres, 'utf8');
  const sorular = JSON.parse(ham);
  let degisti = false;
  for (const q of sorular) {
    if (q.pasif) continue;
    if (!GYS_SEVIYELERI.has(q.seviye)) {
      islenen.seviyeler.push({ id: q.id, onceki: q.seviye ?? null });
      if (duzelt) {
        q.seviyeKaynak = q.seviye ?? 'Kaynakta seviye bulunmuyor';
        q.seviye = 'belirsiz';
        degisti = true;
      }
    }
    if (gysAciklamaYerTutucuMu(q.aciklama)) {
      islenen.aciklamalar.push(q.id);
      if (duzelt) {
        q.pasif = true;
        q.pasifNeden = 'aciklama-yer-tutucu-incelemede';
        degisti = true;
      }
    }
    if (typeof q.guven === 'number' && q.guven < 85) {
      islenen.dusukGuven.push({ id: q.id, guven: q.guven });
      if (duzelt && !q.pasif) {
        q.pasif = true;
        q.pasifNeden = 'dusuk-guven-incelemede';
        degisti = true;
      }
    }
    if (tebligatYonetmeligiYanlisKaynakMi(q)) {
      islenen.kaynakUyusmazligi.push(q.id);
      if (duzelt && !q.pasif) {
        q.pasif = true;
        q.pasifNeden = 'tebligat-yonetmeligi-kaynak-incelemede';
        degisti = true;
      }
    }
  }
  if (degisti) {
    const eol = ham.includes('\r\n') ? '\r\n' : '\n';
    const girinti = /^([ \t]+)\{/m.exec(ham)?.[1];
    fs.writeFileSync(adres, JSON.stringify(sorular, null, girinti).replace(/\n/g, eol) + (ham.endsWith('\n') ? eol : ''));
  }
  return sorular.map((q) => ({ ...q, dosya }));
});

const aktif = tum.filter((q) => !q.pasif);
const kanitlar = oku('gys-resmi-soru-dogrulama.json');
const agac = oku('gys-agac.json').kok;
const unvanlar = agac.cocuklar.flatMap((kurum) => kurum.cocuklar.flatMap((sinav) => sinav.cocuklar));
const kapsam = unvanlar.map((d) => {
  const plan = resmiDenemePlani(d, aktif);
  return { id: d.id, unvan: d.ad, ilan: d.ilanSurumu ?? '2025 PGM', ek: d.resmiEk2Url ?? null,
    resmiKota: plan.resmiAdet, kullanilabilir: plan.sorular.length, tam: plan.tam, tabakalar: plan.tabakalar };
});

const sayisalInceleme = new Map([
  ['p15-uds-mat-004', [3, 'Karşılaşma süresi 420 / (65 + 75) saattir.']],
  ['gece-mat-056', [48, 'EBOB(96, 144) = 48 cm.']],
  ['gece-mat-018', [4, 'İş bitirme süresi 1 / (1/6 + 1/12) gündür.']],
  ['gece-mat-042', [780, 'Satış fiyatı 650 × 1,20 TL.']],
  ['gece-mat-045', [72, 'Katılan adayın puanı 5 × 56 − 4 × 52.']],
  ['gece-mat-016', [6, 'İş bitirme süresi 1 / (1/10 + 1/15) gündür.']],
  ['p16-uds-mat-006', [2, 'İki kümeye de girmeyen kişi sayısı 36 − (22 + 18 − 6).']],
]);
const mevzuatInceleme = new Map([
  ['eh-adl-00147', ['https://mevzuat.adalet.gov.tr/mevzuat/109483', 'Yönetmelik m. 7/1: yetkili kurul ile tarih doğrulandı. Yanlış kanun bağlantısı ve sabit şık harfi düzeltildi.']],
  ['eh-adl-05300', ['https://www.csgb.gov.tr/Media/xmcphftj/657-say%C4%B1l%C4%B1-devlet-memurlar%C4%B1-kanunu.pdf', 'Kanun m. 36/IX: doğru kapsam doğrulandı. Açıklamadaki sabit şık harfi çıkarıldı.']],
  ['ks-p2-022', ['https://mevzuat.adalet.gov.tr/mevzuat/103234', 'Kanun m. 7/a: zorunlu gruplar ve kapsam dışı kişilerde talep şartı karşılaştırıldı.']],
  ['esk-adl-00089', ['https://mevzuat.adalet.gov.tr/mevzuat/103234?query=Madde+23', 'Kanun m. 22: görünüşe göre yaş ve belirgin ehliyetsizlik ölçütü karşılaştırıldı.']],
  ['ks-p2-011', ['https://isgdb.saglik.gov.tr/TR-117051/soru-03-6331-sayili-kanuna-gore-isverenin-genel-yukumlulukleri-nelerdir.html', '6331 m. 4: dış hizmet, çalışan yükümlülüğü, işe uygunluk ve tedbir maliyetiyle ilgili dört doğru seçenek karşılaştırıldı.']],
]);
const dersInceleme = new Map([
  ['p15-uds-gp-008', ['https://openstax.org/books/psychology/pages/6-4-observational-learning-modeling', 'Gözlemle öğrenmede dikkat, hatırda tutma, yeniden üretme ve güdülenme sırası karşılaştırıldı.']],
  ['uds-mee-02', ['https://web.engr.oregonstate.edu/~karti/engr203/TransferFunction.pdf#page=4', 'Sürekli, rasyonel giriş-çıkış aktarım fonksiyonunda sınır açık sol yarı düzlemdir. Sanal eksen dâhil değildir.']],
  ['uds-konu-muh-ee-005', ['https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers', 'İdeal transformatörde 220 × 100 / 1000 = 22 V.']],
]);
const genelgeInceleme = new Map([
  ['eh-adl-gen124-1-ckkstd40-0066', ['https://rayp.adalet.gov.tr/Resimler/pdf/124-1.pdf#page=2', 'Bent 12 güvenli elektronik imzalı belgeye itibar kuralını doğruluyor. Olumsuz soru köküyle gerekçenin bağlantısı açıklaştırıldı.']],
  ['eh-adl-gen124-1-ckkstd40-0127', ['https://rayp.adalet.gov.tr/Resimler/pdf/124-1.pdf#page=3', 'Sayfa 2 bent 1 istisnayı, sayfa 3 bent 21 eğitim kapsamını doğruluyor.']],
  ['eh-adl-gen124-1-ckkstd40-0005', ['https://rayp.adalet.gov.tr/Resimler/pdf/124-1.pdf#page=3', 'Bent 17 birimden ayrılmadan önce iş listesinin tamamlanmasını öngörüyor.']],
  ['eh-adl-gen150-rebuild-0058', ['https://bigm.adalet.gov.tr/Resimler/pdf/segbis_genelge.pdf#page=3', 'Genelgeye alınan yönetmelik m. 17/1-a yakalama yeri başsavcılığını gösteriyor.']],
  ['eh-adl-gen150-rebuild-0074', ['https://bigm.adalet.gov.tr/Resimler/pdf/segbis_genelge.pdf#page=5', 'Bent 8 kanun yoluna başvurulduğunda kayıtların ilgili mercilere gönderilmesini öngörüyor.']],
  ['eh-adl-gen145-rebuild-0118', ['https://bigm.adalet.gov.tr/Resimler/pdf/145.pdf#page=2', 'Cevap bent 17 ile doğrulandı. Bent 18 atfı ve ilgisiz alıntı düzeltildi.']],
]);
const sorular = new Map(tum.map((q) => [q.id, q]));
// Düzenleme ve karantina, daha önce seçilmiş bir pilot kaydı örneklemden çıkarmaz.
const pilot = kohort.map(({ id, grup, dosya, riskli }) => {
  const q = sorular.get(id);
  if (!q || q.dosya !== dosya) throw new Error(`${id}: pilot kaynak dosyası değişti.`);
  const karar = resmiKararlar.get(id);
  const bagimsiz = bagimsizKararlar.get(id);
  const { dosya: _dosya, ...kayit } = q;
  const kayitSha256 = createHash('sha256').update(JSON.stringify(kayit)).digest('hex');
  const kararGuncel = karar && kayitSha256 === karar.incelenenKayitSha256;
  const bagimsizGuncel = kayitSha256 === bagimsiz.guncelKayitSha256;
  const pdf = kanitlar[q.id]?.A;
  const sayisal = sayisalInceleme.get(q.id);
  const hukuki = mevzuatInceleme.get(q.id);
  const ders = dersInceleme.get(q.id);
  const genelge = genelgeInceleme.get(q.id);
  const kaynak = (bagimsizGuncel ? bagimsiz.kaynaklar[0] : null) ??
    (kararGuncel ? karar.kaynaklar[0].url : null) ?? q.mevzuatUrl ?? q.kaynak?.match(/https?:\/\/[^\s)]+/)?.[0] ?? null;
  if (sayisal && (q.dogru.length !== 1 || q.dogru[0] !== String(sayisal[0]))) throw new Error(`${q.id}: sayısal anahtar değişti, tekrar incele`);
  const mevzuat = hukuki || (q.maddeler?.length && /mevzuat\.gov\.tr/.test(kaynak ?? ''));
  const ilkInceleme = kararGuncel ? { durum: karar.durum, inceleyici: 'Codex · kaynak karşılaştırması', gerekce: karar.gerekce, kanit: karar.kaynaklar[0].url }
    : karar ? { durum: 'yeniden-inceleme-bekliyor', inceleyici: null, gerekce: 'İncelenen soru kaydı değişti.' }
    : pdf?.sira ? { durum: 'ilk-arsiv-anahtari-ve-sira-dogrulandi', inceleyici: 'Codex · ÖDSGM PDF karşılaştırması', gerekce: `A kitapçığı s. ${pdf.sayfa}, ilk anahtar ${pdf.anahtar}. İtiraz durumu ayrı değerlendirilir.` }
    : sayisal ? { durum: 'sayisal-anahtar-ve-gerekce-dogrulandi', inceleyici: 'Codex · aritmetik yeniden hesaplama', gerekce: sayisal[1] }
    : hukuki ? { durum: 'resmi-metin-anahtar-ve-gerekce-karsilastirildi', inceleyici: 'Codex · resmî metin karşılaştırması', gerekce: hukuki[1], kanit: hukuki[0] }
    : ders ? { durum: 'ders-kaynagi-anahtar-ve-gerekce-karsilastirildi', inceleyici: 'Codex · ders kaynağı karşılaştırması', gerekce: ders[1], kanit: ders[0] }
    : genelge ? { durum: 'tarihli-genelge-anahtar-ve-gerekce-karsilastirildi', inceleyici: 'Codex · imzalı PDF karşılaştırması', gerekce: genelge[1], kanit: genelge[0] }
    : { durum: 'inceleme-bekliyor', inceleyici: null, gerekce: null };
  const inceleme = bagimsizGuncel
    ? { durum: bagimsiz.durum, inceleyici: bagimsiz.inceleyici, gerekce: bagimsiz.gerekce, kanit: bagimsiz.kaynaklar[0] ?? null }
    : { durum: 'yeniden-inceleme-bekliyor', inceleyici: null, gerekce: 'Bağımsız incelemeden sonra soru kaydı değişti.' };
  const bagimsizMevzuat = bagimsizGuncel && !q.pasif && (grup === 'kanun' || mevzuat);
  return { id, grup, dosya, riskli, surum: q.surum,
    kaynak, kaynakTuru: (kararGuncel ? karar.kapsam : null) ?? (pdf?.sira ? 'resmi-kitapcik' : mevzuat ? 'mevzuat-atfi' : sayisal ? 'sayisal-akil-yurutme' : q.tur === 'genelge' ? 'genelge' : 'ders-kaynagi'),
    dayanak: (bagimsizGuncel ? bagimsiz.dayanak : null) ?? (kararGuncel ? karar.dayanak : null) ?? q.maddeler ?? q.madde ?? null,
    ilkAnahtar: karar?.ilkAnahtar ?? (pdf?.sira ? pdf.anahtar : null),
    aciklamaKontrolu: gysAciklamaYerTutucuMu(q.aciklama) ? 'yer-tutucu' : 'metin-var',
    yururluk: bagimsizGuncel && q.pasif ? 'karantina-karari-kayitli'
      : (bagimsizGuncel && q.tur === 'genelge') || (kararGuncel && karar.kapsam === 'tarihli-genelge') ? 'genelge-tarihindeki-metin'
      : bagimsizMevzuat || (kararGuncel && karar.kapsam === 'mevzuat') || hukuki ? 'resmi-metin-karsilastirildi'
      : mevzuat || q.tur === 'genelge' ? 'guncel-metinden-teyit-bekliyor' : 'uygulanmaz',
    kapsamKontrolu: q.pasif ? 'karantina' : 'aktif-kayit', ilkInceleme, semantikInceleme: inceleme };
});

const karantina = tum.filter((q) => q.pasif && (q.pasifNeden?.startsWith('pilot-bagimsiz-') ||
  ['aciklama-yer-tutucu-incelemede', 'dusuk-guven-incelemede', 'tebligat-yonetmeligi-kaynak-incelemede', 'pilot-resmi-kaynak-mukerrer'].includes(q.pasifNeden)))
  .map(({ id, pasifNeden, guven }) => ({ id, neden: pasifNeden, guven }));
const pilotAcik = pilot.filter((q) => ['acik', 'yeniden-inceleme-bekliyor'].includes(q.semantikInceleme.durum)).length;
const rapor = { pilotTohumu, aktif: aktif.length, kapsam, islenen, karantina, pilot, pilotAcik,
  pilotDurumu: 'Sabit kohortta ilk inceleme ve önceki anahtarı görmeyen ikinci ajan incelemesi kaydedildi. İnsan alan uzmanı ve ölçme editörü onayı açık.' };
if (raporSecenegi !== -1) {
  const adres = path.resolve(process.argv[raporSecenegi + 1]);
  fs.writeFileSync(adres, JSON.stringify(rapor, null, 2) + '\n');
}
console.log(JSON.stringify({ aktif: aktif.length, unvan: kapsam.length, tamPlan: kapsam.filter((x) => x.tam).length,
  eksikPlan: kapsam.filter((x) => !x.tam).length, seviyeSapmasi: islenen.seviyeler.length, yerTutucu: islenen.aciklamalar.length,
  pilot: pilot.length, riskli: pilot.filter((x) => x.riskli).length, pilotAcik }));
