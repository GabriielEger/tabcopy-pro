# Homologação e validação — fonte vigente (ciclo 021)

Gate imediato: TC-04 na extensão 0.8.0, AHK 0.7.4 e host 0.6.0. Todos G01–G06 pendentes. 0.7.4 homologada para atalhos e movimento comum; não repetir toda bateria. Cenários de teste anteriores e critério original de cada ID em History/; HISTORY.md é índice das homologações relatadas.

## Preparação Windows (uma vez)
- Se já usa 0.8.0, **não reinstale**. Se não, siga README: atualize a extensão em todos os perfis de teste, preserve host/AHK compatíveis. Confirme mesma versão em todos.
- Use duas janelas normais e dois perfis autorizados para G04. Mantenha AHK ativo, não calibre inicialmente. Use abas descartáveis HTTP/HTTPS distintas, sem formulários/logins/trabalho pendente ou redirecionamentos se possível; espere estabilizar. Não use sessão real de trabalho como laboratório.
- Para cada teste prepare uma seleção nova com Ctrl/Shift e clique; solte modificadores. Verifique que não há pendência antiga; cancele se necessário, confira ambas janelas (não force fechar). Não copie outro conteúdo durante a movimentação. Se um teste falhar, não cole pacote anterior por engano.
- Para preparar grupos, clique com botão direito numa aba e use criação de grupo nativa; defina título/cor, inclua membros e recolha/expanda conforme necessário. Clique e Ctrl+V no destino com a barra reconhecida. O popup só é diagnóstico ou fallback e não substitui a prova do teclado.

## Gate imediato TC-04 — G01–G06
| ID | Procedimento | Aceitação |
|---|---|---|
| G01 | Origem com 2 fixadas e 2 comuns; selecione uma ou mais de cada. Destino já tem fixadas e comuns. Ctrl+C, vá à outra janela, clique na barra, Ctrl+V. | Novas fixadas após as fixadas existentes; comuns ao fim; ordem relativa/contagem preservadas e todas originais intactas. |
| G02 | Crie dois grupos com mesmo nome mas cores distintas; destino contém grupo homônimo preexistente. Selecione membros de ambos mantendo organização capturável; compare título, cor, estado expandido/recolhido efetivamente no recorte/cópia (Chrome pode mudar estado ao selecionar). Ctrl+C/V em outra janela. | Dois novos grupos independentes; membros selecionados, propriedades e ordem preservados; nenhum grupo existente modificado. Se não for possível selecionar mantendo grupo recolhido, registre essa limitação; não declarar teste do estado recolhido aprovado por extrapolação. |
| G03 | Grupo expandido com 3 abas; selecione apenas 2, Ctrl+X; verifique que nenhuma fecha. Ctrl+V em outra janela do MESMO perfil. | Novo grupo com as duas e propriedades corretas; fechamento automático só das duas originais; membro não selecionado e grupo da origem preservados. |
| G04 | Na origem mista (fixadas + membros de grupo + comum não selecionada), selecione as fixadas e agrupadas e Ctrl+X. Cole noutro perfil com extensão 0.8.0 e host autorizado. | Fixação/grupo/ordem no destino e fechamento automático seletivo após confirmação; aba não selecionada intacta, destino permanece ativo. |
| G05 | Ctrl+X em seleção organizada, antes de colar altere título/cor de grupo original OU fixação de uma original. Ctrl+V em outra janela. Se possível repita com o outro tipo de mutação e novo conjunto. | Nenhuma original deve fechar automaticamente. Conteúdo de destino pode ser aberto baseado no snapshot; não force conclusão manual. Registre quais mutações testou. Se fechar originárias, pare. |
| G06 | Após operação organizada, copie/cole abas comuns e mova seleção parcial, em janela normal/maximizada e restaurada quando possível, sem calibrar. Clique em campo de texto/endereço e teste Ctrl+C/V/X de texto comum, incluindo mover cursor sobre barra sem clicar. | Cópia preserva origem, move fecha apenas selecionadas após colar, ordem sem espera artificial; textos nativos, sem regressão de detecção, erros/avisos ou travamento perceptível. |

