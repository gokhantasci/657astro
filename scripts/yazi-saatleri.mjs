// Yazıların yayın anı: dosyanın depoya ilk girdiği işleme zamanı. Aynı günün haberleri buna göre sıralanır.
// Kayıtlı an değişmez; yalnız eksik yazılar eklenir. Yayın işi derlemeden önce çalıştırır (sığ klonda sınır işlemesi sayılmaz).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const DOSYA = 'src/data/yazi-saatleri.json';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });

/** `git log --format=@%H %cI --name-only` çıktısından ilk ekleme anları (en eski kazanır). */
export function ilkAnlar(kayit, sinir = new Set()) {
  const anlar = {};
  let an = '', atla = false;
  for (const satir of kayit.split('\n')) {
    const bas = satir.match(/^@(\w+) (\S+)$/);
    if (bas) { an = new Date(bas[2]).toISOString(); atla = sinir.has(bas[1]); continue; }
    const m = satir.match(/^src\/content\/yazilar\/([^/]+)\.md$/);
    if (m && !atla) anlar[m[1]] = an;
  }
  return anlar;
}

if (process.argv[1]?.endsWith('yazi-saatleri.mjs')) {
  const kayitli = existsSync(DOSYA) ? JSON.parse(readFileSync(DOSYA, 'utf8')) : {};
  const sig = git('rev-parse', '--git-path', 'shallow').trim();
  const sinir = new Set(existsSync(sig) ? readFileSync(sig, 'utf8').trim().split('\n') : []);
  const anlar = ilkAnlar(git('-c', 'core.quotePath=false', 'log', '--diff-filter=A', '--format=@%H %cI', '--name-only', '--', 'src/content/yazilar'), sinir);
  const son = {};
  let yeni = 0;
  for (const ad of readdirSync('src/content/yazilar').filter(x => x.endsWith('.md')).map(x => x.slice(0, -3)).sort()) {
    const an = kayitli[ad] ?? anlar[ad];
    if (!an) continue;            // henüz işlenmemiş yazı: sıralamada en yeni sayılır
    if (!kayitli[ad]) yeni++;
    son[ad] = an;
  }
  writeFileSync(DOSYA, JSON.stringify(son, null, 1) + '\n');
  console.log(`Yazı saatleri: ${Object.keys(son).length} kayıt, ${yeni} yeni.`);
}
