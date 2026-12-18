# Estado canônico — TabCopy 0.8.3 / último clique (ciclo 024)

## Identidade, escopo e situação
- Produto atual (não versão PRO final): utilitário local Windows 10/11 + Chrome 116+ (MV3), AHK v2, host Go via Native Messaging. Extensão/package.json e AHK/lançador **0.8.3**; host/instaladores **0.6.0**. Sem alteração no protocolo 3, binários, permissões, organização, guards de movimento ou lógica de fechamento.
- Base integral verificada: TabCopy-0.8.2-rapid-intent.zip (ciclo 023), SHA-256 `36365b43bd20eefb2b2e8b2f1dd4083bb3f3529f6c863ec6947f2e8d84ecd04e`, 133 arquivos / 132 hashes internos. Cópia de trabalho validada, sem cumulativo.
- 17/12/2026: usuário declarou G01, G02***, G03–G06 aprovados, nenhum explicitamente reprovado/não testado. G02 tem ressalva de intermitência C/V/X relatada para todas operações, inclusive perfis. Organização aprovada nos casos que funcionaram; G02 condicional, confiabilidade reaberta; não alterar resultados históricos. Não foi informada confirmação separada de estado recolhido/mutações específicas; manter lacunas como não explicitadas.
- TC-04R: relato posterior do usuário sobre 0.8.1 — funciona muito bem cadenciadamente, porém perde C/X/V ao mover rapidamente cursor fora da faixa entre janelas; sem contagens K nem aprovação formal por ID. 0.8.2 corrige a dependência explícita do cursor (confirmada no código) após clique comprovado e acrescenta filtro de frescor do clipboard. Não atribuir todas as falhas reais à mesma causa. Relato seguinte: "Melhorou muito!" sobre 0.8.2, sem contagens formais; usuário solicitou 3 s uniformes e cancelamento por clique fora da barra. 0.8.3 aplica uma única validade de 3000 ms em C/X/V e remove extensão dependente do cursor de 30 s. Gate K01–K11 antes de novos recursos; detalhes Reliability.md.
- TC-04A: REF-001 CopyTab URLs 4.0 e REF-002 Tab Copy 4.1.1 recebidas; investigação estática B01–B03 registrada em ReferenceBenchmark.md, backlog/contratos em PRO-Spec.md. Sem reutilização de código/assets de terceiros, sem novos formatos/abertura em lote no runtime ainda. PRO é nome de trabalho e visão, não produto concluído. 
- Contrato obrigatório: Ctrl+C/V/X contextual, textos nativos fora de intenção, ordem/duplicatas, grupos/fixadas, transferência segura, calibração somente contingência, abertura sequencial sem pausa artificial e ausência de polling ocioso. 

## Roadmap R1 — fonte única do estado das etapas
| ID | Escopo e dependências | Situação e gate de saída |
|---|---|---|
| TC-00 | Arquitetura e recorte inicial | Concluída |
| TC-01 | Extensão Chrome, protocolo de cópia, popup | Concluída conforme H01–H05 da 0.1.0, com ressalva do conflito de atalho resolvido mais tarde |
| TC-02 | Ctrl+C/V contextual, não interferir em edição | Homologada 0.4.4; recuperada 0.7.4 (H07b-C/V, A03/A04); intermitência reaberta em TC-04R |
| TC-03 | Ctrl+X/V com fechamento automático seletivo, confirmação e contingência | Homologada 0.6.2 M07/M08/M05/M10; 0.7.4 M07/M08 e 0.8.0 G03/G04 aceitos nos cenários bem-sucedidos; reteste dirigido K05 |
| TC-03A | Detecção sem calibração obrigatória, janelas restauradas e maximizadas, texto nativo | Aceita nas condições 0.7.4; DPI misto/universal, A05/A06 independentes sem prova; K01–K11 |
| TC-04 | Grupos e abas fixadas | Implementada 0.8.0; G01/G03/G04/G05/G06 aprovados por usuário; G02 condicional e critérios específicos não explicitados; reteste K05/G02, sem repetir toda bateria |
| TC-04R | Estabilização contextual reaberta pela ressalva G02 em todas operações (subetapa nova, não renumera TC) | 0.8.3 candidato; **K01–K11 pendentes Windows (K11 prioritário, combinado com K07–K10)**; bloquear integração de novos recursos enquanto inconsistência existir no conjunto definido |
| TC-04A | Benchmark, seleção e implementação de funcionalidades PRO | B01–B03 análise estática concluída (gate K01–K06 citado no BEN histórico evoluiu para K01–K11); PRO-01 export básico; PRO-02 abrir URLs; PRO-03 formatos ricos/arquivos; PRO-04 templates/personalização/UX; PRO-05 consolidação. B04–B06 pendentes, dependem TC-04R. Spec contém critérios PRO-E/I/U/X/S, sem aprovações inventadas |
| TC-05 | Edge, Brave, Opera | Planejada, após TC-04A; isolar diferenças de janela, manifestos, host/IDs/APIs |
| TC-06 | Firefox e distribuição definitiva; instalação e segurança | Planejada; avaliar MV3/clipboard/host/organização, builds, assinatura e homologação final |
| 1.0.0 | Release estável PRO | Não alcançada; gates anteriores, compatibilidade/instalação, estabilidade e decisão formal dos essenciais de TC-04A |

R1 original (ciclo 011) arquivado em History/Foundations/Roadmap-R1-original.md. TC-04R e incrementos PRO são desdobramentos rastreáveis, não substituição do roadmap. 

