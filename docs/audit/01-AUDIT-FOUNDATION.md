# TabCopy PRO — Auditoria Sistêmica & Fundamentos (Camada 1 / Módulos 01–04)

> **Protocolo:** Prompt Mestre v5.0 GOLD (`L2 — REVAMP`)  
> **Produto:** TabCopy PRO (Extensão MV3 Universal + Windows Companion AHK v2)  
> **Baseline:** `v1.1.4` · commit `6bdbde9` (`https://github.com/GabriielEger/tabcopy-pro`)  
> **Status dos Gates:** `G0 ✅` · `G1 ✅` · `G2 ✅` · `G3 ✅` · `G4 ✅` (`concluido no escopo`)

## 01. Escopo, Baseline e Preflight

### 1.1 Escopo e Perfil de Execução

* **Perfil:** `L2 — REVAMP` (padrão para produto completo: Extensão MV3 + Windows Companion + suíte de testes + empacotamento).
* **Objetivo:** Consolidar auditoria profunda de UI/UX, acessibilidade, confiabilidade e espaço negativo em cima dos roadmaps existentes (`docs/ROADMAP.md` e `Documentation/ROADMAP.md`) para definir o **Roadmap Final Definitivo** (`v1.2.0` -> `v1.4.0`) 100% executável.
* **Escopo incluído:**
  * Extensão MV3 (`Extension/popup.html`, `popup.css`, `popup.js`, `background.js`, `clipboard.js`, `instant-cut.js`, `organization.js`, `export-*.js`, `import-parser.js`, `i18n.js`, `manifest.json`).
  * Windows Companion (`AutoHotkey/TabCopy.ahk`, `CompanionI18n.ahk`, `TabStrip.ahk`, `ProofSupervisor.ahk`, `ProofWorker.ahk`).
  * Governança, empacotamento, CI/CD e roadmaps (`docs/ROADMAP.md`, `Documentation/ROADMAP.md`, `Tools/`, `.github/workflows/`).
* **Exclusões declaradas:** Implementação em código de produção (K03 — somente leitura nesta fase), testes presenciais com usuários externos, medição RUM em produção (produto é 100% local-first sem telemetria remota).
* **Requisitos mandatórios (eliminatórios `K06`):**
  1. 100% local-first (zero rede, zero telemetria, zero `nativeMessaging`).
  2. Zero perda silenciosa de abas em `Ctrl+X` (persistência + clipboard verificado antes de fechar).
  3. Atalhos Bitwarden-safe (`Ctrl+Shift+K/U/X`; nunca `L/Y/N`).
  4. Compatibilidade universal com 10 navegadores (6 Chromium + 4 Gecko) e 10 idiomas (fallback `en`).
  5. WCAG 2.2 AA (contraste >= 4.5:1 texto / >= 3.0:1 UI, teclado 100%, reflow 320px/200%, `prefers-reduced-motion`).

### 1.2 Baseline e Preflight Não Destrutivo

* **Fonte inspecionada:** Repositório `GabriielEger/tabcopy-pro` na revisão `6bdbde9` (`v1.1.4`).
* **Teto epistêmico declarado:** **Produto + Código + Testes Automatizados (`C` + `R` + `V-prog` estático)**.
  * `V-prog` realizado via extração programática de DOM (`popup.html`), CSSOM/tokens e cálculo exato de contraste WCAG 2.1 (`popup.css`), análise estática de eventos/estados (`popup.js`, `background.js`), auditoria de paridade de 10 idiomas (`Extension/i18n.js`: 160 chaves × 10 locales, 0 faltantes) e inventário de superfícies do Companion (`AutoHotkey/TabCopy.ahk`: 15 `A_TrayMenu`, 13 `MsgBox`, 15 `TrayTip`).
  * Medição em browser real (CLS, INP, leitor de tela NVDA/JAWS, renderização em Firefox/Edge/Chrome) classificada como **pendente de homologação externa (`H` / `V-prog` futuro em `TST-001..010`)**.
* **Orçamento investigativo:** (1) Confiabilidade crítica & A11y eliminatória (`K06`/`K08`); (2) Fricções de ergonomia & espaço negativo nas tarefas centrais (`TSK-001..005`); (3) Craft visual/óptico, tokens e design system (`K09`).

## 02. Essência do Produto, Tarefas (`TSK-`) e Excelência Contextual

### 2.1 Essência e Proposta de Valor

