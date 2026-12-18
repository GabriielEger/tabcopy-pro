# Arquitetura — 0.9.3
## Camadas
- AutoHotkey/TabCopy.ahk e TabStrip.ahk reconhecem clique válido em aba ou faixa comprovada. C/X/V consomem um clique em até 3000 ms. Movimento não rearma. Clique fora, mudança de janela/geometria, expiração e outros invalidadores cancelam. InputHook e UIA pontuais, sem polling ocioso. O AHK emite um comando por operação em um único lote Win32 de seis eventos, restaurando o builder e sender da 0.8.3, com letras reservadas novas. A rotina UIA aceita filhos não interativos somente com ancestral de aba, geometria, PID e HWND comprovados. Uma via MSAA complementar busca prova de aba/lista na mesma janela quando UIA é inconclusiva; negativas explícitas de controle interativo, PID, HWND ou geometria não são substituídas. Ctrl+Alt+T é contingência opcional. Diagnóstico na bandeja.
- Extension/background.js valida mensagens do popup, janela explícita e single-flight. keyboard-bridge.js mapeia um evento de comando atual a uma operação e captura a janela imediatamente. command-window.js resolve janela focada quando o comando não fornece ID. popup.js e popup-keyboard.js encaminham ações explícitas para o mesmo worker, sem autorização oriunda de texto selecionado.
- protocol.js valida endereços e codifica protocolos 1 e 3 de cópia. organization.js captura e valida ordem, fixação e grupos. tabs.js cria sequencialmente sem pausas artificiais e preserva resultados parciais.
- clipboard.js e offscreen.js fazem leitura/escrita local e fecham o documento auxiliar. A sequência Win32 no AHK é um filtro de frescor, sem ACK autenticado.
- instant-cut.js implementa recorte imediato e recuperação local. O popup oferece restauração e descarte explícito. move.js, local-guard.js, native-broker.js e NativeHost mantêm compatibilidade com transações antigas.

## Endereços
Aceitos pelo validador HTTP/HTTPS sem credenciais, file://, about:blank, chrome-extension:// com ID de 32 letras a–p e chrome:// para hosts explicitamente listados em protocol.js. A lista inclui settings, extensions, history, bookmarks, downloads e newtab. Outros esquemas e páginas internas não listadas são recusados. Não executa javascript: ou data:. Cada endereço tem limite de 65536 caracteres, pacote de 4 milhões de caracteres e seleção de 1–500 abas.

Chrome pode recusar navegação interna ou de outra extensão, páginas inexistentes, URLs por política e recursos privados. Para abrir file://, Chrome 118+ requer acesso a URLs de arquivo habilitado nos detalhes da extensão em cada perfil. O código verifica essa autorização antes de colar, restaurar ou recortar arquivos. A disponibilidade da página não é comprovada.

## Recorte imediato
1. Captura seleção ordenada de janela normal não anônima, sem pendingUrl, com IDs e URLs válidos. Captura organização e verifica acesso file.
2. Salva em storage.local a entrada cutRecoveryV1 com ID, hora, estado e registros de URL/fixação/grupo. Limite de 20 lotes e 4 milhões de caracteres agregados, sujeito à quota do Chrome. Não há descarte automático.
3. Publica pacote de cópia no clipboard e confere leitura. Salva estado closing e revalida IDs, janela, URL, ordem e organização de origem. Só então solicita tabs.remove para os IDs exatos. Se falhar antes, nenhuma remoção é solicitada. Se a remoção falhar, pode ser parcial, estado closing permanece recuperável.
4. Após sucesso marca closed. Falha nessa última gravação conserva closing, que significa estado incerto. Não há retry automático. O clipboard e as verificações não constituem transação atômica.
5. Ctrl+V usa o fluxo de cópia, sem autorização de fechamento. A origem pode ser outro perfil ou janela. A recuperação fica no perfil de origem, mesmo após reiniciar o worker. Restaurar abre os registros na janela escolhida e mantém a cópia. Descartar exige confirmação. Uma restauração parcial pode criar duplicatas se repetida.

O armazenamento local contém URLs e títulos de grupos até descarte. Não guarda sessões ou cookies. O pacote de cópia pode conter títulos de abas. Clipboard pode estar no histórico/sincronização do sistema. Não usar para trabalho não salvo. A verificação de origem não bloqueia mudanças simultâneas entre a última leitura e tabs.remove.

## Organização
Protocolos 1 e 3 mantêm compatibilidade de cópia. O protocolo 3 contém URL, pinned e group com chave local ao pacote, título, cor e collapsed. Chaves não são IDs reutilizados no destino. Grupos novos são independentes, inclusive homônimos. Preserva ordem relativa e fixadas nos limites da API. Estado visual pode mudar ao ativar abas. Não preserva Split View, grupos salvos/sincronizados, histórico, login ou formulários.

## Compatibilidade legada
Protocolos 2/3 move/receipt e pendingMove em storage.session continuam aceitos para transações antigas de HTTP/HTTPS. Guard local e broker nativo existem apenas nesse fluxo, com revalidação de origem/destino e autorização volátil de uso único. O popup mantém conclusão manual de pendência antiga com confirmação. Colar pacote legado não autoriza fechamento automático. A nova ação Ctrl+X não cria pendência nem usa host ou recibo. O host não recebe URLs.

