import { test, expect } from '@playwright/test';
import { karistir, soruyuHazirla, type GysSoru, type SinavModu } from '../src/lib/gys-motor';
import ortak from '../src/data/gys-sorular-ortak.json' with { type: 'json' };
import aday492 from '../docs/gys-dot-adaylar/sorutxt-resmi-492-3.json' with { type: 'json' };

// K-984: celisenYanlislar, doğrunun açık olumsuzunun aynı gösterime girmesini engeller (Dot fnd_716c47b6).
const tohumlu = (tohum: number) => { let a = tohum >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };
const adet: Record<SinavModu, number> = { ikili: 1, uclu: 2, dortlu: 3, klasik: 4 };

/** Alan eklenmeden önceki seçim: aynı tohumla aynı şıklar ve aynı sıra çıkmalı. */
function eskiHazirla(s: GysSoru, mod: SinavModu, rng: () => number) {
  const d = karistir(s.dogru, rng).slice(0, 1);
  const y = karistir(s.yanlis, rng).slice(0, Math.min(adet[mod], s.yanlis.length));
  return karistir([...d.map((m) => ({ metin: m, dogru: true })), ...y.map((m) => ({ metin: m, dogru: false }))], rng);
}

test('Alan yoksa şık seçimi ve sırası tohumla birebir aynı kalır', () => {
  const sorular = (Array.isArray(ortak) ? ortak : (ortak as { sorular: GysSoru[] }).sorular) as GysSoru[];
  expect(sorular.length).toBeGreaterThan(20);
  for (const s of sorular.slice(0, 60)) for (const mod of Object.keys(adet) as SinavModu[]) for (let t = 1; t <= 8; t++) {
    const yeni = soruyuHazirla(s, mod, tohumlu(t)).siklar.map(({ metin, dogru }) => ({ metin, dogru }));
    expect(yeni).toEqual(eskiHazirla(s, mod, tohumlu(t)));
  }
});

test('Çelişen yanlış, ilgili doğruyla aynı gösterime girmez', () => {
  const s = aday492 as unknown as GysSoru;
  for (let t = 1; t <= 512; t++) {
    const h = soruyuHazirla(s, 'klasik', tohumlu(t));
    const dogru = h.siklar.find((x) => x.dogru)!.metin;
    const yasak = new Set(s.celisenYanlislar![dogru] ?? []);
    expect(h.siklar.length).toBe(5);
    expect(h.siklar.filter((x) => !x.dogru && yasak.has(x.metin))).toEqual([]);
  }
});

test('Çelişkiler çıkarılınca yanlış yetmezse havuzun tamamı kullanılır', () => {
  const s: GysSoru = { id: 'deneme', kanun: 'x', bolum: 'x:y', seviye: 'orta', kaynak: 'x', soru: 'x', aciklama: 'x',
    dogru: ['D'], yanlis: ['Y1', 'Y2', 'Y3', 'Y4'], celisenYanlislar: { D: ['Y1'] } };
  const h = soruyuHazirla(s, 'klasik', tohumlu(3));
  expect(h.siklar.map((x) => x.metin).sort()).toEqual(['D', 'Y1', 'Y2', 'Y3', 'Y4']);
  expect(soruyuHazirla(s, 'dortlu', tohumlu(3)).siklar.some((x) => x.metin === 'Y1')).toBe(false);
});
