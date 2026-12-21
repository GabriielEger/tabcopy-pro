import {issue} from './operation-status.js';
import {LIMIT,validURL,encode,checkNavigationAccess} from './protocol.js';
import {captureOrganization,validateOrganization,organizationMatches} from './organization.js';
import {appendTabs} from './tabs.js';

// Recovery lives only in the source profile. Never infer authority from storage.
const KEY='cutRecoveryV1';
export const MAX_BATCHES=5;
// Chrome storage.local accounts for JSON serialization and keys in bytes.
// Leave headroom for other local data and never close a tab if persistence fails.
const MAX_BYTES=8000000;
const bytes=batches=>new TextEncoder().encode(KEY+JSON.stringify(batches)).length;
function validateHistory(batches){
  if(!Array.isArray(batches)||batches.some(b=>!b||typeof b.id!=='string'||!b.id||!Array.isArray(b.records)||!b.records.length||b.records.length>LIMIT||!['prepared','closing','closed'].includes(b.state))||new Set(batches.map(b=>b.id)).size!==batches.length)
    throw issue('recovery_invalid');
  return batches;
}
// Insertion order, not wall clock (which may go backwards). Existing entries
// are not removed on startup, only when a new recoverable cut is committed.
export function planRecoveryRotation(batches,entry,maxBytes=MAX_BYTES){
  validateHistory(batches);
  if(batches.some(b=>b.id===entry.id))throw issue('recovery_invalid');
  const next=[...batches.slice(-(MAX_BATCHES-1)),entry];
  while(next.length>1&&bytes(next)>maxBytes)next.shift();
  if(bytes(next)>maxBytes)throw issue('recovery_too_large');
  return next;
}
export function instantCuts(api,clipboard,{uuid=()=>crypto.randomUUID(),now=Date.now,append=appendTabs}={}) {
  const store=api.storage.local;
  const read=async()=>{
    const value=(await store.get(KEY))[KEY];
    return value===undefined?[]:validateHistory(value);
  };
  const save=async batches=>store.set({[KEY]:batches});
  async function list(){
    return (await read()).map(({id,at,state,records})=>({id,at,state,count:records.length}));
  }
  async function cut(windowId,{structured=false}={}){
    // Request the actual selection immediately, before waiting for window
    // metadata. No closure is allowed until the normal-window check succeeds.
    const [selection,window]=await Promise.allSettled([api.tabs.query({windowId,highlighted:true}),api.windows.get(windowId)]);
    if(window.status!=='fulfilled'||window.value?.id!==windowId||window.value.type!=='normal'||window.value.incognito)throw issue('source_window');
    if(selection.status!=='fulfilled')throw issue('selection_query');
    const tabs=[...selection.value].sort((a,b)=>a.index-b.index);
    if(!tabs.length||tabs.length>LIMIT)throw issue('selection_count');
    if(tabs.some(t=>!Number.isInteger(t.id)||t.id<0||t.windowId!==windowId||t.incognito)||new Set(tabs.map(t=>t.id)).size!==tabs.length)throw issue('source_invalid');
    if(tabs.some(t=>!validURL(t.pendingUrl||t.url)))throw issue('selection_url');
    let records,text;
    try{records=await captureOrganization(api,tabs);text=encode(tabs,records);}catch{throw issue('selection_organization');}
    let batches;
    try{
      const [,loaded]=await Promise.all([checkNavigationAccess(api,records),read()]);
      batches=loaded;
    }catch(e){
      if(e?.code==='file_access'||e?.code==='recovery_invalid')throw e;
      throw issue('recovery_failed');
    }
    const loadingIds=new Set(tabs.filter(t=>t.status==='loading'||Boolean(t.pendingUrl)).map(t=>t.id));
    const entry={id:uuid(),at:now(),state:'prepared',records};
    const next=planRecoveryRotation(batches,entry);
    // Persist the rotated recovery before publishing or removing anything.
    // A failed pre-close operation restores the previous history when possible.
    // Once removal is attempted the new entry MUST survive uncertain closure.
    try{await save(next);}catch{throw issue('recovery_failed');}
    const ids=tabs.map(t=>t.id);
    try{
      let published;
      if(clipboard.supportsWriteVerify){
        try{published=await clipboard('write-verify',text);}
        catch(e){throw issue(e?.stage==='verify'?'clipboard_changed':e?.stage==='read'?'clipboard_read':'clipboard_write');}
      }else{
        try{await clipboard('write',text);}catch{throw issue('clipboard_write');}
        try{published=await clipboard('read');}catch{throw issue('clipboard_read');}
      }
      if(published!==text)throw issue('clipboard_changed');
      entry.state='closing';
      try{await save(next);}catch{throw issue('recovery_failed');}
      if(!await organizationMatches(api,windowId,ids,records,{source:true,loadingIds}))
        throw issue('source_changed');
    }catch(e){
      try{await save(batches);}catch{throw issue('recovery_rollback_failed');}
      throw e;
    }
    try { await api.tabs.remove(ids); }
    catch {
      throw issue('close_uncertain');
    }
    entry.state='closed';
    // A failed final status write cannot undo the removal. "closing" remains recoverable.
    try{await save(next);}catch{}
    const message=`${ids.length} aba(s) recortadas e fechadas. Cole no destino. Recuperação salva neste perfil.`;
    return structured?{message,count:ids.length}:message;
  }
  async function restore(windowId,id,{structured=false}={}){
    const entry=(await read()).find(b=>b.id===id);
    if(!entry||!Array.isArray(entry.records)||!entry.records.length||entry.records.length>LIMIT||entry.records.some(t=>!validURL(t?.url)))
      throw Error('Recuperação inválida ou ausente.');
    const records=validateOrganization(entry.records);
    const w=await api.windows.get(windowId);
    if(w?.id!==windowId||w.type!=='normal'||w.incognito)throw Error('Escolha uma janela normal.');
    await checkNavigationAccess(api,records);
    const result=await append(api.tabs,windowId,records,{tabGroups:api.tabGroups});
    const message=`${result.count} aba(s) restauradas. A cópia de recuperação foi mantida.`;
    return structured?{message,count:result.count}:message;
  }
  async function restoreOne(windowId,id,index){
    const entry=(await read()).find(b=>b.id===id);
    if(!entry||!Array.isArray(entry.records)||!Number.isInteger(index)||index<0||index>=entry.records.length)
      throw Error('Recuperação inválida ou ausente.');
    const raw=entry.records[index];
    if(!raw||!validURL(raw.url))throw Error('URL inválida na recuperação.');
    const single=validateOrganization([{url:raw.url,pinned:Boolean(raw.pinned),group:null}]);
    const w=await api.windows.get(windowId);
    if(w?.id!==windowId||w.type!=='normal'||w.incognito)throw Error('Escolha uma janela normal.');
    await checkNavigationAccess(api,single);
    await append(api.tabs,windowId,single,{tabGroups:api.tabGroups});
    return {message:'1 aba reaberta da recuperação.',count:1};
  }
  async function discard(id){
    const batches=await read();
    if(!batches.some(b=>b.id===id))throw Error('Recuperação não encontrada.');
    await save(batches.filter(b=>b.id!==id));
    return 'Cópia de recuperação descartada.';
  }
  return {cut,list,restore,restoreOne,discard};
}
