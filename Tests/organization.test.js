import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encode,decode,PREFIX} from '../Extension/protocol.js';
import {captureOrganization,organizationMatches,validateOrganization} from '../Extension/organization.js';
import {appendTabs} from '../Extension/tabs.js';

const group={title:'Projeto',color:'blue',collapsed:true};
const group2={title:'Projeto',color:'red',collapsed:false};
const url=n=>`https://example.com/${n}`;

function profile(){
  const removed=[],calls=[];let next=100,nextGroup=50,failGroup=false,afterUpdate=()=>{},afterRead=()=>{};
  const tabs=[
    {id:1,windowId:1,index:0,url:url(1),pinned:true,groupId:-1,highlighted:true},
    {id:2,windowId:1,index:1,url:url(2),pinned:false,groupId:7,highlighted:true},
    {id:3,windowId:1,index:2,url:url(3),pinned:false,groupId:7,highlighted:false},
    {id:4,windowId:1,index:3,url:url(4),pinned:false,groupId:7,highlighted:true},
    {id:5,windowId:1,index:4,url:url(5),pinned:false,groupId:-1,highlighted:true},
    {id:6,windowId:1,index:5,url:url(6),pinned:false,groupId:8,highlighted:true},
    {id:20,windowId:2,index:0,url:url(20),pinned:true,groupId:-1},
    {id:21,windowId:2,index:1,url:url(21),pinned:false,groupId:9}
  ];
  const groups=new Map([[7,{id:7,windowId:1,...group}],[8,{id:8,windowId:1,...group2}],[9,{id:9,windowId:2,...group}]]);
  const windowTabs=w=>tabs.filter(t=>t.windowId===w).sort((a,b)=>a.index-b.index);
  const api={
    windows:{get:async id=>({id,type:'normal',incognito:false})},
    tabs:{
      query:async q=>windowTabs(q.windowId).filter(t=>(!q.highlighted||t.highlighted)&&(q.groupId===undefined||q.groupId===t.groupId)).map(t=>({...t})),
      get:async id=>{const t=tabs.find(t=>t.id===id);if(!t)throw Error('gone');afterRead(t);return {...t};},
      create:async q=>{calls.push(['create',q]);const w=windowTabs(q.windowId),pins=w.filter(t=>t.pinned).length;const index=q.pinned?Math.min(q.index,pins):Math.max(pins,Math.min(q.index,w.length));const t={...q,index,id:next++,groupId:-1};w.splice(index,0,t);w.forEach((x,i)=>x.index=i);tabs.push(t);return {...t};},
      group:async q=>{calls.push(['group',q]);assert.equal(q.groupId,undefined);const id=nextGroup++;groups.set(id,{id,windowId:q.createProperties.windowId,title:'',color:'grey',collapsed:false});for(const tabId of q.tabIds)tabs.find(t=>t.id===tabId).groupId=id;return id;},
      remove:async ids=>{removed.push(...ids);for(const id of ids){const i=tabs.findIndex(t=>t.id===id);if(i>=0)tabs.splice(i,1);}}
    },
    tabGroups:{
      get:async id=>{const g=groups.get(id);if(!g)throw Error('missing');return {...g};},
      update:async(id,p)=>{if(failGroup)throw Error('update failed');Object.assign(groups.get(id),p);afterUpdate(groups.get(id));return {...groups.get(id)};}
    }
  };
  return {api,tabs,groups,removed,calls,windowTabs,failGroup:()=>failGroup=true,afterUpdate:fn=>afterUpdate=fn,afterRead:fn=>afterRead=fn};
}

async function selection(f){const tabs=await f.api.tabs.query({windowId:1,highlighted:true});return {tabs,records:await captureOrganization(f.api,tabs)};}

test('TC04 capture and copy: partial groups, distinct same names, pin, order, collapsed and legacy read',async()=>{
  const f=profile(),{tabs,records}=await selection(f);
  assert.deepEqual(records.map(t=>t.url),[1,2,4,5,6].map(url));
  assert.deepEqual(records[1].group,{key:7,...group});
  assert.deepEqual(records[4].group,{key:8,...group2});
  assert.equal(records[0].pinned,true);
  const text=encode(tabs,records);
  assert.equal(JSON.parse(text.slice(PREFIX.length)).protocol,3);
  assert.deepEqual(decode(text),records);
  assert.deepEqual(decode(encode([{index:0,url:url(1)}])),[{url:url(1)}]);
});

test('TC04 copy: append pinned after existing pins, new groups only, normal tabs at end',async()=>{
  const f=profile(),{records}=await selection(f);
  assert.deepEqual(await appendTabs(f.api.tabs,2,records,{tabGroups:f.api.tabGroups}),{count:5});
  const dest=f.windowTabs(2);
  assert.deepEqual(dest.map(t=>t.url),[20,1,21,2,4,5,6].map(url));
  assert.deepEqual(dest.map(t=>t.groupId),[-1,-1,9,50,50,-1,51]);
  assert.deepEqual(f.groups.get(9),{id:9,windowId:2,...group});
  assert.deepEqual(f.groups.get(50),{id:50,windowId:2,...group});
  assert.deepEqual(f.groups.get(51),{id:51,windowId:2,...group2});
  assert.deepEqual(f.removed,[]);
});

test('TC04 invalid metadata rejects discontinuity, pin after normal, pin in group, inconsistent group, invalid color',async()=>{
  const f=profile(),{records:r}=await selection(f);
  for(const bad of [[r[1],r[0]],[{...r[1],pinned:true}],[r[1],r[3],r[2]],[r[1],{...r[2],group:{...r[2].group,title:'different'}}],[{...r[1],group:{...r[1].group,color:'invalid'}}]]){
    assert.throws(()=>validateOrganization(bad));
  }
});

test('TC04 rejects rich metadata without tabGroups permission before opening any tabs',async()=>{
  const p=profile(),{records}=await selection(p);
  await assert.rejects(appendTabs(p.api.tabs,2,records),/0\/5/);
  assert.deepEqual(p.calls,[]);
});

test('TC04 destination revalidation catches order, pin, membership and collapse changes',async()=>{
  for(const change of [
    f=>f.windowTabs(2).find(t=>t.id===100).pinned=false,
    f=>f.groups.get(50).collapsed=false,
    f=>f.tabs.find(t=>t.id===101).index=20,
    f=>f.tabs.find(t=>t.id===101).groupId=51
  ]){
    const f=profile(),{records}=await selection(f);
    await appendTabs(f.api.tabs,2,records,{tabGroups:f.api.tabGroups});
    const ids=[100,101,102,103,104];
    assert.equal(await organizationMatches(f.api,2,ids,records),true);
    change(f);
    assert.equal(await organizationMatches(f.api,2,ids,records),false);
  }
});
