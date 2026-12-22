type Durum = 'evet' | 'hayir' | 'incele';

interface CikisKodu {
  kod: string;
  durum: Durum;
  aciklama: string;
  not?: string;
}

const CIKIS_KODLARI: readonly CikisKodu[] = [
  { kod: '01', durum: 'hayir', aciklama: 'Deneme süreli iş sözleşmesinin işverence feshi', not: 'Deneme süresinde çıkış genel olarak hak kazandırmaz; ancak özel durumlar İŞKUR tarafından değerlendirilir.' },
  { kod: '02', durum: 'hayir', aciklama: 'Deneme süreli iş sözleşmesinin işçi tarafından feshi' },
  { kod: '03', durum: 'hayir', aciklama: 'Belirsiz süreli iş sözleşmesinin işçi tarafından feshi (istifa)', not: 'Haklı neden (4857 s. Kanun m. 24) varsa kod düzeltme / arabuluculuk / dava yoluyla İŞKUR’a başvurulabilir.' },
  { kod: '04', durum: 'evet', aciklama: 'Belirsiz süreli iş sözleşmesinin işveren tarafından haklı sebep bildirilmeden feshi' },
  { kod: '05', durum: 'evet', aciklama: 'Belirli süreli iş sözleşmesinin sona ermesi' },
  { kod: '08', durum: 'hayir', aciklama: 'Emeklilik (yaşlılık) veya toptan ödeme nedeniyle' },
  { kod: '09', durum: 'hayir', aciklama: 'Malulen emeklilik' },
  { kod: '10', durum: 'hayir', aciklama: 'Ölüm' },
  { kod: '12', durum: 'evet', aciklama: 'Askerlik', not: 'Terhis sonrası 30 gün içinde İŞKUR’a başvurulduğunda ödenek alınabilir (4447 s. Kanun m. 48).' },
  { kod: '13', durum: 'hayir', aciklama: 'Kadın işçinin evlenmesi nedeniyle feshi' },
  { kod: '14', durum: 'hayir', aciklama: 'Emeklilik için yaş dışında diğer şartların tamamlanması' },
  { kod: '15', durum: 'evet', aciklama: 'Toplu işçi çıkarma' },
  { kod: '16', durum: 'hayir', aciklama: 'Sözleşme sona ermeden sigortalının aynı işverene ait diğer işyerine nakli' },
  { kod: '17', durum: 'evet', aciklama: 'İşyerinin kapanması' },
  { kod: '18', durum: 'evet', aciklama: 'İşin sona ermesi' },
  { kod: '22', durum: 'hayir', aciklama: 'Diğer nedenler' },
  { kod: '23', durum: 'evet', aciklama: 'İşçi tarafından zorunlu nedenle fesih (4857 m. 24/III)' },
  { kod: '24', durum: 'evet', aciklama: 'İşçi tarafından sağlık nedeniyle fesih (4857 m. 24/I)' },
  { kod: '25', durum: 'evet', aciklama: 'İşçi tarafından işverenin ahlak ve iyiniyet kurallarına aykırı davranışı nedeniyle fesih (4857 m. 24/II)' },
  { kod: '26', durum: 'hayir', aciklama: 'Disiplin kurulu kararı ile fesih' },
  { kod: '27', durum: 'evet', aciklama: 'İşveren tarafından zorunlu nedenlerle ve tutukluluk nedeniyle fesih' },
  { kod: '28', durum: 'evet', aciklama: 'İşveren tarafından sağlık nedeniyle fesih' },
  { kod: '31', durum: 'evet', aciklama: 'Borçlar Kanunu, Sendikalar Kanunu, Grev ve Lokavt Kanunu kapsamında kendi istek ve kusuru dışında fesih' },
  { kod: '32', durum: 'evet', aciklama: '4046 sayılı Kanunun 21’inci maddesine göre özelleştirme nedeniyle fesih' },
  { kod: '33', durum: 'evet', aciklama: 'Gazeteci tarafından sözleşmenin feshi' },
  { kod: '34', durum: 'evet', aciklama: 'İşyerinin devri, işin veya işyerinin niteliğinin değişmesi nedeniyle fesih' },
  { kod: '39', durum: 'hayir', aciklama: '696 KHK ile kamu işçiliğine geçiş' },
  { kod: '42', durum: 'hayir', aciklama: 'İşçinin ahlak ve iyiniyet kurallarına aykırı davranışı nedeniyle fesih (4857 m. 25/II-a: gerçeğe aykırı bilgi)' },
  { kod: '43', durum: 'hayir', aciklama: 'İşveren veya aile üyesi şeref/namusuna dokunacak söz veya asılsız ihbar (4857 m. 25/II-b)' },
  { kod: '44', durum: 'hayir', aciklama: 'Başka işçiye cinsel taciz (4857 m. 25/II-c)' },
  { kod: '45', durum: 'hayir', aciklama: 'Sataşma, sarhoşluk veya uyuşturucu madde kullanımı (4857 m. 25/II-d)' },
  { kod: '46', durum: 'hayir', aciklama: 'Doğruluk ve bağlılığa uymayan davranışlar (4857 m. 25/II-e)' },
  { kod: '47', durum: 'hayir', aciklama: 'İşyerinde 7 günden fazla hapisle cezalandırılan suç işleme (4857 m. 25/II-f)' },
  { kod: '48', durum: 'hayir', aciklama: 'İzinsiz ve mazeretsiz işe devamsızlık (4857 m. 25/II-g)' },
  { kod: '49', durum: 'hayir', aciklama: 'Görevini hatırlatıldığı hâlde yapmamakta ısrar (4857 m. 25/II-h)' },
  { kod: '50', durum: 'hayir', aciklama: 'İş güvenliğini tehlikeye düşürme veya ağır zarar verme (4857 m. 25/II-ı)' },
];

