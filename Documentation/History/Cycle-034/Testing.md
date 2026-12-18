# Qualificação prioritária 0.9.8 — T33-01–T33-09
**TC-04R bloqueante.** Perda de funcionamento da 0.9.7 após inatividade. Não considerar T32 aprovado. Use abas descartáveis em ambiente Chrome/Windows real; não alterar Bitwarden, calibrar antes de teste ou desinstalar extensão. T33 exige que o **primeiro** comando após espera funcione, não só quando aquecer. Preserve texto nativo, 3 s e nenhum recorte indevido.

| ID | Procedimento | Critério |
|---|---|---|
| T33-01 | Encerrar versões AHK anteriores, atualizar pasta AutoHotkey inteira e launcher, Extension em todos perfis mantendo ID, recarregar. Diagnóstico em ambos. Executar Tests/ProofSupervisorIntegration.ahk (v2, Windows), e --self-test. | 0.9.8, sem erro startup, IPC sintético 10 provas frias, timeout/epoch inválido/cancelamento isolado/recuperação, exit 0; mesmas associações e Bitwarden intacto. |
| T33-02 | 20 C/V em aba título/favicon, comum/estreita/fixada/agrupada, Google estabilizado e outros sites, seleção Ctrl/Shift, janelas/perfis diferentes, cursor fora após soltura em 0–0,3 s, ~1 s, ~2,8 s, mais 10 C/V no vazio/maximizada/restaurada. | 30/30, intenção original 3000 ms, nenhum clique adicional no vazio necessários, seleção/ordem corretas sem colar em texto nem abrir Bitwarden. |
| T33-03 | Depois de funcionar, aguardar sem interação TabCopy por 45 s, 2 min, 10 min (três rodadas cada, alternar real/vazio e perfil); tentar C **uma vez**, consultar resultado; V após novo clique destino; não aquecer pelo popup. Use também alternância entre Chrome e outros apps. | 9/9 primeiros C e V, sem necessidade de várias tentativas, reabertura, reinício ou reparo. Registrar tempo observado e diagnóstico do primeiro evento. |
| T33-04 | Após bloqueio/desbloqueio Windows e, se usado, suspensão/retomada; em duas janelas/perfis, primeiro C/V sem aquecer. | Primeiro comando funciona; registrar subcaso não disponível como não testado. |
| T33-05 | Com ambiente de teste e perfil descartável, executar Tests/browser-smoke.py --cold com Chromium compatível; encerra worker antes de cada C/V/X/V, não invoca worker antes do evento. Alternativamente Chrome DevTools service worker stop em perfil descartável, fechar DevTools, testar primeiro C/V. | Primeiro evento desperta worker, preserva clipboard/recorte/recuperação; sem replay. Teste IPC do T33-01 não substitui este. |
| T33-06 | Após C/V, 12 X/V descartáveis consecutivos; pelo menos três após >45 s de pausa, múltipla seleção, grupos/fixação, destino outro perfil, Google/arquivo autorizado/página especial permitida. Manter aba não selecionada e conferir fechamento antes do V; recuperar dois lotes. | 12/12; fechamento imediato só da seleção, ordem/organização, FIFO 5 por perfil, sem bloqueio por contagem, sem retry. |
| T33-07 | Negativos: campo Google/omnibox/texto, clique fora, expiração >3 s, segundo comando sem novo clique, hover, arraste, botão fechar/nova aba, menu, cabeçalho grupo e troca de janela. Segurar modificador além de 2 s, liberar e novo clique. | Texto nativo, nenhuma ação TabCopy sem prova; cancelamento sem reenvio, novo clique pode funcionar após liberação. |
| T33-08 | Verificar popup moderno, recuperação, botões e Ctrl+C/V/X em popup, file e páginas especiais. | Sem regressão; X pendente recusa antes de fechar e opera estabilizado; dados privados não registrados. |
| T33-09 | Se falhar: não reiniciar; C descartável e botão do popup na mesma seleção; Detecção/C/contadores da bandeja, Último comando do popup, tempo de inatividade e modo. Após coleta, opcional Restabelecer captura (sem reiniciar), repetir C em novo clique; informar se voltou. | Etapa isolada com trace, nenhum retry X; se positivos passam, manutenção não exigida. Falha inexplicada mantém gate aberto. |

**Evidência automatizada**: 205/205 Node; 16/16 verificador; sintaxe JS/Python; 36 gerações em API mock; 5000 interleavings de modelo fixo; Windows/AHK real indisponível e tentativa browser --cold falhou no startup por binário Chromium ausente. Harness IPC real incluído não executado, nenhum mock é prova física. Registre ID, resultado, tempo e ambiente; não declarar gate concluído só pela suíte. Testes anteriores preservados abaixo.

## Histórico — critérios anteriores (não normativos)
# Qualificação prioritária 0.9.7 — T32-01–T32-08
**TC-04R bloqueante.** Retificação 0.9.6: operações funcionam após clique no vazio, mas não consistentemente em abas reais. Não considerar T31 aprovado. Teste Windows/Chrome reais, abas descartáveis, Bitwarden ativo e sem recalibrar. Mantenha mesmo ID em todos os perfis. Em vez de clicar no espaço vazio para recuperar C/X, teste os cenários positivos **sem clique adicional no vazio**.

| ID | Procedimento | Critério de aceite |
|---|---|---|
| T32-01 | Encerre todas as versões AHK anteriores. Atualize extensão em todos os perfis mantendo ID; substitua os dois AHK e launcher, recarregue e execute. | 0.9.7 em bandeja e popup, sem erro startup, registros técnicos correspondentes, sem alterar Bitwarden. |
| T32-02 | Clique diretamente em título e favicon de aba real, ativa e inativa, comum/estreita/fixada/agrupada; escolha Google estabilizado e outra página HTTPS. C e clique em uma aba real no destino + V. Faça 20 ciclos variados em janelas/perfis; não clique no vazio. | 20/20 seleção, URL, organização e destino corretos; nenhuma necessidade de vazio/calibração; nenhuma duplicação. |
| T32-03 | Selecione várias abas com Ctrl/Shift+clique (inclusive última aba real, não vazio). Após soltura mova cursor rapidamente para conteúdo, fora da janela e outro monitor se houver; use C e, depois de clicar na área válida do destino, V. Faça 12 ciclos alternando 0–0,3 s, ~1 s, ~2,8 s, origem/destino diferentes. | 12/12, mesmo quando mouse fora; sem clique adicional, sem perder seleção ou enviar comando à janela errada. Cada comando precisa clique válido próprio e foco na janela correspondente; mover sozinho não muda o foco. |
| T32-04 | C/V na área vazia e em aba real com janela restaurada, maximizada, escala/monitor variados disponíveis. Use Chrome Google estabilizado e outros sites. | 10/10; HTCAPTION não regrediu; sem calibração obrigatória. Marcar configurações indisponíveis como não testadas. |
| T32-05 | Após C/V: 12 X/V consecutivos com abas descartáveis, incluindo grupos/fixadas, múltipla seleção, mouse fora após clique, destino outro perfil, Google e arquivo autorizado. Aguarde confirmação de fechamento e confira recuperação a cada operação; mantenha uma aba não selecionada. | 12/12; X fecha apenas seleção imediatamente; V restaura URLs/organização na ordem, sem fechar origem ao colar; cinco últimos grupos FIFO por perfil (ou menos por orçamento), nenhum bloqueio de contagem. Testar recuperação/restauração de dois lotes, incluindo o mais recente. |
| T32-06 | Teste conteúdo/omnibox/campo Google, clique fora após aba, hover sem clique, expiração >3 s, segundo comando sem novo clique, botão fechar/nova aba, menu, cabeçalho de grupo, arraste, troca de foco/geometria. Use texto fictício e C/V, sem X de risco. | Texto nativo e nenhuma ação TabCopy não autorizada; guard não se renova; nenhuma abertura Bitwarden. |
| T32-07 | Teste botões e Ctrl+C/X/V no popup, file:// autorizado, página especial permitida, X em navegação pendente descartável e após estabilizar. | Popup/ícone e recuperação preservados; páginas suportadas funcionam; recusa segura da navegação pendente, sem fechamento indevido; diagnósticos sem dados privados. |
| T32-08 | Se falhar em T32-02–07, imediatamente anote operação, hora, título/favicon/vazio, seleção, posição relativa, janela e tempo; capture Detecção/C/V/X da bandeja e Último comando do popup. Em C compare botão do popup na mesma seleção; se indispensável A/B 0.8.3 no mesmo ambiente descartável. | Isolar etapa (clique, prova, captura, transporte, execução). Não repetir X incerto. Se todos os positivos passam, T32-08 não exigido. Falha inexplicada mantém gate aberto. |

