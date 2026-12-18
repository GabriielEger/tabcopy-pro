// Diagnostics are deliberately outside the execution lock. Serialize per key
// (never allow a late older entry to overwrite a newer one), coalesce backlog,
// and never queue URLs or clipboard content. A hung key cannot block another.
export function diagnosticWriter(write,log=console) {
  const slots=new Map();
  function publish(key,value){
    let slot=slots.get(key);
    if(!slot){slot={running:false,pending:null};slots.set(key,slot);}
    slot.pending=value;
    if(!slot.running)void drain(key,slot);
  }
  async function drain(key,slot){
    slot.running=true;
    try{
      while(slot.pending!==null){
        const next=slot.pending;
        slot.pending=null;
        try{await write({[key]:next});}
        catch{log.warn('TabCopy: diagnóstico indisponível.');}
      }
    }finally{slot.running=false;}
  }
  return publish;
}
