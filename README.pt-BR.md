<div align="center">

<img src="Extension/icons/icon-128.png" alt="TabCopy PRO" width="96" height="96" />

# TabCopy PRO

**Copie, recorte, cole, exporte e abra abas em lote em velocidade máxima — entre janelas, perfis, grupos e navegadores — usando `Ctrl+C`, `Ctrl+X` e `Ctrl+V` direto na barra de abas.**

`v1.0.1` · `Chrome · Edge · Brave · Opera · Vivaldi · Firefox` · `Windows .exe Standalone` · `100% Local`

[English](README.md) · **Português (BR)**

<br />
<br />

<img src="assets/screenshots/pt-BR/01-hero-showcase.png" alt="TabCopy PRO v1.0.1 em destaque" width="100%" />

</div>

---

## Galeria Visual

| Transferência e Fast-Flow | Exportar PRO (11 Formatos) | Abrir URLs em Lote (Modo Escuro) |
| :---: | :---: | :---: |
| <img src="assets/screenshots/pt-BR/02-transfer-fast-flow.png" alt="Transferência e Fast-Flow" width="100%" /> | <img src="assets/screenshots/pt-BR/03-export-pro.png" alt="Exportar PRO" width="100%" /> | <img src="assets/screenshots/pt-BR/04-batch-open-urls.png" alt="Abrir URLs em Lote" width="100%" /> |

---

## Por que o TabCopy PRO

Mover, exportar ou restaurar dezenas de abas entre janelas, perfis e navegadores diferentes normalmente exige arrastar abas com o mouse ou clicar em vários menus lentos. O **TabCopy PRO** resolve isso com uma arquitetura híbrida limpa, 100% local e sem fricção:

- **Extensão Universal (MV3 / WebExtensions):** roda nativamente em **Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi, Chromium e Mozilla Firefox** (e derivados Gecko) com **apenas 6 permissões mínimas** no Chromium (5 no Firefox — zero `nativeMessaging`, zero permissões de host). Traz um popup moderno em 3 abas (**Transferir | Exportar | Abrir URLs**), preservação completa de **grupos, cores, estado recolhido e abas fixadas**, **recuperação local FIFO** dos últimos 5 recortes, **11 formatos de exportação + templates declarativos** e **abertura em lote** com roundtrip JSON PRO v1.
- **Acelerador Windows (`.exe` standalone opcional):** compila para `TabCopy.exe` + `ProofWorker.exe` autônomos com o ícone oficial do TabCopy PRO (**não exige AutoHotkey instalado**). Detecta cliques reais na barra de abas horizontal ou vertical/lateral via worker UIA isolado e pré-aquecido (`< 1 ms`), liberando **`Ctrl+C`, `Ctrl+X` e `Ctrl+V`** por 3 segundos no Chrome, Edge, Brave, Opera, Vivaldi e Firefox — sem jamais atrapalhar a edição de texto normal em páginas ou formulários — e inicia automaticamente com o Windows (alternável na bandeja).

---

## Principais Recursos

| Recurso | Descrição |
|---|---|
| **Compatibilidade Universal** | `Ctrl+C` / `Ctrl+X` / `Ctrl+V` nativo entre **Chrome, Edge, Brave, Opera, Vivaldi, Chromium e Firefox**, incluindo barras horizontais e verticais/laterais. |
| **Fast-Flow `Ctrl+C` / `Ctrl+X` / `Ctrl+V`** | Worker UIA pré-aquecido (`< 1 ms`), envio em `0 ms` mesmo segurando `Ctrl`, clique em janela inativa e espera cooperativa curta para `Ctrl+V` imediato. |
| **`.exe` Standalone + Início com Windows** | `TabCopy.exe` autônomo com ícone multirresolução próprio e **Iniciar com o Windows** ativo por padrão (alternável no menu da bandeja). Zero Native Messaging host. |
| **Preservação de Organização** | Mantém ordem visual, abas fixadas, grupos, títulos, cores e estado recolhido/expandido. |
| **Recorte Instantâneo com Rede de Segurança** | `Ctrl+X` grava a recuperação local **antes** de escrever no clipboard ou fechar abas (fila FIFO rotativa dos últimos **5 recortes** por perfil, limite de 8 MB UTF-8). |
| **11 Formatos + Templates Customizados** | 5 escopos (**Selecionadas**, **Aba ativa**, **Grupo atual**, **Janela atual**, **Todas as janelas**) × 11 formatos (**URLs**, **Título + URL 1/2 linhas**, **Títulos**, **Markdown**, **CSV anti-fórmula**, **JSON PRO v1**, **Links HTML**, **Tabela HTML**, **BBCode**, **Template customizado** com `{title}`, `{url}`, `{domain}`, `{index}`, `{group}`, `{window}`) + favoritos salvos e **Baixar arquivo**. |
| **Abrir URLs em Lote (Canal C)** | Cole URLs puras, Título+URL, links Markdown, blocos `[Grupo]`/`# Grupo` ou **JSON PRO v1** para abrir abas em lote com validação em tempo real, deduplicação opcional e confirmação explícita — estritamente aditivo, nunca fecha abas existentes. |
| **Privacidade Local e Seguro com Bitwarden** | Zero telemetria, zero nuvem, zero NativeHost. Atalhos internos padrão `Ctrl+Shift+K`, `U` e `X` — nunca colidem com `L`, `Y` ou `N` do Bitwarden. |

---

## Início Rápido (Windows 10/11)

### 1. Carregue a extensão no navegador
- **Chrome / Edge / Brave / Opera / Vivaldi:**
  1. Abra `chrome://extensions` (ou `edge://extensions`, `brave://extensions`, etc.) e ative o **Modo do desenvolvedor**.
  2. Clique em **Carregar sem compactação** e selecione a pasta `Extension/` (ou extraia `TabCopy-PRO-1.0.1-Chromium.zip`).
- **Mozilla Firefox:**
  1. Execute `npm run build:firefox` (ou extraia `TabCopy-PRO-1.0.1-Firefox.zip`).
  2. Abra `about:debugging#/runtime/this-firefox` → **Carregar extensão temporária** → selecione `dist/firefox/manifest.json`.
- *(Opcional)* Repita nos demais perfis ou navegadores. Para recortar/abrir arquivos locais `file:///` no Chromium, ative **Permitir acesso aos URLs de arquivo**.

### 2. Inicie o acelerador Windows *(opcional, recomendado — `.exe` standalone)*
1. Execute **`Compilar-TabCopy.cmd`** uma vez em uma máquina com AutoHotkey v2 para gerar **`AutoHotkey/TabCopy.exe`** + **`AutoHotkey/ProofWorker.exe`** com o ícone oficial (`AutoHotkey/TabCopy.ico`).
2. Execute **`AutoHotkey/TabCopy.exe`** diretamente (ou **`Iniciar-TabCopy.cmd`**) — funciona sem AutoHotkey instalado e ativa **Iniciar com o Windows** automaticamente.

### 3. Empacotar Releases *(opcional)*
Execute **`Empacotar-Release.cmd`** (ou `npm run build:release`) para gerar os pacotes verificados em `dist/`:
- `TabCopy-PRO-1.0.1-Chromium.zip`
- `TabCopy-PRO-1.0.1-Firefox.zip`
- `TabCopy-PRO-1.0.1-Windows-Full.zip`
- `TabCopy-PRO-1.0.1-SHA256SUMS.txt`

---

## Testes e Verificação

```powershell
# Suíte completa automatizada (184 testes unitários, integração, cross-browser e release)
npm test

# Gerar build Firefox MV3 e pacotes universais de release
npm run build:release
```
