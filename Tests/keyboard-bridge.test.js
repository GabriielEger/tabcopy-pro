import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BINDINGS,bindingsReady,bindingProblems,bindingStatus,bridgeShortcutAllowed} from '../Extension/keyboard-bridge.js';
import {popupOperation} from '../Extension/popup-keyboard.js';
const entries=Object.entries(BINDINGS).map(([name,shortcut])=>({name,shortcut}));
const ahk=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../Extension/manifest.json',import.meta.url),'utf8'));
const worker=readFileSync(new URL('../Extension/background.js',import.meta.url),'utf8');
test('the exact accepted 0.8.3 command IDs and defaults are restored, with no speculative bridge',()=>{
 assert.deepEqual(BINDINGS,{'copy-tabs':'Ctrl+Shift+K','paste-tabs':'Ctrl+Shift+U','cut-tabs':'Ctrl+Shift+X'});
 const actual=Object.entries(manifest.commands).map(([name,v])=>({name,shortcut:v.suggested_key.default}));
 assert.deepEqual(actual,entries);
 assert.equal(bindingsReady(entries),true);
 assert.match(ahk,/CopyLetter := "K"\s*PasteLetter := "U"\s*CutLetter := "X"/);
 assert.match(ahk,/CopyLetter := ReadLetter\("Copy", "K"\)\s*PasteLetter := ReadLetter\("Paste", "U"\)\s*CutLetter := ReadLetter\("Cut", "X"\)/);
 assert.match(worker,/if \(!\['copy-tabs','paste-tabs','cut-tabs'\]\.includes\(command\)\) return;/);
 assert.doesNotMatch(worker,/keyboardBridge|bridge-prepare|bridge-.*-v[23]/);
 assert.doesNotMatch(ahk,/PhysicalBridgeChord|BuildChord\(letter,true,"5"\)/);
});
test('Bitwarden default collision is forbidden in registered defaults and local technical configuration',()=>{
 const bitwarden=['Ctrl+Shift+L','Ctrl+Shift+Y','Ctrl+Shift+N'];
 for(const key of bitwarden){
  assert.equal(bridgeShortcutAllowed(key),false);
  assert.ok(!entries.some(c=>c.shortcut===key));
 }
 const validation=ahk.slice(ahk.indexOf('BridgeLettersAllowed(copy,paste,cut) {'),ahk.indexOf('ReadLetter(name, fallback) {'));
 assert.match(validation,/letter = "L" \|\| letter = "Y" \|\| letter = "N"/);
 assert.match(validation,/copy != paste && copy != cut && paste != cut/);
 assert.match(ahk,/BridgeConfigValid := BridgeLettersAllowed\(CopyLetter,PasteLetter,CutLetter\)/);
 assert.match(ahk,/Enabled := BridgeConfigValid/);
 assert.match(ahk,/if !BridgeLettersAllowed\(x,y,z\)/);
 assert.match(ahk,/Toggle\(\*\) \{[\s\S]*?if !BridgeConfigValid[\s\S]*?return/);
 assert.match(ahk,/Calibrate\(\) \{[\s\S]*?if !BridgeConfigValid[\s\S]*?return/);
});
test('diagnostics identify absent, incompatible, duplicate, obsolete and custom registrations per profile',()=>{
 assert.equal(bindingsReady(entries),true);
 assert.equal(bindingStatus(entries).custom,false);
 assert.deepEqual(bindingProblems(entries.slice(1)),['Copiar: sem associação']);
 assert.equal(bindingsReady([...entries,{name:'bridge-prepare-v2',shortcut:'Ctrl+Shift+5'}]),false);
 assert.equal(bindingsReady([...entries,{name:'bridge-cut-v3',shortcut:'Ctrl+Shift+F'}]),false);
 assert.equal(bindingsReady(entries.map((e,i)=>i===0?{...e,shortcut:''}:e)),false);
 assert.equal(bindingsReady(entries.map((e,i)=>i===0?{...e,shortcut:'Ctrl+Shift+L'}:e)),false);
 const custom=entries.map((e,i)=>i===0?{...e,shortcut:'Ctrl+Shift+C'}:e);
 assert.equal(bindingsReady(custom),true);assert.equal(bindingStatus(custom).custom,true);
 assert.equal(bindingStatus(custom).entries[0].actual,'Ctrl+Shift+C');
 assert.equal(bindingsReady(entries.map((e,i)=>i===0?{...e,shortcut:'Ctrl+Shift+X'}:e)),false);
 assert.equal(bindingsReady(undefined),false);
 assert.equal(bindingsReady([...entries,{name:'_execute_action',shortcut:''}]),true);
 assert.equal(bindingsReady([...entries,entries[0]]),false);
});
test('startup-only prior-instance detection does not terminate another process or affect hotkeys',()=>{
 const check=ahk.slice(ahk.indexOf('OtherTabCopyRunning() {'),ahk.indexOf('BridgeLettersAllowed(copy,paste,cut) {'));
 assert.match(check,/WinGetList\("ahk_class AutoHotkey"\)/);
 assert.match(check,/hwnd = A_ScriptHwnd/);
 assert.match(check,/DetectHiddenWindows\(previous\)/);
 assert.doesNotMatch(check,/WinClose|ProcessClose|TerminateProcess/);
 assert.match(ahk,/if OtherTabCopyRunning\(\) \{[\s\S]*?ExitApp\(2\)/);
 assert.equal((ahk.match(/OtherTabCopyRunning\(\)/g)||[]).length,2);
});
test('popup key handling admits exactly the standard shortcuts in a deliberate popup context',()=>{
  const e={key:'c',ctrlKey:true};
  for(const [key,action] of [['c','copy'],['x','cut'],['v','paste']])assert.equal(popupOperation({...e,key}),action);
  for(const patch of [{shiftKey:true},{altKey:true},{metaKey:true},{repeat:true},{ctrlKey:false},{key:'k'},{defaultPrevented:true},{target:{isContentEditable:true}},{target:{closest:()=>true}}])assert.equal(popupOperation({...e,...patch}),null);
  for(const context of [{busy:true},{ready:false},{hasSelection:true}])assert.equal(popupOperation(e,context),null);
});
test('popup labels are the primary shortcuts; technical combinations absent from action labels',()=>{
 const html=readFileSync(new URL('../Extension/popup.html',import.meta.url),'utf8');
 for(const key of ['C','X','V'])assert.ok(html.includes('<kbd>Ctrl+'+key+'</kbd>'));
 assert.doesNotMatch(html,/Ctrl\+Shift/);
});
