# TabCopy PRO — Especificação Executável, Roadmap Definitivo & Gates (Camada 3 / Módulos 09–16)

> **Protocolo:** Prompt Mestre v5.0 GOLD (`L2 — REVAMP`)  
> **Baseline:** `v1.1.4` (`6bdbde9`) · **Destino:** Roadmap Final Definitivo (`v1.2.0` -> `v1.4.0`)  
> **Gates:** `G0 ✅` · `G1 ✅` · `G2 ✅` · `G3 ✅ aprovado` · `G4 ✅ aprovado`

---

## 09. Especificação Executável (`SFC-`), Paridade e Microcopy

### 9.1 Contratos Antes -> Depois por Superfície
- **`SFC-001` (Header & Tablist):**
  - *Antes:* Largura travada `480px`; 3 abas sem roving `tabindex` nem setas; `#theme-icon` congelado em sol; dark CSS duplicado.
  - *Depois:* `width: min(480px, 100vw); min-width: 320px;`; 4 abas (`Transfer`, `Export`, `Open URLs`, `Workspaces`) com roving `tabindex`, `ArrowLeft/ArrowRight/Home/End` + `Alt+1..4`; `#theme-icon` sincronizado (`Auto` = monitor, `Dark` = lua, `Light` = sol); `@media (max-width: 380px)` empilha grids 2-col e compacta labels sem overflow.
- **`SFC-002` (Transfer & Cut Recovery):**
  - *Antes:* `Paste` cego; `.help-drawer` dentro de `.utility-bar` flex; descarte via `window.confirm()`; restauração só de lote inteiro.
  - *Depois:* Botão discreto `Ver clipboard` (Clipboard Peek sob demanda); `.help-drawer` extraído para linha própria abaixo da `.utility-bar` (zero deslocamento de `#open-shortcuts`); descarte *Undo-First* (`6s` / `Ctrl+Z`, fail-safe se popup fechar); cada URL expandida vira botão clicável para reabrir 1 aba; dica adaptada ao SO/atalhos.
- **`SFC-003` & `SFC-004` (Export & Open URLs):**
  - *Antes:* IPC sem debounce no `input`; `.chip` com `21px`; dedup apenas intra-lote no Open URLs.
  - *Depois:* Debounce `150ms` com revisão monotônica; `.chip` com `min-height: 26px`; filtro rápido por texto/domínio no Export; toggle `Ignorar abas já abertas nesta janela` no Open URLs; `#import-errors` com `role="alert"`.
- **`SFC-007` (Nova — Workspaces Locais):**
  - Salvar janela atual (ou grupo ativo) com nome em `chrome.storage.local` (`workspacesV1`, limite seguro 30 snapshots / 4 MB UTF-8), restaurar em nova janela ou na janela atual preservando grupos/cores/pins, exportar JSON, excluir com *Undo-First* (`6s`).

### 9.2 Matriz de Paridade Contextual (`Capacidade × Superfície × Ambiente`)

| Capacidade | Popup (Chromium) | Popup (Firefox) | Companion (Windows) | macOS / Linux |
|---|---|---|---|---|
| Copy / Cut / Paste (grupos + pins) | Sim | Sim (`tabGroups` fallback seguro) | Sim (`Ctrl+C/X/V` na barra) | Via popup / `Ctrl+Shift+K/U/X` |
| Cut Recovery Undo-First + 1-aba | Sim | Sim | N/A (gerido no perfil) | Sim |
| Clipboard Peek sob demanda | Sim (Offscreen) | Sim (`navigator.clipboard`) | N/A | Sim |
| Workspaces / Snapshots locais | Sim | Sim | N/A | Sim |
| 10 idiomas + WCAG 2.2 AA | Sim | Sim | Sim (`CompanionI18n.ahk`) | Sim |

### 9.3 Glossário Canônico & Microcopy Cirúrgica (Pilar 12)
- **Termos únicos:** `Transferir` (nunca "Mover/Sincronizar" misturado), `Recortar` (salvar e fechar), `Recuperação` (lotes recortados), `Workspaces` (coleções salvas).
- **Fórmula de Erro:** *O que ocorreu + Estado dos dados + Próxima ação.* Ex.: `"Não foi possível gravar no clipboard. Nenhuma aba foi fechada. Tente clicar novamente ou verifique permissões."`
- **Empty State (Workspaces):** `"Nenhum workspace salvo ainda. Salve a janela atual para reabrir projetos inteiros em 1 clique — 100% local."` + CTA primário `"Salvar janela atual"`.
- **Ações:** Sempre *Verbo + Objeto* (`"Restaurar lote"`, `"Descartar lote"`, `"Desfazer"`, `"Abrir 5 abas"` — nunca `"OK"` ou `"Sim"`).

