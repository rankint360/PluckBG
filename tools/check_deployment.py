"""Read-only public release byte, compression, cache and API-health checks."""
from pathlib import Path
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
import json,gzip,hashlib,sys
ROOT=Path(__file__).resolve().parents[1]
BASE='https://pluckbg.pages.dev'
PATHS=['/engine.js','/replica.js','/replica.css','/cloudflare-generation.js','/_reference/vite/assets/application-796ee0a1.js','/vendor/jszip-3.10.2.mjs','/api-independent/','/service-status/']
PATHS+=['/editor-bootstrap.js','/boot.css','/studio/app.js','/media/asset-map.js']+['/fonts/'+p.name for p in (ROOT/'dist/fonts').glob('*.woff2')]
PATHS+=['/','/upload/','/studio/','/studio/style.css','/coverage.json','/replica-coverage/']
PATHS+=['/blog-archive.json','/blog/page/5/','/t/change-background/']
PATHS+=['/'+p.name for p in (ROOT/'dist').glob('template-presets.*.js')]
def check(path):
    request=Request(BASE+path,headers={'Accept-Encoding':'gzip','User-Agent':'PluckBG-owner-release-check'})
    with urlopen(request,timeout=30) as response:
        wire=response.read();encoding=response.headers.get('Content-Encoding','')
        body=gzip.decompress(wire) if encoding=='gzip' else wire
        local=ROOT/'dist'/path.lstrip('/')
        if path.endswith('/'):local=local/'index.html'
        return {'path':path,'status':response.status,'matches_local':body==local.read_bytes(),'sha256':hashlib.sha256(body).hexdigest(),'cache_control':response.headers.get('Cache-Control'),'content_encoding':encoding,'wire_bytes':len(wire),'decoded_bytes':len(body),'nosniff':response.headers.get('X-Content-Type-Options')}
with ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(check,PATHS))
api='https://pluckbg-api.rankintelligence.workers.dev'
with urlopen(Request(api+'/health',headers={'Origin':BASE,'User-Agent':'Mozilla/5.0 PluckBG-owner-release-check'}),timeout=20) as response:
    health={'status':response.status,'body':json.loads(response.read()),'allow_origin':response.headers.get('Access-Control-Allow-Origin')}
with urlopen(Request(api+'/v1/background',method='OPTIONS',headers={'Origin':BASE,'User-Agent':'Mozilla/5.0 PluckBG-owner-release-check','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}),timeout=20) as response:
    preflight={'status':response.status,'allow_origin':response.headers.get('Access-Control-Allow-Origin')}
report={'date':sys.argv[1] if len(sys.argv)>1 else '2026-12-02','origin':BASE,'scope':'Public bytes/cache/compression and nonbillable API health/CORS only; does not run provider inference or measure Core Web Vitals','files':results,'health':health,'preflight':preflight,'passed':all(r['matches_local'] and r['status']==200 for r in results) and health['body'].get('generation') is True and health['allow_origin']==BASE and preflight['status']==204}
(ROOT/'tests/deployment-quality.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps(report,indent=2))
