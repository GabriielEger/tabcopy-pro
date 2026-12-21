import {issue,operationCode} from './operation-status.js';
import {commandWindow} from './command-window.js';
import {captureOrganization} from './organization.js';
import {encode,decode,validURL,LIMIT,checkNavigationAccess} from './protocol.js';
import {instantCuts} from './instant-cut.js';
import {appendTabs} from './tabs.js';
import {createClipboard} from './clipboard.js';
import {diagnosticWriter} from './diagnostic-writer.js';
import {singleFlight} from './single-flight.js';
import {captureExportSnapshot} from './export-snapshot.js';
import {formatExport} from './export-formats.js';
import {parseImportText} from './import-parser.js';
import {createWorkspacesStore,MAX_WORKSPACES} from './workspaces.js';
import {t,tError,formatOperationResult,resolveLang} from './i18n.js';

const clipboard=createClipboard();
const writeDiagnostic=diagnosticWriter(values=>chrome.storage.session.set(values));
const workerStarted=performance.now();
const cuts=instantCuts(chrome,clipboard);
const workspaces=createWorkspacesStore(chrome);

let activeLang=resolveLang('auto');
void chrome.storage?.local?.get?.('proPrefsV1')?.then?.(res=>{
  if(typeof res?.proPrefsV1?.lang==='string')activeLang=resolveLang(res.proPrefsV1.lang);
}).catch?.(()=>{});
chrome.storage?.onChanged?.addListener?.((changes,area)=>{
  if(area==='local'&&changes.proPrefsV1){
    const next=changes.proPrefsV1.newValue?.lang;
    activeLang=resolveLang(typeof next==='string'?next:'auto');
  }
});

function reportCopy(code){writeDiagnostic('lastCopyOutcome',{code,at:Date.now()});}

async function filterOpenUrls(windowId, parsed, skipOpen) {
  if (!skipOpen || !parsed.records.length || !Number.isInteger(windowId) || windowId < 0) {
    return { records: parsed.records, skippedOpen: 0, groupCount: parsed.groupCount || 0 };
  }
  const openTabs = await chrome.tabs.query({ windowId });
  const openUrls = new Set(openTabs.map(tab => String(tab.pendingUrl || tab.url || '').trim()).filter(Boolean));
  const records = parsed.records.filter(r => !openUrls.has(String(r.url || '').trim()));
  const skippedOpen = parsed.records.length - records.length;
  const groupCount = new Set(records.map(r => r.group?.key).filter(k => k !== undefined && k !== null)).size;
  return { records, skippedOpen, groupCount };
}

