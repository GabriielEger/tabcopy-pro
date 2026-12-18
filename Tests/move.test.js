import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moves,packetType} from '../Extension/move.js';
import {PREFIX} from '../Extension/protocol.js';
import {localGuard} from '../Extension/local-guard.js';
const initial=()=>[{id:10,windowId:1,index:2,url:'https://b.example/',highlighted:true,groupId:-1},{id:11,windowId:1,index:0,url:'https://a.example/',highlighted:true,groupId:-1}];
function fixture(brokers={}){
  let text='',clock=100000,failWrite=false;
  const clipboard=async(op,value)=>{if(op==='write'){if(failWrite)throw Error('clipboard falhou');text=value;}return text;};
  function profile(tabs,windows,broker,local){
    const storage={};const removed=[];let next=100;let failAt=0,attempts=0,removeFail=false,afterCreate=()=>{};
    const api={storage:{session:{get:async k=>({[k]:structuredClone(storage[k])}),set:async x=>Object.assign(storage,structuredClone(x)),remove:async k=>{delete storage[k];}}},windows:{get:async id=>windows.includes(id)?{id,type:'normal',incognito:false}:null},tabs:{query:async q=>tabs.filter(t=>t.windowId===q.windowId&&(!q.highlighted||t.highlighted)),create:async q=>{if(++attempts===failAt)throw Error('criação falhou');const t={...q,id:next++};tabs.push(t);afterCreate(t);return t;},get:async id=>{const t=tabs.find(t=>t.id===id);if(!t)throw Error('não existe');return {...t};},remove:async ids=>{if(removeFail)throw Error('remoção falhou');removed.push(...ids);for(const id of ids){const i=tabs.findIndex(t=>t.id===id);if(i>=0)tabs.splice(i,1);}}}};
    return {api,tabs,storage,removed,move:moves(api,clipboard,{now:()=>clock,broker,local}),failAt:n=>failAt=n,afterCreate:fn=>afterCreate=fn,failRemove:()=>removeFail=true};
  }
  const a=profile(initial(),[1,2],brokers.a,brokers.local), b=profile([{id:1,windowId:1,index:0,url:'https://existing.example/'}],[1],brokers.b);
  return {a,b,clipboard,get text(){return text;},set text(v){text=v;},advance:ms=>clock+=ms,failWrite:()=>failWrite=true};
}
async function prepared(f){await f.a.move.prepare(1);return f.a.storage.pendingMove.id;}
async function pasted(f){const id=await prepared(f);await f.b.move.paste(1,f.text);return id;}
test('move: cut does not close; cross-profile same numeric window ID works; explicit finish only',async()=>{
  const f=fixture();const id=await prepared(f);assert.equal(packetType(f.text),'move');assert.deepEqual(f.a.removed,[]);
  await f.b.move.paste(1,f.text);assert.equal(packetType(f.text),'receipt');assert.deepEqual(f.b.tabs.slice(1).map(t=>t.url),['https://a.example/','https://b.example/']);assert.deepEqual(f.a.removed,[]);
  await assert.rejects(f.a.move.finish(1,undefined),/Nenhuma transferência/);assert.deepEqual(f.a.removed,[]);
  await f.a.move.finish(1,id);assert.deepEqual(f.a.removed,[11,10]);assert.equal(f.b.tabs.length,3);assert.equal(f.a.storage.pendingMove,undefined);
  await assert.rejects(f.a.move.finish(1,id));assert.deepEqual(f.a.removed,[11,10]);
});
test('move: cannot finish before paste',async()=>{const f=fixture();const id=await prepared(f);await assert.rejects(f.a.move.finish(1,id),/Comprovante/);assert.deepEqual(f.a.removed,[]);});
test('move: same window rejected, same profile different window allowed',async()=>{const f=fixture();const id=await prepared(f);await assert.rejects(f.a.move.paste(1,f.text),/outra janela/);await f.a.move.paste(2,f.text);await f.a.move.finish(1,id);assert.deepEqual(f.a.tabs.map(t=>t.windowId),[2,2]);});
test('move: partial creation produces no receipt and no closure, no retry in same profile',async()=>{const f=fixture();const id=await prepared(f);const packet=f.text;f.b.failAt(2);await assert.rejects(f.b.move.paste(1,packet),/1\/2/);assert.equal(f.text,packet);await assert.rejects(f.a.move.finish(1,id));await assert.rejects(f.b.move.paste(1,packet),/já tentada/);assert.deepEqual(f.a.removed,[]);});
test('move: clipboard overwritten during creation is not replaced with receipt',async()=>{const f=fixture();const id=await prepared(f);f.b.afterCreate(()=>{f.text='texto do usuário';});await assert.rejects(f.b.move.paste(1,f.text),/clipboard mudou/);assert.equal(f.text,'texto do usuário');await assert.rejects(f.a.move.finish(1,id));assert.deepEqual(f.a.removed,[]);});
test('move: receipt write failure preserves source',async()=>{const f=fixture();const id=await prepared(f);f.failWrite();await assert.rejects(f.b.move.paste(1,f.text),/clipboard falhou/);await assert.rejects(f.a.move.finish(1,id));assert.deepEqual(f.a.removed,[]);});
test('move: cut write failure clears pending transaction',async()=>{const f=fixture();f.failWrite();await assert.rejects(f.a.move.prepare(1));assert.equal(f.a.storage.pendingMove,undefined);assert.deepEqual(f.a.removed,[]);});
test('move: expiry prevents paste and finish',async()=>{let f=fixture();await prepared(f);f.advance(600001);await assert.rejects(f.b.move.paste(1,f.text),/expirada/);assert.equal(f.b.tabs.length,1);f=fixture();const id=await pasted(f);f.advance(600001);await assert.rejects(f.a.move.finish(1,id),/expirada/);assert.deepEqual(f.a.removed,[]);});
test('move: wrong ID, wrong source window and wrong digest/count rejected',async()=>{const f=fixture();const id=await pasted(f);await assert.rejects(f.a.move.finish(2,id));await assert.rejects(f.a.move.finish(1,'other'));const raw=JSON.parse(f.text.slice(PREFIX.length));for(const patch of [{digest:'0'.repeat(64)},{count:1},{id:crypto.randomUUID()}]){f.text=PREFIX+JSON.stringify({...raw,...patch});await assert.rejects(f.a.move.finish(1,id),/Comprovante/);}assert.deepEqual(f.a.removed,[]);});
test('move: changed URL, moved tab, closed tab, newly pinned/grouped tab block all deletion',async()=>{for(const patch of [{url:'https://changed.example/'},{windowId:2},{pinned:true},{groupId:12},{pendingUrl:'https://new.example/'}]){const f=fixture();const id=await pasted(f);Object.assign(f.a.tabs[0],patch);await assert.rejects(f.a.move.finish(1,id),/origem mudou/);assert.deepEqual(f.a.removed,[]);}const f=fixture();const id=await pasted(f);f.a.tabs.pop();await assert.rejects(f.a.move.finish(1,id),/não está mais disponível/);assert.deepEqual(f.a.removed,[]);});
test('move: unsupported source tabs never create a pending operation',async()=>{for(const patch of [{url:'chrome://settings'},{incognito:true},{pendingUrl:'https://new.example/'}]){const f=fixture();Object.assign(f.a.tabs[0],patch);await assert.rejects(f.a.move.prepare(1));assert.equal(f.a.storage.pendingMove,undefined);assert.deepEqual(f.a.removed,[]);}});
test('move: cancelled or replaced transaction cannot close origin',async()=>{let f=fixture();let id=await pasted(f);await f.a.move.cancel(1);await assert.rejects(f.a.move.finish(1,id));assert.deepEqual(f.a.removed,[]);f=fixture();id=await pasted(f);await prepared(f);await assert.rejects(f.a.move.finish(1,id));assert.deepEqual(f.a.removed,[]);});
test('move: destination disappears before receipt, no closure',async()=>{const f=fixture();const id=await prepared(f);f.b.afterCreate(t=>{f.b.tabs.splice(f.b.tabs.indexOf(t),1);});await assert.rejects(f.b.move.paste(1,f.text));assert.equal(packetType(f.text),'move');await assert.rejects(f.a.move.finish(1,id));assert.deepEqual(f.a.removed,[]);});
test('move: remove failure consumes transaction and never retries',async()=>{const f=fixture();const id=await pasted(f);f.a.failRemove();await assert.rejects(f.a.move.finish(1,id),/Fechamento não confirmado/);assert.equal(f.a.storage.pendingMove,undefined);await assert.rejects(f.a.move.finish(1,id));});