* **Proposta central:** Transferir, recortar, exportar e reabrir lotes de abas (preservando ordem, grupos, cores, estado colapsado e abas fixadas) entre janelas, perfis e navegadores diferentes com latência quase instantânea (`< 100ms` percebido) e **zero perda de dados**, 100% local.
* **Diferenciais comprovados:** Motor `Ctrl+C/X/V` direto na barra de abas (horizontal e vertical/sidebar) via Companion isolado; recorte imediato em abas carregando (`pendingUrl`) resistente a redirects SSO; 11 formatos de exportação + importador multi-formato; 10 idiomas completos em Extensão + Companion.
* **Riscos estruturais:** (a) Invisibilidade do estado do Companion e do conteúdo atual do clipboard dentro do popup; (b) Fricções de acessibilidade (contraste Dark Mode, reflow 480px fixo, falta de `prefers-reduced-motion`, tablist sem setas); (c) *Shadow workflow* de salvar/reabrir sessões via arquivos JSON manuais.

### 2.2 Matriz de Tarefas Críticas (`TSK-`)

```yaml audit-record
id: TSK-001
tipo: tarefa
perfil: "Power user multi-perfil / multi-navegador"
gatilho: "Clique na barra de abas + Ctrl+C / Ctrl+X / Ctrl+V (ou botões do popup)"
frequencia: relatada
consequencia_falha: "Critica (perda de abas em Ctrl+X ou colagem no contexto errado)"
esforco_atual: "Muito baixo via Companion (~1s); médio via popup (abrir popup + clicar)"
alavanca: "Eficiência Operacional & Confiança"
prioridade: P0
resultado_desejado: "Mover ou duplicar 1..500 abas preservando grupos/pins em < 150ms sem nunca perder abas"
```

```yaml audit-record
id: TSK-002
tipo: tarefa
perfil: "Usuário após recorte acidental (Ctrl+X)"
gatilho: "Abrir popup -> expandir Cut recovery -> inspecionar URLs -> Restaurar ou Descartar"
frequencia: desconhecida
consequencia_falha: "Critica (perda irreversível do lote recortado)"
esforco_atual: "Médio (acordeão fechado, restaura só lote inteiro, descarte usa confirm() bloqueante)"
alavanca: "Erro Operacional & Retenção"
prioridade: P0
resultado_desejado: "Recuperar lote inteiro ou aba individual com 1 clique e descartar sem modal nativo bloqueante (Undo-First)"
```

```yaml audit-record
id: TSK-003
tipo: tarefa
perfil: "Usuário novo (Minuto 1 / TTFV)"
gatilho: "Instala extensão pela primeira vez (com ou sem Windows Companion)"
frequencia: desconhecida
consequencia_falha: "Alta (acha que Ctrl+C na barra não funciona porque Companion não está rodando)"
esforco_atual: "Médio-alto (popup não informa se Companion está ativo; atalhos exigem abrir página externa)"
alavanca: "Ativação / TTFV & Suporte"
prioridade: P0
resultado_desejado: "Entender em < 15s o que funciona nativamente vs. com Companion e executar o primeiro Copy/Paste com sucesso"
```

```yaml audit-record
id: TSK-004
tipo: tarefa
perfil: "Usuário de documentação / pesquisa / backup"
gatilho: "Aba Export -> escolher escopo/formato/filtros -> copiar ou baixar"
frequencia: relatada
consequencia_falha: "Media (formato incorreto, duplicatas ou trabalho repetitivo)"
esforco_atual: "Baixo-médio (11 formatos + preview, mas sem filtro/busca nem presets 1-clique)"
alavanca: "Eficiência Operacional"
prioridade: P1
resultado_desejado: "Exportar exatamente as abas desejadas no formato certo sem edição manual posterior"
```

```yaml audit-record
id: TSK-005
tipo: tarefa
perfil: "Usuário restaurando links de chat, notas ou backup JSON"
gatilho: "Aba Open URLs -> colar texto/JSON -> validar -> abrir abas"
frequencia: relatada
consequencia_falha: "Media (abrir duplicatas já abertas na janela atual ou perder contexto de grupos)"
esforco_atual: "Baixo-médio (parseia bem, mas sem dedup contra abas já abertas na janela nem debounce no input)"
alavanca: "Eficiência Operacional & Erro Operacional"
prioridade: P1
resultado_desejado: "Abrir apenas URLs válidas e inéditas com preview claro de grupos e zero travamento em lotes grandes"
```

