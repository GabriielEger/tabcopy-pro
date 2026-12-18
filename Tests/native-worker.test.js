import test from 'node:test';
import assert from 'node:assert/strict';
import {moves} from '../Extension/move.js';
test('legacy: manual completion revalidates original and rejects forged sender',async()=>{
 let text='',open=false,onMessage;const storage={},removed=[];
 const tabs=[{id:1,windowId:1,index:0,url:'https://a.example/',highlighted:true,groupId:-1}];
 const area={get:async k=>({[k]:storage[k]}),set:async x=>Object.assign(storage,x),remove:async k=>delete storage[k]};
 globalThis.chrome={storage:{session:area,local:area},windows:{get:async id=>({id,type:'normal',incognito:false})},runtime:{id:'mock',getURL:s=>'chrome-extension://mock/'+s,getContexts:async()=>open?[{}]:[],sendMessage:async m=>{if(m.operation==='write')text=m.text;return {ok:true,text};},onMessage:{addListener:f=>onMessage=f}},offscreen:{createDocument:async()=>open=true,closeDocument:async()=>open=false},tabs:{query:async q=>tabs.filter(t=>t.windowId===q.windowId&&(!q.highlighted||t.highlighted)),get:async id=>tabs.find(t=>t.id===id),create:async q=>{const t={...q,id:100,index:0};tabs.push(t);return t;},remove:async ids=>removed.push(...ids)},action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},commands:{onCommand:{addListener:()=>{}}}};
 try{
   const legacy=moves(chrome,async(op,t)=>{if(op==='write')text=t;return text;});
   await legacy.prepare(1);
   const s=storage.pendingMove;
   await import('../Extension/background.js');
   const paste=await new Promise(resolve=>onMessage({target:'worker',operation:'paste-tabs',windowId:2},{id:'mock',url:'chrome-extension://mock/popup.html'},resolve));
   assert.equal(paste.ok,true);
   assert.equal(JSON.parse(text.slice('TABCOPY::'.length)).operation,'receipt');
   assert.deepEqual(removed,[],'legacy paste must never close automatically');
   const send=confirmed=>new Promise(resolve=>assert.equal(onMessage({target:'worker',operation:'finish-tabs',windowId:1,confirmedId:s.id,confirmed},{id:'mock',url:'chrome-extension://mock/popup.html'},resolve),true));
   assert.equal((await send(false)).ok,false);
   tabs[0].url='https://changed.example/';
   assert.equal((await send(true)).ok,false);assert.deepEqual(removed,[]);
   tabs[0].url='https://a.example/';
   assert.equal((await send(true)).ok,true);assert.deepEqual(removed,[1]);
 }finally{delete globalThis.chrome;}
});
