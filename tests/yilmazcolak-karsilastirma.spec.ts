import { test, expect } from '@playwright/test';
import { isKazasiTazminatHesapla } from '../src/lib/is-kazasi-tazminat';
import { nafakaArtisHesapla, tedbirNafakasiHesapla, tuikOranHaritasi } from '../src/lib/nafaka-artisi';
import { infazYatarHesapla } from '../src/lib/infaz-yatar';
import { kiraArtisi, kiraArtisiYillaraGore } from '../src/lib/kira-artisi';
import { faizHesap, mevduatFaiziHesapla } from '../src/lib/mali-hesap';
import { iscilikAlacaklariHesapla } from '../src/lib/iscilik-alacaklari';
import { hesaplaDereceKademe } from '../src/lib/derece-kademe';
import { maliKurallar } from '../src/lib/mali-veri';

import tuikEndeks from '../src/data/tuik-endeks.json' with { type: 'json' };
import yufeEndeks from '../src/data/yi-ufe-endeks.json' with { type: 'json' };
import tufe12 from '../src/data/tufe-12-ay-ortalama.json' with { type: 'json' };
import mevduatVeri from '../src/data/mevduat-faizi.json' with { type: 'json' };
import tavanVeri from '../src/data/kidem-tavanlari.json' with { type: 'json' };

const oranlar = tuikOranHaritasi(tuikEndeks.aylar, yufeEndeks.aylar);
const ufe12 = Object.fromEntries(
  yufeEndeks.aylar
    .filter((x) => typeof x.onIkiAyOrtalama === 'number')
    .map((x) => [`${x.yil}-${String(x.ay).padStart(2, '0')}`, x.onIkiAyOrtalama!]),
);

