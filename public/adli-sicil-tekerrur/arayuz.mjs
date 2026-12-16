import {parseText,recordRef} from './engine.mjs';
import {makeBands} from './camera.mjs';
import {incele,dogumTarihi,sucAdi,ceza,kunye,mahkemeAdi,tekerrurMetni,ihbarMetni,SEVIYE,tarih,eksikIskeletler} from './ozet.mjs';

const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const durum=m=>{$('as-durum').textContent=m};
let secilen='', kezSecimi='', sayfalar=[], rows=[], sonuc=null, surum=0, ocr=null, pdfApi=null, akis=null, ses=null, calinan=new Set(), bantlar=[], kareGoruntu=null;

const act=()=>({date:$('as-tarih').value,nature:$('as-nitelik').value});
const anahtar=r=>[r.kind,r.sourceOrdinal,r.first,r.judgement,r.law,(r.articles||[]).join()].join('|');
// Kamera çerçevesi için: fişin ait olduğu ilamın sonucu.
const sonucu=r=>sonuc?.ilamlar.find(i=>i.fisler.includes(r))?.seviye||(r.kind==='T'&&r.noticeType?'kontrol':'yok');

// ---- Sesli işaret: konuşma yok. Uzun bip tekerrür, iki kısa bip ihbar. ----
function sesHazirla(){
  if(!$('as-ses').checked)return;
  try{ses??=new AudioContext();void ses.resume()}catch{ses=null}
}
function bip(seviye,gecikme){
  const parca=seviye==='tekerrur'?[[0,.8,520]]:[[0,.12,880],[.22,.12,880]];
  for(const [bas,sure,hz] of parca){
    const o=ses.createOscillator(),g=ses.createGain(),t=ses.currentTime+gecikme+bas;
    o.frequency.value=hz;o.connect(g);g.connect(ses.destination);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.02);g.gain.linearRampToValueAtTime(0,t+sure);
    o.start(t);o.stop(t+sure);
  }
}
function sesliIsaretle(){
  if(!$('as-ses').checked||!ses||!sonuc)return;
  let g=0.05;
  for(const [seviye,var_] of [['tekerrur',sonuc.enAgir],['ihbar',sonuc.denetimler.some(d=>d.seviye==='ihbar')]]){
    if(var_&&!calinan.has(seviye)){calinan.add(seviye);bip(seviye,g);g+=1.1}
  }
}

