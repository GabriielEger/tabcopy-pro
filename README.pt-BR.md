<div align="center">

<img src="Extension/icons/icon-128.png" alt="TabCopy PRO" width="96" height="96" />

# TabCopy PRO

**Copie, recorte, cole e exporte abas do Google Chrome em velocidade máxima — entre janelas, perfis e grupos — com `Ctrl+C`, `Ctrl+X` e `Ctrl+V` nativos na barra de abas.**

`v0.10.0` · `Chrome MV3` · `AutoHotkey v2` · `Windows 10/11` · `100% Local`

[English](README.md) · **Português (BR)**

</div>

---

## Por que o TabCopy PRO existe

Mover ou exportar dezenas de abas entre janelas e perfis do Chrome normalmente exige arrastar abas com o mouse ou abrir menus lentos. O **TabCopy PRO** resolve isso com uma arquitetura híbrida:

- **No Chrome (100% autônomo):** extensão Manifest V3 com popup organizado (**Transferir | Exportar**), preservação de **grupos, cores, estado recolhido e abas fixadas**, **recuperação local FIFO** dos últimos 5 recortes e exportação em **7 formatos** com download direto.
- **No Windows (acelerador opcional AutoHotkey v2):** detecta cliques reais na barra de abas via processo UIA isolado e pré-aquecido (`< 1 ms`), habilitando **`Ctrl+C`, `Ctrl+X` e `Ctrl+V` puros** por 3 segundos sem interferir na edição de texto em páginas ou formulários.

---

## Funcionalidades principais

| Recurso | Descrição |
|---|---|
| **Fast-Flow `Ctrl+C` / `Ctrl+X` / `Ctrl+V`** | Worker UIA pré-aquecido em standby (`< 1 ms`), disparo em `0 ms` mesmo segurando `Ctrl`, suporte a clique rápido em janelas inativas e espera cooperativa curta para `Ctrl+V` imediato. |
| **Preservação de organização** | Mantém ordem visual, abas fixadas (`pinned`), grupos de abas, títulos, cores e estado recolhido/expandido. |
| **Recorte imediato com rede de segurança** | `Ctrl+X` salva a recuperação local **antes** de gravar no clipboard ou fechar abas (fila FIFO rotativa dos últimos **5 recortes** por perfil, limite de 8 MB UTF-8). |
| **Exportação Multi-Escopo (`v0.10.0`)** | 5 escopos (**Selecionadas**, **Aba atual**, **Grupo atual**, **Janela atual**, **Todas as janelas**) × 7 formatos (**URLs**, **Título + URL 1/2 linhas**, **Títulos**, **Markdown**, **CSV seguro contra formula injection**, **JSON PRO v1**) + **Copiar** e **Baixar arquivo**. |
| **Segurança e privacidade local** | Zero telemetria, zero nuvem, zero *host permissions* invasivas. Separação estrita entre Canal A (transferência interna `TABCOPY::`) e Canal B (exportação legível). |
| **Compatível com Bitwarden** | Atalhos internos padrão `Ctrl+Shift+K`, `U` e `X` — nunca colidem com `L`, `Y` ou `N` reservados pelo Bitwarden. |

---

## Instalação rápida (Windows 10/11)

### 1. Carregar a extensão no Chrome
1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione a pasta `Extension/`.
3. *(Opcional)* Se usar vários perfis do Chrome, repita o passo nos demais perfis.
4. *(Opcional)* Para recortar/abrir arquivos `file:///`, habilite **Permitir acesso aos URLs de arquivo** nos detalhes da extensão.

### 2. Iniciar o acelerador Windows *(opcional, recomendado — `.exe` independente)*
1. Execute **`Compilar-TabCopy.cmd`** uma vez em uma máquina com AutoHotkey v2 para gerar os executáveis independentes **`AutoHotkey/TabCopy.exe`** + **`AutoHotkey/ProofWorker.exe`** com o ícone oficial do TabCopy PRO (`AutoHotkey/TabCopy.ico`).
2. Execute **`AutoHotkey/TabCopy.exe`** diretamente (ou **`Iniciar-TabCopy.cmd`**) — funciona 100% independente, sem precisar do AutoHotkey instalado.
3. O ícone próprio do TabCopy PRO aparecerá na bandeja do sistema (`TabCopy 0.10.0 — ativo`).

### 3. Como usar no dia a dia
- **Transferência ultrarrápida (com AHK):** clique em uma aba (ou selecione várias com `Ctrl+Clique` / `Shift+Clique`) ou na área vazia da barra de abas e pressione `Ctrl+C` ou `Ctrl+X` em até **3 segundos**. Na janela/perfil de destino, clique na barra de abas e pressione `Ctrl+V`.
- **Sem AHK:** use o popup da extensão ou configure atalhos dedicados como `Alt+C/X/V` em `chrome://extensions/shortcuts`.
- **Exportar abas:** clique no ícone da extensão → aba **Exportar** → escolha escopo, formato e clique em **Copiar** ou **Baixar arquivo**.

