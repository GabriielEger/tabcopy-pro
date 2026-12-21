// Stable, non-sensitive diagnostic reasons. Never store URLs, titles,
// clipboard content, raw exception text, tab IDs or profile IDs in diagnostics.
const MESSAGES=Object.freeze({
  busy:'Operação em andamento; aguarde a conclusão.',
  selection_query:'Não foi possível consultar as abas selecionadas.',
  selection_count:'Selecione entre 1 e 500 abas.',
  selection_url:'Seleção contém endereço ausente ou não suportado. Nenhuma aba fechada.',
  selection_organization:'Organização ou seleção não confirmada.',
  source_window:'Recorte disponível em janela normal não anônima.',
  source_pending:'Uma aba selecionada ainda está navegando. Aguarde a navegação estabilizar; nenhuma aba fechada.',
  source_invalid:'Seleção de origem não confirmada. Nenhuma aba fechada.',
  file_access:'Ative “Permitir acesso a URLs de arquivo” nos detalhes do TabCopy em chrome://extensions.',
  recovery_too_large:'Este recorte excede o limite de armazenamento de uma cópia. Nenhuma aba fechada.',
  recovery_invalid:'Histórico de recuperação inválido. Nenhuma aba fechada nem histórico sobrescrito.',
  recovery_rollback_failed:'Não foi possível restaurar o histórico anterior. Nenhuma aba fechada; confira a recuperação e o clipboard.',
  recovery_failed:'Não foi possível salvar ou atualizar a recuperação. Nenhuma aba fechada.',
  clipboard_write:'Não foi possível gravar no clipboard. Nenhuma aba fechada.',
  clipboard_read:'Não foi possível ler o clipboard.',
  clipboard_changed:'Clipboard mudou. Nenhuma aba fechada.',
  clipboard_invalid:'Clipboard não contém pacote TabCopy válido.',
  source_changed:'A origem mudou. Nenhuma aba fechada.',
  close_uncertain:'Fechamento não confirmado, possivelmente parcial. Confira a origem e a recuperação no popup.',
  paste_failed:'Colagem não confirmada. Confira as abas abertas; não repita automaticamente.',
  window_unavailable:'Janela de origem/destino indisponível.',
  workspace_limit:'Limite de 30 Workspaces locais atingido. Exclua um antes de salvar outro.',
  workspace_quota:'Limite de armazenamento local de Workspaces atingido (4 MB).',
  workspace_empty:'Nenhuma aba válida para salvar neste escopo.',
  workspace_not_found:'Workspace não encontrado.',
  export_empty:'Nenhuma aba exportável neste escopo.',
  import_empty:'Nenhuma URL válida para abrir.',
  import_all_open:'Todas as URLs já estão abertas nesta janela.',
  unknown:'Operação não confirmada; confira as abas e o diagnóstico.'
});
class OperationError extends Error {
  constructor(code){super(MESSAGES[code]||MESSAGES.unknown);this.code=code;}
}
export function issue(code){return new OperationError(Object.hasOwn(MESSAGES,code)?code:'unknown');}
export function operationCode(error){return error instanceof OperationError?error.code:'unknown';}
export function operationMessage(code){return Object.hasOwn(MESSAGES,code)?MESSAGES[code]:'';}
