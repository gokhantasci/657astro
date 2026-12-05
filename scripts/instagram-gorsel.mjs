// Instagram görselleri (hikâye 1080x1920, gönderi 1080x1350). Her fonksiyon JPEG Buffer döner; veri dışarıdan gelir.
// Veri kaynağı: scripts/instagram-hikaye-veri.mjs. Yayın: scripts/instagram-otomasyon.mjs.
import sharp from 'sharp';

const FONT = 'DejaVu Sans, Arial, Helvetica, sans-serif';
const C = { zemin: '#132036', kart: '#1f3556', kirmizi: '#c8102e', soluk: '#aab6c9', beyaz: '#ffffff', altin: '#e0a82e', yesil: '#3fbf7f' };
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const virgul = (n, o = 2) => n.toLocaleString('tr-TR', { minimumFractionDigits: o, maximumFractionDigits: o });
export const tlf = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
export const tarihTR = iso => iso.slice(0, 10).split('-').reverse().join('.');
export const ayEkle = ({ yil, ay }, n) => { const i = yil * 12 + (ay - 1) + n; return { yil: Math.floor(i / 12), ay: (i % 12) + 1 }; };
export const ayEtiket = ({ yil, ay }) => `${AYLAR[ay - 1]} ${yil}`;
// "2027’de", "2026’da", "2025’te": yılın okunuşuna göre bulunma eki
const yilEki = y => ({ 0: y % 100 === 40 ? 'ta' : y % 100 === 20 ? 'de' : 'da', 1: 'de', 2: 'de', 3: 'te', 4: 'te', 5: 'te', 6: 'da', 7: 'de', 8: 'de', 9: 'da' })[y % 10];
export const ayDe = a => `${ayEtiket(a)}’${yilEki(a.yil)}`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const t = (x, y, s, boyut, renk = C.beyaz, agirlik = 700, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONT}" font-size="${boyut}" font-weight="${agirlik}" fill="${renk}">${esc(s)}</text>`;
const gw = (c, p) => p * (/[A-ZÇĞİÖŞÜ0-9%]/.test(c) ? 0.72 : /[ıilIjtf.,:;()\- ]/.test(c) ? 0.36 : 0.54);
const sar = (metin, genislik, punto) => {
  const out = []; let satir = '', w = 0;
  for (const k of String(metin).split(/\s+/)) {
    const kw = [...k].reduce((a, c) => a + gw(c, punto), 0), b = satir ? gw(' ', punto) : 0;
    if (satir && w + b + kw > genislik) { out.push(satir); satir = k; w = kw; } else { satir = satir ? satir + ' ' + k : k; w += b + kw; }
  }
  if (satir) out.push(satir);
  return out;
};
const logo = (x, y) => `<rect x="${x}" y="${y}" width="124" height="64" rx="8" fill="${C.kirmizi}"/>${t(x + 62, y + 45, '657', 40, C.beyaz, 700, 'middle')}${t(x + 140, y + 45, '.com.tr', 40)}`;
const rozet = (y, metin, renk, genislik) => `<rect x="56" y="${y}" width="${genislik}" height="56" rx="28" fill="${renk}"/>${t(56 + genislik / 2, y + 39, metin, 26, C.zemin, 700, 'middle')}`;
// Rozet genişliği metne göre
const rozetOto = (y, metin, renk) => rozet(y, metin, renk, Math.round([...metin].reduce((a, c) => a + gw(c, 26) * 1.1, 0) + 60));
const jpeg = async (govde, h) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}" viewBox="0 0 1080 ${h}"><rect width="1080" height="${h}" fill="${C.zemin}"/>${govde}</svg>`)).jpeg({ quality: 92 }).toBuffer();
const kart = (y, h, ic) => `<rect x="56" y="${y}" width="968" height="${h}" rx="30" fill="${C.kart}"/><rect x="56" y="${y}" width="14" height="${h}" fill="${C.kirmizi}"/>${ic}`;
const baslikSatirlari = (satirlar, y = 470, boy = 70, adim = 92) => satirlar.map((l, i) => t(56, y + i * adim, l, boy)).join('');
const cizgi = y => `<rect x="120" y="${y}" width="840" height="1" fill="${C.soluk}" opacity=".4"/>`;
const altSatir = (y, e, d, dRenk = C.beyaz) => t(120, y, e, 34, C.soluk, 400) + t(990, y + 4, d, 50, dRenk, 700, 'end');

const hikaye = (tarihYazi, govde, altNot) => jpeg(logo(56, 120) + t(1024, 165, tarihYazi, 32, C.soluk, 400, 'end') + govde
  + t(56, 1790, altNot, 30, C.soluk, 400) + `<rect y="1904" width="1080" height="16" fill="${C.kirmizi}"/>`, 1920);
const gonderi = (tarihYazi, govde) => jpeg(logo(56, 56) + t(1024, 101, tarihYazi, 32, C.soluk, 400, 'end') + govde + `<rect y="1334" width="1080" height="16" fill="${C.kirmizi}"/>`, 1350);

