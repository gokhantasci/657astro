// Geçmiş sayfasındaki mentör: çalışma sıklığı, hız gidişi ve değişen zayıf harflere göre sıradaki adım.
import { enYavasIkililer, telemetriOku, tusUstalikListesi } from '../lib/onparmak-telemetri';
import { PARMAK_ADLARI } from '../lib/klavye-analiz';
import { hataliKelimeDepoOku } from '../lib/klavye-hatali-kelimeler';
import { hedefOku } from '../lib/onparmak-gunluk-plan';

type Kayit = { grupId?: string; metinIdx?: number; imla?: string; dogruluk?: number; net?: number; tarih: string; gecenSn?: number; sure?: number; dogru?: number; tur?: string; klavye?: string };
type Duzen = 'f' | 'q' | 'e';
type Iz = { gun: string; zayif: string[]; onceki?: string[] };
const IZ = '657:onparmak:mentor';
const GUN = 86_400_000;
const kok = document.querySelector<HTMLElement>('[data-g-mentor]');

const ort = (d: number[]) => d.reduce((a, b) => a + b, 0) / d.length;
const harfler = (l: string[]) => l.map((h) => `“${h.toLocaleUpperCase('tr-TR')}”`).join(', ');

function oku<T>(anahtar: string, yedek: T): T {
  try { return (JSON.parse(localStorage.getItem(anahtar) ?? 'null') as T) ?? yedek; } catch { return yedek; }
}

/** Zayıf harflerin bir önceki çalışma günündeki hâli saklanır; düzelen ve yeni aksayan buradan çıkar. */
function zayifIzi(duzen: Duzen): { zayif: string[]; duzelen: string[]; yeni: string[] } {
  const zayif = tusUstalikListesi(telemetriOku(localStorage, duzen), duzen)
    .filter((t) => t.tus.trim() && t.dogru + t.hata >= 20 && (t.guven < 70 || t.dogruluk < 92))
    .sort((a, b) => a.guven - b.guven)
    .slice(0, 4)
    .map((t) => t.tus);
  const depo = oku<Partial<Record<Duzen, Iz>>>(IZ, {});
  const eski = depo[duzen];
  const gun = new Date().toISOString().slice(0, 10);
  const onceki = eski ? (eski.gun === gun ? eski.onceki : eski.zayif) : undefined;
  depo[duzen] = { gun, zayif, onceki };
  try { localStorage.setItem(IZ, JSON.stringify(depo)); } catch { /* depolama kapalı */ }
  return {
    zayif,
    duzelen: onceki?.filter((h) => !zayif.includes(h)) ?? [],
    yeni: onceki ? zayif.filter((h) => !onceki.includes(h)) : [],
  };
}