G01–G06 obrigatórios antes de encerrar TC-04. Se parte de um caso não for executada, informe parte comprovada e limitação; não presumir aprovação. Em G05 não induzir falhas destrutivas, não forçar conclusão manual. Em falhas de fechamento, confirmar ambas as janelas; se não selecionadas fecharam ou houve vazamento de pacote em campo, desativar AHK e suspender movimentação até correção.

## Diagnóstico e registro de falhas
- Teclado: antes de outro clique, bandeja > Diagnóstico, anotar Detecção e linhas C/V/X separadas. `não acionado` pode indicar evento não recebido; `nativo` sem intenção; `aguardando`/cancelado indicam fluxo pendente/rejeitado; `SendInput N/6` número de eventos inseridos não prova execução. Popup Último comando e Cópia devem refletir novo comando, não antigo. Se necessário isole com popup ou K/U/X físicos, mas marque o teste contextual como não aprovado se falhou.
- Cópia: copied/pasted; selection_invalid, clipboard_read_failed/write_failed, clipboard_invalid, move_receipt, paste_failed. Clipboard pode conter conteúdo anterior; não colar automaticamente.
- Move: prepared_native/local/manual informa preparo, closed_local/native/manual informa encerramento solicitado; local_guard_lost, destination_changed, source_changed, receipt_changed, source_refused, source_unavailable, source_uncertain, clipboard_changed, expired, same_window ou outras recusas. source_uncertain exige conferir ambos lados, sem retry. Código de diagnóstico é fixo, não prova total do estado.
- Não enviar URLs privadas, conteúdo da área de transferência, tokens, perfis/IDs de abas. Capture mensagens, condição da janela, etapa e versão; redija dados sensíveis.

### Formulário de retorno (copiar e preencher)
```text
TabCopy 0.8.0 — Homologação TC-04 (G01–G06)
Windows/Chrome: [versão se souber]; AHK 0.7.4; host 0.6.0
Aprovados:
Reprovados:
Não testados / parciais:
G02 estado recolhido (testado?):
G05 mutações testadas:
Observações (janelas/perfis, textos, mensagens de diagnóstico):
Referências de extensões (opcional, links e/ou fontes em anexo):
```
Retorne só os IDs e observações relevantes; não é preciso produzir um relatório longo.

## Regressões e cobertura de longo prazo
| IDs | Verificar quando houver impacto | Evidência histórica |
|---|---|---|
| H01–H05 | instalação em perfis, seleção não contígua e 20 abas, ordem/duplicatas, pacote inválido/URL interna, offscreen após idle e colagem repetida | 0.1 aceitos, H01 via popup devido conflito Vaultwarden; procedimentos exatos em History/Foundations/Testing-0.1.0.md |
| H06/H06a/H06b/H07/H07a | comandos internos e antiga calibração/atalhos auxiliares | procedimentos históricos superados; H06b reprovado/removido, não reintroduzir |
| H07b-C/V | selecionar 2–3, Ctrl+C e Ctrl+V entre janelas/perfis, texto não interferir, origem preservada na cópia; após movimento repetir | homologados 0.7.4 |
| H08/a/b/c/d | edição (texto + Ctrl+L/F6), hover não armar; expiração 30 s, rolagem/novo clique, autorrepetição e mudança de janela | H08 aceito em 0.4.4, A03/A04 0.7.4; c/d sem confirmação específica recente |
| H09/H10 | redimensionar, DPI/monitores diversos; 20 abas sem sleep/fila de autorrepetição e repetição intencional após OK | alguns casos A02, mas H09/H10 não homologados individualmente; 20/500 simulados |
| H11/H12/H13 | iniciar sem erro, rolagem rápida sem avalanche de hotkeys, sem colisão Integer/Call na seleção | H11/H12 aceitos 0.4.4; H13 não teve resultado independente, 0.7.4 aprovada nos cenários testados |
| M01–M06 | preparar sem fechar, colar e confirmar manual apenas em cenário controlado, comprovante ausente/alterado bloqueia, URL original alterada, cancelar/mesma janela | 0.5 aceitos exceto M05; M05 aceito 0.6.2; M02 foi definido antes de fechamento automático, não esperar origem mantida após automático bem-sucedido |
| M07/M08/M10 | fechar seletivo automaticamente em outra janela/entre perfis, não fechar antes de confirmação, manter não selecionadas/cancelar | 0.6.2 aceitos, M07/M08 regressões 0.7.4 aceitas |
| M09 | sem host: mesmo perfil pode fechar com guard ativo; interperfil não fecha automaticamente, manual válido | não testado; opcional na rotina, qualificar contingência antes distribuição; não remover registro produtivo só para teste |
| A01–A04 | reinício sem calibrar, restaurada/maximizada/redimensionada, edição nativa e ambiguidade sem remoção | 0.7.4 aceitos nas configurações testadas |
| A05/A06 | ausência de atraso/aviso/travamento; persistência opcional e retorno ao auto | não receberam marcação independente recente; DPI/layout conforme disponibilidade |
| A07/A08 | área vazia reconhecida, campo previamente focado não recebe pacote | colagem em área vazia relatada funcionando 0.7.3; sem teste independente completo A07/A08 |
| P01–P03 | comparação idle e colagem típica CPU/memória, responsividade | aceitos qualitativamente 0.4.2; sem medição instrumental; Performance.md |
| B01–B06 | inventário/proveniência, matriz, licença/segurança, testes, homologação, decisão formal | futuros; ReferenceBenchmark.md |

