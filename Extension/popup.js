import {operationMessage} from './operation-status.js';
import {bindingStatus} from './keyboard-bridge.js';
import {popupOperation} from './popup-keyboard.js';

const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('button[data-command]')];
const confirmation=$('confirm'),finish=$('finish'),transfer=$('transfer'),status=$('status');
let pendingId=null,windowId=null,busy=false,recoveryRevision=0;
const names={'copy-tabs':'Copiar','cut-tabs':'Recortar','paste-tabs':'Colar'};
function showStatus(message,state='idle'){
  status.textContent=message;
  status.dataset.state=state;
}
function updateControls(){
  for(const button of [...buttons,...document.querySelectorAll('.recovery-actions button')]){
    button.disabled=busy||windowId===null||(button===finish&&(!pendingId||!confirmation.checked));
  }
  confirmation.disabled=busy;
}
async function refreshPending(){
  confirmation.checked=false;pendingId=null;transfer.hidden=true;
  try{
    const {pendingMove:s}=await chrome.storage.session.get('pendingMove');
    if(s?.windowId===windowId&&s.expires>Date.now()){
      pendingId=s.id;transfer.hidden=false;
      $('pending').textContent=s.tabs.length+' aba(s) de uma transferência anterior. Confira o destino antes de concluir.';
    }
  }catch{}
  updateControls();
}
async function refreshSelection(){
  if(windowId===null)return;
  try{
    const tabs=await chrome.tabs.query({windowId,highlighted:true});
    $('selection-count').textContent=tabs.length+(tabs.length===1?' selecionada':' selecionadas');
    const hasFile=tabs.some(t=>/^file:/i.test(t.pendingUrl||t.url||''));
    $('file-access').hidden=!hasFile||!!await chrome.extension?.isAllowedFileSchemeAccess?.();
  }catch{$('selection-count').textContent='Janela atual';$('file-access').hidden=true;}
}
async function perform(operation,confirmedId=null,confirmed=false){
  if(busy||windowId===null)return;
  busy=true;updateControls();showStatus('Operação em andamento…','busy');
  try{
    const result=await chrome.runtime.sendMessage({target:'worker',operation,windowId,confirmedId,confirmed});
    showStatus(result?.message||'Operação não confirmada.',result?.ok?'success':'error');
  }catch{showStatus('Operação não confirmada. Confira as abas.','error');}
  finally{
    try{await Promise.all([refreshPending(),refreshSelection(),refreshRecovery()]);}
    finally{busy=false;updateControls();}
  }
}
confirmation.addEventListener('change',updateControls);
$('file-settings').addEventListener('click',async()=>{
  if(busy||windowId===null)return;
  try{await chrome.tabs.create({windowId,url:'chrome://extensions/?id='+chrome.runtime.id});}
  catch{showStatus('Abra chrome://extensions e acesse os detalhes do TabCopy.','error');}
});
for(const button of buttons)button.addEventListener('click',()=>{
  if(button.disabled||busy)return;
  if(button===finish&&!confirmation.checked)return;
  void perform(button.id+'-tabs',button===finish?pendingId:null,button===finish&&confirmation.checked);
});
document.addEventListener('keydown',event=>{
  if($('panel-transfer')?.hidden)return;
  const id=popupOperation(event,{hasSelection:!!window.getSelection()?.toString(),busy,ready:windowId!==null});
  if(!id||$(id).disabled)return;
  event.preventDefault();
  $(id).click();
});

const tabTransfer=$('tab-transfer'),tabExport=$('tab-export');
const panelTransfer=$('panel-transfer'),panelExport=$('panel-export');
const exportScope=$('export-scope'),exportFormat=$('export-format');
const exportDedup=$('export-dedup'),exportSort=$('export-sort');
const exportPreview=$('export-preview'),exportSummary=$('export-summary');
const exportNote=$('export-note'),exportStatus=$('export-status');
const exportCopyBtn=$('export-copy'),exportDownloadBtn=$('export-download');
let exportBusy=false,lastExport=null,exportRevision=0;

