import {operationMessage} from './operation-status.js';
import {bindingStatus} from './keyboard-bridge.js';
import {popupOperation} from './popup-keyboard.js';

const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('button[data-command]')];
const status=$('status');
let windowId=null,busy=false,recoveryRevision=0;
const names={'copy-tabs':'Copiar','cut-tabs':'Recortar','paste-tabs':'Colar'};

function showStatus(message,state='idle'){
  status.textContent=message;
  status.dataset.state=state;
}
function updateControls(){
  for(const button of [...buttons,...document.querySelectorAll('.recovery-actions button')]){
    button.disabled=busy||windowId===null;
  }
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
    try{await Promise.all([refreshSelection(),refreshRecovery()]);}
    finally{busy=false;updateControls();}
  }
}

$('file-settings')?.addEventListener('click',async()=>{
  if(busy||windowId===null)return;
  try{await chrome.tabs.create({windowId,url:'chrome://extensions/?id='+chrome.runtime.id});}
  catch{showStatus('Abra chrome://extensions e acesse os detalhes do TabCopy.','error');}
});
for(const button of buttons)button.addEventListener('click',()=>{
  if(button.disabled||busy)return;
  void perform(button.id+'-tabs');
});
document.addEventListener('keydown',event=>{
  if(event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey){
    if(event.key==='1'){event.preventDefault();selectTab('transfer');return;}
    if(event.key==='2'){event.preventDefault();selectTab('export');return;}
    if(event.key==='3'){event.preventDefault();selectTab('import');return;}
  }
  if($('panel-transfer')?.hidden)return;
  const id=popupOperation(event,{hasSelection:!!window.getSelection()?.toString(),busy,ready:windowId!==null});
  if(!id||$(id).disabled)return;
  event.preventDefault();
  $(id).click();
});

const tabTransfer=$('tab-transfer'),tabExport=$('tab-export');
const panelTransfer=$('panel-transfer'),panelExport=$('panel-export');
const exportScope=$('export-scope'),exportFormat=$('export-format');
const exportTemplateWrap=$('export-template-wrap'),exportTemplate=$('export-template');
const exportDedup=$('export-dedup'),exportSort=$('export-sort');
const exportPreview=$('export-preview'),exportSummary=$('export-summary');
const exportNote=$('export-note'),exportStatus=$('export-status');
const exportCopyBtn=$('export-copy'),exportDownloadBtn=$('export-download');
let exportBusy=false,lastExport=null,exportRevision=0;

const themeToggleBtn=$('theme-toggle');
let currentTheme='auto';
function applyTheme(theme){
  currentTheme=['auto','light','dark'].includes(theme)?theme:'auto';
  if(document.documentElement?.dataset){
    if(currentTheme==='auto')delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme=currentTheme;
  }
  if(themeToggleBtn){
    const labels={auto:'Tema: Automático (clique para alternar)',light:'Tema: Claro (clique para alternar)',dark:'Tema: Escuro (clique para alternar)'};
    themeToggleBtn.title=labels[currentTheme];
    themeToggleBtn.setAttribute('aria-label',labels[currentTheme]);
  }
}
themeToggleBtn?.addEventListener('click',()=>{
  const next=currentTheme==='auto'?'dark':currentTheme==='dark'?'light':'auto';
  applyTheme(next);
  saveProPrefs();
});
$('open-shortcuts')?.addEventListener('click',async()=>{
  if(windowId===null)return;
  try{await chrome.tabs.create({windowId,url:'chrome://extensions/shortcuts'});}
  catch{showStatus('Abra chrome://extensions/shortcuts na barra de endereços.','error');}
});

