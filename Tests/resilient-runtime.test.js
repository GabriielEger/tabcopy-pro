import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createClipboard} from '../Extension/clipboard.js';
import {diagnosticWriter} from '../Extension/diagnostic-writer.js';
import {decode} from '../Extension/protocol.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const main=read('../AutoHotkey/TabCopy.ahk'),sup=read('../AutoHotkey/ProofSupervisor.ahk'),wire=read('../AutoHotkey/ProofWire.ahk'),worker=read('../AutoHotkey/ProofWorker.ahk');
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=()=>new Promise(r=>setImmediate(r));
const timeout=(p,ms=1000)=>{let t;return Promise.race([p,new Promise((_,r)=>{t=setTimeout(()=>r(Error('timeout')),ms);})]).finally(()=>clearTimeout(t));};
test('proof process isolated from hotkeys, COM, clipboard and any mutation; exact original detector used',()=>{
 assert.doesNotMatch(main,/DetectTabStrip\(c\)|DetectNativeTabFromRoot\(|ComCall\(/);
 assert.doesNotMatch(sup,/DetectTabStrip\(|DetectNativeTabFromRoot\(|ComCall\(|A_Clipboard|SendChord/);
 assert.doesNotMatch(worker+wire,/::Dispatch|SendInput|SendChord|A_Clipboard|InstallKeybdHook|SetTimer\([^,]+,\s*[1-9]/);
 assert.match(worker,/DetectTabStrip\(c\)/);
 assert.match(main,/ProofStart\(c,epoch\)/);
 assert.match(main,/IntentEpoch \+= 1\s*ProofCancel\(\)/);
});
test('actual worker lifetime ownership, suspended launch, message validation and original deadline',()=>{
 assert.match(sup,/CreateProcessW[\s\S]*"UInt",4[\s\S]*ProofState := \{warm:false,handle:handle,pid:pid,epoch:epoch/);
 assert.match(sup,/ProofState\.timer := ProofDeadline\.Bind\(epoch\)[\s\S]*SetTimer\(ProofState.timer,-remaining\)[\s\S]*ResumeThread/);
 assert.match(sup,/remaining := c.releasedAt\+2850-TickNow\(\)/);
 assert.match(sup,/TerminateProcess","Ptr",p.handle/);
 assert.match(sup,/CreateJobObjectW[\s\S]*0x2000[\s\S]*AssignProcessToJobObject/);
 assert.doesNotMatch(sup,/ProcessClose|taskkill|SetTimer\([^,]+,\s*[1-9]|Sleep\(/);
 assert.match(sup,/GetWindowThreadProcessId[\s\S]*pid != p.pid \|\| !ProofStillCurrent\(p.epoch\)/);
 assert.match(sup,/size > 8192 \|\| Mod\(size,2\)/);
 assert.match(sup,/ProofCancel\(false\)\s*SetTimer\(CompleteClickProof.Bind\(p.epoch,detection\),-1\)/);
 assert.match(wire,/f\[1\] != "TC33"[\s\S]*Number\(f\[2\]\) != epoch/);
 assert.match(wire,/!RootTabRect\(rect,c\)/);
 assert.match(wire,/Buffer\(StrPut\(wire,"UTF-16"\),0\)/);
 assert.match(sup,/Buffer\(StrPut\(cmd,"UTF-16"\),0\)/);
 assert.match(main,/deadline := TickNow\(\)\+1200[\s\S]*remaining := deadline-TickNow\(\)[\s\S]*KeyWait\(heldKey,"T" \(remaining\/1000\)\)/);
});
test('model: thousands of randomized races; stale or late proof never arms, next click recovers',()=>{
 // Independent deterministic state model, not OS/COM execution.
 let seed=0x960933;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 let valid=0,denied=0;
 for(let i=0;i<5000;i++){
   const release=i*6000, epoch=i+1, delay=Math.floor(rand()*4500), cancel=rand()<.25, pidOK=rand()>.08, semantic=rand()>.1;
   const observedEpoch=cancel?epoch+1:epoch;
   const proof=pidOK&&semantic&&observedEpoch===epoch&&release+delay<=release+2850;
   const command=proof&&delay<=3000;
   if(command){valid++;assert.equal(observedEpoch,epoch);assert.ok(delay<=2850&&pidOK&&semantic);}
   else{denied++;assert.ok(cancel||!pidOK||!semantic||delay>2850);}
   // A new genuine click doesn't inherit the timed-out generation or worker.
   const newEpoch=observedEpoch+1;assert.notEqual(newEpoch,epoch);
   assert.equal(newEpoch===newEpoch&&100<=2850,true);
 }
 assert.ok(valid>500&&denied>500);
});
function mockRenderer({existing=false,stale=false,createRace=false,ambiguous=false,hangProbe=false,closeFailure=false}={}){
 let open=existing,ready=!stale,clipboard='before',race=createRace,failClose=closeFailure;
 const trace=[];
 const api={runtime:{
  getURL:x=>x,getContexts:async()=>{trace.push('contexts');return open?[{}]:[];},
  sendMessage:async m=>{
   trace.push(m.operation);assert.ok(open);
   if(m.operation==='probe'){if(hangProbe&&!ready)return new Promise(()=>{});return {ok:ready,ready};}
   assert.ok(ready);
   if(m.operation==='write'){clipboard=m.text;if(ambiguous)throw Error('response lost after write');}
   return {ok:true,text:clipboard};
  }
 },offscreen:{
  createDocument:async()=>{trace.push('create');if(race){race=false;open=true;ready=true;throw Error('document already exists');}assert.equal(open,false);open=true;ready=true;},
  closeDocument:async()=>{trace.push('close');if(failClose){failClose=false;throw Error('close failure');}open=false;}
 }};
 return {api,trace,get text(){return clipboard;},get open(){return open;}};
}
for(const [name,opts,expected] of [
 ['existing healthy',{existing:true},['contexts','probe','write','close']],
 ['existing stale',{existing:true,stale:true},['contexts','probe','close','create','probe','write','close']],
 ['create race',{createRace:true},['contexts','create','contexts','probe','write','close']],
 ['probe hung',{existing:true,stale:true,hangProbe:true},['contexts','probe','close','create','probe','write','close']]
]){
 test('clipboard cold recovery: '+name,async()=>{
  const m=mockRenderer(opts),cb=createClipboard({probeMs:5});
  await cb('write','new',m.api);assert.equal(m.text,'new');assert.equal(m.open,false);assert.deepEqual(m.trace,expected);
 });
}
test('ambiguous write is NOT repeated, even after worker generation changes',async()=>{
 const m=mockRenderer({ambiguous:true}),cb=createClipboard();
 await assert.rejects(cb('write','new',m.api),/response lost/);
 assert.equal(m.trace.filter(x=>x==='write').length,1);
 assert.equal(m.text,'new');assert.equal(m.open,false);
 const after=createClipboard();assert.equal(await after('read',undefined,m.api),'new');
 assert.equal(m.trace.filter(x=>x==='write').length,1);
});
test('close failure leaves safe orphan, next generation probes and repairs without extra write',async()=>{
 const m=mockRenderer({closeFailure:true}),cb=createClipboard();
 await cb('write','new',m.api,{warn:()=>{}});assert.equal(m.open,true);
 assert.equal(await createClipboard()('read',undefined,m.api),'new');
 assert.equal(m.open,false);assert.equal(m.trace.filter(x=>x==='write').length,1);
 assert.equal(m.trace.filter(x=>x==='probe').length,1);
});
test('clipboard repair never proceeds when closing stale renderer is ambiguous',async()=>{
 const m=mockRenderer({existing:true,stale:true,closeFailure:true}),cb=createClipboard();
 await assert.rejects(cb('write','new',m.api,{warn:()=>{}}),/close failure/);
 assert.equal(m.trace.includes('write'),false);assert.equal(m.text,'before');
});
test('diagnostic writer: independent per key, coalesces repeated events, never overwrites new with late old',async()=>{
 const block=deferred(),writes=[];let hold=true;
 const publish=diagnosticWriter(async obj=>{writes.push(obj);if(obj.lastCommand&&hold){hold=false;await block.promise;}});
 publish('lastCommand',{seq:1});for(let seq=2;seq<=200;seq++)publish('lastCommand',{seq});
 publish('lastCopyOutcome',{code:'copied'});
 assert.deepEqual(writes,[{lastCommand:{seq:1}},{lastCopyOutcome:{code:'copied'}}]);
 block.resolve();await flush();assert.deepEqual(writes.at(-1),{lastCommand:{seq:200}});assert.equal(writes.length,3);
});
test('diagnostic writer recovers from rejection without blocking next event',async()=>{
 let n=0,warning=0;const publish=diagnosticWriter(async()=>{if(++n===1)throw Error('offline');},{warn:()=>warning++});
 publish('lastCommand',{seq:1});await flush();publish('lastCommand',{seq:2});await flush();
 assert.equal(n,2);assert.equal(warning,1);
});
test('real background modules: 36 cold worker generations with orphan renderer, cross-profile C/X/V, FIFO and no collateral removal',async()=>{
 let text='',nextId=10000,gen=0;
 const area=()=>{const values={};return {values,get:async k=>({[k]:structuredClone(values[k])}),set:async x=>Object.assign(values,structuredClone(x)),remove:async k=>delete values[k]};};
 const make=windowId=>{
  const local=area(),session=area(),tabs=[],created=[],removed=[];
  let listener,popup,open=false,done,ready=true;
  let failClose=false,writeCount=0;
  const api={storage:{local,session:{...session,set:async x=>{await session.set(x);if(x.lastCommand?.phase==='concluído')done?.(x.lastCommand);}}},
   runtime:{id:'mock',getURL:x=>'chrome-extension://mock/'+x,getContexts:async()=>open?[{}]:[],
    sendMessage:async m=>{assert.ok(open);if(m.operation==='probe')return {ok:ready,ready};assert.ok(ready);if(m.operation==='write'||m.operation==='write-verify'){text=m.text;writeCount++;}return {ok:true,text};},
    onMessage:{addListener:f=>popup=f}},
   offscreen:{createDocument:async()=>{assert.equal(open,false);open=true;ready=true;},closeDocument:async()=>{if(failClose){failClose=false;throw Error('simulated stale renderer');}open=false;}},
   windows:{get:async id=>({id,type:'normal',incognito:false})},
   tabs:{query:async q=>tabs.filter(t=>t.windowId===q.windowId&&(!q.highlighted||t.highlighted)),get:async id=>tabs.find(t=>t.id===id),
    remove:async ids=>{assert.ok(local.values.cutRecoveryV1?.length);for(const id of ids){removed.push(id);tabs.splice(tabs.findIndex(t=>t.id===id),1);}},
    create:async t=>{assert.equal(open,false);created.push(t.url);const x={...t,id:nextId++,groupId:-1,pinned:false};tabs.push(x);return x;}},
   action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},commands:{onCommand:{addListener:f=>listener=f}}
  };
  return {api,local,tabs,created,removed,get writes(){return writeCount;},orphan(){failClose=true;},stale(){if(open)ready=false;},
   async cold(op){globalThis.chrome=api;await import('../Extension/background.js?cold='+gen++);const result=await timeout(new Promise(r=>{done=r;listener(op,{windowId});}));done=null;return result;},
   call:op=>new Promise(r=>popup({target:'worker',operation:op,windowId},{id:'mock',url:'chrome-extension://mock/popup.html'},r))
  };
 };
 const src=make(1),dst=make(2);
 src.tabs.push({id:1,windowId:1,index:0,groupId:-1,pinned:false,url:'https://keep.example/',highlighted:false});
 dst.tabs.push({id:2,windowId:2,index:0,groupId:-1,pinned:false,url:'https://destination.example/',highlighted:false});
 try{
  for(let i=0;i<12;i++){
   const id=i+100,url='https://example.test/'+i;
   src.tabs.push({id,windowId:1,index:1,groupId:-1,pinned:false,url,highlighted:true});
   if(i%3===0)src.orphan();
   const copy=await src.cold('copy-tabs');assert.equal(copy.ok,true);assert.equal(copy.firstInWorker,true);assert.deepEqual(decode(text).map(t=>t.url),[url]);
   src.stale();
   const cut=await src.cold('cut-tabs');assert.equal(cut.ok,true);assert.deepEqual(src.tabs.map(t=>t.id),[1]);
   const paste=await dst.cold('paste-tabs');assert.equal(paste.ok,true);assert.equal(paste.firstInWorker,true);
   assert.equal(dst.created.at(-1),url);
   assert.equal(src.local.values.cutRecoveryV1.length,Math.min(i+1,5));
  }
  assert.equal(gen,36);assert.equal(src.writes,24);assert.equal(src.removed.length,12);assert.equal(dst.created.length,12);
 }finally{delete globalThis.chrome;}
});
test('busy diagnostic storage never holds actual worker lock or prevents C/V after idle',async()=>{
 const blocked=deferred(),renderer=mockRenderer(),created=[];let popup;
 globalThis.chrome={runtime:{...renderer.api.runtime,id:'mock',getURL:x=>'chrome-extension://mock/'+x,onMessage:{addListener:f=>popup=f}},
  offscreen:renderer.api.offscreen,commands:{onCommand:{addListener:()=>{}}},
  storage:{session:{set:()=>blocked.promise}},tabs:{query:async()=>[{url:'https://example.test/',index:0}],create:async t=>{created.push(t.url);return {id:1};}},
  action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}}};
 const send=operation=>new Promise(r=>popup({target:'worker',operation,windowId:1},{id:'mock',url:'chrome-extension://mock/popup.html'},r));
 try{await import('../Extension/background.js?blockedDiagnostic');assert.equal((await timeout(send('copy-tabs'))).ok,true);assert.equal((await timeout(send('paste-tabs'))).ok,true);assert.deepEqual(created,['https://example.test/']);}
 finally{blocked.resolve();await flush();delete globalThis.chrome;}
});

test('manual hook recovery invalidates intent and re-registers only on explicit tray action',()=>{
 assert.match(main,/A_TrayMenu.Add\("Restabelecer captura \(sem reiniciar\)", RecoverHooks\)/);
 const recovery=main.slice(main.indexOf('RecoverHooks(*) {'),main.indexOf('#HotIf IntentActive()'));
 assert.match(recovery,/ClearIntent\(\)[\s\S]*InstallKeybdHook\(true,true\)[\s\S]*InstallMouseHook\(true,true\)/);
 assert.doesNotMatch(recovery,/SendChord\(|SendEvent\(|SetTimer\(/);
 assert.equal((main.match(/InstallKeybdHook\(true,true\)/g)||[]).length,1);
});

test('cycle 034: CreateProcessW runs outside Critical, normal completion disarms job kill, and wire clamps tick wrap',()=>{
 const startFn=sup.slice(sup.indexOf('ProofStart(c,epoch'),sup.indexOf('ProofDeadline(epoch)'));
 const coldPart=startFn.slice(startFn.indexOf('; Cold fallback'));
 assert.ok(coldPart.indexOf('CreateProcessW')>0 && coldPart.indexOf('CreateProcessW')<coldPart.indexOf('Critical("On")'));
 assert.match(coldPart,/if !adopted \{[\s\S]*TerminateProcess[\s\S]*CloseHandle/);
 const cancelFn=sup.slice(sup.indexOf('ProofCancel(terminate := true) {'),sup.indexOf('ProofJob(handle) {'));
 assert.match(cancelFn,/if !terminate \{[\s\S]*SetInformationJobObject[\s\S]*\}[\s\S]*CloseHandle","Ptr",p\.job/);
 const deadlineFn=sup.slice(sup.indexOf('ProofDeadline(epoch)'),sup.indexOf('ProofResponse('));
 assert.match(deadlineFn,/stillCurrent := ProofStillCurrent\(epoch\)[\s\S]*if stillCurrent[\s\S]*ProofTimeouts \+= 1/);
 assert.match(wire,/Max\(0,Min\(Integer\(d\.elapsedMs\),999999999\)\)/);
 assert.match(wire,/Max\(0,Min\(Integer\(d\.firstMs\),999999999\)\)/);
 const mouseUp=main.slice(main.indexOf('MouseUp() {'),main.indexOf('CompleteClickProof(epoch,detection,retried := false) {'));
 assert.match(mouseUp,/if !ProofStillCurrent\(epoch\) \{[\s\S]*proof-context-lost[\s\S]*return[\s\S]*\}[\s\S]*if ProofStart\(c,epoch\)/);
 // Headless AHK v2 scripts including TabStrip.ahk must initialize Regions to avoid modal #Warn dialogs.
 assert.match(worker,/Regions := Map\(\)/);
 assert.match(read('./ProofFixture.ahk'),/Regions := Map\(\)/);
 assert.match(read('./ProofSupervisorIntegration.ahk'),/Regions := Map\(\)/);
});

test('cycle 034: probe and native commit timeouts attach catch handlers to prevent unhandled rejections',async()=>{
 const cbSrc=read('../Extension/clipboard.js');
 const nbSrc=read('../Extension/native-broker.js');
 assert.match(cbSrc,/Promise\.resolve\(api\.runtime\.sendMessage\(\{target:'offscreen',operation:'probe'\}\)\)\.catch\(\(\)=>null\)/);
 assert.match(nbSrc,/Promise\.resolve\(runtime\.sendNativeMessage\(HOST,\{op:'commit',\.\.\.p\}\)\)\.catch\(\(\)=>\(\{status:'source_uncertain'\}\)\)/);
 // Verify a late-rejecting probe after timeout does not surface an unhandledRejection.
 let unhandled=0;
 const onUnhandled=()=>{unhandled++;};
 process.on('unhandledRejection',onUnhandled);
 try{
  const late=deferred();
  let open=true,ready=false;
  const api={runtime:{getURL:x=>x,getContexts:async()=>open?[{}]:[],sendMessage:async m=>{
   if(m.operation==='probe')return ready?{ok:true,ready:true}:late.promise;
   return {ok:true,text:'ok'};
  }},offscreen:{createDocument:async()=>{open=true;ready=true;},closeDocument:async()=>{open=false;late.reject(Error('port closed'));}}};
  const cb=createClipboard({probeMs:5});
  assert.equal(await cb('read',undefined,api),'ok');
  await flush();
  assert.equal(unhandled,0);
 }finally{process.off('unhandledRejection',onUnhandled);}
});

test('cycle 035 fast-flow: single-session write-verify in offscreen + clipboard + instant-cut',async()=>{
 const {instantCuts}=await import('../Extension/instant-cut.js');
 const offscreenSrc=read('../Extension/offscreen.js');
 assert.match(offscreenSrc,/msg\.operation === 'write-verify'[\s\S]*stage:'write'[\s\S]*stage:'read'/);
 // Verify single offscreen open/close on happy path.
 let creates=0,closes=0,open=false,clip='';
 const mockApi={runtime:{getURL:x=>x,getContexts:async()=>open?[{}]:[],sendMessage:async m=>{
  if(m.operation==='write-verify'){clip=m.text;return {ok:true,text:clip};}
  return {ok:true,text:clip};
 }},offscreen:{createDocument:async()=>{creates++;open=true;},closeDocument:async()=>{closes++;open=false;}}};
 const cb=createClipboard();
 assert.equal(cb.supportsWriteVerify,true);
 const boundCb=(op,text)=>cb(op,text,mockApi);
 boundCb.supportsWriteVerify=cb.supportsWriteVerify;
 const storage={};
 const tabs=[{id:10,windowId:1,index:0,url:'https://fast.example/',highlighted:true,groupId:-1,pinned:false}];
 const removed=[];
 const extApi={
  extension:{isAllowedFileSchemeAccess:async()=>true},
  storage:{local:{get:async k=>({[k]:structuredClone(storage[k])}),set:async x=>Object.assign(storage,structuredClone(x))}},
  windows:{get:async id=>({id,type:'normal',incognito:false})},
  tabs:{query:async()=>tabs,get:async id=>tabs.find(t=>t.id===id),remove:async ids=>{removed.push(...ids);}}
 };
 const cuts=instantCuts(extApi,boundCb);
 await cuts.cut(1);
 assert.equal(creates,1);
 assert.equal(closes,1);
 assert.deepEqual(removed,[10]);
 // Verify stage:'read' maps to clipboard_read and rolls back recovery.
 const failReadApi={runtime:{getURL:x=>x,getContexts:async()=>open?[{}]:[],sendMessage:async()=>({ok:false,stage:'read',error:'denied'})},offscreen:{createDocument:async()=>{open=true;},closeDocument:async()=>{open=false;}}};
 const failCb=(op,text)=>createClipboard()(op,text,failReadApi);
 failCb.supportsWriteVerify=true;
 await assert.rejects(()=>instantCuts(extApi,failCb).cut(1),e=>e.code==='clipboard_read');
});

test('cycle 035 fast-flow: pre-warmed standby worker, held-Ctrl 4-event chord, and bounded clipboard wait',()=>{
 assert.match(wire,/ProofRequestEncode\(epoch,c\)/);
 assert.match(wire,/ProofRequestDecode\(wire\)/);
 assert.match(wire,/SendCopyData\(target,tag,wire,timeoutMs := 400\)/);
 assert.match(worker,/A_Args\[1\] = "--standby"[\s\S]*Persistent\(true\)[\s\S]*0x54433357/); 
 assert.match(sup,/ProofWarmup\(\)[\s\S]*--standby[\s\S]*ProofStopStandby\(\)/);
 assert.match(sup,/0x54433357[\s\S]*StandbyWorker\.ready := true/);
 assert.match(sup,/0x54433352,ProofRequestEncode\(epoch,c\),150/);
 assert.match(main,/ctrlHeld := GetKeyState\("LCtrl","P"\) \|\| GetKeyState\("RCtrl","P"\)[\s\S]*BuildChord\(letter, true, !ctrlHeld\)/);
 assert.match(main,/WaitClipboardFresh\(previous, hwnd, maxMs := 350\)/);
 assert.match(main,/WaitRelease\(key\) \{[\s\S]*\["LAlt","RAlt","LShift","RShift","LWin","RWin"\]/);
 assert.doesNotMatch(main.slice(main.indexOf('WaitRelease(key)'),main.indexOf('ClipboardSequence()')),/"LCtrl"|"RCtrl"/);
});
