export const gunlukAraclar = [
  { id: 'yuzde', baslik: 'Yüzde ve oran hesaplama', aciklama: 'Bir sayının yüzdesini, yüzde artışını ve iki sayı arasındaki oranı bulun.' },
  { id: 'kdv', baslik: 'KDV hesaplama', aciklama: 'KDV dâhil veya hariç tutarı ve vergi tutarını ayrı ayrı hesaplayın.' },
  { id: 'tarih-farki', baslik: 'İki tarih arası gün hesabı', aciklama: 'İki takvim tarihi arasındaki farkı gün ve hafta olarak bulun.' },
  { id: 'vki', baslik: 'Vücut kitle indeksi hesaplama', aciklama: 'Yetişkinler için DSÖ vücut kitle indeksini boy ve kilodan hesaplayın.' },
  { id: 'kelime-sayaci', baslik: 'Kelime ve karakter sayacı', aciklama: 'Kelime, karakter, vuruş ve okuma süresini hesaplayın. Harf, rakam ve noktalama dökümünü inceleyin.' },
  { id: 'kus-dili', baslik: 'Kuş dili dönüştürücü', aciklama: 'Türkçe metni ünlülerin tekrarlanmasına dayanan kuş dili oyununa dönüştürün.' },
  { id: 'osmanlica', baslik: 'Osmanlı harflerine aktarma', aciklama: 'Latin harfli Türkçe metni Osmanlı alfabesiyle yazılmış yaklaşık bir metne dönüştürün.' },
  { id: 'ip-adresim', baslik: 'IP adresim nedir?', aciklama: '657.com.tr’ye görünen genel IPv4 veya IPv6 adresinizi öğrenin.' },
  { id: 'md5-sha1', baslik: 'MD5, SHA-1 ve SHA-2 özet hesaplama', aciklama: 'UTF-8 metnin MD5, SHA-1, SHA-256 ve SHA-512 özetini tarayıcıda hesaplayın.' },
  { id: 'rastgele-sayi', baslik: 'Rastgele sayı üretici', aciklama: 'Seçtiğiniz aralıktan tekrarlı veya tekrarsız tam sayılar üretin.' },
] as const;

export const gunlukAracYolu = (id: string) => `/hesaplamalar/${id}/`;
