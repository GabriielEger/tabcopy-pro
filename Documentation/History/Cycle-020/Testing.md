# Gate vigente — 0.4.2 (ciclo 006)
Histórico: H01–H05 aceitos em 0.1.0, H06a/H08 aceitos em 0.3.0, H11/H07a/H07b aceitos em 0.4.1. H06b reprovado em 0.4.1, substituído por H07b (atalho diagnóstico removido, não considerar aprovado). H08 reprovado em 0.4.1. H09/H10/P01–P03 ainda não testados. O teste do agente não substitui relatos de usuário.

| ID | Procedimento | Critério |
|---|---|---|
| H11 | Iniciar novo script | Sem erros; regressão focalizada |
| H07b | Calibrar, selecionar 3 abas centrais, Ctrl+C, trocar perfil, clicar aba central na faixa, Ctrl+V; repetir em janela | Ordem, quantidade e origem preservadas; nenhuma pausa artificial |
| H08a | Selecionar texto por clique/arraste na página, mover cursor sobre faixa sem clicar; Ctrl+C; colar em campo com cursor sobre faixa | Texto copiado/colado normalmente; não executar operação de abas |
| H08b | Clicar aba, Ctrl+L ou F6, digitar/selecionar texto; mover cursor sobre faixa e Ctrl+C/V | Edição nativa; não abrir abas |
| H08c | Clicar aba, deixar passar 30 s ou clicar texto/rolar; mover cursor sobre faixa | Intenção expirada/cancelada, Ctrl+C/V nativos. Clipboard comum com intenção ativa também cola normalmente |
| H08d | Clicar aba, Ctrl+C, repetir sem novo clique; segurar atalho durante envio; clicar outra janela durante envio | Uma operação por clique, sem duplicação por autorrepetição; novo clique permite repetir; não redirecionar operação |
| H09 | Redimensionar, maximizar/restaurar, monitor/DPI distintos se disponíveis | Contexto correto ou recusado sem calibração; não interceptar endereço/controles |
| H10 | Colar 20 abas leves | Ordem e contagem, sem pausas artificiais |
| P01 | Chrome idle sem/com extensão, AHK desligado | Sem travamento reproduzível atribuível à extensão |
| P02 | Chrome + AHK ativo, após clique e fora da intenção | Sem atraso/travamento atribuível ao AHK |
| P03 | Colar conjunto típico, se tolerável | Responsividade; não forçar congelamento |

H08 agrega H08a–d. Testar também Shift/Ctrl na seleção e Ctrl+X nativo. Prioridade: H11, H07b e H08a/b, depois H08c/d, H09/H10 e P01–P03. Se falhar, desative pela bandeja e use K/U. Diagnóstico pela bandeja, não por atalhos. H06b histórico permanece reprovado e não é gate vigente; não executar Ctrl+Alt+C/V. H07a histórico aceito, recalibrar por sessão. TC-03 condicionado à homologação contextual segura, não fechar abas. Linux não executa AHK, testes estáticos não validam InputHook/hotkeys em execução.

## Gate vigente 0.4.3 (substitui prioridade anterior)
H11, H08a/b e P01–P03 aprovados pelo usuário na 0.4.2; H07b reprovado, colagem contextual isolada aprovada. H07b-C: calibrar no centro, selecionar 3 abas com Shift e repetir com Ctrl, inclusive perto das bordas da faixa; Ctrl+C, conferir último comando copy-tabs no popup (sem clicar em Copiar) e colar no destino; ordem e quantidade corretas. H07b-V: copiar pelo popup, clicar aba central no destino e Ctrl+V; ordem e quantidade corretas. H08a/b: regressão focalizada de textos e endereço com cursor sobre abas; testar também digitar C/V simples após clicar aba. H11: iniciar sem erro. H08c/d, H09/H10 permanecem pendentes de verificação específica. P01–P03: aceitação qualitativa histórica, repetir somente se houver regressão perceptível. Nenhuma exclusão até gate TC-02. Se cópia falhar, enviar último comando do popup e último envio no menu Diagnóstico (não precisa de novo atalho).

## Gate vigente 0.4.4
H12: com script ativo, rolar rapidamente em página e em outro aplicativo, antes e após clicar na barra de abas; verificar ausência de aviso de excesso de hotkeys e rolagem nativa. Não insistir se aviso reaparecer: No e sair do script. H07b-C/V: selecionar abas e copiar/colar perto da borda superior/inferior da faixa calibrada; conferir ordem. H08: clicar aba, depois Ctrl+C/V fora da faixa; voltar cursor para faixa sem novo clique e confirmar edição nativa. H11: iniciar sem erros. H09/H10 continuam pendentes se não confirmados; desempenho anterior qualitativamente aceito, reavaliar diante de regressão. Testes estáticos não reproduzem rajadas reais do Windows.

