<div align="center">

<img src="Extension/icons/icon-128.png" alt="TabCopy PRO" width="96" height="96" />

# TabCopy PRO

**Copy, cut, paste, and export Google Chrome tabs at full speed — across windows, profiles, and tab groups — using native `Ctrl+C`, `Ctrl+X`, and `Ctrl+V` right on the tab strip.**

`v0.10.0` · `Chrome MV3` · `AutoHotkey v2` · `Windows 10/11` · `100% Local`

**English** · [Português (BR)](README.pt-BR.md)

</div>

---

## Why TabCopy PRO

Moving or exporting dozens of tabs across Chrome windows and profiles usually means dragging tabs with the mouse or clicking through slow menus. **TabCopy PRO** solves this with a clean hybrid architecture:

- **In Chrome (100% standalone):** Manifest V3 extension with an organized popup (**Transfer | Export**), full preservation of **tab groups, colors, collapsed state, and pinned tabs**, **FIFO local recovery** for the last 5 cuts, and multi-scope export in **7 formats** with direct file download.
- **On Windows (optional AutoHotkey v2 accelerator):** detects real clicks on the tab strip via an isolated, pre-warmed UIA worker process (`< 1 ms`), enabling pure **`Ctrl+C`, `Ctrl+X`, and `Ctrl+V`** for 3 seconds without ever breaking normal text editing on web pages or forms.

---

## Key Features

| Feature | Description |
|---|---|
| **Fast-Flow `Ctrl+C` / `Ctrl+X` / `Ctrl+V`** | Pre-warmed standby UIA worker (`< 1 ms`), `0 ms` dispatch even while holding `Ctrl`, fast inactive-window click support, and short cooperative wait for immediate `Ctrl+V`. |
| **Organization Preservation** | Preserves visual order, pinned tabs, tab groups, group titles, colors, and collapsed/expanded state. |
| **Instant Cut with Safety Net** | `Ctrl+X` persists local recovery **before** writing to the clipboard or closing tabs (rotating FIFO queue of the last **5 cuts** per profile, 8 MB UTF-8 cap). |
| **Multi-Scope Export (`v0.10.0`)** | 5 scopes (**Selected**, **Active tab**, **Current group**, **Current window**, **All windows**) × 7 formats (**URLs**, **Title + URL 1/2 lines**, **Titles only**, **Markdown**, **Formula-safe CSV**, **JSON PRO v1**) + **Copy** and **Download file**. |
| **Local-First Privacy & Security** | Zero telemetry, zero cloud sync, zero invasive host permissions. Strict separation between Channel A (internal `TABCOPY::` transfer) and Channel B (human-readable export). |
| **Bitwarden-Safe Defaults** | Internal bridge shortcuts default to `Ctrl+Shift+K`, `U`, and `X` — never colliding with Bitwarden's `L`, `Y`, or `N`. |

---

## Quick Start (Windows 10/11)

### 1. Load the extension in Chrome
1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `Extension/` folder.
3. *(Optional)* Repeat in any other Chrome profiles you transfer tabs between.
4. *(Optional)* To cut/open local `file:///` tabs, enable **Allow access to file URLs** in the extension details.

### 2. Start the Windows accelerator *(optional, recommended — standalone `.exe`)*
1. Run **`Compilar-TabCopy.cmd`** once on a machine with AutoHotkey v2 to compile standalone **`AutoHotkey/TabCopy.exe`** + **`AutoHotkey/ProofWorker.exe`** with the official TabCopy PRO icon (`AutoHotkey/TabCopy.ico`).
2. Run **`AutoHotkey/TabCopy.exe`** directly (or **`Iniciar-TabCopy.cmd`**) — works completely standalone without AutoHotkey installed.
3. A TabCopy PRO icon will appear in the system tray (`TabCopy 0.10.0 — ativo`).

### 3. Daily Workflow
- **Ultra-fast transfer (with AHK):** click a tab (or multi-select with `Ctrl+Click` / `Shift+Click`) or the empty area of the tab strip and press `Ctrl+C` or `Ctrl+X` within **3 seconds**. In the target window or profile, click the tab strip and press `Ctrl+V`.
- **Without AHK:** use the extension popup or bind dedicated shortcuts such as `Alt+C/X/V` in `chrome://extensions/shortcuts`.
- **Export tabs:** click the extension icon → **Export** tab → pick scope & format → click **Copy** or **Download file**.

