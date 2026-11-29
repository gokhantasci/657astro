export const saglikAraclari = [
  { id: 'gebelik-haftasi', baslik: 'Gebelik haftası ve tahmini doğum tarihi', aciklama: 'Son adet başlangıcına göre gebelik haftasını ve 40. haftanın tamamlanacağı tarihi bulun.' },
  { id: 'gunluk-kalori-ihtiyaci', baslik: 'Günlük kalori ihtiyacı hesaplama', aciklama: 'Yetişkinlerde dinlenme enerjisini ve hareket düzeyine göre günlük enerji harcamasını tahmin edin.' },
  { id: 'gunluk-su-ihtiyaci', baslik: 'Günlük su ihtiyacı referansı', aciklama: 'Yetişkinler için içecekleri ve yiyecekleri kapsayan toplam su alımı referansını görün.' },
  { id: 'kan-grubu', baslik: 'Bebeğin olası kan gruplarını hesaplama', aciklama: 'Anne ve babanın kan gruplarına göre standart ABO ve Rh kalıtımında olası grupları görün.' },
  { id: 'sigara-maliyeti', baslik: 'Sigara maliyeti hesaplama', aciklama: 'Paket fiyatından günlük, aylık, yıllık ve seçtiğiniz geçmiş dönemin tahmini harcamasını bulun.' },
  { id: 'vucut-kan-hacmi', baslik: 'Vücut kan hacmi hesaplama', aciklama: 'Yetişkinlerde boy ve ağırlıktan Nadler formülüyle toplam kan hacmini tahmin edin.' },
] as const;

export type SaglikAracId = typeof saglikAraclari[number]['id'];
export const saglikAraciMi = (id: string): id is SaglikAracId => saglikAraclari.some(arac => arac.id === id);
