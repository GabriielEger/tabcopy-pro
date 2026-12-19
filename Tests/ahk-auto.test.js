import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const worker=readFileSync(new URL('../AutoHotkey/ProofWorker.ahk',import.meta.url),'utf8');
const u=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../Extension/manifest.json',import.meta.url),'utf8'));
const section=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
test('static: automatic mode starts enabled with no required regions',()=>{
 const ver=manifest.version.replace(/\./g,'\\.');
 assert.match(s,/Enabled := BridgeConfigValid[\s\S]*UpdateIconTip\(\)/);
 assert.match(s,new RegExp(`"TabCopy ${ver} — "`));
 assert.doesNotMatch(section('Toggle(*) {','ResetRegions(*) {'),/!Regions.Count/);
 assert.match(section('ResetRegions(*) {','IsTabCopyWindowTitle(title) {'),/IniDelete\(ConfigPath, "Regions"\)/);
});
test('static: UIA executes exclusively in isolated worker after completed click, not in hook process',()=>{
 assert.doesNotMatch(s,/DetectTabStrip\(c\)|DetectNativeTabFromRoot\(/);
 assert.equal((worker.match(/DetectTabStrip\(c[,)]/g)||[]).length,2);
 assert.equal((worker.match(/DetectNativeTabFromRoot\(c,/g)||[]).length,1);
 assert.match(section('MouseUp() {','TabIntent(key'),/if !ProofStillCurrent\(epoch\)[\s\S]*if ProofStart\(c,epoch\)/);
 assert.doesNotMatch(section('ClickStillCurrent(click','RecordOperation(key,message) {'),/DetectTabStrip|ComCall|ProofStart/);
 assert.doesNotMatch(s,/SetTimer\([^,]+,\s*[1-9]/);
});
test('static: semantic types use Windows SDK constants and reject document ancestry',()=>{
 assert.match(u,/uia-not-tab-role-/);
 assert.match(u,/if !region && \(role = 50018 \|\| role = 50019\)/);
 assert.match(u,/role = 50030 \|\| role = 50004/);
 assert.match(u,/nativeHwnd = c.hwnd/);
 assert.match(u,/pid != pidExpected/);
 assert.match(u,/ComCall\(61,uia,"UInt",250\)/);
 assert.match(u,/ComCall\(63,uia,"UInt",250\)/);
 assert.match(u,/finally \{[\s\S]*ObjRelease\(element\)[\s\S]*ObjRelease\(walker\)/);
});
test('static: window identity, geometry, physical screen rectangle and epoch gate',()=>{
 assert.match(u,/c.hwnd != r.hwnd \|\| c.key != r.key/);
 assert.match(u,/c.ww != r.ww \|\| c.wh != r.wh/);
 assert.match(u,/c.px >= r.left && c.px < r.right && c.py >= r.top && c.py < r.bottom/);
 assert.match(s,/GetPhysicalCursorPos/);
 assert.match(s,/if epoch != IntentEpoch\s*return/);
 assert.match(s,/hook.InProgress && region && BrowserHwnd\(\) = pressedHwnd && RegionContains/);
});
test('static: optional fallback persists in local user settings; no generated geometry for unknown provider',()=>{
 assert.match(u,/EnvGet\("LOCALAPPDATA"\)/);
 assert.match(u,/Keyboard\.ini/);
 assert.match(s,/IniWrite\(Round\(c.y,2\), ConfigPath, "Regions", c.key\)/);
 assert.match(s,/if !detection.region && ManualFallbackAllowed\(detection.status\) && Regions.Has\(c.key\) \{[\s\S]*ManualRegion\(c,Regions\[c.key\]\)/);
 assert.match(u,/return TabProof\("uia-point-unavailable",false,roles,started\)/);
});
test('static: startup includes pure geometry self-test, with no UIA calls',()=>{
 const self=section('SelfTest() {','SendChord(letter) {');
 assert.match(self,/RegionContains\(region,sample\)/);
 assert.match(self,/Geometria antiga aceita/);
 assert.doesNotMatch(self,/DetectTabStrip|SendInput|ComCall/);
});

test('static: bounded passive UIA ancestry and original native root proof',()=>{
 const detector=u.slice(u.indexOf('DetectTabStrip(c, warmUia := 0) {'));
 assert.match(detector,/uia-not-tab-role-/);
 assert.match(detector,/role = 50030 \|\| role = 50004 \|\| role = 50000 \|\| role = 50005/);
 assert.match(detector,/if !region && \(role = 50018 \|\| role = 50019\)/);
 assert.match(detector,/if !verifiedWindow/);
});
