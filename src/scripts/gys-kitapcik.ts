// Kitapçık hazırla ekranı: seçilen konulardan (mülakat dahil) basılı deneme ya da soru ve cevap kitapçığı.
// Aynı seçimle ekranda çözme ve süreli deneme de başlar. Yalnız bu ekran açılınca yüklenir.
import { denemeKitapcigiHtml, soruCevapKitapcigiHtml } from '../lib/gys-belge-uretici';
import { konulardanSec, type DagilimKonusu } from '../lib/gys-konu-dagilimi';
import { resmiDenemeyeUygun, soruyuHazirla, type GysSoru, type SinavModu } from '../lib/gys-motor';
import { mulakatBolumle } from '../lib/gys-mulakat-konu';
import { soruDuzMetin } from '../lib/gys-soru-bicim';
import { bugunTarih, htmlYazdir, qrSvgUret } from './gys-belge-ortak';
import { kitapHtml, kitapOnizle, kitapSayfaAc } from './gys-kitap-sayfa';

export interface KitapcikOnSecimi {
  /** Seçili gelecek konu düğümleri; verilmezse bütün yazılı konular. */
  konular?: string[];
  /** Yalnız mülakat soruları seçili gelir. */
  mulakat?: boolean;
  tur?: 'deneme' | 'cevapli';
}
interface Konu {
  id: string;
  ad: string;
  /** Sınavdaki soru sayısı. */
  kota: number;
  adet: number;
}
interface Baglam {
  id: string;
  ad: string;
  unvanli: boolean;
  gruplar: { ad: string; konular: Konu[] }[];
  sinavSoruSayisi?: number;
  sinavSureDk?: number;
  mulakatAdet: number;
  testUrl: string;
}
interface Araclar {
  baglam: () => Baglam;
  konuSorulari: (ids: string[]) => Promise<Map<string, GysSoru[]>>;
  mulakatSorulari: () => Promise<GysSoru[]>;
  /** İlan kotalarına tam uyan plan; havuz yetmiyorsa tanımsız. `konuSorulari` yüklendikten sonra çağrılır. */
  resmiPlan: () => GysSoru[] | undefined;
  ekrandaCoz: (sorular: GysSoru[], ad: string, mod: SinavModu) => void | Promise<void>;
  sureliCoz: (sorular: GysSoru[], ad: string, sureDk: number, mod: SinavModu) => void | Promise<void>;
}
interface Secim {
  konular: { id: string; ad: string }[];
  /** Sorunun basıldığı konu. */
  konuBul: (s: GysSoru) => string;
  sorular: GysSoru[];
  sureDk: number;
  resmi: boolean;
}

const MULAKAT = 'mulakat';
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const tr = (n: number) => n.toLocaleString('tr-TR');

