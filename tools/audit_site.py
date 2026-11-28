"""Audit every static HTML route and local resource reference, without network access."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote, urljoin
import json
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.refs=[]; self.title=False; self.widgets={}
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='title': self.title=True
        if '-' in tag or tag in ('button','form','input','video','details'):
            self.widgets[tag]=self.widgets.get(tag,0)+1
        for key in ('href','src','poster'):
            if a.get(key): self.refs.append((tag,key,a[key]))
def main():
    missing={}; widgets={}; pages=[]; no_title=[]
    files={p.relative_to(DIST).as_posix() for p in DIST.rglob('*') if p.is_file()}
    resolved={}
    for f in sorted(DIST.rglob('*.html')):
        route='/'+f.relative_to(DIST).as_posix()
        if route.endswith('index.html'): route=route[:-10]
        p=Page()
        with f.open(encoding='utf-8') as stream:
            while chunk:=stream.read(32768):p.feed(chunk)
        p.close();pages.append(route)
        if not p.title:no_title.append(route)
        for k,v in p.widgets.items():widgets[k]=widgets.get(k,0)+v
        for tag,key,ref in p.refs:
            u=urlsplit(urljoin('https://local.invalid'+route,ref))
            if u.netloc!='local.invalid' or u.scheme!='https':continue
            path=unquote(u.path).lstrip('/')
            if u.path not in resolved:
                prefix=(path.rstrip('/')+'/') if path else ''
                encoded=u.path.lstrip('/').rstrip('/')
                resolved[u.path]=any(c in files for c in (path,prefix+'index.html',(encoded+'/index.html') if encoded else 'index.html'))
            if resolved[u.path]:continue
            is_page=key=='href' and not Path(u.path).suffix.lower() in ('.css','.js','.ico','.png','.jpg','.svg','.woff','.woff2')
            item=missing.setdefault(u.path,{'references':0,'examples':[],'kind':'page' if is_page else 'asset'})
            item['references']+=1
            if len(item['examples'])<3:item['examples'].append(route)
    report={'html_pages':len(pages),'missing_local_targets':missing,'missing_title':no_title,'widget_instances':widgets,
            'scope':'Static route/resource audit of all HTML. Does not execute widgets or verify external resources.'}
    target=ROOT/'tests/static-audit.json';target.parent.mkdir(exist_ok=True)
    target.write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'html_pages':len(pages),'missing_targets':len(missing),'missing_title':len(no_title),'report':str(target)}))
if __name__=='__main__':main()
