// Aramada "kesinlesme", "Kesinleşme" ve "KESİNLEŞME" aynı sonucu verir.
// Tarayıcı betiği de kullandığı için bağımlılıksız tutulur.
export const normalize = (value: string) =>
  value.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');

// Örnek soruları dizinlerdeki karşılıklarıyla eşleştir.
export function aramaMetni(q: string) {
  const metin = normalize(q.trim());
  if (/^thh ucret(leri|i)?\??$/.test(metin)) return 'thh ucret';
  if (/ (adliyesi nereye|hangi adliyeye) bagli\??$/.test(metin)) return 'yargi haritasi';
  return metin.replace(/\s+ne demek\??$/, '');
}
