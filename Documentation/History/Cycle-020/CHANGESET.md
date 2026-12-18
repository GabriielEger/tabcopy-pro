# Inventário de alterações — 0.1.0 → 0.2.0

Baseline original preservada. Comparação SHA-256 por caminho; manifesto e este relatório são gerados separadamente.

## Adicionados (8)

- `AutoHotkey/TabCopy.ahk`
- `Documentation/Performance.md`
- `Documentation/test-results-0.1.0.txt`
- `Extension/single-flight.js`
- `Tests/background.test.js`
- `Tests/browser-smoke.py`
- `Tests/performance.test.js`
- `Tools/Measure-Chrome.ps1`

## Alterados (12)

- `Documentation/Architecture.md`
- `Documentation/STATE.md`
- `Documentation/Testing.md`
- `Documentation/test-results.txt`
- `Extension/background.js`
- `Extension/clipboard.js`
- `Extension/manifest.json`
- `Extension/popup.html`
- `Extension/popup.js`
- `Extension/tabs.js`
- `README.md`
- `package.json`

## Excluídos (0)


## Inalterados (4)

- `Extension/offscreen.html`
- `Extension/offscreen.js`
- `Extension/protocol.js`
- `Tests/core.test.js`

Nenhuma movimentação identificada. O arquivo de resultados original foi preservado também como `Documentation/test-results-0.1.0.txt`; não é exclusão ou movimentação.

Política: pacote integral, CRC e comparação de inventário/hash após extração limpa. O SHA-256 externo do ZIP é separado. Não é assinatura criptográfica de autoria.

## 0.2.0 → 0.3.0
Novos: Extension/command-window.js, Tests/command-window.test.js, Documentation/test-results-0.2.0.txt. Alterados: AHK, manifesto, worker, popup HTML/JS, teste de integração, package.json, README, STATE, Architecture, Performance, Testing, CHANGESET, test-results e SHA256SUMS. Nenhuma exclusão/movimentação. Baseline original preservada. Referências: https://developer.chrome.com/docs/extensions/reference/api/commands ; https://www.autohotkey.com/docs/v2/lib/Send.htm ; https://www.autohotkey.com/docs/v2/lib/_HotIf.htm .

## 0.4.0 — ciclo 004
Baseline integral 0.3.0 (29 arquivos), SHA e manifesto verificados. Sem exclusões/movimentações. Alterados README, package.json, manifest/popup/tabs, performance.test.js, script AHK, STATE/Architecture/Testing/Performance/CHANGESET e evidências. Novos: Iniciar-TabCopy.cmd e histórico test-results-0.3.0.txt. Manifesto recalculado. H06a/H08 aprovados pelo usuário; H06b/H07a/b falharam. K/U preservados; bridge Win32 SendInput, soltura física, contagem de eventos, calibração um ponto, diagnóstico por letras, autoteste ABI. Retirada integral de pausas por solicitação do usuário. 29 testes Node aprovados, Windows não executado. Native Messaging investigado, não implementado. Sem fechamento de abas.

### Inventário verificado (exceto manifesto)
- Inclusões: Documentation/test-results-0.3.0.txt, Iniciar-TabCopy.cmd
- Exclusões: nenhuma
- Alterados: AutoHotkey/TabCopy.ahk, Documentation/Architecture.md, Documentation/CHANGESET.md, Documentation/Performance.md, Documentation/STATE.md, Documentation/Testing.md, Documentation/test-results.txt, Extension/manifest.json, Extension/popup.html, Extension/tabs.js, README.md, Tests/performance.test.js, package.json
- Inalterados: 15

## 0.4.1
Alterados AutoHotkey/TabCopy.ahk, Iniciar-TabCopy.cmd, README.md, package.json, documentação de estado/arquitetura/testes e manifesto. Adicionados histórico de testes 0.4.0 e teste estático de inicialização. Nenhuma exclusão. Extensão idêntica à 0.4.0.

