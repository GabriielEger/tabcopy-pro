// Portable group keys are packet-local, never destination Chrome group IDs.
const COLORS=new Set(['grey','blue','red','yellow','green','pink','purple','cyan','orange']);
const groupId=t=>t.groupId??-1;
const properties=g=>({title:g.title??'',color:g.color,collapsed:g.collapsed});
const sameProperties=(a,b)=>a.title===b.title&&a.color===b.color&&a.collapsed===b.collapsed;
export function organized(records){return records.some(t=>t.pinned||t.group);}
export function validateOrganization(records){
  let regular=false,last=null;const seen=new Map();
  return records.map(t=>{
    if(typeof t?.pinned!=='boolean'||!(t.group===null||typeof t.group==='object'&&t.group))throw Error('Organização inválida.');
    if(!t.pinned)regular=true;else if(regular||t.group)throw Error('Ordem de abas fixadas inválida.');
    let group=null;
    if(t.group){const g=t.group;if(!Number.isSafeInteger(g.key)||g.key<0||typeof g.title!=='string'||g.title.length>4096||!COLORS.has(g.color)||typeof g.collapsed!=='boolean')throw Error('Grupo inválido.');
      group={key:g.key,title:g.title,color:g.color,collapsed:g.collapsed};
      if(seen.has(g.key)&&(last!==g.key||!sameProperties(seen.get(g.key),group)))throw Error('Grupo descontínuo ou inconsistente.');
      seen.set(g.key,group);
    }
    last=group?.key??null;return {url:t.url,pinned:t.pinned,group};
  });
}
export async function captureOrganization(api,tabs){
  const uniqueGroupIds=[];
  const groupWindowMap=new Map();
  if(api.tabGroups?.get){
    for(const t of tabs){
      const id=groupId(t);
      if(id!==-1&&!groupWindowMap.has(id)){
        groupWindowMap.set(id,t.windowId);
        uniqueGroupIds.push(id);
      }
    }
  }
  const groups=new Map();
  if(uniqueGroupIds.length){
    const fetched=await Promise.all(uniqueGroupIds.map(id=>api.tabGroups.get(id)));
    for(let i=0;i<uniqueGroupIds.length;i++){
      const id=uniqueGroupIds[i],g=fetched[i];
      if(g?.id!==id||g.windowId!==groupWindowMap.get(id))throw Error('Grupo de origem mudou.');
      groups.set(id,{key:id,...properties(g)});
    }
  }
  const records=tabs.map(t=>{
    const id=groupId(t);
    return {url:t.pendingUrl||t.url,pinned:!!t.pinned,group:id!==-1&&groups.has(id)?groups.get(id):null};
  });
  return validateOrganization(records);
}
// Check membership, distinct recreated groups, metadata, and relative order.
// Source mode additionally requires the original native group ID.
export async function organizationMatches(api,windowId,ids,records,{source=false,loadingIds=null}={}){
  try{
    if(!ids.length||ids.length!==records.length||new Set(ids).size!==ids.length)return false;
    const fetchedTabs=await Promise.all(ids.map(id=>api.tabs.get(id)));
    const mapped=new Map(),used=new Set();let index=-1;
    for(let i=0;i<ids.length;i++){
      const t=fetchedTabs[i],r=records[i];
      const liveUrl=t?.pendingUrl||t?.url||'';
      const inFlightRedirect=Boolean(source&&loadingIds?.has(t?.id)&&(t?.status==='loading'||t?.pendingUrl));
      if(t?.id!==ids[i]||t.windowId!==windowId||(!inFlightRedirect&&(source?liveUrl!==r.url:(liveUrl&&liveUrl!==r.url)))||!!t.pinned!==r.pinned||!Number.isInteger(t.index)||t.index<=index)return false;
      index=t.index;const id=groupId(t);
      if(!r.group){if(id!==-1)return false;continue;}
      if(!Number.isInteger(id)||id<0||(source&&id!==r.group.key))return false;
      if(mapped.has(r.group.key)){if(mapped.get(r.group.key)!==id)return false;}
      else {if(used.has(id))return false;mapped.set(r.group.key,id);used.add(id);}
    }
    const groupChecks=[];
    for(const r of records){
      if(!r.group)continue;
      const id=mapped.get(r.group.key);
      if(!used.has(id))continue;
      used.delete(id);
      groupChecks.push({id,group:r.group});
    }
    if(groupChecks.length){
      const results=await Promise.all(groupChecks.map(async ({id,group})=>{
        const [g,members]=await Promise.all([
          api.tabGroups.get(id),
          source?Promise.resolve(null):api.tabs.query({windowId,groupId:id})
        ]);
        if(g?.id!==id||g.windowId!==windowId||!sameProperties(properties(g),group))return false;
        if(!source){
          const expected=ids.filter((_,i)=>records[i].group?.key===group.key);
          if(members.length!==expected.length||members.some(t=>!expected.includes(t.id)))return false;
        }
        return true;
      }));
      if(results.some(ok=>!ok))return false;
    }
    return ids.length===records.length;
  }catch{return false;}
}
