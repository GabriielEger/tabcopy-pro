# Desempenho — estado e ensaios vigentes

P01–P03 foram aceitos qualitativamente pelo usuário para 0.4.2. Não houve benchmark instrumental contemporâneo, nem prova de redução de CPU/memória. A05 permanece sem marcação independente recente. Os travamentos de 0.1.0 e aviso 0.4.3 não tiveram causa raiz operacional comprovada. Histórico completo: History/Cycle-020/Performance.md.

## Contratos de projeto
- Sem polling ocioso, serviço externo ou processo host residente; worker/eventos e clipboard offscreen sob demanda. Offscreen fechado no finally; falha de cleanup é registrada. Single-flight rejeita comandos simultâneos.
- Abertura em sequência, **sem pausas artificiais**. Em 0.2.0 havia 250 ms e 750 ms por 4 abas, 6,75 s para 20 e 186,75 s para 500 (pausas planejadas, não latência medida); removido em 0.4.0 por solicitação do usuário. Não restaurar essa cadência. Criação não é carregamento; páginas podem carregar concomitantemente.
- Limite operacional 240 s não interrompe uma API em voo. 20/500 simulados verificam ordem e ausência de concorrência/pausas; não são benchmark real.
- AHK: contexto pré-filtrado, hit-test 50 ms, UIA apenas após clique quando necessário, timeouts COM 250 ms e orçamento suave 750 ms; RawView até 16 níveis e comparação de raiz. Sem deadline absoluto. Nenhum UIA no #HotIf, nenhuma acessibilidade forçada. Registro fixo por tecla, sem conteúdo. Hooks auxiliares restritos a cancelamento; não desativar aviso de hotkeys.
- Organização: consulta por grupo de origem, criação/update por grupo e validações adicionais de membros/propriedades; overhead proporcional ao número de abas/grupos, não delay programado.

## P01–P03 / A05 — procedimento A/B se houver regressão ou na qualificação final
1. Salve trabalho. Use conjunto de abas/perfis e extensões comparável, páginas de teste leves; não abra DevTools no idle (pode manter worker vivo). Chrome Shift+Esc: observar TabCopy/offscreen, GPU, abas, demais extensões, CPU e memória. Offscreen deve desaparecer após operação normal.
2. P01: após estabilização, medir 60 s de Chrome com TabCopy desativado em todos perfis e AHK encerrado (controle); repetir com extensão ativa e AHK encerrado.
3. P02: repetir com AHK ativo em automático, sem calibração; testar edição normal e responsividade. Repetir amostras em ordem inversa se divergirem, pelo menos duas condições comparáveis. A05 inclui uso/rolagem rápida, sem popup/lag; pare se houver alerta ou congelamento.
4. P03: copiar/colar a mesma seleção de 20 páginas leves (origem intacta) para destinos equivalentes; medir antes de colar, anotar duração até OK, picos e responsividade. Se seguro, comparar comuns versus organizadas; não forçar 500 abas em produção nem reproduzir travamento severo.
5. CSV opcional: em PowerShell, na raiz extraída, execute:

```powershell
powershell.exe -NoProfile -File ".\Tools\Measure-Chrome.ps1" -Label "P01-controle" -Seconds 60 -Output ".\P01-controle.csv"
```

Use label/arquivo distintos por teste; o script não sobrescreve. Não execute em segundo plano permanente. Não altere política administrativa. Se PowerShell bloqueado, use gerenciadores de tarefas. O script não foi homologado em Windows pelo agente.

6. Compare CPUPercentMachine (percentual da máquina para processos chrome.exe), PrivateMiB (memória privada aproximada), WorkingSetMiB (soma pode contar páginas compartilhadas repetidamente); amostras subestimam processos nascidos/mortos entre intervalos e não isolam extensão. Não inventar limiar universal. Critérios: ausência de congelamento reproduzível atribuível ao TabCopy/crescimento sustentado, sem regressão perceptível de edição, detecção e abertura.
7. Registre versão Windows/Chrome/TabCopy/AHK, condições, número/tipo de abas, DPI/modo, sintomas, duração, métricas e baseline comparável. Remova conteúdo privado.

## Isolamento de falhas
- Se com extensão desativada ainda trava, considerar GPU, disco, memória, abas e outras extensões; não atribuir ao TabCopy sem teste.
- Se apenas extensão ativa: verificar offscreen residual, worker, perfis e momento (idle, copiar, colar, após colar).
- Se apenas AHK: desativar pela bandeja, consultar diagnóstico por tecla; fallback manual em geometria específica pode isolar custo UIA, não torná-lo obrigatório.
- Se durante colagem: comparar páginas e conjunto, custos de grupo, single-flight, timeout. Não forçar atraso de criação. Preserve evidência e teste a hipótese antes de alterar.
