import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const section=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
test('static: both contextual shortcuts require intent, not geometry alone',()=>{
  assert.match(s,/#HotIf ShortcutContext\("c"\)\s*\$\^c::Dispatch/);
  assert.match(s,/#HotIf ShortcutContext\("v"\)\s*\$\^v::Dispatch/);
  assert.match(section('TabIntent(key := "v") {','IntentActive() {'),/ClickStillCurrent\(ArmedClick\)/);
  assert.match(section('TabIntent(key := "v") {','IntentActive() {'),/!IntentHook\.InProgress/);
});
test('static: only complete click on same window can arm',()=>{
  assert.match(section('MouseDown() {','MouseUp() {'),/ClearIntent\(\)[\s\S]*c := Context\(true\)\s*if IsTabStripCandidate\(c\)/);
  assert.match(section('MouseUp() {','TabIntent(key := "v") {'),/!pressedHwnd \|\| !IsTabStripCandidate\(c\) \|\| c\.hwnd != pressedHwnd/);
  assert.equal((s.match(/ArmedHwnd := pressedHwnd/g)||[]).length,1);
  assert.match(s,/#HotIf MouseDownNeeded\(\)\s*~\*LButton::MouseDown\(\)\s*#HotIf MouseUpNeeded\(\)\s*~\*LButton Up::MouseUp\(\)/);
});
test('static: input guard is visible, text buffer disabled, bounded and stopped',()=>{
  assert.match(s,/InputHook\("V L0 I1 T3"\)/);
  assert.match(s,/KeyOpt\("\{All\}", "E"\)/);
  assert.match(s,/KeyOpt\("\{Ctrl\}\{LCtrl\}\{RCtrl\}\{Shift\}\{LShift\}\{RShift\}\{c\}\{v\}\{x\}", "-E"\)/);
  assert.match(section('ClearIntent(*) {','NewIntentHook() {'),/IntentHook\.Stop\(\)/);
  assert.doesNotMatch(s,/\.OnChar\s*:=|\.Input\b|SetTimer\([^,]+,\s*[1-9]/);
});
test('static: capture consumes intent, repeat is guarded, click/focus changes cancel',()=>{
  const d=section('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
  assert.ok(d.indexOf('ClearIntent()')<d.indexOf('WaitRelease(key)'));
  assert.match(d,/CancelDispatch \|\| BrowserHwnd\(\) != hwnd/);
  assert.match(d,/SubStr\(A_Clipboard,1,9\) != "TABCOPY::"/);
  assert.match(d,/SendEvent\("\^v"\)/);
  assert.match(section('ShortcutContext(key) {','Toggle(*) {'),/Busy && DispatchKey = key && BrowserHwnd\(\) = DispatchHwnd/);
});
test('static: removes diagnostic chords; Ctrl+X is contextual',()=>{
  assert.doesNotMatch(s,/\$\^![cvd]::/i);
  assert.match(s,/\$\^!t::Calibrate\(\)/);
  assert.match(s,/#HotIf ShortcutContext\("x"\)\s*\$\^x::Dispatch\("cut", "x"\)/);
  assert.match(s,/A_TrayMenu\.Add\(CT\("menuDiag"\), ShowDiagnostic\)/);
});

test('static: fresh guard per click, no asynchronous callbacks on C/V',()=>{
  assert.match(section('MouseUp() {','TabIntent(key := "v") {'),/IntentHook := NewIntentHook\(\)\s*IntentHook.Start\(\)/);
  assert.doesNotMatch(s,/\.OnKeyDown\s*:=|\.OnEnd\s*:=/);
  for(const key of ['c','v','x','+c','+v','+x','^+c','^+v','^+x']) assert.ok(s.includes('~$'+key+'::ClearIntent()'));
});
test('static: shared detected region proof for all operations',()=>{
  assert.match(section('MouseUp() {','TickNow() {'),/region && BrowserHwnd\(\) = pressedHwnd && RegionContains\(region,c\) && ClickStillCurrent\(c\)/);
  assert.doesNotMatch(s,/InCopyStrip|InTabStrip\(/);
});
test('static: native fallback variants follow contextual variants and clear intent',()=>{
  for (const key of ['c','v','x']) {
    assert.ok(s.indexOf('$^'+key+'::Dispatch') < s.indexOf('~$^'+key+'::NativeShortcut("'+key+'")'));
    assert.ok(s.includes('~$^'+key+'::NativeShortcut("'+key+'")'));
  }
  assert.match(s,/#HotIf Ready && Enabled && BrowserHwnd\(\)\s*~\$\^c::NativeShortcut\("c"\)\s*~\$\^v::NativeShortcut\("v"\)/);
});
test('static: accepted operation is not redirected by subsequent mouse movement',()=>{
  const d=section('Dispatch(operation, key, expectedEpoch := 0) {','ShowDiagnostic(*) {');
  assert.match(d,/intended := TabIntent\(key\)/);
  assert.doesNotMatch(d.slice(d.indexOf('WaitRelease(key)')), /InTabStrip\(/);
  assert.match(d,/CancelDispatch \|\| BrowserHwnd\(\) != hwnd/);
});

test('static: wheel and auxiliary clicks are conditional, not global',()=>{
  assert.match(s,/#HotIf CancellationPending\(\)\s*~\*RButton::ClearIntent\(\)[\s\S]*~\*WheelUp::ClearIntent\(\)\s*~\*WheelDown::ClearIntent\(\)\s*#HotIf\s*$/);
  assert.match(section('CancellationPending() {','MouseDownNeeded() {'),/IntentActive\(\) \|\| PressHwnd != 0 \|\| Resolving \|\| \(Busy && !CancelDispatch\)/);
  assert.match(section('ClearIntent(*) {','NewIntentHook() {'),/IntentEpoch \+= 1[\s\S]*CancelDispatch := true[\s\S]*ArmedHwnd := 0[\s\S]*PressHwnd := 0[\s\S]*IntentHook\.Stop\(\)/);
});
test('static: native hotkey rate protection is not disabled or raised',()=>{
  assert.doesNotMatch(s,/A_MaxHotkeysPerInterval\s*:=|A_HotkeyInterval\s*:=/);
});