**Testes executados:** 190/190 Node, 16/16 Python, sintaxe JavaScript e integridade do pacote. Tests/native-tab-proof.test.js modela prova e vetos e faz checagens estáticas; NÃO executa COM real. SelfTest puro do AHK ampliado, não executado em Windows nesta etapa. Não afirmar 100% de confiabilidade com base nos mocks. Registro: T32-ID aprovado/reprovado/não testado/parcial, diagnóstico se falhar, ambiente. T32-02/03 são críticos e não substituíveis por popup nem clique no vazio.

## Histórico anterior — critérios preservados, não instruções vigentes
# Qualificação prioritária 0.9.6 — T31-01–T31-08
**TC-04R bloqueante.** Relato 0.9.5: melhora parcial, Google falha, inconsistência, limite 20 bloqueia X. Não declarar Q/S aceitos. Use abas descartáveis e Chrome/Windows reais; Bitwarden ativo, sem alteração de atalhos de terceiros. Sem calibrar previamente; não usar formulário/login real.

| ID | Procedimento | Critério de aceite |
|---|---|---|
| T31-01 | Encerre AHK anteriores, atualize Extension mantendo o ID em todos os perfis, recarregue e execute Iniciar-TabCopy.cmd. Abra diagnóstico da bandeja/popup. | Ambos 0.9.6, sem erro startup, associações internas correspondentes; nenhuma mudança no Bitwarden. Ícone/popup preservados. |
| T31-02 | Em google.com, www.google.com, tela de resultados de pesquisa com navegação estabilizada; clique título/ícone/aba (não controles), C e clique na barra do destino + V; duas janelas e dois perfis. Faça 12 ciclos alternando origem/destino Google e outros sites; faça dois pelo espaço vazio. | 12/12 seleção e destino corretos, sem colar texto em campos, sem perda, duplicata ou popup alheio. Se falhar, T31-08 imediatamente no mesmo evento. |
| T31-03 | Faça 10 C/V rápidos incluindo abas fixadas, estreitas, agrupadas, área vazia, janela maximizada e restaurada; após clique mova cursor, use atalho antes de 3 s e clique novo no destino. | 10/10, sem dependência de hover, calibração obrigatória ou troca de janela inválida; sem pacote anterior. |
| T31-04 | Só após C/V: 12 recortes X/V consecutivos em abas descartáveis diferentes, no mesmo perfil de origem, com uma aba não selecionada mantida; confirme fechamento antes de V. Abra Recuperação a cada ciclo; inclua origem Google estabilizada, organização e transferência para outro perfil. | 12/12 sem bloqueio por limite, contagem até 5 após primeiro recorte no novo runtime, FIFO exato (últimos 5), ordem/fixação/grupo; aba não selecionada preservada. Se histórico antigo >5, antes de X confira e restaure qualquer entrada necessária (instalação não deve apagar). Recorte novo expulsa oldest; recuperação do outro perfil independente. |
| T31-05 | Restaure o lote mais recente pelo popup e um anterior ainda retido, confirme URLs/organização e descarte manualmente um lote descartável com confirmação. | Cópia mantida até rotação/descarte, restauração funcional; nenhuma cópia antiga removida inesperadamente antes do recorte novo. |
| T31-06 | Google: clique campo de pesquisa e selecione texto C/X/V (texto fictício), clique omnibox, teste expiração >3 s, novo clique fora da faixa, hover, arraste, botão/menu, troca de foco. Teste janela restaurada. | Texto normal e nenhum TabCopy não autorizado, sem perda ou abertura Bitwarden; nenhuma prova ampliada indiscriminadamente. |
| T31-07 | Repita casos de autorização file:// e páginas especiais permitidas, e navegação pendente descartável; veja diagnósticos e popup (botões, contador, tema). | Casos suportados funcionam; X pendente é recusa segura explícita, após estabilizar recorte normal. Recuperação antes de fechar, código específico em falha; nenhum dado privado no diagnóstico. |
| T31-08 | Quando ocorrer falha, capture Detecção, C/V/X, Últimos eventos e Último comando do popup no mesmo horário; C pelo botão na mesma seleção descartável. Se necessário A/B controlado conforme Reliability. | Evidência suficiente para isolar etapa. Sem falha em T31-02–07: não exigido. Não considerar aprovado se há falhas inexplicadas; não repetir X incerto. |

**Homologação não substituível por mock:** 183/183 Node (inclui Google worker/protocolo, 60 X cíclicos, falhas pré e pós remove, rollback, byte budget, badge e invariante de reconsulta), 16/16 verificador, sintaxe. Windows/AHK real indisponível, binário Chromium ausente. Gate aberto. Não avançar PRO antes de aprovação. Registro sugerido: versão, ID aprovado/reprovado/não testado, hora e motivo/código em falha. Teste de caso negativo seguro não justifica falha em cenário normal.

## Histórico anterior — critérios preservados, não instruções vigentes
# Qualificação prioritária 0.9.5 — Q01–Q08
**TC-04R bloqueante.** A 0.9.4 teve melhora parcial, mas continua inconsistente por aba. O ciclo 030 corrige dois defeitos latentes de prova e uma corrida de captura, sem declarar restauração plena. Comece pelos testes não destrutivos. Use mesmas janelas/perfis autorizados, abas de descarte e nenhum formulário/login real. Não mude Bitwarden. Não calibre previamente.

