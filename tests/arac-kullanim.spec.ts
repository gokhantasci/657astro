import {test,expect} from '@playwright/test';
import registry from '../services/oneriler/arac-sayaclari.json' with {type:'json'};
import tools from '../src/data/araclar.json' with {type:'json'};
import * as X from 'xlsx';
const hariciYonlendirmeler = new Set(['on-parmak', 'on-parmak-dersler', 'on-parmak-hiz-testi', 'on-parmak-oyunlar', 'gys-sinav']);
const otomatik=new Set(["kesif-harcirahi", "iscilik-alacagi", "brut-net", "arabuluculuk-ucreti", "icra-masrafi", "infaz-yatar", "garameten-paylastirma", "aidat-gecikme", "enflasyon", "maas", "sozlesmeli-maas", "emekli-maas", "gecici-gorev", "surekli-gorev", "asgari-ucret", "yargilama", "hmk-yargilama", "dava-acma", "nispi-vekalet", "istinaf-temyiz-harci", "islah-harci", "tapu-harci", "kesinlesme", "hukuki-sure", "thh-bilirkisi", "ek-ders", "ek-ders-saat", "ilksan", "enflasyon-orani", "muhtar", "hizmet-68b", "lojman", "belediye-baskani", "akademik-ek-ders", "isci-4d", "ucretli-ogretmen", "hukuk-tam-kabul", "hukuk-kismen-kabul", "hukuk-red", "hukuk-husumet", "hukuk-acilmamis", "hukuk-feragat", "hukuk-sulh", "hukuk-davayi-kabul", "hukuk-nafaka-tam", "hukuk-nafaka-kismen", "hukuk-kira-tahliye", "hukuk-kira-tespit", "hukuk-maddi-tazminat", "hukuk-manevi-tazminat", "iflas-idare-ucreti", "hukuk-kasa", "hukuk-paylasim", "yillik-izin", "ikm-boy-kilo", "smm", "faiz", "asker-emekli", "almanya-posta", "kidem-ihbar", "kira-artis", "miras-payi", "ydo-hesaplama", "alim-gucu-hesaplama", "endeksleme-hesaplama", "adaylik-asalet-tarihi", "ags-puan", "akademik-tesvik", "alternatif-cozum-suclari", "arac-muayene-ucreti", "arac-otv", "asker-maasi", "askerlik-dogum-borclanmasi", "ayliksiz-izin-terfi", "bedelli-askerlik-ucreti", "deger-artis-kazanci-vergisi", "disiplin-cezasi-kesintisi", "dogum-izni", "dogum-yardimi", "dul-yetim-ayligi", "egitim-ogretim-odenegi", "emekli-maasi", "emeklilik-yasi", "engel-orani", "engelli-tasit-otv", "engelli-ve-yasli-ayligi", "er-harcligi", "evde-bakim-maasi", "faiz-ydo", "gss-gelir-testi-prim", "hastalik-izni", "is-kazasi-tazminat", "kira-geliri-vergisi", "kisa-calisma-odenegi", "kredi-karti-asgari-odeme", "kredi-karti-taksit-siniri", "kurban-bayrami-tatili", "kyk-borcu", "lgs-net", "maas-haczi", "malulluk-ayligi", "mazeret-izni", "memur-emeklilik-yasi", "memur-fazla-calisma", "memur-olum-yardimi", "memur-rapor-kesintisi", "motorlu-tasit-vergisi", "nafaka-artis", "nobet-ucreti", "ogretmen-hizmet-puani", "ozel-hizmet-tazminati", "pasaport-ehliyet-harci", "ramazan-bayrami-tatili", "rapor-parasi", "resmi-tatil-takvimi", "sakli-pay-tenkis", "sehit-yakini-gazi-ayligi", "sendika-aidati-ikramiye", "sendikal-ise-baslatmama-tazminati", "sinav-gorev-ucreti", "sozlesmeli-er-maasi", "trafik-cezasi", "vekalet-ayligi", "yabanci-dil-tazminati", "yarim-calisma-odenegi", "yas-hesaplama", "yasam-maliyeti", "ydus-puan", "yilbasi-tatili", "yillik-izin-ucreti", "yipranma-payi", "yks-puan", "yurtdisi-gundelik"]);
const otomatikYol=(path:string)=>registry.some(t=>path.startsWith(t.yol)&&otomatik.has(t.anahtar));
const ozet=(counts:Record<string,number>={})=>({baslangic:'2026-11-05T17:52:21Z',toplam:Object.values(counts).reduce((a,b)=>a+b,0),sayaclar:Object.fromEntries(registry.map(t=>[t.anahtar,{bugun:counts[t.anahtar]??0,buHafta:counts[t.anahtar]??0,buYil:counts[t.anahtar]??0,toplam:counts[t.anahtar]??0}]))});
async function mock(page:any, goruntulenme = { bugun:0, buHafta:0, buYil:0, toplam:0 }) {
 const counts:Record<string,number>={},bodies:any[]=[];
 await page.route((url:URL)=>url.pathname==='/_657-servis/api/hesaplama',async(r:any)=>{
  if(r.request().method()==='POST'){
   const body=r.request().postDataJSON();
   expect(Object.keys(body).sort()).toEqual(['istekId','tur']);
   expect(registry.some(t=>t.anahtar===body.tur)).toBe(true);
   bodies.push(body);
   counts[body.tur]=(counts[body.tur]??0)+1;
  }
  const data = ozet(counts);
  const kapsam = new URL(r.request().url()).searchParams.get('kapsam');
  const alan = kapsam === 'sozluk' ? 'sozlukGoruntulenme' : kapsam === 'adlicevre' ? 'adliCevreGoruntulenme' : kapsam === 'mulakat' ? 'mulakatGoruntulenme' : null;
  await r.fulfill({json:alan?{...data,[alan]:{...goruntulenme,baslangic:data.baslangic}}:data});
 });
 return {counts,bodies};
}
test('kayıt her yayımlanmış aracı kapsar ve eski anahtarları korur',()=>{expect(registry.map(r=>r.id).sort()).toEqual(tools.araclar.filter(t=>(t.tasindi&&t.path)||hariciYonlendirmeler.has(t.id)).map(t=>t.id).sort());expect(registry.find(r=>r.id==='memur-maas')?.anahtar).toBe('maas');expect(new Set(registry.map(r=>r.anahtar)).size).toBe(registry.length);});
test('paylaşılan bağlantıda otomatik maaş ve kesinleşme hesabı sayılır',async({page})=>{const {bodies}=await mock(page);for(const path of ['/memur-maas-hesaplama/?ay=7','/kesinlesme/?teblig=2026-10-01&sure=2&tur=hafta']){await page.goto(path);await expect(page.locator('[data-sayac-toplam]')).toHaveText(otomatikYol(path)?'1':'0');await page.waitForTimeout(700);}expect(bodies).toHaveLength(2);});
test('kira hesabında isteğe bağlı oran boşken hesaplama ve sayaç çalışır',async({page})=>{await mock(page);await page.goto('/kira-artis-hesaplama/');await expect(page.locator('#sozlesmeOrani')).not.toHaveAttribute('required');await page.locator('#ka-form button[type=submit]').click();await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');});
for(const t of registry.filter(t=>!hariciYonlendirmeler.has(t.id)))test(`${t.id}: tek kullanım sayacı, yalnız hesaplanan açılış sayılır`,async({page})=>{const {bodies}=await mock(page);await page.goto(t.yol);await expect(page.locator('[data-hesap-sayaci]')).toHaveCount(1);await expect(page.locator('[data-hesap-sayaci]')).toHaveAttribute('data-hesap-sayaci',t.anahtar);await expect(page.locator('[data-sayac-toplam]')).toHaveText(otomatik.has(t.anahtar)?'1':'0');await page.waitForTimeout(550);expect(bodies).toHaveLength(otomatik.has(t.anahtar)?1:0);if(otomatik.has(t.anahtar)){await expect(page.locator('[data-otomatik-hesap]')).toHaveCount(1);await page.reload();await expect(page.locator('[data-sayac-toplam]')).toHaveText('2');expect(bodies).toHaveLength(2);}});

const formCases=[
 ['/sozlesmeli-memur-maas-hesaplama/','#diger-maas-form'],['/emekli-memur-maas-hesaplama/','#diger-maas-form'],
 ['/gecici-gorev-yollugu-hesaplama/','#kamu-form'],['/tam-kabul-hesaplama/','#hukuk-form'],['/nispi-vekalet-ucreti-hesaplama/','#hukuk-yardimci'],
 ['/serbest-meslek-makbuzu-hesaplama/','#mali-form'],['/infaz-ve-koruma-memuru-boy-kilo-hesaplama/','#personel-hesap'],
 ['/asker-emekli-maasi-hesaplama/','#asker-emekli-form'],['/dava-acma-masraflari/','#dava-acilis'],['/asgari-ucret-istisna-oranlari/','#ai-form'],
 ['/tapu-harci-hesaplama-2/','#th-form'],['/tuketici-hakem-heyeti-bilirkisi-ucret-hesaplama/','#thh-form'],['/iflas-idare-ucreti-hesaplama/','#iflas-form'],
 ['/kidem-ihbar-tazminati-hesaplama/','#ki-form'],['/kira-artis-hesaplama/','#ka-form'],['/miras-payi-hesaplama/','#mp-form'],['/almanya-posta-kodu-konsolosluk/','#almanya-form']
];
for(const [path,selector]of formCases)test(`${path}: kullanıcı geçerli hesaplayınca artar; aynı sonuç tekrarı sayılmaz`,async({page})=>{
 const {bodies}=await mock(page);await page.goto(path);await expect(page.locator('[data-sayac-toplam]')).toHaveText(otomatikYol(path)?'1':'0');const form=page.locator(selector);
 const onceki=await form.evaluate(f=>JSON.stringify([...new FormData(f as HTMLFormElement)]));
 for(const input of await form.locator('input[required]').all())if(!(await input.inputValue())){const type=await input.getAttribute('type');await input.fill(type==='date'?'2020-01-01':await input.getAttribute('min')||'1');}
 const degisti=onceki!==await form.evaluate(f=>JSON.stringify([...new FormData(f as HTMLFormElement)]));
 const beklenen=otomatikYol(path)&&degisti?2:1;
 await form.locator('button[type=submit]').click();await expect(page.locator('[data-sayac-toplam]')).toHaveText(String(beklenen));
 await form.locator('button[type=submit]').click();await page.waitForTimeout(650);expect(bodies).toHaveLength(beklenen);
});

test('yeni hesaplayıcıda geçersiz giriş ve sıfırlama bekleyen işlemi saymaz',async({page})=>{
 const {bodies}=await mock(page);await page.goto('/infaz-ve-koruma-memuru-boy-kilo-hesaplama/');await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');
 await page.locator('#boy').fill('50');await page.waitForTimeout(650);expect(bodies).toHaveLength(1);
 await page.locator('#boy').fill('175');await page.locator('[data-ph-sifirla]').click();await page.waitForTimeout(650);expect(bodies).toHaveLength(1);
});

for(const path of ['/hukuk-sozlugu/','/adlicevre/','/avukatlik-asgari-ucret-tarifesi/','/cmk-avukatlik-asgari-ucret-tarifesi/'])test(`${path}: sorgu sayılır, sayfa açılışı sayılmaz`,async({page})=>{await mock(page);await page.goto(path);await expect(page.locator('[data-sayac-toplam]')).toHaveText('0');const input=page.locator(path.includes('hukuk-sozlugu')?'[data-sozluk-input]':path==='/adlicevre/'?'#adli-ara':'.tablo-arac input').first();await input.fill(path==='/adlicevre/'?'Sakarya':path.includes('hukuk-sozlugu')?'tebligat':'ceza');await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');});

test('UDF: hatalı belge ve temizleme sayılmaz; başarılı dosya okuma sayılır',async({page})=>{const {bodies}=await mock(page);await page.goto('/udf-goruntuleyici/');await page.locator('#u-dosya').setInputFiles({name:'bozuk.udf',mimeType:'application/octet-stream',buffer:Buffer.from('bu bir UDF değil')});await page.waitForTimeout(700);expect(bodies).toHaveLength(0);await page.locator('#u-dosya').setInputFiles({name:'test.txt',mimeType:'text/plain',buffer:Buffer.from('Kullanım sayacı denemesi')});await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');await page.locator('[data-u-temizle]').click();expect(bodies).toHaveLength(1);});
test('UDF düzenleyicide yazmak sayılmaz, başarılı çıktı hazırlama sayılır',async({page})=>{const {bodies}=await mock(page);await page.goto('/udf-editor/');await page.locator('#u-metin').fill('Özel belge metni');await page.waitForTimeout(600);expect(bodies).toHaveLength(0);await page.locator('[data-u-cikti="txt"]').click();await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');expect(bodies).toHaveLength(1);});
test('konsoloslukta arşiv yüklenir ve kullanıcı sorgusu sayılır',async({page})=>{await mock(page);await page.goto('/konsolosluk-sorgulama-2/');await expect(page.locator('[data-sayac-toplam]')).toHaveText('0');const country=page.locator('#kon-ulke');const value=await country.locator('option').evaluateAll(xs=>xs.map(x=>(x as HTMLOptionElement).value).find(Boolean)!);await country.selectOption(value);await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');});
test('mülakat cevabını açmak ve yargı haritasında il seçmek sayılır',async({page})=>{await mock(page);await page.goto('/cikmis-mulakat-sorulari/');await page.locator('[data-kart-cevir]').click();await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');await page.goto('/yargi-haritasi/');await page.locator('.yargi-il[data-plaka="54"]').click();await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');});
test('paylaşım hesabı ve başarılı şablon indirme sayılır',async({page})=>{const {bodies}=await mock(page);await page.goto('/yargilama-gideri-paylasim-hesabi/');await page.locator('[data-p-miktar]').first().fill('100');await page.locator('[data-p-kalem]').first().fill('100');await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');await page.goto('/durusmakacagi/');await page.locator('a[download]').click();await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');expect(bodies.map(b=>b.tur)).toEqual(['gider-paylasim','durusma-kacagi']);});
test('hukuk araç dizininde açılış sayılmaz; hesap seçimi sayılır',async({page})=>{const {bodies}=await mock(page);await page.goto('/hukuk-mahkemeleri/');await page.locator('main .page .terimler a').first().click();await expect.poll(()=>bodies.some(b=>b.tur==='hukuk-mahkemeleri')).toBe(true);});
test('kullanım ve görüntülenme şeritleri iki temada mobil/masaüstünde taşmaz',async({page})=>{await mock(page);await page.addInitScript(()=>{localStorage.setItem('657:cerez','ret');sessionStorage.setItem('657:sayac','1');});for(const theme of ['light','dark'] as const)for(const width of [320,1440])for(const path of ['/memur-maas-hesaplama/','/udf-editor/','/terficetveli/']){await page.emulateMedia({colorScheme:theme});await page.setViewportSize({width,height:950});await page.goto(path);await expect(page.locator('[data-hesap-sayaci]')).toBeVisible();await expect(page.locator('[data-sayac-toplam]')).toHaveText(otomatikYol(path)?'1':'0');expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);await page.screenshot({path:`D:/657astro/artifacts/arac-kullanim-${path.split('/')[1]}-${theme}-${width}.png`});}});
test('izole BYU: doğrulanmış rapor yalnız bir kez sayılır',async({page})=>{
 const {bodies}=await mock(page);await page.goto('/byu/');const f=page.frameLocator('[data-teftis-modul]');
 const data:any[][]=Array.from({length:12},()=>[]);data[2][3]='BASİT YARGILAMA USULÜ ZAMAN KONTROLÜ';data[4][5]='Kurgu birim';data[11][2]='2026/7';data[11][5]='01/09/2026';data[11][6]='01/10/2026';data[11][8]='11/10/2026';
 const wb=X.utils.book_new();X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(data),'StyleSheet');await f.locator('#udfInput').setInputFiles({name:'kurgu.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(X.write(wb,{type:'buffer',bookType:'xlsx'}))});await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');expect(bodies).toHaveLength(1);
});


const kullanimDuzeltmeleri = [
  { path: '/kamu-misafirhaneleri/', key: 'kamu-misafirhaneleri', alan: '[data-km-ara]', girdi: 'Sakarya' },
  { path: '/tekerlemeler/', key: 'tekerlemeler', alan: '[data-tk-harf="A"]' },
  { path: '/tarihte-bugun/', key: 'tarihte-bugun', alan: '[data-tb-bugun]' },
  { path: '/qr-kod-olusturma/', key: 'qr-kod-olusturma', alan: '#qr-url', girdi: 'https://example.org/qr' },
  { path: '/hesaplamalar/yuzde/', key: 'gunluk-hesaplamalar', alan: '[data-alan="a"]', girdi: '500' },
  { path: '/hesaplamalar/kdv/', key: 'gunluk-hesaplamalar', alan: '[data-alan="tutar"]', girdi: '500' },
  { path: '/hesaplamalar/tarih-farki/', key: 'gunluk-hesaplamalar', alan: '#gun-ilk-gun', girdi: '05.02.2026' },
  { path: '/hesaplamalar/vki/', key: 'gunluk-hesaplamalar', alan: '[data-alan="kilo"]', girdi: '65' },
  { path: '/emekli-memur-maas-hesaplama/5510/', key: 'emekli-maas', alan: '[data-emekli-5510-ornek]' },
  { path: '/hesaplamalar/kelime-sayaci/', key: 'gunluk-hesaplamalar', alan: '[data-alan="metin"]', girdi: 'Örnek metin' },
  { path: '/bilirkisi-kontrol-listesi/', key: 'bilirkisi-kontrol-listesi', alan: '[data-bk-kontrol] input' },
  { path: '/dilekce-sablonlari/', key: 'dilekce-sablonlari', alan: '#ds-ara', girdi: 'veraset' },
  { path: '/dava-zamanasimi-hesaplama/', key: 'dava-zamanasimi', alan: '[data-dz-ornek]' },
  { path: '/hizli-okuma/', key: 'hizli-okuma', alan: '[data-ho-test-baslat]' },
  { path: '/emekli-yollugu-tazminati-hesaplama/', key: 'emekli-yollugu', alan: '[data-f="gosterge"]', girdi: '13000' },
];

for (const {path, key, alan, girdi} of kullanimDuzeltmeleri) {
  test('kullanım ve görüntülenme sayaçları — ' + path, async ({page}) => {
    const {bodies} = await mock(page);
    const goruntulenmeler: string[] = [];
    await page.route('**/_657-servis/api/okunma', async route => {
      expect(route.request().method()).toBe('POST');
      goruntulenmeler.push(route.request().postDataJSON().path);
      await route.fulfill({json:{sayi:6, bugun:2, baslangic:'2026-11-05T17:52:21Z'}});
    });
    if (key === 'tarihte-bugun') {
      await page.route('https://tr.wikipedia.org/api/rest_v1/feed/onthisday/all/**', route =>
        route.fulfill({json: {selected: [{year: 1923, text: 'Örnek tarih kaydı'}]}}));
    }
    await page.goto(path);
    await expect(page.locator('[data-okunma-bugun]').first()).toHaveText('Bugün: 2');
    expect(goruntulenmeler.filter(p => p === path)).toHaveLength(1);
    await expect(page.locator('[data-sayac-toplam]')).toHaveText('0');
    if (key === 'qr-kod-olusturma') {
      await page.locator('#qr-url').fill('');
      await page.waitForTimeout(550);
      expect(bodies).toHaveLength(0);
    }
    if (key === 'tarihte-bugun') {
      await expect(page.getByText('Örnek tarih kaydı')).toBeVisible();
      expect(bodies).toHaveLength(0);
    }
    const kontrol = page.locator(alan).first();
    if (girdi) await kontrol.fill(girdi);
    else await kontrol.click();
    await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');
    expect(bodies.map(b => b.tur)).toEqual([key]);
  });
}

test('bulmaca kısa tahmini saymaz ve ilk geçerli tahmini sayar', async ({page}) => {
  const {bodies} = await mock(page);
  await page.goto('/bulmaca/');
  await page.locator('[data-bm-w-in]').fill('el');
  await page.locator('[data-bm-w-btn]').click();
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('0');
  await page.locator('[data-bm-w-in]').fill('haciz');
  await page.locator('[data-bm-w-btn]').click();
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');
  expect(bodies.map(b => b.tur)).toEqual(['bulmaca']);
});


test('sözlük sayacı terim görüntülenmelerini ve site içi aramayı aynı rakama katar', async ({page}) => {
  const {bodies} = await mock(page, {bugun:2, buHafta:8, buYil:30, toplam:43});
  await page.goto('/hukuk-sozlugu/');
  const sayac = page.getByRole('complementary', {name:'Sözlük kullanım sayacı'});
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('43');
  for (const [donem, sayi] of [['bugun','2'],['hafta','8'],['yil','30']]) {
    await expect(sayac.locator('[data-sayac-'+donem+']')).toHaveText(sayi);
  }
  expect(bodies).toHaveLength(0);
  await page.locator('[data-sozluk-input]').fill('tebligat');
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('44');
  expect(bodies.map(b=>b.tur)).toEqual(['hukuk-sozlugu']);
});


test('Adli Çevre sayacı alt sayfa görüntülenmelerini sorgularla toplar', async ({page}) => {
  const {bodies} = await mock(page, {bugun:2, buHafta:8, buYil:30, toplam:43});
  await page.goto('/adlicevre/');
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('43');
  expect(bodies).toHaveLength(0);
  await page.locator('#adli-ara').fill('Adana');
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('44');
  expect(bodies.map(b=>b.tur)).toEqual(['adli-cevre']);
});


test('Mülakat sayacı soru görüntülenmelerini kart kullanımlarıyla toplar', async ({page}) => {
  const {bodies} = await mock(page, {bugun:2, buHafta:8, buYil:30, toplam:43});
  await page.goto('/cikmis-mulakat-sorulari/');
  const sayac = page.getByRole('complementary', {name:'Mülakat kullanım sayacı'});
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('43');
  expect(bodies).toHaveLength(0);
  await page.locator('[data-kart-cevir]').click();
  await expect(sayac.locator('[data-sayac-toplam]')).toHaveText('44');
  expect(bodies.map(b=>b.tur)).toEqual(['mulakat']);
});

test('CMK ücret tarifesi: dönem açma ve on yıl bağlantısı sayacı artırır, taşma olmaz', async ({page}) => {
  const {bodies} = await mock(page);
  await page.goto('/cmk-avukatlik-asgari-ucret-tarifesi/');
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('0');
  await page.locator('details.cmk-donem:not([open]) summary').first().click();
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');
  await page.locator('.cmk-gecisler a[href="#cmk-2010"]').click();
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('2');
  expect(bodies.map(b=>b.tur)).toEqual(['cmk-tarife', 'cmk-tarife']);
  for (const width of [375, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
});

test('AAÜT: PDF indirme sayacı artırır ve sayfa taşması olmaz', async ({page}) => {
  const {bodies} = await mock(page);
  await page.goto('/avukatlik-asgari-ucret-tarifesi/');
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('0');
  await page.locator('a[download]').click();
  await expect(page.locator('[data-sayac-toplam]')).toHaveText('1');
  expect(bodies.map(b=>b.tur)).toEqual(['aaut-tarife']);
  for (const width of [375, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
});