// ---------- 1) Günlük geri sayım hikâyesi ----------
// o: { baslik, kalan (gün), saat ('10:00' | ''), tarih (YYYY-MM-DD), bugun (YYYY-MM-DD) }
export async function geriSayimHikayesi(o) {
  const satir = sar(o.baslik.replace(' · ', ': '), 940, 70);
  let g = rozet(300, 'GERİ SAYIM', C.altin, 230) + baslikSatirlari(satir);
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
  const hedef = ayEtiket(v.hedef);
  let s = rozetOto(160, 'HABER ÖZETİ', C.altin);
  s += t(56, 300, v.baslik, 50) + t(56, 360, 'Aylık TÜFE · resmî veri ve beklenti', 32, C.soluk, 400);
  v.aylar.forEach((r, i) => {
    const y = 410 + i * 92, etiket = r.resmi ? 'Resmî (TÜİK)' : 'Beklenti (TCMB)';
    s += `<rect x="56" y="${y}" width="968" height="76" rx="16" fill="${C.kart}"/>` + t(90, y + 51, ayEtiket(r), 34, C.beyaz, 400)
      + t(640, y + 51, r.oran == null ? '—' : '%' + virgul(r.oran), 40, C.beyaz, 700, 'end')
      + (r.oran == null ? '' : `<rect x="${r.resmi ? 700 : 690}" y="${y + 14}" width="${r.resmi ? 280 : 290}" height="48" rx="24" fill="${r.resmi ? C.yesil : C.altin}"/>` + t(r.resmi ? 840 : 835, y + 48, etiket, 24, C.zemin, 700, 'middle'));
  });
  s += `<rect x="56" y="990" width="968" height="1" fill="${C.soluk}" opacity=".4"/>` + t(56, 1050, `${hedef} hesabı`, 36, C.altin);
  s += t(56, 1110, 'Memur ve memur emeklisi zammı', 34, C.soluk, 400) + t(1024, 1114, '%' + virgul(v.zam.memur), 56, C.beyaz, 700, 'end');
  s += t(56, 1180, 'SSK ve Bağ-Kur zammı', 34, C.soluk, 400) + t(1024, 1184, '%' + virgul(v.zam.ssk), 56, C.beyaz, 700, 'end');
  s += t(56, 1260, `Dönem toplu sözleşme zammı %${virgul(v.sozlesme.zam)} + %${virgul(v.sozlesme.sonraki)} · Haberin tamamı: 657.com.tr`, 26, C.soluk, 400);
  return gonderi(tarihTR(bugun), s);
}

// ---------- 6) Bedelli askerlik hikâyesi ----------
export async function bedelliHikayesi(v, bugun) {
  const b = v.bedelli;
  let g = rozet(300, 'BEDELLİ ASKERLİK', C.altin, 360) + baslikSatirlari([`${ayDe(v.hedef)} bedelli`, 'askerlik bedeli artacak']);
  g += kart(700, 640, t(120, 960, '%' + virgul(b.oran), 250) + t(120, 1050, 'artış bekleniyor', 70, C.kirmizi) + cizgi(1100)
    + altSatir(1170, 'Bugünkü bedel', tlf(b.mevcut)) + altSatir(1260, `${ayEtiket(v.hedef)} bedeli (tahmini)`, tlf(b.yeni), C.altin));
  g += t(56, 1440, 'Bedel, memur maaş katsayısıyla birlikte artar.', 30, C.soluk, 400) + t(56, 1485, `Artış oranı memur zammı görünümüne eşittir (${b.gosterge.toLocaleString('tr-TR')} gösterge).`, 30, C.soluk, 400);
  return hikaye(tarihTR(bugun), g, 'Hesaplama robotu: 657.com.tr');
}

// ---------- 7) Kira artış oranı hikâyesi ----------
export async function kiraHikayesi(v, bugun) {
  const k = v.kira, ornek = 10000, oran = k.oran;
  let g = rozet(300, 'KİRA ARTIŞI', C.altin, 260) + baslikSatirlari([`${ayDe(k.donem)} yenilenen`, 'kiralarda artış sınırı']);
  g += kart(700, 640, t(120, 960, '%' + virgul(oran), 250) + t(120, 1050, k.tahmini ? 'tahmini üst sınır' : 'üst sınır', 70, C.kirmizi) + cizgi(1100)
    + altSatir(1170, `${ornek.toLocaleString('tr-TR')} TL kira için artış`, tlf(ornek * oran / 100))
    + altSatir(1260, k.tahmini ? 'Yeni kira (tahmini)' : 'Yeni kira', tlf(ornek * (1 + oran / 100)), C.altin));
  if (k.resmiOnceki) g += t(56, 1440, `${ayDe(k.resmiOnceki.donem)} yenilenen kiralar için sınır: %${virgul(k.resmiOnceki.oran)} (resmî)`, 30, C.soluk, 400);
  g += t(56, 1485, 'Sınır = TÜFE 12 aylık ortalama değişimi (TBK m.344).', 30, C.soluk, 400);
  return hikaye(tarihTR(bugun), g, 'Kira artışı hesaplama: 657.com.tr');
}

// ---------- 8) Zabıt katibi maaşı hikâyesi ----------
export async function zabitHikayesi(v, bugun) {
  const z = v.zabit;
  let g = rozet(300, 'ZABIT KATİBİ MAAŞI', C.altin, 400) + baslikSatirlari([`${ayEtiket(v.hedef)} için beklenen`, 'Zabıt Katibi maaşı']);
  const satir = (y, et, profil, mevcut, yeni) => kart(y, 330, t(120, y + 70, et, 36, C.altin) + t(120, y + 120, profil, 30, C.soluk, 400) + t(120, y + 250, tlf(yeni), 110) + t(120, y + 305, 'Şu an ' + tlf(mevcut), 30, C.soluk, 400));
  g += satir(700, 'EN DÜŞÜK', z.dusukProfil, z.mevcutDusuk, z.dusuk) + satir(1060, 'EN YÜKSEK', z.yuksekProfil, z.mevcutYuksek, z.yuksek);
  g += t(56, 1460, `%${virgul(z.oran)} zam görünümüyle net maaş. Aile yardımı ve`, 30, C.soluk, 400) + t(56, 1505, 'kişisel kesintiler tutarı değiştirir.', 30, C.soluk, 400);
  return hikaye(tarihTR(bugun), g, 'Maaş hesaplama: 657.com.tr');
}
