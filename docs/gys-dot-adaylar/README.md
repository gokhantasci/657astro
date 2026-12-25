# GYS Dot aday paketleri (18.12.2026)

> **Güncel kurallar: [GYS-KURALLAR.md](../GYS-KURALLAR.md).** Bu belge ayrıntı, örnek ve geçmiş için durur. Çelişkide GYS-KURALLAR.md geçerlidir.

Bu klasördeki dosyalar Dot denetim kayıtları için hazırlanmış **pasif adaylardır**. Soru bankasına, `src/data/gys-sorular-*.json` dosyalarına ya da yayına yazılmamıştır. Bankaya alma ve yayın, operatör onayından sonra ayrı iş olarak yapılır.

| Dot kaydı | Board | Dosya | Durum |
|---|---|---|---|
| fnd_716c47b6 · 492 s. Harçlar K. m.3, hakem kararları | K-984 | `sorutxt-resmi-492-3.json` | pasif aday, kabul testi geçti |
| fnd_4bd231de · TBK m.147, beş yıllık zamanaşımı | K-985 | `icra-tbk-073.json` | pasif aday, kabul testi geçti |
| fnd_4069e0b8 · YİM/ZK UETS kanun-yönetmelik ayrımı | K-986 | `src/data/gys-agac.json` (yalnız bu dalda) | izole test geçti |

## Kabul testi

`npx tsx scripts/gys-dot-adaylar/kabul.ts` bütün adayları okur. Yinelenen şık, doğru/yanlış kesişimi, gerekçe anahtarları ve dört gösterim kipinde 256 tohumla şık sayısı, tek doğru, çelişen yanlış ve doğruların hepsinin göründüğü denetlenir. Sonuç ve dosya özetleri (sha256) `kabul-makbuzu.json` içindedir. Soru anahtarı sabit bir harfe bağlanmaz; harf, motorun karıştırmasından gelir.

## Motor değişiklikleri

- `GysSoru.celisenYanlislar`: bir doğru şıkla aynı gösterime girmemesi gereken yanlışlar. Alan yoksa rastgele sayı tüketimi ve şık sırası eskisiyle birebir aynıdır (`tests/gys-celisen-yanlislar.spec.ts`).
- `GysAgacDugum.bolumMevzuati`: bir bölümden yalnız belirli dayanak koduna (`maddeler[].kanun`) bağlı soruları alır. Süzgeçsiz düğümlerde seçim değişmez (`tests/gys-uets-ayrimi.spec.ts`).

## UETS ayrımı (K-986)

İlanın "c) Elektronik Tebligat Yönetmeliği" kotası artık yalnız `uets-yon` dayanaklı sorulardan dolar (YİM ve ZK için 66 aday). Yalnız 7201 sayılı Kanuna dayanan elektronik tebligat soruları "a–b) Kanun ve Uygulama Yönetmeliği" kotasına sayılır: c23-gys1-65, c25-gys1-55, c25-gys1-56, esk-adl-00078, gece-c-elektronik-015, t7201-10.

Raporlanan, bu kartta değiştirilmeyenler:

- Diğer sekiz PGM unvanının (sube, bim, admm, admy, sefbim, korguv, mub, memurm) UETS düğümü aynı kalıpta, süzgeçsizdir.
- esk-adl-00078 ve gece-c-elektronik-015 içerikçe aynı kuralı soruyor (m.7/a dışındaki kişiye talebiyle elektronik adres verilmesi). Tek kanonik kimlik bırakılması önerilir.
- c23-gys1-65 Yönetmeliğin dayanağını (Kanundaki yetki) soruyor; kanun kotasında kalması doğrudur.
