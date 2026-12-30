// Bütün yazma alanlarını izler: yarım bırakılan deneme de geçmişe girer (mentör bunu görür),
// ölçüm tutmayan ekranlarda tuş hızları klon için kaydedilir, sessiz ekranlara tuş sesi verilir.
import { GECMIS_KAYIT_SINIRI } from '../lib/onparmak-gecmis-yedek';
import { tercihKaydet, tercihOku } from '../lib/onparmak-depo';
import { duzenUyarisi } from './on-parmak-duzen-uyarisi';
import { telemetriVuruslariKaydet } from '../lib/onparmak-telemetri';
import { sesProfiliOku, tusVurusSesiCal } from '../lib/onparmak-ses';
import { yazmaBaslangicKaydet, yerelKayitlariOku } from '../lib/onparmak-istatistik';

type Yuzey = { giris: string; kimlik: string; hedef?: string; ad: string; birikimli?: boolean; olcum?: boolean; ses?: boolean };
const YUZEYLER: Yuzey[] = [
  { giris: '[data-op-giris]', kimlik: 'klavye-calismasi:1', hedef: '[data-op-hedef]', ad: 'Klavye çalışması', birikimli: true },
  { giris: '[data-hd-giris]', kimlik: 'hemen-dene:1', hedef: '[data-hd-hedef]', ad: 'Hemen Dene', birikimli: true, olcum: true },
  { giris: '[data-ky-giris]', kimlik: 'kendinle-yaris:1', hedef: '[data-ky-hedef]', ad: 'Kendinle Yarış', birikimli: true, olcum: true },
  { giris: '#rmInput', kimlik: 'duello:1', hedef: '#rmPrompt', ad: 'Düello', birikimli: true, olcum: true, ses: true },
  { giris: '#htInput, #htCapture', kimlik: 'hiz-denemesi:1', ad: 'Hız Testi' },
  { giris: '[data-d-giris]', kimlik: 'ders-denemesi:1', ad: 'Ders' },
  { giris: '[data-oyun-giris]', kimlik: 'oyun-denemesi:1', ad: 'Oyun', ses: true },
];

// Metnin başına ya da kelime arasına kaçan fazladan boşluk sonraki bütün kelimeleri kaydırıp
// doğru yazılanı hatalı gösterir; hiçbir yazma alanı onu kabul etmez.
const YAZMA_ALANLARI = YUZEYLER.map((y) => y.giris).join(', ');
// Boşluk koruması yalnız yazılanın biriktiği kutularda: ders ve hız testi kutusu her tuşta boşalır.
const BIRIKIMLI = YUZEYLER.filter((y) => y.birikimli).map((y) => y.giris).join(', ');
document.addEventListener('beforeinput', (e) => {
  const alan = e.target as HTMLInputElement;
  if (e.data !== ' ' || !alan.matches?.(BIRIKIMLI)) return;
  const bas = alan.selectionStart ?? alan.value.length;
  if (bas === 0 || /\s/.test(alan.value[bas - 1] ?? '')) e.preventDefault();
}, true);

document.addEventListener('keydown', (e) => {
  const yuzey = YUZEYLER.find((y) => (e.target as Element).matches?.(y.giris));
  // Hedef metni olmayan alanlarda hata oranı ölçülemez; uyarı yalnız düzene bakar.
  if (yuzey) duzenUyarisi.tus(e, tercihOku().klavye, (klavye) => { tercihKaydet({ klavye }); location.reload(); }, Boolean(yuzey.hedef));
}, true);

document.addEventListener('click', (e) => duzenUyarisi.tiklama(e.target as Element), true);

type Vurus = { key: string; beklenen?: string; dtMs: number; dogru: boolean; sn: number };
type Oturum = { yuzey: Yuzey; alan: HTMLInputElement; basla: number; son: number; bas: string; kelime: number; harf: number; sayac: string; deger: string; hedef: string; vurus: Vurus[] };
let oturum: Oturum | null = null;