// ---- Ekran ----
function maddeBagi(r){
  const a=el('a',null,r.law+' m.'+sucAdi(r).madde), no=String(sucAdi(r).madde).split('/')[0];
  a.href='/mevzuat/'+r.law+'/#m'+no;a.target='_blank';a.rel='noopener';a.dataset.madde=r.law+':'+no;
  return a;
}
const sucYazisi=i=>[...new Set(i.suclar.map(s=>sucAdi(s.r).ad))].join(', ');
function hucre(baslik,deger,etiket='span'){const n=el(etiket);n.append(el('small',null,baslik),document.createTextNode(deger||'—'));return n}
// Belgedeki yeri: bölüm, sıra numarası ve sayfa; teyit için.
const TUR={C:'ceza fişi',Y:'infaz fişi',T:'tâli fiş'};
const bolum=r=>r.section==='archive'?'Arşiv kaydı':'Sicil kaydı';
function belgedekiYer(fisler){
  const sirali=[...fisler].sort((a,b)=>a.ordinal-b.ordinal);
  return ['Sicil kaydı','Arşiv kaydı'].map(ad=>{
    const f=sirali.filter(r=>bolum(r)===ad);
    return f.length?ad+': '+f.map(r=>r.sourceOrdinal+'. sıra '+r.kind+' (s. '+r.page+')').join(', '):'';
  }).filter(Boolean).join(' · ');
}
const ilamKunye=i=>kunye(i.mahkeme,i.esas,i.kararNo);
const fisKunye=r=>{const x=recordRef(r);return kunye(mahkemeAdi(x.courtRaw),x.esas,x.karar)};
function durumHucresi(i){
  const n=el('strong',null,SEVIYE[i.seviye].etiket);
  if(i.ana.r.last&&i.ana.r.last>=act().date)n.append(el('small',null,'suç tarihinden sonra kesinleşmiş ('+tarih(i.ana.r.last)+')'));
  return n;
}
// Belgedeki asıl satır: bölüm, sıra, fiş türü ve metin (yalnız bu ekranda gösterilir).
const asilSatir=r=>{const p=el('p','as-satir');p.append(el('b',null,bolum(r)+' '+r.sourceOrdinal+'. '+r.kind+' (s. '+r.page+') '),recordRef(r).satir);return p};
function ilamIpucu(i){
  const fisler=[...i.fisler].sort((a,b)=>a.ordinal-b.ordinal);
  // Ceza fişleri ve her suçun son infaz fişi; kalanlar satır açılınca görünür.
  const secme=[...fisler.filter(r=>r.kind==='C'),...fisler.filter(r=>r.kind==='Y').slice(-2)].slice(0,4);
  const n=[el('b',null,SEVIYE[i.seviye].etiket)];
  for(const s of i.suclar)n.push(el('p',null,sucAdi(s.r).ad+' ('+s.r.law+' m.'+sucAdi(s.r).madde+'): '+s.sonuc.neden));
  n.push(...(secme.length?secme:fisler.slice(0,2)).map(asilSatir));
  if(fisler.length>secme.length)n.push(el('p',null,'Toplam '+fisler.length+' fiş; tümü için satıra tıklayın.'));
  return n;
}
const ipucuVerisi=new WeakMap();
function ilamSatiri(i){
  const d=el('details','as-ilam as-'+i.seviye), sm=el('summary'), suc=el('span');
  suc.append(el('b',null,sucYazisi(i)),el('small','as-yer',ilamKunye(i)),el('small',null,[...new Set(i.suclar.map(s=>ceza(s.r)).filter(Boolean))].join(' · ')),el('small','as-yer',belgedekiYer(i.fisler)));
  sm.append(suc,hucre('Suç tarihi',tarih(i.suc)),hucre('Kesinleşme',tarih(i.kesin)),hucre('İnfaz',tarih(i.infaz)),durumHucresi(i));
  const ic=el('div','as-ic'), ul=el('ul');
  for(const s of i.suclar){
    const li=el('li');
    li.append(el('b',null,sucAdi(s.r).ad+' '));
    if(s.r.law)li.append(maddeBagi(s.r));
    li.append(document.createTextNode(' · '+(ceza(s.r)||'ceza okunamadı')+'. '+s.sonuc.neden));
    ul.append(li);
  }
  if(i.geri)ul.append(el('li',null,'Koşullu salıverilme geri alınmış.'));
  const yerler=el('p','as-kunye','Belgede: ');
  yerler.append([...i.fisler].sort((a,b)=>a.ordinal-b.ordinal).map(r=>bolum(r)+', sayfa '+r.page+', '+r.sourceOrdinal+'. sıra ('+TUR[r.kind]+')').join(' · '));
  ic.append(yerler);
  ic.append(ul,el('p','as-kunye',i.karar?'Karar tarihi '+tarih(i.karar):''));
  for(const r of [...i.fisler].sort((a,b)=>a.ordinal-b.ordinal))ic.append(asilSatir(r));
  ipucuVerisi.set(sm,i);
  d.append(sm,ic);return d;
}
function kart(seviye,baslik,...satirlar){
  const k=el('div','as-kart as-'+seviye);k.append(el('h2',null,baslik));
  for(const [metin,cls] of satirlar)if(metin)k.append(el('p',cls,metin));
  return k;
}
// ---- Karar metni ----
function metinKutusu(baslik,metin){
  const k=el('div','as-metin'), alan=el('textarea'), dugme=el('button','as-dugme','Kopyala');
  alan.value=metin;alan.rows=Math.max(4,Math.ceil(metin.length/110)+1);alan.setAttribute('aria-label',baslik);dugme.type='button';
  dugme.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(alan.value);dugme.textContent='Kopyalandı'}catch{alan.select();dugme.textContent='Seçildi, Ctrl+C'}
  });
  k.append(el('h3',null,baslik),alan,dugme);return k;
}
function secim(etiket,secenekler,deger,degisti){
  const l=el('label',null,etiket+' '), s=el('select');
  for(const [v,m] of secenekler){const o=el('option',null,m);o.value=v;s.append(o)}
  s.value=deger;s.addEventListener('change',()=>{degisti(s.value);ciz()});l.append(s);return l;
}
function metinPaneli(esas,enAgir,ihbar){
  const p=el('section','panel as-metinler');
  if(enAgir){
    const ilam=esas.find(i=>i.id===secilen)||enAgir, kez=kezSecimi||(ilam.mukerrirli?'2':'1');
    const satir=el('p','as-secimler');
    satir.append(secim('Esas alınacak ilam',esas.map(i=>[i.id,ilamKunye(i)+' · '+[...new Set(i.suclar.map(s=>ceza(s.r)))].join(', ')]),ilam.id,v=>{secilen=v;kezSecimi=''}),
      secim('Kaçıncı kez',[['1','1. kez'],['2','2. kez']],kez,v=>{kezSecimi=v}));
    p.append(satir,metinKutusu('Tekerrür (mükerrirlik) fıkrası',tekerrurMetni(ilam,kez)));
    if(ilam.mukerrirli)p.append(el('p','as-uyari','Bu ilamda daha önce TCK 58/6 uygulanmış. İkinci kez mükerrirlikte koşullu salıverilme uygulanmaz (5275 m.108/3).'));
  }
  if(ihbar.length)p.append(metinKutusu('İhbar fıkrası',ihbarMetni(ihbar)));
  return p;
}
function ciz(){
  const alan=$('as-sonuc');alan.replaceChildren();alan.hidden=!rows.length;sonuc=null;
  if(!rows.length)return;
  if(!act().date){alan.append(kart('kontrol','Suç tarihini girin',['Sonuç için yukarıya incelenen suçun tarihini yazın.']));$('as-tarih').focus();return}
  sonuc=incele(rows,act(),dogumTarihi(sayfalar));
  const {ilamlar,denetimler,taninmayan,mukerrir,enAgir}=sonuc;
  const esas=ilamlar.filter(i=>i.seviye==='tekerrur'), bak=ilamlar.filter(i=>i.seviye==='kontrol'), diger=ilamlar.filter(i=>i.seviye==='yok');
  const ihbar=denetimler.filter(d=>d.seviye==='ihbar');
  const kararlar=el('div','as-karar');
  kararlar.append(enAgir
    ?kart('tekerrur','Tekerrür: VAR görünüyor',[sucYazisi(enAgir)+' · '+ceza(enAgir.ana.r),'as-buyuk'],['Esas alınabilecek en ağır ilam. '+enAgir.neden],[ilamKunye(enAgir),'as-kunye-kart'],[belgedekiYer(enAgir.fisler),'as-yer'],[esas.length>1?'Elverişli '+(esas.length-1)+' ilam daha aşağıda.':''])
    :kart(bak.length?'kontrol':'temiz','Tekerrür: '+(bak.length?'elle bakın':'görünmüyor'),['Suç tarihi '+tarih(act().date)+' için elverişli ilam bulunmadı.'+(bak.length?' '+bak.length+' ilam okunamadığı ya da eski olduğu için elle incelenmeli.':'')]));
  kararlar.append(ihbar.length
    ?kart('ihbar','İhbar: bakılmalı',...ihbar.flatMap(d=>[[d.baslik+' ('+d.dayanak+'). '+d.neden],[d.ilam?ilamKunye(d.ilam):fisKunye(d.fis),'as-kunye-kart'],[belgedekiYer(d.ilam?d.ilam.fisler:[d.fis]),'as-yer']]))
    :kart('temiz','İhbar: görünmüyor',[denetimler.length?'Kayıttaki erteleme / HAGB süreleri bu suç tarihini kapsamıyor.':'Kayıtta erteleme ya da HAGB fişi yok.']));
  alan.append(el('p','as-kunye-kart','Sonuçlar '+tarih(act().date)+' suç tarihine göre.'));
  alan.append(kararlar);
  if(mukerrir&&enAgir)alan.append(el('p','as-uyari','Kayıtta daha önce mükerrirlik (TCK 58/6) uygulanmış. İkinci kez tekerrür yönünden inceleyin.'));
  if(enAgir||ihbar.length)alan.append(metinPaneli(esas,enAgir,ihbar));
  for(const i of [...esas,...bak])alan.append(ilamSatiri(i));
  if(diger.length){
    const d=el('details','as-digerleri');d.append(el('summary',null,'Tekerrüre esas olmayan '+diger.length+' ilam ve nedenleri'),...diger.map(ilamSatiri));
    alan.append(d);
  }
  alan.append(el('p','as-kucuk',rows.length+' fiş okundu, '+ilamlar.length+' ilama bağlandı'+(taninmayan.length?'; '+taninmayan.length+' tâli fiş hiçbir ilama bağlanamadı, belgeden bakın':'')+'.'));
  sesliIsaretle();
}

