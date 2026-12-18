import {issue,operationCode} from './operation-status.js';
import {commandWindow} from './command-window.js';
import {captureOrganization} from './organization.js';
import {encode,decode,validURL,LIMIT,checkNavigationAccess} from './protocol.js';
import {instantCuts} from './instant-cut.js';
import {appendTabs} from './tabs.js';
import {createClipboard} from './clipboard.js';
import {diagnosticWriter} from './diagnostic-writer.js';
import {moves,packetType,sourceFailureCode} from './move.js';
import {singleFlight} from './single-flight.js';
import {nativeBroker} from './native-broker.js';
import {localGuard} from './local-guard.js';
import {captureExportSnapshot} from './export-snapshot.js';
import {formatExport} from './export-formats.js';
const local=localGuard();
const clipboard=createClipboard();
const writeDiagnostic=diagnosticWriter(values=>chrome.storage.session.set(values));
const workerStarted=performance.now();
const cuts=instantCuts(chrome,clipboard);
function invalidate(id){local.invalidate(id);broker.invalidate(id);}
function reportCopy(code){writeDiagnostic('lastCopyOutcome',{code,at:Date.now()});}
function report(code){writeDiagnostic('lastMoveOutcome',{code,at:Date.now()});}
const broker=nativeBroker(chrome.runtime,(snapshot,proof)=>run('auto-finish',snapshot.windowId,snapshot.id,proof));
// A source change after cut disables automatic closure, even if the URL later
// returns to the original value. Manual fallback still revalidates all tabs.
chrome.tabs.onUpdated?.addListener((id,change)=>{
  if('url' in change||'pendingUrl' in change||'pinned' in change||'groupId' in change||change.status==='loading')invalidate(id);
});
chrome.tabs.onMoved?.addListener(id=>invalidate(id));
function invalidateGroup(g){local.invalidateGroup(g.id);broker.invalidateGroup(g.id);}
chrome.tabGroups?.onUpdated?.addListener(invalidateGroup);
chrome.tabGroups?.onMoved?.addListener(invalidateGroup);
chrome.tabGroups?.onRemoved?.addListener(invalidateGroup);
chrome.tabs.onDetached?.addListener(id=>invalidate(id));
chrome.tabs.onRemoved?.addListener(id=>invalidate(id));
chrome.tabs.onReplaced?.addListener((_added,removed)=>invalidate(removed));
async function execute(operation,windowId,confirmedId,proof) {
  if (!Number.isInteger(windowId) || windowId < 0) throw issue('window_unavailable');
  if (operation === 'export-copy') {
    const opts = confirmedId && typeof confirmedId === 'object' ? confirmedId : {};
    const snapshot = await captureExportSnapshot(chrome, windowId, opts.scope || 'selected');
    const formatted = formatExport(snapshot, {format: opts.format || 'url', dedup: Boolean(opts.dedup), sort: opts.sort || 'none'});
    if (!formatted.count) throw Error('Nenhuma aba exportável neste escopo.');
    await clipboard('write', formatted.text);
    return `${formatted.count} aba(s) exportadas para o clipboard.`;
  }
  const move = moves(chrome,clipboard,{broker,local,report});
  if (operation === 'cut-tabs') return cuts.cut(windowId);
  if (operation === 'restore-cut') return cuts.restore(windowId,confirmedId);
  if (operation === 'discard-cut') return cuts.discard(confirmedId);
  if (operation === 'auto-finish') {try{const result=await move.finish(windowId,confirmedId,proof);report('closed_native');return result;}catch(e){report(sourceFailureCode(e));throw e;}}
  if (operation === 'finish-tabs') {const result=await move.finish(windowId,confirmedId);broker.stop();report('closed_manual');return result;}
  if (operation === 'cancel-tabs') return move.cancel(windowId);
  if (operation === 'copy-tabs') {
    let tabs,text;
    try{tabs=await chrome.tabs.query({windowId,highlighted:true});}catch{reportCopy('selection_invalid');throw issue('selection_query');}
    if(!tabs.length||tabs.length>LIMIT){reportCopy('selection_invalid');throw issue('selection_count');}
    if(tabs.some(t=>!validURL(t.pendingUrl||t.url))){reportCopy('selection_invalid');throw issue('selection_url');}
    try {const ordered=[...tabs].sort((a,b)=>a.index-b.index);text=encode(ordered,await captureOrganization(chrome,ordered));} catch(e) {reportCopy('selection_invalid');throw issue('selection_organization');}
    try {await clipboard('write',text);} catch(e) {reportCopy('clipboard_write_failed');throw issue('clipboard_write');}
    reportCopy('copied');
    return `${tabs.length} aba(s) copiadas`;
  }
  if (operation === 'paste-tabs') {
    let text,type;
    try{text=await clipboard('read');}catch(e){reportCopy('clipboard_read_failed');throw issue('clipboard_read');}
    try{type=packetType(text);}catch(e){reportCopy('clipboard_invalid');throw issue('clipboard_invalid');}
    if (type === 'move') {report('pasting');try{return await moves(chrome,clipboard,{report}).paste(windowId,text);}catch(e){report(e?.message?.includes('Pacote de transferência alterado')?'receipt_changed':e?.message?.includes('clipboard mudou')?'clipboard_changed':e?.message?.includes('expirada')?'expired':e?.message?.includes('outra janela')?'same_window':'paste_failed');throw e;}}
    if (type === 'receipt') {reportCopy('move_receipt');throw issue('move_receipt');}
    let records;
    try {records=decode(text);} catch(e) {reportCopy('clipboard_invalid');throw issue('clipboard_invalid');}
    // No clipboard renderer is needed while pages are being opened.
    let result;
    try {await checkNavigationAccess(chrome,records);result=await appendTabs(chrome.tabs,windowId,records,{tabGroups:chrome.tabGroups});} catch(e) {reportCopy('paste_failed');if(operationCode(e)==='file_access')throw e;const failure=issue('paste_failed');if(/^Colagem incompleta: \d+\/\d+\. Abas criadas mantidas; organização pode estar incompleta\.$/.test(e?.message||''))failure.message=e.message;throw failure;}
    reportCopy('pasted');
    return `${result.count} aba(s) abertas`;
  }
  throw Error('Comando desconhecido.');
}
// A cosmetic update must never hold the single-flight operation lock.
// Serialize the cosmetic writes and coalesce pending states to the newest.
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
const run = singleFlight(async (operation,windowId,confirmedId,proof)=>{
  const start = performance.now();
  // Cosmetic API calls must not delay source selection or clipboard reads.
  // The independent pump preserves order without holding the operation lock.
  badge('…','Operação em andamento','#555555');
  let result;
  try {
    const message = await execute(operation,windowId,confirmedId,proof);
    badge('OK',message,'#176b39');
    result = {ok:true,message};
  } catch(e) {
    const message = e instanceof SyntaxError ? 'Pacote JSON inválido.' : (e.message || 'Operação falhou.');
    badge('!',message,'#a52a2a');
    result = {ok:false,message,code:operationCode(e)};
  }
  // No URLs, titles, clipboard contents, or profile identifiers in metrics.
  console.info('TabCopy operation', {operation,ok:result.ok,durationMs:Math.round(performance.now()-start)});
  return result;
});
chrome.commands.onCommand.addListener((command,tab)=>{
  if (!['copy-tabs','paste-tabs','cut-tabs'].includes(command)) return;
  const sequence = ++commandSequence;
  void (async()=>{
    // Capture the event window before asynchronous diagnostic storage.
    // The fallback lookup must not wait behind a diagnostic write: focus
    // could move to another window while that storage call is pending.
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
        const formatted = formatExport(snapshot, {format: opts.format || 'url', dedup: Boolean(opts.dedup), sort: opts.sort || 'none'});
        reply({ok:true, ...formatted, skipped: snapshot.skipped, totalGroups: snapshot.totalGroups, totalWindows: snapshot.totalWindows, fallbackReason: snapshot.fallbackReason});
      })
      .catch(e => reply({ok:false, message: e?.message || 'Não foi possível preparar a exportação.'}));
    return true;
  }
  if (!['copy-tabs','paste-tabs','cut-tabs','finish-tabs','cancel-tabs','restore-cut','discard-cut','export-copy'].includes(msg.operation)) return;
  if (['finish-tabs','discard-cut'].includes(msg.operation) && msg.confirmed !== true) {
    reply({ok:false,message:'Confirmação explícita obrigatória.'});
    return true;
  }
  const payload = msg.operation === 'export-copy' ? msg.options : msg.confirmedId;
  run(msg.operation,msg.windowId,payload).then(reply,()=>reply({ok:false,message:'Operação falhou.'}));
  return true;
});
