import {bindingStatus} from './keyboard-bridge.js';
import {popupOperation} from './popup-keyboard.js';
import {resolveLang, t, tError, formatOperationResult, applyI18nToDocument} from './i18n.js';

const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('button[data-command]')];
const status=$('status');
let windowId=null,busy=false,recoveryRevision=0;
let currentLangPref='auto',currentLang=resolveLang('auto');

function tr(key,params=null){return t(key,params,currentLang);}
function actionName(op){
  if(op==='copy-tabs')return tr('actionCopy');
  if(op==='cut-tabs')return tr('actionCut');
  if(op==='paste-tabs')return tr('actionPaste');
  return tr('actionOp');
}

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
    $('selection-count').textContent=tr(tabs.length===1?'selectedOne':'selectedMany',{n:tabs.length});
    const hasFile=tabs.some(t=>/^file:/i.test(t.pendingUrl||t.url||''));
    $('file-access').hidden=!hasFile||!!await chrome.extension?.isAllowedFileSchemeAccess?.();
  }catch{$('selection-count').textContent=tr('currentWindow');$('file-access').hidden=true;}
}
function localizeWorkerResult(result,fallback){
  if(result?.ok){
    if(result.meta)return formatOperationResult(result.meta,currentLang)||result.message||fallback;
    return result.message||fallback;
  }
  if(result?.code&&result.code!=='unknown')return tError(result.code,currentLang);
  return result?.message||fallback;
}
async function perform(operation,confirmedId=null,confirmed=false){
  if(busy||windowId===null)return;
  busy=true;updateControls();showStatus(tr('statusBusy'),'busy');
  try{
    const result=await chrome.runtime.sendMessage({target:'worker',operation,windowId,confirmedId,confirmed});
    showStatus(localizeWorkerResult(result,tr('statusUnconfirmed')),result?.ok?'success':'error');
  }catch{showStatus(tr('statusUnconfirmedCheck'),'error');}
  finally{
    try{await Promise.all([refreshSelection(),refreshRecovery()]);}
    finally{busy=false;updateControls();}
  }
}

