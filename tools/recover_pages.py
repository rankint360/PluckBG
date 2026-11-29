"""Retry failed public pages; retain source markup and disable private submissions.

Requires beautifulsoup4. Never overwrites the patched application bundle.
"""
from pathlib import Path
import json, urllib.request, urllib.parse, concurrent.futures,sys
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]; DIST=ROOT/'dist'
BASE='https://www.remove.bg'
STATIC='https://static.remove.bg/remove-bg-web/bc3a2140116e723bd635df3b5a453c470bcb6607/'
def get(url):
    request=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Accept-Language':'en-US,en;q=0.9'})
    with urllib.request.urlopen(request,timeout=35) as r:return r.read(),r.url,r.headers.get('Content-Type','')
def recover(item):
    url=item['url']
    try:
        raw,final,typ=get(url)
        if 'html' not in typ:raise ValueError('Expected HTML, got '+typ)
        soup=BeautifulSoup(raw,'html.parser')
        for e in soup.select('auth,meta[name="csrf-token"],meta[name="csrf-param"],link[rel="canonical"],link[rel="alternate"],link[rel="manifest"]'):e.decompose()
        for e in soup.find_all('script'):
            if not e.get('src','').startswith(STATIC):e.decompose()
        for e in soup.find_all('navbar'):
            for key in ('login-url','signup-url','account-url'):e[key]='/replica-account'
        for e in soup.find_all('meta'):
            if (e.get('name') or e.get('property'))=='snowplow':e['content']='{"enabled":false,"custom_events_enabled":false}'
            if e.get('name') in ('routes','upload-page:t'):
                try:
                    data=json.loads(e.get('content','{}'))
                    for k,v in list(data.items()):
                        if k in ('signup_url','login_url'):data[k]='/replica-account'
                        elif k in ('session_preferences_url','ipc_url','trust_tokens_url','images_url'):data[k]='/replica-service-disabled'
                        elif isinstance(v,str):data[k]=v.replace(BASE,'')
                    e['content']=json.dumps(data,ensure_ascii=False)
                except (ValueError,TypeError):pass
        for e in soup.find_all(True):
            for attr in list(e.attrs):
                if attr.startswith('on'):del e[attr]
            if e.name=='form':e['action']='#';e['data-replica-form']='true';e.attrs.pop('data-remote',None)
            if e.name=='a' and e.get('href','').startswith('https://accounts.kaleido.ai'):e['href']='/replica-account'
            for attr in ('src','href','poster'):
                value=e.get(attr,'')
                if isinstance(value,str) and value.startswith(STATIC):
                    relative=urllib.parse.urlsplit(value[len(STATIC):]).path
                    target=DIST/'_reference'/relative
                    if not target.exists():
                        try:target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(get(value)[0])
                        except Exception:pass
                    e[attr]='/_reference/'+value[len(STATIC):]
                elif attr=='href' and isinstance(value,str) and value.startswith(BASE):e[attr]=value[len(BASE):] or '/'
        text=str(soup).replace(STATIC,'/_reference/').replace(BASE+'/','/')
        text=text.replace('</head>','<link rel="stylesheet" href="/replica.css"><script src="/replica.js"></script><script src="/engine.js"></script></head>')
        text=text.replace('</body>','<div id="replica-notice">Independent replica · Free browser AI · <a href="/replica-coverage">Coverage &amp; limitations</a></div></body>')
        path=urllib.parse.urlsplit(url).path
        target=DIST/path.strip('/')/'index.html';target.parent.mkdir(parents=True,exist_ok=True);target.write_text(text,encoding='utf8')
        return {'path':path,'source':url,'final_source':final,'title':soup.title.get_text(' ',strip=True) if soup.title else ''}
    except Exception as e:return {'url':url,'error':str(e)}
def main():
    report=json.loads((DIST/'coverage.json').read_text('utf8'))
    results=[]
    targets=report['failed_pages']
    if '--linked' in sys.argv:
        audit=json.loads((ROOT/'tests/static-audit.json').read_text('utf8'))
        targets=[{'url':BASE+p} for p,v in audit['missing_local_targets'].items() if v['kind']=='page' and (p.startswith(('/de/','/es/','/sl/','/blog/')) or p in ('/dpa','/ipc'))]
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        for result in pool.map(recover,targets):results.append(result);print(json.dumps(result),flush=True)
    recovered=[r for r in results if 'path' in r]
    pages={r['path']:r for r in report['pages']};pages.update({r['path']:r for r in recovered})
    report['pages']=sorted(pages.values(),key=lambda r:r['path']);report['captured_pages']=len(pages)
    if '--linked' not in sys.argv:report['failed_pages']=[r for r in results if 'error' in r]
    report.setdefault('recovery_2026_11_28',[]).extend(results)
    (DIST/'coverage.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    (ROOT/'tests/source-recovery.json').write_text(json.dumps(report['recovery_2026_11_28'],indent=2,ensure_ascii=False)+'\n',encoding='utf8')
if __name__=='__main__':main()