---

## 10. Design System (`CMP-`), Diff de Tokens, 9 Estados & Máquinas de Estado (`K08`)

### 10.1 Diff de Tokens Semânticos (`OKLCH` + WCAG 2.2 AA / APCA Verificado)

| Token | Antigo (Light / Dark) | Novo (`OKLCH` + fallback hex) | Contraste Alvo | Consumidores |
|---|---|---|---|---|
| `--primary-bg` | `#1a5ee0` / `#3174f0` (`4.30:1` FAIL) | `#1a5ee0` / `#2059c8` (`oklch(0.49 0.19 258)`) | `#fff` sobre bg: `5.64:1` (L) / `6.14:1` (D) | `CMP-002`, `.btn-primary` |
| `--primary-ink` | `#1a5ee0` / `#3174f0` (`3.30:1` FAIL) | `#1a5ee0` / `#78aaff` (`oklch(0.75 0.14 256)`) | Sobre `--surface-elevated`: `5.64:1` (L) / `6.82:1` (D) | `CMP-001` aba ativa, `:focus-visible`, ícones |
| `--border-control` | `--line` (`1.28:1` / `1.33:1` FAIL) | `#7c8aa3` / `#6f82a3` (`oklch(0.61 0.04 258)`) | Sobre `--surface`: `3.46:1` (L) / `3.62:1` (D) | `CMP-008` (`select`, `input`, `textarea`, `.check-pill`) |
| `--muted` (footer) | `#586880` `@0.85` (`3.87:1` FAIL) | `#4c5b73` `@1.0` / `#a6b7d0` `@1.0` | Sobre `--bg`: `6.41:1` (L) / `8.89:1` (D) | `footer`, `.hint`, `.meta-subtle` |

### 10.2 Matriz de 9 Estados (`CMP-001..008`)
Todo componente crítico (`CMP-001` Tablist, `CMP-002` Action Cards, `CMP-004` Recovery Row, `CMP-007` Chips, `CMP-008` Inputs) implementa explicitamente:
1. `Default` (bordas `--border-control >= 3:1`, `tabular-nums` em contadores)
2. `Hover` (mudança de borda/superfície sem shift de layout)
3. `Focus-Visible` (`outline: 2.5px solid var(--primary-ink); outline-offset: 2px; >= 3:1`)
4. `Active` (feedback tátil suprimido sob `prefers-reduced-motion: reduce`)
5. `Disabled` (`opacity: 0.55`, `cursor: not-allowed`, `aria-disabled`)
6. `Loading` (indicador determinístico/discreto após `250ms`, zero spinner flash `<100ms`, lock single-flight)
7. `Empty` (mensagem útil + CTA primário)
8. `Error` (`--error-bg`/`--error-ink >= 6.6:1` + `role="alert"` + estado dos dados + próxima ação)
9. `Overflow (120+ chars)` (`overflow-wrap: anywhere`, `min-width: 0`, `text-overflow: ellipsis` em tabs/chips com `title` acessível)

### 10.3 Máquinas de Estado Críticas (`K08`)

#### A. Cut Recovery — Descarte Undo-First (`DEC-002`)
| Estado Atual | Evento / Guarda | Próximo Estado | Efeito UI | Efeito Dados | Recuperação |
|---|---|---|---|---|---|
| `idle` | Clique `Descartar lote` (`!busy`) | `pending_discard` | Oculta linha + mostra barra `Lote descartado · Desfazer (6s)` com foco acessível | **Nenhum** (storage intocado durante 6s) | Timer 6s ou `Ctrl+Z` |
| `pending_discard` | Clique `Desfazer` ou `Ctrl+Z` | `idle` | Restaura linha imediatamente + status `Descarte cancelado` | Nenhum | 100% preservado |
| `pending_discard` | Popup fechado (`pagehide`/`unload`) | `cancelled` | Popup fecha | **Nenhum** (fail-safe `INV-002`: nada é apagado) | Lote intacto ao reabrir |
| `pending_discard` | Timer `6000ms` expira | `committing` | Mostra status discreto | `sendMessage('discard-cut', id, confirmed:true)` | Se erro -> volta para `idle` + erro |
| `committing` | Resposta `ok: true` | `confirmed` | Atualiza contador `N/5` | Removido de `cutRecoveryV1` | Irreversível após commit |

