# TC-04A — Benchmark e evolução por referências

Estado: preparação técnica iniciada no ciclo 020, preservada no 021. Nenhuma referência externa recebida ou avaliada até este ponto. Recepção aberta desde agora; análise e integração formal após TC-04 e antes de TC-05. Objetivo: combinar os melhores recursos de gestão e transferência de abas com a experiência exclusiva do TabCopy de Ctrl+C/V/X contextual.

## Entrada de referências
Para cada extensão, fornecer o que estiver disponível (não é necessário preencher tudo):
- Nome, link oficial ou repositório, navegador, versão/commit e data.
- ZIP ou pasta de código-fonte, licença e avisos de terceiros, se disponíveis.
- Recursos que mais interessam, screenshots ou exemplos de uso (opcional).
- Problemas observados, expectativas de integração e prioridade (opcional).

Atribuir IDs REF-001, REF-002 etc. Preservar originais, registrar hash de arquivos e origem. Não instalar nem executar automaticamente código de referência; inspecionar manifestos, permissões, scripts, dependências, telemetria, chamadas externas e rotinas destrutivas. Remover credenciais dos materiais de trabalho; não enviar URLs privadas a terceiros. Código sem licença verificável não será incorporado; ideias funcionais podem orientar implementação independente, respeitando direitos aplicáveis. Para código licenciado, avaliar compatibilidade, atribuições e obrigações de distribuição antes de integrar.

## Eixos de análise (candidatos, não funcionalidades aprovadas)
| Eixo | Exemplos a investigar |
|---|---|
| Seleção e transferência | Seleção múltipla, janelas/perfis, ordem, duplicatas, copiar/mover |
| Formatos | URLs simples, títulos, Markdown, CSV, JSON, importação/exportação |
| Organização | Grupos, fixação, ordenação, busca, filtros, deduplicação opcional |
| Sessões | Conjuntos salvos, histórico local, recuperação e restauração opcional |
| Experiência | Menu contextual, interface mínima, ações em lote, acessibilidade |
| Engenharia | Permissões mínimas, clipboard, performance, compatibilidade, privacidade |

## Matriz de avaliação
Registrar uma linha por recurso: ID BEN-xxx; REF; descrição; comportamento atual TabCopy; lacuna; evidência (arquivo/linha ou teste); licença; benefício; risco; esforço; dependências; decisão (adotar/adaptar/adiar/rejeitar); justificativa; critério de aceitação; estado e teste. Avaliar impacto, frequência de uso, diferenciação, segurança e complexidade. Risco crítico ou licença incompatível bloqueiam incorporação direta independentemente de pontuação. Prioridade essencial/alta/média/baixa deve ser justificada. Não sacrificar a experiência rápida para replicar todos os recursos concorrentes.

## Execução e gate
1. Inventariar referências e preservar evidências (B01).
2. Comparar funcionalidades com a baseline e gerar backlog priorizado (B02).
3. Revisar licenças, segurança, arquitetura e dependências (B03).
4. Implementar em incrementos pequenos, mantendo código próprio quando apropriado; testes unitários e de integração por recurso (B04).
5. Homologar no Windows e medir regressões quando pertinentes; preservar edição de textos, ordem, duplicatas por padrão, abertura sem delay, ausência de polling desnecessário e fechamento seguro (B05).
6. Consolidar decisões, pendências, créditos, documentação e roadmap; fechar a etapa quando os itens essenciais estiverem implementados e homologados ou explicitamente adiados com justificativa e critério de retorno (B06).

A etapa não altera a prioridade imediata TC-04 (gate G01–G06) nem promete recursos antes de análise. Recursos de alto valor que dependam de outros navegadores podem ser encaminhados para TC-05/06 com rastreabilidade. A versão 1.0.0 deve manter a operação local e o fluxo Ctrl+C/V/X sem calibração obrigatória nas configurações suportadas.

## Inventário comparativo inicial — baseline 0.8.0 (ciclo 020)
Levantamento por inspeção dos arquivos da baseline, não comparação com concorrentes. As referências externas e a pontuação permanecem em aberto. IDs BEN são candidatos de análise, não autorização de implementação. A coluna de evidência indica arquivo e símbolo; a validação operacional de G continua pendente.

