// Fişleri ilama bağlar ve ilam başına tek sonuç verir. Kesin hüküm değildir.
import {valid,articleLabel,recordRef} from './engine.mjs';

export const SEVIYE = {
  tekerrur:{etiket:'Tekerrüre esas olabilir',sira:0},
  ihbar:{etiket:'İhbar yönünden bakın',sira:1},
  kontrol:{etiket:'Elle bakın',sira:2},
  yok:{etiket:'Tekerrüre esas değil',sira:3},
};
export const tarih = s => valid(s) ? s.split('-').reverse().join('.') : '';
function yilEkle(s,n){
  const [y,m,d]=s.split('-').map(Number), son=new Date(Date.UTC(y+n,m,0)).getUTCDate();
  return [y+n,String(m).padStart(2,'0'),String(Math.min(d,son)).padStart(2,'0')].join('-');
}
export function dogumTarihi(sayfalar){
  const m=sayfalar.join('\n').match(/DOĞUM[^\n]{0,30}TARİHİ[\s\S]{0,200}?\/\s*(\d{2})\.(\d{2})\.(\d{4})/i);
  return m&&valid(m[3]+'-'+m[2]+'-'+m[1])?m[3]+'-'+m[2]+'-'+m[1]:'';
}
const yasi=(dogum,gun)=>dogum&&valid(gun)?(gun>=yilEkle(dogum,18)?18:17):null;
const anaMadde=r=>String(articleLabel(r.law,r.articles).code||r.articles?.[0]||'').split('/')[0];
const TAKSIRLI=new Set(['85','89','171','180','182']);
const KISALTMA=[[/ASLCM|ASLİYE CEZA( MAHKEMESİ)?/g,'Asliye Ceza Mahkemesi'],[/\bACM\b/g,'Ağır Ceza Mahkemesi'],[/\bSCM\b/g,'Sulh Ceza Mahkemesi'],[/İNFHK/g,'İnfaz Hâkimliği'],[/C\.\s*BAŞSAVCILIĞI/g,'Cumhuriyet Başsavcılığı']];
export function mahkemeAdi(ham){
  let s=String(ham||'').replace(/^(?:SK|SA)\b\s*/,'').replace(/;/g,' ').replace(/(\d+)\.\s*/g,'$1. ').replace(/\s+/g,' ').trim();
  s=s.replace(/^\p{Lu}{3,}/u,w=>w[0]+w.slice(1).toLocaleLowerCase('tr-TR'));
  for(const [k,v] of KISALTMA)s=s.replace(k,v);
  return s;
}
export function kunye(mahkeme,esas,karar){
  return [mahkeme||'Mahkeme okunamadı',esas?'E. '+esas:'E. okunamadı',karar?'K. '+karar:'K. okunamadı'].join(' · ');
}
export function sucAdi(r){
  const a=articleLabel(r.law,r.articles);
  return {ad:a.title||'Suç adı tanınamadı',kanun:r.law,madde:a.code||r.articles?.[0]||''};
}
export function ceza(r){
  if(r.penalty==='prison')return ['years','months','days'].map((k,i)=>r.durations[k]?r.durations[k]+' '+['yıl','ay','gün'][i]:'').filter(Boolean).join(' ')+' hapis';
  const t=recordRef(r).fineAmount;
  return t?t+' TL adli para':r.penalty==='fine'?'adli para':'';
}
const gunSayisi=r=>(r.durations.years||0)*365+(r.durations.months||0)*30+(r.durations.days||0);
const ayni=(a,b)=>a&&b&&a===b;

// Kesin (temyiz/istinafı kapalı) adli para sınırı, hüküm tarihine ve cezanın çevrilme olup olmadığına göre.
// 0: bu dönemde parasal kesinlik sınırı yok.
export function kesinlikSiniri(hukum,cevrilme){
  if(!valid(hukum)||hukum<'2004-07-21')return 0;
  if(hukum<'2010-10-07')return 2000;            // CMUK 305 / 5219: çevrilme olsa da kesin
  if(hukum<'2011-04-14'||cevrilme)return 0;
  return hukum<'2024-06-01'?3000:15000;          // yalnız doğrudan verilen adli para
}
const S=(seviye,neden)=>({seviye,neden});

