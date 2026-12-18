# Investigação de desempenho — ciclo 002

Relato: travamentos percebidos após instalar 0.1.0, inclusive desempenho ruim; causalidade ainda não isolada. Auditoria de código: sem timers recorrentes, scripts de conteúdo ou leitura contínua de clipboard; worker/eventos são sob demanda. Offscreen ficava aberto por tempo indeterminado após operação (CLIPBOARD não tem limite automático de 30 s documentado para AUDIO_PLAYBACK). Fila permitia acúmulo de comandos. Criação sequencial de abas não significa carregamento sequencial de páginas: renderizadores podem iniciar em rajada e outras extensões podem reagir a cada página.

Medidas 0.2.0: fechar offscreen imediatamente inclusive na falha, rejeitar comandos simultâneos, espaçar criação (250 ms, 750 ms após cada 4), limite operacional 240 s, logs temporais locais sem URLs. Para 20 abas são 6,75 s de pausas planejadas; 500 são 186,75 s. Não são tempos reais medidos; somam-se chamadas, clipboard e eventuais atrasos de navegador. Páginas pesadas ainda podem carregar em paralelo. O limite 240 s não interrompe chamada API em voo. Limitar espera contextual do hook a 100 ms e tentativas de acesso ao clipboard ocupado a 150 ms; ambos não garantem latência fim a fim. Não ativar UIA nem flags de acessibilidade: preferir região calibrada. Não alterar configurações de memória do Chrome sem evidência.

## Comparação A/B no Windows
1. Salvar trabalho. Manter conjunto idêntico de abas/perfis e demais extensões; não abrir DevTools durante teste idle (pode manter worker vivo). Em Chrome, Shift+Esc abre gerenciador de tarefas: observar TabCopy, GPU, abas, outras extensões e processos com CPU/memória altas. Se o offscreen aparecer durante uso, deve desaparecer ao concluir. Não usar nomes/URLs privados em relatos.
2. Executar 60 s de medição após estabilização, com extensão desativada em todos perfis e AHK encerrado (P01 controle). Ativar extensão 0.4.0 e repetir (P01), depois AHK calibrado/ativo (P02). Repetir na ordem inversa se resultados divergirem; pelo menos duas amostras comparáveis por condição são desejáveis. Se problema ocorrer imediatamente, parar teste e desativar extensão/script.
3. P03: executar amostra com mesma lista de 20 páginas e mesma janela de destino, sem alterar conjunto de origem. Iniciar medição antes de colar; registrar instante da colagem, duração até OK e responsividade. Fechar somente abas de teste ao concluir. Opcional comparar 0.1.0 se não provocar congelamento. Usar páginas leves primeiro; não forçar 500 abas nem reproduzir congelamento severo.
4. CSV: abrir PowerShell na raiz extraída e executar `powershell.exe -NoProfile -File ".\Tools\Measure-Chrome.ps1" -Label "P01-controle" -Seconds 60 -Output ".\P01-controle.csv"`. Repetir com nome/label diferentes (não sobrescreve). Se política bloquear, usar gerenciadores de tarefas em vez de alterar política corporativa. Script é opcional; não executa em segundo plano nem envia dados. PowerShell não homologado neste ambiente.
5. Comparar CPUPercentMachine (percentual da máquina para todos chrome.exe), PrivateMiB (memória privada comprometida aproximada) e WorkingSetMiB (soma, pode contar páginas compartilhadas mais de uma vez). CPU é aproximação amostrada; processos nascidos/mortos entre amostras podem subestimar picos. Não isola a extensão sozinho. Compare o gerenciador de tarefas do Chrome e a percepção de latência. Nenhum limiar universal de CPU/memória; critério principal é ausência de travamento reproduzível e ausência de crescimento sustentado atribuível ao TabCopy.

Se continuar travando com extensão desativada, investigar abas, outras extensões, GPU, memória disponível e disco. Se apenas com extensão, verificar documento offscreen residual, versão Chrome, contagem de perfis e momento do travamento (idle, copiar, colar, após colar). Se apenas AHK, desativar pelo menu e relatar latência/contexto. Se durante colagem, investigar páginas e recursos do navegador; não reintroduzir pausas contra a decisão expressa do usuário.

