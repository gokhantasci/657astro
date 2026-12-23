// Instagram görselleri (hikâye 1080x1920, gönderi 1080x1350). Her fonksiyon JPEG Buffer döner; veri dışarıdan gelir.
// Veri kaynağı: scripts/instagram-hikaye-veri.mjs. Yayın: scripts/instagram-otomasyon.mjs.
import sharp from 'sharp';
import { TEMALAR, kapakHazirla } from './instagram-kart-sablon.mjs';
import { GRUP_ADI } from './kesif-donem-haberi.mjs';
import { olc, satirlaraBol as sar, sigacakPunto, kirp } from './instagram-yazi-olcu.mjs';

const FONT = 'DejaVu Sans, Arial, Helvetica, sans-serif';
const SERIF = 'DejaVu Serif, Georgia, Times New Roman, serif';
// Renkler haber kartlarıyla aynı temalardan gelir (instagram-kart-sablon.mjs). Her görsel fonksiyonu başında temaUygula çağırır;
// tema anahtardan (tür + gün) türetilir: günler/türler arasında rastgele dağılır, aynı gün aynı tür aynı görünür.
// SVG her fonksiyonda eşzamanlı kurulduğundan modül düzeyindeki C bir çağrıdan ötekine karışmaz.
let C = {};
export function temaUygula(anahtar, zorla) {
  let h = 0; for (const ch of String(anahtar)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const env = process.env.IG_TEMA === undefined || process.env.IG_TEMA === '' ? undefined : Number(process.env.IG_TEMA);
  const t = TEMALAR[Number.isInteger(zorla) ? zorla : Number.isInteger(env) && TEMALAR[env] ? env : h % TEMALAR.length];
  C = { ad: t.ad, zemin: t.zemin1, zemin2: t.zemin2, kart: t.panel, kirmizi: t.vurgu, kirmiziUstu: t.vurguUstu, soluk: t.soluk, beyaz: t.yazi, altin: t.ikinci, altinUstu: t.ikinciUstu, yesil: '#2f9e63', cizgi: t.cizgi };
  return t;
}
temaUygula('varsayilan', 0);
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const virgul = (n, o = 2) => n.toLocaleString('tr-TR', { minimumFractionDigits: o, maximumFractionDigits: o });
const tlf2 = n => virgul(n) + ' TL';
export const tlf = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
export const tarihTR = iso => iso.slice(0, 10).split('-').reverse().join('.');
export const ayEkle = ({ yil, ay }, n) => { const i = yil * 12 + (ay - 1) + n; return { yil: Math.floor(i / 12), ay: (i % 12) + 1 }; };
export const ayEtiket = ({ yil, ay }) => `${AYLAR[ay - 1]} ${yil}`;
// "2027’de", "2026’da", "2025’te": yılın okunuşuna göre bulunma eki
const yilEki = y => ({ 0: y % 100 === 40 ? 'ta' : y % 100 === 20 ? 'de' : 'da', 1: 'de', 2: 'de', 3: 'te', 4: 'te', 5: 'te', 6: 'da', 7: 'de', 8: 'de', 9: 'da' })[y % 10];
export const ayDe = a => `${ayEtiket(a)}’${yilEki(a.yil)}`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const t = (x, y, s, boyut, renk = C.beyaz, agirlik = 700, anchor = 'start', font = FONT) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${boyut}" font-weight="${agirlik}" fill="${renk}">${esc(s)}</text>`;
// Künye: 657 kutusu + alan adı, altında ince çizgi ve kalın vurgu parçası (gazete başlığı).
const beyazVurgu = () => C.kirmizi === '#ffffff';
const logo = (x, y) => `<rect x="${x}" y="${y}" width="124" height="64" fill="${beyazVurgu() ? '#ffffff' : '#c8102e'}"/>${t(x + 62, y + 46, '657', 42, beyazVurgu() ? '#b30f22' : '#ffffff', 700, 'middle')}${t(x + 140, y + 46, '.com.tr', 42)}`;
const kunyeCizgi = y => `<rect x="56" y="${y + 2}" width="968" height="2" fill="${C.cizgi}" opacity=".35"/><rect x="56" y="${y}" width="190" height="6" fill="${C.kirmizi}"/>`;
const rozet = (y, metin, renk, genislik) => `<rect x="56" y="${y}" width="${genislik}" height="56" fill="${renk}"/>${t(56 + genislik / 2, y + 39, metin, 26, renk === C.yesil ? '#ffffff' : C.altinUstu, 700, 'middle')}`;
// Rozet genişliği metne göre
const rozetOto = (y, metin, renk) => rozet(y, metin, renk, Math.round(olc(metin, 26, 'sans') + 60));
const jpeg = async (govde, h) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}" viewBox="0 0 1080 ${h}"><defs><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.zemin}"/><stop offset="1" stop-color="${C.zemin2}"/></linearGradient></defs><rect width="1080" height="${h}" fill="url(#z)"/>${govde}</svg>`)).jpeg({ quality: 92 }).toBuffer();
const kart = (y, h, ic) => `<rect x="56" y="${y}" width="968" height="${h}" fill="${C.kart}"/><rect x="56" y="${y}" width="968" height="${h}" fill="none" stroke="${C.cizgi}" stroke-opacity=".18" stroke-width="2"/><rect x="56" y="${y}" width="14" height="${h}" fill="${C.kirmizi}"/>${ic}`;
const baslikSatirlari = (satirlar, y = 470, boy = 70, adim = 92) => satirlar.map((l, i) => t(56, y + i * adim, l, boy, C.beyaz, 700, 'start', SERIF)).join('');
const cizgi = y => `<rect x="120" y="${y}" width="840" height="1" fill="${C.soluk}" opacity=".4"/>`;
const altSatir = (y, e, d, dRenk = C.beyaz) => t(120, y, e, 34, C.soluk, 400) + t(990, y + 4, d, 50, dRenk, 700, 'end');

const hikaye = (tarihYazi, govde, altNot) => jpeg(logo(56, 100) + t(1024, 150, tarihYazi, 32, C.soluk, 400, 'end') + kunyeCizgi(194) + govde
  + t(56, 1790, altNot, 30, C.soluk, 400) + `<rect y="1904" width="1080" height="16" fill="${C.kirmizi}"/>`, 1920);
const gonderi = (tarihYazi, govde) => jpeg(logo(56, 40) + t(1024, 90, tarihYazi, 32, C.soluk, 400, 'end') + kunyeCizgi(124) + govde + `<rect y="1334" width="1080" height="16" fill="${C.kirmizi}"/>`, 1350);

// ---------- 1) Günlük geri sayım hikâyesi ----------
// o: { baslik, kalan (gün), saat ('10:00' | ''), tarih (YYYY-MM-DD), bugun (YYYY-MM-DD) }
export async function geriSayimHikayesi(o) {
  temaUygula('geri:' + o.bugun);
  const baslik = o.baslik.replace(' · ', ': ');
  const boy = sigacakPunto(baslik, 968, 70);
  const satir = sar(baslik, 968, boy);
  let g = rozet(300, 'GERİ SAYIM', C.altin, 230) + baslikSatirlari(satir, 470, boy);
  const y0 = 470 + satir.length * 92 + 80;
  const n = String(o.kalan);
  const ic = o.kalan > 1
    ? t(120, y0 + 330, n, 330) + t(120 + n.length * 215 + 30, y0 + 330, 'gün kaldı', 84)
    : t(120, y0 + 290, o.kalan === 0 ? 'Bugün' : 'Yarın', 220) + t(120, y0 + 405, o.kalan === 0 ? (o.saat ? `saat ${o.saat}’da` : 'son gün') : (o.saat ? `saat ${o.saat}’da` : 'son 1 gün'), 66, C.kirmizi);
  g += kart(y0, 520, ic + t(120, y0 + 480, tarihTR(o.tarih), 40, C.soluk, 400));
  return hikaye(tarihTR(o.bugun), g, 'Tüm sayaçlar: 657.com.tr');
}

// ---------- 2) Enflasyon verisi yarın/bugün hikâyesi ----------
// o: { baslik ('Aralık 2026 enflasyon verisi'), kalan (0|1), saat, tarih, bugun }
export async function enflasyonDuyuruHikayesi(o) {
  temaUygula('enf:' + o.bugun);
  const satir = sar(o.baslik, 900, 76);
  let g = rozet(300, 'TÜİK AÇIKLIYOR', C.altin, 330) + baslikSatirlari(satir, 470, 76);
  const y0 = 470 + satir.length * 92 + 100;
  g += kart(y0, 460, t(120, y0 + 220, o.kalan === 0 ? 'Bugün' : 'Yarın', 220) + t(120, y0 + 350, `saat ${o.saat}’da açıklanacak`, 62) + t(120, y0 + 420, tarihTR(o.tarih), 40, C.soluk, 400));
  g += t(56, y0 + 580, 'Memur ve emekli zammı bu rakamla belli oluyor', 34, C.soluk, 400);
  return hikaye(tarihTR(o.bugun), g, 'Anında hesaplama: 657.com.tr');
}

// ---------- 3) Beklenti güncellendi gönderisi ----------
// v: hikayeVerisi().enflasyon ; bugun: YYYY-MM-DD
export async function beklentiGonderisi(v, bugun) {
  temaUygula('beklenti:' + bugun);
  const b = v.ilkBeklenen, hedef = ayEtiket(v.hedef);
  let s = rozetOto(160, 'BEKLENTİ GÜNCELLENDİ', C.altin);
  s += t(56, 300, `${ayEtiket(b)} aylık enflasyon`, 50) + t(56, 365, 'beklentisi', 50);
  s += t(56, 580, '%' + virgul(b.oran), 220) + t(56, 650, `TCMB Piyasa Katılımcıları Anketi · ${v.anket}`, 32, C.soluk, 400);
  const satirlar = [[`${hedef} memur zammı (tahmini)`, v.zam.memur], ['SSK / Bağ-Kur zammı (tahmini)', v.zam.ssk], ['Memur enflasyon farkı (tahmini)', v.zam.fark]];
  s += satirlar.map(([e, d], i) => `<rect x="56" y="${740 + i * 150}" width="968" height="124" rx="22" fill="${C.kart}"/>` + t(90, 815 + i * 150, e, 34, C.soluk, 400) + t(990, 818 + i * 150, '%' + virgul(d), 56, C.beyaz, 700, 'end')).join('');
  s += t(56, 1260, 'Hesaplama robotu: 657.com.tr/enflasyon-farki-hesaplama-robotu', 26, C.soluk, 400);
  return gonderi(tarihTR(bugun), s);
}

// ---------- 4) Resmî veri girildi gönderisi ----------
export async function veriGonderisi(v, bugun) {
  temaUygula('veri:' + bugun);
  const resmi = v.aylar.filter(a => a.resmi), son = resmi[resmi.length - 1], en = Math.max(...resmi.map(a => a.oran));
  let s = rozetOto(160, 'TÜİK AÇIKLADI', C.yesil);
  s += t(56, 300, `${ayEtiket(son)} aylık enflasyon (TÜFE)`, 50);
  s += t(56, 520, '%' + virgul(son.oran), 220) + t(56, 590, `${AYLAR[resmi[0].ay - 1]}–${AYLAR[son.ay - 1]} toplam: %${virgul(v.toplamResmi)}`, 38, C.altin, 700);
  resmi.forEach((a, i) => {
    const y = 660 + i * 76, w = Math.max(40, (a.oran / en) * 600);
    s += t(56, y + 38, AYLAR[a.ay - 1], 30, C.soluk, 400) + `<rect x="230" y="${y}" width="${w}" height="50" rx="10" fill="${a === son ? C.kirmizi : C.kart}"/>` + t(230 + w + 18, y + 37, '%' + virgul(a.oran), 32);
  });
  const hedef = ayEtiket(v.hedef);
  const bek = v.ilkBeklenen && v.ilkBeklenen.oran != null ? v.ilkBeklenen : null;
  s += bek
    ? t(56, 1170, `${AYLAR[bek.ay - 1]} beklentisi %${virgul(bek.oran)} ile ${hedef} memur`, 32, C.soluk, 400) + t(56, 1220, `zammı görünümü: %${virgul(v.zam.memur)}`, 46)
    : t(56, 1170, `${hedef} memur ve memur emeklisi zammı`, 32, C.soluk, 400) + t(56, 1220, `%${virgul(v.zam.memur)}`, 46);
  s += t(56, 1295, 'Kaynak: TÜİK · 657.com.tr', 26, C.soluk, 400);
  return gonderi(tarihTR(bugun), s);
}

// ---------- 5) Haber özeti gönderisi ----------
export async function haberOzetiGonderisi(v, bugun) {
  temaUygula('ozet:' + bugun);
  const hedef = ayEtiket(v.hedef);
  let s = rozetOto(160, 'HABER ÖZETİ', C.altin);
  s += t(56, 300, v.baslik, 50) + t(56, 360, 'Aylık TÜFE · resmî veri ve beklenti', 32, C.soluk, 400);
  v.aylar.forEach((r, i) => {
    const y = 410 + i * 92, etiket = r.resmi ? 'Resmî (TÜİK)' : 'Beklenti (TCMB)';
    s += `<rect x="56" y="${y}" width="968" height="76" rx="16" fill="${C.kart}"/>` + t(90, y + 51, ayEtiket(r), 34, C.beyaz, 400)
      + t(640, y + 51, r.oran == null ? '—' : '%' + virgul(r.oran), 40, C.beyaz, 700, 'end')
      + (r.oran == null ? '' : `<rect x="${r.resmi ? 700 : 690}" y="${y + 14}" width="${r.resmi ? 280 : 290}" height="48" rx="24" fill="${r.resmi ? C.yesil : C.altin}"/>` + t(r.resmi ? 840 : 835, y + 48, etiket, 24, r.resmi ? '#ffffff' : C.altinUstu, 700, 'middle'));
  });
  s += `<rect x="56" y="990" width="968" height="1" fill="${C.soluk}" opacity=".4"/>` + t(56, 1050, `${hedef} hesabı`, 36, C.altin);
  s += t(56, 1110, 'Memur ve memur emeklisi zammı', 34, C.soluk, 400) + t(1024, 1114, '%' + virgul(v.zam.memur), 56, C.beyaz, 700, 'end');
  s += t(56, 1180, 'SSK ve Bağ-Kur zammı', 34, C.soluk, 400) + t(1024, 1184, '%' + virgul(v.zam.ssk), 56, C.beyaz, 700, 'end');
  s += t(56, 1260, `Dönem toplu sözleşme zammı %${virgul(v.sozlesme.zam)} + %${virgul(v.sozlesme.sonraki)} · Haberin tamamı: 657.com.tr`, 26, C.soluk, 400);
  return gonderi(tarihTR(bugun), s);
}

// Büyük kart içi yüzde rakamının sağ kenardan taşmaması için karakter sayısına göre punto ölçeği
const devYuzdeBoyut = (metin, baz = 240) => {
  const n = String(metin).length;
  if (n <= 4) return baz;
  if (n === 5) return Math.min(baz, 210);
  if (n === 6) return Math.min(baz, 182);
  return Math.min(baz, 156);
};

// ---------- 6) Bedelli askerlik hikâyesi ----------
export async function bedelliHikayesi(v, bugun) {
  temaUygula('bedelli:' + bugun);
  const b = v.bedelli, oranYazi = '%' + virgul(b.oran);
  let g = rozet(300, 'BEDELLİ ASKERLİK', C.altin, 360) + baslikSatirlari([`${ayDe(v.hedef)} bedelli`, 'askerlik bedeli artacak']);
  g += kart(700, 640, t(120, 955, oranYazi, devYuzdeBoyut(oranYazi)) + t(120, 1050, 'artış bekleniyor', 70, C.kirmizi) + cizgi(1100)
    + altSatir(1170, 'Bugünkü bedel', tlf(b.mevcut)) + altSatir(1260, `${ayEtiket(v.hedef)} bedeli (tahmini)`, tlf(b.yeni), C.altin));
  g += t(56, 1440, 'Bedel, memur maaş katsayısıyla birlikte artar.', 30, C.soluk, 400) + t(56, 1485, `Artış oranı memur zammı görünümüne eşittir (${b.gosterge.toLocaleString('tr-TR')} gösterge).`, 30, C.soluk, 400);
  return hikaye(tarihTR(bugun), g, 'Hesaplama robotu: 657.com.tr');
}

// ---------- 7) Kira artış oranı hikâyesi ----------
export async function kiraHikayesi(v, bugun) {
  temaUygula('kira:' + bugun);
  const k = v.kira, ornek = 25000, oran = k.oran, oranYazi = '%' + virgul(oran);
  let g = rozet(300, 'KİRA ARTIŞI', C.altin, 260) + baslikSatirlari([`${ayDe(k.donem)} yenilenen`, 'kiralarda artış sınırı']);
  g += kart(700, 640, t(120, 955, oranYazi, devYuzdeBoyut(oranYazi)) + t(120, 1050, k.tahmini ? 'tahmini üst sınır' : 'üst sınır', 70, C.kirmizi) + cizgi(1100)
    + altSatir(1170, `${ornek.toLocaleString('tr-TR')} TL kira için artış`, tlf(ornek * oran / 100))
    + altSatir(1260, k.tahmini ? 'Yeni kira (tahmini)' : 'Yeni kira', tlf(ornek * (1 + oran / 100)), C.altin));
  if (k.resmiOnceki) g += t(56, 1440, `${ayDe(k.resmiOnceki.donem)} yenilenen kiralar için sınır: %${virgul(k.resmiOnceki.oran)} (resmî)`, 30, C.soluk, 400);
  g += t(56, 1485, 'Sınır = TÜFE 12 aylık ortalama değişimi (TBK m.344).', 30, C.soluk, 400);
  return hikaye(tarihTR(bugun), g, 'Kira artışı hesaplama: 657.com.tr');
}

// ---------- 8) Zabıt katibi maaşı hikâyesi ----------
export async function zabitHikayesi(v, bugun) {
  temaUygula('zabit:' + bugun);
  const z = v.zabit;
  let g = rozet(300, 'ZABIT KATİBİ MAAŞI', C.altin, 400) + baslikSatirlari([`${ayEtiket(v.hedef)} için beklenen`, 'Zabıt Katibi maaşı']);
  const satir = (y, et, profil, mevcut, yeni) => kart(y, 330, t(120, y + 70, et, 36, C.altin) + t(120, y + 120, profil, 30, C.soluk, 400) + t(120, y + 250, tlf(yeni), 110) + t(120, y + 305, 'Şu an ' + tlf(mevcut), 30, C.soluk, 400));
  g += satir(700, 'EN DÜŞÜK', z.dusukProfil, z.mevcutDusuk, z.dusuk) + satir(1060, 'EN YÜKSEK', z.yuksekProfil, z.mevcutYuksek, z.yuksek);
  g += t(56, 1460, `%${virgul(z.oran)} zam görünümüyle net maaş. Aile yardımı ve`, 30, C.soluk, 400) + t(56, 1505, 'kişisel kesintiler tutarı değiştirir.', 30, C.soluk, 400);
  return hikaye(tarihTR(bugun), g, 'Maaş hesaplama: 657.com.tr');
}

// ---------- Yeni katsayı döneminde adliye keşif harcırahı (gönderi ve hikâye) ----------
// v: scripts/kesif-donem-haberi.mjs → donemVerisi
const kesifKartlari = (v, y0, boy, adim) => v.gruplar.map((g, i) => {
  const y = y0 + i * adim, ad = GRUP_ADI[g.gosterge] || `${g.gosterge} gösterge`;
  return kart(y, boy, t(100, y + 52, ad, 32, C.altin) + t(100, y + boy - 44, tlf2(g.yeni), 84)
    + t(990, y + boy - 76, `${g.gosterge} gösterge`, 28, C.soluk, 400, 'end') + t(990, y + boy - 36, 'önceki ' + tlf2(g.eski), 28, C.soluk, 400, 'end'));
}).join('');

export async function kesifDonemGonderisi(v, tarih) {
  temaUygula('kesif:' + v.donem);
  let g = rozet(160, 'ADLİYE', C.altin, 190) + t(56, 312, 'Keşif harcırahı', 90, C.beyaz, 700, 'start', SERIF)
    + t(56, 372, `${v.donemAdi} · keşif başına brüt`, 34, C.soluk, 400)
    + kesifKartlari(v, 420, 230, 258)
    + t(56, 1250, `Aylık üst sınır: ${tlf2(v.tavan)}`, 30, C.soluk, 400) + t(56, 1300, 'Hesaplama: 657.com.tr/kesif-harcirahi-hesaplama', 28, C.soluk, 400);
  return gonderi(tarihTR(tarih), g);
}

export async function kesifDonemHikayesi(v, tarih) {
  temaUygula('kesif:' + v.donem);
  let g = rozet(300, 'ADLİYE', C.altin, 190) + baslikSatirlari(['Keşif harcırahı', 'ne kadar oldu?'], 470, 84, 104)
    + t(56, 650, `${v.donemAdi} · keşif başına brüt`, 36, C.soluk, 400)
    + kesifKartlari(v, 700, 270, 306)
    + t(56, 1660, `Aylık üst sınır: ${tlf2(v.tavan)}`, 32, C.soluk, 400);
  return hikaye(tarihTR(tarih), g, 'Haber ve hesaplama: 657.com.tr');
}

// ---------- Akşam hikâyesi: İstanbul akaryakıt fiyatları ve piyasa şeridi ----------
// v: aksamVerisi() çıktısı (instagram-aksam-veri.mjs)
export async function aksamHikayesi(v) {
  temaUygula('aksam:' + v.gun);
  const yakit = v.yakit.map(([ad, tutar], i) => {
    const x = 56 + i * 330;
    return `<rect x="${x}" y="560" width="308" height="212" fill="${C.kart}"/><rect x="${x}" y="560" width="308" height="8" fill="${C.kirmizi}"/>`
      + t(x + 28, 628, ad, 34, C.soluk, 400) + t(x + 28, 706, virgul(tutar), 66) + t(x + 28, 750, 'TL / litre', 26, C.soluk, 400);
  }).join('');
  const satirlar = v.piyasa.map((k, i) => {
    const y = 868 + i * 84, renk = k.degisim > 0 ? '#1f7a4a' : k.degisim < 0 ? '#c8102e' : '#5b6675';
    const ok = k.degisim > 0 ? `M800 ${y - 8} L812 ${y - 26} L824 ${y - 8} Z` : k.degisim < 0 ? `M800 ${y - 26} L812 ${y - 8} L824 ${y - 26} Z` : `M800 ${y - 20} H824 V${y - 14} H800 Z`;
    return (i ? `<rect x="92" y="${y - 58}" width="896" height="1" fill="${C.soluk}" opacity=".3"/>` : '')
      + t(92, y, k.ad, 36, C.beyaz, 400) + t(758, y, k.deger, 42, C.beyaz, 700, 'end')
      + `<rect x="784" y="${y - 41}" width="204" height="50" fill="${renk}"/><path d="${ok}" fill="#ffffff"/>` + t(972, y - 4, k.yuzde, 30, '#ffffff', 700, 'end');
  }).join('');
  const g = rozetOto(256, 'İSTANBUL', C.altin) + baslikSatirlari(['Akaryakıt ve piyasa'], 410, 78)
    + t(56, 476, `${v.tarihYazi} · saat ${v.saat} verileri`, 34, C.soluk, 400)
    + t(56, 536, 'Akaryakıt pompa fiyatı', 28, C.soluk, 700) + yakit
    + `<rect x="56" y="800" width="968" height="${v.piyasa.length * 84 + 20}" fill="${C.kart}"/>` + satirlar
    + t(56, 1624, v.not, 26, C.soluk, 400) + t(56, 1662, 'Akaryakıt: Petrol Ofisi. Yatırım tavsiyesi değildir.', 26, C.soluk, 400);
  return hikaye(tarihTR(v.gun), g, 'Kendi ilinizin fiyatı: 657.com.tr');
}

// ---------- Sabah deprem hikâyesi: son 24 saat (AFAD) ----------
// v: depremVerisi() çıktısı (instagram-deprem-veri.mjs)
export async function depremHikayesi(v) {
  temaUygula('deprem:' + v.gun);
  const e = v.enBuyuk, buyuk = Math.max(1, ...v.iller.map((i) => i.adet));
  const yerBoy = sigacakPunto(e.yer, 560, 52), yer = kirp(sar(e.yer, 560, yerBoy), 2, 560, yerBoy);
  let g = rozetOto(256, 'DEPREM', C.altin) + baslikSatirlari(['Son 24 saatin depremleri'], 410, 78)
    + t(56, 476, `${v.tarihYazi} · saat ${v.saat} itibarıyla`, 34, C.soluk, 400);
  g += [['Toplam deprem', v.toplam], ['3,0 ve üzeri', v.ucUstu]].map(([ad, n], i) => `<rect x="${56 + i * 495}" y="524" width="473" height="216" fill="${C.kart}"/><rect x="${56 + i * 495}" y="524" width="473" height="8" fill="${C.kirmizi}"/>`
    + t(92 + i * 495, 592, ad, 34, C.soluk, 400) + t(92 + i * 495, 704, n.toLocaleString('tr-TR'), 104)).join('');
  g += `<rect x="56" y="764" width="968" height="290" fill="${C.kart}"/>` + t(92, 824, 'En büyük deprem', 34, C.soluk, 400)
    + t(92, 988, virgul(e.buyukluk, 1), 150, C.altin) + yer.map((s, i) => t(410, (yer.length > 1 ? 896 : 920) + i * Math.round(yerBoy * 1.15), s, yerBoy)).join('')
    + t(410, 1016, `${e.zaman}${e.derinlik == null ? '' : ` · ${virgul(e.derinlik, 1)} km derinde`}`, 28, C.soluk, 400);
  g += t(56, 1124, 'En hareketli iller', 34, C.soluk, 700) + v.iller.map((il, i) => {
    const y = 1156 + i * 92;
    return `<rect x="56" y="${y}" width="968" height="78" fill="${C.kart}"/><rect x="56" y="${y}" width="${Math.max(14, Math.round(968 * il.adet / buyuk))}" height="78" fill="${C.kirmizi}" opacity=".32"/>`
      + t(92, y + 53, il.ad, 40) + t(988, y + 53, String(il.adet), 44, C.beyaz, 700, 'end');
  }).join('');
  g += t(56, 1664, 'Kaynak: AFAD. Sayılar yeni kayıtlarla değişebilir.', 26, C.soluk, 400);
  return hikaye(tarihTR(v.gun), g, 'Canlı liste ve harita: 657.com.tr/deprem');
}

// ---------- 9) Haber hikâyesi (personel, HSK vb. yeni haber için genel şablon) ----------
// o: { id, baslik, kategori ('Personel'), aciklama, tarih (YYYY-MM-DD), kapak (isteğe bağlı dosya yolu) }
export async function haberHikayesi(o) {
  const tm = temaUygula('haber:' + (o.id || o.baslik));
  const etiket = String(o.kategori || 'Haber').toLocaleUpperCase('tr-TR'), etW = Math.round(etiket.length * 23 + 54);
  const kapakVar = Boolean(o.kapak);
  const baslikBoy = sigacakPunto(o.baslik, 968, kapakVar ? 68 : 90);
  const enFazla = kapakVar ? 5 : 7;
  const satir = kirp(sar(o.baslik, 968, baslikBoy), enFazla, 968, baslikBoy);
  const adim = Math.round(baslikBoy * 1.22), y0 = kapakVar ? 930 : 460, son = y0 + (satir.length - 1) * adim;
  const acik = o.aciklama ? sar(o.aciklama, 968, 32, 'sans').slice(0, 3) : [];
  let g = '';
  if (kapakVar) g += `<rect x="56" y="262" width="968" height="484" fill="none" stroke="${C.cizgi}" stroke-opacity=".25" stroke-width="2"/>`
    + `<rect x="56" y="746" width="${etW}" height="54" fill="${C.kirmizi}"/>` + t(56 + etW / 2, 783, etiket, 26, C.kirmiziUstu, 700, 'middle');
  else g += `<rect x="56" y="290" width="${etW}" height="54" fill="${C.kirmizi}"/>` + t(56 + etW / 2, 327, etiket, 26, C.kirmiziUstu, 700, 'middle');
  g += baslikSatirlari(satir, y0, baslikBoy, adim);
  g += `<rect x="56" y="${son + 40}" width="120" height="8" fill="${C.kirmizi}"/>`;
  g += acik.map((l, i) => t(56, son + 120 + i * 48, l, 32, C.soluk, 400)).join('');
  g += `<rect x="56" y="1620" width="968" height="2" fill="${C.cizgi}" opacity=".35"/>`
    + t(56, 1690, 'HABERİN TAMAMI İÇİN', 24, C.soluk, 700) + t(56, 1750, '657.com.tr', 46)
    + `<rect x="940" y="1650" width="84" height="84" fill="${C.kirmizi}"/><path d="M962 1692 H1002 M986 1674 L1004 1692 L986 1710" fill="none" stroke="${C.kirmiziUstu}" stroke-width="7" stroke-linecap="square"/>`;
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs><linearGradient id="z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.zemin}"/><stop offset="1" stop-color="${C.zemin2}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#z)"/>${logo(56, 100)}${t(1024, 150, tarihTR(o.tarih), 32, C.soluk, 400, 'end')}${kunyeCizgi(194)}${g}<rect y="1904" width="1080" height="16" fill="${C.kirmizi}"/></svg>`);
  const katmanlar = [];
  if (kapakVar) katmanlar.push({ input: await kapakHazirla(sharp, o.kapak), top: 262, left: 56 });
  return sharp(svg).composite(katmanlar).jpeg({ quality: 92 }).toBuffer();
}