#### B. Import Debounced Preview + Dedup vs. Abas Abertas (`FND-009` / `OPP-004`)
- `idle` -> (`input`) -> `debouncing (150ms, rev++)` -> (`timer`) -> `validating` -> (`rev === currentRev ? ready | partial | empty : stale_discarded`). Colagem via botão `Paste` pula debounce (`0ms`).

### 10.4 Fechamento do Gate `G3`
```yaml audit-record
id: G3
tipo: gate
status: aprovado
refs: [DEC-001, DEC-002, DEC-003, FND-001, FND-002, FND-003, FND-004, FND-005, FND-006, FND-007, FND-008, FND-009, FND-010, INV-001, INV-002, INV-003, INV-005]
criterios: "Contratos SFC- Antes->Depois, matriz de paridade, glossário/microcopy, Diff de Tokens OKLCH com contraste >= AA, 9 estados, máquinas de estado K08 e micro-protótipo interativo PROTOTYPE.html entregues."
```

---

## 11. Roadmap Final Definitivo por Dependências (`PKG-001..006`)

Consolida integralmente a auditoria sistêmica com o `docs/ROADMAP.md` (`v1.2.0` -> `v1.4.0`) em **6 fatias verticais** (DAG estritamente acíclico):

```yaml audit-record
id: PKG-001
tipo: pacote
versao_alvo: "v1.2.0"
status: pronto
esforco: M
dependencias: []
refs: [FND-001, FND-002, FND-003, FND-004, FND-005, FND-006, FND-007, TSK-007, INV-005]
testes: [TST-001, TST-002, TST-003]
objetivo: "Fundação WCAG 2.2 AA + Tokens OKLCH + Reflow 320px + Bugfixes UI (#theme-icon, .help-drawer fora do flex, prefers-reduced-motion, tablist com setas/roving tabindex, .chip >= 26px)."
migracao: "Nenhuma mudança de schema; 100% compatível com proPrefsV1."
rollback: "Reverter popup.html/popup.css/popup.js."
```

```yaml audit-record
id: PKG-002
tipo: pacote
versao_alvo: "v1.2.0"
status: pronto
esforco: M
dependencias: ["PKG-001 (preferencial)"]
refs: [FND-008, FND-009, FND-010, DEC-002, TSK-002, INV-002, INV-003]
testes: [TST-004, TST-005, TST-006]
objetivo: "Ergonomia Undo-First (6s / Ctrl+Z fail-safe) + reabertura individual de aba no Cut Recovery + debounce 150ms em Export/Import + retorno estruturado {message, meta} em background.js + unificação de roadmaps."
migracao: "Aditivo; preserva formato cutRecoveryV1."
rollback: "Reverter popup.js e background.js."
```

```yaml audit-record
id: PKG-003
tipo: pacote
versao_alvo: "v1.2.1"
status: planejado
esforco: S
dependencias: ["PKG-001 (obrigatoria)", "PKG-002 (obrigatoria)"]
refs: [OPP-001, OPP-002, OPP-004, OPP-005, DEC-003, TSK-001, TSK-003, TSK-005, INV-001]
testes: [TST-007, TST-008]
objetivo: "Clipboard Peek sob demanda no Transfer, dedup contra abas já abertas na janela no Open URLs, filtro rápido no Export e indicador honesto de prontidão de SO/atalhos (TTFV)."
migracao: "Aditivo em proPrefsV1 (campo opcional importSkipOpen: boolean)."
rollback: "Feature toggle em popup.js/background.js."
```