## Ciclo 006 / 0.4.2
Alterados AutoHotkey/TabCopy.ahk (intenção de clique, guardas e remoção de atalhos de diagnóstico), Iniciar-TabCopy.cmd (versão), package.json, Tests/ahk-startup.test.js (assinatura do predicado), README.md, Documentation/STATE.md, Architecture.md, Testing.md, CHANGESET.md, test-results.txt e manifesto. Incluídos Tests/ahk-intent.test.js e Documentation/test-results-0.4.1.txt. Nenhuma exclusão. Extension/ idêntica à 0.4.1. Sem cumulativo; ZIP integral. Performance.md preservado, desempenho pendente. Decisão: exigir clique no destino e intenção de uma operação por 30 s para reduzir captura indevida de edição. Não é identificação semântica. H06b histórico reprovado, removido do gate. TC-02 aberto, TC-03 bloqueado.

## Ciclo 007 / 0.4.3
Alterados AHK, lançador (versão), package.json, Tests/ahk-intent.test.js (adaptado e dois novos testes estáticos), README e documentação STATE/Testing/Architecture/Performance/CHANGESET/test-results, manifesto. Inclusão: Documentation/test-results-0.4.2.txt. Nenhuma exclusão ou movimentação. Extensão idêntica. ZIP integral. Decisão: corrigir corrida potencial de callbacks e ampliar faixa de cópia sem alterar faixa de colagem. Causa raiz não confirmada. 39 verificações Node aprovadas, AHK real não testado.

## Ciclo 008 / 0.4.4
Alterações no AHK, testes estáticos, documentação, versão do lançador/package e manifesto. Histórico de testes 0.4.3 preservado. Extensão idêntica. Faixa unificada, cancelamento nativo e restrição dos hooks de mouse. ZIP integral.

## Ciclo 009 — 0.4.4 → 0.5.0
Comparação por caminho e SHA-256; relatório e manifesto gerados separadamente. Baseline preservada.

### Inclusões (4)
- `Documentation/test-results-0.4.4.txt`
- `Extension/move.js`
- `Tests/move-worker.test.js`
- `Tests/move.test.js`

### Alterações (14)
- `AutoHotkey/TabCopy.ahk`
- `Documentation/Architecture.md`
- `Documentation/STATE.md`
- `Documentation/Testing.md`
- `Documentation/test-results.txt`
- `Extension/background.js`
- `Extension/manifest.json`
- `Extension/popup.html`
- `Extension/popup.js`
- `Extension/tabs.js`
- `Iniciar-TabCopy.cmd`
- `README.md`
- `Tests/ahk-intent.test.js`
- `package.json`

### Exclusões (0)

### Inalterados (21)
- `Documentation/Performance.md`
- `Documentation/test-results-0.1.0.txt`
- `Documentation/test-results-0.2.0.txt`
- `Documentation/test-results-0.3.0.txt`
- `Documentation/test-results-0.4.0.txt`
- `Documentation/test-results-0.4.1.txt`
- `Documentation/test-results-0.4.2.txt`
- `Documentation/test-results-0.4.3.txt`
- `Extension/clipboard.js`
- `Extension/command-window.js`
- `Extension/offscreen.html`
- `Extension/offscreen.js`
- `Extension/protocol.js`
- `Extension/single-flight.js`
- `Tests/ahk-startup.test.js`
- `Tests/background.test.js`
- `Tests/browser-smoke.py`
- `Tests/command-window.test.js`
- `Tests/core.test.js`
- `Tests/performance.test.js`
- `Tools/Measure-Chrome.ps1`


## Ciclo 010 — 0.5.0 → 0.6.0
Baseline ZIP integral e manifesto verificados; nenhuma reconstrução cumulativa. Alterações: canal Native Messaging, guard de origem, fallback manual, instalador HKCU, host local e testes; AHK sem mudança funcional.
Inventário: 41 → 57 arquivos; 16 inclusões, 16 alterações, 0 exclusões.