| ID | Procedimento | Critério de aceite |
|---|---|---|
| Q01 | Encerre AHK antigos, atualize pasta Extension em TODOS os perfis mantendo ID, recarregue. Execute novo Iniciar-TabCopy.cmd. Abra Diagnóstico da bandeja e do popup. | 0.9.5 ambos, registro copy/paste/cut correspondente em cada perfil; ícone TabCopy PRO visível Chrome/popup. Sem erro inicial nem conflito com Bitwarden. |
| Q02 | Em 2 janelas, 5 C/V clicando no título, 5 no favicon, 5 em abas estreitas/fixadas e 5 em aba comum de grupo (não botão do grupo/fechar). Use HTTP/HTTPS estáveis. Alterne aba ativa/inativa; clique no destino antes de V. | 20/20 ciclos, seleção correta e ordem, originais mantidas; zero falhas válidas e nenhum popup de outra extensão. Se qualquer falhar, capture diagnóstico e compare C pelo botão no mesmo incidente. |
| Q03 | 5 C/V na área vazia (maximizada e restaurada) e 5 com antigo INI/calibração se presente, em área válida além do antigo centro. Se não houver calibração antiga, não criar só para forçar. | Prova automática válida prevalece; sem calibração obrigatória. Nenhum acionamento sobre botão/omnibox/campo. Se ausência de INI antigo, registrar subcaso não testado. |
| Q04 | 10 C/V rápidos entre duas janelas e dois perfis, cursor saindo da barra após soltura, prazo de 3 s e clique novo no destino. Use abas comuns e estreitas. | 10/10 dentro do prazo e clipboard publicado; sem depender de hover, duplicata, pacote anterior, atraso artificial ou Bitwarden. Se origem ainda não publicou, recusa segura e código/diagnóstico, registrar como experiência parcial para investigação. |
| Q05 | Após Q02–Q04, 5 X/V com abas estáveis descartáveis, 2 grupos/fixadas, não selecionada permanece. Verifique fechamento antes de V, recuperação no perfil origem. Teste um arquivo autorizado e página especial permitida. | 5/5 selecionadas apenas, fechamento imediato, ordem/grupo/fixação, recuperação. Uma navegação pendente não autoriza recorte até estabilizar, diagnóstico específico; sem repetição de estado incerto. I01–I08 pertinentes. |
| Q06 | 10 negativos: texto/omnibox, clique fora depois de aba, expiração >3s, mover cursor sem clique, arraste, janela mudou, botão fechar/nova aba (não usar Ctrl+X depois de fechar trabalho real), menu/controles. | Texto nativo fora da intenção, nenhum comando TabCopy não autorizado. Sem ampliar zona indiscriminadamente. |
| Q07 | Inspecione popup e ícone em tema claro/escuro/toolbar, use botões e Ctrl+C/X/V no popup, recuperação/restauração/descarte com confirmação. Diagnóstico em aba/situação descartável que falhe. | Layout original e ações preservados; códigos claros, nenhum dado privado no diagnóstico; ícone legível em 16/32/48. |
| Q08 | Se Q02–Q04 falharem, colete diagnóstico comparativo (bandeja C/V/X e Último comando popup do mesmo horário, ponto do clique e modo), tente C pelo popup na mesma seleção descartável. Se indispensável e autorizado, compare com 0.8.3 no mesmo Windows/perfil, um AHK por vez e ID preservado; não repetir X. | Causa isolada ou pacote de evidência acionável; não considerar Q08 aprovado por simples ausência de logs quando falhas persistem. Se Q02–Q04 passam integralmente, registrar Q08 como não exigido por ausência de falhas. |

O gate requer todos os cenários obrigatórios reais aprovados e sem falhas inexplicadas. Não forçar teste com URL privada, senha, trabalho não salvo ou atalho técnico. Um teste negativo de recusa segura não é autorização para omitir falhas normais. O novo ícone não altera permissões. Se houver falha, use este modelo curto: “Qxx, aba/título/favicon/vazio, C/V/X, horário, modo; AHK: [linha da operação e Detecção]; popup: [Último comando e motivo]; C pelo popup: funcionou/não.” A AHK 6/6 indica inserção e não recepção. A instrução completa de triagem está em Reliability.md.

Testes automatizados (não homologação): Node 175/175, verificador Python 16/16. Tests/context-proof.test.js contém modelo e verificações estáticas (não executa COM); Tests/operation-reliability.test.js executa worker com mocks e atraso controlado. AHK SelfTest roda no Windows durante inicialização; não executado neste ciclo. Tentativa real Chromium falhou no startup por executável ausente. Smoke Tests/browser-smoke.py ajustado ao recorte imediato, ainda não executado com sucesso. Históricos abaixo não normativos; os identificadores e resultados continuam disponíveis para continuidade.
 
## Histórico — versões anteriores
# Homologação prioritária 0.9.4 — S01–S08
**TC-04R bloqueante.** O relato do ciclo 028 é uma reprovação: C inoperante, X intermitente, V abre Bitwarden. Executar gate a seguir com abas descartáveis em Windows/Chrome, mantendo Bitwarden ativo e sem alterar seus atalhos. Não use uma página com formulário/login real nos testes.

| ID | Procedimento | Critério de aceite |
|---|---|---|
| S01 | Encerre todos os AHK antigos, recarregue a extensão em todos os perfis mantendo o ID. Confira 0.9.4 no popup e bandeja. Compare os três registros técnicos no diagnóstico do AHK e do Chrome, em cada perfil. Use configuração histórica/padrão que corresponda em ambos. | Nenhum registro v2/v3 ativo, associações válidas e correspondentes; uma única instância ativa. Não requer calibrar nem mexer no Bitwarden. Se faltar registro ou configuração não corresponder, não testar X até corrigir apenas TabCopy. |
| S02 | Em uma janela, clique no título/ícone/centro de abas reais e Ctrl+C; clique no destino e Ctrl+V dentro dos 3 s. Faça 5 ciclos, incluindo dois perfis. | 5/5 cópias e colagens, nenhuma abertura do Bitwarden nem preenchimento automático, sem perda, duplicata não pedida, ou origem/destino incorretos. |
| S03 | Repita 5 ciclos C/V clicando na área vazia da barra de abas, janelas maximizada e restaurada. | 5/5, originais mantidas, ausência de calibração obrigatória e de conflito Bitwarden. |
| S04 | Faça 10 ciclos rápidos alternando aba/vazio e janelas/perfis. Após o clique, mova o mouse e use C/V imediatamente, sem ultrapassar 3000 ms ou trocar foco antes do comando. | 10/10 com clipboard publicado; jamais colar pacote antigo. Se publicação ainda não ocorreu, recusa coerente e diagnóstico. Sem alteração no Bitwarden. |
| S05 | Após S02–S04, faça 5 ciclos X/V com seleção descartável, incluindo grupo e fixadas; mantenha uma aba não selecionada na origem. Verifique recuperação. | 5/5; recorte salva recuperação/publica e fecha somente selecionadas antes de V; destino recria em ordem. Não repetir estado incerto. Cubra I01–I08 pertinentes. |
| S06 | Clique em campo/texto/omnibox e use C/X/V textual; teste clique fora, arraste, outra janela sem clique e prazo >3 s. | Edição nativa fora da intenção; não autoriza operação de abas vencida/inválida. |
| S07 | Se possuir atalhos personalizados históricos, confira diagnóstico com todos os perfis; em ambiente descartável verifique que o script não deixa ativo INI inválido, duplicado ou L/Y/N, nem duas instâncias detectáveis. **Não pressionar intencionalmente combinações de Bitwarden nem a tecla técnica de recorte em janela de trabalho.** | Não injeta teclas de risco; configuração inválida desativa até reparo; não aceita v2/v3; informa conflito e não altera terceiros. Associações técnicas K/U/X restauradas podem acionar fisicamente, não são atalho diário. A eliminação absoluta de acionamento físico não está homologada. |
| S08 | Abra popup em tema claro/escuro, botões e Ctrl+C/X/V, teste arquivos permitidos, recuperação/descartar com confirmação. | Layout preservado, operações e status coerentes; texto selecionado respeitado, abertura de arquivo só quando autorizada. |

