# Histórico de desenvolvimento e homologação

Índice de fatos e evidência, não instruções atuais. Os documentos originais do ciclo 020 (inclusive capítulos antigos intitulados "vigente") permanecem byte a byte em History/Cycle-020/. Identificadores e resultados pertencem às respectivas versões; resultado posterior não muda o passado. Consulte STATE.md para decidir o próximo trabalho e Testing.md para critérios atuais.

## Linha do tempo: implementação e teste automatizado
Contagem Node = testes unitários, mocks e verificações estáticas, não execução real Windows. Logs originais em History/Evidence/test-results-VERSÃO.txt; relatórios de mudanças antigos em History/Cycle-020/CHANGESET.md.

| Ciclo | Pacote | Resultado técnico / decisão | Node |
|---|---|---|---:|
| 001 | 0.1.0 | MV3, popup, protocolo de cópia 1, perfis/janelas; Ctrl+Shift+Y/U | 10/10 |
| 002 | 0.2.0 | Mitigações de desempenho: offscreen, single-flight, cadência temporária; AHK/calibração inicial | 23/23 |
| 003 | 0.3.0 | K/U configuráveis, diagnóstico de comando/janela, emissão e calibração de dois pontos | 29/29 |
| 004 | 0.4.0 | Win32 SendInput ABI, calibração de um ponto, autoteste e launcher; retiradas todas as pausas planejadas de criação | 29/29 |
| 005 | 0.4.1 | Hotfix Enabled/Ready/IsSet e handle inválido no stdout/stderr; autoteste no processo GUI | 32/32 |
| 006 | 0.4.2 | Intenção por clique (uma operação, 30 s); protege edição, retira atalhos de diagnóstico adicionados | 37/37 |
| 007 | 0.4.3 | InputHook novo por clique, remove callbacks assíncronos, amplia faixa de cópia; separa gate C/V | 39/39 |
| 008 | 0.4.4 | Faixa comum, cancelamento, restringe hooks de rolagem/mouse; preserva limites AHK | 43/43 |
| 009 | 0.5.0 | Protocolo 2, Ctrl+X/V e confirmação manual explícita; nenhuma remoção automática ainda | 59/59 |
| 010 | 0.6.0 | Host Go local, confirmação automática seletiva, fallback manual; Windows PE x86/x64/ARM64 | 70/70 |
| 011 | 0.6.0-roadmap-r1 | Revisão documental: TC-03A, TC-04A e R1; sem runtime novo | não repetido |
| 012 | 0.6.1 | Guard local independente de host para mesmo perfil; diagnóstico por código fixo | 82/82 |
| 013 | 0.6.2 | Digests e validação do destino local antes/depois de consumir pendência | 85/85 |
| 014 | 0.7.0 | Detecção UIA automática sob demanda, fallback manual persistente; diagnóstico de cópia | 92/92 |
| 015 | 0.7.1 | Renomeia candidate/Candidate (AHK case-insensitive, Integer/Call) | 95/95 |
| 016 | 0.7.2 | HTCAPTION na área vazia, protege V interceptado, CutLetter configurável | 101/101 |
| 017 | 0.7.3 | Enfileiramento de C/V/X durante reconhecimento; valida clique/linha em vez de retângulo estrito | 107/107 |
| 018 | 0.7.4 | TabItem independente de TabList, RawView e prova de raiz, diagnóstico por operação | 113/113 |
| 019 | 0.8.0 | TC-04 implementada, protocolo 3, grupos/fixação e revalidação de organização | 126/126 |
| 020 | 0.8.0-validation-r1 | Smoke organizado revisado, BEN-001–009, nenhuma alteração runtime | 126/126 |
| 021 | 0.8.0-continuity-r1 | Reestruturação documental, preservação auditável, verificador portátil; sem mudança funcional | 126/126 |
| 022 | 0.8.1-pro-foundation | TC-04R: transições de clique, foco após clipboard, lookup anterior ao diagnóstico, ring; duas referências estudadas e especificação PRO | 132/132; Windows pendente |
| 023 | 0.8.2-rapid-intent | TC-04R: rota rápida pós-clique, publicação sem dependência do cursor, fila por epoch e filtro de frescor do clipboard. K07–K10 acrescentados, continuidade integral preservada. | 140/140; Windows pendente |
| 024 | 0.8.3-last-click | Regra única de 3000 ms desde último clique válido para C/X/V; remove extensão na faixa e bypass da fila, reforça invalidadores; K11. | 145/145; Windows pendente |
| 025 | 0.9.0-instant-cut | Recorte imediato com recuperação local e novos esquemas autorizados. | 155/155; Windows pendente |
| 026 | 0.9.1-tab-detection | Revisão de UIA para filhos não interativos; relato de regressão, causa não comprovada. | 156/156; Windows pendente |
| 027 | 0.9.2-command-bridge | Novos registros internos em par, remoção dos antigos, popup redesenhado com recuperação e Ctrl+C/X/V. Recorte e esquemas preservados. | 165/165; Windows pendente |
| 028 | 0.9.3-reliability | Regressão total 0.9.x relatada; restaura envio simples, IDs v3 e proteção física, MSAA complementar; preserva popup e recorte. | 168/168; Windows pendente |
| 029 | 0.9.4-stable-bridge | Colisão Bitwarden L/Y comprovada. Restauração seletiva literal do canal AHK/Chrome 0.8.3, preserva instant-cut e popup, configurações e diagnóstico. | 168/168; Windows pendente |
| 030 | 0.9.5-context-proof | Usuário reprova 0.9.4 por inconsistência entre abas. Prova UIA passiva com raiz/retângulo, automático antes de calibração, seleção antes de badge, códigos de falha e ícone original. | 175/175; Windows pendente |
| 031 | 0.9.6-rolling-recovery | Melhora parcial da 0.9.5; Google e consistência ainda falham, limite 20 bloqueia X. FIFO até 5, rollback pré-remoção, badge independente, segunda consulta UIA pontual sem reenvio, teste worker com Google. | 183/183; Windows pendente |
| 032 | 0.9.7-native-tab-proof | Relato inicial positivo 0.9.6 corrigido por novo teste: apenas espaço vazio. Captura física única, alternativa restrita a raiz nativa/TabList/TabItem, testes de veto e invariantes; transporte e extensão preservados. | 190/190; Windows pendente |
| 033 | 0.9.8-resilient-runtime | Relato 0.9.7: funciona em sequência, após inatividade perde funcionamento completamente e demora a retornar. Isolamento UIA por clique, timeout, guard de IPC, recuperação de renderer, diagnóstico independente, espera total limitada e manutenção explícita de hooks. | 205/205; Windows pendente |
| 034 | 0.9.9-resilient-runtime | Revisão profunda integral: `CreateProcessW` fora de `Critical("On")` (protege `#HotIfTimeout` e hooks low-level em launch frio), desarme de `KILL_ON_JOB_CLOSE` na resposta válida `WM_COPYDATA`, separação de perda de contexto (`proof-context-lost`) de timeout/falha real, proteção contra wrap 32-bit de `A_TickCount` no wire IPC e `.catch()` em `Promise.race` de `clipboard.js`/`native-broker.js`. | 207/207; Windows pendente |