## Ciclo 003
P01–P03 não executados pelo usuário em 0.2.0. Mantidas as mitigações existentes; diagnóstico de atalhos é acionado sob demanda e usa estado pequeno em memória, sem novo polling. Não há resultado de benchmark ou prova de redução de travamentos. Priorizar teste com poucas abas, depois P01–P03. Se persistir travamento, comparar condições conforme roteiro acima; não atribuir causalidade sem evidência.

## Ciclo 004 — decisão vigente
Usuário solicitou retirar integralmente a cadência de abertura. Pausas planejadas de 6,75 s para 20 abas e 186,75 s para 500 removidas; chamadas sequenciais sem sleep e sem esperar carregamento. Mantidos offscreen, single-flight e limite operacional. P01–P03 ainda não executados; a remoção das pausas pode aumentar picos de carregamento, não é prova de redução de travamento. AHK reescrito sem polling/UIA, com Win32 SendInput após soltura de teclas. Nenhum benchmark novo.

## Ciclo 007
Usuário aprovou P01–P03 qualitativamente na 0.4.2. Não houve medição de CPU/memória. Preservadas abertura sem pausas e limpeza offscreen; sem monitoramento contínuo adicional. Reabrir investigação de desempenho se houver regressão.

## Incidente 0.4.3
Aviso AHK 71 hotkeys/468 ms relatado. Hooks globais de rolagem eram fonte plausível de carga; restringidos na 0.4.4. Não foi medida a frequência real de eventos após a correção nem confirmada a causa específica.


## Ciclo 014 — custo do reconhecimento UIA
P01–P03 foram aceitos qualitativamente pelo usuário na 0.4.2; não há nova medição instrumental. UIA é nova dependência do Windows e pode ter custo de primeira consulta ou habilitar acessibilidade por comportamento do provedor. O TabCopy não força acessibilidade, não enumera páginas, não realiza polling ou UIA dentro de #HotIf. Consultas limitadas ao clique na região candidata, com orçamento suave de 750 ms, timeouts solicitados de 250 ms, limites de profundidade; não é garantia de limite total COM. Se houver atraso/travamento, desative AHK e compare; para contingência, calibre manualmente e salve naquela configuração para dispensar UIA. A05 requer responsividade Windows. Não declarar ganho de desempenho sem evidência.


## Ciclo 016
Hit-test nativo sob demanda no clique, timeout solicitado de 50 ms; se confirmado, dispensa a consulta UIA naquele clique. Se não confirmar, UIA conserva seus limites suaves anteriores. Não há chamadas nativas novas de detecção em #HotIf, timers ou polling. O tempo real e a possibilidade de expiração de #HotIf durante COM permanecem pendentes de teste Windows. Nenhuma mudança na cadência de criação de abas.

## Ciclo 017
Roteamento de teclado evita repetir Context completo (consulta de monitor, fullscreen e cursor físico) para a intenção já confirmada; usa janela, geometria cliente, DPI/modo e posição normalizada. Se C/V/X interromper detecção em andamento, guarda uma única solicitação e retorna ao detector, sem polling, timers ou espera adicional programada. Pode haver atraso do reconhecimento UIA, que não tem deadline absoluto; Hook timeout ainda pode deixar passar eventos. Nenhum benchmark Windows realizado. A05 pendente.

## Ciclo 018
A prefiltragem do mouse evita duplicar o Context completo em #HotIf e no handler. Agora cliques normais no Chrome ativo/hovered podem executar Context uma vez (antes a geometria era verificada pelo predicado); só candidatos superiores consultam UIA. RawView pode ampliar o custo de ancestralidade (até 16 elementos) e CompareElements acrescenta chamadas, com orçamento suave de 750 ms; nenhuma garantia de deadline COM. O diagnóstico pass-through de C/V/X executa apenas com TabCopy habilitado no Chrome; sem conteúdo armazenado, sem consulta periódica. Limites de taxa do AHK continuam originais; A05 requer teste real Windows. Nenhum ganho de latência foi medido. Cadência de criação das abas inalterada.

## Ciclo 019 — organização
Criação permanece sequencial sem pausa artificial. Captura consulta cada grupo de origem uma vez; criação de grupo e atualização uma vez por grupo de destino, além das verificações de propriedades e membros. Operações organizadas têm overhead adicional de chamadas API proporcional à quantidade de abas/grupos; não se confunde com delay programado. Caminho comum preservado. AHK e host inalterados. Testes simulados de 20/500 abas anteriores aprovados; não há medição nova Windows. Smoke Chromium inconclusivo.
