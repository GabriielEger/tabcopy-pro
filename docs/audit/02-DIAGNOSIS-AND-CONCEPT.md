# TabCopy PRO — Diagnóstico Canônico, Subtração & Reconcepção (Camada 2 / Módulos 05–08)

> **Protocolo:** Prompt Mestre v5.0 GOLD (`L2 — REVAMP`)  
> **Baseline:** `v1.1.4` · commit `6bdbde9`  
> **Gates:** `G0 ✅` · `G1 ✅ aprovado` · `G2 ✅ aprovado`

---

## 05. Diagnóstico Canônico (`FND-`), Evidências (`EVD-`) e Invariantes (`INV-`)

### 5.1 Evidências Empíricas (`EVD-`)

```yaml audit-record
id: EVD-001
tipo: evidencia
fonte: V-prog
local: "Extension/popup.css:32-84, 251-256, 357-368, 744-748"
fato: "Cálculo WCAG 2.1 exato nos tokens hex: Dark Mode --primary (#3174f0) em --surface-elevated (#1e2b42) = 3.30:1; em --surface (#172133) = 3.75:1; #ffffff em --primary = 4.30:1. Light Mode footer (--muted #586880 @0.85 em #f4f6fb) = 3.87:1. Bordas --line em --surface = 1.28:1 (Light) e 1.33:1 (Dark)."
```

```yaml audit-record
id: EVD-002
tipo: evidencia
fonte: V-prog
local: "Extension/popup.css:89-93"
fato: "html, body fixam width: 480px; min-width: 480px; max-width: 480px; sem nenhuma @media responsiva para viewports <= 380px."
```

```yaml audit-record
id: EVD-003
tipo: evidencia
fonte: V-prog
local: "Extension/popup.css:1-749"
fato: "0 ocorrências de prefers-reduced-motion apesar de @keyframes pulse (L443), button:active transform: scale(0.988) (L313) e transições em 10+ seletores."
```

```yaml audit-record
id: EVD-004
tipo: evidencia
fonte: V-prog
local: "Extension/popup.html:50-69 & Extension/popup.js:72-83, 254-264"
fato: "role=tablist com 3 role=tab possui 0 atributos tabindex e 0 listeners para ArrowLeft/ArrowRight/Home/End; apenas Alt+1/2/3 e clique funcionam."
```

```yaml audit-record
id: EVD-005
tipo: evidencia
fonte: V-prog
local: "Extension/popup.css:581-588"
fato: ".chip usa padding: 3px 7px e font: 600 11px/1.2 (~21px de altura renderizada), abaixo do alvo mínimo de 24x24px (WCAG 2.2 AA 2.5.8)."
```

```yaml audit-record
id: EVD-006
tipo: evidencia
fonte: C
local: "Extension/popup.html:41-46 & Extension/popup.js:99-110"
fato: "applyTheme() atualiza documentElement.dataset.theme, title e aria-label, mas nunca altera os paths de #theme-icon; o ícone de sol permanece fixo em Dark e Auto."
```

```yaml audit-record
id: EVD-007
tipo: evidencia
fonte: C
local: "Extension/popup.html:159-176 & Extension/popup.css:677-719"
fato: "<details class='help-drawer'> está aninhado dentro de .utility-bar (display: flex; align-items: center; justify-content: space-between); ao abrir, .help-panel expande dentro do flex item direito, comprimindo/deslocando #open-shortcuts."
```

```yaml audit-record
id: EVD-008
tipo: evidencia
fonte: C
local: "Extension/popup.js:446"
fato: "Descarte de lote em Cut recovery usa confirm(tr('recoveryConfirmDiscard')) (modal nativo bloqueante), sem fluxo Undo-First nem restauração individual por aba."
```

```yaml audit-record
id: EVD-009
tipo: evidencia
fonte: C
local: "Extension/popup.js:343, 376"
fato: "Listeners input em #export-template e #import-input chamam refreshExport()/refreshImport() (chrome.runtime.sendMessage) em cada tecla sem debounce."
```

```yaml audit-record
id: EVD-010
tipo: evidencia
fonte: C
local: "Extension/background.js:31-38 & Documentation/ROADMAP.md:1-24"
fato: "extractMeta() extrai count/groupCount via regex sobre strings em português (raw.match(/(\\d+)\\s+grupo/i)); Documentation/ROADMAP.md parou na v1.1.2 enquanto docs/ROADMAP.md está na v1.1.4."
```