async function execute(operation,windowId,payload) {
  if (!Number.isInteger(windowId) || windowId < 0) throw issue('window_unavailable');
  if (operation === 'export-copy') {
    const opts = payload && typeof payload === 'object' ? payload : {};
    const snapshot = await captureExportSnapshot(chrome, windowId, opts.scope || 'selected');
    const formatted = formatExport(snapshot, {format: opts.format || 'url', dedup: Boolean(opts.dedup), sort: opts.sort || 'none', filter: opts.filter || '', template: opts.template});
    if (!formatted.count) throw Error('Nenhuma aba exportável neste escopo.');
    await clipboard('write', formatted.text);
    return {message:`${formatted.count} aba(s) exportadas para o clipboard.`,meta:{op:operation,count:formatted.count,groupCount:0}};
  }
  if (operation === 'import-open') {
    const opts = payload && typeof payload === 'object' ? payload : {};
    const parsed = parseImportText(opts.text || '', {dedup: Boolean(opts.dedup)});
    if (!parsed.count) throw Error(parsed.errors[0]?.reason || 'Nenhuma URL válida para abrir.');
    const filtered = await filterOpenUrls(windowId, parsed, Boolean(opts.skipOpen));
    if (!filtered.records.length) throw Error('Todas as URLs já estão abertas nesta janela.');
    await checkNavigationAccess(chrome, filtered.records);
    const result = await appendTabs(chrome.tabs, windowId, filtered.records, {tabGroups: chrome.tabGroups});
    const message = `${result.count} aba(s) abertas` + (filtered.groupCount ? ` em ${filtered.groupCount} grupo(s).` : '.');
    return {message,meta:{op:operation,count:result.count,groupCount:filtered.groupCount||0}};
  }
  if (operation === 'cut-tabs') {
    const out = await cuts.cut(windowId, {structured:true});
    return {message:out.message,meta:{op:operation,count:out.count,groupCount:0}};
  }
  if (operation === 'restore-cut') {
    const out = await cuts.restore(windowId, payload, {structured:true});
    return {message:out.message,meta:{op:operation,count:out.count,groupCount:0}};
  }
  if (operation === 'restore-cut-one') {
    const opts = payload && typeof payload === 'object' ? payload : {};
    const out = await cuts.restoreOne(windowId, opts.id, opts.index);
    return {message:out.message,meta:{op:operation,count:out.count,groupCount:0}};
  }
  if (operation === 'discard-cut') {
    const message = await cuts.discard(payload);
    return {message,meta:{op:operation,count:0,groupCount:0}};
  }
  if (operation === 'workspace-save') {
    const opts = payload && typeof payload === 'object' ? payload : {};
    const saved = await workspaces.save(windowId, {name: opts.name || '', scope: opts.scope || 'window'});
    return {message:`Workspace salvo (${saved.count} aba(s)).`,meta:{op:operation,count:saved.count,groupCount:saved.groupCount||0},workspace:saved.workspace};
  }
  if (operation === 'workspace-restore') {
    const restored = await workspaces.restore(windowId, payload);
    return {message:`Workspace restaurado (${restored.count} aba(s)).`,meta:{op:operation,count:restored.count,groupCount:restored.groupCount||0}};
  }
  if (operation === 'workspace-delete') {
    await workspaces.remove(payload);
    return {message:'Workspace excluído.',meta:{op:operation,count:0,groupCount:0}};
  }
  if (operation === 'copy-tabs') {
    let tabs,text;
    try{tabs=await chrome.tabs.query({windowId,highlighted:true});}catch{reportCopy('selection_invalid');throw issue('selection_query');}
    if(!tabs.length||tabs.length>LIMIT){reportCopy('selection_invalid');throw issue('selection_count');}
    if(tabs.some(t=>!validURL(t.pendingUrl||t.url))){reportCopy('selection_invalid');throw issue('selection_url');}
    try {const ordered=[...tabs].sort((a,b)=>a.index-b.index);text=encode(ordered,await captureOrganization(chrome,ordered));} catch {reportCopy('selection_invalid');throw issue('selection_organization');}
    try {await clipboard('write',text);} catch {reportCopy('clipboard_write_failed');throw issue('clipboard_write');}
    reportCopy('copied');
    return {message:`${tabs.length} aba(s) copiadas`,meta:{op:operation,count:tabs.length,groupCount:0}};
  }
  if (operation === 'paste-tabs') {
    let text,records,result;
    try{text=await clipboard('read');}catch{reportCopy('clipboard_read_failed');throw issue('clipboard_read');}
    try {records=decode(text);} catch {reportCopy('clipboard_invalid');throw issue('clipboard_invalid');}
    try {
      await checkNavigationAccess(chrome,records);
      result=await appendTabs(chrome.tabs,windowId,records,{tabGroups:chrome.tabGroups});
    } catch(e) {
      reportCopy('paste_failed');
      if(operationCode(e)==='file_access')throw e;
      const failure=issue('paste_failed');
      if(/^Colagem incompleta: \d+\/\d+\. Abas criadas mantidas; organização pode estar incompleta\.$/.test(e?.message||''))failure.message=e.message;
      throw failure;
    }
    reportCopy('pasted');
    return {message:`${result.count} aba(s) abertas`,meta:{op:operation,count:result.count,groupCount:0}};
  }
  throw Error('Comando desconhecido.');
}

