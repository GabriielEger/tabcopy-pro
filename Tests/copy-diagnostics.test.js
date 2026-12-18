import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encode} from '../Extension/protocol.js';
import {packetType} from '../Extension/move.js';
test('copy failure diagnostics and safe replacement of prior clipboard; no removal',async()=>{
  const storage={},created=[],removed=[];
  let text='ordinary text', open=false, onMessage, failWrite=false, failRead=false, failCreate=false;
  let selected=[{id:1,index:0,url:'https://one.example/'},{id:2,index:1,url:'https://two.example/'}];
  globalThis.chrome={storage:{session:{get:async k=>({[k]:storage[k]}),set:async x=>Object.assign(storage,x),remove:async k=>delete storage[k]}},runtime:{id:'mock',getURL:s=>'chrome-extension://mock/'+s,getContexts:async()=>open?[{}]:[],sendMessage:async m=>{assert.ok(open);if(m.operation==='write'){if(failWrite)return {ok:false,error:'clipboard refused'};text=m.text;}else if(failRead)return {ok:false,error:'clipboard refused'};return {ok:true,text};},onMessage:{addListener:fn=>onMessage=fn}},offscreen:{createDocument:async()=>open=true,closeDocument:async()=>open=false},tabs:{query:async q=>q.highlighted?selected:[],create:async t=>{assert.equal(open,false);if(failCreate)throw Error('create failed');created.push(t.url);return {id:100+created.length};},remove:async ids=>removed.push(...ids)},action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},commands:{onCommand:{addListener:()=>{}}}};
  try{
    await import('../Extension/background.js');
    const sender={id:'mock',url:'chrome-extension://mock/popup.html'};
    const send=operation=>new Promise(resolve=>assert.equal(onMessage({target:'worker',operation,windowId:1},sender,resolve),true));
    assert.equal((await send('copy-tabs')).ok,true);assert.equal(packetType(text),'copy');assert.equal(storage.lastCopyOutcome.code,'copied');
    const saved=text; selected=[{id:3,index:0,url:'javascript:alert(1)'}];
    assert.equal((await send('copy-tabs')).ok,false);assert.equal(storage.lastCopyOutcome.code,'selection_invalid');assert.equal(text,saved);
    selected=[{id:4,index:0,url:'https://new.example/'}];failWrite=true;
    assert.equal((await send('copy-tabs')).ok,false);assert.equal(storage.lastCopyOutcome.code,'clipboard_write_failed');assert.equal(text,saved);assert.equal(open,false);
    failWrite=false;failRead=true;assert.equal((await send('paste-tabs')).ok,false);assert.equal(storage.lastCopyOutcome.code,'clipboard_read_failed');assert.equal(open,false);
    failRead=false;text='ordinary text';assert.equal((await send('paste-tabs')).ok,false);assert.equal(storage.lastCopyOutcome.code,'clipboard_invalid');assert.deepEqual(created,[]);
    text='TABCOPY::'+JSON.stringify({app:'TabCopy',protocol:2,operation:'receipt',id:'00000000-0000-4000-8000-000000000000',expires:Date.now()+60000});
    assert.equal((await send('paste-tabs')).ok,false);assert.equal(storage.lastCopyOutcome.code,'move_receipt');assert.deepEqual(created,[]);
    assert.equal((await send('copy-tabs')).ok,true);assert.equal(text,encode(selected));failCreate=true;
    assert.equal((await send('paste-tabs')).ok,false);assert.equal(storage.lastCopyOutcome.code,'paste_failed');
    failCreate=false;assert.equal((await send('paste-tabs')).ok,true);assert.deepEqual(created,['https://new.example/']);assert.deepEqual(removed,[]);assert.equal(storage.lastCopyOutcome.code,'pasted');
    assert.deepEqual(Object.keys(storage.lastCopyOutcome).sort(),['at','code']);assert.equal(open,false);
  }finally{delete globalThis.chrome;}
});
