"""Retry only failed public checks, retaining the first-pass evidence."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor
import json,time,sys
ROOT=Path(__file__).resolve().parents[1];p=ROOT/'tests/public-routes.json';d=json.loads(p.read_text('utf8'))
initial=d['failures'];history=d.setdefault('retry_history',[])
def check(row):
 route=row['route'];started=time.monotonic()
 try:
  with urlopen(Request(d['origin']+quote(route,safe='/%'),method='HEAD',headers={'User-Agent':'Mozilla/5.0 PluckBG-owner-audit'}),timeout=30) as response:
   return {'route':route,'status':response.status,'seconds':round(time.monotonic()-started,3),'final_url':response.url}
 except Exception as error:return {'route':route,'error':str(error),'seconds':round(time.monotonic()-started,3)}
with ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(check,initial))
history.append({'date':sys.argv[1] if len(sys.argv)>1 else None,'initial_failures':initial,'retried':len(initial),'results':results})
by_route={r['route']:r for r in d['routes']};by_route.update({r['route']:r for r in results});d['routes']=sorted(by_route.values(),key=lambda r:r['route']);d['failures']=[r for r in d['routes'] if r.get('status')!=200];d['failed']=len(d['failures']);d['passed']=d['checked']-d['failed']
if len(sys.argv)>1:d['date']=sys.argv[1]
d['timing_scope']='Original first-pass median/p95 retained; network HEAD timings, not Core Web Vitals.'
p.write_text(json.dumps(d,indent=2)+'\n',encoding='utf8');print(json.dumps({'retried':len(initial),'passed':d['passed'],'failed':d['failed'],'failures':d['failures']}))
