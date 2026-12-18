# TC-04R — investigação de confiabilidade contextual (ciclo 022)

## Evidência de campo

Em 17/12/2026 o usuário informou homologação TC-04 de 0.8.0: G01, G02***, G03, G04, G05, G06 aprovados; nenhum explicitamente reprovado ou não testado. Ressalva G02: intermitência de copiar, colar e Ctrl+X entre abas/perfis; mesmo detalhe em todas operações, às vezes funciona muito bem e às vezes não. Suspeita de posição do mouse, não prova de causa. G02 é **aceitação condicional**, transporte contextual reaberto em TC-04R, organização aprovada nos resultados bem-sucedidos. Não há log por tentativa, coordenadas ou versão exata Chrome/Windows. Nenhuma indicação de remoção indevida. Não alegar conclusão nem regressão específica de grupo por inferência.

## Cadeia de diagnóstico, com evidência e hipótese separadas

| Etapa | Prova no código 0.8.0 | Possível impacto | Causa de campo demonstrada? | Tratamento 0.8.1 |
|---|---|---|---|---|
| MouseDown | ClearIntent reseta PressHwnd; Context(true) antes de publicar PressContext/PressHwnd; release usa HotIf PressHwnd != 0 | Clique muito rápido enquanto estado ainda se monta pode perder reconhecimento, depender de ordem de threads | Não | Transição curta Critical com finally; sem UIA/espera dentro; testar rapidez real. |
| MouseUp | zera PressHwnd/PressContext, calcula Context e valida HWND antes de publicar Resolving e iniciar InputHook | Shortcut chega na lacuna, roteado nativamente; fila existente só funciona durante resolução | Não | Transição crítica curta até validar release e iniciar guard; resolução sem critical, checar epoch antes de UIA. |
| Reconhecimento | UIA TabItem/TabList, prova de raiz, caption e geometria; controles excluídos; COM soft timeout | Elemento/timing/layout pode não oferecer prova; blank titlebar só em caption válido | Não | Nenhum alargamento geométrico nem mudança COM sem evidência; diagnóstico e casos específicos. |
| Cursor no atalho | ClickStillCurrent exige HWND ativo e sob cursor, mesma geometria/DPI/modo; KeyboardRowContains usa teto 55 DIP ou y reconhecido, até 70; não depende do retângulo exato clicado após prova | Sair da faixa, passar por região fora dos limites ou mudar janela deixa atalho nativo. É intenção de segurança, mas pode parecer inconsistente | Mecanismo confirmado pelo código; correlação com falhas não comprovada | Medir y do clique/cursor DIP no nativo rejeitado quando existe snapshot, modo e detecção; não reduzir proteção sem validar textos. |
| Guard | InputHook V L0 I1 T30; tecla/evento/click/scroll podem terminar intenção; uma operação por clique; exclusões SC e VK | Alt+Tab, F6/Ctrl+L, clique na página, expiração, outro atalho ou rolagem cancelam | Não | Manter; ring de eventos e motivos. |
| Intercepção e soltura | #HotIf e Dispatch revalidam; 0.8.0 obtém alvo via BrowserHwnd novamente após TabIntent; KeyWait key e cada modificador (2s por etapa) | Janela pode mudar entre prova e captura do alvo; Ctrl mantido ou alteração durante espera cancela | Não (lacuna de código) | Target do ArmedClick original, publicação do Busy e consumo sob Critical curto; se prova sumiu, não adivinhar alvo novo. Sem timer/retry; K03/K06 cobrem ritmo/foco. |
| Clipboard na colagem | A_Clipboard pode aguardar até timeout; 0.8.0 checa foco antes da leitura, não depois | Pass-through ou chord podem ser enviados com contexto mudado durante preparação | Não (risco de segurança detectado) | Revalidação adicional imediatamente após leitura, antes do SendEvent/SendChord. |
| Recepção do Chrome | SendInput retorna número de eventos; no worker 0.8.0 aguarda storage.session antes de obter janela fallback | atraso de diagnóstico ou mudança de foco entre evento e lookup; janela fallback pode não corresponder | Race reproduzida em **mock** com mudança de foco durante gravação; não reproduzida Windows | Resolve janela do evento antes de registro assíncrono, executa sem depender da conclusão da gravação. Teste simula foco 42→99 e storage pendente. |
| Worker/clipboard | singleFlight por worker; offscreen abre/fecha, pode falhar, diagnóstico fixo | concorrência indevida, clipboard anterior, comando sem novo resultado | Não | Sem fila automática, sem retry e sem alterar protocolo; comparar logs e popup. |
| Transferência interperfil | host confirma guard/snapshot, destino e origem; falhas ou worker suspenso não autorizam fechamento | recorte/colagem funcionam mas origem pode ficar por recusa legítima, distinto de falha de atalho | Não | Host/guard/remoção byte-idênticos. Distinguir prepared e closed, não simular sucesso. |