## Homologações e observações do usuário

Após a falha relatada na 0.9.1, usuário informou “Funcionando certinho”, sem versão explícita ou IDs. Solicitou novamente endereços especiais e recorte imediato, reformulação do popup e fim dos atalhos antigos. Nenhum N01–N07 foi executado pelo usuário neste ciclo.

Após 0.8.3, usuário informou “Funcionando certinho” e solicitou esquemas adicionais e fechamento ao recortar. Relato qualitativo, sem contagens K ou teste do ciclo 025. (não testes do agente)
Ciclo na tabela = versão que o usuário testou; o relato pode ter sido incorporado no ciclo de desenvolvimento seguinte. "Não registrado" não significa que o usuário reprovou ou aprovou. Não extrapolar critérios. Fonte: mensagens fornecidas e registros do histórico original; não há transcrição integral de todo o chat nem dados privados de ambiente.

| Versão/ciclo | Aprovados | Reprovados | Não testados / ressalvas |
|---|---|---|---|
| 0.1.0 / 001 | H01–H05 | — | H01 via popup pois Ctrl+Shift+Y conflitou com Vaultwarden; colagem em outro perfil/janela funcionou. Travamentos relatados, causa não isolada. |
| 0.2.0 / 002 | H08 | H06/H07 | H09/H10/P01–P03 não testados. |
| 0.3.0 / 003 | H06a, H08 | H06b, H07a/b | H09/H10/P01–P03 não testados. Ctrl+C/V não operava abas; comandos K/U funcionavam. Requisito explícito de remover delay de abertura (atendido 004). |
| 0.4.0 / 004 | — | erro de execução relatado | Global Enabled não atribuída (InTabStrip), invalid handle (6) ao escrever erro de self-test em stderr. |
| 0.4.1 / 005 | H11, H07a/b | H06b, H08 | Nenhum no formulário; Ctrl+C/V abas funcional, mas texto falhava com cursor na barra. Ctrl+Alt+C/V falharam; usuário não quer atalhos extras. |
| 0.4.2 / 006 | H11, H08a/b, P01–P03 | H07b | Nenhum no formulário; Ctrl+C não copiava abas, popup + Ctrl+V funcionava. P qualitativos, sem CSV. |
| 0.4.3 / 007 | H07b-V, H08, H11 | nenhum | H07b-C não testado; dependia do centro vertical das abas, foco anterior na aba interferia na edição. Depois aviso AHK de excesso de hotkeys (71/468 ms). |
| 0.4.4 / 008 | H12, H07b-C/V, H08, H11 | nenhum | Nenhum no formulário, sem observações. |
| 0.5.0 / 009 | M01–M04, M06, H07b-C/V, H08, H11 | nenhum | M05 não testado; solicitou fechamento automático seguro. |
| 0.6.0 / 010 | M08, H07b-C/V, H08/H11 | M07 | M05/M09/M10 não testados. Observação genérica de ausência de fechamento Ctrl+X/V; não discrimina perfil. |
| 0.6.0 R1 / 011 | — | — | Usuário questionou calibração recorrente e solicitou etapa de referências com códigos-fonte. Roadmap R1 incorporado. |
| 0.6.1 / 012 | — | — | Nenhum novo resultado registrado no pacote anterior. |
| 0.6.2 / 013 | M07, M08, M05, M10 | regressão Ctrl+C/V relatada | Nenhum não testado no formulário (M09 fora dele); calibre funcionava somente em janelas maximizadas segundo observação. |
| 0.7.0 / 014 | — | Integer has no method named Call | Erro em MouseUp linha 199, candidate/Candidate. |
| 0.7.1 / 015 | Ctrl+C/V após clicar aba real (relato parcial) | espaço vazio, paste no campo de foco antigo, Ctrl+X incorreto | Popup funcionava. Nenhum gate formal fechado. |
| 0.7.2 / 016 | Ctrl+V inclusive clique vazio; K/X internos (parcial) | Ctrl+C/X | Usuário considera Ctrl+Shift+K/X regressão, não solução. |
| 0.7.3 / 017 | Ctrl+V e K/X internos (relato parcial) | Ctrl+C/X | Não confundir funcionamento de atalho interno com homologação contextual. |
| 0.7.4 / 018 | H07b-C, M07/M08, H07b-V, A03/A04, A01/A02 | nenhum | Nenhum no formulário, sem observações; sem cobertura explícita A05/A06 e todas combinações DPI/monitor. |
| 0.8.0 / TC-04, recebido no 022 | G01, G02***, G03, G04, G05, G06 | nenhum declarado | Nenhum declarado como não testado; G02 condicional, intermitência em todas operações C/V/X entre abas/perfis. Não explicitados G02 recolhido/G05 mutações. |
| 0.8.1 / 022, relato recebido no 023 | funcionamento cadenciado qualitativo | perda de C/X/V com saída rápida da barra | K01–K06 sem contagens/IDs; não homologados formalmente. |
| 0.8.2 / 023, relato recebido no 024 | melhora significativa qualitativa | nenhuma reprovação explícita | K01–K10 sem contagens/IDs; solicita 3 s uniformes e cancelamento por último clique. |
| 0.8.3 / 024 | — | — | K01–K11 pendentes; não executado Windows pelo agente. |

