// F, Q ve E klavye "adım adım" dersleri: her adım bir yeni tuş ekler ve öncekileri tekrar ettirir.
// Öğretim sırası MEB "Mesleki Klavye Uygulamaları 9 (Adalet)" materyalindeki sırayı izler; alıştırmalar burada üretilir.
import type { Ders } from './onparmak-ders-akisi';
import { KLAVYE_E, type KlavyeDuzeni } from './klavye-analiz';

const ADIMLAR = ['ak', 'em', 'il', 'uy', 't', 'ü', 'ş', '.', ',', 'ı', 'r', 's', 'c', 'o', 'd', 'z', 'ç', 'n', 'ğ', 'v', 'b', 'g', 'h', 'ö', 'f', 'p', 'j', 'x', 'q', 'w'];
const ADIMLAR_Q = ['fj', 'dk', 'sl', 'aş', 'i', 'g', 'h', 'r', 'u', 'e', 'ı', 't', 'y', 'o', 'w', 'p', 'q', 'm', 'v', 'n', 'b', 'c', 'ö', 'x', 'ç', 'z', '.', ',', 'ğ', 'ü'];

/** E klavye (TS 13771): sıra tuş haritasından çıkar; önce temel sıranın parmak çiftleri, sonra üst ve alt sıra. */
function adimlarE() {
  const harfler = (satir: number) => KLAVYE_E[satir].filter(t => /^[a-zçğıöşü.,]$/.test(t.ch));
  const temel = harfler(2), ciftler: string[] = [], kullanilan = new Set<string>();
  for (const [sol, sag] of [[4, 6], [3, 7], [2, 8], [1, 9]]) {
    const cift = [sol, sag].map(p => temel.find(t => t.parmak === p)?.ch ?? '').join('');
    ciftler.push(cift);
    [...cift].forEach(h => kullanilan.add(h));
  }
  const kalan = [...temel, ...harfler(1), ...harfler(3)].map(t => t.ch).filter(h => !kullanilan.has(h));
  return [...ciftler, ...kalan];
}

const SOZLUK = ('ak ek kek kem ak aka kaka ama ana mama emek meme kama mek ele el il ile ilk kil kile elek ilmek kalem kale lale lila leke ekim imal mail alem amel ' +
  'kul kula yel yele yayla yulaf uyum uyku ayak yakalı kulak mum mutlu yemek yumak tel tat tam tatil talim etek etki tutum umut kutu temel yetki atik ' +
  'tül ütü üye ümit ütülü şal şule şimdi iş eş kuş yaş taş şaka şube şema ışık ılık kış kır kır sıra ısı taşı akıl kayıt ' +
  'rey ara ray yer iri kar tır tarla karar resim sera saat ses sis masa sakin selam cam can ceket cetvel cümle ece ' +
  'ok on oy kol yol okul olay orta dolu dal dil dede adalet dosya dilek zaman zarf kaz yaz yazı zemin mezun çay çam çiçek seçim üç ' +
  'an ne nar not inan sonuç kanun yeni için dağ yağmur ağaç doğru eğitim vakit vekil ev sevinç davet belge baba bilgi başvuru ' +
  'gün gelir görev bilgi hak hakim harç hukuk hasta öz ön önce öneri göz söz özet fikir fil defter taraf pazar kapı parmak pek ' +
  'jüri proje ajanda taksi ekstra qr web wifi').split(' ');

const nokta = (s: string) => s === '.' ? 'nokta' : s === ',' ? 'virgül' : s.toLocaleUpperCase('tr-TR');

function harfCalismasi(yeni: string[], eski: string[]) {
  const esler = yeni.length > 1 ? yeni : [yeni[0], ...eski.slice(-4).reverse()];
  const a = esler[0];
  return esler.slice(1).flatMap(b => [a.repeat(3), b.repeat(3), a + b + a, b + a + b, a + a + b, b + b + a]).join(' ');
}

export function adimDersleri(duzen: KlavyeDuzeni = 'f'): Ders[] {
  const adimlar = duzen === 'q' ? ADIMLAR_Q : duzen === 'e' ? adimlarE() : ADIMLAR;
  const bilinen: string[] = [];
  const dersler = adimlar.map((adim, i) => {
    const yeni = [...adim], eski = [...bilinen];
    bilinen.push(...yeni);
    const izin = new Set(bilinen);
    const kelimeler = [...new Set(SOZLUK.filter(k => [...k].every(h => izin.has(h))))];
    const yeniIceren = kelimeler.filter(k => yeni.some(h => k.includes(h)));
    const ek = adim === '.' || adim === ',' ? kelimeler.slice(-24).map((k, n) => n % 3 === 2 ? k + adim : k) : [];
    const sozcuk = (ek.length ? ek : [...yeniIceren, ...kelimeler.slice(-20)]).join(' ');
    const harf = harfCalismasi(yeni, eski);
    const seviyeler = [{ ad: 'Harf tekrarı', metin: harf }];
    // İlk adımlarda henüz sözcük çıkmaz; harf kümeleri aynı tuşlarla farklı sırada çalışılır.
    const kumeler = harf.split(' ');
    seviyeler.push(
      { ad: 'Sözcükler', metin: sozcuk || [...kumeler].reverse().join(' ') },
      { ad: 'Karışık tekrar', metin: sozcuk ? [...kelimeler].reverse().slice(0, 40).join(' ') + ' ' + kumeler.slice(0, 6).join(' ') : kumeler.map((_, n) => kumeler[(n * 5 + 2) % kumeler.length]).join(' ') },
    );
    return {
      id: `${duzen}-adim-${i + 1}`,
      duzen,
      baslik: `Adım ${i + 1}: ${yeni.map(nokta).join(' ve ')}`,
      aciklama: i === 0 ? 'Elleri temel sıraya koy. Ekrana bak, klavyeye bakma.' : 'Yeni tuşa uzan, parmağını temel sıraya geri getir.',
      tuslar: yeni.join(' '),
      seviyeler,
      grup: 31,
    } satisfies Ders;
  });
  // Araya tekrar dersleri: o ana kadar öğrenilen tuşlarla karışık sözcük.
  for (const [sonra, ad] of [[adimlar.length, 'Tüm tuşlar'], [20, 'İkinci ara'], [12, 'İlk ara'], [4, 'Temel sıra']] as const) {
    const tuslar = new Set(adimlar.slice(0, sonra).join(''));
    const kelimeler = [...new Set(SOZLUK.filter(k => [...k].every(h => tuslar.has(h))))];
    const kaynak = kelimeler.length >= 3 ? kelimeler : harfCalismasi([...adimlar.slice(0, sonra).join('')].slice(0, 6), []).split(' ');
    const tur = (kaydir: number) => kaynak.map((_, n) => kaynak[(n * 7 + kaydir) % kaynak.length]).slice(0, 40).join(' ');
    dersler.splice(sonra, 0, {
      id: `${duzen}-adim-tekrar-${sonra}`, duzen, baslik: `Tekrar: ${ad}`,
      aciklama: 'Yeni tuş yok. Öğrendiklerini karışık sırayla yaz.', tuslar: [...tuslar].join(' '),
      seviyeler: [0, 1, 2].map(n => ({ ad: `Tekrar ${n + 1}`, metin: tur(n * 3) })), grup: 31,
    });
  }
  return dersler;
}