// ───────────────────────────────────────────────────────────────────────────
// 1. İŞ KAZASI TAZMİNAT (yilmazcolak.av.tr canlı motoruyla 6/6 kuruşu kuruşuna)
// ───────────────────────────────────────────────────────────────────────────
for (const s of [
  {
    ad: 'asgari ücretli 1990 erkek (%20 maluliyet, %80 kusur)',
    girdi: { dogumTarihi: '1990-05-15', kazaTarihi: '2024-03-01', cinsiyet: 'erkek' as const, calisirTarihi: '2024-06-01', maluliyetOrani: 20, kusurOrani: 80, ucretTuru: 'asgari' as const },
    beklenen: { yas: 33, bakiyeOmur: 41.58, omurSonu: '2065-09-29', aktifSon: '2050-05-15', geciciNet: 41712.06, surekliNet: 2236152.98, pasifFark: 133642.83, toplam: 2277865.04 },
  },
  {
    ad: 'brüt 30.000 TL kadın (%35 maluliyet, %70 kusur)',
    girdi: { dogumTarihi: '1988-02-20', kazaTarihi: '2023-08-10', cinsiyet: 'kadin' as const, calisirTarihi: '2024-02-10', maluliyetOrani: 35, kusurOrani: 70, ucretTuru: 'brut' as const, ucret: 30000 },
    beklenen: { yas: 35, bakiyeOmur: 44.1, omurSonu: '2067-09-16', aktifSon: '2048-02-20', geciciNet: 110522.27, surekliNet: 5647592.43, pasifFark: 260464.9, toplam: 5758114.7 },
  },
  {
    ad: 'net 40.000 TL erkek (%15 maluliyet, %100 kusur)',
    girdi: { dogumTarihi: '1995-11-01', kazaTarihi: '2025-04-01', cinsiyet: 'erkek' as const, maluliyetOrani: 15, kusurOrani: 100, ucretTuru: 'net' as const, ucret: 40000 },
    beklenen: { yas: 29, bakiyeOmur: 45.41, omurSonu: '2070-08-29', aktifSon: '2055-11-01', geciciNet: 0, surekliNet: 3583245.94, pasifFark: 120805.94, toplam: 3583245.94 },
  },
  {
    ad: '%0 maluliyet yalnız geçici iş göremezlik (2 kat)',
    girdi: { dogumTarihi: '1992-07-07', kazaTarihi: '2024-01-15', cinsiyet: 'kadin' as const, calisirTarihi: '2024-05-15', maluliyetOrani: 0, kusurOrani: 60, ucretTuru: 'kat' as const, ucretKati: 2 },
    beklenen: { yas: 31, bakiyeOmur: 48.02, omurSonu: '2072-01-22', aktifSon: '2052-07-07', geciciNet: 75751.57, surekliNet: 0, pasifFark: 0, toplam: 75751.57 },
  },
  {
    ad: '62 yaş tamamen pasif dönem',
    girdi: { dogumTarihi: '1962-01-10', kazaTarihi: '2024-06-01', cinsiyet: 'erkek' as const, maluliyetOrani: 25, kusurOrani: 100, ucretTuru: 'kat' as const, ucretKati: 3 },
    beklenen: { yas: 62, bakiyeOmur: 16.14, omurSonu: '2040-07-22', aktifSon: '2022-01-10', geciciNet: 0, surekliNet: 1341534.03, pasifFark: 213203.47, toplam: 1341534.03 },
  },
  {
    ad: 'SGK geçici ödenek + PSD tenzili',
    girdi: { dogumTarihi: '1990-05-15', kazaTarihi: '2024-03-01', cinsiyet: 'erkek' as const, calisirTarihi: '2024-06-01', maluliyetOrani: 20, kusurOrani: 80, ucretTuru: 'asgari' as const, geciciOdenek: 50000, pesinSermayeDegeri: 400000 },
    beklenen: { yas: 33, bakiyeOmur: 41.58, omurSonu: '2065-09-29', aktifSon: '2050-05-15', geciciNet: 1712.06, surekliNet: 1916152.98, pasifFark: 133642.83, toplam: 1917865.04 },
  },
]) {
  test(`Karşılıklı İş Kazası — ${s.ad}`, () => {
    const r = isKazasiTazminatHesapla(s.girdi);
    expect(r.yas).toBe(s.beklenen.yas);
    expect(r.bakiyeOmur).toBe(s.beklenen.bakiyeOmur);
    expect(r.omurSonu).toBe(s.beklenen.omurSonu);
    expect(r.aktifSon).toBe(s.beklenen.aktifSon);
    expect(r.gecici.net).toBe(s.beklenen.geciciNet);
    expect(r.surekli.net).toBe(s.beklenen.surekliNet);
    expect(r.pasifIstisna?.tazminatFarki ?? null).toBe(s.beklenen.pasifFark);
    expect(r.toplam).toBe(s.beklenen.toplam);
  });
}

