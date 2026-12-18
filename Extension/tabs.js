import {organized,organizationMatches} from './organization.js';
export async function appendTabs(api, windowId, records, {now=()=>performance.now(), maxDurationMs=240000,onCreated=()=>{},tabGroups=null}={}) {
  if (!Number.isInteger(windowId) || windowId < 0) throw Error('Janela inválida.');
  const created = [];
  const started = now();
  try {
    const existing = await api.query({windowId});
    let index = existing.length;
    let pinIndex=existing.filter(t=>t.pinned).length;
    const withOrganization=organized(records);
    if(withOrganization&&records.some(t=>t.group)&&(!tabGroups||typeof api.group!=='function'))throw Error('Grupos indisponíveis.');
    for (const record of records) {
      if (now()-started >= maxDurationMs) throw Error('Limite operacional de tempo.');
      const tab = await api.create({windowId,index:record.pinned?pinIndex++:index,url:record.url,active:false,pinned:!!record.pinned});
      created.push(tab.id);
      onCreated(tab);
      index++;
    }
    if(withOrganization){
      const groups=new Map();
      records.forEach((r,i)=>{if(r.group){if(!groups.has(r.group.key))groups.set(r.group.key,{...r.group,ids:[]});groups.get(r.group.key).ids.push(created[i]);}});
      if(groups.size){
        if(now()-started>=maxDurationMs)throw Error('Limite operacional de tempo.');
        await Promise.all([...groups.values()].map(async g=>{
          const id=await api.group({tabIds:g.ids,createProperties:{windowId}});
          await tabGroups.update(id,{title:g.title,color:g.color,collapsed:g.collapsed});
        }));
      }
      if(!await organizationMatches({tabs:api,tabGroups},windowId,created,records))throw Error('Organização de destino não confirmada.');
    }
    return {count:created.length};
  } catch (error) {
    // Keep partial results; never remove pre-existing or user-modified tabs.
    // Avoid leaking URL-bearing API error strings in diagnostics.
    throw Error(`Colagem incompleta: ${created.length}/${records.length}. Abas criadas mantidas; organização pode estar incompleta.`, {cause:error});
  }
}
