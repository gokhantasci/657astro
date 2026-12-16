import {draftRecidivism,draftAllNotices,rankEligible} from './drafts.mjs';
import {makeBands,linkBands,rearOnly,rearStream,stopTracks} from './camera.mjs';
import {parseText,evaluate,articleLabel,valid,pairCandidates,screenNotice,compareReadRecord,provisionalPrior,possibleDraftRef,diagnosticSummary} from './engine.mjs';
const byId=id=>document.getElementById(id);
const status=byId('status');
const list=byId('records');
const file=byId('pdf');
const nextFields=['new-date','new-nature','new-age','new-judgment','new-191'];
let rows=[], contextVersion=0, activeTask=null;
let ocrTools=null, ocrEngine=null, ocrReady=false, ocrBusy=false, ocrLoading=false, pdfApi=null, pdfWorker=null;
let cameraStream=null,cameraPending=false,cameraBands=[],cameraConfidence=null;
let scanLog=[], pendingCase=null, demoCase=false, summaryFilter='';
const diagnostics=diagnosticSummary();
let draftEligible=new Map(), noticeEligible=new Map(), noticeForms=new Map(), draftReady={rec:false,notice:false};
function casePrompt(pending){
  pendingCase=pending;
  byId('case-prompt').hidden=!pending;
  if(pending){
    byId('case-prompt-label').textContent=pending.camera?'Kamerayı açmadan önce doğrulayın: sonraki görüntü aynı kişi ve dosyaya mı ait?':'Belge henüz okunmadı. Seçilen belge açık dosyanın aynı kişisine mi ait?';
    byId('case-append').focus();
  }
}
function drawScanLog(){
  byId('upload-step').classList.toggle('has-document',scanLog.length>0);
  if(!scanLog.length)byId('document-details').open=false;
  byId('case-status').textContent=rows.length+' fiş · '+scanLog.length+' okuma · '+scanLog.reduce((s,x)=>s+x.pages,0)+' sayfa. Yalnız bu sekmenin belleğinde.';
  byId('case-pages').replaceChildren(...scanLog.map((m,i)=>el('li','Okuma '+(i+1)+' · '+m.source+' · '+m.pages+' sayfa · '+m.added+' yeni fiş'+(m.duplicates?' · '+m.duplicates+' tekrar eklenmedi':'')+(m.conflicts?' · '+m.conflicts+' çelişki korundu':''))));
}
function cameraButton(){const b=byId('camera-start');b.disabled=ocrLoading||ocrBusy||cameraPending||!!cameraStream;b.textContent=ocrReady?'Arka kamerayı aç':'Kamerayla tara';byId('camera-state').hidden=!ocrReady&&!cameraStream}
function stopCamera(clearFrame=true){
  const s=cameraStream;cameraStream=null;cameraPending=false;
  const video=byId('camera-video');video.pause();video.srcObject=null;
  stopTracks(s);
  byId('camera-live').hidden=true;byId('camera-freeze').hidden=true;
  if(clearFrame){
    const canvas=byId('camera-canvas');canvas.width=0;canvas.height=0;
    const overlay=byId('camera-overlay');overlay.replaceChildren();overlay.removeAttribute('viewBox');
    byId('camera-frozen').hidden=true;byId('camera-frame').hidden=true;cameraBands=[];cameraConfidence=null;
  }
  cameraButton();
}
function resetOcr(){
  const e=ocrEngine;ocrEngine=null;ocrReady=false;ocrBusy=false;ocrLoading=false;e?.abort();
  const p=pdfWorker;pdfWorker=null;try{p?.destroy()}catch{}
  byId('ocr-enable').disabled=false;byId('ocr-rotation-wrap').hidden=true;byId('ocr-force-wrap').hidden=true;
  byId('ocr-force').checked=false;byId('ocr-rotation').value='0';
  byId('file-action').textContent='PDF yükle';file.accept='application/pdf,.pdf';file.disabled=false;
  byId('ocr-status').textContent='Fotoğraf okumak için önce cihaz içi okuyucuyu hazırlayın.';
  byId('camera-state').textContent='Önce tarama okuyucusunu hazırlayın.';cameraButton();
}
async function pdfModule(){
  if(!pdfApi)pdfApi=await import('./vendor/pdf.min.mjs');
  pdfApi.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
  return pdfApi;
}
byId('ocr-enable').addEventListener('click',()=>{if(ocrReady){byId('photo-file').click();return}void prepOcr()});
async function prepOcr(){
  if(ocrLoading||ocrReady||activeTask)return;
  if(navigator.serviceWorker?.controller){status.textContent='Yalıtım doğrulanmadı: Bu sayfayı bir servis çalışanı denetliyor. Dosya seçimi kapalı.';file.disabled=true;return}
  ocrLoading=true;cameraButton();byId('upload-step').classList.add('ocr-requested');file.disabled=true;byId('ocr-enable').disabled=true;
  byId('ocr-status').textContent='Yerel dil modelleri ve PDF okuyucu hazırlanıyor; henüz dosya seçilmedi…';
  const version=contextVersion;
  try{
    ocrTools=await import('./ocr.mjs');
    if(version!==contextVersion)throw Error('CANCELLED');
    const pdf=await pdfModule();
    if(version!==contextVersion)throw Error('CANCELLED');
    pdfWorker=pdf.PDFWorker.create({name:'657-ocr-pdf'});
    const oe=ocrEngine=ocrTools.createOcr();
    await Promise.all([oe.ready,pdfWorker.promise]);
    if(version!==contextVersion)throw Error('CANCELLED');
    if(pdfWorker.port?.constructor?.name!=='Worker')throw Error('OCR_PDF_WORKER');
    ocrReady=true;file.accept='application/pdf,.pdf';
    file.disabled=false;byId('ocr-enable').disabled=false;
    byId('ocr-rotation-wrap').hidden=false;byId('ocr-force-wrap').hidden=false;
    byId('ocr-status').textContent='Cihaz içi Türkçe ve İngilizce OCR hazır. Dosya seçtikten sonra ağ bağlantısı gerekmez.';
    byId('camera-state').textContent='Arka kamera hazır olduğunda izin isteyecektir. İzin yoksa fotoğraf seçin.';cameraButton();
  }catch{
    if(version===contextVersion){resetOcr();byId('ocr-status').textContent='Yerel OCR hazırlanamadı. Fotoğraf seçimi kapalı; metinli PDF veya elle giriş kullanılabilir.'}
  }finally{if(version===contextVersion){ocrLoading=false;cameraButton()}}
}
const synthetic=[
 'ADLİ SİCİL KAYDI — KURGUSAL DENEME\n1 C : SENTETIK-C01 01.01.2018 5237SK 141/1 62/1 ÖRNEK;3. ASLİYE CEZA 1Y2A17G H. 01.09.2018 2018/120 2018/250 01.10.2018\n2 Y : SENTETIK-Y01 01.01.2018 5237SK 141/1 62/1 ÖRNEK;3. ASLİYE CEZA 1Y2A17G H. 01.09.2018 2018/120 2018/250 01.04.2020',
 '3 T : SENTETIK-T01 02.02.2019 ***** HÜKMÜN AÇIKLANMASININ GERİ BIRAKILMASI ÖRNEK;1. ASLİYE CEZA CMK;231/8:5Y 01.11.2019 2019/12 2019/113 ***',
];
const ty={C:'Ceza fişi',Y:'Yerine getirme fişi',T:'Tâli karar fişi',notice:'Elle denetim / erteleme kaydı'};
const level={possible:'Tekerrüre esas olabilir',review:'Elle inceleme gerekli',no:'Bu veriyle dayanak değil'};
const el=(tag,value,cls)=>{const e=document.createElement(tag);if(value)e.textContent=value;if(cls)e.className=cls;return e};
const dt=s=>s?s.split('-').reverse().join('.'):'—';
function nextRead(dropOcr=false) {
  contextVersion++;
  if(activeTask) { void activeTask.destroy().catch(()=>{}); activeTask=null; }
  if(dropOcr||ocrBusy||ocrLoading)resetOcr();
  stopCamera();casePrompt(null);
  byId('camera-state').textContent=ocrReady?'Arka kamerayı açabilir veya fotoğraf seçebilirsiniz.':'Önce tarama okuyucusunu hazırlayın.';
  byId('ocr-quality').replaceChildren();
  file.value='';
}
function fresh(dropOcr=false) {
  nextRead(dropOcr);
  for (const id of nextFields) byId(id).value='';
  diagnostics.clear();byId('diag-text').value='';byId('diag-text').hidden=true;byId('diag-status').textContent='';
  summaryFilter='';byId('audio-hint').checked=false;byId('audio-state').textContent='';stopBeeps(true);
  rows=[]; scanLog=[]; demoCase=false; list.replaceChildren();
  byId('comparison-source').replaceChildren(el('option','Elle girilen yeni fiil'));
  byId('comparison-source').options[0].value='';
  byId('chronology').replaceChildren();byId('pairs').replaceChildren();
  byId('manual-offense').hidden=false;byId('comparison-note').textContent='';
  byId('targeted-note').textContent='';
  for(const id of ['need-nature','need-age','need-judgment','need-191'])byId(id).hidden=true;
  byId('upload-step').classList.remove('ocr-requested');drawScanLog();resetDrafts();drawOverview();drawSummary();
}
function beginRead(){if(demoCase)fresh();else nextRead()}
let beepContext=null, beeped=new Set(), beepAt=-Infinity;
function stopBeeps(clear=false){
 const ctx=beepContext;beepContext=null;if(ctx)void ctx.close().catch(()=>{});
 if(clear){beeped.clear();beepAt=-Infinity;}
}
function cameraBeep(kind,ordinal){
 if(!byId('audio-hint').checked||beepContext?.state!=='running')return;
 const id=kind+':'+ordinal, now=performance.now();
 if(beeped.has(id)||now-beepAt<1100)return;
 try{
   const ctx=beepContext, t=ctx.currentTime+0.015;
   const parts=kind==='notice'?[[0,.09],[.18,.09]]:[[0,.30]];
   for(const [offset,duration] of parts){
      const osc=ctx.createOscillator(), gain=ctx.createGain();osc.type='sine';osc.frequency.value=kind==='notice'?660:440;
      osc.connect(gain);gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0,t+offset);gain.gain.linearRampToValueAtTime(.055,t+offset+.015);
      gain.gain.linearRampToValueAtTime(0,t+offset+duration);
      osc.start(t+offset);osc.stop(t+offset+duration);
      osc.onended=()=>{osc.disconnect();gain.disconnect()};
   }
   beeped.add(id);beepAt=now;
 }catch{byId('audio-state').textContent='Bip kullanılamadı. Görsel işaretler aynı şekilde görünür.'}
}
byId('audio-hint').addEventListener('change',async e=>{
 if(!e.target.checked){stopBeeps();byId('audio-state').textContent='';return}
 try{
   const Audio=window.AudioContext||window.webkitAudioContext,ctx=beepContext=new Audio();
   await ctx.resume();
   if(beepContext===ctx&&ctx.state==='running')byId('audio-state').textContent='Bip açık: bir uzun tekerrür adayı, iki kısa ihbar adayı. Konuşma yok.';
 }catch{stopBeeps();byId('audio-state').textContent='Bip kullanılamadı. Görsel uyarılar kullanılacak.';}
});
byId('diag-copy').addEventListener('click',async()=>{
 const output=byId('diag-text'), status=byId('diag-status'), version=contextVersion;
 output.value=diagnostics.json();output.hidden=false;
 try{
   await navigator.clipboard.writeText(output.value);
   if(version===contextVersion)status.textContent='Anonim teknik özet kopyalandı. Hiçbir yere gönderilmedi.';
 }catch{
   if(version!==contextVersion)return;
   output.focus();output.select();status.textContent='Özet seçildi. Cihazınızın Kopyala komutunu kullanabilirsiniz.';
 }
});
function parsePages(pages,title,meta=[],source='PDF'){
  const incoming=parseText(pages);
  byId('diag-text').value='';byId('diag-text').hidden=true;byId('diag-status').textContent='';
  if(!incoming.length)diagnostics.add('UNKNOWN_FORMAT');
  else{
    const anchors=pages.reduce((sum,p)=>sum+(p.match(/^\s*\d{1,4}[.)]?\s+[CYT](?=\s|:)/gim)||[]).length,0);
    if(anchors>incoming.length)diagnostics.add('UNREADABLE_LINE',anchors-incoming.length);
    diagnostics.add('DATE_AMBIGUOUS',incoming.filter(r=>r.kind!=='T'&&(!r.first||!r.judgement||!r.last)).length);
    diagnostics.add('C_Y_NO_MATCH',incoming.filter(r=>r.kind==='C'&&r.reviewLink&&!r.relatedY).length);
    diagnostics.add('UNKNOWN_LAW',incoming.filter(r=>r.kind==='C'&&(!r.law||!r.articles.length||!articleLabel(r.law,r.articles).title)).length);
  }
  diagnostics.add('OCR_LOW_CONFIDENCE',meta.filter(m=>m.low||m.confidence==null||m.confidence<70).length);
  const quality=byId('ocr-quality');quality.replaceChildren();
  if(meta.length){
    const summary=el('p','OCR güveni yalnız okumaya ilişkin tahmindir. Tarih, madde, ceza veya bütün fiş atlanabilir; görüntü ve ilâmla karşılaştırın. Bu rapor sicil yokluğu tespiti değildir.','ocr-warning');
    quality.append(summary);
    const l=el('ul');
    for(const m of meta)l.append(el('li','Sayfa '+m.page+' · '+(m.confidence==null?'OCR güveni bilinmiyor':'OCR metin güveni yaklaşık %'+m.confidence)+(m.low||m.confidence==null||m.confidence<70?' · görüntü kalitesi düşük/okuma şüpheli; daha net çekim veya elle kontrol önerilir.':'')));
    quality.append(l);
  }
  const counts=incoming.reduce((a,x)=>(a[x.kind]=(a[x.kind]||0)+1,a),{});
  const newRows=[], newConflicts=new Set(), mapOrdinal=new Map(), frameMap=[];
  let duplicates=0;
  for(const row of incoming){
    const candidates=[...rows,...newRows];
    const existing=candidates.find(x=>compareReadRecord(x,row)==='same');
    const sourceIndex=row.ordinal;
    const present=existing||row;
    if(existing){duplicates++;}else{
      if(rows.length+newRows.length>=250)throw new Error('LIMIT');
      row.ordinal=rows.length+newRows.length+1;
      row.scan=scanLog.length+1;
      row.ocr=meta.find(m=>m.page===row.page)||null;
      for(const x of candidates)if(compareReadRecord(x,row)==='conflict'){newConflicts.add(row);newConflicts.add(x)}
      newRows.push(row);
    }
    mapOrdinal.set(sourceIndex,present.ordinal);
    frameMap.push({page:row.page,kind:row.kind,sourceOrdinal:row.sourceOrdinal,ordinal:present.ordinal});
  }
  for(const r of newRows){
    r.relatedY=mapOrdinal.get(r.relatedY)||null;
    r.relatedT=(r.relatedT||[]).map(x=>mapOrdinal.get(x)).filter(Boolean);
  }
  for(const r of newConflicts){r.dataConflict=true;[...list.children].find(a=>a.row===r)?.invalidateConflict?.()}
  rows.push(...newRows);
  scanLog.push({source,pages:pages.length,added:newRows.length,duplicates,conflicts:newConflicts.size});
  list.append(...newRows.map(renderRow));
  refreshChoices();drawScanLog();updateAll();
  const conflictText=newConflicts.size?' '+newConflicts.size+' çelişkili fiş incelemede.':'';
  status.textContent=incoming.length?title+' '+incoming.length+' fiş bulundu (C '+(counts.C||0)+', Y '+(counts.Y||0)+', T '+(counts.T||0)+'). Olası eşleşmeleri ve tarihleri ilâmdan doğrulayın.'+(duplicates?' '+duplicates+' tekrar eklenmedi.':'')+conflictText:'Bu okumada tanıdığımız C/Y/T fiş biçimi bulunmadı. Bu, sicil kaydı olmadığı anlamına gelmez; belgeyi elle kontrol edin.';
  if(newRows.length&&source!=='Kamera'){const h=byId('records-title');h.focus({preventScroll:true});h.scrollIntoView({block:'start'});}
  return frameMap;
}
function fields(container,key,label,type,value='',options=[]) {
  const wrap=el('label',label); let input=el(type==='select'?'select':'input');
  if(type==='select') for(const [v,n] of options){const o=el('option',n);o.value=v;input.append(o)}
  else { input.type=type; input.autocomplete='off'; if(type==='number'){input.min='0';input.max='999';input.step='1'} }
  input.name=key;input.value=value;wrap.append(input);container.append(wrap);return input;
}
const unknown=x=>[['','Doğrulanmadı'],...x];
const noticeLevel={possible:'İhbar / ihlal incelemesi adayı',review:'Elle inceleme gerekli',no:'Bu yönde aday değil'};
const getPrior=ordinal=>[...list.children].find(a=>a.row?.ordinal===ordinal)?.readPrior?.();
function getAct(){
  const id=Number(byId('comparison-source').value);
  const event=byId('new-191').value;
  if(id){
    const p=getPrior(id);
    if(!p?.confirmed || p.status!=='valid')return {id,noticeEvent:event};
    return {id,date:p.first,nature:p.nature,age:p.age,judgment:valid(p.finality)&&p.finality>=p.first?'final':'',noticeEvent:event};
  }
  return {date:byId('new-date').value,nature:byId('new-nature').value,age:byId('new-age').value,judgment:byId('new-judgment').value,noticeEvent:event};
}
function refreshChoices() {
  const input=byId('comparison-source');const previous=input.value;
  const next=el('option','Elle girilen yeni fiil');next.value='';
  input.replaceChildren(next);
  for(const row of rows.filter(x=>x.kind==='C')){
    const o=el('option','Sonraki fiil olarak C fişi '+row.ordinal);o.value=String(row.ordinal);input.append(o);
  }
  input.value=[...input.options].some(x=>x.value===previous)?previous:'';
  for(const a of list.children)a.refreshLinks?.();
}
function linkControls(a,row,container) {
  const wrap=el('fieldset');wrap.append(el('legend','Fiş bağlantısını belgeyle doğrula'));
  const pick=fields(wrap,'relation','İlgili C fişi','select','',[['','Bağ doğrulanmadı']]);
  const label=el('label',null,'confirm'),box=el('input');box.type='checkbox';box.autocomplete='off';label.append(box,document.createTextNode('Aynı ilâm ve ilgili suç/ceza birimi olduğunu doğruladım.'));wrap.append(label);container.append(wrap);
  function refresh(){
    const old=pick.value||String(row.suggestC||'');
    const options=[el('option','Bağ doğrulanmadı')];options[0].value='';
    for(const c of rows.filter(x=>x.kind==='C')){
      const o=el('option','C fişi '+c.ordinal+(c.relatedY===row.ordinal||c.relatedT?.includes(row.ordinal)?' (olası bağlantı)':''));o.value=String(c.ordinal);options.push(o);
    }
    pick.replaceChildren(...options);pick.value=options.some(o=>o.value===old)?old:'';
  }
  pick.addEventListener('change',()=>{box.checked=false;updateAll()});
  box.addEventListener('change',updateAll);
  a.readLink=()=>box.checked?Number(pick.value)||null:null;
  a.refreshLinks=refresh;refresh();
}
function noticeControls(a,row){
  const badge=el('span',null,'badge');const reason=el('p');reason.setAttribute('aria-live','polite');
  a.append(el('h4','İhbar / ihlal yönü · tekerrürden ayrı'),badge,reason);
  const details=el('details',null,'notice-detail');details.append(el('summary','Denetim / erteleme bilgilerini doğrula'));
  if(!row.page)details.open=true;
  const grid=el('div',null,'grid');
  const x={};const f=(k,l,t,v,o)=>x[k]=fields(grid,k,l,t,v,o);
  f('type','Karar türü','select',row.noticeType||'',unknown([['hagb','HAGB · CMK 231'],['hagb191','Özel HAGB · TCK 191/8 (elle inceleme)'],['cmk171','Kamu davasının açılmasının ertelenmesi · CMK 171'],['tck191','Kamu davasının açılmasının ertelenmesi · TCK 191'],['tck51','Hapis cezasının ertelenmesi · TCK 51']]));
  f('reported','Bu fiil daha önce ihbar veya incelemeye konu oldu mu?','select','',unknown([['yes','Evet, önceki işlem var'],['no','Hayır, dosyadan doğrulandı']]));
  f('state','Kararın ve dosyanın durumu','select','',unknown([['active','İncelemeye açık, güncel durum belgeli'],['closed','Düşme / KYOK / kaldırma / önceki karar'],['unknown','Belgeler eksik veya belirsiz']]));
  f('finality','Kararın kesinleşme tarihi','date','');
  f('start','Denetim / erteleme başlangıcı (belgeli)','date','');
  f('end','Denetim / erteleme bitişi (belgeli)','date','');
  f('firstRepeat','TCK 191: önceki ihlal ve kamu davası','select','',unknown([['first','İlk tekrar; önceden dava açılmadığı belgeli'],['previous','Önceki ihlal / dava var veya belirsiz']]));
  const label=el('label',null,'confirm'),box=el('input');box.type='checkbox';box.autocomplete='off';
  label.append(box,document.createTextNode('Kararı, tebliğ ve ihtar/kanun yolu durumunu, kesinleşmeyi, denetim aralığını ve dosyanın güncel hâlini belgelerle doğruladım.'));
  details.append(grid,label,el('p','HAGB denetimi, kamu davasının açılmasının ertelenmesi ve denetimli serbestlik tedbiri aynı değildir. Yaş ve dosya sürümü dahil başlangıç/bitiş ilâmdan doğrulanır; araç süreyi kendiliğinden hesaplamaz. Kimseye ihbar göndermez.','small'));a.append(details);
  a.readNotice=()=>({kind:row.kind,confirmed:box.checked,...Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v.value]))});
  a.updateVerdict=()=>{
    const d=a.readNotice(), act=getAct();
    x.firstRepeat.parentElement.hidden=d.type!=='tck191';
    const v=screenNotice(d,act);
    badge.textContent=noticeLevel[v.level];badge.className='badge '+v.level;
    reason.textContent=!d.confirmed&&valid(act.date)&&d.type==='hagb'?'Sıradaki doğrulama: HAGB kararının usulüne uygun kesinleştiği tarih ve belgeli denetim aralığı. Bunlar bilinmeden yeni fiil ihbar adayı sayılmaz.':v.reason;
  };
  grid.addEventListener('input',()=>{box.checked=false;updateAll()});box.addEventListener('change',updateAll);
}
const lawRefs={
 '5237':['https://657.com.tr/mevzuat/5237/','https://mevzuat.adalet.gov.tr/mevzuat/103228/'],
 '5271':['https://657.com.tr/mevzuat/5271/','https://mevzuat.adalet.gov.tr/mevzuat/102946/'],
 '1632':['https://657.com.tr/mevzuat/','https://mevzuat.adalet.gov.tr/mevzuat/103426']
};
const concepts={
 '5237/89':'Taksirli suç: fiil ve ilâmın niteliğini kontrol edin.',
 '5237/85':'Taksirli suç: fiil ve ilâmın niteliğini kontrol edin.',
 '5237/86':'Kasten yaralama. Nitelikli hâl ve neticeyi ilâmdan okuyun.',
 '5237/141':'Hırsızlık. Kast/taksir ve olay vasfı ilâmla teyit edilir.',
 '5237/188':'Uyuşturucu veya uyarıcı madde imal ve ticareti; TCK 191 ile ayrı değerlendirilir.',
 '5237/191':'Kullanmak için satın alma, kabul, bulundurma veya kullanma. Tarih ve uyarlama önemlidir.',
 '5237/50':'Hapis cezasına seçenek yaptırım; ayrı bir suç değildir.',
 '5237/51':'Hapis cezasının ertelenmesi; HAGB veya ayrı suç değildir.',
 '5237/53':'Belli hakları kullanmaktan yoksun bırakılma; ayrı suç değildir.',
 '5237/58':'Suçta tekerrür ve özel infaz hükümleri; ayrı bir suç değildir.',
 '5237/62':'Takdirî indirim; ayrı bir suç değildir.',
 '5271/231':'HAGB ve hükmün açıklanması; mahkûmiyet olarak okunmaz.'
};
function citationDetails(node,law,codes){
 node.replaceChildren();
 if(!/^[0-9]{3,5}$/.test(law)||!codes)return;
 for(const code of codes.split(/\s+/).slice(0,16)){
    const number=code.split(/[/-]/)[0], info=articleLabel(law,[code]);
    const d=el('details',null,'cite'), label=el('summary',code+(info.title?' · '+info.title:''));
    const body=el('p',concepts[law+'/'+number]||(info.kind==='repealed'?'Mülga madde. Uygulanacak tarihsel metni ve ilâmı doğrulayın.':'Başlık suçun tipi, maddî olay veya sonucu tek başına kanıtlamaz. İlâmdaki fıkra ve nitelemeyi açın.'));
    d.append(label,body);
    const refs=lawRefs[law]||['https://657.com.tr/mevzuat/','https://mevzuat.adalet.gov.tr/'];
    const fixedHash={'5237/58':'#m58','5237/188':'#m188','5237/191':'#m191','5271/231':'#m231'}[law+'/'+number]||'';
    for(const [title,href] of [['657 Mevzuat',refs[0]+fixedHash],['Resmî kaynak',refs[1]]]){
      const a=el('a',title);a.href=href;a.target='_blank';a.rel='noopener noreferrer';d.append(a);
    }
    node.append(d);
 }
}
function datesFor(row){
 const out=el('dl',null,'record-dates');
 const fields=row.kind==='C'?[['Suç',row.first],['Karar',row.judgement],['Kesinleşme',row.last]]:
 row.kind==='Y'?[['Suç',row.first],['Karar',row.judgement],['Yerine getirme',row.last]]:
 (row.dates||[]).map((date,i)=>['Tâli fişte okunan '+(i+1)+'. tarih',date]);
 for(const [label,value] of fields){const col=el('div');col.append(el('dt',label),el('dd',value?dt(value):'Okunamadı'));out.append(col)}
 if(out.children.length)out.setAttribute('aria-label','Okunan aday tarihler; ilâmdan doğrulayın');
 return out;
}
function renderRow(row) {
  const a=el('article');a.row=row;a.id='fis-'+row.ordinal; a.append(el('h3','Fiş '+row.ordinal+' · '+ty[row.kind]+(row.page?' · Sayfa '+row.page:'')));
  if(row.section)a.append(el('p',row.section==='archive'?'Arşiv bölümünde okundu · tek başına geçerli/geçersiz kararı değildir.':'Adlî sicil bölümünde okundu.','small'));
  if(row.ocr)a.append(el('p','Görüntüden okundu · tarih, madde, ceza ve fiş türü elle doğrulanmalı.','ocr-warning'));
  if(row.hagbHint)a.append(el('p','CMK/CMUK biçiminde 231/8 benzeri kod okundu; karar türünü ilâmdan doğrulayın. Kod tek başına HAGB tespiti değildir.','small'));
  const info=el('p',null,'small'), citations=el('div',null,'citations');
  const showOffense=(law,articles)=>{
    const meta=articleLabel(law,articles);
    const prefix={offense:'Olası suç başlığı',heading:'Mevzuat başlığı (suç niteliği doğrulanmadı)',repealed:'Mülga olarak işaretlenen madde'};
    citationDetails(citations,law,articles);
    info.textContent=(meta.title?prefix[meta.kind]+': '+meta.title+' · ':'')+(law&&articles?law+' sayılı Kanun: '+articles+(meta.title?'':' · Başlığı elle doğrulayın.'):'Madde güvenle okunamadı.');
  };
  showOffense(row.law||'',row.articles?.join(' ')||'');a.append(info,datesFor(row),citations);
  if(row.kind!=='C') {
    a.append(el('p',row.hagb?'HAGB ibaresi okundu. Sonradan açıklanan ayrı kesin mahkûmiyet varsa o ilâm incelemeye alınır.':'Bu fiş kendi başına mahkûmiyet değildir. Değişiklik veya infaz bilgisi, ilgili ceza fişiyle ilâm üzerinden kontrol edilir.'));

    linkControls(a,row,a);
    if(row.kind==='T'||row.kind==='notice')noticeControls(a,row);
    return a;
  }
  const badge=el('span','','badge'); const reason=el('p',''); reason.setAttribute('aria-live','polite');
  a.append(badge,reason);

  if(row.relatedY) a.append(el('p','Olası Y bağlantısı: fiş '+row.relatedY+'. İnfaz bitiş tarihi otomatik doldurulmaz; her iki fişi ve dayanak ilâmı kontrol edin.','small'));
  if(row.relatedT?.length || (!row.relatedY && row.reviewLink)) a.append(el('p','Bu dosyaya benzer Y/T fişi var. Eşleşme kesin değil; ilâmı ve tâli kararı ayrıca kontrol edin.','small'));
  const details=el('details',null,'conviction-detail');details.open=!row.page; details.append(el('summary','İlâm ve infaz bilgilerini doğrula'));
  const controls=el('div','','grid');details.append(controls); a.append(details);
  const x={}; const f=(key,label,type,value,opts)=>x[key]=fields(controls,key,label,type,value,opts);
  f('conflictReviewed','Çelişkili okumalar ilâmdan giderildi mi?','select','',unknown([['yes','Evet, bu fişin alanları ilâmdan doğrulandı']]));
  x.conflictReviewed.parentElement.hidden=!row.dataConflict;
  f('displayLaw','Kanun numarası','text',row.law||'');x.displayLaw.inputMode='numeric';x.displayLaw.maxLength=5;
  f('displayArticles','Madde ve fıkralar (yalnız kodlar)','text',row.articles?.join(' ')||'');x.displayArticles.maxLength=100;
  f('first','Önceki suç tarihi (ilâmdan)','date',row.first);
  f('judgement','Hüküm tarihi (kanun yolu eşiği için)','date',row.judgement||'');
  f('finality','Kesinleşme tarihi (ilâmdan)','date',row.last);
  f('status','Kesin mahkûmiyetin hukuki durumu','select','',unknown([['valid','Geçerli kesin mahkûmiyet'],['not-conviction','Geçerli kesin mahkûmiyet değil'],['special','Tâli karar / erteleme / belirsiz']]));
  f('age','Önceki suç tarihinde yaş','select','',unknown([['adult','18 yaş ve üzeri'],['under18','18 yaşından küçük']]));
  f('nature','Önceki fiilin niteliği','select','',unknown([['intentional','Kasıtlı'],['possibleIntent','Olası kast'],['negligent','Taksirli'],['consciousNegligence','Bilinçli taksir'],['military','Sırf askerî olduğu ilâmdan doğrulandı']]));
  f('regime','Mahkemenin ülkesi','select','',unknown([['domestic','Türkiye'],['foreign','Yabancı ilâm / uyarlama']]));
  f('foreignCategory','Yabancı ilâmın TCK m.58/4 kapsamı','select','',unknown([['listed','Kanundaki istisna listesinde; eşdeğerlik incelenecek'],['excluded','İstisna listesi dışında olduğu ilâmdan doğrulandı']]));
  f('adapt191','Eski TCK 191: 6545 geçişi ve uyarlama','select','',unknown([['yes','İlâm ve gerekli uyarlama/geçiş uygulaması doğrulandı'],['no','Uyarlama veya geçiş durumu belirsiz']]));
  f('recStatus','Önceki hükümde tekerrür uygulaması','select','',unknown([['applied58-6-7','İlâmda m.58/6–7 gerçekten uygulanmış'],['only58-9','Yalnız m.58/9 / özel infaz rejimi'],['none','Uygulanmamış']]));
  f('chainVerified','İkinci tekerrür için önceki zincir','select','',unknown([['yes','Önceki ilâmlar ve kesinleşme sırası ayrı doğrulandı'],['no','Zincir verisi belirsiz veya uygun değil']]));
  f('fineAmount','Doğrulanmış adlî para cezası (ağırlık karşılaştırması, Örn. 1.250,50)','text','');
  x.fineAmount.inputMode='decimal';x.fineAmount.maxLength=18;
  f('lawVersion','Uygulanacak hukuk','select','',unknown([['current','5237 TCK m. 58, özel durum yok'],['old','Eski/özel kanun veya lehe kanun incelemesi']]));
  f('penalty','Cezanın türü','select',row.penalty,unknown([['prison','Süreli hapis'],['fine','Adlî para cezası'],['other','Diğer / birden çok yaptırım']]));
  for(const [k,l] of [['years','Yıl'],['months','Ay'],['days','Gün']]) f(k,'Hapis süresi: '+l,'number',row.penalty==='prison'?String(row.durations[k]):'');
  f('fineBasis','Para cezası nasıl kuruldu?','select','',unknown([['direct','Doğrudan para cezası'],['converted','Hapisten çevrilen adlî para cezası']]));
  f('fineUnappealable','Para cezasında kanun yolu (ilâmdan)','select','',unknown([['yes','Kanunen kesin olduğu doğrulandı'],['no','Kanun yoluna açık olduğu doğrulandı'],['actual-appeal','Başvuru / kanun yolu kararı belgelendi'] ]));
  f('fineSpecial','Özel durum: eski usul, bozma/yeni hüküm veya birden fazla yaptırım','select','',unknown([['yes','Var / uzman incelemesi gerekir'],['no','Yok, ilâmdan doğrulandı']]));
  f('execution','Yeni suç tarihindeki infaz durumu','select','',unknown([['completed','Tam infaz tarihi belgeli'],['not-complete','Yeni fiilde infaz tamamlanmamış, belgeli']]));
  f('executionCheckedOn','Tamamlanmamış infazın doğrulandığı yeni fiil tarihi','date','');
  f('executed','Tam infaz bitişi (Y fişi / belge)','date','');
  const confirm=el('label',null,'confirm');const box=el('input');box.type='checkbox';box.autocomplete='off';confirm.append(box,document.createTextNode('İlâmı ve infaz belgelerini kontrol ettim; varsa tâli kararın ve eşleşmelerin etkisini değerlendirdim.'));details.append(confirm);
  const readPrior=()=>{
    const prior={kind:'C',ordinal:row.ordinal,confirmed:box.checked,conflict:!!row.dataConflict};
    for(const [k,v] of Object.entries(x))prior[k]=v.type==='number'?(v.value===''?NaN:Number(v.value)):v.value;
    prior.conflictReviewed=prior.conflictReviewed==='yes';
    return prior;
  };
  a.readPrior=readPrior;
  a.invalidateConflict=()=>{box.checked=false;x.conflictReviewed.value=''};
  const update=()=>{
    const act=getAct();
    x.conflictReviewed.parentElement.hidden=!row.dataConflict;
    const tag191=x.displayLaw.value==='5237'&&/(?:^|\s)191(?:[/,\s]|$)/.test(x.displayArticles.value);
    for(const f of ['fineAmount','fineBasis','fineUnappealable','fineSpecial']) x[f].parentElement.hidden=x.penalty.value!=='fine';
    x.judgement.parentElement.hidden=x.penalty.value!=='fine'&&!tag191;
    x.adapt191.parentElement.hidden=!tag191||(valid(x.judgement.value)&&x.first.value>='2014-06-28'&&x.judgement.value>='2014-06-28');
    x.foreignCategory.parentElement.hidden=x.regime.value!=='foreign';
    for(const f of ['years','months','days'])x[f].parentElement.hidden=x.penalty.value!=='prison';
    x.executionCheckedOn.parentElement.hidden=x.execution.value!=='not-complete';x.executed.parentElement.hidden=x.execution.value!=='completed';
    x.chainVerified.parentElement.hidden=x.recStatus.value!=='applied58-6-7';
    const p=readPrior();
    const verdict=act.id===row.ordinal?{level:'review',reason:'Bu fiş karşılaştırmada sonraki fiil olarak seçildi; kendi kendisine dayanak olmaz.'}:priorVerdict(p,act);
    if(!p.confirmed&&verdict.next)details.querySelector('summary').textContent='Sıradaki doğrulama: '+verdict.next;
    else details.querySelector('summary').textContent='İlâm ve infaz bilgilerini doğrula';
    badge.textContent=verdict.provisional&&verdict.level==='no'?'Okunan tarihe göre dayanak görünmüyor':level[verdict.level];badge.className='badge '+verdict.level;reason.textContent=verdict.reason+(verdict.end?' Sınır tarihi: '+dt(verdict.end)+'.':'')+(verdict.secondReview?' İkinci tekerrür zinciri belgelendi; derece ayrıca incelenir.':verdict.secondEvidenceMissing?' İkinci tekerrür işareti var, ancak önceki ilâm zinciri doğrulanmadı. İkinci derece önerilmez.':'');
  };
  controls.addEventListener('input',()=>{
    x.fineAmount.value=x.fineAmount.value.replace(/[^0-9.,]/g,'');
    x.displayLaw.value=x.displayLaw.value.replace(/[^0-9]/g,'');
    x.displayArticles.value=x.displayArticles.value.replace(/[^0-9a-zçğıöşüA-ZÇĞİÖŞÜ/,-\s]/g,'');
    const codes=x.displayArticles.value.trim();
    showOffense(x.displayLaw.value,/^(?:\d{1,3}(?:\/[0-9A-Za-zÇĞİÖŞÜçğıöşü,-]+)?\s*)+$/.test(codes)?codes:'');
    box.checked=false;
    if(Number(byId('comparison-source').value)===row.ordinal)byId('new-191').value='';
    updateAll();
  });
  box.addEventListener('change',updateAll);
  a.updateVerdict=update;
  if(row.articles?.some(code=>/^51(?:[/,-]|$)/.test(code)) || !row.page){
    const b=el('button','TCK 51 erteleme kaydını ayrı ekle');b.type='button';
    b.addEventListener('click',()=>addManual('notice',{suggestC:row.ordinal,noticeType:'tck51'}));details.append(b);
  }
  return a;
}
function priorVerdict(p,act){
  return p.confirmed?evaluate(p,act):provisionalPrior(p,act);
}
function drawTargeted(articles,act){
  const date=valid(act.date);
  const plausible=date&&articles.some(a=>{
    const p=a.readPrior?.();return p&&p.ordinal!==act.id&&valid(p.first)&&valid(p.finality)&&p.finality<act.date&&p.first<=p.finality&&priorVerdict(p,act).level!=='no';
  });
  const notices=articles.map(a=>a.readNotice?.()).filter(d=>d&&d.type);
  const noticeInRange=notices.some(d=>d.confirmed&&d.state==='active'&&valid(d.start)&&valid(d.end)&&d.start<act.date&&d.end>act.date);
  byId('need-nature').hidden=!!act.id;
  byId('need-age').hidden=!date||!plausible;
  byId('need-judgment').hidden=!date||!noticeInRange;
  byId('need-191').hidden=!date||!notices.some(d=>d.type==='tck191'&&d.confirmed&&valid(d.start)&&valid(d.end)&&d.start<act.date&&d.end>act.date);
  byId('targeted-note').textContent=date?'Ön tarama tarih sırasına bakar. Her kararın sıradaki gerekli doğrulaması fişin altında yer alır; belirsiz alanları varsaymayın.':'İlk olarak yalnız yeni fiilin suç tarihini girin. Gerekli diğer alanlar doğrulama ilerledikçe görünür.';
}
function drawOverview(){
  const articles=[...list.children], act=getAct();
  byId('selected-date-tr').textContent=valid(byId('new-date').value)?'Seçilen tarih: '+dt(byId('new-date').value):'Gün.Ay.Yıl (GG.AA.YYYY)';
  byId('new-date').parentElement.hidden=!!act.id;byId('manual-offense').hidden=!!act.id;drawTargeted(articles,act);
  byId('comparison-note').textContent=act.id?(act.date?'Seçilen sonraki C fişi '+act.id+' · '+dt(act.date)+'.':'Sonraki C fişi '+act.id+' için doğrulanmış ilâm bilgileri bekleniyor.'):'Elle girilen fiil için kasten yeni suç incelemesinde kesinleşme statüsünü de belirtin.';
  const linked=new Map(articles.map(a=>[a.row.ordinal,a.readLink?.()]).filter(([,id])=>id));
  const timeline=byId('chronology');
  const order=articles.map(a=>{
    const p=a.readPrior?.(), n=a.readNotice?.();
    return {a,row:a.row,date:p?.first||n?.finality||a.row.last||a.row.first||'',verified:!!(p?.confirmed||n?.confirmed)};
  }).sort((x,y)=>(x.date||'9999').localeCompare(y.date||'9999')||x.row.ordinal-y.row.ordinal);
  const items=order.map(x=>{
    const {row,date,verified}=x;
    const li=el('li');
    const target=el('a','Fiş '+row.ordinal+' · '+ty[row.kind]);target.href='#fis-'+row.ordinal;
    const rawDate=el('span',date?' · '+dt(date)+(verified?' · teyitli':' · okunmuş aday tarih'):' · tarih belirsiz','timeline-date');
    const related=linked.get(row.ordinal);
    const children=[...linked].filter(([,id])=>id===row.ordinal).map(([i])=>i);
    const relation=related?' · Belgede doğrulanan bağlantı: C fişi '+related:children.length?' · Doğrulanan ilişkili fişler: '+children.join(', '):'';
    li.append(target,rawDate,document.createTextNode(relation));return li;
  });
  timeline.replaceChildren(...items);
  const pairs=byId('pairs');pairs.replaceChildren();
  if(!act.id&&!act.date)return;
  const priors=articles.map(a=>a.readPrior?.()).filter(Boolean);
  const relevant=act.id?pairCandidates(priors,act.id):priors.filter(p=>!p.confirmed||!valid(p.first)||p.first<=act.date);
  pairs.append(el('h3',act.id?'Seçili sonraki fişe göre önceki C kayıtları':'Girilen yeni fiile göre C kayıtları'));
  if(!relevant.length){pairs.append(el('p','Bu karşılaştırmada listelenecek önceki C fişi bulunmadı. Bu sonuç sicil yokluğu anlamına gelmez.'));return}
  const ul=el('ul',null,'pairlist');
  for(const p of relevant){
    const v=priorVerdict(p,act),li=el('li'),a=el('a','C fişi '+p.ordinal);a.href='#fis-'+p.ordinal;
    li.append(a,document.createTextNode(' · '+level[v.level]+' · '+v.reason+(v.secondReview?' İkinci tekerrür zinciri belgelendi; derece ayrıca incelenir.':v.secondEvidenceMissing?' İkinci tekerrür için önceki ilâm zinciri henüz doğrulanmadı.':'')));ul.append(li);
  }
  pairs.append(ul);
}
function drawSummary(){
 const act=getAct(), articles=[...list.children], bins={possible:[],notice:[],review:[],no:[],prePossible:[],preNotice:[]};
 const add=(key,a,v,notice=false)=>bins[key].push({n:a.row.ordinal,v,notice,key});
 for(const a of articles){
   const p=a.readPrior?.(), n=a.readNotice?.();
   if(p&&p.ordinal!==act.id){
     const v=priorVerdict(p,act);
     add(v.level==='no'&&!v.provisional?'no':v.level==='possible'&&!v.provisional?'possible':v.dateCandidate?'prePossible':'review',a,v);
   }
   if(n){
     const v=screenNotice(n,act), row=a.row;
     const provisionalHagb=v.level==='review'&&n.type==='hagb'&&n.reported!=='yes'&&n.state!=='closed'&&valid(act.date)&&
       ((valid(n.start)&&valid(n.end)&&n.start<act.date&&act.date<n.end)||(!n.confirmed&&row.hagb&&valid(row.judgement)&&row.judgement<act.date));
     if(v.level==='possible')add('notice',a,v,true);
     else add(v.level==='no'?'no':provisionalHagb?'preNotice':'review',a,provisionalHagb?{level:'review',reason:'HAGB kaydı okundu. İhbar için kesinleşme, denetim dönemi ve yeni hüküm doğrulanmalı.'}:v,true);
   }
 }
 const cards=byId('overview-counts'), labels={possible:'Tekerrür adayı',notice:'İhbar adayı',review:'İnceleme'};
 if(!cards.children.length)for(const [k,label] of Object.entries(labels)){
   const item=el('button',null,'metric '+k);item.type='button';item.dataset.bucket=k;
   item.append(el('strong','0'),el('span',label),el('small',null,'pre-count'));item.addEventListener('click',()=>{summaryFilter=summaryFilter===k?'':k;drawSummary()});cards.append(item);
 }
 const provisional={possible:bins.prePossible,notice:bins.preNotice,review:[]};
 for(const item of cards.children){
   const k=item.dataset.bucket, pending=provisional[k].length;
   item.firstElementChild.textContent=String(bins[k].length+pending);
   item.lastElementChild.textContent=(k==='review'||!pending)?'':(bins[k].length+' teyitli · '+pending+(k==='possible'?' tarih adayı':' HAGB kontrolü'));
   item.classList.toggle('with-provisional',!!pending);
   item.setAttribute('aria-pressed',String(summaryFilter===k));
 }
 const renderReasons=(target,cases,empty)=>{
   target.replaceChildren();
   if(!cases.length){target.append(el('p',empty,'small'));return}
   const ul=el('ul',null,'overview-list');
   for(const r of cases){
     const label=r.key==='prePossible'?'Tarih adayı · doğrulanmadı':r.key==='preNotice'?'HAGB kaydı · ihbar kontrolü':r.notice?'İhbar incelemesi':(r.v.provisional&&r.v.level==='no'?'Tarih doğrulaması':level[r.v.level]||'İnceleme');
     const li=el('li'),link=el('a',`Fiş ${r.n} · ${label}`);link.href='#fis-'+r.n;
     const reason=r.v.next?'Sıradaki kontrol: '+r.v.next+'. '+r.v.reason:r.v.reason;
     li.append(link,document.createTextNode(' · '+reason));ul.append(li);
   }
   target.append(ul);
 };
 const reasonTarget=byId('overview-reasons'), selected=summaryFilter?[...bins[summaryFilter],...provisional[summaryFilter]]:[...bins.possible,...bins.notice,...bins.prePossible,...bins.preNotice,...bins.review].slice(0,4);
 renderReasons(reasonTarget,selected,articles.length?'Bu grupta gösterilecek kayıt yok.':'Belge okunduğunda özet burada görünür.');
 byId('excluded-wrap').hidden=!bins.no.length;
 byId('excluded-title').textContent='Elenen kayıtlar ve gerekçeleri ('+bins.no.length+')';
 renderReasons(byId('excluded-reasons'),bins.no,'Doğrulamayla elenen kayıt yok.');
 return bins;
}
function updateAll(){drawOverview();drawSummary();for(const a of list.children)a.updateVerdict?.();drawBands();refreshDrafts()}
function render(){list.replaceChildren(...rows.map(renderRow));refreshChoices();updateAll()}
for(const id of nextFields)byId(id).addEventListener('input',()=>{
 if(['new-date','new-nature'].includes(id)){byId('new-judgment').value='';byId('new-191').value=''}
 updateAll();
});
byId('comparison-source').addEventListener('change',()=>{byId('new-191').value='';updateAll()});
byId('clear').addEventListener('click',()=>{fresh(true);status.textContent='Oturum temizlendi.'});
byId('demo').addEventListener('click',()=>{fresh(true);demoCase=true;parsePages(synthetic,'Kurgusal örnek.',[],'Kurgusal');});
function addManual(kind,opts={}){
 if(rows.length>=250){status.textContent='Oturum 250 fiş sınırına ulaştı.';return}
 const row={kind,ordinal:rows.length+1,durations:{},...opts};
 rows.push(row);const a=renderRow(row);list.append(a);refreshChoices();drawScanLog();updateAll();a.querySelector('summary')?.focus();
}
byId('manual').addEventListener('click',()=>addManual('C'));
byId('manual-notice').addEventListener('click',()=>addManual('notice'));
async function ocrCanvas(canvas,page,low,version,meta) {
  if(version!==contextVersion||!ocrReady||!ocrEngine)throw Error('OCR_REQUIRED');
  status.textContent='Sayfa '+page+' görüntüden cihaz içinde okunuyor…';
  ocrBusy=true;
  try{
    const r=await ocrEngine.read(canvas);
    if(version!==contextVersion)throw Error('CANCELLED');
    if(r.text.length>200000)throw Error('LIMIT');
    meta.push({page,confidence:r.confidence,low});return r.text;
  } finally {if(version===contextVersion)ocrBusy=false;canvas.width=0;canvas.height=0;}
}
async function pdfPages(doc,version,meta,force,rotation) {
  const pages=[];
  for(let i=1;i<=doc.numPages;i++){
    if(version!==contextVersion) throw new Error('CANCELLED');
    const page=await doc.getPage(i);
    let text='',y=null;
    if(!force){
      const content=await page.getTextContent({includeMarkedContent:false});
      for(const item of content.items){
        if(typeof item.str!=='string') continue;
        const yy=item.transform?.[5]; if(y!=null&&yy!=null&&Math.abs(y-yy)>2) text+='\n';
        text+=item.str+(item.hasEOL?'\n':' '); y=item.hasEOL?null:yy;
        if(text.length>200000)throw new Error('LIMIT');
      }
    }
    if(force||text.trim().length<20) {
      if(!ocrReady){
        if(!text.trim())meta.missing=(meta.missing||0)+1;
      }else{
        if(meta.length>=8)throw Error('OCR_PAGE_LIMIT');
        const rotate=((page.rotate||0)+rotation)%360;
        const raw=page.getViewport({scale:1,rotation:rotate});
        const size=ocrTools.clippedSize(raw.width*3,raw.height*3);
        const viewport=page.getViewport({scale:size.width/raw.width,rotation:rotate});
        const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
        const canvasContext=canvas.getContext('2d',{alpha:false});
        if(!canvasContext)throw Error('CANVAS');
        try{
          await page.render({canvas,canvasContext,viewport,background:'white'}).promise;
          text=await ocrCanvas(canvas,i,size.low,version,meta);
        }finally{canvas.width=0;canvas.height=0}
      }
    }
    pages.push(text);
    page.cleanup();
  }
  return pages;
}
for(const picker of [file,byId('photo-file')])picker.addEventListener('change',()=>{
  const selected=picker.files?.[0];
  if(picker!==file)picker.value='';
  if(!selected)return;
  if((rows.length||scanLog.length)&&!demoCase){casePrompt({file:selected});return;}
  void readFile(selected);
});
byId('case-cancel').addEventListener('click',()=>{casePrompt(null);file.value='';status.textContent='Belge eklenmedi.'});
byId('case-new').addEventListener('click',()=>{fresh(true);status.textContent='Yeni dosya açıldı. Önceki kayıtlar silindi. Belgeyi yeniden seçin; fotoğraf için okuyucuyu hazırlayın.'});
byId('case-append').addEventListener('click',()=>{
  const p=pendingCase;casePrompt(null);
  if(p?.camera){void startCamera();return}
  if(p?.file)void readFile(p.file);
});
async function readFile(selected){
  beginRead();
  if(!selected){status.textContent='Belge seçilmedi.';return}
  if(navigator.serviceWorker?.controller){status.textContent='Yalıtım doğrulanmadı: Servis çalışanı etkin. Belge okunmadı.';file.disabled=true;return}
  if(selected.size>10*1024*1024){status.textContent='Dosya sınırı 10 MB; belge okunmadı.';return}
  const version=contextVersion;
  const force=byId('ocr-force').checked,rotation=Number(byId('ocr-rotation').value)||0;
  status.textContent='Belge tarayıcınızda okunuyor…';
  let task,bytes,pages,meta=[];
  try{
    bytes=new Uint8Array(await selected.arrayBuffer());
    if(version!==contextVersion)return;
    const format=ocrTools?.inputFormat(bytes) || (new TextDecoder('ascii').decode(bytes.subarray(0,5)).startsWith('%PDF-')?'pdf':'');
    if(format.startsWith('image/')){
      if(!ocrReady||!ocrEngine)throw Error('OCR_REQUIRED');
      const dimensions=ocrTools.imageDimensions(bytes,format);
      if(!dimensions||dimensions.width*dimensions.height>40000000)throw Error('DIMENSIONS');
      const blob=new Blob([bytes],{type:format});
      const image=await createImageBitmap(blob);
      try {
        if(version!==contextVersion)return;
        const {canvas,low}=ocrTools.imageCanvas(image,image.width,image.height,rotation);
        pages=[await ocrCanvas(canvas,1,low,version,meta)];
      }finally{image.close()}
      if(version===contextVersion)parsePages(pages,'Fotoğraf cihazınızda işlendi.',meta,'Fotoğraf');
      return;
    }
    if(format!=='pdf')throw Error('NOT_PDF');
    const pdf=await pdfModule();
    if(version!==contextVersion)return;
    task=pdf.getDocument({
      data:bytes, worker:ocrReady?pdfWorker:undefined, useWasm:false, isEvalSupported:false, useSystemFonts:false, disableFontFace:true,
      disableAutoFetch:true,disableRange:true,disableStream:true,enableXfa:false,stopAtErrors:true,
      useWorkerFetch:false,
    });
    activeTask=task;
    task.onPassword=()=>{void task.destroy().catch(()=>{});if(version===contextVersion)status.textContent='Parolalı PDF desteklenmiyor.';};
    const doc=await task.promise;
    if(doc.numPages>30)throw new Error('LIMIT');
    pages=await pdfPages(doc,version,meta,force,rotation);
    if(version!==contextVersion)return;
    if(!pages.some(x=>x.trim().length>=20)&&!meta.length){status.textContent='Okunabilir metin katmanı bulunmadı. Taranmış PDF için fotoğraf ve tarama okuyucusunu hazırlayıp yeniden seçin.';return}
    if(meta.missing&&!ocrReady){parsePages(pages,'Belge kısmen okundu; metinsiz '+meta.missing+' sayfa için OCR’yi açın.',meta);return}
    parsePages(pages,'Belge cihazınızda işlendi.',meta);
  }catch(e){
    if(version!==contextVersion||status.textContent==='Parolalı PDF desteklenmiyor.')return;
    const msgs={'OCR_PAGE_LIMIT':'Tek işlemde en çok 8 taranmış sayfa okunur; belgeyi bölün veya elle inceleyin.','LIMIT':'Belge sayfa, fiş veya metin sınırını aştı.','NOT_PDF':'Geçerli PDF başlığı veya desteklenen JPG/PNG/WebP biçimi bulunamadı.','OCR_REQUIRED':'Önce cihaz içi fotoğraf ve tarama okuyucusunu hazırlayın.','DIMENSIONS':'Görüntü 40 megapiksel sınırını aştı veya boyutu doğrulanamadı.'};
    status.textContent=msgs[e.message]||'Belge okunamadı. Dosya biçimini, tarayıcı uyumluluğunu ve görüntü kalitesini kontrol edin. Gerekirse elle girin.';
    if(e.message==='OCR_STOP'||e.message==='OCR_ENGINE')resetOcr();
  }finally{
    if(bytes?.byteLength)bytes.fill(0);
    pages?.fill('');
    if(task){await task.destroy().catch(()=>{});if(activeTask===task)activeTask=null;}
  }
}
const SVG='http://www.w3.org/2000/svg';
function svg(tag,attrs,text=''){
  const node=document.createElementNS(SVG,tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
  if(text)node.textContent=text;
  return node;
}
function drawBands(){
  const overlay=byId('camera-overlay'), canvas=byId('camera-canvas');
  if(byId('camera-frozen').hidden||!canvas.width||!canvas.height)return;
  const w=canvas.width,h=canvas.height;overlay.replaceChildren();overlay.setAttribute('viewBox','0 0 '+w+' '+h);
  const act=getAct();
  for(const b of cameraBands){
    const r=rows.find(x=>x.ordinal===b.ordinal);
    let state='no', suffix='kayıt';
    const weak=b.confidence==null||b.confidence<65||cameraConfidence==null||cameraConfidence<65;
    if(!r||weak)continue; // no guessed frame on sparse/uncertain OCR
    if(b.kind==='C'){
      if(act.id===r.ordinal){state='no';suffix='sonraki fiil'}
      else{
        const p=getPrior(r.ordinal), verdict=p?priorVerdict(p,act):{level:'review'};
        state=verdict.level;
        suffix=state==='possible'?'tekerrür adayı':verdict.dateCandidate?'tarih ön adayı':state==='review'?'elle incele':'dayanak görünmüyor';
        if(state==='possible'&&!verdict.provisional)cameraBeep('possible',r.ordinal);
      }
    }else if(b.kind==='T'){
      const card=[...list.children].find(a=>a.row.ordinal===r.ordinal);
      const d=card?.readNotice?.(), verdict=d?screenNotice(d,act):null;
      if(verdict?.level==='possible'){state='notice';suffix='ihbar adayı';cameraBeep('notice',r.ordinal)}
      else{state='review';suffix='tâli karar · doğrula'}
    }else suffix='yerine getirme';
    const label=b.kind+' · '+suffix;
    const node=svg(r?'a':'g',{class:state,'aria-label':label+(r?' · fiş '+r.ordinal:'')});
    if(r)node.setAttribute('href','#fis-'+r.ordinal);
    const x=b.geometry.x*w,y=b.geometry.y*h,bw=b.geometry.w*w,bh=b.geometry.h*h;
    const size=Math.max(12,Math.round(w*.030)), tagH=size*1.38;
    const tagW=Math.min(w-10,Math.max(size*3,size*(label.length*.59+1)));
    const tagX=Math.min(x,w-tagW),tagY=Math.max(0,y-tagH);
    node.append(svg('rect',{class:'band',x,y,width:bw,height:bh,rx:size*.1}),
      svg('rect',{class:'labelbg',x:tagX,y:tagY,width:tagW,height:tagH,rx:size*.12}),
      svg('text',{x:tagX+size*.38,y:tagY+size*1.035,'font-size':size},label));
    overlay.append(node);
  }
}
function resetDrafts(){
  draftEligible.clear();noticeEligible.clear();noticeForms.clear();
  byId('notice-draft-refs').replaceChildren();
  for(const id of ['draft-degree','draft-prison','draft-court','draft-esas','draft-karar'])byId(id).value='';
  byId('draft-prior').replaceChildren(el('option','Seçilmedi'));byId('draft-prior').options[0].value='';
  byId('draft-confirm-rec').checked=false;byId('draft-confirm-second').checked=false;byId('draft-confirm-notices').checked=false;
  byId('draft-rank').textContent='Derece ve doğrulanmış fişler bekleniyor.';
  byId('draft-second-wrap').hidden=true;
  for(const id of ['rec','notice','all'])byId('draft-'+id+'-state').textContent='';
  byId('draft-omitted').replaceChildren();
  invalidateDraft('rec');invalidateDraft('notice');
}
function updateCombined(){
  const rec=draftReady.rec&&byId('draft-rec-output').value.trim(), notice=draftReady.notice&&byId('draft-notice-output').value.trim();
  byId('draft-all-output').value=[rec&&'TEKERRÜR TASLAĞI\n'+rec,notice&&'İHBAR / BİLDİRİM TASLAĞI\n'+notice].filter(Boolean).join('\n\n');
  byId('draft-all-copy').disabled=!(rec||notice);
}
function invalidateDraft(which){
  draftReady[which]=false;byId('draft-'+which+'-output').value='';
  byId('draft-'+which+'-copy').disabled=true;updateCombined();
}
function rankNow(){
  const act=getAct(), priors=[...list.children].map(a=>a.readPrior?.()).filter(p=>p&&p.ordinal!==act.id);
  const rank=rankEligible(priors.map(p=>({prior:p,verdict:priorVerdict(p,act)})),byId('draft-degree').value);
  byId('draft-second-wrap').hidden=byId('draft-degree').value!=='second';
  byId('draft-rank').textContent=rank.reason+(rank.stage==='unique'?' Uygun en ağır seçim: C fişi '+rank.ordinal+'.':rank.ordinals?.length?' İnceleme gerektiren fişler: '+rank.ordinals.join(', ')+'.':'');
  const choice=byId('draft-prior');const old=choice.value;
  choice.replaceChildren(el('option','Seçilmedi'));choice.options[0].value='';
  for(const [id] of draftEligible){
    const item=el('option','C fişi '+id+(rank.ordinal===id?' · doğrulanmış en ağır':''));
    item.value=String(id);choice.append(item);
  }
  choice.value=[...choice.options].some(o=>o.value===old)?old:'';
  return rank;
}
function noticeRefForm(a,d){
  const wrap=el('fieldset'), id=a.row.ordinal;
  wrap.append(el('legend','Fiş '+id+' · '+({hagb:'HAGB',tck51:'TCK 51',tck191:'TCK 191'})[d.type]));
  const group=el('div',null,'grid');wrap.append(group);
  const pre=possibleDraftRef(a.row);
  const x=d.type==='tck191'?{
    office:fields(group,'office','İlgili Cumhuriyet başsavcılığı','text'),
    investigation:fields(group,'investigation','Soruşturma numarası','text'),
    deferral:fields(group,'deferral','Erteleme karar numarası','text'),
  }:{
    court:fields(group,'court','İlâmı veren mahkeme','text',pre?.court||''),
    esas:fields(group,'esas','Esas numarası','text',pre?.esas||''),
    karar:fields(group,'karar','Karar numarası','text',pre?.karar||''),
  };
  for(const [k,v] of Object.entries(x))v.maxLength=['court','office'].includes(k)?100:13;
  const label=el('label',null,'confirm'),check=el('input');check.type='checkbox';check.autocomplete='off';
  label.append(check,document.createTextNode('Kurum ve numaraları ilgili dosyadan doğruladım.'));wrap.append(label);
  wrap.addEventListener('input',e=>{invalidateDraft('notice');if(group.contains(e.target)){check.checked=false;byId('draft-confirm-notices').checked=false;}}); 
  return {wrap,type:d.type,get:()=>({refConfirmed:check.checked,ref:Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v.value]))})};
}
function refreshDrafts(){
  invalidateDraft('rec');invalidateDraft('notice');
  byId('draft-rec-state').textContent='';byId('draft-notice-state').textContent='';byId('draft-all-state').textContent='';
  byId('draft-omitted').replaceChildren();
  byId('draft-confirm-rec').checked=false;byId('draft-confirm-second').checked=false;byId('draft-confirm-notices').checked=false;
  const act=getAct();draftEligible.clear();noticeEligible.clear();
  const listOfNotices=[...list.children].filter(a=>a.readNotice);
  for(const a of list.children){
    const p=a.readPrior?.();
    if(p&&p.ordinal!==act.id){const v=priorVerdict(p,act);if(v.level==='possible'&&!v.provisional)draftEligible.set(p.ordinal,{p,v,row:a.row})}
  }
  for(const a of listOfNotices){
    const d=a.readNotice(),v=screenNotice(d,act);
    if(v.level==='possible'&&['hagb','tck51','tck191'].includes(d.type)&&d.reported==='no'){
      noticeEligible.set(a.row.ordinal,{a,d,v});
      if(noticeForms.get(a.row.ordinal)?.type!==d.type)noticeForms.set(a.row.ordinal,noticeRefForm(a,d));
    }
  }
  for(const id of noticeForms.keys())if(!noticeEligible.has(id))noticeForms.delete(id);
  const refs=byId('notice-draft-refs');
  refs.replaceChildren(...[...noticeForms].sort(([x],[y])=>x-y).map(([,m])=>m.wrap));
  if(!noticeEligible.size)refs.append(el('p','Tüm koşulları doğrulanmış ihbar adayı yok.','small'));
  const omitted=listOfNotices.length-noticeEligible.size;
  if(omitted)refs.append(el('p',omitted+' tâli/denetim kaydı koşul, tür, süre veya önceki bildirim nedeniyle şimdilik taslağa alınmadı.','small'));
  const old=byId('draft-prior').value;rankNow();
  if(old&&!draftEligible.has(Number(old)))for(const id of ['draft-court','draft-esas','draft-karar'])byId(id).value='';
}
byId('draft-prior').addEventListener('change',()=>{
  const n=Number(byId('draft-prior').value), item=draftEligible.get(n),r=item&&possibleDraftRef(item.row);
  for(const [k,id] of Object.entries({court:'draft-court',esas:'draft-esas',karar:'draft-karar'}))byId(id).value=r?.[k]||'';
});
byId('rec-draft-inputs').addEventListener('input',()=>{byId('draft-confirm-rec').checked=false;byId('draft-confirm-second').checked=false;invalidateDraft('rec');rankNow()});
for(const [which,id] of [['rec','draft-confirm-rec'],['rec','draft-confirm-second'],['notice','draft-confirm-notices']])byId(id).addEventListener('change',()=>invalidateDraft(which));
byId('draft-rec-build').addEventListener('click',()=>{
  const selected=Number(byId('draft-prior').value), rank=rankNow(), degree=byId('draft-degree').value;
  const item=draftEligible.get(selected);
  const d=draftRecidivism({selected,rank,degree,verdict:item?.v,prison:byId('draft-prison').value,confirmed:byId('draft-confirm-rec').checked,confirmSecond:byId('draft-confirm-second').checked,ref:{court:byId('draft-court').value,esas:byId('draft-esas').value,karar:byId('draft-karar').value}});
  invalidateDraft('rec');
  if(!d.ok){byId('draft-rec-state').textContent=d.reason;return}
  byId('draft-rec-output').value=d.text;draftReady.rec=true;
  byId('draft-rec-copy').disabled=false;byId('draft-rec-state').textContent='Taslak hazır; son kontrol sizde.';updateCombined();
});
byId('draft-notice-build').addEventListener('click',()=>{
  const rowsForDraft=[...list.children].filter(a=>a.readNotice).map(a=>{
    const d=a.readNotice(),act=getAct(),v=screenNotice(d,act);
    return {...d,ordinal:a.row.ordinal,verdict:v,...noticeForms.get(a.row.ordinal)?.get()};
  });
  const d=draftAllNotices({items:rowsForDraft,judgment:getAct().judgment,confirmed:byId('draft-confirm-notices').checked});
  invalidateDraft('notice');
  byId('draft-omitted').replaceChildren(...d.omitted.map(x=>el('li',x)));
  if(!d.ok){byId('draft-notice-state').textContent=d.reason;return}
  byId('draft-notice-output').value=d.text;draftReady.notice=true;
  byId('draft-notice-copy').disabled=false;byId('draft-notice-state').textContent='Toplu taslak hazır. Eksik veya uygun olmayan fişler dahil edilmedi.';updateCombined();
});
for(const kind of ['rec','notice'])byId('draft-'+kind+'-output').addEventListener('input',()=>{
  byId('draft-'+kind+'-copy').disabled=!(draftReady[kind]&&byId('draft-'+kind+'-output').value.trim());updateCombined();
});
for(const kind of ['rec','notice','all'])byId('draft-'+kind+'-copy').addEventListener('click',async()=>{
  const output=byId('draft-'+kind+'-output'), state=byId('draft-'+kind+'-state'), version=contextVersion;
  if(byId('draft-'+kind+'-copy').disabled||!output.value.trim())return;
  try{
    if(!navigator.clipboard?.writeText)throw Error('CLIPBOARD');
    await navigator.clipboard.writeText(output.value);
    if(version===contextVersion)state.textContent='Taslak cihaz panosuna kopyalandı.';
  }catch{
    if(version!==contextVersion)return;
    output.focus();output.select();state.textContent='Otomatik kopyalama kullanılamadı; metin seçildi. Cihazınızın Kopyala komutunu kullanın.';
  }
});
function cameraDate(){
 const input=byId('new-date');
 if(valid(input.value)&&!input.parentElement.hidden)return true;
 status.textContent='Kamerayı açmadan önce yeni suç tarihini girin. Karşılaştırma kaynağı elle girilen fiil olmalı.';
 if(!input.parentElement.hidden)input.focus();return false;
}
byId('camera-start').addEventListener('click',()=>{
 if(!cameraDate())return;
 if(!ocrReady){void prepOcr();return}
 if((rows.length||scanLog.length)&&!demoCase){casePrompt({camera:true});return}
 void startCamera();
});
async function startCamera(){
  if(!cameraDate()||!ocrReady||ocrBusy||cameraPending||cameraStream||activeTask)return;
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||navigator.serviceWorker?.controller){
    byId('camera-state').textContent='Arka kamera burada kullanılamıyor. Fotoğraf dosyası seçebilirsiniz.';return;
  }
  const date=byId('new-date').value,nature=byId('new-nature').value;
  beginRead();byId('new-date').value=date;byId('new-nature').value=nature;const version=contextVersion;cameraPending=true;cameraButton();
  byId('camera-frame').hidden=false;byId('camera-state').textContent='Arka kamera izni bekleniyor. Mikrofon kullanılmaz.';
  let stream=null;
  try{
    stream=await navigator.mediaDevices.getUserMedia(rearOnly);
    if(version!==contextVersion||document.hidden||!cameraPending){stopTracks(stream);return}
    if(!rearStream(stream))throw Error('REAR_ONLY');
    cameraPending=false;cameraStream=stream;
    const video=byId('camera-video');video.srcObject=stream;
    byId('camera-live').hidden=false;
    const [track]=stream.getVideoTracks();
    track.addEventListener('ended',()=>{if(cameraStream===stream){stopCamera();byId('camera-state').textContent='Kamera kapandı. İsterseniz fotoğraf dosyası seçin.'}});
    await video.play();
    if(version!==contextVersion||cameraStream!==stream){stopTracks(stream);return}
    byId('camera-freeze').hidden=false;
    byId('camera-state').textContent='Canlı önizleme. Belgeyi hizalayın, ardından Dondur ve işle’ye dokunun.';
  }catch{
    stopTracks(stream);
    if(version===contextVersion){stopCamera();byId('camera-state').textContent='Arka kamera izni verilmedi veya kamera kullanılamıyor. Fotoğraf dosyası seçebilirsiniz.'}
  }finally{if(version===contextVersion){cameraPending=false;cameraButton()}}
}
byId('camera-stop').addEventListener('click',()=>{nextRead(ocrBusy);byId('camera-state').textContent='Kamera kapalı; görüntü temizlendi. Dosya fişleri bellekte kaldı.'});
byId('camera-freeze').addEventListener('click',async()=>{
  const video=byId('camera-video');
  if(!cameraStream||ocrBusy||!ocrReady||!ocrEngine||video.readyState<2||video.videoWidth<10)return;
  const version=contextVersion;
  const rotation=Number(byId('ocr-rotation').value)||0;
  ocrBusy=true;cameraButton();
  let out;
  try{
    // Copy a single live frame, then stop the tracks before recognition starts.
    const {canvas,low}=ocrTools.imageCanvas(video,video.videoWidth,video.videoHeight,rotation);
    stopCamera(false);
    canvas.id='camera-canvas';canvas.setAttribute('aria-label','Cihazda tutulan dondurulmuş belge görüntüsü');
    byId('camera-canvas').replaceWith(canvas);
    byId('camera-frozen').hidden=false;byId('camera-frame').hidden=false;
    byId('camera-state').textContent='Kamera kapatıldı. Dondurulan bir kare cihazda okunuyor…';
    out=await ocrEngine.read(canvas,true);
    if (version!==contextVersion) return;
    if(out.text.length>200000)throw Error('LIMIT');
    const frameMap=parsePages([out.text],'Kamera karesi cihazınızda işlendi.',[{page:1,confidence:out.confidence,low}],'Kamera');
    cameraConfidence=out.confidence;
    cameraBands=linkBands(makeBands(out.blocks,canvas.width,canvas.height),frameMap);
    drawBands();
    byId('camera-state').textContent=cameraBands.length?'Kamera kapalı. İşaretler ön incelemedir; fiş alanları doğrulandıkça güncellenir.':'Kamera kapalı. Konumu güvenle eşleşen satır bulunmadı; daha net görüntüyle yeniden deneyin veya elle inceleyin.';
  }catch{
    if(version===contextVersion){stopCamera();resetOcr();byId('camera-state').textContent='Kamera karesi okunamadı. Daha net bir fotoğraf seçebilir veya okuyucuyu yeniden hazırlayabilirsiniz.'}
  }finally{
    if(out){out.text='';out.blocks=null}
    if(version===contextVersion){ocrBusy=false;cameraButton()}
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&beepContext){byId('audio-hint').checked=false;byId('audio-state').textContent='Arka planda ses kapatıldı.';stopBeeps();}
  if(document.hidden&&(cameraStream||cameraPending||!byId('camera-frozen').hidden)){
    nextRead(true);byId('camera-state').textContent='Sayfa arka plana geçti; kamera kapandı ve görüntü temizlendi.';
  }
});
navigator.serviceWorker?.addEventListener('controllerchange',()=>{
  if(navigator.serviceWorker.controller){fresh(true);file.disabled=true;byId('ocr-enable').disabled=true;status.textContent='Yalıtım doğrulanmadı: Servis çalışanı etkinleşti. Oturum temizlendi.'}
});
window.addEventListener('pagehide',()=>fresh(true));
updateAll();
cameraButton();