### Relato e mandato original de 17/12/2026

> Aprovados: g01, g02***, g03, g04, g05, g06. [...] quanto ao g02, existem momentos que funciona e momentos que não a copia/colagem/ctrlx entre abas/perfis. É meio inconsistente, mas eu percebi o mesmo detalhe em todas as operações. Há momentos que a o ctrl x / ctrl c / ctrl v consegue fazer a copia e momentos que não. É meio inconsistente. Deveria ser mais confiável e fluido no dia a dia. Não sei se tem alguma coisa a ver com o posicionamento do mouse na hora de apertar as teclas, mas existe inconsistência, apesar de que quando funciona, funciona muito bem.

> Sobre referências de desenvolvimento, vou deixar já todas minhas referências por aqui. Extensões: CopyTab URLs 4.0 e Tab Copy 4.1.1. Gostaria da mescla perfeita de todas as melhores funcionalidades das 2 extensões, inclusive as exportações muito interessantes do copytab 4.0. Ao final, também gostaria da possibilidade de colocar múltiplas urls e elas serem abertas automaticamente na minha janela. É preciso investigar profundamente as 2 referências (código fonte anexados), de forma a extrair o que há de melhor nas 2 para compormos nossa extensão Tab Copy PRO, que terá um visual extremamente bonito, confortável com funcionalidades e jornada de uso extremamente praticos, bonitos e funcionais.

