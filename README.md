<div align="center">

<img src="Extension/icons/icon-128.png" alt="TabCopy PRO" width="96" height="96" />

# TabCopy PRO

**Copy, cut, paste, export, and batch-open browser tabs at full speed — across windows, profiles, tab groups, and browsers — using native `Ctrl+C`, `Ctrl+X`, and `Ctrl+V` right on the tab strip.**

`v1.1.3` · `Chrome · Edge · Brave · Opera · Vivaldi · Firefox` · `10 Languages` · `TabCopy PRO Companion (.exe)` · `100% Local`

**English** · [Português (BR)](README.pt-BR.md)

<br />
<br />

<img src="assets/screenshots/01-hero-showcase.png" alt="TabCopy PRO v1.1.3 Showcase" width="100%" />

</div>

---

## Visual Preview

| Transfer & Fast-Flow | Export PRO (11 Formats) | Batch Open URLs (Dark Mode) |
| :---: | :---: | :---: |
| <img src="assets/screenshots/02-transfer-fast-flow.png" alt="Transfer and Fast-Flow" width="100%" /> | <img src="assets/screenshots/03-export-pro.png" alt="Export PRO" width="100%" /> | <img src="assets/screenshots/04-batch-open-urls.png" alt="Batch Open URLs" width="100%" /> |

---

## Why TabCopy PRO

Moving, exporting, or restoring dozens of tabs across windows, profiles, and different browsers usually means dragging tabs with the mouse or fighting clunky menus. **TabCopy PRO** delivers a fast, zero-friction, 100% local hybrid architecture:

- **Universal Browser Extension (MV3 / WebExtensions):** runs natively on **Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi, Chromium, and Mozilla Firefox** (plus Gecko forks) with **only 6 minimal permissions** on Chromium (5 on Firefox — zero `nativeMessaging`, zero host permissions). Includes a clean 3-tab popup (**Transfer | Export | Open URLs**), full preservation of **tab groups, colors, collapsed state, and pinned tabs**, **FIFO local recovery** for the last 5 cuts, **11 export formats + custom declarative templates**, and **Batch Open URLs** with JSON PRO v1 group roundtrip.
- **TabCopy PRO Companion (optional standalone `.exe`):** compiles into self-contained `TabCopy.exe` (**TabCopy PRO Companion**) + `ProofWorker.exe` with the official TabCopy PRO icon (**no AutoHotkey installation required**). Detects real clicks on horizontal or vertical/sidebar tab strips and blank tab-bar space via an isolated, pre-warmed UIA worker (`< 1 ms`), enabling pure **`Ctrl+C`, `Ctrl+X`, and `Ctrl+V`** for 3 seconds across Chrome, Edge, Brave, Opera, Vivaldi, and Firefox — without ever breaking normal text editing on web pages or forms — and starts with Windows cleanly as **`TabCopy PRO Companion`** (toggleable in the tray).

---

## Key Features

| Feature | Description |
|---|---|
| **Universal Cross-Browser Transfers** | Seamless `Ctrl+C` / `Ctrl+X` / `Ctrl+V` across **Chrome, Edge, Brave, Opera, Vivaldi, Chromium, and Firefox** — including horizontal top tab bars, vertical/sidebar tab strips, and maximized blank tab-bar space. |
| **Fast-Flow `Ctrl+C` / `Ctrl+X` / `Ctrl+V`** | Pre-warmed standby UIA worker (`< 1 ms`), `0 ms` dispatch even while holding `Ctrl`, `260 ms` cross-window activation resilience, and short cooperative wait for immediate `Ctrl+V`. |
| **TabCopy PRO Companion (`.exe`)** | Self-contained `TabCopy.exe` with custom multi-resolution icon and **Start with Windows** enabled by default (appears cleanly as **`TabCopy PRO Companion`** in Startup Apps). Zero Native Messaging host required. |
| **10-Language Native UI** | Automatically follows your OS/browser language (defaulting to **English** when unavailable) with a header selector featuring **English** & **Português (Brasil)** plus Español, Français, Deutsch, Italiano, 日本語, 简体中文, 한국어, and Русский. |
| **Organization Preservation** | Preserves visual order, pinned tabs, tab groups, group titles, colors, and collapsed/expanded state. |
| **Instant Cut with Safety Net** | `Ctrl+X` persists local recovery **before** writing to the clipboard or closing tabs (rotating FIFO queue of the last **5 cuts** per profile, 8 MB UTF-8 cap). |
| **11 Export Formats + Custom Templates** | 5 scopes (**Selected**, **Active tab**, **Current group**, **Current window**, **All windows**) × 11 formats (**URLs**, **Title + URL 1/2 lines**, **Titles**, **Markdown**, **Formula-safe CSV**, **JSON PRO v1**, **HTML Links**, **HTML Table**, **BBCode**, **Custom Template** with `{title}`, `{url}`, `{domain}`, `{index}`, `{group}`, `{window}`) + persisted local favorites & **Download file**. |
| **Batch Open URLs (Channel C)** | Paste plain URLs, Title+URL, Markdown links, `[Group]`/`# Group` blocks, or **JSON PRO v1** snapshots to open tabs in bulk with live validation, opt-in deduplication, and explicit confirmation — strictly additive, never closes existing tabs. |
| **Local-First Privacy & Bitwarden-Safe** | Zero telemetry, zero cloud sync, zero NativeHost. Internal bridge shortcuts default to `Ctrl+Shift+K`, `U`, and `X` — never colliding with Bitwarden's `L`, `Y`, or `N`. |

