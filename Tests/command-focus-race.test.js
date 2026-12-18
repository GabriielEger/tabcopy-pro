import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encode} from '../Extension/protocol.js';
test('command captures focus immediately and runs while diagnostic write is pending',async()=>{
 let focused=42,onCommand,open=false,unblock,done;
 const received=new Promise(r=>{unblock=r;});
 const finished=new Promise(r=>{done=r;});
 const created=[];
 let queried=0;
 let clipboard=encode([{url:'https://example.com/',index:0}]);
 globalThis.chrome={
  storage:{session:{
   set:async x=>{if(x.lastCommand?.phase==='recebido'){focused=99;await received;}
      if(x.lastCommand?.phase==='concluído')done(x.lastCommand);},
   get:async()=>({}),remove:async()=>{}
  }},
  windows:{getLastFocused:async()=>{queried++;return {id:focused,type:'normal',focused:true};}},
  runtime:{id:'mock',getURL:s=>'chrome-extension://mock/'+s,getContexts:async()=>open?[{}]:[],
   sendMessage:async()=>({ok:true,text:clipboard}),onMessage:{addListener:()=>{}}},
  offscreen:{createDocument:async()=>{open=true;},closeDocument:async()=>{open=false;}},
  tabs:{query:async q=>{assert.equal(q.windowId,42);return [];},create:async t=>{created.push(t.windowId);return {id:1};}},
  action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},
  commands:{onCommand:{addListener:f=>onCommand=f}}
 };
 try {
  await import('../Extension/background.js');
  onCommand('paste-tabs',undefined);
  assert.equal(queried,1);
  assert.equal(focused,99);
  for(let i=0;i<100&&!created.length;i++)await new Promise(r=>setTimeout(r,2));
  assert.deepEqual(created,[42]);
  unblock();
  const result=await Promise.race([finished,new Promise((_,rej)=>{const t=setTimeout(()=>rej(Error('completion timeout')),1000);t.unref();})]);
  assert.equal(result.ok,true);
 } finally {unblock();delete globalThis.chrome;}
});
