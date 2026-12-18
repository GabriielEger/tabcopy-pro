import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const s=read('../AutoHotkey/TabStrip.ahk'),a=read('../AutoHotkey/TabCopy.ahk');
const blocks=(src,x,y)=>src.slice(src.indexOf(x),src.indexOf(y,src.indexOf(x)+x.length));
const allow=blocks(s,'RootFallbackAllowed(status) {','RootContainerRole(role) {');
const container=blocks(s,'RootContainerRole(role) {','RootRectContains(rect,c) {');
const containers=new Set([...container.matchAll(/role = (\d+)/g)].map(m=>+m[1]));
const alternate=new Set([...allow.matchAll(/status = "([^"]+)"/g)].map(m=>m[1]));
const click={px:115,py:25,dpi:96,y:25,hwnd:9};
const bounds=[0,0,240,40], outside=[250,0,300,40];
const n=(role,children=[],options={})=>({role,children,rect:bounds,pid:7,hwnd:0,visible:true,...options});
const root=(...children)=>n(50032,children,{hwnd:9});
const tab=(children=[],options={})=>n(50019,children,options);
const list=(...children)=>n(50018,children);
// Independent policy model for fixtures: NOT a COM/Windows execution.
function prove(tree,{point=click,limit=512,maxDepth=12,active=()=>true,live=true}={}){
 let selected=0,seen=0;
 const hit=([l,t,r,b])=>l<r&&t<b&&point.px>=l&&point.px<r&&point.py>=t&&point.py<b;
 const valid=([l,t,r,b])=>hit([l,t,r,b])&&b-t<=70*point.dpi/96&&point.y+(t-point.py)/(point.dpi/96)>=-12&&point.y+(b-point.py)/(point.dpi/96)<=75;
 function scan(node,depth,inList,inItem){
  if(!active()||depth>maxDepth||node.children.length>limit-seen)return false;
  for(const ch of node.children){
   seen++;
   if(!hit(ch.rect)||!ch.visible)continue;
   if(ch.pid!==7||ch.hwnd&&ch.hwnd!==point.hwnd)return false;
   if(ch.role===50019){
    if(!inList||inItem||selected||!valid(ch.rect))return false;
    selected++;
    if(!scan(ch,depth+1,true,true))return false;
   }else if(containers.has(ch.role)){
    if(!scan(ch,depth+1,inList||ch.role===50018,inItem))return false;
   }else if(inItem&&[50020,50006].includes(ch.role)){
    if(!scan(ch,depth+1,true,true))return false;
   }else return false;
  }
  return active();
 }
 return tree.pid===7&&tree.hwnd===point.hwnd&&scan(tree,0,false,false)&&selected===1&&live&&active();
}
test('root proof accepts actual tab, label, favicon, nested grouped/pinned tab, not generic wrappers alone',()=>{
 const cases=[root(list(tab())),root(n(50025,[n(50033,[list(n(50026,[tab([n(50020),n(50006)])]))])])),root(list(tab(),tab([],{rect:outside})))];
 for(const tree of cases)assert.equal(prove(tree),true);
 for(const tree of [root(n(50025)),root(list(n(50025))),root(tab()),root(list(n(50020))),root(list(tab([],{rect:[0,0,240,80]})))])assert.equal(prove(tree),false);
 assert.deepEqual([...containers].sort(),[50018,50025,50026,50032,50033,50037]);
});
test('root proof rejects close control, overlapping interactive siblings, page tabs, other process/window, occlusion and ambiguous items',()=>{
 for(const tree of [
  root(list(tab([n(50000)]))),root(list(tab([n(50020,[n(50000)])]))),root(list(tab(),n(50000))),
  root(list(tab(),n(50020))),root(n(50030,[list(tab())])),root(n(50004,[list(tab())])),root(n(50021,[list(tab())])),
  root(list(tab([],{pid:8}))),root(list(tab([],{hwnd:10}))),root(list(tab([],{visible:false}))),
  root(list(tab(),tab())),root(list(tab([tab()]))),root(list(tab(),n(99999)))
 ])assert.equal(prove(tree),false);
 assert.equal(prove(root(list(tab([n(50000,[],{rect:outside})])))),true);
 assert.equal(prove(root(list(tab())),{live:false}),false);
});
test('same remembered point proof, invalidation and finite scan limits',()=>{
 const tree=root(list(tab()));
 assert.equal(prove(tree,{point:{...click,liveMouse:{x:9999,y:-9999}}}),true);
 assert.equal(prove(tree,{active:()=>false}),false);
 let checks=0;assert.equal(prove(tree,{active:()=>++checks<4}),false);
 assert.equal(prove(tree,{maxDepth:1}),false);
 assert.equal(prove(tree,{limit:1}),false);
 assert.equal(prove(tree,{point:{...click,hwnd:10}}),false);
});
test('root alternate only for incomplete and generic hit, with positive deny and manual fallback veto',()=>{
 for(const status of ['uia-no-tab-ancestor','uia-native-root-unverified','uia-wrapper-no-tab-item','uia-budget-exceeded','uia-error-role','uia-error-ancestry','uia-not-tab-role-50032','uia-not-tab-role-50037'])assert.ok(alternate.has(status));
 for(const status of ['uia-interactive-boundary-50000','uia-not-tab-role-50030','uia-not-tab-role-50004','uia-not-tab-role-50005','uia-not-tab-role-50021','uia-pid-mismatch','uia-other-native-window','uia-tab-rectangle-invalid','root-blocked-role-50000'])assert.ok(!alternate.has(status));
 const mouse=read('../AutoHotkey/ProofWorker.ahk');
 assert.match(mouse,/!detection.region && RootFallbackAllowed\(detection.status\)/);
 assert.match(mouse,/DetectNativeTabFromRoot\(c,\(\) => WorkerCurrent\(c,parent\),uia\)/);
 assert.match(mouse,/ManualFallbackAllowed\(first.status\)\s*&& detection.status = "root-provider-unavailable"/);
 assert.equal((mouse.match(/DetectNativeTabFromRoot\(/g)||[]).length,1);
 assert.match(s,/deadline:Min\(c.releasedAt\+2700,TickNow\(\)\+1200\)/);
 assert.match(s,/depth > 12 \|\| !RootSearchAlive\(st\)/);
 assert.match(s,/length > 512-st.visited/);
 assert.match(s,/scanStarted := true\s*if !RootSearchChildren/);
 assert.match(s,/scanStarted \? "root-provider-error" : "root-provider-unavailable"/);
 assert.match(s,/ComCall\(8,node,"Int",2,"Ptr",condition,"Ptr",cache/);
 assert.match(s,/if !inList \|\| inItem \|\| !RootTabRect\(rect,c\) \|\| st.item/);
 assert.match(s,/pid != st.pid \|\| \(native && native != c.hwnd\)/);
 assert.match(s,/rect.l != old.l \|\| rect.t != old.t \|\| rect.r != old.r \|\| rect.b != old.b/);
 assert.match(s,/if !RootSearchAlive\(st\)\s*return TabProof\("root-budget-or-context"/);
});
test('point capture is one physical sample and DPI context is restored; guard does not inspect later mouse',()=>{
 const context=blocks(a,'Context(hovered := false) {','PhysicalClientGeometry(hwnd) {');
 assert.equal((context.match(/GetPhysicalCursorPos/g)||[]).length,1);
 assert.doesNotMatch(context,/MouseGetPos/);
 assert.match(context,/WindowFromPhysicalPoint","Int64",NumGet\(pt,0,"Int64"\)/);
 assert.match(context,/x := \(px-physical.x\)\/scale, y := \(py-physical.y\)\/scale/);
 const geometry=blocks(a,'PhysicalClientGeometry(hwnd) {','IsTabStripCandidate(c) {');
 assert.match(geometry,/finally \{\s*if previous\s*DllCall\("User32\\SetThreadDpiAwarenessContext","Ptr",previous,"Ptr"\)/);
 assert.doesNotMatch(blocks(a,'ClickStillCurrent(click) {','RecordOperation(key,message) {'),/MouseGetPos|\bContext\(|GetPhysicalCursorPos|WindowFromPhysicalPoint/);
});
test('new root proof requests numeric metadata only; no commands, keyboard or text access in proof',()=>{
 const proof=s.slice(s.indexOf('RootFallbackAllowed(status) {'));
 assert.match(proof,/for property in \[30002,30003,30001,30022,30020\]/);
 assert.doesNotMatch(proof,/CurrentName|A_Clipboard|WinGetTitle|SendInput|SendChord|SetTimer|FileAppend/);
 assert.match(proof,/if st.item\s*ObjRelease\(st.item\)/);
 assert.match(proof,/if children\s*ObjRelease\(children\)/);
});

test('startup root-geometry fixture provides the DPI and point fields required by the pure proof',()=>{
 const self=blocks(a,'SelfTest() {','SendChord(letter) {');
 assert.match(self,/sample := \{[^}]*dpi:96[^}]*px:220[^}]*py:122/);
 assert.match(self,/RootTabRect\([^\n]+sample\)/);
});