const isFirefox=(()=>{
  try{return chrome.runtime?.getURL?.('').startsWith('moz-extension://')||/firefox/i.test(navigator.userAgent||'');}
  catch{return false;}
})();
$('file-settings')?.addEventListener('click',async()=>{
  if(busy||windowId===null)return;
  const url=isFirefox?'about:addons':'chrome://extensions/?id='+chrome.runtime.id;
  try{await chrome.tabs.create({windowId,url});}
  catch{showStatus(tr('statusFileOpenErr'),'error');}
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

const langSelect=$('lang-select');
const themeToggleBtn=$('theme-toggle');
let currentTheme='auto';

function applyTheme(theme){
  currentTheme=['auto','light','dark'].includes(theme)?theme:'auto';
  if(document.documentElement?.dataset){
    if(currentTheme==='auto')delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme=currentTheme;
  }
  if(themeToggleBtn){
    const label=tr(currentTheme==='light'?'themeLight':currentTheme==='dark'?'themeDark':'themeAuto');
    themeToggleBtn.title=label;
    themeToggleBtn.setAttribute('aria-label',label);
  }
}
function applyLanguage(pref,refresh=true){
  currentLangPref=typeof pref==='string'&&pref?pref:'auto';
  currentLang=resolveLang(currentLangPref);
  if(langSelect)langSelect.value=currentLangPref;
  applyI18nToDocument(document,currentLang);
  const gFeat=$('lang-group-featured'),gMore=$('lang-group-more');
  if(gFeat)gFeat.label=tr('langFeatured');
  if(gMore)gMore.label=tr('langMore');
  applyTheme(currentTheme);
  if(refresh){
    updateImportControls();
    void Promise.all([refreshSelection(),refreshRecovery(),refreshBindings(),refreshDiagnostics(false)]);
    if(panelExport&&!panelExport.hidden)void refreshExport();
    if(panelImport&&!panelImport.hidden)void refreshImport();
  }
}

langSelect?.addEventListener('change',()=>{
  applyLanguage(langSelect.value,true);
  saveProPrefs();
});
themeToggleBtn?.addEventListener('click',()=>{
  const next=currentTheme==='auto'?'dark':currentTheme==='dark'?'light':'auto';
  applyTheme(next);
  saveProPrefs();
});
$('open-shortcuts')?.addEventListener('click',async()=>{
  if(windowId===null)return;
  if(isFirefox){
    try{
      if(typeof globalThis.browser?.commands?.openShortcutSettings==='function'){
        await globalThis.browser.commands.openShortcutSettings();
        return;
      }
      await chrome.tabs.create({windowId,url:'about:addons'});
      return;
    }catch{showStatus(tr('statusShortcutsErr'),'error');return;}
  }
  try{await chrome.tabs.create({windowId,url:'chrome://extensions/shortcuts'});}
  catch{showStatus(tr('statusShortcutsErr'),'error');}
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
    theme:currentTheme,
    lang:currentLangPref
  };
  try{chrome.storage?.local?.set?.({proPrefsV1:prefs});}catch{}
}
async function loadProPrefs(){
  try{
    const {proPrefsV1:p}=await chrome.storage.local.get('proPrefsV1');
    if(p&&typeof p==='object'){
      if(exportScope&&typeof p.scope==='string')exportScope.value=p.scope;
      if(exportFormat&&typeof p.format==='string')exportFormat.value=p.format;
      if(exportDedup&&typeof p.dedup==='boolean')exportDedup.checked=p.dedup;
      if(exportSort&&typeof p.sort==='boolean')exportSort.checked=p.sort;
      if(exportTemplate&&typeof p.template==='string'&&p.template.trim())exportTemplate.value=p.template;
      if(importDedup&&typeof p.importDedup==='boolean')importDedup.checked=p.importDedup;
      if(typeof p.theme==='string')applyTheme(p.theme);
      if(typeof p.lang==='string')applyLanguage(p.lang,false);
      else applyLanguage('auto',false);
    }else{
      applyLanguage('auto',false);
    }
  }catch{
    applyLanguage('auto',false);
  }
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
  exportSummary.textContent=tr('exportLoading');
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'export-preview',windowId,options:exportOptions()});
    if(rev!==exportRevision)return;
    if(!res?.ok){
      lastExport=null;
      exportPreview.value='';
      exportSummary.textContent=tr('tabMany',{n:0});
      exportNote.hidden=true;
      showExportStatus(res?.message||tr('exportErrPreview'),'error');
      updateExportButtons();
      return;
    }
    lastExport=res;
    exportPreview.value=res.text||'';
    const exportMeta=$('export-meta');
    if(exportMeta){
      const lines=res.text?res.text.split(/\r?\n/).length:0;
      const chars=(res.text||'').length;
      exportMeta.textContent=chars?`${tr(lines===1?'lineOne':'lineMany',{n:lines})} · ${tr('charsLabel',{n:chars})}`:'';
    }
    const parts=[tr(res.count===1?'tabOne':'tabMany',{n:res.count})];
    if(res.totalGroups>0)parts.push(tr(res.totalGroups===1?'groupOne':'groupMany',{n:res.totalGroups}));
    if(res.totalWindows>1)parts.push(tr('windowMany',{n:res.totalWindows}));
    exportSummary.textContent=parts.join(' · ');
    const notes=[];
    if(res.fallbackReason==='active-ungrouped')notes.push(tr('exportNoteUngrouped'));
    if(res.skipped>0)notes.push(tr('exportNoteSkipped',{n:res.skipped}));
    if(res.removedDuplicates>0)notes.push(tr('exportNoteDedup',{n:res.removedDuplicates}));
    exportNote.textContent=notes.join(' ');
    exportNote.hidden=!notes.length;
    showExportStatus(res.count>0?tr('exportReady'):tr('exportEmpty'),res.count>0?'idle':'error');
  }catch{
    if(rev!==exportRevision)return;
    lastExport=null;
    exportPreview.value='';
    exportSummary.textContent=tr('tabMany',{n:0});
    showExportStatus(tr('exportErrQuery'),'error');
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
  importOpenBtn.textContent=tr(count===1?'importOpenOne':'importOpenMany',{n:count});
  importOpenBtn.disabled=importBusy||windowId===null||count===0;
}
async function refreshImport(){
  if(!importInput)return;
  const rev=++importRevision;
  const text=importInput.value||'';
  if(!text.trim()){
    lastImport=null;
    if(importSummary)importSummary.textContent=tr('urlMany',{n:0});
    if(importErrors){importErrors.hidden=true;importErrors.replaceChildren();}
    showImportStatus(tr('importIdle'),'idle');
    updateImportControls();
    return;
  }
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'import-preview',windowId,options:{text,dedup:Boolean(importDedup?.checked)}});
    if(rev!==importRevision)return;
    lastImport=res;
    const parts=[tr(res.count===1?'urlOne':'urlMany',{n:res.count})];
    if(res.groupCount>0)parts.push(tr(res.groupCount===1?'groupOne':'groupMany',{n:res.groupCount}));
    if(res.removedDuplicates>0)parts.push(`-${res.removedDuplicates} dup`);
    if(importSummary)importSummary.textContent=parts.join(' · ');
    if(importErrors){
      importErrors.replaceChildren();
      if(res.errorCount>0){
        for(const err of res.errors||[]){
          const p=document.createElement('div');
          p.textContent=tr('importLineErr',{line:err.line,reason:err.reason});
          importErrors.append(p);
        }
        if(res.errorCount>(res.errors?.length||0)){
          const more=document.createElement('div');
          more.textContent=tr('importMoreErr',{n:res.errorCount-res.errors.length});
          importErrors.append(more);
        }
        importErrors.hidden=false;
      }else{
        importErrors.hidden=true;
      }
    }
    if(res.count>0){
      showImportStatus(res.errorCount>0?tr('importPartial',{valid:res.count,invalid:res.errorCount}):tr('importReady'),'idle');
    }else{
      showImportStatus(res.errors?.[0]?.reason||tr('importNone'),'error');
    }
  }catch{
    if(rev!==importRevision)return;
    lastImport=null;
    showImportStatus(tr('importErrValidate'),'error');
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
    showExportStatus(tr('exportCopying'),'busy');
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'export-copy',windowId,options:exportOptions()});
      showExportStatus(localizeWorkerResult(res,tr('exportErrCopy')),res?.ok?'success':'error');
    }catch{showExportStatus(tr('exportErrCopy'),'error');}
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
      showExportStatus(tr('exportFileCreated',{file:a.download}),'success');
    }catch{showExportStatus(tr('exportErrFile'),'error');}
  });
  importInput?.addEventListener('input',()=>void refreshImport());
  importDedup?.addEventListener('change',()=>{saveProPrefs();void refreshImport();});
  importClearBtn?.addEventListener('click',()=>{if(importInput){importInput.value='';void refreshImport();}});
  importPasteClipBtn?.addEventListener('click',async()=>{
    if(importBusy)return;
    showImportStatus(tr('importReadingClip'),'busy');
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'clipboard-read-text'});
      if(res?.ok&&importInput){importInput.value=res.text||'';void refreshImport();}
      else showImportStatus(res?.message||tr('importErrClip'),'error');
    }catch{showImportStatus(tr('importErrClip'),'error');}
  });
  importOpenBtn?.addEventListener('click',async()=>{
    if(importBusy||windowId===null||!lastImport?.count)return;
    importBusy=true;updateImportControls();
    showImportStatus(tr('importOpening'),'busy');
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'import-open',windowId,confirmed:true,options:{text:importInput.value,dedup:Boolean(importDedup?.checked)}});
      showImportStatus(localizeWorkerResult(res,tr('importErrOpen')),res?.ok?'success':'error');
    }catch{showImportStatus(tr('importErrOpen'),'error');}
    finally{importBusy=false;updateImportControls();}
  });
}