Decisão deste ciclo: separar K e benchmark, reservar novos recursos para após gate de confiabilidade, conservar organização e guardar fatos/proveniência para continuidade.

### Relato posterior sobre 0.8.1 (incorporado no ciclo 023)

> Aparentemente agora está tudo funcionando certinho, porém sempre preciso estar com o mouse na parte de abas para que uma operação seja contabilizada corretamente (como ctr c / ctrl x / ctrl v) - se eu seleciono rapidamente as abas, já mexo o mouse para outra janela enquanto já aperto ctrl c / ctrl x para já ir levando o mouse para a janela final e já apertar ctrl v, acaba não constando, pois o mouse estava fora do range das abas para fazer a operação. Do contrário, quando faço mais cadenciado, com o mouse no lugar certo, funciona muito bem. Verifique o que dá para corrigir e deixar 100% blindado para um bem prático e rápido no dia a dia e atualize 100% de todo o projeto para futura continuidade, sem nenhuma perda de contexto, roadmap e qualidade de desenvolvimento do TabCopy PRO.

Decisão 023: preservar o núcleo, aceitar intenção automática recente sem cursor estacionário, manter janela ativa e invalidadores, não colar pacote conhecido como antigo, gate rápido K07–K10 e reteste K01–K06. Não confundir relato com fechamento de TC-04R.

### Relato posterior sobre 0.8.2 (incorporado no ciclo 024)

> Melhorou muito! Aumente o tempo de validação para em torno de 3s para cobrir todas as situações, sendo que ao clicar em algo que não seja a área de abas, anula a ação. Mesma coisa na jornada inteira (ctrl c / ctrl x e ctrl v), todos precisando clicar na área válida para ação do TabCopy, tendo esses 3s de validação sem depender do mouse, mas do último clique.

Decisão 024: uma única janela temporal para cada operação (não apenas dobrar o grace period e conservar rota de 30 s); expira inclusive sobre a barra, sem renovar por movimento. Novo clique cancela anterior; exige prova e prazo também na fila. Nenhum recurso PRO adicional integrado antes da homologação.

### Lições de engenharia que não devem ser esquecidas
- Não reintroduzir cadência/delay para mascarar lentidão. O usuário solicitou abertura imediata em ordem; carregamento de páginas pode sobrepor.
- Conflito de atalhos físicos e falhas de emissão são diferentes de contexto e clipboard. K/U/X físicos aprovados não validam C/V/X. Inspecionar diagnóstico por operação antes de adivinhar causa.
- Não referenciar Enabled antes de inicialização; não depender de handles de console; nomes AHK distinguem-se sem sensibilidade a maiúsculas. Não disparar hooks auxiliares globalmente sem necessidade nem suprimir alerta de taxa.
- Cursor sobre a barra não é suficiente. Clique deliberado e prova de identidade; preservar edição nativa, tratar campo anteriormente focado e manter operação de uma intenção.
- A calibração obrigatória é regressão de experiência. Fallback manual somente opt-in, não solução padrão.
- Guard volátil e comprovante no fluxo legado, confirmação host interperfil, mesmo perfil independente de host. À época era proibido fechar no recorte; decisão 025 mudou exclusivamente o fluxo novo para fechamento imediato após recuperação, publicação e revalidação. Nunca trocar foco ou depender apenas do clipboard. Evitar retries destrutivos.
- A fixação e grupos não podem ser inferidos pelo nome: novos grupos independentes, membros exatos. Homologar no navegador real; testes mock não provam comportamento Chrome.
- REF-001/002 recebidas e estudadas estaticamente no 022. Licença ausente no pacote 001 e aviso CC BY-NC-ND 4.0 no 002; desenvolvimento independente, sem reutilizar código/assets. Não executar ZIP/RAR desconhecido.

