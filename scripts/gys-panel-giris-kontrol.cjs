// Derlemeden sonra: node scripts/gys-panel-giris-kontrol.cjs [dist]
// Yerel derlemeyi gerçek ağa ve canlı sayaçlara bağlanmadan denetler.
const path=require('node:path')
const root=path.resolve(process.argv[2]||'dist')
const { chromium,webkit }=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const site='https://gys.test/',html=fs.readFileSync(path.join(root,'gys-app/index.html'),'utf8')
const [,profiles,,refs]=require('../src/gys-panel/katalog.json')
const profile=profiles.find(p=>p.id==='yazi-isleri-muduru'),unit=profile.units[0]
const id=refs[unit[3]].find(id=>Object.hasOwn(require(path.join(root,'veri/gys-havuz/kimlik.json')).veri,id))
const old=JSON.stringify({surum:2,sinavlar:{[profile.previousPath]:{cozum:10,dogru:5}}})
assert(!/klasik=1|Klasik GYS|data-gys-app|gys-ust/.test(html))
;(async()=>{
for(const engine of [webkit,chromium]){
 const b=await engine.launch(engine===chromium&&process.platform==='win32'?{channel:'msedge'}:{})
 try{
 const p=await b.newPage({viewport:engine===webkit?{width:375,height:812}:{width:1366,height:860},serviceWorkers:'block',locale:'tr-TR'})
 p.setDefaultTimeout(11000)
 p.on('pageerror',e=>console.log('pageerror',e.message.slice(0,160)))
 let mode='slow',go,gate=new Promise(r=>go=r)
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),path=u.pathname
  if(u.origin!=='https://gys.test')return r.abort()
  if(path==='/')return r.fulfill({contentType:'text/html',body:html})
  if(path.endsWith('gys-etkin-surum.json')){
   if(mode==='slow')await gate
   if(mode==='fail')return r.fulfill({status:503,body:''})
  }
  if(fs.existsSync(root+path))return r.fulfill({path:root+path})
  return r.fulfill({status:404,body:''})
 })
 await p.goto(site,{waitUntil:'domcontentloaded'})
 await p.waitForSelector('#main[aria-busy]')
 assert.equal(await p.locator('header[inert]').count(),1)
 assert.equal(await p.locator('[data-gys-app],a[href*="klasik"]').count(),0)
 await p.evaluate(()=>document.fonts.ready)
 for (const font of ['Public','Manrope']){
  assert(await p.evaluate(async f=>{
   const [a]=await document.fonts.load('400 16px '+f,'a')
   const [i]=await document.fonts.load('400 16px '+f,'ı')
   return !!a && a===i
  },font))
 }
 if(process.env.GYS_REPORT_DIR)await p.screenshot({path:process.env.GYS_REPORT_DIR+'/'+engine.name()+'-ilk.png'})
 go();mode='ok'
 const ok=async()=>{
 await p.waitForFunction(()=>window.gysPanel?.started)
 assert.equal(await p.locator('header[inert],footer[inert],a[href*="klasik"],[data-gys-app]').count(),0)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 await ok()
 if(process.env.GYS_REPORT_DIR)await p.screenshot({path:process.env.GYS_REPORT_DIR+'/'+engine.name()+'-giris.png'})
 console.log(engine.name(),'first',await p.locator('main h1').first().innerText())
 await p.evaluate(({old,profile})=>{localStorage.setItem('657:gys:v2',old);localStorage.setItem('657.gys.yeni.v1',profile.id)}, {old,profile})
 await p.goto(site+'?klasik=1&utm_source=qr');await ok()
 assert(!p.url().includes('klasik')&&p.url().includes('utm_source=qr'))
 await p.waitForSelector('.desk');await p.waitForSelector('#eskiKayit:visible')
 await p.locator('#choiceMenu').click();await p.waitForSelector('#settingsDialog[open]')
 await p.reload();await ok();await p.waitForSelector('.desk')
 await p.goto(site+'?klasik=1#/konu/'+profile.id+'/'+unit[4]);await ok();await p.waitForSelector('#unitStart')
 for(const query of ['?secim='+profile.id+'&baslat=1','?ders=anayasa','?konu=2709-anayasa']){
  await p.goto(site+query);await ok();await p.waitForSelector('#quiz')
 }
 await p.goto(site+'?soru='+id);await ok();await p.waitForSelector('#quiz')
 assert.equal(await p.evaluate(()=>localStorage.getItem('657:gys:v2')),old)
 mode='fail'
 await p.goto(site);await p.waitForSelector('#panelError:visible')
 assert.equal(await p.locator('a[href*="klasik"]').count(),0)
 mode='ok';await p.locator('#panelError button').click();await p.waitForSelector('.desk');await ok()
 console.log(engine.name(),'OK')
 }finally{await b.close()}
}
})().catch(e=>{console.log(e.message.slice(0,500));process.exitCode=1})