### Inclusões
- `Documentation/test-results-0.5.0.txt`
- `Extension/native-broker.js`
- `Instalar-Host.cmd`
- `NativeHost/Go-LICENSE.txt`
- `NativeHost/Go-PATENTS.txt`
- `NativeHost/Install-Host.ps1`
- `NativeHost/Uninstall-Host.ps1`
- `NativeHost/go.mod`
- `NativeHost/main.go`
- `NativeHost/main_test.go`
- `NativeHost/smoke.py`
- `NativeHost/tabcopy-host-386.exe`
- `NativeHost/tabcopy-host-amd64.exe`
- `NativeHost/tabcopy-host-arm64.exe`
- `Tests/native-broker.test.js`
- `Tests/native-worker.test.js`

### Alterações
- `AutoHotkey/TabCopy.ahk`
- `Documentation/Architecture.md`
- `Documentation/CHANGESET.md`
- `Documentation/STATE.md`
- `Documentation/Testing.md`
- `Documentation/test-results.txt`
- `Extension/background.js`
- `Extension/manifest.json`
- `Extension/move.js`
- `Extension/popup.html`
- `Extension/popup.js`
- `Iniciar-TabCopy.cmd`
- `README.md`
- `SHA256SUMS.txt`
- `Tests/move.test.js`
- `package.json`

### Exclusões
- Nenhuma

## Ciclo 011 — revisão documental R1 (versão funcional 0.6.0)
Inclusão: Documentation/ReferenceBenchmark.md. Alterações: README.md, Documentation/STATE.md, Architecture.md, Testing.md, CHANGESET.md, SHA256SUMS.txt. Nenhuma exclusão; nenhum código, binário ou teste alterado. Evidências históricas preservadas. Validação documental e integridade do pacote, sem repetição de testes funcionais por ausência de alteração executável.


## Ciclo 012 — 0.6.1
Inclusões: `Extension/local-guard.js`, `Documentation/test-results-0.6.0.txt` (evidência anterior preservada). Alterações: `Extension/background.js`, `Extension/move.js`, `Extension/manifest.json`, `Extension/popup.html`, `Extension/popup.js`, `Tests/move.test.js`, `Tests/move-worker.test.js`, `package.json`, `README.md`, `Documentation/STATE.md`, `Documentation/Architecture.md`, `Documentation/Testing.md`, `Documentation/CHANGESET.md`, `Documentation/test-results.txt`, `SHA256SUMS.txt`. Nenhuma exclusão. AHK/lançador/host/instalador e binários intocados. Protocolo e permissões inalterados. Testes 82 Node, 8 Go, 1 smoke Linux; sintaxe JS e go vet aprovados. Windows pendente. Roadmap R1 integralmente preservado.


## Ciclo 013 — 0.6.2
Baseline 0.6.1. Alterados move.js/background.js (integridade local e revalidação), manifesto/popup/package (versão), move.test.js (3 regressões), browser-smoke.py (versão dinâmica e teste seletivo), README e documentação de estado/arquitetura/testes/histórico, evidências e hashes. Acrescentado test-results-0.6.1.txt para preservar evidência. Sem exclusões, sem modificações AHK/host/binários/instaladores. TC-03 segue aberto.


## Ciclo 014 — 0.7.0
Base: 0.6.2 integral, preservada. Homologação M07/M08/M05/M10 aceita; regressão Ctrl+C/V e restrição a maximizado. TC-03A iniciado. AutoHotkey/TabStrip.ahk novo: UIA pontual com limites, contexto, fallback persistente e funções de geometria. TabCopy.ahk: inicia ativo, arma com resultado semântico ou calibração explicitamente salva, invalida stale geometry/epoch, diagnóstico, autoteste geométrico; Win32 ABI preservado. Iniciar-TabCopy.cmd e versões de extensão/pacote atualizados. background/popup: diagnóstico copy sem conteúdo, erro explícito de comprovante anterior. Testes de worker, diagnósticos e contratos estáticos; roteiro A01–A06. NativeHost e transferência preservados. Sem alteração de funcionalidade destrutiva, protocolos, permissões ou cadência. Decisões: UIA direta sem dependência de terceiros, fallback manual opcional por dispositivo/DPI/modo, limite suave de consulta; quando salvo, manual tem precedência naquela geometria.
Inventário: 65 arquivos; 4 inclusões (TabStrip.ahk, ahk-auto.test.js, copy-diagnostics.test.js, test-results-0.6.2.txt), 18 modificações incluindo relatório/manifesto, 0 exclusões. 92 testes Node aprovados; 7 novos (6 estáticos e 1 de diagnóstico simulado), regressão worker reforçada.


