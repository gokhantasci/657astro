#!/usr/bin/env node
/**
 * 657.com.tr | GYS — Kanun / Madde Etki Analizi ve Yapılandırılmış `maddeler` Aracı
 *
 * Kullanım:
 *   node scripts/gys-madde-etki.mjs --doldur              # Tüm gys-sorular*.json dosyalarında `maddeler` dizisini doldurur
 *   node scripts/gys-madde-etki.mjs --degisen 7201:21     # 7201 s.K. m.21 değiştiğinde etkilenen tüm soru/kart/süre/ceza kayıtlarını listeler
 *   node scripts/gys-madde-etki.mjs --degisen 5271:145    # 5271 CMK m.145 etki raporu
 *   node scripts/gys-madde-etki.mjs --denetle             # Madde kapsam istatistiklerini ve maddesiz mevzuat sorularını raporlar
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');

const SORU_DOSYALARI = fs
  .readdirSync(DATA_DIR)
  .filter((f) => /^gys-sorular.*\.json$/.test(f))
  .sort();

/** Metinden (ör. "7201 s.K. m.21/2", "CMK m.145-147", "m.7/a, m.10", "Ek m.1") yapılandırılmış MaddeRef[] çıkarır. */
export function maddeleriCoz(kanun, ...metinler) {
  const bulunan = [];
  const gorulen = new Set();

  const ekle = (madde, fikra) => {
    const temizMadde = String(madde).trim().toLocaleLowerCase('tr-TR');
    const temizFikra = fikra ? String(fikra).trim().toLocaleLowerCase('tr-TR') : undefined;
    if (!temizMadde) return;
    const anahtar = `${kanun}:${temizMadde}:${temizFikra || ''}`;
    if (gorulen.has(anahtar)) return;
    gorulen.add(anahtar);
    bulunan.push(temizFikra ? { kanun, madde: temizMadde, fikra: temizFikra } : { kanun, madde: temizMadde });
  };

  for (const ham of metinler) {
    if (!ham || typeof ham !== 'string') continue;
    // URL'leri çıkar (MevzuatNo=7201 gibi rakamlar karışmasın)
    const metin = ham.replace(/https?:\/\/\S+/gi, ' ');

    // 1) Ek madde / Geçici madde (ör. "Ek m.1", "Geçici Madde 4")
    for (const m of metin.matchAll(/\b(ek|geçici)\s+(?:madde|md?\.?)\s*(\d+)(?:\/([a-z0-9]+))?/gi)) {
      const onek = m[1].toLocaleLowerCase('tr-TR').startsWith('ek') ? 'ek-' : 'gecici-';
      ekle(`${onek}${m[2]}`, m[3]);
    }

    // 2) Standart madde aralıkları ve listeleri (ör. "m.145-148", "m.21/2", "m.7/a", "madde 10, 11", "md. 35/1-a")
    for (const m of metin.matchAll(/\b(?:m\.|md\.?|madde)\s*(\d+(?:\/[a-zçğıöşü])?(?:\s*[-–]\s*\d+)?(?:\/[0-9]+)?(?:\s*,\s*\d+(?:\/[a-z0-9]+)?)*)/gi)) {
      const parca = m[1];
      for (const kalem of parca.split(/\s*,\s*/)) {
        const aralik = kalem.match(/^(\d+)\s*[-–]\s*(\d+)$/);
        if (aralik) {
          const bas = Number(aralik[1]);
          const bit = Number(aralik[2]);
          if (bit >= bas && bit - bas <= 25) {
            for (let n = bas; n <= bit; n++) ekle(String(n));
            continue;
          }
        }
        // 7/a -> madde "7/a", 21/2 -> madde "21", fikra "2"
        const harfEk = kalem.match(/^(\d+\/[a-zçğıöşü])$/i);
        if (harfEk) {
          ekle(harfEk[1]);
          continue;
        }
        const fikraEs = kalem.match(/^(\d+(?:\/[a-zçğıöşü])?)\/(\d+)$/i);
        if (fikraEs) {
          ekle(fikraEs[1], fikraEs[2]);
          continue;
        }
        const tek = kalem.match(/^(\d+)$/);
        if (tek) ekle(tek[1]);
      }
    }
    if (bulunan.length > 0) break; // İlk güvenilir alandan (madde) bulduysak soru gövdesinden gürültü alma
  }

  return bulunan;
}

function doldur() {
  let toplamSoru = 0;
  let eslesenSoru = 0;
  let degisenDosya = 0;

  for (const dosya of SORU_DOSYALARI) {
    const yol = path.join(DATA_DIR, dosya);
    const liste = JSON.parse(fs.readFileSync(yol, 'utf8'));
    let degisti = false;

    for (const s of liste) {
      toplamSoru += 1;
      const refs = maddeleriCoz(s.kanun, s.madde, s.kaynak, s.soru);
      if (refs.length > 0) {
        eslesenSoru += 1;
        const onceki = JSON.stringify(s.maddeler || []);
        const yeni = JSON.stringify(refs);
        if (onceki !== yeni) {
          s.maddeler = refs;
          degisti = true;
        }
      }
    }

    if (degisti) {
      fs.writeFileSync(yol, JSON.stringify(liste, null, 2) + '\n', 'utf8');
      degisenDosya += 1;
    }
  }

  console.log(`Tamamlandı: ${toplamSoru} soru tarandı · ${eslesenSoru} soruda yapılandırılmış maddeler kaydedildi (%${Math.round((eslesenSoru / Math.max(1, toplamSoru)) * 100)}) · ${degisenDosya} dosya güncellendi.`);
}