## Gate vigente 0.5.0 — TC-03 etapa 1
H12/H07b-C/H07b-V/H08/H11 aceitos na 0.4.4 pelo usuário, não repetir toda a bateria. Use abas descartáveis e salve dados antes de testar.

| ID | Procedimento | Critério |
|---|---|---|
| M01 | Selecionar 2–3 abas descartáveis e Ctrl+X | Pacote preparado; nenhuma aba fechada |
| M02 | Outra janela do mesmo perfil, clique na faixa e Ctrl+V | Todas abertas em ordem sem delay; origem mantida até confirmação |
| M03 | Repetir M01/M02 em outro perfil atualizado; conferir destino, retornar à origem, marcar caixa e concluir | Somente originais selecionadas fechadas; outras mantidas |
| M04 | Antes de colar, tentar concluir; depois recortar/colar e substituir clipboard por texto antes de concluir | Nenhuma aba fechada; mensagem de bloqueio |
| M05 | Recortar/colar, navegar uma original para outra URL ou mover para outra janela, tentar concluir | Nenhuma aba fechada; revalidação bloqueia |
| M06 | Recortar e cancelar; ou colar na própria janela de origem | Nenhuma aba fechada; mesma janela rejeitada |
| H07b-C/V | Uma cópia/colagem normal entre perfis | Origem preservada |
| H08 | Ctrl+X/C/V em texto, inclusive com cursor na faixa após editar | Edição nativa |
| H11 | Iniciar script | Sem erro |

Falha parcial de criação, comprovante ausente/incompatível, expiração, replay, origem alterada e remoção parcial são exercitados por simulações; não force falhas destrutivas no navegador real. Se houver regressão P01–P03 ou H12, registrar. M01–M06 não homologam fechamento automático (não implementado). TC-03 ainda aberto.

## Gate vigente — ciclo 010 / 0.6.0
Relato usuário 0.5.0: M01/M02/M03/M04/M06/H07b-C/V/H08/H11 aprovados, M05 não testado. Não repetir integralmente os gates antigos. Instalar host conforme README, verificar IDs, recarregar extensão em todos os perfis. Usar abas descartáveis; sem formulários/trabalho pendente.

| ID | Procedimento | Critério |
|---|---|---|
| M07 | Ctrl+X em 2–3 abas, clicar outra janela do mesmo perfil, Ctrl+V | Nada fecha no recorte; destino abre em ordem sem delay; originais fecham automaticamente sem confirmação/retorno. |
| M08 | Repetir entre perfis diferentes autorizados no host | Mesmo comportamento, janela destino permanece ativa. |
| M05 | Recortar, navegar uma aba original para outro URL antes de colar; colar no destino | Nenhuma original é fechada automaticamente; conclusão manual também bloqueada pela URL alterada. |
| M09 | Testar em ambiente sem registro de host (remover registro com Chrome fechado e recarregar, reinstalar após teste) | Cópia continua disponível, Ctrl+X/V não fecha originais automaticamente, conclusão explícita possível se comprovante válido. |
| M10 | Recortar apenas 2 de 3 abas; conferir que originais selecionadas fecham e a não selecionada permanece; depois testar recorte sem colar e cancelamento | Não fecha abas não selecionadas, nem fecha antes de confirmação de destino; cancelamento preserva originais. |
| H07b-C/V, H08, H11 | Cópia comum, edição de textos e inicialização | Originais preservadas em cópia, texto normal, sem erros; sem travamentos perceptíveis. |

Se mensagem de fechamento não confirmado, confira origem e destino sem repetir automaticamente. Se host falhar, registrar mensagem do popup e IDs (não enviar URLs). H09/H10 e diagnóstico instrumental de desempenho permanecem não confirmados especificamente; desempenho aceito qualitativamente pelo usuário anteriormente. TC-03 não concluída até gate operacional, incluindo M05. Testes Go e JS no Linux não substituem Windows; não declarar fechamento real testado. Antes da distribuição final, testar instalação/remoção em Windows x64/x86/ARM64 conforme disponibilidade, perda de canal durante transferência e encerramento forçado, avaliar toolchain suportada/assinatura.

