// Soru açıklamalarının gösterimi. Açıklama metni, soru ilk yazıldığındaki şık harfini söyler; şıklar ise her
// gösterimde karışır. Doğru şıkkın yeni harfi bilinir ve düzeltilir. Öbür şıkların ilk harfi veride yoktur:
// eşleşmesi doğrulanamayan harfli çeldirici blokları gösterilmez. Metne bağlı gerekçeler güncel harfi kullanır.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const CELDIRICI_BASLIK = /^(?:Diğer (?:seçenekler|şıklar)(?: neden (?:değil|yanlış))?|Yanlış (?:seçenek|şık) gerekçeleri|Çeldiriciler(?: neden yanlış)?|Nerede karışır|İlgili çeldirici)\s*[?:]/iu;
const CELDIRICI_HARFI = /(?:^|[.!?;]\s+)(?:[-•]\s*)?(?:\(?[A-F]\s*[).:\-,/]|[A-F](?=\s+\p{L}))\s*/u;
const BASLIK_ADLARI = 'İlgili madde|Hükmün özü|Neden doğru|Nerede karışır|Aklınızda kalsın|Aklında kalsın|Akılda kalsın|Temel Kural|Kural|Dikkat edilmesi gereken ayrım|İlgili çeldirici|Diğer (?:seçenekler|şıklar)(?: neden (?:değil|yanlış))?|Yanlış (?:seçenek|şık) gerekçeleri|Çeldiriciler(?: neden yanlış)?';
const ETIKETLER = new RegExp('^\\s*(' + BASLIK_ADLARI + ')\\s*[?:]\\s*', 'iu');
const SATIR_BASLIKLARI = new RegExp('[ \\t]+(?=(?:' + BASLIK_ADLARI + ')\\s*[?:])', 'giu');

type GerekceSorusu = {
  siklar: readonly { harf: string; metin: string; dogru: boolean }[];
  soru: { yanlisGerekceler?: Readonly<Record<string, string>> };
};

/** Sadece bu gösterimdeki yanlışlara, seçenek kimliği olarak tam metin üzerinden bağlanan gerekçeler. */
export function gorunenYanlisGerekceleri(item: GerekceSorusu): { harf: string; metin: string }[] {
  const kaynak = item.soru.yanlisGerekceler;
  if (!kaynak) return [];
  return item.siklar.flatMap((s) => {
    if (s.dogru || !Object.hasOwn(kaynak, s.metin)) return [];
    const metin = kaynak[s.metin]?.trim();
    return metin ? [{ harf: s.harf, metin }] : [];
  });
}

function eskiCeldiriciBloklariniAyir(metin: string): string {
  const satirlar = metin.split('\n');
  const cikti: string[] = [];
  for (let i = 0; i < satirlar.length; i++) {
    const baslik = CELDIRICI_BASLIK.exec(satirlar[i].trimStart());
    if (!baslik) { cikti.push(satirlar[i]); continue; }
    const bas = i;
    const ilkIcerik = satirlar[i].trimStart().slice(baslik[0].length).replace(/^\s*:?\s*/, '');
    while (i + 1 < satirlar.length && !ETIKETLER.test(satirlar[i + 1])) i++;
    const govde = [ilkIcerik, ...satirlar.slice(bas + 1, i + 1)];
    // Eski harflerin hangi metne ait olduğu saklanmadı. Tahmin edip yanlış şıkla bağlama.
    if (!govde.some((satir) => CELDIRICI_HARFI.test(satir.trimStart()))) cikti.push(...satirlar.slice(bas, i + 1));
  }
  return cikti.join('\n');
}

/** Düz metin açıklama: şık harfleri gösterilen sıraya göre düzeltilmiş, ham etiketler atılmış. Satır sonları korunur. */
export function aciklamaMetni(ham: string, dogruHarf: string): string {
  let t = String(ham ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?b>/gi, '')
    .replace(/(\S)(?=(?:Hükmün özü|Neden doğru|Nerede karışır|Aklın(?:ız)?da kalsın)\s*:)/g, '$1 ')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/(\d\.)\s*\n\s*(?=\p{Ll})/gu, '$1 ');
  t = eskiCeldiriciBloklariniAyir(t.replace(SATIR_BASLIKLARI, '\n'));
  const eski = (t.match(/Neden doğru:\s*([A-E]) (?:seçene|şık)/) ?? t.match(/[Dd]oğru (?:cevap|seçenek|yanıt|şık):?\s*([A-E])(?![\p{L}\d])/u))?.[1];
  const cumleBasi = (yer: number, metin: string) =>
    !yer || /[.!?:;\n]\s*$/.test(t.slice(0, yer)) ? metin[0].toLocaleUpperCase('tr-TR') + metin.slice(1) : metin;
  t = t.replace(
    /(?<![\p{L}\d])[A-E](?:(?:, | ve | ile |, ve )[A-E])+ (seçenek|şık)l[ae]r[ıi](n(?=[ıid])(?:[ıi]n)?)?/gu,
    (_m, ad: string, ek: string | undefined, yer: number) => {
      const tamlayan = /[ıi]n$/.test(ek ?? '');
      return cumleBasi(yer, ad === 'şık' ? `diğer şıklar${tamlayan ? 'ın' : ''}` : `diğer seçenekler${tamlayan ? 'in' : ''}`);
    }
  );
  t = t.replace(/(?<![\p{L}\d])([A-E]) (seçeneği|şıkkı)(\p{L}*)/gu, (_m, harf: string, ad: string, ek: string, yer: number) =>
    harf === eski ? `${dogruHarf} ${ad}${ek}` : cumleBasi(yer, `seçeneklerden biri${ek.replace(/ı/g, 'i').replace(/a/g, 'e')}`)
  );
  if (eski) t = t.replace(/([Dd]oğru (?:cevap|seçenek|yanıt|şık):?\s*)[A-E](?![\p{L}\d])/gu, (_m, on: string) => on + dogruHarf);
  return t.replace(/(?:Aklında|Akılda) kalsın(?=\s*:)/g, 'Aklınızda kalsın').trim();
}

/** Ekranda gösterilen açıklama: her satır bir paragraf, satır başı etiketleri kalın. */
export function aciklamaHtml(ham: string, dogruHarf: string): string {
  return aciklamaMetni(ham, dogruHarf)
    .split(/\n+/)
    .map((satir) => satir.trim())
    .filter(Boolean)
    .map((satir) => {
      const etiket = ETIKETLER.exec(satir);
      const govde = etiket ? `<strong>${esc(etiket[1])}:</strong> ${esc(satir.slice(etiket[0].length).trim())}` : esc(satir);
      return `<p class="gys-aciklama__metin">${govde}</p>`;
    })
    .join('');
}
