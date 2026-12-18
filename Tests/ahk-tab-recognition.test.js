import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const worker=readFileSync(new URL('../AutoHotkey/ProofWorker.ahk',import.meta.url),'utf8');
const u=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
const part=(src,a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
test('static: a TabItem is an independent semantic proof, not conditioned on finding TabList',()=>{
 assert.match(u,/if !region && \(role = 50018 \|\| role = 50019\) \{/);
 assert.match(u,/RegionContains\(candidateRegion,c\)[\s\S]*region := candidateRegion/);
 assert.match(u,/if !region\s*return TabProof\("uia-no-tab-ancestor",false,roles,started\)/);
 assert.doesNotMatch(u,/found := role = 50018/);
});
test('static: raw ancestry can prove exact native root but rejects Document and other windows',()=>{
 assert.match(u,/ComCall\(6,uia,"Ptr",c.hwnd,"Ptr\*",&rootElement\)/);
 assert.match(u,/ComCall\(16,uia,"Ptr\*",&walker\)/);
 assert.match(u,/role = 50030 \|\| role = 50004 \|\| role = 50000 \|\| role = 50005[\s\S]*ComCall\(3,uia,"Ptr",element,"Ptr",rootElement,"Int\*",&same := 0\)/);
 assert.match(u,/if nativeHwnd\s*return TabProof\("uia-other-native-window",false,roles,started\)/);
 assert.match(u,/if !verifiedWindow \|\| A_TickCount > deadline\s*return TabProof\("uia-native-root-unverified",false,roles,started\)/);
 assert.match(u,/if rootElement\s*ObjRelease\(rootElement\)/);
});
test('static: same last-click deadline is used for C/V/X after proof',()=>{
 const t=part(s,'TabIntent(key := "v") {','IntentActive() {');
 assert.match(t,/return ClickStillCurrent\(ArmedClick\)/);
 assert.match(s,/intended := TabIntent\(key\)/);
 assert.match(u,/now-click.releasedAt <= 3000/);
 assert.doesNotMatch(s,/KeyboardRowContains|CursorInClickRow/);
});
test('static: mouse candidate context is evaluated once after cheap Chrome-only prefilter',()=>{
 const down=part(s,'MouseDown() {','MouseUp() {');
 assert.equal((down.match(/Context\(true\)/g)||[]).length,1);
 assert.match(down,/if !Enabled\s*return/);
 const pred=part(s,'BrowserUnderPointer() {','MouseUpNeeded() {');
 assert.match(pred,/BrowserUnderPointer\(\)/);
 assert.doesNotMatch(pred,/Context\(|GetMonitorInfo|ComCall/);
});
test('static: per-operation diagnostics remain available even when no intent was armed',()=>{
 assert.match(s,/OperationLog := Map\("c", "não acionado", "v", "não acionado", "x", "não acionado"\)/);
 assert.match(s,/#HotIf Ready && Enabled && BrowserHwnd\(\)\s*~\$\^c::NativeShortcut\("c"\)\s*~\$\^v::NativeShortcut\("v"\)\s*~\$\^x::NativeShortcut\("x"\)/);
 assert.match(s,/OperationLog\[key\] := FormatTime\(/);
 const diag=part(s,'ShowDiagnostic(*) {','ShowHelp(*) {');
 for(const key of ['c','v','x']) assert.ok(diag.includes(`OperationLog["${key}"]`));
 assert.doesNotMatch(part(s,'RecordOperation(key,message) {','CancellationPending() {'),/A_Clipboard|WinGetTitle|FileAppend/);
});
test('static: all dispatch outcomes are logged by operation, no implicit retries or native copy/cut',()=>{
 const d=part(s,'Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
 for(const text of ['interceptado','aguardando reconhecimento','teclas permaneceram','janela ativa mudou','clipboard indisponível','intenção não confirmada','SendInput','falha local']) assert.ok(d.includes(text));
 assert.equal((d.match(/SendChord\(letter\)/g)||[]).length,1);
 assert.equal((d.match(/SendEvent\(/g)||[]).length,1);
 assert.match(d,/SendEvent\("\^v"\)/);
});
test('static: unvalidated fallback from the failed release is not in runtime',()=>{
 assert.doesNotMatch(s+u,/DetectSemanticStrip|DetectMsaaStrip|AccessibleObjectFromPoint/);
 assert.match(s,/DetectCaptionStrip\(c,down\)[\s\S]*ProofStart\(c,epoch\)/);
});
test('static: optional calibration never masks automatic proof or explicit non-tab rejection',()=>{
 const d=part(s,'MouseUp() {','TickNow() {');
 assert.match(d,/DetectCaptionStrip\(c,down\)[\s\S]*?ProofStart\(c,epoch\)[\s\S]*?if !detection.region && ManualFallbackAllowed\(detection.status\) && Regions.Has\(c.key\) \{[\s\S]*ManualRegion\(c,Regions\[c.key\]\)/);
});
