# TabCopy PRO — entrada de continuidade
Versão 0.9.7, ciclo 032, roadmap R1.

## Para usar
Leia README.md para atualização, operação, recuperação e limites. O recorte fecha na origem antes da colagem; recuperação local rotativa dos cinco lotes mais recentes. Teste com abas descartáveis conforme Documentation/Testing.md.

## Para continuar em qualquer chat ou LLM
1. Extraia o ZIP integral em pasta limpa e confira o SHA externo. Execute `python Tools/Verify-Release.py .` na raiz. O hash verifica integridade, sem comprovar autoria.
2. Leia AGENTS.md e Documentation/STATE.md. STATE é a fonte do roadmap e das pendências.
3. Leia Documentation/Architecture.md, Testing.md, Reliability.md e MAINTAINING.md. Para recursos PRO leia ReferenceBenchmark.md e PRO-Spec.md.
4. Consulte HISTORY.md para resultados anteriores e CHANGESET.md para o último incremento. History/ contém material histórico não normativo.
5. Rode npm test e python -B Tools/test_verify_release.py. Registre ambiente e resultados. Testes reais Windows/Chrome exigem ambiente autorizado.
6. Prossiga pela fila de STATE, preservando os contratos e os IDs. Solicite somente homologação prática que não possa executar. Entregue ZIP integral, SHA externo e evidências.

Prompt portátil
> Verifique a integridade deste ZIP e leia 00_COMECE_AQUI.md, AGENTS.md e STATE.md. Continue pela próxima prioridade registrada, preserve evidências e funcionalidades, valide alterações e entregue o projeto integral com SHA. Não atribua homologações não executadas.
