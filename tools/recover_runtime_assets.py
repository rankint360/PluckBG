"""Recover literal local asset references found in browser scripts and stylesheets."""
from pathlib import Path
import re,json,urllib.request,urllib.parse,concurrent.futures
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist'
pattern=re.compile(r'''["'](/[^\s"'${}+<>]+\.(?:svg|png|jpe?g|webp|gif|woff2?|ttf|cur|mp4)(?:\?[^\s"']*)?)["']''')
refs=set()
for p in D.rglob('*'):
    if p.suffix not in ('.css','.js'):continue
    content=p.read_text('utf8');refs.update(pattern.findall(content))
    refs.update(re.findall(r'''url\(\s*["']?(/[^\s)"'${}+<>]+\.(?:svg|png|jpe?g|webp|gif|woff2?|ttf|cur|mp4)(?:\?[^\s)"']*)?)["']?\s*\)''',content))
def recover(route):
    path=urllib.parse.urlsplit(route).path;target=D/path.lstrip('/')
    if target.exists():return None
    source='https://static.remove.bg/remove-bg-web/bc3a2140116e723bd635df3b5a453c470bcb6607/'+route[len('/_reference/'):] if route.startswith('/_reference/') else 'https://www.remove.bg'+route
    try:
        req=urllib.request.Request(source,headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req,timeout=25) as response:
            mime=response.headers.get('Content-Type','')
            if 'text/html' in mime:raise ValueError('Source returned HTML instead of asset')
            data=response.read()
        target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
        return {'path':path,'source':source,'bytes':len(data),'state':'recovered'}
    except Exception as error:return {'path':path,'source':source,'state':'unresolved','error':str(error)}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=[x for x in pool.map(recover,sorted(refs)) if x]
previous=json.loads((ROOT/'tests/runtime-assets.json').read_text('utf8')) if (ROOT/'tests/runtime-assets.json').exists() else {}
(ROOT/'tests/runtime-assets.json').write_text(json.dumps({'scope':'Literal asset paths in scripts/styles; dynamic URLs and external assets are not exhaustively tested','results':previous.get('results',[])+results},indent=2)+'\n',encoding='utf8')
print(json.dumps(results))