Critical é mecanismo de agendamento AHK, não prova de atomicidade física nem garantia de entrega. Evita interrupções pelas threads ordinárias durante os setups curtos de clique e dispatch; chamadas Win32 ainda podem atrasar e #HotIf tem limite. Foi mantido fora de COM, espera de tecla e clipboard. A eficácia sobre clique físico rápido e latência exige Windows. Não usar Critical mais amplo, retardar abertura ou desativar limites de hotkey. Se piorar responsividade ou surgir popup, suspender e restaurar baseline; investigar agendamento/contexto com evidência. Não confundir race comprovada do código com causa de todas as falhas do usuário.

## Diagnóstico e proteção de privacidade

Diagnóstico da bandeja preserva última operação C/V/X e adiciona os 12 últimos eventos de operação em memória da sessão (hora, etapa/motivo fixo, status da detecção; somente em rejeição nativa com snapshot, Y relativo DIP do clique/cursor e modo). Não salva histórico, captura texto, título, conteúdo do clipboard, ID/perfil ou URLs. Ao abrir bandeja o cursor naturalmente deixa a janela: **não** interpretar posição atual mostrada no topo como posição no momento de falha. O histórico registra o evento anterior. Screenshot do diagnóstico e do popup (somente partes não privadas) basta se falhar. Não copie conteúdo para relatório se houver recorte ativo; qualquer clipboard novo pode invalidar recibo.

| Resultado no diagnóstico | Próxima ação isolada |
|---|---|
| não acionado | Chrome ativo + AHK ativo? Houve evento físico? conferir atribuição somente se necessário; não alterar atalho diário. |
| nativo: sem clique confirmado / guard encerrado / identificação ausente | comparar aba real vs vazio, y dentro vs fora; intervalo clique→tecla, Ctrl/Shift soltaram? Ver detecção e linha temporal. |
| nativo: janela/faixa inválida | comparar y e modo, mesmo monitor/janela; repetir clique na barra sem calibrar. |
| aguardando reconhecimento / clique invalidado | verificar clique rápido, novo clique, alteração de foco, wheel; sem retry automático. |
| cancelado: contexto mudou / teclas pressionadas | cancelamento deliberado; avaliar condição antes de repetir. |
| SendInput N/6, N<6 | falha de injeção; não reenviar automaticamente. |
| SendInput 6/6 sem novo Último comando | emissão local não garante recepção; testar comando interno físico uma vez para isolar, não fluxo final. |
| Último comando recebido/concluído (falha) | worker respondeu/diagnosticar Cópia/Transferência, clipboard ou busy. Distinguir perfil A/B. |
| closed_local/native não aparece, origem intacta | ver códigos move; confirmar ambos lados, nunca forçar remoção; M09/perda guard é recusada por design. |

## Plano progressivo se ainda houver falhas
1. Com K01–K06 obter contagem de tentativas, não apenas "funcionou uma vez". Correlacionar etapa, cursor, ritmo, blank/tab, perfil, DPI/modo. Se handler não recebe, investigar #HotIf e eventos de mouse; se guard se encerra, correlacionar UIA e InputHook; se 6/6 e Chrome não recebe, investigar foco de Chrome/atalhos internos. Se popup também falha, priorizar worker/protocolo/host, não aumentar faixa AHK.
2. Considerar cache de prova de geometria por janela somente após confirmar problema de UIA, invalidação por resize/DPI/layout/fechamento, não cache de autorização de remover. Preferir sinais semânticos de foco de barra e foco de texto ao relaxamento de coordenada, mas providers variam. Não confiar apenas no cursor ou título da janela e não interceptar Ctrl global ou ler campos de texto. Avaliar notificação de foco/semântica sob demanda e eliminação futura da dependência do cursor em conjunto com K06; hipótese de arquitetura, não garantia. 
3. Avaliar tratamento de cliques em janela ainda não ativa, seleção multi, área vazia real, mudança de monitor/DPI, titlebar especial; comparar logs e medição P. Somente ajustar onde teste demonstrar. Se necessário, fallback popup permanece como alternativa real sem alterar atalhos. Calibração não deve virar requisito. 
4. Se comportamento ambíguo com pacote em clipboard, priorizar evitar colar em texto/fechar origem; nenhuma reexecução automática. Revisar negativos de digitação e edição antes de adotar heurística mais permissiva.
5. Quando K01–K06 homologados sem inconsistência no conjunto definido, fechar TC-04R e avançar PRO-01. Teste finito não garante 100% de confiabilidade em todo ambiente; continuidade mantém riscos R-02/R-04. Se erro crítico, parar movimentação (origens indevidas, vazamento de pacote) e trazer evidência redigida.

Implementação da 0.8.1 é um candidato de estabilização e instrumentação, não declaração de cura das falhas observadas. Testes Node estáticos/mocks e validação de pacote em CHANGESET/test-results. 
