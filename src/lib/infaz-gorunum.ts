// İnfaz sonucunun ekrandaki karşılığı. Sunucu çıktısı ve tarayıcı betiği aynı metinleri buradan alır.
import { gun } from './bicim';
import { gunMetni, type InfazSonuc } from './infaz-yatar';

export interface InfazGorunum {
  etiket: string;
  ana: string;
  ozet: string;
  satirlar: [string, string][];
  takvim: { ad: string; tarih: string; aciklama: string }[];
  tablo: { ad: string; gun: number; aciklama: string }[];
  uyarilar: string[];
  adimlar: InfazSonuc['adimlar'];
}

const sayi = (n: number) => n.toLocaleString('tr-TR');
export const sureMetni = (g: number) => (g > 0 ? `${gunMetni(g)} (${sayi(g)} gün)` : '0 gün');

/** iceride: kişi hâlen kurumdaysa kalan süre bugünden itibaren sayılır. */
export function infazGorunum(r: InfazSonuc, secenek: { iceride?: boolean; bugun: string; giris?: string }): InfazGorunum {
  const { iceride, bugun, giris } = secenek;
  const t = r.tarihler;
  const kalan = iceride && t ? Math.max(0, Math.round((Date.parse(t.denetimliSerbestlik) - Date.parse(bugun)) / 86400000)) : r.kalanKurumGun;
  const dsVar = r.denetimliGun > 0;
  const acikMetin = {
    dogrudan: 'Doğrudan açık kurum',
    kapalidan: `Kapalı kurumda ${gunMetni(r.acik.gun)} sonra`,
    istisna: 'Kurul kararına bağlı',
    egitimevi: 'Çocuk eğitimevi',
    yok: 'Ayrılamaz',
  }[r.acik.durum];
  const egitimevi = r.acik.durum === 'egitimevi';

  const satirlar: [string, string][] = [
    ['Toplam ceza', r.omurBoyu ? r.cezaAdi : sureMetni(r.toplamGun)],
    ['Koşullu salıverilme için gereken süre', sureMetni(r.kosulluGun)],
    ...(r.oran[1] > 1 && r.hukumler.length === 1 ? [['Koşullu salıverilme oranı', `${r.oran[0]}/${r.oran[1]}`] as [string, string]] : []),
    ['Açık kuruma ayrılma', acikMetin],
    ['Denetimli serbestlik', dsVar ? sureMetni(r.denetimliGun) : 'Yok'],
    ...(r.mahsupGun > 0 ? [['Düşülen gözaltı ve tutukluluk', sureMetni(r.mahsupGun)] as [string, string]] : []),
    ...(r.yasKazanimGun > 0 ? [['Yaşa göre fazla sayılan süre', sureMetni(r.yasKazanimGun)] as [string, string]] : []),
  ];

  const takvim: InfazGorunum['takvim'] = [];
  if (t) {
    const g = giris || t.baslangic;
    const enAz = (x: string) => (x < g ? g : x);
    const ekle = (ad: string, tarih: string, aciklama: string) => takvim.push({ ad, tarih, aciklama });
    ekle(iceride ? 'Gözaltı veya tutuklama' : 'Kuruma giriş', g, r.mahsupGun > 0 ? `Önceki ${sayi(r.mahsupGun)} gün düşüldü.` : 'Süreler bu tarihten başlar.');
    if (r.acik.durum === 'kapalidan') ekle('Açık kuruma ayrılma', enAz(t.acigaAyrilma), 'Bu tarihten itibaren istenebilir.');
    if (r.acik.durum === 'dogrudan') ekle('Açık kurum', g, 'Ceza doğrudan açık kurumda çektirilir.');
    if (egitimevi) ekle('Çocuk eğitimevi', g, 'Ayrılma şartları açıklamalarda yazılıdır.');
    if (dsVar) ekle('Denetimli serbestlik', enAz(t.denetimliSerbestlik), 'Kurumda kalma süresi biter, ceza dışarıda denetim altında çektirilir.');
    ekle('Koşullu salıverilme', enAz(t.kosulluSaliverilme), dsVar ? 'Denetimli serbestlik yükümlülükleri biter.' : 'Kurumda kalma süresi biter.');
    if (t.hakederekTahliye) ekle('Hak ederek tahliye', enAz(t.hakederekTahliye), 'Cezanın tamamı infaz edilmiş sayılır.');
  }

  const tablo: InfazGorunum['tablo'] = [
    ...(egitimevi
      ? [{ ad: 'Çocuk eğitimevi veya çocuk kapalı kurumu', gun: r.kurumGun, aciklama: 'Denetimli serbestliğe kadar' }]
      : [
          { ad: 'Kapalı ceza infaz kurumu', gun: r.kapaliGun, aciklama: r.mahsupGun > 0 ? 'Gözaltı ve tutukluluk dâhil' : 'Açık kuruma ayrılmaya kadar' },
          { ad: 'Açık ceza infaz kurumu', gun: r.acikGun, aciklama: 'Denetimli serbestliğe kadar' },
        ]),
    { ad: 'Denetimli serbestlik', gun: r.denetimliGun, aciklama: 'Koşullu salıverilmeye kadar, kurum dışında' },
    { ad: 'Koşullu salıverilme sonrası denetim süresi', gun: r.denetimSuresiGun, aciklama: r.omurBoyu ? 'Kurumda geçirilmesi gereken süre kadar (m. 107/6)' : 'En geç hak ederek tahliyeye kadar (m. 107/6)' },
  ];

  const hukum = r.hukumler.length > 1 ? `${r.hukumler.length} ceza, ${r.cezaAdi}` : r.cezaAdi;
  const gecti = iceride && t && t.denetimliSerbestlik <= bugun;
  return {
    etiket: iceride ? 'Bugünden itibaren kurumda kalınacak süre' : 'Ceza infaz kurumunda kalınacak süre',
    ana: gunMetni(kalan),
    ozet: `${kalan > 0 ? `${sayi(kalan)} gün` : gecti ? 'Hesaplanan ayrılma tarihi geçmiş' : r.mahsupGun > 0 ? 'Düşülen süre kurumda geçirilecek süreyi karşılıyor' : 'Şartları taşıyanlar için'} · ${hukum}${t ? ` · ${dsVar ? 'Denetimli serbestlik' : 'Koşullu salıverilme'}: ${gun(t.denetimliSerbestlik)}` : ''}`,
    satirlar,
    takvim,
    tablo,
    uyarilar: [...r.acik.aciklamalar, ...r.ds.aciklamalar, ...r.notlar],
    adimlar: r.adimlar,
  };
}