function degisenRaporu(hedef) {
  const [kanunHam, maddeHam] = String(hedef || '').split(':');
  if (!kanunHam || !maddeHam) {
    console.error('Biçim: --degisen <kanun>:<madde>  (Örn: --degisen 7201:21 veya --degisen 5271:145)');
    process.exit(1);
  }
  const kanun = kanunHam.trim().toLocaleLowerCase('tr-TR');
  const madde = maddeHam.trim().toLocaleLowerCase('tr-TR');

  const sorular = [];
  for (const dosya of SORU_DOSYALARI) {
    const liste = JSON.parse(fs.readFileSync(path.join(DATA_DIR, dosya), 'utf8'));
    for (const s of liste) {
      const refs = s.maddeler?.length ? s.maddeler : maddeleriCoz(s.kanun, s.madde, s.kaynak, s.soru);
      if (refs.some((r) => r.kanun.toLocaleLowerCase('tr-TR') === kanun && r.madde.toLocaleLowerCase('tr-TR') === madde)) {
        sorular.push({ dosya, id: s.id, madde: s.madde || '', soru: s.soru.slice(0, 90) });
      }
    }
  }

  const reMadde = new RegExp(`\\b(?:m\\.|md\\.?|madde)\\s*${madde.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  const reKanun = new RegExp(`\\b${kanun.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  const eslesMetin = (m) => reKanun.test(m) && reMadde.test(m);

  const kartlar = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-kartlar.json'), 'utf8')).filter((k) =>
    eslesMetin(`${k.kaynak || ''} ${(k.bolumler || []).join(' ')} ${k.baslik || ''}`)
  );
  const sureler = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-sureler.json'), 'utf8')).filter((k) =>
    eslesMetin(`${k.madde || ''} ${k.kaynak || ''} ${(k.bolumler || []).join(' ')}`)
  );
  const cezalar = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'gys-cezalar.json'), 'utf8')).filter((k) =>
    eslesMetin(`${k.madde || ''} ${(k.bolumler || []).join(' ')}`)
  );

  console.log(`\n=== Kanun Değişikliği Etki Raporu: ${kanun} · Madde ${madde} ===`);
  console.log(`Etkilenen Sorular (${sorular.length}):`);
  for (const s of sorular) console.log(`  - [${s.id}] (${s.dosya}) ${s.madde} — ${s.soru}…`);
  console.log(`Etkilenen Hatırlatma Kartları (${kartlar.length}):`);
  for (const k of kartlar) console.log(`  - ${k.baslik} (${k.kaynak})`);
  console.log(`Etkilenen Süreler (${sureler.length}):`);
  for (const s of sureler) console.log(`  - ${s.madde}: ${s.olay} (${s.sure})`);
  console.log(`Etkilenen Cezalar (${cezalar.length}):`);
  for (const c of cezalar) console.log(`  - ${c.madde}: ${c.fiil}`);
}

function denetle() {
  let toplam = 0;
  let etiketli = 0;
  const eksikKanunlar = new Map();
  for (const dosya of SORU_DOSYALARI) {
    const liste = JSON.parse(fs.readFileSync(path.join(DATA_DIR, dosya), 'utf8'));
    for (const s of liste) {
      toplam += 1;
      if (s.maddeler?.length) {
        etiketli += 1;
      } else {
        eksikKanunlar.set(s.kanun, (eksikKanunlar.get(s.kanun) || 0) + 1);
      }
    }
  }
  console.log(`Toplam soru: ${toplam} · Yapılandırılmış maddeli: ${etiketli} (%${Math.round((etiketli / Math.max(1, toplam)) * 100)})`);
  const sirali = [...eksikKanunlar.entries()].sort((a, b) => b[1] - a[1]);
  if (sirali.length) {
    console.log('Madde numarası olmayan (çoğunlukla genel kültür/Türkçe/yönetmelik) dağılım:');
    for (const [k, n] of sirali.slice(0, 12)) console.log(`  - ${k}: ${n}`);
  }
}

const args = process.argv.slice(2);
if (args.includes('--doldur')) doldur();
else if (args.includes('--degisen')) degisenRaporu(args[args.indexOf('--degisen') + 1]);
else if (args.includes('--denetle')) denetle();
else {
  console.log('Kullanım: node scripts/gys-madde-etki.mjs [--doldur | --degisen <kanun>:<madde> | --denetle]');
}
