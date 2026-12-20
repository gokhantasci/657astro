from inventory import *
import subprocess, shutil, tempfile, random
lawfile=ROOT/'public/dosyalar/gys-mevzuat/657.json'
law=json.loads(lawfile.read_text('utf8'))
sections={m['no']:m['fikralar'] for m in law['maddeler']}
pilot=P(__file__).with_name('pilot.json')
batch=json.loads(pilot.read_text('utf8'))
def paragraph(key):
    art,i=key.split('/')
    if not i.isdigit():
        part=sections[art][ord(i)-64]
        if not part.startswith(i+')'):raise ValueError('clause drift')
        return part
    # In this pinned snapshot some articles include the first paragraph on the heading line.
    if art in {'23','27','29','30','94','103'}:
        part=sections[art][int(i)-1]
        return part.split(' – ',1)[1] if i=='1' else part
    return sections[art][int(i)]
def draft(row):
    ref,rule,stem,*tail=row
    options=tail[:-1]
    random.Random(ref).shuffle(options)
    return dict(question=stem,options=options,category='657:temel',reference=rule,url=law['mevzuatUrl'],snapshot=law['surum'],correct=options.index(row[3]),explanation=row[-1],producer='codex',active=False)
def review():
    data=[]
    for row in batch:
        q=draft(row)
        data.append([q['question'],q['options'],q['reference'],[paragraph(x) for x in row[1].split(',')]])
    prompt="""Bağımsız hukuk soru denetçisisin. Verilen özgün senaryoları ve kamuya açık 657 madde metinlerini kullan. Her soruyu kör çöz. Birden çok doğru, zayıf çeldirici veya çelişki varsa belirt. Yalnız JSON dizi döndür, 10 satır giriş sırasıyla. Her eleman [sıfır tabanlı doğru seçenek indeksi veya -1, mevzuat 0-35, kök 0-25, çeldirici 0-25, yazım ve iz 0-15, kısa Türkçe gerekçe]. Kaynak 657 Devlet Memurları Kanunu, madde/fıkra her girdide. """+json.dumps(data,ensure_ascii=False)
    cli=shutil.which('claude.cmd')
    if any(k in os.environ for k in ['ANTHROPIC_API_KEY','ANTHROPIC_AUTH_TOKEN','ANTHROPIC_BASE_URL']):raise RuntimeError('API disabled')
    with tempfile.TemporaryDirectory() as d:
        auth=json.loads(subprocess.check_output([cli,'auth','status'],cwd=d))
        if auth.get('subscriptionType')!='pro' or auth.get('authMethod')!='claude.ai':raise RuntimeError('subscription only')
        r=subprocess.run([cli,'-p','--model','opus','--tools=','--no-session-persistence','--output-format','json','--setting-sources='],input=prompt,encoding='utf8',capture_output=True,cwd=d,timeout=300)
        if r.returncode:raise RuntimeError(r.stderr[:180] or r.stdout[:120])
        r=json.loads(r.stdout)
        if r.get('is_error'):raise RuntimeError('CLI failed')
        scores=json.loads(r['result'].strip().removeprefix(chr(96)*3+'json').strip(chr(96)+' \n'))
        assert len(scores)==10 and all(len(a)==6 and all(type(v)==int and 0<=v<=cap for v,cap in zip(a[1:5],[35,25,25,15])) for a in scores)
        info=dict(provider='Claude Pro',selected='opus',effective=list(r['modelUsage']),usageUSD=r.get('total_cost_usd'),billing='subscription; CLI estimate is not invoice',request=sha(prompt),batch=digest(pilot),scores=scores)
        (OUT/'review.json').write_text(json.dumps(info,ensure_ascii=False,indent=2),'utf8')
        print(info['effective'],[sum(a[1:5]) for a in scores])
if __name__=='__main__':
    if not (OUT/'review.json').exists():review()

