import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const files = fs.readdirSync(dataDir).filter((name) => /^gys-sorular.*\.json$/u.test(name));
const edits = new Map([
  ['ADL_08487', {
    soru: 'Doğrudan alıntı cümlelerin yazımı hakkında hangileri doğrudur?',
    dogru: ['Alıntı tam bir cümleyse büyük harfle başlar', 'Alıntı cümlenin sonundaki nokta kapanış tırnağından önce konur', 'Aktarma cümlesindeki “dedi” sözü alıntıdan sonra küçük harfle devam edebilir', 'Alıntıyı tanıtan sözden sonra virgül kullanılabilir'],
    yanlis: ['Tam cümle niteliğindeki alıntı her zaman küçük harfle başlar', 'Nokta kapanış tırnağından sonra iki kez yazılır', 'Alıntının sonuna hiçbir noktalama işareti konmaz', 'Tırnak işareti yalnız özel adlarda kullanılabilir', 'Aktarma sözü her durumda büyük harfle başlar', 'Alıntı cümle ile aktarma sözü arasına üç nokta konması zorunludur'],
  }],
  ['ADL_08495', {
    soru: 'Büyük harflerin kullanımı hakkında hangileri doğrudur?',
    dogru: ['Belirli bir tarihi bildiren ay ve gün adları büyük harfle başlar', 'Bayram ve anma günlerinin adları büyük harfle başlar', 'Kurum ve kuruluş adlarının her kelimesi büyük harfle başlar', 'Üniversite adlarında kurum adını oluşturan kelimeler büyük harfle başlar'],
    yanlis: ['Bütün ay adları cümle içinde daima büyük harfle yazılır', 'Kurum adlarının yalnız ilk kelimesi büyük harfle başlar', 'Belirli tarih bildiren gün adı küçük harfle yazılır', 'Üniversite adlarının bütün kelimeleri küçük harfle yazılır', 'Özel gün adlarında yalnız son kelime büyük yazılır', 'Kurum adları kesme işaretiyle birbirinden ayrılır'],
  }],
  ['ADL_08675', {
    soru: 'Saatlerin ve tırnak içindeki eser adlarının yazımı hakkında hangileri doğrudur?',
    dogru: ['Saat ve dakika arasına nokta konabilir', 'Rakamlardan sonra gelen ek kesme işaretiyle ayrılır', 'Rakama gelen ek, sayının okunuşuna göre yazılır', 'Eser adı tırnak işareti içinde gösterilebilir', 'Tırnak içindeki eser adına gelen ek kapanış tırnağından sonra yazılır'],
    yanlis: ['Saat ve dakika arasına hiçbir işaret konmaz', 'Rakama gelen ek okunuştan bağımsız yazılır', 'Saatlere getirilen ek bitişik ve kesmesiz yazılır', 'Eser adında açılış tırnağı kullanılır fakat kapanış tırnağı kullanılmaz', 'Eser adına gelen ek tırnak işaretinin içine yazılır', 'Saat gösteriminde yalnız harf kullanılması zorunludur'],
  }],
]);

let updated = 0;
let kanunFixed = 0;
for (const name of files) {
  const file = path.join(dataDir, name);
  const questions = JSON.parse(fs.readFileSync(file, 'utf8'));
  let changed = false;
  for (const q of questions) {
    const edit = edits.get(q.arsivSoruId);
    if (edit && !q.pasif) {
      q.soru = edit.soru; q.dogru = edit.dogru; q.yanlis = edit.yanlis;
      q.aciklama = '<b>Kaynak:</b> Türk Dil Kurumu yazım ve noktalama kuralları.<br><b>Hükmün özü:</b> Doğru seçenekler doğrudan alıntı, büyük harf, saat ve eser adı yazımındaki temel kuralları birlikte verir.<br><b>Doğru cevabın gerekçesi:</b> Yanlış seçenekler ilgili yazım veya noktalama kuralının tersidir.<br><b>Aklında kalsın:</b> Yazımda biçim kadar bağlam ve okunuş da belirleyicidir.<br><b>Soru tekniği:</b> Çoklu seçim | <b>Zorluk:</b> Orta';
      q.guven = 100; q.denetimDurumu = 'dil-kuraliyla-dogrulandi';
      updated += 1; changed = true;
    }
    if (!q.pasif && q.kanun === '2709' && q.bolum?.startsWith('anayasa:')) {
      q.kanun = 'anayasa'; kanunFixed += 1; changed = true;
    }
    if (!q.pasif && ['5393', '5442'].includes(q.kanun) && q.bolum?.startsWith('ortak:')) {
      q.kanun = 'ortak'; kanunFixed += 1; changed = true;
    }
  }
  if (changed) fs.writeFileSync(file, `${JSON.stringify(questions, null, 2)}\n`, 'utf8');
}

if (updated !== edits.size) throw new Error(`Beklenen ${edits.size} Türkçe onarımın ${updated} adedi uygulandı.`);
console.log(JSON.stringify({ updated, kanunFixed }, null, 2));