Teste inicialmente apenas S01–S03 (C/V não destrutivo). Se falhar, pare antes de X. Registre ponto do clique, horário, comando, versão Chrome/Windows/AHK e Diagnóstico da bandeja (C/V/X e última detecção), **mesmo incidente** no popup (último comando e atribuição efetiva). Se 6/6 na bandeja mas nenhum comando recebido, investigar entrega/associação/foco; se nativo/cancelado, investigar gate/modo/geometria; se recebido/falha, investigar worker/clipboard; se concluído OK e resultado divergente, investigar seleção/destino. Não compartilhar URLs, conteúdo de clipboard ou credenciais. Verifique recuperação antes de repetir recorte incerto.

Roteiro de retorno: versão 0.9.4, aprovados S01–S08, reprovados, parciais/não testados, observações e diagnóstico de falha.

A suíte 0.9.4 inclui teste de equivalência por SHA dos blocos da 0.8.3, modelo de conflito do Bitwarden (não navegador real), mock com dois workers/perfis e clipboard compartilhado, proteção do instant-cut e regressões anteriores. 168/168 automatizados. A execução real de Windows/Chrome não ocorreu; é gate obrigatório. Não usar R07 da 0.9.3 como regra vigente.

## Histórico de critérios anteriores (não usar como instruções atuais)
# Homologação prioritária 0.9.3 — R01–R08

**Gate bloqueante TC-04R.** Execute em Windows/Chrome real, não em perfil de produção. Use abas descartáveis sem trabalho não salvo. Atualize extensão em todos os perfis mantendo o ID e encerre todas as instâncias AHK anteriores antes de iniciar a nova. Não calibre previamente.

| ID | Procedimento | Critério |
|---|---|---|
| R01 | Abra Diagnóstico e compatibilidade do popup e confirme 0.9.3 na bandeja e no popup, em todos os perfis. | Três registros internos corretos, sem K/U/X nem IDs v2. Nenhum erro de inicialização AHK. |
| R02 | Clique no título, ícone e centro de uma aba real; Ctrl+C em até 3 s. Em janela destino, clique em cada um desses pontos e Ctrl+V. Repita 5 vezes alternando pontos. | Todos os cliques válidos geram operação; quantidade, ordem e janela corretas; originais intactas. Sem depender da posição posterior do ponteiro. |
| R03 | Repita 5 ciclos C/V clicando na área vazia da barra, em janelas maximizada e restaurada. | Mesmas garantias de R02. Nenhuma calibração obrigatória. |
| R04 | Selecione duas ou mais abas (inclua grupo/fixadas quando possível), mova o ponteiro imediatamente para o destino enquanto aperta C; após chegada clique na barra e V. Teste janelas do mesmo perfil e de perfis distintos, 10 ciclos no total, alternando aba e vazio. | Zero falhas em situação de clipboard publicado e prazo válido, zero perda, duplicata não solicitada ou destino incorreto. Se a origem ainda não publicou, recusa explícita em vez de colar pacote anterior. |
| R05 | Somente após R02–R04: recorte selecionadas descartáveis com X em aba real e na área vazia; cole no destino. Uma aba não selecionada deve permanecer na origem. Teste arquivo autorizado e grupo. | Originais selecionadas fecham após recuperação/publicação e antes do V; não selecionada intacta; destino recriado em ordem e com organização; recuperação disponível. I01–I08 aplicáveis. |
| R06 | Copie/recorte/cole texto no corpo e na barra de endereço após clique fora da faixa; teste clique em aba, mova cursor e aguarde >3 s; teste novo clique fora, drag e mudança de janela sem novo clique. | Sem operação TabCopy onde não houve intenção válida; texto nativo fora da intenção. Não autorizar comandos vencidos. Uma intenção por clique. |
| R07 | Em janela descartável, tente as três associações antigas e as quatro combinações numéricas da 0.9.2, inclusive com AHK encerrado; religue AHK e teste individualmente as três combinações técnicas atuais da tabela em Architecture. | Antigas não acionam TabCopy em nenhuma condição. As novas pressionadas fisicamente não operam quando AHK rodando; C/X/V contextual continua operando. Não testar tecla técnica de recorte com AHK encerrado em trabalho real: o Chrome pode acioná-la diretamente. Verificar configuração incompleta por registro ausente se necessário, e restaurar. |
| R08 | Use o popup (claro/escuro), botões e Ctrl+C/X/V. Teste texto selecionado na recuperação e operação em páginas especiais permitidas. | Interface aprovada mantida; ações explícitas funcionam, recuperação/descartes seguros; limites de esquema e acesso respeitados. |

Se qualquer item falhar, capture a informação mínima do MESMO incidente: ponto (aba real/título/ícone/vazio/campo), comando, hora, versão de Chrome/Windows/AHK, modo da janela, Diagnóstico AHK (linhas C/V/X e detecção), estado de configuração e último comando do popup. Não expor URLs privadas. Interpretação: *nativo* ou *cancelado* = gate do clique/invalidadores; *SendInput 6/6* sem evento Chrome = transporte/registro/foco após emissão; *recebido* com falha = worker/clipboard/operação; *concluído OK* e resultado divergente = investigar criação, seleção ou destino. Não repetir X ou V às cegas. Quando possível, primeiro reproduza com C/V não destrutivos.

No ciclo 028, unitários/mocks e verificações de fonte foram executados. Não houve Windows real nem garantia de julgamento de COM/UIA/MSAA por testes de texto. A aprovação visual 0.9.2 é histórica. O resultado deste gate permanece pendente.

Formulário de retorno curto:
```
TabCopy 0.9.3 — ciclo 028
Aprovados:
Reprovados:
Parciais / não testados:
Chrome / Windows / AHK:
Observação (se falhou, clique/comando e os dois diagnósticos):
```

## Evidência histórica (não usar os registros v2)
# Homologação prioritária 0.9.2 — N01–N07

Use abas descartáveis e mantenha as instalações de todos os perfis na mesma versão. A suíte Node cobre correlação e fluxo simulado de popup. A execução real ainda precisa ser feita no Windows.

