const [orgs,all,events,audit]=window.gysPanel.data, $=id=>document.getElementById(id), main=$('main'),dlg=$('dlg'),key='657.gys.yeni.v1'
const paths={help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',next:'m9 5 7 7-7 7',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11',building:'M2 9 12 3l10 6H2m3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1'}
function icon(k){return '<svg class="icon '+(k==='next'?'arrow':'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const art=`<svg class="art" viewBox="0 0 500 215" fill="none" stroke="currentColor" stroke-width=".95" aria-hidden="true">
<defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" opacity=".36"/></pattern><g id="col"><path d="M0 0h22v4H0zM2 4h18v4H2zM4 8L2 70h18L18 8zM1 70h20v4H1zM0 74h22v4H0z"/><path d="M7 10 6 68M11 10v58m4-58 1 58M19 10v58" opacity=".7"/></g><g id="window"><path d="M0 0h21v53H0zM-2 54h25v3H-2zM3 4h15v46H3zM10 4v46M3 17h15M3 34h15"/><path fill="url(#hatch)" d="M3 4h15v46H3z"/></g><g id="tree"><path fill="var(--sky)" d="M0 200q-15-6-8-39l6-34q2-10 4 0l7 39q6 29-9 34Z"/><path d="M0 209v-70m-6 29 6 9 5-13m-13 15 8 13 7-15m-10-24 3 10 3-12"/></g></defs>
<circle cx="305" cy="111" r="87" stroke="none" fill="#f9cb76" opacity=".21"/><g opacity=".38"><path d="M5 208h488M15 211h468M42 143h60M333 77h132M80 104h61M59 109h40M411 82h63M370 47h35M53 145h50"/><circle cx="260" cy="141" r="116" stroke-dasharray="2 5"/><path d="M94 57q10-1 14 7 4-8 14-7m-36 15q6-1 9 5 4-6 10-5m282-38q7 0 11 6 3-6 10-7"/></g>
<g opacity=".67"><path d="M63 207v-84h91m205 0h91v84M60 123v-7h93m202 0h99v7M62 131h95m200 0h94"/>${[75,110,386,421].map(x=>'<use href="#window" x="'+x+'" y="141"/>').join('')}
<path d="M144 99 258 51 372 99v5H144z" fill="var(--sky)"/><path d="m154 97 104-42 104 42zm14-3 90-35 90 35z" fill="url(#hatch)"/><circle cx="258" cy="80" r="10" fill="var(--sky)"/><path d="M250 80h16m-8-6v12m-6-10 12 8m-12 0 12-8"/><path d="M148 104h220v11H148zM144 115h228v4H144zM149 107h218m-218 5h218" fill="url(#hatch)"/>
${[152,190,228,266,304,342].map(x=>'<use href="#col" x="'+x+'" y="119"/>').join('')}
<path d="M147 197h222v4H147zM141 201h234v4H141zM135 205h246v4H135zM258 51V9"/><use href="#tree" x="51"/><use href="#tree" x="32" y="38"/><use href="#tree" x="464"/><use href="#tree" x="480" y="28"/></g>
<path fill="#ab223a" stroke="none" d="M259 11c14-6 25 7 42 1v23c-16 6-29-7-42-1Z"/><g fill="white" stroke="none"><path d="M279 19a6 6 0 1 0 0 8 5 5 0 1 1 0-8"/><path d="m281 20 1 2 3 .5-2 1.5.5 3-2.5-2-2 1 1-2-2-2 3 .3Z"/></g></svg>`
let inst=-1,tab='',saved='',prior=''
try{saved=localStorage.getItem(key)||'';if(!all.some(p=>p.id===saved))saved=''}catch{}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim()
const seal=i=>'<img class="seal" src="'+orgs[i].img+'" alt="">'
const list=i=>all.filter(p=>p.inst===i),find=id=>all.find(x=>x.id===id)
// Tema seçimi gys'in diğer sayfalarıyla ortak: 657:sub-tema (light → dark → nord).
function temaUygula(t){const b=document.body.classList;b.toggle('dark',t!=='light');b.toggle('nord',t==='nord');$('theme').innerHTML=icon(t==='light'?'moon':'sun')}
function temaOku(){let t=null;try{t=localStorage.getItem('657:sub-tema')}catch{}return t==='dark'||t==='nord'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
function theme(){const s=['light','dark','nord'],b=document.body.classList,t=s[(s.indexOf(b.contains('nord')?'nord':b.contains('dark')?'dark':'light')+1)%3];try{localStorage.setItem('657:sub-tema',t)}catch{}temaUygula(t)}
$('help').innerHTML=icon('help')+'<span class="helptext">Yardım</span>';temaUygula(temaOku())
function help(){dlg.innerHTML='<div class="row"><h2>Sınavınızı nasıl seçersiniz?</h2><button class="close" onclick="closePage()">✕</button></div><p>Adalet Bakanlığının sınavlarını ve unvanlarını seçebilir ya da adlarıyla arayabilirsiniz. Diğer kurumlar geçici olarak pasif. Aramada Türkçe karakter kullanmanız gerekmez.</p><p>Tercihleriniz ve yeni çalışmalarınız bu tarayıcıda saklanır. Önceki kayıtlarınıza Ayarlar bölümündeki Eski çalışmalarım bağlantısından ulaşabilirsiniz.</p><button class="primary" onclick="closePage()">Anladım</button>';openPage()}
function home(){document.title='657 GYS · Sınav hazırlık platformu';if(location.hash)history.replaceState(null,'',location.pathname);if(find(saved))dashboard(find(saved));else select()}
function reset(){saved='';try{localStorage.removeItem(key)}catch{}select()}
function select(i=-1,profile=null,showAll=false){
if(i>=0&&!list(i).length)i=-1
const destination=i===0?'#/unvanlar'+(showAll?'/tumu':profile?'/'+encodeURIComponent(profile.id):''):''
if(location.hash!==destination)history.replaceState(null,'',location.pathname+destination)
inst=i;let o=orgs[i];tab=showAll?'Tümü':profile?.tab||(o?(list(i).find(p=>p.id===saved)||list(i)[0]).tab:'Tümü')
main.innerHTML=`<div class="hero"><div class="wrap">${art}<div class="steps"><span class="active"><i>${o?'✓':1}</i><button onclick="select()">Kurum</button></span><em></em><span class="${o?'active':''}"><i>2</i>Sınav ve unvan</span><em></em><span><i>3</i>Hazırlık paneli</span></div><h1>${o?o.title:'Hangi sınava hazırlanıyorsunuz?'}</h1><label class="search">${icon('search')}<input id="query" type="search" autocomplete="off" aria-label="Kurum veya unvan ara" placeholder="${o?'Bu kurumda unvan veya sınav ara':'Kurum, unvan veya sınav ara…'}"><kbd>/</kbd></label></div></div><div class="wrap${o?' titleStep':''}" id="results"></div>`
$('query').oninput=render;render();platform();scrollTo(0,0)}
function org(i){let o=orgs[i];if(!list(i).length)return `<button class="item" disabled>${seal(i)}<span><strong>${esc(o.title)}</strong><small>Pasif</small></span></button>`;return `<button class="item" onclick="select(${i})">${seal(i)}<span><strong>${o.title}</strong><small>${o.tag}</small></span>${icon('next')}</button>`}
function pick(p,search=false){return `<button class="pick" onclick="confirmPick(${all.indexOf(p)})">${search?seal(p.inst):''}<span><strong>${esc(p.name)}</strong><small>${[search?orgs[p.inst].title:'',search?p.tab:'',search?p.area:'',search?p.date.slice(0,4):'',p.archiveOnly?'Arşiv · Konu dağılımı doğrulanamadı':p.count?bank(p):'İlan ve konular · Soru bekleniyor'].filter(Boolean).join(' · ')}</small>${examHint(p)}</span>${icon('next')}</button>`}
function originalRender(){
let q=norm($('query').value),el=$('results'),group=inst<0?all:list(inst)
if(q){
let match=s=>q.split(' ').every(w=>norm(s).includes(w)),rank=p=>norm(p.name)===q?0:norm(p.name).startsWith(q)?1:match(p.name)?2:3
let res=group.filter(p=>match([p.name,p.area,p.tab,p.context,orgs[p.inst].title,p.department,p.date.slice(0,4),p.tab.endsWith('GYS')?'görevde yükselme':p.tab.endsWith('ÜDS')?'unvan değişikliği ünvan değişikliği':'',p.id==='cte-ikinci-mudur'?'ikinci müdür':p.exam==='icra-muduru-gys'?'İİDB icra müdür yardımcısı':''].join(' '))).sort((x,y)=>rank(x)-rank(y))
let orgMatches=inst<0?orgs.map((o,i)=>match(o.title)?org(i):'').join(''):''
el.innerHTML=`<div class="title"><h2 aria-live="polite">${res.length} unvan ve sınav</h2><button class="link" onclick="$('query').value='';render();$('query').focus()">Aramayı temizle</button></div>${orgMatches?'<div class="grid" style="margin-bottom:14px">'+orgMatches+'</div>':''}<div class="panel">${res.map(p=>pick(p,true)).join('')||'<div class="empty">Eşleşme bulunamadı. Daha kısa bir ifade deneyin.</div>'}</div>`;return}
if(inst<0){el.innerHTML=`<div class="title"><h2>Kurumunuzu seçin</h2><button class="link" onclick="${find(saved)?'home()':'browse()'}">${find(saved)?'Panelime dön':'Tüm sınavları gör'} →</button></div><div class="grid">${orgs.map((_,i)=>org(i)).join('')}</div>`;return}
titleList(group)}
function browse(){select(0)}
function confirmPick(n){let p=all[n];if(!p)return;dlg.innerHTML=`<div class="row">${seal(p.inst)}<button class="close" aria-label="Kapat" onclick="closePage()">✕</button></div><h2>${esc(p.name)}</h2><p>${[orgs[p.inst].title,p.tab,p.area,p.department].filter(Boolean).join(' · ')}</p><div class="stat"><span>Bankadaki soru</span><b>${bank(p)}</b></div>${p.target?'<div class="stat"><span>Sınav</span><b>'+p.target+' soru'+(p.time?' · '+p.time+' dk':'')+'</b></div>':''}${examHint(p)}${officialSources(p)}<small>Tercihiniz bu tarayıcıda hatırlanır.</small><button class="primary" onclick="choose(${n})">${'Hazırlık panelimi aç'} →</button>`;openPage()}
function choose(n){if(!all[n])return;saved=all[n].id;try{localStorage.setItem(key,saved)}catch{}closePage();home()}
document.addEventListener('keydown',e=>{if(!dlg.hidden||!$('query'))return;let buttons=[...document.querySelectorAll('#results .pick,#results .item:enabled')];if(e.key==='/'&&e.target!==$('query')){e.preventDefault();$('query').focus()}if(e.key==='Enter'&&e.target===$('query')&&$('query').value){e.preventDefault();buttons[0]?.click();return}if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let n=buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);(buttons[n]||$('query')).focus()}if(e.key==='Escape'){$('query').value='';render();$('query').focus()}})
// Show auxiliary tasks in the document flow. Preserve the question, timers and focus.
const settingsDialog=$('settingsDialog')
// Keep page and quiz shortcuts out of the settings form, including Escape.
settingsDialog.onkeydown=e=>e.stopPropagation()
settingsDialog.onclick=e=>{
 if(e.target!==settingsDialog)return
 const box=settingsDialog.getBoundingClientRect()
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)settingsDialog.close()
}
let previousView
function openPage(){
 if(!previousView)previousView={top:scrollY,focus:document.activeElement,title:document.title}
 main.hidden=true
 dlg.hidden=false
 const heading=dlg.querySelector('h2')
 document.title=(heading?.textContent||'Sınav seçimi')+' · 657 GYS'
 const back=dlg.querySelector('.close')
 if(back){back.textContent='← Geri';back.setAttribute('aria-label','Geri dön')}
 dlg.focus({preventScroll:true})
 scrollTo(0,0)
}
function closePage(){
 if(!previousView)return
 const last=previousView
 previousView=null
 dlg.hidden=true
 main.hidden=false
 dlg.dispatchEvent(new Event('close'))
 dlg.replaceChildren()
 document.title=last.title
 last.focus?.focus({preventScroll:true})
 scrollTo(0,last.top)
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented)return
 if(previousView)closePage()
 else document.querySelector('.library:not([hidden]) .close')?.click()
})
document.addEventListener('click',e=>{
 if(settingsDialog.open||e.target.closest('[aria-controls="settingsDialog"]'))return
 if(previousView&&!dlg.contains(e.target)&&e.target.closest('a,button:not(#theme)'))closePage()
},true)
function gotoPage(hash){
 if(location.hash!==hash)history.pushState(null,'',hash)
 route()
}
function workspaceTitle(label,back,caption){
 return '<section class="cap"><div class="wrap"><button class="backUnit" id="backWorkspace">← '+esc(back)+'</button><h1>'+esc(label)+'</h1><small>'+esc(caption)+'</small></div></section>'
}

function readerPath(p,u){
 return '#/okuma/'+encodeURIComponent(p.id)+'/'+encodeURIComponent(u[4])
}
async function articlePage(i,parts){
 const p=current,u=p.units[i],root=readerPath(p,u)
 document.title=u[0]+' · Madde okuyucu · 657 GYS'
 main.innerHTML=workspaceTitle('Madde okuyucu',u[0],p.name+' · '+u[0])+'<div id="articleDesk" class="wrap workGrid"><p role="status">Mevzuat yükleniyor…</p></div>'
 const desk=$('articleDesk')
 $('backWorkspace').onclick=()=>openUnit(i)
 scrollTo(0,0)
 let laws
 try{
  const response=await gysPanel.resource('/resources?'+new URLSearchParams({title:p.id,unit:u[4],type:'okuma'}))
  if(!response.ok)throw Error()
  laws=await response.json()
  if(!Array.isArray(laws))throw Error()
 }catch{
  desk.innerHTML='<p>Metin alınamadı. <button class="link" onclick="route()">Yeniden dene</button></p>'
  return
 }
 if(!desk.isConnected)return
 const allowed=new Set(u[3])
 const rows=laws.flatMap(l=>l.articles.map((m,index)=>({
  law:l,article:m,ref:encodeURIComponent(l.code)+'/'+encodeURIComponent(m.id||String(index)),
  label:'Madde '+m.no+(m.title?' · '+m.title:''),ids:m.questions.filter(id=>allowed.has(id))
 })))
 if(!rows.length){desk.textContent='Bu konu için okunabilir arşiv metni bulunamadı.';return}
 const scope=p.date+'|'+u[4]
 const position=progress.reading?.[scope]
 const deep=parts.slice(4).join('/')
 let currentRow=rows.find(x=>x.ref===(deep||position?.last))||rows[0]
 const marked=new Set(position?.stars||[])
 let only=false
 desk.innerHTML='<aside class="workBox"><h2>Maddeler</h2><label>Mevzuat<select id="lawSelect"><option value="">Tüm metinler</option>'+laws.map((l,j)=>'<option value="'+j+'">'+esc(l.name)+'</option>').join('')+'</select></label>'+
 '<label>Madde numarası veya sözcük<input type="search" id="findArticle" placeholder="Örn. 10 veya eşitlik"></label>'+
 '<button id="marksOnly" class="link" aria-pressed="false"></button><small role="status" id="articleCount"></small><nav id="articleIndex" aria-label="Madde listesi"></nav></aside>'+
 '<article class="workBox" id="articleText"></article>'
 const index=$('articleIndex'),article=$('articleText'),search=$('findArticle'),select=$('lawSelect')
 function persist(){
  progress.reading??={}
  progress.reading[scope]={last:currentRow.ref,stars:[...marked]}
  savePanel()
 }
 function filter(){
  const word=norm(search.value.trim())
  const shown=rows.filter(x=>(!only||marked.has(x.ref))&&(!select.value||x.law===laws[Number(select.value)])&&
   (!word||(/^\d+$/.test(word)?String(x.article.no)===word:norm([x.label,x.article.section,...x.article.lines].join(' ')).includes(word))))
  $('marksOnly').textContent=only?'Tüm maddelere dön':'Yer imlerim ('+marked.size+')'
  $('marksOnly').setAttribute('aria-pressed',only)
  $('articleCount').textContent=shown.length?shown.length+' madde':'Eşleşen madde yok.'
  index.replaceChildren()
  for(const x of shown){
   const b=document.createElement('button')
   b.textContent=(marked.has(x.ref)?'★ ':'')+(laws.length>1?x.law.code+' / ':'')+x.label
   if(x===currentRow)b.setAttribute('aria-current','page')
   b.onclick=()=>show(x,true)
   index.append(b)
  }
  const active=index.querySelector('[aria-current]')
  if(active)index.scrollTop=active.offsetTop-(index.clientHeight-active.offsetHeight)/2
 }
 function show(x,move=false){
  stopSpeech()
  currentRow=x
  const {law,article:m,ref,label,ids}=x
  history.replaceState(null,'',root+'/'+ref)
  if(move)persist()
  const ix=rows.indexOf(x)
  article.innerHTML='<div class="readingTools"><small>'+esc(law.name.replace(/ · (Seçili maddeler|Arşiv metni) · .*$/,''))+'</small><button class="link" id="starArticle"></button></div>'+
   '<h2>'+esc(label)+'</h2>'+(m.section?'<small>'+esc(m.section)+'</small>':'')+
   '<div class="provisions">'+m.lines.map(line=>'<p>'+esc(line)+'</p>').join('')+'</div><button class="link" onclick="listenTo(this)">Dinle</button> <button class="link" id="saveArticle">Maddeyi indir (.txt)</button>'+
   '<div class="readingTools"><button class="link" id="prevArticle" '+(ix?'':'disabled')+'>← Önceki madde</button><span>'+(ix+1)+' / '+rows.length+'</span><button class="link" id="nextArticle" '+(ix+1<rows.length?'':'disabled')+'>Sonraki madde →</button></div>'+
   '<small>Arşiv sürümü · '+esc(law.version||'Tarih bilgisi yok')+' · <a target="_blank" rel="noopener" class="link" id="lawLink">Resmî metin ↗</a></small>'+
   '<div class="related"><h3>İlgili sorular ('+ids.length+')</h3>'+(ids.length?'<button class="primary" id="practiceArticle">Bu maddeden soru çöz →</button>':'<p>Bu maddeyle doğrudan eşleşen soru bulunamadı.</p>')+'</div>'
  if(/^https:\/\//.test(law.url))$('lawLink').href=law.url
  else $('lawLink').remove()
  $('saveArticle').onclick=()=>{
   const content=[law.name,label,m.section,...m.lines,law.url].filter(Boolean).join('\r\n\r\n')
   const file=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'}))
   const a=document.createElement('a')
   a.href=file
   a.download=('GYS-'+law.code+'-madde-'+m.no).replace(/[^a-zA-Z0-9_-]/g,'-')+'.txt'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(file),30000)
  }
  const star=$('starArticle')
  function update(){
   star.textContent=marked.has(ref)?'★ Yer imini kaldır':'☆ Yer imi ekle'
   star.setAttribute('aria-pressed',marked.has(ref))
   filter()
  }
  star.onclick=()=>{if(marked.has(ref))marked.delete(ref);else marked.add(ref);persist();update()}
  $('prevArticle').onclick=()=>show(rows[ix-1],true)
  $('nextArticle').onclick=()=>show(rows[ix+1],true)
  if(ids.length)$('practiceArticle').onclick=()=>{stopSpeech();practice(ids[0],ids,i)}
  update()
  if(move)article.scrollIntoView({block:'start'})
 }
 search.oninput=filter
 select.onchange=filter
 $('marksOnly').onclick=()=>{only=!only;search.value='';select.value='';filter()}
 show(currentRow)
}
function savedArticles(p){
 const units=p.units.filter(u=>progress.reading?.[p.date+'|'+u[4]]?.stars?.length)
 if(!units.length)return ''
 const links=units.map(u=>{
  const mark=progress.reading[p.date+'|'+u[4]]
  const target=readerPath(p,u)+'/'+mark.stars[0]
  return '<a class="link" href="'+target.replaceAll('"','%22')+'">'+esc(u[0])+' ('+mark.stars.length+')</a>'
 })
 return '<section class="savedArticles"><h2>Madde yer imlerim</h2>'+links.join('')+'</section>'
}

function bank(p){return p.count?p.count.toLocaleString('tr')+' soru':'Soru bekleniyor'}
let now=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date())
function short(d){return new Date(d+'T12:00:00+03:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Istanbul'})}
function when(e){return (e.start===e.end?short(e.start):short(e.start)+' – '+short(e.end))+(e.time?' · '+e.time:'')}
function eventStatus(e,today){
 if(e.end<today)return e.type==='Sınav'?'Sınav sona erdi':e.type==='Sonuç'?'Geçmiş sonuç':'Geçmiş ilan'
 if(e.start>today)return 'Yaklaşan'
 return e.start===e.end?'Bugün':'Devam ediyor'
}
function calendarRows(i,group){
 const match={'PGM · GYS':/^PGM|^GYS|^2025 Yılı Görevde/,'PGM · ÜDS':/^PGM|^ÜDS|^2025 Yılı Ünvan/,'İcra · GYS':/İcra/,'CTE · GYS':/^CTE (?!unvan)/,'CTE · ÜDS':/^CTE (?!görevde)/}
 return events.filter(e=>(i<0||e.i===i)&&(!group||group==='Tümü'||(e.group?e.group===group:!!match[group]?.test(e.title))))
}
dlg.addEventListener('close',()=>dlg.classList.remove('agenda'))
function render(){
 originalRender()
 const el=$('results')
 if($('query').value.trim())return
 const today=now(),rows=calendarRows(inst,tab)
 const upcoming=rows.filter(e=>e.end>=today).sort((a,b)=>a.start.localeCompare(b.start))
 const first=upcoming.find(e=>e.type==='Sınav')||upcoming[0]
 const bar=document.createElement('section')
 bar.className='news'+(first?'':' noDates')
 bar.innerHTML=first?`<div class="date">${icon('building')} ${eventStatus(first,today)}</div><div class="what"><strong>${esc(first.title)}</strong><small>${esc(first.label)} · ${when(first)} TSİ</small></div>`:'<div class="what"><strong>Sınav takvimi</strong><small>Bu seçim için takvimde güncel veya yaklaşan kayıt yok.</small></div>'
 bar.insertAdjacentHTML('beforeend','<button class="link">Takvimi aç →</button>')
 bar.querySelector('button').onclick=()=>agenda(inst,'',tab)
 if(!first&&rows.length){
  const history=document.createElement('button')
  history.className='link'
  history.textContent='Arşiv ('+rows.length+')'
  history.onclick=()=>agenda(inst,'archive',tab)
  bar.append(history)
 }
 if(inst>=0&&!first)bar.querySelector('.what').textContent='Güncel veya yaklaşan kayıt yok.'
 el.prepend(bar)
}
setInterval(()=>{if($('query')&&dlg.hidden&&now()!==previous){previous=now();render()}},60000)
let previous=now()

function titleList(group){
 const order=['PGM','CTE','ATK','İcra']
 const groups=[...new Set(group.map(p=>p.tab))]
 const byType=type=>groups.filter(t=>t.endsWith(' · '+type)).sort((a,b)=>order.indexOf(a.split(' ')[0])-order.indexOf(b.split(' ')[0]))
 const sections=[
  ['Görevde yükselme · GYS',byType('GYS')],
  ['Unvan değişikliği · ÜDS',byType('ÜDS')],
  ['Diğer sınavlar',groups.filter(t=>!/ · (GYS|ÜDS)$/.test(t))]
 ]
 const tabs=['Tümü',...sections.flatMap(([,items])=>items)]
 const choices=t=>t==='Tümü'?group:group.filter(p=>p.tab===t)
 const name=t=>t==='Tümü'?'Tüm unvanlar':t.startsWith('CTE · ')?'Ceza ve Tevkifevleri':t==='İcra · Seçme'?'İcra seçme sınavı':/ · (GYS|ÜDS)$/.test(t)?choices(t)[0].department:t
 const button=t=>'<button class="tab '+(tab===t?'on':'')+'" aria-pressed="'+(tab===t)+'" data-group="'+tabs.indexOf(t)+'" aria-label="'+esc((t!==name(t)&&t!=='Tümü'?t+' · ':'')+name(t)+' ('+choices(t).length+')')+'"><span>'+esc(name(t))+'</span><span>'+choices(t).length+'</span></button>'
 const option=t=>'<option value="'+tabs.indexOf(t)+'"'+(tab===t?' selected':'')+'>'+esc(t==='Tümü'?name(t):t)+' ('+choices(t).length+')</option>'
 const rail=sections.filter(([,items])=>items.length).map(([label,items])=>'<section><h3>'+label+'</h3>'+items.map(button).join('')+'</section>').join('')
 const menu=sections.filter(([,items])=>items.length).map(([label,items])=>'<optgroup label="'+label+'">'+items.map(option).join('')+'</optgroup>').join('')
 const rows=choices(tab),first=rows[0],isAll=tab==='Tümü'
 const heading=isAll?'Tüm unvanlar':tab.endsWith('GYS')?'Görevde yükselme sınavı':tab.endsWith('ÜDS')?'Unvan değişikliği sınavı':name(tab)
 const intro=isAll?orgs[inst].title+' · '+rows.length+' unvan ve sınav profili':first.department
 const source=isAll?'':'<a href="'+esc(first.notice)+'" target="_blank" rel="noopener">'+short(first.date)+(first.archiveOnly?' · Arşiv':' · Resmî ilan')+' ↗</a>'
 function row(p){
  const title=p.area?p.name.replace(/ \((Merkez|Taşra)\)$/,''):p.name
  const context=isAll?'<small>'+esc([p.tab,p.area,p.date.slice(0,4)].filter(Boolean).join(' · '))+'</small>':''
  const status=p.archiveOnly?'Arşiv · Konu dağılımı doğrulanamadı':!p.count?'İlan ve konular · Soru bekleniyor':''
  return '<button class="pick" onclick="confirmPick('+all.indexOf(p)+')"><span><strong>'+esc(title)+'</strong>'+context+(status?'<small>'+status+'</small>':'')+examHint(p)+'</span><span class="rowInfo">'+(p.id===saved?'<b>Seçili</b>':'')+(p.count?bank(p):'')+'</span>'+icon('next')+'</button>'
 }
 const areaList=['Merkez','Taşra','Merkez ve taşra']
 const areas=[...new Set(rows.map(p=>p.area))].sort((a,b)=>areaList.indexOf(a)-areaList.indexOf(b))
 const content=isAll||!rows.some(p=>p.area)?'<div class="directoryList">'+(isAll?[...rows].sort((a,b)=>a.name.localeCompare(b.name,'tr')):rows).map(row).join('')+'</div>':
  '<div class="directoryAreas">'+areas.map(area=>{
   const subset=rows.filter(p=>p.area===area)
   return '<section class="'+(area==='Merkez'||area==='Taşra'?'':'sharedArea')+'"><h3>'+esc(area?area+' teşkilatı':'Diğer unvanlar')+'<span>'+subset.length+' unvan</span></h3>'+subset.map(row).join('')+'</section>'
  }).join('')+'</div>'
 const el=$('results')
 el.innerHTML='<div class="title"><h2>Sınav ve unvan seçin</h2><button class="link" onclick="select()">← Kurum değiştir</button></div>'+
  '<div class="directory"><nav class="directoryNav panel" aria-label="Sınavlar">'+button('Tümü')+rail+'</nav>'+
  '<select class="directorySelect" aria-label="Sınav seçin">'+menu+option('Tümü')+'</select>'+
  '<section class="directoryBody panel"><header><div><small>'+esc(intro)+'</small><h2>'+esc(heading)+'</h2></div>'+source+'</header>'+content+'</section></div>'
 function switchExam(index,mobile){
  tab=tabs[index]
  const id=tab==='Tümü'?'/tumu':'/'+encodeURIComponent(choices(tab)[0].id)
  history.replaceState(null,'','#/unvanlar'+id)
  render()
  el.querySelector(mobile?'.directorySelect':'.directoryNav .on').focus({preventScroll:true})
 }
 el.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>switchExam(b.dataset.group,false))
 el.querySelector('.directorySelect').onchange=e=>switchExam(e.target.value,true)
}

function officialSources(p){
 const date=new Date(p.date+'T12:00:00').toLocaleDateString('tr-TR',{dateStyle:'long'})
 if(p.archiveOnly)return '<div class="official"><strong>'+date+' · Arşiv</strong><div><a target="_blank" rel="noopener" href="'+esc(p.notice)+'">Unvan ve koşullar ↗</a><a target="_blank" rel="noopener" href="'+esc(p.sourceUrl)+'">Sınav duyurusu ↗</a></div><small>30 Aralık 2017 tarihli sınav sona erdi. Duyurudaki Ek-2 doğrulanamadı. Konu ve soru dağılımı bekleniyor.</small></div>'
 const attachment=p.sourceUrl===p.notice?'':'<a target="_blank" rel="noopener" href="'+esc(p.sourceUrl)+'">Sınav kapsamı ↗</a>'
 const info=p.id==='arabuluculuk-sinavi'?'Kılavuzdaki yaklaşık dağılım dört konu grubu için verilmiştir.':p.id==='uzlastirmaci-sinavi'?'Çalışma başlıkları rehber amaçlıdır. Konu başına soru sayısı belirtilmemiştir.':p.id.startsWith('atk-')?'Yalnızca ortak konulardan alıştırma var. Alan bilgisi için konu dağılımını inceleyebilirsiniz.':p.id.startsWith('hakim-savci-')?'Ortak oturum 80 dakika, alan oturumu 50 dakika.':nextExam(p)?'Yaklaşan sınavın tarihi ÖSYM takviminden alınmıştır. Çalışma kapsamı önceki kılavuza aittir.':''
 const status=!p.count?'Soru havuzu henüz hazır değil. İlan ve konular incelenebilir.':p.exam.startsWith('adalet-pgm')?'Arşiv çalışması. Madde kapsamı incelemede.':'Arşiv çalışması. Soru havuzu konuların bir kısmını kapsıyor.'
 return '<div class="official"><strong>'+date+' · '+esc(p.tab)+'</strong><div><a target="_blank" rel="noopener" href="'+esc(p.notice)+'">Sınav ilanı ↗</a>'+attachment+'</div><small>'+status+(info?' '+info:'')+'</small></div>'
}
// Keep the first screen light. Load only the chosen title when exercises need it.
let bankTitle='',pendingBank
function loadBank(){
 if(bankTitle===current.id)return pendingBank
 const profile=current
 bankTitle=profile.id
 audit.examples={}
 pendingBank=gysPanel.questions(profile).then(async response=>{
  if(!response.ok)throw Error()
  const data=await response.json()
  if(current!==profile||bankTitle!==profile.id)return
  if(Object.keys(data).length!==profile.count||items.some(id=>!data[id]))throw Error()
  audit.examples=data
 }).catch(()=>{
  if(bankTitle===profile.id){bankTitle='';audit.examples={}}
 })
 return pendingBank
}
function needBank(action){
 if(bankTitle===current.id&&audit.examples[items[0]])return false
 const profile=current, page=main.firstElementChild
 const marker=document.createElement('div')
 marker.className='bankStatus'
 marker.setAttribute('role','status')
 marker.textContent='Sorular yükleniyor…'
 main.querySelector('.bankStatus')?.remove()
 main.append(marker)
 loadBank().then(()=>{
  if(!marker.isConnected||current!==profile||!page.isConnected)return
  if(bankTitle!==profile.id||!audit.examples[items[0]]){
   marker.textContent='Soru bankası açılamadı. '
   const retry=document.createElement('button')
   retry.className='link';retry.textContent='Yeniden dene'
   retry.onclick=()=>needBank(action)
   marker.append(retry)
   return
  }
  marker.remove()
  action()
 })
 return true
}

const questionHTML=(()=>{
// Resmî ÖDSGM 30.11.2025 GYS soru tipografisi: XSS-güvenli HTML biçimlendirme ve düz metin çıkarımı.

const HTML_ESC                         = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function esc(metin        )         {
  return metin.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
}

const OLUMSUZ_SON_RE =
  /(?<![\p{L}\p{N}])(değildir|yanlıştır|sayılmamıştır|sayılmayan|yer\s+almaz|verilmemiştir|bulunmaz|olamaz|yoktur|söylenemez|ilişkilendirilemez|kurulamaz|verilemez|edilemez|yapılamaz|giremez|değinilmemiştir|kullanılmamıştır|çıkarılamaz|gösterilemez|atfedilemez|beklenemez|düşünülemez)(\??)(?![\p{L}\p{N}])/giu;

const SINIR_BELIRTEC_RE =
  /(?<![\p{L}\p{N}])(en\s+az|en\s+çok|en\s+fazla|en\s+geç|azami|asgari|sırasıyla|yalnızca|hariç)(?![\p{L}\p{N}])/giu;

const BOSLUK_RE = /-\s+-\s+-\s+-/g;

function boslukluSoruyuDuzenle(metin        )         {
  // Eski üretilen sorularda kök, boşluklu öncülden önce geliyordu.
  const legacy = metin.match(/^([^\n]+\?)\s*\n(“[^\n]*\[_+\][^\n]*”)\s*$/u);
  const sirali = legacy ? `${legacy[2]}\n\n${legacy[1].replace(/\başağıdaki\b/u, 'yukarıdaki')}` : metin;
  return sirali.replace(/\[_+\]/g, '- - - -');
}

function duzParcaBicimle(hamParca        , kokSatiriMi         )         {
  let out = esc(hamParca);
  out = out.replace(BOSLUK_RE, '<span class="gys-bosluk" aria-label="boşluk">- - - -</span>');
  if (!kokSatiriMi) return out;

  // Tırnak içindeki madde başlıklarını resmî kitapçıktaki gibi normal ağırlıkta tut;
  // vurgu kurallarını koruyarak çift sarmalamayı önlemek için önce böleriz.
  const parcalar = out.split(/(“[^”\n]{2,120}”)/g);
  return parcalar
    .map((p, i) => {
      if (i % 2 === 1) return `<span class="gys-soru-alinti">${p}</span>`;
      return p
        .replace(OLUMSUZ_SON_RE, '<u class="gys-vurgu">$1$2</u>')
        .replace(SINIR_BELIRTEC_RE, '<u class="gys-vurgu">$1</u>');
    })
    .join('');
}

function satirBicimle(satir        , kokSatiriMi         )         {
  // Açık işaretleyicileri (**koyu**, __altı çizili__) otomatik vurgulardan önce ayır.
  const tokenRe = /(\*\*([^*\n]+?)\*\*|__([^_\n]+?)__)/g;
  const cikti           = [];
  let son = 0;
  for (const m of satir.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > son) {
      cikti.push(duzParcaBicimle(satir.slice(son, idx), kokSatiriMi));
    }
    if (m[2] !== undefined) {
      // **...** içinde __...__ veya otomatik olumsuz/sınır vurgusu varsa güvenle işle
      const icParcalar = m[2].split(/(__[^_\n]+?__)/g);
      const ic = icParcalar
        .map((p) =>
          p.startsWith('__') && p.endsWith('__') && p.length > 4
            ? `<u class="gys-vurgu">${esc(p.slice(2, -2))}</u>`
            : duzParcaBicimle(p, true)
        )
        .join('');
      cikti.push(`<strong>${ic}</strong>`);
    } else if (m[3] !== undefined) {
      cikti.push(`<u class="gys-vurgu">${esc(m[3])}</u>`);
    }
    son = idx + m[0].length;
  }
  if (son < satir.length) {
    cikti.push(duzParcaBicimle(satir.slice(son), kokSatiriMi));
  }
  return cikti.join('');
}

/** Arama dizini, sayfa başlığı ve kısa önizlemeler için biçim işaretlerini temizler. */
function soruDuzMetin(metin        )         {
  return boslukluSoruyuDuzenle(String(metin || '').replace(/\r\n?/g, '\n'))
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/__([^_\n]+?)__/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Resmî ÖDSGM kitapçığı tipografisiyle XSS-güvenli HTML soru metni üretir. */
function soruMetniHtml(metin        )         {
  const satirlar = boslukluSoruyuDuzenle(String(metin || '').replace(/\r\n?/g, '\n'))
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  if (satirlar.length === 0) return '';
  if (satirlar.length === 1) return satirBicimle(satirlar[0], true);

  return satirlar
    .map((satir, i) => {
      const sonMu = i === satirlar.length - 1;
      const sinif = sonMu ? 'gys-kok-satir' : 'gys-oncul';
      return `<span class="${sinif}">${satirBicimle(satir, sonMu)}</span>`;
    })
    .join('');
}

// Some imported poems lost line breaks inside the stanza. Never split ordinary prose.
function questionLines(text){
 const source=String(text??'').replace(/\r\n?/g,'\n').trim()
 const match=source.match(/^([\s\S]+?)\s+((?:\*\*)?(?:Bu|Yukarıdaki) (?:dizeler|mısralar|dörtlük|beyit)[^\n]*\?[^\n]*)$/u)
 if(!match)return source
 const verse=match[1].replace(/([,;.!?…])[ \t]+(?=[A-ZÇĞİÖŞÜ])/gu,'$1\n')
 return verse+'\n'+match[2]
}

return value=>soruMetniHtml(questionLines(value))
})()
const optionsKey=key+'.choiceCount'
let counts={exam:5,oral:5},goal=50,automatic=false
try{
 const data=JSON.parse(localStorage.getItem(optionsKey))
 if(Number.isInteger(data?.goal)&&data.goal>=1&&data.goal<=1000)goal=data.goal
 automatic=data?.automatic===true
 for(const type of Object.keys(counts))if(data?.[type]===2)counts[type]=2
}catch{}
function questionOptions(type,available=[1,2,3,4,5]){
 const bad=shuffle(available.filter(n=>n!==1))
 return shuffle([1,...bad.slice(0,counts[type]-1)])
}
function choiceSettings(trigger){
 if(settingsDialog.open)return
 trigger?.focus({preventScroll:true})
 const row=(type,label)=>`<fieldset><legend>${label}</legend>${[2,5].map(n=>`<label><input type="radio" name="${type}" value="${n}" ${counts[type]===n?'checked':''}> ${n} şık</label>`).join('')}</fieldset>`
 settingsDialog.innerHTML=`<div class="settingsHead"><h2 id="settingsTitle">Çalışma ayarları</h2><button class="close" aria-label="Kapat" autofocus>×</button></div>
 <form id="choiceSettings">${row('exam','Yazılı sınavlar ve konu testleri')}${row('oral','Mülakat testleri')}
 <fieldset class="studyPrefs"><legend>Günlük çalışma</legend>
 <label>Günlük soru hedefi <input type="number" name="goal" required min="1" max="1000" value="${goal}"></label>
 <label><input type="checkbox" name="automatic" ${automatic?'checked':''}> Doğru yanıttan 3 saniye sonra ilerle</label>
 <small>Yalnızca yazılı soru çalışmasında geçerlidir.</small></fieldset>
 <p>Şık sayısı yeni test ve çalışma sorularına uygulanır. Başladığınız denemeler ve basılı kitapçıklar değişmez.</p>
 <button id="oldRecords" type="button" class="link">Eski çalışmalarım →</button>
 <div class="settingsActions"><button type="button" class="tool">Vazgeç</button><button class="primary">Kaydet</button></div></form>`
 for(const button of settingsDialog.querySelectorAll('.close,.tool'))button.onclick=()=>settingsDialog.close()
 $('oldRecords').onclick=()=>{settingsDialog.close();closePage();previousRecords()}
 $('choiceSettings').onsubmit=e=>{
  e.preventDefault()
  const values=new FormData(e.target)
  for(const type of Object.keys(counts))counts[type]=Number(values.get(type))===2?2:5
  goal=Number(values.get('goal'))
  automatic=values.has('automatic')
  const target=main.querySelector('.goal')
  if(target)target.outerHTML=dailyGoal()
  try{localStorage.setItem(optionsKey,JSON.stringify({...counts,goal,automatic}))}catch{e.target.querySelector('p').textContent='Tercih yalnızca bu oturumda uygulanacak.';return}
  settingsDialog.close()
  $('oralDeck')?.updateChoices?.()
  $('quiz')?.updateChoices?.()
 }
 settingsDialog.showModal()
 settingsDialog.scrollTop=0
}


// Read only the old application's own keys. Never write to the old store.
const previousKeys=['657:gys:v2','657:gys:durum','657:gys-kayitli:v1','657:gys-bugun:v1',
 '657:gys-otomatik:v1','657:gys:ozel-sorular','657:gys-mulakat-durum:v1','657:gys-konu-tamam:v1','657:gys-ilk-cevap:v1','657:gys:srs:v1','657:gys:kitap-font']
function previousLocal(){
 const names=new Set(previousKeys)
 for(let i=0;i<localStorage.length;i++){
  const name=localStorage.key(i)
  if(name?.startsWith('657:gys-son-sira:v1:'))names.add(name)
 }
 return Object.fromEntries([...names].sort().map(k=>[k,localStorage.getItem(k)]).filter(([,v])=>v!==null))
}
const recordObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const oldCount=v=>Number.isSafeInteger(v)&&v>=0?v:0
function previousData(raw){
 if(Object.hasOwn(raw,'657:gys:v2')){
  const d=JSON.parse(raw['657:gys:v2'])
  if(d?.surum!==2||!recordObject(d.sinavlar))throw Error()
  return d
 }
 if(!Object.hasOwn(raw,'657:gys:durum'))return {sinavlar:{}}
 const d=JSON.parse(raw['657:gys:durum'])
 if(!recordObject(d))throw Error()
 const p=all.find(x=>x.id===d.seciliDugumId&&x.previousPath)
 const day=JSON.parse(raw['657:gys-bugun:v1']??'null')
 const data={cozum:d.toplamCozulen,dogru:d.toplamDogru,gecmis:d.soruGecmisi,hatalar:d.hatalar,
  kayitli:JSON.parse(raw['657:gys-kayitli:v1']??'[]'),gunluk:day?.tarih?{[day.tarih]:{cozum:day.adet}}:{}}
 for(const field of ['ilanSurumu','announcementVersion','unvanId','anahtar']){
  if(Object.hasOwn(d,field))data[field]=d[field]
 }
 return {surum:1,seciliDugumId:p?.id,tercih:d.tercih,otomatikGecis:raw['657:gys-otomatik:v1']==='1',sinavlar:{[p?.previousPath||'Eski genel çalışma']:data}}
}
function previousEligible(p,s){
 if(!p?.previousPath||p.archiveOnly||p.previousArchive||p.previousArchiveInfo||
    !(p.count>0)||!p.date||p.previousVersion!==p.date||!recordObject(s))return false
 if(all.filter(x=>x.previousPath===p.previousPath).length!==1)return false
 return [['ilanSurumu',p.date],['announcementVersion',p.date],['unvanId',p.id],['anahtar',p.previousPath]]
  .every(([name,value])=>!Object.hasOwn(s,name)||s[name]===value)
}
function previousAllowed(p,s){
 if(!previousEligible(p,s))return new Set()
 const ids=new Set(p.units.flatMap(u=>u[3]))
 for(const id of p.previousNewOnly||[])ids.delete(id)
 return ids
}
function previousEntry(p){
 if(!progress.legacy){
  try{
   if(!p.previousPath||!previousData(previousSnapshot()).sinavlar[p.previousPath])return ''
  }catch{return ''}
 }
 return '<section class="previousEntry"><h2>Eski çalışmalarım</h2><small>'+(progress.legacy?'Önceki kayıtlarınız bu profilde.':'Önceki GYS kaydınız bulundu.')+'</small><button id="previousWork" class="link" onclick="previousRecords()">Kayıtları incele →</button></section>'
}
function previousRecords(){
 dlg.innerHTML='<div class="row"><h2>Eski çalışmalarım</h2><button class="close" aria-label="Kapat" onclick="closePage()">×</button></div><div id="previousList"></div>'
 if(dlg.hidden)openPage()
 const box=$('previousList')
 let snapshot,store
 try{snapshot=previousSnapshot()}catch{box.textContent='Tarayıcı kayıtlarına erişilemiyor.';return}
 if(!Object.keys(snapshot).length){
  offerArchive(box)
  return
 }
 box.innerHTML='<p>Eski kayıtlarınız bu tarayıcıda korunur. Yedek kişisel çalışmalarınızı içerir. Dosyayı güvenli bir yerde saklayın.</p><button class="link" id="legacyDownload">Eski kayıtları yedekle (.json)</button>'
 $('legacyDownload').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'657-gys-archive-v1',records:snapshot})],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url;a.download='657-gys-eski-kayitlar-'+now()+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 try{store=previousData(snapshot)}catch{
  box.insertAdjacentHTML('beforeend','<p role="alert">Eski kayıt biçimi okunamadı. Aktarım yapılmadı. Özgün kayıtları yedekleyebilirsiniz.</p>')
  return
 }
 previousPreferences(box,store)
 const entries=Object.entries(store.sinavlar)
 if(!entries.length)box.insertAdjacentHTML('beforeend','<p>Unvana bağlı sonuç bulunamadı. Diğer eski kayıtlar yedeğe dahildir.</p>')
 for(const [path,s] of entries){
  const p=all.find(x=>x.previousPath===path)
  const row=document.createElement('section')
  box.append(row)
  row.innerHTML='<strong>'+esc(p?.name||'Eşleşmeyen eski profil')+'</strong>'
  if(!recordObject(s)){row.insertAdjacentHTML('beforeend','<p>Okunamadı. Yedekte korunur.</p>');continue}
  const attempts=Array.isArray(s.denemeler)?s.denemeler.filter(recordObject):[]
  row.insertAdjacentHTML('beforeend','<small>'+[oldCount(s.cozum)+' yanıt',oldCount(s.dogru)+' doğru',(Array.isArray(s.kayitli)?s.kayitli.length:0)+' kayıtlı soru'].join(' · ')+'</small>')
  previousSummary(row,s,store,path,p)
  archivedQuestions(row,p,s)
  if(attempts.length)row.insertAdjacentHTML('beforeend','<details><summary>Eski denemeler ('+attempts.length+')</summary>'+attempts.map(t=>'<p>'+esc(t.ad||'Deneme')+' · '+esc(String(t.tarih||'').slice(0,10))+'<br>'+oldCount(t.dogru)+' doğru · '+oldCount(t.yanlis)+' yanlış · '+oldCount(t.bos)+' boş</p>').join('')+'</details>')
  if(!previousEligible(p,s)){
   row.insertAdjacentHTML('beforeend','<small>'+esc(p?.previousArchive||'İlan sürümü veya unvan eşleşmedi')+'. Arşivde korunuyor.</small>')
   const archive=p?.previousArchiveInfo
   if(archive){
    const detail=document.createElement('p')
    detail.textContent='Salt okunur · '+(archive.source?'':'Eski ilanın bağlantısı eksik. ')+
     (archive.minutes!==p.time?'Sınav süresi '+archive.minutes+' dk → '+p.time+' dk. ':'')+
     'Ortak soru '+archive.shared+' · Yalnız eski '+archive.oldOnly+' · Yalnız yeni '+archive.newOnly+
     '. Çalışmalarınız yeni sınavın sonuçlarına eklenmedi.'
    row.append(detail)
   }
  }else if(current!==p||!main.querySelector('.desk')){
   const a=document.createElement('a')
   a.href='#/panel/'+encodeURIComponent(p.id);a.textContent='Hazırlık panelinde incele →'
   a.onclick=()=>{closePage();if(location.hash===a.hash)dashboard(p)}
   row.append(a)
  }else showPreviousPlan(row,snapshot,store,p,s)
 }
}
function previousRun(o,p,allowed,bank){
 if(!o||o.anahtar!==p.previousPath||o.dugumId!==p.id||o.soruSurumu!==audit.poolVersion||!['deneme','calisma'].includes(o.motor)||
    !Array.isArray(o.sorular)||!Number.isInteger(o.idx)||!o.sorular[o.idx]||!recordObject(o.cevaplar))return
 const seq=[],choices=[],marked={},answered=[],preset={}
 for(const [i,q] of o.sorular.entries()){
  if(!allowed.has(q?.id)||!bank[q.id]||q.ozel||q.cokluSecim||!Array.isArray(q.siklar)||![2,5].includes(q.siklar.length))return
  const order=q.siklar.map(a=>{
   const slot=bank[q.id].slice(1,6).indexOf(a?.metin)+1
   return slot&&a.metin&&a.dogru===(slot===1)?slot:0
  })
  if(q.siklar.some((a,j)=>a?.harf!=='ABCDE'[j])||q.dogruHarf!==q.siklar[order.indexOf(1)]?.harf)return
  if(order.includes(0)||!order.includes(1)||new Set(order).size!==order.length||seq.includes(q.id))return
  seq.push(q.id);choices.push(order);preset[q.id]=order
  const answer=o.cevaplar[i]
  if(answer!=null&&answer!==''){
   const j=q.siklar.findIndex(a=>a?.harf===answer)
   if(j<0)return
   marked[q.id]=order[j];answered.push([q.id,{order,j}])
  }
 }
 if(o.motor==='deneme'){
  if(!Number.isSafeInteger(o.bitis)||o.bitis<=Date.now()||!oldCount(o.baslangic)||o.baslangic>o.bitis)return
  return {test:{label:'Önceki deneme',seq,choices,marked,i:o.idx,started:o.baslangic,deadline:o.bitis,
   flags:(Array.isArray(o.isaretli)?o.isaretli:[]).filter(Number.isInteger).map(i=>seq[i]).filter(Boolean)}}
 }
 if(!['test','konu','hata','kayitli','zayif'].includes(o.tur))return
 return {run:{version:audit.poolVersion,time:Date.now(),sequence:seq,id:seq[o.idx],order:choices[o.idx],preset,answered}}
}

const previousArchiveKey=key+'.previousBackup'
function parseArchive(raw){
 const a=JSON.parse(raw)
 if(a?.format!=='657-gys-archive-v1'||!recordObject(a.records)||!Object.keys(a.records).length)throw Error()
 for(const [name,value] of Object.entries(a.records)){
  if(typeof value!=='string'||(!previousKeys.includes(name)&&!/^657:gys-son-sira:v1:.+$/.test(name)))throw Error()
 }
 previousData(a.records)
 return a.records
}
function previousSnapshot(){
 const direct=previousLocal()
 if(Object.keys(direct).length)return direct
 const stored=localStorage.getItem(previousArchiveKey)
 return stored===null?{}:parseArchive(stored)
}
function offerArchive(box){
 box.innerHTML='<p>Bu adreste eski GYS kaydı bulunamadı. Kayıtlar site adresine ve tarayıcıya özeldir.</p><p>Eski çalışmalarım bölümünden aldığınız JSON yedeğini seçin. Dosya bu tarayıcıda açılır. Sunucuya gönderilmez.</p><label>GYS yedeği <input type="file" id="archiveFile" accept=".json,application/json"></label><p role="status" id="archiveStatus"></p><button id="archiveConfirm" class="primary" hidden>Yedeği bu tarayıcıda sakla</button>'
 const file=box.querySelector('input'),status=$('archiveStatus'),confirm=$('archiveConfirm')
 file.onchange=async()=>{
  confirm.hidden=true
  confirm.disabled=false
  status.textContent=''
  confirm.onclick=null
  const selected=file.files[0]
  if(!selected){status.textContent='';return}
  try{
   if(selected.size>32*1024*1024)throw Error()
   const raw=await selected.text()
   if(file.files[0]!==selected||!box.isConnected)return
   const snapshot=parseArchive(raw)
   const count=Object.keys(previousData(snapshot).sinavlar).length
   status.textContent=count+' profil · '+Object.keys(snapshot).length+' kayıt grubu. Profilinize eklenecek sonuçları sonraki adımda inceleyebilirsiniz.'
   confirm.hidden=false
   confirm.onclick=async()=>{
    confirm.disabled=true
    const commit=()=>{
     if(!box.isConnected||dlg.hidden||selected!==file.files[0])return
     if(Object.keys(previousLocal()).length||localStorage.getItem(previousArchiveKey)!==null){
      status.textContent='Başka bir kayıt bulundu. Üzerine yazılmadı. Kayıtları yeniden açın.'
      return
     }
     localStorage.setItem(previousArchiveKey,raw)
     previousRecords()
    }
    try{if(navigator.locks)await navigator.locks.request(previousArchiveKey,commit);else commit()}
    catch{status.textContent='Yedek saklanamadı. Tarayıcıda yeterli alan ve erişim izni olduğundan emin olun.';confirm.disabled=false}
   }
  }catch{status.textContent='GYS yedeği okunamadı. Dosya biçimini ve boyutunu kontrol edin. Kayıtlarınız değişmedi.'}
 }
}
function previousPreferences(box,store){
 const p=all.find(x=>x.id===store.seciliDugumId)
 if(!saved&&p&&store.secimOnayli!==false&&previousEligible(p,store.sinavlar[p.previousPath])){
  const pick=document.createElement('button')
  pick.className='link'
  pick.id='usePreviousTitle'
  pick.textContent='Eski unvanımı seç · '+p.name
  pick.onclick=()=>{if(!localStorage.getItem(key))choose(all.indexOf(p))}
  box.append(pick)
 }
 if(localStorage.getItem(optionsKey)!==null)return
 const prefs={},labels=[]
 if(['ikili','klasik'].includes(store.tercih?.mod)){
  prefs.exam=store.tercih.mod==='ikili'?2:5
  labels.push(prefs.exam+' şık')
 }
 if(oldCount(store.gunlukHedef)&&store.gunlukHedef<=1000){
  prefs.goal=store.gunlukHedef
  labels.push('Günlük hedef '+prefs.goal)
 }
 if(typeof store.otomatikGecis==='boolean'){
  prefs.automatic=store.otomatikGecis
  labels.push('Otomatik geçiş '+(prefs.automatic?'açık':'kapalı'))
 }
 if(!labels.length)return
 const apply=document.createElement('button')
 apply.className='link'
 apply.id='usePreviousPrefs'
 apply.textContent='Ayarlarımı al · '+labels.join(' · ')
 apply.onclick=()=>{
  try{
   if(localStorage.getItem(optionsKey)!==null){apply.textContent='Mevcut ayarlar korundu.';return}
   localStorage.setItem(optionsKey,JSON.stringify({...counts,goal,automatic,...prefs}))
   counts.exam=prefs.exam??counts.exam
   goal=prefs.goal??goal
   automatic=prefs.automatic??automatic
   const target=main.querySelector('.goal')
   if(target)target.outerHTML=dailyGoal()
   apply.textContent='Ayarlarınız aktarıldı.'
   apply.disabled=true
  }catch{apply.textContent='Ayarlar kaydedilemedi.'}
 }
 box.append(apply)
}
function previousKnownScore(v,store,path,date){
 const migration=store?.goc
 if(store?.surum===1||migration?.kaynak==='v1'&&migration.anahtar===path&&
   (!validStudyDate(migration.tarih)||date<=migration.tarih))return false
 return Number.isSafeInteger(v?.dogru)&&v.dogru>=0&&v.dogru<=v.cozum
}
function previousSummary(row,s,store,path,p){
 const errors=Object.values(recordObject(s.hatalar)?s.hatalar:{}).filter(e=>oldCount(e?.hataSayisi))
 const days=Object.entries(recordObject(s.gunluk)?s.gunluk:{}).filter(([d,v])=>validStudyDate(d)&&oldCount(v?.cozum)).sort(([a],[b])=>b.localeCompare(a))
 if(errors.length)row.insertAdjacentHTML('beforeend','<small>'+errors.length+' soruda hata · '+errors.filter(e=>e.sonDogru===true).length+' sonradan düzeltildi</small>')
 if(!days.length)return
 const details=document.createElement('details')
 details.innerHTML='<summary>Günlük çalışma geçmişi ('+days.length+')</summary>'
 row.append(details)
 details.ontoggle=()=>{
  if(!details.open||details.children.length>1)return
  const names=new Map(previousEligible(p,s)?p.units.map(u=>[u[4],u[0]]):[])
  for(const [day,v] of days){
   const summary=document.createElement('p')
   summary.textContent=short(day)+' · '+v.cozum+' yanıt'+(previousKnownScore(v,store,path,day)?
    ' · '+v.dogru+' doğru · '+(v.cozum-v.dogru)+' yanlış':' · Doğru sayısı bilinmiyor')
   details.append(summary)
   const byTopic=s.gunlukKonu?.[day]
   if(!recordObject(byTopic))continue
   for(const [key,topic] of Object.entries(byTopic)){
    if(!oldCount(topic?.cozum))continue
    const line=document.createElement('small')
    line.textContent=(names.get(key)||key)+' · '+topic.cozum+' yanıt'+
     (previousKnownScore(topic,store,path,day)?' · '+topic.dogru+' doğru':'')
    details.append(line)
   }
  }
 }
}
function validStudyDate(day){
 return /^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day&&day<=now()
}


// Keep every legacy question visible even when its current lesson is unknown.
function archivedQuestions(row,p,s){
 const saved=new Set((Array.isArray(s.kayitli)?s.kayitli:[]).filter(id=>typeof id==='string'))
 const history=recordObject(s.gecmis)?s.gecmis:{}
 const mistakes=recordObject(s.hatalar)?s.hatalar:{}
 const ids=[...new Set([...saved,...Object.keys(history),...Object.keys(mistakes)])]
 if(!ids.length)return
 const details=document.createElement('details')
 details.className='archiveQuestions'
 details.innerHTML='<summary>Eski soru kayıtları ('+ids.length+')</summary>'
 row.append(details)
 details.ontoggle=()=>{
  if(!details.open||details.children.length>1)return
  const allowed=previousAllowed(p,s)
  const filter=document.createElement('select')
  filter.setAttribute('aria-label','Eski kayıtları süz')
  filter.innerHTML='<option>Tüm sorular</option><option>Yalnız arşivdekiler</option><option>Favoriler</option><option>Hata yapılanlar</option>'
  const result=document.createElement('div')
  const more=document.createElement('button')
  more.className='link'
  more.textContent='Devamını göster'
  details.append(filter,result,more)
  let offset,rows
  function draw(){
   for(const id of rows.slice(offset,offset+20)){
    const h=history[id],e=mistakes[id],bits=[id]
    if(saved.has(id))bits.push('Favori')
    if(oldCount(h?.cozum))bits.push(h.cozum+' yanıt')
    if(oldCount(h?.dogru))bits.push(h.dogru+' doğru')
    if(oldCount(e?.hataSayisi)||oldCount(h?.yanlis))bits.push((oldCount(e?.hataSayisi)||h.yanlis)+' hata')
    if(e?.sonDogru===true)bits.push('Düzeltildi')
    if(!allowed.has(id))bits.push('Yalnız arşivde')
    const text=document.createElement('p')
    text.textContent=bits.join(' · ')
    result.append(text)
   }
   offset+=20
   more.hidden=offset>=rows.length
  }
  filter.onchange=()=>{
   rows=ids.filter(id=>[true,!allowed.has(id),saved.has(id),oldCount(mistakes[id]?.hataSayisi)||oldCount(history[id]?.yanlis)][filter.selectedIndex])
   result.textContent=rows.length?'':'Bu grupta soru yok.'
   offset=0
   draw()
  }
  more.onclick=draw
  filter.onchange()
 }
}

function previousPlan(s,o,p,bank,store){
 const allowed=previousAllowed(p,s)
 const sessionIds=new Set(items)
 for(const id of allowed)if(!sessionIds.has(id))allowed.delete(id)
 const answers={},bookmarks={},daily={},scores={},mistakes={}
 const history=recordObject(s.gecmis)?s.gecmis:{},errors=recordObject(s.hatalar)?s.hatalar:{}
 const savedIds=Array.isArray(s.kayitli)?s.kayitli:[]
 const ids=new Set([...Object.keys(history),...Object.keys(errors),...savedIds])
 let outside=0,ambiguous=0
 for(const id of ids){
  if(!allowed.has(id)){outside++;continue}
  if(Object.hasOwn(progress.answers,id))continue
  const h=history[id],e=errors[id]
  if(e&&Object.hasOwn(e,'soruId')&&e.soruId!==id){ambiguous++;continue}
  if(typeof e?.sonDogru==='boolean'&&oldCount(e.hataSayisi))answers[id]=e.sonDogru
  else if(oldCount(h?.cozum)&&h.cozum===h.dogru&&h.yanlis===0)answers[id]=true
  else if(oldCount(h?.cozum)&&h.cozum===h.yanlis&&h.dogru===0)answers[id]=false
  else if(h||e)ambiguous++
  if(Object.hasOwn(answers,id)&&!progress.errors?.[id]&&(oldCount(e?.hataSayisi)||answers[id]===false)){
   mistakes[id]={count:oldCount(e?.hataSayisi)||oldCount(h?.yanlis)||1,last:typeof e?.tarih==='string'&&validStudyDate(e.tarih)?e.tarih:null}
  }
 }
 for(const id of savedIds)if(allowed.has(id)&&!progress.bookmarks[id])bookmarks[id]=true
 for(const [date,row] of Object.entries(previousEligible(p,s)&&recordObject(s.gunluk)?s.gunluk:{})){
  if(validStudyDate(date)&&oldCount(row?.cozum)&&!Object.hasOwn(progress.daily||{},date)){
   daily[date]=row.cozum
   if(previousKnownScore(row,store,p.previousPath,date))scores[date]={known:row.cozum,correct:row.dogru}
  }
 }
 let test,run
 if(o){
  const session=previousRun(o,p,allowed,bank)
  if(!progress.test)test=session?.test
  if(!progress.practice?.[practiceKey(null)])run=session?.run
 }
 return {answers,bookmarks,daily,scores,mistakes,run,test,outside,ambiguous}
}
async function showPreviousPlan(row,snapshot,store,p,s){
 const state=progress,raw=loadedPanel
 const info=document.createElement('p'),button=document.createElement('button')
 info.setAttribute('role','status')
 row.append(info)
 if(!previousEligible(p,s))return
 if(state.temporary){info.textContent='Geçici oturumda aktarım yapılamaz.';return}
 const legacy=state.legacy
 if(legacy){
  info.textContent='Bu profile aktarıldı. Eski denemeler ayrı listelenir.'
  if(legacy.edited||legacy.path!==p.previousPath)return
  button.textContent='Son aktarımı geri al'
 }else{
  const session=store.oturum?.anahtar===p.previousPath?store.oturum:null
  if(session){
   info.textContent='Soru ve şık sırası kontrol ediliyor…'
   await loadBank()
   if(current!==p||state!==progress||!row.isConnected)return
  }
  const plan=previousPlan(s,session,p,audit.examples,store)
  const n=Object.keys(plan.answers).length,b=Object.keys(plan.bookmarks).length,g=Object.keys(plan.daily).length
  info.textContent=short(p.date)+' ilanı · '+n+' soru sonucu, '+b+' favori ve '+g+' günlük kayıt eklenebilir. '+(plan.outside+plan.ambiguous)+' kapsam dışı veya belirsiz soru arşivde kalacak. '+
   (session?(plan.run||plan.test?'Yarım oturum aynı şık sırasıyla devam edecek. ':'Yarım oturum eşleşmedi veya başka bir oturum var. Eski kayıt korunacak. '):'')+
   'Mevcut yanıtlar ve dolu günler korunur. Yeni çalışma başlayana kadar aktarımı geri alabilirsiniz.'
  if(!(n||b||g||plan.run||plan.test))return
  button.textContent='Bu unvana aktar'
  button.plan=plan
 }
 button.className='primary'
 button.id='transferPrevious'
 row.append(button)
 button.onclick=async()=>{
  button.disabled=true
  const storage=key+'.panel.'+p.id
  function commit(){
   if(!previousEligible(p,s)||!row.isConnected||dlg.hidden||current!==p||progress!==state||state.temporary||raw!==loadedPanel||
      localStorage.getItem(storage)!==raw||JSON.stringify(previousSnapshot())!==JSON.stringify(snapshot)){
    info.textContent='Kayıt değişti. Aktarım yapılmadı. Sayfayı yenileyin.'
    return
   }
   if(legacy){
    if(legacy.edited)return
    if(legacy.before===null)localStorage.removeItem(storage)
    else localStorage.setItem(storage,legacy.before)
   }else{
    const {answers,bookmarks,daily,scores,mistakes,run,test}=button.plan
    if(test&&expired(test)){info.textContent='Denemenin süresi doldu. Kayıtları tekrar inceleyin.';return}
    const next={...state,answers:{...state.answers,...answers},bookmarks:{...state.bookmarks,...bookmarks},
     scores:{...state.scores,...scores},errors:{...state.errors,...mistakes},
     daily:{...state.daily,...daily},legacy:{before:raw,path:p.previousPath,source:store.surum}}
    if(run)next.practice={...state.practice,[practiceKey(null)]:run}
    if(test)next.test=test
    // A single atomic write contains both the previous state and the imported additions.
    localStorage.setItem(storage,JSON.stringify(next))
   }
   closePage()
   dashboard(p)
   const message=document.createElement('small')
   message.setAttribute('role','status')
   message.textContent=legacy?'Aktarım geri alındı.':'Aktarım tamamlandı. Eski kayıtlarınız korundu.'
   main.querySelector('.previousEntry')?.append(message)
  }
  try{if(navigator.locks)await navigator.locks.request(storage,commit);else commit()}
  catch{info.textContent='Kayıt alanı veya erişim yetersiz. Eski kayıtlarınız korunuyor.';button.disabled=false}
 }
}

// The title owns a separate checkpoint for each topic and one for mixed practice.
function practiceKey(unit){
 return [current.exam,current.date,unit===null?'*':current.units[unit][4]].join('/')
}
function checkpoint(unit,id,sequence,round,order){
 const code=practiceKey(unit)
 const runs=progress.practice??={}
 runs[code]={version:audit.poolVersion,time:Date.now(),id,sequence:sequence===items?null:sequence,order,preset:round.preset,answered:[...round]}
 savePanel()
}
function savedPractice(unit){
 const entry=progress.practice?.[practiceKey(unit)]
 if(!entry||entry.version!==audit.poolVersion)return
 const pool=unit===null?items:current.units[unit][3]
 const seq=entry.sequence===null?items:entry.sequence
 const validOrder=a=>Array.isArray(a)&&[2,5].includes(a.length)&&a.includes(1)&&new Set(a).size===a.length&&a.every(n=>Number.isInteger(n)&&n>=1&&n<=5)
 if(!Array.isArray(seq)||!seq.includes(entry.id)||!Array.isArray(entry.answered)||!validOrder(entry.order))return
 const allowed=new Set(pool)
 if(seq.some(id=>!allowed.has(id)))return
 const ids=new Set(seq)
 const round=new Map()
 if(entry.preset){
  if(seq.some(id=>!validOrder(entry.preset[id])))return
  round.preset=entry.preset
 }
 for(const pair of entry.answered){
  if(!Array.isArray(pair)||!ids.has(pair[0])||!validOrder(pair[1]?.order)||!Number.isInteger(pair[1].j)||!(pair[1].j in pair[1].order))return
  round.set(pair[0],pair[1])
 }
 return {entry,seq,round,unit}
}
function latestPractice(){
 if(!progress.practice)return
 return [null,...current.units.keys()].map(savedPractice).filter(Boolean).sort((a,b)=>b.entry.time-a.entry.time)[0]
}
function continuePractice(run){
 const {entry,seq,round,unit}=run
 practice(entry.id,seq,unit,round,{},entry.order)
}
function dailyGoal(){
 const today=progress.daily?.[now()]||0
 return '<div class="goal"><div><strong>Günlük hedef</strong><span>'+fmt(today)+' / '+fmt(goal)+' soru</span></div><progress max="'+goal+'" value="'+Math.min(goal,today)+'" aria-label="Günlük hedef"></progress><small>'+(today>=goal?'Bugünkü hedefinize ulaştınız.':fmt(goal-today)+' soru kaldı')+'</small></div>'
}
function autoAdvance(move){
 const line=document.createElement('div')
 line.className='autoNext'
 line.innerHTML='<span></span><button class="link">Bu soruda bekle</button>'
 $('feedback').append(line)
 let left=3
 const paint=()=>line.firstChild.textContent=left+' sn sonra sonraki soru'
 paint()
 function stop(){
  clearInterval(timer)
  line.remove()
  document.removeEventListener('visibilitychange',stop)
  document.removeEventListener('pointerdown',stopOnInteraction,true)
  document.removeEventListener('keydown',stopOnInteraction,true)
 }
 function stopOnInteraction(e){if(!line.contains(e.target))stop()}
 const timer=setInterval(()=>{
  if(!line.isConnected||!dlg.hidden||settingsDialog.open||document.hidden||!automatic)return stop()
  if(--left>0)return paint()
  stop()
  move()
 },1000)
 line.lastChild.onclick=stop
 document.addEventListener('visibilitychange',stop)
 document.addEventListener('pointerdown',stopOnInteraction,true)
 document.addEventListener('keydown',stopOnInteraction,true)
}

const memory=new Map()
let progress, current, items, loadedPanel
function panelWarning(){
 let bar=$('panelWarning')
 if(!bar){
  bar=document.createElement('div')
  bar.id='panelWarning'
  bar.setAttribute('role','alert')
  document.querySelector('header').after(bar)
 }
 bar.textContent=progress.conflict?'Kayıt başka sekmede değişti. Bu sekmedeki değişiklikler geçici. Güncel kaydı görmek için sayfayı yenileyin.':'Tarayıcıya kaydedilemiyor. Değişiklikler bu oturumda tutulacak.'
}
function readPanel(id){
 $('panelWarning')?.remove()
 loadedPanel=undefined
 const cached=memory.get(id)
 if(cached?.temporary)return cached
 try{
  const raw=localStorage.getItem(key+'.panel.'+id)
  const data=raw===null?{answers:{},recent:[]}:JSON.parse(raw)
  if(!data?.answers||typeof data.answers!=='object'||!Array.isArray(data.recent))throw Error()
  loadedPanel=raw
  return data
 }catch{return {answers:{},recent:[],temporary:true}}
}
function savePanel(){
 try{
  const storage=key+'.panel.'+current.id
  if(loadedPanel===undefined||progress.temporary)throw Error()
  if(localStorage.getItem(storage)!==loadedPanel){progress.conflict=true;throw Error()}
  if(progress.legacy){progress.legacy.edited=true;delete progress.legacy.before}
  const next=JSON.stringify(progress)
  localStorage.setItem(storage,next)
  loadedPanel=next
 }catch{
  progress.temporary=true
  memory.set(current.id,progress)
  panelWarning()
 }
}
function week(){
 const dates=Array.from({length:7},(_,i)=>new Date(Date.parse(now())-(6-i)*86400000).toISOString().slice(0,10))
 const counts=dates.map(d=>progress.daily?.[d]||0)
 const max=Math.max(...counts,1)
 return '<div class="week">'+dates.map((d,i)=>'<div title="'+short(d)+' · '+counts[i]+' yanıt"><b>'+counts[i]+'</b><i style="height:'+Math.round(4+counts[i]*42/max)+'px"></i>'+new Date(d+'T12:00:00Z').toLocaleDateString('tr',{weekday:'short'}).slice(0,3)+'</div>').join('')+'</div>'
}
function dashboard(p){
 current=p
 if(p.archiveOnly){
  main.innerHTML='<div class="wrap"><div class="title"><h1>'+esc(p.name)+'</h1><button class="change" onclick="select(0)">Tercihimi değiştir</button></div><section class="panel"><h2>Adli Tıp Kurumu · Görevde yükselme</h2>'+officialSources(p)+interviewLink(p)+'<button class="link" onclick="agenda(0,&quot;archive&quot;,current.tab)">Arşiv takvimini aç →</button></section></div>'
  scrollTo(0,0)
  return
 }
 progress=readPanel(p.id)
 if(progress.temporary)panelWarning()
 progress.bookmarks??={}
 items=[...new Set(p.units.flatMap(u=>u[3]))]
 const allowed=new Set(items)
 for(const [code,t] of [['',progress.test],...Object.entries(progress.unitTests||{})]){
  if(!t||t.seq.every(id=>allowed.has(id)))continue
  progress.suspended??=[]
  progress.suspended.push({code,t})
  if(code)delete progress.unitTests[code]
  else delete progress.test
 }
 settleExpired()
 const run=latestPractice()
 const historyAvailable=progress.result||progress.attempts?.length
 const resumes=Object.entries(progress.unitTests||{}).filter(([code])=>p.units.some(u=>u[4]===code))
 const stars=items.filter(k=>progress.bookmarks[k])
 const done=items.filter(id=>id in progress.answers),bad=done.filter(id=>!progress.answers[id])
 const next=items.find(id=>!(id in progress.answers))||bad[0]||items[0]
 const completed=p.units.filter(u=>u[3].length&&u[3].every(id=>id in progress.answers)).length
 const log=progress.recent.filter(a=>items.includes(a.id))
 const group=[p.tab,p.area].filter(Boolean).join(' · ')||p.context
 main.innerHTML=`<section class="cap">${art}<div class="wrap"><div class="row">${seal(p.inst)}<div class="who"><small>${esc(orgs[p.inst].title)} · ${esc(group)}</small><h1>${esc(p.name)}</h1></div><button class="change" onclick="select()">Tercihimi değiştir</button></div></div></section>
 <div class="wrap desk"><aside>
 <section><h2>Hazırlık panelim</h2>
 <div class="facts">${p.target?'<div><b>'+p.target+'</b> soru</div>':''}${p.time?'<div><b>'+p.time+'</b> dakika</div>':''}<div><b>${p.units.length}</b> konu</div></div>
 ${next?'<button class="primary" id="start">'+(run?'Kaldığım yerden devam et':done.length===items.length?'Tekrar çalış':done.length?'Devam et':'Soru çözmeye başla')+' →</button><small>'+(run?esc(run.unit===null?'Soru çalışması':p.units[run.unit][0])+' · '+(run.seq.indexOf(run.entry.id)+1)+' / '+fmt(run.seq.length):fmt(items.length)+' çalışma sorusu')+'</small>':'<p>Bu unvan için henüz soru yok.</p>'}
 ${items.length?`<div class="actions">${!progress.test&&p.planAvailable?'<button id="fullExam" onclick="fullExam()">İlan dağılımıyla deneme →</button>':''}<button id="custom" onclick="${progress.test?'examPage()':'setupTest()'}">${progress.test?'Denemeye devam et':'Özel deneme oluştur'} →</button>${stars.length?'<button id="savedQ">Kaydettiklerimi çöz ('+stars.length+')</button>':''}</div>`:''}
 ${resumes.length||historyAvailable?`<div class="actions">${resumes.map(([code])=>'<button data-resume="'+esc(code)+'">'+esc(p.units.find(u=>u[4]===code)[0])+' · Devam et</button>').join('')}${historyAvailable?'<button id="historyTests" onclick="examHistory()">Deneme geçmişi</button>':''}</div>`:''}
 </section>
 ${savedArticles(p)}
 ${previousEntry(p)}
 <section><h2>İlerlemem</h2><div class="actions"><button id="studyDetails" onclick="gotoPage('#/gecmis/'+encodeURIComponent(current.id))">Çalışma geçmişim →</button>${bad.length?'<button id="review">Yanlışlarımı çöz ('+bad.length+')</button>':'<small>Tekrar bekleyen yanlışınız yok.</small>'}</div>${dailyGoal()}<small>Son 7 gün · Yanıt sayısı</small>${week()}<div class="meter" aria-label="Çözülen soru"><progress max="${items.length||1}" value="${done.length}"></progress><strong>${done.length} / ${items.length}</strong></div>
 <div class="stat">Doğru<b>${done.length-bad.length}</b></div><div class="stat">Yanlış<b>${bad.length}</b></div>
 <div class="stat">Tamamlanan konu<b>${completed} / ${p.units.length}</b></div>

 <small>${progress.temporary?'Değişiklikler yalnızca bu oturumda saklanıyor.':'Bu tarayıcıdaki son yanıtlarınız esas alınır.'}</small></section></aside>
 <section class="subjects"><div class="row"><h2>Sınav konuları</h2><input type="search" placeholder="Konu ara" aria-label="Konu ara" id="subject"></div>
 <div id="pickStatus"></div>${interviewLink(p)}<div id="syllabus"></div></section>
 ${coach(p,bad,log)}</div>`
 platform();participation()
 main.querySelectorAll('[data-resume]').forEach(b=>b.onclick=()=>examPage(b.dataset.resume))
 if($("savedQ"))$("savedQ").onclick=()=>practice(stars[0],stars)
 if(next)$('start').onclick=()=>run?continuePractice(run):practice(next)
 if(bad.length)$('review').onclick=()=>practice(bad[0],bad)
 main.querySelectorAll('.recent').forEach(b=>b.onclick=()=>practice(items[b.dataset.idx]))
 $('subject').oninput=showTopics
 showTopics();scrollTo(0,0)
}
function showTopics(){
 let mode=$('pickStatus').dataset.mode||'Tümü'
 const modes=['Tümü','Kalan','Tamamlanan','Yanlışım var']
 const allow=(ids,m)=>m==='Tümü'||(m==='Tamamlanan'&&ids.length&&ids.every(id=>id in progress.answers))||(m==='Kalan'&&ids.some(id=>!(id in progress.answers)))||(m==='Yanlışım var'&&ids.some(id=>progress.answers[id]===false))
 $('pickStatus').innerHTML=modes.map(m=>'<button aria-pressed="'+(mode===m)+'" data-mode="'+m+'">'+m+' · '+current.units.filter(u=>allow(u[3],m)).length+'</button>').join('')
 $('pickStatus').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('pickStatus').dataset.mode=b.dataset.mode;showTopics()})
 const oral=$('oralTopic')
 if(oral)oral.hidden=mode!=='Tümü'||!norm('Mülakat sözlü sınav görüşme').includes(norm($('subject').value))
 let prev=null,html=''
 current.units.forEach(([title,group,quota,ids],i)=>{
 if(!allow(ids,mode)||!norm(title+' '+group).includes(norm($('subject').value)))return
 if(prev!==group){html+='<h3>'+esc(group||'Konu listesi')+'</h3>';prev=group}
 const done=ids.filter(id=>id in progress.answers).length
 html+='<a class="topic" href="'+topicLink(current,current.units[i])+'" data-unit="'+i+'"><span>'+esc(title)+'</span><small>'+(quota?'Sınavda '+quota+' soru':'')+'</small><b>'+(ids.length?fmt(ids.length)+' soru':'Soru bekleniyor')+(done&&done===ids.length?' ✓':'')+'</b><b class="topicAction">İncele ›</b></a>'
 })
 $('syllabus').innerHTML=html||(oral&&!oral.hidden?'':'<p>Konu bulunamadı.</p>')
 $('syllabus').querySelectorAll('a').forEach(b=>b.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openUnit(Number(b.dataset.unit))}})
}
function showBasis(host,id,y){
 const detail=document.createElement('details')
 detail.className='questionBasis'
 detail.innerHTML='<summary>Dayanak'+(y[7]?' · '+esc(y[7]):'')+'</summary>'+
  (y[9]?'<blockquote>'+esc(y[9])+'</blockquote><button class="link" onclick="listenTo(this)">Dinle</button>':'')+
  '<div class="basisFull"></div>'
 const full=detail.querySelector('.basisFull')
 let loaded=false
 detail.ontoggle=async()=>{
  if(!detail.open){
   if(speaker&&detail.contains(speaker))stopSpeech()
   return
  }
  if(loaded)return
  loaded=true
  full.textContent='Madde metni yükleniyor…'
  const parts=await gysPanel.articles(id)
  if(!detail.isConnected)return
  full.replaceChildren()
  for(const part of parts){
   if(!part){loaded=false;full.insertAdjacentHTML('beforeend','<p>Madde metni alınamadı. Yeniden denemek için kapatıp açın.</p>');continue}
   const {law,article,version}=part
   const quote=String(y[9]||'').trim()
   full.insertAdjacentHTML('beforeend','<h3>'+esc(law)+' · Madde '+esc(article.no)+'</h3>'+
    '<small>'+esc(article.baslik||'')+(version?' · '+esc(version)+' sürümü':'')+'</small>'+
    '<div class="provisions">'+article.fikralar.map(s=>'<p>'+(quote&&s.trim()===quote?'<mark>'+esc(s)+'</mark>':esc(s))+'</p>').join('')+'</div>'+
    '<button class="link" onclick="listenTo(this)">Maddeyi dinle</button>')
  }
  try{
   const url=new URL(y[8])
   if(url.protocol==='https:'&&/(^|\.)gov\.tr$/.test(url.hostname)){
    const a=document.createElement('a')
    a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Resmî kaynağı aç ↗'
    full.append(a)
   }
  }catch{}
 }
 host.append(detail)
}
function practice(id,sequence=items,unit=null,round=new Map(),bank={},restoredOrder){
 if(!bank[id]&&needBank(()=>practice(id,sequence,unit,round,bank,restoredOrder)))return
 const y=bank[id]||audit.examples[id]||progress.savedQuestions[id],order=round.get(id)?.order||restoredOrder||round.preset?.[id]||questionOptions('exam',[1,2,3,4,5].filter(n=>y[n])),i=sequence.indexOf(id)
 const persist=!/^#\/(?:okuma|gecmis)\//.test(location.hash)&&!bank[id]&&items.includes(id)&&(unit===null||current.units[unit])
 if(persist)checkpoint(unit,id,sequence,round,order)

 main.innerHTML=`<div class="wrap practice"><div class="box" id="quiz"><div class="row quizNav"><button class="link" id="exitQuiz">← ${unit===null?"Hazırlık panelim":"Konuya dön"}</button><small aria-label="Soru ${i+1} / ${sequence.length}">${i+1}/${sequence.length}</small></div><small>${esc(current.units.find(u=>u[3].includes(id))?.[0]||current.units[unit]?.[0]||current.name)}</small><h2>${questionHTML(y[0])}</h2>${order.map((n,j)=>'<button class="item"><strong>'+'ABCDE'[j]+'</strong>'+esc(y[n])+'</button>').join('')}<div id="feedback" role="status"></div></div></div>`
 $('exitQuiz').parentElement.append(Object.assign(document.createElement('button'),{id:'starQ',className:'link',textContent:progress.bookmarks[id]?'★ Kaydedildi':'☆ Soruyu kaydet',onclick:e=>bookmark(id,e.currentTarget,y)}))
 $('quiz').updateChoices=()=>{
  if(!round.has(id)&&order.length!==counts.exam)practice(id,sequence,unit,round,bank)
 }
 const leave=()=>{
  if(location.hash.startsWith('#/okuma/')||location.hash.startsWith('#/gecmis/'))return route()
  return unit===null?backToPanel():openUnit(unit)
 }
 if(location.hash.startsWith('#/okuma/'))$('exitQuiz').textContent='← Maddeye dön'
 if(location.hash.startsWith('#/gecmis/'))$('exitQuiz').textContent='← Geçmişe dön'
 $('exitQuiz').onclick=leave
 const buttons=$('quiz').querySelectorAll('button.item')
 const move=step=>{if(sequence[i+step])practice(sequence[i+step],sequence,unit,round,bank)}
 quizTools(id,()=>move(-1),()=>sequence[i+1]?move(1):$('forward')?.click(),y)
 if(i){
  const prev=document.createElement('button')
  prev.className='link';prev.textContent='← Önceki soru';prev.onclick=()=>move(-1)
  $('quiz').querySelector('.quizTools div').prepend(prev)
 }
 function reveal(j){
 const ok=order[j]===1
 const fresh=!round.has(id)
 if(fresh){
  round.set(id,{order,j})
  if(persist)progress.practice[practiceKey(unit)].answered=[...round]
  remember(id,ok,false,bank[id]?undefined:order[j])
 }
 buttons.forEach((el,k)=>{
  el.disabled=true
  if(order[k]===1||j===k){
   const correct=order[k]===1
   el.classList.add(correct?'good':'bad')
   const result=correct?(ok?'Doğru seçtiniz':'Doğru cevap'):'Yanıtınız'
   el.setAttribute('aria-label',result+' · '+el.textContent)
  }
 })
 $('feedback').innerHTML=gysPanel.explain(y[6],order)+'<button id="forward" class="primary">'+(sequence[i+1]?'Sonraki soru →':$('exitQuiz').textContent.replace('← ',''))+'</button>'
 if(y[9]||y[7])showBasis($('feedback'),id,y)
 $('forward').onclick=()=>{
  if(sequence[i+1])return move(1)
  if(persist){delete progress.practice[practiceKey(unit)];savePanel()}
  leave()
 }
 if(fresh&&automatic&&ok&&sequence[i+1])autoAdvance(()=>move(1))
 }
 buttons.forEach((b,j)=>b.onclick=()=>{reveal(j);$('feedback').scrollIntoView({block:'nearest'})})
 if(round.has(id))reveal(round.get(id).j)
 scrollTo(0,0)
}

const calendarIcon='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v6M16 2v6M7 14h3m3 0h4m-10 3h3"/></svg>'
function agenda(i,filter='',group=''){
 const today=now(), currentMonth=today.slice(0,7)
 const source=calendarRows(i,group).sort((a,b)=>a.start.localeCompare(b.start))
 const past=source.filter(e=>e.end<today).reverse(),live=source.filter(e=>e.end>=today)
 let month=currentMonth,day='',kind='',archive=false,allDates=true
 function switchPeriod(history){
  archive=history;day='';allDates=true
  month=history?(past.find(e=>!kind||e.type===kind)?.end.slice(0,7)||currentMonth):currentMonth
 }
 switchPeriod(filter==='archive')
 dlg.classList.add('agenda')
 dlg.innerHTML=`<div class="calHead"><div><small>${i<0?'Adalet Bakanlığı':esc(orgs[i].title)+(group&&group!=='Tümü'?' · '+esc(group):'')}</small><h2>Sınav ve ilan takvimi</h2></div><button aria-label="Kapat" class="close" onclick="closePage()">✕</button></div><div class="periodBar" role="group" aria-label="Kayıt dönemi"><button data-period="current">Güncel ve yaklaşan (${live.length})</button><button data-period="past">Arşiv (${past.length})</button></div><div class="calBody"><div class="month"><div class="row"><button aria-label="Önceki ay" data-step="-1">‹</button><strong id="monthTitle"></strong><button aria-label="Sonraki ay" data-step="1">›</button></div><div id="days"></div><div class="legend"><span>Sınav</span><span>İlan ve sonuç</span><button id="today">Bugün</button></div></div><div class="diary"><div id="filters"></div><div id="list" aria-live="polite"></div></div></div><div class="calFoot">26 Aralık 2026 tarihli kayıtlar · Türkiye saati</div>`
 function paint(){
 const [y,m]=month.split('-').map(Number),start=new Date(y,m-1,1),total=new Date(y,m,0).getDate()
 dlg.classList.toggle('pastDates',archive)
 dlg.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.period==='past')===archive)))
 const active=(archive?past:live).filter(e=>!kind||e.type===kind)
 const hit=d=>active.filter(e=>e.start<=d&&e.end>=d)
 $('monthTitle').textContent=start.toLocaleDateString('tr',{month:'long',year:'numeric'})
 $('days').innerHTML='Pt Sa Ça Pe Cu Ct Pa'.split(' ').map(s=>'<small>'+s+'</small>').join('')+'<span></span>'.repeat((start.getDay()+6)%7)
 for(let n=1;n<=total;n++){
 const d=month+'-'+String(n).padStart(2,'0'),match=hit(d)
 $('days').insertAdjacentHTML('beforeend',`<button data-date="${d}" aria-pressed="${day===d}" aria-label="${short(d)}, ${match.length} kayıt" class="${today===d?'now ':''}${match.some(e=>e.type==='Sınav')?'exam ':''}${match.some(e=>e.type!=='Sınav')?'note':''}">${n}</button>`)
 }
 $('filters').innerHTML=['','Sınav','İlan','Sonuç'].map((k,n)=>'<button data-kind="'+k+'" aria-pressed="'+(kind===k)+'">'+['Tümü','Sınav','İlan','Sonuç'][n]+'</button>').join('')
 const onPage=day?hit(day):allDates?active:active.filter(e=>e.start.slice(0,7)<=month&&e.end.slice(0,7)>=month)
 const entry=e=>`<article><button class="stamp" data-jump="${e.start}"><b>${e.start.slice(-2)}</b>${short(e.start).split(' ')[1]}</button><div><small><b class="calState">${eventStatus(e,today)}</b> · ${esc(e.label)}</small><h3>${esc(e.title)}</h3><small>${when(e)}</small>${e.summary?'<details><summary>İlan özeti</summary><p>'+esc(e.summary)+'</p></details>':''}<a target="_blank" rel="noopener noreferrer" href="${esc(e.url)}">Resmî kaynak ↗</a></div></article>`
 const caption=allDates?(archive?'Geçmiş kayıtlar · En yeniden eskiye':'Güncel ve yaklaşan kayıtlar'):(day?short(day):$('monthTitle').textContent)
 const reset=allDates?'':'<button class="link" id="clear">'+(archive?'Arşivin tamamı':'Tüm tarihler')+' ↗</button>'
 let empty=allDates?(archive?'Arşivde bu türde kayıt yok.':'Takvimde güncel veya yaklaşan kayıt yok.'):'Bu '+(day?'gün':'ay')+' için kayıt yok.'
 if(!archive&&past.length)empty+='<br><button class="link" data-period="past">Geçmiş kayıtları incele →</button>'
 $('list').innerHTML='<div class="dateHeading"><strong>'+caption+'</strong>'+reset+'</div>'+(onPage.map(entry).join('')||'<p class="calEmpty">'+empty+'</p>')
 $('list').scrollTop=0
 }
 dlg.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.classList.contains('close'))return
 const d=b.dataset
 if(d.period){kind='';switchPeriod(d.period==='past')}
 if(d.step){
  const dt=new Date(month+'-01T12:00:00Z')
  dt.setUTCMonth(dt.getUTCMonth()+Number(d.step))
  month=dt.toISOString().slice(0,7);day='';allDates=false
  archive=month<currentMonth
 }
 if(d.date){day=day===d.date?'':d.date;allDates=false;if(day)archive=day<today}
 if(d.jump){day=d.jump<today&&!archive?today:d.jump;month=day.slice(0,7);allDates=false}
 if(b.id==='clear')switchPeriod(archive)
 if(b.id==='today'){kind='';switchPeriod(false);day=today;allDates=false}
 if('kind' in d){kind=d.kind;switchPeriod(archive)}
 paint()
 if(d.date)dlg.querySelector('[data-date="'+d.date+'"]').focus({preventScroll:true})
 if('kind' in d)dlg.querySelector('[data-kind="'+kind+'"]').focus({preventScroll:true})
 }
 dlg.addEventListener('close',()=>{dlg.onclick=null;dlg.classList.remove('pastDates')},{once:true})
 paint();if(dlg.hidden)openPage();dlg.scrollTop=0
}
document.querySelector('header .row').insertAdjacentHTML('afterbegin','<button class="topcal" aria-label="Sınav takvimi" onclick="agenda(-1)">'+calendarIcon+'<span>Sınav takvimi</span></button>')

const fmt=n=>n.toLocaleString('tr-TR')
// Multiple titles can share a group. Only an explicit scope may cover them together.
function nextExam(p){
 const today=now()
 return events.filter(e=>{
  if(e.type!=='Sınav'||e.i!==p.inst||e.end<today||p.archiveOnly)return false
  if(e.exam&&e.exam!==p.exam||e.group&&e.group!==p.tab||e.announcementVersion&&e.announcementVersion!==p.date)return false
  if(e.profileIds)return e.exam===p.exam&&e.announcementVersion===p.date&&Array.isArray(e.profileIds)&&e.profileIds.includes(p.id)
  return !!e.group&&all.filter(x=>x.inst===e.i&&x.tab===e.group).length===1
 }).sort((a,b)=>a.start.localeCompare(b.start)||(a.time||'').localeCompare(b.time||''))[0]
}
function examHint(p){
 const e=nextExam(p)
 return e?'<small class="examHint">'+esc(when(e))+' · '+(e.time?eventStatus(e,now()):countdown(e))+'</small>':''
}
function countdown(e){
 if(!e)return ''
 const diff=Date.parse(e.start+'T'+(e.time||'00:00')+':00+03:00')-Date.now()
 if(diff<=0)return e.start!==e.end?'Sınav dönemi devam ediyor':'Bugün sınav günü'
 if(!e.time)return Math.round((Date.parse(e.start)-Date.parse(now()))/86400000)+' gün kaldı'
 const left=Math.ceil(diff/1000)
 return [[86400,Infinity,'gün'],[3600,24,'saat'],[60,60,'dk'],[1,60,'sn']].map(([s,m,l])=>'<span>'+String(Math.floor(left/s)%m).padStart(2,'0')+'<small>'+l+'</small></span>').join('')
}
function updateClock(){
 const el=$('countdown');if(!el)return
 const e=nextExam(current)
 if(!e||e.start!==el.dataset.start){dashboard(current);return}
 el.innerHTML=countdown(e)
}
setInterval(updateClock,1000)
let suggestions=[]
function coach(p,bad,log){
 const e=nextExam(p),seen=new Set()
 suggestions=[]
 function offer(label,desc,ids){
 if(ids.length)suggestions.push({label,desc,ids:[...new Set(ids)]})
 }
 const units=p.units.filter(u=>u[3].length)
 const open=u=>u[3].filter(id=>!(id in progress.answers))
 const recent=log.map(a=>({...a,unit:units.find(u=>u[3].includes(a.id))})).filter(a=>a.unit&&!seen.has(a.unit)&&seen.add(a.unit))
 const pending=recent.find(a=>open(a.unit).length)?.unit
 offer('Yanlışlarına geri dön',bad.length+' soruyu yeniden çöz',bad)
 if(pending)offer('Kaldığın yerden devam et',pending[0],open(pending))
 const high=units.filter(u=>u!==pending&&open(u).length).sort((a,b)=>(b[2]||0)-(a[2]||0))[0]
 if(high)offer(high[2]?'Sınavda '+high[2]+' soru':'Yeni bir konu',high[0],open(high))
 const mixed=units.flatMap(u=>open(u).slice(0,1)).slice(0,5)
 if(mixed.length>1)offer('Kısa tur · '+mixed.length+' soru','Farklı konulardan sorular',mixed)
 if(!suggestions.length&&items.length)offer('Pekiştirme turu','Son çalıştığın soruları tekrarla',log.length?log.map(a=>a.id):items.slice(0,5))
 return `<aside class="coaching">
 <section class="examBox"><div class="row"><h2>${e?'Sınava kalan süre':'Sınav takvimi'}</h2><button class="link" onclick="agenda(${p.inst},&quot;&quot;,current.tab)">Takvim →</button></div>
 ${e?`<div id="countdown" data-start="${e.start}">${countdown(e)}</div><small>${esc(e.label)} · ${when(e)} TSİ</small><a target="_blank" rel="noopener" href="${esc(e.url)}">Resmî kaynak ↗</a>`:'<small>Bu unvan için takvimde yaklaşan sınav kaydı yok.</small>'}
 ${officialSources(p)}<div id="participation">Bugünkü katılım kontrol ediliyor…</div></section>
 <section><h2>Çalışma önerilerim</h2>${suggestions.slice(0,3).map((a,i)=>`<button class="suggest" onclick="beginSet(${i})"><b>${esc(a.label)}</b><span>${esc(a.desc)}</span>${icon('next')}</button>`).join('')||'<p>Henüz soru yok. Sınav konularını ve ilanları inceleyebilirsin.</p>'}
 ${items.length?'<button class="notebook" onclick="notes()">Çalışma defterim <span>→</span></button>':''}</section>
 ${recent.length?'<section><h2>Son çalışmalarım</h2>'+recent.map(a=>'<button class="recent" data-idx="'+items.indexOf(a.id)+'"><b>'+esc(a.unit[0])+'</b><small>'+esc(a.day)+' · '+(a.ok?'Doğru':'Yanlış')+'</small></button>').join('')+'</section>':''}
 </aside>`
}
function beginSet(i){const ids=suggestions[i].ids;practice(ids[0],ids)}
function notes(){
 if(needBank(notes))return
 const list=items.filter(id=>id in progress.answers).sort((a,b)=>Number(progress.answers[a])-Number(progress.answers[b]))
 dlg.innerHTML='<div class="row"><h2>Çalışma defterim</h2><button aria-label="Kapat" class="close" onclick="closePage()">✕</button></div><small>'+esc(current.name)+' · Yanlışlar önce</small>'+ (list.map(id=>{
 const y=audit.examples[id],ref=y[7]||''
 return '<details class="noteCard"><summary>'+questionHTML(y[0])+'</summary><p><b>Doğru yanıt</b> · '+esc(y[1])+'</p>'+gysPanel.explain(y[6])+(/^https:\/\/(www\.)?mevzuat\.gov\.tr\//.test(y[8])?'<a href="'+encodeURI(y[8])+'" target="_blank" rel="noopener">'+esc(ref||'Mevzuat')+' ↗</a>':esc(ref))+'</details>'
 }).join('')||'<p>İlk soruyu çözdüğünde burada açıklamasını ve varsa mevzuat dayanağını bulacaksın.</p>')+'<label>Kendi notlarım<textarea rows="4" id="memo" placeholder="Bu unvan için hatırlamak istediklerim…"></textarea></label><small id="memoStatus">Yalnız bu tarayıcıda saklanır.</small>'
 $('memo').value=progress.memo||''
 $('memo').oninput=()=>{progress.memo=$('memo').value;savePanel();$('memoStatus').textContent=progress.temporary?'Yalnız oturumda tutuldu':'Bu tarayıcıya kaydedildi'}
 openPage();dlg.scrollTop=0
}
function platform(){
 const el=document.createElement('section')
 el.setAttribute('aria-label','Platform istatistikleri')
 el.className='wrap platform'
 const archived=all.filter(p=>p.archiveOnly).length
 el.innerHTML=`<div class="catalogStats"><span><b>${orgs.filter((_,i)=>list(i).length).length}</b> etkin kurum</span><span><b>${fmt(all.length-archived)}</b> çalışma profili</span>${archived?'<span><b>'+fmt(archived)+'</b> arşiv kaydı</span>':''}<span><b>${fmt(audit.questions)}</b> benzersiz soru</span></div>
 <div class="solutionStats"><strong>Çözülen soru</strong><span>Bugün <b id="todayN">—</b></span><span>Toplam <b id="everN">—</b></span><small id="updated">Sayaç okunuyor…</small></div>`
 main.querySelector('.hero,.cap').after(el)
 refreshTotals()
}
async function refreshTotals(){
 const el=$('updated')
 if(!el)return
 try{
 const g=await (await gysPanel.totals()).json()
 if(!Date.parse(g.stamp)||!Number.isSafeInteger(g.bugun)||!Number.isSafeInteger(g.toplam)||g.bugun<0||g.toplam<g.bugun)throw Error()
 if(!el.isConnected)return
 const d=new Date(g.stamp),day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(d)
 $('todayN').textContent=day===now()?fmt(g.bugun):'—'
 $('everN').textContent=fmt(g.toplam)
 el.textContent='Güncelleme '+d.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',...(day!==now()?{dateStyle:'short'}:{}),timeStyle:'short'})+' TSİ'
 }catch{el.textContent='Sayaç alınamadı'}
}
function participation(){
 const el=$('participation')
 if(el)el.hidden=true
}
setInterval(()=>{if(!document.hidden){refreshTotals();participation()}},60000)


function quizTools(id,prev,next,y){
 const quiz=$('quiz')
 const bar=document.createElement('div')
 bar.className='quizTools'
 const path=y[10]||'/soru/'+encodeURIComponent(id)+'/'
 const page=new URL(path,'https://gys.657.com.tr/')
 bar.innerHTML='<div><button class="link" data-report="hata">Hata bildir</button><button class="link" data-report="telif">Telif bildir</button><a class="link" target="_blank" rel="noopener">Soru sayfası</a></div><small>Kısayollar: <span><kbd>A–E</kbd> veya <kbd>1–5</kbd> şık</span> <span><kbd>Enter</kbd> veya <kbd>→</kbd> sonraki</span> <span><kbd>←</kbd> önceki</span> <span><kbd>K</kbd> kaydet</span></small>'
 if(quiz.querySelectorAll('.item').length===2){
  const keys=bar.querySelectorAll('kbd')
  keys[0].textContent='A–B';keys[1].textContent='1–2'
 }
 const a=bar.querySelector('a')
 if(page.origin==='https://gys.657.com.tr'&&!id.startsWith('ozel-')&&(!id.startsWith('mul-')||y[10]))a.href=page.href
 else a.remove()
 if(!$('starQ')){
  const star=document.createElement('button')
  star.className='link';star.id='starQ'
  star.textContent=progress.bookmarks[id]?'★ Kaydedildi':'☆ Soruyu kaydet'
  star.onclick=()=>bookmark(id,star,y)
  bar.firstChild.append(star)
 }
 bar.querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>reportQuestion(id,b.dataset.report,y))
 quiz.append(bar)
 $('starQ')?.setAttribute('aria-pressed',!!progress.bookmarks[id])
 if($('starQ')){
  $('starQ').title='Daha sonra hazırlık panelinden tekrar çözmek için kaydet'
  const status=document.createElement('small')
  status.id='savedHint'
  status.setAttribute('role','status')
  $('starQ').closest('.row')?.after(status)
 }
 quiz.shortcuts={prev,next}
}
document.addEventListener('keydown',e=>{
 const quiz=$('quiz')
 if(!quiz?.shortcuts||e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('#dlg:not([hidden])')||e.target.closest('input,textarea,select,[contenteditable]'))return
 const k=e.key.toLowerCase()
 if(k==='enter'&&e.target.closest('a,button:not(.item)'))return
 if(!/^[a-ek1-5]$/.test(k)&&!['enter','arrowright','arrowleft'].includes(k))return
 e.preventDefault()
 if(k==='k')$('starQ')?.click()
 else if(k==='arrowleft')quiz.shortcuts.prev()
 else if(k==='enter'||k==='arrowright')quiz.shortcuts.next()
 else {if(e.target.closest('button,a'))e.target.blur();quiz.querySelectorAll('.item')['abcde'.includes(k)?'abcde'.indexOf(k):Number(k)-1]?.click()}
})
function reportQuestion(id,tur,y){
 const local=location.hostname!=='gys.657.com.tr'
 const title=tur==='telif'?'Telif bildir':'Hata bildir'
 const storage='gys.report.'+id+'.'+tur
 dlg.innerHTML='<div class="row"><h2>'+title+'</h2><button class="close" aria-label="Kapat">×</button></div><small>'+esc(id)+'</small><p>'+questionHTML(y[0])+'</p><form class="report"><label>'+(tur==='telif'?'Kaynak ve hak sahibi':'İlgili madde ve gerekçeniz')+'<textarea required minlength="10" maxlength="2000" rows="5" placeholder="En az 10 karakter"></textarea></label><p role="status"></p><button class="primary">'+(local?'Taslağı kaydet':'Gönder')+'</button></form>'
 const form=dlg.querySelector('form'),input=form.querySelector('textarea'),info=form.querySelector('p')
 dlg.querySelector('.close').onclick=()=>closePage()
 if(local){
  info.textContent='Yerel önizleme. Taslak yalnız bu tarayıcıda saklanır, gönderilmez.'
  try{input.value=localStorage.getItem(storage)||''}catch{}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const text=input.value.trim()
  if(text.length<10){info.textContent='En az 10 karakter yazın.';return}
  const submit=form.querySelector('button')
  submit.disabled=true
  try{
   if(local){localStorage.setItem(storage,text);info.textContent='Taslak bu tarayıcıya kaydedildi. Gönderilmedi.';submit.disabled=false;return}
   const r=await fetch('/_657-servis/api/gys/bildir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({soruId:id,tur,aciklama:text,surum:audit.poolVersion})})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(!data.id)throw Error()
   info.textContent='İncelemeye alındı. Bildirim kodu '+data.id
  }catch{submit.disabled=false;info.textContent=local?'Taslak kaydedilemedi.':'Gönderim doğrulanamadı.'}
 }
 openPage();input.focus()
}

function startPaper(u,{rows,sureDk}){
 const code=u[4]
 progress.unitTests??={}
 if(progress.unitTests[code])return
 const t={seq:rows.map(r=>r[0]),choices:rows.map(r=>counts.exam===2?questionOptions('exam',r[1]):r[1]),marked:{},i:0,
  questions:Object.fromEntries(rows.map(([id,,y])=>[id,y])),
  started:Date.now(),label:u[0],code}
 t.deadline=t.started+sureDk*60000
 progress.unitTests[code]=t
 savePanel()
 examPage(code)
}
function expired(t){return !!t.deadline&&Date.now()>=t.deadline}
function examTime(ms){
 const seconds=Math.ceil(Math.max(0,ms)/1000)
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
function archiveExam(t,code){
 if(t.finished)return
 if(code)delete progress.unitTests[code]
 else delete progress.test
 t.code=code
 t.expired=expired(t)
 t.finished=t.expired?t.deadline:Date.now()
 const answered=t.seq.filter(k=>t.marked[k])
 for(const id of answered)remember(id,t.marked[id]===1,true,t.questions?undefined:t.marked[id])
 progress.attempts??=[]
 if(progress.result){progress.attempts.unshift(progress.result);delete progress.result}
 progress.attempts.unshift(t)
 progress.attempts.length=Math.min(10,progress.attempts.length)
 savePanel()
 if(answered.length)participation(true,answered.length)
}
function settleExpired(){
 if(progress.test&&expired(progress.test))archiveExam(progress.test)
 for(const [code,t] of Object.entries(progress.unitTests||{}))if(expired(t))archiveExam(t,code)
}
function displayClock(t,code){
 const el=$('examClock')
 if(!el)return
 function tick(){
  if(!el.isConnected)return
  if(expired(t)){
   if(!dlg.hidden)closePage()
   archiveExam(t,code)
   resultPage(code,t)
   return
  }
  el.textContent='Kalan süre · '+examTime(t.deadline-Date.now())
  setTimeout(tick,Math.min(1000,t.deadline-Date.now()))
 }
 tick()
}
function examHistory(code){
 settleExpired()
 const exams=(progress.attempts||[progress.result]).filter(t=>t&&(!code||t.code===code))
 main.innerHTML='<div class="wrap practice"><button class="link" id="exitHistory">← '+(code?'Konuya dön':'Hazırlık panelim')+'</button><h1>Deneme geçmişi</h1><p>'+esc(current.name)+' · Bu tarayıcıdaki son 10 deneme</p><div class="box">'+exams.map((t,i)=>{
  const right=t.seq.filter(id=>t.marked[id]===1).length,answers=Object.keys(t.marked).length
  const date=t.finished?new Date(t.finished).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'short',timeStyle:'short'})+' TSİ':'Önceki deneme'
  return '<button class="attempt" data-attempt="'+i+'"><span><strong>'+esc(t.label||'Özel deneme')+'</strong><small>'+date+(t.expired?' · Süre doldu':'')+'</small></span><span>'+right+' doğru · '+(answers-right)+' yanlış · '+(t.seq.length-answers)+' boş ›</span></button>'
 }).join('')+'</div></div>'
 $('exitHistory').onclick=()=>returnFromExam(code)
 main.querySelectorAll('[data-attempt]').forEach(b=>b.onclick=()=>resultPage(code,exams[b.dataset.attempt]))
 scrollTo(0,0)
}

// Flags belong to one attempt. They never add or remove a permanent bookmark.
function examNavigation(t,code){
 const id=t.seq[t.i]
 t.flags??=[]
 const tools=document.createElement('div')
 tools.className='examNav'
 tools.innerHTML='<button class="link" id="examMap">Soru haritası</button><button class="link" id="flagQuestion"></button>'
 $('quiz').before(tools)
 const flag=$('flagQuestion')
 function update(){
  const active=t.flags.includes(id)
  flag.setAttribute('aria-pressed',String(active))
  flag.textContent=active?'İşareti kaldır':'Sonra incele'
  $('examMap').textContent='Soru haritası'+(t.flags.length?' · '+t.flags.length+' işaretli':'')
 }
 update()
 flag.onclick=()=>{
  if(expired(t))return examPage(code)
  t.flags=t.flags.includes(id)?t.flags.filter(x=>x!==id):[...t.flags,id]
  savePanel()
  update()
 }
 $('examMap').onclick=()=>{
  if(expired(t))return examPage(code)
  const flags=new Set(t.flags)
  const blanks=t.seq.filter(k=>!t.marked[k]).length
  dlg.innerHTML='<div class="row"><h2>Soru haritası</h2><button class="close" aria-label="Kapat" onclick="closePage()">×</button></div>'+
   '<p>'+(t.seq.length-blanks)+' yanıtlı · '+blanks+' boş · '+flags.size+' işaretli</p>'+
   '<div class="examNav"><button class="link" data-find="empty">İlk boş soruya git</button><button class="link" data-find="flag">İlk işaretliye git</button></div>'+
   '<small>✓ Yanıtlı　– Boş　⚑ Sonra incele</small><div class="examGrid"></div>'
  function jump(i){
   closePage()
   if(!expired(t)){t.i=i;savePanel()}
   examPage(code)
   scrollTo(0,0)
  }
  const grid=dlg.querySelector('.examGrid')
  t.seq.forEach((k,i)=>{
   const button=document.createElement('button')
   const answer=!!t.marked[k],marked=flags.has(k)
   button.textContent=String(i+1)
   button.append(Object.assign(document.createElement('small'),{textContent:(answer?'✓':'–')+(marked?' ⚑':'')}))
   button.setAttribute('aria-label',(i+1)+'. soru, '+(answer?'yanıtlı':'boş')+(marked?', işaretli':''))
   if(answer)button.classList.add('answered')
   if(i===t.i)button.setAttribute('aria-current','step')
   button.onclick=()=>jump(i)
   grid.append(button)
  })
  for(const button of dlg.querySelectorAll('[data-find]')){
   const index=t.seq.findIndex(k=>button.dataset.find==='empty'?!t.marked[k]:flags.has(k))
   button.disabled=index<0
   button.onclick=()=>jump(index)
  }
  openPage()
  grid.children[t.i].focus()
 }
}

async function fullExam(){
 const p=current
 if(progress.test)return
 dlg.innerHTML='<div class="row"><h2>İlan dağılımıyla deneme</h2><button class="close" aria-label="Kapat" onclick="closePage()">×</button></div><div id="fullPlan" role="status">Konu dağılımı kontrol ediliyor…</div>'
 openPage()
 const el=$('fullPlan')
 try{
  const response=await gysPanel.exam(p)
  const plan=await response.json()
  if(dlg.hidden||!el.isConnected||current!==p)return
  if(!response.ok||plan.title!==p.id||plan.version!==p.date||plan.total!==p.target||plan.minutes!==p.time)throw Error()
  const allowed=new Set(items)
  const ready=plan.seq.length===plan.total&&new Set(plan.seq).size===plan.total&&plan.seq.every(id=>allowed.has(id))
  el.innerHTML=`<p class="planTitle">${esc(p.name)} · ${short(plan.version)} ilanı</p>
   <dl class="planStats"><div><dt>Soru sayısı</dt><dd>${plan.total}</dd></div>
   <div><dt>Süre</dt><dd>${plan.minutes} dk</dd></div>
   <div><dt>İlan barajı</dt><dd>${plan.threshold} puan</dd></div></dl>
   <h3>Konu dağılımı</h3>
   ${plan.areas.map(a=>'<div class="stat"><span>'+esc(a.name.replace(/\s*\(\d+\s+soru\)$/i,''))+'</span><strong>'+a.count+' soru</strong></div>').join('')}`
  if(!ready){
   el.insertAdjacentHTML('beforeend','<p>Tüm konu kotaları karşılanamadı. Özel deneme ile çalışabilirsiniz.</p>'+plan.missing.map(x=>'<small>'+esc(x.name)+' · '+x.missing+' soru eksik</small>').join(''))
   return
  }
  el.insertAdjacentHTML('beforeend','<p>'+ (counts.exam===2?'İki şıklı çalışma seçili. Baraj değerlendirmesi yapılmaz.':'Beş şıklı deneme. Sonuç yalnızca çalışma amaçlıdır.')+' Süre başlattığınızda işler ve sayfadan çıksanız da devam eder.</p><button class="primary" id="startFull">Denemeyi başlat</button>')
  $('startFull').onclick=()=>{
   if(progress.test||current!==p)return
   const started=Date.now()
   progress.test={started,deadline:started+plan.minutes*60000,seq:plan.seq,choices:plan.seq.map(()=>questionOptions('exam')),marked:{},i:0,
    label:p.name+' · '+plan.version.slice(0,4)+' tam deneme',full:{total:plan.total,version:plan.version,threshold:plan.threshold}}
   closePage()
   savePanel()
   examPage()
  }
 }catch{el.textContent='İlan ve konu dağılımı doğrulanamadı. Deneme başlatılmadı.'}
}
function examScore(t,correct){
 if(!t.full)return ''
 if(t.full.total!==t.seq.length||!t.choices.every(c=>c.length===5))return '<p>Alıştırma sonucu · Baraj değerlendirmesi yapılmadı.</p>'
 const score=100*correct/t.full.total
 return '<p>Deneme puanı <strong>'+score.toLocaleString('tr-TR',{maximumFractionDigits:2})+' / 100</strong> · '+t.full.threshold+' puanlık baraj'+(score>=t.full.threshold?' karşılandı.':'ın altında.')+'</p>'
}

function dayDetails(period){
 const box=$('dayList'),end=now(),cutoff=new Date(end)
 if(period)cutoff.setUTCDate(cutoff.getUTCDate()-period+1)
 const start=period?cutoff.toISOString().slice(0,10):''
 const days=Object.keys(progress.daily||{}).filter(d=>d>=start&&validStudyDate(d)).sort().reverse()
 box.replaceChildren()
 for(const day of days){
  const details=document.createElement('details')
  const total=progress.daily[day],score=progress.scores?.[day]
  const result=score?' · '+score.correct+' doğru · '+(score.known-score.correct)+' yanlış':''
  details.innerHTML='<summary>'+short(day)+' · '+oldCount(total)+' yanıt'+result+'</summary>'
  box.append(details)
  details.ontoggle=async()=>{
   if(!details.open||details.children.length>1)return
   const entries=Object.entries(progress.journal?.[day]||{})
   const recorded=entries.reduce((n,[,r])=>n+r[0],0)
   const content=document.createElement('div')
   details.append(content)
   if(total>recorded)content.innerHTML='<small>'+(total-recorded)+' yanıt için soru ayrıntısı kaydedilmemiş.</small>'
   if(!entries.length)return
   const profile=current
   await loadBank()
   if(profile!==current||!content.isConnected)return
   const subjects=new Map()
   for(const u of profile.units)for(const id of u[3])if(!subjects.has(id))subjects.set(id,u[0])
   for(const [id,[count,good,first,last,slot,version]] of entries){
    const row=document.createElement('div')
    const answer=b=>b?'doğru':'yanlış'
    const q=audit.examples[id]
    row.innerHTML='<strong>'+esc(subjects.get(id)||'Önceki kapsam')+'</strong><small>'+count+' yanıt · '+good+' doğru · '+(count-good)+' yanlış · İlk yanıt '+answer(first)+(count>1?' · Son yanıt '+answer(last):'')+'</small><p>'+(q?questionHTML(q[0]):esc(id))+'</p>'
    if(q&&subjects.has(id)){
     if(version===audit.poolVersion&&q[slot]&&Number.isInteger(slot)&&slot>=1&&slot<=5){
      const review=document.createElement('details')
      review.innerHTML='<summary>Son seçimi ve açıklamayı incele</summary><p>'+esc(q[slot])+'</p>'+(last?'':'<p><strong>Doğru seçenek</strong> · '+esc(q[1])+'</p>')+gysPanel.explain(q[6])
      row.append(review)
     }
     const b=document.createElement('button')
     b.textContent='Tekrar çöz'
     b.onclick=()=>practice(id,[id])
     row.append(b)
    }
    content.append(row)
   }
  }
 }
}
function examDetails(){
 const box=$('historyTestsList')
 const list=[...(progress.result?[progress.result]:[]),...(progress.attempts||[])]
 box.innerHTML='<h2>Deneme geçmişi</h2>'+(list.length?'<small>Son 10 denemeye kadar</small>':'<p>Henüz tamamlanmış deneme yok.</p>')
 for(const t of list){
  const b=document.createElement('button')
  const right=t.seq.filter(k=>t.marked[k]===1).length,wrong=t.seq.filter(k=>t.marked[k]>1).length
  const date=t.finished?new Date(t.finished).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'})+' · ':''
  b.textContent=date+(t.label||'Özel deneme')+' · '+right+' doğru · '+wrong+' yanlış · '+(t.seq.length-right-wrong)+' boş →'
  b.onclick=()=>resultPage(t.code,t)
  box.append(b)
 }
 const recent=progress.recent||[]
 if(recent.length){
  const d=document.createElement('details')
  d.innerHTML='<summary>Son çalışılan sorular</summary>'+recent.map(x=>'<p>'+esc(x.day)+' · '+esc(current.units.find(u=>u[3].includes(x.id))?.[0]||x.id)+' · '+(x.ok?'Doğru':'Yanlış')+'</p>').join('')
  box.append(d)
 }
 const a=document.createElement('button')
 a.className='link'
 a.textContent='Eski GYS kayıtlarını incele →'
 a.onclick=previousRecords
 box.append(a)
}

// Totals without a recorded result must never be interpreted as incorrect answers.
function rememberHistory(id,ok,day,slot){
 progress.journal??={}
 const journal=progress.journal[day]??={}
 const record=journal[id]??=[0,0,ok,ok]
 record[0]++
 if(ok)record[1]++
 record[3]=ok
 record.length=4
 if(Number.isInteger(slot)&&slot>=1&&slot<=5)record.push(slot,audit.poolVersion)
 progress.scores??={}
 const score=progress.scores[day]??={known:0,correct:0}
 score.known++
 if(ok)score.correct++
 progress.errors??={}
 if(!ok)progress.errors[id]={count:(progress.errors[id]?.count||0)+1,last:day}
 else if(progress.answers[id]===false&&!progress.errors[id])progress.errors[id]={count:1,last:null}
}
function periodTotals(days){
 const end=now(),start=new Date(end)
 if(days)start.setUTCDate(start.getUTCDate()-days+1)
 const first=days?start.toISOString().slice(0,10):''
 let total=0,correct=0,known=0
 for(const [d,count] of Object.entries(progress.daily||{})){
  if(d<first||d>end||!validStudyDate(d))continue
  total+=oldCount(count)
  const score=progress.scores?.[d]
  if(score&&score.correct<=score.known&&score.known<=count){
   known+=oldCount(score.known)
   correct+=oldCount(score.correct)
  }
 }
 return {total,correct,wrong:known-correct,unknown:total-known}
}
function showStudyHistory(){
 document.title='Çalışma geçmişim · '+current.name+' · 657 GYS'
 main.innerHTML=workspaceTitle('Çalışma geçmişim','Hazırlık panelim',current.name)+
 '<div id="studyHistory" class="wrap workGrid"><div><section class="workBox"><h2>Çözüm özeti</h2><div class="historyTabs"></div><p role="status" id="periodSummary"></p><div id="dayList"></div></section><section class="workBox" id="historyTestsList"></section></div>'+
 '<section class="workBox"><h2>Yanlış arşivi</h2><small>Tüm dönemler · Son yanıtınıza göre</small><div class="historyTabs"></div><div id="mistakeList"></div></section></div>'
 $('backWorkspace').onclick=backToPanel
 scrollTo(0,0)
 const [dates,states]=main.querySelectorAll('.historyTabs')
 examDetails()
 function buttons(parent,labels,onPick){
  labels.forEach((label,i)=>{
   const b=document.createElement('button')
   b.textContent=label
   b.onclick=()=>{
    for(const child of parent.children)child.setAttribute('aria-pressed',String(child===b))
    onPick(i)
   }
   parent.append(b)
  })
  parent.firstChild.click()
 }
 buttons(dates,['Bugün','Son 7 gün','Son 30 gün','Tüm günler'],i=>{
  const days=[1,7,30,0][i],v=periodTotals(days)
  dayDetails(days)
  $('periodSummary').textContent=v.total?v.total+' yanıt · '+v.correct+' doğru · '+v.wrong+' yanlış'+(v.unknown?' · '+v.unknown+' yanıtın sonucu kayıtlı değil.':''):'Bu dönemde tarihli yanıt yok.'
 })
 const errors=items.filter(id=>progress.errors?.[id]||progress.answers[id]===false)
 const profile=current
 const last=id=>progress.errors?.[id]?.last||''
 errors.sort((a,b)=>last(b).localeCompare(last(a)))
 buttons(states,['Tekrar edilecek','Düzeltilen'],i=>{
  const ids=errors.filter(id=>progress.answers[id]===Boolean(i))
  const list=$('mistakeList')
  list.replaceChildren()
  if(!ids.length){list.textContent='Bu grupta soru yok.';return}
  const retry=document.createElement('button')
  retry.className='link'
  retry.id='retryHistory'
  retry.textContent=(i?'Düzelttiklerimi çöz':'Yanlışlarımı çöz')+' ('+ids.length+')'
  retry.onclick=()=>{practice(ids[0],ids)}
  list.append(retry)
  let offset=0
  const more=document.createElement('button')
  more.className='link'
  more.textContent='Devamını göster'
  function draw(){
   more.remove()
   for(const id of ids.slice(offset,offset+15)){
    const row=document.createElement('div')
    const title=current.units.find(u=>u[3].includes(id))?.[0]||current.name
    row.innerHTML='<b>'+esc(title)+'</b><small>'+(progress.errors?.[id]?.count||1)+' hata'+(last(id)?' · Son hata '+short(last(id)):'')+'</small>'
    list.append(row)
    function preview(){
     if(profile!==current||!row.isConnected)return
     const stem=audit.examples[id]?.[0]
     if(stem){
      const detail=document.createElement('details')
      detail.innerHTML='<summary>Soruyu göster</summary><p>'+questionHTML(stem)+'</p>'
      row.append(detail)
     }
    }
    if(bankTitle===current.id&&audit.examples[id])preview()
    else loadBank().then(preview).catch(()=>{})

   }
   offset+=15
   if(offset<ids.length)list.append(more)
  }
  more.onclick=draw
  draw()
 })
}


function remember(id,ok,batch=false,slot){
 const day=now()
 progress.daily??={}
 progress.daily[day]=(progress.daily[day]||0)+1
 rememberHistory(id,ok,day,slot)
 gysPanel.answer(id,ok)
 progress.answers[id]=ok
 progress.recent=[{id,day:short(day),ok},...progress.recent.filter(a=>a.id!==id)].slice(0,12)
 if(!batch){savePanel();participation(true)}
}
function bookmark(id,el,y){
 if(progress.bookmarks[id])delete progress.bookmarks[id]
 else progress.bookmarks[id]=true
 if(!progress.bookmarks[id])delete progress.savedQuestions?.[id]
 else if(!items.includes(id)){progress.savedQuestions??={};progress.savedQuestions[id]=y}
 savePanel()
 el.textContent=progress.bookmarks[id]?'★ Kaydedildi':'☆ Soruyu kaydet'
 el.setAttribute('aria-pressed',!!progress.bookmarks[id])
 const hint=$('savedHint')
 if(hint)hint.classList.toggle('transient',!!progress.temporary)
 if(hint)hint.textContent=progress.temporary?'Bu değişiklik yalnızca bu oturumda saklanıyor.':progress.bookmarks[id]?'Hazırlık panelinizde “Kaydettiklerimi çöz” ile bu soruya dönebilirsiniz.':'Soru kaydettiklerinizden çıkarıldı.'
}
function returnFromExam(code){
 const index=current.units.findIndex(u=>u[4]===code)
 if(code&&index>=0)openUnit(index)
 else backToPanel()
}
function setupTest(unit){
 if(needBank(()=>setupTest(unit)))return
 dlg.innerHTML=`<div class="row"><h2>Özel deneme</h2><button class="close" aria-label="Kapat" onclick="closePage()">×</button></div>
 <small>${esc(current.name)} · Çalışma havuzundan seçilir. Sonuçlar bitirdiğinde açıklanır.</small>
 <div class="editTest"><label>Kaynak<select id="source"><option value="all">Tüm sorular</option><option value="bad">Yanlışlarım</option><option value="star">Kaydettiklerim</option><option value="new">Çözmediklerim</option></select></label><label>Soru sayısı<input id="amount" type="number" value="10" min="1"></label><label class="duration">Süre<select id="duration"><option value="0">Serbest</option><option value="auto">Soru başına 75 saniye</option><option value="5">5 dakika</option><option value="15">15 dakika</option><option value="30">30 dakika</option><option value="60">60 dakika</option></select></label></div>
 <button class="link" id="checkAll">Seçimi kaldır</button><div id="testTopics">${current.units.map((u,i)=>(!unit||unit===u)&&u[3].length?'<label><input type="checkbox" value="'+i+'" checked> '+esc(u[0])+'</label>':'').join('')}</div><p role="status" id="avail"></p><button class="primary" id="makeTest"></button>`
 let pool=[]
 function count(){
 const filter=$('source').value
 pool=[...new Set([...$('testTopics').querySelectorAll('input:checked')].flatMap(x=>current.units[x.value][3]))].filter(id=>filter==='all'||filter==='bad'&&progress.answers[id]===false||filter==='new'&&!(id in progress.answers)||filter==='star'&&progress.bookmarks[id])
 const n=Math.min($('amount').valueAsNumber,pool.length)
 $('avail').textContent=pool.length+' farklı soru uygun.'+($('duration').value==='0'?'':' Çıksanız da süre işler.')
 $('makeTest').disabled=!(n>=1&&Number.isInteger(n))
 $('makeTest').textContent=$('makeTest').disabled?'Konu ve soru sayısını kontrol et':n+' soruluk denemeyi başlat'
 $('checkAll').textContent=$('testTopics').querySelector('input:not(:checked)')?'Tümünü seç':'Seçimi kaldır'
 }
 $('checkAll').onclick=()=>{const state=!!$('testTopics').querySelector('input:not(:checked)');$('testTopics').querySelectorAll('input').forEach(x=>x.checked=state);count()}
 for(const id of ['source','amount','duration','testTopics'])$(id).oninput=count
 $('makeTest').onclick=()=>{
 count();if($('makeTest').disabled)return
 const seq=shuffle(pool).slice(0,$('amount').valueAsNumber)
 const duration=$('duration').value
 closePage()
 const ms=duration==='auto'?seq.length*75000:Number(duration)*60000
 const started=Date.now()
 const run={started,deadline:ms?started+ms:null,label:unit?.[0]||'Özel deneme',seq,choices:seq.map(()=>questionOptions('exam')),marked:{},i:0}
 if(unit){progress.unitTests??={};progress.unitTests[unit[4]]=run}
 else progress.test=run
 savePanel();examPage(unit?.[4])
 }
 if(unit){
  dlg.querySelector('h2').textContent='Konu denemesi'
  for(const x of $('testTopics').querySelectorAll('input'))x.checked=current.units[x.value]===unit
  $('testTopics').hidden=true;$('checkAll').hidden=true
  dlg.querySelector('small').textContent=unit[0]+' · Konu çalışması'
  $('amount').value=Math.min(10,unit[3].length)
 }
 count();openPage();dlg.scrollTop=0
}
function shuffle(seq){
 const a=[...seq]
 for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 return a
}
function examPage(code){
 if(!(code?progress.unitTests[code]:progress.test).questions&&needBank(()=>examPage(code)))return
 const t=code?progress.unitTests[code]:progress.test,i=t.i,id=t.seq[i],y=t.questions?.[id]||audit.examples[id]
 if(expired(t)){archiveExam(t,code);resultPage(code,t);return}
 main.innerHTML=`<div class="wrap practice"><div class="row"><button class="link" id="leaveTest">← ${code?"Kaydet ve konuya dön":"Kaydet ve çık"}</button><strong>${code?esc(current.units.find(u=>u[4]===code)[0]):"Özel deneme"} · ${i+1} / ${t.seq.length}</strong></div>
 <div class="row"><small>${t.questions?'Kitapçık · Konu çalışması':esc(t.label||'Özel deneme')}${progress.temporary?' · Geçici oturum':''}</small>${t.deadline?'<strong id="examClock" role="timer"></strong>':''}</div>
 <div class="box" id="quiz"><h2>${questionHTML(y[0])}</h2>${t.choices[i].map((n,j)=>'<button class="item" aria-pressed="'+(t.marked[id]===n)+'"><strong>'+'ABCDE'[j]+'</strong>'+esc(y[n])+'</button>').join('')}
 <div class="row"><button class="link" id="prev" ${i?'':'disabled'}>← Önceki</button><span>${Object.keys(t.marked).length} yanıt</span><button class="primary" id="nextQ">${i+1<t.seq.length?'Sonraki →':'Bitirmeyi incele'}</button></div></div></div>`
 $('leaveTest').onclick=()=>returnFromExam(code)
 $('quiz').querySelectorAll('.item').forEach((b,j)=>b.onclick=()=>{if(expired(t))return examPage(code);if(t.marked[id]===t.choices[i][j])delete t.marked[id];else t.marked[id]=t.choices[i][j];savePanel();examPage(code)})
 quizTools(id,()=>$('prev').click(),()=>$('nextQ').click(),y)
 examNavigation(t,code)
 displayClock(t,code)
 $('prev').onclick=()=>{if(i){t.i--;savePanel();examPage(code);scrollTo(0,0)}}
 $('nextQ').onclick=()=>{
 if(i+1<t.seq.length){t.i++;savePanel();examPage(code);scrollTo(0,0);return}
 dlg.innerHTML='<h2>Denemeyi bitir?</h2><p>'+Object.keys(t.marked).length+' yanıt, '+(t.seq.length-Object.keys(t.marked).length)+' boş. '+(t.flags?.length?t.flags.length+' işaretli soru var. ':'')+'Boşlar yanlış sayılmaz.</p><button class="link" onclick="closePage()">Geri dön</button><button class="primary" id="finish">Bitir ve sonuçları gör</button>'
 $('finish').onclick=()=>{
 closePage();archiveExam(t,code);resultPage(code,t)
 }
 openPage()
 }
}
function resultPage(code,t){
 if(!t.questions&&needBank(()=>resultPage(code,t)))return
 const yes=t.seq.filter(k=>t.marked[k]===1).length,no=t.seq.filter(k=>t.marked[k]>1)
 const counts={all:t.seq.length,wrong:no.length,right:yes,blank:t.seq.length-yes-no.length}
 const labels={all:'Tümü',wrong:'Yanlış',right:'Doğru',blank:'Boş'}
 const elapsed=t.started&&t.finished?Math.max(0,Math.ceil((t.finished-t.started)/1000)):null
 const duration=elapsed===null?'':(elapsed>=60?Math.floor(elapsed/60)+' dk ':'')+elapsed%60+' sn'
 const state=id=>!t.marked[id]?'blank':t.marked[id]===1?'right':'wrong'
 function review(id,i){
  const y=items.includes(id)&&(t.questions?.[id]||audit.examples[id])
  const kind=state(id)
  const badge='<span class="outcome">'+labels[kind]+'</span>'
  if(!y)return '<div class="reviewRow" data-kind="'+kind+'"><p>'+(i+1)+'. '+badge+' Soru bu sürümde bulunamadı.</p></div>'
  const preview=String(y[0]).replace(/\*\*|__/g,'').replace(/\s+/g,' ').trim()
  const options=t.choices?.[i]||[]
  const answer=n=>{
   const pos=options.indexOf(n)
   return (pos<0?'':'ABCDE'[pos]+') ')+esc(y[n]||'')
  }
  return `<details class="reviewRow" data-kind="${kind}">
   <summary><span class="reviewNo">${i+1}.</span>${badge}<span class="reviewText">${esc(preview)}</span></summary>
   <div class="reviewBody"><div class="reviewQuestion">${questionHTML(y[0])}</div>
   ${kind==='wrong'?'<p><b>İşaretlediğiniz</b> '+answer(t.marked[id])+'</p>':''}
   <p class="reviewKey"><b>Doğru cevap</b> ${answer(1)}</p>
   ${gysPanel.explain(y[6],options)}${y[7]?'<small>'+esc(y[7])+'</small>':''}</div>
  </details>`
 }
 main.innerHTML=`<div class="wrap examReview">
  <div class="reviewNav"><button class="link" id="exitResult">← ${code?"Konuya dön":"Hazırlık panelim"}</button>
  <button class="link" id="viewHistory">Deneme geçmişi →</button></div>
  <section class="reviewPaper">
   <div class="reviewHead"><div><h1>Deneme sonucu</h1><p>${esc(t.label||'Özel deneme')}</p>
   <small>${t.seq.length} soru${duration?' · '+duration:''}${t.expired?' · Süre doldu':''}</small>${examScore(t,yes)}</div>
   ${no.length?'<button class="primary" id="again">Yanlışları tekrar çöz</button>':''}</div>
   <div class="reviewFilters" role="group" aria-label="Soruları süz">${Object.keys(labels).map(k=>
    '<button data-view="'+k+'" aria-pressed="'+(k==='all')+'" '+(!counts[k]?'disabled':'')+'>'+labels[k]+' <b>'+counts[k]+'</b></button>').join('')}</div>
   <div id="reviewItems">${t.seq.map(review).join('')}</div>
  </section></div>`
 const filters=main.querySelectorAll('[data-view]')
 for(const b of filters)b.onclick=()=>{
  for(const f of filters)f.setAttribute('aria-pressed',String(f===b))
  for(const row of $('reviewItems').children)row.hidden=b.dataset.view!=='all'&&b.dataset.view!==row.dataset.kind
 }
 $('viewHistory').onclick=()=>examHistory(code)
 if(location.hash.startsWith('#/gecmis/')){
  $('exitResult').textContent='← Çalışma geçmişim'
  $('exitResult').onclick=route
 }else $('exitResult').onclick=()=>returnFromExam(code)
 const retry=no.filter(id=>items.includes(id)&&(t.questions?.[id]||audit.examples[id]))
 if(retry.length)$('again').onclick=()=>practice(retry[0],retry,code?current.units.findIndex(u=>u[4]===code):null,new Map(),t.questions)
 else $('again')?.remove()
 scrollTo(0,0)
}

function reminderDeck(reader){
 reader.innerHTML=`
  <div class="deckTools">
   <button type="button" class="deckPlay" aria-pressed="false">Oynat</button>
   <label><input type="checkbox" class="deckAuto" checked> Otomatik çevir</label>
   <label><span>Her yüz için</span> <select class="deckTime" aria-label="Her yüzün ekranda kalma süresi">
    <option value="3">3 sn</option><option value="5">5 sn</option><option value="8" selected>8 sn</option>
    <option value="12">12 sn</option><option value="20">20 sn</option>
   </select></label>
  </div>
  <div class="deckStage">
   <div class="deckNav">
    <button type="button" class="deckPrev">← Önceki</button>
    <div class="deckHeading" aria-live="polite" aria-atomic="true"><strong></strong><span></span></div>
    <button type="button" class="deckNext">Sonraki →</button>
   </div>
   <progress aria-label="Kart ilerlemesi"></progress>
   <button type="button" class="deckFace"></button>
   <a class="deckSource" target="_blank" rel="noopener noreferrer"></a>
  </div>`
 const get=s=>reader.querySelector(s)
 const play=get('.deckPlay'),auto=get('.deckAuto'),speed=get('.deckTime')
 const face=get('.deckFace'),prev=get('.deckPrev'),next=get('.deckNext'),source=get('a')
 const progress=get('progress'),stage=get('.deckStage')
 let rows=[],index=0,back=false,running=false,timer
 function stop(){
  clearTimeout(timer)
  running=false
  play.setAttribute('aria-pressed','false')
  play.textContent='Oynat'
 }
 function schedule(){
  clearTimeout(timer)
  if(!running||!rows.length)return
  timer=setTimeout(()=>{
   if(!reader.isConnected||document.hidden)return stop()
   if(!back&&auto.checked)back=true
   else if(index<rows.length-1){index++;back=false}
   else return stop()
   render()
  },Number(speed.value)*1000)
 }
 function render(){
  const card=rows[index]
  stage.hidden=!card
  play.disabled=!card
  if(!card)return
  progress.max=rows.length;progress.value=index+1
  get('.deckHeading strong').textContent='Kart '+(index+1)+' / '+rows.length
  get('.deckHeading span').textContent=back?'Arka yüz':'Ön yüz'
  prev.disabled=index===0
  next.textContent=index===rows.length-1?'Başa dön ↺':'Sonraki →'
  face.classList.toggle('answer',back)
  face.innerHTML='<strong>'+esc(card.baslik)+'</strong>'+
   (back?'<span>'+esc(card.acilim||card.ipucu||'')+'</span>'+
    (card.sinir?'<span class="deckNote"><b>Dikkat</b> '+esc(card.sinir)+'</span>':''):'')+
   '<span class="deckHint">'+(back?'Ön yüze dön':'Kartı çevir')+' ↻</span>'
  source.textContent=back?card.kaynak||'Kaynak':''
  source.hidden=!back||!(card.kaynak||card.mevzuatUrl)
  if(/^https:\/\//i.test(card.mevzuatUrl))source.href=card.mevzuatUrl
  else source.removeAttribute('href')
  schedule()
 }
 function move(i){index=i;back=false;render()}
 face.onclick=()=>{back=!back;render()}
 prev.onclick=()=>move(Math.max(0,index-1))
 next.onclick=()=>move((index+1)%rows.length)
 play.onclick=()=>{
  if(running)return stop()
  if(index===rows.length-1&&(back||!auto.checked))move(0)
  running=true
  play.setAttribute('aria-pressed','true')
  play.textContent='Duraklat'
  schedule()
 }
 speed.onchange=auto.onchange=schedule
 reader.onkeydown=e=>{
  if(e.target.tagName==='SELECT')return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();(e.key==='ArrowLeft'?prev:next).click()
  }
 }
 return {stop,show(items){
  stop();rows=items;move(0)
  get('.deckTools').hidden=!rows.length
 }}
}

async function showSources(p,u){
 const box=$('sources'),url='/resources?'+new URLSearchParams({title:p.id,unit:u[4]})
 try{
  const res=await gysPanel.resource(url)
  if(!res.ok)throw Error()
  const {sureler,cezalar,kartlar,laws,questions,fonts}=await res.json()
  if(!box.isConnected)return
  const groups=[
   ['Süreler',sureler,'sureler','konu',[['Süre','sure','birim'],['Başlangıç','baslangic'],['İstisna','istisna'],['Dayanak','madde']]],
   ['Cezalar',cezalar,'cezalar','fiil',[['Yaptırım','yaptirimTuru'],['Sınır','altUstSinir'],['Koşul','kosul'],['Dayanak','madde']]],
   ['Hatırlatma kartları',kartlar,'kartlar','baslik',[['Açıklama','acilim'],['Dikkat','sinir'],['Kaynak','kaynak']]],
   ['Şifreler',kartlar.filter(x=>x.ipucu),'sifre','ipucu',[['Konu','baslik'],['Açılım','acilim'],['Kaynak','kaynak']]]
  ]
  const actions=[
   laws.length&&['reader','Madde okuyucu','M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 0-5-2-9 0zM12 6v14'],
   laws.length&&['kitap','Kitap oluştur','M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 17h15M9 3v9l3-2 3 2V3'],
   questions&&['deneme','Deneme kitapçığı oluştur','M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h6'],
   (u[3].length||progress.unitTests?.[u[4]])&&['solve',progress.unitTests?.[u[4]]?'Denemeye devam et':'Deneme oluştur','M12 4a9 9 0 1 1-9 9 9 9 0 0 1 9-9ZM10 1h4M12 8v5l3 2']
  ].filter(Boolean)
  const tools=actions.map(([mode,label,path])=>{
   const icon='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
   return mode==='reader'?'<a id="openReader" href="'+readerPath(p,u)+'">'+icon+label+'</a>':'<button data-mode="'+mode+'">'+icon+label+'</button>'
  }).join('')
  const shelf='<div class="shelf">'+groups.map(([name,rows,type])=>'<button data-mode="'+type+'" '+(!rows.length?'disabled':'')+'>'+name+' <span>'+(rows.length?rows.length+' ›':'Kayıt yok')+'</span></button>').join('')+'</div>'
  box.innerHTML='<h2>Konu kaynakları</h2><div class="resourceTools">'+tools+'</div>'+shelf
  const d=document.createElement('section')
  d.hidden=true
  d.className='library'
  box.append(d)
  let revoke=()=>{}
  function closeSource(){revoke();d.replaceChildren();d.hidden=true;box.scrollIntoView({block:'nearest'})}
  box.onclick=e=>{
   const mode=e.target.closest('[data-mode]')?.dataset.mode
   if(!mode)return
   if(mode==='solve'){if(!d.hidden)closeSource();progress.unitTests?.[u[4]]?examPage(u[4]):setupTest(u);return}
   revoke()
   d.classList.toggle('bookView',mode==='kitap')
   d.classList.toggle('cardView',mode==='kartlar')
   d.classList.toggle('studio',mode==='deneme')
   const group=groups.find(g=>g[2]===mode)
   d.innerHTML='<header class="sourceTop"><div><h2>'+esc(group?.[0]||(mode==='kitap'?'Mevzuat kitabı':'Deneme kitapçığı'))+'</h2><small>'+esc(p.name)+' › '+esc(u[0])+'</small></div><button class="close" aria-label="Konuya dön">← Geri</button></header>'+
    (group?shelf:'')+'<div class="docBody"></div>'
   d.querySelector('.close').onclick=()=>closeSource()
   d.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
   const body=d.querySelector('.docBody')
   d.hidden=false;d.scrollIntoView({block:'start'})
   d.scrollTop=0
   const link=url=>'<button class="link" id="printGroup">Yazdır / PDF</button>'
   if(group){
    const [name,rows,type,key,fields]=group
    const val=(item,keys)=>esc(keys.map(k=>item[k]).filter(Boolean).join(' ')||'—')
    body.innerHTML='<div class="sourceTop"><input type="search" placeholder="Bu kaynakta ara" aria-label="Bu kaynakta ara">'+(type==='sifre'?'':link(url+'&type='+type))+'</div><div class="reader"></div>'
    const printGroup=body.querySelector('#printGroup')
    if(printGroup)printGroup.onclick=async()=>{
     const view=window.open('','_blank')
     if(!view)return
     view.opener=null
     try{const html=await gysPanel.document(url+'&type='+type); view.document.write(html);view.document.close()}
     catch{view.document.body.textContent='Belge açılamadı.'}
    }

    const reader=body.querySelector('.reader')
    const deck=type==='kartlar'?reminderDeck(reader):null
    if(deck){
     revoke=deck.stop
     reader.insertAdjacentHTML('afterbegin','<p class="deckEmpty" role="status" hidden>Eşleşen kart yok.</p>')
    }
    function filter(){
     const query=norm(body.querySelector('input').value.trim())
     const found=rows.filter(x=>norm([x[key],...fields.map(([, ...keys])=>val(x,keys))].join(' ')).includes(query))
     if(deck){
      reader.querySelector('.deckEmpty').hidden=found.length>0
      deck.show(found)
      return
     }
     if(!found.length){reader.textContent='Eşleşen kayıt yok.';return}
     const cols=[[type==='sifre'?'Şifre':type==='cezalar'?'Fiil':'Konu',key],...fields]
     reader.innerHTML='<table><thead><tr>'+cols.map(([label])=>'<th>'+label+'</th>').join('')+'</tr></thead><tbody>'+found.map(x=>'<tr>'+cols.map(([label,...keys])=>'<td data-label="'+label+'">'+val(x,keys)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
    }
    body.querySelector('input').oninput=filter;filter()
    if(deck)d.scrollIntoView({block:'start'})
    return
   }
   const max=Math.min(100,questions)
   body.innerHTML='<div class="docActions">' +
    '<button class="link" id="smaller">A−</button><strong id="pt"></strong><button class="link" id="larger">A+</button><button class="link" id="resetFont">Sıfırla</button><select aria-label="Yazı tipi">'+fonts.map(f=>'<option value="'+f.id+'">'+esc(f.ad)+'</option>').join('')+'</select>'+(mode==='kitap'?'':
    '<label>Soru sayısı <input type="number" min="1" max="'+max+'" value="'+Math.min(10,max)+'"></label><button class="primary" id="generate">Yeni sorular seç</button><small>'+questions+' uygun soru · Cevap anahtarlı</small>')+
    '</div><div class="sourceTop"><small role="status"></small><button class="link" id="printBook">Yazdır / PDF kaydet</button><button class="link" id="paged" hidden>Sayfa görünümü</button><a class="link" download="'+mode+'.pdf" hidden>PDF indir</a></div><iframe title="Kitap önizlemesi"></iframe>'
   const fontSelect=body.querySelector('select')
   if(mode==='kitap'){
    const bar=body.querySelector('.docActions')
    fontSelect.id='bookFont'
    const fontField=document.createElement('label')
    fontField.textContent='Yazı tipi'
    fontField.append(fontSelect)
    const sizeField=document.createElement('div')
    sizeField.className='bookSize'
    sizeField.innerHTML='<label for="bookSize">Yazı boyutu</label><select id="bookSize"></select>'
    for(let pt=8;pt<=13;pt+=0.5)sizeField.lastChild.add(new Option(pt.toLocaleString('tr-TR')+' pt',pt))
    $('smaller').setAttribute('aria-label','Yazıyı küçült')
    $('larger').setAttribute('aria-label','Yazıyı büyüt')
    $('pt').remove()
    sizeField.insertBefore($('smaller'),sizeField.lastChild)
    sizeField.append($('larger'))
    bar.prepend(fontField,sizeField)
    const jump=document.createElement('button')
    jump.textContent='İçindekiler';jump.className='link'
    jump.id='bookIndex'
    jump.onclick=()=>{
     const page=frame.contentDocument.querySelector('.mk-icindekiler-ad')?.closest('.sayfa')
     if(page)frame.contentWindow.scrollBy(0,page.getBoundingClientRect().top-8)
    }
    body.querySelector('.docActions').append($('printBook'))
    $('printBook').className='primary'
    jump.className='link indexButton'
    body.querySelector('.docActions').insertBefore(jump,$('printBook'))
   }
   if(mode==='deneme'){
    const actions=body.querySelector('.docActions'),dest=body.querySelector('.sourceTop')
    const aside=document.createElement('aside')
    body.prepend(aside)
    aside.append(actions,dest)
    const font=actions.querySelector('select')
    font.prepend(new Option('Public Sans · 657 GYS','public',true,true))
    font.value='arial'
    const sizeBar=document.createElement('div')
    sizeBar.className='sizeBar'
    sizeBar.append($('smaller'),$('pt'),$('larger'),$('resetFont'))
    const label=actions.querySelector('label')
    label.insertAdjacentHTML('afterend','<button class="link" id="jump">Sorulara git ↓</button>')
    actions.append(label,actions.querySelector('small'),$('generate'))
    actions.insertAdjacentHTML('beforeend','<label for="printFont">Yazı tipi</label>')
    font.id='printFont'
    actions.append(font,sizeBar)
    actions.insertAdjacentHTML('beforeend','<label>Soru düzeni<select id="layout"><option value="auto">Boyuta göre otomatik</option><option value="single">Tek sütun</option><option value="double">İki sütun</option></select></label><label style="display:flex;align-items:center"><input id="extraSheet" type="checkbox"> Cevap kâğıdı ekle</label>')
    dest.append($('jump'))
    dest.insertAdjacentHTML('beforeend','<button class="primary" id="solvePaper" disabled>Bu kitapçığı çöz</button><small id="paperInfo"></small>')
    $('jump').onclick=()=>{viewPDF(false);frame.contentDocument.querySelector('.dk-sorular')?.scrollIntoView()}
   }
   const frame=body.querySelector('iframe'),status=body.querySelector('[role=status]'),download=body.querySelector('a')
   const paged=$('paged'),print=$('printBook')
   function viewPDF(){frame.hidden=false}
   print.onclick=()=>frame.contentWindow.print()
   let seed=Math.floor(Math.random()*4294967296),amount=Math.min(10,max),size=mode==='deneme'?10:11,timer,blob,serial=0
   const bookSize=body.querySelector('#bookSize'),bookPrefs='gys.kitap.yazi.v1'
   if(bookSize){
    try{
     const prefs=JSON.parse(localStorage.getItem(bookPrefs))
     if(fonts.some(f=>f.id===prefs?.font))fontSelect.value=prefs.font
     if(prefs?.size>=8&&prefs.size<=13&&Number.isInteger(prefs.size*2))size=Number(prefs.size)
    }catch{}
    bookSize.onchange=()=>{size=Number(bookSize.value);draw()}
   }
   revoke=()=>{clearTimeout(timer);serial++;if(blob)URL.revokeObjectURL(blob)}
   function draw(){
    const input=body.querySelector('input')
    if(input&&(!input.reportValidity()||!input.value))return
    revoke()
    const step=serial
    download.hidden=paged.hidden=true

    viewPDF(false)
    const src=url+'&type='+mode+'&size='+size+'&font='+fontSelect.value+(input?'&amount='+amount+'&seed='+seed+'&layout='+$('layout').value+'&sheet='+Number($('extraSheet').checked):'')
    if(bookSize)bookSize.value=String(size)
    else $('pt').textContent=size+' pt'
    $('smaller').disabled=size<=8;$('larger').disabled=size>=(input?16:13)
    status.textContent='Önizleme hazırlanıyor…'
    $('printBook').disabled=true
    const solve=body.querySelector('#solvePaper')
    if(solve)solve.disabled=true
    if(mode==='kitap'){
     const jump=$('bookIndex')
     jump.disabled=true
     frame.style.visibility='hidden'
     gysPanel.document(src).then(async html=>{
      if(step!==serial||!frame.isConnected)return
      const info=await gysPanel.previewBook(frame,html)
      if(step!==serial||!frame.isConnected)return
      if(!info?.sayfa)throw Error('Kitap boş')
      const doc=frame.contentDocument
      const summary=doc.querySelector('.mk-not')?.dataset.ozet||'Mevzuat kitabı'
      status.textContent=summary+' · '+info.sayfa+' sayfa'
      try{localStorage.setItem(bookPrefs,JSON.stringify({font:fontSelect.value,size}))}catch{}
      frame.style.visibility=''
      jump.disabled=!doc.querySelector('.mk-icindekiler-ad')
      print.disabled=false
     }).catch(()=>{if(step===serial)status.textContent='Kitap hazırlanamadı. Lütfen tekrar deneyin.'})
     return
    }
    frame.onload=()=>{
     const doc=frame.contentDocument
     if(!doc?.body||!doc.title){status.textContent='Belge hazırlanamadı.';return}
     if(solve){
      if(step!==serial||doc.URL!=='about:srcdoc')return
      const data=doc.getElementById('paperData')
      if(data){
       const paper=JSON.parse(data.textContent)
       const busy=progress.unitTests?.[u[4]]
       solve.disabled=!!busy
       $('paperInfo').textContent=busy?'Önce bu konudaki denemeyi tamamlayın.':paper.sureDk+' dk · Konu çalışması. Çıksanız da süre işler.'
       solve.onclick=()=>{
        if(step!==serial||progress.unitTests?.[u[4]])return
        closeSource()
        startPaper(u,paper)
       }
      }
     }
     const style=doc.createElement('style')
     style.textContent='@media screen{.kitap-arac,.printDoc{display:none!important}body{zoom:'+Math.min(1,frame.clientWidth/840)+'}}'
     doc.head.append(style)

     status.textContent=amount+' soru · '+size+' pt'
     print.disabled=false
    }
    gysPanel.document(src).then(html=>{
     if(step===serial&&frame.isConnected)frame.srcdoc=html
    }).catch(()=>{if(step===serial)status.textContent='Belge hazırlanamadı. Lütfen tekrar deneyin.'})


   }
   {
    $('smaller').onclick=()=>{size-=bookSize?0.5:1;draw()};$('larger').onclick=()=>{size+=bookSize?0.5:1;draw()}
    $('resetFont').onclick=()=>{size=mode==='deneme'?10:11;fontSelect.value=mode==='deneme'?'arial':fonts[0].id;draw()}
    fontSelect.onchange=draw
   }
   if(mode==='deneme'){
    const n=body.querySelector('input')
    $('layout').onchange=draw; $('extraSheet').onchange=draw
    n.required=true
    $('generate').onclick=()=>{if(n.reportValidity()){amount=n.valueAsNumber;seed=Math.floor(Math.random()*4294967296);draw()}}
    n.onchange=()=>{if(n.checkValidity()&&amount!==n.valueAsNumber){amount=n.valueAsNumber;draw()}}
   }
   draw()
  }
 }catch{box.innerHTML='<button class="link">Kaynaklar yüklenemedi. Yeniden dene</button>';box.firstChild.onclick=()=>showSources(p,u)}
}

function interviewLink(p){
 if(!p.interview)return ''
 const url='#/konu/'+encodeURIComponent(p.id)+'/mulakat'
 return `<a id="oralTopic" href="${url}"><span>Mülakat</span><small>Sözlü sınav</small><b>İncele ›</b></a>`
}
function interviewPage(p){
 const a=p.interview
 const version=key+'.oral.'+p.id+'.'+p.date
 let memo={}
 try{memo=JSON.parse(localStorage.getItem(version))||{}}catch{}
 function save(){
  try{localStorage.setItem(version,JSON.stringify(memo));$('oralSaved').textContent='Bu tarayıcıda kaydedildi'}
  catch{$('oralSaved').textContent='Tarayıcıya kaydedilemedi'}
 }
 document.title='Mülakat · '+p.name+' · 657 GYS'
 main.innerHTML=`<section class="cap">${art}<div class="wrap"><button class="backUnit" id="oralBack">← ${esc(p.name)}</button><h1>Mülakat</h1><small>Adalet Bakanlığı · ${esc(p.tab)} · ${p.date.slice(0,4)} ilanı</small></div></section>
 <div class="wrap unit oral"><div><section><h2>${esc(a.name)} koşulları</h2><p>${esc(a.summary)}</p>
 <div class="official"><a href="${esc(a.source)}" target="_blank" rel="noopener">Resmî kaynak ↗</a>${a.extra?'<a href="'+esc(a.extra)+'" target="_blank" rel="noopener">Sözlü sınav duyurusu ↗</a>':''}</div></section>
 ${a.points.length?'<section><h2>Değerlendirme ölçütleri</h2>'+a.points.map(([name,points])=>'<div class="part"><span>'+esc(name)+'</span><b>'+points+'</b></div>').join('')+'<div class="part"><strong>Toplam</strong><b>100</b></div></section>':''}
 </div><div><section><h2>Mülakat testi</h2><p>Yanıtınızı seçtikten sonra doğru cevabı ve açıklamayı görebilirsiniz.</p>
 <div id="oralDeck" aria-live="polite">Arşiv açılıyor…</div>
 <small>Sorular 657 Mülakat arşivinden alınmıştır. Yanıtlar belirtilen tarihe aittir. Bu sınavda soruldukları doğrulanmamıştır.</small></section>
 <section><label for="oralNote"><strong>Mülakat notlarım</strong></label><textarea id="oralNote" rows="4" placeholder="Tekrar çalışacağım noktalar…"></textarea><small id="oralSaved" role="status"></small></section></div></div>`
 $('oralBack').onclick=()=>{history.replaceState(null,'',location.pathname);dashboard(p);scrollTo(0,0)}
 $('oralNote').value=memo.note||''
 $('oralNote').oninput=()=>{memo.note=$('oralNote').value;save()}
 scrollTo(0,0)
 const deck=$('oralDeck')
 async function loadDeck(){
  try{
   const r=await gysPanel.interview(p)
   if(!r.ok)throw Error()
   const cards=await r.json()
   if(!deck.isConnected)return
   if(!cards.length){deck.textContent='Bu profil için uygun test sorusu bulunamadı.';return}
   oralTest(deck,cards,memo,save)
  }catch{
   if(!deck.isConnected)return
   deck.innerHTML='Sorulara ulaşılamadı. <button class="link">Tekrar dene</button>'
   deck.querySelector('button').onclick=loadDeck
  }
 }
 loadDeck()
}

function oralTest(deck,cards,memo,save){
 const byId=new Map(cards.map(c=>[c.id,c]))
 let run=memo.test
 if(!run?.rows?.length||!run.rows[run.i]||!run.rows.every(r=>{
  const c=byId.get(r.id)
  return c&&[2,5].includes(r.order?.length)&&r.order.includes(c.correct)&&r.order.every(x=>x===c.correct||c.distractors.includes(x))
 }))run=null
 function start(pool){
  const size=counts.oral
  const rows=pool.map(c=>({id:c.id,order:shuffle([c.correct,...shuffle(c.distractors).slice(0,size-1)])}))
  memo.test=run={rows,i:0,size}
  save();draw()
 }
 function fresh(){
  const previous=new Set(run?.rows.map(r=>r.id))
  const available=cards.filter(c=>!previous.has(c.id))
  const subset=available.length>=10?available:cards
  const own=shuffle(subset.filter(c=>c.specific)).slice(0,5)
  const rest=shuffle(subset.filter(c=>!own.includes(c)))
  start([...own,...rest].slice(0,10))
 }
 function draw(){
  const rows=run.rows
  const answered=rows.filter(r=>r.mark!=null)
  const errors=answered.filter(r=>r.order[r.mark]!==byId.get(r.id).correct)
  const score=(answered.length-errors.length)+' doğru · '+errors.length+' yanlış'
  if(run.finished){
   deck.innerHTML='<h3>Test tamamlandı</h3><p id="oralScore">'+score+'</p><div class="row">'+(errors.length?'<button class="link" id="oralRetry">Yanlışları çöz</button>':'')+'<button class="link" id="oralNew">Yeni test →</button></div>'
   if(errors.length)$('oralRetry').onclick=()=>start(errors.map(r=>byId.get(r.id)))
   $('oralNew').onclick=fresh
   return
  }
  const row=rows[run.i],c=byId.get(row.id),locked=row.mark!=null
  const correct=row.order.indexOf(c.correct)
  deck.innerHTML=`<div class="row"><small>Soru ${run.i+1} / ${rows.length} · ${run.size} şık</small><small>${score}</small></div>
  <div id="quiz"><h3>${questionHTML(c.question)}</h3>
  ${row.order.map((v,i)=>'<button class="item '+(locked?(i===correct?'good':i===row.mark?'bad':''):'')+'" '+(locked?'disabled':'')+'><strong>'+'ABCDE'[i]+'</strong><span>'+esc(v)+'</span></button>').join('')}
  ${locked?'<p id="oralAnswer"><strong>'+(row.mark===correct?'Doğru.':'Doğru yanıt '+ 'ABCDE'[correct]+'.')+'</strong> '+esc(c.answer)+'</p>':''}
  <small>${c.specific?'Unvanla ilgili':'Genel kültür ve ortak konular'} · ${short(c.date)}</small></div>
  <div class="row"><button class="link" id="oralPrev" ${!run.i?'disabled':''}>← Önceki</button><button class="link" id="oralNext" ${locked?'':'disabled'}>${run.i+1===rows.length?'Sonuçları gör':'Sonraki →'}</button></div>`
  deck.querySelectorAll('.item').forEach((b,i)=>b.onclick=()=>{
   if(row.mark!=null)return
   row.mark=i;save();draw()
  })
  const move=step=>{
   if(step<0&&!run.i||step>0&&!locked)return
   if(run.i+step===rows.length)run.finished=true
   else run.i+=step
   save();draw()
  }
  $('oralPrev').onclick=()=>move(-1)
  $('oralNext').onclick=()=>move(1)
  $('quiz').shortcuts={prev:()=>move(-1),next:()=>move(1)}
 }
 deck.updateChoices=()=>{
  if(run.size!==counts.oral&&!run.rows.some(r=>r.mark!=null))start(run.rows.map(r=>byId.get(r.id)))
 }
 if(run){draw();deck.updateChoices()}
 else fresh()
}

function backToPanel(){
 if(current.id===saved)return home()
 history.replaceState(null,'','#/panel/'+encodeURIComponent(current.id))
 route()
}
function topicLink(p,u){return '#/konu/'+encodeURIComponent(p.id)+'/'+encodeURIComponent(u[4])}
function openUnit(i){
 const url=topicLink(current,current.units[i])
 if(location.hash!==url)history.pushState(null,'',url)
 subjectPage(i)
}
function route(){
 if(settingsDialog.open)settingsDialog.close()
 if(location.hash==='#/ayarlar'){
  history.replaceState(history.state,'',location.pathname+location.search)
  route()
  choiceSettings($('choiceMenu'))
  return
 }
 closePage()
 if(location.hash==='#/unvanlar'||location.hash==='#/unvanlar/tumu'){select(0,null,location.hash.endsWith('/tumu'));return}
 const parts=location.hash.split('/')
 const p=all.find(x=>encodeURIComponent(x.id)===parts[2])
 if(p&&!p.archiveOnly&&parts[0]==='#'&&['gecmis','okuma'].includes(parts[1])){
  dashboard(p)
  if(parts[1]==='gecmis'){showStudyHistory();return}
  const i=p.units.findIndex(u=>encodeURIComponent(u[4])===parts[3])
  if(i>=0){articlePage(i,parts);return}
 }
 if(p&&parts[0]==='#'&&parts[1]==='panel'&&parts.length===3){
  dashboard(p)
  document.title=p.name+' · Hazırlık paneli · 657 GYS'
  return
 }
 if(p&&parts[0]==='#'&&parts[1]==='unvanlar'){
  select(0,p)
  return
 }
 if(p&&parts[0]==='#'&&parts[1]==='konu'&&parts[2]===encodeURIComponent(p.id)){
 if(parts[3]==='mulakat'&&p.interview){interviewPage(p);return}
 const i=p.units.findIndex(u=>encodeURIComponent(u[4])===parts[3])
 if(i>=0){if(current!==p)dashboard(p);subjectPage(i);return}
 }
 home()
}
window.addEventListener('popstate',route)
function subjectPage(i){
 settleExpired()
 const p=current,u=p.units[i],[name,group,quota,ids,code,lessons]=u
 const done=ids.filter(k=>k in progress.answers),bad=done.filter(k=>!progress.answers[k]),next=ids.filter(k=>!(k in progress.answers))
 const data=lessons.length?lessons:[[name,quota,ids]]
 document.title=name+' · '+p.name+' · 657 GYS'
 main.innerHTML=`<section class="cap">${art}<div class="wrap"><button class="backUnit" onclick="backToPanel()">← ${esc(p.name)}</button><h1>${esc(name)}</h1><small>${esc(group||orgs[p.inst].title)}</small></div></section>
 <div class="wrap unit">
 <div><section><h2>Konu çalışması</h2><p>${quota?'Sınavda '+quota+' soru'+(p.target?' · Sınavın %'+(100*quota/p.target).toLocaleString('tr',{maximumFractionDigits:1}):''):'Soru dağılımı belirtilmemiş'}</p>
 ${ids.length?`<div class="facts"><div><b>${ids.length}</b>soru</div><div><b>${done.length-bad.length}</b>doğru</div><div><b>${bad.length}</b>yanlış</div></div><button id="unitStart" class="primary">${done.length?next.length?'Devam et':'Tekrar çöz':'Soru çözmeye başla'} →</button>${bad.length?'<button class="link" id="unitBad">Yanlışlarımı çöz ('+bad.length+')</button>':''}`:'<p>Bu konu için henüz soru yok.</p>'}
 ${officialSources(p)}</section><section><h2>Konu notlarım</h2><textarea rows="4" aria-label="Konu notlarım" id="unitMemo" placeholder="Hatırlamak istediğim noktalar…"></textarea><small id="unitSaved">Notlar bu tarayıcıda saklanır.</small></section></div>
 <div><section id="sources">Kaynaklar yükleniyor…</section><section><h2>${lessons.length?'Alt başlıklar':'Çalışma kapsamı'}</h2>
 ${data.map(([label,q,qs],j)=>`<div class="part"><div><strong>${esc(label)}</strong><small>${q?'Sınavda '+q+' soru · ':''}${qs.length?qs.filter(k=>k in progress.answers).length+' / '+qs.length+' soru çözüldü':'Soru bulunmuyor'}</small></div>${qs.length?'<button class="link" data-part="'+j+'">Çalış →</button>':''}</div>`).join('')}</section>
 <div class="row">${i?'<button class="link" onclick="openUnit('+(i-1)+')">← Önceki konu</button>':''}${i+1<p.units.length?'<button class="link" onclick="openUnit('+(i+1)+')">Sonraki konu →</button>':''}</div></div></div>`
 if(progress.attempts?.some(t=>t.code===code)){
  const historyButton=document.createElement('button')
  historyButton.className='link'
  historyButton.id='unitHistory'
  historyButton.textContent='Konu denemelerim'
  historyButton.onclick=()=>examHistory(code)
  main.querySelector('.unit section').append(historyButton)
 }
 showSources(p,u)
 const start=arr=>{const rest=arr.filter(k=>!(k in progress.answers)),seq=rest.length?rest:arr;practice(seq[0],seq,i)}
 if(ids.length){
  const run=savedPractice(i)
  if(run)$('unitStart').textContent='Devam et · '+(run.seq.indexOf(run.entry.id)+1)+' / '+fmt(run.seq.length)+' →'
  $('unitStart').onclick=()=>run?continuePractice(run):start(ids)
 }
 if(bad.length)$('unitBad').onclick=()=>start(bad)
 main.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>start(data[b.dataset.part][2]))
 progress.notes??={}
 $('unitMemo').value=progress.notes[code]||''
 $('unitMemo').oninput=()=>{progress.notes[code]=$('unitMemo').value;savePanel();$('unitSaved').textContent=progress.temporary?'Yalnız oturumda tutuldu':'Kaydedildi'}
 scrollTo(0,0)
}
let speaker
function stopSpeech(){
 if(speaker){speaker.textContent=speaker.dataset.playLabel||'Dinle';speaker=null;speechSynthesis.cancel()}
}
function listenTo(b){
 const same=speaker===b
 stopSpeech()
 if(same)return
 const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^tr(-|_)/i.test(v.lang))
 if(!voice){b.textContent='Cihazda Türkçe ses bulunamadı';return}
 b.dataset.playLabel??=b.textContent
 speaker=b;b.textContent='Durdur'
 const msg=new SpeechSynthesisUtterance(b.previousElementSibling.innerText)
 msg.lang='tr-TR';msg.voice=voice
 msg.onend=msg.onerror=()=>{if(speaker===b){speaker=null;b.textContent=b.dataset.playLabel}}
 speechSynthesis.speak(msg)
}
new MutationObserver(()=>{if(speaker&&!speaker.isConnected)stopSpeech()}).observe(main,{childList:true,subtree:true})
window.speechSynthesis?.getVoices()


try {
 const prior=previousData(previousLocal())
 const existing=Object.keys(prior.sinavlar)
 $('eskiKayit').hidden=!existing.length
 const old=all.find(p=>p.id===prior.seciliDugumId)
 if(!saved&&old&&previousEligible(old,prior.sinavlar[old.previousPath]))saved=old.id
} catch { $('eskiKayit').hidden=false }
function openEntry(){
 if(location.hash.startsWith('#/'))return route()
 const params=new URLSearchParams(location.search)
 const selection=params.get('secim')
 const {linked}=window.gysPanel
 const profiles=all.filter(p=>!p.archiveOnly)
 const matches=p=>p.id===selection||p.units.some(u=>u[4]===selection)
 const profile=selection?profiles.find(matches):null
 if(linked.length){
  const targets=new Set(linked)
  const available=p=>p?.units.some(u=>u[3].some(id=>targets.has(id)))
  const p=[profile,find(saved),...profiles].find(p=>!p?.archiveOnly&&available(p))
  if(p){
   const allowed=new Set(p.units.flatMap(u=>u[3]))
   const ids=linked.filter(id=>allowed.has(id))
   dashboard(p)
   return practice(ids[0],ids)
  }
 }
 if(profile){
  dashboard(profile)
  const i=profile.units.findIndex(u=>u[4]===selection)
  const method=params.get('yontem')
  if(i>=0)subjectPage(i)
  const subset=i>=0?profile.units[i][3]:items
  if(method==='hata'||method==='kayitli'){
   const chosen=subset.filter(id=>method==='hata'?progress.answers[id]===false:progress.bookmarks[id])
   if(chosen.length)practice(chosen[0],chosen,i<0?null:i)
  }else if(method==='deneme'&&i<0&&profile.planAvailable)fullExam()
  else if(method==='mulakat'&&profile.interview)interviewPage(profile)
  else if(params.get('baslat')==='1'||method==='hizli'){
   if(i>=0)$('unitStart')?.click()
   else if(items.length)practice(items[0],items)
  }
  return
 }
 route()
}
openEntry()
window.gysPanel.started=true
