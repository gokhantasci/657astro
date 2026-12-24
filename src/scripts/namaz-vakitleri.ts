import { seciliIlOku, seciliIlKaydet, SECILI_IL_OLAY, type SeciliIl } from '../lib/secili-il';

interface IlKayit {
  plaka: string;
  ad: string;
  lat: number;
  lon: number;
  sehirId: string;
  ilceId: string;
  merkezIlce: string;
  ilceUrl?: string;
}

interface GunVakit {
  miladi: string;
  iso?: string;
  miladiUzun: string;
  hicri: string;
  imsak: string;
  gunes: string;
  ogle: string;
  ikindi: string;
  aksam: string;
  yatsi: string;
  kibleSaati?: string;
}

interface IlVakitPaketi {
  il: string;
  ilceId: string;
  ilceAd: string;
  kaynak: string;
  gunler: GunVakit[];
}

interface BaslangicVeri {
  guncelleme: string;
  kaynak: string;
  iller: IlKayit[];
  vakitler: Record<string, IlVakitPaketi>;
}

const el = document.querySelector('#nmaz-baslangic');
if (el) {
  const init = JSON.parse(el.textContent || '{}') as BaslangicVeri;
  const KABE_LAT = 21.422487;
  const KABE_LON = 39.826206;
  const CACHE_PREFIX = '657:namaz-cache:';

  const ilSel = document.querySelector<HTMLSelectElement>('[data-nmz-il]')!;
  const ilceSel = document.querySelector<HTMLSelectElement>('[data-nmz-ilce]')!;
  const konumBtn = document.querySelector<HTMLButtonElement>('[data-nmz-konum]')!;
  const durumEl = document.querySelector<HTMLElement>('[data-nmz-durum]')!;
  const yerEl = document.querySelector<HTMLElement>('[data-nmz-yer]')!;
  const tarihEl = document.querySelector<HTMLElement>('[data-nmz-tarih]')!;
  const sonrakiAdEl = document.querySelector<HTMLElement>('[data-nmz-sonraki-ad]')!;
  const sonrakiSaatEl = document.querySelector<HTMLElement>('[data-nmz-sonraki-saat]')!;
  const kalanEl = document.querySelector<HTMLElement>('[data-nmz-kalan]')!;
  const ilerlemeEl = document.querySelector<HTMLElement>('[data-nmz-ilerleme]')!;
  const hicriEl = document.querySelector<HTMLElement>('[data-nmz-hicri]')!;
  const cumaEl = document.querySelector<HTMLElement>('[data-nmz-cuma]')!;
  const yarinImsakEl = document.querySelector<HTMLElement>('[data-nmz-yarin-imsak]')!;
  const yarinAksamEl = document.querySelector<HTMLElement>('[data-nmz-yarin-aksam]')!;
  const kartlarEl = document.querySelector<HTMLElement>('[data-nmz-kartlar]')!;
  const kibleAciEl = document.querySelector<HTMLElement>('[data-nmz-kible-aci]')!;
  const kibleYonEl = document.querySelector<HTMLElement>('[data-nmz-kible-yon]')!;
  const kabeKmEl = document.querySelector<HTMLElement>('[data-nmz-kabe-km]')!;
  const kibleSaatiEl = document.querySelector<HTMLElement>('[data-nmz-kible-saati]')!;
  const igneEl = document.querySelector<SVGGElement>('[data-nmz-igne]')!;
  const kadranEl = document.querySelector<SVGGElement>('[data-nmz-kadran]')!;
  const pusulaBtn = document.querySelector<HTMLButtonElement>('[data-nmz-pusula-btn]')!;
  const pusulaNotEl = document.querySelector<HTMLElement>('[data-nmz-pusula-not]')!;
  const guncelEl = document.querySelector<HTMLElement>('[data-nmz-guncel]')!;
  const tabloOzetEl = document.querySelector<HTMLElement>('[data-nmz-tablo-ozet]')!;
  const tabloGovdeEl = document.querySelector<HTMLElement>('[data-nmz-tablo-govde]')!;

  let aktifIl = init.iller.find((x) => x.plaka === '06') ?? init.iller[0];
  let aktifPaket: IlVakitPaketi | null = null;
  let aktifKibleAci = 160;

  const kayitliIl = seciliIlOku();
  if (kayitliIl) {
    const bulun = init.iller.find((x) => x.plaka === kayitliIl.plaka);
    if (bulun) aktifIl = bulun;
  }

  const gunFormati = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' });
  const trIsoBugun = (an = new Date()) => gunFormati.format(an);
  const saatFormati = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const trSaatSaniye = (an: Date) => {
    const parts = saatFormati.formatToParts(an);
    const al = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? '0');
    return al('hour') * 3600 + al('minute') * 60 + al('second');
  };
  const ddmmToIso = (s: string) => {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s.trim());
    return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
  };
  const hmToSec = (hm: string) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(hm.trim());
    return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 : 0;
  };
  const temizSaat = (s: string) => (s || '').replace(/\s*\([^)]*\)\s*/g, '').trim().slice(0, 5);

  function kibleHesapla(lat: number, lon: number) {
    const rad = Math.PI / 180;
    const p1 = lat * rad;
    const p2 = KABE_LAT * rad;
    const dl = (KABE_LON - lon) * rad;
    const y = Math.sin(dl) * Math.cos(p2);
    const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    const aci = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    const km = 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
    const yonler = ['Kuzey', 'Kuzey-kuzeydoğu', 'Kuzeydoğu', 'Doğu-kuzeydoğu', 'Doğu', 'Doğu-güneydoğu', 'Güneydoğu', 'Güney-güneydoğu', 'Güney', 'Güney-güneybatı', 'Güneybatı', 'Batı-güneybatı', 'Batı', 'Batı-kuzeybatı', 'Kuzeybatı', 'Kuzey-kuzeybatı'];
    return { aci, km, yon: yonler[Math.round(aci / 22.5) % 16] };
  }

  function cacheOku(key: string): IlVakitPaketi | null {
    try {
      const ham = localStorage.getItem(CACHE_PREFIX + key);
      if (!ham) return null;
      const obj = JSON.parse(ham) as { ts: number; veri: IlVakitPaketi };
      if (Date.now() - obj.ts > 6 * 3600 * 1000) return null;
      return obj.veri;
    } catch {
      return null;
    }
  }
  function cacheYaz(key: string, veri: IlVakitPaketi) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), veri }));
    } catch {}
  }

  async function aladhanYedekCek(il: IlKayit, etiket?: string): Promise<IlVakitPaketi> {
    const bugun = trIsoBugun();
    const [yil, ay] = bugun.split('-');
    const url = `https://api.aladhan.com/v1/calendar/${yil}/${Number(ay)}?latitude=${il.lat}&longitude=${il.lon}&method=13`;
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    const rows = (j?.data ?? []) as Array<{
      timings: Record<string, string>;
      date: { gregorian: { date: string; weekday: { en: string } }; hijri: { day: string; month: { en: string }; year: string } };
    }>;
    const gunAdTr: Record<string, string> = { Monday: 'Pazartesi', Tuesday: 'Salı', Wednesday: 'Çarşamba', Thursday: 'Perşembe', Friday: 'Cuma', Saturday: 'Cumartesi', Sunday: 'Pazar' };
    const ayTr: Record<string, string> = { '01': 'Ocak', '02': 'Şubat', '03': 'Mart', '04': 'Nisan', '05': 'Mayıs', '06': 'Haziran', '07': 'Temmuz', '08': 'Ağustos', '09': 'Eylül', '10': 'Ekim', '11': 'Kasım', '12': 'Aralık' };
    const hicriTr: Record<string, string> = { Muharram: 'Muharrem', Safar: 'Safer', "Rabi' al-awwal": 'Rebiülevvel', "Rabi' al-thani": 'Rebiülahir', 'Jumada al-ula': 'Cemaziyelevvel', 'Jumada al-akhirah': 'Cemaziyelahir', Rajab: 'Recep', "Sha'ban": 'Şaban', Ramadan: 'Ramazan', Shawwal: 'Şevval', "Dhu al-Qi'dah": 'Zilkade', 'Dhu al-Hijjah': 'Zilhicce' };
    const gunler: GunVakit[] = rows.map((d) => {
      const [dd, mm, yyyy] = d.date.gregorian.date.split('-');
      const mUzun = `${Number(dd)} ${ayTr[mm] ?? mm} ${yyyy} ${gunAdTr[d.date.gregorian.weekday.en] ?? ''}`.trim();
      const hUzun = `${d.date.hijri.day} ${hicriTr[d.date.hijri.month.en] ?? d.date.hijri.month.en} ${d.date.hijri.year}`;
      return {
        miladi: `${dd}.${mm}.${yyyy}`,
        iso: `${yyyy}-${mm}-${dd}`,
        miladiUzun: mUzun,
        hicri: hUzun,
        imsak: temizSaat(d.timings.Fajr),
        gunes: temizSaat(d.timings.Sunrise),
        ogle: temizSaat(d.timings.Dhuhr),
        ikindi: temizSaat(d.timings.Asr),
        aksam: temizSaat(d.timings.Maghrib),
        yatsi: temizSaat(d.timings.Isha),
      };
    });
    return {
      il: il.ad,
      ilceId: il.ilceId,
      ilceAd: etiket || il.merkezIlce,
      kaynak: 'AlAdhan (method=13)',
      gunler,
    };
  }

  async function ezanVaktiCek(ilceId: string, il: IlKayit, ilceAd: string): Promise<IlVakitPaketi> {
    const r = await fetch(`https://ezanvakti.emushaf.net/vakitler/${encodeURIComponent(ilceId)}`, { signal: AbortSignal.timeout(9000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const days = (await r.json()) as Array<{
      MiladiTarihKisa: string;
      MiladiTarihUzun: string;
      HicriTarihUzun: string;
      Imsak: string;
      Gunes: string;
      Ogle: string;
      Ikindi: string;
      Aksam: string;
      Yatsi: string;
      KibleSaati?: string;
    }>;
    if (!Array.isArray(days) || !days.length) throw new Error('Boş liste');
    return {
      il: il.ad,
      ilceId,
      ilceAd,
      kaynak: 'Diyanet İşleri Başkanlığı',
      gunler: days.map((g) => ({
        miladi: g.MiladiTarihKisa,
        iso: ddmmToIso(g.MiladiTarihKisa),
        miladiUzun: g.MiladiTarihUzun,
        hicri: g.HicriTarihUzun,
        imsak: temizSaat(g.Imsak),
        gunes: temizSaat(g.Gunes),
        ogle: temizSaat(g.Ogle),
        ikindi: temizSaat(g.Ikindi),
        aksam: temizSaat(g.Aksam),
        yatsi: temizSaat(g.Yatsi),
        kibleSaati: g.KibleSaati || '',
      })),
    };
  }

  async function ilceleriDoldur(il: IlKayit) {
    ilceSel.replaceChildren();
    const merkezOpt = document.createElement('option');
    merkezOpt.value = il.ilceId;
    merkezOpt.textContent = `${il.merkezIlce} (Merkez)`;
    merkezOpt.selected = true;
    ilceSel.append(merkezOpt);
    try {
      const ck = `657:namaz-ilce:${il.sehirId}`;
      let list: Array<{ IlceID: string; IlceAdi: string }> | null = null;
      try {
        const ham = localStorage.getItem(ck);
        if (ham) {
          const obj = JSON.parse(ham);
          if (Date.now() - obj.ts < 7 * 86400 * 1000) list = obj.veri;
        }
      } catch {}
      if (!list) {
        const r = await fetch(`https://ezanvakti.emushaf.net/ilceler/${encodeURIComponent(il.sehirId)}`, { signal: AbortSignal.timeout(7000) });
        if (!r.ok) return;
        list = await r.json();
        try { localStorage.setItem(ck, JSON.stringify({ ts: Date.now(), veri: list })); } catch {}
      }
      if (!Array.isArray(list) || list.length <= 1) return;
      ilceSel.replaceChildren();
      for (const d of list) {
        const o = document.createElement('option');
        o.value = d.IlceID;
        o.textContent = d.IlceAdi;
        if (d.IlceID === il.ilceId) o.selected = true;
        ilceSel.append(o);
      }
    } catch {}
  }

  const cetvel = document.querySelector<HTMLElement>('[data-nmz-cetvel]')!;
  const yay = cetvel.querySelector<SVGPathElement>('[data-nmz-yay]')!;
  const gunes = cetvel.querySelector<HTMLElement>('[data-nmz-gunes]')!;
  const simdi = cetvel.querySelector<HTMLElement>('[data-nmz-simdi]')!;
  const gunduz = document.querySelector<HTMLElement>('[data-nmz-gunduz]')!;
  const rakamlar = document.querySelectorAll<HTMLElement>('[data-nmz-rakam]');
  const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ikiHane = (sayi: number) => String(Math.floor(sayi)).padStart(2, '0');
  const gunIso = (g: GunVakit) => g.iso || ddmmToIso(g.miladi);
  let cizilenGun = '';
  let bugun: GunVakit | undefined;
  let yarin: GunVakit | undefined;
  let sonHedef: number | undefined;

  function cetvelCiz(gun: GunVakit) {
    const { imsak, gunes: sabah, ogle, aksam, yatsi } = gun;
    const [dogus, tepe, batis] = [sabah, ogle, aksam].map(hmToSec);
    cetvel.hidden = !(dogus > 0 && dogus < tepe && tepe < batis);
    gunduz.textContent = '—';
    if (cetvel.hidden) return;
    const dakika = (batis - dogus) / 60;
    gunduz.textContent = `${Math.floor(dakika / 60)} sa ${dakika % 60} dk`;
    cetvel.querySelectorAll('[data-nmz-evre]').forEach((el, i) => {
      el.textContent = [sabah, ogle, aksam][i];
    });
    for (const [ad, saat] of Object.entries({ imsak, sabah, ogle, aksam, yatsi })) {
      cetvel.style.setProperty('--' + ad, hmToSec(saat) / 864 + '%');
    }
    // 960 birimlik cetvelde her 90 saniye bir birim. İki yarım yay öğlede birleşir.
    const x = tepe / 90;
    yay.setAttribute('d', `M${dogus / 90} 84 Q${(dogus / 90 + x) / 2} 43 ${x} 43 Q${(batis / 90 + x) / 2} 43 ${batis / 90} 84`);
  }

  function ibreyiTasi(sn: number, dogus: number, ogle: number, batis: number) {
    cetvel.style.setProperty('--simdi', sn / 864 + '%');
    const saat = `${ikiHane(sn / 3600)}:${ikiHane((sn % 3600) / 60)}`;
    if (simdi.textContent !== saat) simdi.textContent = saat;
    gunes.hidden = sn < dogus || sn >= batis;
    if (!gunes.hidden) {
      const t = (sn - ogle) / (sn < ogle ? ogle - dogus : batis - ogle);
      gunes.style.top = `${(43 + 41 * t * t) / 110 * 100}%`;
    }
  }

  function kalanGoster(sn?: number) {
    const metin = sn == null ? '--:--:--' :
      `${ikiHane(sn / 3600)}:${ikiHane((sn % 3600) / 60)}:${ikiHane(sn % 60)}`;
    if (kalanEl.textContent === metin) return;
    kalanEl.textContent = metin;
    const sayilar = metin.replaceAll(':', '');
    rakamlar.forEach((el, i) => {
      if (el.textContent === sayilar[i]) return;
      el.textContent = sayilar[i];
      if (!azHareket.matches && sn != null) {
        el.animate([{ transform: 'perspective(180px) rotateX(-75deg)' }, { transform: 'none' }],
          { duration: 220, easing: 'ease-out' });
      }
    });
  }

  function cizPaket() {
    document.querySelectorAll<HTMLButtonElement>('[data-nmz-chip]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.nmzChip === aktifIl.plaka));
    });
    const { aci, km, yon } = kibleHesapla(aktifIl.lat, aktifIl.lon);
    aktifKibleAci = aci;
    kibleAciEl.textContent = `${Math.round(aci)}°`;
    kibleYonEl.textContent = yon;
    kabeKmEl.textContent = `${Math.round(km).toLocaleString('tr-TR')} km`;
    igneEl.setAttribute('transform', `rotate(${aci.toFixed(1)} 90 90)`);

    if (!aktifPaket || !aktifPaket.gunler.length) return;
    const bugunIso = trIsoBugun();
    const yarinIso = new Date(Date.parse(bugunIso) + 86400000).toISOString().slice(0, 10);
    cizilenGun = bugunIso;
    sonHedef = undefined;
    bugun = aktifPaket.gunler.find(g => gunIso(g) === bugunIso);
    yarin = aktifPaket.gunler.find(g => gunIso(g) === yarinIso);
    const cuma = aktifPaket.gunler.find(g => gunIso(g) >= bugunIso && /cuma$/i.test(g.miladiUzun.trim()));

    yerEl.textContent = aktifPaket.ilceAd && aktifPaket.ilceAd.toLocaleUpperCase('tr-TR') !== aktifIl.ad.toLocaleUpperCase('tr-TR')
      ? `${aktifIl.ad} · ${aktifPaket.ilceAd}`
      : aktifIl.ad;
    tarihEl.textContent = bugun?.miladiUzun ?? bugunIso;
    hicriEl.textContent = bugun?.hicri ?? '—';
    cumaEl.textContent = cuma ? `${cuma.miladi.slice(0, 5)} · ${cuma.ogle}` : '—';
    yarinImsakEl.textContent = yarin?.imsak ?? '—';
    yarinAksamEl.textContent = yarin?.aksam ?? '—';
    kibleSaatiEl.textContent = bugun?.kibleSaati || '—';

    const yedekMi = !aktifPaket.kaynak.includes('Diyanet');
    durumEl.textContent = yedekMi ? `Yedek · ${aktifPaket.kaynak}` : 'Diyanet İşleri Başkanlığı';
    if (yedekMi) durumEl.dataset.durum = 'yedek';
    else delete durumEl.dataset.durum;

    guncelEl.textContent = `Son anlık görüntü: ${new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(init.guncelleme))} TSİ`;

    // Aylık tablo
    tabloOzetEl.textContent = `${aktifPaket.gunler.length} gün · ${aktifPaket.kaynak}`;
    tabloGovdeEl.replaceChildren();
    for (const g of aktifPaket.gunler) {
      const tr = document.createElement('tr');
      const gIso = g.iso || ddmmToIso(g.miladi);
      if (gIso === bugunIso) tr.dataset.bugun = '1';
      if (/cuma$/i.test(g.miladiUzun.trim())) tr.dataset.cuma = '1';
      const hucreler = [g.miladiUzun, g.hicri, g.imsak, g.gunes, g.ogle, g.ikindi, g.aksam, g.yatsi];
      hucreler.forEach((val, ci) => {
        const td = document.createElement('td');
        if (ci >= 2) td.className = 'num';
        td.textContent = val;
        tr.append(td);
      });
      tabloGovdeEl.append(tr);
    }

    if (bugun) {
      cetvelCiz(bugun);
      geriSayimGuncelle();
    } else {
      cetvel.hidden = true;
      gunduz.textContent = '—';
      kartlarEl.replaceChildren();
      sonrakiAdEl.textContent = 'Bugünün vakitleri bulunamadı';
      sonrakiSaatEl.textContent = '—';
      ilerlemeEl.style.width = '0%';
      kalanGoster();
    }
  }

  function geriSayimGuncelle() {
    if (!aktifPaket) return;
    const an = new Date();
    if (trIsoBugun(an) !== cizilenGun) return cizPaket();
    if (!bugun) return;
    const simdiSec = trSaatSaniye(an);

    const vakitler = [
      { key: 'imsak', ad: 'İmsak', saat: bugun.imsak, sec: hmToSec(bugun.imsak) },
      { key: 'gunes', ad: 'Güneş', saat: bugun.gunes, sec: hmToSec(bugun.gunes) },
      { key: 'ogle', ad: 'Öğle', saat: bugun.ogle, sec: hmToSec(bugun.ogle) },
      { key: 'ikindi', ad: 'İkindi', saat: bugun.ikindi, sec: hmToSec(bugun.ikindi) },
      { key: 'aksam', ad: 'Akşam', saat: bugun.aksam, sec: hmToSec(bugun.aksam) },
      { key: 'yatsi', ad: 'Yatsı', saat: bugun.yatsi, sec: hmToSec(bugun.yatsi) },
    ];

    if (!cetvel.hidden) ibreyiTasi(simdiSec, vakitler[1].sec, vakitler[2].sec, vakitler[4].sec);
    const sonrakiIdx = vakitler.findIndex(v => v.sec > simdiSec);
    const hedef = vakitler[sonrakiIdx];
    const oncekiSec = sonrakiIdx === -1 ? vakitler[5].sec : vakitler[sonrakiIdx - 1]?.sec ?? 0;
    const hedefSec = hedef?.sec ?? (yarin?.imsak ? 86400 + hmToSec(yarin.imsak) : undefined);
    kalanGoster(hedefSec == null ? undefined : hedefSec - simdiSec);
    const oran = hedefSec ? (simdiSec - oncekiSec) / (hedefSec - oncekiSec) : 0;
    ilerlemeEl.style.width = `${(100 * oran).toFixed(2)}%`;

    if (sonHedef === sonrakiIdx) return;
    sonHedef = sonrakiIdx;
    sonrakiAdEl.textContent = hedef ? `Sıradaki: ${hedef.ad}` : 'Yarın İmsak';
    sonrakiSaatEl.textContent = hedef?.saat ?? yarin?.imsak ?? '—';

    const aktifIdx = sonrakiIdx < 0 ? 5 : sonrakiIdx - 1;
    kartlarEl.replaceChildren();
    vakitler.forEach((v, i) => {
      const card = document.createElement('div');
      card.className = 'nmz-vakit-kart';
      if (i === sonrakiIdx) card.dataset.durum = 'sonraki';
      else if (i === aktifIdx) card.dataset.durum = 'aktif';
      const ad = document.createElement('span');
      ad.className = 'nmz-vakit-kart__ad';
      ad.textContent = v.ad;
      const st = document.createElement('strong');
      st.className = 'nmz-vakit-kart__saat num';
      st.textContent = v.saat;
      const rz = document.createElement('span');
      rz.className = 'nmz-vakit-kart__rozet';
      rz.textContent = i === sonrakiIdx ? 'Sıradaki' : i === aktifIdx ? 'Şimdi' : '';
      card.append(ad, st, rz);
      kartlarEl.append(card);
    });
  }

  async function ilSec(plaka: string, ozelIlceId?: string, ozelIlceAd?: string) {
    const bulun = init.iller.find((x) => x.plaka === plaka);
    if (!bulun) return;
    aktifIl = bulun;
    ilSel.value = plaka;
    seciliIlKaydet(plaka);

    const hedefIlce = ozelIlceId || bulun.ilceId;
    const hedefAd = ozelIlceAd || bulun.merkezIlce;

    // Eğer il merkezi ve gömülü veri varsa hemen göster
    if (!ozelIlceId && init.vakitler[plaka]?.gunler?.length) {
      aktifPaket = init.vakitler[plaka];
      cizPaket();
      ilceleriDoldur(bulun);
      return;
    }

    const cached = cacheOku(hedefIlce);
    if (cached) {
      aktifPaket = cached;
      cizPaket();
      if (!ozelIlceId) ilceleriDoldur(bulun);
      return;
    }

    durumEl.textContent = 'Yükleniyor…';
    if (!ozelIlceId) ilceleriDoldur(bulun);
    try {
      const paket = await ezanVaktiCek(hedefIlce, bulun, hedefAd);
      cacheYaz(hedefIlce, paket);
      aktifPaket = paket;
    } catch {
      try {
        const yedek = await aladhanYedekCek(bulun, hedefAd);
        cacheYaz(hedefIlce, yedek);
        aktifPaket = yedek;
      } catch {
        durumEl.dataset.durum = 'yedek';
        durumEl.textContent = 'Bağlantı kurulamadı';
      }
    }
    cizPaket();
  }

  ilSel.addEventListener('change', () => ilSec(ilSel.value));
  ilceSel.addEventListener('change', () => {
    const opt = ilceSel.selectedOptions[0];
    if (!opt?.value) return;
    ilSec(aktifIl.plaka, opt.value === aktifIl.ilceId ? undefined : opt.value, opt.textContent?.replace(' (Merkez)', '') || aktifIl.merkezIlce);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-nmz-chip]').forEach((b) => {
    b.addEventListener('click', () => ilSec(b.dataset.nmzChip || '06'));
  });
  konumBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return;
    konumBtn.textContent = 'Konum alınıyor…';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let enYakin = aktifIl;
        let minD = Infinity;
        for (const il of init.iller) {
          const d = (il.lat - latitude) ** 2 + (il.lon - longitude) ** 2;
          if (d < minD) { minD = d; enYakin = il; }
        }
        konumBtn.textContent = 'Konumumu kullan';
        ilSec(enYakin.plaka);
      },
      () => { konumBtn.textContent = 'Konum izni verilmedi'; },
      { timeout: 8000 },
    );
  });

  // İsteğe bağlı mobil canlı pusula
  let pusulaAcik = false;
  const orientationHandler = (e: DeviceOrientationEvent) => {
    const alpha = (e as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : null);
    if (alpha == null) return;
    kadranEl.setAttribute('transform', `rotate(${(-alpha).toFixed(1)} 90 90)`);
    igneEl.setAttribute('transform', `rotate(${(aktifKibleAci - alpha).toFixed(1)} 90 90)`);
    pusulaNotEl.textContent = `Canlı pusula etkin · kuzeyden ${Math.round(alpha)}°`;
  };
  pusulaBtn.addEventListener('click', async () => {
    if (pusulaAcik) {
      window.removeEventListener('deviceorientation', orientationHandler);
      pusulaAcik = false;
      kadranEl.removeAttribute('transform');
      igneEl.setAttribute('transform', `rotate(${aktifKibleAci.toFixed(1)} 90 90)`);
      pusulaBtn.textContent = 'Canlı pusula (mobil)';
      pusulaNotEl.textContent = 'İl merkezi koordinatına göre büyük daire açısı hesaplanır.';
      return;
    }
    const dev = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    if (typeof dev.requestPermission === 'function') {
      try {
        const res = await dev.requestPermission();
        if (res !== 'granted') { pusulaNotEl.textContent = 'Pusula sensör izni reddedildi.'; return; }
      } catch { pusulaNotEl.textContent = 'Pusula açılamadı.'; return; }
    }
    window.addEventListener('deviceorientation', orientationHandler);
    pusulaAcik = true;
    pusulaBtn.textContent = 'Pusulayı kapat';
    pusulaNotEl.textContent = 'Telefonunuzu yatay tutun; yeşil ok Kâbe yönünü gösterir.';
  });

  window.addEventListener(SECILI_IL_OLAY, (e) => {
    const yeni = (e as CustomEvent<SeciliIl>).detail;
    if (yeni?.plaka && yeni.plaka !== aktifIl.plaka) ilSec(yeni.plaka);
  });

  ilSec(aktifIl.plaka);
  window.setInterval(geriSayimGuncelle, 1000);

  // 657 Veri Merkezi'nden güncel 81 il Diyanet namaz vakitlerini yenile
  fetch('/_657-servis/veri/namaz.json', { signal: AbortSignal.timeout(8000) })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { guncelleme?: string; vakitler?: Record<string, IlVakitPaketi> } | null) => {
      if (!d?.vakitler || Object.keys(d.vakitler).length < 75) return;
      if (d.guncelleme && Date.parse(d.guncelleme) <= Date.parse(init.guncelleme || '')) return;
      init.guncelleme = d.guncelleme || init.guncelleme;
      init.vakitler = d.vakitler;
      if (ilceSel.value === aktifIl.ilceId && init.vakitler[aktifIl.plaka]?.gunler?.length) {
        aktifPaket = init.vakitler[aktifIl.plaka];
        cizPaket();
      }
    })
    .catch(() => {});
}

export {};