export function kitapcikKur(panel: HTMLElement, a: Araclar) {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => panel.querySelector<T>(sel)!;
  const form = $<HTMLFormElement>('[data-gys-kitapcik]');
  const elKonular = $('[data-gys-kitapcik-konular]');
  const elDurum = $('[data-gys-kitapcik-durum]');
  const elSonuc = $('[data-gys-kitapcik-sonuc]');
  const dugmeler = [...form.querySelectorAll<HTMLButtonElement>('[type="submit"], [data-gys-kitapcik-coz], [data-gys-kitapcik-sureli]')];
  let b = a.baglam();
  let cizilen = '';
  let son: { imza: string; secim: Secim } | undefined;
  let belge: { dosya: string; anahtar?: number } | undefined;
  const cerceve = $<HTMLIFrameElement>('[data-gys-kitapcik-onizleme]');

  const kutular = () => [...elKonular.querySelectorAll<HTMLInputElement>('input[name="konu"]')];
  const seciliIds = () => kutular().filter((x) => x.checked).map((x) => x.value);
  const alan = (ad: string) => String(new FormData(form).get(ad) ?? '');
  const tur = () => (alan('tur') === 'cevapli' ? 'cevapli' : 'deneme');
  const mod = () => (['ikili', 'uclu', 'dortlu'].includes(alan('mod')) ? alan('mod') : 'klasik') as SinavModu;
  const adet = () => Math.min(300, Math.max(0, Math.floor(Number(alan('ozelAdet')) || Number(alan('adet')) || 0)));
  const konuListesi = () => [...b.gruplar.flatMap((g) => g.konular), { id: MULAKAT, ad: 'Mülakat soruları', kota: 0, adet: b.mulakatAdet }];
  const imza = () => JSON.stringify([b.id, seciliIds(), adet(), alan('seviye')]);

  function grupHtml(ad: string, konular: Konu[], bolum?: string) {
    const kota = konular.reduce((n, k) => n + k.kota, 0);
    return `<div class="gys-kitapcik-grup"${bolum ? ` data-b="${bolum}"` : ''} data-gys-kitapcik-grup>
      <label><input type="checkbox" data-gys-kitapcik-grup-sec /> <span>${esc(ad)}</span> ${kota ? `<span class="num">sınavda ${kota} soru</span>` : ''}</label>
      <ul>${konular.map((k) => `<li><label><input type="checkbox" name="konu" value="${esc(k.id)}"${k.adet ? '' : ' disabled'} /> <span>${esc(k.ad)}</span> <small class="num">${k.kota ? `sınavda ${k.kota}, ` : ''}havuzda ${tr(k.adet)}</small></label></li>`).join('')}</ul>
    </div>`;
  }

  function ozetYaz() {
    const ids = new Set(seciliIds());
    elKonular.querySelectorAll<HTMLElement>('[data-gys-kitapcik-grup]').forEach((g) => {
      const ic = [...g.querySelectorAll<HTMLInputElement>('input[name="konu"]:not(:disabled)')];
      const secili = ic.filter((x) => x.checked).length;
      const bas = g.querySelector<HTMLInputElement>('[data-gys-kitapcik-grup-sec]')!;
      bas.checked = secili > 0 && secili === ic.length;
      bas.indeterminate = secili > 0 && secili < ic.length;
    });
    const cevapli = tur() === 'cevapli';
    form.querySelector<HTMLSelectElement>('[name="mod"]')!.disabled = cevapli;
    // Mülakat sorularında zorluk derecesi yoktur.
    form.querySelector<HTMLSelectElement>('[name="seviye"]')!.disabled = ids.size === 1 && ids.has(MULAKAT);
    const n = adet();
    const secilen = konuListesi().filter((k) => ids.has(k.id));
    dugmeler.forEach((d) => (d.disabled = !secilen.length || !n));
    $('[data-gys-kitapcik-ozet]').textContent = !secilen.length
      ? 'Kitapçığa girecek en az bir konu seçin.'
      : !n
        ? 'Soru sayısını seçin.'
        : `${secilen.length === 1 ? secilen[0].ad : `${secilen.length} konu`}, ${tr(n)} soru, ${cevapli ? 'cevapları sorunun altında' : 'cevap anahtarı ayrı sayfada'}. ${resmiMi(ids, n) ? 'Dağılım sınavdakiyle aynı.' : secilen.length > 1 ? 'Sorular konuların sınavdaki ağırlığına göre dağıtılır.' : ''}`;
  }
  const resmiMi = (ids: Set<string>, n: number) => {
    const yazili = b.gruplar.flatMap((g) => g.konular);
    return Boolean(b.sinavSoruSayisi) && n === b.sinavSoruSayisi && !alan('seviye') && !ids.has(MULAKAT) && yazili.every((k) => ids.has(k.id) || !k.adet);
  };

  function ciz(on?: KitapcikOnSecimi) {
    b = a.baglam();
    if (cizilen !== b.id) {
      cizilen = b.id;
      belge = son = undefined;
      elSonuc.hidden = true;
      elKonular.innerHTML = `${b.unvanli ? b.gruplar.map((g) => grupHtml(g.ad, g.konular)).join('') : '<p>Yazılı sınav konularından kitapçık hazırlamak için önce unvanınızı seçin.</p><button type="button" class="btn btn--quiet btn--kucuk" data-gys-sihirbaz-ac>Unvanınızı seçin</button>'}${grupHtml('Sözlü mülakat', [{ id: MULAKAT, ad: b.unvanli ? `${b.ad} mülakat soruları` : 'Bütün mülakat soruları', kota: 0, adet: b.mulakatAdet }], 'm')}`;
      const adetler = [...new Set([10, 20, 40, b.sinavSoruSayisi ?? 80])].sort((x, y) => x - y);
      $('[data-gys-kitapcik-adet]').innerHTML = adetler.map((n) => `<label><input type="radio" name="adet" value="${n}"${n === (on && (on.konular || on.mulakat) ? 20 : b.sinavSoruSayisi ?? 20) ? ' checked' : ''} /><span>${n}</span></label>`).join('');
      on ??= b.unvanli ? {} : { mulakat: true };
      $('[data-gys-kitapcik-kaynak]').innerHTML = b.unvanli
        ? `Mevzuat kitabı, süreler, cezalar ve hatırlatma kartlarının basılı hâli <a href="${esc(b.testUrl.replace('https://gys.657.com.tr', ''))}">${esc(b.ad)} sayfasında</a>.`
        : '';
    }
    if (on) {
      const istenen = on.mulakat ? new Set([MULAKAT]) : on.konular ? new Set(on.konular) : undefined;
      for (const k of kutular()) k.checked = !k.disabled && (istenen ? istenen.has(k.value) : k.value !== MULAKAT);
      if (on.tur) form.querySelector<HTMLInputElement>(`[name="tur"][value="${on.tur}"]`)!.checked = true;
    }
    elDurum.textContent = '';
    ozetYaz();
  }

  /** Form değişmediyse aynı sorular döner: basılan kitapçık ekranda da çözülebilsin. */
  async function sec(yeniden: boolean): Promise<Secim | undefined> {
    const im = imza();
    if (!yeniden && son?.imza === im) return son.secim;
    const ids = seciliIds();
    const n = adet();
    const seviye = alan('seviye');
    const yaziliIds = ids.filter((id) => id !== MULAKAT);
    const mulakatli = ids.includes(MULAKAT);
    elDurum.textContent = 'Sorular hazırlanıyor…';
    const [havuz, mulakat] = await Promise.all([a.konuSorulari(yaziliIds), mulakatli ? a.mulakatSorulari() : []]);
    const ad = new Map(konuListesi().map((k) => [k.id, k]));
    const konular: DagilimKonusu[] = yaziliIds.map((id) => ({
      id,
      ad: ad.get(id)?.ad ?? id,
      kota: ad.get(id)?.kota ?? 1,
      sorular: (havuz.get(id) ?? []).filter((s) => !s.pasif && resmiDenemeyeUygun(s) && (!seviye || s.seviye === seviye)),
    }));
    // Mülakat yazılı konularla karışık istenirse kitapçığın beşte biri kadar yer tutar.
    if (mulakatli) konular.push({ id: MULAKAT, ad: 'Mülakat soruları', kota: Math.max(1, Math.round(konular.reduce((t, k) => t + k.kota, 0) / 4)), sorular: mulakat });
    const plan = resmiMi(new Set(ids), n) ? a.resmiPlan() : undefined;
    const sorular = plan ?? konulardanSec(konular, n).sorular;
    const uyeler = konular.map((k) => [k.id, new Set(k.sorular.map((s) => s.id))] as const);
    const secim: Secim = {
      konular: konular.map(({ id, ad: konuAdi }) => ({ id, ad: konuAdi })),
      konuBul: (s) => uyeler.find(([, set]) => set.has(s.id))?.[0] ?? konular[0].id,
      sorular,
      sureDk: plan && b.sinavSureDk ? b.sinavSureDk : Math.max(5, Math.ceil(sorular.length * 1.25)),
      resmi: Boolean(plan),
    };
    if (!sorular.length) {
      elDurum.textContent = 'Seçtiğiniz konu ve zorlukta soru yok. Zorluğu karışık yapın ya da konu ekleyin.';
      return undefined;
    }
    son = { imza: im, secim };
    elDurum.textContent = sorular.length < n ? `Bu seçimde ${tr(sorular.length)} farklı soru var, kitapçık bu sayıyla hazırlandı.` : '';
    return secim;
  }

  const testAdi = (s: Secim) => `${s.konular.length === 1 ? s.konular[0].ad : b.ad}${s.konular.length === 1 && s.konular[0].id !== MULAKAT ? '' : s.konular.every((k) => k.id === MULAKAT) && b.unvanli ? `, ${b.ad}` : ''}`;

  async function hazirla() {
    const s = await sec(true);
    if (!s) return;
    const qrSvg = await qrSvgUret(b.testUrl);
    const tarih = bugunTarih();
    const yalnizMulakat = s.konular.every((k) => k.id === MULAKAT);
    const sirali = s.konular.flatMap((k) => s.sorular.filter((x) => s.konuBul(x) === k.id));
    const kitapTuru = tur();
    const baslik = s.konular.length === 1 && !yalnizMulakat ? s.konular[0].ad : b.ad;
    const ad = yalnizMulakat ? (b.unvanli ? `${b.ad} mülakat soruları` : 'Mülakat soruları') : baslik;
    const konuAd = new Map(s.konular.map((k) => [k.id, k.ad]));
    const html = kitapTuru === 'cevapli'
      ? soruCevapKitapcigiHtml(
          (yalnizMulakat ? mulakatBolumle(sirali, (x) => x.soru) : sirali.map((x) => ({ kayit: x, grup: konuAd.get(s.konuBul(x))! }))).map(({ kayit: x, grup }) => ({
            grup,
            soru: x.soru,
            cevap: x.id.startsWith('mul-') ? x.aciklama : x.dogru.join('; '),
            dayanak: x.id.startsWith('mul-') ? undefined : x.madde,
          })),
          { baslik: yalnizMulakat && !b.unvanli ? 'Adalet Bakanlığı' : baslik, tur: yalnizMulakat ? 'Sözlü Mülakat Kitabı' : undefined, tarih, qrSvg, testUrl: b.testUrl },
        )
      : denemeKitapcigiHtml(
          sirali.map((x) => soruyuHazirla({ ...x, kanun: s.konuBul(x) }, mod())),
          {
            baslik: ad,
            yol: baslik === b.ad || !b.unvanli ? ad : `${b.ad}: ${baslik}`,
            tarih,
            sureDk: s.sureDk,
            dersler: s.konular.map((k) => ({ kanun: k.id, ad: k.ad })),
            qrSvg,
            testUrl: b.testUrl,
            bilgi: s.resmi ? 'Soru sayısı, süre ve konu dağılımı ilandaki sınavla aynıdır.' : 'Seçilen konulardan hazırlanmış çalışma denemesidir.',
          },
        );
    elSonuc.hidden = false;
    const ozet = await kitapOnizle(cerceve, html);
    if (!ozet) return;
    belge = { anahtar: ozet.anahtar, dosya: `657-gys-${kitapTuru === 'cevapli' ? 'soru-cevap' : 'deneme'}-${b.id}-${sirali.length}-soru.pdf` };
    $('[data-gys-kitapcik-bilgi]').textContent = `${soruDuzMetin(ad)}, ${tr(sirali.length)} soru${kitapTuru === 'cevapli' ? ' ve cevabı' : `, ${s.sureDk} dakika`}, ${tr(ozet.sayfa)} sayfa.${ozet.anahtar ? ` Cevap anahtarı ${ozet.anahtar}. sayfada.` : ''}`;
    $('[data-gys-kitapcik-anahtar]').hidden = !ozet.anahtar;
    const bas = $('#gys-kitapcik-sonuc-baslik');
    bas.focus({ preventScroll: true });
    bas.scrollIntoView({ block: 'start' });
  }

  /** Düğme işini bir kez çalıştırır; ağ hatası kullanıcıya düğmenin altında söylenir. */
  async function calistir(is: () => Promise<void>) {
    dugmeler.forEach((d) => (d.disabled = true));
    try {
      await is();
    } catch {
      elDurum.textContent = 'Sorular yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.';
    } finally {
      ozetYaz();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void calistir(hazirla);
  });
  form.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.matches('[data-gys-kitapcik-grup-sec]')) {
      el.closest('[data-gys-kitapcik-grup]')!.querySelectorAll<HTMLInputElement>('input[name="konu"]:not(:disabled)').forEach((k) => (k.checked = el.checked));
    } else if (el.name === 'adet') form.querySelector<HTMLInputElement>('[name="ozelAdet"]')!.value = '';
    elDurum.textContent = '';
    ozetYaz();
  });
  const hepsi = (deger: boolean) => {
    for (const k of kutular()) k.checked = deger && !k.disabled && (k.value !== MULAKAT || !b.unvanli);
    ozetYaz();
  };
  $('[data-gys-kitapcik-hepsi]').addEventListener('click', () => hepsi(true));
  $('[data-gys-kitapcik-temizle]').addEventListener('click', () => hepsi(false));
  $('[data-gys-kitapcik-coz]').addEventListener('click', () => void calistir(async () => {
    const s = await sec(false);
    if (s) await a.ekrandaCoz(s.sorular, testAdi(s), mod());
  }));
  $('[data-gys-kitapcik-sureli]').addEventListener('click', () => void calistir(async () => {
    const s = await sec(false);
    if (s) await a.sureliCoz(s.sorular, `${testAdi(s)} denemesi`, s.sureDk, mod());
  }));
  $('[data-gys-kitapcik-yazdir]').addEventListener('click', () => {
    if (belge && !htmlYazdir(kitapHtml(cerceve))) elDurum.textContent = 'Yazdırma penceresi açılamadı. Tarayıcınız yeni pencereyi engelliyor olabilir, PDF indirmeyi deneyin.';
  });
  $('[data-gys-kitapcik-anahtar]').addEventListener('click', () => belge?.anahtar && kitapSayfaAc(cerceve, belge.anahtar));
  const btnPdf = $<HTMLButtonElement>('[data-gys-kitapcik-pdf]');
  btnPdf.addEventListener('click', async () => {
    if (!belge) return;
    const { dosya } = belge;
    btnPdf.disabled = true;
    btnPdf.textContent = 'PDF hazırlanıyor…';
    try {
      const { kitapPdfOlustur } = await import('./gys-kitap-pdf');
      const url = URL.createObjectURL(await kitapPdfOlustur(cerceve.contentDocument!));
      const indir = document.createElement('a');
      indir.href = url;
      indir.download = dosya;
      indir.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      elDurum.textContent = 'PDF hazırlanamadı. Yeniden deneyin ya da Yazdır düğmesini kullanın.';
    } finally {
      btnPdf.disabled = false;
      btnPdf.textContent = 'PDF indir';
    }
  });

  return { ciz };
}