```yaml audit-record
id: TSK-006
tipo: tarefa
perfil: "Usuário gerenciando projetos / contextos recorrentes (Espaço Negativo)"
gatilho: "Hoje: exporta JSON para arquivo e reimporta manualmente depois (shadow workflow)"
frequencia: desconhecida
consequencia_falha: "Media (abandono de sessões, acúmulo de 100+ abas abertas)"
esforco_atual: "Alto (4+ passos manuais envolvendo sistema de arquivos)"
alavanca: "Retenção & Diferenciação de Categoria"
prioridade: P1
resultado_desejado: "Salvar e restaurar Workspaces/Snapshots nomeados localmente em 1 clique dentro da extensão"
```

```yaml audit-record
id: TSK-007
tipo: tarefa
perfil: "Usuário 100% teclado / leitor de tela / baixa visão / zoom 200%"
gatilho: "Navegação por Tab/Setas no popup, troca de tema, uso em janela estreita"
frequencia: desconhecida
consequencia_falha: "Alta (bloqueio de acesso, scroll horizontal, contraste insuficiente no Dark Mode)"
esforco_atual: "Alto (setas não navegam abas, 480px fixo quebra reflow, contraste falha no Dark Mode)"
alavanca: "Acessibilidade Mandatória (K06)"
prioridade: P0
resultado_desejado: "100% operável por teclado, WCAG 2.2 AA em Light/Dark, reflow limpo a 320px/200%"
```

### 2.3 Atributos Observáveis de Excelência

* **Indispensáveis (`MUST`):** 0 falhas WCAG 2.2 AA (contraste Light/Dark, reflow 320px, `prefers-reduced-motion`, navegação por setas no tablist, alvos >= 24px); 0 perda de abas; 0 `window.confirm()` bloqueante; 0 regressão nos 203 testes existentes.
* **Desejáveis (`SHOULD`):** Clipboard Peek no Transfer (mostrar o que está pronto para colar); restauração seletiva por aba no Cut Recovery; Workspaces/Snapshots locais nomeados (eliminando shadow workflow de JSON em disco); indicador honesto de saúde do Companion/Atalhos; tokens em `OKLCH` + contraste perceptual APCA.

### 2.4 Fechamento do Gate `G0`

```yaml audit-record
id: G0
tipo: gate
status: aprovado
refs: [TSK-001, TSK-002, TSK-003, TSK-004, TSK-005, TSK-006, TSK-007]
criterios: "Escopo, perfil L2, baseline (6bdbde9 v1.1.4), preflight não destrutivo, teto epistêmico, orçamento investigativo e 7 TSK- definidos sem bloqueio."
```

## 03. Inventários e Cobertura Multidimensional (`SFC-`, `CMP-`, `SCN-`)

### 3.1 Superfícies (`SFC-`)

* **`SFC-001` — Popup Header & Global Controls:** Marca, badge versão (`1.1.4`), seletor de idioma (`#lang-select`), botão de tema (`#theme-toggle` + `#theme-icon`), barra segmentada de 3 abas (`role="tablist"`).
* **`SFC-002` — Transfer Panel (`#panel-transfer`):** Grid 2+1 (`Copy`, `Cut`, `Paste`), contador de seleção (`#selection-count`), alerta `file://` (`#file-access`), alerta de atalhos (`#bridge-warning`), barra de status (`#status`), dica inline (`.tip-inline`), acordeão `Cut recovery` (`#recovery`), barra utilitária (`#open-shortcuts` + `.help-drawer`).
* **`SFC-003` — Export Panel (`#panel-export`):** Seletores Scope (5) e Format (11), caixa de template customizado (`#export-template-wrap` + 6 `.chip`), toggles `dedup`/`sort`, nota condicional (`#export-note`), textarea preview (`#export-preview`) + meta (`#export-meta`), botões `Copy export` e `Download file`, status (`#export-status`).
* **`SFC-004` — Open URLs / Import Panel (`#panel-import`):** Resumo (`#import-summary`), toolbar (`#import-dedup`, `Paste`, `Clear`), textarea (`#import-input`), lista de erros (`#import-errors`), botão CTA (`#import-open`), status (`#import-status`).
* **`SFC-005` — Extension Action Badge & Background Worker:** Badge (`...`, `OK`, `ERR`), tooltip localizado, single-flight lock, offscreen clipboard + fallback Firefox.
* **`SFC-006` — Windows Companion Tray & Dialogs (`TabCopy.ahk` / `CompanionI18n.ahk`):** Menu de bandeja em 10 idiomas (15 itens/operações `A_TrayMenu`), 13 `MsgBox`, 15 `TrayTip`, submenu Language, calibração opcional, diagnóstico, feedback de captura `Ctrl+C/X/V`.

