"""Idempotent presentation, metadata and local-link repairs for this deployment."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import re,json,html,sys
from functools import lru_cache
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist';ORIGIN='https://pluckbg.pages.dev'
class Tags(HTMLParser):
 def __init__(self):super().__init__();self.attrs={}
 def handle_starttag(self,tag,attrs):self.attrs=dict(attrs)
@lru_cache(maxsize=20000)
def attrs(tag):p=Tags();p.feed(tag);return p.attrs
def meta(name,value,prop=False):return '<meta '+('property' if prop else 'name')+'="'+name+'" content="'+html.escape(value,quote=True)+'">'
@lru_cache(maxsize=None)
def exists(path):
 raw=path.lstrip('/');decoded=unquote(raw)
 return any((D/p).is_file() for p in (raw,decoded,raw.rstrip('/')+'/index.html',decoded.rstrip('/')+'/index.html'))
def main():
 counts={'pages_changed':0,'localized_links_repaired':0,'lazy_images_added':0,'videos_deferred':0};redirects=[]
 if (D/'_redirects').exists():
  redirects=[tuple(line.split()[:2]) for line in (D/'_redirects').read_text().splitlines() if len(line.split())==3]
 pages=[D/p for p in sys.argv[1:]] if len(sys.argv)>1 else sorted(D.rglob('*.html'))
 for ordinal,f in enumerate(pages,1):
  if ordinal%200==0:print('Repairing page',ordinal,flush=True)
  source=f.read_text(encoding='utf8');s=source;route='/'+f.relative_to(D).as_posix().removesuffix('index.html');route=route if route.endswith('/') or '.' in route.rsplit('/',1)[-1] else route+'/'
  title_match=re.search(r'<title[^>]*>(.*?)</title>',s,re.S|re.I);title=html.unescape(re.sub(r'\s+',' ',title_match[1]).strip()) if title_match else 'PluckBG'
  title=title.replace('remove.bg','PluckBG').replace('remove-bg','PluckBG').replace('Background Studio','PluckBG')
  if 'PluckBG' not in title:title+=' | PluckBG'
  s=re.sub(r'<title[^>]*>.*?</title>','<title>'+html.escape(title)+'</title>',s,flags=re.S|re.I)
  description=('Remove image backgrounds on your device and generate new scenes with PluckBG. No account required.' if route in ('/','/upload/','/uploads/','/studio/') else (title.removesuffix(' | PluckBG')+'. Explore this page on PluckBG, an independent browser image editor.'))[:300]
  noindex=route not in ('/','/upload/','/studio/','/api-independent/','/service-status/')
  def fix_meta(m):
   a=attrs(m[0]);key=a.get('name',a.get('property',''));content=a.get('content','')
   if key in ('description','og:description','twitter:description'):return ''
   if key in ('og:title','twitter:title','og:url','twitter:url','og:site_name','author','application-name','apple-mobile-web-app-title','robots'):return ''
   if key in ('naver-site-verification','google-site-verification','msvalidate.01'):return ''
   if key in ('configs','feature-flags','routes','user','upload-widget'):
    try:
     d=json.loads(content)
     if key=='configs':d['banner']=None
     if key=='feature-flags':d['sunset_announcement']=False
     if key=='routes':
      for k,v in list(d.items()):
       if isinstance(v,str) and v.startswith('/') and '.json' in v and not exists(urlsplit(v).path):
        if 'editor' in k:d[k]='/_reference/assets/locales/editor/en-f29dc47524d20754ea4cf201282a87467f8709ad0c288292814c1744f6b0c16c.json'
        else:d[k]='/_reference/assets/locales/en-0495591aff9451a37309a4fb827694fd020dde4edc4f0f026b86c47b13ad2b04.json'
     if isinstance(d,dict) and 'title' in d:d['title']=str(d['title']).replace('remove.bg','PluckBG')
     return meta(key,json.dumps(d,separators=(',',':'),ensure_ascii=False))
    except (ValueError,TypeError):pass
   return m[0]
  s=re.sub(r'<meta\b[^>]*>',fix_meta,s,flags=re.I)
  s=re.sub(r'<link\b[^>]*\brel=["\'](?:canonical|alternate)["\'][^>]*>','',s,flags=re.I)
  head='\n'.join([meta('description',description),meta('robots','noindex,follow' if noindex else 'index,follow'),meta('author','PluckBG'),meta('application-name','PluckBG'),meta('og:title',title,True),meta('og:description',description,True),meta('og:url',ORIGIN+route,True),meta('og:site_name','PluckBG',True),meta('twitter:title',title),meta('twitter:description',description),meta('twitter:url',ORIGIN+route),'<link rel="canonical" href="'+html.escape(ORIGIN+route,quote=True)+'">'])
  if not re.search(r'<meta\b[^>]*name=["\']viewport["\']',s,re.I):head+='\n'+meta('viewport','width=device-width, initial-scale=1')
  s=s.replace('</head>',head+'\n</head>',1) if '</head>' in s else s.replace('<main',head+'<main',1)
  s=re.sub(r'<alert-banner\b[^>]*>.*?</alert-banner>','',s,flags=re.S)
  s=re.sub(r'<noscript>\s*<img\b[^>]*(?:linkedin\.com/collect|facebook\.com/tr)[^>]*>\s*</noscript>','',s,flags=re.S|re.I)
  s=s.replace('https://fonts.googleapis.com/css?family=Poppins:700','https://fonts.googleapis.com/css?family=Poppins:700&amp;display=swap') if 'Poppins:700&amp;display=swap' not in s else s
  image_count=0
  def image(m):
   nonlocal image_count
   image_count+=1;tag=m[0];a=attrs(tag)
   extra=''
   if 'decoding' not in a:extra+=' decoding="async"'
   if image_count>3 and 'loading' not in a:extra+=' loading="lazy"';counts['lazy_images_added']+=1
   return re.sub(r'\s*/?>$',lambda n:extra+n[0],tag)
  s=re.sub(r'<img\b[^>]*>',image,s,flags=re.I)
  def video(m):
   t=m[0]
   if re.search(r'preload=["\']auto["\']',t):counts['videos_deferred']+=1;return re.sub(r'preload=["\']auto["\']','preload="metadata"',t)
   return t
  s=re.sub(r'<(?:p-video|video)\b[^>]*>',video,s,flags=re.I)
  def link(m):
   tag=m[0];a=attrs(tag);ref=a.get('href','');u=urlsplit(ref)
   if u.netloc or not u.path.startswith('/') or exists(u.path):return tag
   match=re.match(r'^/(?:de|es|sl)(/.*)?$',u.path)
   if not match:return tag
   target=match[1] or '/';target=target if exists(target) else '/replica-coverage/'
   counts['localized_links_repaired']+=1;redirects.append((u.path,target))
   return re.sub(r'\bhref=(["\']).*?\1','href="'+html.escape(target+(('?'+u.query) if u.query else '')+(('#'+u.fragment) if u.fragment else ''),quote=True)+'" hreflang="en"',tag,count=1)
  s=re.sub(r'<[\w:-]+\b[^>]*\bhref\s*=\s*["\'][^>]*>',link,s,flags=re.I)
  s=s.replace('/images/samples/combined/s5.jpg','/image-unavailable.svg')
  s=s.replace('Independent replica · Free browser AI · ','Independent replica · <a href="/studio/" data-lightweight>Lightweight editor</a> · ')
  s=re.sub(r'(<head\b[^>]*>)(.*?)(</head>)',lambda m:m[1]+re.sub(r'\n[ \t]*\n+','\n',m[2])+m[3],s,flags=re.S|re.I)
  if s!=source:
   pending=f.with_suffix('.html.pending');pending.write_bytes(s.encode('utf8'));pending.replace(f);counts['pages_changed']+=1
 (D/'_redirects').write_text('\n'.join(a+' '+b+' 302' for a,b in sorted(set(redirects)))+'\n',encoding='utf8')
 (ROOT/'tests/quality-repairs.json').write_text(json.dumps(counts,indent=2)+'\n');print(json.dumps(counts))
if __name__=='__main__':main()
