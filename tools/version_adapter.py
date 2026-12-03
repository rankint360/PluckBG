"""Version the adapter URL on every captured page so visitors receive repaired code."""
from pathlib import Path
import re,hashlib
ROOT=Path(__file__).resolve().parents[1]
media_map=ROOT/'dist/media/asset-map.js'
if media_map.exists():
    media_hash=hashlib.sha256(media_map.read_bytes()).hexdigest()[:12]
    studio=ROOT/'dist/studio/app.js';code=studio.read_text('utf8')
    code=re.sub(r'/media/asset-map\.js(?:\?v=[a-f0-9]+)?','/media/asset-map.js?v='+media_hash,code)
    studio.write_text(code,encoding='utf8')
worker_hash=hashlib.sha256((ROOT/'dist/ai-worker.js').read_bytes()).hexdigest()[:12]
for name in ('engine.js','studio/app.js'):
    path=ROOT/'dist'/name;source=path.read_text('utf8')
    updated=re.sub(r'''(["'])/ai-worker\.js(?:\?[^"']*)?(["'])''',lambda m:m[1]+'/ai-worker.js?v='+worker_hash+m[2],source)
    if updated!=source:path.write_text(updated,encoding='utf8')
VERSION=hashlib.sha256(b''.join((ROOT/'dist'/name).read_bytes() for name in ('engine.js','replica.js','replica.css','ai-worker.js','cloudflare-generation.js','studio/app.js','_reference/vite/assets/application-796ee0a1.js','editor-bootstrap.js','boot.css'))).hexdigest()[:12]
changed=0
for path in [*list((ROOT/'dist').rglob('*.html')),ROOT/'tests/engine-harness.html']:
    source=path.read_bytes().decode('utf8')
    updated=re.sub(r'(<script\b[^>]*src=[\"\'])/engine\.js(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+'/engine.js?v='+VERSION+m[2],source)
    updated=re.sub(r'(<script\b[^>]*src=[\"\'])(/_reference/vite/assets/application-796ee0a1\.js)(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+m[2]+'?v='+VERSION+m[3],updated)
    updated=re.sub(r'(<script\b[^>]*src=[\"\'])/replica\.js(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+'/replica.js?v='+VERSION+m[2],updated)
    updated=re.sub(r'(<link\b[^>]*href=[\"\'])/replica\.css(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+'/replica.css?v='+VERSION+m[2],updated)
    updated=re.sub(r'(data-editor-module=[\"\'])(/_reference/vite/assets/application-796ee0a1\.js)(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+m[2]+'?v='+VERSION+m[3],updated)
    for asset in ('editor-bootstrap.js','boot.css'):
        updated=re.sub(r'((?:src|href)=[\"\'])/'+re.escape(asset)+r'(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+'/'+asset+'?v='+VERSION+m[2],updated)
    if path.parent.name=='studio':
        updated=re.sub(r'(<script\b[^>]*src=[\"\'])(?:/studio/)?app\.js(?:\?[^\"\']*)?([\"\'])',lambda m:m[1]+'app.js?v='+VERSION+m[2],updated)
    updated=re.sub(r'''<meta\b[^>]*\bproperty=["']snowplow["'][^>]*>''','<meta property="snowplow" content=\'{"enabled":false,"custom_events_enabled":false}\'>',updated,flags=re.I)
    updated=re.sub(r'("hotjarEnabled"\s*:\s*)true',r'\1false',updated)
    if updated!=source:
        pending=path.with_suffix('.html.pending');pending.write_bytes(updated.encode('utf8'));pending.replace(path);changed+=1
print(f'Versioned adapter references in {changed} HTML files')