| ID | Recurso | Estado no TabCopy | Evidência local | Questão a investigar em referências |
|---|---|---|---|---|
| BEN-001 | Seleção contextual / cópia e movimento | Implementado; homologação anterior de teclado | AutoHotkey/TabCopy.ahk; Extension/background.js: execute | Melhorar contexto, ergonomia e compatibilidade sem regredir Ctrl+C/V/X |
| BEN-002 | Ordem, fixação, grupos | Implementado; gate G pendente | Extension/organization.js: captureOrganization, organizationMatches; Extension/tabs.js: appendTabs | Organização, seleção de grupos e suporte a casos especiais |
| BEN-003 | Cópia de URLs/títulos em formatos legíveis | Parcial: protocolo interno, título em pacote 1; não há exportação textual configurável | Extension/protocol.js: encode/decode; Extension/popup.html | URLs simples, Markdown, formatos personalizados; não substituir pacote interno |
| BEN-004 | Importação de listas externas | Não implementada na interface atual; decode exige pacote interno | Extension/protocol.js: decode; Extension/background.js: paste-tabs | Validação de URLs e preview opcional |
| BEN-005 | Deduplicação, filtros e ordenação | Ausentes da interface atual; ordem original mantida | Extension/popup.html; Extension/tabs.js: appendTabs | Ações opcionais, preservar duplicatas no fluxo padrão |
| BEN-006 | Sessões salvas e recuperação | Não implementadas como recurso; storage.session registra transações | Extension/move.js; Extension/popup.html | Sessões locais, retenção, recuperação e privacidade |
| BEN-007 | Feedback e atalhos configuráveis | Popup, badge, diagnóstico; comandos internos configuráveis | Extension/popup.html; Extension/background.js: badge; Extension/manifest.json: commands; AutoHotkey/TabCopy.ahk | Interface discreta, menu contextual e acessibilidade |
| BEN-008 | Transferência segura / isolamento | Guard local e host interperfil; limitação de atomicidade | Extension/local-guard.js; Extension/native-broker.js; NativeHost/main.go | Confirmação, recuperação de falhas, preservação da origem e permissões mínimas |
| BEN-009 | Multinavegador | Windows/Chrome; outros navegadores planejados | Extension/manifest.json; NativeHost/Install-Host.ps1; AutoHotkey/TabCopy.ahk | APIs e restrições de navegadores alvo, encaminhar para TC-05/06 |

### Registro de entrada
Não há REF-xxx atribuídos até o ciclo 021. Ao receber links/ZIPs, registrar REF-ID, nome, URL/origem, versão/commit, data de aquisição, SHA-256 (arquivo quando houver), licença e avisos, escopo de inspeção, status de verificação e localização de evidência. Exemplo de linha vazia (não constitui referência real):

| REF-ID | Nome | Origem | Versão | Hash | Licença | Estado |
|---|---|---|---|---|---|---|
| A atribuir | — | — | — | — | — | Aguardando materiais |

Ao analisar cada REF, relacionar os BEN existentes ou criar novos IDs sequenciais. Não pontuar sem evidência; não reutilizar código sem licença compatível. Preservar o gate de TC-04 e evitar mudanças de produto durante a preparação.

## Ficha de trabalho por referência (preencher somente ao receber)

| Campo | Registrar |
|---|---|
| REF-ID / identificação | REF-xxx, nome, navegador, versão/commit, origem, data |
| Artefato | Nome, SHA-256, caminho/local de guarda com acesso autorizado |
| Proveniência e licença | Fonte verificável, licença de cada componente, créditos/avisos; bloqueios |
| Auditoria estática | Manifesto/host permissions, storage, dependências, chamadas externas, telemetria, clipboard, remoções; distinguir observação de hipótese |
| Experiência | Jornada, ações, comportamento e limitações observados; capturas sem dados privados |
| Candidatos | BEN-ID existente ou novo, diferença frente à baseline, teste/evidência por recurso |
| Decisão | Adotar/adaptar/adiar/rejeitar, motivação, prioridade, dependências, responsável por validar |

Para cada candidato compare fluxo, esforço de interação (cliques/atalhos), valor recorrente, acessibilidade, confiabilidade, desempenho, segurança, privacidade e custo de manutenção. Registre requisitos e testes antes de implementar; não adicionar ação padrão destrutiva nem modificar formato do clipboard contextual sem migração e compatibilidade. Implementação independente e visual distinto são preferíveis para referências proprietárias; licença verificável e direitos de redistribuição são condições para reutilização de código/ativos.

Roteiro B01–B06: após G homologado, arquive o registro das fontes e as descobertas autorizadas, mantenha BEN único por capacidade (relacione várias REF à mesma linha), defina backlog por benefício e risco, valide incrementos e revise UX antes de expansão. Fechamento da etapa deve ter matriz de decisões completa e prova dos essenciais. Esta ficha é método de trabalho; não há conclusões comparativas, pontuações, referência específica ou implementação nova nesta revisão.
