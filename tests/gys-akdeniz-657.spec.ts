import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import uyarlamalar from '../src/data/gys-sorular-akdeniz-657-uyarlanmis.json' with { type: 'json' };
import { dugumSorulari, soruyuHazirla, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

test('Akdeniz Üniversitesi çalışma soruları güncel mevzuat dayanağıyla GYS havuzuna katılır', () => {
  const paket: GysSoru[] = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
  const aktif = new Map(dugumSorulari(agac.kok as GysAgacDugum, paket).map(soru => [soru.id, soru]));
  expect(new Set(uyarlamalar.map(soru => soru.bolum))).toEqual(new Set(['657:temel', '657:disiplin']));
  for (const soru of uyarlamalar as GysSoru[]) {
    expect(aktif.get(soru.id), soru.id).toEqual(soru);
    expect(soru.kaynakTuru, soru.id).toBe('resmi-calisma');
    expect(soru.kaynak, soru.id).toMatch(/^https:\/\/webis\.akdeniz\.edu\.tr\/.+#page=\d+$/);
    expect(soru.mevzuatUrl, soru.id).toMatch(/^https:\/\/www\.mevzuat\.gov\.tr\//);
    expect(soru.maddeler?.length, soru.id).toBeGreaterThan(0);
    expect(soru.guven, soru.id).toBeGreaterThanOrEqual(85);
    const hazir = soruyuHazirla(soru, 'klasik', () => 0.3);
    expect(hazir.siklar, soru.id).toHaveLength(5);
    expect(hazir.dogruHarfler, soru.id).toHaveLength(1);
  }
  expect(aktif.get('akdeniz-657-010')?.dogru).toEqual(['Doğumdan önce 10 hafta, doğumdan sonra 16 hafta']);
  expect(aktif.get('akdeniz-657-090')?.dogru).toEqual(['22 hafta']);
});