| ID | Procedimento | Critério |
|---|---|---|
| N01 | Atualizar mantendo o ID em dois perfis, conferir versão e abrir Diagnóstico e compatibilidade. | Registros internos configurados. Os três atalhos antigos não aparecem na extensão como comandos ativos. |
| N02 | Pressionar Ctrl+Shift+K/U/X em janelas com TabCopy atualizado e abas descartáveis. Repetir com AHK encerrado. | Nenhuma operação TabCopy, nenhum pacote novo/aba aberta/recortada por essas teclas. Comportamento nativo ou de outras extensões é independente. |
| N03 | 5 ciclos Ctrl+C/V e Ctrl+X/V, clique em título, ícone e centro de abas reais e também área vazia, novo clique válido para cada operação. | Quantidades e destinos corretos, origem fecha no X antes de V, nenhuma falha ou duplicata, texto nativo fora da intenção. |
| N04 | Repetir em outra janela/perfil, movimentando cursor rapidamente e testando seleção de grupos e fixadas. | Sem dependência do cursor após clique, ordem/grupos/fixação preservados, não selecionadas intactas. Verificar indicador de operação e recuperação. |
| N05 | Abrir arquivos e páginas chrome:// e de extensão autorizados. Testar sem acesso a arquivo e depois com acesso. | C/V/X funcionam nas páginas permitidas. Recusa sem fechamento de arquivo quando o acesso é negado. |
| N06 | Abrir popup em tema claro e escuro. Usar botões e Ctrl+C/X/V. Selecionar texto na recuperação e pressionar Ctrl+C. | Layout legível e controles focáveis, ações corretas, sem interferir em texto/controle editável. Restaurar e descartar via confirmação. |
| N07 | Pressionar isoladamente cada registro técnico, em ambiente de teste; testar conflito/perda de uma associação sem usar janela de produção. | Nenhuma operação por sinal isolado. Diagnóstico acusa registro incompatível. Depois restabelecer os quatro registros antes do teste seguinte. |

Frente a qualquer falha, registrar horário, ponto do clique, versão Chrome/Windows, diagnóstico da bandeja (12/12 significa inserção, não recepção), Último comando do popup e estado dos registros. Não expor URLs privadas e não repetir um recorte incerto. A regra de 3 s continua independente da janela de 1 s entre os sinais internos.

## Critérios anteriores e evidências preservadas
Os blocos de homologação anteriores abaixo são históricos. IDs permanecem rastreáveis. Nos testes de recorte da versão atual, o fechamento após colar é substituído por fechamento no Ctrl+X com recuperação, conforme I01–I08. 

# Homologação prioritária 0.9.1
Com abas descartáveis, teste clique no título, ícone e área central das abas e espaço vazio, seguido de Ctrl+C, Ctrl+X ou Ctrl+V em até 3 s. Verifique duas janelas e perfis, texto nativo após clique em campo, e conservação das abas não selecionadas. Ctrl+X fecha imediatamente. Verifique recuperação pelo popup. Se falhar, capture diagnóstico da bandeja e último comando do popup, sem dados privados. Este teste depende de Windows/Chrome e não foi executado no ambiente de desenvolvimento.

# Testes — ciclo 025 / 0.9.0

## Homologação dirigida do usuário
Use somente abas descartáveis. Faça a atualização em todos os perfis e reinicie AHK. Para cada item registre aprovado, reprovado, parcial ou não testado e ambiente.

| ID | Procedimento | Critério |
|---|---|---|
| I01 | Selecione 2–3 abas web, clique na barra e Ctrl+X | As originais fecham já no recorte. Ctrl+V no destino abre em ordem sem fechar outras abas. |
| I02 | Repita entre janelas e entre perfis | URLs e quantidade corretas, inclusive duplicatas. Recorte fecha na origem antes da colagem. |
| I03 | Abra arquivo local e pasta no Chrome, habilite acesso a arquivos no perfil | Ctrl+C/V e Ctrl+X/V preservam endereços. Sem autorização, recusa sem fechamento. |
| I04 | Use páginas internas comuns e uma página de extensão autorizada | Copiar/colar se o Chrome permitir. Se o navegador bloquear, registre URL por tipo sem dados privados e confira recuperação. |
| I05 | Recorte seleção com fixadas e grupo | Ordem, fixação e membros selecionados preservados nos limites do Chrome. Nenhuma aba não selecionada é fechada. |
| I06 | Após recortar, abra recuperação no perfil de origem | Endereços visíveis. Restaurar abre na janela atual e mantém a cópia. Descartar exige confirmação. |
| I07 | Teste edição de texto e clique fora da barra, depois clique válido em até 3 s | Texto nativo fora da intenção. C/X/V contextuais funcionam sem manter mouse na barra. |
| I08 | Recorte com página em navegação ou seleção contendo esquema não suportado | Recusa sem fechar originais. Se houver fechamento incerto, conferir origem e recuperação antes de repetir. |

Formulário breve
```
TabCopy 0.9.0 — ciclo 025
Aprovados:
Reprovados:
Parciais / não testados:
Chrome / Windows:
Observações:
```

## Evidência automatizada
npm test cobre mocks, validação de esquemas, permissão de arquivos, ordem de gravação/remoção, falhas, recuperação, compatibilidade legada e testes estáticos AHK. Não executa AHK ou Chrome real. python -B Tools/test_verify_release.py verifica o validador. Resultados em test-results.txt. Homologação Windows e páginas protegidas permanecem pendentes.

## Critérios históricos K01–K11 e anteriores
Os critérios abaixo pertencem ao gate TC-04R da 0.8.3. A aceitação qualitativa posterior não fornece contagens individuais. Use para regressão dirigida quando necessário. O antigo fechamento após colagem foi substituído no fluxo novo pelo recorte imediato.

## Preparação Windows (uma vez)
- Atualize a versão atual seguindo README: recarregue em todos os perfis, reinicie AHK pelo novo launcher. Preserve host 0.6.0 se ID igual. Confirme a versão atual no popup e na bandeja.
- Use duas janelas normais e dois perfis autorizados para G04. Mantenha AHK ativo, não calibre inicialmente. Use abas descartáveis HTTP/HTTPS distintas, sem formulários/logins/trabalho pendente ou redirecionamentos se possível; espere estabilizar. Não use sessão real de trabalho como laboratório.
- Para cada teste prepare uma seleção nova com Ctrl/Shift e clique; solte modificadores. Verifique que não há pendência antiga; cancele se necessário, confira ambas janelas (não force fechar). Não copie outro conteúdo durante a movimentação. Se um teste falhar, não cole pacote anterior por engano.
- Para preparar grupos, clique com botão direito numa aba e use criação de grupo nativa; defina título/cor, inclua membros e recolha/expanda conforme necessário. Clique e Ctrl+V no destino com a barra reconhecida. O popup só é diagnóstico ou fallback e não substitui a prova do teclado.

## Gate imediato TC-04R — K01–K11

Objetivo: detectar intermitência sob uso real, não só um caso isolado. Utilize abas fictícias descartáveis, URLs diferentes e seleção nova para cada ciclo. Conte sucessos/tentativas. Repetições podem ser distribuídas em sessões normais; nenhum delay obrigatório. Não use pacote antigo após cópia/recorte malsucedido. Confira status recente do popup ou badge antes da colagem; se suspeita de falha, recue e inspecione, não repita automaticamente.

