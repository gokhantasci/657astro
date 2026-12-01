import { kesinlesme, gunFarki, noktali, gunAdi, iso, isoOku, gunEkle, type Tatil, type SureTuru } from '../lib/kesinlesme';
import { depoOku } from '../lib/hatirlatma';
import {yerelYol} from '../lib/site-yolu';
import {aracSonucu,otomatikHesapla} from './arac-kullanim';

const kok = document.querySelector<HTMLElement>('[data-kesin]');
const veriEl = document.getElementById('kesin-veri');
if (kok && veriEl) {
  const { tatiller, aralik }: { tatiller: Tatil[]; aralik: { ilk: number; son: number } } = JSON.parse(veriEl.textContent!);
  const $ = <T extends Element = HTMLElement>(s: string) => kok.querySelector<T>(s)!;
  const teblig = $<HTMLInputElement>('[data-k-teblig]');
  const sayi = $<HTMLInputElement>('[data-k-sayi]');
  const tur = $<HTMLSelectElement>('[data-k-tur]');
  const uyari = $('[data-k-uyari]');
  const gecmisKutu = kok.querySelector<HTMLElement>('[data-k-gecmis]');
  const gecmisListe = kok.querySelector<HTMLElement>('[data-k-gecmis-liste]');
  const bugunIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  const SON_SORGU_ANAHTARI = '657:kesinlesme:son-sorgular';
  const MAX_SON_SORGU = 5;
  const TUR_ADLARI: Record<SureTuru, string> = { gun: 'gün', hafta: 'hafta', ay: 'ay' };
  interface KayitliSorgu { teblig: string; sure: number; tur: SureTuru; kesin: string; }

  const gecmisOku = (): KayitliSorgu[] => {
    try {
      const ham = localStorage.getItem(SON_SORGU_ANAHTARI);
      if (!ham) return [];
      const parsed = JSON.parse(ham);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((x): x is KayitliSorgu =>
          Boolean(x) &&
          typeof x.teblig === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.teblig) &&
          typeof x.kesin === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.kesin) &&
          Number.isInteger(x.sure) && x.sure >= 1 && x.sure <= 999 &&
          (x.tur === 'gun' || x.tur === 'hafta' || x.tur === 'ay'),
        )
        .slice(0, MAX_SON_SORGU);
    } catch {
      return [];
    }
  };

  let sonSorgular = gecmisOku();
  let sonHesap: { teblig: string; sure: number; tur: SureTuru; kesin: string } | null = null;

  const hatirlatmaEkleBtn = kok.querySelector<HTMLButtonElement>('[data-k-hatirlat-ekle]');
  const hatirlatmaElleBtn = kok.querySelector<HTMLButtonElement>('[data-k-hatirlat-elle]');
  const hatirlatmaListeBtn = kok.querySelector<HTMLButtonElement>('[data-k-hatirlat-liste]');
  const hatirlatmaSayiEl = kok.querySelector<HTMLElement>('[data-k-hatirlat-sayi]');

  const hatirlatmaSayisiniYenile = () => {
    const toplam = depoOku().hatirlatmalar.length;
    if (hatirlatmaSayiEl) hatirlatmaSayiEl.textContent = String(toplam);
    if (hatirlatmaListeBtn) hatirlatmaListeBtn.hidden = toplam === 0;
  };

  const gecmisiCiz = () => {
    if (!gecmisKutu || !gecmisListe) return;
    gecmisKutu.hidden = sonSorgular.length === 0;
    gecmisListe.replaceChildren(...sonSorgular.map((k) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const aktif = k.teblig === teblig.value && String(k.sure) === sayi.value && k.tur === tur.value;
      btn.className = `chip num kesin-chip${aktif ? ' kesin-chip--aktif' : ''}`;
      const tebligEtiket = noktali(isoOku(k.teblig));
      const kesinEtiket = noktali(isoOku(k.kesin));
      btn.textContent = tebligEtiket;
      btn.title = `Tebliğ: ${tebligEtiket} (${k.sure} ${TUR_ADLARI[k.tur]}) → Kesinleşme: ${kesinEtiket}`;
      btn.setAttribute('aria-label', `Son sorgu ${tebligEtiket}, ${k.sure} ${TUR_ADLARI[k.tur]}, kesinleşme ${kesinEtiket}`);
      btn.setAttribute('aria-pressed', aktif ? 'true' : 'false');
      btn.addEventListener('click', () => {
        teblig.value = k.teblig;
        sayi.value = String(k.sure);
        tur.value = k.tur;
        hesapla(true);
      });
      return btn;
    }));
  };

  const gecmisEkle = (kayit: KayitliSorgu) => {
    sonSorgular = [kayit, ...sonSorgular.filter((x) => x.teblig !== kayit.teblig)].slice(0, MAX_SON_SORGU);
    try {
      localStorage.setItem(SON_SORGU_ANAHTARI, JSON.stringify(sonSorgular));
    } catch {
      // Depolama erişimi kapalıysa bellek içinde tutulur.
    }
    gecmisiCiz();
  };

  const hesapla = (kaydet = false) => {
    const n = Math.floor(Number(sayi.value));
    if (!teblig.value || !(n >= 1)) {
      sonHesap = null;
      $('[data-k-tarih]').textContent = 'Tarih seçin';
      $('[data-k-gun]').textContent = '';
      $('[data-k-durum]').hidden = true;
      gecmisiCiz();
      return;
    }
    const r = kesinlesme(teblig.value, n, tur.value as SureTuru, tatiller);
    const kesinIso = iso(r.kesin);
    sonHesap = { teblig: teblig.value, sure: n, tur: tur.value as SureTuru, kesin: kesinIso };
    const yil = r.son.getUTCFullYear();
    const tebligYil = isoOku(teblig.value).getUTCFullYear();
    uyari.hidden = yil >= aralik.ilk && yil <= aralik.son && tebligYil >= aralik.ilk;
    uyari.textContent = `Tatil verisi ${aralik.ilk} ile ${aralik.son} yıllarını kapsıyor; bu aralığın dışındaki resmî tatiller hesaba katılmadı.`;
    $('[data-k-tarih]').textContent = noktali(r.kesin);
    $('[data-k-gun]').textContent = gunAdi(r.kesin);
    const fark = gunFarki(r.kesin, new Date());
    const chip = $('[data-k-durum-chip]');
    chip.textContent = fark === 0 ? 'Bugün kesinleşiyor' : fark > 0 ? `${fark} gün sonra` : `${-fark} gün önce kesinleşti`;
    chip.className = `chip ${fark > 0 ? 'chip--cte' : fark === 0 ? 'chip--hsk' : 'chip--bakanlik'}`;
    $('[data-k-durum]').hidden = false;
    $('[data-k="teblig"]').textContent = noktali(r.teblig);
    $('[data-k="son"]').textContent = `${noktali(r.son)} ${gunAdi(r.son)}`;
    const liste = $('[data-k-notlar]');
    liste.replaceChildren(...r.notlar.map(n => {
      const li = document.createElement('li');
      li.textContent = n.metin;
      if (n.baglanti) {
        const a = document.createElement('a');
        a.href = yerelYol(n.baglanti.href); a.textContent = n.baglanti.metin; a.target = '_blank'; a.rel = 'noopener';
        li.append(' ', a);
      }
      return li;
    }));
    $('[data-k-notlar-bos]').hidden = r.notlar.length > 0;
    if (kaydet) {
      gecmisEkle({ teblig: teblig.value, sure: n, tur: tur.value as SureTuru, kesin: iso(r.kesin) });
    } else {
      gecmisiCiz();
    }
    aracSonucu(kok,[teblig.value,sayi.value,tur.value]);
  };

  kok.querySelectorAll<HTMLButtonElement>('[data-k-kaydir]').forEach(b => b.addEventListener('click', () => {
    const d = teblig.value ? isoOku(teblig.value) : isoOku(bugunIso());
    teblig.value = iso(gunEkle(d, Number(b.dataset.kKaydir)));
    hesapla(true);
  }));
  $('[data-k-bugun]').addEventListener('click', () => { teblig.value = bugunIso(); hesapla(true); });
  $('[data-k-sifirla]').addEventListener('click', () => { teblig.value = bugunIso(); sayi.value = '2'; tur.value = 'hafta'; hesapla(false); teblig.focus(); });
  [teblig, sayi, tur].forEach(el => el.addEventListener('input', () => { hesapla(true); }));
  // ?teblig=2026-10-01&sure=2&tur=hafta ile doğrudan hesap bağlantısı verilebilir.
  const q = new URLSearchParams(location.search);
  const urlTarihGecerli = /^\d{4}-\d{2}-\d{2}$/.test(q.get('teblig') ?? '');
  teblig.value = urlTarihGecerli ? q.get('teblig')! : bugunIso();
  if (q.get('sure')) sayi.value = q.get('sure')!;
  if (['gun', 'hafta', 'ay'].includes(q.get('tur') ?? '')) tur.value = q.get('tur')!;
  gecmisiCiz();
  hatirlatmaSayisiniYenile();
  window.addEventListener('657:hatirlatma-degisti', hatirlatmaSayisiniYenile);
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key.startsWith('657:hatirlatma')) hatirlatmaSayisiniYenile();
  });
  hatirlatmaEkleBtn?.addEventListener('click', () => {
    window.dispatchEvent(
      new CustomEvent('657:hatirlatma-ac', {
        detail: {
          sekme: 'ekle',
          kaynak: 'kesinlesme',
          tarih: sonHesap?.kesin || bugunIso(),
          hesapBilgisi: sonHesap
            ? { teblig: sonHesap.teblig, sure: sonHesap.sure, tur: sonHesap.tur }
            : undefined,
        },
      }),
    );
  });
  hatirlatmaElleBtn?.addEventListener('click', () => {
    window.dispatchEvent(
      new CustomEvent('657:hatirlatma-ac', {
        detail: { sekme: 'ekle', kaynak: 'elle' },
      }),
    );
  });
  hatirlatmaListeBtn?.addEventListener('click', () => {
    window.dispatchEvent(
      new CustomEvent('657:hatirlatma-ac', {
        detail: { sekme: 'liste' },
      }),
    );
  });
  otomatikHesapla(kok, () => hesapla(urlTarihGecerli));
}
