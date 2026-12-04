"""Inventory every static route's interactive component families before browser QA."""
from pathlib import Path
from html.parser import HTMLParser
from collections import defaultdict,Counter
import json
ROOT=Path(__file__).resolve().parents[1]
PRESENTATIONAL={'p-avatar','p-badge','p-container','p-grid','p-heading','p-subheading','p-image','p-spacer','p-wave-section','p-two-col-content','p-card','p-alert','p-curve','p-curve-small','p-dot','p-star','p-star-medium','p-star-small','p-triangle','p-spring','p-wiggly-line','interlink-band','testimonials','maintenance-mode-banner','alert-banner'}
NATIVE=set('html head title base link meta style body article section nav aside h1 h2 h3 h4 h5 h6 header footer address main p hr pre blockquote ol ul menu li dl dt dd figure figcaption div a em strong small s cite q dfn abbr ruby rt rp data time code var samp kbd sub sup i b u mark bdi bdo span br wbr ins del picture source img iframe embed object param video audio track map area table caption colgroup col tbody thead tfoot tr td th form label input button select datalist optgroup option textarea output progress meter fieldset legend details summary dialog script noscript template slot canvas svg path g use symbol rect circle ellipse line polygon polyline defs clippath text title lineargradient stop font center strike tt big xmp'.split())
class Page(HTMLParser):
 def __init__(self):super().__init__();self.families=Counter();self.code_depth=0
 def handle_starttag(self,tag,attrs):
  if tag in ('pre','code'):self.code_depth+=1
  if self.code_depth:return
  a=dict(attrs)
  if tag not in NATIVE and tag not in PRESENTATIONAL and not tag.endswith('-icon') and not tag.startswith('p-logo-'):self.families['component:'+tag]+=1
  if a.get('data-vue-file'):self.families['vue:'+a['data-vue-file']]+=1
  for controller in a.get('data-controller','').split():self.families['controller:'+controller]+=1
  if tag in ('form','details','select','video','audio'):self.families['native:'+tag]+=1
  if tag=='input':self.families['input:'+a.get('type','text')]+=1
  if tag=='button':self.families['native:button']+=1
 def handle_endtag(self,tag):
  if tag in ('pre','code'):self.code_depth=max(0,self.code_depth-1)
def main():
 families=defaultdict(lambda:{'instances':0,'routes':[]});pages=[]
 for p in sorted((ROOT/'dist').rglob('*.html')):
  route='/'+p.relative_to(ROOT/'dist').as_posix().removesuffix('index.html');page=Page();page.feed(p.read_text('utf8'))
  pages.append({'route':route,'families':sorted(page.families)})
  for family,count in page.families.items():families[family]['instances']+=count;families[family]['routes'].append(route)
 report={'date':'2026-12-03','scope':'All static HTML interactive families; inventory is not proof of runtime success. Repeated instances share component implementations.','html_pages':len(pages),'families':dict(sorted(families.items())),'pages':pages}
 (ROOT/'tests/widget-inventory.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
 print(json.dumps({'html_pages':len(pages),'families':{k:{'instances':v['instances'],'pages':len(v['routes']),'example':v['routes'][0]} for k,v in report['families'].items()}},indent=2))
if __name__=='__main__':main()
