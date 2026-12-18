# Architecture — TabCopy PRO

TabCopy PRO uses a clean, local-first hybrid architecture with **zero cloud sync, zero telemetry, and zero Native Messaging host**.

## 1. Browser Extension (`Extension/`, Manifest V3)

Runs 100% standalone inside Chromium browsers (Chrome 116+, with universal Chromium & Firefox support planned in `0.13.0`–`0.14.0`).

| Module | Responsibility |
|---|---|
| `manifest.json` | MV3 manifest with 6 minimal permissions (`tabs`, `clipboardRead`, `clipboardWrite`, `offscreen`, `storage`, `tabGroups`) and Bitwarden-safe bridge commands (`Ctrl+Shift+K/U/X`). |
| `background.js` | Service worker orchestrating single-flight operations (`copy-tabs`, `cut-tabs`, `paste-tabs`, `restore-cut`, `discard-cut`, `export-copy`), read-only `export-preview`, and coalesced badge updates. |
| `protocol.js` | Channel A internal transfer format (`TABCOPY::` JSON v1/v3) and strict URL safety validation. |
| `organization.js` | Captures, validates, and verifies tab order, pinned tabs, tab groups, titles, colors, and collapsed state. |
| `tabs.js` | Creates tabs and reconstructs pinned order and tab groups without mutating existing groups. |
| `instant-cut.js` | Instant `Ctrl+X` with a rotating FIFO local recovery queue (`cutRecoveryV1`, max 5 batches / 8 MB UTF-8) persisted **before** clipboard write or tab closure. |
| `clipboard.js` / `offscreen.js` | Offscreen clipboard access with single-session `write-verify` (1 open/close cycle on the happy path) and probe timeout protection. |
| `export-snapshot.js` / `export-formats.js` | Channel B multi-scope tab capture (5 scopes, excluding incognito & credential-bearing URLs) and serialization into 7 human-readable formats (including formula-safe CSV and JSON PRO v1). |
| `popup.html` / `.css` / `.js` | Organized popup UI (**Transfer | Export**) with live export preview, direct Blob download, FIFO recovery inspector, and diagnostics. |

## 2. Windows Contextual Accelerator (`AutoHotkey/`, Standalone `.exe`)

Optional companion compiled into two self-contained Windows executables (`TabCopy.exe` + `ProofWorker.exe`) with the official multi-resolution `TabCopy.ico` icon — **works completely independently of AutoHotkey being installed**.

| Component | Responsibility |
|---|---|
| `TabCopy.ahk` → `TabCopy.exe` | Lightweight global hooks, 3-second monotonic intent window from click release, Fast-Flow `0 ms` chord dispatch (4-event held-`Ctrl` chord), cooperative `350 ms` clipboard freshness wait, and Start with Windows (enabled by default, toggleable in tray). |
| `ProofSupervisor.ahk` | Manages one pre-warmed isolated standby worker (`< 1 ms` dispatch, 0% idle CPU, automatic cleanup via Windows Job Object) with cold one-shot fallback. Automatically launches `ProofWorker.exe` when compiled. |
| `ProofWorker.ahk` → `ProofWorker.exe` | Isolated child process with `#NoTrayIcon` and zero input hooks; executes all COM/UIA (`IUIAutomation2`) tab-strip recognition away from the main hook thread. |
| `TabStrip.ahk` | Geometric + UIA tab-strip and caption-bar validator (`10 DIP` fast-click tolerance). |
| `ProofWire.ahk` | Bounded numeric IPC protocol over `WM_COPYDATA` (`TC3R` / `TC3W` / `TC33`). |

## 3. Channel Isolation

- **Channel A (Internal Transfer):** `TABCOPY::` packets for `Ctrl+C`/`Ctrl+X`/`Ctrl+V` across windows, profiles, and browsers.
- **Channel B (Human Export):** Pure read-only capture and formatting (URLs, Markdown, CSV, JSON PRO v1). Never closes tabs or touches Channel A state.
- **Channel C (Batch URL Import, `v0.11.0`):** Strictly additive tab opening with explicit confirmation. Never authorizes closing existing tabs.
