import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const u=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
const part=(a,b)=>{ const start=s.indexOf(a), end=s.indexOf(b,start+a.length); assert.ok(start>=0&&end>start); return s.slice(start,end); };
const up=part('MouseUp() {','TickNow() {');
const dispatch=part('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
test('static: delayed semantic publication is anchored to completed stationary release, not current pointer',()=>{
 assert.match(up,/releasedAt := TickNow\(\)[\s\S]*c := Context\(true\)[\s\S]*if !SameClick\(c,down\) \{[\s\S]*return\s*\}\s*c.releasedAt := releasedAt/);
 assert.match(up,/DetectCaptionStrip\(c,down\)[\s\S]*ProofStart\(c,epoch\)[\s\S]*CompleteClickProof\(epoch,detection,retries := 0\) \{[\s\S]*Critical\("On"\)[\s\S]*if epoch != IntentEpoch[\s\S]*RegionContains\(region,c\) && ClickStillCurrent\(c\)/);
 assert.doesNotMatch(up,/CursorInClickRow\(|KeyboardRowContains\(/);
});
test('static: 3000 ms budget is monotonic from actual release, never refreshed at publication',()=>{
 assert.match(s,/TickNow\(\) \{\s*return DllCall\("Kernel32\\GetTickCount64","UInt64"\)/);
 assert.match(u,/ClickWithinWindow\(click, now\) \{\s*return IsObject\(click\) && click.HasOwnProp\("releasedAt"\)\s*&& now >= click.releasedAt && now-click.releasedAt <= 3000/);
 assert.equal((s.match(/\.releasedAt :=/g)||[]).length,1);
 assert.match(s,/!ClickWithinWindow\(recent,12999\) \|\| !ClickWithinWindow\(recent,13000\) \|\| ClickWithinWindow\(recent,13001\) \|\| ClickWithinWindow\(recent,9999\)/);
});
test('static: all routes need window proof and live guard; pending uses candidate only',()=>{
 assert.match(part('ClickStillCurrent(click','TabIntent(key'),/return ClickWithinWindow\(click,TickNow\(\)\) && ClickWindowCurrent\(click,allowActivating\)/);
 assert.match(part('TabIntent(key','IntentActive() {'),/!IntentHook.InProgress\s*return false\s*return ClickStillCurrent\(ArmedClick\)/);
 assert.match(part('PendingShortcutContext() {','RecordOperation(key,message) {'),/IsTabStripCandidate\(ResolvingClick\) && ClickStillCurrent\(ResolvingClick, TickNow\(\)-ResolvingClick\.releasedAt <= 260\)/);
 assert.match(u,/CaptionCandidate\(c\) \{[\s\S]*minY := c.HasOwnProp\("mode"\) && c.mode = 1 \? 1 : 6\s*return c.y >= minY && c.y <= 56 && c.x >= 48 && c.x <= c.w-140/);
});
test('static: invalidation cannot replay captured command or overwrite a newer epoch',()=>{
 assert.match(up,/request := 0[\s\S]*Critical\("On"\)[\s\S]*if epoch != IntentEpoch \|\| !Resolving[\s\S]*Resolving := false[\s\S]*request := PendingCommand[\s\S]*Critical\("Off"\)[\s\S]*if IsObject\(request\)\s*Dispatch\(request.operation,request.key,epoch\)/);
 assert.match(dispatch,/expectedEpoch && expectedEpoch != IntentEpoch\s*return/);
 assert.match(dispatch,/if !Resolving && IsObject\(PendingCommand\) && !expectedEpoch\s*return/);
 assert.match(dispatch,/if expectedEpoch \{\s*if !IsObject\(PendingCommand\)\s*return\s*PendingCommand := 0/);
 assert.match(dispatch,/intended := TabIntent\(key\)/);
 assert.doesNotMatch(dispatch,/acceptedRoute|rapidEligible/);
});
test('static: clipboard freshness sampled at capture and again at source emission',()=>{
 assert.match(s,/SourceClipboardSeq := -1/);
 assert.match(u,/return previous = -1 \|\| \(previous > 0 && current > 0 && current != previous\)/);
 assert.match(dispatch,/PendingCommand := \{operation:operation,key:key\}\s*if operation != "paste"\s*SourceClipboardSeq := ClipboardSequence\(\)/);
 assert.match(dispatch,/if operation != "paste"\s*SourceClipboardSeq := ClipboardSequence\(\)[\s\S]*result := SendChord\(letter\)/);
 assert.match(s,/GetClipboardSequenceNumber","UInt"/);
 assert.match(s,/SourceClipboardReady\(42,42\) \|\| SourceClipboardReady\(42,0\) \|\| SourceClipboardReady\(0,42\) \|\| !SourceClipboardReady\(42,43\)/);
});
test('static: paste refuses known stale or changing clipboard before either replay path',()=>{
 assert.match(dispatch,/before := ClipboardSequence\(\)[\s\S]*SubStr\(A_Clipboard,1,9\) != "TABCOPY::"[\s\S]*after := ClipboardSequence\(\)/);
 assert.match(dispatch,/if !before \|\| !after \|\| !SourceClipboardReady\(SourceClipboardSeq,after\) \|\| before != after \{[\s\S]*RecordOperation[\s\S]*return\s*\}/);
 assert.match(dispatch,/if after && ClipboardSequence\(\) != after \{[\s\S]*return\s*\}/);
 assert.ok(dispatch.indexOf('if after && ClipboardSequence() != after')<dispatch.indexOf('SendEvent("^v")'));
 assert.ok(dispatch.indexOf('if after && ClipboardSequence() != after')<dispatch.indexOf('SendChord(letter)'));
 assert.doesNotMatch(dispatch,/A_Clipboard\s*:=|ClipWait|SetTimer\(|Sleep\(/);
});
test('static: release and focus guards remain before source command; no retry',()=>{
 assert.match(dispatch,/if !WaitRelease\(key\)[\s\S]*if CancelDispatch \|\| BrowserHwnd\(\) != hwnd[\s\S]*return/);
 assert.match(dispatch,/if CancelDispatch \|\| BrowserHwnd\(\) != hwnd \{\s*RecordOperation\(key, operation " \| cancelado: janela mudou antes do envio"\)\s*return\s*\}\s*if operation = "paste" \{[\s\S]*ClipboardSequence\(\) != after[\s\S]*SourceClipboardSeq := -1\s*\}\s*result := SendChord\(letter\)/);
 assert.match(dispatch,/finally \{\s*; A fast subsequent shortcut[^\n]*\n\s*;[^\n]*\n\s*Critical\("On"\)\s*try \{\s*DispatchKey := ""\s*DispatchHwnd := 0\s*Busy := false\s*\} finally \{\s*Critical\("Off"\)/);
 assert.equal((dispatch.match(/SendChord\(letter\)/g)||[]).length,1);
 assert.doesNotMatch(dispatch,/SetTimer\(|Sleep\(/);
});
test('static: native diagnostics report click age without recording clipboard or hwnd data',()=>{
 assert.match(part('NativeGeometry() {','CancellationPending() {'),/TickNow\(\)-click.releasedAt[\s\S]*idade clique ms=/);
 assert.doesNotMatch(part('RecordOperation(key,message) {','NativeShortcut(key) {'),/A_Clipboard|ClipboardSequence|\.hwnd|\.url/);
});
