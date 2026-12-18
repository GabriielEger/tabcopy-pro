// A popup is an explicit user context. Preserve text editing and selection.
export function popupOperation(event,{hasSelection=false,busy=false,ready=true}={}){
  if(!ready||busy||hasSelection||event.defaultPrevented||event.repeat||
     !event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return null;
  if(event.target?.isContentEditable||event.target?.closest?.('input,textarea,select,[contenteditable="true"],#recovery,#transfer,.diagnostic'))return null;
  return new Map([['c','copy'],['x','cut'],['v','paste']]).get(event.key?.toLowerCase())||null;
}