| ID | Verificação dirigida | Aceitação |
|---|---|---|
| K01 | Iniciar 0.8.3 sem calibrar. Em duas janelas do mesmo perfil, faça 5 ciclos Ctrl+C/Ctrl+V, 2–3 abas selecionadas, clique em aba real na origem e no destino. Alterne maximizada/restaurada se possível. | 5/5 ciclos, quantidade/ordem corretas, origem intacta, nenhum erro startup/popup/travamento. Reportar quais modos testados. |
| K02 | Faça 5 ciclos copy/paste com clique no espaço vazio horizontal reconhecível; alterne centro vertical e borda ainda dentro da faixa de abas, sem controles/margens. Em origem, selecione abas antes do clique em vazio e confira seleção resultante; se o Chrome alterar seleção, use aba real para copiar e vazio para colar. | 5/5 no espaço realmente reconhecido/aba, contagem conforme seleção efetiva. Registrar local de falha (centro/borda/vazio). Não esperar que botão/omnibox/hover intercepte. Sempre exigir clique válido concluído, prazo único de 3 s sem depender do cursor, conforme K11. |
| K03 | 5 ciclos C/V com clique→atalho rápido, depois 5 com ritmo natural, soltando Ctrl/Shift normalmente após cada comando. Não coletar tempo manual fictício. Se quiser, faça 2 com Ctrl mantido para diagnóstico, separados dos obrigatórios, sem transferir dados reais. | 10/10 no uso suportado; sem repetir teclas/avisos. Se falha ao segurar Ctrl por >2s, registrar condição (cancelamento previsto, não prova de sucesso). |
| K04 | 5 ciclos copy entre dois perfis, Chrome normal com host instalado; clique real ou vazio reconhecido, compare resultado e logs. | 5/5, sem fechar originais, no destino pretendido, sem comando duplicado ou pacote em campo. |
| K05 | 3 ciclos Ctrl+X/V mesmo perfil + 3 entre perfis, incluindo pelo menos um grupo com duas abas selecionadas e uma não selecionada, e fixadas/comuns. Repetir G02 usando dois grupos homônimos/cores diferentes e destino homônimo. Se possível teste estado recolhido real; não inferir. | 6/6 movimentos seletivos válidos, origem fecha no recorte após salvar recuperação e clipboard; não selecionadas preservadas; G02 corretamente separado (relatar estados observados). Recusa legítima por mutação/perda guard é sucesso de segurança, mas a combinação operacional ainda demanda repetição válida. |
| K06 | Texto: copie/recorte/cole texto comum em campo de página e omnibox, depois mova cursor à barra **sem clicar nela**; repita 5 conjuntos. Clique na aba e depois campo; teste Ctrl+C/V/X de texto. Saia da barra sem clicar, aguarde mais de 3 s (somente teste negativo de expiração) e faça um teste com texto comum (fora da intenção contextual); não use pacote real. Em teste descartável, verifique que colagem contextual em blank com campo previamente focado não despeja pacote. | Todos textos nativos nos casos fora de intenção; sem interceptação indevida, nenhuma aba criada/fechada por texto. Mudança de janela/click durante envio cancela ou permanece nativo; não exigir movimento após ação que cancela guarda. Vazamento de pacote ou fechamento errado = falha crítica, suspender. |


| ID | Regressão dirigida ao gesto rápido (ciclo 024) | Aceitação |
|---|---|---|
| K07 | Em duas janelas normais, selecione 2–3 abas com Ctrl/Shift; solte clique e modificadores, mova o mouse logo na direção da outra janela enquanto aperta Ctrl+C; cursor deve sair da faixa antes ou durante o atalho, mas a origem permanece ativa até emissão. Solte Ctrl+C antes de clicar no destino. Clique na aba real ou vazio reconhecido no destino e mova cursor para fora enquanto aperta Ctrl+V. Faça 5 ciclos no mesmo perfil e 5 interperfil, alternando janela restaurada/maximizada e aba real/vazio conforme disponível. | 10/10 ciclos, ordem/quantidade e janela corretas, origem intacta, sem precisar estacionar mouse ou calibrar. Intenção clique verificável no Diagnóstico, mesmo quando saiu da faixa; não usar comandos internos/popup como substituto. Caso clipboard ainda em preparo, registrar recusa legítima, não contar como sucesso de fluidez. Se click/tecla ocorrer antes de mudança de foco e ainda falhar, anotar horário/etapa. |
| K08 | Execute a mesma sequência rápida com Ctrl+X e Ctrl+V: 3 movimentos locais e 3 entre perfis com abas descartáveis, incluindo as organizações e seleção parcial de K05. Pare se clipboard/status não corresponde ao recorte. | 6/6, origem fecha apenas IDs selecionados no recorte após recuperação gravada e origem revalidada, preserva grupos/fixadas e não selecionadas. Recusa por mutação/guard é segura, mas não conta como movimento concluído. Pode contar também K05 se todos critérios de K05/G02 foram verificados. |
| K09 | Realize 5 conjuntos de negativos: clique campo/omnibox e mova cursor rapidamente sobre a faixa (sem clicar), C/V/X texto; clique aba e imediatamente clique campo, C/V/X texto; clique aba, mova cursor para página sem clicar e aguarde >3 s antes de atalho sobre texto comum; clique/arraste aba e solte fora da faixa, não deve armar intenção; clique origem e altere foco antes de comando sem clique válido no destino. Use somente dados descartáveis e verifique ausência de abertura/fechamento pelo TabCopy; efeitos nativos do Chrome ao arrastar são distintos. Para modo manual salvo, somente se utilizado, confirme que apenas clique dentro da região salva arma intenção de 3 s; não calibrar só para teste. | Texto nativo nos casos sem intenção, nenhuma ativação por hover, intenção expirada inclusive sobre a faixa, novo clique/guard/foco invalidando, nenhum envio à janela errada. Caso real de clique na barra seguido de C/X/V em até 3 s sem novo foco de edição é intencionalmente contextual. 5/5 conjuntos; nos casos de foco/drag/expiração, verificar que o TabCopy não disparou ação mesmo que o Chrome não tenha campo de texto ativo. Anote limitações de layout. |
| K10 | 5 tentativas de cópia rápida com dois conjuntos distintos de URLs descartáveis A e B (sem recortar A): copie A validamente, selecione B, Ctrl+C seguido de mudança de janela e Ctrl+V no ritmo mais rápido natural. Inspecione conteúdo, popup e Diagnóstico. Sem provocar concorrência artificial em trabalho real. Se clipboard não publicado, não insistir: confira fonte e repita somente com novo clique após comprovação. | Em cada tentativa, apenas B abre ou há recusa segura explícita sem abrir A/fechar abas/colar pacote em campo. Nunca aceitar A como sucesso. Reportar B aberto /5, recusas seguras /5 e total falhas indevidas /5. Para homologar fluidez, exigidos K07–K08 sem recusa em situações válidas. Se cenário de sequência inalterada não ocorrer, registrar reteste do mecanismo como não observado; não afirmar que a condição foi reproduzida. |
| K11 | **Regra única do último clique** (ciclo 024; possível compartilhar ciclos válidos K07–K08): (a) clique válido na origem, mova cursor para página/fora da janela sem mudar foco, faça C/X aproximadamente após 2–2,8 s; para cada V clique separadamente na barra do destino, mova cursor e pressione V aproximadamente após 2–2,8 s. Teste C/V e X/V (local e interperfil quando possível), operação correta sem pausa obrigatória. (b) com dados comuns descartáveis, após clique válido espere >3,5 s e tente C, X e V, tanto mouse sobre abas quanto fora; sem operação TabCopy; confira Diagnóstico. (c) clique barra, depois campo de texto/omnibox ou fora da janela; volte cursor à barra **sem clicar** e teste os atalhos de texto em menos de 3 s; não deve aproveitar clique original. Em cada subteste prepare texto/clipboard comum e não use pacote de move. (d) depois de C ou X ou V, tente novo atalho sem novo clique (clipboard comum nos negativos), confira que não há segunda operação contextual; clique válido novamente e opere dentro da nova janela. | Cada um dos quatro subitens correto. C/X/V mesmo contrato e prazo próprio por clique, não entre origem e destino. Sem rearmar por hover, sem extensão dos 3 s sobre a faixa, qualquer clique inválido cancela imediatamente a intenção anterior, uso único, nenhuma abertura/remoção indevida. Se expiração resultar em ato do Chrome nativo, distinguir do TabCopy pelo log. Se campo na região superior ambígua absorver tecla durante prova, marcar ocorrência como falha de fluidez e investigar; não declarar aprovação por não ter movido abas. Contagem/condições por subitem. Se não usar modo manual, não calibrar apenas para teste. |