---

## Repository Structure

```text
.
├── Extension/                  # Chrome Manifest V3 extension (ES Modules)
│   ├── manifest.json           # MV3 manifest (v0.10.0)
│   ├── background.js           # Service worker (single-flight, commands & export)
│   ├── popup.html / .css / .js # Popup UI (Transfer | Export)
│   ├── protocol.js             # Internal TABCOPY:: protocol & URL validation
│   ├── organization.js         # Tab group & pinned state capture/verification
│   ├── instant-cut.js          # Instant cut with 5-batch FIFO local recovery
│   ├── clipboard.js / offscreen.js # Offscreen clipboard with single-session write-verify
│   ├── export-snapshot.js      # Isolated multi-scope tab capture (PRO-01)
│   ├── export-formats.js       # URL, Text, Markdown, Formula-safe CSV & JSON PRO v1
│   └── icons/                  # Official TabCopy PRO icons
├── AutoHotkey/                 # Win32 + UIA contextual accelerator (AutoHotkey v2)
│   ├── TabCopy.ahk             # Lightweight hooks, 3 s intent window & fast dispatch
│   ├── TabStrip.ahk            # Geometric + UIA (IUIAutomation2) validator
│   ├── ProofSupervisor.ahk     # Pre-warmed isolated worker supervisor + Job Object
│   ├── ProofWorker.ahk         # Isolated child process (--standby & cold fallback)
│   └── ProofWire.ahk           # Bounded numeric IPC over WM_COPYDATA
├── NativeHost/                 # Go Native Messaging host (v0.6.0, legacy transfer support)
├── Tests/                      # Automated suite (212 Node tests + AHK harness + Python)
├── Tools/                      # Release integrity verifier (Verify-Release.py)
├── Documentation/              # Architecture, canonical state, reliability, tests & PRO spec
├── Iniciar-TabCopy.cmd         # One-click AutoHotkey v2 launcher
├── CHANGELOG.md                # Versioned change history
├── README.pt-BR.md             # Portuguese (Brazil) documentation
└── package.json                # Node test scripts
```

---

## Testing & Verification

```powershell
# Full Node test suite (212 unit, integration & regression tests)
npm test

# Release integrity verifier tests (Python)
python -B Tools/test_verify_release.py
```

Native AutoHotkey v2 self-tests on Windows:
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
| `0.10.0` | **PRO-01 + Download** — Multi-scope export & 7 formats | **Current** |
| `0.11.0` | **PRO-02** — Batch **Open URLs** tab + JSON PRO v1 group roundtrip | Next |
| `0.12.0` | **PRO-03/04** — Rich formats (HTML/Table/BBCode), declarative templates & favorites | Planned |
| `0.13.0` | **TC-05** — Universal Chromium compatibility (**Edge, Brave, Opera & Vivaldi**: extension + AHK/UIA + cross-browser transfer) | Planned |
| `0.14.0` | **TC-06** — **Mozilla Firefox** full support (WebExtensions/MV3 + AHK/UIA + Chromium ↔ Firefox transfer) | Planned |
| `1.0.0` | **PRO-05** — Final QA across all major browsers, verified release packages & v1.0 launch | Planned |

---

## Documentation

- [`README.pt-BR.md`](README.pt-BR.md) — Documentação em Português (BR).
- [`CHANGELOG.md`](CHANGELOG.md) — Chronological version history.
- [`Documentation/STATE.md`](Documentation/STATE.md) — Canonical state, decisions, and roadmap.
- [`Documentation/Architecture.md`](Documentation/Architecture.md) — Architecture and security contracts.
- [`Documentation/Reliability.md`](Documentation/Reliability.md) — Isolation and resilience guarantees.
- [`Documentation/PRO-Spec.md`](Documentation/PRO-Spec.md) — PRO features specification.
- [`Documentation/Testing.md`](Documentation/Testing.md) — Manual and automated test plans.
