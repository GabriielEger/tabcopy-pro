# Estado canônico — 0.9.6 / ciclo 031
Windows 10/11, Chrome 116+, MV3, AutoHotkey v2. Extensão e AHK 0.9.6, marca/ícone originais TabCopy PRO preservados. Host 0.6.0 inalterado. Base integral 0.9.5-context-proof (257 arquivos, 256 hashes internos), SHA-256 dbac4676bc88f7b2acd1a44c5674c0937c68da1e3c74a6224de2d3a04dd67841. Referência funcional 0.8.3-last-click, SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed.

## Situação e decisões
- 0.8.3 é referência homologada qualitativamente: um clique válido concluído, validade única 3000 ms, independente do cursor posterior; clique posterior fora cancela. 0.9.0 mudou recorte/URLs, não o detector. 0.9.1 alterou UIA; 0.9.2 par/novo popup; 0.9.3 colisões L/Y com Bitwarden; 0.9.4 restaurou literalmente detector/transporte; 0.9.5 corrigiu wrappers/calibração e corrida de captura. Preserve decisões e bloco de transporte da referência (testes por hash).
- **Último relato 0.9.5: melhora parcial, atalhos falham em google.com, inconsistência ainda percebida.** Limite de 20 recortes impede uso contínuo de X; usuário determina limite 5, novo recorte expulsa o mais antigo, sempre rotativo. Q01–Q08 não formalmente homologados; causa Google em campo não isolada. Nenhuma atribuição automática de aprovação.
- 0.9.6: FIFO em storage.local por perfil, mesma chave cutRecoveryV1. Até cinco grupos, ordem de inserção, 8.000.000 bytes limite em UTF-8; lê legado sem apagar no startup. No recorte seguinte guarda quatro anteriores e novo (ou menos por bytes). Persistência antes de publicar/fechar, rollback best-effort de histórico pré-remoção, nunca após tentativa de fechar. Histórico não é backup permanente. Recorte imediato, clipboard, URLs suportados, preservação de organização, recuperação, popup original e host mantidos.
- Corrigido bloqueio de single-flight por sequência cosmética de badge: pump independente, coalescência de estados, nenhuma espera por badge na operação. Não permite operações destrutivas concorrentes, nem fila/repetição automática.
- Prova de contexto: mesma política de raiz/PID/retângulo/papéis da 0.9.5, TabStrip.ahk byte a byte idêntico, mesma emissão e gate da 0.8.3. Nova re-observação única apenas quando UIA indisponível no primeiro acesso, mesma geração, hook e geometria, dentro do primeiro segundo; mesma coordenada, validade máxima 3000 ms; nenhuma nova letra, polling, reenvio ou bypass por domínio. Hipótese testada estaticamente, não correção comprovada de Google.
- Google HTTPS e search URLs aceitos pelo protocolo; worker mock C/X/V origem Google e destino Google executou, não prova hotkey/Chrome real. Solicitação de diagnóstico no incidente enviada durante ciclo. Sem trace, não atribuir falha à página, UIA, foco ou Chrome Commands. 
- 183/183 Node, 16/16 verificador, sintaxe. 60 recortes simulados, rotação/migração/rollback/quota incerta, badge lento, Google mock e regressões ancoradas. Windows/AHK indisponível; Chromium local sem binário executável, bloqueio histórico persiste. Homologação prática necessária.

## Roadmap R1
| ID | Situação |
|---|---|
| TC-00/01 | Arquitetura e extensão concluídas historicamente. |
| TC-02/03A | Teclado e detecção historicamente aceitos, gate reaberto. Sem comprovação universal de DPI/layout. |
| TC-03 | Movimento legado homologado nos cenários anteriores; recorte imediato implementado 0.9.0, mantido. I01–I08 pertinentes pendentes. |
| TC-04 | G01/G03–G06 aceitos em 0.8.0; G02 condicional; retestar organização e transferências. |
| TC-04R | **Bloqueante.** 0.9.5 melhorou, mas o usuário relata falha em google.com e inconsistência. 0.9.6 implementa rotação, liberação do lock cosmético e reconsulta de UIA; T31-01–08 obrigatórios. Nenhuma homologação formal dos novos cenários. |
| TC-04A | B01–B03 estudo estático de CopyTab URLs 4.0 e Tab Copy 4.1.1. Esquemas ampliados, recorte imediato, popup reformulado e ícone original implementados por pedido. PRO-01 exportações, PRO-02 abertura de listas, PRO-03 formatos ricos, PRO-04 templates/UX, PRO-05 consolidação planejados. |
| TC-05 | Edge, Brave, Opera planejados após TC-04A. |
| TC-06 | Firefox, distribuição e segurança planejados. |
| 1.0 | Pendente gates e qualificação final. |

## Próxima ação única
T31-01–T31-08 em Testing.md. Começar C/V não destrutivo em Google e outros sites, mesmas janelas/perfis. Atualizar sem desinstalar mantendo ID, encerrar AHK anteriores; não calibrar previamente nem modificar Bitwarden. Testar X descartável após C/V e executar pelo menos 12 recortes com confirmação FIFO por perfil. Se falhar, coletar Detecção e C/V/X da bandeja e Último comando do popup do mesmo evento; comparar C pelo botão na mesma seleção (sem recortar). Não repetir X incerto. Só prosseguir PRO-01/02 após gate real. Não iniciar nova rodada especulativa de transporte: se necessário A/B 0.8.3 no ambiente descartável, uma instância por vez, mantendo recuperação.

## Riscos e limites
- Registros técnicos K/U/X ainda fisicamente acionáveis inclusive sem AHK; remoção física absoluta pendente. Não usar diretamente, nem alterar Bitwarden/L/Y/N. Instâncias anteriores detectáveis por título são bloqueadas; encerrar manualmente.
- AHK captura ponto ao processar evento; atraso/drag/foco/geometria podem recusar legitimamente. Reconsulta UIA não garante latência do provedor, não pode se sobrepor a rejeição explícita. Sem calibração obrigatória; fallback opcional só na indisponibilidade inicial.
- SendInput 6/6 indica inserção, não entrega Chrome; sequence clipboard é filtro de frescor, não ACK. Single-flight ainda recusa operações realmente simultâneas; V antes de publicação/fechamento confirmado pode ser recusado com segurança. Não colar um pacote anterior nem executar retry cego. Relatar essa corrida separadamente se persistir.
- Chrome pode recusar páginas internas/extensões/file sem autorização; pendingUrl impede corte antes de estabilização. Recuperação de URLs/organização não restaura sessão/formulários. Quota indisponível impede fechamento; rollback pré-remoção é best-effort (não transação), após remove incerto manter lote novo. Rotação pode expulsar lote antigo incerto; restaure antes se necessário.
- Todos os gates Windows e PRO futuros continuam pendentes. Homologação anterior não é teste deste ciclo; não declarar 100% concluído.
