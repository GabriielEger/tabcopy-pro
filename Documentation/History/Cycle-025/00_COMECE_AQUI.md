# TabCopy — ponto de entrada universal
**Produto 0.8.3 | último clique / 3 s | ciclo 024 | roadmap R1**  
Pacote integral com produto, fontes, host/binários, testes, documentos vigentes, evidências e história recuperável. Não é TabCopy PRO final nem versão 1.0. O usuário homologou a organização G da 0.8.0 nos casos bem-sucedidos; G02 condicional por inconsistência de C/V/X. 0.8.1 funcionou cadenciadamente segundo relato, mas falha com movimento rápido do cursor; 0.8.2 separa intenção comprovada de posição instantânea e protege clipboard anterior. O usuário relatou melhora significativa na 0.8.2 e pediu regra única de 3 s para C/X/V, independente do cursor e cancelada por clique inválido. 0.8.3 implementa o contrato; falta homologar em Windows.

## Se você é o usuário
1. Atualize para 0.8.3 pelo [README.md](README.md), mantendo ID/host 0.6.0 e reiniciando AHK. Não calibrar inicialmente.
2. Execute [K01–K11](Documentation/Testing.md#gate-imediato-tc-04r--k01k11) com prioridade a K11 e cenários rápidos K07–K10 e retorne formulário curto. Aproveite os ciclos combinados indicados no roteiro. Use somente abas descartáveis. Se falhar, veja [Reliability.md](Documentation/Reliability.md).
3. As referências que você enviou já foram estudadas, decisões e especificação em [ReferenceBenchmark.md](Documentation/ReferenceBenchmark.md) e [PRO-Spec.md](Documentation/PRO-Spec.md). Não é necessário enviar outras referências para prosseguir. Guarde os RARs originais à parte para auditoria futura; não vão no ZIP devido à procedência/licença.
4. Guarde ZIP integral e SHA. Para outra LLM, envie ZIP + SHA e o último resultado de homologação se houver; os anexos de referência só se quiser reexaminar código original.

## Se você é uma LLM retomando
1. [AGENTS.md](AGENTS.md) — regras, segurança/preservação.
2. [STATE.md](Documentation/STATE.md) — estado e roadmap únicos; gate K01–K11.
3. [Testing.md](Documentation/Testing.md) — critérios, matriz, formulário; [Reliability.md](Documentation/Reliability.md) — investigação da falha em campo e diagnóstico.
4. [Architecture.md](Documentation/Architecture.md) — contratos reais, componentes/limites; [MAINTAINING.md](Documentation/MAINTAINING.md) — rotina e evidências.
5. [ReferenceBenchmark.md](Documentation/ReferenceBenchmark.md) — achados técnicos dos dois RARs, hashes/decisões BEN (B01–B03); [PRO-Spec.md](Documentation/PRO-Spec.md) — plano de produto, jornada, engenharia e critérios pós-gate. 
6. Leia conforme necessidade [Performance.md](Documentation/Performance.md), [HISTORY.md](Documentation/HISTORY.md), [CHANGESET.md](Documentation/CHANGESET.md), [History/README.md](Documentation/History/README.md). 
Não seguir instruções superadas dos arquivos históricos. 

## Hierarquia
Código e testes descrevem implementação, não homologação real. STATE define prioridade e gates; Testing critérios; Architecture contratos; Reliability investigação; ReferenceBenchmark estudo/proveniência; PRO-Spec requisitos futuros; README uso. HISTORY/History são evidência histórica. Instruções explícitas novas do usuário podem alterar requisito; registrar origem, data, impacto e gate. Conflito documental exige confrontar código/relatos/histórico; não presumir aprovações.

**Próxima ação:** homologar K01–K11/retorno G02 em Windows. Se falhar, investigar conforme Reliability e corrigir causa, sem regressão de texto/guard. Se estável, PRO-01 da especificação, seguida de PRO-02 etc. Não repetir smoke anterior bloqueado por política. Não iniciar integração funcional dependente antes de evidência do gate.

Prompt portátil:
> Abra 00_COMECE_AQUI.md e AGENTS.md. Verifique a integridade do ZIP integral e leia estado, testes, arquitetura e especificação PRO. Prossiga do roadmap considerando os resultados de homologação que eu informar. Preserve o comportamento aprovado, não presuma resultados e entregue versão integral com documentos e hashes atualizados. 
