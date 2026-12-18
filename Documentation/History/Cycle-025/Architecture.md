# Arquitetura atual — 0.8.3

A arquitetura abaixo corresponde ao núcleo mantido e aos ajustes de confiabilidade do ciclos 023–024. Explicações antigas, experimentos e referências técnicas originais estão em History/Cycle-020/Architecture.md. Estado e prioridade: STATE.md; protocolos de validação: Testing.md.

## 1. Camadas e responsabilidades

```text
Windows: clique deliberado + Ctrl+C/V/X
  AutoHotkey v2: prova de intenção, UIA/hit-test, guarda e SendInput
              | Ctrl+Shift+K/U/X (comandos locais de Chrome)
              v
Chrome perfil A ou B: Extension/background.js (MV3, eventos)
  command-window + single-flight
  protocol / organization / tabs     clipboard <-> offscreen <-> clipboard Windows
  move (prepare / paste / finish / cancel) + local-guard
              | native-broker + Native Messaging somente quando necessário
              v
NativeHost (Go): registro efêmero e TCP 127.0.0.1, origem/destino
              | resultado autenticado; não manipula abas
              v
worker da ORIGEM: revalida, consome autorização, tabs.remove IDs exatos
```

| Componente | Arquivo/símbolos reais | Responsabilidade / contrato |
|---|---|---|
| AHK | AutoHotkey/TabCopy.ahk: BrowserHwnd, Context, MouseDown/Up, TabIntent, Dispatch, SendChord, SelfTest | Hook contextual; guarda de foco/geração; injeção Win32; mensagens de diagnóstico |
| Detector/INI | AutoHotkey/TabStrip.ahk: InitConfig, DetectCaptionStrip, DetectTabStrip, KeyboardRowContains, ManualRegion | Contexto de configuração, UIA pontual, prova de caption e fallback geométrico explícito |
| Inicialização | Iniciar-TabCopy.cmd; ambos AHK juntos | Localiza v2; autoteste no próprio processo, não depende de console. Identidade 0.8.3 |
| MV3 | Extension/manifest.json; background.js: execute, run, recordCommand | Comandos e mensagens validadas do popup; single-flight por worker; badges, diagnóstico e eventos que invalidam guards |
| Janela | Extension/command-window.js: commandWindow | Usa windowId do tab quando disponível; caso contrário só aceita janela normal focada, sem adivinhar destino |
| Clipboard | Extension/clipboard.js; offscreen.html/js | Operações exclusivas, cria contexto CLIPBOARD se necessário, limpa buffer e fecha em finally; falha de fechamento é sinalizada |
| Protocolo | Extension/protocol.js: PREFIX, LIMIT, validURL, encode, decode; move.js: packetType | Formatos JSON e validação integral, sem aceitar páginas privilegiadas |
| Organização | Extension/organization.js: captureOrganization, validateOrganization, organizationMatches | Captura por grupo, valida propriedades, ordem, bijeção e membros |
| Criação | Extension/tabs.js: appendTabs | Ordem visual e fixação; grupos novos exclusivos; aceita callback de criação; não remove aba em falha |
| Movimento | Extension/move.js: moves | Transação, validade, comprovante, validação origem/destino, cancelamento, remoção |
| Guard local | Extension/local-guard.js: localGuard | Autorização de uso único estritamente em memória do worker |
| Broker JS | Extension/native-broker.js: nativeBroker | Registra, valida e consome canal, correlaciona proof, timeouts; sem conteúdo das abas |
| Host | NativeHost/main.go | Enquadra JSON, registra/exclui rendezvous, valida metadados/token, comunica origem e destino TCP local |
| Instalação | Instalar-Host.cmd, NativeHost/Install-Host.ps1, Uninstall-Host.ps1 | Manifesto com allowed_origins, registro por usuário, executável por arquitetura; sem daemon |
| Interface | Extension/popup.html/js | Ações, estado de transferência, confirmação explícita manual, diagnóstico por código fixo |

