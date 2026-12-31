import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import {
  dugumBul, dugumSorulari, resmiDenemeyeUygun, resmiDenemePlani, soruyuHazirla,
} from '../src/lib/gys-motor.ts';
import {
  kaynakFarki, ortakNormluSoru, pgmAlimSozluKapsami, pgmSinavKayitlari, sinavKimligi,
} from '../src/lib/gys-sinav-kaydi.ts';

const oku = async (url) => JSON.parse(await readFile(url, 'utf8'));
const repo = (yol) => new URL('../' + yol, import.meta.url);
const veri = await oku(repo('src/data/gys-sinav-kayitlari.json'));
const { kok } = await oku(repo('src/data/gys-agac.json'));
const pgm = pgmSinavKayitlari(kok, veri.pgmIlanlari);
const digerSinavlar = veri.sinavlar.map(({ konuPlani, ...sinav }) => ({
  ...sinav,
  konular: konuPlani === 'icra' ? veri.icraKonuPlani : sinav.konular,
}));
const sinavlar = [...pgm, ...digerSinavlar];
const kaynaklar = new Map(veri.kaynaklar.map((kaynak) => [kaynak.id, kaynak]));
const icraProfilKimlikleri = new Map(Object.entries(veri.icraDogrulamaProfilleri)
  .map(([etiket, profil]) => [etiket, sinavKimligi(profil)]));
const icraSinavKimlikleri = new Set(sinavlar.filter((sinav) => sinav.faz === 1).map(sinavKimligi));
assert.ok([...icraProfilKimlikleri.values()].every((id) => icraSinavKimlikleri.has(id)), 'İcra profil kimliği değişmiş');
assert.ok(veri.icraDogrulamalari.every(({ profiller }) => profiller.length > 0 &&
  profiller.every((profil) => icraProfilKimlikleri.has(profil))), 'İcra bağlantısının profil kaydı eksik');

for (const sinav of pgm) {
  const dugum = dugumBul(kok, sinav.pgmDugumId);
  const id = 'pgm-ek-' + dugum.id;
  kaynaklar.set(id, {
    id, url: dugum.resmiEk2Url, tarih: dugum.ilanSurumu, tur: 'ek', izin: 'resmi-baglanti',
  });
}
assert.equal(kaynaklar.size, veri.kaynaklar.length + pgm.length, 'Yinelenen kaynak kimliği');
assert.equal(new Set(sinavlar.map(sinavKimligi)).size, sinavlar.length, 'Yinelenen sınav kimliği');
for (const sinav of sinavlar) {
  assert.ok(veri.kurumlar[sinav.kurum], 'Kurum kaydı eksik');
  assert.ok(sinav.kaynakIds.length && sinav.kaynakIds.every((id) => kaynaklar.has(id)), 'Sınav kaynağı eksik');
  if (sinav.soru !== null) {
    assert.equal(sinav.konular.reduce((sayi, konu) => sayi + (konu.kota ?? 0), 0), sinav.soru, sinav.ad);
  }
}
for (const konu of veri.icraKonuPlani) {
  assert.equal(konu.alt.reduce((sayi, alt) => sayi + alt.kota, 0), konu.kota, konu.ad);
}

const hash = (govde) => createHash('sha256').update(govde).digest('hex');
const resmiHostlar = new Set(Array.from(kaynaklar.values(), (kaynak) => new URL(kaynak.url).hostname));
function resmiUrl(adres) {
  const url = new URL(adres);
  assert.ok(url.protocol === 'https:' && resmiHostlar.has(url.hostname) &&
    !url.username && !url.password && !url.port, 'Kaynak resmî uç noktalarla sınırlıdır');
  return url;
}