// Okunamayan satır iskeletleri bu aşamada yalnız bu tarayıcıda tutulur; sunucuya gönderim yoktur.
function iskeletKaydet(){
  try{
    const eski=JSON.parse(localStorage.getItem('adli-iskelet')||'[]');
    const hepsi=new Map([...eski,...eksikIskeletler(sayfalar,rows)].map(x=>[x.neden+x.iskelet,x]));
    localStorage.setItem('adli-iskelet',JSON.stringify([...hepsi.values()].slice(-100)));
  }catch{}
}
function ekle(metinler){
  sayfalar.push(...metinler);
  const gorulen=new Set();
  rows=parseText(sayfalar).filter(r=>{const k=anahtar(r);if(gorulen.has(k))return false;gorulen.add(k);return true});
  iskeletKaydet();
  durum(rows.length?'':'Fiş satırı bulunamadı. Belgeyi düz, iyi ışıkta ve bütün olarak okutun.');
  ciz();
}
function temizle(){
  surum++;kamerayiKapat();sayfalar=[];rows=[];secilen='';kezSecimi='';calinan=new Set();bantlar=[];
  $('as-dosya').value='';durum('');ciz();
}

// ---- Okuma ----
async function okuyucu(){
  if(!ocr){
    durum('Okuma motoru ilk kez hazırlanıyor, biraz sürebilir…');
    const {createOcr}=await import('./ocr.mjs');
    const o=createOcr();
    try{await o.ready}catch(e){o.abort();throw e}
    ocr=o;
  }
  return ocr;
}
async function fotografOku(dosya){
  const {imageCanvas}=await import('./ocr.mjs');
  const img=await createImageBitmap(dosya);
  const {canvas}=imageCanvas(img,img.width,img.height,0);img.close();
  return [(await (await okuyucu()).read(canvas)).text];
}
async function pdfOku(dosya,v){
  pdfApi??=await import('./vendor/pdf.min.mjs');
  pdfApi.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
  const gorev=pdfApi.getDocument({data:new Uint8Array(await dosya.arrayBuffer()),isEvalSupported:false});
  const doc=await gorev.promise, out=[];
  try{
    if(doc.numPages>30)throw Error('PDF en fazla 30 sayfa olabilir.');
    for(let i=1;i<=doc.numPages&&v===surum;i++){
      durum('Sayfa '+i+'/'+doc.numPages+' okunuyor…');
      const page=await doc.getPage(i), icerik=await page.getTextContent();
      let metin='',y=null;
      for(const it of icerik.items){
        if(typeof it.str!=='string')continue;
        const yy=it.transform?.[5];if(y!=null&&Math.abs(y-yy)>2)metin+='\n';
        metin+=it.str+(it.hasEOL?'\n':' ');y=it.hasEOL?null:yy;
      }
      if(metin.trim().length<20){
        const ham=page.getViewport({scale:1}), vp=page.getViewport({scale:Math.min(3,2400/Math.max(ham.width,ham.height))});
        const c=el('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
        await page.render({canvas:c,canvasContext:c.getContext('2d'),viewport:vp,background:'white'}).promise;
        metin=(await (await okuyucu()).read(c)).text;
      }
      out.push(metin);
    }
  }finally{await gorev.destroy()}
  return out;
}
async function dosyaOku(dosya){
  if(!dosya)return;
  temizle();sesHazirla();
  const v=surum;
  if(dosya.size>10*1024*1024)return durum('Dosya 10 MB sınırını aşıyor.');
  durum('Belge cihazınızda okunuyor…');
  try{
    const metin=dosya.type==='application/pdf'||/\.pdf$/i.test(dosya.name)?await pdfOku(dosya,v):await fotografOku(dosya);
    if(v===surum)ekle(metin);
  }catch(e){if(v===surum)durum('Belge okunamadı. '+(e.message.startsWith('PDF')?e.message:'Parolasız bir PDF ya da net bir fotoğraf deneyin.'))}
}

// ---- Kamera ----
function kamerayiKapat(){
  akis?.getTracks().forEach(t=>t.stop());akis=null;kareGoruntu=null;
  $('as-cekim').hidden=true;$('as-kare').hidden=true;$('as-video').hidden=false;$('as-tekrar').hidden=true;
}
const RENK={tekerrur:'#e53935',ihbar:'#fb8c00',kontrol:'#fdd835',yok:'#9e9e9e'};
function cerceveCiz(){
  if(!kareGoruntu)return;
  const c=$('as-kare'), x=c.getContext('2d');
  c.width=kareGoruntu.width;c.height=kareGoruntu.height;x.drawImage(kareGoruntu,0,0);
  const kalin=Math.max(3,c.width/250);
  x.font='700 '+Math.round(c.width/45)+'px sans-serif';x.textBaseline='bottom';
  for(const b of bantlar){
    const r=rows.find(r=>r.sourceOrdinal===b.number&&r.kind===b.kind);if(!r)continue;
    const s=sonucu(r), g=b.geometry, k=[g.x*c.width,g.y*c.height,g.w*c.width,g.h*c.height];
    x.lineWidth=s==='yok'?kalin/2:kalin;x.strokeStyle=RENK[s];x.strokeRect(...k);
    const yazi=SEVIYE[s].etiket, gen=x.measureText(yazi).width+12, alt=Math.max(k[1],c.width/35);
    x.fillStyle=RENK[s];x.fillRect(k[0],alt-c.width/35,gen,c.width/35);
    x.fillStyle=s==='kontrol'?'#000':'#fff';x.fillText(yazi,k[0]+6,alt);
  }
}
async function tara(v){
  const video=$('as-video');
  while(akis&&v===surum){
    if(video.videoWidth){
      const c=el('canvas'), o=Math.min(1,2000/Math.max(video.videoWidth,video.videoHeight));
      c.width=Math.round(video.videoWidth*o);c.height=Math.round(video.videoHeight*o);
      c.getContext('2d').drawImage(video,0,0,c.width,c.height);
      const kopya=el('canvas');kopya.width=c.width;kopya.height=c.height;kopya.getContext('2d').drawImage(c,0,0);
      const sonuc=await ocr.read(c,true);
      if(!akis||v!==surum)return;
      if(parseText([sonuc.text]).length){
        bantlar=makeBands(sonuc.blocks,kopya.width,kopya.height);kareGoruntu=kopya;
        video.hidden=true;$('as-kare').hidden=false;$('as-tekrar').hidden=false;
        ekle([sonuc.text]);cerceveCiz();return;
      }
      durum('Fiş satırı aranıyor… Kaydı düz tutun, ekranı doldursun.');
    }
    await new Promise(t=>setTimeout(t,600));
  }
}
// Canlı kamera yalnız güvenli (https / localhost) adreste açılır. Diğer durumda telefonun
// kendi kamerasıyla çekilen fotoğraf okunur; izin penceresi gerekmez.
async function cekimOku(dosya){
  if(!dosya)return;
  const v=surum;
  durum('Fotoğraf cihazınızda okunuyor…');
  let asama='açma';
  try{
    const {imageCanvas}=await import('./ocr.mjs');
    const img=await createImageBitmap(dosya);
    const {canvas}=imageCanvas(img,img.width,img.height,0);img.close();
    const kopya=el('canvas');kopya.width=canvas.width;kopya.height=canvas.height;kopya.getContext('2d').drawImage(canvas,0,0);
    asama='okuma motoru';
    const motor=await okuyucu();
    asama='okuma';durum('Fotoğraf okunuyor… Yoğun bir sayfada bir iki dakika sürebilir.');
    const okunan=await motor.read(canvas,true);
    asama='işaretleme';
    if(v!==surum)return;
    bantlar=makeBands(okunan.blocks,kopya.width,kopya.height);kareGoruntu=kopya;
    $('as-cekim').hidden=false;$('as-video').hidden=true;$('as-kare').hidden=false;$('as-tekrar').hidden=false;
    ekle([okunan.text]);cerceveCiz();
  }catch(e){if(v===surum){ocr?.abort();ocr=null;durum('Fotoğraf okunamadı. Sayfanın tamamını düz ve net çekin. (Hata: '+asama+' · '+String(e?.message||e).slice(0,80)+')')}}
}
async function kameraAc(){
  if(!$('as-tarih').value){durum('Önce incelenen dosyanın suç tarihini girin.');$('as-tarih').focus();$('as-tarih').scrollIntoView({block:'center'});return}
  sesHazirla();
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){$('as-cek').value='';$('as-cek').click();return}
  const v=surum;
  try{
    akis?.getTracks().forEach(t=>t.stop());
    durum('Kamera izni bekleniyor…');
    akis=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});
    if(v!==surum)return kamerayiKapat();
    $('as-cekim').hidden=false;$('as-kare').hidden=true;$('as-video').hidden=false;$('as-tekrar').hidden=true;
    $('as-video').srcObject=akis;await $('as-video').play();
    await okuyucu();
    await tara(v);
  }catch{kamerayiKapat();durum('Kamera kullanılamadı. İzin verin ya da fotoğraf / PDF yükleyin.')}
}

