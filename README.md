<div align="center">

<img src="Extension/icons/icon-128.png" alt="TabCopy PRO" width="96" height="96" />

# TabCopy PRO

**Copy, cut, paste, and export browser tabs at full speed — across windows, profiles, and tab groups — using native `Ctrl+C`, `Ctrl+X`, and `Ctrl+V` right on the tab strip.**

`v0.10.1` · `Manifest V3` · `Standalone Windows .exe` · `Windows 10/11` · `100% Local`

**English** · [Português (BR)](README.pt-BR.md)

</div>

---

## Why TabCopy PRO

Moving or exporting dozens of tabs across windows and profiles usually means dragging tabs with the mouse or clicking through slow menus. **TabCopy PRO** solves this with a clean, zero-install-friction hybrid architecture:

- **Browser Extension (100% standalone):** Manifest V3 extension with **only 6 minimal permissions** (zero `nativeMessaging`, zero host permissions), an organized popup (**Transfer | Export**), full preservation of **tab groups, colors, collapsed state, and pinned tabs**, **FIFO local recovery** for the last 5 cuts, and multi-scope export in **7 formats** with direct file download.
- **Windows Accelerator (optional standalone `.exe`):** compiled into self-contained `TabCopy.exe` + `ProofWorker.exe` with the official TabCopy PRO icon (**no AutoHotkey installation required**). Detects real clicks on the tab strip via an isolated, pre-warmed UIA worker (`< 1 ms`), enabling pure **`Ctrl+C`, `Ctrl+X`, and `Ctrl+V`** for 3 seconds without ever breaking normal text editing on web pages or forms — and starts with Windows automatically (toggleable in the tray).

---

## Key Features

| Feature | Description |
|---|---|
| **Fast-Flow `Ctrl+C` / `Ctrl+X` / `Ctrl+V`** | Pre-warmed standby UIA worker (`< 1 ms`), `0 ms` dispatch even while holding `Ctrl`, fast inactive-window click support, and short cooperative wait for immediate `Ctrl+V`. |
| **Standalone `.exe` + Auto-Start** | Self-contained `TabCopy.exe` with custom multi-resolution icon and **Start with Windows** enabled by default (toggleable in the system tray). Zero Native Messaging host required. |
| **Organization Preservation** | Preserves visual order, pinned tabs, tab groups, group titles, colors, and collapsed/expanded state. |
| **Instant Cut with Safety Net** | `Ctrl+X` persists local recovery **before** writing to the clipboard or closing tabs (rotating FIFO queue of the last **5 cuts** per profile, 8 MB UTF-8 cap). |
| **Multi-Scope Export** | 5 scopes (**Selected**, **Active tab**, **Current group**, **Current window**, **All windows**) × 7 formats (**URLs**, **Title + URL 1/2 lines**, **Titles only**, **Markdown**, **Formula-safe CSV**, **JSON PRO v1**) + **Copy** and **Download file**. |
| **Local-First Privacy & Bitwarden-Safe** | Zero telemetry, zero cloud sync, zero NativeHost. Internal bridge shortcuts default to `Ctrl+Shift+K`, `U`, and `X` — never colliding with Bitwarden's `L`, `Y`, or `N`. |

---

## Quick Start (Windows 10/11)

### 1. Load the extension in Chrome
1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `Extension/` folder.
3. *(Optional)* Repeat in any other profiles you transfer tabs between.
4. *(Optional)* To cut/open local `file:///` tabs, enable **Allow access to file URLs** in the extension details.

### 2. Start the Windows accelerator *(optional, recommended — standalone `.exe`)*
1. Run **`Compilar-TabCopy.cmd`** once on a machine with AutoHotkey v2 to compile standalone **`AutoHotkey/TabCopy.exe`** + **`AutoHotkey/ProofWorker.exe`** with the official TabCopy PRO icon (`AutoHotkey/TabCopy.ico`).
2. Run **`AutoHotkey/TabCopy.exe`** directly (or **`Iniciar-TabCopy.cmd`**) — works completely standalone without AutoHotkey installed and automatically registers **Start with Windows** (toggleable in the tray menu).

### 3. Daily Workflow
- **Ultra-fast transfer (with `TabCopy.exe`):** click a tab (or multi-select with `Ctrl+Click` / `Shift+Click`) or the empty area of the tab strip and press `Ctrl+C` or `Ctrl+X` within **3 seconds**. In the target window or profile, click the tab strip and press `Ctrl+V`.
- **Without `TabCopy.exe`:** use the extension popup or bind dedicated shortcuts such as `Alt+C/X/V` in `chrome://extensions/shortcuts`.
- **Export tabs:** click the extension icon → **Export** tab → pick scope & format → click **Copy** or **Download file**.

---

## Repository Structure