// ───────────────────────────────────────────────────────────────────────────
// 2. NAFAKA ARTIŞI (yilmazcolak.av.tr canlı motoruyla 5/5 kuruşu kuruşuna)
// ───────────────────────────────────────────────────────────────────────────
test('Karşılıklı Nafaka — 5 senaryo (ÜFE, TÜFE, Ortalama, Elle+Eksi, Kademeli Tedbir)', () => {
  const r1 = nafakaArtisHesapla({
    baslangicTarihi: '2022-03-15', tutar: 3000, olcut: 'ufe', oranTuru: 'yillik',
    esasAy: 'artisAyi', artisZamani: 'yildonumu', hesapTarihi: '2026-11-01', oranlar,
  });
  expect(r1.guncelTutar).toBe(11676.58);
  expect(r1.donemler).toHaveLength(5);

  const r2 = nafakaArtisHesapla({
    baslangicTarihi: '2020-07-01', tutar: 2500, olcut: 'tufe', oranTuru: 'onikiAy',
    esasAy: 'oncekiAy', artisZamani: 'yildonumu', hesapTarihi: '2026-11-01', oranlar,
  });
  expect(r2.guncelTutar).toBe(20667.21);
  expect(r2.donemler).toHaveLength(7);

  const r3 = nafakaArtisHesapla({
    baslangicTarihi: '2021-05-20', tutar: 4000, olcut: 'ortalama', oranTuru: 'yillik',
    esasAy: 'oncekiAy', artisZamani: 'ocak', hesapTarihi: '2026-11-01', oranlar,
  });
  expect(r3.guncelTutar).toBe(31171.8);
  expect(r3.ilkArtis).toBe('2022-01-01');

  const r4 = nafakaArtisHesapla({
    baslangicTarihi: '2023-01-01', tutar: 5000, olcut: 'elle', elleOran: 25,
    elleOranlar: { 2024: -5, 2025: 30 }, artisZamani: 'yildonumu', hesapTarihi: '2026-11-01', oranlar,
  });
  expect(r4.guncelTutar).toBe(8125);
  expect(r4.eksiOranVar).toBe(true);

  const r5 = tedbirNafakasiHesapla({
    kademeler: [{ tarih: '2022-02-01', tutar: 2000 }, { tarih: '2023-06-01', tutar: 4000 }],
    hesapTarihi: '2026-11-01',
    artis: { olcut: 'tufe', oranTuru: 'yillik', esasAy: 'artisAyi', artisZamani: 'yildonumu' },
    oranlar,
  });
  expect(r5.guncelTutar).toBe(12246.37);
  expect(r5.donemler).toHaveLength(5);
});

