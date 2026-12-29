'use strict';
const { createHmac, timingSafeEqual, randomUUID } = require('node:crypto');

// Yalnız sıralama servisinin imzaladığı, kısa ömürlü adları kabul et.
function oyuncu(bilet) {
  const key = process.env.DUELLO_AD_ANAHTARI;
  if (!key || key.length < 32 || typeof bilet !== 'string' || bilet.length > 800) return null;
  const i = bilet.lastIndexOf('.');
  if (i < 0 || !/^[a-f0-9]{64}$/.test(bilet.slice(i+1))) return null;
  const metin = bilet.slice(0,i);
  const imza = createHmac('sha256',key).update(metin).digest();
  if (!timingSafeEqual(imza,Buffer.from(bilet.slice(i+1),'hex'))) return null;
  try {
    const [id,ad,son] = JSON.parse(metin);
    if (son > Date.now()/1000 && typeof ad === 'string' && /^[a-f0-9]{64}$/.test(id)) return {id,ad};
  } catch {}
  return null;
}

function meydanKur(app, rooms) {
  const liste = new Map(), davetler = new Map(), bekle = new Map();
  function sil(davet, mesaj) {
    davetler.delete(davet.hedef);
    const oda = rooms.get(davet.code);
    if (oda && mesaj) oda.chat.push({name:'Sistem',avatar:'ℹ️',text:mesaj,at:Date.now()});
  }
  function temizle() {
    const now = Date.now();
    for (const [id,p] of liste) if (p.son < now) liste.delete(id);
    for (const [id,t] of bekle) if (t < now) bekle.delete(id);
    for (const d of davetler.values()) {
      const oda = rooms.get(d.code);
      if (!oda || oda.status !== 'waiting' || !oda.players.has(oda.hostId)) sil(d);
      else if (d.son < now) sil(d, 'Meydan okuma süresi doldu.');
    }
  }
  setInterval(temizle, 10000).unref();
  app.post('/api/cevrimici', (req,res) => {
    res.setHeader('Cache-Control','no-store');
    const p = oyuncu(req.body?.bilet);
    if (!p) return res.status(401).json({error:'Sıralama adı doğrulanamadı.'});
    temizle();
    const d = davetler.get(p.id);
    if (d && (req.body.reddet === d.code || req.body.gizle)) sil(d, 'Meydan okuma reddedildi.');
    if (req.body.gizle) {
      liste.delete(p.id);
      return res.json({oyuncular:[]});
    }
    const onceki = liste.get(p.id);
    liste.set(p.id, {ad:p.ad, kod:onceki?.kod || randomUUID(), son:Date.now()+35000});
    const oyuncular = [];
    if (req.body.lobi) {
      for (const [id,u] of liste) if (id !== p.id && !davetler.has(id)) oyuncular.push({ad:u.ad,kod:u.kod});
    }
    const davet = davetler.get(p.id);
    res.json({oyuncular, davet:davet && {ad:davet.ad, code:davet.code, sure:davet.sure}});
  });
  function gonder(p,kod,oda) {
    temizle();
    const bulunan = [...liste].find(([,u])=>u.kod===kod);
    if (!p || !bulunan || !liste.has(p.id) || bulunan[0]===p.id) return 'Oyuncu artık müsait değil.';
    const hedef = bulunan[0];
    if (bekle.has(p.id) || davetler.has(hedef) || davetler.has(p.id)) return 'Bekleyen bir davet var. Biraz sonra tekrar deneyin.';
    davetler.set(hedef,{hedef,ad:p.ad,code:oda.code,sure:oda.settings.durationSec,son:Date.now()+60000});
    bekle.set(p.id,Date.now()+30000);
    liste.delete(p.id);
    oda.meydan = {hedef, kurucu:p.id};
    oda.chat[0].text = bulunan[1].ad + ' adlı oyuncuya davet gönderildi. Yanıt süresi 60 saniye.';
    return null;
  }
  function katil(p,oda) {
    if (!p) return false;
    if (p.id===oda.meydan.kurucu) return true;
    if (p.id!==oda.meydan.hedef) return false;
    if (oda.meydan.kabul) return true;
    const d = davetler.get(p.id);
    if (!d || d.son < Date.now() || d.code!==oda.code) return false;
    sil(d);
    liste.delete(p.id);
    oda.meydan.kabul = true;
    return true;
  }
  return {gonder, katil, ayril: p => { if (p) liste.delete(p.id); }};
}
module.exports = {oyuncu, meydanKur};
