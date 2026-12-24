import test from 'node:test';
import assert from 'node:assert/strict';
import { kaynakKontrol, tekrarDene, yanitDogrula } from '../scripts/haber-tarama.mjs';
import { personelHaberleriniTara } from '../scripts/personel-haberleri.mjs';

const kaynaklar = Array.from({length:297}, (_, i) => ({
  url:'https://k'+i+'.adalet.gov.tr/Arsiv/tumu', kaynak:'Personel', basarili:true
}));

test('K-1116: 297 kaynakta 283 hatasız gerekli, eksik ve yinelenen satırlar başarı sağlamaz', () => {
  const uygundur = n => kaynakKontrol(kaynaklar.slice(0,n),kaynaklar).uygun;
  assert.equal(uygundur(283),true);
  assert.equal(uygundur(282),false);
  assert.equal(uygundur(105),false);
  assert.equal(kaynakKontrol([],[]).uygun,false);
  assert.equal(kaynakKontrol([...kaynaklar.slice(0,282),kaynaklar[0]],kaynaklar).uygun,false);
  assert.equal(kaynakKontrol(kaynaklar.map((s,i)=>i<15?{...s,hata:'eski kayıt'}:s),kaynaklar).uygun,false);
  assert.equal(kaynakKontrol(kaynaklar.slice(0,19),kaynaklar.slice(0,20)).uygun,true);
});

test('Alternatif arşiv aynı kuruma ait, Bakanlığın ayrı akışları korunur', () => {
  const iki = ['a','b'].map(t => ({url:'https://adalet.gov.tr/arsiv?type='+t,basarili:true}));
  const yeni = kaynaklar.map(k=>({...k,url:k.url.replace('/tumu','/duyuru')}));
  assert.deepEqual(kaynakKontrol([...yeni,...iki],[...kaynaklar,...iki]),{toplam:299,adet:299,uygun:true});
});

test('Geçici hatada iki artan bekleme, kalıcı HTTP hatasında tekrar yok', async () => {
  let n=0;
  const beklemeler=[];
  assert.equal(await tekrarDene(async()=>{
    if(++n<3) await yanitDogrula(new Response('',{status:503}));
    return 42;
  }, ms=>beklemeler.push(ms)),42);
  assert.equal(n,3);
  assert.ok(beklemeler[0]>=1000 && beklemeler[1]>=2000 && beklemeler[1]>beklemeler[0]);
  await assert.rejects(tekrarDene(()=>yanitDogrula(new Response('',{status:404})),()=>assert.fail()),/404/);
  const waits=[];
  await assert.rejects(tekrarDene(()=>yanitDogrula(new Response('',{status:429,headers:{'Retry-After':'5'}})),ms=>waits.push(ms)),/429/);
  assert.equal(waits.length,2);
  assert.ok(waits.every(ms=>ms>=5000));
});

test('Farklı adliye adreslerinde 18 işçi istendiğinde de en çok üç istek', async () => {
  let anlik=0,zirve=0;
  const katalog={kurumlar:kaynaklar.slice(0,18).map((s,i)=>({ad:'Kurum '+i,url:new URL(s.url).origin,tur:'acm'}))};
  const fetcher=async()=>{
    zirve=Math.max(zirve,++anlik);
    await new Promise(r=>setTimeout(r,5));
    anlik--;
    return new Response('<div class=arsivlist><a href=/sinav><span>07.11.2026</span><div class=baslik>Sınav sonuçları</div></a></div><input type=hidden id=sonid value=-1><input id=sayfakonum value=tumu><input id=listeseciliyil value=0>');
  };
  const r=await personelHaberleriniTara({katalog,fetcher,eszamanli:18,log:()=>{}});
  assert.equal(zirve,3);
  assert.equal(r.durumlar.filter(k=>k.kaynak==='Personel'&&k.basarili).length,18);
});

test('191 bağlantı hatasında yazma yok, sağlıklı taramada özet ve tam dosya aynı sürüm', async () => {
  const { akisiKaydet } = await import('../scripts/haberler.mjs');
  const dosyalar = new Map();
  const yaz = async (url, deger) => dosyalar.set(url.pathname.split('/').pop(), JSON.parse(deger));
  const veri = {onceki:kaynaklar,liste:kaynaklar.slice(0,8),yeniKatalog:{kurumlar:[]}};
  const eksik = kaynaklar.map((s,i)=>i<191?{...s,basarili:false,hata:'UND_ERR_CONNECT_TIMEOUT'}:s);
  await assert.rejects(akisiKaydet({...veri,durumlar:eksik},yaz),/%70/);
  await assert.rejects(akisiKaydet({...veri,oncekiAdet:20,durumlar:kaynaklar},yaz),/eksik/);
  await assert.rejects(akisiKaydet({...veri,durumlar:kaynaklar,liste:[]},yaz),/eksik/);
  assert.equal(dosyalar.size,0);
  await akisiKaydet({...veri,durumlar:kaynaklar},yaz);
  assert.equal(dosyalar.size,4);
  const ozet=dosyalar.get('duyuru-ozeti.json');
  assert.equal(ozet.haberler.length,5);
  assert.equal(ozet.kontrolTarihi,dosyalar.get('haber-akisi.json').kontrolTarihi);
  // Birkaç kaynak yanıt vermese de öbürlerindeki yeni duyuru yazılır; özet kesintiyi gizlemez.
  dosyalar.clear();
  await akisiKaydet({...veri,durumlar:kaynaklar.map((s,i)=>i<20?{...s,basarili:false,hata:'zaman aşımı'}:s)},yaz);
  assert.equal(dosyalar.size,4);assert.equal(dosyalar.get('duyuru-ozeti.json').uygun,false);
});
