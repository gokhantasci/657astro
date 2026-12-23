// Kariyer Kapısı (https://kariyerkapisi.gov.tr/isealim) üzerindeki yeni kamu alım ilanlarını
// resmî açık API'den okuyup 657.com.tr haber/yazı biçiminde özgün Markdown haber olarak üretir.
//
// Kullanım:
//   node scripts/kariyer-kapisi.mjs                   # canlı tarama + yeni ilanları yaz + durum dosyasını güncelle
//   node scripts/kariyer-kapisi.mjs --kurulum         # mevcut tüm aktif ilanları "görüldü" olarak kaydet (haber basmaz)
//   node scripts/kariyer-kapisi.mjs --ornek <guid>    # belirli bir ilanı --onizleme modunda veya gerçek olarak üret
//   node scripts/kariyer-kapisi.mjs --kuru            # yazmadan konsola özet bas
//   node scripts/kariyer-kapisi.mjs --sinir 3         # tek koşuda en fazla 3 yeni ilan haberi üret
//
// İlk çalışmada durum dosyası boş/yoksa eski 58 ilanın tamamını birden haber yapmamak için
// güvenli kurulum (baseline) uygular; sonraki koşularda yalnızca yeni eklenen ilanları yayımlar.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { yayinDisi } from '../src/lib/yayin-filtresi.ts';

const KOK = fileURLToPath(new URL('../', import.meta.url));
const DURUM_YOLU = join(KOK, 'src/data/kariyer-kapisi-durum.json');
const YAZI_DIZINI = join(KOK, 'src/content/yazilar');

export const KK_API_BASE = 'https://api.kariyerkapisi.gov.tr/api';
export const KK_SITE_BASE = 'https://kariyerkapisi.gov.tr';

const AYLAR_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const KORU_KISALTMA = new Set([
  'A.Ş', 'AB', 'ABD', 'AFAD', 'AYM', 'BDDK', 'BİM', 'CİMER', 'CSGB', 'ÇSGB', 'DMK', 'DSİ', 'EKPSS',
  'EPDK', 'ETÜT', 'GİB', 'GSB', 'HMB', 'HSK', 'İŞKUR', 'KHK', 'KİB', 'KİK', 'KİT', 'KPSS',
  'KTÜ', 'KVKK', 'MEB', 'MİA', 'MSB', 'MYO', 'ODTÜ', 'OGM', 'ÖSYM', 'PGM', 'RTÜK', 'SGK',
  'SPK', 'SSB', 'TBMM', 'TC', 'T.C.', 'TCDD', 'TEDAŞ', 'TEİAŞ', 'THY', 'TİKA', 'TKGM', 'TSE',
  'TTK', 'TÜBİTAK', 'TÜİK', 'UYAP', 'VHKİ', 'YDS', 'YÖK', 'YÖKDİL', '4/B', '4/D', '657',
]);

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
  Origin: KK_SITE_BASE,
  Referer: `${KK_SITE_BASE}/isealim`,
  'User-Agent': '657.com.tr kamu alim duyuru okuyucu (+https://657.com.tr/iletisim/)',
};

const kucukTr = s => String(s || '').replace(/I/g, 'ı').replace(/İ/g, 'i').toLocaleLowerCase('tr-TR');

