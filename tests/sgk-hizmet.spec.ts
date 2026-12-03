import { test, expect } from '@playwright/test';
import { analizEt, csvUret, gunMetni, hizmetBelgesiOku, hizmetBelgesiPdfParcalarindan, type PdfParca } from '../src/lib/sgk-hizmet';

// Gerçek kişi verisi kullanılmaz: aşağıdaki döküm tamamen uydurmadır.
type Satir = { kol: string; donem: string; gun: number; isyeri: string; unvan: string; meslek: string };
const SATIRLAR: Satir[] = [
  { kol: '4a', donem: '2020/1', gun: 30, isyeri: '100', unvan: 'ALFA LTD', meslek: '2619.01' },
  { kol: '4a', donem: '2020/2', gun: 30, isyeri: '100', unvan: 'ALFA LTD', meslek: '2619.01' },
  { kol: '4a', donem: '2020/3', gun: 20, isyeri: '100', unvan: 'ALFA LTD', meslek: '2619.01' },
  { kol: '4a', donem: '2020/3', gun: 20, isyeri: '200', unvan: 'BETA AŞ', meslek: '2619.01' },
  { kol: '4c', donem: '2020/6', gun: 30, isyeri: '', unvan: '', meslek: '2619.01' },
];

function cerceve(sinif: string, deger: string, grup: number) {
  return `<frame><reportElement origin="${grup}" printId="${grup}"/><textElement value="jrcel ${sinif}_a_b"/><textContent><![CDATA[${deger}]]></textContent></frame>`;
}
function xml(satirlar = SATIRLAR) {
  const parcalar = satirlar.map((s, i) => {
    const g = i + 1;
    return [
      cerceve('cel_sgkSigortalilikKolu', s.kol, g),
      cerceve('cel_ekranSicilNo', '1111111', g),
      cerceve('cel_adi', 'DENEME KİŞİ', g),
      cerceve('cel_isYeriNo', s.isyeri, g),
      cerceve('cel_isYeriUnvani', s.unvan, g),
      cerceve('cel_meslekKodu', s.meslek, g),
      cerceve('cel_7', s.donem, g),
      cerceve('cel_gun', String(s.gun), g),
      cerceve('cel_kazanc', '1000,50', g),
    ].join('');
  });
  return `<?xml version="1.0"?><jasperPrint>${parcalar.join('')}</jasperPrint>`;
}

test('XML satırları, işyeri unvanları ve kişi bilgisi okunur', () => {
  const b = hizmetBelgesiOku(xml());
  expect(b.satirlar).toHaveLength(5);
  expect(b.kisi).toMatchObject({ sicil: '1111111', ad: 'DENEME KİŞİ', kol: '4a' });
  expect(b.isyeriAdlari).toEqual({ '100': 'ALFA LTD', '200': 'BETA AŞ' });
  expect(b.satirlar[3]).toMatchObject({ donem: '2020/3', gun: 20, isyeriNo: '200', kazanc: 1000.5 });
});

test('gün toplamı, kesinti, 30 günü aşan ay ve emeklilik göstergesi elle türetilen değerlerle uyuşur', () => {
  const a = analizEt(hizmetBelgesiOku(xml()));
  expect(a.toplamGun).toBe(130);
  expect(a.ilk).toBe('2020/1');
  expect(a.son).toBe('2020/6');
  expect(a.asanAylar).toEqual([{ donem: '2020/3', gun: 40, fazla: 10, kayit: 2 }]);
  expect(a.kesintiler).toEqual([{ once: '2020/3', sonra: '2020/6', ay: 2 }]);
  expect(a.enUzunSeri).toEqual({ ay: 3, baslangic: '2020/1', bitis: '2020/3' });
  expect(a.hedef).toMatchObject({ gun4a: 100, gun4c: 30, toplam: 130, eksik: 7070 });
  expect(a.yillar).toEqual([{ yil: '2020', gun: 130 }]);
  expect(a.eksikYil).toBe(1);
  expect(a.isyerleri.find(i => i.no === '100')?.gun).toBe(80);
  expect(a.isyerleri.find(i => !i.no)?.etiket).toBe('İşyeri no yok');
});

test('360 gün modu her ayı en çok 30 gün sayar ve fazlayı satırlara oransal dağıtır', () => {
  const a = analizEt(hizmetBelgesiOku(xml()), true);
  expect(a.toplamGun).toBe(120);
  expect(a.hedef).toMatchObject({ gun4a: 90, gun4c: 30, toplam: 120 });
  expect(a.isyerleri.find(i => i.no === '200')?.gun).toBe(15);
});