// ---- Madde ipucu ----
let metinler=null;
async function ipucu(a){
  metinler??=fetch('/adli-sicil-tekerrur/maddeler.json').then(r=>r.json()).catch(()=>({}));
  const [kanun,no]=a.dataset.madde.split(':'), m=(await metinler)[kanun]?.[no];
  if(!m||!a.matches(':hover,:focus'))return;
  const k=$('as-ipucu'), y=a.getBoundingClientRect();
  k.replaceChildren(el('b',null,kanun+' m.'+no+' '+m[0]),el('p',null,m[1]));k.hidden=false;
  k.style.left=Math.max(8,Math.min(y.left,innerWidth-k.offsetWidth-8))+'px';
  k.style.top=(y.bottom+k.offsetHeight+8<innerHeight?y.bottom+6:Math.max(8,y.top-k.offsetHeight-6))+'px';
}
for(const olay of ['mouseover','focusin'])document.addEventListener(olay,e=>{const a=e.target.closest?.('[data-madde]');if(a)void ipucu(a)});
for(const olay of ['mouseout','focusout'])document.addEventListener(olay,e=>{if(e.target.closest?.('[data-madde]'))$('as-ipucu').hidden=true});

// ---- İlam satırı ipucu ----
function ilamGoster(sm){
  const i=ipucuVerisi.get(sm);if(!i||sm.parentElement.open)return;
  const k=$('as-ipucu');k.className='as-genis';k.replaceChildren(...ilamIpucu(i));k.hidden=false;
  const y=sm.getBoundingClientRect(), alt=innerHeight-y.bottom-12, ust=y.top-12;
  k.style.left=Math.max(8,Math.min(y.left+24,innerWidth-k.offsetWidth-8))+'px';
  k.style.top=(k.offsetHeight<=alt||alt>=ust?y.bottom+4:Math.max(8,y.top-k.offsetHeight-4))+'px';
}
const ipucuKapat=()=>{const k=$('as-ipucu');k.hidden=true;k.className=''};
for(const olay of ['mouseover','focusin'])document.addEventListener(olay,e=>{const sm=e.target.closest?.('.as-ilam > summary');if(sm)ilamGoster(sm)});
for(const olay of ['mouseout','focusout','click'])document.addEventListener(olay,e=>{const sm=e.target.closest?.('.as-ilam > summary');if(sm&&!(e.relatedTarget&&sm.contains(e.relatedTarget)))ipucuKapat()});
addEventListener('scroll',ipucuKapat,{passive:true});

