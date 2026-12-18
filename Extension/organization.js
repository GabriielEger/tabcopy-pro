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
  const groups=new Map(),records=[];
  for(const t of tabs){
    const id=groupId(t);let group=null;
    if(id!==-1&&api.tabGroups?.get){
      if(!groups.has(id)){
        const g=await api.tabGroups.get(id);
        if(g.id!==id||g.windowId!==t.windowId)throw Error('Grupo de origem mudou.');
        groups.set(id,{key:id,...properties(g)});
      }
      group=groups.get(id);
    }
    records.push({url:t.pendingUrl||t.url,pinned:!!t.pinned,group});
  }
  return validateOrganization(records);
}
// Check membership, distinct recreated groups, metadata, and relative order.
// Source mode additionally requires the original native group ID.
export async function organizationMatches(api,windowId,ids,records,{source=false}={}){
  try{
    if(!ids.length||ids.length!==records.length||new Set(ids).size!==ids.length)return false;
    const mapped=new Map(),used=new Set();let index=-1;
    for(let i=0;i<ids.length;i++){
      const t=await api.tabs.get(ids[i]),r=records[i];
      if(t?.id!==ids[i]||t.windowId!==windowId||(source&&t.pendingUrl)||(t.pendingUrl||t.url)!==r.url||!!t.pinned!==r.pinned||!Number.isInteger(t.index)||t.index<=index)return false;
      index=t.index;const id=groupId(t);
      if(!r.group){if(id!==-1)return false;continue;}
      if(!Number.isInteger(id)||id<0||(source&&id!==r.group.key))return false;
      if(mapped.has(r.group.key)){if(mapped.get(r.group.key)!==id)return false;}
      else {if(used.has(id))return false;mapped.set(r.group.key,id);used.add(id);}
    }
    for(const r of records){if(!r.group)continue;const id=mapped.get(r.group.key);if(!used.has(id))continue;used.delete(id);
      const g=await api.tabGroups.get(id);
      if(g?.id!==id||g.windowId!==windowId||!sameProperties(properties(g),r.group))return false;
      if(!source){const members=await api.tabs.query({windowId,groupId:id});const expected=ids.filter((_,i)=>records[i].group?.key===r.group.key);if(members.length!==expected.length||members.some(t=>!expected.includes(t.id)))return false;}
    }
    return ids.length===records.length;
  }catch{return false;}
}
