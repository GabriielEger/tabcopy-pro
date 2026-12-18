import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {operationMessage,operationCode,issue} from '../Extension/operation-status.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const s=read('../AutoHotkey/TabStrip.ahk'),a=read('../AutoHotkey/TabCopy.ahk'),worker=read('../AutoHotkey/ProofWorker.ahk');
const block=(src,start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)+start.length));
const passive=new Set([...block(s,'PassiveTabRole(role) {','ManualFallbackAllowed(status) {').matchAll(/role = (\d+)/g)].map(x=>Number(x[1])));
const manual=new Set([...block(s,'ManualFallbackAllowed(status) {','TabProof(status,region,roles,started) {').matchAll(/status = "([^"]+)"/g)].map(x=>x[1]));
// A model of the proof policy, not COM or real Windows behavior.
// Its constants are taken from the actual AHK source; the oracle cases below
// independently express the accepted and rejected situations.
function prove(roles,{pid=true,root=true,rectangle=true}={}){
 if(!pid)return false;
 let tab=false,requiresItem=false;
 for(const role of roles){
  if([50030,50004,50000,50005].includes(role))return false;
  if(!tab&&!passive.has(role))return false;
  if(!tab&&[50025,50026,50033].includes(role))requiresItem=true;
  if(!tab&&role===50018&&requiresItem)return false;
  if(!tab&&[50018,50019].includes(role)){if(!rectangle)return false;tab=true;}
 }
 return tab&&root;
}
test('tab title, icon, neutral nested pane, group, custom wrapper and direct TabItem require actual tab ancestor',()=>{
 for(const path of [[50018,50032],[50019,50018,50032],[50020,50019,50018,50032],[50006,50019,50032],[50033,50019,50032],[50025,50033,50026,50019,50018,50032]])assert.equal(prove(path),true,String(path));
 for(const path of [[50033,50018,50032],[50026,50018,50032],[50025,50018,50032],[50033,50032],[50020,50033,50032],[50000,50019,50032],[50004,50019,50032],[50005,50019,50032],[50021,50019,50032],[50019,50030,50032],[50008,50019,50032]])assert.equal(prove(path),false,String(path));
 for(const options of [{pid:false},{root:false},{rectangle:false}])assert.equal(prove([50033,50019,50032],options),false);
 assert.deepEqual([...passive].sort(),[50006,50018,50019,50020,50025,50026,50033].sort());
 assert.match(s,/if !PassiveTabRole\(firstRole\)[\s\S]*stage := "root"/);
 assert.match(s,/roles.Push\(role\)[\s\S]*if !region && !PassiveTabRole\(role\)[\s\S]*if !region && \(role = 50018 \|\| role = 50019\)/);
 assert.match(s,/if !region && role = 50018 && requiresItem\s*return TabProof\("uia-wrapper-no-tab-item"/);
 assert.match(s,/if !verifiedWindow \|\| A_TickCount > deadline[\s\S]*return TabProof\("auto-confirmed",region,roles,started\)/);
});
test('saved calibration cannot shadow auto proof, wrong PID, unknown role, document, resize or interactive control',()=>{
 const select=(auto,saved)=>auto.region?'auto':manual.has(auto.status)&&saved?'manual':'deny';
 assert.equal(select({region:true},true),'auto');
 assert.equal(select({region:false,status:'uia-root-unavailable'},true),'manual');
 assert.equal(select({region:false,status:'uia-root-unavailable'},false),'deny');
 for(const status of ['uia-wrapper-no-tab-item','uia-not-tab-role-50021','uia-interactive-boundary-50000','uia-pid-mismatch','uia-other-native-window','uia-tab-rectangle-invalid','uia-native-root-unverified','uia-no-tab-ancestor','uia-budget-exceeded','uia-error-role','uia-error-ancestry'])assert.equal(select({region:false,status},true),'deny');
 assert.match(a,/DetectCaptionStrip\(c,down\)[\s\S]*ProofStart\(c,epoch\)[\s\S]*if !detection.region && ManualFallbackAllowed\(detection.status\) && Regions.Has\(c.key\)/);
 assert.match(a,/hook.InProgress && region && BrowserHwnd\(\) = pressedHwnd && RegionContains\(region,c\) && ClickStillCurrent\(c\)/);
});
test('diagnostic trace contains only numeric UIA roles, elapsed time and normalized geometry; no private content',()=>{
 const trace=block(s,'TabProof(status,region,roles,started) {','DetectTabStrip(c) {');
 const detail=block(a,'DetectionDetail(detection,c) {','TickNow() {');
 assert.match(trace,/roles:trace,elapsedMs:A_TickCount-started/);
 assert.match(detail,/detection.roles/);
 assert.doesNotMatch(trace+detail,/A_Clipboard|WinGetTitle|CurrentName|http|FileAppend|IniWrite/);
 assert.equal(operationCode(issue('source_pending')),'source_pending');
 assert.equal(operationCode(new Error('https://private.example/token')),'unknown');
 assert.equal(operationMessage('https://private.example/'),'');
});
test('icon mapping and original popup brand are local PNGs at correct dimensions',()=>{
 const m=JSON.parse(read('../Extension/manifest.json')),html=read('../Extension/popup.html');
 assert.equal(m.name,'TabCopy PRO');assert.match(html,/src="icons\/icon-64.png"/);
 for(const [size,path] of [...Object.entries(m.icons),...Object.entries(m.action.default_icon),['64','icons/icon-64.png'],['256','icons/icon-256.png']]){
  const b=readFileSync(new URL('../Extension/'+path,import.meta.url));assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),Number(size));assert.equal(b.readUInt32BE(20),Number(size));
 }
});

test('a transient UIA failure permits at most one re-observation of stored click; semantic denials and expired/context-changed clicks never recheck',()=>{
 const mouse=block(a,'MouseUp() {','ClickFailureDetail(reason,down,up) {');
 const condition=/if !detection.region && RootFallbackAllowed\(detection.status\) && WorkerCurrent\(c,parent\)\s*&& TickNow\(\)-c.releasedAt <= 1750/;
 assert.match(worker,condition);
 assert.equal((worker.match(/DetectTabStrip\(c[,)]/g)||[]).length,2);
 assert.equal((mouse.match(/releasedAt := TickNow\(\)/g)||[]).length,1);
 assert.match(worker,/detection.firstStatus := first.status/);
 assert.match(worker,/ManualFallbackAllowed\(first.status\)\s*&& detection.status = "root-provider-unavailable"/);
 assert.match(worker,/WorkerCurrent\(c,parent\) && TickNow\(\)-c.releasedAt <= 1000/);
 assert.match(mouse,/if epoch != IntentEpoch \|\| !Resolving \|\| !IsObject\(ResolvingClick\)\s*return/);
 assert.match(mouse,/if hook.InProgress && region && BrowserHwnd\(\) = pressedHwnd && RegionContains\(region,c\) && ClickStillCurrent\(c\)/);
 for(const status of ['uia-point-unavailable','uia-root-unavailable','uia-error-create','uia-error-point','uia-error-root'])assert.ok(manual.has(status));
 for(const status of ['uia-interactive-boundary-50000','uia-pid-mismatch','uia-not-tab-role-50030','uia-no-tab-ancestor','uia-budget-exceeded','uia-rectangle-invalid'])assert.ok(!manual.has(status));
});
