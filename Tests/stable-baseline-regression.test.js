import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL(p,import.meta.url));
const normal=p=>read(p).toString('utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const hash=value=>createHash('sha256').update(value).digest('hex');

test('core click guard, hotkeys, UIA detector, and background command routing remain intact',()=>{
 const source=normal('../AutoHotkey/TabCopy.ahk');
 assert.match(source,/IsSupportedBrowserWindow\(hwnd\)/);
 assert.match(source,/BrowserHwnd\(\) \{[\s\S]*IsSupportedBrowserWindow\(hwnd\)/);
 assert.match(source,/IsTabStripCandidate\(c\) \{[\s\S]*c\.y <= 70 \|\| c\.x <= 260 \|\| c\.x >= c\.w-260/);
 const clearStart=source.indexOf('ClearIntent(*) {'),clearEnd=source.indexOf('MouseUp() {',clearStart);
 assert.ok(clearStart>=0&&clearEnd>clearStart);
 assert.equal(hash(source.slice(clearStart,clearEnd).replace('        ProofCancel()\n','')),'baa3fac55df09c9f954907514350877b90d6aef083f5832528016ca5ddb9f0b5','ClearIntent(*) {');
 assert.equal(hash(source.slice(source.indexOf('#HotIf IntentActive()'))),'a1188ac7330a5a62bd1d66e2d8283f4945b0ed394954c57c409cc93fdae329b6');
 const detector=normal('../AutoHotkey/TabStrip.ahk');
 assert.match(detector,/Abs\(c\.x-down\.x\) <= 10 && Abs\(c\.y-down\.y\) <= 10/);
 assert.match(detector,/DetectTabStrip\(c, warmUia := 0\) \{[\s\S]*DetectNativeTabFromRoot\(c,current,warmUia := 0\) \{/);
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
