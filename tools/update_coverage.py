"""Refresh the public coverage directory and redistributable adapter source."""
from pathlib import Path
import json,html,zipfile
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist'
def main():
    p=D/'coverage.json';report=json.loads(p.read_text('utf8'))
    report['translated_versions']='Selected linked localized URLs captured; complete language sitemap not mirrored'
    report['validation']['verified']+=[]
    report['validation']['worker_lifecycle_tests']='7 passed: worker/session lifecycle, lazy HD, generated scene IDs and pending brush layers; mocked contracts'
    report['validation']['opaque_image_browser_test']='One opaque JPEG completed local worker inference, editor rendering and valid preview/HD PNG exports; not exhaustive quality validation'
    report['validation']['cloudflare_api_tests']='6 passed with mocked provider and storage contracts; no live inference'
    report['backend']={'provider':'Cloudflare Workers + Workers AI','url':'https://pluckbg-api.rankintelligence.workers.dev','state':'Deployed by owner; generation health enabled. Frontend connection validation recorded in STATUS.md','inference_enabled':True,'paid_removal_enabled':False,'privacy':'Only template scene descriptions are sent; uploaded images remain on device'}
    p.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    (ROOT/'tests/source-recovery.json').write_text(json.dumps(report.get('recovery_2026_11_28',[]),indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    items=''.join('<li><a href="'+html.escape(x['path'],quote=True)+'">'+html.escape(x['title'])+'</a> <small>'+html.escape(x['path'])+'</small></li>' for x in sorted(report['pages'],key=lambda x:x['path']))
    text='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Implementation coverage</title><link rel="stylesheet" href="/replica.css"><main class="replica-directory"><a href="/">Home</a> · <a href="/upload">Image editor</a><h1>Implementation coverage</h1>
<p>This independent site is not a verified 100% clone of remove.bg. Captured branding, reviews, pricing and legal documents describe the reference service.</p>
<p>COUNT source routes are captured. Route capture does not prove that every widget works. Local uploads, editable backgrounds and image downloads use an independent browser engine. AI model assets still download from external providers.</p>
<h2>Latest checks</h2><p>Seven editor, six backend and three generation HTTP contract tests passed. One opaque JPEG completed local AI inference, editor rendering and valid preview/HD PNG downloads. Photo search and applying one photo background passed locally. These checks do not establish every-widget or every-browser coverage. The independent photo catalog is bounded to 80 collections, rather than a live search of the reference library.</p>
<h2>Services</h2><p>Browser background removal uses IMG.LY on your device. Magic background generation sends the selected scene description to our independent Cloudflare Worker; your uploaded photo is not sent. Generation is subject to provider availability and a shared daily quota. Paid hosted removal remains disabled. Remove.bg accounts, billing, credits, email delivery, native plugins and private API services are not connected here.</p>
<h2>Unresolved source pages</h2><pre>FAILURES</pre><p>Translated language variants are incomplete. Some reference resources remain unavailable at their source. See the machine-readable report for exact scope.</p>
<p><a href="/coverage.json">Machine-readable coverage</a> · <a href="/editor-source.zip">Adapter source</a> · <a href="https://github.com/rankint360/PluckBG">Project and test records</a></p>
<h2>Page directory</h2><input id="filter" aria-label="Search captured pages" placeholder="Search captured pages"><ul id="pages">ITEMS</ul><script>document.getElementById('filter').oninput=e=>document.querySelectorAll('#pages li').forEach(li=>li.hidden=!li.textContent.toLowerCase().includes(e.target.value.toLowerCase()))</script></main></html>'''
    text=text.replace('COUNT',str(report['captured_pages'])).replace('FAILURES',html.escape(json.dumps(report['failed_pages'],indent=2))).replace('ITEMS',items)
    (D/'replica-coverage/index.html').write_text(text,encoding='utf8')
    with zipfile.ZipFile(D/'editor-source.zip','w',zipfile.ZIP_DEFLATED) as z:
        for f in [D/'engine.js',D/'ai-worker.js',D/'replica.js',D/'replica.css',D/'cloudflare-generation.js',D/'editor-bootstrap.js',D/'boot.css',D/'media/asset-map.js',D/'fonts/OFL.txt',D/'vendor/jszip-3.10.2.mjs',D/'vendor/JSZip-LICENSE.markdown',*list((D/'studio').glob('*'))]:
            if f.is_file():z.write(f,f.relative_to(D))
        z.writestr('README.txt','Independent browser adapter and fallback editor. IMG.LY background-removal 1.7.0 is AGPL-3.0; see https://github.com/imgly/background-removal-js. Reference assets retain their owners notices. Full project, backend source and verification records: https://github.com/rankint360/PluckBG')
    print('Updated coverage for',report['captured_pages'],'source routes')
if __name__=='__main__':main()