## 2. Decisões de teclado e detecção (TC-02/03A)
- Chrome/Windows primeiro. AHK identifica `chrome.exe` + `Chrome_WidgetWin_1`, HWND ativo e sob cursor, coordenadas cliente físicas normalizadas em DIP, DPI e Window mode. Não interpreta a barra de título apenas pela posição em modo automático.
- Clique completo no candidato superior dispara reconhecimento fora do #HotIf. MouseDown e primeira transição MouseUp publicam snapshot e guard em Critical curto com finally; COM/UIA e espera fora de Critical. A eficácia em eventos físicos segue gate K. Primeiro caption: WM_NCHITTEST=HTCAPTION, 50 ms solicitados, clique estacionário (<=5 DIP), faixa e margens conservadoras. É reconhecimento de região de título, não prova semântica de todo espaço vazio; alguns layouts não expõem a prova.
- UIA direto (CUIAutomation8/IUIAutomation2): ElementFromPoint, RawViewWalker até 16 níveis, ElementFromHandle/CompareElements ou prova Window/HWND; aceita TabItem OU TabList com retângulo, PID e ancestralidade à raiz Chrome, rejeita Document/Edit/Button/Hyperlink/outra janela. Não exigir TabList ancestral de TabItem (regressão conhecida). Timeouts COM solicitados 250 ms, orçamento suave 750 ms; não garantia de deadline.
- AHK começa Ready/Enabled protegidos por IsSet, autoteste ABI/geométrico interno e indicação de erro por MsgBox, sem stdout/stderr. Evitar colisões case-insensitive entre função e variável AHK (candidate/Candidate gerou Integer/Call). Não elevar automaticamente.
- Intenção 0.8.3: epoch + HWND + geometria/DPI/modo e clique comprovado. InputHook temporário, visível, L0/T3, sem texto armazenado, exclusões VK/SC de C/V/X e Ctrl/Shift laterais. A soltura deve ocorrer na mesma janela/geometria com deslocamento por eixo <=5 DIP (SameClick, todos os modos). Reconhecimento de região automática/caption ou contingência manual válida ainda obrigatório. ClickStillCurrent usa ClickWithinWindow(click,TickNow()) (idade de soltura não negativa <=3000 ms, GetTickCount64) e ClickWindowCurrent, sem posição instantânea do cursor e sem rota distinta na barra. Hover nunca arma nem renova; uma operação por clique. Mesmo após 3 s sobre a barra, novo clique obrigatório.
- C/V/X durante reconhecimento pendente compartilham captura provisória de uma tecla por epoch, somente para IsTabStripCandidate (0–70 DIP) com soltura válida, guard vivo e prazo/janela. Não é autorização de abas: exige prova real RegionContains e janela/prazo na publicação e em Dispatch; não existe bypass de prazo após fila. Publicação e snapshot da fila são transições curtas, sem bloquear MouseUp interrompido. ClearIntent invalida epoch, fila e snapshot em trecho Critical curto que preserva o estado do chamador. Todo novo pressionamento de botão esquerdo cancela a intenção anterior antes da avaliação de sua região; direito/meio/auxiliares, edição, rolagem, alteração de janela/geometria ou expiração invalidam. A tecla aceita antes do prazo pode completar a soltura/emissão depois, desde que não invalidada; não é delay. Sem polling/timer recorrente. HotIfTimeout 100 e ClipboardTimeout 150 não garantem tempo fim a fim.
- Dispatch captura target do ArmedClick comprovado, nunca uma nova janela presumida, consome intenção e publica Busy em Critical curto; aguarda soltura física fora dele, revalida janela/intenção e usa User32 SendInput (seis eventos Ctrl/Shift/letra down, depois up; INPUT 40/28 bytes). Em parcial, tenta liberar teclas injetadas não pressionadas fisicamente, sem reenvio automático. 6/6 não comprova execução Chrome. A liberação de Busy/chave/alvo também se dá em transição crítica curta. UIPI/hook/COM podem interferir.
- Em contexto não reconhecido e atalho não interceptado, permanece nativo. V já capturado exige intenção comprovada antes de qualquer replay ou leitura e revalida foco/cancelamento também após A_Clipboard; tem proteção adicional: jamais reenviar pacote estruturado por perda da intenção ou erro de leitura; texto comum só após classificação e revalidação. C/X capturados em reconhecimento rejeitado são cancelados, não reenviados. 0.8.2 captura número de sequência do clipboard antes de C/X contextual e imediatamente antes da emissão; V contextual recusa sequência inalterada após C/X recente, número desconhecido (0) ou alteração durante a leitura/antes do envio. Não lê ou grava pacote para aguardar, não repete nem restaura clipboard. A sequência alterada não identifica o comando produtor, não autentica, não é ACK; um outro processo/escrita pode satisfazê-la e delayed rendering pode atrasá-la. Não há proteção global do clipboard nem operação atômica.
- K/U/X são letras configuráveis distintas para comandos internos. Não mudar sem necessidade. O fluxo público continua Ctrl+C/V/X. Ctrl+Alt+T calibração é opcional; Ctrl+Alt+C/V/D e F8–F12 antigos estão superados.
- INI de usuário (fallback ao lado do script) guarda configuração por dispositivo/DPI/modo. Manual salvo explicitamente tem prioridade na geometria correspondente; é heurístico e pode capturar controles adjacentes. Limpar restaura automático. Sem suporte comprovado para fullscreen, PWA, barras verticais ou provedor UIA ausente. Não forçar acessibilidade nem extrapolar homologação.
- Diagnóstico por tecla e ring de 12 eventos em memória (Y relativo de clique/cursor, modo e idade desde a soltura quando rejeição nativa com snapshot; intenção clique quando aceita; sem rotas distintas), inclusive pass-through: Detecção (auto-confirmed, caption-confirmed, provider-unavailable, not-tab, manual-saved, outside-manual, provider-error), envio/cancelamento/fila/nativo. Não coleta texto de teclado.

