const duzlestir = (metin) => metin.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[*_]/g, '');

export const soruKaliplari = [
  { id: 'dogrudan', ad: 'Doğrudan soru', ipucu: 'Mevzuat dayanağını bir kez belirtin. Kurumu, işlemi veya yetkiyi doğrudan soru cümlesine yerleştirin.', ornek: '1 sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi m.8 hükmüne göre, aşağıdakilerden hangisi **Personel ve Prensipler Genel Müdürlüğünün görevleri** arasında yer alır?' },
  { id: 'olumsuz', ad: 'Olumsuz kök', ipucu: 'Aynı türden seçenekler kullanın. Yalnızca bir seçenek sorulan koşulun dışında kalsın.', ornek: '[Mevzuat] hükmüne göre, aşağıdakilerden hangisi [kurumun görevleri] arasında __yer almaz__?' },
  { id: 'oncul', ad: 'Numaralı öncüller', ipucu: 'I, II ve III öncüllerini ayrı satırlara yazın. Açıklamada her öncülün neden doğru veya yanlış olduğunu belirtin.', ornek: 'I. [Birinci önerme]\nII. [İkinci önerme]\nIII. [Üçüncü önerme]\n\n[Mevzuat] hükmüne göre, [konu] ile ilgili yukarıdakilerden hangileri doğrudur?' },
  { id: 'sirala', ad: 'Doğru–yanlış sıralaması', ipucu: 'Her şık aynı sayıda ve aynı sırada değerlendirme içersin. Önermelerin cevaplarını açıklamada tek tek gerekçelendirin.', ornek: 'I. [Birinci önerme]\nII. [İkinci önerme]\nIII. [Üçüncü önerme]\n\n[Mevzuat] hükmüne göre, [konu] ile ilgili öncüller doğru veya yanlış olarak değerlendirildiğinde sıralama hangisidir?' },
  { id: 'bosluk', ad: 'Boşluk doldurma', ipucu: 'Bağlamı ve gerekiyorsa öncül cümleyi önce verin. Birden çok boşlukta soruyu “sırasıyla” kurun ve seçeneklerde aynı sayıda unsur kullanın.', ornek: '[İşlemin bağlamını içeren öncül] - - - - .\n\n[Mevzuat] hükmüne göre, yukarıdaki cümlede boş bırakılan yere aşağıdakilerden hangisi gelmelidir?' },
  { id: 'sure', ad: 'Süre ve sınır', ipucu: 'Süreyi başlatan olayı ve hangi işlem için süre arandığını belirtin. Açıklamada varsa istisnayı da ayırın.', ornek: '[Mevzuat] hükmüne göre, [kararın tebliğinden] itibaren [işlem] için en geç kaç gün içinde başvurulabilir?' },
  { id: 'olay', ad: 'Olay veya metne dayalı soru', ipucu: 'Sonucu değiştiren olguları verin. Seçenekler aynı hukuki soruya cevap versin ve açıklama kuralın olaya uygulanışını anlatsın.', ornek: '[İşlem, tarih ve gerekiyorsa tarafın sıfatı.]\n\nBuna göre [mevzuat] uyarınca hangi merciye başvurulmalıdır?' },
];

/** @param {string} soru */
export function soruKaliplariniBelirle(soru) {
  const metin = duzlestir(soru);
  const oncul = /(?:^|\s)i[.)]\s[\s\S]+?(?:^|\s)ii[.)]\s/.test(metin);
  const kaliplar = [];
  if (/\b(?:yanlistir|degildir|yoktur|sayilmamistir|sayilmayan|bulunmaz|yer almaz|soylenemez)\b/.test(metin.slice(-250))) kaliplar.push('olumsuz');
  if (oncul) kaliplar.push(/dogru.{0,30}yanlis|yanlis.{0,30}dogru/.test(metin.slice(-240)) ? 'sirala' : 'oncul');
  if (/-\s+-\s+-\s+-|\(\s*\)|bos birakilan|bosluklara/.test(metin) || /\[_+\]/.test(soru)) kaliplar.push('bosluk');
  if (/kac\s+(?:(?:is|takvim)\s+)?(?:gun|ay|yil|saat|hafta)|ne kadar sure/.test(metin)) kaliplar.push('sure');
  if (/buna gore|bu (?:parcaya|olaya|duruma|bilgilere) gore/.test(metin)) kaliplar.push('olay');
  return kaliplar.length ? kaliplar : ['dogrudan'];
}

/** @param {string[]} siklar */
export function tekrarliSikVar(siklar) {
  const anahtarlar = siklar.map((sik) => sik.normalize('NFC').trim().replace(/\s+/g, ' ')).filter(Boolean);
  return new Set(anahtarlar).size < anahtarlar.length;
}

/** @param {string} soru @param {string[]} dogru @param {string[]} yanlis */
export function soruYazimNotlari(soru, dogru, yanlis) {
  const notlar = [];
  const metin = duzlestir(soru);
  if (/m\.\s*\d+[^(\n]*\([^)]+\)\s*(?:hukmune gore|uyarinca)|[“"][^”"\n]+sunlardir[”"]/.test(metin)) {
    notlar.push('Başlığı parantezde veya tırnakta tekrarlamak yerine kurumun adını ya da işlemi doğrudan soruya taşıyın.');
  }
  const bosluklar = soru.match(/-\s+-\s+-\s+-|\[_+\]/g) ?? [];
  if (bosluklar.length > 1 && !metin.includes('sirasiyla')) notlar.push('Birden fazla boşluk için “sırasıyla” ifadesini kullanın.');
  if (tekrarliSikVar([...dogru, ...yanlis])) notlar.push('Tekrarlanan veya doğru ve yanlış alanlarında ortak olan seçenekleri ayırın.');
  if (dogru.length === 0 || yanlis.length < 4) notlar.push('Beş şıklı görünüm için bir doğru ve birbirinden farklı dört yanlış seçenek gerekir.');
  return notlar;
}
