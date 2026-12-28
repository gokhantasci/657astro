// node scripts/gys-panel-deneme-kontrol.cjs [dist]
// Ağ ve sayaçlar kapalı, tarayıcı başına ayrı geçici depolama.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const root=path.resolve(process.argv[2]||'dist')
const out=process.env.GYS_REPORT_DIR
const site='https://gys.test/',profile='yazi-isleri-muduru'
const old=JSON.stringify({surum:2,sinavlar:{deneme:{cozum:12,dogru:9}}})
;(async()=>{
for(const engine of [webkit,chromium]){
 const b=await engine.launch(engine===chromium&&process.platform==='win32'?{channel:'msedge'}:{})
 try{
 const mobile=engine===webkit
 const p=await b.newPage({viewport:mobile?{width:375,height:812}:{width:1440,height:960},locale:'tr-TR',serviceWorkers:'block'})
 p.setDefaultTimeout(18000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message.slice(0,160))})
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),name=u.pathname
  if(u.origin!=='https://gys.test'||r.request().method()!=='GET')return r.abort()
  let file=name==='/'?'/gys-app/index.html':name
  if(fs.existsSync(root+file))return r.fulfill({path:root+file})
  if(/^\/veri\/gys-panel-mevzuat\/[\w-]+\.json$/.test(name)){
   const fallback=path.resolve('public/dosyalar/gys-mevzuat',path.basename(name))
   if(fs.existsSync(fallback))return r.fulfill({path:fallback})
  }
  return r.fulfill({status:404,body:''})
 })
 await p.addInitScript(({old,profile})=>{
  localStorage.setItem('657:gys:v2',old);localStorage.setItem('657.gys.yeni.v1',profile)
 },{old,profile})
 async function snap(key){
  await p.evaluate(()=>document.fonts.ready)
  const measure=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
  console.log(engine.name(),key,measure.join('/'))
  assert(measure[1]<=measure[0]+1,key)
  if(out)await p.screenshot({path:out+'/'+engine.name()+'-'+key+'.png'})
 }
 await p.goto(site)
 await p.waitForSelector('#eskiKayit:visible')
 await p.locator('#fullExam').click()
 await p.waitForSelector('#startFull')
 assert((await p.locator('#dlg').boundingBox()).y<220)
 await snap('plan')
 await p.locator('#startFull').click()
 await p.waitForSelector('#quiz .item')
 await p.locator('#quiz .item').first().click()
 await p.locator('#nextQ').click()
 await p.waitForSelector('#quiz .item')
 await p.evaluate(()=>{const t=progress.test;t.i=t.seq.length-1;examPage()})
 await p.locator('#nextQ').click()
 await p.locator('#finish').click()
 await p.waitForSelector('#reviewItems')
 assert.equal(await p.locator('.reviewRow').count(),80)
 await p.locator('[data-view="blank"]').click()
 assert.equal(await p.locator('.reviewRow:visible').count(),79)
 await p.locator('[data-view="all"]').click()
 await p.evaluate(()=>document.body.classList.add('dark'))
 await snap('sonuc')
 await p.locator('.reviewRow summary').first().click()
 await p.waitForSelector('.reviewKey')
 await p.locator('#viewHistory').click()
 await p.locator('[data-attempt]').first().click()
 assert.equal(await p.locator('.reviewRow').count(),80)
 await p.goto(site+'#/konu/'+profile+'/yazi-isleri-muduru-ortak-anayasa')
 await p.waitForSelector('.resourceTools #openReader')
 await p.locator('#sources').evaluate(e=>e.scrollIntoView({block:'center'}));await snap('kaynak')
 await p.goto(site+'#/konu/'+profile+'/yim-komisyon-yapisi')
 await p.waitForSelector('.resourceTools #openReader')
 assert.equal(await p.locator('.unit .facts b').first().innerText(),'198')
 const lengths=await p.evaluate(async profile=>{
  const r=await gysPanel.resource('/resources?title='+profile+'&unit=yim-komisyon-yapisi&type=okuma')
  const z=await r.json();return z.map(l=>l.articles.length)
 },profile)
 console.log('mevzuat',lengths)
 assert.deepEqual(lengths.sort((a,b)=>a-b),[6,27])
 await p.locator('.resourceTools [data-mode="kitap"]').click()
 await p.waitForFunction(()=>document.querySelector('.library [role=status]')?.textContent.includes('2 mevzuat · 33 madde'))
 const bookNote=p.frameLocator('iframe[title="Kitap önizlemesi"]').locator('.mk-not')
 assert.match(await bookNote.innerText(),/2 mevzuat metninden 33 madde/)
 assert.equal(await bookNote.evaluate(el=>getComputedStyle(el).borderLeftWidth),'0px')
 await p.goto(site+'?soru=akt-7201-0007')
 await p.waitForSelector('#starQ')
 await p.evaluate(()=>document.body.classList.add('dark'))
 await p.evaluate(()=>{
  const id='akt-7201-0007'
  practice(id,[id,...items.filter(x=>x!==id).slice(0,19)])
 })
 assert.equal(await p.locator('.quizNav small').innerText(),'1/20')
 assert.equal(await p.locator('#quiz #starQ').count(),1)
 await p.locator('#starQ').click()
 assert.equal(await p.locator('#starQ').getAttribute('aria-pressed'),'true')
 await p.keyboard.press('k')
 assert.equal(await p.locator('#starQ').getAttribute('aria-pressed'),'false')
 await snap('soru')
 await p.locator('#quiz .item').first().click()
 await p.locator('.questionBasis summary').click()
 await p.waitForSelector('.basisFull .provisions')
 assert.match(await p.locator('.basisFull h3').first().innerText(),/7\/a/i)
 await p.locator('.questionBasis').evaluate(e=>e.scrollIntoView({block:'start'}))
 await snap('madde')
 await p.locator('#forward').click()
 assert.equal(await p.locator('.quizNav small').innerText(),'2/20')
 assert.match(await p.evaluate(()=>gysPanel.explain('Neden doğru: A seçeneği uygundur.',[2,3,4,1,5])),/D seçeneği/)
 assert(!await p.evaluate(()=>gysPanel.explain('Neden doğru: A seçeneği uygundur.',[2,3,4,1,5]).includes('A seçeneği')))
 for(const width of [320,390,430,768]){
  await p.setViewportSize({width,height:850})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 assert.equal(await p.evaluate(()=>localStorage.getItem('657:gys:v2')),old)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
})().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1})