## Referências técnicas
[Chrome Tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs), [Storage](https://developer.chrome.com/docs/extensions/reference/api/storage), [acesso a arquivos e proteções de navegação](https://developer.chrome.com/docs/extensions/whats-new), [permissões](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions/). Restrições de navegação interna ampliadas no Chrome 117. Acesso a file:// exigido a partir do Chrome 118.

## Comunicação interna 0.9.3

A 0.9.2 acrescentou um par preparação/operação em lote único e correlacionou dois callbacks por 1 s, janela e aba. O usuário relatou regressão completa inclusive na área vazia, embora o popup tenha sido aprovado. A correlação foi retirada, não o contrato de clique. Os IDs anteriores e v2 permanecem desativados; o worker ignora esses nomes. O builder e a emissão Win32 de uma combinação são os mesmos da 0.8.3, exceto a seleção de letras. Chrome Commands admite até quatro teclas sugeridas, mas são necessárias somente três.

Tabela técnica de manutenção (não atalhos para uso diário).

| Registro | Tecla reservada | Função |
|---|---|---|
| bridge-copy-v3 | Ctrl+Shift+L | Cópia |
| bridge-paste-v3 | Ctrl+Shift+Y | Colagem |
| bridge-cut-v3 | Ctrl+Shift+F | Recorte |

Em cada perfil o Chrome entrega o comando ao worker (um callback). Se houver tab.windowId válido, usa o ID do evento; na ausência, resolve imediatamente janela normal focada. Diagnóstico assíncrono não precede a captura do destino. Sem preparo volátil, janela de correlação, falha por perda de primeiro sinal ou correspondência de aba. Não há retry automático. AHK espera liberação física de teclas antes de injetar o lote. Com script ativo, as três associações reservadas pressionadas fisicamente são consumidas pelo hook no Chrome (modificadores físicos, não o flag Busy). Se o script está encerrado, a API do Chrome pode receber a combinação diretamente, tal como poderia receber uma sequência deliberada na versão anterior. Não há autenticação do AHK; manter associações reservadas e não usá-las como atalho. Se for exigido impedir operação interna mesmo sem AHK, estudar um canal local autenticado separado, sem comprometer o fluxo homologado. Não criar dependência de host para este hotfix.

Em caso de falha, o popup indica registro ausente/divergente por operação ou associação obsoleta. AHK 6/6 significa apenas eventos inseridos, não ACK do Chrome. O popup registra último comando recebido/concluído, sem conteúdo de clipboard. A atribuição efetiva das três letras e a distinção de teclas físicas/injetadas precisam da homologação Windows.

## Prova complementar MSAA
- HTCAPTION com geometria e clique concluído continua sendo a rota da área vazia. UIA continua sendo a primeira prova semântica para as abas reais.
- DetectSemanticStrip chama MSAA só para UIA sem elemento/raiz/ancestral/prova da raiz ou erro de consulta. Não para clique em documento, campo de texto, botão, link, PID/HWND divergente, retângulo inválido, ponto externo ou orçamento UIA ultrapassado.
- AccessibleObjectFromPoint recebe o ponto físico de liberação; WindowFromAccessibleObject deve retornar exatamente o HWND Chrome. O role deve comprovar PAGETAB ou PAGETABLIST, com bounds que contêm o clique e altura/faixa admissíveis. Exige ancestral PAGETABLIST e WINDOW, recusando documento, texto, botão, link e menu ao subir. A consulta é limitada a 12 passos e orçamento suave de 400 ms; chamadas COM individuais não possuem interrupção garantida. Libera ponteiro/VARIANT. Não grava conteúdo.
- Caso a prova falhe, não autoriza a operação. O gate de 3000 ms, epoch, janela, geometria e guard permanece. A prova semântica não é baseada no cursor posterior. Calibração salva só é aplicada quando contém o clique, sem impedir a rota automática em outro ponto.
- Referências primárias: https://learn.microsoft.com/en-us/windows/win32/api/oleacc/nf-oleacc-accessibleobjectfrompoint ; https://learn.microsoft.com/en-us/windows/win32/api/oleacc/nf-oleacc-windowfromaccessibleobject ; https://learn.microsoft.com/en-us/windows/win32/winauto/object-roles ; https://learn.microsoft.com/en-us/windows/win32/api/oleacc/nf-oleacc-iaccessible-acclocation ; https://developer.chrome.com/docs/extensions/reference/api/commands ; https://support.google.com/chrome/answer/157179?hl=en.

O popup conserva layout compacto claro/escuro, estado ocupado/sucesso/falha, seleção e recuperação. Ctrl+C/X/V também operam no contexto explícito do popup, com exclusões de edição/seleção, repetição, controles de recuperação e diagnóstico. O acesso a arquivos é verificado no núcleo e indicado no popup se houver arquivo selecionado sem autorização. Nenhuma URL é incluída nos logs de diagnóstico.
