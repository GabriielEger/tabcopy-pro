import {test} from 'node:test';
import assert from 'node:assert/strict';
import {instantCuts,planRecoveryRotation,MAX_BATCHES} from '../Extension/instant-cut.js';
import {validURL,encode,decode,checkNavigationAccess} from '../Extension/protocol.js';

test('endereços locais e páginas suportadas preservam o valor no protocolo',()=>{
 const ext='abcdefghijklmnopabcdefghijklmnop';
 const urls=['https://example.org/','http://localhost:8080/','file:///C:/Meus%20Arquivos/','file://server/share/a.pdf','chrome://settings/','chrome://extensions/','chrome://history/','chrome://newtab/',`chrome-extension://${ext}/page.html#x`,'about:blank'];
 for(const url of urls)assert.equal(validURL(url),true,url);
 const tabs=urls.map((url,index)=>({url,index}));
 assert.deepEqual(decode(encode(tabs)).map(t=>t.url),urls);
});
test('Google HTTPS, domínios regionais, pesquisa com query e página interna não têm filtro de host',()=>{
 const urls=['https://google.com/','https://www.google.com/','https://www.google.com.br/','https://www.google.com/search?q=TabCopy%20PRO&hl=pt-BR','https://accounts.google.com/','chrome://newtab/'];
 assert.deepEqual(decode(encode(urls.map((url,index)=>({url,index})))).map(x=>x.url),urls);
});
test('esquemas executáveis, internos perigosos e entradas malformadas são rejeitados',()=>{
 for(const url of ['javascript:alert(1)','data:text/html,hello','blob:https://a.test/x','ftp://example.org/','chrome://restart/','chrome://crash/','chrome-untrusted://x/','chrome-extension://not-an-id/x','https://user:pass@example.org/','https://','file:///a\n','about:config','',null])
   assert.equal(validURL(url),false,String(url));
});
test('acesso a arquivos exige autorização no destino',async()=>{
 const records=[{url:'file:///C:/a.pdf'}];
 await assert.rejects(checkNavigationAccess({},records),/Permitir acesso/);
 await assert.rejects(checkNavigationAccess({extension:{isAllowedFileSchemeAccess:async()=>false}},records),/Permitir acesso/);
 await checkNavigationAccess({extension:{isAllowedFileSchemeAccess:async()=>true}},records);
 await checkNavigationAccess({},[{url:'chrome://settings/'}]);
});