// Kurgusal örnek: gerçek kişi ya da dosya değildir.
const ORNEK=[
'1 C : KURGU00001 10.03.2019 5237SK 141/1 62/1 ORNEK;1. ASLİYE CEZA 1Y8A H. 01.09.2019 2019/120 2019/250 01.10.2019',
'2 Y : KURGU00002 10.03.2019 5237SK 141/1 62/1 ORNEK;1. ASLİYE CEZA 1Y8A H. 01.09.2019 2019/120 2019/250 15.06.2023',
'3 C : KURGU00003 05.05.2020 5237SK 106/1 ORNEK;2. ASLİYE CEZA 3.000,00 TL ADLİ P. 01.12.2020 2020/300 2020/410 15.01.2021',
'4 T : KURGU00004 02.02.2023 ***** HÜKMÜN AÇIKLANMASININ GERİ BIRAKILMASI ORNEK;3. ASLİYE CEZA CMK;231/8:5Y 01.11.2023 2023/12 2023/113 ***',
'5 C : KURGU00005 01.02.2014 5237SK 89/1 ORNEK;4. ASLİYE CEZA 3A H. 01.06.2014 2014/55 2014/90 01.07.2014',
].join('\n');

$('as-dosya').addEventListener('change',e=>void dosyaOku(e.target.files[0]));
// Dosya sayfanın herhangi bir yerine bırakılabilir.
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();void dosyaOku(e.dataTransfer?.files[0])});
$('as-kamera').addEventListener('click',()=>void kameraAc());
$('as-kapat').addEventListener('click',()=>{kamerayiKapat();durum('')});
$('as-cek').addEventListener('change',e=>void cekimOku(e.target.files[0]));
$('as-tekrar').addEventListener('click',()=>{
  if(!akis){$('as-cek').value='';$('as-cek').click();return}
  bantlar=[];kareGoruntu=null;$('as-kare').hidden=true;$('as-video').hidden=false;$('as-tekrar').hidden=true;void tara(surum)});
$('as-ornek').addEventListener('click',()=>{
  temizle();sesHazirla();
  if(!$('as-tarih').value)$('as-tarih').value='2024-05-20';
  ekle([ORNEK]);
});
$('as-temizle').addEventListener('click',temizle);
for(const id of ['as-tarih','as-nitelik'])$(id).addEventListener('change',()=>{calinan=new Set();sesHazirla();ciz();cerceveCiz()});
addEventListener('pagehide',temizle);
