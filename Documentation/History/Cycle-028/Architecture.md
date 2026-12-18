# Arquitetura — 0.9.2
## Camadas
- AutoHotkey/TabCopy.ahk e TabStrip.ahk reconhecem clique válido em aba ou faixa comprovada. C/X/V consomem um clique em até 3000 ms. Movimento não rearma. Clique fora, mudança de janela/geometria, expiração e outros invalidadores cancelam. InputHook e UIA pontuais, sem polling ocioso. O AHK emite dois comandos internos consecutivos em um único lote Win32 de 12 eventos, após o mesmo gate de intenção da 0.9.1. A rotina UIA aceita filhos não interativos somente com ancestral de aba, geometria, PID e HWND comprovados. Ctrl+Alt+T é contingência opcional. Diagnóstico na bandeja.
- Extension/background.js valida mensagens do popup, janela explícita e single-flight. keyboard-bridge.js correlaciona os eventos de teclado. command-window.js resolve janela focada quando o comando não fornece ID. popup.js e popup-keyboard.js encaminham ações explícitas para o mesmo worker, sem autorização oriunda de texto selecionado.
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

## Comunicação interna 0.9.2

Chrome Commands admite até quatro teclas sugeridas. Os IDs antigos foram retirados, sem aproveitar preferências de configuração de letras do AHK. Novos IDs evitam herdar as associações históricas. A extensão não registra nem aceita os comandos antigos na entrada de teclado. Os nomes de operações copy-tabs, paste-tabs e cut-tabs continuam no protocolo interno de mensagens do popup.

Tabela técnica para manutenção, não atalhos de uso diário.

| Registro | Tecla reservada | Função |
|---|---|---|
| bridge-prepare-v2 | Ctrl+Shift+5 | Primeiro sinal |
| bridge-copy-v2 | Ctrl+Shift+6 | Operação de cópia |
| bridge-paste-v2 | Ctrl+Shift+7 | Operação de colagem |
| bridge-cut-v2 | Ctrl+Shift+8 | Operação de recorte |

O AHK insere primeiro sinal e operação em uma chamada SendInput, sem espera planejada. O worker registra preparação volátil por perfil. Uma operação precisa receber preparação anterior em até 1000 ms, mesma janela e mesma aba quando ambos os eventos fornecem ID. Captura as duas janelas antes de diagnóstico assíncrono. Consome a preparação antes de aguardar confirmação dos destinos. Comando isolado, desconhecido, vencido, repetido após consumo ou recebido em outro worker não opera. Popup limpa preparação pendente. Não há polling, novo host ou mudança de protocolo do clipboard. Diagnóstico de inserção 12/12 significa eventos inseridos, sem comprovar entrega ao Chrome.

A correlação evita disparos isolados, mas não distingue criptograficamente entrada injetada de física. Uma sequência de sinais deliberadamente reproduzida pode operar. Perda de um sinal, conflito de registro e mudança de foco/aba podem recusar ações. A integração de entrega/ordem no Chrome real e a migração de atalhos por perfil precisam de homologação. Não contornar o gate com coordenadas ou registrar diretamente Ctrl+C/X/V no manifesto, pois são atalhos nativos do Chrome. Referência: https://developer.chrome.com/docs/extensions/reference/api/commands.

O popup possui layout compacto claro/escuro, estado ocupado/sucesso/falha, seleção e recuperação. Ctrl+C/X/V também operam no contexto explícito do popup, com exclusões de edição/seleção, repetição, controles de recuperação e diagnóstico. O acesso a arquivos é verificado no núcleo e indicado no popup se houver arquivo selecionado sem autorização. O botão de detalhes é voluntário. Nenhuma URL é incluída nos logs de diagnóstico.