```yaml audit-record
id: PKG-004
tipo: pacote
versao_alvo: "v1.3.0"
status: planejado
esforco: L
dependencias: ["PKG-001 (obrigatoria)", "PKG-002 (obrigatoria)"]
refs: [OPP-003, DEC-001, TSK-006, INV-001, INV-005]
testes: [TST-009]
objetivo: "Workspaces / Snapshots locais nomeados (4a aba segmentada Alt+4, storage workspacesV1 com limite 30 lotes / 4 MB, salvar/restaurar com grupos/pins, exportar JSON, excluir com Undo-First 6s)."
migracao: "Nova chave isolada workspacesV1 em chrome.storage.local; zero impacto em cutRecoveryV1 ou proPrefsV1."
rollback: "Remover aba Workspaces preservando workspacesV1 intacto."
```

```yaml audit-record
id: PKG-005
tipo: pacote
versao_alvo: "v1.3.1"
status: planejado
esforco: M
dependencias: ["PKG-001 (obrigatoria)", "PKG-002 (obrigatoria)", "PKG-003 (obrigatoria)"]
refs: [OPP-006, INV-005]
testes: [TST-010]
objetivo: "CI Quality Gates (Playwright + axe-core + reflow 320px + contraste) no ci.yml e publicação oficial nas lojas (Chrome Web Store, Microsoft Edge Add-ons, Mozilla AMO)."
migracao: "Manifestos já compatíveis com MV3 Chromium/Firefox."
rollback: "Manter publicação via GitHub Releases ZIP."
```

```yaml audit-record
id: PKG-006
tipo: pacote
versao_alvo: "v1.4.0"
status: planejado
esforco: M
dependencias: ["PKG-003 (preferencial)"]
refs: [OPP-005, OPP-006, INV-001, INV-006]
testes: [TST-010]
objetivo: "Ergonomia do Windows Companion: manifesto Winget/MSIX opcional + exportação de resumo diagnóstico 100% sanitizado (zero URLs/clipboard) no Companion e Popup."
migracao: "Zero alteração de schema; preserva TabCopy.exe standalone."
rollback: "Distribuir apenas ZIP standalone."
```

**Próxima ação pronta para execução (após autorização K03):** **`PKG-001`** (e `PKG-002` em sequência ou paralelo — ambos com status `pronto` e zero dependências bloqueantes).

---

## 12. Testes Executáveis (`TST-`), Guardrails & CI Quality Gates

```yaml audit-record
id: TST-001
nivel: implementacao
status: planejado
refs: [FND-001, INV-005, PKG-001]
metodo: "Script V-prog + Playwright + axe-core"
ambiente: "Light & Dark themes, 10 idiomas"
given: "Popup renderizado em Light e Dark Mode"
when: "axe-core executa regras color-contrast e contraste computado é verificado"
then: "0 violações WCAG 2.2 AA (>=4.5:1 texto, >=3.0:1 UI/bordas em ambos os temas)"
guardrails: "Nenhum token hex regressivo abaixo de AA"
```

```yaml audit-record
id: TST-002
nivel: implementacao
status: planejado
refs: [FND-002, FND-003, FND-005, FND-006, FND-007, PKG-001]
metodo: "Playwright"
ambiente: "320px & 480px, zoom 200%, prefers-reduced-motion: reduce"
given: "Popup aberto em 320px com prefers-reduced-motion ativo"
when: "Usuário alterna tema (Auto/Dark/Light) e abre o Help drawer"
then: "scrollWidth <= clientWidth (0 scroll horizontal), #theme-icon muda SVG, #open-shortcuts não desloca (CLS < 0.01), .chip height >= 24px, animation-duration = 0s"
guardrails: "Zero regressão nos 203 testes unitários/stress existentes"
```

```yaml audit-record
id: TST-003
nivel: implementacao
status: planejado
refs: [FND-004, PKG-001]
metodo: "Playwright + node:test"
ambiente: "Teclado apenas (sem mouse)"
given: "Foco na aba ativa do role=tablist"
when: "Pressiona ArrowRight, ArrowLeft, Home, End e Escape com drawer aberto"
then: "Foco e aria-selected movem com roving tabindex (0/-1), painéis alternam corretamente e Escape fecha drawer retornando foco ao gatilho"
guardrails: "Alt+1/2/3/4 continuam funcionando"
```

