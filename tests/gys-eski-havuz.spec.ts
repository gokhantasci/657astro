import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import konular from '../src/data/gys-konular.json' with { type: 'json' };
import { dugumSorulari, soruyuHazirla, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

test('denetlenen arşiv soruları yayın paketinde ve izin verilen çalışma kapsamındadır', () => {
  const arsiv: GysSoru[] = JSON.parse(readFileSync(new URL('../src/data/gys-sorular-eski-havuz-denetlenen.json', import.meta.url), 'utf8'));
  const paket: GysSoru[] = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
  const yayin = new Map(paket.map(soru => [soru.id, soru]));
  const aktif = new Map(dugumSorulari(agac.kok as GysAgacDugum, paket).map(soru => [soru.id, soru]));
  const bagimsizKonular = new Set(['4787-6284-aile-kadin', '5395-cocuk-koruma']);
  const calismaBolumleri = new Set(konular.filter(konu => bagimsizKonular.has(konu.id)).flatMap(konu => konu.bolumler));

  expect(arsiv.length).toBeGreaterThan(0);
  expect(new Set(arsiv.map(soru => soru.arsivSoruId)).size).toBe(arsiv.length);
  for (const soru of arsiv) {
    expect(soru.arsivSoruId, soru.id).toMatch(/^ADL_(?:[A-Z0-9]+_)*\d+$/);
    expect(soru.guven, soru.id).toBeGreaterThanOrEqual(85);
    expect(soru.kaynak, soru.id).toMatch(/^https:\/\//);
    expect(yayin.get(soru.id), soru.id).toEqual(soru);
    if (!aktif.has(soru.id)) expect(calismaBolumleri.has(soru.bolum), soru.id).toBe(true);
    for (const rastgele of [() => 0, () => 0.99]) {
      const hazir = soruyuHazirla(soru, 'klasik', rastgele);
      expect(hazir.siklar, soru.id).toHaveLength(5);
      expect(new Set(hazir.siklar.map(sik => sik.metin)).size, soru.id).toBe(5);
      expect(hazir.dogruHarfler, soru.id).toHaveLength(1);
    }
  }

  expect(aktif.get('esk-adl-04255')?.dogru).toContain('Kararın yerine getirilmesine kadar');
  expect(aktif.get('esk-adl-04256')?.dogru).toContain('Kararı veren daire veya mahkeme');
  expect(aktif.get('esk-adl-00682')?.dogru.some(sik => sik.includes('ek 1. maddesinin birinci fıkrası'))).toBe(true);
  expect(aktif.get('esk-adl-00628')?.dogru).toContain('İdare mahkemesi hâkimlerinden biri');
  expect(yayin.get('esk-adl-4787-0005')?.arsivSoruId).toBe('ADL_4787_AILE_MAHKEMELERI_CKKSTD_0005');
  expect(aktif.has('esk-adl-4787-0005')).toBe(false);
  expect(aktif.get('esk-adl-2802-0020')).toMatchObject({
    bolum: 'yargi:komisyon-orgut',
    maddeler: [{ kanun: '2802', madde: '114' }],
    dogru: ['Altı ay'],
  });
  expect(aktif.has('esk-adl-04120')).toBe(false);
  expect(aktif.get('esk-adl-03502')).toMatchObject({
    bolum: '6100:usul',
    maddeler: [{ kanun: '6100', madde: '109' }],
    dogru: ['Tahkikat sona erene kadar'],
  });
  expect(aktif.get('esk-adl-03571')?.dogru).toContain('Dava tarihinden itibaren');
  expect(aktif.has('esk-adl-03499')).toBe(false);
  expect(yayin.get('esk-adl-39656-0019')).toMatchObject({
    bolum: '5395:cocuk-koruma',
    maddeler: [{ kanun: 'cocuk-teslim-yon', madde: '33' }],
  });
  expect(yayin.get('esk-adl-5395-0047')?.dogru).toContain('24 saat içinde');
  expect(aktif.has('esk-adl-5395-0047')).toBe(false);
  expect(aktif.get('esk-adl-07093')?.maddeler).toEqual([{ kanun: '5018', madde: '64' }]);
  expect(aktif.get('esk-adl-07094')?.maddeler).toEqual([{ kanun: '5018', madde: '65' }]);
  expect(aktif.get('esk-adl-05054')).toMatchObject({
    maddeler: [{ kanun: '657', madde: '4' }],
    dogru: ['Memur, sözleşmeli personel ve işçi'],
  });
  expect(aktif.has('esk-adl-05072')).toBe(false);
  expect(aktif.get('esk-adl-07444')).toMatchObject({
    bolum: 'ortak:5393-belediye',
    dogru: ['Büyükşehir belediyeleri ve nüfusu 100.000’in üzerindeki belediyeler'],
  });
  expect(aktif.has('esk-adl-07386')).toBe(false);
});

test('ham eski havuz ve yapay seçenekler yayın paketine sızmaz', () => {
  const ham: GysSoru[] = JSON.parse(readFileSync(new URL('../src/data/gys-sorular-eski-havuz-imported.json', import.meta.url), 'utf8'));
  const paket: GysSoru[] = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
  const paketKimlikleri = new Set(paket.map((soru) => soru.id));

  expect(ham.length).toBeGreaterThan(10_000);
  expect(ham.every((soru) => soru.pasif)).toBe(true);
  expect(ham.some((soru) => paketKimlikleri.has(soru.id))).toBe(false);

  const kalip = /^(?:Yanlış|Diğer) seçenek \d+$/iu;
  const kalipKayitlari = paket.filter(soru => [...soru.dogru, ...soru.yanlis].some(secenek => kalip.test(secenek)));
  expect(kalipKayitlari.map(soru => soru.id)).toEqual([]);
});

test('kanıtsız semantik cevap eşleştirmeleri karantinada kalır', () => {
  const semantik: GysSoru[] = JSON.parse(readFileSync(new URL('../src/data/gys-sorular-kamusinav-semantik.json', import.meta.url), 'utf8'));
  const paket: GysSoru[] = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
  const paketKimlikleri = new Set(paket.map((soru) => soru.id));

  expect(semantik).toHaveLength(585);
  // Semantik eşleştirmeler güven puanından bağımsız olarak karantinada kalır.
  expect(semantik.every((soru) => soru.pasif)).toBe(true);
  expect(semantik.some((soru) => paketKimlikleri.has(soru.id))).toBe(false);

  const hataliOrnek = semantik.find((soru) => soru.id === 'ks-sem-4590');
  expect(hataliOrnek?.pasif).toBe(true);
  expect(hataliOrnek?.pasifNeden).toBe('semantik-cevap-dogrulamasi-bekliyor');
});