async function kaynakOku(adres) {
  const signal = AbortSignal.timeout(12000);
  let url = resmiUrl(adres);
  for (let i = 0; i < 4; i += 1) {
    const yanit = await fetch(url, { redirect: 'manual', signal, headers: { Accept: 'application/pdf,text/html' } });
    if (yanit.status >= 300 && yanit.status < 400) {
      await yanit.body?.cancel();
      const sonraki = yanit.headers.get('location');
      assert.ok(sonraki, 'Yönlendirme adresi boş');
      url = resmiUrl(new URL(sonraki, url));
      continue;
    }
    assert.ok(yanit.ok && yanit.body, 'HTTP ' + yanit.status);
    const parcalar = [];
    let toplam = 0;
    for await (const parca of yanit.body) {
      toplam += parca.length;
      assert.ok(toplam <= 12 * 1024 * 1024, 'Belge 12 MB sınırını aştı');
      parcalar.push(parca);
    }
    return { govde: Buffer.concat(parcalar), url };
  }
  throw new Error('Yönlendirme sınırına ulaşıldı');
}

function resmiEkBaglantilari(html, taban) {
  const bulunan = new Set();
  for (const eslesme of html.matchAll(/href\s*=\s*["']([^"'<>]+)["']/gi)) {
    try {
      const url = resmiUrl(new URL(eslesme[1].replaceAll('&amp;', '&'), taban));
      url.hash = '';
      if (!/\.pdf$/i.test(url.pathname)) continue;
      const ad = decodeURIComponent(url.pathname).toLocaleLowerCase('tr-TR');
      if (/sınav|sinav|kılavuz|kilavuz|kapsam|ek[-_ ]?|iptal|itiraz/.test(ad)) bulunan.add(url.href);
    } catch {
      // Kurum dışı bağlantılar inceleme listesine alınmaz.
    }
  }
  return [...bulunan].sort();
}

async function izle(baslangicYolu) {
  const eski = baslangicYolu ? (await oku(baslangicYolu)).gozlemler : [];
  assert.ok(Array.isArray(eski), 'Başlangıç dosyasının gözlem listesi yok');
  const gozlemler = [];
  const sorunlar = [];
  const kuyruk = [...kaynaklar.values()];
  const bilinen = new Set(kuyruk.map((kaynak) => resmiUrl(kaynak.url).href));
  async function birKaynak(kaynak) {
    try {
      const { govde, url } = await kaynakOku(kaynak.url);
      const pdf = govde.subarray(0, 5).toString() === '%PDF-';
      assert.ok(pdf || !/\.pdf$/i.test(new URL(kaynak.url).pathname), 'Resmî PDF okunamadı');
      const ekler = pdf ? [] : resmiEkBaglantilari(govde.toString('utf8'), url);
      gozlemler.push({ id: kaynak.id, url: kaynak.url, sha256: hash(govde), ekler, pdf });
      for (const ek of ekler) {
        if (bilinen.has(ek)) continue;
        bilinen.add(ek);
        // Keşfedilen eklerin içeriği insan incelemesine kadar aktarılmaz.
        gozlemler.push({ id: 'kesfedilen-' + hash(ek).slice(0, 16), url: ek, sha256: hash(ek), ilan: kaynak.url });
      }
    } catch (hata) {
      sorunlar.push({ id: kaynak.id, url: kaynak.url, neden: hata.message });
    }
  }
  for (let i = 0; i < kuyruk.length; i += 5) {
    await Promise.all(kuyruk.slice(i, i + 5).map(birKaynak));
  }
  gozlemler.sort((a, b) => a.id.localeCompare(b.id));
  sorunlar.sort((a, b) => a.id.localeCompare(b.id));
  const oneriler = kaynakFarki(eski, gozlemler);
  return { kontrolUtc: new Date().toISOString(), gozlemler, oneriler, sorunlar };
}

function tohumluRng(tohum) {
  return () => {
    tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0;
    return tohum / 4294967296;
  };
}

