import {
  GOREV_GRUPLARI,
  OGRENIM_DURUMLARI,
  dereceSonKademe,
  hesaplaDereceKademe,
  sureMetni,
  tarihTr,
  unvanAsamaMaasFarklari,
  type DereceKademeGirdisi,
  type DereceKademeSonucu,
  type OncekiHizmetTanimi,
} from '../lib/derece-kademe';
import { tl } from '../lib/bicim';
import { aracSonucu } from './arac-kullanim';
import type { DereceSatiri, MaasKatsayilari, MaasParametreleri } from '../lib/memur-maas';

interface DkVeri {
  donem: string;
  donemEtiket: string;
  k: MaasKatsayilari;
  parametreler: MaasParametreleri;
  dereceler: DereceSatiri[];
  unvanlar: { kod: number; ad: string }[];
  varsayilanUnvanKod: number;
  varsayilanGirdi: DereceKademeGirdisi;
}

const root = document.querySelector<HTMLElement>('[data-dk-sayfa]');
if (root) init(root);

function init(kok: HTMLElement) {
  const veri = JSON.parse(document.getElementById('dk-veri')!.textContent!) as DkVeri;
  const hizmetTurleri = JSON.parse(document.getElementById('dk-hizmet-turleri')!.textContent!) as OncekiHizmetTanimi[];
  const form = kok.querySelector<HTMLFormElement>('#dk-form')!;

  const el = <T extends HTMLElement>(sel: string) => kok.querySelector<T>(sel)!;
  const ogrenimSelect = el<HTMLSelectElement>('#dk-ogrenim');
  const ogrenimNot = el<HTMLElement>('[data-dk-ogrenim-not]');
  const ustAlan = el<HTMLElement>('[data-dk-ust-alan]');
  const ilkOgrenimSelect = el<HTMLSelectElement>('#dk-ilk-ogrenim');
  const ustBitirmeInput = el<HTMLInputElement>('#dk-ust-bitirme');
  const altYilInput = el<HTMLInputElement>('#dk-alt-yil');
  const lisansustuKap = el<HTMLElement>('[data-dk-lisansustu-kap]');
  const lisansustuSelect = el<HTMLSelectElement>('#dk-lisansustu');

  const meslekSelect = el<HTMLSelectElement>('#dk-meslek');
  const ogretmenKap = el<HTMLElement>('[data-dk-ogretmen-kap]');
  const ogretmenSelect = el<HTMLSelectElement>('#dk-ogretmen-kariyer');
  const yeterlikKap = el<HTMLElement>('[data-dk-yeterlik-kap]');
  const yeterlikCheck = el<HTMLInputElement>('#dk-yeterlik');
  const hafizKap = el<HTMLElement>('[data-dk-hafiz-kap]');
  const hafizCheck = el<HTMLInputElement>('#dk-hafiz');

  const unvanSelect = el<HTMLSelectElement>('#dk-unvan');
  const unvanKosulKap = el<HTMLElement>('[data-dk-unvan-kosul-kap]');
  const unvanKosulSelect = el<HTMLSelectElement>('#dk-unvan-kosulu');
  const kanunSelect = el<HTMLSelectElement>('#dk-kanun');
  const gorevYeriSelect = el<HTMLSelectElement>('#dk-gorev-yeri');
  const maasProfilSelect = el<HTMLSelectElement>('#dk-maas-profil');

  const baslamaInput = el<HTMLInputElement>('#dk-baslama');
  const hesapInput = el<HTMLInputElement>('#dk-hesap');
  const askerAyInput = el<HTMLInputElement>('#dk-asker-ay');
  const askerGunInput = el<HTMLInputElement>('#dk-asker-gun');
  const hizmetListe = el<HTMLElement>('[data-dk-hizmet-liste]');
  const hizmetEkleBtn = el<HTMLButtonElement>('[data-dk-hizmet-ekle]');

  const izinAyInput = el<HTMLInputElement>('#dk-izin-ay');
  const izinGunInput = el<HTMLInputElement>('#dk-izin-gun');
  const sonCezaInput = el<HTMLInputElement>('#dk-son-ceza');
  const durdurmaInput = el<HTMLInputElement>('#dk-durdurma');
  const birDereceSelect = el<HTMLSelectElement>('#dk-bir-derece');
  const disiplinSelect = el<HTMLSelectElement>('#dk-disiplin-kademe');
  const yoreInput = el<HTMLInputElement>('#dk-yore');
  const fazlaYilInput = el<HTMLInputElement>('#dk-fazla-yil');
  const digerKademeInput = el<HTMLInputElement>('#dk-diger-kademe');
  const ilkDonemKap = el<HTMLElement>('[data-dk-ilk-donem-kap]');
  const ilkDonemInput = el<HTMLInputElement>('#dk-ilk-donem');

  const hataEl = el<HTMLElement>('[data-dk-hata]');
  const dereceEtiketEl = el<HTMLElement>('[data-dk-derece-etiket]');
  const dereceEl = el<HTMLElement>('[data-dk-derece]');
  const ozetMetinEl = el<HTMLElement>('[data-dk-ozet-metin]');
  const gostergeEl = el<HTMLElement>('[data-dk-gosterge]');
  const ekGostergeEtiketEl = el<HTMLElement>('[data-dk-ek-gosterge-etiket]');
  const ekGostergeEl = el<HTMLElement>('[data-dk-ek-gosterge]');
  const sayilanSureEl = el<HTMLElement>('[data-dk-sayilan-sure]');
  const sonrakiEl = el<HTMLElement>('[data-dk-sonraki]');
  const sonrakiDereceEl = el<HTMLElement>('[data-dk-sonraki-derece]');
  const tavanEl = el<HTMLElement>('[data-dk-tavan]');
  const notlarEl = el<HTMLUListElement>('[data-dk-notlar]');

  const emsalPanel = el<HTMLElement>('[data-dk-emsal-panel]');
  const emsalRozet = el<HTMLElement>('[data-dk-emsal-rozet]');
  const emsalMetin = el<HTMLElement>('[data-dk-emsal-metin]');
  const emsalTbody = el<HTMLTableSectionElement>('[data-dk-emsal-tbody]');
  const emsalAskerlikEl = el<HTMLElement>('[data-dk-emsal-askerlik]');

  const maasPanel = el<HTMLElement>('[data-dk-maas-panel]');
  const maasBaslikEl = el<HTMLElement>('[data-dk-maas-baslik]');
  const maasAltEl = el<HTMLElement>('[data-dk-maas-alt]');
  const bordroLinkEl = el<HTMLAnchorElement>('[data-dk-bordro-link]');
  const maasTbody = el<HTMLTableSectionElement>('[data-dk-maas-tbody]');

  const adimlarTbody = el<HTMLTableSectionElement>('[data-dk-adimlar-tbody]');
  const takvimSayacEl = el<HTMLElement>('[data-dk-takvim-sayac]');
  const takvimTbody = el<HTMLTableSectionElement>('[data-dk-takvim-tbody]');
  const takvimSekmeler = [...kok.querySelectorAll<HTMLButtonElement>('[data-dk-takvim-sekme]')];
  const cetvelHucres = [...kok.querySelectorAll<HTMLElement>('[data-dk-hucre]')];

  const paylasBtn = el<HTMLButtonElement>('[data-dk-paylas]');
  const csvBtn = el<HTMLButtonElement>('[data-dk-csv]');
  const sifirlaBtn = el<HTMLButtonElement>('[data-dk-sifirla]');
  const ornekBtn = el<HTMLButtonElement>('[data-dk-ornek="emsal"]');

  let takvimFiltre: 'hepsi' | 'gelecek' | 'gecmis' = 'hepsi';
  let sonSonuc: DereceKademeSonucu | null = null;

  const zamanSecili = () =>
    form.querySelector<HTMLInputElement>('input[name="zaman"]:checked')?.value === 'memurken';

  const sayi = (v: string, max = 999) => {
    const n = Math.floor(Number(String(v || '').trim()));
    return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0;
  };

  function farkYaz(n: number | null): string {
    if (n === null) return '—';
    if (n === 0) return 'Mevcut (0,00 TL)';
    return `${n > 0 ? '+' : '−'}${tl(Math.abs(n))}`;
  }

  function hucreOlustur(tag: 'th' | 'td', text: string, opts?: { className?: string; etiket?: string; scope?: string }) {
    const c = document.createElement(tag);
    if (opts?.scope) c.setAttribute('scope', opts.scope);
    if (opts?.className) c.className = opts.className;
    if (opts?.etiket) c.dataset.etiket = opts.etiket;
    c.textContent = text;
    return c;
  }

  function kosulluAlanlariGuncelle() {
    const ogr = OGRENIM_DURUMLARI.find(o => o.id === ogrenimSelect.value);
    if (ogr) {
      ogrenimNot.textContent = `Giriş ${ogr.giris[0]}. derecenin ${ogr.giris[1]}. kademesi · yükselebilecek derece ${ogr.tavan}. derecenin ${dereceSonKademe(ogr.tavan)}. kademesi (657 s.K. m. 36/A)`;
    }
    const memurken = zamanSecili();
    ustAlan.hidden = !memurken;
    const dortYil = ogr?.duzey === 'yuksek' && (ogr.sure ?? 0) >= 4;
    lisansustuKap.hidden = !dortYil;
    const gorev = GOREV_GRUPLARI.find(g => g.id === meslekSelect.value) ?? GOREV_GRUPLARI[0];
    ogretmenKap.hidden = !gorev.kariyer;
    yeterlikKap.hidden = !(gorev.yeterlik && dortYil);
    hafizKap.hidden = !gorev.hafiz;
    ilkDonemKap.hidden = !(baslamaInput.value && baslamaInput.value < '2011-02-25');
  }

  function unvanKosullariniGuncelle(koru?: string) {
    const kod = Number(unvanSelect.value);
    const rule = Number.isFinite(kod) && kod > 0 ? veri.parametreler.unvanKurallari?.[kod] : undefined;
    const varyantlar = rule?.varyantlar ? Object.entries(rule.varyantlar) : [];
    unvanKosulKap.hidden = varyantlar.length === 0;
    if (!varyantlar.length) {
      unvanKosulSelect.replaceChildren(new Option('Standart profil', ''));
      return;
    }
    unvanKosulSelect.replaceChildren(...varyantlar.map(([id, v]) => new Option(v.ad, id)));
    if (koru && varyantlar.some(([id]) => id === koru)) {
      unvanKosulSelect.value = koru;
    }
  }

  function hizmetSatiriEkle(initial?: { tur: string; yil: number; ay: number; gun: number }) {
    const kap = document.createElement('div');
    kap.className = 'dk-hizmet-satir';

    const turAlan = document.createElement('div');
    turAlan.className = 'maas-alan';
    const turLbl = document.createElement('label');
    const rowId = `dk-hiz-${Math.random().toString(36).slice(2, 8)}`;
    turLbl.htmlFor = rowId;
    turLbl.textContent = 'Hizmet türü';
    const sel = document.createElement('select');
    sel.id = rowId;
    sel.dataset.dkHizmetTur = '';
    for (const h of hizmetTurleri) sel.add(new Option(`${h.ad} (${h.dayanak})`, h.id));
    if (initial?.tur) sel.value = initial.tur;
    turAlan.append(turLbl, sel);

    const sayilar = document.createElement('div');
    sayilar.className = 'dk-hizmet-sayilar';

    const numKutusu = (ad: string, key: string, val: number, max: number) => {
      const box = document.createElement('div');
      box.className = 'maas-alan';
      const cid = `${rowId}-${key}`;
      const lbl = document.createElement('label');
      lbl.htmlFor = cid;
      lbl.textContent = ad;
      const inp = document.createElement('input');
      inp.id = cid;
      inp.type = 'number';
      inp.min = '0';
      inp.max = String(max);
      inp.value = String(val || 0);
      inp.dataset[key] = '';
      box.append(lbl, inp);
      return box;
    };

    const yilBox = numKutusu('Yıl', 'dkHizmetYil', initial?.yil ?? 0, 40);
    const ayBox = numKutusu('Ay', 'dkHizmetAy', initial?.ay ?? 0, 11);
    const gunBox = numKutusu('Gün', 'dkHizmetGun', initial?.gun ?? 0, 29);

    const silBtn = document.createElement('button');
    silBtn.type = 'button';
    silBtn.className = 'btn btn--quiet btn--kucuk';
    silBtn.textContent = 'Kaldır';
    silBtn.addEventListener('click', () => {
      kap.remove();
      hesapla(true);
    });

    sayilar.append(yilBox, ayBox, gunBox, silBtn);
    kap.append(turAlan, sayilar);
    hizmetListe.append(kap);
  }

  function girdiOku(): DereceKademeGirdisi {
    const oncekiHizmetler = [...hizmetListe.querySelectorAll<HTMLElement>('.dk-hizmet-satir')].map((sat) => ({
      tur: sat.querySelector<HTMLSelectElement>('[data-dk-hizmet-tur]')!.value,
      yil: sayi(sat.querySelector<HTMLInputElement>('[data-dk-hizmet-yil]')!.value, 40),
      ay: sayi(sat.querySelector<HTMLInputElement>('[data-dk-hizmet-ay]')!.value, 11),
      gun: sayi(sat.querySelector<HTMLInputElement>('[data-dk-hizmet-gun]')!.value, 29),
    }));

    return {
      ogrenim: ogrenimSelect.value,
      baslamaTarihi: baslamaInput.value,
      hesapTarihi: hesapInput.value,
      ustOgrenimMemuriyette: zamanSecili(),
      ilkOgrenim: ilkOgrenimSelect.value,
      ustBitirmeTarihi: ustBitirmeInput.value,
      altMezuniyetYili: sayi(altYilInput.value, 2100),
      lisansustu: lisansustuSelect.value as DereceKademeGirdisi['lisansustu'],
      meslek: meslekSelect.value,
      ogretmenKariyer: ogretmenSelect.value as DereceKademeGirdisi['ogretmenKariyer'],
      yeterlik: yeterlikCheck.checked,
      hafiz: hafizCheck.checked,
      askerlik: { ay: sayi(askerAyInput.value, 48), gun: sayi(askerGunInput.value, 29) },
      oncekiHizmetler,
      ayliksizIzin: { ay: sayi(izinAyInput.value, 240), gun: sayi(izinGunInput.value, 29) },
      durdurmaYili: sayi(durdurmaInput.value, 9),
      sonCezaTarihi: sonCezaInput.value || undefined,
      birDerece: birDereceSelect.value as 'otomatik' | 'yok',
      disiplinKademesi: disiplinSelect.value !== 'hayir',
      ilkDonemYili: sayi(ilkDonemInput.value, 8),
      oncelikliYoreYili: sayi(yoreInput.value, 40),
      fazlaOgrenimYili: sayi(fazlaYilInput.value, 3),
      digerKademe: sayi(digerKademeInput.value, 9),
    };
  }

  function takvimCiz(sonuc: DereceKademeSonucu) {
    takvimSayacEl.textContent = `${sonuc.gecmis.length} geçmiş ilerleme · ${sonuc.gelecek.length} gelecek terfi`;
    const satirlar =
      takvimFiltre === 'gelecek'
        ? sonuc.gelecek
        : takvimFiltre === 'gecmis'
          ? sonuc.gecmis
          : [...sonuc.gecmis, ...sonuc.gelecek];

    if (!satirlar.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = takvimFiltre === 'gelecek' ? 'Öğrenim tavanına ulaşıldığı için ileri tarihli terfi yok.' : 'Kayıt yok.';
      tr.append(td);
      takvimTbody.replaceChildren(tr);
      return;
    }

    takvimTbody.replaceChildren(
      ...satirlar.map((s) => {
        const tr = document.createElement('tr');
        if (s.gelecek) tr.className = 'dk-satir-gelecek';
        tr.append(
          hucreOlustur('th', tarihTr(s.tarih), { scope: 'row' }),
          hucreOlustur('td', s.gelecek ? 'Gelecek' : 'Tamamlandı', { etiket: 'Durum' }),
          hucreOlustur('td', `${s.derece}/${s.kademe}`, { className: 'num', etiket: 'Derece / kademe' }),
          hucreOlustur('td', String(s.gosterge), { className: 'num', etiket: 'Gösterge' }),
          hucreOlustur('td', s.aciklama, { etiket: 'Açıklama' }),
        );
        return tr;
      }),
    );
  }

  function hesapla(kullaniciEtkilesimi = false) {
    kosulluAlanlariGuncelle();
    const g = girdiOku();
    const r = hesaplaDereceKademe(g);

    if (r.hata) {
      hataEl.textContent = r.hata;
      hataEl.hidden = false;
      return;
    }
    hataEl.hidden = true;
    sonSonuc = r;

    dereceEtiketEl.textContent = `${r.derece}. derece ${r.kademe}. kademe`;
    dereceEl.textContent = `${r.derece} / ${r.kademe}`;
    ozetMetinEl.textContent = r.ozetMetin;
    gostergeEl.textContent = String(r.gosterge);
    sayilanSureEl.textContent = sureMetni(r.sayilanHizmet);
    sonrakiEl.textContent = r.sonrakiDegisim
      ? `${tarihTr(r.sonrakiDegisim.tarih)} (${r.sonrakiDegisim.derece}/${r.sonrakiDegisim.kademe})`
      : 'Tavanda';
    sonrakiDereceEl.textContent = r.sonrakiDerece
      ? `${tarihTr(r.sonrakiDerece.tarih)} (${r.sonrakiDerece.derece}/${r.sonrakiDerece.kademe})`
      : 'Son derecede';
    tavanEl.textContent = `${r.ogrenimGirisi.derece}/${r.ogrenimGirisi.kademe} → ${r.tavan.derece}/${r.tavan.kademe}`;

    notlarEl.replaceChildren(
      ...r.notlar.map((n) => {
        const li = document.createElement('li');
        li.textContent = n;
        return li;
      }),
    );

    // Emsal analizi paneli
    if (r.emsalAnalizi) {
      const ea = r.emsalAnalizi;
      emsalPanel.hidden = false;
      emsalMetin.textContent = ea.ozetMetin;
      emsalRozet.classList.remove('dk-rozet--uyari', 'dk-rozet--tamam');
      if (ea.durum === 'emsale-takildi') {
        emsalRozet.textContent = `Emsale takıldı (−${ea.kayipKademe} kademe)`;
        emsalRozet.classList.add('dk-rozet--uyari');
      } else if (ea.durum === 'eski-ogrenim-korundu') {
        emsalRozet.textContent = 'Kazanılmış hak korundu';
        emsalRozet.classList.add('dk-rozet--tamam');
      } else if (ea.durum === 'henuz-bitmedi') {
        emsalRozet.textContent = 'Üst öğrenim tarihi henüz gelmedi';
        emsalRozet.classList.add('dk-rozet--uyari');
      } else {
        emsalRozet.textContent = 'Emsale takılmadınız';
        emsalRozet.classList.add('dk-rozet--tamam');
      }

      const yolSatir = (ad: string, y: typeof ea.eskiOgrenim, vurgulu = false) => {
        const tr = document.createElement('tr');
        if (vurgulu) tr.className = 'dk-satir-vurgulu';
        tr.append(
          hucreOlustur('th', ad, { scope: 'row' }),
          hucreOlustur('td', tarihTr(y.esasTarih), { className: 'num', etiket: 'Esas başlangıç' }),
          hucreOlustur('td', `${y.sayilanYil} yıl`, { className: 'num', etiket: 'Sayılan yıl' }),
          hucreOlustur('td', `${y.derece}/${y.kademe}`, { className: 'num', etiket: 'Derece / kademe' }),
          hucreOlustur('td', String(y.gosterge), { className: 'num', etiket: 'Gösterge' }),
        );
        return tr;
      };

      emsalTbody.replaceChildren(
        yolSatir('Eski öğrenim yolu (giriş öğrenimi)', ea.eskiOgrenim),
        yolSatir('Üst öğrenim (emsal sınırı olmasaydı)', ea.emsalsizUst),
        yolSatir('Emsal sınırlı yasal sonuç (m. 36/A-12-d)', ea.emsalliUst, true),
      );
      emsalAskerlikEl.hidden = !ea.askerlikEmsalNotu;
    } else {
      emsalPanel.hidden = true;
    }

    // Adım adım tablo
    adimlarTbody.replaceChildren(
      ...r.adimlar.map((a) => {
        const tr = document.createElement('tr');
        tr.append(
          hucreOlustur('th', a.baslik, { scope: 'row' }),
          hucreOlustur('td', a.deger, { className: 'num', etiket: 'Etki / değer' }),
          hucreOlustur('td', a.dayanak, { etiket: 'Yasal dayanak' }),
          hucreOlustur('td', a.aciklama, { etiket: 'Açıklama' }),
        );
        return tr;
      }),
    );

    // Ünvan bazlı maaş farkı paneli
    const unvanKod = Number(unvanSelect.value);
    const unvan = Number.isFinite(unvanKod) && unvanKod > 0 ? veri.unvanlar.find((u) => u.kod === unvanKod) : null;
    if (unvan) {
      maasPanel.hidden = false;
      const ogr = OGRENIM_DURUMLARI.find((o) => o.id === g.ogrenim);
      const mezuniyet: 1 | 2 = ogr?.duzey === 'yuksek' ? 1 : 2;
      const kanun = kanunSelect.value === '5434' ? 5434 : 5510;
      const gorevYeri = (gorevYeriSelect.value || 'buyuksehir') as 'istanbul' | 'buyuksehir' | 'diger';
      const evliAile = maasProfilSelect.value === 'evli';
      const unvanKosulu = unvanKosulKap.hidden ? undefined : unvanKosulSelect.value || undefined;

      const farklar = unvanAsamaMaasFarklari({
        donemBaslangic: veri.donem,
        unvanKod: unvan.kod,
        unvanKosulu,
        mezuniyet,
        kanun,
        gorevYeri,
        evliAile,
        hizmetYili: r.sayilanYil,
        derece: r.derece,
        kademe: r.kademe,
        tavanDerece: r.tavan.derece,
        k: veri.k,
        p: veri.parametreler,
        dereceler: veri.dereceler,
      });

      const mevcutSatir = farklar.find((f) => f.anahtar === 'mevcut');
      ekGostergeEtiketEl.textContent = `Ek gösterge (${unvan.ad})`;
      ekGostergeEl.textContent = mevcutSatir?.ekGosterge !== null && mevcutSatir?.ekGosterge !== undefined ? String(mevcutSatir.ekGosterge) : '—';

      maasBaslikEl.textContent = `${unvan.ad}: Önceki, Mevcut ve Sonraki Derece-Kademe Maaş Farkı`;
      maasAltEl.textContent = `${veri.donemEtiket} katsayıları · ${kanun} · ${gorevYeriSelect.selectedOptions[0]?.textContent ?? ''} · ${evliAile ? 'Evli (eş çalışmıyor), 2 çocuk, sendikalı' : 'Bekâr/çocuksuz standart taban'}`;
      bordroLinkEl.href = mevcutSatir?.hesapHref ?? '/memur-maas-hesaplama/';

      maasTbody.replaceChildren(
        ...farklar.map((s) => {
          const tr = document.createElement('tr');
          if (s.anahtar === 'mevcut') tr.className = 'dk-satir-vurgulu';

          const dkTd = document.createElement('td');
          dkTd.className = 'num';
          dkTd.dataset.etiket = 'Derece / kademe';
          const link = document.createElement('a');
          link.href = s.hesapHref;
          link.textContent = s.dereceKademe;
          dkTd.append(link);

          tr.append(
            hucreOlustur('th', s.etiket, { scope: 'row' }),
            dkTd,
            hucreOlustur('td', String(s.gosterge), { className: 'num', etiket: 'Aylık gösterge' }),
            hucreOlustur('td', s.ekGosterge !== null ? String(s.ekGosterge) : '—', { className: 'num', etiket: 'Ek gösterge' }),
            hucreOlustur(
              'td',
              s.ozelHizmetOrani || s.ekOdemeOrani ? `${s.ozelHizmetOrani ?? '—'} · ${s.ekOdemeOrani ?? '—'}` : '—',
              { className: 'num', etiket: 'Özel hiz. / Ek öd.' },
            ),
            hucreOlustur('td', s.netMaas !== null ? tl(s.netMaas) : s.eksikNedeni ?? '—', {
              className: 'num',
              etiket: 'Standart net maaş',
            }),
            hucreOlustur('td', farkYaz(s.aylikFark), { className: 'num', etiket: 'Mevcuta göre aylık fark' }),
            hucreOlustur('td', farkYaz(s.yillikFark), { className: 'num', etiket: 'Yıllık etki' }),
          );
          return tr;
        }),
      );
    } else {
      maasPanel.hidden = true;
      ekGostergeEtiketEl.textContent = 'Ek gösterge (ünvan seçiniz)';
      ekGostergeEl.textContent = '—';
    }

    takvimCiz(r);

    // 657 m. 43 gösterge matrisinde aktif derece/kademe hücresini vurgula
    const hedef = `${r.derece}/${r.kademe}`;
    for (const td of cetvelHucres) {
      td.classList.toggle('is-secili', td.dataset.dkHucre === hedef);
    }

    if (kullaniciEtkilesimi) aracSonucu(form);
  }

  function ornekYukle(tur: 'emsal' | 'varsayilan') {
    hizmetListe.replaceChildren();
    if (tur === 'emsal') {
      ogrenimSelect.value = 'yuksek-4';
      form.querySelector<HTMLInputElement>('input[name="zaman"][value="memurken"]')!.checked = true;
      ilkOgrenimSelect.value = 'lise';
      ustBitirmeInput.value = '2020-08-01';
      altYilInput.value = '2010';
      lisansustuSelect.value = 'yok';
      meslekSelect.value = 'yok';
      ogretmenSelect.value = 'yok';
      yeterlikCheck.checked = false;
      hafizCheck.checked = false;
      baslamaInput.value = '2012-09-01';
      hesapInput.value = '2026-12-01';
      askerAyInput.value = '12';
      askerGunInput.value = '0';
      izinAyInput.value = '0';
      izinGunInput.value = '0';
      durdurmaInput.value = '0';
      sonCezaInput.value = '';
      birDereceSelect.value = 'otomatik';
      disiplinSelect.value = 'evet';
      yoreInput.value = '0';
      fazlaYilInput.value = '0';
      digerKademeInput.value = '0';
    } else {
      const d = veri.varsayilanGirdi;
      ogrenimSelect.value = d.ogrenim;
      form.querySelector<HTMLInputElement>(`input[name="zaman"][value="${d.ustOgrenimMemuriyette ? 'memurken' : 'once'}"]`)!.checked = true;
      ilkOgrenimSelect.value = d.ilkOgrenim ?? 'lise';
      ustBitirmeInput.value = d.ustBitirmeTarihi ?? '';
      altYilInput.value = String(d.altMezuniyetYili ?? '');
      baslamaInput.value = d.baslamaTarihi;
      hesapInput.value = d.hesapTarihi;
      askerAyInput.value = String(d.askerlik?.ay ?? 0);
      askerGunInput.value = String(d.askerlik?.gun ?? 0);
      meslekSelect.value = d.meslek ?? 'yok';
      unvanSelect.value = String(veri.varsayilanUnvanKod);
      unvanKosullariniGuncelle();
    }
    hesapla(true);
  }

  function sorgudanYukle() {
    const q = new URLSearchParams(location.search);
    if (![...q.keys()].length) return false;
    const setVal = (el: HTMLInputElement | HTMLSelectElement, key: string) => {
      const v = q.get(key);
      if (v !== null) el.value = v;
    };
    setVal(ogrenimSelect, 'ogrenim');
    const z = q.get('zaman');
    if (z === 'once' || z === 'memurken') {
      form.querySelector<HTMLInputElement>(`input[name="zaman"][value="${z}"]`)!.checked = true;
    }
    setVal(ilkOgrenimSelect, 'ilkOgrenim');
    setVal(ustBitirmeInput, 'ustBitirme');
    setVal(altYilInput, 'altYil');
    setVal(lisansustuSelect, 'lisansustu');
    setVal(meslekSelect, 'meslek');
    setVal(ogretmenSelect, 'kariyer');
    if (q.has('yeterlik')) yeterlikCheck.checked = q.get('yeterlik') === '1';
    if (q.has('hafiz')) hafizCheck.checked = q.get('hafiz') === '1';
    setVal(baslamaInput, 'baslama');
    setVal(hesapInput, 'hesap');
    setVal(askerAyInput, 'askerAy');
    setVal(askerGunInput, 'askerGun');
    setVal(izinAyInput, 'izinAy');
    setVal(izinGunInput, 'izinGun');
    setVal(sonCezaInput, 'sonCeza');
    setVal(durdurmaInput, 'durdurma');
    setVal(birDereceSelect, 'birDerece');
    setVal(disiplinSelect, 'disiplin');
    if (q.has('unvan')) unvanSelect.value = q.get('unvan')!;
    unvanKosullariniGuncelle(q.get('unvanKosulu') ?? undefined);
    setVal(kanunSelect, 'kanun');
    setVal(gorevYeriSelect, 'gorevYeri');
    setVal(maasProfilSelect, 'profil');
    return true;
  }

  function paylasimAdresi(): string {
    const u = new URL(location.href);
    const p = u.searchParams;
    p.set('ogrenim', ogrenimSelect.value);
    p.set('zaman', zamanSecili() ? 'memurken' : 'once');
    if (zamanSecili()) {
      p.set('ilkOgrenim', ilkOgrenimSelect.value);
      p.set('ustBitirme', ustBitirmeInput.value);
      p.set('altYil', altYilInput.value);
    } else {
      p.delete('ilkOgrenim');
      p.delete('ustBitirme');
      p.delete('altYil');
    }
    p.set('meslek', meslekSelect.value);
    p.set('baslama', baslamaInput.value);
    p.set('hesap', hesapInput.value);
    p.set('askerAy', askerAyInput.value || '0');
    p.set('askerGun', askerGunInput.value || '0');
    if (unvanSelect.value) p.set('unvan', unvanSelect.value);
    else p.delete('unvan');
    p.set('kanun', kanunSelect.value);
    p.set('gorevYeri', gorevYeriSelect.value);
    p.set('profil', maasProfilSelect.value);
    return u.toString();
  }

  // Olay dinleyicileri
  unvanSelect.addEventListener('change', () => {
    unvanKosullariniGuncelle();
    hesapla(true);
  });
  form.addEventListener('input', (e) => {
    if (e.target === unvanSelect) return;
    hesapla(true);
  });
  form.addEventListener('change', (e) => {
    if (e.target === unvanSelect) return;
    hesapla(true);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    hesapla(true);
    if (!hataEl.hidden) {
      hataEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  hizmetEkleBtn.addEventListener('click', () => {
    hizmetSatiriEkle();
    hesapla(true);
  });

  ornekBtn.addEventListener('click', () => ornekYukle('emsal'));
  sifirlaBtn.addEventListener('click', () => ornekYukle('varsayilan'));

  for (const btn of takvimSekmeler) {
    btn.addEventListener('click', () => {
      takvimFiltre = btn.dataset.dkTakvimSekme as typeof takvimFiltre;
      for (const b of takvimSekmeler) b.setAttribute('aria-pressed', String(b === btn));
      if (sonSonuc) takvimCiz(sonSonuc);
    });
  }

  paylasBtn.addEventListener('click', async () => {
    const link = paylasimAdresi();
    try {
      await navigator.clipboard.writeText(link);
      const eski = paylasBtn.textContent;
      paylasBtn.textContent = 'Kopyalandı';
      setTimeout(() => {
        paylasBtn.textContent = eski;
      }, 2000);
    } catch {
      window.history.replaceState(null, '', link);
    }
  });

  csvBtn.addEventListener('click', () => {
    if (!sonSonuc) return;
    const satirlar = [['Tarih', 'Durum', 'Derece/Kademe', 'Gosterge', 'Aciklama']];
    for (const s of [...sonSonuc.gecmis, ...sonSonuc.gelecek]) {
      satirlar.push([
        tarihTr(s.tarih),
        s.gelecek ? 'Gelecek' : 'Tamamlandı',
        `${s.derece}/${s.kademe}`,
        String(s.gosterge),
        s.aciklama,
      ]);
    }
    const csv = '\uFEFF' + satirlar.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `derece-kademe-takvimi-${sonSonuc.derece}-${sonSonuc.kademe}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  if (!sorgudanYukle()) {
    unvanKosullariniGuncelle();
  }
  hesapla(false);
}
