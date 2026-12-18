import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../AutoHotkey/TabCopy.ahk',import.meta.url),'utf8');
const strip=readFileSync(new URL('../AutoHotkey/TabStrip.ahk',import.meta.url),'utf8');
// Targeted lexical check: AHK ASCII identifiers are case insensitive.
// Not a full parser: checks ordinary := assignments to project function names.
test('static: no direct assignment shadows a project function name',()=>{
 const code=(source+'\n'+strip).replace(/^\uFEFF/gm,'');
 const functions=new Set([...code.matchAll(/^([A-Za-z_]\w*)\([^\n]*\) \{/gm)].map(m=>m[1].toLowerCase()));
 const assignments=[...code.matchAll(/(?<![.\w])([A-Za-z_]\w*)\s*:=/g)].map(m=>m[1].toLowerCase());
 assert.ok(functions.has('istabstripcandidate'));
 assert.deepEqual(assignments.filter(n=>functions.has(n)),[]);
});
test('static: MouseUp stores HWND separately from callable predicate',()=>{
 const body=source.slice(source.indexOf('MouseUp() {'),source.indexOf('TabIntent(key'));
 assert.match(body,/pressedHwnd := PressHwnd/);
 assert.match(body,/!pressedHwnd \|\| !IsTabStripCandidate\(c\) \|\| c\.hwnd != pressedHwnd/);
 assert.match(body,/ArmedHwnd := pressedHwnd/);
 assert.doesNotMatch(body,/\bcandidate\b/i);
});
test('static: startup self-test explicitly exercises the candidate predicate',()=>{
 const body=source.slice(source.indexOf('SelfTest() {'),source.indexOf('SendChord(letter) {'));
 assert.match(body,/!IsTabStripCandidate\(sample\) \|\| IsTabStripCandidate\(false\)/);
});
