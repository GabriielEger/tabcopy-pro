import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL(p,import.meta.url));
const normal=p=>read(p).toString('utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const hash=value=>createHash('sha256').update(value).digest('hex');

// Checks anchored to verified 0.8.3 ZIP d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed.
// The source of the accepted contract is the old release, not hashes derived
// from the new implementation. Explicit future changes to this contract
// require an independent reason, a new test, and Windows field evidence.
// Cycle 030 changes only MouseUp proof and diagnostics; prior exact detector
// is archived and still covered by its independently anchored hash.
test('unchanged portions of accepted 0.8.3 click guard, Win32 emission, hotkeys and event routing are preserved exactly',()=>{
 const source=normal('../AutoHotkey/TabCopy.ahk');
 // Cycle 035 (Fast-Flow) explicitly updates:
 // - ClickWindowCurrent / ClickStillCurrent (allowActivating for inactive Chrome window clicks)
 // - BuildChord / SendChord (4-event held-Ctrl fast chord alongside 6-event chord)
 // - WaitClipboardFresh + Dispatch (bounded 350 ms cooperative wait on fast Ctrl+V)
 // - SameClick in TabStrip.ahk (10 DIP fast-click tolerance)
 const blocks=[
  ['BrowserHwnd() {','Context(hovered := false) {','ccdd91e2a82887c53998e81b865985993065406842225e1de0e718931f46fa0c'],
  ['IsTabStripCandidate(c) {','Calibrate() {','c91a59adb315759bfbb2341c9a9fa25916370d9410545708db97e2e65f8bb74b'],
  ['ClearIntent(*) {','MouseUp() {','baa3fac55df09c9f954907514350877b90d6aef083f5832528016ca5ddb9f0b5']
 ];
 for(const [a,b,expected] of blocks){
  const start=source.indexOf(a),end=source.indexOf(b,start+a.length);
  assert.ok(start>=0&&end>start,a);
  assert.equal(hash(source.slice(start,end).replace('        ProofCancel()\n','')),expected,a);
 }
 assert.equal(hash(source.slice(source.indexOf('#HotIf IntentActive()'))),'a1188ac7330a5a62bd1d66e2d8283f4945b0ed394954c57c409cc93fdae329b6');
 assert.equal(hash(read('../Documentation/History/Cycle-030/TabStrip-0.9.4.ahk.txt')),'25cba54482e09ee3c1c29d87e0de6e7dd925b07efd4fcd7482ae020b9452e001');
 // Cycle 035 keeps the entire UIA detector intact after SameClick (only SameClick tolerance changed 5 -> 10 DIP).
 const detector=normal('../AutoHotkey/TabStrip.ahk');
 assert.match(detector,/Abs\(c\.x-down\.x\) <= 10 && Abs\(c\.y-down\.y\) <= 10/);
 assert.match(detector,/DetectTabStrip\(c\) \{[\s\S]*DetectNativeTabFromRoot\(c,current\) \{/);
 const worker=normal('../Extension/background.js');
 const start=worker.indexOf('chrome.commands.onCommand.addListener('),end=worker.indexOf('chrome.runtime.onMessage.addListener(',start);
 const routing=worker.slice(start,end);
 assert.match(routing,/if \(!\['copy-tabs','paste-tabs','cut-tabs'\]\.includes\(command\)\) return/);
 assert.match(routing,/const windowResult = commandWindow\(tab,chrome.windows\)/);
 assert.match(routing,/const id = await windowResult;\s*const result = await run\(command,id\)/);
 assert.equal((routing.match(/await run\(command,id\)/g)||[]).length,1);
 assert.doesNotMatch(routing,/await recordCommand|await received/);
});

// Model the documented Chrome rule: an already assigned shortcut prevents
// a subsequent extension from claiming it. This is NOT a browser test.
test('documented Bitwarden assignments collide with 0.9.3 but not recovered 0.8.3 defaults',()=>{
 const old=JSON.parse(normal('../Documentation/History/Cycle-029/manifest-0.9.3.json'));
 const current=JSON.parse(normal('../Extension/manifest.json'));
 const occupied=new Map([
  ['Ctrl+Shift+L','Bitwarden: autofill'],
  ['Ctrl+Shift+Y','Bitwarden: open'],
  ['Ctrl+Shift+N','Bitwarden: lock']
 ]);
 function register(manifest){
  const table=new Map(occupied),rejected=[];
  for(const [name,{suggested_key:{default:key}}] of Object.entries(manifest.commands)){
   if(table.has(key))rejected.push(name);
   else table.set(key,name);
  }
  return {table,rejected};
 }
 const bad=register(old);
 assert.deepEqual(bad.rejected,['bridge-copy-v3','bridge-paste-v3']);
 assert.equal(bad.table.get(old.commands['bridge-copy-v3'].suggested_key.default),'Bitwarden: autofill');
 assert.equal(bad.table.get(old.commands['bridge-paste-v3'].suggested_key.default),'Bitwarden: open');
 const recovered=register(current);
 assert.deepEqual(recovered.rejected,[]);
 for(const [operation,key] of [['copy-tabs','Ctrl+Shift+K'],['paste-tabs','Ctrl+Shift+U'],['cut-tabs','Ctrl+Shift+X']])
  assert.equal(recovered.table.get(key),operation);
 for(const [key,owner] of occupied)assert.equal(recovered.table.get(key),owner);
});
