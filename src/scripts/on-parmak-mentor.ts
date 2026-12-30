// Geçmiş sayfasındaki mentör: çalışma sıklığı, hız gidişi ve değişen zayıf harflere göre sıradaki adım.
import { telemetriOku, tusUstalikListesi } from '../lib/onparmak-telemetri';

type Kayit = { tarih: string; sure?: number; dogru?: number; tur?: string; klavye?: string };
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
  const notlar: { yazi: string; baglanti?: [string, string] }[] = [];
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
    else if (bu > gecen) notlar.push({ yazi: `Düzenin güzel: bu hafta ${bu} çalışma, geçen hafta ${gecen}. Aynı ritmi koru.` });

    const hizlar = liste
      .filter((r) => (r.sure ?? 0) >= 30 && (r.dogru ?? 0) > 0 && r.tur !== 'ders' && r.tur !== 'oyun')
      .sort((a, b) => Date.parse(b.tarih) - Date.parse(a.tarih))
      .map((r) => (r.dogru! * 60) / r.sure!);
    if (hizlar.length >= 6) {
      const son = ort(hizlar.slice(0, 5)), once = ort(hizlar.slice(5, 10));
      if (son < once * 0.93) notlar.push({ yazi: `Son denemelerinde dakikadaki doğru kelime ${Math.round(once)}’den ${Math.round(son)}’e indi. Bir iki gün hızı bırakıp hatasız yazmaya odaklan.`, baglanti: ders });
      else if (son > once * 1.05) notlar.push({ yazi: `İyi gidiyorsun: dakikadaki doğru kelime ${Math.round(once)}’den ${Math.round(son)}’e çıktı. Şimdi gerçek sınav metniyle dene.`, baglanti: sina });
      else notlar.push({ yazi: `Hızın dakikada ${Math.round(son)} kelimede duruyor. Kendi en iyini hedef al.`, baglanti: ['/kendinle-yaris/', 'Kendinle yarış'] });
    }

    const { zayif, duzelen, yeni } = zayifIzi(duzen);
    if (duzelen.length) notlar.push({ yazi: `Bravo: ${harfler(duzelen)} artık zayıf harflerin arasında değil.` });
    if (yeni.length) notlar.push({ yazi: `Bu kez ${harfler(yeni)} aksamaya başladı. Sıradaki çalışman bu harfler olsun.`, baglanti: zayifCalis });
    else if (zayif.length) notlar.push({ yazi: `En çok zorlandığın harfler: ${harfler(zayif)}.`, baglanti: zayifCalis });
    if (!notlar.length) notlar.push({ yazi: 'Birkaç deneme daha yap; hız ve harf gidişini karşılaştırabileyim.', baglanti: sina });
  }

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