function sucSonucu(r,infaz,act,dogum){
  if(!valid(act.date))return S('kontrol','İncelenen suç tarihi girilmedi.');
  if(!valid(r.first)||!valid(r.last))return S('kontrol','Suç veya kesinleşme tarihi okunamadı.');
  if(r.last>=act.date){
    const bitis=infaz?yilEkle(infaz,r.penalty==='prison'&&r.durations.years>=5?5:3):'';
    return S('yok','İncelenen suç ('+tarih(act.date)+'), bu ilamın kesinleşmesinden ('+tarih(r.last)+') önce. Suç '+tarih(r.last)+' tarihinden sonra işlenmiş olsaydı esas alınabilirdi'+(bitis?' ('+tarih(bitis)+' gününe kadar)':'')+'.');
  }
  if(r.first<'2005-06-01'){
    return infaz&&act.date>yilEkle(infaz,5)?S('yok','Eski kanun dönemi; infazdan sonra 5 yıl geçmiş.'):S('kontrol','01.06.2005 öncesi suç: lehe kanun incelemesi gerekir.');
  }
  if(yasi(dogum,r.first)===17)return S('yok','Suç tarihinde 18 yaşından küçük (TCK 58/5).');
  const taksir=r.law==='5237'&&TAKSIRLI.has(anaMadde(r));
  if(taksir!==(act.nature==='negligent'))return S('yok','Kasıtlı ve taksirli suçlar arasında tekerrür olmaz (TCK 58/4).');
  const uzun=r.penalty==='prison'&&(r.durations.years>5||(r.durations.years===5&&(r.durations.months||r.durations.days)));
  const yil=uzun?5:3;
  if(infaz&&act.date>yilEkle(infaz,yil))return S('yok','İnfaz '+tarih(infaz)+'; '+yil+' yıllık süre '+tarih(yilEkle(infaz,yil))+' günü dolmuş.');
  // 50. maddeyle çevrilen ceza adli para sayılır (TCK 50/5).
  const cevrilme=r.articles.some(a=>/^50(\/|$)/.test(a)), tutarYazisi=recordRef(r).fineAmount;
  if(r.penalty==='fine'||(cevrilme&&tutarYazisi)){
    const tutar=Number(tutarYazisi.replace(/\./g,'').replace(',','.')), hukum=r.judgement||r.last, sinir=kesinlikSiniri(hukum,cevrilme);
    if(tutar&&tutar<=sinir)return S('yok',(cevrilme?'Hapisten çevrilme':'Doğrudan verilmiş görünen')+' '+tutarYazisi+' TL adli para: '+tarih(hukum)+' tarihli hükümde '+sinir+' TL ve altı kesindir, tekerrüre esas olmaz.');
  }else if(r.penalty!=='prison')return S('kontrol','Ceza türü okunamadı.');
  const sure=infaz?'İnfaz '+tarih(infaz)+'; süre '+tarih(yilEkle(infaz,yil))+' gününe kadar sürüyor.':'İnfaz fişi yok; infaz edilmemiş olsa da tekerrür uygulanır (TCK 58/1).';
  return S('tekerrur','Kesinleşme '+tarih(r.last)+', incelenen suçtan önce. '+sure);
}

const TALI={hagb:['HAGB',5,'CMK 231'],hagb191:['HAGB (TCK 191)',5,'TCK 191/8'],cmk171:['Kamu davasının ertelenmesi',5,'CMK 171'],tck191:['Kamu davasının ertelenmesi (TCK 191)',5,'TCK 191'],tck51:['Hapis cezasının ertelenmesi',3,'TCK 51']};
function denetim(r,act){
  const [ad,yil,dayanak]=TALI[r.noticeType], bas=[...r.dates].sort().at(-1);
  const kayit={baslik:ad,dayanak,bas:bas||'',son:bas?yilEkle(bas,yil):''};
  if(!valid(act.date)||!bas)return {...kayit,...S('kontrol','Tarih karşılaştırılamadı.')};
  if(act.date<bas||act.date>kayit.son)return {...kayit,...S('yok','İncelenen suç, '+tarih(bas)+' – '+tarih(kayit.son)+' aralığının dışında.')};
  if(act.nature==='negligent'&&r.noticeType!=='tck191')return {...kayit,...S('yok','İncelenen suç taksirli.')};
  return {...kayit,...S('ihbar','İncelenen suç '+tarih(bas)+' – '+tarih(kayit.son)+' denetim aralığında. Süre kesinleşmeyle başlar; ilamdan doğrulayın.')};
}

