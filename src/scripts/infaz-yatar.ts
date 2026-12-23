import { aracSonucu, otomatikHesapla } from './arac-kullanim';
import { gun } from '../lib/bicim';
import { infazGorunum } from '../lib/infaz-gorunum';
import {
  cezaGunSayisi,
  gunMetni,
  INFAZ_ESIK_TARIHLERI,
  INFAZ_SUC_TURLERI,
  infazYatarHesapla,
  type InfazCezaTuru,
  type InfazHukum,
  type InfazOzelDurum,
  type InfazSucTuruId,
  type InfazTekerrur,
} from '../lib/infaz-yatar';

const form = document.querySelector<HTMLFormElement>('#inf-form');
if (form) {
  const $ = <T extends HTMLElement>(s: string, kok: ParentNode = document) => kok.querySelector<T>(s)!;
  const alan = (ad: string) => form.elements.namedItem(ad) as HTMLInputElement | HTMLSelectElement;
  const isaretli = (ad: string) => (alan(ad) as HTMLInputElement).checked;
  const secili = (ad: string) => $<HTMLInputElement>(`input[name="${ad}"]:checked`, form).value;
  const sayi = (el: { value: string }) => Math.max(0, parseInt(el.value || '0', 10) || 0);
  const num = (ad: string) => sayi(alan(ad));
  const out = (k: string) => $(`[data-inf="${k}"]`);
  const el = (ad: string, metin = '', sinif = '') => {
    const e = document.createElement(ad);
    if (metin) e.textContent = metin;
    if (sinif) e.className = sinif;
    return e;
  };
  const simdi = new Date();
  const bugun = `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, '0')}-${String(simdi.getDate()).padStart(2, '0')}`;

  const hata = $('[data-inf-hata]');
  const durumMetni = $('[data-inf-kopya-durum]');
  const donemler = $('[data-inf-donemler]');
  const ekler = $('[data-inf-ekler]');
  const ozel = $<HTMLDetailsElement>('[data-inf-ozel]');
  const esKapsami = new Set(INFAZ_SUC_TURLERI.filter((x) => x.acikEsYil).map((x) => x.id));
  let ozetMetni = '';

  alan('infazBaslangic').value = bugun;
  const varsayilan = new URLSearchParams([...new FormData(form)].map(([k, v]) => [k, String(v)]));

  const satirEkle = (kap: HTMLElement, sablon: string) => {
    kap.append($<HTMLTemplateElement>(sablon).content.cloneNode(true));
    ekler.querySelectorAll('[data-inf-ek-ad]').forEach((x, i) => (x.textContent = `${i + 2}. ceza`));
    return kap.lastElementChild as HTMLElement;
  };
  const satirlar = (kap: HTMLElement) =>
    [...kap.children].map((s) => (ad: string) => s.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${ad}"]`)!);

  const esle = () => {
    const sureli = secili('cezaTuru') === 'sureli';
    const suc = INFAZ_SUC_TURLERI.find((x) => x.id === alan('sucTuru').value) || INFAZ_SUC_TURLERI[0];
    const tarih = alan('sucTarihi').value;
    const durum = secili('durum');
    const goster = (s: string, acik: boolean) => ($(s).hidden = !acik);
    goster('[data-inf-sureli]', sureli);
    goster('[data-inf-taksirli-alani]', sureli && suc.id === 'genel');
    goster('[data-inf-ese-alani]', sureli && esKapsami.has(suc.id));
    goster('[data-inf-cocuga-alani]', !sureli);
    goster('[data-inf-mahsup]', durum === 'sure');
    goster('[data-inf-orgut-alani]', suc.id !== 'orgut' && suc.id !== 'teror');
    goster('[data-inf-onceki-alani]', alan('tekerrur').value === 'birinci');
    goster('[data-inf-dogum-alani]', isaretli('cocukHukumlu'));
    goster('[data-inf-g10-alani]', Boolean(tarih) && tarih <= INFAZ_ESIK_TARIHLERI.GECICI_10 && suc.gecici10);
    $('[data-inf-giris-etiket]').textContent = durum === 'iceride' ? 'Gözaltına alındığı veya tutuklandığı tarih' : 'Kuruma giriş tarihi';
    form.querySelectorAll<HTMLElement>('[data-inf-donem]').forEach((d) => {
      const { infDonem: son, infDonemBas: bas } = d.dataset;
      d.setAttribute('aria-pressed', String(Boolean(tarih) && (!bas || tarih >= bas) && (!son || tarih <= son)));
    });
    form.querySelectorAll<HTMLElement>('[data-inf-yil]').forEach((d) =>
      d.setAttribute('aria-pressed', String(num('yil') === Number(d.dataset.infYil) && !num('ay') && !num('gun'))),
    );
    satirlar(ekler).forEach((a) => (a('ekYil').closest<HTMLElement>('[data-inf-ek-sure]')!.hidden = a('ekTur').value !== 'sureli'));
    const adet =
      Number(alan('tekerrur').value !== 'yok') + Number(alan('ozelDurum').value !== 'yok') + Number(isaretli('orgutFaaliyeti')) + Number(isaretli('cocukHukumlu')) + ekler.children.length;
    $('[data-inf-ozel-sayi]').textContent = adet ? `${adet} özel durum seçili` : 'Tekerrür, yaş, sağlık, birden fazla ceza';
  };

  const hesapla = () => {
    esle();
    durumMetni.textContent = '';
    try {
      const cezaTuru = secili('cezaTuru') as InfazCezaTuru;
      const sucTuru = alan('sucTuru').value as InfazSucTuruId;
      const durum = secili('durum');
      const iceride = durum === 'iceride';
      const giris = alan('infazBaslangic').value || bugun;
      if (iceride && giris > bugun) throw new Error('Hâlen kurumda olan için gözaltı veya tutuklama tarihi bugünden sonra olamaz.');
      if (isaretli('cocukHukumlu') && !alan('dogumTarihi').value) throw new Error('Suç tarihinde 18 yaşından küçük olan için doğum tarihini girin.');
      const tutukluluk =
        durum === 'sure'
          ? satirlar(donemler)
              .map((a) => ({ baslangic: a('tutBas').value, bitis: a('tutBit').value }))
              .filter((d) => d.baslangic || d.bitis)
          : [];
      const sirali = [...tutukluluk].sort((a, b) => a.baslangic.localeCompare(b.baslangic));
      if (sirali.some((d, i) => i > 0 && d.baslangic < sirali[i - 1].bitis)) throw new Error('Gözaltı ve tutukluluk tarih aralıkları çakışıyor.');
      if (sirali.some((d) => d.bitis > giris)) throw new Error('Bırakılma tarihi, kuruma giriş tarihinden sonra olamaz.');
      const ekCezalar: InfazHukum[] = satirlar(ekler).map((a) => ({
        cezaTuru: a('ekTur').value as InfazCezaTuru,
        ceza: { yil: sayi(a('ekYil')), ay: sayi(a('ekAy')), gun: sayi(a('ekGun')) },
        sucTuru: a('ekSuc').value as InfazSucTuruId,
        sucTarihi: a('ekTarih').value || alan('sucTarihi').value,
      }));
      const r = infazYatarHesapla({
        cezaTuru,
        ceza: { yil: num('yil'), ay: num('ay'), gun: num('gun') },
        sucTuru,
        sucTarihi: alan('sucTarihi').value,
        tekerrur: alan('tekerrur').value as InfazTekerrur,
        tekerrureEsasGun: cezaGunSayisi({ yil: num('oncekiYil'), ay: num('oncekiAy'), gun: num('oncekiGun') }),
        ozelDurum: alan('ozelDurum').value as InfazOzelDurum,
        mahsupGun: durum === 'sure' ? num('mahsupGun') : 0,
        tutukluluk,
        infazBaslangic: giris,
        gecici10Uygula: isaretli('gecici10Uygula'),
        taksirli: cezaTuru === 'sureli' && isaretli('taksirli'),
        eseKarsi: esKapsami.has(sucTuru) && isaretli('eseKarsi'),
        orgutFaaliyeti: isaretli('orgutFaaliyeti'),
        cocugaKarsi: cezaTuru !== 'sureli' && isaretli('cocugaKarsi'),
        dogumTarihi: isaretli('cocukHukumlu') ? alan('dogumTarihi').value : undefined,
        ekCezalar,
      });
      const g = infazGorunum(r, { iceride, bugun, giris });

      hata.hidden = true;
      out('etiket').textContent = g.etiket;
      out('kalanKurum').textContent = g.ana;
      out('ozetNot').textContent = g.ozet;
      out('takvim').replaceChildren(
        ...g.takvim.map((t) => {
          const li = el('li');
          const zaman = el('time', gun(t.tarih)) as HTMLTimeElement;
          zaman.dateTime = t.tarih;
          const ic = el('div');
          ic.append(el('strong', t.ad), el('span', t.aciklama));
          li.append(zaman, ic);
          return li;
        }),
      );
      out('satirlar').replaceChildren(
        ...g.satirlar.map(([k, v]) => {
          const div = el('div');
          div.append(el('dt', k), el('dd', v, 'num'));
          return div;
        }),
      );
      out('tablo').replaceChildren(
        ...g.tablo.map((t) => {
          const tr = el('tr');
          const hucre = (metin: string, etiket: string, sinif = '') => {
            const td = el('td', metin, sinif);
            td.dataset.etiket = etiket;
            return td;
          };
          tr.append(hucre(t.ad, 'Aşama'), hucre(gunMetni(t.gun), 'Süre', 'num'), hucre(t.gun.toLocaleString('tr-TR'), 'Gün', 'num'), hucre(t.aciklama, 'Açıklama'));
          return tr;
        }),
      );
      out('adimlar').replaceChildren(
        ...g.adimlar.map((a) => {
          const li = el('li');
          li.append(el('strong', a.baslik), el('span', a.islem, 'num'), el('small', a.dayanak));
          return li;
        }),
      );
      out('aciklamalar').replaceChildren(...g.uyarilar.map((u) => el('li', u)));
      ozetMetni = [`${g.etiket}: ${g.ana}`, ...g.satirlar.map(([k, v]) => `${k}: ${v}`), ...g.takvim.map((t) => `${t.ad}: ${gun(t.tarih)}`), 'Kesin süre infaz savcılığının müddetnamesinde yazılıdır.'].join('\n');
      aracSonucu(form);
    } catch (e) {
      hata.textContent = (e as Error).message;
      hata.hidden = false;
      ozetMetni = '';
      out('kalanKurum').textContent = '—';
      out('ozetNot').textContent = (e as Error).message;
      for (const k of ['takvim', 'satirlar', 'tablo', 'adimlar', 'aciklamalar']) out(k).replaceChildren();
    }
  };

  // Form durumu yalnız kullanıcı isterse, adresin sunucuya gitmeyen # bölümünde paylaşılır.
  const yukle = (p: URLSearchParams) => {
    form.reset();
    donemler.replaceChildren();
    ekler.replaceChildren();
    const coklu: [HTMLElement, string, string[]][] = [
      [donemler, '#inf-donem-sablon', ['tutBas', 'tutBit']],
      [ekler, '#inf-ek-sablon', ['ekTur', 'ekYil', 'ekAy', 'ekGun', 'ekSuc', 'ekTarih']],
    ];
    for (const [kap, sablon, adlar] of coklu) {
      const adet = Math.min(20, p.getAll(adlar[0]).length);
      for (let i = 0; i < adet; i++) {
        const satir = satirEkle(kap, sablon);
        for (const ad of adlar) $<HTMLInputElement>(`[name="${ad}"]`, satir).value = p.getAll(ad)[i] ?? '';
      }
    }
    for (const a of form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[name], select[name]')) {
      if (a.closest('.inf-satir')) continue;
      if (a instanceof HTMLInputElement && a.type === 'radio') a.checked = p.get(a.name) === a.value;
      else if (a instanceof HTMLInputElement && a.type === 'checkbox') a.checked = p.has(a.name);
      else a.value = p.get(a.name) ?? '';
      // Aramalı seçim kutusunun metnini eşitler.
      if (a instanceof HTMLSelectElement) a.dispatchEvent(new Event('change'));
    }
    ozel.open = ozel.open || ekler.children.length > 0 || ['orgutFaaliyeti', 'cocukHukumlu'].some((k) => p.has(k)) || p.get('tekerrur') !== 'yok' || p.get('ozelDurum') !== 'yok';
    hesapla();
  };
  const bildir = (metin: string) => (durumMetni.textContent = metin);
  const kopyala = async (metin: string, basarili: string) => {
    if (!ozetMetni) return bildir('Önce geçerli bir hesap yapın.');
    try {
      await navigator.clipboard.writeText(metin);
      bildir(basarili);
    } catch {
      bildir('Kopyalanamadı. Tarayıcı izinlerini kontrol edin.');
    }
  };

  form.addEventListener('input', hesapla);
  form.addEventListener('change', hesapla);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla();
    $(hata.hidden ? '[data-inf-sonuc]' : '[data-inf-hata]').scrollIntoView({ block: hata.hidden ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  form.addEventListener('click', (e) => {
    const d = (e.target as Element).closest<HTMLButtonElement>('button[type="button"]');
    if (!d) return;
    if (d.dataset.infYil) {
      alan('yil').value = d.dataset.infYil;
      alan('ay').value = alan('gun').value = '0';
    } else if (d.dataset.infDonem !== undefined) alan('sucTarihi').value = d.dataset.infDonem || bugun;
    else if ('infDonemEkle' in d.dataset) $('input', satirEkle(donemler, '#inf-donem-sablon')).focus();
    else if ('infEkEkle' in d.dataset) {
      const satir = satirEkle(ekler, '#inf-ek-sablon');
      $<HTMLInputElement>('[name="ekTarih"]', satir).value = alan('sucTarihi').value;
      $('select', satir).focus();
    } else if ('infKaldir' in d.dataset) {
      d.closest('.inf-satir')!.remove();
      ekler.querySelectorAll('[data-inf-ek-ad]').forEach((x, i) => (x.textContent = `${i + 2}. ceza`));
    } else return;
    hesapla();
  });
  $('[data-inf-sifirla]').addEventListener('click', () => {
    ozel.open = false;
    yukle(varsayilan);
  });
  $('[data-inf-ornek]').addEventListener('click', () => {
    const p = new URLSearchParams(varsayilan);
    for (const [k, v] of Object.entries({ yil: '6', ay: '3', sucTuru: 'hirsizlik-yagma', sucTarihi: '2025-09-10', durum: 'sure', tutBas: '2025-09-12', tutBit: '2025-12-20' })) p.set(k, v);
    yukle(p);
    bildir('Örnek: 6 yıl 3 ay ceza, 12.09.2025 – 20.12.2025 arası tutukluluk.');
  });
  $('[data-inf-kopyala]').addEventListener('click', () => kopyala(ozetMetni, 'Özet kopyalandı.'));
  $('[data-inf-baglanti]').addEventListener('click', () => {
    const p = new URLSearchParams([...new FormData(form)].map(([k, v]) => [k, String(v)]));
    kopyala(`${location.origin}${location.pathname}#${p}`, 'Bağlantı kopyalandı. Açan kişi girdiğiniz bilgileri görür.');
  });
  $('[data-inf-yazdir]').addEventListener('click', () => {
    document.body.dataset.infYazdir = '';
    window.print();
    delete document.body.dataset.infYazdir;
  });

  const paylasilan = location.hash.includes('sucTarihi=') ? new URLSearchParams(location.hash.slice(1)) : null;
  // Ceza bilgisi adres çubuğunda ve ziyaret ölçümünde kalmasın.
  if (paylasilan) history.replaceState(null, '', location.pathname);
  otomatikHesapla(form, () => (paylasilan ? yukle(paylasilan) : hesapla()));
}
