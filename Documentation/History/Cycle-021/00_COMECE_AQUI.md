# TabCopy — ponto de entrada universal
**Produto 0.8.0 | pacote de continuidade R1 | ciclo documental 021 | roadmap R1**

Este ZIP integral contém o produto completo, fontes, binários, testes, documentos vigentes, evidências e história recuperável. É suficiente para uma nova conversa iniciar a partir do estado real, sem memória do chat. Não é a versão 1.0 nem uma atualização funcional. A integração Windows ainda tem validações de campo abertas.

## Se você é o usuário
1. Leia [README.md](README.md) para usar, instalar ou atualizar. Se já usa 0.8.0, não reinstale nada.
2. Execute **G01–G06** na ordem do [roteiro de homologação](Documentation/Testing.md#gate-imediato-tc-04--g01g06); envie o resultado no modelo do mesmo documento. Use somente abas descartáveis.
3. Se possível, encaminhe links e ZIPs dos códigos das extensões que servirão de referência. Veja [ReferenceBenchmark.md](Documentation/ReferenceBenchmark.md). Recepção pode ser paralela; integração vem depois do gate G.
4. Guarde o novo ZIP e o SHA externo. Para outra LLM, envie o ZIP integral (mais o SHA) e o último resultado de homologação, se houver.

## Se você é uma LLM retomando o desenvolvimento
Leia nesta ordem:
1. [AGENTS.md](AGENTS.md) — regras de trabalho, preservação e entrega.
2. [STATE.md](Documentation/STATE.md) — verdade canônica do roadmap, estado, prioridades e riscos.
3. [Testing.md](Documentation/Testing.md) — gate, interpretação de evidências, roteiro de teste e matriz de cobertura.
4. [Architecture.md](Documentation/Architecture.md) — modelo técnico atual, fluxos, fronteiras, símbolos, limites e segurança.
5. [MAINTAINING.md](Documentation/MAINTAINING.md) — protocolo operacional de desenvolvimento, ferramentas, preparação de release e passagem de bastão.

A seguir, leia apenas o necessário: [ReferenceBenchmark.md](Documentation/ReferenceBenchmark.md) (TC-04A), [Performance.md](Documentation/Performance.md) (desempenho), [HISTORY.md](Documentation/HISTORY.md) (homologações e incidentes), [CHANGESET.md](Documentation/CHANGESET.md) (auditoria desta revisão e inventário). [History/README.md](Documentation/History/README.md) explica as fontes históricas preservadas. Não trate uma seção antiga intitulada "vigente" como normativa.

## Hierarquia das fontes
- Código e testes: comportamento efetivamente implementado, não prova de homologação.
- STATE: situação e prioridades; Testing: critérios e evidência prática; Architecture: contratos técnicos e limites; README: uso operacional; ReferenceBenchmark: processo e inventário do benchmark.
- HISTORY e History/: relato original, evidência histórica e decisões superadas. Nenhuma aprovação pode ser inferida de ausência de falha ou somente de resultado estático.
- Instruções novas explícitas do usuário podem alterar requisitos; registre data/versão, origem, impacto e gate. Se houver conflito documental, confronte código, relatos e históricos; não silencie divergência.

**Próxima ação:** não reprogramar o teclado ou o host; executar o gate G01–G06 no Chrome/Windows 0.8.0. Não há evidência de homologação G até esta revisão. Se houver falha, corrigir apenas sua causa demonstrável; se homologado, iniciar TC-04A conforme R1. Não repetir o smoke no Chromium bloqueado por política.

Prompt curto para o próximo chat (após anexar o ZIP):
> Abra 00_COMECE_AQUI.md e AGENTS.md. Verifique a integridade do pacote integral, leia estado/gate/arquitetura e prossiga a partir do roadmap R1, considerando os resultados de homologação que eu informar. Preserve o comportamento aprovado, não presuma resultados e entregue a versão integral com documentos e hashes atualizados.