function kelimeBaslik(w) {
  if (!w) return w;
  const esl = w.match(/^([("'“‘[\]]*)(.*?)([)"'”’\].,:;!?]*)$/u);
  const on = esl ? esl[1] : '';
  const temiz = esl ? esl[2] : w;
  const son = esl ? esl[3] : '';
  if (!temiz) return w;
  const ust = temiz.toLocaleUpperCase('tr-TR');
  if (KORU_KISALTMA.has(ust) || /^[IVX]+\.?$/i.test(temiz) || /^\d+[/.]?\d*$/.test(temiz)) {
    return on + ust + son;
  }
  const ekM = temiz.match(/^([^'’]+)(['’])(.+)$/u);
  if (ekM) return on + kelimeBaslik(ekM[1]) + ekM[2] + kucukTr(ekM[3]) + son;
  const tireParca = temiz.split('-');
  if (tireParca.length > 1) return on + tireParca.map(kelimeBaslik).join('-') + son;
  const k = kucukTr(temiz);
  const baglac = new Set(['ve', 'ile', 'veya', 'için', 'de', 'da']);
  if (baglac.has(k)) return on + k + son;
  return on + k.charAt(0).toLocaleUpperCase('tr-TR') + k.slice(1) + son;
}

/** Tamamı büyük harfli kurum/ilan adlarını okunabilir Türkçe başlık biçimine çevirir. */
export function baslikBicimle(metin) {
  const s = String(metin || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (/[a-zçğıöşü]/u.test(s) && !/^[A-ZÇĞİÖŞÜ\s\-.,()/0-9:]+$/u.test(s)) return s;
  const sonuc = s.split(' ').map(kelimeBaslik).join(' ').replace(/\/(?!veya)(\p{Ll})/gu, (_, h) => '/' + h.toLocaleUpperCase('tr-TR'));
  return sonuc.charAt(0).toLocaleUpperCase('tr-TR') + sonuc.slice(1);
}

/** Türkçe karakterleri ASCII URL slug'ına dönüştürür. */
export function slugUret(metin, ekId = '') {
  const harita = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const s = kucukTr(metin)
    .replace(/[çğıöşüâîû]/g, c => harita[c] ?? c)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 72)
    .replace(/-+$/g, '');
  const kisa = String(ekId || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  return kisa ? `${s || 'kamu-ilani'}-${kisa}` : (s || 'kamu-ilani');
}

/** BBCode ve fazla boşlukları temizleyip düz Türkçe metne çevirir. */
export function bbcodeTemizle(metin) {
  return String(metin || '')
    .replace(/\[\/?(?:justify|center|left|right|b|i|u|s|list|quote|code|table|tr|td|th|\*)\]/gi, ' ')
    .replace(/\[(?:size|color|font|url|align)=[^\]]*\]/gi, ' ')
    .replace(/\[\/(?:size|color|font|url|align)\]/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** "2026-12-28T00:00:00" → "28 Aralık 2026" */
export function tarihMetniTr(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const ay = Number(m[2]);
  if (ay < 1 || ay > 12) return '';
  return `${Number(m[3])} ${AYLAR_TR[ay - 1]} ${m[1]}`;
}

/** "2026-12-28T09:00:00" → "28 Aralık 2026 saat 09.00" (00:00 ve 23:59 isteğe bağlı) */
export function tarihSaatMetniTr(iso) {
  const gun = tarihMetniTr(iso);
  if (!gun) return '';
  const m = String(iso || '').match(/T(\d{2}):(\d{2})/);
  if (!m || (m[1] === '00' && m[2] === '00')) return gun;
  return `${gun} saat ${m[1]}.${m[2]}`;
}

export function bugunIstanbul(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

/** Güvenli resmî URL doğrulaması (yalnız http/https, kimlik bilgisi yok). */
export function guvenliUrl(url) {
  try {
    const u = new URL(String(url || '').trim());
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return '';
    return u.href;
  } catch {
    return '';
  }
}

function escapeYaml(s) {
  return String(s || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim();
}

/** Kaynaktan gelen düz metin: HTML, Markdown ve kendiliğinden bağlantı yorumlanmaz (metin insan onayı olmadan yayımlanır). */
export function mdMetin(s) {
  return String(s || '').replace(/\s+/g, ' ').trim()
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/[\\`*_[\]|~]/g, '\\$&').replace(/:(?=\/\/)|www(?=\.)|@/gi, '$&\u2060'); // görünmez birleştirici: adres kendiliğinden bağlantıya dönmez
}
const mdHucre = mdMetin;

const mdUrl = u => u.replace(/[()[\]<>\\*_`|'";]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const ilanUrl = guid => mdUrl(`${KK_SITE_BASE}/IlanDetay?i=${encodeURIComponent(guid)}`);
const alanda = (url, ...alanlar) => {
  if (!url) return '';
  const u = new URL(url);
  return u.protocol === 'https:' && !u.username && !u.port && /^[a-z0-9.-]+$/.test(u.hostname) && alanlar.some(a => u.hostname === a || u.hostname.endsWith('.' + a)) ? mdUrl(u.href) : '';
};

function kpssOzetiCikar(metin) {
  const t = bbcodeTemizle(metin);
  const k = kucukTr(t);
  if (/kpss\s+(?:puan[ıi]\s+)?şart[ıi]\s+aranmamaktad[ıi]r|kpss['’]?siz|kpss puanı aranmaksızın/.test(k)) {
    return 'KPSS şartı yok';
  }
  const m = t.match(/KPSS['’]?(?:\s*\(?[A-Z\s-]*\)?)?\s*(P\d{1,3})\s*puan\s*türünden\s*(?:en\s*az\s*)?(\d{2,3})/i);
  if (m) return `KPSS ${m[1].toUpperCase()} ≥ ${m[2]}`;
  const m2 = t.match(/(P(?:3|93|94|1|2|48))\s*(?:puan\s*türünden)?\s*en\s*az\s*(\d{2,3})/i);
  if (m2) return `KPSS ${m2[1].toUpperCase()} ≥ ${m2[2]}`;
  if (/kpss/i.test(t)) return 'KPSS şartlı';
  return 'İlan metnine bakınız';
}

function yasSiniriCikar(metin) {
  const t = bbcodeTemizle(metin);
  const m = t.match(/(\d{2})\s*yaşını\s*doldurmamış/i);
  return m ? `${m[1]} yaşını doldurmamış olmak` : '';
}

function toplamKontenjanHesapla(detay, altIlanlar) {
  let altToplam = 0;
  for (const alt of altIlanlar) {
    for (const k of alt.kontenjanList || []) {
      const n = Number(k?.kontenjan);
      if (Number.isFinite(n) && n > 0) altToplam += n;
    }
  }
  if (altToplam > 0) return altToplam;
  const ust = Number(detay?.kontenjan);
  if (Number.isFinite(ust) && ust > 0) return ust;
  // Küçük harfe çevrilir: düzenli ifadenin /i bayrağı “İ” ile “i”yi eşlemez.
  const m = kucukTr(`${detay?.ilanBaslik || ''} ${bbcodeTemizle(detay?.ilanMetni || '').slice(0, 600)}`)
    .matchAll(/(?<![\d/.])(\d{1,3}(?:\.\d{3})+|\d{1,4})\s*(?:adet\s*|boş\s*|\([^)]{3,40}\)\s*)?(?:sürekli\s*işçi|sözleşmeli\s*personel|personel|memur|uzman\s*yardımcısı|müfettiş\s*yardımcısı|bilişim\s*personeli|mühendis|kadrolu\s*personel|kişilik)/gi);
  // "2026 sözleşmeli personel alımı" içindeki yıl kontenjan değildir.
  for (const [, n] of m) if (!/^20\d\d$/.test(n)) return Number(n.replace(/\./g, ''));
  return 0;
}

function kisaIlanTuru(tur) {
  const t = kucukTr(tur || '');
  if (t.includes('sürekli işçi') || t.includes('işçi')) return 'sürekli işçi';
  if (t.includes('sözleşmeli')) return 'sözleşmeli personel';
  if (t.includes('a grubu') || t.includes('kariyer')) return 'kariyer meslek personeli';
  if (t.includes('memur')) return 'memur';
  return 'personel';
}

function odakAnahtarSec(kurumKisa, turKisa) {
  return `${kurumKisa} ${turKisa} alımı`.replace(/\s+/g, ' ').trim();
}

/** Dış başvuru adresinin okura söylenecek adı. */
export function kanalAdi(url) {
  const h = new URL(url).hostname.replace(/^www\./, '');
  if (h.endsWith('osym.gov.tr')) return 'ÖSYM';
  if (h.endsWith('iskur.gov.tr')) return 'İŞKUR e-Şube';
  if (h.endsWith('turkiye.gov.tr')) return 'e-Devlet Kapısı';
  if (h.endsWith('kariyerkapisi.gov.tr')) return 'Kariyer Kapısı';
  return h;
}

/** Yalnız ilan kaydındaki bilgiyle cevaplanabilen, okurun arayacağı sorular. */
export function ilanSorulari({ kurum, tur, kontenjan, bas, bit, kanal, kpss = [], sehirler = [], yas = '' }) {
  const s = [];
  const yil = (bas || bit).match(/\d{4}/)?.[0] ?? '';
  const konu = `${kurum} ${yil} ${tur} alımı`.replace(/\s+/g, ' ');
  if (bit) s.push([`${konu} başvurusu ne zaman bitiyor?`, `Son başvuru ${bit}.${bas ? ` Başvuru başlangıcı ${bas}.` : ''}`]);
  s.push([`${konu} başvurusu nereden yapılır?`, `Başvuru ${kanal} üzerinden yapılır. Bağlantı bu sayfadaki “Başvuru nasıl yapılır?” bölümündedir.`]);
  if (kontenjan) s.push([`${kurum} kaç ${tur} alacak?`, `İlana göre toplam ${kontenjan} ${tur} alınacak.`]);
  if (kpss.length) {
    const yok = kpss.filter(x => x === 'KPSS şartı yok').length;
    if (yok === kpss.length) s.push([`${konu} için KPSS şartı var mı?`, 'Hayır. İlandaki pozisyonlarda KPSS şartı aranmıyor.']);
    else if (yok) s.push([`${konu} için KPSS şartı var mı?`, `Pozisyona göre değişiyor. İlandaki ${kpss.length} pozisyonun ${yok} tanesinde KPSS şartı aranmıyor.`]);
    else if (kpss.every(x => /≥/.test(x))) s.push([`${konu} için kaç KPSS puanı gerekiyor?`, `İlanda istenen en az puanlar: ${[...new Set(kpss)].map(x => x.replace(' ≥ ', ' en az ')).join(', ')}.`]);
  }
  if (sehirler.length) s.push([`${konu} hangi illerde yapılacak?`, `İlandaki görev yerleri: ${sehirler.join(', ')}.`]);
  if (yas) s.push([`${konu} için yaş sınırı kaç?`, `İlanda “${yas}” şartı yer alıyor. Yaş hesabında esas alınan tarih için ilan metnine bakın.`]);
  return s.slice(0, 6).map(([soru, cevap]) => ({ soru, cevap }));
}

/** Tek bir ilan kaydı ve alt ilanlarından özgün 657.com.tr Markdown yazısını üretir. */
export function ilanHaberiOlustur(ozet, detay, altIlanlar = [], yayinTarihi = bugunIstanbul()) {
  const guid = String(ozet?.guid || detay?.guid || '').trim();
  const kurumAdi = baslikBicimle(detay?.kurumAdi || ozet?.kurumAdi || '');
  const birimAdi = baslikBicimle(detay?.birimAdi || ozet?.birimAdi || '');
  const hamBaslik = String(detay?.ilanBaslik || ozet?.ilanBaslik || '').trim();
  const temizMetin = bbcodeTemizle(detay?.ilanMetni || '');
  const ilanTuruHam = String(detay?.ilanTuru || ozet?.ilanTuru || '').replace(/,\s*$/, '').trim();
  // İlan başlığı, kaydın tür alanından daha belirleyicidir (sözleşmeli alım “memur” türüyle girilebiliyor).
  const turBaslik = kisaIlanTuru(hamBaslik);
  const turKisa = turBaslik === 'personel' ? kisaIlanTuru(ilanTuruHam) : turBaslik;
  const toplamKontenjan = toplamKontenjanHesapla(detay, altIlanlar);
  const ilanNo = String(detay?.ilN_NO || '').trim();

  // Birim adı ayırt ediciyse (her kurumda bulunan personel, teftiş, idari işler birimi değilse) başlıkta öne çıkar.
  const genelBirim = /personel|insan kaynakları|yönetim hizmetleri|idari (?:ve mali )?işler|destek hizmetleri|teftiş|rehberlik|strateji geliştirme|koordinatörlü|genel sekreter|kurumsal yönetim|daire(?:si)? başkanlı/.test(kucukTr(birimAdi));
  const kurumKisa = (!genelBirim && birimAdi) ? birimAdi : kurumAdi;

  const kontenjanMetni = toplamKontenjan.toLocaleString('tr-TR');
  const title = toplamKontenjan > 0
    ? `${kurumKisa} ${kontenjanMetni} ${turKisa} alacak`
    : `${kurumKisa} ${turKisa} alım ilanı yayımlandı`;

  const basTr = tarihMetniTr(detay?.basTarih || ozet?.basTarih);
  const bitTr = tarihMetniTr(detay?.bitTarih || ozet?.bitTarih);
  const basSaat = tarihSaatMetniTr(detay?.basTarih || ozet?.basTarih);
  const bitSaat = tarihSaatMetniTr(detay?.bitTarih || ozet?.bitTarih);

  const pozisyonSatirlari = [];
  let kpssSartsizSayi = 0;
  const sehirSet = new Set();

  for (const alt of altIlanlar) {
    const kList = Array.isArray(alt.kontenjanList) ? alt.kontenjanList : [];
    const adet = kList.reduce((sum, k) => sum + (Number(k?.kontenjan) > 0 ? Number(k.kontenjan) : 0), 0);
    const yerler = [...new Set(kList.map(k => baslikBicimle(String(k?.il || '').trim())).filter(Boolean))];
    for (const y of yerler) sehirSet.add(y.split('/')[0].trim());
    const kpss = kpssOzetiCikar(alt.ilanMetni || '');
    if (kpss === 'KPSS şartı yok') kpssSartsizSayi++;
    const degerleme = [...new Set((alt.degerlemeAsamaList || []).map(d => String(d?.asamaAdi || '').trim()).filter(Boolean))].join(', ');
    pozisyonSatirlari.push({
      unvan: baslikBicimle(alt.ilanBaslik || alt.unvan || 'Pozisyon'),
      adet: adet > 0 ? String(adet) : '—',
      yer: yerler.length ? yerler.join(', ') : 'İlanda belirtildi',
      kpss,
      degerleme: degerleme || 'İlanda belirtildi',
    });
  }

  // İlan tipi 1: başvuru Kariyer Kapısı/e-Devlet’te. Diğerlerinde kurumun verdiği dış adres (ÖSYM, İŞKUR, kurum sitesi) geçerlidir.
  const icBasvuru = ozet?.ilanTipi === 1;
  // Yalnız resmî alan adları bağlantı olur; başka bir adres gelirse okur Kariyer Kapısı’na yönlendirilir.
  const ilk = (...l) => l.find(Boolean) || '';
  const dis = u => alanda(guvenliUrl(u), 'gov.tr', 'edu.tr', 'tsk.tr', 'bel.tr', 'pol.tr');
  const eDevlet = alanda(guvenliUrl(detay?.eDevletServisURL), 'turkiye.gov.tr', 'kariyerkapisi.gov.tr');
  const basvuruUrl = icBasvuru
    ? ilk(eDevlet, guid ? ilanUrl(guid) : '', `${KK_SITE_BASE}/isealim`)
    : ilk(dis(detay?.basvuruLinki), dis(ozet?.basvuruLinki), eDevlet, `${KK_SITE_BASE}/isealim`);
  const kaynakUrl = (icBasvuru && guid) ? ilanUrl(guid) : basvuruUrl;
  const kanal = icBasvuru ? 'Kariyer Kapısı' : kanalAdi(basvuruUrl);

  // ÖSYM merkezî yerleştirmesine katılan her kurum ayrı duyuru açar; kadro bilgisi taşımayan bu kayıtlar ayrı haber olmaz.
  if (kanal === 'ÖSYM' && !toplamKontenjan && !pozisyonSatirlari.length) return null;

  const descParcalar = [
    toplamKontenjan > 0
      ? `${kurumKisa} ${kontenjanMetni} ${turKisa} alacak.`
      : `${kurumKisa} ${turKisa} alım ilanı yayımlandı.`,
  ];
  if (kpssSartsizSayi > 0) descParcalar.push(`${kpssSartsizSayi} pozisyonda KPSS şartı yok.`);
  if (basTr && bitTr) descParcalar.push(`Başvurular ${basTr} – ${bitTr} arası${icBasvuru ? ' Kariyer Kapısı’nda' : ` ${kanal} üzerinden`}.`);
  const descriptionRaw = descParcalar.join(' ');
  const description = descriptionRaw.length <= 165
    ? descriptionRaw
    : descriptionRaw.slice(0, 162).replace(/\s+\S*$/, '') + '…';

  const odakAnahtar = odakAnahtarSec(kurumKisa, turKisa);
  const hedefAnahtarlar = [
    odakAnahtar,
    'Kariyer Kapısı ilanları',
    'kamu personel alımı',
  ].slice(0, 3);

  const etiketler = ['personel alımı', 'kariyer kapısı', turKisa === 'sürekli işçi' ? 'sürekli işçi alımı' : 'kamu ilanı'];
  if (kpssSartsizSayi > 0) etiketler.push('KPSS şartsız alım');

  const yasNotu = yasSiniriCikar(temizMetin || (altIlanlar[0]?.ilanMetni || ''));
  const govde = [];

  govde.push(
    `**${mdMetin(kurumAdi)}**${birimAdi && birimAdi !== kurumAdi && !genelBirim ? ` (${mdMetin(birimAdi)})` : ''}, Kariyer Kapısı üzerinden yeni **${turKisa}** alım ilanı yayımladı.` +
    (toplamKontenjan > 0 ? ` İlan kapsamında toplam **${kontenjanMetni}** kişi istihdam edilecek.` : '') +
    (basSaat && bitSaat ? ` Başvurular **${basSaat}** ile **${bitSaat}** arasında alınacak.` : ''),
  );
  govde.push('');

  govde.push('## İlan özeti');
  govde.push('');
  govde.push('| Bilgi | Ayrıntı |');
  govde.push('| --- | --- |');
  govde.push(`| Kurum | ${mdHucre(kurumAdi)} |`);
  if (birimAdi && !genelBirim && birimAdi !== kurumAdi) govde.push(`| Birim | ${mdHucre(birimAdi)} |`);
  if (ilanNo) govde.push(`| İlan No | \`${mdHucre(ilanNo)}\` |`);
  if (ilanTuruHam) govde.push(`| İlan Türü | ${mdHucre(ilanTuruHam)} |`);
  if (toplamKontenjan > 0) govde.push(`| Toplam Kontenjan | **${kontenjanMetni}** |`);
  if (sehirSet.size) govde.push(`| Görev Yeri | ${mdHucre([...sehirSet].slice(0, 8).join(', '))}${sehirSet.size > 8 ? ` (+${sehirSet.size - 8} il)` : ''} |`);
  if (basSaat) govde.push(`| Başvuru Başlangıcı | ${mdHucre(basSaat)} |`);
  if (bitSaat) govde.push(`| Son Başvuru | **${mdHucre(bitSaat)}** |`);
  if (yasNotu) govde.push(`| Yaş Şartı (Özet) | ${mdHucre(yasNotu)} |`);
  govde.push('');

  if (pozisyonSatirlari.length > 0) {
    govde.push('## Kadro ve pozisyon dağılımı');
    govde.push('');
    govde.push('| Pozisyon | Kontenjan | Görev Yeri | KPSS | Değerlendirme |');
    govde.push('| --- | ---: | --- | --- | --- |');
    for (const p of pozisyonSatirlari) {
      govde.push(`| ${mdHucre(p.unvan)} | ${mdHucre(p.adet)} | ${mdHucre(p.yer)} | ${mdHucre(p.kpss)} | ${mdHucre(p.degerleme)} |`);
    }
    govde.push('');
  }

  govde.push('## Başvuru nasıl yapılır?');
  govde.push('');
  govde.push(
    `1. İlan koşullarını ve pozisyonlara özel şartları [resmî ilan sayfasından](${kaynakUrl}) dikkatlice inceleyin.\n` +
    `2. Başvurunuzu ${icBasvuru ? 'e-Devlet şifrenizle ' : ''}[${kanal} başvuru sayfası](${basvuruUrl}) üzerinden tamamlayın.\n` +
    `3. Sistem dışından, posta veya elden yapılan başvuruların kabul edilip edilmeyeceği ilgili resmî metinde belirtilir; işlemlerinizi son saate bırakmayın.`,
  );
  govde.push('');

  if (temizMetin) {
    const ozetParagraf = temizMetin.split(/\n+/).map(s => s.trim()).filter(s => s.length >= 40)[0] || '';
    if (ozetParagraf) {
      govde.push('## Resmî duyuru girişi');
      govde.push('');
      govde.push(`> ${mdMetin(ozetParagraf.slice(0, 650))}${ozetParagraf.length > 650 ? '…' : ''}`);
      govde.push('');
    }
  }

  govde.push(
    `*Bu haber, [Kariyer Kapısı](${icBasvuru ? kaynakUrl : `${KK_SITE_BASE}/isealim`}) üzerindeki resmî ilan kayıtlarından otomatik derlenmiştir. Bağlayıcı olan her zaman ilgili kurumun yayımladığı resmî ilan metnidir.*`,
  );

  // Kişisel liste güvenlik süzgeci
  const tamGovde = govde.join('\n');
  if (yayinDisi(title, tamGovde)) {
    return null;
  }

  const slug = slugUret(title, guid);
  const frontmatter = [
    '---',
    `title: "${escapeYaml(title)}"`,
    `description: "${escapeYaml(description)}"`,
    `date: "${yayinTarihi}"`,
    ...(bitTr && /^\d{4}-\d{2}-\d{2}/.test(detay?.bitTarih || ozet?.bitTarih || '')
      ? [`anasayfaOneCikanSon: "${String(detay?.bitTarih || ozet?.bitTarih).slice(0, 10)}"`]
      : []),
    'kategori: ["Haberler", "Personel Alımı"]',
    `odakAnahtar: "${escapeYaml(odakAnahtar)}"`,
    `hedefAnahtarlar: [${hedefAnahtarlar.map(h => `"${escapeYaml(h)}"`).join(', ')}]`,
    `etiketler: [${etiketler.map(e => `"${escapeYaml(e)}"`).join(', ')}]`,
    `kaynak: "${escapeYaml(kaynakUrl)}"`,
    'sorular:',
    ...ilanSorulari({
      kurum: kurumKisa, tur: turKisa, kontenjan: toplamKontenjan > 0 ? kontenjanMetni : '', bas: basSaat, bit: bitSaat, kanal,
      kpss: pozisyonSatirlari.map(p => p.kpss), sehirler: [...sehirSet], yas: yasNotu,
    }).flatMap(x => [`  - soru: "${escapeYaml(x.soru)}"`, `    cevap: "${escapeYaml(x.cevap)}"`]),
    '---',
  ].join('\n');

  return {
    slug,
    title,
    guid,
    ilanNo,
    kaynakUrl,
    markdown: `${frontmatter}\n\n${tamGovde}\n`,
  };
}

async function kkPost(endpoint, payload, refererPath = '/isealim') {
  const r = await fetch(`${KK_API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { ...DEFAULT_HEADERS, Referer: `${KK_SITE_BASE}${refererPath}` },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25000),
  });
  if (r.status === 204) return null;
  if (!r.ok) throw new Error(`Kariyer Kapısı HTTP ${r.status} (${endpoint})`);
  return await r.json();
}

export async function aktifIlanlariGetir() {
  const data = await kkPost('/ilan/GetIseAlimPage', {
    krM_ID: 0,
    searchText: '',
    il: '0',
    ilanTuru: '0',
  });
  const liste = Array.isArray(data?.searchIlan) ? data.searchIlan : [];
  const simdi = Date.now();
  return liste.filter(i => {
    if (!i?.guid || i.onay !== 1) return false;
    if (!i.bitTarih) return true;
    const bitMs = Date.parse(String(i.bitTarih).slice(0, 10) + 'T23:59:59+03:00');
    return Number.isFinite(bitMs) && bitMs >= simdi;
  });
}

export async function ilanDetayGetir(guid) {
  const ref = `/IlanDetay?i=${encodeURIComponent(guid)}`;
  const [detay, altIlanlar] = await Promise.all([
    kkPost('/ilan/GetIlanPreviewPublic', { ilanGuid: guid }, ref),
    kkPost('/altilan/GetAltIlanInfoByIlanIdPublic', { ilanGuid: guid }, ref).catch(() => []),
  ]);
  return {
    detay: detay || {},
    altIlanlar: Array.isArray(altIlanlar) ? altIlanlar : [],
  };
}

async function durumOku() {
  if (!existsSync(DURUM_YOLU)) return null;
  return JSON.parse(await readFile(DURUM_YOLU, 'utf8'));
}

async function durumYaz(durum) {
  await mkdir(dirname(DURUM_YOLU), { recursive: true });
  await writeFile(DURUM_YOLU, JSON.stringify(durum, null, 2) + '\n', 'utf8');
}

async function ana() {
  const args = process.argv.slice(2);
  const kurulum = args.includes('--kurulum');
  const kuru = args.includes('--kuru');
  const sinirIdx = args.indexOf('--sinir');
  const maxYeni = sinirIdx >= 0 ? Math.max(1, Number(args[sinirIdx + 1]) || 5) : 5;
  const ornekIdx = args.indexOf('--ornek');
  const ornekGuid = ornekIdx >= 0 ? String(args[ornekIdx + 1] || '').trim() : '';

  const bugun = bugunIstanbul();
  const simdiIso = new Date().toISOString();
  const ilanlar = await aktifIlanlariGetir();
  console.log(`[kariyer-kapisi] ${ilanlar.length} aktif ilan okundu.`);

  if (ornekGuid) {
    const ozet = ilanlar.find(x => x.guid === ornekGuid) || { guid: ornekGuid, ilanTipi: 1 };
    const { detay, altIlanlar } = await ilanDetayGetir(ornekGuid);
    const haber = ilanHaberiOlustur(ozet, detay, altIlanlar, bugun);
    if (!haber) throw new Error('İlan yayın süzgecine takıldı veya üretilemedi.');
    if (kuru) {
      console.log(`=== ORNEK SLUG: ${haber.slug} ===\n${haber.markdown}`);
    } else {
      await mkdir(YAZI_DIZINI, { recursive: true });
      const hedef = join(YAZI_DIZINI, `${haber.slug}.md`);
      await writeFile(hedef, haber.markdown, 'utf8');
      console.log(`[kariyer-kapisi] Örnek haber yazıldı: ${hedef}`);
    }
    return;
  }

  let durum = await durumOku();
  if (!durum || kurulum) {
    const kayitlar = {};
    for (const i of ilanlar) {
      kayitlar[i.guid] = {
        ilkGorulme: durum?.ilanlar?.[i.guid]?.ilkGorulme || simdiIso,
        baslik: String(i.ilanBaslik || '').slice(0, 140),
        durum: durum?.ilanlar?.[i.guid]?.durum || 'baslangic',
        slug: durum?.ilanlar?.[i.guid]?.slug || null,
      };
    }
    const yeniDurum = {
      aciklama: 'Kariyer Kapısı (kariyerkapisi.gov.tr/isealim) görülen ilan kayıtları. İlk kurulumdaki ilanlar toplu haber yapılmaz; yalnız yeni eklenen ilanlar otomatik yazılır.',
      sonKontrol: simdiIso,
      ilanlar: kayitlar,
    };
    if (!kuru) await durumYaz(yeniDurum);
    console.log(`[kariyer-kapisi] Başlangıç (baseline) kaydedildi: ${Object.keys(kayitlar).length} ilan.`);
    return;
  }

  const gorulen = durum.ilanlar || {};
  const yeniler = ilanlar.filter(i => !gorulen[i.guid]);
  console.log(`[kariyer-kapisi] Yeni ilan sayısı: ${yeniler.length}`);
  if (!yeniler.length) return; // değişiklik yoksa dosyaya dokunulmaz, boş işleme oluşmaz

  let yazilan = 0;
  for (const ozet of yeniler) {
    if (yazilan >= maxYeni) {
      console.log(`[kariyer-kapisi] Tek koşu sınırı (${maxYeni}) doldu; kalan ilanlar sonraki koşuda işlenecek.`);
      break;
    }
    try {
      const { detay, altIlanlar } = await ilanDetayGetir(ozet.guid);
      const haber = ilanHaberiOlustur(ozet, detay, altIlanlar, bugun);
      if (!haber) {
        gorulen[ozet.guid] = { ilkGorulme: simdiIso, baslik: String(ozet.ilanBaslik || '').slice(0, 140), durum: 'atlandi', slug: null };
        console.log(`[kariyer-kapisi] Atlandı (süzgeç): ${ozet.guid}`);
        continue;
      }
      const hedef = join(YAZI_DIZINI, `${haber.slug}.md`);
      if (existsSync(hedef)) {
        gorulen[ozet.guid] = { ilkGorulme: simdiIso, baslik: haber.title, durum: 'mevcut', slug: haber.slug };
        console.log(`[kariyer-kapisi] Dosya zaten var: ${haber.slug}.md`);
        continue;
      }
      if (kuru) {
        console.log(`[kariyer-kapisi] (kuru) Yazılacaktı: ${haber.slug}.md — ${haber.title}`);
      } else {
        await writeFile(hedef, haber.markdown, 'utf8');
        gorulen[ozet.guid] = { ilkGorulme: simdiIso, baslik: haber.title, durum: 'yayinlandi', slug: haber.slug };
        console.log(`[kariyer-kapisi] Yazıldı: ${haber.slug}.md — ${haber.title}`);
      }
      yazilan++;
    } catch (err) {
      console.error(`[kariyer-kapisi] Hata (${ozet.guid}): ${err.message}`);
    }
  }

  durum.sonKontrol = simdiIso;
  durum.ilanlar = gorulen;
  if (!kuru) await durumYaz(durum);
  console.log(`[kariyer-kapisi] Tamamlandı. Yazılan yeni haber: ${yazilan}`);
}

const dogrudanCalisti = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (dogrudanCalisti) {
  ana().catch(err => {
    console.error('[kariyer-kapisi] FATAL:', err);
    process.exit(1);
  });
}