```yaml audit-record
id: TST-004
nivel: implementacao
status: planejado
refs: [FND-008, DEC-002, INV-002, PKG-002]
metodo: "node:test + Playwright"
ambiente: "cutRecoveryV1 com 2 lotes salvos"
given: "Usuário expande Cut recovery e clica em Descartar lote"
when: "(a) clica Desfazer ou Ctrl+Z em <6s; (b) fecha popup em <6s; (c) aguarda 6s"
then: "Zero window.confirm(); em (a) e (b) cutRecoveryV1 permanece intacto (INV-002); em (c) discard-cut é confirmado no worker"
guardrails: "Nunca apagar lote se popup fechar antes do commit"
```

```yaml audit-record
id: TST-005
nivel: implementacao
status: planejado
refs: [FND-008, INV-002, PKG-002]
metodo: "node:test"
ambiente: "Lote com 5 URLs no Cut recovery"
given: "Lista de URLs expandida no lote"
when: "Usuário clica em 1 URL específica"
then: "Apenas aquela aba é reaberta na janela atual (respeitando checkNavigationAccess para file://) e o lote continua preservado no recovery"
guardrails: "URLs inválidas/proibidas continuam bloqueadas"
```

```yaml audit-record
id: TST-006
nivel: implementacao
status: planejado
refs: [FND-009, FND-010, INV-003, PKG-002]
metodo: "node:test"
ambiente: "500 URLs digitadas/coladas em 100ms"
given: "Usuário digita rapidamente em #import-input ou #export-template"
when: "10 eventos input disparam em 80ms"
then: "Apenas 1 chamada IPC sendMessage é enviada após 150ms; execute() retorna {message, meta} estruturado sem regex PT-BR"
guardrails: "Botão Paste dispara preview imediato sem esperar 150ms"
```

```yaml audit-record
id: TST-007
nivel: implementacao
status: planejado
refs: [OPP-001, OPP-002, DEC-003, INV-001, INV-003, PKG-003]
metodo: "node:test"
ambiente: "Clipboard com pacote TABCOPY:: (6 abas, 2 grupos) e clipboard texto comum"
given: "Popup abre na aba Transfer"
when: "Antes do clique em Ver clipboard vs após clique em Ver clipboard"
then: "0 leituras automáticas no open; após clique, exibe '6 abas · 2 grupos' sem vazar URLs"
guardrails: "Zero aumento na latência de abertura do popup"
```

```yaml audit-record
id: TST-008
nivel: implementacao
status: planejado
refs: [OPP-004, PKG-003]
metodo: "node:test"
ambiente: "Janela com 3 abas abertas + lista de 5 URLs (2 já abertas)"
given: "Toggle 'Ignorar abas já abertas' ativo no Open URLs"
when: "Preview e abertura são executados"
then: "Abre exatamente as 3 URLs inéditas e reporta 2 ignoradas"
guardrails: "Abas existentes nunca são fechadas"
```

```yaml audit-record
id: TST-009
nivel: implementacao
status: planejado
refs: [OPP-003, DEC-001, INV-001, INV-005, PKG-004]
metodo: "node:test + Playwright"
ambiente: "chrome.storage.local (workspacesV1), 10 idiomas"
given: "Janela com 8 abas em 2 grupos coloridos e 2 pins"
when: "Salva workspace 'Sprint Q1', fecha abas e restaura workspace"
then: "Todas as 8 abas, 2 grupos, cores e 2 pins são restaurados fielmente; exclusão usa Undo-First 6s; 0 requisições de rede"
guardrails: "Limite 30 snapshots / 4 MB UTF-8 respeitado fail-closed"
```

```yaml audit-record
id: TST-010
nivel: implementacao
status: planejado
refs: [OPP-006, INV-001, INV-004, INV-005, INV-006, PKG-005, PKG-006]
metodo: "GitHub Actions CI (ubuntu-latest + Audit-Repo.py + Playwright/axe-core)"
ambiente: "CI automatizado"
given: "PR ou push na main"
when: "Workflow ci.yml executa hygiene + test + a11y + packager"
then: "203+ testes + axe-core 0 violações + Audit-Repo.py 0 hits + SHA256SUMS 3/3 OK"
guardrails: "Zero telemetria remota (INV-001); diagnóstico exportável contém 0 URLs e 0 clipboard"
```

---

## 13. Revisão Adversarial Anti-Ancoragem (`OBJ-` — Autorrevisão Declarada)

*Nota epistêmica:* Executada como passagem de **autorrevisão** estruturada com os 4 Ataques Obrigatórios.