Não é necessário medir 3000 ms com cronômetro na utilização normal; a espera >3 s de K09/K11 é somente teste negativo, não delay obrigatório do produto. Durante mudança de janela, solte Ctrl e a letra antes de ativar o destino; o AHK não reencaminha ação a uma nova janela. O caso de soltura não amostrada a tempo, provider lento ou Chrome não confirmar clipboard é limitação a investigar, não autorização para fechar abas ou repetir automaticamente.

K01–K11 são ensaio prático amostral nas configurações do usuário, não garantia universal. Aprovação exige contagem sem inconsistência nos casos válidos, negativos corretos, nenhuma falha crítica. K10 é teste de proteção em uso natural: se não houver sequência antiga observável, registre a lacuna; não exigir indução destrutiva nem afirmar cobertura do cancelamento. A cobertura da condição precisa ser qualificada antes da distribuição. Se um caso falhar ou for não testado, envie IDs, razão e contagem. Sem necessidade de screenshots se passar; em falha, screenshot do Diagnóstico da bandeja e popup (mesma tentativa, sem URL privada). Ver [Reliability.md](Reliability.md). Critérios PRO futuros em [PRO-Spec.md](PRO-Spec.md).

### Formulário de retorno (atual)
```text
TabCopy 0.8.3 — Homologação TC-04R (K01–K11)
Aprovados:
Reprovados:
Não testados/parciais:
Contagens K01  /5 | K02  /5 | K03 rápido  /5, normal  /5 | K04  /5 | K05 local  /3, interperfil  /3 | K06  /5 conjuntos
K07 rápido local /5, interperfil /5 | K08 rápido local /3, interperfil /3 | K09 /5 conjuntos
K10 B aberto /5, recusa segura /5, falha indevida /5; condição de sequência antiga observada?
K11 a (2–2,8s C/X/V); b (>3,5s sobre e fora); c (clique inválido); d (uso único/novo clique):
G02 homônimos:
Observações (posição, ritmo, modo, perfil; etapa e diagnóstico se falhar):
```

## Critérios TC-04 — G01–G06 (histórico com reteste dirigido G02/K05)
| ID | Procedimento | Aceitação |
|---|---|---|
| G01 | Origem com 2 fixadas e 2 comuns; selecione uma ou mais de cada. Destino já tem fixadas e comuns. Ctrl+C, vá à outra janela, clique na barra, Ctrl+V. | Novas fixadas após as fixadas existentes; comuns ao fim; ordem relativa/contagem preservadas e todas originais intactas. |
| G02 | Crie dois grupos com mesmo nome mas cores distintas; destino contém grupo homônimo preexistente. Selecione membros de ambos mantendo organização capturável; compare título, cor, estado expandido/recolhido efetivamente no recorte/cópia (Chrome pode mudar estado ao selecionar). Ctrl+C/V em outra janela. | Dois novos grupos independentes; membros selecionados, propriedades e ordem preservados; nenhum grupo existente modificado. Se não for possível selecionar mantendo grupo recolhido, registre essa limitação; não declarar teste do estado recolhido aprovado por extrapolação. |
| G03 | Grupo expandido com 3 abas; selecione apenas 2, Ctrl+X; verifique que nenhuma fecha. Ctrl+V em outra janela do MESMO perfil. | Novo grupo com as duas e propriedades corretas; fechamento automático só das duas originais; membro não selecionado e grupo da origem preservados. |
| G04 | Na origem mista (fixadas + membros de grupo + comum não selecionada), selecione as fixadas e agrupadas e Ctrl+X. Cole noutro perfil com extensão de mesma versão em ambos e host autorizado. | Fixação/grupo/ordem no destino e fechamento automático seletivo após confirmação; aba não selecionada intacta, destino permanece ativo. |
| G05 | Ctrl+X em seleção organizada, antes de colar altere título/cor de grupo original OU fixação de uma original. Ctrl+V em outra janela. Se possível repita com o outro tipo de mutação e novo conjunto. | Nenhuma original deve fechar automaticamente. Conteúdo de destino pode ser aberto baseado no snapshot; não force conclusão manual. Registre quais mutações testou. Se fechar originárias, pare. |
| G06 | Após operação organizada, copie/cole abas comuns e mova seleção parcial, em janela normal/maximizada e restaurada quando possível, sem calibrar. Clique em campo de texto/endereço e teste Ctrl+C/V/X de texto comum, incluindo mover cursor sobre barra sem clicar. | Cópia preserva origem, move fecha apenas selecionadas após colar, ordem sem espera artificial; textos nativos, sem regressão de detecção, erros/avisos ou travamento perceptível. |

Os critérios originais G01–G06 permanecem. O resultado de 0.8.0 foi recebido e os aprovados históricos são preservados; G02 condicional e K01–K11 devem ser homologados nesta release. Se parte de um caso não for executada, informe parte comprovada e limitação; não presumir aprovação. Em G05 não induzir falhas destrutivas, não forçar conclusão manual. Em falhas de fechamento, confirmar ambas as janelas; se não selecionadas fecharam ou houve vazamento de pacote em campo, desativar AHK e suspender movimentação até correção.

## Diagnóstico e registro de falhas
- Teclado: logo após falha, bandeja > Diagnóstico: linhas C/V/X e últimos 12 eventos; Y relativo, modo e idade do clique em nativo quando havia snapshot; intenção clique no interceptado/aguardando. Se houver "clipboard ainda não confirmado ou alterado", verificar publicação da origem; não colar o pacote antigo. O cursor atual no menu não é a posição anterior. `não acionado` pode indicar evento não recebido; `nativo` sem intenção; `aguardando`/cancelado indicam fluxo pendente/rejeitado; `SendInput N/6` número de eventos inseridos não prova execução. Popup Último comando e Cópia devem refletir novo comando, não antigo. Na versão histórica era possível isolar com K/U/X físicos; na 0.9.3 use somente o popup como comparação. Marque o teste contextual como não aprovado se falhou.
- Cópia: copied/pasted; selection_invalid, clipboard_read_failed/write_failed, clipboard_invalid, move_receipt, paste_failed. Clipboard pode conter conteúdo anterior; não colar automaticamente.
- Move: prepared_native/local/manual informa preparo, closed_local/native/manual informa encerramento solicitado; local_guard_lost, destination_changed, source_changed, receipt_changed, source_refused, source_unavailable, source_uncertain, clipboard_changed, expired, same_window ou outras recusas. source_uncertain exige conferir ambos lados, sem retry. Código de diagnóstico é fixo, não prova total do estado.
- Não enviar URLs privadas, conteúdo da área de transferência, tokens, perfis/IDs de abas. Capture mensagens, condição da janela, etapa e versão; redija dados sensíveis.

