export {};
import { aracSorgulandi } from './arac-kullanim';

// Tarihte Bugün: Wikimedia/Wikipedia TR OnThisDay REST API + doğrulanmış Türk hukuk/Cumhuriyet tarihi yedeği

interface Olay {
  yil: number;
  metin: string;
  url?: string;
}

const YEREL_OLAYLAR: Record<string, Olay[]> = {
  '11-24': [
    { yil: 1928, metin: 'Millet Mektepleri Talimatnamesi yayımlandı; Gazi Mustafa Kemal Atatürk’e "Başöğretmen" unvanı verildi.' },
    { yil: 1934, metin: 'TBMM tarafından 2587 sayılı Kanunla Gazi Mustafa Kemal Paşa’ya "Atatürk" soyadı verildi.' },
    { yil: 1981, metin: '24 Kasım, Türkiye’de ilk kez resmî olarak "Öğretmenler Günü" olarak kutlandı.' },
  ],
  '10-29': [
    { yil: 1923, metin: 'Türkiye Büyük Millet Meclisi’nde Cumhuriyet ilan edildi; Mustafa Kemal Atatürk ilk Cumhurbaşkanı seçildi.' },
  ],
  '04-23': [
    { yil: 1920, metin: 'Türkiye Büyük Millet Meclisi Ankara’da açıldı; ulusal egemenlik ilkesi resmen ilan edildi.' },
  ],
  '07-14': [
    { yil: 1965, metin: '657 sayılı Devlet Memurları Kanunu TBMM tarafından kabul edildi.' },
  ],
  '01-20': [
    { yil: 1921, metin: 'Teşkilât-ı Esasiye Kanunu (1921 Anayasası) TBMM tarafından kabul edildi.' },
  ],
  '04-20': [
    { yil: 1924, metin: '491 sayılı 1924 Anayasası (Teşkilât-ı Esasiye Kanunu) kabul edildi.' },
  ],
};

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const root = document.querySelector<HTMLElement>('[data-tarihte-bugun]');
if (root) {
  const elAy = root.querySelector<HTMLSelectElement>('[data-tb-ay]')!;
  const elGun = root.querySelector<HTMLSelectElement>('[data-tb-gun]')!;
  const elBugunBtn = root.querySelector<HTMLButtonElement>('[data-tb-bugun]')!;
  const elBaslik = document.querySelector<HTMLElement>('[data-tb-baslik]');
  const elDurum = root.querySelector<HTMLElement>('[data-tb-durum]')!;
  const elOlaylar = root.querySelector<HTMLElement>('[data-tb-olaylar]')!;
  const elDogumlar = root.querySelector<HTMLElement>('[data-tb-dogumlar]')!;
  const elOlumler = root.querySelector<HTMLElement>('[data-tb-olumler]')!;

  function listeCiz(el: HTMLElement, items: Olay[], bosMetin: string) {
    if (!items.length) {
      const mesaj = document.createElement('p');
      mesaj.className = 'tb-bos';
      mesaj.textContent = bosMetin;
      el.replaceChildren(mesaj);
      return;
    }
    const liste = document.createElement('ul');
    liste.className = 'tb-liste';
    for (const item of items) {
      const satir = document.createElement('li');
      const yil = document.createElement('strong');
      yil.className = 'num';
      yil.textContent = String(item.yil);
      const metin = document.createElement('span');
      metin.textContent = item.metin;
      if (item.url && /^https:\/\/[a-z-]+\.wikipedia\.org\//i.test(item.url)) {
        const link = document.createElement('a');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Kaynak ↗';
        metin.append(' ', link);
      }
      satir.append(yil, metin);
      liste.append(satir);
    }
    el.replaceChildren(liste);
  }

  let istek: AbortController | undefined;

  async function yukle(ay: number, gun: number, kullaniciSecti: boolean) {
    istek?.abort();
    const yeniIstek = new AbortController();
    istek = yeniIstek;
    const mm = String(ay).padStart(2, '0');
    const dd = String(gun).padStart(2, '0');
    if (elBaslik) elBaslik.textContent = `${gun} ${AYLAR[ay - 1]} Tarihte Bugün`;
    elDurum.textContent = 'Doğrulanmış tarih kayıtları yükleniyor…';

    const yerel = YEREL_OLAYLAR[mm + '-' + dd] ?? [];
    if (yerel.length) listeCiz(elOlaylar, yerel, '');
    else elOlaylar.replaceChildren();
    elDogumlar.replaceChildren();
    elOlumler.replaceChildren();

    try {
      const r = await fetch('https://tr.wikipedia.org/api/rest_v1/feed/onthisday/all/' + mm + '/' + dd, {
        signal: AbortSignal.any([yeniIstek.signal, AbortSignal.timeout(8000)]),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      if (yeniIstek.signal.aborted) return;
      const mapItems = (arr: any[]): Olay[] =>
        (Array.isArray(arr) ? arr : [])
          .filter((x) => x && typeof x.year === 'number' && typeof x.text === 'string')
          .sort((a, b) => b.year - a.year)
          .slice(0, 20)
          .map((x) => ({
            yil: x.year,
            metin: x.text,
            url: x.pages?.[0]?.content_urls?.desktop?.page,
          }));
      const olaylar = mapItems(data.events);
      const gununOlaylari = [...yerel, ...(olaylar.length ? olaylar : mapItems(data.selected))];
      const dogumlar = mapItems(data.births);
      const olumler = mapItems(data.deaths);
      listeCiz(elOlaylar, gununOlaylari, 'Bu gün için kayıt bulunamadı.');
      listeCiz(elDogumlar, dogumlar, 'Bu gün için doğum kaydı bulunamadı.');
      listeCiz(elOlumler, olumler, 'Bu gün için vefat kaydı bulunamadı.');
      elDurum.textContent = `${gununOlaylari.length} olay · ${dogumlar.length} doğum · ${olumler.length} vefat kaydı (Kaynak: Vikipedi TR Arşivi)`;
      if (kullaniciSecti && (gununOlaylari.length || dogumlar.length || olumler.length)) aracSorgulandi([ay, gun]);
    } catch {
      if (yeniIstek.signal.aborted) return;
      listeCiz(elOlaylar, yerel, 'Canlı tarih servisine şu an ulaşılamadı; başka bir gün seçerek yeniden deneyebilirsiniz.');
      listeCiz(elDogumlar, [], 'Çevrimdışı modda doğum kayıtları gösterilemiyor.');
      listeCiz(elOlumler, [], 'Çevrimdışı modda vefat kayıtları gösterilemiyor.');
      if (kullaniciSecti && yerel.length) aracSorgulandi([ay, gun]);
      elDurum.textContent = yerel.length ? 'Yerel doğrulanmış tarih kayıtları gösteriliyor.' : 'Canlı tarih servisine ulaşılamadı.';
    }
  }

  function sorgula(kullaniciSecti: boolean) {
    const ay = Number(elAy.value);
    const sonGun = new Date(2024, ay, 0).getDate();
    const gun = Math.min(Number(elGun.value) || 1, sonGun);
    for (const option of elGun.options) option.disabled = Number(option.value) > sonGun;
    elGun.value = String(gun);
    void yukle(ay, gun, kullaniciSecti);
  }

  function buguneGit(kullaniciSecti: boolean) {
    const now = new Date();
    elAy.value = String(now.getMonth() + 1);
    elGun.value = String(now.getDate());
    sorgula(kullaniciSecti);
  }

  elAy.addEventListener('change', event => sorgula(event.isTrusted));
  elGun.addEventListener('change', event => sorgula(event.isTrusted));
  elBugunBtn.addEventListener('click', event => buguneGit(event.isTrusted));
  buguneGit(false);
}
