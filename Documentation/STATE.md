# Estado canônico — 0.10.0 / ciclo 036 (PRO-01 + Fast-Flow)
Windows 10/11, Chrome 116+, MV3, AutoHotkey v2. Extensão e AHK **0.10.0**, marca/ícone originais TabCopy PRO preservados. Host 0.6.0 inalterado. Base integral 0.9.8-resilient-runtime (307 arquivos, 306 hashes internos), SHA-256 906da10b4cf4f8c496e29b09dbafa144010f107fea9d7c7e0f3ed7fa10bc520d. Referência funcional 0.8.3-last-click, SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed.

## Política de versionamento (SemVer enxuto rumo à 1.0.0)
- `0.9.9` (ciclo 034): revisão profunda de confiabilidade do runtime (5 correções + `#Warn Regions`).
- `0.9.10` (ciclo 035): **Fast-Flow Runtime** — worker UIA pré-aquecido (`--standby`), `WaitRelease` zero-wait + `SendChord` 4-eventos com `Ctrl` segurado, `WaitClipboardFresh` cooperativo (350 ms), clique rápido em janela inativa, `write-verify` em sessão única no Chrome, `SameClick` 10 DIP. Aprovado qualitativamente pelo usuário em uso real.
- `0.10.0` (ciclo 036 — **atual**): **PRO-01 — Exportação Multi-Escopo & Multi-Formato + Download** (`export-snapshot.js`, `export-formats.js`, aba **Exportar** no popup com 5 escopos, 7 formatos incluindo CSV seguro contra formula injection e JSON PRO v1, dedup/sort opt-in, Copiar e Baixar via Blob). Canal A (`TABCOPY::`) e runtime AHK permanecem isolados e intactos.
- `0.11.0` (ciclo 037 — **próximo**): **PRO-02 — Abrir URLs em Lote (Importação)** (lista de URLs, Título+URL, Markdown, blocos `[Grupo]`/`# Grupo` e roundtrip JSON PRO v1; prévia de aceitos/rejeitados/duplicatas; dedup opt-in; confirmação explícita sem fechar abas existentes).
- `0.12.0` (ciclo 038): **PRO-03/04 Consolidado — Formatos Ricos, Templates & Favoritos** (Link rico HTML+Plain, Tabela HTML, BBCode, templates declarativos seguros `{title}`/`{url}`/`{domain}`/`{index}`/`{group}`/`{window}`, persistência local de formato/escopo favorito).
- `0.13.0` (ciclo 039): **TC-05 — Compatibilidade Universal Chromium** — suporte 100% funcional para **Microsoft Edge, Brave, Opera e Vivaldi** (detecção multi-navegador no AHK/UIA para barras de abas horizontais/verticais, paridade de APIs/grupos e transferência direta entre navegadores Chromium distintos).
- `0.14.0` (ciclo 040): **TC-06 — Mozilla Firefox & Motor Cross-Browser** — build dedicado para **Firefox** (camada de compatibilidade WebExtensions/MV3 para clipboard, background e grupos de abas + detecção AHK/UIA da barra de abas do Firefox + transferência cruzada Chromium ↔ Firefox).
- `1.0.0` (ciclo 041): **PRO-05 — Consolidação, Matriz Universal de Navegadores & Release 1.0** (QA final ponta a ponta em Chrome, Edge, Brave, Opera, Vivaldi e Firefox, pacotes de release verificados com `Verify-Release.py`, instalador/distribuição limpa e encerramento da v1.0).
- **Fora do escopo da 1.0.0 (pós-1.0):** `PRO-S01` (gerenciador de sessões salvas) e `contextMenus` (somente se solicitado explicitamente, para não adicionar permissão extra ao manifesto).

## Roadmap R1 (completo rumo à 1.0.0 com compatibilidade universal)
| Versão / ID | Situação |
|---|---|
| `0.9.9` / `0.9.10` (TC-04R) | **Concluído no workspace** (Fast-Flow validado qualitativamente em campo). |
| `0.10.0` (PRO-01 + Download) | **Implementado e testado (212/212 Node)** — pronto para teste visual no Chrome. |
| `0.11.0` (PRO-02 Abrir URLs) | **Próxima etapa** — parser seguro + aba Abrir URLs + roundtrip JSON PRO v1. |
| `0.12.0` (PRO-03/04 Enxuto) | Planejado — HTML rico, Tabela HTML, BBCode, Templates declarativos e favoritos locais. |
| `0.13.0` (TC-05 Chromium Universal) | Planejado — suporte completo a **Edge, Brave, Opera e Vivaldi** (extensão + AHK/UIA + transferência entre navegadores). |
| `0.14.0` (TC-06 Firefox & Cross-Browser) | Planejado — suporte completo ao **Firefox** (WebExtensions/MV3 + AHK/UIA + transferência Chromium ↔ Firefox). |
| `1.0.0` (PRO-05 Release Final) | Planejado — QA final da matriz universal de navegadores, pacotes ZIP verificados e lançamento v1.0. |

## Próxima ação única
Recarregar a extensão em `chrome://extensions`, testar rapidamente a nova aba **Exportar** (`0.10.0`) e seguir imediatamente para a implementação da **`0.11.0` (PRO-02 — Abrir URLs em Lote)**.

## Riscos e limites
- Registros técnicos K/U/X ainda fisicamente acionáveis inclusive sem AHK; remoção física absoluta pendente. Não usar diretamente, nem alterar Bitwarden/L/Y/N. Instâncias anteriores detectáveis por título são bloqueadas; encerrar manualmente.
- AHK captura ponto ao processar evento; atraso/drag/foco/geometria podem recusar legitimamente. A captura física única evita consulta de duas posições distintas, mas não garante ponto no instante exato de evento OS se AHK for agendado tarde. COM agora isolado por processo filho, prazo original protegido; launch/Win32/clipboard/OS podem atrasar thread e #HotIfTimeout 100 pode deixar tecla nativa. One-shot até 2850 ms não garante agendamento físico exato, mas prova tardia não autoriza. Job opcional; manter handle/OnExit; sem job, crash do pai pode deixar filho até término. Não instalar automaticamente atividade de keepalive ou alteração de política. Rejeição explícita e conflito de controle/raiz continuam negando. Sem calibração obrigatória; fallback opcional apenas para indisponibilidade, não para denegação.
- SendInput 6/6 indica inserção, não entrega Chrome; sequence clipboard é filtro de frescor, não ACK. Single-flight ainda recusa operações realmente simultâneas; V antes de publicação/fechamento confirmado pode ser recusado com segurança. Não colar um pacote anterior nem executar retry cego. Relatar essa corrida separadamente se persistir.
- Chrome pode recusar páginas internas/extensões/file sem autorização; pendingUrl impede corte antes de estabilização. Recuperação de URLs/organização não restaura sessão/formulários. Quota indisponível impede fechamento; rollback pré-remoção é best-effort (não transação), após remove incerto manter lote novo. Rotação pode expulsar lote antigo incerto; restaure antes se necessário.
- Diagnóstico desacoplado pode ficar atrasado enquanto API não responde; não é ACK. Sem timeout/retry de IO ou mutação incerta; lock real pode permanecer até API responder/reinício do worker, não liberar prematuramente. Todos os gates Windows e PRO futuros continuam pendentes. Homologação anterior não é teste deste ciclo; não declarar 100% concluído.
