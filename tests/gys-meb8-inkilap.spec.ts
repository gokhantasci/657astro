import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import uyarlamalar from '../src/data/gys-sorular-meb8-inkilap-uyarlanmis.json' with { type: 'json' };
import { dugumSorulari, soruyuHazirla, type GysAgacDugum, type GysSoru } from '../src/lib/gys-motor';

test('MEB’in altı ünitesinden uyarlanan İnkılap Tarihi soruları aktif havuzda çözülür', () => {
  const paket: GysSoru[] = JSON.parse(readFileSync(new URL('../public/dosyalar/gys-sorular-havuz.json', import.meta.url), 'utf8'));
  const aktif = new Map(dugumSorulari(agac.kok as GysAgacDugum, paket).map(soru => [soru.id, soru]));
  const kaynakDeseni = /^https:\/\/cdn\.eba\.gov\.tr\/yardimcikaynaklar\/2022\/11\/kt\/8kt\/ink\/([1-6])\.pdf#page=\d+$/;
  const uniteler = new Set<string>();

  for (const soru of uyarlamalar as GysSoru[]) {
    const unite = kaynakDeseni.exec(soru.kaynak)?.[1];
    expect(unite, soru.id).toBeDefined();
    uniteler.add(unite!);
    expect(soru.bolum, soru.id).toBe('ortak:inkilap-guvenlik');
    expect(soru.kaynakTuru, soru.id).toBe('resmi-calisma');
    expect(soru.guven, soru.id).toBeGreaterThanOrEqual(85);
    expect(soru.yanlis.length, soru.id).toBeGreaterThan(4);
    expect(aktif.get(soru.id), soru.id).toEqual(soru);
    const hazir = soruyuHazirla(soru, 'klasik', () => 0.4);
    expect(hazir.siklar, soru.id).toHaveLength(5);
    expect(hazir.dogruHarfler, soru.id).toHaveLength(1);
  }

  expect(uniteler).toEqual(new Set(['1', '2', '3', '4', '5', '6']));
});