## Ciclo 015 — 0.7.1 (vigente)
Baseline integral 0.7.0 verificada por SHA externo e manifesto interno. Alterações: AutoHotkey/TabCopy.ahk (renomeação, autoteste, identificação), Iniciar-TabCopy.cmd, package.json, testes estáticos ahk-auto/ahk-intent adaptados, novo ahk-name-collision.test.js, README, STATE, Testing, CHANGESET, evidências e manifesto. Extension, NativeHost e TabStrip.ahk preservados integralmente. Nenhuma exclusão.


## Ciclo 016 — 0.7.2
Baseline 0.7.1. Alterações AHK/TabStrip: caminho de caption nativo, proteção de colagem capturada, configuração de CutLetter e autoteste geométrico; launcher/package identificam 0.7.2. Extension e NativeHost byte a byte preservados. Novos testes estáticos em ahk-caption.test.js; dois contratos anteriores adaptados. README, STATE, Architecture, Performance, Testing e histórico/evidências atualizados. Nenhuma exclusão. Causa específica do Ctrl+X ainda não comprovada; nenhum avanço de gate operacional sem homologação.

## Ciclo 017 — 0.7.2 → 0.7.3
Correção de roteamento contextual: C/V/X compartilham captura pendente, fila de uma solicitação vinculada à interação; validação pelo clique e faixa em vez de retângulo estrito, exceções VK/SC e diagnóstico de passagem nativa. Sem alteração de Extension/NativeHost/instalador. Baseline e evidência de 0.7.2 preservadas; novas verificações estáticas em Tests/ahk-keyboard-routing.test.js; contratos anteriores adaptados. Nenhum gate Windows declarado aprovado pelo agente.

## Ciclo 018 — 0.7.3 → 0.7.4
Corrigida restrição semântica a TabList: prova independente TabItem/TabList e verificação de raiz por RawView/CompareElements com caminho HWND anterior preservado. Faixa comum pós-clique; exceções VK/SC para Ctrl/Shift; prefiltragem de mouse simplificada; diagnóstico independente por operação, inclusive no caminho nativo. Nenhum novo atalho. Extensão/host/instalador nativo byte a byte preservados. Novo Tests/ahk-tab-recognition.test.js, três arquivos de contratos estáticos adaptados, evidência 0.7.3 preservada. Baseline 0.7.3 íntegra; 113 testes Node aprovados; execução Windows pendente. Causa operacional não comprovada. R1 preservado.

## Ciclo 019 — 0.7.4 → 0.8.0
TC-02 e TC-03A aceitas na homologação 0.7.4; TC-04 implementada. Inclusões: módulo organization.js, testes organization.test.js e organization-browser.py, evidência histórica 0.7.4. Alterações em protocolo/append/move/worker/guards/manifesto/popup, testes elegibilidade e documentação; AHK/lançador e NativeHost intactos. Sem exclusões. Gate G01–G06 em Testing.md; próximo TC-04A após homologação. 126 Node aprovados, Chromium real inconclusivo.

## Ciclo 020 — 0.8.0 / revisão de validação R1
Revisão não funcional: README, STATE (cabeçalho/gate vigente e histórico), Testing, ReferenceBenchmark (inventário BEN e registro de entrada), CHANGESET, test-results, Tests/organization-browser.py e manifesto interno. Preservadas evidências 0.8.0 em test-results-0.8.0.txt. Extensão, AHK, host, lançadores e package.json inalterados. O Chromium local bloqueia instalação de extensões por política; não contornada. Gate G pendente; não se atribui nova versão funcional nem homologação.