---

## Arquitetura do repositório

```text
.
├── Extension/                  # Extensão Chrome Manifest V3 (ES Modules)
│   ├── manifest.json           # Manifesto MV3 (v0.10.0)
│   ├── background.js           # Service worker (single-flight, comandos e exportação)
│   ├── popup.html / .css / .js # Interface do popup (Transferir | Exportar)
│   ├── protocol.js             # Protocolo interno TABCOPY:: e validação de URLs
│   ├── organization.js         # Captura e verificação de grupos e abas fixadas
│   ├── instant-cut.js          # Recorte imediato com recuperação FIFO (5 lotes)
│   ├── clipboard.js / offscreen.js # Clipboard offscreen com write-verify em sessão única
│   ├── export-snapshot.js      # Captura multi-escopo isolada (PRO-01)
│   ├── export-formats.js       # Serialização URL, Texto, Markdown, CSV seguro e JSON PRO v1
│   └── icons/                  # Ícones oficiais TabCopy PRO
├── AutoHotkey/                 # Acelerador contextual Win32 + UIA (AutoHotkey v2)
│   ├── TabCopy.ahk             # Hooks leves, janela de intenção 3 s e despacho rápido
│   ├── TabStrip.ahk            # Validador geométrico + UIA (IUIAutomation2)
│   ├── ProofSupervisor.ahk     # Supervisão do worker isolado pré-aquecido + Job Object
│   ├── ProofWorker.ahk         # Processo filho isolado (--standby e fallback frio)
│   └── ProofWire.ahk           # Protocolo numérico limitado via WM_COPYDATA
├── NativeHost/                 # Host nativo Go (v0.6.0, compatibilidade de transferência legada)
├── Tests/                      # Suíte automatizada (212 testes Node + harness AHK + Python)
├── Tools/                      # Verificador de integridade e empacotamento (Verify-Release.py)
├── Documentation/              # Arquitetura, estado canônico, confiabilidade, testes e spec PRO
├── Iniciar-TabCopy.cmd         # Lançador rápido do AutoHotkey v2
├── CHANGELOG.md                # Histórico versionado de mudanças
├── README.md                   # Documentação padrão em Inglês
└── package.json                # Scripts de teste Node
```

---

## Testes e verificação

```powershell
# Suíte completa Node (212 testes unitários, integração e regressão)
npm test

# Verificador de integridade de empacotamento (Python)
python -B Tools/test_verify_release.py
```

Para validação nativa de AutoHotkey v2 no Windows:
```powershell
AutoHotkey64.exe AutoHotkey\TabCopy.ahk --self-test
AutoHotkey64.exe Tests\ProofSupervisorIntegration.ahk
```

---

## Roadmap até a `1.0.0`

| Versão | Escopo | Status |
|---|---|---|
| `0.9.9` | Revisão profunda de confiabilidade do runtime | Concluído |
| `0.9.10` | **Fast-Flow Runtime** (worker UIA pré-aquecido, disparo 0 ms, `write-verify`) | Concluído |
| `0.10.0` | **PRO-01 + Download** — Exportação multi-escopo e 7 formatos | **Atual** |
| `0.11.0` | **PRO-02** — Aba **Abrir URLs** em lote + roundtrip JSON PRO v1 com grupos | Próximo |
| `0.12.0` | **PRO-03/04** — Formatos ricos (HTML/Tabela/BBCode), templates declarativos e favoritos | Planejado |
| `0.13.0` | **TC-05** — Compatibilidade universal Chromium (**Edge, Brave, Opera e Vivaldi**: extensão + AHK/UIA + transferência entre navegadores) | Planejado |
| `0.14.0` | **TC-06** — Suporte completo ao **Mozilla Firefox** (WebExtensions/MV3 + AHK/UIA + transferência Chromium ↔ Firefox) | Planejado |
| `1.0.0` | **PRO-05** — QA final na matriz universal de navegadores, pacotes verificados e lançamento v1.0 | Planejado |

---

## Documentação detalhada

- [`README.md`](README.md) — Default English documentation.
- [`CHANGELOG.md`](CHANGELOG.md) — Registro cronológico de versões.
- [`Documentation/STATE.md`](Documentation/STATE.md) — Estado canônico, decisões e roadmap.
- [`Documentation/Architecture.md`](Documentation/Architecture.md) — Arquitetura e contratos de segurança.
- [`Documentation/Reliability.md`](Documentation/Reliability.md) — Garantias de isolamento e resiliência.
- [`Documentation/PRO-Spec.md`](Documentation/PRO-Spec.md) — Especificação das features PRO.
- [`Documentation/Testing.md`](Documentation/Testing.md) — Roteiros de validação manual e automatizada.
