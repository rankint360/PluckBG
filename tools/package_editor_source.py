"""Package current adapter sources after cache versioning; the full static site stays in Git."""
from pathlib import Path
import zipfile
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist'
names=['engine.js','ai-worker.js','replica.js','replica.css','cloudflare-generation.js','editor-bootstrap.js','boot.css','media/asset-map.js','fonts/OFL.txt','vendor/jszip-3.10.2.mjs','vendor/JSZip-LICENSE.markdown']
with zipfile.ZipFile(D/'editor-source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for path in [*[D/name for name in names],*list((D/'studio').glob('*')),*list((D/'vendor').glob('designtemplate.reference-*.js')),*list(D.glob('template-presets.*.js'))]:
  if path.is_file():z.write(path,path.relative_to(D))
 z.writestr('README.txt','PluckBG independent adapter sources. Full static media, source patches, backend, tests and license notices: https://github.com/rankint360/PluckBG . IMG.LY background-removal1.7.0 uses AGPL-3.0: https://github.com/imgly/background-removal-js . Reference assets retain their owners notices. Official JSZip3.10.2 license included.')
print('Packaged current editor source')