function syncTemplateVisibility(){
  if(exportTemplateWrap&&exportFormat)exportTemplateWrap.hidden=exportFormat.value!=='template';
}
function saveProPrefs(){
  if(!exportScope||!exportFormat)return;
  const prefs={
    scope:exportScope.value,
    format:exportFormat.value,
    dedup:Boolean(exportDedup?.checked),
    sort:Boolean(exportSort?.checked),
    template:exportTemplate?.value||'{index}. {title} — {url}',
    importDedup:Boolean(importDedup?.checked),
    theme:currentTheme
  };
  try{chrome.storage?.local?.set?.({proPrefsV1:prefs});}catch{}
}
async function loadProPrefs(){
  if(!exportScope||!exportFormat)return;
  try{
    const {proPrefsV1:p}=await chrome.storage.local.get('proPrefsV1');
    if(!p||typeof p!=='object')return;
    if(typeof p.scope==='string')exportScope.value=p.scope;
    if(typeof p.format==='string')exportFormat.value=p.format;
    if(exportDedup&&typeof p.dedup==='boolean')exportDedup.checked=p.dedup;
    if(exportSort&&typeof p.sort==='boolean')exportSort.checked=p.sort;
    if(exportTemplate&&typeof p.template==='string'&&p.template.trim())exportTemplate.value=p.template;
    if(importDedup&&typeof p.importDedup==='boolean')importDedup.checked=p.importDedup;
    if(typeof p.theme==='string')applyTheme(p.theme);
  }catch{}
  syncTemplateVisibility();
}
function showExportStatus(message,state='idle'){
  exportStatus.textContent=message;
  exportStatus.dataset.state=state;
}
function exportOptions(){
  return {
    scope:exportScope.value,
    format:exportFormat.value,
    dedup:exportDedup.checked,
    sort:exportSort.checked?'title':'none',
    template:exportTemplate?.value||'{index}. {title} — {url}'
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
    const exportMeta=$('export-meta');
    if(exportMeta){
      const lines=res.text?res.text.split(/\r?\n/).length:0;
      const chars=(res.text||'').length;
      exportMeta.textContent=chars?`${lines} ${lines===1?'linha':'linhas'} · ${chars} chars`:'';
    }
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
  const isTransfer=which==='transfer',isExport=which==='export',isImport=which==='import';
  tabTransfer?.setAttribute('aria-selected',String(isTransfer));
  tabExport?.setAttribute('aria-selected',String(isExport));
  tabImport?.setAttribute('aria-selected',String(isImport));
  if(panelTransfer)panelTransfer.hidden=!isTransfer;
  if(panelExport)panelExport.hidden=!isExport;
  if(panelImport)panelImport.hidden=!isImport;
  if(isExport)void refreshExport();
  if(isImport)void refreshImport();
}

const tabImport=$('tab-import'),panelImport=$('panel-import');
const importInput=$('import-input'),importDedup=$('import-dedup');
const importSummary=$('import-summary'),importErrors=$('import-errors');
const importOpenBtn=$('import-open'),importStatus=$('import-status');
const importPasteClipBtn=$('import-paste-clip'),importClearBtn=$('import-clear');
let importBusy=false,lastImport=null,importRevision=0;

function showImportStatus(message,state='idle'){
  if(!importStatus)return;
  importStatus.textContent=message;
  importStatus.dataset.state=state;
}
function updateImportControls(){
  if(!importOpenBtn)return;
  const count=lastImport?.count||0;
  importOpenBtn.textContent=`Abrir ${count} ${count===1?'aba':'abas'}`;
  importOpenBtn.disabled=importBusy||windowId===null||count===0;
}
async function refreshImport(){
  if(!importInput)return;
  const rev=++importRevision;
  const text=importInput.value||'';
  if(!text.trim()){
    lastImport=null;
    if(importSummary)importSummary.textContent='0 URLs';
    if(importErrors){importErrors.hidden=true;importErrors.replaceChildren();}
    showImportStatus('Cole uma lista acima. Nenhuma aba existente será fechada.','idle');
    updateImportControls();
    return;
  }
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'import-preview',windowId,options:{text,dedup:Boolean(importDedup?.checked)}});
    if(rev!==importRevision)return;
    lastImport=res;
    const parts=[`${res.count} ${res.count===1?'URL':'URLs'}`];
    if(res.groupCount>0)parts.push(`${res.groupCount} ${res.groupCount===1?'grupo':'grupos'}`);
    if(res.removedDuplicates>0)parts.push(`-${res.removedDuplicates} dup`);
    if(importSummary)importSummary.textContent=parts.join(' · ');
    if(importErrors){
      importErrors.replaceChildren();
      if(res.errorCount>0){
        for(const err of res.errors||[]){
          const p=document.createElement('div');
          p.textContent=`Linha ${err.line}: ${err.reason}`;
          importErrors.append(p);
        }
        if(res.errorCount>(res.errors?.length||0)){
          const more=document.createElement('div');
          more.textContent=`+ ${res.errorCount-res.errors.length} outro(s) aviso(s).`;
          importErrors.append(more);
        }
        importErrors.hidden=false;
      }else{
        importErrors.hidden=true;
      }
    }
    if(res.count>0){
      showImportStatus(res.errorCount>0?`${res.count} válida(s) e ${res.errorCount} ignorada(s). Pronto para abrir.`:'Lista validada. Clique abaixo para abrir as abas.','idle');
    }else{
      showImportStatus(res.errors?.[0]?.reason||'Nenhuma URL válida encontrada.','error');
    }
  }catch{
    if(rev!==importRevision)return;
    lastImport=null;
    showImportStatus('Não foi possível validar a lista.','error');
  }finally{
    if(rev===importRevision)updateImportControls();
  }
}

