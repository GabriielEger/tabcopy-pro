import test from 'node:test';
import assert from 'node:assert/strict';
import {decode} from '../Extension/protocol.js';

// The real worker and modules, simulated Chrome API and shared clipboard.
// Run copy/cut and paste in separate worker instances (separate profiles).
test('single-command C/X/V with Google search source and Google destination in fresh profile workers; immediate cut, ordered paste and no collateral closure',async()=>{
 let clipboard='',next=100;
 const makeProfile=(windowId,initial)=>{
  const data={},tabs=initial.map((t,index)=>({windowId,index,groupId:-1,pinned:false,...t})),removed=[],created=[];
  let listen,opened=false,resolveCommand;
  const area={
   get:async k=>({[k]:structuredClone(data[k])}),
   set:async values=>{Object.assign(data,structuredClone(values));if(values.lastCommand?.phase==='concluído'){resolveCommand?.(values.lastCommand);resolveCommand=null;}},
   remove:async k=>{delete data[k];}
  };
  const api={
   storage:{session:area,local:area},
   extension:{isAllowedFileSchemeAccess:async()=>true},
   windows:{getLastFocused:async()=>({id:windowId,type:'normal',focused:true}),get:async id=>({id,type:'normal',incognito:false})},
   runtime:{id:'mock',getURL:s=>'chrome-extension://mock/'+s,getContexts:async()=>opened?[{}]:[],sendMessage:async m=>{if(m.operation==='write')clipboard=m.text;return {ok:true,text:clipboard};},onMessage:{addListener:()=>{}}},
   offscreen:{createDocument:async()=>{opened=true;},closeDocument:async()=>{opened=false;}},
   tabs:{
    query:async q=>tabs.filter(t=>t.windowId===q.windowId&&(!q.highlighted||t.highlighted)),
    get:async id=>tabs.find(t=>t.id===id),
    remove:async ids=>{assert.ok(data.cutRecoveryV1?.length);assert.ok(decode(clipboard).length);for(const id of ids){removed.push(id);tabs.splice(tabs.findIndex(t=>t.id===id),1);}},
    create:async t=>{assert.equal(opened,false);assert.equal(t.windowId,windowId);created.push(t.url);const item={...t,id:next++,groupId:-1};tabs.push(item);return item;}
   },
   action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},
   commands:{onCommand:{addListener:f=>{listen=f;}}}
  };
  return {api,data,tabs,removed,created,command:name=>new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('worker command not completed: '+name)),1000);
   resolveCommand=result=>{clearTimeout(timeout);resolve(result);};
   listen(name,{windowId});
  })};
 };
 const a=makeProfile(1,[{id:1,url:'https://www.google.com/search?q=teste%20tabcopy',highlighted:true},{id:2,url:'file:///C:/example.txt',highlighted:true},{id:3,url:'https://example.com/keep',highlighted:false}]);
 const b=makeProfile(2,[{id:4,url:'https://google.com/',highlighted:false}]);
 try {
  globalThis.chrome=a.api;
  await import('../Extension/background.js?profile=source');
  assert.equal((await a.command('copy-tabs')).ok,true);
  assert.deepEqual(a.removed,[]);
  assert.deepEqual(decode(clipboard).map(t=>t.url),['https://www.google.com/search?q=teste%20tabcopy','file:///C:/example.txt']);
  globalThis.chrome=b.api;
  await import('../Extension/background.js?profile=destination');
  assert.equal((await b.command('paste-tabs')).ok,true);
  assert.deepEqual(b.created,['https://www.google.com/search?q=teste%20tabcopy','file:///C:/example.txt']);
  assert.deepEqual(b.removed,[]);
  globalThis.chrome=a.api;
  assert.equal((await a.command('cut-tabs')).ok,true);
  assert.deepEqual(a.removed,[1,2]);
  assert.deepEqual(a.tabs.map(t=>t.id),[3]);
  assert.equal(a.data.cutRecoveryV1.length,1);
  globalThis.chrome=b.api;
  assert.equal((await b.command('paste-tabs')).ok,true);
  assert.deepEqual(b.created,['https://www.google.com/search?q=teste%20tabcopy','file:///C:/example.txt','https://www.google.com/search?q=teste%20tabcopy','file:///C:/example.txt']);
  assert.deepEqual(b.removed,[]);
 } finally{delete globalThis.chrome;}
});