function icraKabul(sinav, uygun) {
  const konuKimligi = (id) => sinav.kurum + '-icra-' + id;
  const sinavId = sinavKimligi(sinav);
  const banka = new Map(uygun.map((soru) => [soru.id, soru]));
  const baglantilar = veri.icraDogrulamalari
    .filter((kayit) => kayit.profiller.some((profil) => icraProfilKimlikleri.get(profil) === sinavId))
    .flatMap(({ profiller, sorular, ...kayit }) => sorular.map((soru) => ({ ...kayit, ...soru })));
  const baglantiKimlikleri = baglantilar.map(({ konuId, soruId }) => JSON.stringify([konuId, soruId]));
  assert.equal(new Set(baglantiKimlikleri).size, baglantiKimlikleri.length, 'Yinelenen İcra soru-konu bağlantısı');
  for (const baglanti of baglantilar) {
    const soru = banka.get(baglanti.soruId);
    const kaynak = kaynaklar.get(baglanti.kaynakId);
    assert.ok(soru && soru.dogru.length === 1 && new Set(soru.yanlis).size >= 4 &&
      !soru.yanlis.includes(soru.dogru[0]),
      'İcra kota kaydında uygun banka sorusu bulunamadı: ' + baglanti.soruId);
    assert.equal(hash(JSON.stringify([soru.soru, soru.dogru, soru.yanlis, soru.aciklama])), baglanti.icerikSha256,
      'İcra sorusu değişti. Resmî dayanak ve şıklar yeniden incelenmeli: ' + baglanti.soruId);
    const kaynakUygun = baglanti.kanun
      ? kaynak?.tur === 'mevzuat'
      : kaynak?.tur === 'egitim-referansi' && soru.kaynak === kaynak.url && soru.bolum === 'icra:' + baglanti.konuId;
    const ozgun = baglanti.kullanim === 'ozgun' && soru.kaynakTuru === 'ozgun' && kaynakUygun;
    const acikIzin = baglanti.kullanim === 'acik-izin' && kaynak?.izin === 'acik-izin';
    assert.ok(kaynak && baglanti.metinSurumu && (ozgun || acikIzin),
      'İcra kota kaydında sürüm, resmî dayanak veya kullanım hakkı eksik: ' + baglanti.soruId);
    if (baglanti.kanun) {
      const karsilastirma = kaynaklar.get(baglanti.karsilastirmaKaynakId);
      const ekKaynak = baglanti.ekKaynakId ? kaynaklar.get(baglanti.ekKaynakId) : undefined;
      const normTarihi = sinav.mevzuatKesimi ?? sinav.sinavTarihi;
      const [dayanak] = soru.maddeler ?? [];
      assert.ok(kaynak.tur === 'mevzuat' && karsilastirma?.tur === 'mevzuat' && normTarihi &&
        (!baglanti.ekKaynakId || ekKaynak?.tur === 'mevzuat') &&
        [kaynak, karsilastirma, ekKaynak].every((belge) => !belge?.yururluk || belge.yururluk <= normTarihi),
      'İcra sorusunun mevzuat sürümü sınav tarihini karşılamıyor: ' + baglanti.soruId);
      assert.ok(soru.maddeler?.length === 1 && dayanak.kanun === baglanti.kanun &&
        dayanak.madde === baglanti.madde && (!dayanak.fikra || dayanak.fikra === baglanti.fikra) &&
        (!dayanak.bent || dayanak.bent === baglanti.bent),
      'İcra sorusunun hükmü banka dayanağıyla uyuşmuyor: ' + baglanti.soruId);
    }
    assert.ok(sinav.konular.some((grup) => grup.alt.some((konu) => konu.id === baglanti.konuId)),
      'İcra konu kaydı bulunamadı: ' + baglanti.konuId);
  }
  const agac = {
    id: konuKimligi('profil'), ad: sinav.ad, tur: 'unvan', sinavSoruSayisi: sinav.soru,
    cocuklar: sinav.konular.map((grup) => ({
      id: konuKimligi(grup.id), ad: grup.ad, tur: 'grup', soruKotasi: grup.kota,
      cocuklar: grup.alt.map((konu) => ({
        id: konuKimligi(konu.id), ad: konu.ad, tur: 'konu', soruKotasi: konu.kota,
        soruKimlikleri: baglantilar.filter((kayit) => kayit.konuId === konu.id).map((kayit) => kayit.soruId),
      })),
    })),
  };
  const adaylar = [...new Set(baglantilar.map((kayit) => kayit.soruId))].map((id) => banka.get(id));
  const plan = resmiDenemePlani(agac, adaylar);
  const soruKumeleri = new Map();
  let tam = 0;
  let gosterim = 0;
  for (let i = 1; i <= 100; i += 1) {
    const deneme = resmiDenemePlani(agac, adaylar, tohumluRng(i));
    const kimlikler = new Set(deneme.sorular.map((soru) => soru.id));
    if (deneme.tam && kimlikler.size === sinav.soru && deneme.tabakalar.every((tabaka) => tabaka.secilen === tabaka.kota)) {
      const secenekRng = tohumluRng(i);
      for (const soru of deneme.sorular) {
        const hazir = soruyuHazirla(soru, 'klasik', secenekRng);
        assert.ok(hazir, soru.id);
        assert.equal(new Set(hazir.siklar.map(sik => sik.metin)).size, 5, soru.id);
        const dogru = hazir.siklar.filter(sik => sik.dogru);
        assert.deepEqual(dogru.map(sik => sik.harf), [hazir.dogruHarf], soru.id);
        assert.deepEqual(dogru.map(sik => sik.metin), soru.dogru, soru.id);
        gosterim += 1;
      }
      tam += 1;
      const kimlikListesi = JSON.stringify([...kimlikler].sort());
      if (!soruKumeleri.has(kimlikListesi)) soruKumeleri.set(kimlikListesi, { tohum: i, soruKumesiSha256: hash(kimlikListesi) });
    }
  }
  return {
    uygunBenzersiz: adaylar.length,
    dogrulanmisSorular: adaylar.map((soru) => soru.id),
    olculenKotalar: plan.tabakalar.map(({ id, grup, kota, secilen }) => ({ id, grup, kota, secilen })),
    eksikKotalar: plan.tabakalar.filter((tabaka) => tabaka.secilen < tabaka.kota),
    tamPlan: tam === 100,
    yerelMod: tam === 100 ? 'tam-deneme-adayi' : 'pratik',
    farkliSoruKumeleri: soruKumeleri.size,
    ornekKitapciklar: [...soruKumeleri.values()].slice(0, 2),
    dogrulanmisKitapcikGosterimi: gosterim,
    tohum: { tam, toplam: 100 },
  };
}