### 5.2 Invariantes Protegidos (`INV-`, `K07`)

```yaml audit-record
id: INV-001
tipo: invariante
sev: Critica
descricao: "100% local-first: zero requisições de rede, zero telemetria remota, zero nativeMessaging."
refs: [TSK-001, TSK-003]
```

```yaml audit-record
id: INV-002
tipo: invariante
sev: Critica
descricao: "Fail-closed em Ctrl+X: nenhuma aba é fechada antes de persistir cutRecoveryV1 e verificar escrita do clipboard (incluindo abas pendingUrl com redirect SSO)."
refs: [TSK-001, TSK-002]
```

```yaml audit-record
id: INV-003
tipo: invariante
sev: Alta
descricao: "Latência speed-of-light: single-flight sem bloqueio cosmético, WarmUia no Companion, probe órfão 250ms, abertura sequencial ordenada."
refs: [TSK-001]
```

```yaml audit-record
id: INV-004
tipo: invariante
sev: Alta
descricao: "Atalhos padrão Bitwarden-safe (Ctrl+Shift+K/U/X), nunca colidindo com L/Y/N."
refs: [TSK-001, TSK-003]
```

```yaml audit-record
id: INV-005
tipo: invariante
sev: Alta
descricao: "Compatibilidade universal com 10 navegadores (6 Chromium + 4 Gecko) e paridade 100% em 10 idiomas com fallback en."
refs: [TSK-001, TSK-003, TSK-004]
```

```yaml audit-record
id: INV-006
tipo: invariante
sev: Alta
descricao: "Integridade AHK v2: ClearIntent(*) e #HotIf IntentActive() preservados, TabCopy.ahk em LF, CompanionI18n.ahk em UTF-8 BOM + LF sem espaço antes de ';'."
refs: [TSK-001]
```

### 5.3 Diagnóstico Canônico (`FND-`)

```yaml audit-record
id: FND-001
tipo: defeito
epist: confirmado
sev: Critica
prio: P0
status: planejado
local: "SFC-001 / CMP-001 / CMP-002 / CMP-008"
refs: [TSK-007, INV-005]
evidencias: [EVD-001]
alavanca: "Acessibilidade Mandatória (K06)"
observado: "Contraste de texto e controles falha WCAG 2.2 AA em Dark Mode (aba ativa 3.30:1, botão primário 4.30:1), footer Light Mode (3.87:1) e bordas de inputs --line (1.28:1 / 1.33:1)."
esperado: "Texto normal >= 4.5:1 (APCA Lc >= 60) e bordas de controles interativos >= 3.0:1 em Light e Dark Mode (autoridade: WCAG 2.2 AA 1.4.3 / 1.4.11)."
causa_raiz: "Tokens hex manuais sem escala perceptual OKLCH e opacity: 0.85 aplicada sobre --muted no footer | status_causa: confirmada"
```

```yaml audit-record
id: FND-002
tipo: defeito
epist: confirmado
sev: Alta
prio: P0
status: planejado
local: "SFC-001 / SFC-002 / SFC-003 / SFC-004"
refs: [TSK-007]
evidencias: [EVD-002]
alavanca: "Acessibilidade Mandatória (K06)"
observado: "html, body impõem largura fixa de 480px (min-width: 480px; max-width: 480px), gerando scroll horizontal obrigatório em 320px e zoom 200%."
esperado: "Reflow sem scroll horizontal de 320px a 480px, empilhando grids 2-col para 1-col abaixo de 380px (autoridade: WCAG 2.2 AA 1.4.10)."
causa_raiz: "Ausência de largura fluida min(480px, 100vw) e media query responsiva em popup.css | status_causa: confirmada"
```

```yaml audit-record
id: FND-003
tipo: defeito
epist: confirmado
sev: Alta
prio: P0
status: planejado
local: "SFC-001 / CMP-001 / CMP-003"
refs: [TSK-007]
evidencias: [EVD-003]
alavanca: "Acessibilidade Mandatória (K06)"
observado: "Animação infinita pulse e transições de escala rodam sem respeitar prefers-reduced-motion."
esperado: "Desativar animações e transições de movimento sob @media (prefers-reduced-motion: reduce) (autoridade: WCAG 2.2 AA 2.3.3 / Probe 7)."
causa_raiz: "Nenhuma regra @media (prefers-reduced-motion: reduce) declarada em popup.css | status_causa: confirmada"
```