### 3.2 Componentes Críticos (`CMP-`)

* **`CMP-001`:** Segmented Tab Bar (`.tabs-nav` / `.tab-btn`).
* **`CMP-002`:** Transfer Action Cards (`.action.primary`, `.action.cut`, `.action-wide`).
* **`CMP-003`:** Inline Status Banner (`.status[data-state]`).
* **`CMP-004`:** Cut Recovery Accordion & Batch Row (`#recovery` / `.recovery-row`).
* **`CMP-005`:** Utility Footer & Help Drawer (`.utility-bar` / `.help-drawer`).
* **`CMP-006`:** Theme Toggle Button (`#theme-toggle` / `#theme-icon`).
* **`CMP-007`:** Template Token Chips (`.token-chips` / `.chip`).
* **`CMP-008`:** Form Controls (`select`, `input[type="text"]`, `textarea.preview`, `.check-pill`).

### 3.3 Cenários Críticos Selecionados (`SCN-`)

* **`SCN-001`:** `Ctrl+X` em abas carregando (`pendingUrl`) com redirect SSO entre 2 perfis distintos (coberto por `Tests/hardcore-stress.test.js` `HC-03`/`HC-05`).
* **`SCN-002`:** Descarte e restauração no `Cut recovery` via teclado e mouse (`popup.js:413-455`).
* **`SCN-003`:** Troca de tema `Auto -> Dark -> Light -> Auto` + auditoria de contraste WCAG 2.1 em ambos os temas (`popup.css` + `popup.js:99-110`).
* **`SCN-004`:** Navegação 100% teclado (`Tab`, `ArrowLeft/Right`, `Home/End`, `Alt+1/2/3`, `Esc`) e abertura do `Help drawer` em `SFC-002`.
* **`SCN-005`:** Reflow em viewport `320px` / zoom `200%` e preferência `prefers-reduced-motion: reduce`.
* **`SCN-006`:** Digitação/colagem rápida de 500 URLs em `#import-input` e edição de `#export-template` (IPC por keystroke).
* **`SCN-007`:** Primeiro uso (TTFV) sem Windows Companion ativo vs. com Companion ativo + verificação de conteúdo no clipboard antes de `Paste`.

## 04. Auditoria Multidimensional (3 Eixos + Espaço Negativo + 7 Sondagens A11y)

### 4.1 Matriz das 7 Sondagens A11y & Responsividade (`V-prog` Estático)

| # | Sondagem | Resultado (`V-prog`) | Evidência Empírica |
|---|---|---|---|
| 1 | **Teclado 100%** | **FALHA** | `role="tablist"` (`popup.html:50-69`) tem 0 `tabindex` e 0 listeners `ArrowLeft`/`ArrowRight`/`Home`/`End` em `popup.js`. `Escape` não fecha drawers abertos. |
| 2 | **Foco visível `>=3:1` + retorno** | **PARCIAL** | `:focus-visible` presente (`outline: 2.5px solid var(--primary)`), mas em Dark Mode `--primary (#3174f0)` sobre `--surface-elevated (#1e2b42)` tem apenas `3.30:1`; `window.confirm()` quebra foco ao descartar lote. |
| 3 | **Reflow `320px` e zoom `200%`** | **FALHA** | `popup.css:89-93` fixa `width: 480px; min-width: 480px; max-width: 480px;` sem `@media` responsivo -> scroll horizontal garantido em `320px` e zoom `200%`. |
| 4 | **Contraste texto `>=4.5:1` / UI `>=3:1`** | **FALHA** | **Dark Mode:** `--primary` em `--surface-elevated` = `3.30:1` (aba ativa!), `--primary` em `--surface` = `3.75:1`, `#fff` em `--primary` = `4.30:1`. **Light Mode:** `footer` (`--muted` @ `0.85`) = `3.87:1`. **Bordas UI (`--line`):** `1.28:1` (Light) e `1.33:1` (Dark). |
| 5 | **Landmarks, headings, `aria-live`** | **PARCIAL** | `<header>`, `<nav role="tablist">`, `<main>`, `<footer>`, `role="status"` existem; falta `role="alert"` em erros urgentes (`#bridge-warning`, `#import-errors`) e `type="button"` em 9 `<button>`. |
| 6 | **Alvos `>=24×24px` (WCAG 2.2 AA)** | **FALHA** | `.chip` (`popup.css:581-588`: `padding: 3px 7px; font-size: 11px/1.2`) rende ~`21px` de altura (`< 24px`). |
| 7 | **`prefers-reduced-motion`** | **FALHA** | `0` ocorrências de `prefers-reduced-motion` em `popup.css` apesar de `@keyframes pulse`, `scale(0.988)` e 10+ transições. |

