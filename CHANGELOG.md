# Changelog — TabCopy PRO

Todas as alterações relevantes do projeto são documentadas neste arquivo seguindo versionamento semântico enxuto rumo à `1.0.0`.

## [0.10.0] — PRO-01: Exportação Multi-Escopo & Multi-Formato + Download
### Adicionado
- **`Extension/export-snapshot.js`**: captura isolada em 5 escopos (`selected`, `active`, `group`, `window`, `all`), preservando ordem visual, grupos sem confundir homônimos, fallback explícito `active-ungrouped` e exclusão de janelas anônimas e URLs com credenciais.
- **`Extension/export-formats.js`**: serialização em 7 formatos — URLs, Título + URL (1 e 2 linhas), Somente títulos, Markdown (com escape de colchetes e parênteses), CSV protegido contra *formula injection* (`=`, `+`, `-`, `@`, `\t`, `\r`) e JSON PRO v1 (`schema: "tabcopy-export"`), com opções opt-in de deduplicação e ordenação por título.
- **Aba Exportar no Popup (`popup.html`, `popup.css`, `popup.js`)**: navegação **Transferir | Exportar** mantendo Transferir como padrão intacto, contagem de abas/grupos/janelas, prévia fiel, botão **Copiar** e botão **Baixar arquivo** via Blob (sem novas permissões).
- **`Tests/pro-export.test.js`**: cobertura automatizada para `PRO-E01`–`PRO-E04`, `PRO-E07` e `PRO-X01` (212/212 testes Node passando).

## [0.9.10] — Fast-Flow Runtime
### Melhorado
- **Worker UIA pré-aquecido (`--standby`)**: `ProofWorker.ahk` mantém `IUIAutomation2` carregado em processo isolado (0% CPU ocioso, sem polling, protegido por Windows Job Object), reduzindo a latência por clique de `150–500+ ms` para `< 1 ms`.
- **Disparo instantâneo (`0 ms`)**: `WaitRelease()` aguarda apenas modificadores conflitantes (`Alt`/`Shift`/`Win`); `SendChord()` emite acorde compacto de 4 eventos quando `Ctrl` já está pressionado.
- **Espera cooperativa no `Ctrl+V`**: `WaitClipboardFresh()` aguarda até 350 ms em fatias de 15 ms (cancelável na troca de janela) antes de abortar uma colagem ultra-rápida.
- **Clique rápido em janela inativa**: `MouseUp()` usa `Context(true)` com uma única janela de 25 ms para conclusão de ativação do SO em `CompleteClickProof()`, preservando o gate estrito de foco.
- **`write-verify` em sessão única**: `offscreen.js`, `clipboard.js` e `instant-cut.js` gravam e releem o clipboard dentro da mesma sessão offscreen no `Ctrl+X`.
- **Tolerância de micro-movimento**: `SameClick()` calibrado de `5 DIP` para `10 DIP` em `TabStrip.ahk`.

## [0.9.9] — Revisão Profunda de Confiabilidade
### Corrigido
- `CreateProcessW(..., CREATE_SUSPENDED)` movido para fora de `Critical("On")` em `ProofSupervisor.ahk`.
- Desarme de `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` em `ProofCancel(false)` na conclusão normal.
- Separação entre `proof-context-lost` e timeouts/falhas reais nos contadores diagnósticos.
- Clamp de `elapsedMs`/`firstMs` em `ProofWireEncode` contra wrap 32-bit de `A_TickCount`.
- Handlers `.catch()` anexados às promessas perdedoras de `Promise.race` em `clipboard.js` e `native-broker.js`.
- Inicialização explícita de `Regions := Map()` em scripts headless para eliminar diálogo `#Warn` no AutoHotkey v2.

## [0.9.8] — Baseline Resilient Runtime
- Isolamento completo de COM/UIA em processo filho por clique (`ProofSupervisor.ahk`, `ProofWorker.ahk`, `ProofWire.ahk`).
- Preflight/probe do documento offscreen e escrita coalescida de diagnóstico fora do lock principal.
- Recuperação local FIFO de até 5 recortes (8 MB UTF-8) em `chrome.storage.local`.
