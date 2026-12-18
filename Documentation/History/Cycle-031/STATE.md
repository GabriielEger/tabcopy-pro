# Estado canônico — 0.9.5 / ciclo 030
Windows 10/11, Chrome 116+, MV3, AutoHotkey v2. Extensão e AHK 0.9.5, marca TabCopy PRO e ícone local original. Host 0.6.0 inalterado. Base integral 0.9.4-stable-bridge (228 arquivos, 227 hashes internos), SHA-256 f07b9170a9aa966349897ef9655a8dccb2ff6c9a4fd88013153c657297b75f36. Referência funcional 0.8.3-last-click, SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed.

## Situação e decisões
- 0.8.3 é referência homologada qualitativamente: um clique válido concluído, validade única 3000 ms, não depender do movimento posterior do cursor; clique posterior fora cancela. 0.9.0 mudou recorte/URLs, não o detector. 0.9.1 alterou filtro UIA. 0.9.2 introduziu par de eventos e popup moderno; 0.9.3 colisões L/Y com Bitwarden. 0.9.4 restaurou literalmente detector e transporte da 0.8.3.
- **0.9.4 reprovada quanto à consistência** pelo usuário: algumas abas funcionam, outras não; retorno parcial, sem diagnóstico por incidente. Não inferir aprovação de S01–S08 nem que toda interferência Bitwarden cessou. Causas específicas de campo ainda não isoladas.
- 0.9.5 corrige duas limitações latentes da 0.8.3: primeiro papel UIA restritivo (Pane/Group/Custom passivos precisam buscar ancestrais com prova), calibração por monitor/DPI/modo que mascarava o modo automático. Mantém prova HTCAPTION, raiz/PID/retângulo, epoch, prazo, emissão, hotkeys e IDs/teclas. Diagnóstico com papéis numéricos e tempo, geometria relativa e código de falha por operação; sem URLs/dados privados. Captura de seleção/clipboard não aguarda badge; seleção de recorte pedida antes de metadados de janela. Pendência de navegação antiga é recusa segura, agora explicitada. Recorte/recuperação preservam ordem e fechamento dos IDs comprovados. Nenhum retry, novo transporte, ampliação de faixa ou MSAA experimental.
- Original ícone TabCopy PRO 16/24/32/48/64/128/256 px, fonte Tools/Generate-Icons.py; registrado no manifesto e popup. Interface aprovada, permissões, protocolo, host e recursos válidos conservados. Marca não significa PRO concluído.
- 175/175 Node (inclui modelos de prova, captura antes de badge, código seguro de falha, ícones, hashes da referência); 16/16 verificador; sintaxe e integridade. Chromium local tem lançador mas executável ausente; tentativa real bloqueada. Windows/AHK real não disponível. Gate Q01–Q08 obrigatório; não declarar 100% resolvido.

## Roadmap R1
| ID | Situação |
|---|---|
| TC-00/01 | Arquitetura e extensão concluídas historicamente. |
| TC-02/03A | Teclado e detecção historicamente aceitos, gate reaberto. Sem comprovação universal de DPI/layout. |
| TC-03 | Movimento legado homologado nos cenários anteriores; recorte imediato implementado 0.9.0, mantido. I01–I08 pertinentes pendentes. |
| TC-04 | G01/G03–G06 aceitos em 0.8.0; G02 condicional; retestar organização e transferências. |
| TC-04R | **Bloqueante.** 0.9.4 melhor que 0.9.3 em campo mas inconsistente. 0.9.5 pronta para Q01–Q08; nova prova não homologada. Obter diagnóstico do mesmo evento se falhar. |
| TC-04A | B01–B03 estudo estático de CopyTab URLs 4.0 e Tab Copy 4.1.1. Esquemas ampliados, recorte imediato, popup reformulado e ícone original implementados por pedido. PRO-01 exportações, PRO-02 abertura de listas, PRO-03 formatos ricos, PRO-04 templates/UX, PRO-05 consolidação planejados. |
| TC-05 | Edge, Brave, Opera planejados após TC-04A. |
| TC-06 | Firefox, distribuição e segurança planejados. |
| 1.0 | Pendente gates e qualificação final. |

## Próxima ação única
Q01–Q08 em Testing.md, começando C/V descartável em abas reais (título, favicon, abas estreitas, fixadas, grupos e páginas normais) e área vazia. Encerre AHK antigo; recarregue mantendo o ID em todos os perfis. Não mexer Bitwarden. Não calibrar previamente. Se alguma falhar, colete as linhas C/V/X e Detecção da bandeja, Último comando do popup (mesmo horário); teste **C** pelo popup na mesma seleção para isolar detector/transporte/worker, sem recortar. Não repetir X incerto. Em caso de necessidade fazer A/B com 0.8.3 em ambiente descartável, nunca simultaneamente e não desinstalar a extensão. Preserve dados e recuperação. Retomar PRO somente após gate real aceito.

## Riscos e limites
- Registros técnicos K/U/X permanecem fisicamente acionáveis, inclusive sem AHK; não são atalhos de uso, não pressionar diretamente (recorte imediato). Eliminação física absoluta continua pendente. Não reintroduzir L/Y/N (Bitwarden), nem mudar registros sem evidência. Instâncias anteriores detectáveis por título são bloqueadas; encerrar manualmente.
- AutoHotkey captura ponto da soltura quando processa evento; atraso/drag/foco/geometria podem recusar com segurança. Não aumentar tolerância ou prazo por hipótese. Não usar calibração antiga para ultrapassar rejeição semântica.
- AHK 6/6 significa inserção de eventos, não entrega Chrome. Sequência de clipboard é filtro de frescor, não ACK. Se clipboard não publicado, recusa segura; não colar pacote anterior.
- Chrome pode recusar páginas internas/extensões/arquivos sem autorização; pendingUrl impede corte antes de estabilização. Recuperação preserva endereços e organização, não sessão. Falhas parciais/incertas não são repetidas.
- Nenhum diagnóstico Windows real por aba fornecido no ciclo 030. Não promover evidências de código/mocks a homologação; não concluir projeto enquanto TC-04R e demais gates estiverem pendentes.