```yaml audit-record
id: FND-004
tipo: defeito
epist: confirmado
sev: Alta
prio: P0
status: planejado
local: "SFC-001 / CMP-001"
refs: [TSK-007]
evidencias: [EVD-004]
alavanca: "Acessibilidade Mandatória (K06) & Eficiência Operacional"
observado: "Barra de abas role=tablist não implementa navegação por ArrowLeft/ArrowRight/Home/End nem roving tabindex."
esperado: "Aba ativa com tabindex=0, inativas com tabindex=-1, navegação por setas/Home/End e Escape fechando drawers abertos (autoridade: WAI-ARIA APG Tabs Pattern)."
causa_raiz: "popup.js só escuta clique e Alt+1/2/3 sem handler de teclado no tablist | status_causa: confirmada"
```

```yaml audit-record
id: FND-005
tipo: defeito
epist: confirmado
sev: Media
prio: P1
status: planejado
local: "SFC-003 / CMP-007"
refs: [TSK-004, TSK-007]
evidencias: [EVD-005]
alavanca: "Acessibilidade Mandatória (K06)"
observado: "Botões .chip de tokens de template possuem altura renderizada ~21px (< 24px)."
esperado: "Alvo mínimo >= 24x24px (ideal 28px de altura) para todos os botões interativos (autoridade: WCAG 2.2 AA 2.5.8)."
causa_raiz: "padding: 3px 7px com font-size: 11px/1.2 sem min-height: 24px | status_causa: confirmada"
```

```yaml audit-record
id: FND-006
tipo: defeito
epist: confirmado
sev: Media
prio: P1
status: planejado
local: "SFC-001 / CMP-006"
refs: [TSK-003]
evidencias: [EVD-006]
alavanca: "Confiança & Craft Visual"
observado: "Botão #theme-toggle altera tema (Auto/Dark/Light), mas o SVG #theme-icon permanece congelado no ícone de sol."
esperado: "Ícone sincronizado ao estado real (Monitor/Auto, Lua/Dark, Sol/Light) (autoridade: craft & feedback honesto K08)."
causa_raiz: "applyTheme() em popup.js não troca o conteúdo SVG de #theme-icon | status_causa: confirmada"
```

```yaml audit-record
id: FND-007
tipo: defeito
epist: confirmado
sev: Media
prio: P1
status: planejado
local: "SFC-002 / CMP-005"
refs: [TSK-003, TSK-007]
evidencias: [EVD-007]
alavanca: "Craft Visual & Estabilidade Espacial"
observado: "Abrir <details class='help-drawer'> dentro do container flex .utility-bar deforma a barra e desloca o botão Browser shortcuts."
esperado: "Painel de ajuda expandir em largura total abaixo da barra utilitária, mantendo a linha de controles estável (autoridade: craft / zero CLS)."
causa_raiz: "Acoplamento estrutural de <details> como filho flex lado a lado com #open-shortcuts | status_causa: confirmada"
```

```yaml audit-record
id: FND-008
tipo: defeito
epist: confirmado
sev: Alta
prio: P1
status: planejado
local: "SFC-002 / CMP-004"
refs: [TSK-002, INV-002]
evidencias: [EVD-008]
alavanca: "Erro Operacional & Ergonomia Cognitiva"
observado: "Descarte no Cut recovery usa window.confirm() bloqueante e não permite reabrir uma única aba do lote."
esperado: "Fluxo Undo-First (descarte imediato na UI com barra Desfazer por 6s / Ctrl+Z antes de confirmar remoção definitiva no storage) + clique individual por URL para reabrir 1 aba (autoridade: Pilar 4 Undo-First)."
causa_raiz: "Implementação inicial acoplada a confirm() nativo do browser e <ol><li> de texto estático | status_causa: confirmada"
```