## 3. Extensão e formatos
Manifesto MV3 exige Chrome 116, com permissões tabs, clipboardRead/Write, offscreen, storage, nativeMessaging e tabGroups; sem host_permissions, content scripts ou comunicação externa. Cada perfil possui worker, storage.session e guard próprios. Comando vindo sem tab exige janela normal efetivamente focada; consulta é iniciada antes da escrita de diagnóstico assíncrona, execução não depende de completar essa escrita; aguarda a escrita antes de registrar conclusão quando possível. Seleção `highlighted:true`, ordenada por index, preserva duplicatas; uma seleção inválida é rejeitada em vez de truncar.

Todos os formatos começam por `TABCOPY::` e objeto JSON com app TabCopy, protocol e operation. O prefixo não autentica.
| Formato | Campos (além do envelope) | Regra |
|---|---|---|
| 1 copy | tabs: url, title, index, pinned | Compatibilidade: decoder 1 retorna somente URL; fixação legada era informativa |
| 2 move | id UUID, expires, tabs [{url}] | Abas comuns; snapshot local contém IDs originais/janela/digest/prazo |
| 2 receipt | id, expires, digest SHA-256 do texto de recorte, count | Prova correlacionada; não autentica nem autoriza automático sozinha |
| 3 copy/move | tabs [{url,pinned,group:null ou {key,title,color,collapsed}}]; move inclui id/expires | Organização; key é identidade de grupo do pacote, NÃO ID a reutilizar no destino |
| 3 receipt | mesmo proof de 2, protocol 3 | Exige protocolo correspondente à organização da origem; host não muda |

Limites: 1–500 abas, 4.000.000 caracteres de pacote, URL HTTP/HTTPS até 65.536 caracteres; título de grupo até 4096 caracteres, cores da lista em organization.js, key inteiro não negativo, grupos contíguos, fixadas antes das comuns e nunca fixada com grupo. Protocolos 1/2 permanecem para comuns. Versões antigas rejeitam 3; atualizar todos perfis. Cópia usa URL efetiva pendingUrl || url. Recorte exige URL estável, aba/janela normal não anônima, sem pendingUrl.