// ───────────────────────────────────────────────────────────────────────────
// 3. İNFAZ VE YATAR (5275 CGTİK — yilmazcolak.av.tr ile 9/9 gün bazında birebir)
// ───────────────────────────────────────────────────────────────────────────
for (const s of [
  {
    ad: 'genel suç 4 yıl (2024)',
    girdi: { ceza: { yil: 4 }, sucTuru: 'genel' as const, sucTarihi: '2024-06-15', infazBaslangic: '2026-11-11' },
    beklenen: { toplamGun: 1460, oran: [1, 2], kosulluGun: 730, tekerrurSiniri: false, dsToplam: 365, acikDurum: 'kapalidan', acikGun: 30, kurumGun: 365, kalanKurumGun: 365, denetimliGun: 365, kosulluTarih: '2028-11-10' },
  },
  {
    ad: 'kasten öldürme 15 yıl (2024)',
    girdi: { ceza: { yil: 15 }, sucTuru: 'kasten-oldurme' as const, sucTarihi: '2024-01-10', infazBaslangic: '2025-05-01' },
    beklenen: { toplamGun: 5475, oran: [2, 3], kosulluGun: 3650, tekerrurSiniri: false, dsToplam: 365, acikDurum: 'kapalidan', acikGun: 1095, kurumGun: 3285, kalanKurumGun: 3285, denetimliGun: 365, kosulluTarih: '2035-04-29' },
  },
  {
    ad: 'uyuşturucu ticareti 10 yıl (2024 -> 3/4)',
    girdi: { ceza: { yil: 10 }, sucTuru: 'uyusturucu-ticareti' as const, sucTarihi: '2024-03-01' },
    beklenen: { toplamGun: 3650, oran: [3, 4], kosulluGun: 2737, tekerrurSiniri: false, dsToplam: 365, acikDurum: 'kapalidan', acikGun: 913, kurumGun: 2372, kalanKurumGun: 2372, denetimliGun: 365, kosulluTarih: null },
  },
  {
    ad: 'uyuşturucu ticareti 28.06.2014 öncesi (Geçici m. 9/4 -> 2/3)',
    girdi: { ceza: { yil: 10 }, sucTuru: 'uyusturucu-ticareti' as const, sucTarihi: '2014-05-01', gecici10Uygula: false },
    beklenen: { toplamGun: 3650, oran: [2, 3], kosulluGun: 2433, tekerrurSiniri: false, dsToplam: 365, acikDurum: 'kapalidan', acikGun: 609, kurumGun: 2068, kalanKurumGun: 2068, denetimliGun: 365, kosulluTarih: null },
  },
  {
    ad: 'Geçici m. 6 (30.03.2020 öncesi -> 3 yıl DS)',
    girdi: { ceza: { yil: 6 }, sucTuru: 'genel' as const, sucTarihi: '2019-10-01', gecici10Uygula: false },
    beklenen: { toplamGun: 2190, oran: [1, 2], kosulluGun: 1095, tekerrurSiniri: false, dsToplam: 1095, acikDurum: 'kapalidan', acikGun: 30, kurumGun: 0, kalanKurumGun: 0, denetimliGun: 1095, kosulluTarih: null },
  },
  {
    ad: 'Geçici m. 10/6 (+3 yıl erken DS ve 60 gün mahsup)',
    girdi: { ceza: { yil: 8 }, sucTuru: 'genel' as const, sucTarihi: '2023-05-01', gecici10Uygula: true, mahsupGun: 60 },
    beklenen: { toplamGun: 2920, oran: [1, 2], kosulluGun: 1460, tekerrurSiniri: false, dsToplam: 1460, acikDurum: 'kapalidan', acikGun: 30, kurumGun: 150, kalanKurumGun: 90, denetimliGun: 1310, kosulluTarih: null },
  },
  {
    ad: '04.06.2025 sonrası 1/10 kurum şartı + doğrudan açık',
    girdi: { ceza: { yil: 2 }, sucTuru: 'genel' as const, sucTarihi: '2025-07-01' },
    beklenen: { toplamGun: 730, oran: [1, 2], kosulluGun: 365, tekerrurSiniri: false, dsToplam: 365, acikDurum: 'dogrudan', acikGun: 0, kurumGun: 37, kalanKurumGun: 37, denetimliGun: 328, kosulluTarih: null },
  },
  {
    ad: '1. tekerrür m. 108/2 önceki ceza sınırı (180 gün)',
    girdi: { ceza: { yil: 6 }, sucTuru: 'genel' as const, sucTarihi: '2024-05-01', tekerrur: 'birinci' as const, tekerrureEsasGun: 180 },
    beklenen: { toplamGun: 2190, oran: [2, 3], kosulluGun: 1275, tekerrurSiniri: true, dsToplam: 365, acikDurum: 'kapalidan', acikGun: 30, kurumGun: 910, kalanKurumGun: 910, denetimliGun: 365, kosulluTarih: null },
  },
  {
    ad: '0–6 yaş çocuklu kadın Geçici m. 6/2-a (4 yıl DS)',
    girdi: { ceza: { yil: 10 }, sucTuru: 'genel' as const, sucTarihi: '2019-06-01', ozelDurum: 'kadin-cocuk' as const, gecici10Uygula: false },
    beklenen: { toplamGun: 3650, oran: [1, 2], kosulluGun: 1825, tekerrurSiniri: false, dsToplam: 1460, acikDurum: 'kapalidan', acikGun: 365, kurumGun: 365, kalanKurumGun: 365, denetimliGun: 1460, kosulluTarih: null },
  },
]) {
  test(`Karşılıklı İnfaz — ${s.ad}`, () => {
    const r = infazYatarHesapla(s.girdi);
    expect(r.toplamGun).toBe(s.beklenen.toplamGun);
    expect([...r.oran]).toEqual(s.beklenen.oran);
    expect(r.kosulluGun).toBe(s.beklenen.kosulluGun);
    expect(r.tekerrurSiniri).toBe(s.beklenen.tekerrurSiniri);
    expect(r.ds.toplamGun).toBe(s.beklenen.dsToplam);
    expect(r.acik.durum).toBe(s.beklenen.acikDurum);
    expect(r.acik.gun).toBe(s.beklenen.acikGun);
    expect(r.kurumGun).toBe(s.beklenen.kurumGun);
    expect(r.kalanKurumGun).toBe(s.beklenen.kalanKurumGun);
    expect(r.denetimliGun).toBe(s.beklenen.denetimliGun);
    expect(r.tarihler?.kosulluSaliverilme ?? null).toBe(s.beklenen.kosulluTarih);
  });
}

