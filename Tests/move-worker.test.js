import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {packetType} from '../Extension/move.js';
test('worker: recorte imediato e colagem sem fechamento no destino',async()=>{
  let text='',open=false,onMessage,onCommand;const storage={},removed=[],created=[];
  const tabs=[{id:1,windowId:1,index:0,url:'https://a.example/',highlighted:true,groupId:-1},{id:2,windowId:1,index:1,url:'file:///C:/test/example.pdf',highlighted:true,groupId:-1}];
  const area={get:async k=>({[k]:structuredClone(storage[k])}),set:async x=>Object.assign(storage,structuredClone(x)),remove:async k=>delete storage[k]};
  globalThis.chrome={extension:{isAllowedFileSchemeAccess:async()=>true},storage:{session:area,local:area},windows:{get:async id=>({id,type:'normal',incognito:false})},runtime:{id:'mock',getURL:s=>'chrome-extension://mock/'+s,getContexts:async()=>open?[{}]:[],sendMessage:async m=>{if(m.operation==='write'||m.operation==='write-verify')text=m.text;return {ok:true,text};},onMessage:{addListener:f=>onMessage=f}},offscreen:{createDocument:async()=>open=true,closeDocument:async()=>open=false},tabs:{query:async q=>tabs.filter(t=>t.windowId===q.windowId&&(!q.highlighted||t.highlighted)),get:async id=>tabs.find(t=>t.id===id),remove:async ids=>{assert.ok(storage.cutRecoveryV1.length);removed.push(...ids);for(const id of ids)tabs.splice(tabs.findIndex(t=>t.id===id),1);},create:async q=>{assert.equal(open,false);created.push(q);return {...q,id:100+created.length};}},action:{setBadgeBackgroundColor:async()=>{},setBadgeText:async()=>{},setTitle:async()=>{}},commands:{onCommand:{addListener:f=>onCommand=f}}};
  try{
    await import('../Extension/background.js');
    const sender={id:'mock',url:'chrome-extension://mock/popup.html'};
    const send=(operation,windowId,extra={})=>new Promise(resolve=>assert.equal(onMessage({target:'worker',operation,windowId,...extra},sender,resolve),true));
    // Obsolete v2 and v3 transport commands do not even prepare a cut.
    onCommand('bridge-cut-v3',{windowId:1});
    onCommand('bridge-cut-v2',{windowId:1});
    await new Promise(r=>setImmediate(r));
    assert.deepEqual(removed,[]);assert.equal(storage.cutRecoveryV1,undefined);
    onCommand('cut-tabs',{windowId:1});
    for(let i=0;i<100&&storage.lastCommand?.phase!=='concluído';i++)await new Promise(r=>setTimeout(r,5));
    assert.equal(storage.lastCommand.ok,true);assert.deepEqual(removed,[1,2]);assert.equal(packetType(text),'copy');
    assert.equal((await send('paste-tabs',2)).ok,true);
    assert.deepEqual(created.map(t=>t.url),['https://a.example/','file:///C:/test/example.pdf']);assert.deepEqual(removed,[1,2]);
    const id=storage.cutRecoveryV1[0].id;
    assert.equal((await send('restore-cut',3,{confirmedId:id})).ok,true);assert.equal(storage.cutRecoveryV1.length,1);
    assert.equal((await send('discard-cut',3,{confirmedId:id})).ok,false);
    assert.equal((await send('discard-cut',3,{confirmedId:id,confirmed:true})).ok,true);assert.equal(storage.cutRecoveryV1.length,0);
    assert.equal(onMessage({target:'worker',operation:'discard-cut',confirmed:true},{id:'other',url:'other'},()=>assert.fail()),undefined);
  }finally{delete globalThis.chrome;}
});
test('legacy: fechamento manual exige confirmação; sem atalho de conclusão',()=>{
 const html=readFileSync(new URL('../Extension/popup.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../Extension/popup.js',import.meta.url),'utf8');
 const manifest=JSON.parse(readFileSync(new URL('../Extension/manifest.json',import.meta.url),'utf8'));
 assert.match(html,/id="confirm" type="checkbox"/);assert.match(html,/id="finish" data-command disabled/);
 assert.match(js,/button===finish&&\(!pendingId\|\|!confirmation.checked\)/);
 assert.deepEqual(Object.keys(manifest.commands).sort(),['copy-tabs','cut-tabs','paste-tabs']);
});
