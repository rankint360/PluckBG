"""Bounded anonymous HTTP status audit of every static HTML route."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError,URLError
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor,as_completed
import json,time,sys,statistics
ROOT=Path(__file__).resolve().parents[1];DIST=ROOT/'dist';BASE=sys.argv[1] if len(sys.argv)>1 else 'https://pluckbg.pages.dev'
routes=[]
for f in DIST.rglob('*.html'):
 if f.name=='404.html':continue
 route='/'+f.relative_to(DIST).as_posix().removesuffix('index.html');routes.append(route)
def check(route):
 start=time.monotonic();url=BASE+quote(route,safe='/%')
 try:
  with urlopen(Request(url,method='HEAD',headers={'User-Agent':'Mozilla/5.0 PluckBG-owner-audit'}),timeout=20) as response:
   return {'route':route,'status':response.status,'seconds':round(time.monotonic()-start,3),'final_url':response.url}
 except HTTPError as e:return {'route':route,'status':e.code,'seconds':round(time.monotonic()-start,3)}
 except (URLError,TimeoutError,OSError) as e:return {'route':route,'error':str(e),'seconds':round(time.monotonic()-start,3)}
results=[]
with ThreadPoolExecutor(max_workers=6) as pool:
 futures=[pool.submit(check,r) for r in sorted(routes)]
 for i,f in enumerate(as_completed(futures),1):
  results.append(f.result())
  if i%200==0:print('Checked',i,'of',len(routes),flush=True)
failed=[r for r in results if r.get('status')!=200];times=sorted(r['seconds'] for r in results)
report={'date':'2026-12-02','origin':BASE,'scope':'Anonymous HEAD status checks for every static HTML route; metadata checked locally; does not execute widgets or establish Core Web Vitals','checked':len(results),'passed':len(results)-len(failed),'failed':len(failed),'failures':failed,'median_seconds':statistics.median(times),'p95_seconds':times[int(len(times)*.95)],'routes':sorted(results,key=lambda r:r['route'])}
target=ROOT/'tests/public-routes.json';target.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k not in ('routes','failures')}));print(json.dumps(failed[:15]))