// ---------- 10) Personel ve HSK haberi gönderisi (Bakanlık haberleri -> Personel / HSK) ----------
// h: { source, institution, title, date, url, tags, personel }
export async function personelHaberiGonderisi(h) {
  const tema = temaUygula('personel:' + h.url);
  const sonucMu = (h.tags || []).some(x => /sonuç|ilan/i.test(x)) || /sonuç|başarılı/i.test(h.title);
  const hskMi = h.source === 'HSK';
  const bbkMi = h.source === 'BBK';
  const kurum = h.institution || (hskMi ? 'HÂKİMLER VE SAVCILAR KURULU' : bbkMi ? 'BİLİRKİŞİLİK BÖLGE KURULU' : 'ADALET BAKANLIĞI');
  const rozetMetin = bbkMi ? 'BBK DUYURUSU' : sonucMu ? 'SONUÇ & İLAN' : (hskMi ? 'HSK DUYURUSU' : 'PERSONEL DUYURUSU');
  let s = rozetOto(155, rozetMetin, sonucMu ? C.yesil : C.altin);
  const kurumBoy = sigacakPunto(kurum.replace(/\s+/g, '\u00a0'), 968, kurum.length > 26 ? 46 : 54, 'sans');
  s += t(56, 294, kurum, kurumBoy, C.altin, 800);
  let boy = sigacakPunto(h.title, 968, 60);
  let satir = sar(h.title, 968, boy);
  if (satir.length > 4) { boy = Math.min(boy, 50); satir = sar(h.title, 968, boy); }
  satir = kirp(satir, 6, 968, boy);
  const adim = Math.round(boy * 1.24);
  const yBaslik = 374;
  s += baslikSatirlari(satir, yBaslik, boy, adim);
  const acikTema = tema.ad === 'gazete-krem' || tema.ad === 'haber-beyaz' || tema.ad === 'kum-acik' || tema.ad === 'buz-mavi';
  const yayinRenk = acikTema
    ? '#15803d'
    : (tema.ad === 'son-dakika-kirmizi' || tema.ad === 'bordo-manset' || tema.ad === 'zumrut-bulten' ? '#fde047' : '#4ade80');
  s += t(56, yBaslik + satir.length * adim + 4, 'Yayınlandı', boy, yayinRenk, 800, 'start', SERIF);
  let host = 'adalet.gov.tr';
  try { host = new URL(h.url).hostname.replace(/^www\./, ''); } catch {}
  const etiketYazi = (h.tags && h.tags.length ? h.tags.join(' · ') : (hskMi ? 'HSK Duyurusu' : bbkMi ? 'Bilirkişilik' : 'Personel Duyurusu'));
  const etiketSigan = kirp(sar(etiketYazi, 660, 30, 'sans'), 1, 660, 30, 'sans')[0];
  const yK = 960;
  s += kart(yK, 240,
    t(100, yK + 66, 'Kategori', 28, C.soluk, 400) + t(980, yK + 66, etiketSigan, 30, C.beyaz, 700, 'end')
    + cizgi(yK + 95)
    + t(100, yK + 148, 'Resmî kaynak', 28, C.soluk, 400) + t(980, yK + 148, host, 30, C.altin, 700, 'end')
    + cizgi(yK + 177)
    + t(100, yK + 218, 'Yayın tarihi', 28, C.soluk, 400) + t(980, yK + 218, tarihTR(h.date), 30, C.beyaz, 700, 'end'));
  s += t(56, 1275, bbkMi ? 'Tüm BBK duyuruları: 657.com.tr/kurum-haberleri/bbk/' : 'Resmî duyuru ve tüm personel haberleri: 657.com.tr/kurum-haberleri', 26, C.soluk, 400);
  return gonderi(tarihTR(h.date), s);
}

