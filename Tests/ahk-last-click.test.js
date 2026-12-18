import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const u=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
function part(a,b) { const i=s.indexOf(a), j=s.indexOf(b,i+a.length); assert.ok(i>=0&&j>i); return s.slice(i,j); }
test('static: C, X and V have identical deadline, even while pointer remains over tabs',()=>{
 const p=part('ClickStillCurrent(click','RecordOperation(key,message) {');
 assert.match(p,/ClickWithinWindow\(click,TickNow\(\)\) && ClickWindowCurrent\(click,allowActivating\)/);
 assert.match(p,/return Resolving \? PendingShortcutContext\(\) : TabIntent\(key\)/);
 for (const [key,op] of [['c','copy'],['x','cut'],['v','paste']]) {
   assert.ok(s.includes('#HotIf ShortcutContext("'+key+'")\n$^'+key+'::Dispatch("'+op+'", "'+key+'")'));
   assert.ok(s.includes('~$^'+key+'::NativeShortcut("'+key+'")'));
 }
 assert.doesNotMatch(p,/MouseGetPos|\bContext\(|InTabStrip|CursorInClickRow|KeyboardRowContains|ProtectedPasteContext/);
 assert.doesNotMatch(s+u,/T30|<= 1500|rapidEligible|KeyboardRowContains|CursorInClickRow/);
});
test('static: every new left press invalidates epoch before validating its own candidate',()=>{
 const down=part('MouseDown() {','MouseUp() {');
 assert.ok(down.indexOf('ClearIntent()')<down.indexOf('Context(true)'));
 assert.match(down,/ClearIntent\(\)\s*if !Enabled\s*return\s*c := Context\(true\)/);
 assert.match(part('MouseDownNeeded() {','MouseUpNeeded() {'),/CancellationPending\(\) \|\| \(Enabled && BrowserUnderPointer\(\)\)/);
 const clear=part('ClearIntent(*) {','NewIntentHook() {');
 assert.match(clear,/wasCritical := A_IsCritical\s*if !wasCritical\s*Critical\("On"\)/);
 assert.match(clear,/PendingCommand := 0[\s\S]*ArmedClick := 0[\s\S]*ResolvingClick := 0[\s\S]*IntentEpoch \+= 1[\s\S]*CancelDispatch := true[\s\S]*IntentHook.Stop\(\)/);
 assert.match(clear,/finally \{\s*if !wasCritical\s*Critical\("Off"\)/);
});
test('static: a drag, invalid region or expired resolution cannot arm any of the three commands',()=>{
 const up=part('MouseUp() {','TickNow() {');
 assert.match(up,/if !SameClick\(c,down\) \{[\s\S]*return\s*\}\s*c.releasedAt := releasedAt/);
 assert.match(up,/if hook.InProgress && region && BrowserHwnd\(\) = pressedHwnd && RegionContains\(region,c\) && ClickStillCurrent\(c\) \{\s*ArmedClick := c\s*ArmedHwnd := pressedHwnd\s*Resolving := false[\s\S]*?\} else \{[\s\S]*ClearIntent\(\)/);
 assert.ok(up.indexOf('ManualFallbackAllowed(detection.status) && Regions.Has(c.key)')<up.indexOf('if hook.InProgress && region'));
 assert.match(up,/ManualRegion\(c,Regions\[c.key\]\)/);
 assert.equal((s.match(/ArmedClick := c/g)||[]).length,1);
});
test('static: even queued commands must pass deadline again; no proof means no clipboard action',()=>{
 const d=part('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
 assert.match(d,/if expectedEpoch && expectedEpoch != IntentEpoch\s*return/);
 assert.match(d,/if expectedEpoch \{\s*if !IsObject\(PendingCommand\)\s*return\s*PendingCommand := 0\s*\}[\s\S]*intended := TabIntent\(key\)/);
 assert.ok(d.indexOf('ClearIntent()')<d.indexOf('WaitRelease(key)'));
 assert.match(d,/if !intended \{[\s\S]*return\s*\}/);
 assert.ok(d.indexOf('if !intended {')<d.indexOf('WaitRelease(key)'));
 assert.ok(d.indexOf('if !intended {')<d.indexOf('SubStr(A_Clipboard'));
 assert.doesNotMatch(d,/acceptedRoute|request.route/);
});
test('static: startup test includes both edges of 3000ms plus absent click and clock reversal',()=>{
 const t=part('SelfTest() {','SendChord(letter) {');
 assert.match(t,/!ClickWithinWindow\(recent,10000\) \|\| !ClickWithinWindow\(recent,12999\) \|\| !ClickWithinWindow\(recent,13000\) \|\| ClickWithinWindow\(recent,13001\) \|\| ClickWithinWindow\(recent,9999\)/);
 assert.match(t,/ClickWithinWindow\(0,10000\) \|\| ClickWithinWindow\(\{\},10000\)/);
 assert.match(s,/InputHook\("V L0 I1 T3"\)/);
 assert.doesNotMatch(s,/SetTimer\([^,]+,\s*[1-9]/);
});
