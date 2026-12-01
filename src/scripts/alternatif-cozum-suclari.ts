import { normalize } from '../lib/normalize';
import { aracSonucu, otomatikHesapla } from './arac-kullanim';

export interface AlternatifSucKaydi {
  id: string;
  kanunNo: string;
  kanunAd: string;
  madde: string;
  sucAdi: string;
  basit: boolean;
  seri: boolean;
  uzlasma: 'yetiskin_ve_ssc' | 'sadece_ssc' | null;
  sikayet: string | null;
  ceza: string | null;
  mevzuatVar: boolean;
}

type UsulFiltre = 'hepsi' | 'basit' | 'seri' | 'uzlasma' | 'yetiskin_ve_ssc' | 'sadece_ssc' | 'coklu';

const PAGE_SIZE = 50;

const kok = document.querySelector<HTMLElement>('[data-alternatif-suclar]');
const veriEl = document.getElementById('ac-veri');

if (kok && veriEl) {
  const suclar: AlternatifSucKaydi[] = JSON.parse(veriEl.textContent || '[]');
  const indeks = suclar.map((s) => ({
    s,
    arama: normalize(`${s.kanunNo} ${s.kanunAd} ${s.madde} ${s.sucAdi} ${s.ceza ?? ''} ${s.sikayet ?? ''}`),
    sikayetNorm: normalize(s.sikayet ?? ''),
  }));

  const araInp = kok.querySelector<HTMLInputElement>('#acAra')!;
  const kanunSel = kok.querySelector<HTMLSelectElement>('#acKanun')!;
  const sikayetSel = kok.querySelector<HTMLSelectElement>('#acSikayet')!;
  const usulBtns = [...kok.querySelectorAll<HTMLButtonElement>('[data-ac-usul]')];
  const ozetKartlar = [...kok.querySelectorAll<HTMLButtonElement>('[data-ac-kart]')];
  const tbody = kok.querySelector<HTMLTableSectionElement>('[data-ac-rows]')!;
  const durumEl = kok.querySelector<HTMLElement>('[data-ac-durum]')!;
  const sayfaEl = kok.querySelector<HTMLElement>('[data-ac-sayfa]')!;
  const oncekiBtn = kok.querySelector<HTMLButtonElement>('[data-ac-onceki]')!;
  const sonrakiBtn = kok.querySelector<HTMLButtonElement>('[data-ac-sonraki]')!;
  const tumunuBtn = kok.querySelector<HTMLButtonElement>('[data-ac-tumunu]')!;
  const pagerEl = kok.querySelector<HTMLElement>('[data-ac-pager]')!;

  let aktifUsul: UsulFiltre = 'hepsi';
  let sayfa = 1;
  let tumunuGoster = false;

  const params = new URLSearchParams(location.search);
  const urlUsul = params.get('usul') as UsulFiltre | null;
  if (urlUsul && ['hepsi', 'basit', 'seri', 'uzlasma', 'yetiskin_ve_ssc', 'sadece_ssc', 'coklu'].includes(urlUsul)) {
    aktifUsul = urlUsul;
  }
  const urlKanun = params.get('kanun');
  if (urlKanun && [...kanunSel.options].some((o) => o.value === urlKanun)) {
    kanunSel.value = urlKanun;
  }
  const urlSikayet = params.get('sikayet');
  if (urlSikayet && ['hepsi', 'evet', 'hayir'].includes(urlSikayet)) {
    sikayetSel.value = urlSikayet;
  }
  const urlQ = params.get('q');
  if (urlQ) araInp.value = urlQ;

  const rozetEl = (sinif: string, metin: string): HTMLSpanElement => {
    const span = document.createElement('span');
    span.className = `ac-rozet ${sinif}`;
    span.textContent = metin;
    return span;
  };

  const hucre = (etiket: string, icerik: string | Node | Node[], sinif = ''): HTMLTableCellElement => {
    const td = document.createElement('td');
    td.dataset.etiket = etiket;
    if (sinif) td.className = sinif;
    if (typeof icerik === 'string') td.textContent = icerik;
    else if (Array.isArray(icerik)) td.append(...icerik);
    else td.append(icerik);
    return td;
  };

  const satirOlustur = (s: AlternatifSucKaydi): HTMLTableRowElement => {
    const tr = document.createElement('tr');

    const th = document.createElement('th');
    th.scope = 'row';
    const kod = document.createElement('strong');
    kod.className = 'num';
    kod.textContent = `${s.kanunNo} m. ${s.madde}`;
    th.append(kod);
    const kanunAlt = document.createElement('small');
    kanunAlt.className = 'ac-kanun-alt';
    kanunAlt.textContent = s.kanunAd.replace(/^\d+\s+sayılı\s+/i, '');
    th.append(kanunAlt);
    tr.append(th);

    const sucStrong = document.createElement('span');
    sucStrong.className = 'ac-suc-ad';
    sucStrong.textContent = s.sucAdi;
    tr.append(hucre('Suçun Adı', sucStrong));

    tr.append(
      hucre(
        'Basit Yargılama',
        s.basit ? rozetEl('ac-rozet--basit', 'Tabi (CMK 251)') : rozetEl('ac-rozet--yok', '—'),
        'ac-usl',
      ),
    );
    tr.append(
      hucre(
        'Seri Muhakeme',
        s.seri ? rozetEl('ac-rozet--seri', 'Tabi (CMK 250)') : rozetEl('ac-rozet--yok', '—'),
        'ac-usl',
      ),
    );
    tr.append(
      hucre(
        'Uzlaştırma',
        s.uzlasma === 'yetiskin_ve_ssc'
          ? rozetEl('ac-rozet--uzlasma', 'Yetişkin + SSÇ')
          : s.uzlasma === 'sadece_ssc'
            ? rozetEl('ac-rozet--ssc', 'Sadece SSÇ')
            : rozetEl('ac-rozet--yok', '—'),
        'ac-usl',
      ),
    );

    const sikayetDeger = s.sikayet ?? '—';
    tr.append(hucre('Şikâyet', sikayetDeger, 'ac-sikayet'));
    tr.append(hucre('Kanunda Öngörülen Ceza', s.ceza ?? '—', 'ac-ceza'));

    return tr;
  };

  const eslesir = (kayit: (typeof indeks)[number]): boolean => {
    const { s, arama, sikayetNorm } = kayit;
    if (aktifUsul === 'basit' && !s.basit) return false;
    if (aktifUsul === 'seri' && !s.seri) return false;
    if (aktifUsul === 'uzlasma' && s.uzlasma === null) return false;
    if (aktifUsul === 'yetiskin_ve_ssc' && s.uzlasma !== 'yetiskin_ve_ssc') return false;
    if (aktifUsul === 'sadece_ssc' && s.uzlasma !== 'sadece_ssc') return false;
    if (aktifUsul === 'coklu' && (Number(s.basit) + Number(s.seri) + Number(s.uzlasma !== null)) < 2) return false;

    const seciliKanun = kanunSel.value;
    if (seciliKanun && s.kanunNo !== seciliKanun) return false;

    const seciliSikayet = sikayetSel.value;
    if (seciliSikayet === 'evet' && !sikayetNorm.includes('evet')) return false;
    if (seciliSikayet === 'hayir' && !sikayetNorm.includes('hayir')) return false;

    const q = normalize(araInp.value.trim());
    if (q) {
      const terimler = q.split(/\s+/).filter(Boolean);
      if (!terimler.every((t) => arama.includes(t))) return false;
    }
    return true;
  };

  const urlSenkronla = () => {
    const p = new URLSearchParams();
    if (aktifUsul !== 'hepsi') p.set('usul', aktifUsul);
    if (kanunSel.value) p.set('kanun', kanunSel.value);
    if (sikayetSel.value !== 'hepsi') p.set('sikayet', sikayetSel.value);
    if (araInp.value.trim()) p.set('q', araInp.value.trim());
    const qs = p.toString();
    const hedefUrl = `${location.pathname}${qs ? `?${qs}` : ''}`;
    history.replaceState(null, '', hedefUrl);
  };

  const guncelleButonlar = () => {
    for (const btn of usulBtns) {
      const aktif = btn.dataset.acUsul === aktifUsul;
      btn.setAttribute('aria-pressed', String(aktif));
    }
    for (const kart of ozetKartlar) {
      const aktif = kart.dataset.acKart === aktifUsul;
      kart.setAttribute('aria-pressed', String(aktif));
    }
  };

  const uygula = () => {
    guncelleButonlar();
    urlSenkronla();

    const uyanlar = indeks.filter(eslesir).map((k) => k.s);
    const toplam = uyanlar.length;

    if (!toplam) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 7;
      td.className = 'ac-bos';
      td.textContent = 'Seçilen ölçütlere uygun suç kaydı bulunamadı. Filtreleri sıfırlamayı deneyin.';
      tr.append(td);
      tbody.replaceChildren(tr);
      durumEl.textContent = '0 kayıt eşleşti.';
      pagerEl.hidden = true;
    } else {
      const limit = tumunuGoster ? toplam : PAGE_SIZE;
      const toplamSayfa = Math.max(1, Math.ceil(toplam / limit));
      sayfa = Math.max(1, Math.min(sayfa, toplamSayfa));
      const dilim = uyanlar.slice((sayfa - 1) * limit, sayfa * limit);
      tbody.replaceChildren(...dilim.map(satirOlustur));

      const bas = (sayfa - 1) * limit + 1;
      const bit = bas + dilim.length - 1;
      durumEl.textContent = `${toplam.toLocaleString('tr-TR')} suçtan ${bas}–${bit} arası gösteriliyor.`;
      pagerEl.hidden = false;
      sayfaEl.textContent = `${sayfa} / ${toplamSayfa} · ${toplam.toLocaleString('tr-TR')} kayıt`;
      oncekiBtn.disabled = sayfa <= 1 || tumunuGoster;
      sonrakiBtn.disabled = sayfa >= toplamSayfa || tumunuGoster;
      tumunuBtn.textContent = tumunuGoster ? 'Sayfalı görünüm (50)' : `Tümünü göster (${toplam.toLocaleString('tr-TR')})`;
      tumunuBtn.hidden = toplam <= PAGE_SIZE;
    }

    aracSonucu(kok, [aktifUsul, kanunSel.value, sikayetSel.value, araInp.value.trim()]);
  };

  const usulSec = (usul: UsulFiltre) => {
    aktifUsul = usul;
    sayfa = 1;
    uygula();
  };

  usulBtns.forEach((btn) =>
    btn.addEventListener('click', () => usulSec((btn.dataset.acUsul as UsulFiltre) || 'hepsi')),
  );
  ozetKartlar.forEach((kart) =>
    kart.addEventListener('click', () => {
      usulSec((kart.dataset.acKart as UsulFiltre) || 'hepsi');
      document.getElementById('ac-tablo-baslik')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }),
  );

  let araTimer = 0;
  araInp.addEventListener('input', () => {
    clearTimeout(araTimer);
    araTimer = window.setTimeout(() => {
      sayfa = 1;
      uygula();
    }, 100);
  });
  kanunSel.addEventListener('change', () => {
    sayfa = 1;
    uygula();
  });
  sikayetSel.addEventListener('change', () => {
    sayfa = 1;
    uygula();
  });

  oncekiBtn.addEventListener('click', () => {
    if (sayfa > 1) {
      sayfa--;
      uygula();
    }
  });
  sonrakiBtn.addEventListener('click', () => {
    sayfa++;
    uygula();
  });
  tumunuBtn.addEventListener('click', () => {
    tumunuGoster = !tumunuGoster;
    sayfa = 1;
    uygula();
  });

  kok.querySelector('[data-ac-sifirla]')?.addEventListener('click', () => {
    aktifUsul = 'hepsi';
    araInp.value = '';
    kanunSel.value = '';
    sikayetSel.value = 'hepsi';
    sayfa = 1;
    tumunuGoster = false;
    uygula();
  });

  otomatikHesapla(kok, uygula);
}