Antes da distribuição: qualificação real de Windows 10/11 e arquiteturas oferecidas conforme disponibilidade, registro/remoção, reinício, sem host/perda de canal, DPI/monitor e desempenho; isolar qualquer limitação em matriz suportada, não afirmar compatibilidade não demonstrada. TC-05/06 devem definir testes específicos de navegador e compatibilidade antes da implementação.

## Testes automatizados — comandos e fronteiras
`npm test` na raiz (Node 22 originalmente, sem dependências npm; 24.24.0 nesta revisão), `node --check` para JS. Logs históricos e evidências em History/Evidence/ e History/Cycle-020/test-results.txt; log atual `test-results.txt`.
| Área | Arquivos de teste | O que efetivamente valida |
|---|---|---|
| Protocolo/janela/clipboard/worker | core.test.js, command-window.test.js, background.test.js, copy-diagnostics.test.js | Mocks/unitários JS; formatos, destino, copy/paste, offscreen, diagnóstico |
| Concorrência/desempenho | performance.test.js | Simulação de 20/500 abas, serialização, não uso de delay, limite operacional/falhas; não mede máquina real |
| Move/guard | move.test.js, move-worker.test.js | Snapshot, recibo, seleção, revalidação, idempotência, falhas, integração simulada |
| Native | native-broker.test.js, native-worker.test.js | Mocks do canal; guard/confirmação local/interperfil, falhas e códigos |
| Organização | organization.test.js (mais casos em move/worker) | Protocolo 3, propriedades, ordem, grupos distintos, parcial, falhas e segurança, APIs simuladas |
| AHK | ahk-startup/intent/auto/caption/keyboard-routing/name-collision/tab-recognition.test.js | Contratos estáticos do script; não executa AutoHotkey/Win32/UIA |
| Host | NativeHost/main_test.go, smoke.py | Go race/vet e dois processos locais reais, não Chrome/Windows; ver MAINTAINING |
| Chromium | organization-browser.py | Smoke específico: criação/fixação/grupos, homônimos isolados, seleção parcial, grupo existente, mutação do destino; **não** move/clipboard/host/teclado |
| Chromium legado | browser-smoke.py | Smoke copy/move local, clipboard API real, não Windows/AHK/native; exige revisão de opções de segurança antes de rodar (inclui --no-sandbox) |
| Integridade | Tools/Verify-Release.py + Tools/test_verify_release.py | ZIP/árvore, inventário e hashes, comparação com baseline, entradas inválidas; não executa produto |

Smoke organizado: em ambiente autorizado com Python + Playwright e Chromium de teste que permita extensões, `python Tests/organization-browser.py --chromium /caminho/do/chromium`; opcional `--headless`, ou Linux gráfico com Xvfb. Perfil descartável, páginas loopback, logs de fase; sem alterar política. A tentativa real 020 falhou antes das asserções (worker indisponível, política bloqueia extensões). Não repetir sem mudança legítima de infraestrutura. Sem validação real AHK/Chrome Windows pelo agente nesta revisão.