const yuvarla = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const tl = (n: number) =>
  n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';

function sayiOku(raw: string): number {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return NaN;
  const temiz = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/\.(?=\d{3}(?:\D|$))/g, '');
  return Number(temiz);
}

function sureHesapla(primGunu: number): { gun: number; ay: string } | null {
  if (primGunu >= 1080) return { gun: 300, ay: '10 ay' };
  if (primGunu >= 900) return { gun: 240, ay: '8 ay' };
  if (primGunu >= 600) return { gun: 180, ay: '6 ay' };
  return null;
}

const kok = document.querySelector<HTMLElement>('[data-issizlik-arac]');
if (kok) {
  const veriEl = document.getElementById('issizlik-veri');
  const veri = JSON.parse(veriEl?.textContent || '{}') as {
    asgariBrut2026: number;
    asgariBrut2027: number;
    damgaOrani: number;
  };

  // --- Sekmeler ---
  const sekmeler = [...kok.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const paneller = sekmeler.map((s) => document.getElementById(s.getAttribute('aria-controls') || '')!);
  function sekmeAc(idx: number) {
    sekmeler.forEach((s, i) => {
      const secili = i === idx;
      s.setAttribute('aria-selected', String(secili));
      s.tabIndex = secili ? 0 : -1;
      if (paneller[i]) paneller[i].hidden = !secili;
    });
  }
  sekmeler.forEach((s, i) => {
    s.addEventListener('click', () => sekmeAc(i));
    s.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const hedef = e.key === 'Home' ? 0 : e.key === 'End' ? sekmeler.length - 1
        : (i + (e.key === 'ArrowRight' ? 1 : -1) + sekmeler.length) % sekmeler.length;
      sekmeler[hedef].focus();
      sekmeAc(hedef);
    });
  });

  // --- Bölüm 1: Tutar hesabı ---
  const donemSel = kok.querySelector<HTMLSelectElement>('#is-donem')!;
  const ozelWrap = kok.querySelector<HTMLElement>('[data-ozel-asgari]')!;
  const ozelAsgari = kok.querySelector<HTMLInputElement>('#is-asgari-ozel')!;
  const ayInputs = [1, 2, 3, 4].map((n) => kok.querySelector<HTMLInputElement>(`#is-m${n}`)!);
  const gunInput = kok.querySelector<HTMLInputElement>('#is-gun')!;
  const primInput = kok.querySelector<HTMLInputElement>('#is-prim-tutar')!;
  const hataEl = kok.querySelector<HTMLElement>('[data-tutar-hata]')!;
  const anaNetEl = kok.querySelector<HTMLElement>('[data-tutar-net]')!;
  const anaAltEl = kok.querySelector<HTMLElement>('[data-tutar-alt]')!;
  const dokumEl = kok.querySelector<HTMLElement>('[data-tutar-dokum]')!;

  // --- Bölüm 3: Süre hesabı ---
  const sureInput = kok.querySelector<HTMLInputElement>('#is-sure-prim')!;
  const sureSonucEl = kok.querySelector<HTMLElement>('[data-sure-sonuc]')!;
  const sureAltEl = kok.querySelector<HTMLElement>('[data-sure-alt]')!;

  let sonNetAylik = 0;

  function aktifAsgari(): number {
    if (donemSel.value === '2027') return veri.asgariBrut2027;
    if (donemSel.value === 'ozel') return sayiOku(ozelAsgari.value);
    return veri.asgariBrut2026;
  }

  function formatGirdi(n: number): string {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function sureGuncelle() {
    const prim = Math.floor(sayiOku(sureInput.value));
    if (!Number.isFinite(prim) || prim < 0) {
      sureSonucEl.textContent = 'Geçerli bir prim günü girin';
      sureAltEl.textContent = '';
      return;
    }
    const s = sureHesapla(prim);
    if (!s) {
      sureSonucEl.textContent = 'Hak kazanılamaz';
      sureAltEl.textContent = '4447 s. Kanun m. 50 uyarınca son 3 yılda en az 600 prim günü gerekir.';
      return;
    }
    sureSonucEl.textContent = `${s.gun} gün (${s.ay})`;
    const toplam = sonNetAylik > 0 ? ` · Tahmini toplam net (${s.ay}): ${tl(yuvarla(sonNetAylik * (s.gun / 30)))}` : '';
    sureAltEl.textContent = `Son 3 yılda ${prim.toLocaleString('tr-TR')} prim günü${toplam}`;
  }

  function tutarHesapla() {
    hataEl.hidden = true;
    hataEl.textContent = '';
    const asgari = aktifAsgari();
    if (!Number.isFinite(asgari) || asgari <= 0) {
      hataEl.textContent = 'Geçerli bir brüt asgari ücret girin.';
      hataEl.hidden = false;
      return;
    }
    const aylar = ayInputs.map((el) => sayiOku(el.value));
    if (aylar.some((n) => !Number.isFinite(n) || n < 0) || aylar.reduce((a, b) => a + b, 0) <= 0) {
      hataEl.textContent = '4 aylık brüt ücret toplamı sıfırdan büyük olmalıdır.';
      hataEl.hidden = false;
      return;
    }
    const gun = Math.floor(sayiOku(gunInput.value));
    if (!Number.isFinite(gun) || gun < 1 || gun > 120) {
      hataEl.textContent = 'Son 4 ay prim günü 1 ile 120 arasında olmalıdır.';
      hataEl.hidden = false;
      return;
    }
    const prim = Math.floor(sayiOku(primInput.value));
    const toplamKazanc = yuvarla(aylar.reduce((a, b) => a + b, 0));
    const ortAylikBrut = yuvarla(toplamKazanc / 4);
    const gunlukOrt = yuvarla(toplamKazanc / gun);
    const hamAylik = (toplamKazanc / gun) * 30 * 0.4;
    const tavanBrut = yuvarla(asgari * 0.8);
    const tavanAsildi = hamAylik > tavanBrut;
    const brut = yuvarla(Math.min(hamAylik, tavanBrut));
    const gunlukOdenek = yuvarla(brut / 30);
    const damga = yuvarla((brut * veri.damgaOrani) / 1000);
    const net = yuvarla(brut - damga);
    const tavanDamga = yuvarla((tavanBrut * veri.damgaOrani) / 1000);
    const tavanNet = yuvarla(tavanBrut - tavanDamga);
    sonNetAylik = net;

    const sure = Number.isFinite(prim) && prim >= 0 ? sureHesapla(prim) : null;
    anaNetEl.textContent = tl(net);
    anaAltEl.textContent = sure
      ? `30 günlük net · ${sure.gun} gün (${sure.ay}) toplam tahmini ${tl(yuvarla(net * (sure.gun / 30)))}`
      : prim < 600 && Number.isFinite(prim)
        ? '30 günlük ön hesap · 600 gün prim şartı karşılanmıyor'
        : '30 günlük net işsizlik ödeneği';

    const satirlar: [string, string][] = [
      ['4 aylık toplam brüt kazanç', tl(toplamKazanc)],
      ['Ortalama aylık brüt kazanç', tl(ortAylikBrut)],
      ['Günlük ortalama brüt kazanç', tl(gunlukOrt)],
      ['Günlük brüt ödenek (%40)', tl(gunlukOdenek)],
      ['Uygulanan brüt ödenek (30 gün)', tl(brut)],
      [`Damga vergisi (binde ${String(veri.damgaOrani).replace('.', ',')})`, `−${tl(damga)}`],
      ['Tavan uygulandı mı?', tavanAsildi ? 'Evet (%80 sınırı uygulandı)' : 'Hayır'],
      ['Brüt / Net üst sınır (%80 tavan)', `${tl(tavanBrut)} / ${tl(tavanNet)}`],
      ['Prim gününe göre ödenek süresi', sure ? `${sure.gun} gün (${sure.ay})` : 'En az 600 gün gerekir'],
    ];
    dokumEl.replaceChildren(
      ...satirlar.flatMap(([k, v]) => {
        const dt = document.createElement('dt');
        dt.textContent = k;
        const dd = document.createElement('dd');
        dd.className = 'num';
        dd.textContent = v;
        return [dt, dd];
      }),
    );

    if (Number.isFinite(prim) && prim >= 0) {
      sureInput.value = String(prim);
      sureGuncelle();
    }
  }

  donemSel.addEventListener('change', () => {
    ozelWrap.hidden = donemSel.value !== 'ozel';
    tutarHesapla();
  });
  ozelAsgari.addEventListener('input', tutarHesapla);
  ayInputs.forEach((el) => el.addEventListener('input', tutarHesapla));
  gunInput.addEventListener('input', tutarHesapla);
  primInput.addEventListener('input', tutarHesapla);

  kok.querySelector('[data-doldur-asgari]')?.addEventListener('click', () => {
    const a = aktifAsgari();
    if (Number.isFinite(a) && a > 0) {
      ayInputs.forEach((el) => { el.value = formatGirdi(a); });
      gunInput.value = '120';
      tutarHesapla();
    }
  });
  kok.querySelector('[data-doldur-tavan]')?.addEventListener('click', () => {
    const a = aktifAsgari();
    if (Number.isFinite(a) && a > 0) {
      const yuksek = Math.round((a * 2.5) / 100) * 100;
      ayInputs.forEach((el) => { el.value = formatGirdi(yuksek); });
      gunInput.value = '120';
      tutarHesapla();
    }
  });
  kok.querySelector('[data-temizle]')?.addEventListener('click', () => {
    ayInputs.forEach((el) => { el.value = ''; });
    anaNetEl.textContent = '—';
    anaAltEl.textContent = '4 aylık brüt ücretleri girin veya “Asgari ücretle doldur” düğmesini kullanın.';
    dokumEl.replaceChildren();
    hataEl.hidden = true;
    sonNetAylik = 0;
  });

  // --- Bölüm 2: Çıkış kodu ---
  const kodInput = kok.querySelector<HTMLInputElement>('#is-kod')!;
  const kodSonuc = kok.querySelector<HTMLElement>('[data-kod-sonuc]')!;
  function kodKontrol() {
    const raw = kodInput.value.replace(/\D/g, '').slice(0, 2);
    if (!raw) {
      kodSonuc.dataset.durum = '';
      kodSonuc.textContent = 'Bir SGK işten çıkış kodu girin veya aşağıdan seçin.';
      return;
    }
    const norm = raw.padStart(2, '0');
    const kayit = CIKIS_KODLARI.find((c) => c.kod === norm);
    if (!kayit) {
      kodSonuc.dataset.durum = 'incele';
      kodSonuc.replaceChildren();
      const s = document.createElement('strong');
      s.textContent = `Kod ${norm}: Listede doğrudan eşleşme bulunamadı.`;
      const p = document.createElement('p');
      p.textContent = 'Resmî işten ayrılış bildirgenizdeki kodu kontrol edin ve kesin değerlendirme için İŞKUR’a danışın.';
      kodSonuc.append(s, p);
      return;
    }
    kodSonuc.dataset.durum = kayit.durum;
    const baslik = kayit.durum === 'evet'
      ? `Kod ${kayit.kod} — İşsizlik ödeneğine hak kazanabilirsiniz`
      : `Kod ${kayit.kod} — Bu koda göre hak kazanılamaz`;
    kodSonuc.replaceChildren();
    const s = document.createElement('strong');
    s.textContent = baslik;
    const p1 = document.createElement('p');
    p1.textContent = kayit.aciklama;
    kodSonuc.append(s, p1);
    if (kayit.not) {
      const p2 = document.createElement('p');
      p2.textContent = kayit.not;
      kodSonuc.append(p2);
    }
    if (kayit.durum === 'evet') {
      const p3 = document.createElement('p');
      p3.textContent = 'Hatırlatma: Son 120 gün kesintisiz hizmet akdi ve son 3 yılda en az 600 prim günü şartlarıyla 30 gün içinde İŞKUR/e-Devlet üzerinden başvuru gerekir.';
      kodSonuc.append(p3);
    }
  }
  kodInput.addEventListener('input', kodKontrol);
  kok.querySelectorAll<HTMLButtonElement>('[data-kod-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      kodInput.value = btn.dataset.kodSec || '';
      kodKontrol();
    });
  });

  // --- Bölüm 3: Süre ---
  sureInput.addEventListener('input', () => {
    primInput.value = sureInput.value;
    sureGuncelle();
    tutarHesapla();
  });
  kok.querySelectorAll<HTMLButtonElement>('[data-sure-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sureInput.value = btn.dataset.sureSec || '';
      primInput.value = sureInput.value;
      sureGuncelle();
      tutarHesapla();
    });
  });

  // İlk çizim
  tutarHesapla();
  kodKontrol();
}