## Fila imediata e lógica de decisão
1. Atualizar versão 0.8.3 mantendo ID e host, sem calibrar. Homologar K01–K11 em Windows/Chrome: roteiro Testing. Diagnóstico de falhas em Reliability. Comparar contagem e etapa, não concluir com uma tentativa.
2. Se G02/K05 organização comprova e K01–K11 estáveis, fechar TC-04/04R (com limitações específicas registradas). Se falhar, isolar teclado vs extensão/clipboard vs host/grupos e corrigir causa objetiva. Se qualquer origem indevida ou pacote em texto, pausar movimentação. Não alterar guard/protocolo por palpite.
3. Prosseguir TC-04A PRO-01→05 após gate; análise e trabalho independente permitido, sem inserir novos fluxos antes de estabilidade. Não é necessário o usuário repetir objetivos ou fornecer novas referências: já estão estudadas. B04 implementações pequenas, B05 homologar, B06 fechar com rastreabilidade e decisões. 
4. TC-05/06 e 1.0 após etapas anteriores. Antes de publicar, verificar marca, segurança, licenças e abrangência suportada; não declarar compatibilidade não comprovada.

## Evidências e bloqueios
- Ciclos 019–021: 126/126 Node, 16/16 verificador no 021; homologação do usuário 0.8.0 recebida no ciclo 022. Não é teste executado pelo agente.
- 0.8.1: 132/132 Node (126 existentes incluindo 1 ajuste de versão, +6 novos estáticos/mocks); verificação da release anterior em History/Cycle-022. AHK runtime/COM/UIA/Chrome Windows não disponível neste ambiente; **K01–K06 pendentes**. O mock de janela demonstra correção do ordenamento antes de storage, não latência Windows.
- 0.8.2: 140/140 Node (132 existentes + 8 novos testes estáticos; asserções adaptadas à alteração dos contratos). Verificador 16/16; testes AHK de startup ampliados mas não executados aqui. Sem ambiente Windows/AHK; relato posterior qualitativo de melhora significativa, sem contagem nem matriz.
- 0.8.3: 145/145 Node (140 anteriores ajustados aos contratos +5 estáticos específicos), 16/16 verificador, startup SelfTest atualizado para fronteiras 3000 ms (não executado Windows). K01–K11 pendentes; não declarar correção homologada nem 100% confiabilidade. 
- Smoke organizado 019/020 interrompido antes de asserções por browser gerenciado e extensões bloqueadas (políticas ExtensionInstallBlocklist/URLBlocklist=["*"]). Não contornar nem repetir sem ambiente autorizado apto.
- Host: último teste anterior ciclo 012 (8 Go race/vet, smoke TCP Linux); binários Windows build ciclo 010 Go 1.23.2 não assinados, mesmos bytes. Não implica execução Windows. Sem medição P instrumental contemporânea.
- Resultados G relatados em HISTORY; REF/benches estáticos, não instalar ou executar scripts das referências sem permissão e revisão. 

## Registro de riscos / pendências
| ID documental | Risco / condição | Mitigação e gatilho |
|---|---|---|
| R-01 | Fechamento parcial/incerto; não atomicidade API/clipboard, destino pode mudar entre verificação e remoção | Guards, verificação, consumo antes de remover, sem retry; G03–G05. Em incerteza, conferir ambas janelas. |
| R-02 | Captura de texto, evento perdido, falso positivo/negativo de UIA/caption/manual; HotIf e COM sem deadline absoluto; ação muito rápida pode preceder emissão ou publicação. | Contexto deliberado e diagnóstico; H07b, A03/A04, G06, K07–K10; prazo único de 3 s desde clique válido sem depender do cursor, cancelamento atômico no estado AHK, nenhuma extensão sobre barra; uma captura provisória pode recusar tecla nativa em região superior ambígua antes de prova; filtro de sequência não autentica clipboard; nunca voltar a atalhos alternativos como fluxo diário. |
| R-03 | Organização confirmada pelo relato dos sucessos; G02 condicional, escopo recolhido não explicitado e riscos de ordem/seleção/navegação | K05/G02 repetição dirigida; smoke complementar em ambiente permitido. |
| R-04 | DPI/monitores/layouts especiais, fullscreen/PWA/vertical não homologados; A05/A06, H09/H10 e casos H08c/d sem evidência específica recente | Casos de regressão conforme Testing, validar configurações suportadas antes 1.0; fallback opt-in quando apropriado. |
| R-05 | Canal nativo indisponível, worker encerrado, IDs diferentes, registro/arquiteturas Windows não testados integralmente | Recusa segura, manual só com conferência; M09 opcional na rotina, qualificação de instalação, perda de canal e arquiteturas antes distribuição. |
| R-06 | URLs e títulos no clipboard/sincronização, ACL não defende mesma conta maliciosa | Dados locais, mensagens fixas, nenhum token no clipboard; não transmitir conteúdo em diagnóstico; revisão de privacidade antes release. |
| R-07 | Sem medição instrumental contemporânea de CPU/memória; overhead de UIA/grupos | P01–P03 qualitativos 0.4.2, medir se sintomas ou antes publicação conforme Performance. |
| R-08 | Go/toolchain e binários sem assinatura, dependências/licenças externas futuras | Reavaliar toolchain suportada e assinatura antes distribuição; B03 antes incorporar terceiros. |
| R-09 | Benchmark recebido; implementação própria e expansão a controlar | B01–B03 estáticos; PRO-Spec e BEN/REF; sem código de terceiros e sem alegar compatibilidade não testada. |

IDs R-xx foram atribuídos para manutenção no ciclo 021, não são gates de homologação novos.