const iyelik=ad=>ad+(/[ıa]$|lığı$/u.test(ad)?"'nın":/lüğü$/u.test(ad)?"'nün":"'nin");
const dosya=(mahkeme,esas,karar)=>iyelik(mahkeme||'[mahkeme]')+' '+(esas||'[esas]')+(/Başsavcılığı/.test(mahkeme)?' Soruşturma ve ':' Esas ve ')+(karar||'[karar]')+' Karar';
export function tekerrurMetni(ilam,kez){
  return 'Sanık hakkında '+dosya(ilam.mahkeme,ilam.esas,ilam.kararNo)+' sayılı ilamı ile mükerrir olduğu anlaşıldığından hükmolunan hapis cezasının bu ilam üzerinden TCK\'nın 58/6 maddesi gereğince '+kez+'. KEZ MÜKERRİRLERE ÖZGÜ İNFAZ REJİMİNE GÖRE ÇEKTİRİLMESİNE, CEZANIN İNFAZINDAN SONRA TCK\'NIN 58/7 MADDESİ UYARINCA DENETİMLİ SERBESTLİK TEDBİRİNİN UYGULANMASINA,';
}
export function ihbarMetni(denetimler){
  const konular=new Map();
  for(const d of denetimler){
    const ref=d.ilam?{mahkeme:d.ilam.mahkeme,esas:d.ilam.esas,karar:d.ilam.kararNo}:(x=>({mahkeme:mahkemeAdi(x.courtRaw),esas:x.esas,karar:x.karar}))(recordRef(d.fis));
    const konu={'HAGB':'HAGB ilamı','HAGB (TCK 191)':'HAGB ilamı','Koşullu salıverilme':'koşullu salıverilme kararı'}[d.baslik]||d.baslik.toLocaleLowerCase('tr-TR')+' kararı';
    konular.set(konu,[...(konular.get(konu)||[]),dosya(ref.mahkeme,ref.esas,ref.karar)]);
  }
  return [...konular].map(([konu,d])=>'Karar kesinleştiğinde sanığın adli sicil kaydında yer alan '+konu+' konusunda gereğinin takdiri için '+(d.length>1?d.slice(0,-1).join(', ')+' ve '+d.at(-1)+' sayılı dosyalarına AYRI AYRI':d[0]+' sayılı dosyasına')+' İHBARDA BULUNULMASINA;').join('\n\n');
}

export function incele(rows,act,dogum=''){
  const ilamlar=[];
  const yeni=r=>{
    const ref=recordRef(r);
    const i={id:[r.first,r.judgement,ref.court,ref.esas||r.ordinal].join('|'),suc:r.first,karar:r.judgement,kesin:'',court:ref.court,esas:ref.esas,kararNo:ref.karar,suclar:[],ks:'',geri:false,fisler:[],mahkeme:mahkemeAdi(ref.courtRaw)};
    ilamlar.push(i);return i;
  };
  for(const r of rows.filter(r=>r.kind==='C')){
    const ref=recordRef(r);
    const i=ilamlar.find(i=>ayni(i.karar,r.judgement)&&ayni(i.suc,r.first)&&i.court===ref.court)||yeni(r);
    if(!i.suclar.some(s=>anaMadde(s.r)===anaMadde(r)&&ceza(s.r)===ceza(r)))i.suclar.push({r,infaz:''});
    i.kesin=i.kesin>r.last?i.kesin:r.last;i.fisler.push(r);
  }
  for(const y of rows.filter(r=>r.kind==='Y')){
    const esas=recordRef(y).esas;
    let i=ilamlar.find(i=>ayni(i.karar,y.judgement)&&(ayni(i.suc,y.first)||ayni(i.esas,esas))&&i.suclar.some(s=>!y.law||anaMadde(s.r)===anaMadde(y)));
    if(!i){i=yeni(y);i.yalnizInfaz=true;i.suclar.push({r:y,infaz:''})}
    for(const s of i.suclar)if((!y.law||anaMadde(s.r)===anaMadde(y))&&y.last>s.infaz)s.infaz=y.last;
    i.fisler.push(y);
  }
  const denetimler=[], taninmayan=[];
  for(const t of rows.filter(r=>r.kind==='T')){
    if(t.noticeType){denetimler.push({...denetim(t,act),fis:t});continue}
    const bagli=ilamlar.filter(i=>ayni(i.suc,t.first)&&t.dates.includes(i.karar));
    for(const i of bagli){if(t.ks&&t.ks>i.ks)i.ks=t.ks;i.geri||=t.geriAlma;i.fisler.push(t)}
    if(!bagli.length&&t.first>='2005-06-01')taninmayan.push(t);
  }
  const mukerrir=rows.some(r=>r.articles?.some(a=>/^58\/(6|7|9)/.test(a)));
  for(const i of ilamlar){
    i.infaz=i.suclar.map(s=>s.infaz).sort().at(-1)||'';
    for(const s of i.suclar){
      s.sonuc=sucSonucu(i.yalnizInfaz?{...s.r,last:s.r.judgement}:s.r,s.infaz,act,dogum);
      if(i.yalnizInfaz&&s.r.first<'2005-06-01')s.sonuc=S('yok','01.06.2005 öncesine ait, yalnız infaz fişi kalan eski kayıt.');
      if(i.yalnizInfaz&&s.sonuc.seviye==='tekerrur')s.sonuc=S('kontrol','Yalnız infaz fişi var, ceza fişi yok. İlamı inceleyin.');
    }
    i.mukerrirli=i.fisler.some(r=>r.articles.some(a=>/^58(\/(6|7|9)|$)/.test(a)));
    const [ilk]=[...i.suclar].sort((a,b)=>SEVIYE[a.sonuc.seviye].sira-SEVIYE[b.sonuc.seviye].sira||gunSayisi(b.r)-gunSayisi(a.r));
    i.ana=ilk;i.seviye=ilk.sonuc.seviye;i.neden=ilk.sonuc.neden;
    // Koşullu salıverilme denetimi: geri alınmamışsa infaz tarihine kadar sürer.
    if(i.ks&&!i.geri&&valid(act.date)&&act.date>=i.ks&&i.infaz&&act.date<=i.infaz)
      denetimler.push({baslik:'Koşullu salıverilme',dayanak:'5275 m.107',bas:i.ks,son:i.infaz,ilam:i,seviye:'ihbar',neden:'İncelenen suç, koşullu salıverilme ('+tarih(i.ks)+') ile bihakkın tahliye ('+tarih(i.infaz)+') arasında.'});
  }
  ilamlar.sort((a,b)=>SEVIYE[a.seviye].sira-SEVIYE[b.seviye].sira||(b.suc||'').localeCompare(a.suc||''));
  // Esas alınacak: en ağır ceza (hapis, adli paradan ağırdır).
  const enAgir=ilamlar.filter(i=>i.seviye==='tekerrur').sort((a,b)=>gunSayisi(b.ana.r)-gunSayisi(a.ana.r))[0]||null;
  return {ilamlar,denetimler,taninmayan,mukerrir,enAgir};
}