## 4. Criação e organização
`appendTabs` consulta existentes, cria sequencialmente active:false, novas fixadas após antigas fixadas e outras ao fim, sem sleep e sem esperar carregamento. Limite 240 s para iniciar novas ações, não interrompe chamada em voo. Depois cria novos grupos apenas dos IDs recém-criados via tabs.group, atualiza título/cor/collapsed por tabGroups.update. Não mesclar por nome ou chave externa. Captura consulta cada grupo de origem uma vez. Parcial de grupo recria apenas selecionadas; nenhum membro não selecionado deve fechar.
`organizationMatches` compara IDs, janela, URL efetiva, ordem relativa estritamente crescente, fixação, bijeção de grupos, propriedades e membros exatos de cada novo grupo; na origem exige ID original do grupo e permite membros não selecionados. Falha conserva abas abertas; não efetua rollback destrutivo nem gera confirmação válida de organização incompleta. O Chrome pode modificar visualmente seleção/colapso por interações; testar estado capturado. Não suporta grupos sincronizados/salvos, Split View, estado de sessão e títulos personalizados.

## 5. Máquina de estados do movimento (TC-03/04)
1. **Prepare**: recorte valida janela, seleção, estabilidade e organização. Gera UUID, expiração (10 min), digest e snapshot local. Encerra antiga pendência/guards conforme fluxo; arma guard de memória e grava `pendingMove` em storage.session. Registra host antes de publicar clipboard (timeout de registro 4 s); usa fallback local/manual se indisponível. Nada fecha.
2. **Paste**: valida pacote e prazo; rejeita a própria janela se mesma instância. Se mesmo perfil/UUID, pacote precisa coincidir com snapshot antes de abrir. Marca tentativa em `moveAttempts` **antes** da criação, máximo 128 recentes por perfil; rejeita repetição durante TTL. Cria todas as abas, confirma IDs/janela e organização (protocolo 3) e clipboard inalterado; escreve receipt. Não confirma carregamento das páginas.
3. **Confirmação automática local**: se pendingMove da instância corresponde ao UUID, guard ativo + validação do destino/receipt; chamada direta finish dentro do single-flight, independente do host. Evita deadlock de callback. Verifica destino novamente antes e após consumir pendência.
4. **Confirmação entre perfis**: worker destino valida destino e envia proof ao broker; origem recebe commit autenticado e exige guard local e do broker. Última validação do destino é no worker destino, não simultânea à remoção. Não confundir números de janelas entre perfis.
5. **Finish**: verifica snapshot, janela, validade, ID/digest/count/protocol e receipt presente; revalida IDs originais e URLs estáveis, organização original e clipboard. Consome pendência antes da remoção, revalida organização (quando presente) e destino local, consome guards antes de tabs.remove somente IDs registrados. Se falhar após consumo, não restaura autorização. Nenhum retry automático.
6. **Manual**: apenas confirmação explícita via popup da origem, pendência/comprovante válidos e revalidação. Não exige guard automático, portanto usuário DEVE assegurar destino e não forçar manual quando a mutação da origem ou destino incompleto causou a recusa. Comprovante não é prova criptográfica do destino atual. Cancelar elimina estado/guards, não fecha abas.
7. **Invalidação**: eventos tabs.onUpdated (url/pendingUrl/pinned/groupId/loading), moved/detached/removed/replaced dos IDs originais, tabGroups.onUpdated/moved/removed dos grupos envolvidos desarmam ambos os guards. Worker suspenso/reiniciado perde guard; não restaurar de storage.session. Resultado incerto (incluindo timeout ou remoção parcial) requer conferir ambas as janelas.

Precisão sobre navegação: `destinationMatches` e `organizationMatches` do destino conferem URL efetiva (pendingUrl || url), não disponibilidade HTTP e não necessariamente ausência de pendingUrl. A origem é mais restritiva. Redirecionamento/alteração pode bloquear; não prometer que todo pendingUrl de destino bloqueia, nem que houve carregamento estável.