## R1 — gates futuros, sem alterar o gate 0.6.0
TC-03A: A01 iniciar em instalação limpa e após reinício sem calibração obrigatória; A02 copiar/colar/mover em janelas maximizada/restaurada, diferentes DPI e monitores suportados; A03 editar texto e endereço com cursor sobre a barra; A04 contexto ambíguo/falha da detecção libera atalhos nativos e não fecha abas; A05 ausência de regressão perceptível de CPU, memória e excesso de hotkeys; A06 fallback manual opcional. Persistência isolada não encerra TC-03A. Homologar no Windows.
TC-04A: B01 inventário e proveniência de referências; B02 matriz de lacunas e priorização; B03 verificação de licenças e segurança antes da incorporação; B04 testes de cada recurso aprovado e regressão de Ctrl+C/V/X, ordem, duplicatas, grupos/fixação e segurança de transferência; B05 comparação de desempenho e usabilidade, sem pausas artificiais; B06 decisão registrada para cada candidato, integração dos essenciais ou adiamento justificado. Critérios detalhados em ReferenceBenchmark.md. Nenhum destes novos testes foi executado; são critérios futuros.


## Gate vigente — ciclo 012 / 0.6.1 (substitui gate 0.6.0)
Relato usuário: M07 reprovado; M08/H07b-C/V/H08/H11 marcados aprovados; M05/M09/M10 não testados. Observação geral de não fechamento não discrimina os cenários, então confirmar M08 se aplicável. Testar com abas descartáveis HTTP/HTTPS, sem trabalho/formulários, não fixadas e fora de grupos. Atualizar extensão para 0.6.1 em todos os perfis, sem alterar AHK/host se IDs mantidos. Não repetir bateria de teclado já homologada; observar regressão.

| ID | Procedimento | Critério |
|---|---|---|
| M07 | 3 abas descartáveis na origem; selecionar só 2, Ctrl+X; clicar barra de outra janela do MESMO perfil e Ctrl+V | Origem não fecha no recorte; destino recebe as 2 em ordem; somente as duas originais selecionadas fecham sem popup; a terceira fica aberta. Popup do destino: closed_local. |
| M08 | Se a observação de 0.6.0 também se aplica a perfis, repetir em outro perfil autorizado | Originais selecionadas fecham; destino permanece ativo; closed_native. |
| M05 | Ctrl+X, alterar URL de uma original, clicar barra do destino e Ctrl+V | Nenhuma original fecha automaticamente; nunca forçar fallback manual. |
| M10 | Observar seletividade em M07, e recorte sem colar/cancelamento | Não selecionadas preservadas, nada fecha no recorte ou cancelamento. |
| M09 | Opcionalmente testar sem host, apenas em ambiente controlado; restaurar registro depois | Mesmo perfil pode concluir com guard ativo; se worker suspender, não fecha. Entre perfis, sem confirmação nativa não fecha automaticamente. Fallback explícito apenas se pendência/comprovante válidos. |

Se falhar, abrir popup do destino e enviar texto `Transferência:` (código fixo) e último comando; entre perfis também da origem. Não enviar IDs de abas, URLs nem tokens. `destination_changed` pode indicar redirecionamento/aba desaparecida ou movida; `local_guard_lost` indica autorização local perdida por evento de origem/reinício; `source_changed` ou `receipt_changed` indica revalidação recusada; `source_uncertain` exige conferir ambas as janelas sem repetir. M05/M10 simulados não equivalem a aprovação Windows. TC-03 permanece aberta até confirmação operacional dos caminhos automáticos e segurança. H07b-C/V e H08/H11 aprovados anteriormente; repetir somente se notar regressão. P01–P03 qualitativamente aceitos anteriormente, sem medição instrumental nova. TC-03A e TC-04A seguem critérios R1. M09 é teste opcional de contingência; não desinstalar host só para testar se desnecessário.


## Ciclo 013 — 0.6.2
Gate Windows do ciclo 012 permanece vigente, sem novos resultados do usuário. Testes adicionais simulados: pacote local adulterado rejeitado antes de criar; destino alterado durante revalidação de origem impede fechamento; destino removido durante consumo da pendência impede fechamento. 85 testes Node aprovados. Smoke real Linux atualizado (perfil temporário, páginas locais, cópia e movimentação seletiva); tentativa inconclusiva por limite de execução, sem asserção concluída. Para repetir: `xvfb-run -a python Tests/browser-smoke.py` com Chromium e Playwright. Não representa homologação Windows. Não repetir todos os testes anteriores; focar M07/M08/M05/M10 com abas descartáveis e coletar o código do popup se falhar.


