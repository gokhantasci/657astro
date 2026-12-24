"""GYS mevzuat paketindeki genelge sayfalarını, resmî PDF'den doğrulanmış genelge Markdown'ından yeniler (K-1329).

Aynı PDF'nin (SHA-256) aynı sayfası kullanılır; harfsiz RapidOCR metni ("Arsiv", "Say1") kalkar.
Kullanım: python scripts/gys-genelge-metin-yenile.py [--yaz]
"""
import difflib,glob,html,json,re,sys
from pathlib import Path

KOK=Path(__file__).resolve().parents[1]
SADE=str.maketrans('çğıöşüâîûİI','cgiosuaiuii')
def duz(s):return re.findall(r'[a-z0-9]+',s.replace('İ','i').lower().translate(SADE))
def metin(md):
    md=re.sub(r'<div class="kaynak-sayfa-no".*?</div>','',md,flags=re.S)
    md=re.sub(r'^\|[\s:|-]+\|$','',md,flags=re.M)
    md=re.sub(r'!\[[^\]]*\]\([^)]*\)','',md);md=re.sub(r'<br\s*/?>',' ',md);md=re.sub(r'<[^>]+>','\n',md)
    md=re.sub(r'^#+\s*|^\|\s*|\s*\|$','',md,flags=re.M).replace('**','');md=re.sub(r'\s*\|\s*',' · ',md)
    md=html.unescape(re.sub(r'\\([\\`*\[\]_|.)+-])',r'\1',md))
    return [p for p in (re.sub(r'\s+',' ',x).strip() for x in re.split(r'\n\s*\n',md)) if p]

kaynak={}
for f in (KOK/'src/content/belgeler/genelge').glob('*.md'):
    s=f.read_text(encoding='utf-8');sha=re.search(r'sha256: "(\w+)"',s)[1]
    kaynak[sha]={int(n):g for n,g in re.findall(r'<section class="kaynak-sayfa" id="belge-sayfa-(\d+)"[^>]*>(.*?)</section>',s,re.S)}
sorun=0
for f in sorted((KOK/'public/dosyalar/gys-mevzuat').glob('adalet-genelge-*.json')):
    ham=f.read_text(encoding='utf-8');j=json.loads(ham);sayfalar=kaynak.get(j.get('pdfSha256'))
    if not sayfalar or not re.search('RapidOCR|genelge arşivindeki kontrol',j.get('metinEldeEtme','')):print('atlandı',f.name);continue
    oranlar=[]
    for m in j['maddeler']:
        n=int(m['id'].split('-')[1]);yeni=metin(sayfalar[n]);a,b=duz(' '.join(m['fikralar'])),duz(' '.join(yeni))
        oran=difflib.SequenceMatcher(None,' '.join(sorted(a)),' '.join(sorted(b)),autojunk=False).ratio() if len(a)<900 else len(set(a)&set(b))/max(1,len(set(a)|set(b)))
        oranlar.append((round(oran,2),n));m['fikralar']=yeni
    j['metinEldeEtme']="Adalet Bakanlığı resmî PDF'si; sayfa metni 657.com.tr genelge arşivindeki kontrol edilmiş metindir."
    print(f.name,len(oranlar),'sayfa, en düşük benzerlik',min(oranlar));sorun+=min(oranlar)[0]<.6
    if '--yaz' in sys.argv:
        f.write_text(json.dumps(j,ensure_ascii=False,indent=len(re.match(r'\{\s*',ham)[0])-2 or None)+('\n' if ham.endswith('\n') else ''),encoding='utf-8',newline='\n')
sys.exit(1 if sorun else 0)