// ───────────────────────────────────────────────────────────────────────────
// 4. KİRA ARTIŞI (Konut %25 sınırı vs İşyeri TÜFE + Çoklu yıl TBK 344/3)
// ───────────────────────────────────────────────────────────────────────────
test('Karşılıklı Kira — Konut %25 sınırı, İşyeri TÜFE ve 5 yıllık kümülatif projeksiyon', () => {
  const konut2023 = kiraArtisi({ kira: 10000, yenileme: '2023-07', tur: 'konut' }, tufe12.aylar);
  expect(konut2023.sinir25).toBe(true);
  expect(konut2023.oran).toBe(25);
  expect(konut2023.yeniKira).toBe(12500);

  const isyeri2023 = kiraArtisi({ kira: 10000, yenileme: '2023-07', tur: 'isyeri' }, tufe12.aylar);
  expect(isyeri2023.sinir25).toBe(false);
  expect(isyeri2023.oran).toBe(isyeri2023.tufe);
  expect(isyeri2023.yeniKira).toBeGreaterThan(12500);

  const yillarKonut = kiraArtisiYillaraGore(
    { ilkKira: 5000, baslangicTarihi: '2021-10-01', tur: 'konut', hesapTarihi: '2026-11-01' },
    { tufe: tufe12.aylar, ufe: ufe12 },
  );
  // 2022-10-01 (+%25 = 6250), 2023-10-01 (+%25 = 7812.50), 2024-10-01 (2024-09 TÜFE), 2025-10-01, 2026-10-01 (5. yıl tespit)
  expect(yillarKonut.donemler).toHaveLength(6);
  expect(yillarKonut.donemler[1].kira).toBe(6250);
  expect(yillarKonut.donemler[2].kira).toBe(7812.5);
  expect(yillarKonut.donemler[5].tespit).toBe(true);

  const yillarIsyeri = kiraArtisiYillaraGore(
    { ilkKira: 5000, baslangicTarihi: '2021-10-01', tur: 'isyeri', hesapTarihi: '2026-11-01' },
    { tufe: tufe12.aylar, ufe: ufe12 },
  );
  expect(yillarIsyeri.sonKira).toBeGreaterThan(yillarKonut.sonKira);
});

// ───────────────────────────────────────────────────────────────────────────
// 5. FAİZ (Mevduat + Kanuni + Avans — yilmazcolak.av.tr ile 4/4 kuruşu kuruşuna)
// ───────────────────────────────────────────────────────────────────────────
test('Karşılıklı Faiz — En yüksek mevduat (uzun/kısa vade), kanuni ve avans faizi', () => {
  const mUzun = mevduatFaiziHesapla({ anapara: 100000, baslangic: '2023-05-10', bitis: '2026-09-15', vade: 'uzun' }, mevduatVeri);
  expect(mUzun.gun).toBe(1224);
  expect(mUzun.faiz).toBe(177509.18);
  expect(mUzun.toplam).toBe(277509.18);

  const mKisa = mevduatFaiziHesapla({ anapara: 75000, baslangic: '2024-03-01', bitis: '2026-06-01', vade: 'kisa' }, mevduatVeri);
  expect(mKisa.gun).toBe(822);
  expect(mKisa.faiz).toBe(102628.77);
  expect(mKisa.toplam).toBe(177628.77);

  const yasal = faizHesap({ anapara: 100000, baslangic: '2024-05-01', bitis: '2026-09-01', tur: 'kanuni', oran: 0, yilEsasi: 365 }, maliKurallar.faiz);
  expect(yasal.gun).toBe(853);
  expect(yasal.faiz).toBe(55427.4);

  const avans = faizHesap({ anapara: 100000, baslangic: '2024-01-01', bitis: '2026-01-01', tur: 'ticari', oran: 0, yilEsasi: 365 }, maliKurallar.faiz);
  expect(avans.gun).toBe(731);
  expect(avans.faiz).toBe(94881.51);
});

