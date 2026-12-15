import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { eskiUyarlamaHakkiBekliyor, resmiBelgeGozle, taslakDegerlendir } from '../src/lib/gys-kaynak-kabul.mjs';
import { dugumBul, dugumSorulari, resmiDenemePlani, resmiDenemeyeUygun } from '../src/lib/gys-motor.ts';
import { pgmSinavKayitlari } from '../src/lib/gys-sinav-kaydi.ts';
import { kapsamIhlalleri } from './gys-kapsam-denetim.mjs';

const data = new URL('../src/data/', import.meta.url);
const oku = (dosya) => JSON.parse(readFileSync(new URL(dosya, data), 'utf8'));
const sicil = oku('gys-kaynak-sicili.json');
const pilot = oku('gys-kaynak-pilot-7155.json');
const sinavlar = oku('gys-sinav-kayitlari.json');
const kaynaklar = new Map(sicil.kaynaklar.map((kaynak) => [kaynak.id, kaynak]));
const belge = kaynaklar.get(pilot.kaynakId).belgeler.find(({ surum }) => surum === pilot.belge);
const taslaklar = [];
const normlar = new Map();

for (const kayit of pilot.kayitlar) {
  const { madde, fikra, kazanim, soru, dogru, yanlis, aciklama, onDegerlendirme } = kayit;
  const normId = [pilot.kanun, madde.toLowerCase().replace('ç', 'c').replace(/\s+/g, '-'), fikra].join('-');
  if (normlar.has(normId)) throw new Error('Yinelenen pilot norm kimliği: ' + normId);
  const atom = { kanun: pilot.kanun, madde, fikra };
  normlar.set(normId, { ...atom, kazanim, kaynakId: pilot.kaynakId, surum: belge.surum,
    sha256: belge.sha256, yururluk: pilot.yururluk });
  taslaklar.push({ id: 'kaynak-pilot-' + normId, normId, bolum: pilot.bolum, tur: 'madde', seviye: 'orta',
    kaynakTuru: 'ozgun', maddeler: [atom], kaynak: belge.url, yazar: pilot.yazar, hukukOnKontrol: true,
    soru, dogru: [dogru], yanlis, aciklama, onDegerlendirme });
}

const kapsam = (soru, norm) => {
  const konu = sinavlar.icraKonuPlani.flatMap(({ alt }) => alt).find(({ id }) => soru.bolum === `icra:${id}`);
  const kayit = sinavlar.icraDogrulamalari.find(({ kanun, konuId, kullanim }) =>
    kanun === norm.kanun && konuId === konu?.id && kullanim === 'ozgun');
  // K17'nin bilinmeyen kodu kabul edebilmesi nedeniyle ilandaki pozitif eşleşme zorunludur.
  return !!kayit && kayit.profiller.length === 2 && kayit.profiller.every((profil) => {
    const kayitliProfil = sinavlar.icraDogrulamaProfilleri[profil];
    return kayitliProfil && sinavlar.sinavlar.some((sinav) => sinav.kurum === kayitliProfil.kurum &&
      sinav.kapsamSurumu === kayitliProfil.kapsamSurumu && sinav.konuPlani === 'icra');
  }) && kapsamIhlalleri({ ...soru, havuz: 'gys' }).length === 0;
};

const args = process.argv.slice(2);
if (args.some((arg) => !['--izle', '--kota-etkisi'].includes(arg) && !arg.startsWith('--onceki=')) ||
    (args.some((arg) => arg.startsWith('--onceki=')) && !args.includes('--izle'))) {
  throw new Error('Kullanım: node scripts/gys-kaynak-kabul.mjs [--izle [--onceki=rapor.json]] [--kota-etkisi]');
}
const oncekiYol = args.find((arg) => arg.startsWith('--onceki='))?.slice('--onceki='.length);
const onceki = oncekiYol ? JSON.parse(readFileSync(resolve(oncekiYol), 'utf8').replace(/^\uFEFF/, '')) : {};
const onbellek = new Map((onceki.gozlemOnbellegi ?? onceki.gozlemler ?? [])
  .filter(({ durum }) => ['incelenecek', 'degismedi'].includes(durum)).map((gozlem) => [gozlem.url, gozlem]));
const tarih = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const dosyalar = readdirSync(data).filter((ad) => /^gys-sorular.*\.json$/.test(ad)).sort();
const kayitlar = dosyalar.flatMap((dosya) => oku(dosya).map((soru) => ({ ...soru, dosya })));
const aktif = kayitlar.filter((soru) => !soru.pasif);
const eskiPilot = oku('gys-icra-pilot-sorular.json');
const banka = [...kayitlar, ...eskiPilot];
const hakIncelemesiGerekli = (soru) => eskiUyarlamaHakkiBekliyor(soru) &&
  (!soru.pasif || soru.pasifNeden === 'kaynak-yeniden-kullanim-izni-bekliyor');