test('gün metni 360 günlük sistemle yazılır; CSV başlık ve satırları üretir', () => {
  expect(gunMetni(0)).toBe('0 gün');
  expect(gunMetni(400)).toBe('1 yıl 1 ay 10 gün');
  const csv = csvUret(hizmetBelgesiOku(xml()), k => (k === '2619.01' ? 'Zabıt Katibi' : ''));
  const satirlar = csv.split('\r\n');
  expect(satirlar).toHaveLength(6);
  expect(satirlar[1]).toContain('"ALFA LTD"');
  expect(satirlar[1]).toContain('"Zabıt Katibi"');
});

test('toplam satırı ve sıfır günlü kayıt dışarıda kalır', () => {
  const b = hizmetBelgesiOku(xml([{ kol: 'Toplam', donem: '', gun: 30, isyeri: '', unvan: '', meslek: '' }, { kol: '4a', donem: '2021/1', gun: 0, isyeri: '1', unvan: 'X', meslek: '' }]));
  expect(b.satirlar).toHaveLength(0);
});

test('sayfa: XML yüklenir, analiz görünür, 360 gün modu ve sekmeler çalışır, veri kaydedilmez', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  await page.locator('[data-sgk-dosya]').setInputFiles({ name: 'deneme.xml', mimeType: 'text/xml', buffer: Buffer.from(xml(), 'utf8') });
  const kart = page.locator('[data-kart]').first();
  await expect(kart.locator('.sgk-olgular dd').first()).toHaveText('130');
  await expect(kart).toContainText('DENEME KİŞİ');
  await expect(kart.getByRole('tabpanel', { name: 'Analiz' })).toContainText('1 ayda toplam 30 günden fazla gün var');
  await kart.getByRole('tab', { name: 'İşyeri' }).click();
  await expect(kart.getByRole('tabpanel', { name: 'İşyeri' })).toContainText('ALFA LTD');
  await kart.getByRole('tab', { name: /Detay/ }).click();
  await expect(kart.locator('.sgk-asan')).toHaveCount(2);
  await kart.locator('[data-sgk-otuz]').check();
  await expect(page.locator('[data-kart] .sgk-olgular dd').first()).toHaveText('120');
  const depo = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(depo).not.toContain('DENEME');
  const indirme = page.waitForEvent('download');
  await page.locator('[data-sgk-csv]').first().click();
  expect((await indirme).suggestedFilename()).toBe('deneme_analiz.csv');
  await page.locator('[data-sgk-temizle]').click();
  await expect(page.locator('[data-kart]')).toHaveCount(0);
});

test('sayfa: geçersiz XML ve yanlış uzantı anlaşılır hata verir', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  await page.locator('[data-sgk-dosya]').setInputFiles({ name: 'bos.xml', mimeType: 'text/xml', buffer: Buffer.from('<a/>') });
  await expect(page.locator('[data-sgk-hata]')).toContainText('analiz edilebilecek hizmet satırı bulunamadı');
  await expect(page.locator('[data-kart]')).toHaveCount(0);
});

test('sayfa: meslek kodu sözlüğü aranır', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  await page.locator('[data-sgk-meslek-ara]').fill('2619');
  await expect(page.locator('[data-sgk-meslek-liste] tr').first()).toContainText('2619');
  await expect(page.locator('[data-sgk-meslek-bilgi]')).toContainText('sonuç');
});

