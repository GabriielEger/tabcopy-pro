import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
test('static: down snapshot is published before critical region ends; no UIA or waits there',()=>{
 const d=part('MouseDown() {','MouseUp() {');
 assert.match(d,/Critical\("On"\)[\s\S]*try \{[\s\S]*PressHwnd := c.hwnd\s*PressContext := c[\s\S]*finally \{\s*Critical\("Off"\)/);
 assert.doesNotMatch(d,/DetectTabStrip\(|KeyWait\(|Sleep\(/);
});
test('static: release guard is published before leaving short critical section; semantic lookup remains interruptible',()=>{
 const d=part('MouseUp() {','ClickStillCurrent(click');
 const end=d.indexOf('Critical("Off")');
 assert.ok(end>0);
 assert.ok(d.indexOf('IntentHook.Start()')<d.indexOf('Resolving := true'));
 assert.ok(d.indexOf('Resolving := true')<end);
 assert.ok(d.indexOf('ProofStart(c,epoch)')>end);
 assert.match(d.slice(end),/if epoch != IntentEpoch\s*return/);
 assert.doesNotMatch(d.slice(0,end),/DetectCaptionStrip\(|DetectTabStrip\(|KeyWait\(|Sleep\(/);
});
test('static: both paste paths revalidate focus/cancel after clipboard access',()=>{
 const d=part('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
 const read=d.indexOf('SubStr(A_Clipboard');
 const check=d.indexOf('if CancelDispatch || BrowserHwnd() != hwnd',read);
 assert.ok(read>=0 && check>read && check<d.indexOf('SendEvent("^v")') && check<d.indexOf('SendChord(letter)'));
});
test('static: bounded diagnostic ring and local geometry contain no content or persistent logging',()=>{
 const d=part('RecordOperation(key,message) {','CancellationPending() {');
 assert.match(d,/RecentOperations.Push\(entry\)\s*if RecentOperations.Length > 12\s*RecentOperations.RemoveAt\(1\)/);
 assert.match(d,/clique Y=[\s\S]*cursor Y=/);
 assert.doesNotMatch(d,/A_Clipboard|WinGetTitle|FileAppend|IniWrite|click\.hwnd/);
});
test('static: dispatch binds to proven click window, never a fresh foreground guess; publishes Busy before yielding',()=>{
 const d=part('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
 const off=d.indexOf('Critical("Off")');
 assert.match(d.slice(0,off),/intended := TabIntent\(key\)[\s\S]*target := IsObject\(ArmedClick\) \? ArmedClick.hwnd : 0[\s\S]*ClearIntent\(\)[\s\S]*DispatchHwnd := target[\s\S]*Busy := true/);
 assert.doesNotMatch(d.slice(0,off),/target := BrowserHwnd\(|KeyWait\(|A_Clipboard|SendChord\(/);
 assert.ok(d.indexOf('WaitRelease(key)')>off);
});
