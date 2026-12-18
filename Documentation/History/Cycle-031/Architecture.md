# Arquitetura — 0.9.5
## Camadas
- AutoHotkey/TabCopy.ahk e TabStrip.ahk: prova de HTCAPTION da 0.8.3 para faixa vazia e UI Automation para abas, com política de wrappers passivos do ciclo 030. Mesmo gate/epoch, retângulo e raiz nativa. C/X/V consomem clique completo comprovado em até 3000 ms, sem posição posterior do cursor. Mudança de foco/geometria, expiração, novo clique, drag e outros invalidadores conservados. InputHook e UIA pontuais; sem polling. Contingência manual opcional. Entrega Win32 em um lote de seis eventos, sem retry. Inicialização protege duplicata de instância por título quando detectável e valida letras armazenadas; não altera o hot path.
- Extension/background.js: handler direto da 0.8.3 com código diagnóstico adicional, IDs restaurados, commandWindow resolve a janela do evento ou a focada antes de aguardar escrita de diagnóstico. keyboard-bridge.js é exclusivamente diagnóstico de associações efetivas do Chrome, não parte do despacho. Popup moderno, popup-keyboard.js, recuperação e single-flight mantidos. Captura seleção/clipboard inicia antes de aguardar atualização cosmética de badge. operation-status.js define códigos seguros; nenhum dado de página é gravado em lastCommand.
- protocol.js valida endereços e codifica protocolos 1 e 3 de cópia. organization.js captura e valida ordem, fixação e grupos. tabs.js cria sequencialmente sem pausas artificiais e preserva resultados parciais.
- clipboard.js e offscreen.js fazem leitura/escrita local e fecham o documento auxiliar. A sequência Win32 no AHK é um filtro de frescor, sem ACK autenticado.
- instant-cut.js implementa recorte imediato e recuperação local. O popup oferece restauração e descarte explícito. move.js, local-guard.js, native-broker.js e NativeHost mantêm compatibilidade com transações antigas.

## Endereços
Aceitos pelo validador HTTP/HTTPS sem credenciais, file://, about:blank, chrome-extension:// com ID de 32 letras a–p e chrome:// para hosts explicitamente listados em protocol.js. A lista inclui settings, extensions, history, bookmarks, downloads e newtab. Outros esquemas e páginas internas não listadas são recusados. Não executa javascript: ou data:. Cada endereço tem limite de 65536 caracteres, pacote de 4 milhões de caracteres e seleção de 1–500 abas.

Chrome pode recusar navegação interna ou de outra extensão, páginas inexistentes, URLs por política e recursos privados. Para abrir file://, Chrome 118+ requer acesso a URLs de arquivo habilitado nos detalhes da extensão em cada perfil. O código verifica essa autorização antes de colar, restaurar ou recortar arquivos. A disponibilidade da página não é comprovada.

## Recorte imediato
1. Solicita seleção imediatamente, em paralelo com metadados da janela; valida janela normal não anônima, sem pendingUrl, com IDs e URLs válidos. Não esperar por indicador visual. Navegação pendente é recusa segura (já existia na 0.8.3), não um defeito do clique. Captura organização e verifica acesso file.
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

## Comunicação interna — canal 0.8.3 recuperado e preservado

O ciclo 029 recebe reprovação explícita da 0.9.3: copiar jamais funciona, recorte intermitente, colar abre Bitwarden. O conflito é verificável pelos próprios arquivos e pela documentação oficial do Bitwarden: L = preenchimento automático, Y = ativação da extensão, N = bloqueio do cofre. Chrome Commands pode deixar uma associação nova sem registro se outra extensão já a utiliza. Chrome não expõe por essa API as associações de terceiros. Mais detalhes em Reliability.md.

Tabela técnica de recuperação (não atalhos de uso diário).

| Registro recuperado | Padrão da 0.8.3 | Ação |
|---|---|---|
| copy-tabs | Ctrl+Shift+K | Cópia |
| paste-tabs | Ctrl+Shift+U | Colagem |
| cut-tabs | Ctrl+Shift+X | Recorte imediato com recuperação |

Na 0.9.4 TabStrip.ahk foi recuperado byte a byte da 0.8.3. Na 0.9.5, o relato de falhas por aba motivou correções locais ao detector (ver abaixo); as funções BrowserHwnd/Context, ClearIntent, MouseDown, guard de 3s, BuildChord, SendChord/WaitRelease/Dispatch e hotkeys continuam textualmente equivalentes à base aceita, comprovadas por hash em stable-baseline-regression.test.js. O handler Chrome onCommand conserva o roteamento (só adiciona código de diagnóstico na conclusão). Um comando, um evento; nenhum novo par, nome de registro, prazo auxiliar ou supressão de teclas físicas. O worker usa instantCuts no X. V2/v3 ignorados.
 
