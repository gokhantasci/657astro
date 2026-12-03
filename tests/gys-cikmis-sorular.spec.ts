import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import agac from '../src/data/gys-agac.json' with { type: 'json' };
import mufredat from '../src/data/gys-mufredat.json' with { type: 'json' };
import type { GysAgacDugum, GysSoru } from '../src/lib/gys-motor';

// Resmî olarak yayımlanmış geçmiş sınav soruları (ÖDSGM). Veri testi: sunucu gerektirmez.
const dataDir = path.resolve(import.meta.dirname, '../src/data');
const tumDosyalar = fs.readdirSync(dataDir).filter((f) => /^gys-sorular.*\.json$/.test(f)).sort();
const cikmisDosyalar = tumDosyalar.filter((f) => /^gys-sorular-cikmis-\d{4}.*\.json$/.test(f));
const oku = (f: string): GysSoru[] => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));

// ÜDS konu düğümleri sorulara bölüm yerine soruKimlikleri ile bağlanır; ikisi de ağaca bağlı sayılır.
function agacBolumleri(d: GysAgacDugum, acc = new Set<string>()) {
  d.bolumler?.forEach((b) => acc.add(b));
  (d as { soruKimlikleri?: string[] }).soruKimlikleri?.forEach((k) => acc.add('id:' + k));
  d.cocuklar?.forEach((c) => agacBolumleri(c, acc));
  return acc;
}
const bolumler = agacBolumleri((agac as { kok: GysAgacDugum }).kok);
const kanunlar = new Set((mufredat as { kanunlar: { id: string }[] }).kanunlar.map((k) => k.id));

test.describe('Çıkmış sınav soruları (ÖDSGM)', () => {
  test('dosyalar ayrıştırılır, her kayıt şemaya uyar ve ağaçtaki bir konuya bağlanır', () => {
    expect(cikmisDosyalar).toEqual(expect.arrayContaining(['gys-sorular-cikmis-2025.json', 'gys-sorular-cikmis-2023.json']));
    for (const f of cikmisDosyalar) {
      const sorular = oku(f);
      expect(sorular.length, f).toBeGreaterThan(100);
      for (const s of sorular) {
        const yer = `${f} ${s.id}`;
        for (const alan of ['id', 'kanun', 'bolum', 'seviye', 'tur', 'madde', 'surum', 'kaynak', 'soru', 'aciklama'] as const) {
          expect(typeof s[alan], `${yer} ${alan}`).toBe('string');
          expect((s[alan] as string).trim().length, `${yer} ${alan}`).toBeGreaterThan(0);
        }
        expect(s.tur, yer).toBe('cikmis');
        expect(['kolay', 'orta', 'zor', 'akademik', 'dip'], yer).toContain(s.seviye);
        expect(s.dogru, yer).toHaveLength(1);
        expect(s.yanlis.length, yer).toBeGreaterThanOrEqual(4);
        const siklar = [...s.dogru, ...s.yanlis].map((x) => x.trim().toLocaleLowerCase('tr-TR'));
        expect(new Set(siklar).size, `${yer} yinelenen şık`).toBe(siklar.length);
        expect(siklar.every((x) => x.length > 0), yer).toBe(true);
        // Pasif (kalite nedeniyle yayından alınmış) kayıtlar ağaçta aranmaz.
        if (!(s as { pasif?: boolean }).pasif) expect(bolumler.has(s.bolum) || bolumler.has('id:' + s.id), `${yer} bolum ${s.bolum}`).toBe(true);
        expect(kanunlar.has(s.kanun), `${yer} kanun ${s.kanun}`).toBe(true);
        expect(s.kaynak, yer).toMatch(/ÖDSGM/);
        expect(s.kaynak, yer).toMatch(/https:\/\/(cdn\.eba\.gov\.tr|odsgm\.meb\.gov\.tr)\//);
      }
    }
  });

  test('kimlikler bütün soru paketlerinde tekildir', () => {
    const gorulen = new Map<string, string>();
    for (const f of tumDosyalar) {
      for (const s of oku(f)) {
        expect(gorulen.has(s.id), `${s.id} hem ${gorulen.get(s.id)} hem ${f}`).toBe(false);
        gorulen.set(s.id, f);
      }
    }
  });

  test('doğru şık, PDF son sayfasındaki cevap anahtarıyla eşleşir (örnekler)', () => {
    const s25 = new Map(oku('gys-sorular-cikmis-2025.json').map((s) => [s.id, s]));
    const s23 = new Map(oku('gys-sorular-cikmis-2023.json').map((s) => [s.id, s]));
    // 1. Grup Şube Müdürü A kitapçığı: 1-E, 52-D; 6. Grup Sosyal Çalışmacı A: 51-B.
    const ornekler: [Map<string, GysSoru>, string, string, string][] = [
      [s25, 'c25-gys1-1', 'Devletin temel amaç ve görevleri', '1. Grup Şube Müdürü S.1 (E)'],
      [s25, 'c25-gys1-52', 'altı aydan iki yıla', '1. Grup Şube Müdürü S.52 (D)'],
      [s25, 'c25-uds6-51', 'Otuz', 'ÜDS 6. Grup Sosyal Çalışmacı S.51 (B)'],
      // 19.08.2023 ÜDS 3. Grup Elektrik Teknikeri A kitapçığı: 39-C (DA seri motor)
      [s23, 'c23-uds3-39', 'DA seri motor', 'ÜDS 3. Grup Elektrik Teknikeri S.39 (C)'],
    ];
    for (const [harita, id, dogru, kaynak] of ornekler) {
      const s = harita.get(id);
      expect(s, id).toBeTruthy();
      expect(s!.dogru[0]).toBe(dogru);
      expect(s!.kaynak).toContain(kaynak);
    }
  });

  test('iptal edilen soru alınmamıştır (19.08.2023 ÜDS Avukat S.9)', () => {
    const s23 = oku('gys-sorular-cikmis-2023.json');
    expect(s23.some((s) => /ÜDS 1\. Grup Avukat S\.9 \(/.test(s.kaynak))).toBe(false);
  });
});
