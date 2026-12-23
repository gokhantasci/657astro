import { enflasyonFarki, type EnflasyonGirdi, type KatsayiSeti, type Sabitler } from '../lib/enflasyon';
import { yuzde, tl, katsayi, ondalik, sayiOku } from '../lib/bicim';
import {enflasyonAnlatimi} from '../lib/enflasyon-anlatimi';
import {aracSonucu,otomatikHesapla} from './arac-kullanim';

const kok = document.querySelector<HTMLElement>('[data-enflasyon]');
const veriEl = document.getElementById('enflasyon-veri');
if (kok && veriEl) {
  const veri: { donem: string;sonrakiAy:string;tamam:boolean; girdi: EnflasyonGirdi; katsayi: KatsayiSeti; sabitler: Sabitler } = JSON.parse(veriEl.textContent!);
  const girisler = [...kok.querySelectorAll<HTMLInputElement>('[data-e-ay]')];
  const hata = kok.querySelector<HTMLElement>('[data-e-hata]')!;
  const yaz = (anahtar: string, metin: string) => { const el = kok.querySelector(`[data-e="${anahtar}"]`); if (el) el.textContent = metin; };
  const KAYIT = `657:enflasyon-tahmin:${veri.donem}`;

  let kip: 'oran' | 'endeks' = 'oran';
  let endeksler: number[] = [];
  const oncekiEndeks = (i: number) => (i > 0 ? veri.girdi.aylar[i - 1].endeks ?? endeksler[i - 1] : 0) || veri.girdi.bazEndeks;

  // Endeks kipinde aylık oran girilen endeksten türetilir; hesap yuvarlanmamış endeksle yapılır.
  const aylariOku = (): { degisim: number; endeks?: number }[] => {
    if (kip === 'oran') return girisler.map((inp, i) => ({ degisim: inp.value.trim()===''?0:sayiOku(inp.value), endeks: veri.girdi.aylar[i].endeks }));
    let onceki = veri.girdi.bazEndeks;
    return girisler.map((inp, i) => {
      const resmi = veri.girdi.aylar[i], endeks = resmi.endeks ?? (inp.value.trim() === '' ? onceki : sayiOku(inp.value));
      // Yanlış yazılan (ör. virgülü unutulan) endeks hesaba girmez: aylık değişim −%20 ile +%50 arasında olmalı.
      const degisim = (endeks / onceki - 1) * 100, uygun = endeks > 0 && degisim >= -20 && degisim <= 50;
      if (uygun) onceki = endeks;
      return { degisim: resmi.endeks ? resmi.degisim : uygun ? degisim : NaN, endeks };
    });
  };

  const hesapla = () => {
    const aylar = aylariOku();
    const gecersiz = girisler.filter((_, i) => !Number.isFinite(aylar[i].degisim) || aylar[i].degisim <= -100);
    girisler.forEach(inp => inp.toggleAttribute('aria-invalid', gecersiz.includes(inp)));
    if (gecersiz.length) {
      hata.hidden = false;
      hata.textContent = kip === 'endeks' ? `Endeks bir önceki aya yakın olmalı (ör. ${ondalik(oncekiEndeks(girisler.indexOf(gecersiz[0])))}). Ondalık için virgül kullanın.` : 'Aylık TÜFE değişimi −%100’den büyük olmalı; düşüş için eksi, ondalık için virgül kullanabilirsiniz (ör. −1,25).';
      return;
    }
    hata.hidden = true;
    const r = enflasyonFarki({ ...veri.girdi, aylar }, veri.katsayi, veri.sabitler);
    endeksler = r.aylikEndeksler;
    kok.querySelector('[data-e-anlatim]')!.replaceChildren(...enflasyonAnlatimi({...veri.girdi,aylar},r,veri.sonrakiAy,veri.tamam).map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
    const farkVar = r.fark > 0;
    kok.querySelector('[data-e-baslik]')!.textContent = farkVar ? 'Beklenen enflasyon farkı' : 'Enflasyon farkı oluşmuyor';
    kok.querySelector('[data-e-deger]')!.textContent = farkVar ? yuzde(r.fark) : `${yuzde(r.gerekenEnflasyon)} daha`;
    kok.querySelector('[data-e-aciklama]')!.textContent = farkVar
      ? `Dönem sonunda maaşlara ${yuzde(r.fark)} enflasyon farkı eklenir.`
      : 'Enflasyon farkı için bu kadar daha aylık enflasyon gerekiyor.';
    yaz('kumulatif', yuzde(r.kumulatifZam));
    yaz('toplam', yuzde(r.aylikToplam));
    yaz('endeks', yuzde(r.endeksArtisi));
    yaz('sonEndeks', ondalik(r.sonEndeks));
    yaz('aylik', katsayi(r.yeni.aylik));
    yaz('taban', katsayi(r.yeni.taban));
    yaz('yan', katsayi(r.yeni.yanOdeme));
    yaz('bedelli', tl(r.yeni.bedelli));
    yaz('yeniBedelli', tl(r.yeni.yeniBedelli));
    yaz('muhtar', tl(r.yeni.muhtar));
    yaz('seyyanen', tl(r.yeni.seyyanen));
    kok.querySelector<HTMLElement>('[data-e-muhtar-not]')!.hidden = !r.yeni.muhtarAsgaride;
    kok.querySelectorAll<HTMLElement>('[data-e-endeks]').forEach(el => { el.textContent = ondalik(r.aylikEndeksler[Number(el.dataset.eEndeks)]); });
    kok.querySelectorAll<HTMLElement>('[data-e-oran]').forEach(el => { el.textContent = yuzde(aylar[Number(el.dataset.eOran)].degisim); });
    aracSonucu(kok,girisler.map(i=>i.value));
  };

  const kipSec = (yeni: 'oran' | 'endeks') => {
    if (yeni === kip) return;
    const aylar = aylariOku();
    kip = yeni;
    girisler.forEach((inp, i) => {
      inp.value = kip === 'endeks' ? ondalik(endeksler[i]) : ondalik(Number.isFinite(aylar[i].degisim) ? aylar[i].degisim : 0);
      inp.placeholder = kip === 'endeks' ? ondalik(oncekiEndeks(i)) : '0,00';
    });
    const e = kip === 'endeks';
    kok.querySelectorAll<HTMLButtonElement>('[data-e-kip]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.eKip === kip)));
    kok.querySelectorAll<HTMLElement>('[data-e-birim],[data-e-oran-not]').forEach(el => { el.hidden = e; });
    kok.querySelectorAll<HTMLElement>('[data-e-endeks-not],[data-e-kip-not]').forEach(el => { el.hidden = !e; });
    girisler.forEach((inp, i) => inp.setAttribute('aria-describedby', e ? `ay-${i}-oran` : `ay-${i}-not`));
  };

  // Tahminler bu tarayıcıda hatırlanır; resmî aylar her zaman veri dosyasından gelir.
  const tahminler = () => girisler.filter(i => !i.readOnly);
  try {
    const kayit = JSON.parse(localStorage.getItem(KAYIT) ?? '{}');
    if (kayit.kip === 'endeks') { hesapla(); kipSec('endeks'); }
    tahminler().forEach(i => { if (typeof kayit[i.id] === 'string') i.value = kayit[i.id].trim()===''&&kip==='oran'?'0':kayit[i.id]; });
  } catch { /* kayıt okunamadı */ }
  const kaydet = () => {
    try { localStorage.setItem(KAYIT, JSON.stringify({ kip, ...Object.fromEntries(tahminler().map(i => [i.id, i.value])) })); } catch { /* gizli pencere */ }
  };

  girisler.forEach(i => i.addEventListener('input', () => { hesapla(); kaydet(); }));
  // Boş bırakılan tahmin %0 sayılır; alan da bunu açıkça göstersin.
  tahminler().forEach(i => i.addEventListener('change', () => { if (i.value.trim() === '') { i.value = kip === 'endeks' ? ondalik(oncekiEndeks(girisler.indexOf(i))) : '0'; hesapla(); kaydet(); } }));
  kok.querySelector('[data-e-sifirla]')!.addEventListener('click', () => {
    // Sıfır değişim: oran kipinde %0, endeks kipinde bir önceki ayın endeksi
    const son = veri.girdi.aylar.reduce((s, a) => a.endeks ?? s, veri.girdi.bazEndeks);
    tahminler().forEach(i => { i.value = kip === 'endeks' ? ondalik(son) : '0'; });
    kaydet();
    hesapla();
    tahminler()[0]?.focus();
  });
  kok.querySelectorAll<HTMLButtonElement>('[data-e-kip]').forEach(b => b.addEventListener('click', () => { kipSec(b.dataset.eKip as 'oran' | 'endeks'); hesapla(); kaydet(); }));
  otomatikHesapla(kok,hesapla);
}
