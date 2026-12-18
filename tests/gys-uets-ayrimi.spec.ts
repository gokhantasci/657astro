import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { dugumBul, dugumSorulari, resmiDenemePlani, resmiDenemeyeUygun, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

// Dot fnd_4069e0b8 (K-986): YİM ve Zabıt Kâtibi ilanında "c) Elektronik Tebligat Yönetmeliği" kotası
// yalnız ETY (uets-yon) dayanaklı sorularla dolmalı; yalnız 7201 sayılı Kanuna dayanan elektronik
// tebligat soruları "a–b) Kanun ve Uygulama Yönetmeliği" kotasına sayılır. Veri testi, sunucu gerekmez.
const { kok } = JSON.parse(readFileSync('src/data/gys-agac.json', 'utf8')) as { kok: GysAgacDugum };
const havuz = JSON.parse(readFileSync('public/dosyalar/gys-sorular-havuz.json', 'utf8')) as GysSoru[];
const kanunlari = (s: GysSoru) => new Set((s.maddeler ?? []).map((m) => m.kanun));
const yalnizKanun = (s: GysSoru) => s.bolum === '7201:elektronik' && !kanunlari(s).has('uets-yon');

/** bolumMevzuati öncesindeki seçim: bölüm kümesi + soru kimlikleri. */
function eskiDugumSorulari(d: GysAgacDugum, tum: readonly GysSoru[]) {
  const bolumler = new Set<string>();
  const kimlikler = new Set<string>();
  (function topla(x: GysAgacDugum) {
    x.bolumler?.forEach((b) => bolumler.add(b));
    x.soruKimlikleri?.forEach((id) => kimlikler.add(id));
    x.cocuklar?.forEach(topla);
  })(d);
  return tum.filter((s) => !s.pasif && (bolumler.has(s.bolum) || kimlikler.has(s.id)));
}

function sinavKoku(id: string): GysAgacDugum {
  const yol: GysAgacDugum[] = [];
  (function bul(d: GysAgacDugum): boolean {
    yol.push(d);
    if (d.id === id || (d.cocuklar ?? []).some(bul)) return true;
    yol.pop();
    return false;
  })(kok);
  return [...yol].reverse().find((d) => d.sinavSoruSayisi)!;
}

const mulberry32 = (a: number) => () => {
  a = (a + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const ayrilanlar = [
  { k: 'yim', kanunKota: 3 },
  { k: 'zk', kanunKota: 4 },
];

for (const { k, kanunKota } of ayrilanlar) {
  test(`${k}: ETY kotası yalnız uets-yon dayanaklı, kanun-only elektronik sorular a–b kotasında`, () => {
    const uets = dugumBul(kok, `${k}-7201-uets`)!;
    const kanun = dugumBul(kok, `${k}-7201-kanun-yon`)!;
    expect(uets.soruKotasi).toBe(2);
    expect(kanun.soruKotasi).toBe(kanunKota);
    const uetsSorular = dugumSorulari(uets, havuz);
    const kanunSorular = dugumSorulari(kanun, havuz);
    expect(uetsSorular.length).toBeGreaterThan(20);
    expect(uetsSorular.every((s) => s.bolum === '7201:elektronik' && kanunlari(s).has('uets-yon'))).toBe(true);
    const kanunOnly = havuz.filter((s) => !s.pasif && yalnizKanun(s));
    expect(kanunOnly.length).toBeGreaterThan(0);
    const uetsIds = new Set(uetsSorular.map((s) => s.id));
    const kanunIds = new Set(kanunSorular.map((s) => s.id));
    for (const s of kanunOnly) {
      expect(uetsIds.has(s.id), s.id).toBe(false);
      expect(kanunIds.has(s.id), s.id).toBe(true);
    }
    // Kanun düğümü ETY dayanaklı soruyu almaz; iki kota ayrık kalır.
    expect(kanunSorular.filter((s) => s.bolum === '7201:elektronik').every((s) => !kanunlari(s).has('uets-yon'))).toBe(true);
    expect([...uetsIds].filter((id) => kanunIds.has(id))).toEqual([]);
    // Üst düğüm (tebligat dersi) eskisi gibi bölümün tamamını kapsar.
    const ders = dugumBul(kok, `${k}-tebligat`)!;
    expect(dugumSorulari(ders, havuz).map((s) => s.id)).toEqual(eskiDugumSorulari(ders, havuz).map((s) => s.id));
  });

  test(`${k}: 32 tohumlu resmî denemede kanun ve ETY kotaları ayrı dolar`, () => {
    const sinav = sinavKoku(`${k}-7201-uets`);
    const uygun = havuz.filter((s) => !s.pasif && resmiDenemeyeUygun(s));
    const uetsAday = new Set(dugumSorulari(dugumBul(kok, `${k}-7201-uets`)!, uygun).map((s) => s.id));
    const kanunAday = new Set(dugumSorulari(dugumBul(kok, `${k}-7201-kanun-yon`)!, uygun).map((s) => s.id));
    for (let tohum = 1; tohum <= 32; tohum++) {
      const plan = resmiDenemePlani(sinav, havuz, mulberry32(tohum));
      const uetsT = plan.tabakalar.find((t) => t.id === `${k}-7201-uets`)!;
      const kanunT = plan.tabakalar.find((t) => t.id === `${k}-7201-kanun-yon`)!;
      expect(uetsT.uygun).toBe(uetsAday.size);
      expect(uetsT.secilen).toBe(2);
      expect(kanunT.secilen).toBe(kanunKota);
      const secilen = plan.sorular.map((s) => s.id);
      expect(secilen.filter((id) => uetsAday.has(id)).length).toBeGreaterThanOrEqual(2);
      // ETY kotasına giren hiçbir soru yalnız kanun dayanaklı değildir.
      expect(plan.sorular.filter((s) => uetsAday.has(s.id)).some(yalnizKanun)).toBe(false);
      expect(secilen.filter((id) => kanunAday.has(id)).length).toBeGreaterThanOrEqual(kanunKota);
    }
  });
}

test('bolumMevzuati taşımayan düğümlerde seçim değişmez', () => {
  const farkli: string[] = [];
  let bakilan = 0;
  (function gez(d: GysAgacDugum, ustteSuzgec: boolean) {
    const suzgec = ustteSuzgec || Boolean(d.bolumMevzuati);
    const altta = JSON.stringify(d).includes('"bolumMevzuati"');
    if (!altta && (d.bolumler?.length || d.soruKimlikleri?.length || d.cocuklar?.length)) {
      bakilan++;
      const yeni = dugumSorulari(d, havuz).map((s) => s.id).join();
      if (yeni !== eskiDugumSorulari(d, havuz).map((s) => s.id).join()) farkli.push(d.id);
    }
    d.cocuklar?.forEach((c) => gez(c, suzgec));
  })(kok, false);
  expect(bakilan).toBeGreaterThan(500);
  expect(farkli).toEqual([]);
  // Diğer sekiz PGM ünvanının UETS düğümü henüz süzgeçsiz (Dot'a raporlanır, bu kartta değişmez).
  for (const k of ['sube', 'bim', 'admm', 'admy', 'sefbim', 'korguv', 'mub', 'memurm']) {
    expect(dugumBul(kok, `${k}-7201-uets`)!.bolumMevzuati).toBeUndefined();
  }
});
