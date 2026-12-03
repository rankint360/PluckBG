"""Keep cookie controls without replaying reference visitor metadata or tracking claims."""
from pathlib import Path
from html.parser import HTMLParser
import re,json,html
ROOT=Path(__file__).resolve().parents[1]
class Tag(HTMLParser):
 def handle_starttag(self,tag,attrs):self.attrs=dict(attrs)
count=0
for p in (ROOT/'dist').rglob('*.html'):
 source=p.read_text('utf8')
 def fix(match):
  parser=Tag();parser.feed(match[0]);props=json.loads(parser.attrs['data-vue-props'])
  props.update(ip='',country='',hotjarEnabled=False,consentShareSites=[],cookiePolicyVersion='2026-12-03-pluckbg')
  t=json.loads(props['t']);t['header']='Privacy choices';t['consent']='PluckBG processes images on your device. Optional analytics and advertising tracking are disabled. Only your cookie preference is saved.';t['eu_consent']=t['consent'];t['essential']['description']='Stores only site preferences. PluckBG does not require an account or payment.';props['t']=json.dumps(t,separators=(',',':'))
  return re.sub(r'data-vue-props=([\"\']).*?\1',lambda m:'data-vue-props="'+html.escape(json.dumps(props,separators=(',',':')),quote=True)+'"',match[0])
 updated=re.sub(r'<div\b[^>]*data-vue-file=[\"\']\./cookies\.vue[\"\'][^>]*>',fix,source)
 if updated!=source:
  pending=p.with_suffix('.html.pending');pending.write_text(updated,encoding='utf8');pending.replace(p);count+=1
print('Sanitized cookie component metadata in',count,'pages')