function ciz() {
  if (!kok) return;
  const tum = oku<Kayit[]>('657:onparmak:gecmis', []).filter((r) => r && Date.parse(r.tarih));
  const secili = document.querySelector<HTMLElement>('[data-g-kb][aria-pressed="true"]')?.dataset.gKb;
  const duzen: Duzen = secili === 'q' || secili === 'e' || secili === 'f' ? secili : (tum.find((r) => r.klavye)?.klavye as Duzen) || 'f';
  const liste = tum.filter((r) => !secili || secili === 'all' || r.klavye === duzen);
  // Öncelik: 0 acil engel, 1 en büyük darboğaz, 2 motivasyon ve düzen. En çok üç madde gösterilir.
  const notlar: { yazi: string; baglanti?: [string, string]; onem?: number }[] = [];
  const ders: [string, string] = [`/dersler/${duzen}-klavye/`, `${duzen.toUpperCase()} klavye dersleri`];
  const sina: [string, string] = [`/sinav/?klavye=${duzen}`, 'Sınav metniyle çalış'];
  const zayifCalis: [string, string] = [`/sinav/?yontem=zayif-tus&klavye=${duzen}&sure=60`, 'Zayıf tuş çalışması (1 dk)'];

  if (!tum.length) {
    notlar.push({ yazi: 'Henüz çalışman yok. İlk dersle başla; birkaç denemeden sonra sana özel öneri vereceğim.', baglanti: ders });
  } else {
    const simdi = Date.now();
    const aralik = (bas: number, son: number) => tum.filter((r) => { const y = simdi - Date.parse(r.tarih); return y >= bas * GUN && y < son * GUN; }).length;
    const bu = aralik(0, 7), gecen = aralik(7, 14);
    if (!bu) notlar.push({ yazi: 'Bu hafta hiç çalışmadın. Kas hafızası ara verince geriler; bugün yalnız 5 dakika yeter.', baglanti: zayifCalis });
    else if (bu < gecen * 0.6) notlar.push({ yazi: `Çalışman azaldı: bu hafta ${bu}, geçen hafta ${gecen}. Uzun tek oturum yerine her gün kısa bir tur dene.`, baglanti: ['/kendinle-yaris/', 'Kendinle yarış (1 dk)'] });
    else if (bu >= 8 && new Set(tum.filter((r) => simdi - Date.parse(r.tarih) < 7 * GUN).map((r) => new Date(r.tarih).toDateString())).size <= 2)
      notlar.push({ onem: 2, yazi: `Bu haftaki ${bu} çalışman en çok iki güne yığıldı. Her gün kısa bir tur daha kalıcı olur.` });
    else if (bu > gecen) notlar.push({ onem: 2, yazi: `Düzenin güzel: bu hafta ${bu} çalışma, geçen hafta ${gecen}. Aynı ritmi koru.` });

    const yarim = tum.filter((r) => r.tur === 'deneme' && simdi - Date.parse(r.tarih) < 7 * GUN).length;
    if (yarim >= 5 && yarim * 2 > bu) notlar.push({ onem: 2, yazi: `Bu hafta ${yarim} denemeyi yarıda bıraktın. Süreyi kısaltıp her denemeyi sonuna kadar yaz; ilerlemeni ancak biten çalışmalar gösterir.`, baglanti: ['/kendinle-yaris/', 'Kendinle yarış (30 sn)'] });

    const hizlar = liste
      .filter((r) => (r.sure ?? 0) >= 30 && (r.dogru ?? 0) > 0 && r.tur !== 'ders' && r.tur !== 'oyun' && r.tur !== 'deneme')
      .sort((a, b) => Date.parse(b.tarih) - Date.parse(a.tarih))
      .map((r) => (r.dogru! * 60) / (r.gecenSn || r.sure!));
    if (hizlar.length >= 6) {
      const son = ort(hizlar.slice(0, 5)), once = ort(hizlar.slice(5, 10));
      if (son < once * 0.93) notlar.push({ yazi: `Son denemelerinde dakikadaki doğru kelime ${Math.round(once)}’den ${Math.round(son)}’e indi. Bir iki gün hızı bırakıp hatasız yazmaya odaklan.`, baglanti: ders });
      else if (son > once * 1.05) notlar.push({ yazi: `İyi gidiyorsun: dakikadaki doğru kelime ${Math.round(once)}’den ${Math.round(son)}’e çıktı. Şimdi gerçek sınav metniyle dene.`, baglanti: sina });
      else notlar.push({ yazi: `Hızın dakikada ${Math.round(son)} kelimede duruyor. Kendi en iyini hedef al.`, baglanti: ['/kendinle-yaris/', 'Kendinle yarış'] });
    }

    const { zayif, duzelen, yeni } = zayifIzi(duzen);
    if (duzelen.length) notlar.push({ onem: 2, yazi: `Bravo: ${harfler(duzelen)} artık zayıf harflerin arasında değil.` });
    if (yeni.length) notlar.push({ yazi: `Bu kez ${harfler(yeni)} aksamaya başladı. Sıradaki çalışman bu harfler olsun.`, baglanti: zayifCalis });
    else if (zayif.length) notlar.push({ yazi: `En çok zorlandığın harfler: ${harfler(zayif)}.`, baglanti: zayifCalis });
    if (!notlar.length) notlar.push({ yazi: 'Birkaç deneme daha yap; hız ve harf gidişini karşılaştırabileyim.', baglanti: sina });

    const sirali = [...tum].sort((a, b) => Date.parse(b.tarih) - Date.parse(a.tarih));
    const dogruluklar = sirali.map((r) => r.dogruluk).filter((d): d is number => Number.isFinite(d)).slice(0, 3);
    if (dogruluklar.length === 3 && ort(dogruluklar) < 93)
      notlar.push({ onem: 0, yazi: `Son üç denemede doğruluğun %${Math.round(ort(dogruluklar))}. Hızdan önce %95’in üstüne çek.`, baglanti: [`/sinav/?yontem=hatasiz&klavye=${duzen}`, 'Hatasız ritim çalışması'] });
    // Mola: son saatte çok deneme ve doğruluk düşüyorsa.
    const sonSaat = sirali.filter((r) => simdi - Date.parse(r.tarih) < GUN / 24 && Number.isFinite(r.dogruluk)).map((r) => r.dogruluk!);
    if (sonSaat.length >= 6 && ort(sonSaat.slice(0, 3)) < ort(sonSaat.slice(-3)) - 3)
      notlar.push({ onem: 0, yazi: `Son bir saatte ${sonSaat.length} deneme yaptın ve doğruluğun düşüyor. Beş dakika ara ver.` });
    if (hizlar.length >= 6) {
      const olculu = sirali.filter((r) => Number.isFinite(r.dogruluk)).map((r) => r.dogruluk!);
      if (olculu.length >= 10 && ort(hizlar.slice(0, 5)) > ort(hizlar.slice(5, 10)) * 1.05 && ort(olculu.slice(0, 5)) < ort(olculu.slice(5, 10)) - 2)
        notlar.push({ onem: 0, yazi: 'Hızın artıyor ama hataların da artıyor. Bugün yavaşla, hatasız yaz.', baglanti: [`/sinav/?yontem=hatasiz&klavye=${duzen}`, 'Hatasız ritim çalışması'] });
      if (hizlar[0] > Math.max(...hizlar.slice(1))) notlar.push({ onem: 2, yazi: `Yeni rekor: dakikada ${Math.round(hizlar[0])} doğru kelime. Bunu yeni bir metinde de koru.`, baglanti: sina });
    }
    // Ezber: 3 dakikalık denemelerde bilinen metin ile ilk kez yazılan metnin farkı.
    const gorulen = new Set<string>(), yeniMetin: number[] = [], bilinenMetin: number[] = [];
    for (const r of [...sirali].reverse()) {
      if (r.sure !== 180 || !r.grupId || (r.gecenSn ?? 180) < 162) continue;
      const kimlik = `${r.grupId}:${r.metinIdx}`;
      (gorulen.has(kimlik) ? bilinenMetin : yeniMetin).push(r.net ?? 0);
      gorulen.add(kimlik);
    }
    if (yeniMetin.length >= 3 && bilinenMetin.length >= 3 && ort(bilinenMetin) > ort(yeniMetin) * 1.2)
      notlar.push({ onem: 1, yazi: `Bildiğin metinde ${Math.round(ort(bilinenMetin))}, yeni metinde ${Math.round(ort(yeniMetin))} net yazıyorsun. Yeni metinlere ağırlık ver.`, baglanti: sina });
    if (sirali.slice(0, 5).filter((r) => r.grupId?.startsWith('hsk-') && r.imla?.startsWith('imlasiz')).length >= 3)
      notlar.push({ onem: 0, yazi: 'HSK sınavı imlalı yapılır; son çalışmaların imlasız.', baglanti: [`/sinav/?grup=hsk-2027&mod=imlali&klavye=${duzen}`, 'İmlalı HSK metniyle çalış'] });
    const hedef = hedefOku(localStorage);
    if (hedef.tarih) {
      const kalan = Math.ceil((Date.parse(`${hedef.tarih}T00:00:00+03:00`) - simdi) / GUN);
      if (kalan > 0 && kalan <= 14) notlar.push({ onem: 1, yazi: `Sınavına ${kalan} gün kaldı. Bugün sınav koşullarında iki farklı metin çöz.`, baglanti: sina });
    }
    const birikmis = Object.keys(hataliKelimeDepoOku(localStorage).aktif).length;
    if (birikmis >= 5) notlar.push({ onem: 2, yazi: `Hatalı kelime hafızanda ${birikmis} kelime birikti.`, baglanti: ['/hatali-kelimeler/', 'Hatalı kelimelerim'] });
    const tel = telemetriOku(localStorage, duzen);
    // Parmak dengesi: ortalamadan belirgin yavaş parmak (yeterli örnek varsa).
    const parmaklar = new Map<number, number[]>();
    for (const t of tusUstalikListesi(tel, duzen)) if (t.tus.trim() && t.dogru >= 15) parmaklar.set(t.parmak, [...(parmaklar.get(t.parmak) ?? []), t.emaMs]);
    if (parmaklar.size >= 4) {
      const sureler = [...parmaklar].map(([p, d]) => [p, ort(d)] as const).sort((a, b) => b[1] - a[1]);
      const fark = sureler[0][1] / ort(sureler.map((x) => x[1])) - 1;
      if (fark >= 0.3) notlar.push({ onem: 1, yazi: `${PARMAK_ADLARI[sureler[0][0]]} parmağın diğerlerinden %${Math.round(fark * 100)} yavaş.`, baglanti: zayifCalis });
    }
    const ikili = enYavasIkililer(tel, 20).find((i) => i.adet >= 8 && i.emaMs >= 350);
    if (ikili) notlar.push({ onem: 1, yazi: `“${ikili.ikili}” geçişinde ortalama ${ikili.emaMs} ms duraksıyorsun.`, baglanti: [`/sinav/?yontem=zayif-ikili&klavye=${duzen}&sure=60`, 'Zayıf ikili çalışması (1 dk)'] });
    const sinavlar = sirali.filter((r) => r.tur === 'sinav' && r.sure === 180 && (r.gecenSn ?? r.sure) >= 162 && Date.parse(r.tarih) > simdi - 7 * GUN).map((r) => r.net ?? 0);
    if (sinavlar.length >= 2 && ort(sinavlar) >= 60 && ort(sinavlar) < 90)
      notlar.push({ onem: 2, yazi: `Son 7 günde 3 dakikalık sınav ortalaman ${Math.round(ort(sinavlar))} net; 90 net barajına ${Math.ceil(90 - ort(sinavlar))} net kaldı.`, baglanti: sina });
  }
  notlar.sort((a, b) => (a.onem ?? 1) - (b.onem ?? 1)).splice(3);

  kok.querySelector('[data-g-mentor-liste]')!.replaceChildren(...notlar.map((n) => {
    const li = document.createElement('li');
    li.append(n.yazi);
    if (n.baglanti) {
      const a = document.createElement('a');
      a.className = 'op-link-accent';
      a.href = n.baglanti[0];
      a.textContent = `${n.baglanti[1]} →`;
      li.append(' ', a);
    }
    return li;
  }));
}

ciz();
for (const b of document.querySelectorAll('[data-g-kb]')) b.addEventListener('click', () => queueMicrotask(ciz));
