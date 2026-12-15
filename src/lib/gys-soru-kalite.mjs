export const GYS_SEVIYELERI = new Set(['kolay', 'orta', 'zor', 'akademik', 'dip', 'belirsiz']);

export function gysAciklamaYerTutucuMu(aciklama) {
  const metin = String(aciklama ?? '').trim();
  return /^(?:Sonundaki .*artığı kaldırılmış açıklama\.?|Neden doğru:\s*(?:Doğru seçenek(?:te|teki)?|Doğru şık)\s*(?:\.{3}|…))$/iu.test(metin);
}

export function tebligatYonetmeligiYanlisKaynakMi(soru) {
  return soru.kanun === '7201'
    && /Tebligat Kanununun Uygulanmasına Dair Yönetmelik/i.test(soru.soru ?? '')
    && /[?&]MevzuatTur=1(?:&|$)/.test(soru.mevzuatUrl ?? '');
}
