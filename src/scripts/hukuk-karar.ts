import {aracSonucu,otomatikHesapla} from './arac-kullanim';
import {kararHesap,type KararGirdi,type HarcTarifesi,type VekaletTarifesi} from '../lib/hukuk-hesap';
import {tl,sayiOku,gun} from '../lib/bicim';
const form=document.querySelector<HTMLFormElement>('#hukuk-form');
if(form){
 const d=JSON.parse(document.querySelector('#hukuk-veri')!.textContent!) as {g:KararGirdi;tarifeler:{harclar:(HarcTarifesi&{baslangic:string;bitis:string|null;kaynak:string})[];vekalet:(VekaletTarifesi&{baslangic:string;bitis:string|null;kaynak:string})[]}};
 const out=(id:string)=>document.querySelector<HTMLElement>(`[data-h-${id}]`)!;
 const alan=(id:string)=>form.elements.namedItem(id) as HTMLInputElement|HTMLSelectElement;
 const val=(id:string)=>alan(id).value;
 let sonNafaka=false;
 function turAlanlari(){
  if(!alan('tur'))return d.g.tur;
  const tur=val('tur') as KararGirdi['tur'],nafaka=tur.startsWith('nafaka');
  if(nafaka&&!sonNafaka){alan('mahkeme').value='aile';alan('parasal').value='1';}
  if(!nafaka&&sonNafaka)alan('mahkeme').value='asliye';sonNafaka=nafaka;
  for(const [id,show]of Object.entries({kabul:['kismen-kabul','nafaka-kismen','maddi-tazminat','manevi-tazminat'].includes(tur),mevcutNafaka:nafaka,onIncelemeOnce:['acilmamis','feragat','sulh','davayi-kabul'].includes(tur),ilkCelse:['feragat','sulh','davayi-kabul'].includes(tur),sulhDavaliPay:tur==='sulh',parasal:!nafaka}))alan(id).closest<HTMLElement>('.maas-alan')!.hidden=!show;
  form!.querySelector('label[for="dava"]')!.textContent=nafaka?'Talep edilen aylık nafaka (TL)':'Dava değeri (TL)';form!.querySelector('label[for="kabul"]')!.textContent=nafaka?'Kabul edilen aylık nafaka (TL)':'Kabul edilen tutar (TL)';
  return tur;
 }
 function hesapla(){try{
  const tur=turAlanlari();
  if(!form!.checkValidity())throw new Error('Tarih ve alanları kontrol edin.');
  const g={...d.g,tur,tarih:val('tarih'),mahkeme:val('mahkeme')};
  for(const key of ['dava','kabul','pesin','tamamlama','islah','basvuru','kesifHarci','kesif','bilirkisi','posta','davaliGider','arabuluculuk','sulhDavaliPay','mevcutNafaka'] as const){if(!alan(key))continue;if(val(key).trim()==='')throw new Error('Tutar alanlarını boş bırakmayın.');g[key]=sayiOku(val(key));}
  for(const key of ['parasal','davaciVekil','davaliVekil','onIncelemeOnce','ilkCelse','harcMuaf','giderDavacida','davaciCok','davaliCok'] as const)if(alan(key))g[key]=val(key)==='1';
  const h=d.tarifeler.harclar.find(t=>t.baslangic<=g.tarih&&(!t.bitis||t.bitis>=g.tarih));const v=[...d.tarifeler.vekalet].reverse().find(t=>t.baslangic<=g.tarih&&(!t.bitis||t.bitis>=g.tarih));
  if(!h||!v)throw new Error('Bu tarih için doğrulanmış tarife yok.');
  out('donem').textContent=`${gun(h.baslangic)} – ${h.bitis?gun(h.bitis):'Devam ediyor'}`;
  for(const [id,t]of [['harc-kaynak',h],['vekalet-kaynak',v]] as const)(out(id) as HTMLAnchorElement).href=t.kaynak;
  const r=kararHesap(g,h,v);out('ana').textContent=tl(r.harc);out('metin').textContent=r.taslak;out('hata').hidden=true;
  out('dayanak').hidden=!r.dayanak.length;out('dayanak').replaceChildren(...r.dayanak.map(d=>Object.assign(document.createElement('p'),{textContent:d})));
  out('ozet').replaceChildren(...r.satirlar.filter(s=>s.tutar>0).map(s=>{const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=s.ad;dd.className='num';dd.textContent=tl(s.tutar);div.append(dt,dd);return div;}));
 aracSonucu(form!);
 }catch(e){out('hata').textContent=(e as Error).message;out('hata').hidden=false;out('ana').textContent='—';out('metin').textContent='';out('dayanak').hidden=true;out('ozet').replaceChildren();}}
 form.addEventListener('input',hesapla);form.addEventListener('submit',e=>{e.preventDefault();hesapla();});out('sifirla').addEventListener('click',()=>{form.reset();setTimeout(hesapla);});out('kopyala').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out('metin').textContent??'');out('durum').textContent='Döküm kopyalandı.';}catch{out('durum').textContent='Kopyalanamadı; dökümü seçerek kopyalayabilirsiniz.';}});
 otomatikHesapla(form,hesapla);
}
