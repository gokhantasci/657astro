// Instagram kartlarında satır kırma. Genişlikler DejaVu Serif Bold ve DejaVu Sans Bold font dosyalarından alınmıştır
// (binde em, yukarı yuvarlanmış). Yayın makinesi (ubuntu) bu fontlarla çizer; yedek fontlar daha dar çıktığından taşma olmaz.
// Kalın genişlik kullanıldığı için normal ağırlıktaki metinlerde de güvenli taraftadır.
const TABLO = {
  serif: { 307: "'", 349: " ,.’‘·", 362: "j", 364: "|", 366: "/\\", 370: ":;", 380: "ilıî", 416: "-", 431: "f", 439: "!", 462: "t", 468: "IİÎ", 474: "()J[]", 500: "_`–°", 521: "\"", 523: "*", 527: "r", 563: "sş", 568: "z", 576: "“”", 582: "vy", 586: "?", 597: "x", 609: "cç", 625: "«»", 637: "e", 644: "{}", 648: "aâ", 667: "oö", 693: "k", 696: "$0123456789₺€", 700: "bdgpqğ", 704: "L", 710: "F", 714: "Y", 723: "SŞ", 728: "hnuüû", 730: "Z", 745: "T", 752: "P", 763: "E", 776: "AVXÂ", 796: "CÇ", 832: "R", 838: "#+<=>^~", 846: "B", 855: "GĞ", 861: "w", 868: "D", 870: "K", 872: "OQÖ", 873: "UÜÛ", 903: "&", 915: "N", 945: "H", 951: "%", 1000: "@—…", 1059: "m", 1107: "M", 1124: "W" },
  sans: { 307: "'", 343: "ijlıî", 349: " ", 366: "/\\|", 373: "IJİÎ", 380: ",.’‘·", 400: ":;", 416: "-", 436: "f", 457: "!", 458: "()[]", 479: "t", 494: "r", 500: "_`–°", 521: "\"", 523: "*", 581: "?", 583: "z", 593: "cç", 596: "sş", 638: "L", 646: "x«»", 652: "vy", 658: "“”", 666: "k", 675: "aâ", 679: "e", 683: "T", 684: "EF", 688: "oö", 696: "$0123456789₺€", 712: "hnu{}üû", 716: "bdgpqğ", 721: "SŞ", 725: "Y", 726: "Z", 733: "P", 734: "CÇ", 763: "B", 771: "RX", 774: "AVÂ", 775: "K", 813: "UÜÛ", 821: "GĞ", 831: "D", 837: "HN", 838: "#+<=>^~", 851: "OQÖ", 873: "&", 924: "w", 996: "M", 1000: "@—…", 1002: "%", 1042: "m", 1104: "W" },
};
const GENISLIK = Object.fromEntries(Object.entries(TABLO).map(([tur, gruplar]) =>
  [tur, new Map(Object.entries(gruplar).flatMap(([w, harfler]) => [...harfler].map(h => [h, Number(w)])))]));

export const olc = (metin, punto, tur = 'serif') =>
  [...String(metin)].reduce((t, h) => t + (GENISLIK[tur].get(h) ?? 1000), 0) * punto / 1000;

/** En uzun kelime bile satıra sığacak en büyük punto (istenen puntoyu aşmaz). */
export function sigacakPunto(metin, genislik, punto, tur = 'serif') {
  const enUzun = Math.max(0, ...String(metin).split(/\s+/).map(k => olc(k, punto, tur)));
  return enUzun > genislik ? Math.floor(punto * genislik / enUzun) : punto;
}

export function satirlaraBol(metin, genislik, punto, tur = 'serif') {
  const satirlar = [];
  let satir = '';
  for (const k of String(metin).split(/\s+/).filter(Boolean)) {
    const aday = satir ? `${satir} ${k}` : k;
    if (satir && olc(aday, punto, tur) > genislik) { satirlar.push(satir); satir = k; } else satir = aday;
  }
  if (satir) satirlar.push(satir);
  return satirlar;
}

/** Fazla satırları atar; son satır “…” ile birlikte genişliğe sığar. */
export function kirp(satirlar, enFazla, genislik, punto, tur = 'serif') {
  if (satirlar.length <= enFazla) return satirlar;
  const kalan = satirlar.slice(0, enFazla);
  let son = kalan[enFazla - 1].replace(/[\s.,;:]+$/, '');
  while (son.includes(' ') && olc(son + '…', punto, tur) > genislik) son = son.replace(/[\s.,;:]*\S+$/, '');
  while (son && olc(son + '…', punto, tur) > genislik) son = son.slice(0, -1);
  kalan[enFazla - 1] = son + '…';
  return kalan;
}
