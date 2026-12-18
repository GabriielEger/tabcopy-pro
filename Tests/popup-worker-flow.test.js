import test from 'node:test';
import assert from 'node:assert/strict';
import {BINDINGS} from '../Extension/keyboard-bridge.js';

class Element{
  constructor(id=''){this.id=id;this.disabled=false;this.checked=false;this.children=[];this.handlers={};this.dataset={};this.textContent='';}
  addEventListener(type,fn){this.handlers[type]=fn;}
  click(){if(!this.disabled)this.handlers.click?.();}
  append(...items){this.children.push(...items);}
  replaceChildren(){this.children=[];this.textContent='';}
  get childElementCount(){return this.children.length;}
}
const tick=()=>new Promise(r=>setImmediate(r));
test('popup initializes buttons, uses same worker actions for clicks and Ctrl keys, and keeps recovery confirmation',async()=>{
 const ids=['copy','cut','paste','finish','cancel','confirm','transfer','pending','status','selection-count','recovery-list','recovery-count','shortcuts','diagnostic','copy-outcome','move-outcome','file-access','file-settings','bridge-warning'];
 const dom=Object.fromEntries(ids.map(id=>[id,new Element(id)]));
 const buttons=['copy','cut','paste','finish','cancel'].map(id=>dom[id]);
 let keydown,selected='',confirmResult=false;const sent=[];
 const nested=(node)=>node.children.flatMap(c=>[c,...nested(c)]);
 globalThis.document={getElementById:id=>dom[id],querySelectorAll:s=>s==='button[data-command]'?buttons:nested(dom['recovery-list']).filter(n=>n.tagName==='button'),createElement:tag=>Object.assign(new Element(),{tagName:tag}),addEventListener:(type,f)=>{if(type==='keydown')keydown=f;}};
 globalThis.window={getSelection:()=>({toString:()=>selected})};
 globalThis.confirm=()=>confirmResult;
 globalThis.chrome={
  windows:{getCurrent:async()=>({id:44,type:'normal'})},
  tabs:{query:async()=>[{id:10},{id:11}],onHighlighted:{addListener:()=>{}}},
  commands:{getAll:async()=>Object.entries(BINDINGS).map(([name,shortcut])=>({name,shortcut}))},
  storage:{session:{get:async()=>({})},local:{get:async()=>({cutRecoveryV1:[{id:'saved',at:1,state:'closed',records:[{url:'file:///C:/example.pdf'}]}]})},onChanged:{addListener:()=>{}}},
  runtime:{sendMessage:async m=>{sent.push(m);return {ok:true,message:'Concluído'};}}
 };
 try{
   await import('../Extension/popup.js');
   await tick();assert.equal(dom.copy.disabled,false);assert.equal(dom.finish.disabled,true);
   assert.equal(dom['selection-count'].textContent,'2 selecionadas');
   assert.equal(dom['recovery-count'].textContent,'1/5');
   dom.copy.click();await tick();
   assert.equal(sent[0].operation,'copy-tabs');assert.equal(sent[0].windowId,44);
   let prevented=0;
   const key=(key,other={})=>keydown({key,ctrlKey:true,preventDefault:()=>prevented++,...other});
   key('x');await tick();key('v');await tick();
   assert.deepEqual(sent.map(x=>x.operation),['copy-tabs','cut-tabs','paste-tabs']);
   assert.equal(prevented,2);
   selected='texto';key('x');selected='';key('x',{shiftKey:true});await tick();assert.equal(sent.length,3);
   let discard=nested(dom['recovery-list']).find(n=>n.textContent==='Descartar');
   discard.click();await tick();assert.equal(sent.length,3);
   confirmResult=true;discard.click();await tick();
   assert.equal(sent[3].operation,'discard-cut');assert.equal(sent[3].confirmedId,'saved');assert.equal(sent[3].confirmed,true);
   assert.equal(dom.status.dataset.state,'success');
 }finally{for(const k of ['document','window','chrome','confirm'])delete globalThis[k];}
});
