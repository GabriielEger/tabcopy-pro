// Volatile, worker-local authorization. Never reconstructed from clipboard or storage.
// A suspended/restarted worker loses authorization and falls back to manual confirmation.
export function localGuard(){
  let current=null;
  function stop(){current=null;}
  function arm(s){current={id:s.id,windowId:s.windowId,digest:s.digest,expires:s.expires,count:s.tabs.length,ids:new Set(s.tabs.map(t=>t.id)),groups:new Set((s.organization||[]).filter(t=>t.group).map(t=>t.group.key))};}
  function activeFor(s){return !!current&&current.id===s.id&&current.windowId===s.windowId&&current.digest===s.digest&&current.expires===s.expires&&current.count===s.tabs.length&&s.tabs.every(t=>current.ids.has(t.id));}
  function consume(s){if(!activeFor(s))return false;stop();return true;}
  function invalidate(id){if(current?.ids.has(id))stop();}
  function invalidateGroup(id){if(current?.groups.has(id))stop();}
  return {arm,stop,activeFor,consume,invalidate,invalidateGroup};
}