---

## Quick Start (Windows 10/11)

### 1. Load the extension in your browser
- **Chrome / Edge / Brave / Opera / Vivaldi:**
  1. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`, etc.) and enable **Developer mode**.
  2. Click **Load unpacked** and select the `Extension/` folder (or extract `TabCopy-PRO-1.1.3-Chromium.zip`).
- **Mozilla Firefox:**
  1. Run `npm run build:firefox` (or extract `TabCopy-PRO-1.1.3-Firefox.zip`).
  2. Open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → select `dist/firefox/manifest.json` (or install the signed package when distributed).
- *(Optional)* Repeat in any other profiles or browsers you transfer tabs between. To cut/open local `file:///` tabs on Chromium, enable **Allow access to file URLs** in extension details.

### 2. Start TabCopy PRO Companion *(optional, recommended — standalone `.exe`)*
1. Run **`Compilar-TabCopy.cmd`** once on a machine with AutoHotkey v2 to compile standalone **`AutoHotkey/TabCopy.exe`** (**TabCopy PRO Companion**) + **`AutoHotkey/ProofWorker.exe`** with the official TabCopy PRO icon (`AutoHotkey/TabCopy.ico`).
2. Run **`AutoHotkey/TabCopy.exe`** directly (or **`Iniciar-TabCopy.cmd`**) — works completely standalone without AutoHotkey installed and automatically registers **`TabCopy PRO Companion`** in Windows Startup Apps (toggleable in the tray menu).

### 3. Build Release Packages *(optional)*
Run **`Empacotar-Release.cmd`** (or `npm run build:release`) to generate verified bundles in `dist/`:
- `TabCopy-PRO-1.1.3-Chromium.zip`
- `TabCopy-PRO-1.1.3-Firefox.zip`
- `TabCopy-PRO-1.1.3-Windows-Full.zip`
- `TabCopy-PRO-1.1.3-SHA256SUMS.txt`

---

## Repository Structure

```text
.
├── Extension/                  # Universal MV3 extension (ES Modules, 6 minimal permissions)
│   ├── manifest.json           # MV3 manifest (v1.1.3)
│   ├── background.js           # Service worker (single-flight, commands, export & import)
│   ├── popup.html / .css / .js # 480px 3-tab Popup UI (Transfer | Export | Open URLs)
│   ├── i18n.js                 # 10-language i18n engine (Auto OS detect + English fallback)
│   ├── protocol.js             # Internal TABCOPY:: protocol & URL validation
│   ├── organization.js         # Tab group & pinned state capture/verification
│   ├── tabs.js                 # Tab creation & group reconstruction
│   ├── instant-cut.js          # Instant cut with 5-batch FIFO local recovery
│   ├── clipboard.js / offscreen.js # Offscreen (Chromium) + navigator.clipboard (Firefox) write-verify
│   ├── export-snapshot.js      # Isolated multi-scope tab capture
│   ├── export-formats.js       # 11 export formats & safe declarative templates
│   ├── import-parser.js        # Channel C batch URL & JSON PRO v1 parser
│   └── icons/                  # Official TabCopy PRO PNG icons (16–256 px)
├── AutoHotkey/                 # TabCopy PRO Companion (Win32 + UIA, compiles to standalone .exe)
│   ├── TabCopy.ahk             # Hooks, 3 s intent window, multi-browser + Firefox support & auto-start
│   ├── TabStrip.ahk            # Geometric + UIA (IUIAutomation2) horizontal & vertical validator
│   ├── ProofSupervisor.ahk     # Pre-warmed isolated worker supervisor + Job Object
│   ├── ProofWorker.ahk         # Isolated child process (--standby & cold fallback)
│   ├── ProofWire.ahk           # Bounded numeric IPC over WM_COPYDATA
│   └── TabCopy.ico             # Multi-resolution Windows icon (16–256 px)
├── Tools/                      # Icon generator, Ahk2Exe compiler, Firefox, Release & Changelog tools
├── Tests/                      # Automated suite (193 Node tests + AHK harness, Windows & Linux CI)
├── Documentation/              # ARCHITECTURE, RELIABILITY, ROADMAP, TESTING & PRO-Spec
├── .github/workflows/          # Automated Linux CI (ci.yml) & GitHub Release publisher (release.yml)
├── Compilar-TabCopy.cmd        # One-click standalone .exe compiler (TabCopy.exe + ProofWorker.exe)
├── Empacotar-Release.cmd       # One-click universal release packager (dist\*.zip + SHA256SUMS)
├── Iniciar-TabCopy.cmd         # One-click launcher (prefers standalone TabCopy.exe)
├── CHANGELOG.md                # Chronological Keep-a-Changelog history
├── README.pt-BR.md             # Portuguese (Brazil) documentation
└── package.json                # Node test & build scripts
```

---

## Testing & Verification

```powershell
# Full automated Node test suite (193 unit, integration, cross-browser, i18n & release tests)
npm test

# Build Firefox MV3 package & full release bundles
npm run build:release
```

Native Windows AutoHotkey v2 self-tests:
```powershell
AutoHotkey64.exe AutoHotkey\TabCopy.ahk --self-test
AutoHotkey64.exe Tests\ProofSupervisorIntegration.ahk
```
