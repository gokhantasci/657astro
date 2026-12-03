import {test,expect} from '@playwright/test';
import * as X from 'xlsx';
import {unzipSync,strFromU8} from 'fflate';
import mods from '../src/data/teftis-modulleri.json' with {type:'json'};
import {teftisSayfalama} from '../scripts/teftis-sayfalama.mjs';
const workbook=(rows:unknown[][],sheet='StyleSheet')=>{const wb=X.utils.book_new();X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(rows),sheet);return {name:'kurgu.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(X.write(wb,{type:'buffer',bookType:'xlsx'}))};};
test('ortak sayfa boyu: bildirim, nesne ve sonradan atama aynı ayarı kullanır',()=>{
 const source='const pageSize = 20; const PAGE_SIZE = 5; const MODAL_PAGE_SIZE = 10; const data={pageSize:20}; data.pageSize = 15;';
 const result=teftisSayfalama(source,50);expect(result.match(/50/g)).toHaveLength(5);expect(teftisSayfalama(source,25).match(/25/g)).toHaveLength(5);
});
for(const m of mods)test(`${m.slug}: motor açılır, ağ ve üst sayfa erişimi kapalıdır`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const r=await page.goto('/'+m.slug+'/');expect(r?.status()).toBe(200);
 const frame=page.frameLocator('[data-teftis-modul]');await expect(frame.locator('body')).not.toBeEmpty();
 expect(await frame.locator('body').evaluate(()=>Boolean((window as any).XLSX))).toBe(true);
 expect(await frame.locator('body').evaluate(()=>{try{return parent.document.title;}catch{return 'izole';}})).toBe('izole');
 expect(await frame.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')).toContain("connect-src 'none'");
 expect(errors).toEqual([]);
 for(const width of [320,768]){await page.setViewportSize({width,height:850});expect(await frame.locator('body').evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
test('aktarılmış ekranlarda dosya hücresinden HTML/betik çalıştırılamaz ve tarihler ortak biçimdedir',async({page})=>{
 await page.goto('/karar/');const f=page.frameLocator('[data-teftis-modul]');
 const state=await f.locator('body').evaluate(async()=>{
  const div=document.createElement('div');div.innerHTML='<img src=x onerror="window.__teftisInjected=true"><svg onload="window.__teftisInjected=true"></svg><script>window.__teftisInjected=true</script><p>2026-11-03</p>';document.body.append(div);
  await new Promise(r=>setTimeout(r,180));return {code:(window as any).__teftisInjected,unsafe:div.querySelectorAll('script,img,svg,[onerror],[onload]').length,date:div.textContent};
 });expect(state.code).toBeUndefined();expect(state.unsafe).toBe(0);expect(state.date).toBe('03.11.2026');
});
test('BYU: farklı süreler hesaplanır, sıralanır ve Word şablonuna yazılır',async({page})=>{
 await page.goto('/byu/');const f=page.frameLocator('[data-teftis-modul]');
 const data:unknown[][]=Array.from({length:11},()=>[]);data[2][3]='BASİT YARGILAMA USULÜ ZAMAN KONTROLÜ';data[4][5]='Kurgu birim';
 for(const [id,end]of [[1,'11/10/2026'],[2,'31/10/2026']] as const){const row:unknown[]=[];row[2]='2026/'+id;row[5]='01/09/2026';row[6]='01/10/2026';row[8]=end;row[10]='Kurgu açıklama';row[11]='Kurgu hâkim';data.push(row);}
 await f.locator('#udfInput').setInputFiles(workbook(data));
 await expect(f.locator('#combinedTableWrap')).toContainText('2026/2');
 const text=await f.locator('#combinedTableWrap').innerText();expect(text.indexOf('2026/2')).toBeLessThan(text.indexOf('2026/1'));expect(text).toContain('30');
 const wait=page.waitForEvent('download');await f.locator('#exportDocxBtn').click();const download=await wait;expect(download.suggestedFilename()).toContain('BASİT');
 const stream=await download.createReadStream(),chunks:Buffer[]=[];for await(const chunk of stream!)chunks.push(chunk);
 const xml=strFromU8(unzipSync(Buffer.concat(chunks))['word/document.xml']);expect(xml).toContain('2026/2');expect(xml).toContain('Kurgu açıklama');expect(xml).not.toContain('${ESAS_NO}');
});
test('BYU faaliyet: yinelenen dosyalar tek dosya, ayrı suç kayıtları olarak sayılır',async({page})=>{
 await page.goto('/byu-uygulanan-dosyalar/');const f=page.frameLocator('[data-teftis-modul]');const data:unknown[][]=Array.from({length:9},()=>[]);data[2][8]='Karar Tarihine Göre Karara Çıkan BYU Dosyaları';
 for(const id of [1,1,2]){const r:unknown[]=[];r[2]='2026/'+id;r[3]='10/10/2026';r[10]='Kurgu suç';r[11]='Kurgu karar';data.push(r);}
 await f.locator('#byuInput').setInputFiles(workbook(data));await expect(f.locator('#byuCards')).toContainText('2');await expect(f.locator('#byuCards')).toContainText('3');await expect(f.locator('#byuKLTable')).toContainText('Kurgu suç');
});
test('BYU süre listesi ortak ayarla 50 kayıt gösterir; kalanlar sonraki sayfada',async({page})=>{
 await page.goto('/byu/');const f=page.frameLocator('[data-teftis-modul]'),data:unknown[][]=Array.from({length:11},()=>[]);data[2][3]='BASİT YARGILAMA USULÜ ZAMAN KONTROLÜ';
 for(let i=1;i<=55;i++){const r:unknown[]=[];r[2]='2026/'+i;r[5]='01/09/2026';r[6]='01/10/2026';r[8]='11/10/2026';r[10]='Kurgu';r[11]='Kurgu hâkim';data.push(r);}
 await f.locator('#udfInput').setInputFiles(workbook(data));await expect(f.locator('#combinedTableWrap tbody tr')).toHaveCount(50);
});
test('karar defteri: dosya ve hâkim sayıları gerçek Excel girdisinden gelir',async({page})=>{
 await page.goto('/karar/');const f=page.frameLocator('[data-teftis-modul]');const data:unknown[][]=[['','Esas No','Karar No','','Karar Tarihi']];
 for(let i=1;i<=3;i++){const r:unknown[]=[];r[1]='2026/'+i;r[2]='2026/'+i;r[4]='01/10/2026';r[8]=i===3?'Kurgu B':'Kurgu A';r[9]='Kurgu B';r[11]='Kurgu Savcı';data.push(r);}
 await f.locator('#excelInput').setInputFiles(workbook(data));await f.locator('#run').click();await expect(f.locator('#kpiTotal')).toHaveText('3');await expect(f.locator('#kpiHakim')).toHaveText('2');
});
test('karar defteri: ayarlar kutuları iki sütunda aynı taban çizgisinde hizalanır',async({page})=>{
 const pairs:[string,string][]=[['col_i','col_j'],['col_k','col_l'],['col_o','col_p'],['col_t','col_m'],['col_q','col_z']];
 for(const tema of ['light','dark'] as const){
  await page.addInitScript(t=>{try{localStorage.setItem('657:tema',t);}catch{}},tema);
  await page.goto('/karar/');
  for(const vp of [{width:1440,height:900},{width:375,height:850}]){
   await page.setViewportSize(vp);
   await expect(page.locator('[data-teftis-modul]')).toBeVisible();
   const f=page.frameLocator('[data-teftis-modul]');
   await expect(f.locator('.karar-ayarlar-izgara')).toBeVisible();
   const boxes=await f.locator('.karar-ayarlar-izgara').evaluate((grid,pairList)=>{
    return {
     overflow:document.documentElement.scrollWidth>innerWidth,
     rows:pairList.map(([a,b])=>{
      const elA=grid.querySelector(`#${a}`)?.getBoundingClientRect();
      const elB=grid.querySelector(`#${b}`)?.getBoundingClientRect();
      return {a,b,topDiff:elA&&elB?Math.abs(elA.top-elB.top):999,hDiff:elA&&elB?Math.abs(elA.height-elB.height):999,wDiff:elA&&elB?Math.abs(elA.width-elB.width):999};
     })
    };
   },pairs);
   expect(boxes.overflow).toBe(false);
   for(const row of boxes.rows){expect(row.topDiff).toBeLessThanOrEqual(1);expect(row.hDiff).toBeLessThanOrEqual(1);expect(row.wDiff).toBeLessThanOrEqual(2);}
   expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  }
  const fTema=page.frameLocator('[data-teftis-modul]');
  await expect(fTema.locator('#saveBtn')).toBeVisible();
 }
});
test('istinaf: gönderilmeyen, incelemedeki ve kesin karardan reddedilen dosyalar ayrılır',async({page})=>{
 await page.goto('/istinaf/');const f=page.frameLocator('[data-teftis-modul]'),rows:unknown[][]=[[]];
 for(let i=1;i<=3;i++){const r:unknown[]=[];r[3]='2026/'+i;r[4]='01/10/2026';r[5]='2026/'+i;r[9]='10/10/2026';r[14]=i===1?'Kabul':i===2?"Kabul - Sakarya Bölge Adliye Mahkemesi 1. Ceza Dairesi'ne Gönderilmiştir.":'Red - Kesin Kararın İstinafının Reddi';r[16]='Kurgu A';rows.push(r);}
 await f.locator('#excelInput').setInputFiles(workbook(rows,'czmIstinafDefteriRaporu'));
 await expect(f.locator('#kpiCards')).toContainText('İstinaf Edilen');
 await expect(f.locator('body')).toContainText('1 dosya işlendi. 3 satır okundu');await expect(f.locator('body')).toContainText('Kesin Kararın İstinafının Reddi');await expect(f.locator('body')).toContainText('2026/1');
});
test('kesinleştirme: üç ayrı UYAP cetveli birleştirilir',async({page})=>{
 await page.goto('/kesinlestirme/');const f=page.frameLocator('[data-teftis-modul]');
 const karar:unknown[][]=Array.from({length:11},()=>[]);karar[2][1]='KARAR DEFTERİ';karar.push(['','2026/1','2026/5','','01/10/2026']);
 await f.locator('#kararInput').setInputFiles(workbook(karar));await expect(f.locator('#kararStatus')).toContainText('1');
 const kontrol:unknown[][]=Array.from({length:11},()=>[]);kontrol[2][3]='KESİNLEŞTİRME VE İNFAZA VERME KONTROLÜ';const r:unknown[]=[];r[2]='2026/1';r[5]='2026/5';r[7]='01/10/2026';r[9]='Hapis';r[11]='15/10/2026';r[12]='20/10/2026';r[13]='5';r[14]='25/10/2026';r[16]='5';r[17]='Kurgu açıklama';kontrol.push(r);
 await expect(f.locator('#kararDefteriPanel .card-header')).toContainText('2. Adım');
 await f.locator('#kararInput').setInputFiles(workbook(kontrol));
 await expect(f.locator('body')).toContainText('2026/1');
 expect(await f.locator('body').evaluate(()=>((window as any).__kesinlestirmeData.kesinlestirmeKontrol[0].kesinlestirmeGecikme))).toBe('5');
 await expect(f.locator('#kararDefteriPanel .card-header')).toContainText('3. Adım');
 const infaz:unknown[][]=Array.from({length:11},()=>[]);infaz[2][3]='İNFAZA GEÇ VERİLENLERİN KONTROLÜ';const i:unknown[]=[];i[2]='Kurgu hâkim';i[5]='2026/1';i[7]='2026/9';i[10]='1 yıl hapis';i[11]='20/10/2026';i[12]='15/10/2026';i[14]='25/10/2026';i[15]='5';infaz.push(i);
 await f.locator('#kararInput').setInputFiles(workbook(infaz));
 await expect.poll(()=>f.locator('body').evaluate(()=>((window as any).__kesinlestirmeData.step3Complete))).toBe(true);
});
for(const slug of ['harctahsilkontrol','kesinlesmek'])test(`${slug}: UDF ve Excel dosya numarasıyla eşleşir`,async({page})=>{
 await page.goto('/'+slug+'/');const f=page.frameLocator('[data-teftis-modul]');
 let content='',offset=0;const table=[['Esas No','Karar No','Statü'],['2026/1','2026/5','Kapalı']].map(row=>'<row>'+row.map(value=>{const node=`<cell><content startOffset="${offset}" length="${value.length}"/></cell>`;content+=value+'\n';offset+=value.length+1;return node;}).join('')+'</row>').join('');
 const udf='<udf><content><![CDATA['+content+']]></content><elements><table>'+table+'</table></elements></udf>';
 await f.locator('#udfInput').setInputFiles({name:'kurgu.udf',mimeType:'application/octet-stream',buffer:Buffer.from(udf)});
 await expect(f.locator('#excelInput')).toBeAttached();
 await f.locator('#excelInput').setInputFiles(workbook([['Sıra No','Esas No','Karar No','Durum'],[1,'2026/1','2026/5','Kapalı']]));
 await expect(f.locator('#combinedTableWrap')).toContainText('2026/1');await expect(f.locator('#combinedTableWrap')).toContainText('2026/5');
});
test('JSON robotu: hâkim kayıtlarını gruplar',async({page})=>{
 await page.goto('/jrobot/');const f=page.frameLocator('[data-teftis-modul]');
 const rows=[{dosyaNo:'2026/1',hukumHakimBaskanPId:'Kurgu A'},{dosyaNo:'2026/2',hukumHakimBaskanPId:'Kurgu A'},{dosyaNo:'2026/3',hukumHakimBaskanPId:'Kurgu B'}];
 await f.locator('#udfInput').setInputFiles({name:'kurgu.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rows))});
 await expect(f.locator('#hakimCard')).toBeVisible();await expect(f.locator('#hakimBody')).toContainText('Kurgu A');await expect(f.locator('#hakimBody')).toContainText('2');
});
test('terfi: başkan ve hâkim verileri Excel şablonuna yerelde yazılır',async({page})=>{
 await page.goto('/terficetveli/');const f=page.frameLocator('[data-teftis-modul]');
 const result=await f.locator('body').evaluate(async()=>{
  const r=await fetch('/api/generate-cetvel.php',{method:'POST',body:JSON.stringify({unvanType:'baskan',step2:{leadSicil:'KURGU'},step3:{judgeName:'Kurgu Hâkim'},step4:{devreden:12,gelenSum:10,toplamBakilan:22,cikanSum:11},izahat:'<bold>Kurgu izahat</bold>'})});const j=await r.json();
  const bytes=Uint8Array.from(atob(j.base64),c=>c.charCodeAt(0)),x=(window as any).XLSX,w=x.read(bytes,{type:'array'}),s=w.Sheets[w.SheetNames[0]];
  return {name:s.C10.v,total:s.I10.v,percent:s.K10.v,note:s.B14.v,lead:s.B16.v};
 });
 expect(result).toMatchObject({name:'Kurgu Hâkim',total:22,percent:'%50.00 (Siliniz)',note:'Kurgu izahat',lead:'Başkan - KURGU'});
});
test('terfi: çıktı şablonun biçimini korur, esas + değişik iş + talimat toplanır, dönem etiketi ve imza alanları dolar',async({page})=>{
 await page.goto('/terficetveli/');const f=page.frameLocator('[data-teftis-modul]');
 const j=await f.locator('body').evaluate(async()=>{
  const r=await fetch('/api/generate-cetvel.php',{method:'POST',body:JSON.stringify({unvanType:'hakim',
   step2:{leadName:'Ahmet Yılmaz',leadSicil:'11111',clerkChiefName:'Ayşe Demir',clerkChiefSicil:'22222',scribeName:'Mehmet Kaya',scribeSicil:'33333'},
   step3:{judgeRegistry:'45678',judgeName:'Fatma Şahin',dutyPlace:'Sakarya',courtName:'1. Asliye Ceza Mahkemesi',periodText:'01.12.2025 - 31.03.2026'},
   step4:{devreden:15,gelenSum:48,toplamBakilan:63,cikanSum:30},disCounts:{devreden:0,gelen:10,cikan:5},talCounts:{devreden:2,gelen:3,cikan:2},
   izahat:'1- Birinci madde.\n2- İkinci madde.'})});return r.json();
 });
 expect(j.filename).toBe('terfi-cetveli.xlsx');
 const dosya=Buffer.from(j.base64,'base64');
 const dizin=process.env.TERFI_CIKTI;if(dizin)(await import('node:fs')).writeFileSync(dizin,dosya);
 const zip=unzipSync(new Uint8Array(dosya));const xml=strFromU8(zip['xl/worksheets/sheet1.xml']);
 const hucre=(ref:string)=>new RegExp('<c r="'+ref+'"([^>]*?)(?:/>|>([^]*?)</c>)').exec(xml);
 // biçim (s) şablondaki gibi kalır
 expect(hucre('B10')![1]).toContain('s="23"');expect(hucre('K10')![1]).toContain('s="25"');expect(hucre('B14')![1]).toContain('s="41"');
 expect(xml).toContain('<mergeCell ref="B14:K14"/>');
 const metin=(ref:string)=>(hucre(ref)?.[2]??'').replace(/<[^>]+>/g,'');
 expect(metin('B10')).toBe('45678');expect(metin('C10')).toBe('Fatma Şahin');expect(metin('D10')).toBe('Sakarya');expect(metin('E10')).toBe('1. Asliye Ceza Mahkemesi');
 expect(metin('F10')).toBe('01.12.2025 - 31.03.2026');expect(metin('C6')).toBe('( MART DÖNEMİ)');
 // esas 15+48 / 30; değişik 0+10 / 5; talimat 2+3 / 2
 expect(metin('G10')).toBe('17');expect(metin('H10')).toBe('61');expect(metin('I10')).toBe('78');expect(metin('J10')).toBe('37');
 expect(metin('K10')).toBe('%47.44 (Siliniz)');
 expect(metin('B14')).toBe('1- Birinci madde.\n2- İkinci madde.');
 expect(metin('B16')).toBe('Hâkim - 11111');expect(metin('B17')).toBe('Ahmet Yılmaz');expect(metin('E17')).toBe('Ayşe Demir');expect(metin('I17')).toBe('Mehmet Kaya');
 expect(metin('C17')).toBe('');
});
test('kalem denetimi: şablon satırları çoğaltılır, kişisel değerler XML olarak kaçışlanır',async({page})=>{
 await page.goto('/kalem-denetimi/');const f=page.frameLocator('[data-teftis-modul]');
 const bytes=await f.locator('body').evaluate(async()=>{const r=await fetch('/api/yimdenetim_writer.php',{method:'POST',body:JSON.stringify({birimAdi:'Kurgu birim',rows:[{yil:'2025',denetimYapildiMi:'Yapıldı',raporDuzenlendiMi:'Düzenlendi',raporTarih:'03/11/2026',hakim:'Kurgu <A>',sicil:'TEST'},{yil:'2026',denetimYapildiMi:'Yapılmadı',hakim:'Kurgu B'}]})});return Array.from(new Uint8Array(await r.arrayBuffer()));});
 const xml=strFromU8(unzipSync(new Uint8Array(bytes))['word/document.xml']);expect(xml).toContain('Kurgu &lt;A&gt;');expect(xml).toContain('Kurgu B');expect(xml).not.toContain('${YIL}');
});
for(const slug of ['durusmakacagi','kanunyolu'])test(`${slug}: açıklama ve yerel Word şablonu`,async({page,request})=>{
 await page.goto('/'+slug+'/');const a=page.getByRole('link',{name:'Denetim şablonunu indir (Word)'});const r=await request.get((await a.getAttribute('href'))!);expect(r.ok()).toBe(true);expect((await r.body()).subarray(0,2).toString()).toBe('PK');
});