// Sayfanın kendi sayaç kaydı açıp açmadığı buradan anlaşılır.
const sonSayac = () => yerelKayitlariOku().at(-1)?.id ?? '';
const ilkKayit = () => { try { return JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]')[0]?.tarih ?? ''; } catch { return ''; } };

function kapat() {
  const o = oturum;
  oturum = null;
  if (!o || o.harf < 10) return;
  if (o.yuzey.olcum && o.vurus.length) telemetriVuruslariKaydet(localStorage, tercihOku().klavye, o.vurus);
  // "Bugün yazılan metin" kartları: sayacı kendisi artırmayan ekranlar ve yarım denemeler burada sayılır.
  if (sonSayac() === o.sayac) yazmaBaslangicKaydet(o.yuzey.kimlik);
  // Sayfa bu çalışmayı kendisi kaydettiyse ikinci kez yazılmaz.
  if (ilkKayit() !== o.bas) return;
  const yazilan = o.deger.split(/\s+/).filter(Boolean);
  const hedef = o.hedef.split(/\s+/).filter(Boolean);
  const olculebilir = o.yuzey.birikimli && hedef.length > 0;
  const kelime = olculebilir ? yazilan.length : o.kelime;
  if (kelime < 2) return;
  const dogru = olculebilir ? yazilan.filter((k, i) => k === hedef[i]).length : kelime;
  const sure = Math.max(1, Math.round((o.son - o.basla) / 1000));
  try {
    const liste = JSON.parse(localStorage.getItem('657:onparmak:gecmis') || '[]');
    liste.unshift({
      tarih: new Date().toISOString(), tur: 'deneme', grup: o.yuzey.ad, metin: 'Yarım bırakılan deneme', sure, gecenSn: sure,
      net: dogru, dogru, hatali: kelime - dogru, atlanan: 0, yazilanKelime: kelime, dks: Math.round((dogru * 60) / Math.max(10, sure)),
      // Kelime kelime temizlenen alanlarda doğruluk ölçülemez.
      ...(olculebilir ? { dogruluk: Math.round((100 * dogru) / kelime) } : {}), basarili: false, klavye: tercihOku().klavye,
    });
    localStorage.setItem('657:onparmak:gecmis', JSON.stringify(liste.slice(0, GECMIS_KAYIT_SINIRI)));
  } catch { /* depolama kapalı */ }
}

document.addEventListener('input', (olay) => {
  const alan = olay.target as HTMLInputElement;
  const yuzey = YUZEYLER.find((y) => alan.matches?.(y.giris));
  if (!yuzey) return;
  const simdi = performance.now();
  if (oturum && oturum.alan !== alan) kapat();
  oturum ??= { yuzey, alan, basla: simdi, son: simdi, bas: ilkKayit(), sayac: sonSayac(), kelime: 0, harf: 0, deger: '', hedef: '', vurus: [] };
  const o = oturum, v = alan.value;
  if (v.length > o.deger.length || (!yuzey.birikimli && v.length)) {
    o.harf++;
    const harf = v.at(-1)!;
    if (harf === ' ') o.kelime++;
    if (yuzey.hedef) o.hedef = document.querySelector(yuzey.hedef)?.textContent ?? o.hedef;
    const kelimeler = v.split(' ');
    const beklenen = o.hedef.split(/\s+/)[kelimeler.length - 1]?.[kelimeler.at(-1)!.length - 1];
    if (yuzey.olcum && beklenen) o.vurus.push({ key: harf, beklenen, dtMs: simdi - o.son, dogru: harf === beklenen, sn: Math.floor((simdi - o.basla) / 1000) });
    if (yuzey.hedef && o.hedef && harf !== ' ') duzenUyarisi.vurus(harf, beklenen);
    if (yuzey.ses && sesProfiliOku() !== 'kapali') tusVurusSesiCal(!beklenen || harf === beklenen, sesProfiliOku(), harf === ' ' ? 'bosluk' : 'normal');
  }
  o.deger = v;
  o.son = simdi;
}, true);

// Süre dolması, yeni metin, sayfadan ayrılma ya da uzun duraklama oturumu kapatır.
window.setInterval(() => {
  const o = oturum;
  if (!o) return;
  if (o.alan.disabled || !o.alan.isConnected || (o.yuzey.birikimli && !o.alan.value) || performance.now() - o.son > 30_000) kapat();
}, 500);
window.addEventListener('pagehide', kapat);