// ---- e-Devlet barkodlu PDF ----
// Yine tamamen uydurma satırlar; sütun düzeni e-Devlet "Tüm SGK Hizmet Dökümü" çıktısını izler.
const PDF_SATIRLARI = [
  '4a 506/ APHB 5401200000001 DENEME KISI 1030308 5401 2006/12 Asil 1 22.12.2006 10 177.00 31.12.2006',
  'TOPLAM 2006 10 177.00',
  '4c 5510 S.K. 86361043 DENEME KISI 171002 171002 2011/04 Ek 13 D 3 K 03.05.2011 12 471.13/ 0',
  '4c 5510 S.K. 86361043 DENEME KISI 171002 171002 2011/05 Asil 13 D 3 K 30 1,177.84/ 0',
  '4c 5510 S.K. 86361043 DENEME KISI 171002 171002 2011/06 Ek 13 D 3 K 0 23.41/ 0',
  '4c 5510 S.K. 86361043 DENEME KISI 171110 171110 2011/06 Asil 13 D 3 K 30 1,177.84/ 0',
  '4c 5510 S.K. 86361043 DENEME KISI 2619.01 171110 171110 2011/07 Asil 13 D 3 K 30 1,228.00/ 0',
  'Not: 4- (4/a) sigortalılığına tabi çalışmalarınız ay içinde 30 günü geçmesi halinde ay 30 gün olarak dikkate alınır.',
];
const PDF_UNVAN_SAYFASI: PdfParca[] = [
  { x: 40, y: 700, s: 'Is Yeri Unvani' },
  { x: 400, y: 700, s: 'Is Yeri Adresi' },
  { x: 40, y: 680, s: '1030308' }, { x: 80, y: 680, s: '5401' }, { x: 120, y: 680, s: '4711' }, { x: 160, y: 680, s: 'Özel' },
  { x: 200, y: 680, s: 'ESMER ALIS VERIS LTD' }, { x: 400, y: 680, s: 'SEMERCILER MAH N.19' },
  { x: 40, y: 660, s: '171002' }, { x: 80, y: 660, s: '171002' }, { x: 120, y: 660, s: '0' }, { x: 160, y: 660, s: 'Kamu' },
  { x: 200, y: 660, s: 'GEBZE ADLIYE SARAYI_GEBZE/KOCAELI' },
];

test('PDF: satırlar, giriş/çıkış tarihi, meslek kodu ve işyeri unvanları (adres ayrılarak) okunur', () => {
  const sayfa1: PdfParca[] = PDF_SATIRLARI.map((s, i) => ({ x: 20, y: 800 - i * 15, s }));
  const b = hizmetBelgesiPdfParcalarindan([sayfa1, PDF_UNVAN_SAYFASI]);
  expect(b.satirlar).toHaveLength(5);
  expect(b.satirlar.reduce((t, r) => t + r.gun, 0)).toBe(112);
  expect(b.satirlar[0]).toMatchObject({ kol: '4a', statu: '506/ APHB', sicil: '5401200000001', ad: 'DENEME KISI', isyeriNo: '1030308', sube: '5401', donem: '2006/12', giris: '22.12.2006', cikis: '31.12.2006', gun: 10, kazanc: 177 });
  expect(b.satirlar[1]).toMatchObject({ kol: '4c', statu: '5510 S.K.', donem: '2011/04', giris: '03.05.2011', gun: 12, kazanc: 471.13 });
  expect(b.satirlar[2].kazanc).toBe(1177.84);
  expect(b.satirlar[4].meslek).toBe('2619.01');
  expect(b.isyeriAdlari).toEqual({ '1030308': 'ESMER ALIS VERIS LTD', '171002': 'GEBZE ADLIYE SARAYI_GEBZE/KOCAELI' });
  expect(b.isyeriBilgileri['1030308']).toEqual({ ad: 'ESMER ALIS VERIS LTD', adres: 'SEMERCILER MAH N.19', isKolu: '4711', mahiyet: 'Özel' });
  expect(b.isyeriBilgileri['171002']).toEqual({ ad: 'GEBZE ADLIYE SARAYI_GEBZE/KOCAELI', adres: '', isKolu: '0', mahiyet: 'Kamu' });
  const a = analizEt(b);
  expect(a.toplamGun).toBe(112);
  // 1030308 (özel) 10 gün; 171002 (kamu) 12+30 = 42 gün; 171110 (listede yok) 60 gün
  expect(a.mahiyetler).toEqual([{ mahiyet: 'Kamu', gun: 42, isyeri: 1 }, { mahiyet: 'Özel', gun: 10, isyeri: 1 }]);
  expect(a.isKollari).toEqual([{ kod: '0', gun: 42, isyeri: 1 }, { kod: '4711', gun: 10, isyeri: 1 }]);
  expect(a.iller).toEqual([{ il: 'KOCAELI', gun: 42, isyeri: 1 }]);
  expect(a.hedef).toMatchObject({ gun4a: 10, gun4c: 102, toplam: 112 });
  expect(a.kesintiler).toEqual([{ once: '2006/12', sonra: '2011/04', ay: 51 }]);
});

test('PDF: aynı satırın parçaları ayrı metin öğeleri olarak gelse de birleştirilir', () => {
  const satir = '4c 5510 S.K. 86361043 DENEME KISI 171002 171002 2011/05 Asil 13 D 3 K 30 1,177.84/ 0'.split(' ');
  const parcalar = satir.map((s, i) => ({ x: 10 + i * 40, y: 500 + (i % 2) * 0.4, s }));
  const b = hizmetBelgesiPdfParcalarindan([parcalar]);
  expect(b.satirlar).toHaveLength(1);
  expect(b.satirlar[0]).toMatchObject({ donem: '2011/05', gun: 30 });
});