// Okunamayan satırın iskeleti: yalnız hukuk sözlüğündeki kelimeler kalır,
// diğer bütün kelimeler X, bütün rakamlar 9 olur. Ad, numara, yer adı taşımaz.
const SOZLUK=new Set(('C Y T E K H A P G M TL AP SK SA CK TCK CMK CMUK ACM ASCM ASLCM SCM SAYILI KANUN KANUNU ASLIYE AGIR SULH CEZA MAHKEMESI DAIRESI HAPIS ADLI PARA ERTELEME ERTELENMESI ERTELENMESINE HUKMUN ACIKLANMASININ GERI BIRAKILMASI KAMU DAVASININ ACILMASININ YERINE GETIRME INFAZ KESINLESME SICIL ARSIV KAYDI DUSME ORTADAN KALDIRMA EK KARAR ESAS TEKERRUR MUKERRIR DENETIMLI SERBESTLIK KOSULLU SALIVERILME GUN AY YIL').split(' '));
const sade=s=>s.toLocaleUpperCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'');
export function iskelet(satir){
  return String(satir).slice(0,400).replace(/\p{L}+/gu,w=>SOZLUK.has(sade(w))?sade(w):'X').replace(/\p{Nd}/gu,'9').replace(/(X[\s.]*){2,}/g,'X ').replace(/\s+/g,' ').trim();
}
export function eksikIskeletler(sayfalar,rows){
  const bas=/^\s*(\d{1,4})[.)]?\s+([CYT])(?=\s*:|\s)/i, cikti=[];
  for(const sayfa of sayfalar){
    let blok=null;
    const bitir=()=>{
      if(!blok)return;
      const r=rows.find(x=>x.sourceOrdinal===blok.no&&x.kind===blok.tur);
      const neden=!r?'satir-okunamadi':r.kind==='C'&&(!r.first||!r.judgement||!r.last)?'tarih-eksik':r.kind==='C'&&!r.penalty?'ceza-turu':r.kind==='C'&&!r.articles.length?'madde':'';
      if(neden)cikti.push({neden,iskelet:iskelet(blok.metin.join(' '))});
      blok=null;
    };
    for(const l of sayfa.split(/[\r\n]+/)){
      const m=l.match(bas);
      if(m){bitir();blok={no:Number(m[1]),tur:m[2].toUpperCase(),metin:[l]};}
      else if(blok&&blok.metin.length<4)blok.metin.push(l);
    }
    bitir();
  }
  return cikti;
}
