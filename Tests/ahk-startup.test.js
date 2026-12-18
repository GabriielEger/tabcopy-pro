import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ahk=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const launcher=readFileSync(new URL('../Iniciar-TabCopy.cmd',import.meta.url),'utf8');
test('static: initial state precedes hook and readiness',()=>{
  for(const entry of ['Ready := false','Enabled := false','Regions := Map()']) assert.ok(ahk.indexOf(entry)>=0 && ahk.indexOf(entry)<ahk.indexOf('InstallKeybdHook()'));
  assert.ok(ahk.indexOf('Ready := true')>ahk.indexOf('InstallKeybdHook()'));
});
test('static: both HotIf predicates guard readiness and state',()=>{
  assert.match(ahk,/BrowserHwnd\(\) \{\s*global Ready\s*if !IsSet\(Ready\) \|\| !Ready/);
  assert.match(ahk,/TabIntent\(key := "v"\) \{\s*global ArmedHwnd, IntentHook, ArmedClick, Ready, Enabled\s*if !Ready \|\| !Enabled \|\| !IsSet\(ArmedHwnd\)/);
  assert.match(ahk,/ShortcutContext\(key\) \{[\s\S]*if !Ready \|\| !Enabled\s*return false/);
});
test('static: no console write or secondary test process at startup',()=>{
  assert.doesNotMatch(ahk,/FileAppend\s*\(/i);
  assert.doesNotMatch(launcher,/--self-test|\/ErrorStdOut|\/validate/i);
  assert.match(ahk,/try \{\s*SelfTest\(\)\s*\} catch Error as e \{\s*MsgBox/);
});
