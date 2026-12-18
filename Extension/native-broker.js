// Local native host. No URLs or clipboard contents are sent to it.
export const HOST = 'com.tabcopy.local';
const proof = s => ({id:s.id,digest:s.digest,count:s.tabs.length,expires:s.expires});
const matches = (a,b) => a?.id===b.id && a.digest===b.digest && a.count===b.count && a.expires===b.expires;
export function nativeBroker(runtime,onCommit,{registrationMs=4000,commitMs=26000}={}) {
  let active=null;
  function stop(){const a=active;active=null;if(a){a.settle(false);try{a.port.disconnect();}catch{}}}
  async function register(s){
    stop();
    if(typeof runtime.connectNative!=='function')return false;
    let port;try{port=runtime.connectNative(HOST);}catch{return false;}
    const p=proof(s);
    return new Promise(resolve=>{
      let settled=false,ready=false,consumed=false;
      const timer=setTimeout(()=>{if(active?.port===port)stop();else settle(false);},registrationMs);
      function settle(value){if(!settled){settled=true;clearTimeout(timer);resolve(value);}}
      active={port,id:s.id,settle,tabIds:new Set(s.tabs.map(t=>t.id)),groups:new Set((s.organization||[]).filter(t=>t.group).map(t=>t.group.key))};
      port.onDisconnect.addListener(()=>{void runtime.lastError;if(active?.port===port)active=null;settle(false);});
      port.onMessage.addListener(msg=>{
        if(active?.port!==port)return;
        if(msg?.op==='ready'&&msg.ok===true&&msg.id===p.id&&!ready){ready=true;settle(true);return;}
        if(msg?.op!=='commit'||!ready||consumed||!matches(msg,p)){stop();return;}
        consumed=true;
        void (async()=>{
          let result;try{result=await onCommit(s,msg);}catch{result={ok:false};}
          if(active?.port!==port)return;
          try{port.postMessage({op:'result',id:p.id,ok:result?.ok===true,status:result?.ok===true?'closed':result?.message?.includes('Fechamento não confirmado')?'source_uncertain':'source_refused'});}catch{}
          // Do not disconnect before the host has delivered the reply.
        })();
      });
      try{port.postMessage({op:'register',...p});}catch{stop();}
    });
  }
  async function commit(p){
    if(typeof runtime.sendNativeMessage!=='function')return {status:'source_unavailable'};
    let timer;try{
      const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve({status:'source_uncertain'}),commitMs);});
      const result=await Promise.race([
        Promise.resolve(runtime.sendNativeMessage(HOST,{op:'commit',...p})).catch(()=>({status:'source_uncertain'})),
        timeout
      ]);
      if(result?.op==='result'&&result.ok===true&&result.id===p.id&&result.status==='closed')return {status:'closed'};
      return {status:['source_unavailable','source_refused','rejected','invalid','storage_failed'].includes(result?.status)?result.status:'source_uncertain'};
    }catch{return {status:'source_uncertain'};}finally{clearTimeout(timer);}
  }
  // Only source tabs of the currently armed transaction matter. No polling.
  function invalidate(tabId){if(active?.tabIds?.has(tabId))stop();}
  function consumeGuard(id){if(active?.id!==id)return false;active.tabIds.clear();active.groups.clear();return true;}
  function invalidateGroup(id){if(active?.groups.has(id))stop();}
  return {register,commit,stop,invalidate,invalidateGroup,consumeGuard,activeFor:id=>active?.id===id};
}
