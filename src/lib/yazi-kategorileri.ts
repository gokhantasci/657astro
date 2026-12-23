import {getCollection} from 'astro:content';
import { yeniOnce } from './yazi-sirasi';
import {maasYazilari,guncelYayin} from './maas-yazilari';
import {statuYazilari} from './maas-statu-yayin';
import {araclar} from './tools';
import {normalize} from './normalize';
import {okunma} from './okunma';
import {tahminiOkumaSuresi} from './okuma-suresi';
import {getImage} from 'astro:assets';
export const yaziKategorileri=[{id:'haberler',ad:'Haberler'},{id:'maaslar',ad:'Maaşlar'},{id:'programlar',ad:'Programlar'},{id:'tarifeler',ad:'Tarifeler'},{id:'ekonomi',ad:'Ekonomi'},{id:'tayinler',ad:'Tayinler'},{id:'gys-uds',ad:'GYS / ÜDS'},{id:'faydali',ad:'Faydalı'}];
export interface YaziListeKaydi {baslik:string;aciklama:string;yol:string;kategoriler:string[];etiketler:string[];odakAnahtar?:string;hedefAnahtarlar?:string[];tur:'Haber'|'Maaş'|'Araç';gorsel?:string;tarih?:string;okumaSuresi?:number;tabanOkunma:number;}
export function kategoriYolu(k:string){const n=normalize(k);if(/^(haber|haberler|guncellemeler)$/.test(n))return '/yazilar/';if(/^(duyuru|duyurular)$/.test(n))return '/kurum-haberleri/';if(/personel/.test(n))return '/kurum-haberleri/personel/';if(/ilan|kararname|tayin|atama|nakil/.test(n))return '/yazilar/kategori/tayinler/';const id=/sinav|gys|uds|yukselme|zabit|egitim/.test(n)?'gys-uds':/maas|bordro|emekli|toplu sozlesme/.test(n)?'maaslar':/enflasyon|ekonomi|tufe|faiz/.test(n)?'ekonomi':/tarife|harc|ucret|tebligat/.test(n)?'tarifeler':/program|arac|uygulama|uyap|klavye|rehber|dilekce/.test(n)?'programlar':'faydali';return `/yazilar/kategori/${id}/`;}
let promise:Promise<YaziListeKaydi[]>|undefined;
export function yaziListesi(){return promise??=(async()=>{
 const yazilar=await getCollection('yazilar',y=>!y.data.taslak);
 const kategori=(s:string)=>{const n=normalize(s);return [['maaslar',/maas|bordro|emekli|toplu sozlesme/],['programlar',/program|arac|uygulama|uyap|klavye|rehber|dilekce/],['tarifeler',/tarife|harc|ucret|tebligat/],['ekonomi',/enflasyon|ekonomi|tufe|faiz/],['kararname',/kararname/],['tayinler',/tayin|atama|nakil|personel|ilan|kararname/],['gys-uds',/gys|uds|gorevde yukselme|zabit|egitim/]].filter(([,r])=>(r as RegExp).test(n)).map(([id])=>id as string);};
 const aylar=['ocak','subat','mart','nisan','mayis','haziran','temmuz','agustos','eylul','ekim','kasim','aralik'];
 const donem=(id:string)=>{const m=id.match(/^(\d{4})-([a-z]+)-ayi-enflasyon-verileri$/);return m?Number(m[1])*12+aylar.indexOf(m[2])+1:0;};
 const news:YaziListeKaydi[]=await Promise.all(yazilar.sort((a,b)=>+b.data.date-+a.data.date||donem(b.id)-donem(a.id)||yeniOnce(a,b)).map(async y=>{const cats=kategori(y.data.title+' '+y.data.kategori.join(' '));if(y.data.kategori.includes('Haberler')) cats.push('haberler');const yol=`/${y.id}/`;return {baslik:y.data.title,aciklama:y.data.description,yol,kategoriler:cats.length?cats:['faydali'],etiketler:y.data.etiketler??[],odakAnahtar:y.data.odakAnahtar,hedefAnahtarlar:y.data.hedefAnahtarlar??[],tur:'Haber' as const,tarih:y.data.date.toISOString(),okumaSuresi:tahminiOkumaSuresi(y.body??''),tabanOkunma:okunma(yol),...(y.data.gorsel?{gorsel:import.meta.env.DEV?y.data.gorsel.src:(await getImage({src:y.data.gorsel,width:600,format:'webp'})).src}:{})};}));
 const salary:YaziListeKaydi[]=[...statuYazilari.map(m=>{const yol=`/${m.slug}/`;return {baslik:m.baslik,aciklama:m.tur==='sozlesmeli'?'Sözleşmeli ücret cetveli, koşullar ve hizmet yılı örnekleri.':'5434 kapsamında emekli aylığı ve ikramiye örnekleri.',yol,kategoriler:['maaslar'],etiketler:['memur maaşı'],tur:'Maaş' as const,tabanOkunma:okunma(yol)};}),...maasYazilari.filter(m=>m.yil===guncelYayin.yil).map(m=>{const yol=`/${m.slug}/`;return {baslik:m.baslik,aciklama:'Standart düşük/yüksek net maaş örnekleri, geçmiş dönem kıyasları ve yıllık grafik.',yol,kategoriler:['maaslar'],etiketler:['memur maaşı'],tur:'Maaş' as const,tabanOkunma:okunma(yol)};})];
 const tools:YaziListeKaydi[]=araclar.filter(a=>a.tasindi&&a.path).map(a=>({baslik:a.title,aciklama:a.description,yol:a.path!,kategoriler:['programlar'],etiketler:['uygulama rehberi'],hedefAnahtarlar:a.hedefAnahtarlar,tur:'Araç',tabanOkunma:okunma(a.path!)}));
 const paths=new Set<string>();return [...news,...salary,...tools].filter(r=>{if(paths.has(r.yol))return false;paths.add(r.yol);return true;});
})();}