// ───────────────────────────────────────────────────────────────────────────
// 6. İŞÇİLİK ALACAKLARI (4857 / 1475 — fesih türleri, hakkaniyet, faiz)
// ───────────────────────────────────────────────────────────────────────────
test('Karşılıklı İşçilik Alacakları — Fesih türleri, kesintiler, hakkaniyet ve faiz', () => {
  const ortak = { tavanlar: tavanVeri.tavanlar, faiz: maliKurallar.faiz, mevduat: mevduatVeri };
  const tam = iscilikAlacaklariHesapla(
    {
      giris: '2020-01-01', cikis: '2026-10-30', fesihNedeni: 'isveren-haksiz',
      ciplakBrut: 50000, yanHaklar: 5000, normalSaat: 45, fiiliSaat: 50, hafta: 10,
      ubgtGun: 2, haftaTatilGun: 4, izinGun: 14, hakkaniyetUygula: true, hakkaniyetIndirimOrani: 30,
      faizHesapla: true, temerrutTarihi: '2026-10-30', faizTarihi: '2026-10-30',
    },
    ortak,
  );
  expect(tam.kidem.hakKazandi).toBe(true);
  expect(tam.ihbar.hakKazandi).toBe(true);
  expect(tam.ihbarHafta).toBe(8);
  expect(tam.kidem.net).toBeCloseTo(tam.kidem.brut * (1 - 0.00759), 2);
  // Fazla mesai: 10 hafta * 5 saat * 1.5 * (50000 / 225) = 16666.67 TL brüt, net * 0.71491 = 11915.17
  expect(tam.fazlaMesai.brut).toBe(16666.67);
  expect(tam.fazlaMesai.net).toBe(11915.17);
  expect(tam.fazlaMesai.hakkaniyetBrut).toBe(11666.67);

  const istifa = iscilikAlacaklariHesapla(
    { giris: '2020-01-01', cikis: '2026-10-30', fesihNedeni: 'istifa', ciplakBrut: 50000, izinGun: 10 },
    ortak,
  );
  expect(istifa.kidem.brut).toBe(0);
  expect(istifa.ihbar.brut).toBe(0);
  expect(istifa.yillikIzin.brut).toBe(16666.67);
});

// ───────────────────────────────────────────────────────────────────────────
// 7. DERECE KADEME (657 m. 36/A-12-d emsale takılma dahil)
// ───────────────────────────────────────────────────────────────────────────
test('Karşılıklı Derece Kademe — Lisans düz, memurken ön lisans ve emsale takılma (m.36/A-12-d)', () => {
  const ornek = hesaplaDereceKademe({
    ogrenim: 'yuksek-2', ustOgrenimMemuriyette: true, ilkOgrenim: 'lise',
    ustBitirmeTarihi: '2016-01-01', altMezuniyetYili: 2003,
    baslamaTarihi: '2011-05-03', hesapTarihi: '2026-12-01',
    askerlik: { ay: 15, gun: 0 }, birDerece: 'otomatik', disiplinKademesi: true, ilkDonemYili: 8,
  });
  expect(`${ornek.derece}/${ornek.kademe}`).toBe('3/1');
  expect(ornek.emsalAnalizi?.durum).toBe('emsale-takilmadi');

  const emsaleTakilan = hesaplaDereceKademe({
    ogrenim: 'yuksek-4', ustOgrenimMemuriyette: true, ilkOgrenim: 'lise',
    ustBitirmeTarihi: '2020-08-01', altMezuniyetYili: 2010,
    baslamaTarihi: '2012-09-01', hesapTarihi: '2026-12-01',
    askerlik: { ay: 12, gun: 0 },
  });
  expect(`${emsaleTakilan.derece}/${emsaleTakilan.kademe}`).toBe('4/2');
  expect(emsaleTakilan.emsalAnalizi?.durum).toBe('emsale-takildi');

  const lisans = hesaplaDereceKademe({
    ogrenim: 'yuksek-4', ustOgrenimMemuriyette: false,
    baslamaTarihi: '2020-01-15', hesapTarihi: '2026-12-01',
    birDerece: 'hayir', disiplinKademesi: false, ilkDonemYili: 0,
  });
  expect(`${lisans.derece}/${lisans.kademe}`).toBe('7/1');
});