async function refreshDiagnostics(initial=false){
  try{
    const {lastCommand:c,lastCopyOutcome:copy}=await chrome.storage.session.get(['lastCommand','lastCopyOutcome']);
    const time=c?new Date(c.at).toLocaleTimeString():'';
    const act=c?actionName(c.operation):'';
    $('diagnostic').textContent=c?(c.ok===false?tr('lastActionFail',{action:act,time}):tr('lastActionOk',{action:act,time})):'';
    const copyMsg=copy&&copy.code!=='copied'&&copy.code!=='pasted'?tError(copy.code,currentLang):'';
    $('copy-outcome').textContent=copyMsg;
    if(initial&&c&&c.ok!==null&&!busy&&Date.now()-c.at<15000){
      showStatus(c.ok?tr('statusDone',{action:act}):`${act}: ${c.code?tError(c.code,currentLang):tr('statusUnconfirmedCheck')}`,c.ok?'success':'error');
    }
  }catch{$('diagnostic').textContent='';}
}
async function refreshRecovery(){
  const revision=++recoveryRevision;
  const list=$('recovery-list');
  try{
    const {cutRecoveryV1:entries=[]}=await chrome.storage.local.get('cutRecoveryV1');
    if(revision!==recoveryRevision)return;
    list.replaceChildren();
    $('recovery-count').textContent=entries.length+'/5';
    if(entries.length>5){const notice=document.createElement('p');notice.className='hint';notice.textContent=tr('recoveryTrim');list.append(notice);}
    if(!entries.length){list.textContent=tr('recoveryEmpty');return;}
    for(const entry of [...entries].reverse()){
      const row=document.createElement('div');row.className='recovery-row';
      const label=document.createElement('p');
      const stateKey={prepared:'statePrepared',closing:'stateClosing',closed:'stateClosed'}[entry.state]||'statePrepared';
      const tabText=tr(entry.records.length===1?'tabOne':'tabMany',{n:entry.records.length});
      label.textContent=`${tabText} · ${tr(stateKey)} · ${new Date(entry.at).toLocaleString()}`;
      row.append(label);
      const addresses=document.createElement('details');
      const summary=document.createElement('summary');summary.textContent=tr('recoveryViewUrls');
      addresses.append(summary);
      addresses.addEventListener('toggle',()=>{
        if(!addresses.open||addresses.childElementCount>1)return;
        const items=document.createElement('ol');
        for(const record of entry.records){const item=document.createElement('li');item.textContent=record.url;items.append(item);}
        addresses.append(items);
      });
      row.append(addresses);
      const actions=document.createElement('div');actions.className='recovery-actions';
      for(const [title,operation] of [[tr('recoveryRestore'),'restore-cut'],[tr('recoveryDiscard'),'discard-cut']]){
        const button=document.createElement('button');button.textContent=title;
        button.addEventListener('click',()=>{
          if(busy||windowId===null)return;
          const discard=operation==='discard-cut';
          if(discard&&!confirm(tr('recoveryConfirmDiscard')))return;
          void perform(operation,entry.id,discard);
        });
        actions.append(button);
      }
      row.append(actions);list.append(row);
    }
  }catch{if(revision===recoveryRevision){list.textContent=tr('recoveryUnavailable');$('recovery-count').textContent='–';}}
  finally{updateControls();}
}
async function refreshBindings(){
  try{
    const commands=await chrome.commands.getAll();
    const {problems,custom}=bindingStatus(commands);
    const ready=problems.length===0;
    $('bridge-warning').hidden=ready;
    $('shortcuts').textContent=ready
      ?tr(custom?'shortcutsCustom':'shortcutsReady')
      :tr('shortcutsNeedsFix',{problems:problems.join(', ')});
  }catch{$('bridge-warning').hidden=true;$('shortcuts').textContent=tr('shortcutsFallback');}
}
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==='local'&&changes.cutRecoveryV1)void refreshRecovery();
  if(area==='session'&&(changes.lastCommand||changes.lastCopyOutcome))void refreshDiagnostics();
});
chrome.tabs.onHighlighted?.addListener(info=>{if(info.windowId===windowId){void refreshSelection();if(!panelExport?.hidden)void refreshExport();}});
(async()=>{
  const [,winRes]=await Promise.allSettled([loadProPrefs(),chrome.windows.getCurrent()]);
  if(winRes.status==='fulfilled'&&Number.isInteger(winRes.value?.id)&&winRes.value.id>=0){
    windowId=winRes.value.id;
  }
  updateControls();
  if(windowId===null)showStatus(tr('statusWindowUnavailable'),'error');
  await Promise.all([refreshRecovery(),refreshSelection(),refreshBindings(),refreshDiagnostics(true)]);
})();
