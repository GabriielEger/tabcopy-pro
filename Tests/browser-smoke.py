"""Real Chromium smoke, temporary profile, loopback pages only.
Linux: xvfb-run -a python Tests/browser-smoke.py
Requires Playwright and a Chromium executable permitting unpacked extensions.
Optional --headless: API smoke only, system clipboard availability may differ.
Does not test Windows AHK or native host.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import argparse, json, os
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--headless",action="store_true")
parser.add_argument("--cold",action="store_true",help="Force stop via CDP before each operation; verifies first message wakes worker.")
parser.add_argument("--chromium",default=os.environ.get("CHROMIUM","/usr/bin/chromium"))
args=parser.parse_args()

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type', 'text/html')
        self.end_headers()
        self.wfile.write(b'<html><title>TabCopy smoke</title><body>test</body></html>')
    def log_message(self, *args): pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
extension = Path(__file__).resolve().parents[1] / 'Extension'
version = json.loads((extension/'manifest.json').read_text())['version']
try:
    with TemporaryDirectory() as tmp, sync_playwright() as p:
        context = p.chromium.launch_persistent_context(tmp, executable_path=args.chromium, headless=args.headless, timeout=10000, ignore_default_args=['--disable-extensions'], args=[f'--disable-extensions-except={extension}',f'--load-extension={extension}','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run'])
        try:
            context.set_default_timeout(10000)
            worker = next((w for w in context.service_workers if w.url.startswith('chrome-extension://')), None)
            if worker is None:
                worker = context.wait_for_event('serviceworker', predicate=lambda w:w.url.startswith('chrome-extension://'),timeout=10000)
            assert worker.evaluate('chrome.runtime.getManifest().version') == version
            print('PASS extension loaded',flush=True)
            popup = context.new_page()
            popup.goto(worker.url.rsplit('/',1)[0]+'/popup.html')
            for i in range(3):
                page = context.new_page(); page.goto(f'{base}/{i}',wait_until='load')
            # Identify source by exact URLs, not the focus of automation UI.
            src = worker.evaluate('''async base=>{const t=(await chrome.tabs.query({})).filter(t=>[0,1,2].some(i=>t.url===base+'/'+i)).sort((a,b)=>a.index-b.index);if(t.length!==3||new Set(t.map(x=>x.windowId)).size!==1)throw Error('source fixture');return t.map(({id,index,windowId,url})=>({id,index,windowId,url}));}''',base)
            win = src[0]['windowId']
            dest = worker.evaluate("url=>chrome.windows.create({url,type:'normal',focused:false}).then(w=>w.id)",base+'/destination')
            worker.evaluate('''async s=>{await chrome.tabs.highlight({windowId:s[0].windowId,tabs:s.slice(0,2).map(t=>t.index)});const selected=await chrome.tabs.query({windowId:s[0].windowId,highlighted:true});if(selected.map(t=>t.id).sort().join(',')!==s.slice(0,2).map(t=>t.id).sort().join(','))throw Error('highlight mismatch');}''',src)
            cdp = context.new_cdp_session(popup) if args.cold else None
            worker_url = worker.url
            def send(op,window):
                global worker
                if cdp:
                    candidates = [t for t in cdp.send('Target.getTargets')['targetInfos'] if t['type']=='service_worker' and t['url']==worker_url]
                    assert len(candidates)==1, candidates
                    with context.expect_event('serviceworker', predicate=lambda w:w.url==worker_url, timeout=10000) as event:
                        result_close=cdp.send('Target.closeTarget',{'targetId':candidates[0]['targetId']})
                        assert result_close.get('success'), result_close
                        # No service-worker evaluate/ping before the actual user-equivalent message.
                        result=popup.evaluate("([operation,windowId])=>chrome.runtime.sendMessage({target:'worker',operation,windowId})",[op,window])
                    worker=event.value
                    print('PASS cold restart',op,flush=True)
                else:
                    result=popup.evaluate("([operation,windowId])=>chrome.runtime.sendMessage({target:'worker',operation,windowId})",[op,window])
                assert result['ok'],result
                return result
            def dest_urls():
                return worker.evaluate('win=>chrome.tabs.query({windowId:win}).then(t=>t.sort((a,b)=>a.index-b.index).map(t=>t.pendingUrl||t.url))',dest)
            send('copy-tabs',win); send('paste-tabs',dest)
            assert dest_urls()[1:]==[t['url'] for t in src[:2]],dest_urls()
            print('PASS copy/paste, exact order',flush=True)
            # Copy does not close source. Re-highlight for cut.
            worker.evaluate('s=>chrome.tabs.highlight({windowId:s[0].windowId,tabs:s.slice(0,2).map(t=>t.index)})',src)
            send('cut-tabs',win)
            # Current contract: recovery and selective closure already exist
            # before V, and V cannot authorize closure of any other source tab.
            remaining=worker.evaluate('win=>chrome.tabs.query({windowId:win}).then(t=>t.map(x=>x.id))',win)
            assert src[2]['id'] in remaining and all(t['id'] not in remaining for t in src[:2]),remaining
            recovery=worker.evaluate("chrome.storage.local.get('cutRecoveryV1').then(r=>r.cutRecoveryV1)")
            assert len(recovery)==1 and recovery[0]['state']=='closed'
            assert [t['url'] for t in recovery[0]['records']]==[t['url'] for t in src[:2]]
            send('paste-tabs',dest)
            assert worker.evaluate('win=>chrome.tabs.query({windowId:win}).then(t=>t.map(x=>x.id))',win)==remaining
            assert dest_urls()[1:]==[t['url'] for t in src[:2]]*2,dest_urls()
            assert worker.evaluate("chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT']}).then(c=>c.length)")==0
            print('PASS instant cut before V, recovery, selective closure, order and offscreen cleanup',flush=True)
        finally: context.close()
finally:
    server.shutdown(); server.server_close()
