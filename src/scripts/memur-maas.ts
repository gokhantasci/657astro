import { farkDonemi, odemeDonemi } from '../lib/maas-donemi';
import { vergiSenaryosu } from '../lib/maas-tahmini';
import { memurMaas, type MaasGirdi, type MaasKatsayilari, type MaasParametreleri, type DereceSatiri } from '../lib/memur-maas';
import { donemAylari } from '../lib/maas-donemi';
import { tl, katsayi, sayiOku, ondalik } from '../lib/bicim';
import { maasTahmininiGuncelle, maasTahmininiTemizle } from './maas-tahmini';
import { tahminKatsayilari, tahminVergiGirdisi, oranIleTahminKatsayilari, oranIleFarkKatsayilari, maasTahmini } from '../lib/maas-tahmini';
import { maasOzeti } from '../lib/maas-ozeti';
import { bordroOlustur, type Bordro } from '../lib/maas-bordro';
import {aracSonucu,otomatikHesapla} from './arac-kullanim';

const form = document.querySelector<HTMLFormElement>('#maas-form');
if (form) {
 // Paylaşım adresi ipuçları (scripts/paylasim-adresi.ts): /memur-maas-hesaplama/yazi-isleri-muduru/3-1/16-yil/evli-es-calismiyor/1-cocuklu/sendika-uyesi/
 const ipucu: Record<string, Record<string, string>> = {
  unvan: { paylasAnahtarsiz: '', paylasHerZaman: '' }, derece: { paylasAnahtarsiz: '', paylasHerZaman: '' }, hizmetYili: { paylasKalip: '{}-yil', paylasHerZaman: '' },
  esCalismiyor: { paylasHerZaman: '', paylasDegerler: JSON.stringify({ 1: ['evli-es-calismiyor', 'evli', 'es-yardimi'], 0: ['es-yardimi-yok', 'bekar'] }) },
  kucuk: { paylasKalip: '{}-kucuk-cocuklu' }, buyuk: { paylasKalip: '{}-cocuklu' }, engelliKucuk: { paylasKalip: '{}-engelli-kucuk-cocuklu' }, engelliBuyuk: { paylasKalip: '{}-engelli-cocuklu' },
  sendika: { paylasHerZaman: '', paylasDegerler: JSON.stringify({ 1: ['sendika-uyesi', 'sendikali'], 0: ['sendikasiz', 'sendika-yok'] }) },
  sablon: { paylasDisi: '' },
  teknikBesYil: { paylasDegerler: JSON.stringify({ 1: ['teknik-5-yil-ve-ustu'], 0: ['teknik-5-yildan-az'] }) },
 };
 for (const [ad, veri] of Object.entries(ipucu)) { const el = form.elements.namedItem(ad) as HTMLElement | null; if (el) Object.assign(el.dataset, veri); }
 const data = JSON.parse(document.querySelector('#maas-veri')!.textContent!) as {
  girdi: MaasGirdi; parametreler: MaasParametreleri; dereceler: DereceSatiri[];
  donemler: { baslangic: string; bitis: string; label?: string; tahmini?: boolean; varsayilanZam?: number; maas: MaasKatsayilari; fark14: MaasKatsayilari | null }[];
  secenekler: { unvanlar: { kod: number; ad: string; uyari?: string }[]; sablonlar: { id: string; unvan: number; girdi?: MaasGirdi }[] };
 };
 const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
 const value = (name: string) => field(name).value;
 const num = (name: string) => Number(value(name));
 const bool = (name: string) => value(name) === '1';
 const out = (s: string) => document.querySelector<HTMLElement>(`[data-m-${s}]`)!;
 const hata = out('hata');
 const senaryoInput = document.querySelector<HTMLInputElement>('[data-m-senaryo-zam]');

 const toggleTahmin = (aktif: boolean) => {
  const uyari = document.querySelector<HTMLElement>('[data-m-tahmin-uyari]');
  const rozet = document.querySelector<HTMLElement>('[data-m-tahmin-rozet]');
  const dokumTahmini = document.querySelector<HTMLElement>('[data-m-dokum-tahmini]');
  if (uyari) uyari.hidden = !aktif;
  if (rozet) rozet.hidden = !aktif;
  if (dokumTahmini) dokumTahmini.hidden = !aktif;
 };

 function renderBordro(b: Bordro) {
  const satirlar = (liste: { ad: string; oran: string; tutar: number }[], tur: string) => liste.map(s => {
   const tr = document.createElement('tr'); tr.className = `maas-${tur}`;
   for (const [i, v] of [s.ad, s.oran || '—', tl(s.tutar)].entries()) {
    const cell = document.createElement(i === 0 ? 'th' : 'td');
    if (i === 0) cell.setAttribute('scope', 'row'); else cell.className = 'num';
    cell.textContent = v; tr.append(cell);
   }
   return tr;
  });
  const ikili = (liste: { ad: string; deger: string }[]) => liste.map(x => {
   const tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
   th.setAttribute('scope', 'row'); th.textContent = x.ad; td.className = 'num'; td.textContent = x.deger; tr.append(th, td); return tr;
  });
  out('gelir-kalemleri').replaceChildren(...satirlar(b.gelirler, 'gelir'));
  out('kesinti-kalemleri').replaceChildren(...satirlar(b.kesintiler, 'kesinti'));
  out('b-gelir').textContent = tl(b.gelirToplami); out('b-kesinti').textContent = tl(b.kesintiToplami); out('b-net').textContent = tl(b.net);
  out('b-personel').replaceChildren(...ikili(b.personel)); out('b-vergi').replaceChildren(...ikili(b.vergi));
 }

 function hesapla() {
  const u = data.secenekler.unvanlar[num('unvan')];
  out('ogretmen').hidden = u.kod !== 50;
  try {
   if (!form!.checkValidity()) throw new Error('Hizmet yılını 0–60 arasında tam sayı olarak girin.');
   const haciz = sayiOku(value('haciz'));
   const besOran = value('besOran').trim() === '' ? NaN : sayiOku(value('besOran'));
   if (!Number.isFinite(besOran) || besOran < 0 || besOran > 100) throw new Error('BES oranını 0–100 arasında girin.');
   if (!Number.isFinite(haciz) || haciz < 0) throw new Error('Haciz / nafaka için sıfır veya pozitif bir tutar girin.');
   const vergiAlanlari = Object.fromEntries(['oncekiMatrah', 'kullanilanGvIstisna', 'kullanilanDvIstisna'].map(s => [s, sayiOku(value(s))]));
   if (Object.values(vergiAlanlari).some(v => !Number.isFinite(v) || v < 0)) throw new Error('Vergi matrahı ve kullanılan istisnalar sıfır veya pozitif sayı olmalıdır.');
   const g: MaasGirdi = {
    kip: (value('kip') === 'maas+fark14' ? 'maas' : value('kip')) as MaasGirdi['kip'], unvan: u.kod, derece: value('derece'), hizmetYili: num('hizmetYili'), mezuniyet: num('mezuniyet') as 1 | 2, kanun: num('kanun') as 5510 | 5434,
    esCalismiyor: bool('esCalismiyor'), cocuk: { kucuk: num('kucuk'), buyuk: num('buyuk'), engelliKucuk: num('engelliKucuk'), engelliBuyuk: num('engelliBuyuk') },
    sendika: bool('sendika'), polsan: bool('polsan'), ilksan: bool('ilksan'), tasinirYetkili: bool('tasinirYetkili'), bes: bool('bes'),
    gorevYeri: value('gorevYeri') as MaasGirdi['gorevYeri'], yabanciDil: value('yabanciDil') as MaasGirdi['yabanciDil'], haciz,
    ogretmen: { kariyer: num('kariyer') as 1 | 2 | 3, belletici: bool('belletici'), altGorev: num('altGorev'), alan: num('alan') }
   };
   Object.assign(g, vergiAlanlari, { hacizHarcEkle: bool('hacizHarcEkle'), besOran, ay: num('ay'), engellilikDerecesi: num('engellilikDerecesi'), unvanKosulu: value('unvanKosulu'), dilKurumYararlaniyor: bool('dilKurumYararlaniyor') });
   if (value('gelirVergisiOrani') !== '') g.gelirVergisiOrani = num('gelirVergisiOrani');
   if (!out('teknik').hidden && value('teknikBesYil') !== '') g.teknikBesYil = value('teknikBesYil') === '1';

   const d = data.donemler.find(d => d.baslangic === value('donem'))!;
   toggleTahmin(!!d.tahmini);

   if (d.tahmini) {
    const baz = [...data.donemler].filter(x => !x.tahmini).sort((a, b) => b.baslangic.localeCompare(a.baslangic))[0];
    let zam = d.varsayilanZam ?? 8.56;
    if (senaryoInput && senaryoInput.value.trim() !== '') {
     const okunan = sayiOku(senaryoInput.value);
     if (Number.isFinite(okunan) && okunan >= -50 && okunan <= 200) zam = okunan;
    }
    const yil = Number(d.baslangic.slice(0,4));
    const vergi = ilkTahminVergisi ?? baz.maas.vergi;
    const brut = document.querySelector<HTMLInputElement>('#asgariSenaryo')?.value ?? '';
    d.maas = vergiSenaryosu({ ...oranIleTahminKatsayilari(baz.maas, zam), vergi }, yil, brut);
    d.fark14 = oranIleFarkKatsayilari(baz.maas, d.maas);
   }

   const k = d[g.kip];
   if (!k) throw new Error('Bu dönem için 14 günlük fark katsayıları girilmemiş.');
   const r = memurMaas(g, k, data.parametreler, data.dereceler);
   if (r.eksik) throw new Error(r.eksikNedeni);
   if (!Number.isFinite(r.net)) throw new Error('Bilgileri kontrol edin; maaş hesaplanamadı.');
   hata.hidden = true;
   // "Maaş + 14 günlük fark": ana sonuç aylık maaştır; fark ayrı satırda, fark katsayılarıyla hesaplanır.
   const farkSatir = out('fark-satir');
   if (value('kip') === 'maas+fark14' && d.fark14) {
    const f = memurMaas({ ...g, kip: 'fark14', oncekiMatrah:(g.oncekiMatrah??0)+r.vergiMatrahi }, d.fark14, data.parametreler, data.dereceler);
    if (!f.eksik && Number.isFinite(f.net)) { out('fark').textContent = tl(f.net); farkSatir.hidden = false; } else farkSatir.hidden = true;
   } else farkSatir.hidden = true;
   out('net').textContent = tl(r.net); out('gelir').textContent = tl(r.gelir); out('kesinti').textContent = tl(r.kesinti);
   out('katsayi').textContent = d.tahmini ? `${katsayi(k.aylik)} (Tahmini)` : katsayi(k.aylik);
   out('vergiMatrahi').textContent = tl(r.vergiMatrahi); out('gelirVergisi').textContent = tl(r.gelirVergisi); out('gvKullanilanIstisna').textContent = tl(r.gvKullanilanIstisna);
   out('etiket').textContent = d.tahmini ? (g.kip === 'maas' ? `Tahmini net aylık maaş (${d.baslangic.slice(5,7)==='01'?'Ocak':'Temmuz'} ${d.baslangic.slice(0,4)})` : 'Tahmini net 14 günlük fark') : (g.kip === 'maas' ? 'Net aylık maaş' : 'Net 14 günlük fark');
   const kosul = data.parametreler.unvanKurallari?.[u.kod]?.varyantlar?.[g.unvanKosulu ?? ''];
   const ozet = maasOzeti(g, kosul?.ad);
   if (value('kip') === 'maas+fark14' && g.ay === 1) {
    ozet.push(`Ocak ayı GV istisna katkısı: ${tl(r.gvKullanilanIstisna)} (14 günlük fark istisnasız)`);
   }
   out('aciklama').textContent = ozet.join(' · ');
   document.querySelector<HTMLElement>('main')?.setAttribute('data-paylas-baslik', `${u.ad} maaşı ${g.derece}, ${ozet.slice(2).join(', ')}`.replace(/, $/, ''));
   renderBordro(bordroOlustur(r, g, data.parametreler, { unvanAd: u.ad, yil: Number(d.baslangic.slice(0, 4)), ayAd: (field('ay') as HTMLSelectElement).selectedOptions[0]?.textContent ?? '' }));
   maasTahmininiGuncelle(t => {
    const baz = [...data.donemler].filter(x => !x.tahmini).sort((a, b) => b.baslangic.localeCompare(a.baslangic))[0];
    const yeniK = vergiSenaryosu(tahminKatsayilari(baz.maas, t), t.hedefYil, d.tahmini ? (document.querySelector<HTMLInputElement>('#asgariSenaryo')?.value ?? '') : '');
    const yeni = memurMaas({ ...tahminVergiGirdisi(g, t, Number(baz.baslangic.slice(0, 4))), kip: 'maas' }, yeniK, data.parametreler, data.dereceler);
    if (yeni.eksik) throw Error(yeni.eksikNedeni);
    const fark = memurMaas({ ...tahminVergiGirdisi(g, t, Number(baz.baslangic.slice(0, 4))), kip: 'fark14', oncekiMatrah: (t.hedefYil!==Number(baz.baslangic.slice(0,4)) ? 0 : g.oncekiMatrah??0) + yeni.vergiMatrahi }, { ...yeniK, aylik: yeniK.aylik - baz.maas.aylik, taban: yeniK.taban - baz.maas.taban, yanOdeme: yeniK.yanOdeme - baz.maas.yanOdeme }, data.parametreler, data.dereceler);
    return { net: yeni.net, ...(t.tam && !fark.eksik ? { fark14: fark.net } : {}), not: t.tam ? 'Altı ayın resmî verileri veya girdiğiniz tahminler kullanıldı. 14 günlük fark katsayı farkı üzerinden hesaplanmıştır; dönem başındaki kişisel bordro/vergi koşulları sonucu değiştirebilir.' : '' };
   });
   aracSonucu(form!);
  } catch (e) {
   out('fark-satir').hidden = true;
   maasTahmininiTemizle(); hata.textContent = (e as Error).message; hata.hidden = false;
   for (const s of ['net', 'gelir', 'kesinti', 'vergiMatrahi', 'gelirVergisi', 'gvKullanilanIstisna']) out(s).textContent = '—';
   out('aciklama').textContent = 'Hesaplama tamamlanamadı.'; out('gelir-kalemleri').replaceChildren(); out('kesinti-kalemleri').replaceChildren(); out('b-personel').replaceChildren(); out('b-vergi').replaceChildren();
  }
 }

 // Ocak ve temmuzda katsayı farkı doğar: Maaş + 14 günlük fark; diğer aylarda yalnız maaş.
 function kipiAyaGore() {
  const kip = field('kip') as HTMLSelectElement, d = data.donemler.find(d => d.baslangic === value('donem'));
  const ay = Number(value('ay')), istenen = (ay === 1 || ay === 7) && d?.fark14 ? 'maas+fark14' : 'maas';
  if (kip.value !== 'fark14' || ay === 1 || ay === 7) kip.value = istenen;
 }

 function aylariGuncelle() {
  const d = data.donemler.find(d => d.baslangic === value('donem'))!, ay = field('ay') as HTMLSelectElement, onceki = ay.value;
  ay.replaceChildren(...donemAylari(d).map(a => new Option(a.label, String(a.value))));
  if (ay.value === '1') {
   for (const key of ['oncekiMatrah','kullanilanGvIstisna','kullanilanDvIstisna']) field(key).value = '0';
  }
  if (d.tahmini) {
   ay.value = String(Number(d.baslangic.slice(5,7)));
  } else if (Array.from(ay.options).some(o => o.value === onceki)) {
   ay.value = onceki;
  }
  kipiAyaGore();
 }

 field('donem').addEventListener('input', () => {
  aylariGuncelle();
  hesapla();
 });

 function kosullariGuncelle() {
  const kural = data.parametreler.unvanKurallari?.[data.secenekler.unvanlar[num('unvan')].kod], select = field('unvanKosulu') as HTMLSelectElement;
  const varyantlar = Object.entries(kural?.varyantlar ?? {});
  select.replaceChildren(...(varyantlar.length ? [...(kural?.legacyDefault ? [new Option('Mevcut profil (görev yeri seçimiyle)', '')] : []), ...varyantlar.map(([id, v]) => new Option(v.ad, id))] : [new Option('Standart profil', '')]));
  out('kosul').hidden = !varyantlar.length;
  const uyari = data.secenekler.unvanlar[num('unvan')].uyari;
  out('unvan-uyari').hidden = !uyari; out('unvan-uyari-metin').textContent = uyari ?? '';
  teknikGorunurlugu();
 }

 const seciliKural = () => {
  const ana = data.parametreler.unvanKurallari?.[data.secenekler.unvanlar[num('unvan')].kod];
  return ana?.legacyDefault && !value('unvanKosulu') ? undefined : ana?.varyantlar?.[value('unvanKosulu')] ?? ana;
 };
 // Teknik hizmetler sınıfında 5 yıl kuralı olan unvanlarda süre seçimi görünür (K-982).
 function teknikGorunurlugu() { out('teknik').hidden = !seciliKural()?.teknikBesYilArtis; }

 function girisiGuncelle() {
  const kural = seciliKural();
  if (kural) { field('mezuniyet').value = String(kural.mezuniyet); if (!kural.dereceler[value('derece').split('/')[0]]) field('derece').value = `${Math.max(...Object.keys(kural.dereceler).map(Number))}/1`; }
  teknikGorunurlugu();
 }

 field('sablon').addEventListener('change', () => {
  const s = data.secenekler.sablonlar.find(s => s.id === value('sablon')); if (!s?.girdi) return;
  form.reset(); aylariGuncelle(); field('sablon').value = s.id;
  field('unvan').value = String(data.secenekler.unvanlar.findIndex(u => u.kod === s.unvan));
  kosullariGuncelle();
  const preset = { ...s.girdi, ...s.girdi.cocuk, ...s.girdi.ogretmen, unvanKosulu: s.girdi.unvanKosulu ?? '', gelirVergisiOrani: '' };
  for (const [key, v] of Object.entries(preset)) { const el = form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement | null; if (el && key !== 'unvan' && typeof v !== 'object') el.value = typeof v === 'boolean' ? (v ? '1' : '0') : String(v); }
  out('profil').hidden = false; hesapla();
 });

 field('unvan').addEventListener('input', () => {
  kosullariGuncelle(); girisiGuncelle();
 });
 field('unvanKosulu').addEventListener('input', girisiGuncelle);
 form.addEventListener('input', e => {
  const target = e.target as HTMLElement;
  if (target.id === 'sablon' || target.hasAttribute('data-m-senaryo-zam')) return;
  field('sablon').value = ''; out('profil').hidden = true; hesapla();

 });
 form.addEventListener('submit', e => { e.preventDefault(); hesapla(); });

 const ilkTahminVergisi = data.donemler.find(x => x.tahmini)?.maas.vergi;
 const buAy = () => {
  const params = new URLSearchParams(location.search);
  if (['donem','ay','kip'].some(x => params.has(x))) return;
  const hedef = farkDonemi();
  const secim = hedef && data.donemler.some(x => x.baslangic === hedef.baslangic && x.fark14) ? hedef : odemeDonemi();
  if (!data.donemler.some(x => x.baslangic === secim.baslangic && (hedef || !x.tahmini))) return;
  field('donem').value = secim.baslangic;
  aylariGuncelle();
  field('ay').value = String(secim.ay);
 };

 out('sifirla').addEventListener('click', () => { form.reset(); aylariGuncelle(); buAy(); kipiAyaGore(); kosullariGuncelle(); out('profil').hidden = true; hesapla(); });

 // Senaryo inputu ve sıfırlama butonu dinleyicileri
 senaryoInput?.addEventListener('input', () => { hesapla(); });
 document.querySelector('[data-m-senaryo-sifirla]')?.addEventListener('click', () => {
  const d = data.donemler.find(d => d.baslangic === value('donem'));
  if (d && senaryoInput) {
   senaryoInput.value = ondalik(d.varsayilanZam ?? 8.56);
   hesapla();
  }
 });

 // Enflasyon robotunda kaydedilmiş yerel senaryo varsa başlat
 try {
  const el = document.querySelector('#maas-tahmin-veri');
  if (el && senaryoInput) {
   const tv = JSON.parse(el.textContent!) as { donem: string };
   const kayit = JSON.parse(localStorage.getItem(`657:enflasyon-tahmin:${tv.donem}`) ?? '{}') ?? {};
   if (Object.keys(kayit).length > 0) {
    const t = maasTahmini(JSON.parse(el.textContent!), kayit);
    if (Number.isFinite(t.kumulatifZam)) senaryoInput.value = ondalik(t.kumulatifZam);
   }
  }
 } catch { /* varsayılan oran korunur */ }

 kosullariGuncelle();
 buAy();
 kipiAyaGore();
 field('ay').addEventListener('input', kipiAyaGore);

 // Asistan ve paylaşılan hesap bağlantıları yalnız tanımlı form alanlarını doldurur.
 const query = new URLSearchParams(location.search);
 const period = query.get('donem'); if (period && data.donemler.some(d => d.baslangic === period)) { field('donem').value = period; aylariGuncelle(); }
 const code = query.get('unvan'), index = data.secenekler.unvanlar.findIndex(u => String(u.kod) === code);
 if (index >= 0) { field('unvan').value = String(index); kosullariGuncelle(); }
 for (const name of ['unvanKosulu', 'derece', 'hizmetYili', 'mezuniyet', 'kanun', 'esCalismiyor', 'kucuk', 'buyuk', 'sendika', 'bes', 'ay']) {
  const v = query.get(name); if (v === null) continue; const el = field(name);
  if (el instanceof HTMLSelectElement) { if (Array.from(el.options).some(o => o.value === v && !o.disabled)) el.value = v; }
  else if (/^\d{1,3}$/.test(v)) el.value = v;
 }
 kipiAyaGore();
 const kipParam = query.get('kip');
 if (kipParam==='maas' || ((kipParam==='maas+fark14'||kipParam==='fark14') && data.donemler.find(x=>x.baslangic===value('donem'))?.fark14)) field('kip').value=kipParam;
 otomatikHesapla(form,hesapla);
}