## Gate vigente — ciclo 014 / 0.7.0
Homologação informada 0.6.2: M07/M08/M05/M10 aprovados; M09 não executado. TC-03 concluída com esse relato. Regressão H07b-C/V relatada; corrigir contexto e verificar copy/clipboard. Não repetir toda a homologação antiga. Testar inicialmente com abas descartáveis HTTP/HTTPS não agrupadas/não fixadas. Não calibrar de início; limpar calibrações salvas se houver.

| ID | Procedimento | Critério |
|---|---|---|
| A01 / H11 | Encerrar script antigo, iniciar 0.7.0 sem Ctrl+Alt+T; fechar/reabrir script | Inicia sem erros, reconhece abas automaticamente, não exige calibração. |
| H07b-C/V | Selecionar 2–3 abas, Ctrl+C, clicar em aba de outra janela/perfil e Ctrl+V; repetir após um Ctrl+X/V bem-sucedido | Cópia abre somente novas abas em ordem; não fecha originais; sem delay artificial. |
| A02 | Repetir cópia em janelas restauradas, maximizadas e após redimensionar; monitor/DPI distintos se disponíveis | Detecta cada geometria por clique, sem recalibração. Registrar limitações. |
| A03 / H08 | Selecionar texto e mover cursor sobre abas, Ctrl+C/V/X; repetir com barra de endereços e Ctrl+L | Edição convencional nativa; hover sozinho não arma operação. |
| A04 | Clique no botão +, controles do navegador, campo de endereço e região não reconhecida; usar atalhos normais com abas descartáveis | Não interpretar controles/texto como aba; contexto ambíguo libera atalhos nativos; nunca fecha por ambiguidade. |
| M07/M08 (regressão focalizada) | Mover apenas 2 de 3 abas com Ctrl+X/V em outra janela/perfil sem calibração | A origem não fecha no recorte; após colar, apenas as duas originais fecham, preservando a terceira. |
| A05 | Uso cotidiano, rolagem rápida, seleção em lote e colagem típica | Sem popup de hotkeys, atrasos/travamentos perceptíveis; comparar caso haja regressão com Performance.md. |
| A06 | Opcionalmente usar Ctrl+Alt+T para uma configuração específica, reiniciar script e testar; depois Limpar calibrações | Fallback salvo funciona após reinício; retorno ao automático; não se confunde com aprovação A01/A02. |

A01–A06 permanecem pendentes de Windows. Se falhar, não repetir automaticamente movimentação. Verificar clipboard/popup antes de colar após cópia malsucedida. Enviar Detecção/último envio da bandeja e Último comando/Cópia do popup, sem URLs ou conteúdo do clipboard. Teste direto K/U apenas se precisar isolar acionamento interno. Se M07/M08 falhar, enviar código Transferência. Tests/ahk-auto.test.js é estático; SelfTest geométrico no AHK não foi executado em Linux. Nenhuma execução real de UIA, AHK ou Chrome Windows neste ciclo.


## Ciclo 015 — 0.7.1 (vigente)
Novo gate H13: iniciar AHK 0.7.1, clicar numa aba e selecionar múltiplas abas com Ctrl/Shift sem erro Integer/Call; repetir maximizada e restaurada. Depois executar os gates do ciclo 014. Novos testes estáticos verificam colisão de nomes e chamada de prefiltro; autoteste AHK chama prefiltro, mas não executado neste ambiente Linux.


## Gate focalizado — ciclo 016 / 0.7.2 (vigente)
Sem calibração inicialmente; se houver calibração salva, limpe pelo menu. Use páginas descartáveis HTTP/HTTPS, não fixadas nem agrupadas.

| ID | Procedimento e critério |
|---|---|
| A07 | Copiar 2 abas, clicar no espaço vazio central à direita da última aba na outra janela e Ctrl+V: abre em ordem, mantém originais. Repetir em janela restaurada e maximizada; também testar Ctrl+C após clique vazio, com seleção preservada pelo Chrome. |
| A08 | No destino, deixar campo de pesquisa/texto com foco, clicar espaço vazio da barra e Ctrl+V com pacote válido: abre abas; não insere pacote no campo. Se intenção interceptada e perdida, cancela sem reenviar pacote. |
| H07b-C/V | Repetir em aba real, inclusive após movimentação. |
| M07/M08 | Ctrl+X em seleção de duas de três abas, Ctrl+V na área vazia ou aba real em outra janela/perfil; fechamento seletivo só após colar. Se falhar, não repetir com clipboard antigo. |
| A03/A04 | Clicar no campo de texto/barra de endereços, usar Ctrl+C/V/X com texto comum; edição nativa. Clicar em controles e verificar que não são reconhecidos como abas. |
| A02/A05 | Repetir restaurada/maximizada, redimensionar, testar responsividade e ausência de erros. |