if(tabTransfer&&tabExport&&panelTransfer&&panelExport){
  tabTransfer.addEventListener('click',()=>selectTab('transfer'));
  tabExport.addEventListener('click',()=>selectTab('export'));
  tabImport?.addEventListener('click',()=>selectTab('import'));
  for(const el of [exportScope,exportFormat,exportDedup,exportSort]){
    el?.addEventListener('change',()=>{syncTemplateVisibility();saveProPrefs();void refreshExport();});
  }
  exportTemplate?.addEventListener('input',()=>{saveProPrefs();void refreshExport();});
  for(const chip of document.querySelectorAll('.chip[data-token]')){
    chip.addEventListener('click',()=>{
      if(!exportTemplate)return;
      const token=chip.dataset.token||'';
      const pos=exportTemplate.selectionStart??exportTemplate.value.length;
      exportTemplate.value=exportTemplate.value.slice(0,pos)+token+exportTemplate.value.slice(exportTemplate.selectionEnd??pos);
      exportTemplate.focus();
      saveProPrefs();void refreshExport();
    });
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
  importInput?.addEventListener('input',()=>void refreshImport());
  importDedup?.addEventListener('change',()=>{saveProPrefs();void refreshImport();});
  importClearBtn?.addEventListener('click',()=>{if(importInput){importInput.value='';void refreshImport();}});
  importPasteClipBtn?.addEventListener('click',async()=>{
    if(importBusy)return;
    showImportStatus('Lendo clipboard…','busy');
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'clipboard-read-text'});
      if(res?.ok&&importInput){importInput.value=res.text||'';void refreshImport();}
      else showImportStatus(res?.message||'Não foi possível ler o clipboard.','error');
    }catch{showImportStatus('Não foi possível ler o clipboard.','error');}
  });
  importOpenBtn?.addEventListener('click',async()=>{
    if(importBusy||windowId===null||!lastImport?.count)return;
    importBusy=true;updateImportControls();
    showImportStatus('Abrindo abas…','busy');
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'import-open',windowId,confirmed:true,options:{text:importInput.value,dedup:Boolean(importDedup?.checked)}});
      showImportStatus(res?.message||'Não foi possível abrir as abas.',res?.ok?'success':'error');
    }catch{showImportStatus('Falha ao abrir as abas.','error');}
    finally{importBusy=false;updateImportControls();}
  });
}

const copyOutcomes={
  copied:'Abas copiadas.',
  pasted:'Abas abertas sem fechar a origem.',
  selection_invalid:'Seleção vazia, endereço não suportado ou organização não confirmada.',
  clipboard_write_failed:'Não foi possível gravar no clipboard.',
  clipboard_read_failed:'Não foi possível ler o clipboard.',
  clipboard_invalid:'Clipboard não contém pacote de cópia válido.',
  paste_failed:'Colagem de cópia incompleta; confira as abas abertas e a organização.'
};

async function refreshDiagnostics(initial=false){
  try{
    const {lastCommand:c,lastCopyOutcome:copy}=await chrome.storage.session.get(['lastCommand','lastCopyOutcome']);
    $('diagnostic').textContent=c?('Último comando: '+(names[c.operation]||c.operation)+' · '+c.phase+(c.ok===null?'':c.ok?' (OK)':' (falha)')+' · '+new Date(c.at).toLocaleTimeString()+(c.code?' · '+operationMessage(c.code):'')+(typeof c.firstInWorker==='boolean'?' · '+(c.firstInWorker?'primeiro comando após iniciar worker':'worker ativo')+' · '+c.durationMs+' ms':'')):'Nenhum comando de teclado nesta sessão.';
    $('copy-outcome').textContent=copy&&copyOutcomes[copy.code]?'Cópia: '+copyOutcomes[copy.code]:'';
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
  if(area==='session'&&(changes.lastCommand||changes.lastCopyOutcome))void refreshDiagnostics();
});
chrome.tabs.onHighlighted?.addListener(info=>{if(info.windowId===windowId){void refreshSelection();if(!panelExport?.hidden)void refreshExport();}});
(async()=>{
  try{
    const win=await chrome.windows.getCurrent();
    if(Number.isInteger(win.id)&&win.id>=0)windowId=win.id;
    updateControls();
    if(windowId===null)showStatus('Janela atual indisponível.','error');
  }catch{showStatus('Janela atual indisponível.','error');}
  await Promise.all([loadProPrefs(),refreshRecovery(),refreshSelection(),refreshBindings(),refreshDiagnostics(true)]);
})();
