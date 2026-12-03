import {takvimTarihi} from './bicim';
import {yerelYol} from './site-yolu';
type Payload=Record<string,any>;
const asset=async(name:string)=>{const r=await fetch(yerelYol('/uygulamalar/teftis/'+name));if(!r.ok)throw Error('Belge şablonu alınamadı.');return new Uint8Array(await r.arrayBuffer());};
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const text=(el:Element)=>Array.from(el.getElementsByTagNameNS(W,'t')).map(t=>t.textContent??'').join('');
function replaceParagraphs(root:Element,map:Record<string,string>){
 for(const p of Array.from(root.getElementsByTagNameNS(W,'p'))){
  const before=text(p);let after=before;
  for(const [key,value]of Object.entries(map))after=after.split(key).join(value);
  if(before===after)continue;
  const nodes=Array.from(p.getElementsByTagNameNS(W,'t'));if(!nodes.length)continue;
  nodes[0].textContent=after;nodes[0].setAttribute('xml:space','preserve');nodes.slice(1).forEach(n=>n.textContent='');
 }
}
export async function teftisWord(tur:'byu'|'yimdenetim',data:Payload){
 if(!Array.isArray(data.rows)||!data.rows.length||data.rows.length>20000)throw Error('Belge için 1–20.000 kayıt gerekir.');
 const {unzipSync,zipSync,strFromU8,strToU8}=await import('fflate');
 const zip=unzipSync(await asset(tur+'.docx')),doc=new DOMParser().parseFromString(strFromU8(zip['word/document.xml']),'application/xml');
 if(doc.querySelector('parsererror'))throw Error('Word şablonu okunamadı.');
 const tr=Array.from(doc.getElementsByTagNameNS(W,'tr')).find(r=>text(r).includes('${sNo}'));
 if(!tr)throw Error('Word şablonunda veri satırı bulunamadı.');
 const fields=tur==='byu'?{sNo:'',ESAS_NO:'esasNo',USUL_TAR:'usulKararTarihi',SON_ISLEM_TAR:'sonIslemTarihi',GEREKCELI_TAR:'gerekceliKararTarihi',SURE:'sureGun',ACIKLAMA:'aciklama',HAKIM:'hakim'}:{sNo:'',YIL:'yil',DENETIM_YAPILDI_MI:'denetimYapildiMi',RAPOR_DUZENLENDI_MI:'raporDuzenlendiMi',RAPOR_TARIH:'raporTarih',HAKIM:'hakim',SICIL:'sicil'};
 for(const [i,row]of data.rows.entries()){
  const clone=tr.cloneNode(true) as Element,map:Record<string,string>={};
  for(const [name,key]of Object.entries(fields)){
   const value=name==='sNo'?String(i+1):String(row[key]??'');
   for(const variant of [name,name.replaceAll('_',' ')])map['${'+variant+'}']=value;
   if(name==='GEREKCELI_TAR')map['{GEREKCELI_TAR}']=value;
  }
  replaceParagraphs(clone,map);tr.parentNode!.insertBefore(clone,tr);
 }
 tr.remove();
 const today=takvimTarihi(new Date()),birim=String(data.birimAdi??'').toLocaleUpperCase('tr-TR');
 replaceParagraphs(doc.documentElement,{'${BIRIM_ADI}':birim,'{{TARIH}}':today});
 for(const control of Array.from(doc.getElementsByTagNameNS(W,'sdt'))){
  const tag=control.getElementsByTagNameNS(W,'tag')[0]?.getAttributeNS(W,'val');
  const value=tag==='BIRIM_ADI'?birim:tag==='TARIH_ZAMAN'?`${birim} ${today}`:undefined;
  if(value===undefined)continue;const ts=Array.from(control.getElementsByTagNameNS(W,'t'));if(ts[0])ts[0].textContent=value;ts.slice(1).forEach(t=>t.textContent='');
 }
 zip['word/document.xml']=strToU8(new XMLSerializer().serializeToString(doc));
 return zipSync(zip);
}
const SS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const sutunNo=(ref:string)=>ref.replace(/\d+/g,'').split('').reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);
/** Hücre biçimini (s) koruyarak değer yazar; metin satır içi dize olarak eklenir, ortak dize tablosuna dokunulmaz. */
function hucreYaz(doc:Document,ref:string,value:unknown){
 const satir=Array.from(doc.getElementsByTagNameNS(SS,'row')).find(r=>r.getAttribute('r')===ref.replace(/[A-Z]+/,''));
 if(!satir)return;
 let hucre=Array.from(satir.getElementsByTagNameNS(SS,'c')).find(c=>c.getAttribute('r')===ref);
 if(!hucre){
  hucre=doc.createElementNS(SS,'c');hucre.setAttribute('r',ref);
  const sonraki=Array.from(satir.getElementsByTagNameNS(SS,'c')).find(c=>sutunNo(c.getAttribute('r')??'')>sutunNo(ref));
  satir.insertBefore(hucre,sonraki??null);
 }
 while(hucre.firstChild)hucre.removeChild(hucre.firstChild);
 hucre.removeAttribute('t');
 if(value===undefined||value===null||value==='')return;
 if(typeof value==='number'&&Number.isFinite(value)){const v=doc.createElementNS(SS,'v');v.textContent=String(value);hucre.appendChild(v);return;}
 hucre.setAttribute('t','inlineStr');
 const is=doc.createElementNS(SS,'is'),t=doc.createElementNS(SS,'t');t.setAttribute('xml:space','preserve');t.textContent=String(value);is.appendChild(t);hucre.appendChild(is);
}
const sayi=(v:unknown)=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const donemEtiketi=(donemMetni:unknown)=>{
 const bitis=String(donemMetni??'').split('-').pop()?.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
 const ay=bitis?Number(bitis[2]):0;
 return ay===3?'( MART DÖNEMİ)':ay===7?'( TEMMUZ DÖNEMİ)':ay?'( ARALIK DÖNEMİ)':'';
};
/** Terfi cetveli: Excel ile hazırlanmış şablonun (cetvel.xlsx) XML'i doldurulur; yazı tipi, kenarlık ve birleştirmeler bozulmaz. */
export async function teftisCetvel(data:Payload){
 const {unzipSync,zipSync,strFromU8,strToU8}=await import('fflate');
 const zip=unzipSync(await asset('cetvel.xlsx'));
 const yol='xl/worksheets/sheet1.xml';
 const doc=new DOMParser().parseFromString(strFromU8(zip[yol]),'application/xml');
 const s2=data.step2??{},s3=data.step3??{},s4=data.step4??{},dis=data.disCounts??{},tal=data.talCounts??{};
 const panel=data.unvanType==='baskan'||data.courtType==='panel',role=panel?'Başkan':'Hâkim';
 // Esas + değişik iş + talimat toplamları (masaüstü sihirbazla aynı)
 const devreden=sayi(s4.devreden)+sayi(dis.devreden)+sayi(tal.devreden);
 const gelen=sayi(s4.gelenSum)+sayi(dis.gelen)+sayi(tal.gelen);
 const cikan=sayi(s4.cikanSum)+sayi(dis.cikan)+sayi(tal.cikan);
 const toplam=devreden+gelen;
 const izahat=String(data.izahat??'').replace(/<\/?(?:bold|red)>/g,'');
 const hucreler:Record<string,unknown>={
  B6:s3.dutyPlace,C6:donemEtiketi(s3.periodText),
  B10:s3.judgeRegistry,C10:s3.judgeName,D10:s3.dutyPlace,E10:s3.courtName,F10:s3.periodText,G10:devreden,H10:gelen,I10:toplam,J10:cikan,
  B14:izahat,
  B16:`${role}${s2.leadSicil?` - ${s2.leadSicil}`:''}`,B17:s2.leadName,
  E16:`Yazı İşleri Müdürü${s2.clerkChiefSicil?` - ${s2.clerkChiefSicil}`:''}`,E17:s2.clerkChiefName,
  I16:`Zabıt Kâtibi${s2.scribeSicil?` - ${s2.scribeSicil}`:''}`,I17:s2.scribeName,
 };
 if(toplam>0)hucreler.K10='%'+(cikan/toplam*100).toFixed(2)+' (Siliniz)';
 for(const [ref,value]of Object.entries(hucreler))hucreYaz(doc,ref,value);
 // İzahat satırı satır sayısına göre uzar (şablon 172,5 pt)
 const izahatSatiri=Array.from(doc.getElementsByTagNameNS(SS,'row')).find(r=>r.getAttribute('r')==='14');
 if(izahatSatiri){const satirSayisi=izahat.split('\n').reduce((n,l)=>n+Math.max(1,Math.ceil(l.length/150)),0);izahatSatiri.setAttribute('ht',String(Math.max(172.5,satirSayisi*14+6)));izahatSatiri.setAttribute('customHeight','1');}
 zip[yol]=strToU8(new XMLSerializer().serializeToString(doc));
 return zipSync(zip);
}