// ───────────────────────────────────────────────────────────────────────────
// 8. PLAYWRIGHT CANLI SAYFA E2E & DUYARLI TASARIM TESTLERİ (6/6 SAYFA)
// ───────────────────────────────────────────────────────────────────────────
const sayfalar = [
  '/is-kazasi-tazminat-hesaplama/',
  '/nafaka-artis-hesaplama/',
  '/infaz-yatar-hesaplama/',
  '/iscilik-alacagi-hesaplama/',
  '/kira-artis-hesaplama/',
  '/faiz-hesaplama/',
];

test('Tüm yeni ve güncellenen sayfalar açılır ve 320px/390px/1280px ekranlarda yatay taşmaz', async ({ page }) => {
  for (const path of sayfalar) {
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} @ ${width}px overflow=${overflow}`).toBeLessThanOrEqual(0);
    }
  }
});

test('E2E: İş kazası tazminat, Nafaka artışı, İnfaz ve Mevduat Faizi etkileşimi', async ({ page }) => {
  await page.goto('/is-kazasi-tazminat-hesaplama/');
  await expect(page.locator('[data-ik="toplam"]')).toHaveText('2.277.865,04 TL');
  await page.locator('#pesinSermayeDegeri').fill('400000');
  await page.locator('#geciciOdenek').fill('50000');
  await expect(page.locator('[data-ik="toplam"]')).toHaveText('1.917.865,04 TL');

  await page.goto('/nafaka-artis-hesaplama/');
  await expect(page.locator('[data-nf="guncel"]')).toHaveText('11.676,58 TL');
  await page.locator('input[name="tur"][value="tedbir"]').check();
  await expect(page.locator('[data-nf-tedbir]')).toBeVisible();

  await page.goto('/infaz-yatar-hesaplama/');
  await expect(page.locator('[data-inf="kalanKurum"]')).toContainText('365 gün');
  await page.locator('#sucTuru').selectOption('kasten-oldurme');
  await page.locator('#yil').fill('15');
  await expect(page.locator('[data-inf="kalanKurum"]')).toContainText('3285 gün');

  await page.goto('/faiz-hesaplama/');
  await page.locator('#tur').selectOption('mevduat');
  await page.locator('#baslangic').fill('2023-05-10');
  await page.locator('#bitis').fill('2026-09-15');
  await expect(page.locator('[data-mali-ana]')).toHaveText('177.509,18 TL');

  await page.goto('/kira-artis-hesaplama/');
  await page.locator('#yenileme').selectOption('2023-07');
  await expect(page.locator('[data-ka="tufe"]')).toHaveText('%25,00');
  await page.locator('input[name="tur"][value="isyeri"]').check();
  await expect(page.locator('[data-ka="tufe"]')).not.toHaveText('%25,00');

  await page.goto('/iscilik-alacagi-hesaplama/');
  await expect(page.locator('[data-ia="net"]')).toContainText('TL');
  await page.locator('#fesihNedeni').selectOption('istifa');
  await expect(page.locator('[data-ia="tablo"]')).toContainText('0,00 TL');
});
