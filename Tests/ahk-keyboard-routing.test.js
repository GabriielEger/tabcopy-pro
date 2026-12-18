import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const u=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
test('static: C/V/X share capture while recognition is pending and after proof',()=>{
 const p=part('ShortcutContext(key) {','PendingShortcutContext() {');
 assert.match(p,/return Resolving \? PendingShortcutContext\(\) : TabIntent\(key\)/);
 const q=part('PendingShortcutContext() {','RecordOperation(key,message) {');
 assert.match(q,/return IsTabStripCandidate\(ResolvingClick\) && ClickStillCurrent\(ResolvingClick, TickNow\(\)-ResolvingClick\.releasedAt <= 260\)/);
 assert.doesNotMatch(p+q,/ProtectedPasteContext|MouseGetPos|CursorInClickRow/);
});
test('static: interrupted click lookup is allowed to finish; first captured command only, no polling',()=>{
 const d=part('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
 assert.match(d,/if Resolving \{[\s\S]*if !IsObject\(PendingCommand\) \{[\s\S]*PendingCommand := \{operation:operation,key:key\}[\s\S]*?return\s*\}/);
 assert.ok(d.indexOf('if Resolving')<d.indexOf('ClearIntent()'));
 const m=part('MouseUp() {','ClickStillCurrent(click');
 assert.match(m,/CompleteClickProof\(epoch,detection,retries := 0\) \{[\s\S]*Critical\("On"\)[\s\S]*if epoch != IntentEpoch \|\| !Resolving[\s\S]*Resolving := false[\s\S]*if IsObject\(PendingCommand\)\s*request := PendingCommand[\s\S]*if IsObject\(request\)\s*Dispatch\(request.operation,request.key,epoch\)/);
 assert.doesNotMatch(s,/SetTimer\([^,]+,\s*[1-9]/);
});
test('static: queued operation cannot survive a canceled click or different generation',()=>{
 const c=part('ClearIntent(*) {','NewIntentHook() {');
 assert.match(c,/PendingCommand := 0[\s\S]*ArmedClick := 0[\s\S]*ResolvingClick := 0[\s\S]*IntentEpoch \+= 1/);
 assert.match(s,/expectedEpoch && expectedEpoch != IntentEpoch/);
 assert.match(s,/hook.InProgress && region && BrowserHwnd\(\) = pressedHwnd && RegionContains\(region,c\) && ClickStillCurrent\(c\)/);
});
test('static: confirmed click uses same window, geometry, DPI and deadline, no cursor query',()=>{
 const p=part('ClickWindowCurrent(click','TabIntent(key');
 assert.match(p,/GetForegroundWindow[\s\S]*WinGetClientPos[\s\S]*wx != click.wx \|\| wy != click.wy \|\| ww != click.ww \|\| wh != click.wh[\s\S]*GetDpiForWindow[\s\S]*WinGetMinMax/);
 assert.match(p,/return ClickWithinWindow\(click,TickNow\(\)\) && ClickWindowCurrent\(click,allowActivating\)/);
 assert.doesNotMatch(p,/MouseGetPos|DetectTabStrip|DetectCaptionStrip|GetMonitorInfo|RegionContains/);
 assert.match(u,/now-click.releasedAt <= 3000/);
});
test('static: input guard explicitly exempts C/V/X VK and layout scan codes',()=>{
 assert.match(s,/KeyOpt\("\{vk43\}\{vk56\}\{vk58\}\{vk11\}\{vkA2\}\{vkA3\}\{vk10\}\{vkA0\}\{vkA1\}", "-E"\)/);
 assert.match(s,/for letter in \["c","v","x","LCtrl","RCtrl","LShift","RShift"\] \{\s*sc := GetKeySC\(letter\)\s*if sc\s*hook.KeyOpt\(Format\("\{\{sc\{:03X\}\}\}",sc\), "-E"\)/);
});
test('static: native path reports context rejection without exposing clipboard',()=>{
 const p=part('NativeShortcut(key) {','CancellationPending() {');
 assert.match(p,/RecordOperation\(key, key " \| nativo: " status\)\s*ClearIntent\(\)/);
 assert.doesNotMatch(p,/Clipboard|URL/);
});
