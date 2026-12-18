// Diagnostics only. Runtime dispatch is the original one-event handler
// in background.js. Never guess, assign, or modify shortcuts in another extension.
export const BINDINGS=Object.freeze({
  'copy-tabs':'Ctrl+Shift+K',
  'paste-tabs':'Ctrl+Shift+U',
  'cut-tabs':'Ctrl+Shift+X'
});
const LABELS=Object.freeze({'copy-tabs':'Copiar','paste-tabs':'Colar','cut-tabs':'Recortar'});
export function normalizeShortcut(key){
  if(typeof key!=='string')return '';
  const parts=key.split('+').map(p=>p.trim()).filter(Boolean);
  if(parts.length!==3)return key.trim();
  let ctrl=false,shift=false,letter='';
  for(const p of parts){
    const low=p.toLowerCase();
    if(low==='ctrl'||low==='control')ctrl=true;
    else if(low==='shift')shift=true;
    else if(/^[a-z]$/i.test(p))letter=p.toUpperCase();
    else return key.trim();
  }
  return ctrl&&shift&&letter?`Ctrl+Shift+${letter}`:key.trim();
}
// Bitwarden standard Ctrl+Shift+L (autofill) and Ctrl+Shift+Y (activate)
// plus Ctrl+Shift+N (lock) must never be suggested or accepted as safe TabCopy transport letters.
export function bridgeShortcutAllowed(key){
  const norm=normalizeShortcut(key);
  return /^Ctrl\+Shift\+[A-Z]$/.test(norm) &&
    norm!=='Ctrl+Shift+L' && norm!=='Ctrl+Shift+Y' && norm!=='Ctrl+Shift+N';
}
export function bindingStatus(commands){
  if(!Array.isArray(commands))return {problems:['Registros indisponíveis'],custom:false,entries:[]};
  const problems=[],entries=[];
  for(const [name,expected] of Object.entries(BINDINGS)){
    const found=commands.filter(c=>c?.name===name);
    const raw=found.length===1&&typeof found[0].shortcut==='string'?found[0].shortcut:'';
    const actual=normalizeShortcut(raw);
    const label=LABELS[name];
    entries.push({name,label,expected,actual});
    if(!actual)problems.push(label+': sem associação');
    else if(!bridgeShortcutAllowed(actual))problems.push(label+': associação incompatível');
  }
  const assigned=entries.map(e=>e.actual).filter(Boolean);
  if(new Set(assigned).size!==assigned.length)problems.push('Associações repetidas');
  if(commands.some(c=>c?.shortcut && /^bridge-.*-v[23]$/.test(c.name)))problems.push('Registro obsoleto ativo');
  return {problems,custom:entries.some(e=>e.actual&&e.actual!==e.expected),entries};
}
export function bindingProblems(commands){return bindingStatus(commands).problems;}
export function bindingsReady(commands){return bindingProblems(commands).length===0;}
