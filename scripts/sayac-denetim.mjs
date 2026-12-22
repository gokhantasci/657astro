// Salt okunur kontrol. Eksik veya hatalı sayaç varsa sıfırdan farklı çıkar.
import { readFile } from 'node:fs/promises';
const registry = JSON.parse(await readFile(new URL('../services/oneriler/arac-sayaclari.json', import.meta.url), 'utf8'));
const keys = new Set(registry.map(row => row.anahtar));
if (keys.size !== registry.length || !keys.size) throw Error('Geçersiz yerel sayaç listesi');
const endpoint = new URL('/_657-servis/api/hesaplama', process.argv[2] ?? 'https://657.com.tr');
const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
if (!response.ok) throw Error('Sayaç servisi HTTP ' + response.status);
const { sayaclar } = await response.json();
const missing = [], invalid = [];
for (const key of keys) {
  if (!Object.hasOwn(sayaclar, key)) missing.push(key);
  else if (!['bugun','buHafta','buYil','toplam'].every(field => {
    const value = sayaclar[key]?.[field];
    return Number.isSafeInteger(value) && value >= 0;
  })) invalid.push(key);
}
console.log(JSON.stringify({ origin: endpoint.origin, expected: keys.size,
  valid: keys.size - missing.length - invalid.length, missing, invalid }, null, 2));
if (missing.length || invalid.length) process.exitCode = 1;