function pdfUret(sayfalar: { x: number; y: number; s: string }[][], donuk: number[] = []) {
  const nesneler: string[] = [];
  const n = sayfalar.length;
  nesneler[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  nesneler[2] = `<< /Type /Pages /Kids [${sayfalar.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${n} >>`;
  nesneler[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  sayfalar.forEach((parcalar, i) => {
    const don = donuk.includes(i);
    // 90° döndürülmüş sayfada görünüm koordinatı (x, y) kullanıcı uzayında (842 - y, x) olur
    const icerik = parcalar.map(p => `BT /F1 8 Tf ${don ? 842 - p.y : p.x} ${don ? p.x : p.y} Td (${p.s.replace(/([\\()])/g, '\\$1')}) Tj ET`).join('\n');
    nesneler[4 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 842]${don ? ' /Rotate 90' : ''} /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`;
    nesneler[5 + i * 2] = `<< /Length ${Buffer.byteLength(icerik, 'latin1')} >>\nstream\n${icerik}\nendstream`;
  });
  let cikti = '%PDF-1.4\n';
  const konumlar: number[] = [];
  for (let i = 1; i < nesneler.length; i++) {
    konumlar[i] = Buffer.byteLength(cikti, 'latin1');
    cikti += `${i} 0 obj\n${nesneler[i]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(cikti, 'latin1');
  cikti += `xref\n0 ${nesneler.length}\n0000000000 65535 f \n` + konumlar.slice(1).map(k => `${String(k).padStart(10, '0')} 00000 n \n`).join('');
  cikti += `trailer\n<< /Size ${nesneler.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(cikti, 'latin1');
}

test('sayfa: e-Devlet barkodlu PDF yüklenir, işyeri unvanı ve gün toplamları görünür', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  const sayfa1 = PDF_SATIRLARI.slice(0, 7).map((s, i) => ({ x: 20, y: 800 - i * 15, s }));
  await page.locator('[data-sgk-dosya]').setInputFiles({ name: 'hizmet-dokumu.pdf', mimeType: 'application/pdf', buffer: pdfUret([sayfa1, PDF_UNVAN_SAYFASI]) });
  const kart = page.locator('[data-kart]').first();
  await expect(kart.locator('.sgk-olgular dd').first()).toHaveText('112', { timeout: 20000 });
  await expect(kart).toContainText('DENEME KISI');
  await expect(kart.getByRole('tabpanel', { name: 'Analiz' })).toContainText('Kamu ve özel işyeri dağılımı');
  await expect(kart.getByRole('tabpanel', { name: 'Analiz' })).toContainText('İle göre kamu hizmeti');
  await expect(kart.locator('.sgk-olgular')).toContainText('Kamu hizmet');
  await kart.getByRole('tab', { name: 'İşyeri' }).click();
  const isyeri = kart.getByRole('tabpanel', { name: 'İşyeri' });
  await expect(isyeri).toContainText('ESMER ALIS VERIS LTD');
  await expect(isyeri).toContainText('SEMERCILER MAH N.19');
  await expect(isyeri).toContainText('Özel');
  await expect(isyeri).toContainText('GEBZE ADLIYE SARAYI_GEBZE/KOCAELI');
  await kart.getByRole('tab', { name: /Detay/ }).click();
  await expect(kart.getByRole('tabpanel', { name: /Detay/ }).locator('tbody tr')).toHaveCount(5);
});

test('sayfa: 90° döndürülmüş İşyeri Ünvan Listesi sayfası da işyeri numarasıyla eşleşir', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  const sayfa1 = PDF_SATIRLARI.slice(0, 7).map((s, i) => ({ x: 20, y: 800 - i * 15, s }));
  await page.locator('[data-sgk-dosya]').setInputFiles({ name: 'donuk.pdf', mimeType: 'application/pdf', buffer: pdfUret([sayfa1, PDF_UNVAN_SAYFASI], [1]) });
  const kart = page.locator('[data-kart]').first();
  await expect(kart.locator('.sgk-olgular dd').first()).toHaveText('112', { timeout: 20000 });
  await kart.getByRole('tab', { name: 'İşyeri' }).click();
  await expect(kart.getByRole('tabpanel', { name: 'İşyeri' })).toContainText('GEBZE ADLIYE SARAYI_GEBZE/KOCAELI');
});

test('PDF: üç satırlık tablo başlığının alt satırı işyeri satırına karışmaz', () => {
  const sayfa: PdfParca[] = [
    { x: 400, y: 700, s: 'Adresi' }, { x: 40, y: 700, s: 'İş Yeri/' }, { x: 40, y: 692, s: 'Kurum/' }, { x: 40, y: 684, s: 'Sandık No' },
    { x: 40, y: 664, s: '1030308' }, { x: 80, y: 664, s: '5401' }, { x: 120, y: 664, s: '4711' }, { x: 160, y: 664, s: 'Özel' }, { x: 200, y: 664, s: 'ESMER LTD' },
  ];
  const b = hizmetBelgesiPdfParcalarindan([sayfa]);
  expect(b.isyeriBilgileri['1030308']).toMatchObject({ isKolu: '4711', mahiyet: 'Özel', ad: 'ESMER LTD' });
});

test('sayfa: metin içermeyen PDF anlaşılır hata verir', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  await page.locator('[data-sgk-dosya]').setInputFiles({ name: 'bos.pdf', mimeType: 'application/pdf', buffer: pdfUret([[{ x: 10, y: 10, s: 'Alakasiz belge' }]]) });
  await expect(page.locator('[data-sgk-hata]')).toContainText('analiz edilebilecek hizmet satırı bulunamadı', { timeout: 20000 });
});

test('PDF: iki satıra bölünen uzun unvanlar ve ortalanmış sayılar doğru işyerine bağlanır, başlık kelime kelime gelse de adres ayrılır', () => {
  const sayfa: PdfParca[] = [
    { x: 40, y: 700, s: 'Is Yeri' }, { x: 400, y: 700, s: 'İş' }, { x: 412, y: 700, s: 'Yeri' }, { x: 430, y: 700, s: 'Adresi' },
    // satır 1: sayılar iki satırlık unvanın ortasında (y 676), unvan 681 ve 671
    { x: 40, y: 676, s: '1030308' }, { x: 80, y: 676, s: '5401' }, { x: 120, y: 676, s: '4711' }, { x: 160, y: 676, s: 'Özel' },
    { x: 200, y: 681, s: 'ESMER ALIS VERIS MERKEZI LIMITED' }, { x: 200, y: 671, s: 'SIRKETI' }, { x: 400, y: 676, s: 'SEMERCILER MAH' },
    // satır 2
    { x: 40, y: 640, s: '171110' }, { x: 80, y: 640, s: '171110' }, { x: 120, y: 640, s: '0' }, { x: 160, y: 640, s: 'Kamu' },
    { x: 200, y: 645, s: 'SAKARYA BOLGE ADLIYESI CUMHURIYET' }, { x: 200, y: 635, s: 'BASSAVCILIGI_SERDIVAN/SAKARYA' },
    { x: 40, y: 560, s: 'Not:' }, { x: 40, y: 548, s: '1- Bu belge 04.12.2026 itibariyle duzenlenmistir.' },
  ];
  const b = hizmetBelgesiPdfParcalarindan([sayfa]);
  expect(b.isyeriBilgileri['1030308']).toEqual({ ad: 'ESMER ALIS VERIS MERKEZI LIMITED SIRKETI', adres: 'SEMERCILER MAH', isKolu: '4711', mahiyet: 'Özel' });
  expect(b.isyeriBilgileri['171110']).toEqual({ ad: 'SAKARYA BOLGE ADLIYESI CUMHURIYET BASSAVCILIGI_SERDIVAN/SAKARYA', adres: '', isKolu: '0', mahiyet: 'Kamu' });
  expect(Object.keys(b.isyeriBilgileri)).toHaveLength(2);
});

test('sayfa: tablo başlıkları ve hücreleri aynı sütun hizasını taşır', async ({ page }) => {
  await page.goto('/sgk-hizmet-dokumu-analizi/');
  await page.locator('[data-sgk-dosya]').setInputFiles({ name: 'deneme.xml', mimeType: 'text/xml', buffer: Buffer.from(xml(), 'utf8') });
  const kart = page.locator('[data-kart]').first();
  await kart.getByRole('tab', { name: /Detay/ }).click();
  const hizalar = await kart.locator('.sgk-detay').evaluate(t => {
    const al = (tr: Element) => [...tr.children].map(c => getComputedStyle(c).textAlign);
    return { baslik: al(t.querySelector('thead tr')!), govde: al(t.querySelector('tbody tr')!) };
  });
  expect(hizalar.baslik).toEqual(hizalar.govde);
  expect(hizalar.baslik[9]).toBe('right');
  expect(hizalar.baslik[0]).toBe('left');
});