```yaml audit-record
id: OBJ-001
tipo: objecao
ataque: "Steelman do Status Quo"
alvo: "DEC-001 / PKG-004"
sev: Media
status: aceita
contraprova: "TabCopy PRO brilha por ser um canivete ultra-rápido de Transferir/Exportar/Abrir; adicionar 4a aba Workspaces pode diluir o foco e apertar a barra segmentada em 320px/alemão/russo."
alternativa: "Manter PKG-004 em v1.3.0 (após validar PKG-001..003), usar ícone+label compacto em <=380px e testar expansão +30% nos 10 idiomas antes de liberar."
```

```yaml audit-record
id: OBJ-002
tipo: objecao
ataque: "Pre-Mortem 6 Meses (Causa 1)"
alvo: "DEC-002 / PKG-002"
sev: Alta
status: aceita
contraprova: "Se o usuário clicar Descartar e fechar o popup imediatamente (hábito comum em extensões), um commit assíncrono em background poderia apagar sem dar chance de Undo, ou vice-versa surpreender o usuário ao reabrir e ver o lote ainda lá."
alternativa: "Regra fail-safe explícita na máquina de estados (10.3-A): fechar popup durante 6s cancela o descarte (INV-002 prevalece sobre conveniência) + botão 'Confirmar agora' opcional na barra de Undo."
```

```yaml audit-record
id: OBJ-003
tipo: objecao
ataque: "Pre-Mortem 6 Meses (Causa 2)"
alvo: "PKG-001 / Tests/popup-worker-flow.test.js"
sev: Media
status: aceita
contraprova: "Remover window.confirm() em PKG-002 quebra o teste existente Tests/popup-worker-flow.test.js (L43-46) que verifica globalThis.confirm."
alternativa: "Atualizar Tests/popup-worker-flow.test.js dentro do próprio PKG-002 (fatia vertical) testando o fluxo Undo-First + cancelamento + commit após timer."
```

```yaml audit-record
id: OBJ-004
tipo: objecao
ataque: "Estresse nos 3 Extremos (320px + 200% + 10 idiomas)"
alvo: "SFC-001 / CMP-001"
sev: Alta
status: aceita
contraprova: "4 abas com texto longo ('Abrir URLs', 'Workspaces') em 320px com zoom 200% podem truncar rótulos de forma ilegível."
alternativa: "Em @media (max-width: 380px), mudar .tabs-nav para 2x2 grid ou ícone+texto curto com min-height: 32px e title completo, garantindo 0 overflow horizontal."
```

```yaml audit-record
id: OBJ-005
tipo: objecao
ataque: "Caça a Falhas (INV-001 / Privacidade)"
alvo: "OPP-001 / DEC-003"
sev: Media
status: aceita
contraprova: "Leitura de clipboard no popup poderia ser vista como intrusiva se disparada automaticamente ou se exibir URLs sensíveis na tela."
alternativa: "DEC-003 restringe Clipboard Peek estritamente a clique explícito ('Ver clipboard') e exibe somente metadados agregados ('N abas · M grupos'), nunca URLs."
```

---

## 14. Gates *Fail-Closed* (`G0–G4`) & Fechamento

```yaml audit-record
id: G4
tipo: gate
status: aprovado
refs: [G0, G1, G2, G3, PKG-001, PKG-002, PKG-003, PKG-004, PKG-005, PKG-006, TST-001, TST-002, TST-003, TST-004, TST-005, TST-006, TST-007, TST-008, TST-009, TST-010, OBJ-001, OBJ-002, OBJ-003, OBJ-004, OBJ-005]
criterios: "DAG PKG-001..006 acíclico, PKG-001 e PKG-002 prontos, migração/rollback definidos, 10 TST- executáveis + CI gates, 5 OBJ- tratadas (0 críticas abertas) e validador SSoT aprovado com 0 erros."
```

- **Status Final da Auditoria:** **`concluido no escopo`** (`L2 — REVAMP`, modo somente leitura `K03`).
- **Distinção Epistêmica (`K01`):** Todos os defeitos `FND-001..010` são empíricos (`V-prog`/`C`); os ganhos de `PKG-001..006` são **esperados/especificados** até implementação autorizada e homologação em browser real (`TST-001..010`).
