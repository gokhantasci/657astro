// Instagram gönderisinin aynısını bağlı Facebook Sayfasına (657.com.tr) fotoğraf olarak gönderir.
// Instagram API'siyle yapılan paylaşımlar Meta'nın "Facebook'ta da paylaş" ayarını uygulamaz; bu yüzden ayrıca çağrılır.
// Aynı Sayfa token'ı (IG_TOKEN) kullanılır; token'da pages_manage_posts izni olmalıdır.
// Hata Instagram paylaşımını bozmaz: çağıran taraf yalnız uyarı basar.
const GRAPH = 'https://graph.facebook.com/v21.0';
const BEKLENEN_SAYFA = process.env.SAYFA_ADI || '657.com.tr';

async function g(yol, token, govde) {
  const r = await fetch(`${GRAPH}${yol}`, govde
    ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ...govde, access_token: token }) }
    : { headers: { Authorization: `Bearer ${token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Facebook ${yol}: ${j.error?.message || r.status}`);
  return j;
}

let sayfa;
async function sayfayiBul(token) {
  if (!sayfa) {
    const d = await g('/me?fields=id,name', token);
    if (d.name !== BEKLENEN_SAYFA) throw new Error(`Token "${d.name}" Sayfasına ait; beklenen "${BEKLENEN_SAYFA}". Facebook paylaşımı iptal edildi.`);
    sayfa = d.id;
  }
  return sayfa;
}

export async function facebookaGonder({ gorsel, mesaj }, token) {
  if (process.env.FB_KAPALI === '1') return null;
  const id = await sayfayiBul(token);
  return g(`/${id}/photos`, token, { url: gorsel, message: mesaj, published: 'true' });
}

// Sayfa hikâyesi: fotoğraf önce yayımlanmadan yüklenir, sonra hikâye olarak yayımlanır (Page Stories API).
export async function facebookaHikaye({ gorsel }, token) {
  if (process.env.FB_KAPALI === '1') return null;
  const id = await sayfayiBul(token);
  const foto = await g(`/${id}/photos`, token, { url: gorsel, published: 'false' });
  return g(`/${id}/photo_stories`, token, { photo_id: foto.id });
}

// Sayfadaki tüm gönderileri sayfalayarak listeler (yalnız okuma).
export async function sayfaGonderileri(token) {
  const id = await sayfayiBul(token);
  const out = [];
  let yol = `/${id}/posts?fields=id,created_time,message,permalink_url&limit=100`;
  while (yol) {
    const d = await g(yol, token);
    out.push(...(d.data || []));
    const n = d.paging?.next;
    yol = n ? n.replace(GRAPH, '') : null;
  }
  return out;
}

export async function gonderiSil(postId, token) {
  const r = await fetch(`${GRAPH}/${encodeURIComponent(postId)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`Silinemedi ${postId}: ${j.error?.message || r.status}`);
  return j;
}