// ---------- 11) Özel günler, millî/dinî bayramlar ve anma günleri gönderisi ----------
// o: { tur ('adalet'|'milli'|'anma'|'bayram'|'kandil'|'ozel'), rozet, tarih, baslik, mesaj, altNot? }
export async function ozelGunGonderisi(o) {
  const paletler = {
    adalet: { zemin: '#0b1a2f', zemin2: '#132d52', kart: '#183760', kirmizi: '#e63946', kirmiziUstu: '#ffffff', soluk: '#c2cde0', beyaz: '#ffffff', altin: '#ffd23f', altinUstu: '#0b1a2f', yesil: '#2f9e63', cizgi: '#ffffff' },
    milli:  { zemin: '#9e0b1c', zemin2: '#6e0713', kart: '#850918', kirmizi: '#ffffff', kirmiziUstu: '#9e0b1c', soluk: '#f7d4d8', beyaz: '#ffffff', altin: '#ffd23f', altinUstu: '#6e0713', yesil: '#2f9e63', cizgi: '#ffffff' },
    anma:   { zemin: '#14171c', zemin2: '#222730', kart: '#1d2129', kirmizi: '#c8102e', kirmiziUstu: '#ffffff', soluk: '#b8bec8', beyaz: '#ffffff', altin: '#e5b84b', altinUstu: '#14171c', yesil: '#2f9e63', cizgi: '#ffffff' },
    bayram: { zemin: '#0c3b2e', zemin2: '#08271f', kart: '#134c3c', kirmizi: '#e5b84b', kirmiziUstu: '#08271f', soluk: '#c3ddd4', beyaz: '#ffffff', altin: '#f4ce6a', altinUstu: '#08271f', yesil: '#2f9e63', cizgi: '#ffffff' },
    kandil: { zemin: '#18243c', zemin2: '#0f1728', kart: '#213150', kirmizi: '#e5b84b', kirmiziUstu: '#0f1728', soluk: '#c4cede', beyaz: '#ffffff', altin: '#f4ce6a', altinUstu: '#0f1728', yesil: '#2f9e63', cizgi: '#ffffff' },
    ozel:   { zemin: '#f7f3ea', zemin2: '#ece4d2', kart: '#ffffff', kirmizi: '#c8102e', kirmiziUstu: '#ffffff', soluk: '#4f4f4f', beyaz: '#111111', altin: '#172d4b', altinUstu: '#ffffff', yesil: '#2f9e63', cizgi: '#111111' },
  };
  C = paletler[o.tur] || paletler.adalet;

  // Sağ üstte zarif süsleme motifi (türe göre)
  let motif = '';
  if (o.tur === 'milli') {
    motif = `<circle cx="920" cy="240" r="68" fill="${C.beyaz}" opacity=".16"/><circle cx="940" cy="240" r="54" fill="${C.zemin}" opacity=".95"/><polygon points="972,240 990,246 979,261 980,242 962,250" fill="${C.beyaz}" opacity=".25"/>`;
  } else if (o.tur === 'bayram' || o.tur === 'kandil') {
    motif = `<circle cx="920" cy="235" r="60" fill="${C.altin}" opacity=".22"/><circle cx="942" cy="228" r="50" fill="${C.zemin}"/>`;
  }

  let s = motif;
  const rozetRenk = o.tur === 'milli' ? C.beyaz : (o.tur === 'bayram' || o.tur === 'kandil' || o.tur === 'anma') ? C.altin : C.kirmizi;
  const rozetYaziRenk = o.tur === 'milli' ? C.kirmiziUstu : (o.tur === 'bayram' || o.tur === 'kandil' || o.tur === 'anma') ? C.altinUstu : C.kirmiziUstu;
  const rw = Math.round(olc(o.rozet, 26, 'sans') + 64);
  s += `<rect x="56" y="175" width="${rw}" height="54" fill="${rozetRenk}"/>` + t(56 + rw / 2, 211, o.rozet, 26, rozetYaziRenk, 700, 'middle');

  // Ana başlık (gün adı)
  let bBoy = 72;
  bBoy = sigacakPunto(o.baslik, 940, bBoy);
  let bSatir = sar(o.baslik, 940, bBoy);
  if (bSatir.length > 3) { bBoy = Math.min(bBoy, 58); bSatir = sar(o.baslik, 940, bBoy); }
  const bAdim = Math.round(bBoy * 1.2);
  s += baslikSatirlari(bSatir, 325, bBoy, bAdim);
  const yCizgi = 325 + (bSatir.length - 1) * bAdim + 48;
  s += `<rect x="56" y="${yCizgi}" width="140" height="8" fill="${C.altin}"/>`;

  // Tebrik / anma metni kartı
  let mBoy = 40;
  let mSatir = sar(o.mesaj, 860, mBoy, 'sans');
  if (mSatir.length > 5) { mBoy = 34; mSatir = sar(o.mesaj, 860, mBoy, 'sans'); }
  if (mSatir.length > 7) mSatir = mSatir.slice(0, 7);
  const mAdim = Math.round(mBoy * 1.45);
  const yKart = Math.max(yCizgi + 55, 620);
  const hKart = Math.max(300, mSatir.length * mAdim + 110);
  const mHtml = mSatir.map((l, i) => t(106, yKart + 88 + i * mAdim, l, mBoy, C.beyaz, 400)).join('');
  s += kart(yKart, hKart, mHtml);

  s += t(56, 1275, o.altNot || '657.com.tr · Kamu Personeli ve Adliye Portalı', 26, C.soluk, 400);
  return gonderi(tarihTR(o.tarih), s);
}