## 6. Host, segurança e privacidade
Native Messaging `com.tabcopy.local`: Chrome inicia por operação, manifesto autorizado por IDs. Host fonte abre IPv4 loopback 127.0.0.1 em porta efêmera; registro exclusivo O_EXCL no diretório per-user `%LOCALAPPDATA%\TabCopy\broker-v1`, com UUID/digest/count/expiry/porta/token aleatório 256 bits. Host destino lê registro, comprova token e metadados, origem valida e entrega commit ao worker, que devolve status. Frames JSON uint32 little-endian, máximo 8192 bytes. Broker JS tem timeout 26 s para o commit; timeout pode gerar estado incerto. Host não recebe conteúdo/URL/grupo/clipboard; token não vai ao clipboard. Registro limpo no fluxo normal, desconexão ou expiry; encerramento forçado pode deixar órfão até limpeza posterior. Sem processo residente ocioso, ligação externa ou polling.
A ACL herdada não protege contra código malicioso da mesma conta; não expor portas, tokens ou IDs privados. Hash é integridade, não assinatura/autenticidade; comprovante isolado não autoriza automático. API/clipboard não transacionais; existe corrida residual, inclusive após verificações, e remoção parcial possível. Não automatizar retry ou fallback destrutivo. Criação não comprova página carregada, login, estado do formulário ou sucesso HTTP. Clipboard pode estar sincronizado pelo SO.
Instalador per-user, cópia de binários Windows por arquitetura, Go 1.23.2 de build histórico, binários não assinados. Avaliar toolchain suportada, assinatura e teste físico antes distribuição.

## 7. Estado e dados
| Dado | Local | Retenção/sensibilidade |
|---|---|---|
| Configuração AHK | Keyboard.ini por usuário, fallback INI local | Letras e regiões; não distribuir INIs do usuário |
| Clipboard | Windows | URLs/títulos/metadados ou comprovante; outros processos/sync podem acessar |
| pendingMove, moveAttempts | chrome.storage.session por perfil | Snapshot com IDs/URLs, validade 10 min; não restauração de guard |
| Guard e broker | Memória worker | Uma autorização por recorte, perde em suspensão/restart |
| Registro native | Diretório broker-v1 | Metadados + token, TTL; não arquivar |
| lastCommand, lastCopyOutcome, lastMoveOutcome | storage.session | Operação, fase/código e horário; sem URLs/títulos/token |
| OperationLog | Memória AHK | Últimos C/V/X / detecção; sem conteúdo |

## 8. Referências técnicas
- Consultada no ciclo 023: https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getclipboardsequencenumber — sequência por window station, zero quando acesso ausente, delayed rendering pode adiar atualização.
- Demais referências históricas (não reconsultadas neste ciclo):
- Chrome: https://developer.chrome.com/docs/extensions/reference/api/tabs ; https://developer.chrome.com/docs/extensions/reference/api/tabGroups ; https://developer.chrome.com/docs/extensions/reference/api/commands ; https://developer.chrome.com/docs/extensions/reference/api/offscreen ; https://developer.chrome.com/docs/extensions/reference/api/storage ; https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging ; https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
- Windows: https://learn.microsoft.com/windows/win32/api/winuser/nf-winuser-sendinput ; https://learn.microsoft.com/windows/win32/api/winuser/ns-winuser-input ; https://learn.microsoft.com/windows/win32/inputdev/wm-nchittest ; https://learn.microsoft.com/windows/win32/api/winuser/nf-winuser-sendmessagetimeoutw ; https://learn.microsoft.com/windows/win32/winauto/uiauto-controltype-ids ; https://learn.microsoft.com/windows/win32/winauto/uiauto-obtainingelements
- AHK v2: https://www.autohotkey.com/docs/v2/ ; https://www.autohotkey.com/docs/v2/lib/InputHook.htm ; https://www.autohotkey.com/docs/v2/lib/_HotIf.htm
Antes de alterações futuras dependentes de comportamento de API, consultar documentação oficial atual e registrar versão/fonte.

## 9. Evolução planejada PRO
Os formatos externos e o importador são canais distintos e ainda não implementados. Ver [ReferenceBenchmark.md](ReferenceBenchmark.md) e [PRO-Spec.md](PRO-Spec.md) para contratos candidatos, etapas e critérios. Nenhuma autorização de fechamento pode ser importada de documento externo. [Reliability.md](Reliability.md) registra as causas de código, hipóteses e diagnóstico do ciclo 022.