function fixture(){
 const events=[],storage={},removed=[],restored=[];
 const tabs=[{id:10,windowId:1,index:0,url:'file:///C:/a.pdf',pinned:true,groupId:-1},{id:11,windowId:1,index:1,url:'chrome://history/',pinned:false,groupId:7}];
 let clip='',failSave=false,failWrite=false,failRemove=false,allowed=true,mutate=false,saveCount=0,failFinal=false,serial=0,failSaves=new Set(),mismatch=false;
 const clone=x=>structuredClone(x);
 const api={
   extension:{isAllowedFileSchemeAccess:async()=>allowed},
   storage:{local:{get:async k=>({[k]:clone(storage[k])}),set:async x=>{events.push('save');saveCount++;if(failSave||failSaves.has(saveCount)||(failFinal&&saveCount===3))throw Error('storage');Object.assign(storage,clone(x));}}},
   windows:{get:async id=>({id,type:'normal',incognito:false})},
   tabGroups:{get:async id=>({id,windowId:1,title:'Grupo',color:'blue',collapsed:false})},
   tabs:{query:async q=>tabs.filter(t=>t.windowId===q.windowId),get:async id=>clone(tabs.find(t=>t.id===id)),
     remove:async ids=>{events.push('remove');removed.push(...ids);if(failRemove)throw Error('partial');},
   }
 };
 const clipboard=async(op,value)=>{events.push(op);if(op==='write'){if(failWrite)throw Error('clipboard');clip=value;if(mutate)tabs[0].url='file:///C:/changed.pdf';}return mismatch&&op==='read'?'other clipboard':clip;};
 const append=async(_api,windowId,records)=>{restored.push({windowId,records});return {count:records.length};};
 const cuts=instantCuts(api,clipboard,{uuid:()=> 'batch-'+(++serial),now:()=>123,append});
 return {api,cuts,tabs,events,storage,removed,restored,get clip(){return clip;},
  failSave:()=>failSave=true,failWrite:()=>failWrite=true,failRemove:()=>failRemove=true,
  deny:()=>allowed=false,mutate:()=>mutate=true,failFinal:()=>failFinal=true,failAt:(...counts)=>{failSaves=new Set(counts);},mismatch:()=>mismatch=true};
}
test('recorte persiste, publica, confere e fecha antes de colar; restauração mantém cópia',async()=>{
 const f=fixture();assert.match(await f.cuts.cut(1),/fechadas/);
 assert.deepEqual(f.events,['save','write','read','save','remove','save']);
 assert.deepEqual(f.removed,[10,11]);assert.equal(f.storage.cutRecoveryV1[0].state,'closed');
 assert.equal(decode(f.clip)[1].group.title,'Grupo');
 assert.deepEqual(await f.cuts.list(),[{id:'batch-1',at:123,state:'closed',count:2}]);
 await f.cuts.restore(2,'batch-1');assert.equal(f.restored[0].windowId,2);
 assert.equal(f.storage.cutRecoveryV1.length,1);await f.cuts.discard('batch-1');
 assert.deepEqual(await f.cuts.list(),[]);
});
test('falha de armazenamento, clipboard ou alteração da origem impede fechamento',async()=>{
 for(const failure of ['failSave','failWrite','mutate','deny']){
   const f=fixture();f[failure]();await assert.rejects(f.cuts.cut(1));
   assert.deepEqual(f.removed,[],failure);
 }
});
test('remoção incerta mantém recuperação e nunca repete',async()=>{
 const f=fixture();f.failRemove();await assert.rejects(f.cuts.cut(1),/possivelmente parcial/);
 assert.deepEqual(f.removed,[10,11]);assert.equal(f.storage.cutRecoveryV1[0].state,'closing');
 await f.cuts.restore(2,'batch-1');assert.equal(f.storage.cutRecoveryV1.length,1);
});
test('falha de status após remoção conserva estado recuperável',async()=>{
 const f=fixture();f.failFinal();await f.cuts.cut(1);
 assert.equal(f.storage.cutRecoveryV1[0].state,'closing');assert.deepEqual(f.removed,[10,11]);
});
const previous=Array.from({length:20},(_,i)=>({id:'old-'+i,at:100-i,state:i===19?'closing':'closed',records:[{url:'https://example.org/'+i,pinned:false,group:null}]}));
test('histórico legado não é alterado na leitura; próximo recorte conserva quatro anteriores e o novo',async()=>{
 const f=fixture();f.storage.cutRecoveryV1=structuredClone(previous);
 assert.equal((await f.cuts.list()).length,20);
 await f.cuts.cut(1);
 assert.deepEqual(f.storage.cutRecoveryV1.map(b=>b.id),['old-16','old-17','old-18','old-19','batch-1']);
 assert.equal(f.storage.cutRecoveryV1[3].state,'closing');assert.equal(f.storage.cutRecoveryV1[4].state,'closed');
 assert.deepEqual(f.removed,[10,11]);
});
test('60 recortes sucessivos nunca bloqueiam pelo número de grupos; FIFO, não timestamp',async()=>{
 const f=fixture();assert.equal(MAX_BATCHES,5);
 for(let i=1;i<=60;i++){
   f.tabs[0].url='file:///C:/a'+i+'.pdf';
   await f.cuts.cut(1);
   assert.equal(f.storage.cutRecoveryV1.length,Math.min(i,5));
   assert.equal(f.storage.cutRecoveryV1.at(-1).records[0].url,f.tabs[0].url);
   assert.deepEqual(f.storage.cutRecoveryV1.map(b=>b.id),Array.from({length:Math.min(i,5)},(_,j)=>'batch-'+(Math.max(1,i-4)+j)));
 }
 assert.equal(f.removed.length,120);
 await f.cuts.restore(2,'batch-60');assert.equal(f.restored[0].records[0].url,'file:///C:/a60.pdf');
});
test('falhas antes de remover preservam integralmente o histórico anterior',async()=>{
 for(const failure of ['failSave','failWrite','mutate','mismatch','secondSave']){
   const f=fixture();f.storage.cutRecoveryV1=structuredClone(previous);
   if(failure==='secondSave')f.failAt(2);else f[failure]();
   await assert.rejects(f.cuts.cut(1));
   assert.deepEqual(f.storage.cutRecoveryV1,previous,failure);
   assert.deepEqual(f.removed,[],failure);
 }
});
test('se rollback falhar não fecha aba e a nova recuperação permanece identificável',async()=>{
 const f=fixture();f.storage.cutRecoveryV1=structuredClone(previous);f.failWrite();f.failAt(2);
 await assert.rejects(f.cuts.cut(1),e=>e.code==='recovery_rollback_failed');
 assert.equal(f.storage.cutRecoveryV1.length,5);assert.equal(f.storage.cutRecoveryV1.at(-1).state,'prepared');
 assert.deepEqual(f.removed,[]);
});
test('remoção incerta com histórico cheio conserva lote novo e somente quatro anteriores, sem reenvio',async()=>{
 const f=fixture();f.storage.cutRecoveryV1=structuredClone(previous);f.failRemove();
 await assert.rejects(f.cuts.cut(1),e=>e.code==='close_uncertain');
 assert.equal(f.storage.cutRecoveryV1.length,5);assert.equal(f.storage.cutRecoveryV1.at(-1).state,'closing');
 assert.equal(f.events.filter(e=>e==='remove').length,1);
});
test('limite em bytes UTF-8, preserva o grupo mais recente ou rejeita grupo individual inviável',()=>{
 const entry={id:'new',at:1,state:'prepared',records:[{url:'https://example.org/á'.repeat(8),pinned:false,group:null}]};
 const size=arr=>new TextEncoder().encode('cutRecoveryV1'+JSON.stringify(arr)).length;
 const old=[...previous.slice(-4)];
 assert.equal(planRecoveryRotation(old,entry,size([old[3],entry])).length,2);
 assert.equal(planRecoveryRotation(old,entry,size([entry])).length,1);
 assert.throws(()=>planRecoveryRotation(old,entry,size([entry])-1),e=>e.code==='recovery_too_large');
 assert.equal(old.length,4);
});
test('histórico estruturalmente corrompido ou duplicado não é apagado automaticamente',async()=>{
 for(const value of [{},[previous[0],previous[0]],[{id:'invalid',state:'closed',records:[]}]]){
   const f=fixture();f.storage.cutRecoveryV1=structuredClone(value);
   await assert.rejects(f.cuts.cut(1),e=>e.code==='recovery_invalid');
   assert.deepEqual(f.storage.cutRecoveryV1,value);assert.deepEqual(f.events,[]);
 }
});
test('restaurar arquivo exige autorização e recusa dados inválidos',async()=>{
 const f=fixture();await f.cuts.cut(1);f.deny();
 await assert.rejects(f.cuts.restore(2,'batch-1'),/Permitir acesso/);
 f.storage.cutRecoveryV1[0].records[0].url='javascript:alert(1)';
 await assert.rejects(f.cuts.restore(2,'batch-1'),/inválida/);assert.deepEqual(f.restored,[]);
});
test('recorte funciona imediatamente em abas ainda carregando (pendingUrl) sem esperar load',async()=>{
 for(const tabPatch of [
   {status:'loading',url:'',pendingUrl:'https://loading.example/page'},
   {status:'loading',url:'https://old.example/',pendingUrl:'https://new.example/target'}
 ]){
   const f=fixture();
   Object.assign(f.tabs[0],tabPatch);
   const msg=await f.cuts.cut(1);
   assert.match(msg,/2 aba\(s\) recortadas/);
   assert.deepEqual(f.removed,[10,11]);
   const decoded=decode(f.clip);
   assert.equal(decoded[0].url,tabPatch.pendingUrl);
   assert.equal(f.storage.cutRecoveryV1[0].records[0].url,tabPatch.pendingUrl);
 }
});
test('recorte recusa anônimo e endereço/pendingUrl não suportado',async()=>{
 for(const patch of [{pendingUrl:'javascript:alert(1)'},{incognito:true},{url:'javascript:alert(1)'}]){
   const f=fixture();Object.assign(f.tabs[0],patch);await assert.rejects(f.cuts.cut(1));assert.deepEqual(f.removed,[]);
 }
});
