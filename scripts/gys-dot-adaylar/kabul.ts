/**
 * Dot pasif adayları için renderer kabulü (K-984, K-985).
 * Aday dosyaları docs/gys-dot-adaylar/*.json; aktif bankaya yazılmaz.
 * Kullanım: npx tsx scripts/gys-dot-adaylar/kabul.ts → docs/gys-dot-adaylar/kabul-makbuzu.json
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { soruyuHazirla, soruMuhtemelSayisi, type GysSoru, type SinavModu } from '../../src/lib/gys-motor.ts';

const KLASOR = 'docs/gys-dot-adaylar';
const MODLAR: Record<SinavModu, number> = { ikili: 2, uclu: 3, dortlu: 4, klasik: 5 } as Record<SinavModu, number>;
const TOHUM = 256;
const anahtar = (s: string) => s.normalize('NFKC').toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// mulberry32: ardışık tohumlarda ilk çekimin ilişkili çıkmaması için (basit LCG ilk şıkta çarpık dağılım veriyordu).
const lcg = (tohum: number) => { let a = tohum >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };

const makbuz = readdirSync(KLASOR).filter((f) => f.endsWith('.json') && f !== 'kabul-makbuzu.json').sort().map((dosya) => {
  const bayt = readFileSync(`${KLASOR}/${dosya}`);
  const soru = JSON.parse(bayt.toString('utf8')) as GysSoru;
  const hatalar: string[] = [];
  const d = new Set(soru.dogru.map(anahtar)), y = new Set(soru.yanlis.map(anahtar));
  if (d.size !== soru.dogru.length || y.size !== soru.yanlis.length) hatalar.push('yinelenen şık');
  if ([...d].some((x) => y.has(x))) hatalar.push('doğru-yanlış kesişimi');
  for (const [dg, liste] of Object.entries(soru.celisenYanlislar ?? {})) {
    if (!soru.dogru.includes(dg)) hatalar.push('çelişki anahtarı doğru değil');
    for (const yl of liste) if (!soru.yanlis.includes(yl)) hatalar.push('çelişki değeri yanlış değil');
  }
  for (const yl of Object.keys(soru.yanlisGerekceler ?? {})) if (!soru.yanlis.includes(yl)) hatalar.push('gerekçe anahtarı yanlış değil');
  const modlar = Object.fromEntries(Object.entries(MODLAR).map(([mod, adet]) => {
    let kusur = 0, celiski = 0;
    const gorulenDogru = new Map<string, number>();
    for (let t = 1; t <= TOHUM; t++) {
      const h = soruyuHazirla(soru, mod as SinavModu, lcg(t));
      const metinler = h.siklar.map((s) => anahtar(s.metin));
      const dogrular = h.siklar.filter((s) => s.dogru);
      if (h.siklar.length !== adet || dogrular.length !== 1 || h.dogruHarfler.length !== 1 || new Set(metinler).size !== adet) kusur++;
      const dg = dogrular[0]?.metin ?? '';
      gorulenDogru.set(dg, (gorulenDogru.get(dg) ?? 0) + 1);
      const yasak = new Set(soru.celisenYanlislar?.[dg] ?? []);
      if (h.siklar.some((s) => !s.dogru && yasak.has(s.metin))) celiski++;
      if (h.siklar.some((s) => !s.dogru && !soru.yanlis.includes(s.metin))) kusur++;
    }
    if (kusur) hatalar.push(`${mod}: ${kusur} kusurlu gösterim`);
    if (celiski) hatalar.push(`${mod}: ${celiski} gösterimde doğru ile çelişen yanlış`);
    const eksikDogru = soru.dogru.filter((x) => !gorulenDogru.has(x)).length;
    if (eksikDogru) hatalar.push(`${mod}: ${eksikDogru} doğru aday hiç gösterilmedi`);
    return [mod, { tohum: TOHUM, kusur, celiski, dogruDagilimi: soru.dogru.map((x) => gorulenDogru.get(x) ?? 0), kombinasyon: soruMuhtemelSayisi(soru, mod as SinavModu) }];
  }));
  return { dosya, id: soru.id, sha256: createHash('sha256').update(bayt).digest('hex'), dogru: soru.dogru.length, yanlis: soru.yanlis.length, modlar, hatalar };
});

writeFileSync(`${KLASOR}/kabul-makbuzu.json`, JSON.stringify({ uretim: 'scripts/gys-dot-adaylar/kabul.ts', adaylar: makbuz }, null, 1) + '\n');
for (const m of makbuz) console.log(m.id, m.hatalar.length ? m.hatalar.join('; ') : 'kabul', JSON.stringify(m.modlar.klasik));
if (makbuz.some((m) => m.hatalar.length)) process.exit(1);