function showExportStatus(message,state='idle'){
  exportStatus.textContent=message;
  exportStatus.dataset.state=state;
}
function exportOptions(){
  return {
    scope:exportScope.value,
    format:exportFormat.value,
    dedup:exportDedup.checked,
    sort:exportSort.checked?'title':'none'
  };
}
function updateExportButtons(){
  const ready=!exportBusy&&windowId!==null&&Boolean(lastExport&&lastExport.count>0);
  exportCopyBtn.disabled=!ready;
  exportDownloadBtn.disabled=!ready;
}
async function refreshExport(){
  if(windowId===null||panelExport.hidden)return;
  const rev=++exportRevision;
  exportSummary.textContent='Carregando…';
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'export-preview',windowId,options:exportOptions()});
    if(rev!==exportRevision)return;
    if(!res?.ok){
      lastExport=null;
      exportPreview.value='';
      exportSummary.textContent='0 abas';
      exportNote.hidden=true;
      showExportStatus(res?.message||'Não foi possível carregar a prévia.','error');
      updateExportButtons();
      return;
    }
    lastExport=res;
    exportPreview.value=res.text||'';
    const parts=[`${res.count} ${res.count===1?'aba':'abas'}`];
    if(res.totalGroups>0)parts.push(`${res.totalGroups} ${res.totalGroups===1?'grupo':'grupos'}`);
    if(res.totalWindows>1)parts.push(`${res.totalWindows} janelas`);
    exportSummary.textContent=parts.join(' · ');
    const notes=[];
    if(res.fallbackReason==='active-ungrouped')notes.push('Aba atual não pertence a nenhum grupo; exibindo apenas a aba atual.');
    if(res.skipped>0)notes.push(`${res.skipped} aba(s) ignorada(s) por endereço não exportável.`);
    if(res.removedDuplicates>0)notes.push(`${res.removedDuplicates} duplicata(s) removida(s).`);
    exportNote.textContent=notes.join(' ');
    exportNote.hidden=!notes.length;
    showExportStatus(res.count>0?'Prévia pronta. Copie ou baixe o arquivo.':'Nenhuma aba exportável neste escopo.',res.count>0?'idle':'error');
  }catch{
    if(rev!==exportRevision)return;
    lastExport=null;
    exportPreview.value='';
    exportSummary.textContent='0 abas';
    showExportStatus('Não foi possível consultar as abas.','error');
  }finally{
    if(rev===exportRevision)updateExportButtons();
  }
}
function selectTab(which){
  const isExport=which==='export';
  tabTransfer.setAttribute('aria-selected',String(!isExport));
  tabExport.setAttribute('aria-selected',String(isExport));
  panelTransfer.hidden=isExport;
  panelExport.hidden=!isExport;
  if(isExport)void refreshExport();
}
if(tabTransfer&&tabExport&&panelTransfer&&panelExport){
  tabTransfer.addEventListener('click',()=>selectTab('transfer'));
  tabExport.addEventListener('click',()=>selectTab('export'));
  for(const el of [exportScope,exportFormat,exportDedup,exportSort]){
    el?.addEventListener('change',()=>void refreshExport());
  }
  exportCopyBtn?.addEventListener('click',async()=>{
    if(exportBusy||windowId===null||!lastExport?.count)return;
    exportBusy=true;updateExportButtons();
    showExportStatus('Copiando exportação…','busy');
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'export-copy',windowId,options:exportOptions()});
      showExportStatus(res?.message||'Não foi possível copiar.',res?.ok?'success':'error');
    }catch{showExportStatus('Falha ao copiar para o clipboard.','error');}
    finally{exportBusy=false;updateExportButtons();}
  });
  exportDownloadBtn?.addEventListener('click',()=>{
    if(exportBusy||!lastExport?.count)return;
    try{
      const blob=new Blob([lastExport.text],{type:lastExport.mime||'text/plain;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;a.download=lastExport.filename||'tabcopy-export.txt';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      showExportStatus(`Arquivo ${a.download} gerado.`,'success');
    }catch{showExportStatus('Não foi possível gerar o arquivo.','error');}
  });
}

const outcomes={preparing:'Preparando transferência.',prepared_native:'Recorte preparado; canal entre perfis registrado.',prepared_local:'Recorte preparado; canal entre perfis indisponível. Mesmo perfil pode usar confirmação local.',prepared_manual:'Recorte preparado; apenas conclusão manual.',pasting:'Colagem de transferência iniciada.',paste_failed:'Colagem não concluída/confirmada; confira as janelas.',destination_changed:'Destino não confirmado: aba ou organização mudou, redirecionou ou desapareceu. Confira antes de concluir manualmente.',local_guard_lost:'Autorização local perdida: origem alterada ou worker reiniciado. Nenhum fechamento automático autorizado.',closed_manual:'Transferência concluída manualmente.',source_changed:'A origem mudou; fechamento recusado.',receipt_changed:'Comprovante ausente ou alterado; fechamento recusado.',clipboard_changed:'Clipboard alterado durante colagem; fechamento recusado.',expired:'Transferência expirada.',same_window:'Escolha outra janela de destino.',closed_local:'Transferência concluída automaticamente no mesmo perfil.',closed_native:'Transferência concluída automaticamente entre perfis.',source_refused:'Origem recusou a autorização ou o comprovante. Confira antes de concluir.',source_unavailable:'Canal da origem indisponível.',rejected:'Canal nativo rejeitou o comprovante.',invalid:'Comprovante nativo inválido.',storage_failed:'Registro local do host indisponível.',source_uncertain:'Fechamento não confirmado: confira origem e destino, não repita.',cancelled:'Transferência cancelada.'};
const copyOutcomes={copied:'Abas copiadas.',pasted:'Abas abertas sem fechar a origem.',selection_invalid:'Seleção vazia, endereço não suportado ou organização não confirmada.',clipboard_write_failed:'Não foi possível gravar no clipboard.',clipboard_read_failed:'Não foi possível ler o clipboard.',move_receipt:'Clipboard contém comprovante de movimentação; copie novas abas.',clipboard_invalid:'Clipboard não contém pacote de cópia válido.',paste_failed:'Colagem de cópia incompleta; confira as abas abertas e a organização.'};

async function refreshDiagnostics(initial=false){
  try{
    const {lastCommand:c,lastCopyOutcome:copy,lastMoveOutcome:move}=await chrome.storage.session.get(['lastCommand','lastCopyOutcome','lastMoveOutcome']);
    $('diagnostic').textContent=c?('Último comando: '+(names[c.operation]||c.operation)+' · '+c.phase+(c.ok===null?'':c.ok?' (OK)':' (falha)')+' · '+new Date(c.at).toLocaleTimeString()+(c.code?' · '+operationMessage(c.code):'')+(typeof c.firstInWorker==='boolean'?' · '+(c.firstInWorker?'primeiro comando após iniciar worker':'worker ativo')+' · '+c.durationMs+' ms':'')):'Nenhum comando de teclado nesta sessão.';
    $('copy-outcome').textContent=copy&&copyOutcomes[copy.code]?'Cópia: '+copyOutcomes[copy.code]:'';
    $('move-outcome').textContent=move&&outcomes[move.code]?'Transferência anterior: '+outcomes[move.code]:'';
    if(initial&&c&&c.ok!==null&&!busy&&Date.now()-c.at<15000){
      showStatus((names[c.operation]||'Operação')+(c.ok?' concluída.':': '+(operationMessage(c.code)||'não confirmada. Confira as abas e o diagnóstico.')),c.ok?'success':'error');
    }
  }catch{$('diagnostic').textContent='Diagnóstico indisponível.';}
}
async function refreshRecovery(){
  const revision=++recoveryRevision;
  const list=$('recovery-list');
  try{
    const {cutRecoveryV1:entries=[]}=await chrome.storage.local.get('cutRecoveryV1');
    if(revision!==recoveryRevision)return;
    list.replaceChildren();
    $('recovery-count').textContent=entries.length+'/5';
    if(entries.length>5){const notice=document.createElement('p');notice.className='hint';notice.textContent='Histórico anterior à atualização. No próximo recorte, ficarão os 5 mais recentes, incluindo o novo.';list.append(notice);}
    if(!entries.length){list.textContent='Nenhuma cópia local de recuperação.';return;}
    for(const entry of [...entries].reverse()){
      const row=document.createElement('div');row.className='recovery-row';
      const label=document.createElement('p');
      const state={prepared:'preparado',closing:'fechamento incerto',closed:'fechado'}[entry.state]||'estado desconhecido';
      label.textContent=entry.records.length+' aba(s) · '+state+' · '+new Date(entry.at).toLocaleString();
      row.append(label);
      const addresses=document.createElement('details');
      const summary=document.createElement('summary');summary.textContent='Ver endereços';
      addresses.append(summary);
      addresses.addEventListener('toggle',()=>{
        if(!addresses.open||addresses.childElementCount>1)return;
        const items=document.createElement('ol');
        for(const record of entry.records){const item=document.createElement('li');item.textContent=record.url;items.append(item);}
        addresses.append(items);
      });
      row.append(addresses);
      const actions=document.createElement('div');actions.className='recovery-actions';
      for(const [title,operation] of [['Restaurar','restore-cut'],['Descartar','discard-cut']]){
        const button=document.createElement('button');button.textContent=title;
        button.addEventListener('click',()=>{
          if(busy||windowId===null)return;
          const discard=operation==='discard-cut';
          if(discard&&!confirm('Descartar definitivamente esta cópia de recuperação?'))return;
          void perform(operation,entry.id,discard);
        });
        actions.append(button);
      }
      row.append(actions);list.append(row);
    }
  }catch{if(revision===recoveryRevision){list.textContent='Recuperação indisponível.';$('recovery-count').textContent='–';}}
  finally{updateControls();}
}
async function refreshBindings(){
  try{
    const commands=await chrome.commands.getAll();
    const {problems,custom,entries}=bindingStatus(commands);
    const ready=problems.length===0;
    $('bridge-warning').hidden=ready&&!custom;
    const details=entries.map(e=>e.label+': '+(e.actual||'não atribuída')).join(' | ');
    $('shortcuts').textContent=(ready
      ? (custom?'Associações personalizadas. Compare com o diagnóstico do AHK em todos os perfis.':'Associações padrão do Chrome presentes. Compare com o AHK neste computador.')
      : 'Registros a revisar: '+problems.join(', ')+'. Confira chrome://extensions/shortcuts e o diagnóstico do AHK.')+
      (details?' Registros técnicos (não usar diretamente): '+details:'');
  }catch{$('bridge-warning').hidden=false;$('shortcuts').textContent='Não foi possível conferir os registros internos do Chrome.';}
}
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==='local'&&changes.cutRecoveryV1)void refreshRecovery();
  if(area==='session'&&(changes.lastCommand||changes.lastCopyOutcome||changes.lastMoveOutcome))void refreshDiagnostics();
});
chrome.tabs.onHighlighted?.addListener(info=>{if(info.windowId===windowId){void refreshSelection();if(!panelExport.hidden)void refreshExport();}});
(async()=>{
  try{
    const win=await chrome.windows.getCurrent();
    if(Number.isInteger(win.id)&&win.id>=0)windowId=win.id;
    updateControls();
    if(windowId===null)showStatus('Janela atual indisponível.','error');
  }catch{showStatus('Janela atual indisponível.','error');}
  await Promise.all([refreshPending(),refreshRecovery(),refreshSelection(),refreshBindings(),refreshDiagnostics(true)]);
})();
