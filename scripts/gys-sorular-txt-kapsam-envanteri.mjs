// sorular.txt kategorilerini Adalet GYS müfredatına göre kapsamda / kapsam dışı olarak sınıflar.
// Kapsam dışı kategoriler K17 gereği aktif havuza alınmaz (başka sınav aileleri: SGK, MEB, İçişleri, Maliye...).
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const metin = fs.readFileSync('D:/Eski Soru Havuzu/sorular.txt', 'utf8');
const sayac = new Map();
for (const m of metin.matchAll(/SORU NO:\s*\d+\s*\r?\nBildirilen soru #[^·\r\n]*·\s*([^\r\n]+)/g)) sayac.set(m[1].trim(), (sayac.get(m[1].trim()) || 0) + 1);
const KAPSAMDA = [
  [/Anayasası/i, 'anayasa'], [/\b6100\b|Hukuk Muhakemeleri/i, '6100:usul'], [/\b5271\b|Ceza Muhakemesi/i, '5271'],
  [/\b657\b|Devlet Memurları Kanunu/i, '657'], [/\b5237\b|Türk Ceza Kanunu/i, '5237'], [/^1 sayılı Cumhurbaşkanlığı/i, '1cbk'],
  [/\b2004\b|İcra ve İflâs Kanunu Yönetmeliği|İcra ve İflâs/i, 'icra:iik'], [/\b6102\b/i, 'icra:ttk-tbk'], [/\b6098\b/i, 'icra:ttk-tbk'],
  [/\b4721\b|Medeni Hukuk|Medeni Kanunu/i, '4721'], [/\b5275\b/i, '5275'], [/Yazı İşleri Hizmetleri|Yazı İşleri Hizmetlerinin|İdari İşler ile Yazı İşleri/i, 'yazi-isleri'],
  [/\b5302\b/i, '5302'], [/\b5393\b/i, '5393'], [/\b5442\b/i, '5442'], [/Etik davranış|\b5176\b/i, '5176'], [/Türkçe dil bilgisi|Resmi yazışma/i, 'turkce-yazisma'],
  [/inkılap/i, 'inkilap'], [/Halkla ilişkiler/i, 'halkla-iliskiler'], [/\b2577\b/i, '2577'], [/\b2576\b/i, '2576'], [/\b5235\b/i, '5235'],
  [/\b4734\b/i, '4734'], [/\b4735\b/i, '4735'], [/\b5018\b|Kamu İç Kontrol|Kamu Ön Malî Kontrol/i, '5018'], [/\b6245\b/i, '6245'],
  [/\b7201\b|Tebligat/i, '7201'], [/\b5395\b|Çocuk Koruma/i, '5395'], [/\b4982\b/i, '4982'], [/\b3071\b/i, '3071'],
  [/SEGBİS|Elektronik imza/i, 'segbis'], [/Adalet Bakanlığı.*(Disiplin|Memur Sınav|Görevde Yükselme)|adalet komisyon/i, 'adalet'],
  [/Adli Destek|Adlî ve Önleme|Suç Mağdurları|\b63 sayılı/i, 'adli-destek'], [/\b6284\b/i, '6284'], [/\b6331\b/i, '6331'],
  [/\b3065\b|Katma Değer/i, 'icra:vergi-harc'], [/\b488\b|Damga/i, 'icra:vergi-harc'], [/\b492\b|Harçlar/i, '492'], [/\b4787\b/i, '4787'],
  [/Bilgi İşlem Genel Müdürlüğü Genelgeleri/i, 'bigm'], [/Ulusal yargı ağı/i, 'uyap'], [/Yakalama, Gözaltına/i, '5271'], [/\b7126\b/i, '7126'], [/\b5188\b/i, '5188'],
];
const sonuc = { kapsamda: [], disi: [] };
for (const [k, n] of sayac) {
  const e = KAPSAMDA.find(([r]) => r.test(k));
  (e ? sonuc.kapsamda : sonuc.disi).push({ kategori: k, adet: n, bolum: e?.[1] });
}
const topla = (a) => a.reduce((s, x) => s + x.adet, 0);
sonuc.ozet = { kategori: sayac.size, kapsamdaKimlik: topla(sonuc.kapsamda), disiKimlik: topla(sonuc.disi), kapsamdaKategori: sonuc.kapsamda.length, disiKategori: sonuc.disi.length };
sonuc.kapsamda.sort((a, b) => b.adet - a.adet); sonuc.disi.sort((a, b) => b.adet - a.adet);
fs.writeFileSync(path.join(root, 'docs', 'gys-sorular-txt-kapsam-envanteri.json'), JSON.stringify(sonuc, null, 1));
console.log(sonuc.ozet);
console.log('kapsam dışı ilk 12:', sonuc.disi.slice(0, 12).map((x) => `${x.adet} ${x.kategori.slice(0, 50)}`).join('\n'));
