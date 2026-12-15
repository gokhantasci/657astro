import fs from 'node:fs';
import path from 'node:path';
import { eskiUyarlamaHakkiBekliyor, kaynakTaslagiMi } from '../src/lib/gys-kaynak-kabul.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const OUT_FILE = path.join(ROOT, 'public', 'dosyalar', 'gys-sorular-havuz.json');

const soruDosyalari = fs
  .readdirSync(DATA_DIR)
  .filter((f) => /^gys-sorular.*\.json$/.test(f))
  .sort();

const tumSorular = soruDosyalari.flatMap((f) =>
  JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8')),
);

const taslak = tumSorular.find(kaynakTaslagiMi);
if (taslak) throw new Error(`Kaynak pilotu genel bankaya doğrudan eklenemez: ${taslak.id}`);
const hakBekleyen = tumSorular.find((soru) => !soru.pasif && eskiUyarlamaHakkiBekliyor(soru));
if (hakBekleyen) throw new Error(`Yeniden kullanım izni bekleyen soru aktif olamaz: ${hakBekleyen.id}`);
const sorular = tumSorular.filter((s) => !s?.pasif);
const pasifSayisi = tumSorular.length - sorular.length;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(sorular), 'utf8');
const kb = (fs.statSync(OUT_FILE).size / 1024).toFixed(1);
console.log(`[gys-paketle] ${soruDosyalari.length} paket, ${sorular.length} aktif soru (${pasifSayisi} pasif elendi) -> ${OUT_FILE} (${kb} KB)`);
