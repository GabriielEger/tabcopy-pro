import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const u=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
const part=(src,a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
test('static: blank row requires actual native HTCAPTION, bounded point and complete stationary click',()=>{
 const c=part(u,'DetectCaptionStrip(c,down) {','; UIA_TabControlTypeId');
 assert.match(c,/!CaptionCandidate\(c\) \|\| !SameClick\(c,down\)/);
 assert.match(c,/SendMessageTimeoutW[\s\S]*"UInt",0x84[\s\S]*"UInt",50/);
 assert.match(c,/if !ok \|\| hit != 2/);
 assert.match(c,/status:"caption-confirmed"/);
 assert.match(u,/minY := c.HasOwnProp\("mode"\) && c.mode = 1 \? 1 : 6\s*return c.y >= minY && c.y <= 56 && c.x >= 48 && c.x <= c.w-140/);
 assert.match(u,/c.wx = down.wx && c.wy = down.wy && c.ww = down.ww && c.wh = down.wh/);
 assert.match(u,/Abs\(c.x-down.x\) <= 10 && Abs\(c.y-down.y\) <= 10/);
});
test('static: native caption precedes semantic lookup, only after mouse-up and not in HotIf',()=>{
 const m=part(s,'MouseUp() {','TabIntent(key');
 assert.match(m,/down := PressContext/);
 assert.match(m,/DetectCaptionStrip\(c,down\)\s*if detection.region \{[\s\S]*?CompleteClickProof\(epoch,detection\)[\s\S]*?ProofStart\(c,epoch\)/);
 assert.equal((s.match(/DetectCaptionStrip\(/g)||[]).length,1);
 assert.match(u,/if r.kind = "caption"\s*return CaptionCandidate\(c\) && Abs\(c.y-r.center\) <= 10/);
 assert.doesNotMatch(part(s,'ShortcutContext(key) {','Toggle(*) {'),/SendMessageTimeout|DetectCaptionStrip|DetectTabStrip/);
});
test('static: signed native screen point and pure geometry startup checks',()=>{
 assert.match(u,/\(px & 0xFFFF\) \| \(\(py & 0xFFFF\) << 16\)/);
 assert.match(u,/c.px < -32768 \|\| c.px > 32767 \|\| c.py < -32768 \|\| c.py > 32767/);
 const start=part(s,'SelfTest() {','SendChord(letter) {');
 assert.match(start,/CaptionLParam\(-1,-2\) != 0xFFFEFFFF/);
 assert.match(start,/!RegionContains\(captionRegion,sample\)/);
 assert.doesNotMatch(start,/DllCall|DetectCaptionStrip/);
});
test('static: guarded paste never sends native Ctrl+V for a TabCopy packet or read failure',()=>{
 const d=part(s,'Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
 assert.match(d,/native := false\s*if operation = "paste" \{[\s\S]*?WaitClipboardFresh\(SourceClipboardSeq, hwnd, 700\)[\s\S]*?before := ClipboardSequence\(\)\s*try native := SubStr\(A_Clipboard,1,9\) != "TABCOPY::"\s*catch \{[\s\S]*?return\s*\}/);
 assert.match(d,/if !intended \{[\s\S]*?return\s*\}[\s\S]*if native \{\s*SourceClipboardSeq := -1\s*SendEvent\("\^v"\)[\s\S]*?return\s*\}\s*letter :=/);
 assert.equal((d.match(/SendEvent\(/g)||[]).length,1);
 assert.ok(d.indexOf('WaitRelease(key)')<d.indexOf('SubStr(A_Clipboard'));
 assert.doesNotMatch(d,/native := !intended/);
});
test('static: shared provisional capture protects paste but needs a completed click and real proof',()=>{
 const p=part(s,'PendingShortcutContext() {','RecordOperation(key,message) {');
 assert.match(s,/return Resolving \? PendingShortcutContext\(\) : TabIntent\(key\)/);
 assert.match(p,/!Resolving \|\| !IsObject\(IntentHook\) \|\| !IntentHook.InProgress \|\| !IsObject\(ResolvingClick\)/);
 assert.match(p,/return IsTabStripCandidate\(ResolvingClick\) && ClickStillCurrent\(ResolvingClick, TickNow\(\)-ResolvingClick\.releasedAt <= 260\)/);
 assert.match(part(s,'ClearIntent(*) {','NewIntentHook() {'),/ResolvingHwnd := 0[\s\S]*ArmedHwnd := 0/);
});
test('static: restored default mapping and validated config and contextual cut',()=>{
 assert.match(s,/CopyLetter := "K"\s*PasteLetter := "U"\s*CutLetter := "X"/);
 assert.match(s,/CutLetter := ReadLetter\("Cut", "X"\)/);
 assert.match(s,/operation = "cut" \? CutLetter : PasteLetter/);
 assert.match(s,/BuildChord\(letter\)/);
 assert.match(s,/#HotIf ShortcutContext\("x"\)\s*\$\^x::Dispatch\("cut", "x"\)/);
});
