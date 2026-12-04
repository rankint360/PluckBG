"""Content-derived versions without invalidating unrelated page assets."""
from pathlib import Path
import re,hashlib,json,subprocess,time
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist'
git=['git','-c','safe.directory='+str(ROOT)]
def previous(path):
 result=subprocess.run(git+['show','HEAD:'+path],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
 return result.stdout if result.returncode==0 else b''
def digest(data):return hashlib.sha256(data).hexdigest()
worker_hash=digest((D/'ai-worker.js').read_bytes())[:12]
media=D/'media/asset-map.js';media_hash=digest(media.read_bytes())[:12] if media.exists() else None
for name in ('engine.js','studio/app.js'):
 p=D/name;s=p.read_text('utf8');u=re.sub(r'''(["'])/ai-worker\.js(?:\?[^"']*)?(["'])''',lambda m:m[1]+'/ai-worker.js?v='+worker_hash+m[2],s)
 if media_hash:u=re.sub(r'/media/asset-map\.js(?:\?v=[a-f0-9]+)?','/media/asset-map.js?v='+media_hash,u)
 if u!=s:p.write_text(u,encoding='utf8')
names=['engine.js','replica.js','replica.css','studio/app.js','studio/style.css','_reference/vite/assets/application-796ee0a1.js','editor-bootstrap.js','boot.css']
manifest=ROOT/'CACHE_VERSIONS.json'
old=json.loads(manifest.read_text('utf8'))['assets'] if manifest.exists() else {}
head_html='\n'.join(previous('dist/'+n).decode('utf8') for n in ('index.html','upload/index.html','studio/index.html'))
assets={}
for name in names:
 data=(D/name).read_bytes();sha=digest(data)
 if name in old:before=old[name]
 else:
  found=re.search(re.escape('/'+name)+r'\?v=([a-f0-9]+)',head_html)
  if not found and name.startswith('studio/'):found=re.search(r'\b'+re.escape(name.split('/')[-1])+r'\?v=([a-f0-9]+)',head_html)
  before={'sha256':digest(previous('dist/'+name)),'version':found[1] if found else None}
 version=before['version'] if sha==before['sha256'] else sha[:12]
 assets[name]={'sha256':sha,'version':version}
changed=0
for p in [*D.rglob('*.html'),ROOT/'tests/engine-harness.html']:
 source=p.read_text('utf8');updated=source
 for name,record in assets.items():
  paths=['/'+name]
  if p.parent.name=='studio' and name.startswith('studio/'):paths.append(name.split('/')[-1])
  for path in paths:
   updated=re.sub(r'''((?:src|href|data-editor-module)=["'])'''+re.escape(path)+r'''(?:\?[^"']*)?(["'])''',lambda m:m[1]+path+('?v='+record['version'] if record['version'] else '')+m[2],updated)
 updated=re.sub(r'''<meta\b[^>]*\bproperty=["']snowplow["'][^>]*>''','<meta property="snowplow" content=\'{"enabled":false,"custom_events_enabled":false}\'>',updated,flags=re.I)
 updated=re.sub(r'("hotjarEnabled"\s*:\s*)true',r'\1false',updated)
 if updated!=source:
  pending=p.with_suffix('.html.pending');pending.write_text(updated,encoding='utf8')
  for attempt in range(7):
   try:pending.replace(p);break
   except PermissionError:
    if attempt==6:raise
    time.sleep(.05*2**attempt)
  changed+=1
manifest.write_text(json.dumps({'schema_version':1,'scope':'Unchanged assets retain their existing content-derived cache key; changed assets use their own SHA-256 prefix.','assets':assets},indent=2)+'\n',encoding='utf8')
print('Versioned changed asset references in',changed,'HTML files')
