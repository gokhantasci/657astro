// Yalnız geliştirme sunucusunda. Önizleme gezinmelerini üretime göndermeyiz.
export function yerelOkunma() {
  const sayilar = new Map();
  const olaylar = new Map();
  const tarih = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Istanbul'});
  const baslangic = new Date().toISOString();
  return async function oku(req, res) {
    const yanit = (kod, veri) => {
      res.writeHead(kod, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
      res.end(JSON.stringify(veri));
    };
    if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return yanit(400, {});
    if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host && req.headers.origin !== 'https://' + req.headers.host) return yanit(403, {});
    let govde = '';
    try {
      for await (const parca of req) {
        govde += parca;
        if (govde.length > 2048) return yanit(413, {});
      }
      const {path,istekId}=JSON.parse(govde);
      if (typeof path !== 'string' || path.length>300 || !/^\/(?:[\w.%-]+\/)*$/.test(path) || path.includes('..') ||
          typeof istekId!=='string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(istekId)) return yanit(400,{});
      if (olaylar.has(istekId) && olaylar.get(istekId)!==path) return yanit(409,{});
      const gun=tarih.format(new Date());
      const kayit=sayilar.get(path) ?? {gun,bugun:0,sayi:0};
      if (kayit.gun!==gun) {kayit.gun=gun;kayit.bugun=0;}
      if (!olaylar.has(istekId)) {
        if (olaylar.size>=10000) olaylar.delete(olaylar.keys().next().value);
        olaylar.set(istekId,path);
        kayit.bugun++; kayit.sayi++;
        sayilar.set(path,kayit);
      }
      return yanit(200,{...kayit,baslangic,yerel:true});
    } catch {return yanit(400,{});}
  };
}
