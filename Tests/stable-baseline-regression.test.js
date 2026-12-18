import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL(p,import.meta.url));
const normal=p=>read(p).toString('utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const hash=value=>createHash('sha256').update(value).digest('hex');

test('core click guard, hotkeys, UIA detector, and background command routing remain intact',()=>{
 const source=normal('../AutoHotkey/TabCopy.ahk');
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

test('manifest defaults are Bitwarden-safe (K/U/X) and never collide with L/Y/N or require nativeMessaging',()=>{
 const current=JSON.parse(normal('../Extension/manifest.json'));
 assert.equal(current.permissions.includes('nativeMessaging'),false);
 const occupied=new Map([
  ['Ctrl+Shift+L','Bitwarden: autofill'],
  ['Ctrl+Shift+Y','Bitwarden: open'],
  ['Ctrl+Shift+N','Bitwarden: lock']
 ]);
 const table=new Map(occupied),rejected=[];
 for(const [name,{suggested_key:{default:key}}] of Object.entries(current.commands)){
  if(table.has(key))rejected.push(name);
  else table.set(key,name);
 }
 assert.deepEqual(rejected,[]);
 for(const [operation,key] of [['copy-tabs','Ctrl+Shift+K'],['paste-tabs','Ctrl+Shift+U'],['cut-tabs','Ctrl+Shift+X']])
  assert.equal(table.get(key),operation);
 for(const [key,owner] of occupied)assert.equal(table.get(key),owner);
});
