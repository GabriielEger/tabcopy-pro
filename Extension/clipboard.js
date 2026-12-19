// Each service-worker generation owns its lock. A surviving renderer is not
// proof that its message listener is ready: verify it before any clipboard IO.
export function createClipboard({probeMs=250, directClipboard=null}={}) {
  let inUse=false;
  const fn = async function clipboard(operation,text,api=chrome,log=console) {
    if (!['read','write','write-verify'].includes(operation)) throw Error('Operação inválida.');
    if (inUse) throw Error('Clipboard ocupado.');
    inUse=true;
    // Firefox WebExtensions (and browsers without chrome.offscreen) use navigator.clipboard directly.
    if (!api?.offscreen?.createDocument) {
      const navClip = directClipboard || (typeof navigator !== 'undefined' ? navigator.clipboard : null);
      try {
        if (!navClip) throw Error('Clipboard indisponível neste navegador.');
        if (operation === 'read') {
          if (typeof navClip.readText !== 'function') throw Error('Leitura do clipboard indisponível.');
          return await navClip.readText();
        }
        if (typeof navClip.writeText !== 'function') throw Error('Escrita no clipboard indisponível.');
        try {
          await navClip.writeText(String(text ?? ''));
        } catch (writeErr) {
          const err = Error(writeErr?.message || 'Falha ao gravar no clipboard.');
          err.stage = 'write';
          throw err;
        }
        if (operation === 'write-verify') {
          if (typeof navClip.readText !== 'function') {
            const err = Error('Falha ao verificar escrita no clipboard.');
            err.stage = 'read';
            throw err;
          }
          let verified;
          try {
            verified = await navClip.readText();
          } catch (readErr) {
            const err = Error(readErr?.message || 'Falha ao ler clipboard para verificação.');
            err.stage = 'read';
            throw err;
          }
          if (verified !== String(text ?? '')) {
            const err = Error('Clipboard divergiu após escrita.');
            err.stage = 'verify';
            throw err;
          }
        }
        return String(text ?? '');
      } finally {
        inUse = false;
      }
    }
    let ownsDocument=false;
    const contexts=()=>api.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[api.runtime.getURL('offscreen.html')]});
    const create=()=>api.offscreen.createDocument({url:'offscreen.html',reasons:['CLIPBOARD'],justification:'Transferir URLs selecionadas entre perfis locais.'});
    async function probe(){
      let timer;
      try{
        // Only a side-effect-free handshake may time out. Never race/retry
        // a write, close, create, or a tab mutation against a timeout.
        const answer=await Promise.race([
          Promise.resolve(api.runtime.sendMessage({target:'offscreen',operation:'probe'})).catch(()=>null),
          new Promise(resolve=>{timer=setTimeout(()=>resolve(null),probeMs);})
        ]);
        return answer?.ok===true&&answer.ready===true;
      }catch{return false;}
      finally{clearTimeout(timer);}
    }
    try{
      let existing=(await contexts()).length>0;
      if(!existing){
        try{await create();ownsDocument=true;}
        catch(e){
          // A document can survive a prior worker or appear during create.
          // Confirm via Chrome before adopting; never infer from error text.
          if(!(await contexts()).length)throw e;
          existing=true;
        }
      }
      if(existing){
        ownsDocument=true;
        if(!await probe()){
          // Repair only during preflight, BEFORE issuing read/write.
          // Await close so a late lifecycle call cannot close a new document.
          await api.offscreen.closeDocument();
          ownsDocument=false;
          await create();
          ownsDocument=true;
          if(!await probe())throw Error('Renderer do clipboard indisponível.');
        }
      }
      // createDocument resolves after initial document load. A rejected or
      // ambiguous mutating message is never re-issued.
      const result=await api.runtime.sendMessage({target:'offscreen',operation,text});
      if(!result?.ok){
        const err=Error(result?.error||'Sem resposta do clipboard.');
        if(result?.stage)err.stage=result.stage;
        throw err;
      }
      return result.text;
    }finally{
      try{if(ownsDocument)await api.offscreen.closeDocument();}
      catch{log.warn('TabCopy: documento clipboard não encerrado; verifique em chrome://extensions.');}
      finally{inUse=false;}
    }
  };
  fn.supportsWriteVerify = true;
  return fn;
}
export const clipboard=createClipboard();