```yaml audit-record
id: FND-009
tipo: defeito
epist: confirmado
sev: Media
prio: P1
status: planejado
local: "SFC-003 / SFC-004"
refs: [TSK-004, TSK-005, INV-003]
evidencias: [EVD-009]
alavanca: "Eficiência Operacional & Latência"
observado: "Digitação em #export-template e #import-input dispara chrome.runtime.sendMessage a cada tecla sem debounce."
esperado: "Debounce de 150ms no input com cancelamento por revisão (mantendo colagem/botão Paste imediato) (autoridade: Pilar 8 Latência)."
causa_raiz: "Listeners input chamam diretamente refreshExport()/refreshImport() sem timer debounce | status_causa: confirmada"
```

```yaml audit-record
id: FND-010
tipo: defeito
epist: confirmado
sev: Media
prio: P2
status: planejado
local: "SFC-005 / background.js & Documentation/ROADMAP.md"
refs: [INV-005]
evidencias: [EVD-010]
alavanca: "Confiabilidade & Manutenibilidade"
observado: "background.js extrai metadados via regex em strings PT-BR; blocos CSS dark estão duplicados; Documentation/ROADMAP.md parou na v1.1.2."
esperado: "execute() retornar objeto estruturado {message, meta}; CSS dark unificado sem duplicação; roadmaps sincronizados em fonte única (autoridade: K12 SSoT)."
causa_raiz: "Evolução incremental preservando retorno string legado de execute() | status_causa: confirmada"
```

---

## 06. Síntese Sistêmica, Subtração-Primeiro e Oportunidades (`OPP-`)

### 6.1 Subtração Antes de Redesign (Pilar 1)
1. **Subtrair o modal `window.confirm()`:** Substituído por descarte reversível com toast **Desfazer (6s / Ctrl+Z)** — elimina interrupção modal e risco de fechamento involuntário do popup.
2. **Subtrair o *shadow workflow* de backup JSON em disco:** Workspaces/Snapshots locais nomeados dentro do popup eliminam o ciclo de 4 passos (*Export -> JSON -> Download -> Open URLs -> Paste*).
3. **Subtrair duplicação de tokens Dark Mode:** Consolidar `@media (prefers-color-scheme: dark)` e `[data-theme="dark"]` em uma única definição semântica `OKLCH`.
4. **Subtrair parsing frágil de strings em `background.js`:** Retornar `{ message, meta }` diretamente de `execute()`.

### 6.2 Mapa de Oportunidades (`OPP-`)

```yaml audit-record
id: OPP-001
tipo: oportunidade
epist: proposta
sev: Alta
prio: P1
status: planejado
refs: [TSK-001, INV-001, INV-003]
alavanca: "Eficiência Operacional & Confiança"
mecanismo: "Clipboard Peek sob demanda na aba Transfer: botão compacto 'Ver clipboard' revela contagem de abas, grupos e idade do pacote TABCOPY:: antes de clicar em Paste."
esforco: S
risco: Baixo
```

```yaml audit-record
id: OPP-002
tipo: oportunidade
epist: proposta
sev: Alta
prio: P1
status: planejado
refs: [TSK-003, INV-001, INV-004]
alavanca: "Ativação / TTFV & Suporte"
mecanismo: "Indicador honesto de prontidão no Transfer: adapta a dica conforme SO (Windows vs macOS/Linux) e status real de chrome.commands.getAll(), esclarecendo atalhos nativos vs Companion."
esforco: S
risco: Baixo
```

```yaml audit-record
id: OPP-003
tipo: oportunidade
epist: proposta
sev: Alta
prio: P1
status: planejado
refs: [TSK-006, INV-001, INV-005]
alavanca: "Retenção & Diferenciação de Categoria"
mecanismo: "Workspaces / Snapshots locais (workspacesV1 em chrome.storage.local): salvar janela/grupos atuais com nome e restaurar em 1 clique, preservando cores, estado colapsado e pins."
esforco: M
risco: Medio
```

```yaml audit-record
id: OPP-004
tipo: oportunidade
epist: proposta
sev: Media
prio: P1
status: planejado
refs: [TSK-005, INV-001]
alavanca: "Eficiência Operacional & Erro Operacional"
mecanismo: "Toggle 'Ignorar abas já abertas nesta janela' no Open URLs (além da dedup intra-lote), evitando duplicatas ao restaurar listas grandes."
esforco: S
risco: Baixo
```