## Relato de campo pós-0.9.2 — ciclo 028
Usuário relatou regressão completa (clique na aba real e no espaço vazio), e aprovou o revamp do popup. Não houve identificação de cenário que ainda funcionasse nem homologação formal. Reaberto TC-04R, sem alteração do status anterior de organização, recuperação e referências PRO. Investigação diferencial e decisão de retirada do par em Reliability.md, contrato atual em Architecture.md.

## Relato de campo 0.9.3 / ciclo 029
C nunca opera, X intermitente, V abre Bitwarden já instalado. O usuário confirma explicitamente que a 0.8.3 funcionava perfeitamente e pede restaurar o funcionamento mantendo instant-cut e popup. A reprovação reabre TC-04R. Documentação oficial do Bitwarden comprova coincidência das teclas L/Y. Não inferir que X irregular tem mesma causa. A 0.9.4 restaura a rota literal e não promove associações técnicas como atalhos de uso; permanecem acionáveis fisicamente. Evidência e riscos em Reliability.md e Architecture.md. 

## Atualização deste histórico
Ao receber homologação, acrescente uma linha com versão/pacote/ciclo, IDs, ambiente disponível e observações. Em seguida altere estado/gates em STATE e Testing conforme o resultado. Se o relatório reproduzir informação contraditória, registre a divergência e isole o cenário; não transforme relato parcial em aprovação. Preserve logs de cada versão/revisão em History/Evidence ou subpasta histórica identificada.

## Relato de campo 0.9.4 / ciclo 030
Usuário: “Voltou a funcionar de certa forma, mas ainda está MUITO inconsistente. Existem abas que funcionam, abas que não funcionam.” Confirma novamente a qualidade da 0.8.3 e pede restaurar confiabilidade, criar ícone TabCopy PRO e preservar continuidade. Não inferir Q/S aprovados, nem afirmar que o Bitwarden foi definitivamente resolvido em campo. A investigação encontra duas limitações latentes já presentes na 0.8.3, prova uma janela de corrida de seleção atrás do badge via teste controlado, e diferencia falhas seguras do recorte. Nenhum diagnóstico real por incidente foi fornecido até a entrega; causa específica de cada aba não isolada. Gate Q01–Q08 obrigatório. Referência e limitações em Reliability.md.

## Relato de campo 0.9.5 / ciclo 031
Usuário: “Parece estar funcionando melhor, porém os atalhos não funcionam em páginas google.com, além de ainda não estar 100% consistente.” Relatou bloqueio de Ctrl+X pelo limite de 20 recortes e determinou rotação contínua com cinco grupos. Não informou IDs Q aprovados; Q é histórico e TC-04R permanece bloqueado. Investigação encontrou limite de contagem e lock cosmético; endereço Google válido no protocolo e operação simulada com Google; causa específica do teclado real não demonstrada. Ver Reliability.md, gate T31 e evidência do ciclo.

## Relato de campo 0.9.6 / ciclo 032
- Primeiro relato: “Agora está funcionando muito bem.” Retificação após mais testes: “agora parece estar funcionando somente se após selecionar as abas eu tiver clicado no espaço em branco”. Gate TC-04R reprovado qualitativamente para abas reais; T31 sem resultado individual.
- Requisito reiterado: aba real ou espaço vazio, inclusive seleção múltipla, movimento do mouse para qualquer lugar dentro de 3 s do clique concluído; outro clique fora cancela. Não alterar transporte/recorte imediato/popup/rotação. Diagnóstico 0.9.6 solicitado (Detecção/C), não recebido até esta entrega. Causa de campo não isolada.

## Relato de campo 0.9.7 / ciclo 033
- Usuário reporta instabilidade grave após períodos sem usar; quando começa a funcionar, operações funcionam em sequência. Gate TC-04R não homologado; não atribuir causa sem trace. Solicitado teste não destrutivo pelo botão do popup no mesmo incidente e linhas Detecção/C/Último comando; sem retorno até entrega.
- A hipótese prioritária é bloqueio da thread de hooks por UIA síncrona (fonte e documentação), seguida de retomada de worker/renderer e bloqueio de diagnóstico. Em 0.9.8 a prova semântica anterior foi deslocada integralmente, não afrouxada, e os comandos permanecem os mesmos. Testes Windows/Chrome reais continuam pendentes.