## Prova de contexto — ciclo 030
- Uma aba pode expor elementos filhos Image/Text/Pane e wrappers neutros Group/Custom (Microsoft UI Automation TabItem Control Type). O filtro inicial anterior recusava Pane/Group/Custom antes de buscar TabItem. Agora a caminhada RawViewWalker limitada a 16 passos aceita papéis passivos até uma aba comprovada. Os wrappers novos exigem TabItem (não basta TabList, evitando autorizar cabeçalho de grupo); a prova TabList direta antiga permanece. A aceitação ainda requer PID, retângulo contendo o ponto físico, tamanho/posição superior, raiz ElementFromHandle ou HWND nativo idêntico, prazo e janela/epoch válidos. Document/Edit/Button/Hyperlink negam; papéis desconhecidos/interativos antes da prova também negam. Sem prova, não enviar comando; nenhuma aceitação baseada só em posição.
- HTCAPTION continua primeiro para área vazia. Calibração antiga nunca mascara prova automática; ManualFallbackAllowed permite fallback somente na falha inicial do provedor (create/point/root ou indisponível), dentro da região explicitamente configurada. Rejeições semânticas, PID/raiz incorretos, retângulo inválido, orçamento excedido ou erro de ancestralidade não são contornados. Configuração vive em %LOCALAPPDATA%\TabCopy\Keyboard.ini; TabCopy.ini é fallback legado.
- A geometria da soltura é obtida quando AHK processa o evento; atraso do OS ou movimento excepcional antes do handler pode causar recusa conservadora. Não alargar a distância de drag nem forçar captura sem prova. AHK registra delta X/Y em DIP, DPI, modo, papel/caminho UIA numérico e duração sem texto da página. As linhas C/V/X preservam o estado daquele incidente. O campo Último comando no popup possui código não sensível da fase/erro; não é um ACK autenticado do AHK.
- Modelo Node e hashes não validam o provedor real Windows. Gate Q obrigatório para esta mudança. Não inventar causa universal da intermitência.


Configuração: recuperar preferências do INI histórico (Copy/Paste/Cut), padrões K/U/X caso ausentes. BridgeLettersAllowed recusa L/Y/N, formato inválido e duplicatas; configuração inválida desativa o script até reparo explícito. Não substituir silenciosamente valores incompatíveis nem reescrever o INI sem ação na bandeja. Chrome pode conservar atribuições personalizadas; diagnóstico detalhado mostra associação efetiva por perfil e indica ausência, incompatibilidade, repetição, personalização ou registros v2/v3 ativos. AHK mostra suas próprias letras; não inferir correspondência por presença de registros. Em caso de divergência, ajuste somente TabCopy. OtherTabCopyRunning consulta uma vez títulos de janelas AHK ocultas no início; se detectar outra instância TabCopy.ahk, recusa iniciar e pede encerramento manual, sem matar processos. Não é garantia de exclusividade se instâncias foram renomeadas/elevadas.

A recuperação utiliza a base aprovada; **permanece a limitação de associações técnicas acionáveis fisicamente**, já que Chrome Commands não distingue um comando recebido por injeção. Não anunciar atalhos técnicos como ações alternativas, nem adicionar bloqueio novo sem aprovação/homologação. A ação X técnica direta pode recortar imediatamente; a proteção de recuperação antes da remoção é idêntica. AHK encerrado não desativa esses registros do Chrome. Para uma futura eliminação completa dos registros, é necessária investigação separada de um canal local autenticado sem dependência de teclas; só após estabilidade e com teste Windows real. Não transformar este hotfix em migração de host.

O 6/6 de SendInput indica exclusivamente eventos inseridos, nunca confirmação do Chrome. A janela do último clique é 3 s desde soltura, não entre C/X e V. A rota original de clipboard frescor/epoch não foi alterada. O popup preserva layout, seleção de abas, botões, atalhos de uso diário, recuperação, fluxos antigos e tema. Alterações visuais limitadas à versão, marca/ícone original e texto de diagnóstico; layout e ações aprovados preservados.

Documentação primária consultada: https://bitwarden.com/help/keyboard-shortcuts/ ; https://developer.chrome.com/docs/extensions/reference/api/commands ; https://support.google.com/chrome/answer/157179?hl=en. Implementação AHK usa APIs v2 DetectHiddenWindows, A_DetectHiddenWindows e A_ScriptHwnd, não execução de outros scripts.