## Regressões e cobertura de longo prazo
| IDs | Verificar quando houver impacto | Evidência histórica |
|---|---|---|
| H01–H05 | instalação em perfis, seleção não contígua e 20 abas, ordem/duplicatas, pacote inválido/URL interna, offscreen após idle e colagem repetida | 0.1 aceitos, H01 via popup devido conflito Vaultwarden; procedimentos exatos em History/Foundations/Testing-0.1.0.md |
| H06/H06a/H06b/H07/H07a | comandos internos e antiga calibração/atalhos auxiliares | procedimentos históricos superados; H06b reprovado/removido, não reintroduzir |
| H07b-C/V | selecionar 2–3, Ctrl+C e Ctrl+V entre janelas/perfis, texto não interferir, origem preservada na cópia; após movimento repetir | homologados 0.7.4 |
| H08/a/b/c/d | edição (texto + Ctrl+L/F6), hover não armar; expiração 3 s (desde 0.8.3; antigo 30 s arquivado), rolagem/novo clique, autorrepetição e mudança de janela | H08 aceito em 0.4.4, A03/A04 0.7.4; c/d sem confirmação específica recente |
| H09/H10 | redimensionar, DPI/monitores diversos; 20 abas sem sleep/fila de autorrepetição e repetição intencional após OK | alguns casos A02, mas H09/H10 não homologados individualmente; 20/500 simulados |
| H11/H12/H13 | iniciar sem erro, rolagem rápida sem avalanche de hotkeys, sem colisão Integer/Call na seleção | H11/H12 aceitos 0.4.4; H13 não teve resultado independente, 0.7.4 aprovada nos cenários testados |
| M01–M06 | preparar sem fechar, colar e confirmar manual apenas em cenário controlado, comprovante ausente/alterado bloqueia, URL original alterada, cancelar/mesma janela | 0.5 aceitos exceto M05; M05 aceito 0.6.2; M02 foi definido antes de fechamento automático, não esperar origem mantida após automático bem-sucedido |
| M07/M08/M10 | fechar seletivo automaticamente em outra janela/entre perfis, não fechar antes de confirmação, manter não selecionadas/cancelar | 0.6.2 aceitos, M07/M08 regressões 0.7.4 aceitas |
| M09 | sem host: mesmo perfil pode fechar com guard ativo; interperfil não fecha automaticamente, manual válido | não testado; opcional na rotina, qualificar contingência antes distribuição; não remover registro produtivo só para teste |
| A01–A04 | reinício sem calibrar, restaurada/maximizada/redimensionada, edição nativa e ambiguidade sem remoção | 0.7.4 aceitos nas configurações testadas |
| A05/A06 | ausência de atraso/aviso/travamento; persistência opcional e retorno ao auto | não receberam marcação independente recente; DPI/layout conforme disponibilidade |
| A07/A08 | área vazia reconhecida, campo previamente focado não recebe pacote | colagem em área vazia relatada funcionando 0.7.3; sem teste independente completo A07/A08 |
| P01–P03 | comparação idle e colagem típica CPU/memória, responsividade | aceitos qualitativamente 0.4.2; sem medição instrumental; Performance.md |
| B01–B06 | inventário/proveniência, matriz, licença/segurança, testes, homologação, decisão formal | B01–B03 estáticos concluídos; B04–B06 pendentes; ReferenceBenchmark.md, PRO-Spec.md |
| K01–K11 | reteste contextual dirigido com contagem | pendente 0.8.3, relatos qualitativos cadenciado 0.8.1 e melhora 0.8.2 sem contagem formal |
| PRO-E/I/U/X/S | novos fluxos de export/import, segurança, UX e testes | especificados, não implementados/testados |

Antes da distribuição: qualificação real de Windows 10/11 e arquiteturas oferecidas conforme disponibilidade, registro/remoção, reinício, sem host/perda de canal, DPI/monitor e desempenho; isolar qualquer limitação em matriz suportada, não afirmar compatibilidade não demonstrada. TC-05/06 devem definir testes específicos de navegador e compatibilidade antes da implementação.

## Testes automatizados — comandos e fronteiras
`npm test` na raiz (Node 22 originalmente, sem dependências npm; 24.24.0 nesta revisão), `node --check` para JS. Logs históricos e evidências em History/Evidence/ e History/Cycle-020/test-results.txt; log atual `test-results.txt`.
| Área | Arquivos de teste | O que efetivamente valida |
|---|---|---|
| Protocolo/janela/clipboard/worker | core.test.js, command-window.test.js, command-focus-race.test.js, background.test.js, copy-diagnostics.test.js | Mocks/unitários JS; formatos, destino, copy/paste, offscreen, diagnóstico |
| Concorrência/desempenho | performance.test.js | Simulação de 20/500 abas, serialização, não uso de delay, limite operacional/falhas; não mede máquina real |
| Move/guard | move.test.js, move-worker.test.js | Snapshot, recibo, seleção, revalidação, idempotência, falhas, integração simulada |
| Native | native-broker.test.js, native-worker.test.js | Mocks do canal; guard/confirmação local/interperfil, falhas e códigos |
| Organização | organization.test.js (mais casos em move/worker) | Protocolo 3, propriedades, ordem, grupos distintos, parcial, falhas e segurança, APIs simuladas |
| AHK | ahk-startup/intent/auto/caption/keyboard-routing/name-collision/tab-recognition/reliability/rapid-intent/last-click.test.js | Contratos estáticos do script; não executa AutoHotkey/Win32/UIA; SelfTest AHK ampliado, execução pendente Windows |
| Host | NativeHost/main_test.go, smoke.py | Go race/vet e dois processos locais reais, não Chrome/Windows; ver MAINTAINING |
| Chromium | organization-browser.py | Smoke específico: criação/fixação/grupos, homônimos isolados, seleção parcial, grupo existente, mutação do destino; **não** move/clipboard/host/teclado |
| Chromium legado | browser-smoke.py | Smoke copy/move local, clipboard API real, não Windows/AHK/native; exige revisão de opções de segurança antes de rodar (inclui --no-sandbox) |
| Integridade | Tools/Verify-Release.py + Tools/test_verify_release.py | ZIP/árvore, inventário e hashes, comparação com baseline, entradas inválidas; não executa produto |

Smoke organizado: em ambiente autorizado com Python + Playwright e Chromium de teste que permita extensões, `python Tests/organization-browser.py --chromium /caminho/do/chromium`; opcional `--headless`, ou Linux gráfico com Xvfb. Perfil descartável, páginas loopback, logs de fase; sem alterar política. A tentativa real 020 falhou antes das asserções (worker indisponível, política bloqueia extensões). Não repetir sem mudança legítima de infraestrutura. Sem validação real AHK/Chrome Windows pelo agente nesta revisão.