// A cosmetic update must never hold the single-flight operation lock.
// Serialize cosmetic writes and coalesce pending states to the newest.
let badgeDesired=null,badgeRunning=false;
function badge(text,title,color){
  badgeDesired={text,title,color};
  if(!badgeRunning)void drainBadge();
}
async function drainBadge(){
  badgeRunning=true;
  try{
    while(badgeDesired){
      const {text,title,color}=badgeDesired;
      badgeDesired=null;
      try{
        await chrome.action.setBadgeBackgroundColor({color});
        if(badgeDesired)continue;
        await chrome.action.setBadgeText({text});
        if(badgeDesired)continue;
        await chrome.action.setTitle({title:`TabCopy: ${title}`});
      }catch{console.warn('TabCopy: indicador indisponível.');}
    }
  }finally{badgeRunning=false;}
}

let commandSequence = 0;
function recordCommand(sequence, operation, phase, ok, code=null, stamp=null) {
  if (sequence !== commandSequence) return;
  writeDiagnostic('lastCommand',{operation,phase,ok,code,at:Date.now(),firstInWorker:sequence===1,
    workerAgeMs:stamp?.workerAgeMs??Math.round(performance.now()-workerStarted),
    durationMs:stamp?Math.round(performance.now()-stamp.receivedAt):0});
}

let activeOperation = null;
const runSingle = singleFlight(async (operation,windowId,payload)=>{
  activeOperation = operation;
  const start = performance.now();
  badge('…',t('opBadgeBusy',null,activeLang),'#555555');
  let result;
  try {
    const executed = await execute(operation,windowId,payload);
    const meta = executed.meta || {op:operation,count:0,groupCount:0};
    const message = formatOperationResult(meta,activeLang) || executed.message;
    badge('OK',message,'#176b39');
    result = {ok:true,message,meta};
  } catch(e) {
    const code = operationCode(e);
    const message = code !== 'unknown' ? tError(code,activeLang) : (e instanceof SyntaxError ? tError('clipboard_invalid',activeLang) : (e.message || tError('unknown',activeLang)));
    badge('!',message,'#a52a2a');
    result = {ok:false,message,code};
  } finally {
    activeOperation = null;
  }
  // No URLs, titles, clipboard contents, or profile identifiers in metrics.
  console.info('TabCopy operation', {operation,ok:result.ok,durationMs:Math.round(performance.now()-start)});
  return result;
});

async function run(operation,windowId,payload) {
  let result = await runSingle(operation,windowId,payload);
  // Speed-of-light handoff: if a DIFFERENT action (e.g. paste-tabs right after copy/cut)
  // lands during the final milliseconds of offscreen/storage cleanup, wait briefly and run once.
  if (result.code === 'busy' && activeOperation && activeOperation !== operation) {
    for (let wait = 0; wait < 16 && activeOperation && activeOperation !== operation; wait++) {
      await new Promise(r => setTimeout(r, 10));
    }
    if (!activeOperation) result = await runSingle(operation,windowId,payload);
  }
  return result;
}

chrome.commands.onCommand.addListener((command,tab)=>{
  if (!['copy-tabs','paste-tabs','cut-tabs'].includes(command)) return;
  const sequence = ++commandSequence;
  void (async()=>{
    const windowResult = commandWindow(tab,chrome.windows);
    const stamp={receivedAt:performance.now(),workerAgeMs:Math.round(performance.now()-workerStarted)};
    recordCommand(sequence,command,'recebido',null,null,stamp);
    try {
      const id = await windowResult;
      const result = await run(command,id);
      recordCommand(sequence,command,'concluído',result.ok,result.code??null,stamp);
    } catch(e) {
      badge('!',e.message,'#a52a2a');
      recordCommand(sequence,command,'janela indisponível',false,'window_unavailable',stamp);
    }
  })();
});

chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if (msg?.target !== 'worker' || sender.id !== chrome.runtime.id || sender.url !== chrome.runtime.getURL('popup.html')) return;
  if (msg.operation === 'export-preview') {
    const opts = msg.options && typeof msg.options === 'object' ? msg.options : {};
    captureExportSnapshot(chrome, msg.windowId, opts.scope || 'selected')
      .then(snapshot => {
        const formatted = formatExport(snapshot, {format: opts.format || 'url', dedup: Boolean(opts.dedup), sort: opts.sort || 'none', filter: opts.filter || '', template: opts.template});
        reply({ok:true, ...formatted, skipped: snapshot.skipped, totalGroups: snapshot.totalGroups, totalWindows: snapshot.totalWindows, fallbackReason: snapshot.fallbackReason});
      })
      .catch(e => reply({ok:false, message: e?.message || 'Não foi possível preparar a exportação.'}));
    return true;
  }
  if (msg.operation === 'import-preview') {
    const opts = msg.options && typeof msg.options === 'object' ? msg.options : {};
    const parsed = parseImportText(opts.text || '', {dedup: Boolean(opts.dedup)});
    filterOpenUrls(msg.windowId, parsed, Boolean(opts.skipOpen))
      .then(filtered => reply({
        ok:true, sourceFormat:parsed.sourceFormat, count:filtered.records.length,
        groupCount:filtered.groupCount, removedDuplicates:parsed.removedDuplicates,
        skippedOpen:filtered.skippedOpen, errorCount:parsed.errorCount,
        errors:parsed.errors.slice(0, 12), hasFileUrls:parsed.hasFileUrls
      }))
      .catch(() => reply({
        ok:true, sourceFormat:parsed.sourceFormat, count:parsed.count,
        groupCount:parsed.groupCount, removedDuplicates:parsed.removedDuplicates,
        skippedOpen:0, errorCount:parsed.errorCount,
        errors:parsed.errors.slice(0, 12), hasFileUrls:parsed.hasFileUrls
      }));
    return true;
  }
  if (msg.operation === 'clipboard-peek') {
    // Privacy guardrail (OBJ-005 / INV-001): strictly on-demand, returns ONLY aggregated counts, never URLs.
    clipboard('read').then(text => {
      try {
        const records = decode(text);
        const groupCount = new Set(records.map(r => r.group?.key).filter(k => k !== undefined && k !== null)).size;
        reply({ok:true, hasPacket:true, count:records.length, groupCount});
      } catch {
        reply({ok:true, hasPacket:false, count:0, groupCount:0});
      }
    }, () => reply({ok:false, message:'Não foi possível ler o clipboard.'}));
    return true;
  }
  if (msg.operation === 'clipboard-read-text') {
    clipboard('read').then(text => reply({ok:true, text}), () => reply({ok:false, message:'Não foi possível ler o clipboard.'}));
    return true;
  }
  if (msg.operation === 'workspace-list') {
    workspaces.list().then(list => reply({ok:true, workspaces:list, limit:MAX_WORKSPACES}), () => reply({ok:false, workspaces:[], limit:MAX_WORKSPACES}));
    return true;
  }
  if (!['copy-tabs','paste-tabs','cut-tabs','restore-cut','restore-cut-one','discard-cut','export-copy','import-open','workspace-save','workspace-restore','workspace-delete'].includes(msg.operation)) return;
  if (['discard-cut','import-open','workspace-delete'].includes(msg.operation) && msg.confirmed !== true) {
    reply({ok:false,message:'Confirmação explícita obrigatória.'});
    return true;
  }
  const payload = ['export-copy','import-open','restore-cut-one','workspace-save'].includes(msg.operation) ? msg.options : msg.confirmedId;
  run(msg.operation,msg.windowId,payload).then(reply,()=>reply({ok:false,message:'Operação falhou.'}));
  return true;
});
