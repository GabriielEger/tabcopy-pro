import test from 'node:test';
import assert from 'node:assert/strict';
import {instantCuts} from '../Extension/instant-cut.js';
import {decode} from '../Extension/protocol.js';
import {operationCode} from '../Extension/operation-status.js';
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};

test('copy captures selection before a slow badge and a second operation completes while cosmetic API is blocked',async()=>{
 const badge=deferred(),captured=deferred();
 let selected=[{url:'https://first.example/',index:0}],open=false,text='',listener,first=true;
 const cosmetic=[];
 const storage={};
 globalThis.chrome={
  runtime:{id:'mock',getURL:x=>'chrome-extension://mock/'+x,getContexts:async()=>open?[{}]:[],sendMessage:async m=>{if(m.operation==='write')text=m.text;return {ok:true,text};},onMessage:{addListener:f=>listener=f}},
  offscreen:{createDocument:async()=>open=true,closeDocument:async()=>open=false},
  tabs:{query:async()=>{const snapshot=structuredClone(selected);captured.resolve();return snapshot;}},
  action:{setBadgeBackgroundColor:async()=>{if(first){first=false;await badge.promise;}},setBadgeText:async({text})=>cosmetic.push(text),setTitle:async({title})=>cosmetic.push(title)},
  storage:{session:{set:async x=>Object.assign(storage,x)}},
  commands:{onCommand:{addListener:()=>{}}}
 };
 try{
  await import('../Extension/background.js?slowBadge');
  const command=()=>new Promise(r=>listener({target:'worker',operation:'copy-tabs',windowId:1},{id:'mock',url:'chrome-extension://mock/popup.html'},r));
  const within=p=>Promise.race([p,new Promise((_,reject)=>setTimeout(()=>reject(Error('badge held operation')),350))]);
  const res=command();
  await within(captured.promise);
  selected=[{url:'https://later.example/',index:1}];
  assert.equal((await within(res)).ok,true);
  assert.deepEqual(decode(text),[{url:'https://first.example/'}]);
  // Old code would remain busy or wait until the cosmetic promise resolved.
  assert.equal((await within(command())).ok,true);
  assert.deepEqual(decode(text),[{url:'https://later.example/'}]);
  assert.deepEqual(cosmetic,[]);
  badge.resolve();
  await new Promise(r=>setImmediate(r));
  assert.equal(cosmetic[0],'OK');
  assert.match(cosmetic[1],/^TabCopy: .*1/);
 }finally{badge.resolve();delete globalThis.chrome;}
});

test('cut requests selection before slow window metadata and cuts loading tabs immediately via pendingUrl',async()=>{
 const window=deferred(),queried=deferred();
 const events=[];let text='prior clipboard';
 const loadingTab={id:1,windowId:1,index:0,status:'loading',url:'https://first.example/',pendingUrl:'https://next.example/'};
 const api={tabs:{query:async()=>{queried.resolve();return [loadingTab];},get:async()=>loadingTab,remove:async()=>events.push('remove')},windows:{get:()=>window.promise},storage:{local:{get:async()=>({}),set:async()=>events.push('save')}}};
 const cuts=instantCuts(api,async(op,v)=>{events.push(op);if(op==='write')text=v;return text;});
 const result=cuts.cut(1);const timely=await Promise.race([queried.promise.then(()=>true),new Promise(r=>setTimeout(()=>r(false),250))]);
 window.resolve({id:1,type:'normal',incognito:false});assert.equal(timely,true);
 const msg=await result;
 assert.match(msg,/1 aba\(s\) recortadas/);
 assert.ok(events.includes('remove'));
 assert.ok(text.includes('https://next.example/'));
});

test('keyboard worker exposes precise refused-selection reason without URL or clipboard leakage',async()=>{
 let listen,resolve,selection=[{url:'javascript:PRIVATE_SECRET',index:0}];
 const log={};
 const api={runtime:{id:'mock',getURL:x=>'chrome-extension://mock/'+x,onMessage:{addListener:()=>{}}},storage:{session:{set:async x=>{Object.assign(log,x);if(x.lastCommand?.phase==='concluído')resolve(x.lastCommand);}}},tabs:{query:async()=>selection},windows:{get:async()=>({id:1,type:'normal',incognito:false})},action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},commands:{onCommand:{addListener:f=>listen=f}}};
 globalThis.chrome=api;
 try{
  await import('../Extension/background.js?diagnosticCode');
  const command=op=>new Promise(r=>{resolve=r;listen(op,{windowId:1});});
  let result=await command('copy-tabs');assert.equal(result.code,'selection_url');assert.equal(result.ok,false);
  selection=[{id:2,windowId:1,index:0,url:'https://private.example/',pendingUrl:'javascript:PRIVATE_SECRET'}];
  result=await command('cut-tabs');assert.equal(result.code,'selection_url');assert.equal(result.ok,false);
  assert.doesNotMatch(JSON.stringify(log),/PRIVATE_SECRET|private\.example/);
 }finally{delete globalThis.chrome;}
});