function automaticFixture(){
 let active=null;const a={stop:()=>active=null,register:async s=>{active=s.id;return true;},activeFor:id=>active===id,consumeGuard:id=>active===id,commit:async()=>({status:'source_unavailable'})};
 let f;const b={commit:async proof=>{try{await f.a.move.finish(1,proof.id,proof);return {status:'closed'};}catch{return {status:'source_refused'};}}};
 f=fixture({a,b,local:localGuard()});return {f,a,b};
}
test('auto: cross-profile complete receipt closes only selected source IDs',async()=>{const {f}=automaticFixture();await prepared(f);assert.deepEqual(f.a.removed,[]);assert.match(await f.b.move.paste(1,f.text),/movidas/);assert.deepEqual(f.a.removed,[11,10]);assert.equal(f.a.storage.pendingMove,undefined);});
test('auto: same profile avoids callback deadlock',async()=>{const {f}=automaticFixture();await prepared(f);assert.match(await f.a.move.paste(2,f.text),/movidas/);assert.deepEqual(f.a.removed,[11,10]);});
test('auto: changed URL or invalidated source preserves originals',async()=>{for(const invalidate of [false,true]){const {f,a}=automaticFixture();await prepared(f);if(invalidate)a.stop();else f.a.tabs[0].url='https://changed.example/';assert.match(await f.b.move.paste(1,f.text),/popup/);assert.deepEqual(f.a.removed,[]);}});
test('auto: partial creation or changed destination cannot request commit',async()=>{for(const partial of [false,true]){const {f,b}=automaticFixture();b.commit=async()=>assert.fail('commit forbidden');await prepared(f);if(partial){f.b.failAt(2);await assert.rejects(f.b.move.paste(1,f.text));}else{f.b.afterCreate(t=>t.url='https://redirect.example/');assert.match(await f.b.move.paste(1,f.text),/popup/);}assert.deepEqual(f.a.removed,[]);}});
test('auto: forged proof and clipboard-only receipt do not authorize automatic closure',async()=>{const {f,a}=automaticFixture();const id=await prepared(f);await assert.rejects(f.a.move.finish(1,id,{id,digest:'0'.repeat(64),count:2,expires:f.a.storage.pendingMove.expires}));a.stop();await f.b.move.paste(1,f.text);assert.deepEqual(f.a.removed,[]);});

