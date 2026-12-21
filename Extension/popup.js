import {bindingStatus} from './keyboard-bridge.js';
import {popupOperation} from './popup-keyboard.js';
import {resolveLang, t, tError, formatOperationResult, applyI18nToDocument} from './i18n.js';
import {workspaceToJsonExport} from './workspaces.js';
import {buildSanitizedDiagnosticSummary} from './diagnostic-summary.js';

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
async function perform(operation,confirmedId=null,confirmed=false,options=null){
  if(busy||windowId===null)return;
  busy=true;updateControls();showStatus(tr('statusBusy'),'busy');
  try{
    const payload={target:'worker',operation,windowId,confirmedId,confirmed};
    if(options)payload.options=options;
    const result=await chrome.runtime.sendMessage(payload);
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
function isWindowsPlatform(){
  try{
    const sig=String(globalThis.navigator?.platform||globalThis.navigator?.userAgent||'');
    return !sig||/win/i.test(sig);
  }catch{return true;}
}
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
const helpToggleBtn=$('help-toggle'),helpPanel=$('help-panel');
helpToggleBtn?.addEventListener('click',()=>{
  if(!helpPanel)return;
  const open=helpPanel.hidden;
  helpPanel.hidden=!open;
  helpToggleBtn.setAttribute('aria-expanded',String(open));
});
$('copy-diagnostic')?.addEventListener('click',async()=>{
  try{
    const [sessionData,localData,commands]=await Promise.all([
      chrome.storage?.session?.get?.(['lastCommand','lastCopyOutcome']).catch(()=>({})),
      chrome.storage?.local?.get?.(['cutRecoveryV1','workspacesV1']).catch(()=>({})),
      chrome.commands?.getAll?.().catch(()=>null)
    ]);
    const manifest=chrome.runtime?.getManifest?.();
    const summary=buildSanitizedDiagnosticSummary({
      version:manifest?.version||'1.1.4',
      browser:isFirefox?'firefox-gecko':'chromium',
      platform:globalThis.navigator?.platform||globalThis.navigator?.userAgent||'unknown',
      lang:currentLang,
      theme:currentTheme,
      shortcutsReady:Array.isArray(commands)?bindingStatus(commands).problems.length===0:null,
      recoveryCount:Array.isArray(localData?.cutRecoveryV1)?localData.cutRecoveryV1.length:0,
      workspaceCount:Array.isArray(localData?.workspacesV1)?localData.workspacesV1.length:0,
      lastOperation:sessionData?.lastCommand?.operation||null,
      lastOk:sessionData?.lastCommand?.ok??null,
      lastCode:sessionData?.lastCommand?.code||sessionData?.lastCopyOutcome?.code||null
    });
    await navigator.clipboard.writeText(JSON.stringify(summary,null,2));
    showStatus(tr('diagCopied'),'success');
  }catch{
    showStatus(tr('diagCopyErr'),'error');
  }
});
const clipboardPeekBtn=$('clipboard-peek-btn'),clipboardPeekText=$('clipboard-peek-text');
let peekBusy=false;
clipboardPeekBtn?.addEventListener('click',async()=>{
  if(peekBusy)return;
  peekBusy=true;clipboardPeekBtn.disabled=true;
  if(clipboardPeekText)clipboardPeekText.textContent=tr('peekChecking');
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'clipboard-peek'});
    if(!res?.ok){
      if(clipboardPeekText)clipboardPeekText.textContent=tr('peekErr');
    }else if(!res.hasPacket){
      if(clipboardPeekText)clipboardPeekText.textContent=tr('peekEmpty');
    }else if(res.groupCount>0){
      if(clipboardPeekText)clipboardPeekText.textContent=tr('peekReadyGroups',{n:res.count,g:res.groupCount});
    }else{
      if(clipboardPeekText)clipboardPeekText.textContent=tr('peekReady',{n:res.count});
    }
  }catch{
    if(clipboardPeekText)clipboardPeekText.textContent=tr('peekErr');
  }finally{
    peekBusy=false;clipboardPeekBtn.disabled=false;
  }
});

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&helpPanel&&!helpPanel.hidden){
    event.preventDefault();
    helpPanel.hidden=true;
    helpToggleBtn?.setAttribute('aria-expanded','false');
    helpToggleBtn?.focus?.();
    return;
  }
  if((event.ctrlKey||event.metaKey)&&!event.altKey&&!event.shiftKey&&event.key?.toLowerCase()==='z'){
    if(pendingWorkspaceDelete){event.preventDefault();cancelPendingWorkspaceDelete(true);return;}
    if(pendingDiscard){event.preventDefault();cancelPendingDiscard(true);return;}
  }
  if(event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey){
    if(event.key==='1'){event.preventDefault();selectTab('transfer',true);return;}
    if(event.key==='2'){event.preventDefault();selectTab('export',true);return;}
    if(event.key==='3'){event.preventDefault();selectTab('import',true);return;}
    if(event.key==='4'){event.preventDefault();selectTab('workspaces',true);return;}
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
const exportFilter=$('export-filter');
const exportDedup=$('export-dedup'),exportSort=$('export-sort');
const exportPreview=$('export-preview'),exportSummary=$('export-summary');
const exportNote=$('export-note'),exportStatus=$('export-status');
const exportCopyBtn=$('export-copy'),exportDownloadBtn=$('export-download');
let exportBusy=false,lastExport=null,exportRevision=0,exportDebounceTimer=null;

const langSelect=$('lang-select');
const themeToggleBtn=$('theme-toggle');
const themeIcon=$('theme-icon');
let currentTheme='auto';

const THEME_ICON_MARKUP={
  light:'<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>',
  dark:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>',
  auto:'<rect x="2" y="3" width="20" height="14" rx="2"></rect><path d="M8 21h8M12 17v4"></path>'
};

function applyTheme(theme){
  currentTheme=['auto','light','dark'].includes(theme)?theme:'auto';
  if(document.documentElement?.dataset){
    if(currentTheme==='auto')delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme=currentTheme;
  }
  if(themeIcon){
    themeIcon.dataset.mode=currentTheme;
    if('innerHTML' in themeIcon)themeIcon.innerHTML=THEME_ICON_MARKUP[currentTheme];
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
  const tipInline=$('tip-inline-text');
  if(tipInline&&!isWindowsPlatform())tipInline.textContent=tr('tipNonWindows');
  const gFeat=$('lang-group-featured'),gMore=$('lang-group-more');
  if(gFeat)gFeat.label=tr('langFeatured');
  if(gMore)gMore.label=tr('langMore');
  applyTheme(currentTheme);
  if(refresh){
    updateImportControls();
    void Promise.all([refreshSelection(),refreshRecovery(),refreshBindings(),refreshDiagnostics(false)]);
    if(panelExport&&!panelExport.hidden)void refreshExport();
    if(panelImport&&!panelImport.hidden)void refreshImport();
    if(panelWorkspaces&&!panelWorkspaces.hidden)void refreshWorkspaces();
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
    importSkipOpen:Boolean(importSkipOpen?.checked),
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
      if(importSkipOpen&&typeof p.importSkipOpen==='boolean')importSkipOpen.checked=p.importSkipOpen;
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
    template:exportTemplate?.value||'{index}. {title} — {url}',
    filter:exportFilter?.value||''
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
const tabImport=$('tab-import'),panelImport=$('panel-import');
const tabWorkspaces=$('tab-workspaces'),panelWorkspaces=$('panel-workspaces');
const TAB_ORDER=[['transfer',tabTransfer],['export',tabExport],['import',tabImport],['workspaces',tabWorkspaces]].filter(([,btn])=>Boolean(btn));

function selectTab(which,focusTab=false){
  const isTransfer=which==='transfer',isExport=which==='export',isImport=which==='import',isWorkspaces=which==='workspaces';
  const states={transfer:isTransfer,export:isExport,import:isImport,workspaces:isWorkspaces};
  for(const [key,btn] of TAB_ORDER){
    if(!btn)continue;
    const sel=Boolean(states[key]);
    btn.setAttribute('aria-selected',String(sel));
    btn.tabIndex=sel?0:-1;
    if(sel&&focusTab)btn.focus?.();
  }
  if(panelTransfer)panelTransfer.hidden=!isTransfer;
  if(panelExport)panelExport.hidden=!isExport;
  if(panelImport)panelImport.hidden=!isImport;
  if(panelWorkspaces)panelWorkspaces.hidden=!isWorkspaces;
  if(isExport)void refreshExport();
  if(isImport)void refreshImport();
  if(isWorkspaces)void refreshWorkspaces();
}

const importInput=$('import-input'),importDedup=$('import-dedup'),importSkipOpen=$('import-skip-open');
const importSummary=$('import-summary'),importErrors=$('import-errors');
const importOpenBtn=$('import-open'),importStatus=$('import-status');
const importPasteClipBtn=$('import-paste-clip'),importClearBtn=$('import-clear');
let importBusy=false,lastImport=null,importRevision=0,importDebounceTimer=null;

const DEBOUNCE_MS=150;
function scheduleExportRefresh(){
  clearTimeout(exportDebounceTimer);
  exportDebounceTimer=setTimeout(()=>void refreshExport(),DEBOUNCE_MS);
}
function scheduleImportRefresh(){
  clearTimeout(importDebounceTimer);
  importDebounceTimer=setTimeout(()=>void refreshImport(),DEBOUNCE_MS);
}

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
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'import-preview',windowId,options:{text,dedup:Boolean(importDedup?.checked),skipOpen:Boolean(importSkipOpen?.checked)}});
    if(rev!==importRevision)return;
    lastImport=res;
    const parts=[tr(res.count===1?'urlOne':'urlMany',{n:res.count})];
    if(res.groupCount>0)parts.push(tr(res.groupCount===1?'groupOne':'groupMany',{n:res.groupCount}));
    if(res.removedDuplicates>0)parts.push(`-${res.removedDuplicates} dup`);
    if(res.skippedOpen>0)parts.push(tr('importSkippedOpen',{n:res.skippedOpen}));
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
  tabWorkspaces?.addEventListener('click',()=>selectTab('workspaces'));
  TAB_ORDER.forEach(([,btn],idx)=>{
    btn?.addEventListener('keydown',event=>{
      if(event.key==='ArrowRight'){event.preventDefault();selectTab(TAB_ORDER[(idx+1)%TAB_ORDER.length][0],true);}
      else if(event.key==='ArrowLeft'){event.preventDefault();selectTab(TAB_ORDER[(idx-1+TAB_ORDER.length)%TAB_ORDER.length][0],true);}
      else if(event.key==='Home'){event.preventDefault();selectTab(TAB_ORDER[0][0],true);}
      else if(event.key==='End'){event.preventDefault();selectTab(TAB_ORDER[TAB_ORDER.length-1][0],true);}
    });
  });
  for(const el of [exportScope,exportFormat,exportDedup,exportSort]){
    el?.addEventListener('change',()=>{clearTimeout(exportDebounceTimer);syncTemplateVisibility();saveProPrefs();void refreshExport();});
  }
  exportTemplate?.addEventListener('input',()=>{saveProPrefs();scheduleExportRefresh();});
  exportFilter?.addEventListener('input',()=>scheduleExportRefresh());
  for(const chip of document.querySelectorAll('.chip[data-token]')){
    chip.addEventListener('click',()=>{
      if(!exportTemplate)return;
      const token=chip.dataset.token||'';
      const pos=exportTemplate.selectionStart??exportTemplate.value.length;
      exportTemplate.value=exportTemplate.value.slice(0,pos)+token+exportTemplate.value.slice(exportTemplate.selectionEnd??pos);
      exportTemplate.focus();
      clearTimeout(exportDebounceTimer);saveProPrefs();void refreshExport();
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
  importInput?.addEventListener('input',()=>scheduleImportRefresh());
  importDedup?.addEventListener('change',()=>{clearTimeout(importDebounceTimer);saveProPrefs();void refreshImport();});
  importSkipOpen?.addEventListener('change',()=>{clearTimeout(importDebounceTimer);saveProPrefs();void refreshImport();});
  importClearBtn?.addEventListener('click',()=>{clearTimeout(importDebounceTimer);if(importInput){importInput.value='';void refreshImport();}});
  importPasteClipBtn?.addEventListener('click',async()=>{
    if(importBusy)return;
    clearTimeout(importDebounceTimer);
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
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'import-open',windowId,confirmed:true,options:{text:importInput.value,dedup:Boolean(importDedup?.checked),skipOpen:Boolean(importSkipOpen?.checked)}});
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
const recoveryUndoBar=$('recovery-undo'),recoveryUndoMsg=$('recovery-undo-msg'),recoveryUndoBtn=$('recovery-undo-btn');
let pendingDiscard=null;

function getUndoDurationMs(){
  const custom=Number(globalThis.__TABCOPY_UNDO_MS);
  return Number.isFinite(custom)&&custom>0?custom:6000;
}
function cancelPendingDiscard(announce=false){
  if(!pendingDiscard)return;
  clearInterval(pendingDiscard.intervalId);
  clearTimeout(pendingDiscard.timeoutId);
  if(pendingDiscard.row)pendingDiscard.row.hidden=false;
  pendingDiscard=null;
  if(recoveryUndoBar)recoveryUndoBar.hidden=true;
  if(announce)showStatus(tr('recoveryDiscardCanceled'),'success');
}
function startPendingDiscard(entry,row){
  if(pendingDiscard)cancelPendingDiscard(false);
  const totalMs=getUndoDurationMs();
  let left=Math.max(1,Math.ceil(totalMs/1000));
  if(row)row.hidden=true;
  if(recoveryUndoMsg)recoveryUndoMsg.textContent=tr('recoveryPendingDiscard',{s:left});
  if(recoveryUndoBar)recoveryUndoBar.hidden=false;
  recoveryUndoBtn?.focus?.();
  const intervalId=totalMs>=1000?setInterval(()=>{
    left=Math.max(0,left-1);
    if(recoveryUndoMsg&&left>0)recoveryUndoMsg.textContent=tr('recoveryPendingDiscard',{s:left});
  },1000):null;
  const timeoutId=setTimeout(()=>{
    clearInterval(intervalId);
    const id=entry.id;
    pendingDiscard=null;
    if(recoveryUndoBar)recoveryUndoBar.hidden=true;
    void perform('discard-cut',id,true);
  },totalMs);
  pendingDiscard={id:entry.id,row,intervalId,timeoutId};
}
recoveryUndoBtn?.addEventListener('click',()=>cancelPendingDiscard(true));

const wsNameInput=$('workspace-name'),wsScopeSelect=$('workspace-scope'),wsSaveBtn=$('workspace-save');
const wsCountBadge=$('workspaces-count'),wsList=$('workspaces-list'),wsStatus=$('workspaces-status');
const wsUndoBar=$('workspace-undo'),wsUndoMsg=$('workspace-undo-msg'),wsUndoBtn=$('workspace-undo-btn');
let wsBusy=false,wsRevision=0,pendingWorkspaceDelete=null;

function showWsStatus(message,state='idle'){
  if(!wsStatus)return;
  wsStatus.textContent=message;
  wsStatus.dataset.state=state;
}
function cancelPendingWorkspaceDelete(announce=false){
  if(!pendingWorkspaceDelete)return;
  clearInterval(pendingWorkspaceDelete.intervalId);
  clearTimeout(pendingWorkspaceDelete.timeoutId);
  if(pendingWorkspaceDelete.row)pendingWorkspaceDelete.row.hidden=false;
  pendingWorkspaceDelete=null;
  if(wsUndoBar)wsUndoBar.hidden=true;
  if(announce)showWsStatus(tr('wsDeleteCanceled'),'success');
}
function startPendingWorkspaceDelete(ws,row){
  if(pendingWorkspaceDelete)cancelPendingWorkspaceDelete(false);
  const totalMs=getUndoDurationMs();
  let left=Math.max(1,Math.ceil(totalMs/1000));
  if(row)row.hidden=true;
  if(wsUndoMsg)wsUndoMsg.textContent=tr('wsPendingDelete',{s:left});
  if(wsUndoBar)wsUndoBar.hidden=false;
  wsUndoBtn?.focus?.();
  const intervalId=totalMs>=1000?setInterval(()=>{
    left=Math.max(0,left-1);
    if(wsUndoMsg&&left>0)wsUndoMsg.textContent=tr('wsPendingDelete',{s:left});
  },1000):null;
  const timeoutId=setTimeout(async()=>{
    clearInterval(intervalId);
    const id=ws.id;
    pendingWorkspaceDelete=null;
    if(wsUndoBar)wsUndoBar.hidden=true;
    try{
      const res=await chrome.runtime.sendMessage({target:'worker',operation:'workspace-delete',windowId,confirmedId:id,confirmed:true});
      showWsStatus(localizeWorkerResult(res,tr('wsDeletedOp')),res?.ok?'success':'error');
    }catch{showWsStatus(tr('statusUnconfirmedCheck'),'error');}
    finally{void refreshWorkspaces();}
  },totalMs);
  pendingWorkspaceDelete={id:ws.id,row,intervalId,timeoutId};
}
wsUndoBtn?.addEventListener('click',()=>cancelPendingWorkspaceDelete(true));

function downloadWorkspaceJson(ws){
  try{
    const json=workspaceToJsonExport(ws);
    const slug=String(ws.name||'workspace').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'workspace';
    const filename=`tabcopy-workspace-${slug}.json`;
    const blob=new Blob([json],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=filename;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    showWsStatus(tr('wsExportedJson',{file:filename}),'success');
  }catch{showWsStatus(tr('exportErrFile'),'error');}
}

async function refreshWorkspaces(){
  if(!wsList)return;
  const rev=++wsRevision;
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'workspace-list'});
    if(rev!==wsRevision)return;
    const list=Array.isArray(res?.workspaces)?res.workspaces:[];
    const limit=res?.limit||30;
    if(wsCountBadge)wsCountBadge.textContent=`${list.length}/${limit}`;
    wsList.replaceChildren();
    if(!list.length){wsList.textContent=tr('wsEmpty');return;}
    for(const ws of list){
      const row=document.createElement('div');row.className='ws-row';
      if(pendingWorkspaceDelete?.id===ws.id){row.hidden=true;pendingWorkspaceDelete.row=row;}
      const head=document.createElement('div');head.className='ws-row-head';
      const title=document.createElement('span');title.className='ws-row-title';title.textContent=ws.name;
      head.append(title);
      const meta=document.createElement('div');meta.className='ws-row-meta';
      const parts=[tr(ws.tabCount===1?'tabOne':'tabMany',{n:ws.tabCount||0})];
      if(ws.groupCount>0)parts.push(tr(ws.groupCount===1?'groupOne':'groupMany',{n:ws.groupCount}));
      if(ws.pinnedCount>0)parts.push(tr('wsPinnedCount',{n:ws.pinnedCount}));
      parts.push(new Date(ws.savedAt).toLocaleString());
      meta.textContent=parts.join(' · ');
      const actions=document.createElement('div');actions.className='ws-row-actions';
      const restoreBtn=document.createElement('button');restoreBtn.type='button';restoreBtn.textContent=tr('wsRestoreBtn');
      restoreBtn.addEventListener('click',async()=>{
        if(wsBusy||windowId===null)return;
        wsBusy=true;showWsStatus(tr('wsRestoring'),'busy');
        try{
          const r=await chrome.runtime.sendMessage({target:'worker',operation:'workspace-restore',windowId,confirmedId:ws.id,confirmed:false});
          showWsStatus(localizeWorkerResult(r,tr('statusUnconfirmed')),r?.ok?'success':'error');
        }catch{showWsStatus(tr('statusUnconfirmedCheck'),'error');}
        finally{wsBusy=false;}
      });
      const jsonBtn=document.createElement('button');jsonBtn.type='button';jsonBtn.textContent=tr('wsExportJsonBtn');
      jsonBtn.addEventListener('click',()=>downloadWorkspaceJson(ws));
      const delBtn=document.createElement('button');delBtn.type='button';delBtn.textContent=tr('wsDeleteBtn');
      delBtn.addEventListener('click',()=>{if(!wsBusy)startPendingWorkspaceDelete(ws,row);});
      actions.append(restoreBtn,jsonBtn,delBtn);
      row.append(head,meta,actions);
      wsList.append(row);
    }
  }catch{if(rev===wsRevision)wsList.textContent=tr('recoveryUnavailable');}
}
wsSaveBtn?.addEventListener('click',async()=>{
  if(wsBusy||windowId===null)return;
  wsBusy=true;wsSaveBtn.disabled=true;showWsStatus(tr('wsSaving'),'busy');
  try{
    const res=await chrome.runtime.sendMessage({target:'worker',operation:'workspace-save',windowId,options:{name:wsNameInput?.value||'',scope:wsScopeSelect?.value||'window'}});
    if(res?.ok&&wsNameInput)wsNameInput.value='';
    showWsStatus(localizeWorkerResult(res,tr('statusUnconfirmed')),res?.ok?'success':'error');
  }catch{showWsStatus(tr('statusUnconfirmedCheck'),'error');}
  finally{wsBusy=false;wsSaveBtn.disabled=false;void refreshWorkspaces();}
});
if(typeof window.addEventListener==='function'){
  window.addEventListener('pagehide',()=>{cancelPendingDiscard(false);cancelPendingWorkspaceDelete(false);});
  window.addEventListener('beforeunload',()=>{cancelPendingDiscard(false);cancelPendingWorkspaceDelete(false);});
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
      if(pendingDiscard?.id===entry.id){row.hidden=true;pendingDiscard.row=row;}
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
        entry.records.forEach((record,index)=>{
          const item=document.createElement('li');
          const urlBtn=document.createElement('button');
          urlBtn.type='button';
          urlBtn.className='recovery-url-btn';
          urlBtn.textContent=`↗ ${record.url}`;
          urlBtn.title=`${tr('recoveryReopenOneTitle')}: ${record.url}`;
          urlBtn.addEventListener('click',()=>{
            if(busy||windowId===null)return;
            void perform('restore-cut-one',null,false,{id:entry.id,index});
          });
          item.append(urlBtn);
          items.append(item);
        });
        addresses.append(items);
      });
      row.append(addresses);
      const actions=document.createElement('div');actions.className='recovery-actions';
      for(const [title,operation] of [[tr('recoveryRestore'),'restore-cut'],[tr('recoveryDiscard'),'discard-cut']]){
        const button=document.createElement('button');button.type='button';button.textContent=title;
        button.addEventListener('click',()=>{
          if(busy||windowId===null)return;
          if(operation==='discard-cut'){startPendingDiscard(entry,row);return;}
          void perform(operation,entry.id,false);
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
  if(area==='local'&&changes.workspacesV1&&panelWorkspaces&&!panelWorkspaces.hidden)void refreshWorkspaces();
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
