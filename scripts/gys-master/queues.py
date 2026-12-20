"""Read-only, versioned work queues. No actor impersonation, transitions or comment writes."""
import json, os, time, urllib.request, collections
from inventory import ROOT, OUT
from progress import stamp

PROJECTS={'dev657':('657','gys','subdomains','onparmak','dikte','barkod'),'devKickhex':('kickhex',)}
ENDPOINT='https://denetim.657.com.tr/api/v1/findings'
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args):return None

def pages(fetch,query=''):
    rows={}
    total=None
    page=0
    while True:
        page+=1
        data=fetch(f'?limit=100&page={page}'+query)
        size=data['pagination']['total']
        if type(size)!=int or size<0 or (total is not None and total!=size):
            raise ValueError('total changed')
        total=size
        block=data['findings']
        if len(block)!=min(100,total-len(rows)):raise ValueError('partial page')
        for f in block:
            if not f['id'] or f['id'] in rows:raise ValueError('duplicate')
            rows[f['id']]=f
        if len(rows)==total:return rows,page

def collect(reader):
    rows={}
    scopes={}
    for agent,projects in PROJECTS.items():
        fetch=reader(agent)
        all_rows,n=pages(fetch)
        scopes[agent]={'pages':n,'unique':len(all_rows),'filters':{}}
        for k,v in all_rows.items():
            if v['projectId'] not in projects:
                if k not in rows or rows[k]['projectId']!=v['projectId'] or rows[k]['version']!=v['version']:
                    raise ValueError('unexpected project')
                continue
            if k in rows:raise ValueError('scope conflict')
            rows[k]=v
        for project in projects:
            for status in ('OPEN','REOPENED'):
                check,p=pages(fetch,'&project_id='+project+'&status='+status)
                ids={k:v['version'] for k,v in all_rows.items() if v['projectId']==project and v['status']==status}
                if ids!={k:v['version'] for k,v in check.items()}:raise ValueError('filter changed')
                scopes[agent]['filters'][project+'/'+status]=[p,len(ids)]
    lanes={'independent':[],'rework':[],'owned':[],'available':[],'blocked':[]}
    for v in sorted(rows.values(),key=lambda r:(r['priority'],str(r['updatedAt']),r['id'])):
        status=v['status']
        if status in ('VERIFIED','WONT_FIX'):continue
        if status=='FIXED':lane='independent'
        elif status=='REOPENED':lane='rework'
        elif status=='OPEN' and not v.get('assignedAgentId'):lane='available'
        elif status in ('OPEN','IN_PROGRESS') and v.get('assignedAgentId'):lane='owned'
        else:lane='blocked'
        row={k:v.get(k) for k in ('id','projectId','priority','status','assignedAgentId','version','updatedAt')}
        row['link']='https://denetim.657.com.tr/findings/'+v['id']
        row['missing']=[k for k in ('resolutionSummary','changedFiles','testResults','commitSha') if not v.get(k)] if status=='FIXED' else []
        lanes[lane].append(row)
    return dict(at=stamp(time.time()),scopes=scopes,unique=len(rows),
        totals=dict(collections.Counter(r['status'] for r in rows.values())),lanes=lanes)

def refresh():
    secrets=json.loads((ROOT.parent/'.secrets/denetim-merkezi-credentials.json').read_text('utf-8-sig'))['agents']
    opener=urllib.request.build_opener(NoRedirect)
    def reader(agent):
        def fetch(query):
            req=urllib.request.Request(ENDPOINT+query,headers={'Authorization':'Bearer '+secrets[agent]['apiKey']})
            with opener.open(req,timeout=7) as response:return json.load(response)
        return fetch
    report=collect(reader)
    tmp=OUT/f'queues-{os.getpid()}.tmp'
    tmp.write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
    tmp.replace(OUT/'queues.json')
    return {k:len(v) for k,v in report['lanes'].items()}

if __name__=='__main__':print(refresh())
