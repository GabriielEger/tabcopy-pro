import test from 'node:test';
import assert from 'node:assert/strict';
import {BINDINGS} from '../Extension/keyboard-bridge.js';

class Element{
  constructor(id=''){this.id=id;this.disabled=false;this.checked=false;this.hidden=false;this.children=[];this.handlers={};this.dataset={};this.attributes={};this.textContent='';this.innerHTML='';this.tabIndex=0;this.focused=false;}
  addEventListener(type,fn){this.handlers[type]=fn;}
  setAttribute(k,v){this.attributes[k]=String(v);}
  getAttribute(k){return this.attributes[k];}
  focus(){this.focused=true;}
  click(){if(!this.disabled)this.handlers.click?.();}
  append(...items){this.children.push(...items);}
  replaceChildren(){this.children=[];this.textContent='';}
  get childElementCount(){return this.children.length;}
}
const tick=(ms=0)=>new Promise(r=>ms?setTimeout(r,ms):setImmediate(r));

test('popup initializes buttons, uses same worker actions for clicks and Ctrl keys, and uses fail-safe Undo-First recovery discard',async()=>{
 const ids=['copy','cut','paste','status','selection-count','recovery-list','recovery-count','recovery-undo','recovery-undo-msg','recovery-undo-btn','shortcuts','diagnostic','copy-outcome','file-access','file-settings','bridge-warning','help-toggle','help-panel','theme-toggle','theme-icon'];
 const dom=Object.fromEntries(ids.map(id=>[id,new Element(id)]));
 dom['recovery-undo'].hidden=true;
 dom['help-panel'].hidden=true;
 const buttons=['copy','cut','paste'].map(id=>dom[id]);
 let keydown,pagehide,selected='';const sent=[];
 const nested=(node)=>node.children.flatMap(c=>[c,...nested(c)]);
 globalThis.__TABCOPY_UNDO_MS=35;
 globalThis.document={documentElement:{dataset:{}},getElementById:id=>dom[id],querySelectorAll:s=>s==='button[data-command]'?buttons:nested(dom['recovery-list']).filter(n=>n.tagName==='button'),createElement:tag=>Object.assign(new Element(),{tagName:tag}),addEventListener:(type,f)=>{if(type==='keydown')keydown=f;}};
 globalThis.window={getSelection:()=>({toString:()=>selected}),addEventListener:(type,f)=>{if(type==='pagehide')pagehide=f;}};
 globalThis.confirm=()=>{throw new Error('window.confirm must not be called in Undo-First recovery');};
 globalThis.chrome={
  windows:{getCurrent:async()=>({id:44,type:'normal'})},
  tabs:{query:async()=>[{id:10},{id:11}],onHighlighted:{addListener:()=>{}}},
  commands:{getAll:async()=>Object.entries(BINDINGS).map(([name,shortcut])=>({name,shortcut}))},
  storage:{session:{get:async()=>({})},local:{get:async()=>({proPrefsV1:{lang:'pt-BR'},cutRecoveryV1:[{id:'saved',at:1,state:'closed',records:[{url:'file:///C:/example.pdf'}]}]})},onChanged:{addListener:()=>{}}},
  runtime:{sendMessage:async m=>{sent.push(m);return {ok:true,message:'Concluído'};}}
 };
 try{
   await import('../Extension/popup.js?flow=1');
   await tick();assert.equal(dom.copy.disabled,false);assert.equal(dom.cut.disabled,false);assert.equal(dom.paste.disabled,false);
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

   // Undo-First: discard shows undo bar without calling window.confirm or worker yet
   const discard=nested(dom['recovery-list']).find(n=>n.textContent==='Descartar');
   discard.click();await tick();
   assert.equal(sent.length,3);
   assert.equal(dom['recovery-undo'].hidden,false);

   // Cancel via Ctrl+Z preserves batch
   key('z');await tick(50);
   assert.equal(sent.length,3);
   assert.equal(dom['recovery-undo'].hidden,true);

   // Fail-safe INV-002: pagehide during countdown cancels discard without committing
   discard.click();await tick();
   assert.equal(dom['recovery-undo'].hidden,false);
   pagehide();await tick(50);
   assert.equal(sent.length,3);

   // Letting countdown expire commits discard-cut with confirmed=true
   discard.click();await tick(60);
   assert.equal(sent[3].operation,'discard-cut');assert.equal(sent[3].confirmedId,'saved');assert.equal(sent[3].confirmed,true);
   assert.equal(dom.status.dataset.state,'success');
 }finally{for(const k of ['document','window','chrome','confirm','__TABCOPY_UNDO_MS'])delete globalThis[k];}
});
