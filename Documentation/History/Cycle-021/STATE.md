# Estado canônico — TabCopy 0.8.0 / continuidade R1 (ciclo 021)

## Identidade, escopo e situação
- Produto: utilitário local Windows 10/11 + Chrome 116+ (MV3), AHK v2, host Go via Native Messaging; fonte e binários Windows incluídos.
- Versões deliberadamente distintas: extensão e package.json **0.8.0**; AHK/lançador **0.7.4**; instalador/host **0.6.0**. Não alterar versões destes componentes só para sincronizar nomes.
- Base integral: TabCopy-0.8.0-validation-r1.zip (ciclo 020), SHA-256 `bfe2fd2fa1fc8db9580171695d607c107142147952feb779039f2c52012da74c`, 78 arquivos / 77 hashes internos.
- Revisão 021: continuidade documental e ferramenta auxiliar de integridade; nenhum código de execução, binário, teste existente, launcher, manifesto de extensão ou package.json alterado. Instalação existente 0.8.0 não necessita atualização.
- Contrato de produto: Ctrl+C copia abas selecionadas, Ctrl+X prepara movimento, Ctrl+V cola em outra janela/perfil após clique reconhecido; textos continuam com Ctrl+C/V/X nativos. Não há fechamento no recorte. Preservar ordem relativa, duplicatas, grupos e fixação quando suportados. Uso exclusivamente local, sem servidor externo, sem espera artificial de abertura e sem polling ocioso. Calibração manual apenas contingência, não requisito. Limites e contratos em Architecture.
- TC-04 implementada, mas **aguardando homologação G01–G06**; nenhum resultado G recebido. TC-04A tem inventário próprio, não recebeu referências externas. Não confundir projeto pronto para continuidade com produto terminado.

## Roadmap R1 — fonte única do estado das etapas
| ID | Escopo e dependências | Situação e gate de saída |
|---|---|---|
| TC-00 | Arquitetura e recorte inicial | Concluída |
| TC-01 | Extensão Chrome, protocolo de cópia, popup | Concluída conforme H01–H05 da 0.1.0, com ressalva do conflito de atalho resolvido mais tarde |
| TC-02 | Ctrl+C/V contextual, não interferir em edição | Homologada 0.4.4; regressão recuperada 0.7.4 (H07b-C/V, A03/A04) |
| TC-03 | Ctrl+X/V com fechamento automático seletivo, confirmação e contingência | Homologada 0.6.2 M07/M08/M05/M10; regressão em 0.7.4 M07/M08 aceita |
| TC-03A | Detecção sem calibração obrigatória, janelas restauradas e maximizadas, texto nativo; depende TC-03 | Aceita nas configurações testadas em 0.7.4 (A01/A02/A03/A04). DPI misto/universal, A05/A06 independentes e outros casos continuam sem prova |
| TC-04 | Grupos e abas fixadas no núcleo; depende estabilidade TC-02/03/03A | Implementada 0.8.0; G01–G06 **pendentes** (Testing.md) |
| TC-04A | Benchmark, seleção e integração de boas funcionalidades; recepção de referências permitida desde já | Preparação BEN-001–009; REF ainda inexistentes; executar B01–B06 em ReferenceBenchmark.md após TC-04 |
| TC-05 | Edge, Brave, Opera; incorporar apenas resultados de TC-04A aprovados e compatíveis | Planejada; isolar detecção de janela, manifestos, registro de host/IDs e diferenças API; definir gates por navegador antes de código |
| TC-06 | Firefox e distribuição definitiva; instalação e segurança | Planejada; avaliar divergência MV3/clipboard/host/organização, compatibilidade, builds, assinatura e homologação final |
| 1.0.0 | Release estável | Não alcançada: exige gates obrigatórios das etapas anteriores, validação de compatibilidade/instalação, estabilidade e decisão formal dos essenciais de TC-04A |

R1 original (ciclo 011) arquivado em History/Foundations/Roadmap-R1-original.md. Os IDs acima não foram renumerados. Critérios TC-05/06 são proposta de execução e deverão ser refinados após benchmark, não escopo novo já aprovado.

