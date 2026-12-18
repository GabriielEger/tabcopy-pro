## Revisão documental R1 — ciclo 011 — roadmap vigente
Versão funcional permanece 0.6.0. Pacote integral 0.6.0-roadmap-r1; nenhuma alteração de código, binários, permissões ou instalação. Baseline integral 0.6.0, SHA-256 4afb6d9e0104574ee66d419f9f6de061156f2d9aaa982d5483c4734bd7c57e6b, verificada em área limpa. Não há cumulativo.

| ID | Etapa | Estado / dependência |
|---|---|---|
| TC-00 | Arquitetura | Concluída |
| TC-01 | Extensão Chrome | Concluída conforme gates anteriores |
| TC-02 | Ctrl+C/V contextual | Concluída conforme homologação 0.4.4 |
| TC-03 | Ctrl+X e confirmação automática | Implementada 0.6.0; gate M07/M08/M05/M09/M10 e regressão em Testing.md pendente |
| TC-03A | Eliminação da calibração obrigatória | Planejada após TC-03; persistência, detecção automática e avaliação semântica sob demanda |
| TC-04 | Grupos e abas fixadas | Pendente; após TC-03A |
| TC-04A | Benchmark e integração seletiva de extensões de referência | Planejada; receber referências desde já, executar após núcleo estabilizado e antes da expansão multinavegador |
| TC-05 | Edge, Brave e Opera | Pendente; incorporar resultados aprovados de TC-04A |
| TC-06 | Firefox e distribuição | Pendente; instalador, segurança e homologação final |

TC-03A: calibrar manualmente não deve ser requisito nas configurações suportadas da versão 1.0.0; persistência é etapa intermediária, não critério final suficiente. Detecção incerta deve liberar atalhos convencionais; manter calibração opcional de contingência. Não introduzir polling contínuo, atrasos artificiais ou novos atalhos cotidianos. Critérios em Testing.md.

TC-04A: etapa formal solicitada pelo usuário para incorporar o melhor de extensões de referência, preservando o diferencial Ctrl+C/V/X contextual. A recepção de links, fontes, versões e licenças pode ocorrer a qualquer momento; não há referências concretas fornecidas nesta revisão. Processo, matriz e gates definidos em ReferenceBenchmark.md. Não pressupõe adoção de todas as funcionalidades; priorizar impacto, segurança, desempenho e manutenção. Novos recursos aprovados entram em backlog rastreável, com dependências e critérios próprios; não bloquear indefinidamente a entrega por ausência de referências adicionais. Não executar fontes externas sem inspeção e autorização apropriada; não copiar código sem licença compatível.

Próxima ação imediata permanece homologar TC-03 no Windows. M05 continua pendente; nenhuma aprovação nova foi relatada. Esta revisão altera apenas planejamento, não resolve calibração nem implementa funcionalidades de referência. O gate da versão 1.0.0 inclui TC-03A e conclusão formal de TC-04A (implementação dos itens essenciais aprovados ou justificativa de adiamento), além dos gates existentes.
