"""Local-only test server with the deployable static directory as its origin root."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT/'dist'),**kwargs)
    def translate_path(self,path):
        if path.split('?')[0]=='/__tests__/engine.html':return str(ROOT/'tests/engine-harness.html')
        if path.split('?')[0]=='/__tests__/fixture.png':return str(ROOT/'tests/widget-fixture.png')
        return super().translate_path(path)
print('Local test server: http://127.0.0.1:4173/__tests__/engine.html',flush=True)
ThreadingHTTPServer(('127.0.0.1',4173),Handler).serve_forever()
