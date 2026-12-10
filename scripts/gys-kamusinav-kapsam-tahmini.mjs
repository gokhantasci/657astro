// kamusinav_sorular.txt kategori taşımaz; soru metnindeki mevzuat/konu ipuçlarıyla Adalet GYS kapsamı tahmin edilir.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const metin = fs.readFileSync('D:/Eski Soru Havuzu/kamusinav_sorular.txt', 'utf8');
const bloklar = metin.split(/\r?\n={20,}\r?\n/).map((b) => b.trim()).filter(Boolean);
const KAPSAMDA = /anayasa|\b657\b|devlet memur|hukuk muhakemeleri|\b6100\b|ceza muhakemesi|\b5271\b|türk ceza|\b5237\b|icra ve iflas|\b2004\b|tebligat|\b7201\b|harçlar|\b492\b|kamu ihale|\b4734\b|\b4735\b|\b5018\b|kamu mali|il özel idare|belediye kanunu|il idaresi|etik davran|bilgi edinme|dilekçe hakk|çocuk koruma|\b5395\b|idari yargılama|\b2577\b|\b2576\b|\b5235\b|adli yargı|yazı işleri|harcırah|\b6245\b|elektronik imza|segbis|adalet komisyon|adalet bakanlığı|aile mahkeme|ailenin korunması|suç mağdur|iş sağlığı|katma değer|damga|türk ticaret|borçlar kanunu|medeni kanun|atatürk|inkılap|lozan|kurtuluş savaşı|halkla ilişkiler|resmî yazışma|resmi yazışma|noktalama|yazım kural|cümlede|anlatım bozukluğu/i;
let kapsamda = 0, disi = 0;
for (const b of bloklar) (KAPSAMDA.test(b) ? kapsamda++ : disi++);
const sonuc = { toplamBlok: bloklar.length, kapsamdaTahmini: kapsamda, kapsamDisiVeyaBelirsiz: disi, not: 'Kategori bilgisi olmayan banka; anahtar sözcüklerle yapılan kaba tahmindir, kesin sınıflama değildir.' };
fs.writeFileSync(path.join(root, 'docs', 'gys-kamusinav-kapsam-tahmini.json'), JSON.stringify(sonuc, null, 1));
console.log(sonuc);
