from worker import *

def corrected():
    return dict(reference='104/B',category='657:temel',url=law['mevzuatUrl'],snapshot=law['surum'],
        active=False,confidence=None,provider={'selectedModel':'codex','mode':'manual-revision'},
        question='Bir memur, eşinin kız kardeşinin vefatı üzerine kurumuna izin başvurusunda bulunur. Personel birimi, yıllık izin hakkı kalmayan bu memurun talebini 657 sayılı Kanun uyarınca nasıl sonuçlandırmalıdır?',
        correct='Yıllık izin bakiyesine bakmadan yedi gün mazeret izni vermelidir.',
        wrong=['Yalnız kendi kardeşinin ölümü kapsama girdiğinden talebi reddetmelidir.',
               'Yıllık izni tükendiği için talebi aylıksız izin olarak değerlendirmelidir.',
               'Eşin yakınları için üç gün mazeret izni vermelidir.',
               'Babalık izniyle aynı süreyi uygulayarak on gün mazeret izni vermelidir.'],
        explanation='104/B eşin kardeşini de kapsar. İstek üzerine verilen yedi günlük izin yıllık izin bakiyesine bağlı değildir. Aynı fıkradaki on gün babalık iznine ilişkindir.')

def revise(c):
    q=corrected()
    if not complete(q) or gate([q])!=[True]:raise ValueError('invalid draft')
    c.execute('begin immediate')
    try:
        r=c.execute("""select a.id from jobs j join candidate a using(id) join audit h using(id)
          where rule='104/B' and a.status='REVISION' and a.rev=3 and h.rev=a.rev
          and h.stage='BLIND_FOLLOWUP' and json_extract(h.payload,'$.score')=42 and a.owner is null""").fetchone()
        if not r:return False
        c.execute("update candidate set status='WORK' where id=?",(r[0],))
        job=claim(c,r[0],'codex-gys-master')
        if not job:raise RuntimeError('lease')
        c.commit()
    finally:
        if c.in_transaction:c.rollback()
    checkpoint(c,job,'DRAFT_PENDING_INDEPENDENT_REVIEW',q,'HOLD')
    return True

if __name__=='__main__':
    c=db();inputs(c)
    if revise(c):audit_next(c)
    print([tuple(r) for r in c.execute("""select rule,a.status,a.rev,h.stage,json_extract(h.payload,'$.score')
      from jobs join candidate a using(id) join audit h using(id) where h.rev=a.rev""")])
