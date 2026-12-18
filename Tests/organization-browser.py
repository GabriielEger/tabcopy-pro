"""Real Chromium API smoke (not keyboard, clipboard, move protocol or native host).
Use a test-only Chromium executable which permits unpacked extensions.
Linux: xvfb-run -a python Tests/organization-browser.py --chromium /usr/bin/chromium
Windows: py Tests/organization-browser.py --chromium "C:\\path\\to\\chromium.exe"
Requires Playwright. No policy changes; uses a disposable browser profile.
"""
import argparse
import json
import os
import shutil
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from threading import Thread


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--chromium', default=os.environ.get('CHROMIUM') or shutil.which('chromium') or shutil.which('chromium-browser'), help='Path to a test Chromium executable')
    parser.add_argument('--headless', action='store_true', help='Optional headless mode (not a keyboard/UIA test)')
    args = parser.parse_args()
    if not args.chromium or not Path(args.chromium).is_file():
        parser.error('Chromium executable not found; use --chromium with a valid path.')
    from playwright.sync_api import sync_playwright

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(b'<html><title>TabCopy test</title></html>')
        def log_message(self, *args): pass

    server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}'
    ext = Path(__file__).resolve().parents[1]/'Extension'
    version = json.loads((ext/'manifest.json').read_text())['version']
    phase = 'startup'
    try:
        with TemporaryDirectory(prefix='tabcopy-smoke-') as tmp, sync_playwright() as p:
            print(f'BEGIN {phase}: disposable profile; expected extension {version}', flush=True)
            context = p.chromium.launch_persistent_context(tmp, executable_path=args.chromium, headless=args.headless, timeout=10000, ignore_default_args=['--disable-extensions'], args=[f'--disable-extensions-except={ext}', f'--load-extension={ext}', '--disable-background-networking', '--no-first-run'])
            try:
                phase = 'extension-worker'
                print(f'BEGIN {phase}', flush=True)
                worker = next((w for w in context.service_workers if w.url.startswith('chrome-extension://')), None)
                if not worker:
                    worker = context.wait_for_event('serviceworker', predicate=lambda w:w.url.startswith('chrome-extension://'), timeout=10000)
                assert worker.evaluate('chrome.runtime.getManifest().version') == version
                popup = context.new_page()
                popup.goto(worker.url.rsplit('/',1)[0]+'/popup.html', timeout=10000)
                print('PASS extension loaded; version matches', flush=True)
                phase = 'organization-api'
                print(f'BEGIN {phase}', flush=True)
                result = popup.evaluate('''async base=>{
                  const {appendTabs}=await import(chrome.runtime.getURL('tabs.js'));
                  const {captureOrganization,organizationMatches}=await import(chrome.runtime.getURL('organization.js'));
                  const {encode,decode}=await import(chrome.runtime.getURL('protocol.js'));
                  const src=await chrome.windows.create({url:base+'/source',type:'normal'});
                  const dst=await chrome.windows.create({url:base+'/destination',type:'normal'});
                  const create=(windowId,path,pinned=false)=>chrome.tabs.create({windowId,url:base+'/'+path,pinned,active:false});
                  const existing=await create(dst.id,'existing-pin',true);
                  const existingMember=await create(dst.id,'existing-group');
                  const existingGroup=await chrome.tabs.group({tabIds:[existingMember.id],createProperties:{windowId:dst.id}});
                  await chrome.tabGroups.update(existingGroup,{title:'Projeto',color:'green',collapsed:false});
                  const p=await create(src.id,'pin',true);
                  const a=await create(src.id,'a'), skip=await create(src.id,'skip'), b=await create(src.id,'b');
                  const g=await chrome.tabs.group({tabIds:[a.id,skip.id,b.id],createProperties:{windowId:src.id}});
                  await chrome.tabGroups.update(g,{title:'Projeto',color:'blue',collapsed:true});
                  const c=await create(src.id,'c');
                  const g2=await chrome.tabs.group({tabIds:[c.id],createProperties:{windowId:src.id}});
                  await chrome.tabGroups.update(g2,{title:'Projeto',color:'red',collapsed:false});
                  const selected=await Promise.all([p.id,a.id,b.id,c.id].map(id=>chrome.tabs.get(id)));
                  selected.sort((a,b)=>a.index-b.index);
                  const records=decode(encode(selected,await captureOrganization(chrome,selected)));
                  const ids=[]; const result=await appendTabs(chrome.tabs,dst.id,records,{tabGroups:chrome.tabGroups,onCreated:t=>ids.push(t.id)});
                  const verified=await organizationMatches(chrome,dst.id,ids,records);
                  const dest=(await chrome.tabs.query({windowId:dst.id})).sort((a,b)=>a.index-b.index);
                  const newG=dest.find(t=>t.id===ids[1]).groupId,newG2=dest.find(t=>t.id===ids[3]).groupId;
                  const distinctGroups=new Set([g,g2,existingGroup,newG,newG2]).size===5;
                  const afterSource=await Promise.all(selected.map(t=>chrome.tabs.get(t.id)));
                  const sourceRecords=await captureOrganization(chrome,afterSource);
                  const sourceIntact=JSON.stringify(sourceRecords)===JSON.stringify(records)&&afterSource.every((t,i)=>t.windowId===src.id&&t.index===selected[i].index);
                  const sourceMembers=await chrome.tabs.query({windowId:src.id,groupId:g});
                  const oldGroup=await chrome.tabGroups.get(existingGroup);
                  const oldMembers=await chrome.tabs.query({windowId:dst.id,groupId:existingGroup});
                  await chrome.tabGroups.update(newG,{color:'yellow'});
                  const changedRejected=!await organizationMatches(chrome,dst.id,ids,records);
                  return {verified,count:result.count,order:dest.map(t=>t.pendingUrl||t.url),distinctGroups,existingPin:dest[0].id===existing.id,sourceMembers:sourceMembers.map(t=>t.id).sort((a,b)=>a-b).join(',')===[a.id,skip.id,b.id].sort((a,b)=>a-b).join(','),sourceIntact,existingGroupIntact:oldGroup.title==='Projeto'&&oldGroup.color==='green'&&!oldGroup.collapsed&&oldMembers.length===1&&oldMembers[0].id===existingMember.id,changedRejected};
                }''',base)
                expected={'verified':True,'count':4,'order':[base+'/'+x for x in ['existing-pin','pin','destination','existing-group','a','b','c']],'distinctGroups':True,'existingPin':True,'sourceMembers':True,'sourceIntact':True,'existingGroupIntact':True,'changedRejected':True}
                assert result == expected, result
                print('PASS real organization API: pin order, distinct same-name groups, partial selection, existing groups, metadata and mutation rejection', flush=True)
                print('NOTE no source removal, clipboard, native host or AHK tested', flush=True)
            finally:
                context.close()
    except Exception as exc:
        print(f'INCONCLUSIVE/FAILED phase={phase}: {type(exc).__name__}: {exc}', file=sys.stderr, flush=True)
        raise
    finally:
        server.shutdown()
        server.server_close()

if __name__ == '__main__':
    main()