```yaml audit-record
id: OPP-005
tipo: oportunidade
epist: proposta
sev: Media
prio: P2
status: planejado
refs: [TSK-004, INV-005]
alavanca: "Eficiência Operacional"
mecanismo: "Filtro instantâneo por texto/domínio no Export + botão de exportação de resumo diagnóstico 100% sanitizado (zero URLs/clipboard) para suporte."
esforco: S
risco: Baixo
```

```yaml audit-record
id: OPP-006
tipo: oportunidade
epist: proposta
sev: Alta
prio: P2
status: planejado
refs: [INV-005]
alavanca: "Ativação / TTFV & Distribuição"
mecanismo: "Publicação oficial em Chrome Web Store, Edge Add-ons e Mozilla AMO + manifesto Winget/MSIX opcional para o Windows Companion e CI gates com Playwright + axe-core."
esforco: L
risco: Medio
```

### 6.3 Fechamento do Gate `G1`
```yaml audit-record
id: G1
tipo: gate
status: aprovado
refs: [FND-001, FND-002, FND-003, FND-004, FND-005, FND-006, FND-007, FND-008, FND-009, FND-010, INV-001, INV-002, INV-003, INV-004, INV-005, INV-006, OPP-001, OPP-002, OPP-003, OPP-004, OPP-005, OPP-006]
criterios: "Inventários completos, 7 sondagens A11y + passagem complementar, 10 FND confirmados com EVD empíricas (0 H como prova), 6 INV protegidos e 6 OPP rastreáveis."
```

---

## 07. Exploração Divergente Calibrada, Benchmark e Direção de Arte

### 7.1 Decisões Nível 1 (Estruturais — Comparação de Alternativas)

1. **`DEC-001` — Topologia do Popup para Workspaces Locais:**
   - *Status Quo:* 3 abas (`Transfer`, `Export`, `Open URLs`), usuários fazem backup manual em JSON no disco.
   - *Opção A (Adotada):* **4ª aba segmentada `Workspaces`** (`Alt+4` + navegação por setas) mantendo o popup enxuto (`320–480px`), com CRUD local em `workspacesV1` e simetria OOUX (Salvar janela atual -> Restaurar / Exportar JSON / Excluir com Undo).
   - *Opção B (Descartada):* Acordeão dentro de `Transfer`. *Por que descartada:* Sobrecarga vertical em `Transfer` (que já tem Grid 2+1 + Cut Recovery + Utility bar) e quebra a simetria mental 1:1 (OOUX) entre transferir agora vs. coleções persistentes.

2. **`DEC-002` — Ergonomia de Descarte e Restauração no Cut Recovery:**
   - *Status Quo:* `window.confirm()` modal + restauração apenas do lote inteiro.
   - *Opção A (Adotada):* **Undo-First (`6s` + `Ctrl+Z`) + Reabertura individual por URL.** Ao clicar em Descartar, o lote entra em estado `pending_discard` com barra inline `Lote descartado · Desfazer (6s)`; só grava remoção definitiva após expirar o timer (guardrail fail-safe: se o popup fechar durante os 6s, **NÃO** descarta no storage, preservando `INV-002` zero perda silenciosa).
   - *Opção B (Descartada):* Confirmação em 2 cliques ("Descartar" -> "Confirmar?"). *Por que descartada:* Ainda exige 2 cliques para operação reversível e não entrega a fluidez *Undo-First*.

3. **`DEC-003` — Clipboard Peek & Prontidão do Companion (TTFV):**
   - *Status Quo:* `Paste tabs` sem preview do clipboard; dica fixa assumindo Windows Companion ativo.
   - *Opção A (Adotada):* **Clipboard Peek sob demanda** (botão discreto `Ver clipboard` junto ao `Paste` que lê `TABCOPY::` apenas quando acionado, exibindo pill `6 abas · 2 grupos` sem expor URLs) + **dica adaptada ao SO/atalhos** (`navigator.platform`/`userAgent` + `chrome.commands.getAll()`).
   - *Opção B (Descartada):* Ler o clipboard automaticamente toda vez que o popup abre. *Por que descartada:* Ativa o offscreen document desnecessariamente a cada abertura do popup, adiciona latência e pode surpreender usuários preocupados com privacidade.