## Fila imediata e lógica de decisão
1. **G01–G06 Windows/Chrome** pelo usuário ou ambiente Windows próprio autorizado, conforme Testing.md. Se algum reprovar, isolar teclado vs extensão vs grupo/guard/broker; não regressar implementação homologada por palpite. Para falha de segurança (originais indevidamente removidas, pacote colado em campo), parar movimentação e priorizar correção.
2. Se todos os G obrigatórios passarem, registrar versão, condições e resultado por ID em HISTORY e nesta seção; encerrar TC-04. Não repetir gate inteiro nas versões seguintes se não houver mudança relevante.
3. Receber e catalogar referências desde já; B01–B06 após G. Sem referências não declarar benchmark feito nem adotar concorrentes inventados. Se não houver materiais, pedir somente os links/fontes ou decisão fundamentada de escopo; não bloquear indefinidamente por referências adicionais depois de uma etapa formal iniciada.
4. TC-05 somente depois de TC-04A; TC-06 depois de TC-05; preparar critérios de release e testes de arquitetura Windows final. Não considerar 1.0 com gates operacionais essenciais não executados.

## Evidências e bloqueios
- Ciclos 019/020: 126/126 testes Node (mock APIs e contratos estáticos AHK). Ciclo 021 repetiu a suíte (126/126, ver test-results.txt), sem alteração dos testes existentes. Não é prova de Chrome Windows.
- Ferramenta nova de verificação: testes próprios e comparação integral documentados em CHANGESET.md; não fazem parte do runtime.
- Smoke real organização na 019: timeout antes de asserções. Na 020: timeout gráfico e timeout de worker em headless; verificação de `chrome://extensions` retornou ERR_BLOCKED_BY_ADMINISTRATOR, políticas ExtensionInstallBlocklist=["*"] e URLBlocklist=["*"]. Não contornar política nem repetir sem ambiente legitimamente apto.
- Host: último teste anterior reportado no ciclo 012 (8 Go com race, vet, smoke TCP real Linux), binários Windows compilados no ciclo 010 com Go 1.23.2, não assinados. Identidade preservada, não implica execução Windows. AHK autoteste/COM/UIA/Win32 não executados pelo agente em Linux.
- Homologação real do usuário mais recente: 0.7.4 / ciclo 018; todos os itens marcados naquele formulário aprovados, sem observações. Histórico detalhado em HISTORY.md. Não extrapolar cobertura.

## Registro de riscos / pendências
| ID documental | Risco / condição | Mitigação e gatilho |
|---|---|---|
| R-01 | Fechamento parcial/incerto; não atomicidade API/clipboard, destino pode mudar entre verificação e remoção | Guards, verificação, consumo antes de remover, sem retry; G03–G05. Em incerteza, conferir ambas janelas. |
| R-02 | Captura de texto, evento perdido, falso positivo/negativo de UIA/caption/manual; HotIf e COM sem deadline absoluto | Contexto deliberado e diagnóstico; H07b, A03/A04, G06; nunca voltar a atalhos alternativos como fluxo diário. |
| R-03 | Organizações reais não confirmadas, possível diferença de comportamento do Chrome em grupos recolhidos, ordem, seleção e navegação | G01–G06 bloqueiam avanço; smoke complementar em ambiente permitido. |
| R-04 | DPI/monitores/layouts especiais, fullscreen/PWA/vertical não homologados; A05/A06, H09/H10 e casos H08c/d sem evidência específica recente | Casos de regressão conforme Testing, validar configurações suportadas antes 1.0; fallback opt-in quando apropriado. |
| R-05 | Canal nativo indisponível, worker encerrado, IDs diferentes, registro/arquiteturas Windows não testados integralmente | Recusa segura, manual só com conferência; M09 opcional na rotina, qualificação de instalação, perda de canal e arquiteturas antes distribuição. |
| R-06 | URLs e títulos no clipboard/sincronização, ACL não defende mesma conta maliciosa | Dados locais, mensagens fixas, nenhum token no clipboard; não transmitir conteúdo em diagnóstico; revisão de privacidade antes release. |
| R-07 | Sem medição instrumental contemporânea de CPU/memória; overhead de UIA/grupos | P01–P03 qualitativos 0.4.2, medir se sintomas ou antes publicação conforme Performance. |
| R-08 | Go/toolchain e binários sem assinatura, dependências/licenças externas futuras | Reavaliar toolchain suportada e assinatura antes distribuição; B03 antes incorporar terceiros. |
| R-09 | Benchmark sem referências, expansão não especificada | Manter BEN e REF; decisões de adoção justificadas; não inventar funcionalidades ou compatibilidade. |

IDs R-xx foram atribuídos para manutenção no ciclo 021, não são gates de homologação novos.