test('local: same profile closes originals without native host, no native commit',async()=>{const local=localGuard(),f=fixture({local});await prepared(f);assert.deepEqual(f.a.removed,[]);assert.match(await f.a.move.paste(2,f.text),/movidas/);assert.deepEqual(f.a.removed,[11,10]);assert.deepEqual(f.a.tabs.map(t=>t.windowId),[2,2]);assert.equal(f.a.storage.pendingMove,undefined);});
test('local: guard lost (worker restart or source event) preserves all originals',async()=>{for(const lost of ['restart','mutation']){const local=localGuard(),f=fixture({local});await prepared(f);if(lost==='restart')local.stop();else local.invalidate(10);assert.match(await f.a.move.paste(2,f.text),/popup/);assert.deepEqual(f.a.removed,[]);}});
test('local: changed original URL and changed destination prevent automatic closing',async()=>{for(const change of ['source','destination']){const local=localGuard(),f=fixture({local});await prepared(f);if(change==='source')f.a.tabs[0].url='https://changed.example/';else f.a.afterCreate(t=>t.url='https://redirect.example/');await f.a.move.paste(2,f.text);assert.deepEqual(f.a.removed,[]);}});
test('local: failed creation and same-window paste do not close source',async()=>{const local=localGuard(),f=fixture({local});await prepared(f);await assert.rejects(f.a.move.paste(1,f.text),/outra janela/);f.a.failAt(2);await assert.rejects(f.a.move.paste(2,f.text),/incompleta/);assert.deepEqual(f.a.removed,[]);});
test('local: one-shot guard rejects altered snapshot and replay',()=>{const local=localGuard(),s={id:'a',windowId:1,digest:'b',expires:12,tabs:[{id:3}]};local.arm(s);assert.equal(local.activeFor({...s,windowId:2}),false);assert.equal(local.activeFor({...s,tabs:[{id:4}]}),false);local.invalidate(4);assert.equal(local.consume(s),true);assert.equal(local.consume(s),false);});
test('local: clipboard-only receipt cannot authorize automatic finish after guard lost',async()=>{const local=localGuard(),f=fixture({local});const id=await prepared(f);local.stop();await f.a.move.paste(2,f.text);const r=JSON.parse(f.text.slice(PREFIX.length));await assert.rejects(f.a.move.finish(1,id,r,'local'));assert.deepEqual(f.a.removed,[]);});

