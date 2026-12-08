import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'src', 'data');
const mufredatPath = path.join(dataDir, 'gys-mufredat.json');
const kapsamPath = path.join(dataDir, 'gys-kapsam.json');

const lessons = [
  {
    id: '5237', ad: '5237 sayılı Türk Ceza Kanunu', kisa: '5237 TCK',
    kaynak: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5237&MevzuatTur=1&MevzuatTertip=5',
    bolumler: [{ id: '5237:birinci-kitap', ad: 'Türk Ceza Kanunu · Birinci Kitap (m.1–75)' }],
  },
  {
    id: '1136', ad: '1136 sayılı Avukatlık Kanunu', kisa: '1136 Avukatlık',
    kaynak: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=1136&MevzuatTur=1&MevzuatTertip=5',
    bolumler: [{ id: '1136:adli-yardim', ad: 'On İkinci Kısım · Adli Yardım (m.176–181)' }],
  },
  {
    id: '2828', ad: '2828 sayılı Sosyal Hizmetler Kanunu', kisa: '2828 Sosyal Hizmetler',
    kaynak: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2828&MevzuatTur=1&MevzuatTertip=5',
    bolumler: [{ id: '2828:dorduncu-bolum', ad: 'Dördüncü Bölüm · Tespit, İnceleme ve Koruma (m.21–27)' }],
  },
  {
    id: '5510', ad: '5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu', kisa: '5510 SSGSS',
    kaynak: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5',
    bolumler: [{ id: '5510:idari-para-cezalari', ad: 'İdarî Para Cezaları ve Denetim (m.102–103)' }],
  },
  {
    id: '4721', ad: '4721 sayılı Türk Medenî Kanunu', kisa: '4721 TMK',
    kaynak: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4721&MevzuatTur=1&MevzuatTertip=5',
    bolumler: [
      { id: '4721:baslangic-kisiler', ad: 'Başlangıç Hükümleri ve Kişiler Hukuku (m.1–39)' },
      { id: '4721:mulkiyet-683-687', ad: 'Mülkiyet Hakkının İçeriği ve Kapsamı (m.683–687)' },
    ],
  },
  {
    id: '3717', ad: '3717 sayılı Yol Gideri ve Tazminat Kanunu', kisa: '3717 Yol Gideri',
    kaynak: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=3717&MevzuatTur=1&MevzuatTertip=5',
    bolumler: [{ id: '3717:yol-gideri-tazminat', ad: 'Yol Gideri ve Tazminat Hükümleri' }],
  },
];

const mufredat = JSON.parse(fs.readFileSync(mufredatPath, 'utf8'));
for (const lesson of lessons) {
  const index = mufredat.kanunlar.findIndex((item) => item.id === lesson.id);
  if (index >= 0) mufredat.kanunlar[index] = lesson;
  else mufredat.kanunlar.push(lesson);
}
const mali = mufredat.kanunlar.find((item) => item.id === '5018');
if (mali && !mali.bolumler.some((item) => item.id === '5018:ic-kontrol-on-mali')) {
  mali.bolumler.push({
    id: '5018:ic-kontrol-on-mali',
    ad: 'Kamu İç Kontrol ve Kamu Ön Malî Kontrol Yönetmelikleri',
  });
}
mufredat.guncelleme = new Date().toISOString().slice(0, 10);
fs.writeFileSync(mufredatPath, `${JSON.stringify(mufredat, null, 2)}\n`, 'utf8');

const kapsam = JSON.parse(fs.readFileSync(kapsamPath, 'utf8'));
Object.assign(kapsam.bolum, {
  '5237:birinci-kitap': [{ madde: '1-75' }],
  '1136:adli-yardim': [{ madde: '176-181' }],
  '2828:dorduncu-bolum': [{ madde: '21-27' }],
  '5510:idari-para-cezalari': [{ madde: '102-103' }],
  '4721:baslangic-kisiler': [{ madde: '1-39' }],
  '4721:mulkiyet-683-687': [{ madde: '683-687' }],
  '3717:yol-gideri-tazminat': [{ madde: '1-5' }],
  '5018:ic-kontrol-on-mali': [
    { kanun: 'kamu-ic-kontrol' },
    { kanun: 'kamu-on-mali' },
  ],
});
fs.writeFileSync(kapsamPath, `${JSON.stringify(kapsam, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({ eklenenDers: lessons.length, eklenenBolum: lessons.flatMap((x) => x.bolumler).length }, null, 2));
