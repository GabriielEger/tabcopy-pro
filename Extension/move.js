// TC-03 stage 2: native broker acknowledgement or explicit manual fallback.
// Clipboard receipt alone never authorizes automatic closure.
import {PREFIX,LIMIT,validURL} from './protocol.js';
import {appendTabs} from './tabs.js';
import {captureOrganization,organized,validateOrganization,organizationMatches} from './organization.js';
const TTL = 10*60*1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const digest = async text => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
const pack = data => PREFIX+JSON.stringify({app:'TabCopy',protocol:2,...data});
function parse(text) {
  if(typeof text!=='string'||!text.startsWith(PREFIX)||text.length>4000000) throw Error('Pacote TabCopy inválido.');
  const p=JSON.parse(text.slice(PREFIX.length));
  if(p?.app!=='TabCopy'||![2,3].includes(p.protocol)||typeof p.id!=='string'||!UUID.test(p.id)||!Number.isSafeInteger(p.expires)) throw Error('Transferência inválida.');
  return p;
}
export function packetType(text) {
  if(typeof text!=='string'||!text.startsWith(PREFIX)||text.length>4000000) return 'copy';
  const p=JSON.parse(text.slice(PREFIX.length));
  return [2,3].includes(p?.protocol) ? p.operation : 'copy';
}
function fresh(p,now) {
  if(p.expires<=now()||p.expires>now()+TTL) throw Error('Transferência expirada ou relógio inconsistente. Recorte novamente.');
}
function eligible(t,windowId,allowOrganization=false) {
  return Number.isInteger(t?.id)&&t.id>=0&&t.windowId===windowId&&!t.incognito&&(allowOrganization||(!t.pinned&&(t.groupId===-1||t.groupId===undefined)))&&!t.pendingUrl&&validURL(t.url)&&/^https?:/i.test(t.url);
}
async function normalWindow(api,id){
  const w=await api.windows.get(id);
  if(w?.id!==id||w.type!=='normal'||w.incognito) throw Error('Transferência disponível apenas em janelas normais não anônimas.');
}
// Map only known, fixed errors to diagnostic codes. Never persist API messages.
export function sourceFailureCode(e){
  const message=e?.message||'';
  if(message.includes('Fechamento não confirmado'))return 'source_uncertain';
  if(message.includes('origem mudou')||message.includes('Origem mudou')||message.includes('original não está mais disponível'))return 'source_changed';
  if(message.includes('Destino mudou'))return 'destination_changed';
  if(message.includes('Comprovante')||message.includes('Pacote de transferência alterado'))return 'receipt_changed';
  if(message.includes('expirada'))return 'expired';
  return 'source_refused';
}
export function moves(api,clipboard,{now=Date.now,uuid=()=>crypto.randomUUID(),append=appendTabs,broker=null,local=null,report=async()=>{}}={}) {
  const store=api.storage.session;
  const pending=async()=> (await store.get('pendingMove')).pendingMove;
  async function clear(){await store.remove('pendingMove');}
  async function outcome(code,message){try{await report(code);}catch{}return message;}
  async function prepare(windowId){
    await normalWindow(api,windowId);
    const tabs=(await api.tabs.query({windowId,highlighted:true})).sort((a,b)=>a.index-b.index);
    if(!tabs.length||tabs.length>LIMIT||tabs.some(t=>!eligible(t,windowId,true))||new Set(tabs.map(t=>t.id)).size!==tabs.length) throw Error('Recorte somente 1–500 abas HTTP/HTTPS estáveis, em janela normal.');
    const id=uuid(),expires=now()+TTL;
    const records=await captureOrganization(api,tabs);
    const rich=organized(records);
    const text=pack({protocol:rich?3:2,operation:'move',id,expires,tabs:rich?records:tabs.map(t=>({url:t.url}))});
    if(text.length>4000000) throw Error('Pacote muito grande.');
    const snapshot={id,expires,windowId,digest:await digest(text),tabs:tabs.map(t=>({id:t.id,url:t.url})),...(rich?{organization:records}: {})};
    broker?.stop();local?.stop();
    local?.arm(snapshot);
    try{await store.set({pendingMove:snapshot});}catch(e){local?.stop();throw e;}
    // Register before publishing the packet, so a fast paste cannot race registration.
    let automatic=false;
    try{if(!local||local.activeFor(snapshot))automatic=await broker?.register(snapshot)===true;}catch{}
    if(local&&!local.activeFor(snapshot)){broker?.stop();automatic=false;}
    try{await clipboard('write',text);}catch(e){broker?.stop();local?.stop();await clear();throw e;}
    return outcome(automatic?'prepared_native':local?.activeFor(snapshot)?'prepared_local':'prepared_manual',`${tabs.length} aba(s) preparadas. Origem mantida; cole no destino.${automatic?' Canal entre perfis disponível.':local?.activeFor(snapshot)?' Canal entre janelas do mesmo perfil disponível enquanto o worker estiver ativo.':' Sem canal automático; conclua pelo popup.'}`);
  }
  async function paste(windowId,text){
    const p=parse(text);fresh(p,now);
    if(p.operation!=='move'||!Array.isArray(p.tabs)||!p.tabs.length||p.tabs.length>LIMIT||p.tabs.some(t=>!validURL(t?.url)||!/^https?:/i.test(t.url))) throw Error('Pacote de movimentação inválido.');
    const records=p.protocol===3?validateOrganization(p.tabs):p.tabs.map(t=>({url:t.url}));
    await normalWindow(api,windowId);
    const source=await pending();
    if(source?.id===p.id&&source.windowId===windowId) throw Error('Escolha outra janela para mover as abas.');
    // Same-profile packets must match the prepared snapshot before opening tabs.
    if(source?.id===p.id && (source.digest!==await digest(text)||source.expires!==p.expires||source.tabs.length!==p.tabs.length)) {
      local?.stop();broker?.stop();
      await outcome('receipt_changed','');
      throw Error('Pacote de transferência alterado. Origem mantida.');
    }
    // A given destination profile attempts a transaction at most once.
    // Mark BEFORE creation; a failure requires a new cut, not an automatic retry.
    const seen=(await store.get('moveAttempts')).moveAttempts||[];
    const live=seen.filter(x=>x.expires>now());
    if(live.some(x=>x.id===p.id)) throw Error('Transferência já tentada neste perfil. Origem mantida; recorte novamente se necessário.');
    if(live.length>=128) throw Error('Limite de transferências recentes. Origem mantida.');
    await store.set({moveAttempts:[...live,{id:p.id,expires:p.expires}]});
    const ids=[];
    const result=await append(api.tabs,windowId,records,{tabGroups:api.tabGroups,onCreated:t=>{
      if(!Number.isInteger(t?.id)||t.id<0||t.windowId!==windowId||ids.includes(t.id)) throw Error('Aba de destino não confirmada.');
      ids.push(t.id);
    }});
    if(result.count!==p.tabs.length||ids.length!==p.tabs.length) throw Error('Colagem incompleta. Origem mantida.');
    for(const id of ids){
      const t=await api.tabs.get(id);
      if(t?.id!==id||t.windowId!==windowId) throw Error('Destino mudou. Origem mantida; sem comprovante.');
    }
    if(p.protocol===3&&!await organizationMatches(api,windowId,ids,records))throw Error('Destino mudou. Origem mantida; sem comprovante.');
    fresh(p,now);
    if(await clipboard('read')!==text) throw Error('Abas abertas, mas clipboard mudou. Origem mantida; sem comprovante.');
    const proof={id:p.id,expires:p.expires,digest:await digest(text),count:result.count};
    await clipboard('write',pack({protocol:p.protocol,operation:'receipt',...proof}));
    const manual=`${result.count} aba(s) abertas. Confira o destino e conclua no popup da origem.`;
    if(!broker&&!local)return manual;
    // A redirect, pending navigation, disappearance or move of a destination tab
    // blocks automatic removal; a human can still verify the manual fallback.
    const sameProfile=source?.id===p.id;
    async function changedDestination(){
      if(sameProfile){local?.stop();broker?.stop();}
      return outcome('destination_changed',manual);
    }
    const destination={windowId,ids,urls:p.tabs.map(t=>t.url),organization:p.protocol===3?records:null};
    if(!await destinationMatches(destination))return changedDestination();
    fresh(p,now);
    if(sameProfile){
      // Same profile: the live worker owns both the cut and the paste. A verified
      // destination plus its one-shot local guard is sufficient; no native callback.
      if(!local?.activeFor(source)){broker?.stop();return outcome('local_guard_lost',manual);}
      try{
        await finish(source.windowId,p.id,proof,'local',destination);
        return outcome('closed_local',`${result.count} aba(s) movidas.`);
      }catch(e){
        if(e?.message?.includes('Fechamento não confirmado'))return outcome('source_uncertain',`${result.count} aba(s) abertas. Fechamento não confirmado; confira a origem. Não repita automaticamente.`);
        return outcome(sourceFailureCode(e),`${result.count} aba(s) abertas. Fechamento automático recusado; confira a origem. Conclusão manual apenas se houver pendência válida.`);
      }finally{local.stop();broker?.stop();}
    }
    if(!broker)return outcome('source_unavailable',manual);
    const resultNative=await broker.commit(proof);
    if(resultNative.status==='closed')return outcome('closed_native',`${result.count} aba(s) movidas.`);
    if(resultNative.status==='source_uncertain')return outcome('source_uncertain',`${result.count} aba(s) abertas. Fechamento não confirmado; confira a origem. Não repita automaticamente.`);
    const status=['source_unavailable','source_refused','rejected','invalid','storage_failed'].includes(resultNative.status)?resultNative.status:'source_unavailable';
    return outcome(status,manual);
  }
  async function destinationMatches(d){
    if(!d||!d.ids.length||d.ids.length!==d.urls.length)return false;
    for(let i=0;i<d.ids.length;i++){
      let t;try{t=await api.tabs.get(d.ids[i]);}catch{return false;}
      if(t?.id!==d.ids[i]||t.windowId!==d.windowId||(t.pendingUrl||t.url)!==d.urls[i])return false;
    }
    return !d.organization||await organizationMatches(api,d.windowId,d.ids,d.organization);
  }
  async function finish(windowId,confirmedId,automaticProof=null,path='native',destination=null){
    const s=await pending();
    if(!s||s.windowId!==windowId||s.id!==confirmedId) throw Error('Nenhuma transferência confirmada nesta janela de origem.');
    fresh(s,now);await normalWindow(api,windowId);
    if(automaticProof&&((path==='local'?!local?.activeFor(s):(!broker?.activeFor(s.id)||(local&&!local.activeFor(s))))||automaticProof.id!==s.id||automaticProof.digest!==s.digest||automaticProof.count!==s.tabs.length||automaticProof.expires!==s.expires)) throw Error('Confirmação nativa incompatível. Origem mantida.');
    const text=await clipboard('read'), r=parse(text);fresh(r,now);
    if(r.protocol!==(s.organization?3:2)||r.operation!=='receipt'||r.id!==s.id||r.expires!==s.expires||r.digest!==s.digest||r.count!==s.tabs.length) throw Error('Comprovante ausente ou incompatível. Nenhuma aba fechada.');
    // Revalidate all IDs/window/URLs and organization before any deletion.
    for(const t of s.tabs){
      let current;try{current=await api.tabs.get(t.id);}catch{throw Error('Uma aba original não está mais disponível. Nenhuma aba fechada.');}
      if(!eligible(current,windowId,!!s.organization)||current.id!==t.id||current.url!==t.url) throw Error('A origem mudou. Nenhuma aba fechada.');
    }
    if(s.organization&&!await organizationMatches(api,windowId,s.tabs.map(t=>t.id),s.organization,{source:true}))throw Error('A origem mudou. Nenhuma aba fechada.');
    fresh(s,now);
    if(await clipboard('read')!==text) throw Error('Comprovante mudou. Nenhuma aba fechada.');
    // Consume first: crash or partial removal must never cause a retry.
    // Verify the locally controlled destination again after source/clipboard
    // checks and immediately before consuming authorization. Do not assume the
    // earlier destination verification is still current.
    if(automaticProof&&path==='local'&&!await destinationMatches(destination))throw Error('Destino mudou. Nenhuma aba fechada.');
    await clear();
    if(s.organization&&!await organizationMatches(api,windowId,s.tabs.map(t=>t.id),s.organization,{source:true}))throw Error('A origem mudou. Nenhuma aba fechada.');
    if(automaticProof&&path==='local'&&!await destinationMatches(destination))throw Error('Destino mudou. Nenhuma aba fechada.');
    if(automaticProof){
      const authorized=path==='local'?local?.consume(s):((!local||local.consume(s))&&broker?.consumeGuard(s.id));
      if(!authorized)throw Error('Origem mudou ou canal desconectado. Nenhuma aba fechada.');
    }
    local?.stop();
    if(path==='local')broker?.stop();
    try{await api.tabs.remove(s.tabs.map(t=>t.id));}catch{throw Error('Fechamento não confirmado; pode ter sido parcial. Confira a origem. Sem repetição automática.');}
    return `${s.tabs.length} aba(s) originais fechadas.`;
  }
  async function cancel(windowId){
    const s=await pending();
    if(!s||s.windowId!==windowId) throw Error('Nenhuma transferência nesta janela.');
    await clear();local?.stop();broker?.stop();return outcome('cancelled','Transferência cancelada; abas mantidas.');
  }
  return {prepare,paste,finish,cancel};
}