### 4.2 Eixo Vertical, Horizontal e Longitudinal

* **Vertical (`SFC-001`):** `#theme-toggle` alterna `auto -> dark -> light` no `dataset.theme`, mas `#theme-icon` (`popup.html:42-45`) **nunca muda o SVG** (`popup.js:99-110`) — ícone de sol fica congelado em Dark Mode.
* **Vertical (`SFC-002`):** `<details class="help-drawer">` está aninhado dentro de `.utility-bar` (`display: flex; justify-content: space-between; align-items: center`). Ao abrir, o painel `.help-panel` expande dentro do flex item direito, deformando a linha e deslocando `#open-shortcuts`.
* **Vertical (`SFC-002` / `CMP-004`):** Descartar lote em `Cut recovery` dispara `window.confirm()` (`popup.js:446`), modal nativo bloqueante que viola *Undo-First* e pode fechar popups de extensão em certos gerenciadores de janela.
* **Horizontal (consistência entre painéis):** `SFC-002`, `SFC-003` e `SFC-004` mantêm bom alinhamento estrutural, mas `SFC-003`/`SFC-004` disparam IPC (`sendMessage`) sem *debounce* a cada tecla em `#export-template` (`popup.js:343`) e `#import-input` (`popup.js:376`), podendo congestionar o worker ao colar/editar 500 URLs.
* **Longitudinal (engenharia/arquitetura):** `background.js:31-38` (`extractMeta`) extrai `count` e `groupCount` por regex sobre strings em português (`raw.match(/(\d+)\s+grupo/i)`), criando acoplamento frágil entre mensagens internas e i18n. `Documentation/ROADMAP.md` parou na `v1.1.2` enquanto `docs/ROADMAP.md` está na `v1.1.4` (divergência documental).

### 4.3 Auditoria de Espaço Negativo (O Que Está Faltando — Pilar 2)

1. **Invisibilidade do Clipboard na aba Transfer:** O botão `Paste tabs` não informa quantas abas/grupos estão prontos no clipboard antes do clique (ex.: *"Pronto para colar: 8 abas · 2 grupos"*).
2. **Invisibilidade do Windows Companion no Popup (TTFV):** A dica inline afirma *"Click the tab strip and press Ctrl+C / X / V within 3 s"*, mas não diferencia visualmente se o usuário está no Windows sem Companion, no macOS/Linux (onde atalhos da extensão funcionam direto), ou com tudo ativo.
3. **Shadow Workflow de Sessões/Workspaces:** Usuários exportam JSON para disco e reimportam manualmente em `Open URLs`. Falta superfície nativa **Workspaces / Snapshots locais** (já prevista em `docs/ROADMAP.md` e `Documentation/ROADMAP.md`).
4. **Restauração apenas monolítica no Cut Recovery:** Não é possível clicar em 1 URL específica do lote expandido para reabrir apenas aquela aba — o usuário é obrigado a restaurar todas.
5. **Deduplicação apenas intra-lote no Open URLs:** `#import-dedup` remove duplicatas dentro do texto colado, mas não oferece opção *"Ignorar URLs já abertas nesta janela"*.

### 4.4 Passagem Complementar (Lente Power User 100% Teclado + Extremos)

* **Extremo 1 (10 idiomas + expansão +30%):** Auditoria em `Extension/i18n.js` confirmou `10 locales × 160 chaves` com **100% de paridade (0 chaves ausentes)**, mas revelou rótulos extensos que pressionam larguras estreitas (`copyTitle` em `fr`: 18 chars `"Copier les onglets"`; `cutDesc` em `es`: 30 chars; `pasteDesc` em `pt-BR`: 57 chars / `de`: 52 chars). Com `.lang-select` em `max-width: 116px` e `.tab-btn` em `white-space: nowrap`, o reflow `<= 380px` exige empilhamento 1-col na `.action-grid` e grid 2×2 ou truncamento seguro com `title` na `.tabs-nav`.
* **Extremo 2 (500 URLs no Import/Export):** Sem debounce em `importInput`, cada tecla envia o texto inteiro via `chrome.runtime.sendMessage` ao service worker (clone estruturado repetido).
* **Extremo 3 (Dark Mode CSS duplicado):** `popup.css:32-58` e `60-84` repetem exatamente 24 variáveis, aumentando risco de drift entre `auto` (OS dark) e `data-theme="dark"` manual.