async function kabul() {
  const banka = await oku(repo('public/dosyalar/gys-sorular-havuz.json'));
  const uygun = banka.filter((soru) => !soru.pasif && resmiDenemeyeUygun(soru));
  const uygunBanka = new Map(uygun.map(soru => [soru.id, soru]));
  const alimlar = await oku(repo('src/data/gys-pgm-sozlu-alimlari.json'));
  const alimSozluKapsamlari = alimlar.ilanlar.flatMap(ilan => ilan.profiller.map(({ unvan }) => {
    const kapsam = pgmAlimSozluKapsami(ilan.id, unvan, 'sozlu', uygunBanka);
    assert.ok(kapsam, ilan.id + ' ' + unvan);
    return {
      ...kapsam,
      konular: kapsam.konular.map(({ ornekSoru, ...konu }) => {
        if ('ornekSoruId' in konu) assert.equal(ornekSoru?.id, konu.ornekSoruId);
        return konu;
      }),
    };
  }));
  // Dayanağı yürürlükten kalkıp pasife alınan pilot soru havuza girmez.
  const icraPilot = (await oku(repo('src/data/gys-icra-pilot-sorular.json'))).filter((soru) => !soru.pasif);
  const bankaKimlikleri = new Set(banka.map((soru) => soru.id));
  assert.equal(new Set(icraPilot.map((soru) => soru.id)).size, icraPilot.length, 'Yinelenen İcra pilot kimliği');
  assert.ok(icraPilot.every((soru) => !bankaKimlikleri.has(soru.id) && resmiDenemeyeUygun(soru)),
    'İcra yerel pilot sorusu yayın bankasıyla çakışıyor veya kullanıma uygun değil');
  const icraHavuzu = [...uygun, ...icraPilot];
  const ortaklar = veri.ortakSorular.map((kayit) => {
    const canonical = kayit.dayanaklar ? kayit : {
      ...kayit, anaKaynakId: kayit.kaynakId, dayanaklar: [kayit],
    };
    const baglantilar = kayit.baglantilar.map(({ sinav, konu, tarih, normlar }) => {
      const profil = pgm.find((kayit) => kayit.pgmDugumId === sinav);
      const dugum = dugumBul(dugumBul(kok, profil.pgmDugumId), konu);
      const kapsam = new Map(dugumSorulari(dugum, uygun).map((soru) => [soru.id, soru]));
      const hedef = normlar ?? (kayit.norm ? [kayit.norm] : []);
      const soru = ortakNormluSoru(canonical, hedef, tarih, kaynaklar, kapsam);
      assert.ok(soru, 'Konu ve norm için uygun ortak soru bulunamadı: ' + konu);
      const hataliHedef = [{ ...hedef[0], surum: hedef[0].surum + '-farkli' }, ...hedef.slice(1)];
      assert.equal(ortakNormluSoru(canonical, hataliHedef, tarih, kaynaklar, kapsam), undefined);
      return { sinav, konu, tarih, normlar, soru };
    });
    assert.equal(new Set(baglantilar.map((baglanti) => baglanti.soru)).size, 1, 'Tek banka kaydı kullanılmalıdır');
    const dayanaklar = kayit.dayanaklar;
    return { soruId: kayit.soruId, norm: kayit.norm, dayanaklar, baglantilar: baglantilar.map(({ soru, ...baglanti }) => baglanti) };
  });

  const pilotlar = new Set(ortaklar.flatMap((ortak) => ortak.baglantilar.map((baglanti) => baglanti.sinav)));
  const matris = sinavlar.map((sinav) => {
    if (sinav.faz === 1) return { ...sinav, ...icraKabul(sinav, icraHavuzu) };
    if (!sinav.pgmDugumId) return { ...sinav, uygunBenzersiz: null, eksikKotalar: null, tohum: null };
    const dugum = dugumBul(kok, sinav.pgmDugumId);
    const adaylar = dugumSorulari(dugum, uygun);
    const plan = resmiDenemePlani(dugum, adaylar);
    const eksikKotalar = plan.tabakalar.filter((tabaka) => tabaka.secilen < tabaka.kota);
    let tohum = null;
    if (pilotlar.has(sinav.pgmDugumId)) {
      let tam = 0;
      for (let i = 1; i <= 100; i += 1) {
        const deneme = resmiDenemePlani(dugum, adaylar, tohumluRng(i));
        if (deneme.tam && new Set(deneme.sorular.map((soru) => soru.id)).size === sinav.soru &&
            deneme.tabakalar.every((tabaka) => tabaka.secilen === tabaka.kota)) tam += 1;
      }
      // Yürürlükten kalkan yönetmelik yüzünden boşalan komisyon/yazı işleri kotası varsa tam deneme beklenmez.
      const bosalan = eksikKotalar.length > 0 && eksikKotalar.every((t) => /komisyon|yazi|uyap/.test(t.id));
      assert.equal(tam, bosalan ? 0 : 100, sinav.ad + ' kota testi: ' + eksikKotalar.map((t) => t.id).join());
      tohum = { tam, toplam: 100 };
    }
    return { ...sinav, uygunBenzersiz: new Set(adaylar.map((soru) => soru.id)).size, eksikKotalar, tamPlan: plan.tam, tohum };
  });
  return { kurumlar: veri.kurumlar, kaynaklar: [...kaynaklar.values()], ortaklar, alimSozluKapsamlari, icraArsivi: veri.icraArsivi, matris };
}

const [, , komut, girdi] = process.argv;
assert.ok(!komut || komut === '--kaynak-kontrol', 'Kullanım: node scripts/gys-sinav-kaydi.mjs [--kaynak-kontrol [başlangıç.json]]');
const sonuc = komut === '--kaynak-kontrol' ? await izle(girdi) : await kabul();
process.stdout.write(JSON.stringify(sonuc, null, 2) + '\n');