test('local: lost native connection does not block verified same-profile paste',async()=>{const {f,a}=automaticFixture();await prepared(f);a.stop();a.commit=async()=>assert.fail('native commit unnecessary');assert.match(await f.a.move.paste(2,f.text),/movidas/);assert.deepEqual(f.a.removed,[11,10]);});
test('local: removal error consumes pending state and never retries',async()=>{const local=localGuard(),f=fixture({local});await prepared(f);f.a.failRemove();assert.match(await f.a.move.paste(2,f.text),/Fechamento não confirmado/);assert.equal(f.a.storage.pendingMove,undefined);assert.deepEqual(f.a.removed,[]);await assert.rejects(f.a.move.paste(2,f.text));});
test('local: destination mismatch disarms local authorization and native registration',async()=>{const {f,a}=automaticFixture();await prepared(f);const id=f.a.storage.pendingMove.id;f.a.afterCreate(t=>t.url='https://redirect.example/');await f.a.move.paste(2,f.text);assert.equal(a.activeFor(id),false);const r=JSON.parse(f.text.slice(PREFIX.length));await assert.rejects(f.a.move.finish(1,id,r,'local'));assert.deepEqual(f.a.removed,[]);});
test('local: only highlighted original IDs are removed, unselected source remains',async()=>{const local=localGuard(),f=fixture({local});f.a.tabs.push({id:12,windowId:1,index:1,url:'https://keep.example/',highlighted:false,groupId:-1});await prepared(f);await f.a.move.paste(2,f.text);assert.deepEqual(f.a.removed,[11,10]);assert.equal(f.a.tabs.find(t=>t.id===12)?.windowId,1);});
test('local: invalidation during pending-state consumption blocks removal',async()=>{const local=localGuard(),f=fixture({local});await prepared(f);const remove=f.a.api.storage.session.remove;f.a.api.storage.session.remove=async k=>{await remove(k);local.invalidate(10);};await f.a.move.paste(2,f.text);assert.deepEqual(f.a.removed,[]);assert.equal(f.a.storage.pendingMove,undefined);});
test('local: clipboard overwrite during creation does not authorize removal',async()=>{const local=localGuard(),f=fixture({local});await prepared(f);f.a.afterCreate(()=>{f.text='ordinary text';});await assert.rejects(f.a.move.paste(2,f.text),/clipboard mudou/);assert.equal(f.text,'ordinary text');assert.deepEqual(f.a.removed,[]);});

test('local: tampered packet rejected before creating any destination tab',async()=>{
  const local=localGuard(),f=fixture({local});await prepared(f);
  const raw=JSON.parse(f.text.slice(PREFIX.length));raw.tabs[0].url='https://altered.example/';
  f.text=PREFIX+JSON.stringify(raw);
  await assert.rejects(f.a.move.paste(2,f.text),/Pacote de transferência alterado/);
  assert.equal(f.a.tabs.length,2);assert.deepEqual(f.a.removed,[]);
  assert.equal(local.activeFor(f.a.storage.pendingMove),false);
});
test('local: destination change during source revalidation prevents removal',async()=>{
  const local=localGuard(),f=fixture({local});await prepared(f);
  const get=f.a.api.tabs.get;
  f.a.api.tabs.get=async id=>{const t=await get(id);if(id===10)f.a.tabs.find(x=>x.windowId===2).url='https://changed.example/';return t;};
  await f.a.move.paste(2,f.text);assert.deepEqual(f.a.removed,[]);
  assert.ok(f.a.storage.pendingMove);
});
test('local: destination disappears during pending-state consumption prevents removal',async()=>{
  const local=localGuard(),f=fixture({local});await prepared(f);
  const remove=f.a.api.storage.session.remove;
  f.a.api.storage.session.remove=async k=>{await remove(k);f.a.tabs.splice(f.a.tabs.findIndex(t=>t.windowId===2),1);};
  await f.a.move.paste(2,f.text);assert.deepEqual(f.a.removed,[]);
  assert.equal(f.a.storage.pendingMove,undefined);
});
