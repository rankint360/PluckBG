"""Repair malformed captured links and recover explicitly referenced public assets."""
from pathlib import Path
import json,re,urllib.request,urllib.parse,concurrent.futures
ROOT=Path(__file__).resolve().parents[1];DIST=ROOT/'dist'
def decode(value):
    data=bytes.fromhex(value);return bytes(c^data[0] for c in data[1:]).decode('utf8')
def repair(path):
    source=path.read_text('utf8');text=source
    def email(m):
        try:return 'href="mailto:'+decode(m[1])+'"'
        except (ValueError,UnicodeError):return m[0]
    text=re.sub(r'href="/cdn-cgi/l/email-protection#([0-9a-fA-F]+)"',email,text)
    def email_text(m):
        try:return '<span>'+decode(m[1])+'</span>'
        except (ValueError,UnicodeError):return m[0]
    text=re.sub(r'<(?:a|span)[^>]*data-cfemail="([0-9a-fA-F]+)"[^>]*>.*?</(?:a|span)>',email_text,text)
    text=text.replace('href="canva.com"','href="https://www.canva.com/"').replace('href="remove.bg/pricing"','href="/pricing"').replace('href="remove.bg/upload"','href="/upload"').replace('href="team@remove.bg"','href="mailto:team@remove.bg"')
    text=text.replace('href="/blog/b/','href="/b/')
    text=re.sub(r'href="(/(?:windows-mac-linux|photoshop)/download[^\"]*)"',r'href="https://www.remove.bg\1"',text)
    if text!=source:path.write_text(text,encoding='utf8');return path.relative_to(DIST).as_posix()
def asset(item):
    route=item
    if (DIST/route.lstrip('/')).is_file():return {'path':route,'result':'already present'}
    for host in ('https://www.remove.bg','https://accounts.kaleido.ai'):
        try:
            req=urllib.request.Request(host+route,headers={'User-Agent':'Mozilla/5.0'})
            with urllib.request.urlopen(req,timeout=25) as r:
                if 'text/html' in r.headers.get('Content-Type',''):continue
                data=r.read()
            target=DIST/route.lstrip('/');target.parent.mkdir(parents=True,exist_ok=True)
            if route.endswith('.css'):
                def css_url(m):
                    value=m[1].strip('\"\' ')
                    return m[0] if value.startswith(('data:','#')) else 'url("'+urllib.parse.urljoin(host+route,value)+'")'
                data=re.sub(r'url\(([^)]+)\)',css_url,data.decode('utf8')).encode('utf8')
            target.write_bytes(data)
            return {'path':route,'source':host+route,'bytes':len(data),'result':'recovered'}
        except Exception as e:error=str(e)
    return {'path':route,'result':'unresolved','error':error}
def main():
    changed=[]
    for p in DIST.rglob('*.html'):
        result=repair(p)
        if result:changed.append(result)
    audit=json.loads((ROOT/'tests/static-audit.json').read_text('utf8'))
    targets=[p for p,v in audit['missing_local_targets'].items() if v['kind']=='asset']
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:assets=list(pool.map(asset,targets))
    previous=json.loads((ROOT/'tests/link-repairs.json').read_text('utf8')) if (ROOT/'tests/link-repairs.json').exists() else {}
    report={'changed_html_files':sorted(set(previous.get('changed_html_files',[])+changed)),'assets':previous.get('assets',[])+assets,'scope':'Malformed link and email decoding repairs; CSS resource URLs retain their source origin.'}
    (ROOT/'tests/link-repairs.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
    print(json.dumps({'changed_html_files':len(changed),'assets':assets}),flush=True)
if __name__=='__main__':main()