const inceleme = kayitlar.filter(hakIncelemesiGerekli);
const hakIncelemesi = inceleme.map(({ id, dosya, pasif }) => ({ id, dosya, pasif: !!pasif }));
const kaynakTuruYok = aktif.filter((soru) => !soru.kaynakTuru);
const semantik = kayitlar.filter(({ id }) => id?.startsWith('ks-sem-'));
const gozlemler = [];
if (args.includes('--izle')) {
  const gorulen = new Set();
  const duraklatilan = new Set();
  for (const kaynak of kaynaklar.values()) {
    if (kaynak.karar !== 'allow') continue;
    for (const url of kaynak.izin.url) {
      if (gorulen.has(url)) continue;
      gorulen.add(url);
      const origin = new URL(url).origin;
      if (duraklatilan.has(origin)) {
        gozlemler.push({ kaynakId: kaynak.id, url, durum: 'engellendi', neden: 'kaynak-duraklatildi' });
        continue;
      }
      const sonuc = await resmiBelgeGozle(kaynak, url, { tarih, onceki: onbellek.get(url) });
      if (/^\w+-http-(401|403|429)$/.test(sonuc.neden ?? '')) duraklatilan.add(origin);
      if (sonuc.sha256) onbellek.set(url, sonuc);
      gozlemler.push({ kaynakId: kaynak.id, url, ...sonuc });
    }
  }
}

const yeniTaslaklar = [];
const sonuclar = [];
for (const soru of taslaklar) {
  const norm = normlar.get(soru.normId);
  const deger = taslakDegerlendir(soru, { normlar, kaynaklar, banka: [...banka, ...yeniTaslaklar], tarih, kapsam });
  const ayniMadde = banka.filter((kayit) => kayit.maddeler?.some((madde) =>
    madde.kanun === norm.kanun && madde.madde === norm.madde && madde.fikra === norm.fikra));
  sonuclar.push({ ...deger, norm: soru.normId, kazanim: norm.kazanim, benzerNormKimlikleri: ayniMadde.map(({ id }) => id) });
  if (deger.durum !== 'karantina') yeniTaslaklar.push(soru);
}

function pgmKotaEtkisi() {
  const { kok } = oku('gys-agac.json');
  const once = kayitlar.filter((soru) => (!soru.pasif || hakIncelemesiGerekli(soru)) && resmiDenemeyeUygun(soru));
  const sonra = once.filter((soru) => !hakIncelemesiGerekli(soru));
  return pgmSinavKayitlari(kok, sinavlar.pgmIlanlari).map(({ ad, pgmDugumId, soru: kota }) => {
    const dugum = dugumBul(kok, pgmDugumId);
    const tara = (havuz) => {
      const adaylar = dugumSorulari(dugum, havuz);
      const aciklar = new Map();
      let tam = 0;
      let enAz = kota;
      for (let tohum = 1; tohum <= 100; tohum += 1) {
        let durum = tohum;
        const rng = () => ((durum = Math.imul(1664525, durum) + 1013904223) >>> 0) / 2 ** 32;
        const deneme = resmiDenemePlani(dugum, adaylar, rng);
        const benzersiz = new Set(deneme.sorular.map(({ id }) => id)).size;
        enAz = Math.min(enAz, benzersiz);
        if (deneme.tam && benzersiz === kota && deneme.tabakalar.every((tabaka) => tabaka.kota === tabaka.secilen)) tam += 1;
        for (const { ad: alan, kota: hedef, secilen } of deneme.tabakalar) {
          if (secilen < hedef) aciklar.set(alan, Math.max(aciklar.get(alan) ?? 0, hedef - secilen));
        }
      }
      return { aday: adaylar.length, tam, enAz, aciklar: Object.fromEntries(aciklar) };
    };
    return { ad, pgmDugumId, kota, once: tara(once), sonra: tara(sonra) };
  });
}

const kotaEtkisi = args.includes('--kota-etkisi') ? pgmKotaEtkisi() : null;

const sayilar = {
  kaynak: kaynaklar.size, izinliKaynak: sicil.kaynaklar.filter(({ karar }) => karar === 'allow').length,
  taslak: taslaklar.length, bagimsizOnayBekleyen: sonuclar.filter(({ durum }) => durum === 'bagimsiz-onay-bekliyor').length,
  karantina: sonuclar.filter(({ durum }) => durum === 'karantina').length,
  pilotAktif: aktif.filter(({ id }) => taslaklar.some((soru) => soru.id === id)).length,
  aktifBanka: aktif.length, hakIncelemesi: hakIncelemesi.length,
  hakBekleyenAktif: inceleme.filter(({ pasif }) => !pasif).length, kaynakTuruYok: kaynakTuruYok.length,
  semantikToplam: semantik.length, semantikAktif: semantik.filter(({ pasif }) => !pasif).length,
};

console.log(JSON.stringify({ tarih, sicilSurumu: sicil.surum, kip: args.includes('--izle') ? 'gozlem' : 'dry-run',
  sayilar, kararlar: sicil.kaynaklar.map(({ id, karar, erisim, kanit }) => ({ id, karar, erisim: erisim.durum, kanit })),
  pilotDayanak: { ...belge, guncelMetin: pilot.guncelMetin, degisiklikKarsilastirmasi: pilot.degisiklikKarsilastirmasi }, gozlemler,
  gozlemOnbellegi: [...onbellek.values()], sonuclar, hakIncelemesi, kotaEtkisi,
  eksikler: ['Bağımsız Dot kararı', 'Yetkili yayın ve doğrulama', 'Banka hak incelemesi'] }, null, 2));
if (sayilar.karantina || sayilar.pilotAktif) process.exitCode = 1;
