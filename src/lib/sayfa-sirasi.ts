// Canlı sayaç erişilemezse son doğrulanmış sıralamayı kullan (21.12.2026).
export const sonSira = [
  ['/yargilamagideri/', 'Yargılama Gideri'],
  ['/kesinlesme/', 'Kesinleşme'],
  ['/araclar/', 'Araçlar'],
  ['/emekli-memur-maas-hesaplama/', 'Emekli Maaşı'],
  ['/sozlesmeli-memur-maas-hesaplama/', 'Sözleşmeli Maaşı'],
  ['/bolum/teftis/', 'Teftiş'],
  ['/enflasyon-farki-hesaplama-robotu/', 'Enflasyon Farkı'],
  ['/yazilar/', 'Yazılar'],
  ['/cikmis-mulakat-sorulari/', 'Mülakat Soruları'],
  ['/bolum/hesaplamalar/', 'Hesaplamalar'],
  ['/tuketici-hakem-heyeti-raportoru-maasi-2026/', 'Raportör Maaşı'],
  ['/memur-maas-hesaplama/', 'Memur Maaşı']
];
export const adlar = new Map<string,string>(sonSira.map(([url,ad]) => [url,ad]));
adlar.set('/kurum-haberleri/','Kurum Duyuruları');
adlar.set('/kurum-haberleri/duyurular/','Resmî kurum duyuruları');
adlar.set('/kurum-haberleri/x/','Kurum X gönderileri');
adlar.set('/x-haberleri/','X haberleri');
export function ad(url:string) {
  return adlar.get(url) ?? decodeURIComponent(url.split('/').filter(Boolean).pop() ?? '').replaceAll('-', ' ')
    .replace(/(^| )\p{L}/gu, c=>c.toLocaleUpperCase('tr-TR'));
}
export async function sayfaSirasi(donem = 'toplam'):Promise<Map<string,number>> {
  const url = '/_657-servis/api/okunma/siralama?donem=' + encodeURIComponent(donem);
  const resp = await fetch(url,{signal:AbortSignal.timeout(7000)});
  if (!resp.ok) throw Error('Sayaç alınamadı');
  const {okunmalar} = await resp.json();
  const sayilar = new Map<string, number>();
  for (const {path,sayi} of okunmalar) {
    if (typeof path !== 'string' || !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/$/.test(path) || path==='/tum-sayfalar/' || !Number.isSafeInteger(sayi) || sayi < 1) continue;
    sayilar.set(path,sayi);
  }
  return new Map([...sayilar].sort(([a,x],[b,y])=>y-x || a.localeCompare(b,'tr')));
}
