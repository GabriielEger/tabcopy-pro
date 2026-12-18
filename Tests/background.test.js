import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encode} from '../Extension/protocol.js';
test('integração worker: clipboard encerrado antes da abertura, janela explícita e comandos concorrentes',async()=>{
  const calls=[];let onMessage,onCommand;let stored=encode([{url:'https://example.com/1',index:0},{url:'https://example.com/2',index:1}]);let open=false;let diagnostic;
  globalThis.chrome={storage:{session:{set:async x=>{diagnostic=x.lastCommand}}},windows:{getLastFocused:async()=>({id:42,focused:true,type:'normal'})},runtime:{id:'mock',getURL:s=>'chrome-extension://mock/'+s,getContexts:async()=>open?[{}]:[],sendMessage:async msg=>{assert.equal(open,true);if(msg.operation==='write')stored=msg.text;return {ok:true,text:stored};},onMessage:{addListener:fn=>onMessage=fn}},offscreen:{createDocument:async()=>{open=true;calls.push('open');},closeDocument:async()=>{open=false;calls.push('close');}},tabs:{query:async q=>{assert.equal(q.windowId,42);return q.highlighted?[{url:'https://example.com/1',index:0}]:[];},create:async t=>{assert.equal(open,false);assert.equal(t.windowId,42);calls.push(t.url);return {id:t.index+1};}},action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},commands:{onCommand:{addListener:fn=>onCommand=fn}}};
  await import('../Extension/background.js');
  assert.equal(typeof onCommand,'function');
  const sender={id:'mock',url:'chrome-extension://mock/popup.html'};
  const send=operation=>new Promise(resolve=>assert.equal(onMessage({target:'worker',operation,windowId:42},sender,resolve),true));
  const first=send('paste-tabs');const busy=await send('paste-tabs');assert.equal(busy.ok,false);assert.equal((await first).ok,true);assert.deepEqual(calls,['open','close','https://example.com/1','https://example.com/2']);
  assert.equal((await send('copy-tabs')).ok,true);assert.equal(open,false);assert.equal(onMessage({target:'worker',operation:'copy-tabs',windowId:42},{id:'other',url:'other'},()=>assert.fail('unexpected response')),undefined);
  onCommand('copy-tabs',undefined);
  for(let i=0;i<100 && diagnostic?.phase!=='concluído';i++) await new Promise(r=>setTimeout(r,5));
  assert.equal(diagnostic?.operation,'copy-tabs');assert.equal(diagnostic?.phase,'concluído');assert.equal(diagnostic?.ok,true);
  assert.deepEqual(Object.keys(diagnostic).sort(),['at','code','durationMs','firstInWorker','ok','operation','phase','workerAgeMs']);
  delete globalThis.chrome;
});
