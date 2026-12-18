chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if (msg?.target !== 'offscreen' || sender.id !== chrome.runtime.id) return;
  if (msg.operation === 'probe') { reply({ok:true,ready:true}); return; }
  if (!['write','read','write-verify'].includes(msg.operation)) return;
  const el = document.getElementById('buffer');
  try {
    if (msg.operation === 'write-verify') {
      el.value = msg.text;
      el.focus(); el.select();
      if (!document.execCommand('copy')) { reply({ok:false,stage:'write',error:'Chrome recusou acesso ao clipboard.'}); return; }
      el.value = '';
      el.focus(); el.select();
      if (!document.execCommand('paste')) { reply({ok:false,stage:'read',error:'Chrome recusou acesso ao clipboard.'}); return; }
      reply({ok:true,text:el.value});
      return;
    }
    el.value = msg.operation === 'write' ? msg.text : '';
    el.focus(); el.select();
    if (!document.execCommand(msg.operation === 'write' ? 'copy' : 'paste')) throw Error('Chrome recusou acesso ao clipboard.');
    reply({ok:true,text:msg.operation === 'read' ? el.value : undefined});
  } catch(e) { reply({ok:false,error:e.message}); }
  finally { el.value = ''; }
});
