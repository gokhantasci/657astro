// Soru açıklamalarının gösterimi. Açıklama metni, soru ilk yazıldığındaki şık harfini söyler; şıklar ise her
// gösterimde karışır. Doğru şıkkın yeni harfi bilinir ve düzeltilir. Öbür şıkların ilk harfi veride yoktur:
// yanlış harf vermek yerine harfsiz anlatılır. Metindeki ham <br> ve <b> etiketleri de burada temizlenir.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ETIKETLER = /^\s*(İlgili madde|Hükmün özü|Neden doğru|Nerede karışır|Aklınızda kalsın|Temel Kural|Kural|Dikkat edilmesi gereken ayrım|İlgili çeldirici)\s*:/;

/** Düz metin açıklama: şık harfleri gösterilen sıraya göre düzeltilmiş, ham etiketler atılmış. Satır sonları korunur. */
export function aciklamaMetni(ham: string, dogruHarf: string): string {
  let t = String(ham ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?b>/gi, '')
    .replace(/(\S)(?=(?:Hükmün özü|Neden doğru|Nerede karışır|Aklın(?:ız)?da kalsın)\s*:)/g, '$1 ')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/(\d\.)\s*\n\s*(?=\p{Ll})/gu, '$1 ');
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
  return t.replace(/Aklında kalsın(?=\s*:)/g, 'Aklınızda kalsın').trim();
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