Se Ctrl+X falhar, consultar Diagnóstico da bandeja (Detecção, último envio cut, 6/6 não comprova chegada), e popup (atalho Recortar, Último comando, Transferência). Se Recortar não atribuído ou diferente, corrigir em chrome://extensions/shortcuts e, se necessário, menu Configurar atalhos internos (três letras distintas). Não alterar K/U se já corretos. Nenhuma URL/token/clipboard em relatos. Se vazio não funcionar, informar Detecção e usar aba real ou popup como contingência. A07/A08 são novos testes práticos; 101 testes Node (95 anteriores + seis estáticos) não equivalem a execução AHK/UIA.

## Gate focalizado — ciclo 017 / 0.7.3 (vigente)
Use abas descartáveis, sem grupos/fixação; antes da operação verifique que não há transferência antiga pendente. Não recalibre inicialmente e não use os comandos internos como fluxo cotidiano. K/X já foram confirmados pelo usuário. Prioridade: confirmar H07b-C e M07/M08 com os atalhos reais; não confundir colagem de pacote anterior com cópia aprovada.

| ID | Procedimento e critério |
|---|---|
| H07b-C | Selecione duas abas, Ctrl+C (sem Shift), verifique Cópia: copied/último comando no popup; outra janela, Ctrl+V, ordem correta e originais abertas. Repetir logo após clique e após pequena movimentação horizontal na barra. |
| M07/M08 | Selecionar duas de três descartáveis, Ctrl+X (sem Shift), confirmar preparo no popup sem fechar; Ctrl+V em outra janela do mesmo perfil e depois em outro perfil, somente as selecionadas fecham. Não reutilizar clipboard se recorte não preparou transação. |
| A07/A08 | Colar em espaço vazio com campo de texto anteriormente focado; abre abas sem inserir pacote no campo. |
| A01/A02 | Reiniciar sem calibrar; repetir em janela maximizada e restaurada. |
| A03/A04 | Clique em campo de texto/endereços e use texto comum com Ctrl+C/V/X; permanecem nativos. Teste mudar janela ou clicar fora antes de comando. |
| A05 | Uso normal/rolagem rápida, sem erros, popups de excesso de hotkeys ou atraso perceptível. |

Se falhar, consulte Diagnóstico na bandeja imediatamente: Detecção e último envio (nativo, aguardando, cancelado, SendInput N/6); depois Último comando/Cópia/Transferência no popup. Não envie URLs/tokens/conteúdo do clipboard. 6/6 confirma inserção no Windows, não recebimento no Chrome. AHK não executado neste ambiente; 107 testes Node, incluindo seis verificações estáticas novas. A06 contingência opcional conforme roteiro anterior; pendente se necessária. TC-03A não concluída até homologação.

## Gate focalizado — ciclo 018 / 0.7.4 (vigente)
Não repetir comandos internos K/X: usuário já confirmou. Use abas descartáveis HTTP/HTTPS não fixadas/agrupadas e confirme ausência de pendência antiga. Reinicie AHK 0.7.4 sem calibrar. Se falhar, **antes de repetir o comando ou colar**, abra Diagnóstico na bandeja do Windows e envie captura das linhas C/V/X e Detecção; o estado de cada tecla é independente. A linha `não acionado` pode significar evento não recebido, `nativo` aponta ausência de intenção válida, `cancelado` indica captura sem envio, `SendInput 6/6` confirma inserção de eventos, não recepção Chrome. Confira também Último comando/Cópia ou Transferência no popup sem expor URLs/clipboard.