### 7.2 Benchmark Dirigido (`B`)
- **Raycast / Linear (Teclado & Command Ergonomics):** *Mecanismo:* Navegação por setas em tablists + atalhos visíveis (`kbd`) sem poluição visual. *Adaptação:* Roving `tabindex` + `ArrowLeft/Right/Home/End` + `Alt+1..4` discretos no tooltip.
- **Arc / Vivaldi Workspaces:** *Mecanismo:* Coleções nomeadas de abas com restauração em 1 clique. *Adaptação:* 100% local em `chrome.storage.local` (`workspacesV1`), sem conta nem sincronização em nuvem (`INV-001`).

### 7.3 Direção de Arte (`OKLCH` + APCA) e Interações Assinatura (`K09`)
- **Identidade:** Utilitário nativo de precisão ("Precision Native Utility") — clareza cirúrgica, alta taxa sinal/ruído, zero card-itis decorativa, zero gradientes roxos gratuitos.
- **Paleta semântica em `OKLCH`:** Elevação por luminosidade no Dark Mode (`bg L=0.19` -> `surface L=0.23` -> `elevated L=0.28`), `--primary-ink` ajustado em Dark Mode para `oklch(0.76 0.14 258)` (contraste `>= 6.8:1` sobre `--surface-elevated`) e `--primary-bg` em `oklch(0.49 0.19 258)` com `#ffffff` (`>= 5.8:1` AA/AAA). Bordas de inputs `--border-control` com `>= 3.1:1` em ambos os temas.
- **Interação Assinatura 1:** *Zero-Modal Undo-First Cut Recovery + Single-Tab Reopen*.
- **Interação Assinatura 2:** *On-Demand Clipboard Peek Pill* no botão `Paste` (sem poluir nem espionar clipboard no open).

---

## 08. Seleção Fundamentada, Experimentos e Visão Futura (`DEC-`)

```yaml audit-record
id: DEC-001
tipo: decisao
status: aceita
refs: [TSK-006, OPP-003, INV-001, INV-005]
escolha: "Adicionar 4a aba segmentada 'Workspaces' (Alt+4) com storage local workspacesV1 e reflow responsivo 320-480px."
descartadas: "Acordeão sob Transfer (poluição vertical); sync em nuvem (viola INV-001)."
```

```yaml audit-record
id: DEC-002
tipo: decisao
status: aceita
refs: [TSK-002, FND-008, INV-002]
escolha: "Substituir window.confirm() por Undo-First (6s / Ctrl+Z) com guardrail fail-safe (fechar popup antes de 6s cancela descarte) + reabertura individual por URL."
descartadas: "Modal confirm() nativo; confirmação em 2 cliques sem Undo."
```

```yaml audit-record
id: DEC-003
tipo: decisao
status: aceita
refs: [TSK-001, TSK-003, OPP-001, OPP-002, INV-001, INV-003]
escolha: "Clipboard Peek sob demanda no botão Paste + dica de atalhos adaptada ao SO e status real de chrome.commands.getAll()."
descartadas: "Leitura automática do clipboard no open do popup (latência/privacidade); nativeMessaging para checar Companion (viola INV-001)."
```

- **Experimento Discriminante (para `DEC-001` e `DEC-003` em homologação):** Medir em teste moderado com 5 usuários (novatos + power users) o tempo para salvar/reabrir um conjunto de abas (`Workspaces` vs. `Export JSON -> Open URLs`) e taxa de compreensão no Minuto 1 (TTFV). *Critério de refutação:* Se a 4ª aba causar overflow em `320px` em qualquer um dos 10 idiomas ou elevar cliques no fluxo Transfer > 0, simplificar rótulos para ícone+texto curto em `<= 380px`.
- **Escopo explicitamente NÃO adotado:** Cloud sync, contas de usuário, telemetria remota, `nativeMessaging`, injeção de content scripts em páginas web.

### 8.1 Fechamento do Gate `G2`
```yaml audit-record
id: G2
tipo: gate
status: aprovado
refs: [DEC-001, DEC-002, DEC-003, OPP-001, OPP-002, OPP-003, INV-001, INV-002]
criterios: "3 Decisões Nível 1 comparadas com eliminatórios K06, direção de arte OKLCH/APCA + 2 interações assinatura (K09), experimento discriminante e escopo não adotado definidos."
```