```text
.
├── Extension/                  # Manifest V3 extension (ES Modules, 6 minimal permissions)
│   ├── manifest.json           # MV3 manifest (v0.10.1)
│   ├── background.js           # Service worker (single-flight, commands & export)
│   ├── popup.html / .css / .js # Popup UI (Transfer | Export)
│   ├── protocol.js             # Internal TABCOPY:: protocol & URL validation
│   ├── organization.js         # Tab group & pinned state capture/verification
│   ├── tabs.js                 # Tab creation & group reconstruction
│   ├── instant-cut.js          # Instant cut with 5-batch FIFO local recovery
│   ├── clipboard.js / offscreen.js # Offscreen clipboard with single-session write-verify
│   ├── export-snapshot.js      # Isolated multi-scope tab capture (PRO-01)
│   ├── export-formats.js       # URL, Text, Markdown, Formula-safe CSV & JSON PRO v1
│   └── icons/                  # Official TabCopy PRO PNG icons (16–256 px)
├── AutoHotkey/                 # Win32 + UIA contextual accelerator (compiles to standalone .exe)
│   ├── TabCopy.ahk             # Lightweight hooks, 3 s intent window, fast dispatch & auto-start
│   ├── TabStrip.ahk            # Geometric + UIA (IUIAutomation2) validator
│   ├── ProofSupervisor.ahk     # Pre-warmed isolated worker supervisor + Job Object
│   ├── ProofWorker.ahk         # Isolated child process (--standby & cold fallback)
│   ├── ProofWire.ahk           # Bounded numeric IPC over WM_COPYDATA
│   └── TabCopy.ico             # Multi-resolution Windows icon (16–256 px)
├── Tools/                      # Icon generator & Ahk2Exe standalone build scripts
├── Tests/                      # Automated suite (162 Node tests + AHK harness)
├── Documentation/              # Clean Architecture, Reliability, Roadmap, Testing & PRO Spec
├── Compilar-TabCopy.cmd        # One-click standalone .exe compiler (TabCopy.exe + ProofWorker.exe)
├── Iniciar-TabCopy.cmd         # One-click launcher (prefers standalone TabCopy.exe)
├── CHANGELOG.md                # Chronological version history
├── README.pt-BR.md             # Portuguese (Brazil) documentation
└── package.json                # Node test scripts
```

---

## Testing & Verification

```powershell
# Full automated Node test suite (162 unit, integration & regression tests)
npm test
```

Native Windows AutoHotkey v2 self-tests:
```powershell
AutoHotkey64.exe AutoHotkey\TabCopy.ahk --self-test
AutoHotkey64.exe Tests\ProofSupervisorIntegration.ahk
```

---

## Roadmap to `1.0.0`

| Version | Milestone | Status |
|---|---|---|
| `0.9.9` | Deep runtime reliability audit & fixes | Completed |
| `0.9.10` | **Fast-Flow Runtime** (pre-warmed UIA worker, `0 ms` dispatch, `write-verify`) | Completed |
| `0.10.0` | **PRO-01 + Download** — Multi-scope export & 7 formats | Completed |
| `0.10.1` | **Architecture Modernization** — Zero NativeHost, standalone `.exe` + icon + Start with Windows | **Current** |
| `0.11.0` | **PRO-02** — Batch **Open URLs** tab + JSON PRO v1 group roundtrip | Next |
| `0.12.0` | **PRO-03/04** — Rich formats (HTML/Table/BBCode), declarative templates & favorites | Planned |
| `0.13.0` | **TC-05** — Universal Chromium compatibility (**Edge, Brave, Opera & Vivaldi**: extension + AHK/UIA + cross-browser transfer) | Planned |
| `0.14.0` | **TC-06** — **Mozilla Firefox** full support (WebExtensions/MV3 + AHK/UIA + Chromium ↔ Firefox transfer) | Planned |
| `1.0.0` | **PRO-05** — Final QA across all major browsers, verified release packages & v1.0 launch | Planned |

---

## Documentation

- [`README.pt-BR.md`](README.pt-BR.md) — Documentação em Português (BR).
- [`CHANGELOG.md`](CHANGELOG.md) — Chronological version history.
- [`Documentation/ARCHITECTURE.md`](Documentation/ARCHITECTURE.md) — Modern extension + standalone `.exe` architecture.
- [`Documentation/RELIABILITY.md`](Documentation/RELIABILITY.md) — Isolation, Fast-Flow, and FIFO safety guarantees.
- [`Documentation/ROADMAP.md`](Documentation/ROADMAP.md) — Detailed SemVer roadmap to `1.0.0`.
- [`Documentation/TESTING.md`](Documentation/TESTING.md) — Automated and manual verification guide.
- [`Documentation/PRO-Spec.md`](Documentation/PRO-Spec.md) — PRO features specification.