| ID | Procedimento e critério |
|---|---|
| H07b-C | Clique/selecione duas abas reais, solte os modificadores, pressione Ctrl+C (sem Shift), confira no popup o novo comando de cópia. Só então cole no destino e verifique novas abas e origem preservada. Repetir com Ctrl mantido durante seleção e depois C, soltando tudo. |
| M07/M08 | Ctrl+X sem Shift prepara seleção de duas de três abas, não fecha nada; confirme novo preparo no popup antes de colar. Ctrl+V em outra janela e outro perfil: só as selecionadas fecham. |
| A07/A08/H07b-V | Após cópia válida, Ctrl+V no espaço vazio/aba real de destino com campo de texto anteriormente focado; não insere pacote em texto. |
| A01/A02 | Reiniciar sem calibração; repetir maximizada e restaurada, após redimensionar. |
| A03/A04 | Clique em campo de texto/endereços, teste Ctrl+C/V/X convencional; hover sobre abas sozinho não arma. |
| A05 | Ausência de atrasos, avisos ou travamentos perceptíveis. |

A06 opcional conforme roteiro anterior. 113 testes Node aprovados, seis novos estáticos; não substituem o AHK real, a API UIA, Windows ou homologação Chrome. Se persistir, usar evidência por tecla para isolar ponto de falha antes de outra mudança heurística. Não reutilizar conteúdo de clipboard anterior.

## Gate focalizado — ciclo 019 / 0.8.0 (vigente)
Usuário aprovou H07b-C, H07b-V, M07/M08, A03/A04, A01/A02 na 0.7.4, sem observações; não repetir bateria completa. A05/A06 não receberam nova marcação independente. Atualizar extensão em todos os perfis, manter AHK/host e testar inicialmente com abas HTTP/HTTPS descartáveis. Salvar trabalhos. Não copiar outro conteúdo entre Ctrl+X e Ctrl+V.
| ID | Procedimento / aceitação |
|---|---|
| G01 | Copiar seleção mista de fixadas/comuns para janela que já contém fixadas: novas fixadas depois das existentes, comuns ao fim, ordem relativa e originais preservadas. |
| G02 | Copiar abas de dois grupos (inclusive mesmo nome), com cores e estado distintos; novos grupos independentes, sem alterar os existentes. Conferir título, cor, membros e estado capturado no momento do comando. |
| G03 | Selecionar somente parte de um grupo expandido e mover entre janelas do mesmo perfil: somente selecionadas fecham, grupo original e membros não selecionados permanecem. |
| G04 | Mover conjunto misto de fixadas e agrupadas entre perfis: organização reconstruída e fechamento automático somente após confirmação; ambas extensões 0.8.0. |
| G05 | Após Ctrl+X, alterar cor/nome ou fixação de uma original; colar no destino. Originais devem permanecer abertas; não forçar conclusão. |
| G06 | Copiar/colar e mover abas comuns após operação organizada; edição de textos permanece nativa; sem calibração ou novos atrasos perceptíveis. |
13 novos testes simulados cobrem captura, fixação, grupos distintos, seleção parcial, ordem, metadados inválidos, transferência local/interperfil, falha de grupo, mutações, autorização e receipt, além de revalidação após consumo. Node 126/126. Smoke real `timeout 35s xvfb-run -a python Tests/organization-browser.py`: timeout antes de asserções, inconclusivo. Não equivale à homologação real Windows.

## Gate vigente — ciclo 020 / 0.8.0 revisão de validação R1
O gate G01–G06 do ciclo 019 acima permanece obrigatório e não foi homologado. Se já utiliza 0.8.0, não reinstale nada. Use abas descartáveis HTTP/HTTPS; prepare grupos e fixadas em origem/destino, sem navegação pendente. Execute G01/G02 (cópia mantém origem), G03 (mover seleção parcial), G04 (mover entre perfis), G05 (mudança de cor/nome/fixação após Ctrl+X deve preservar originais) e G06 (regressão abas comuns/textos). Se falhar, relate ID e mensagens Cópia/Transferência do popup; não envie URLs/clipboard e não force fechamento.
Smoke revisado: `python Tests/organization-browser.py --chromium /caminho/do/chromium` (Linux com Xvfb; Windows com Python/Playwright e Chromium de teste que permita carregar extensões). `--headless` é opcional; não testa AHK/UIA ou atalhos físicos. Perfil descartável, páginas de loopback, não altera política. Requer instalação de dependências somente para quem executar este smoke, não para uso normal. Verifica API de criação/fixação/grupos, dois grupos homônimos, membros selecionados, isolamento de grupo existente e rejeição de alteração do destino; não executa protocolo de movimentação, clipboard nem host. Logs distinguem startup, extensão e asserção. Em ambiente de desenvolvimento: política bloqueia extensões, timeout na fase extension-worker, sem asserções. Não repetir o mesmo teste neste ambiente sem mudança legítima de infraestrutura. 126 Node aprovados novamente.
