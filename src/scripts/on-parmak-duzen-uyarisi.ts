// Bilgisayar başka klavye düzeninde kalınca kişi neden hep hatalı gördüğünü anlayamıyor:
// basılan fiziksel tuş ile çıkan harften düzen tanınır, art arda hatada da uyarılır.
type Duzen = 'q' | 'f';
const TUSLAR = [...'QWERTYUIOPASDFGHJKL'].map((h) => `Key${h}`);
const HARFLER: Record<Duzen, string> = { q: 'qwertyuıopasdfghjkl', f: 'fgğıodrnhpuieaütkml' };

let son: Duzen[] = [];
let yanlisSeri = 0, dogruSeri = 0;
let kutu: HTMLElement | null = null;
let kapatildi = false;

// Düzen uyarısı ancak son vuruşların %30'undan fazlası hatalıysa çıkar.
let vuruslar: boolean[] = [];
const cokHatali = () => vuruslar.length >= 10 && vuruslar.filter((dogru) => !dogru).length > vuruslar.length * 0.3;

const gizle = () => { kutu?.remove(); kutu = null; };

// Ekranda hangi düzen basılıysa o seçilidir; kayıtlı tercih başka bir bölümden değişmiş olabilir.
const DUGMELER = ['data-hd-kb', 'data-ky-kb', 'data-op-klavye-duzen', 'data-d-duzen', 'data-ht-kb'];
const DUGME = DUGMELER.map((a) => `[${a}]`).join(', ');
const sayfaDugmesi = (ek: string) => document.querySelector<HTMLElement>(DUGMELER.map((a) => `[${a}]${ek.replace('%', a)}`).join(', '));

function goster(metin: string, dugme?: [string, () => void]) {
  if (kapatildi) return;
  if (!kutu) {
    kutu = document.createElement('div');
    kutu.setAttribute('role', 'alert');
    kutu.dataset.opDuzenUyarisi = '';
    kutu.style.cssText = 'position:fixed;z-index:2000;top:10px;left:50%;transform:translateX(-50%);width:min(640px,calc(100vw - 24px));box-sizing:border-box;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 14px;border:2px solid #b3261e;border-radius:10px;background:#fff4f3;color:#410e0b;font-size:16px;font-weight:600;box-shadow:0 8px 24px rgb(0 0 0/.25)';
    document.body.append(kutu);
  }
  const yazi = document.createElement('span');
  yazi.style.flex = '1 1 260px';
  yazi.textContent = metin;
  const dugmeler = [...(dugme ? [dugme] : []), ['Kapat', () => { kapatildi = true; gizle(); }] as [string, () => void]].map(([ad, is]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = ad;
    b.style.cssText = 'min-height:40px;padding:6px 14px;border:1px solid #b3261e;border-radius:8px;background:#fff;color:#410e0b;font:inherit;cursor:pointer';
    b.addEventListener('click', is);
    return b;
  });
  kutu.replaceChildren(yazi, ...dugmeler);
}

export const duzenUyarisi = {
  // Sayfada düzen değiştirilince eski uyarı geçersiz kalır.
  tiklama(hedef: Element) {
    if (!hedef.closest(DUGME)) return;
    son = [];
    vuruslar = [];
    yanlisSeri = 0;
    gizle();
  },
  tus(e: KeyboardEvent, kayitli: string, degistir: (d: Duzen) => void, olculur: boolean) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    const i = TUSLAR.indexOf(e.code);
    if (i < 0) return;
    const harf = e.key.toLocaleLowerCase('tr-TR');
    const q = harf === HARFLER.q[i], f = harf === HARFLER.f[i];
    if (q === f) return;
    son = [...son, q ? 'q' as const : 'f' as const].slice(-6);
    const bulunan = son[son.length - 1];
    const basili = sayfaDugmesi('[aria-pressed="true"]');
    const secili = DUGMELER.map((a) => basili?.getAttribute(a)).find(Boolean) ?? kayitli;
    // Bilgisayarın düzeni sayfayla uyuştuysa kutu kalmaz.
    if (secili === bulunan) gizle();
    if ((secili === 'q' || secili === 'f') && secili !== bulunan && son.length >= 5 && son.every((d) => d === bulunan) && (!olculur || cokHatali())) {
      const ad = bulunan.toUpperCase();
      goster(`Bilgisayarınız ${ad} klavye düzeninde yazıyor, sayfada ${secili.toUpperCase()} seçili. Windows tuşu + Boşluk ile bilgisayarın düzenini değiştirin.`, [`Sayfayı ${ad} yap`, () => {
        const dugme = sayfaDugmesi(`[%="${bulunan}"]`);
        if (dugme) dugme.click(); else degistir(bulunan);
      }]);
    } else if (e.getModifierState?.('CapsLock') && harf !== e.key) {
      goster('Caps Lock açık görünüyor.');
    }
  },
  vurus(basilan: string, beklenen = 'boşluk') {
    vuruslar = [...vuruslar, basilan === beklenen].slice(-20);
    if (basilan === beklenen) {
      yanlisSeri = 0;
      if (++dogruSeri >= 5) gizle();
      return;
    }
    dogruSeri = 0;
    if (++yanlisSeri >= 8 && !kutu) goster(`Art arda hatalı basıyorsunuz: «${basilan}» bastınız, «${beklenen}» bekleniyordu. Bilgisayarın klavye düzenini (Windows tuşu + Boşluk) ve Caps Lock'u denetleyin.`);
  },
};
