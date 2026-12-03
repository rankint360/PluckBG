"""Whole-payload metadata, media and asset audit; browser execution is separate."""
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import json,sys
ROOT=Path(__file__).resolve().parents[1];DIST=ROOT/'dist'
class Page(HTMLParser):
 def __init__(self):super().__init__();self.meta={};self.canonical=[];self.lang='';self.images=0;self.lazy=0;self.auto_video=0;self.title='';self.in_title=False;self.h1=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='html':self.lang=a.get('lang','')
  if tag=='title':self.in_title=True
  if tag=='h1':self.h1+=1
  if tag=='meta':self.meta[a.get('name',a.get('property',''))]=a.get('content','')
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href',''))
  if tag=='img':self.images+=1;self.lazy+=a.get('loading')=='lazy'
  if tag in ('video','p-video') and a.get('preload')=='auto':self.auto_video+=1
 def handle_endtag(self,tag):
  if tag=='title':self.in_title=False
 def handle_data(self,s):
  if self.in_title:self.title+=s
def audit():
 counts=Counter();examples={};titles=Counter();totals=Counter();routes=[]
 for f in sorted(DIST.rglob('*.html')):
  page=Page()
  with f.open(encoding='utf8') as stream:
   while chunk:=stream.read(32768):page.feed(chunk)
  path='/'+f.relative_to(DIST).as_posix().removesuffix('index.html');titles[page.title.strip()]+=1;routes.append(path)
  problems=[]
  if not page.title.strip():problems.append('missing_title')
  if not page.meta.get('description','').strip():problems.append('missing_description')
  if len(page.canonical)!=1 or not page.canonical[0].startswith('https://pluckbg.pages.dev/'):problems.append('invalid_canonical')
  if not page.lang:problems.append('missing_language')
  if 'width=device-width' not in page.meta.get('viewport',''):problems.append('missing_viewport')
  if page.meta.get('og:url') and not page.meta['og:url'].startswith('https://pluckbg.pages.dev/'):problems.append('relative_or_foreign_og_url')
  if page.auto_video:problems.append('eager_video')
  for issue in problems:
   counts[issue]+=1
   if len(examples.setdefault(issue,[]))<12:examples[issue].append(path)
  totals.update(images=page.images,lazy_images=page.lazy,html_bytes=f.stat().st_size)
 files=[f for f in DIST.rglob('*') if f.is_file()]
 return {'scope':'All static HTML metadata/media; not an exhaustive interactive widget/browser audit','html_pages':len(routes),'issues':dict(counts),'examples':examples,'totals':dict(totals),'duplicate_title_groups':sum(v>1 for v in titles.values()),'largest_assets':[{'path':f.relative_to(DIST).as_posix(),'bytes':f.stat().st_size} for f in sorted(files,key=lambda f:f.stat().st_size,reverse=True)[:12]]}
if __name__=='__main__':
 report=audit();name=sys.argv[1] if len(sys.argv)>1 else 'quality-audit.json';(ROOT/'tests'/name).write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k not in ('examples','largest_assets')}))
