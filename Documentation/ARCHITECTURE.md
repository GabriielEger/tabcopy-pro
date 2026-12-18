# Architecture — TabCopy PRO

TabCopy PRO uses a clean, local-first hybrid architecture with **zero cloud sync, zero telemetry, and zero Native Messaging host**.

## 1. Universal Browser Extension (`Extension/`, Manifest V3)

Runs 100% standalone across **Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi, Chromium, and Mozilla Firefox** (plus Gecko forks) with **6 minimal permissions** on Chromium (5 on Firefox, built via `Tools/Build-Firefox.py`).

| Module | Responsibility |
|---|---|
| `manifest.json` | MV3 manifest with 6 minimal permissions (`tabs`, `clipboardRead`, `clipboardWrite`, `offscreen`, `storage`, `tabGroups`) and Bitwarden-safe bridge commands (`Ctrl+Shift+K/U/X`). |
| `background.js` | Service worker orchestrating single-flight operations (`copy-tabs`, `cut-tabs`, `paste-tabs`, `restore-cut`, `discard-cut`, `export-copy`, `import-open`), read-only previews, and coalesced badge updates. |
| `protocol.js` | Channel A internal transfer format (`TABCOPY::` JSON v1/v3) and strict URL safety validation. |
| `organization.js` | Captures, validates, and verifies tab order, pinned tabs, tab groups, titles, colors, and collapsed state (with graceful fallback when `tabGroups` is unavailable). |
| `tabs.js` | Creates tabs and reconstructs pinned order and tab groups without mutating existing groups. |
| `instant-cut.js` | Instant `Ctrl+X` with a rotating FIFO local recovery queue (`cutRecoveryV1`, max 5 batches / 8 MB UTF-8) persisted **before** clipboard write or tab closure. |
| `clipboard.js` / `offscreen.js` | Single-session `write-verify` via Chromium Offscreen Document with automatic direct `navigator.clipboard` fallback on Firefox MV3. |
| `export-snapshot.js` / `export-formats.js` | Channel B multi-scope tab capture (5 scopes, excluding incognito & credential-bearing URLs) and serialization into **11 formats** (including formula-safe CSV, HTML, BBCode, JSON PRO v1, and safe declarative custom templates). |
| `import-parser.js` | Channel C batch URL & JSON PRO v1 parser with live line-by-line validation, opt-in deduplication, and strictly additive tab opening. |
| `i18n.js` | Zero-dependency 10-language localization engine (`Auto` OS/browser detection with **English** default fallback; featured **English** & **Português (Brasil)** + 8 major world languages). |
| `keyboard-bridge.js` | Cross-browser shortcut normalization and Bitwarden collision guard (`Ctrl+Shift+L/Y/N` blocked). |
| `popup.html` / `.css` / `.js` | 480px desktop-grade 3-tab popup (**Transfer | Export | Open URLs**) with language selector, persisted theme toggle (`Auto/Light/Dark`), live export preview & Blob download, and FIFO recovery inspector. |

## 2. TabCopy PRO Companion (`AutoHotkey/`, Standalone Windows `.exe`)

Optional Windows companion compiled into two self-contained executables (`TabCopy.exe` — **`TabCopy PRO Companion`** — and `ProofWorker.exe` — **`TabCopy PRO Companion Worker`**) with the official multi-resolution `TabCopy.ico` icon — **works completely independently of AutoHotkey being installed**.

| Component | Responsibility |
|---|---|
| `TabCopy.ahk` → `TabCopy.exe` | Lightweight global hooks, 3-second monotonic intent window from click release, Fast-Flow `0 ms` held-`Ctrl` chord dispatch, bounded `260 ms` cross-window activation retry, cooperative `350 ms` clipboard freshness wait, and Start with Windows (`TabCopy PRO Companion.lnk`, enabled by default, toggleable in tray). |
| `ProofSupervisor.ahk` | Manages one pre-warmed isolated standby worker (`< 1 ms` dispatch, 0% idle CPU, automatic cleanup via Windows Job Object) with cold one-shot fallback. Automatically launches `ProofWorker.exe` when compiled. |
| `ProofWorker.ahk` → `ProofWorker.exe` | Isolated child process with `#NoTrayIcon` and zero input hooks; executes all COM/UIA (`IUIAutomation2`) tab-strip recognition away from the main hook thread. |
| `TabStrip.ahk` | Geometric + UIA validator supporting horizontal top tab bars, vertical/sidebar tab strips (Edge, Brave, Vivaldi, Opera, Firefox/Zen), and maximized/tall blank caption areas (`WM_NCHITTEST == HTCAPTION`). |
| `ProofWire.ahk` | Bounded numeric IPC protocol over `WM_COPYDATA` (`TC3R` / `TC3W` / `TC33`). |

## 3. Channel Isolation

- **Channel A (Internal Transfer):** `TABCOPY::` packets for `Ctrl+C`/`Ctrl+X`/`Ctrl+V` across windows, profiles, and browsers.
- **Channel B (Human Export):** Pure read-only capture and formatting across 11 formats + custom templates. Never closes tabs or touches Channel A state.
- **Channel C (Batch URL Import):** Strictly additive tab opening with explicit confirmation. Never authorizes closing existing tabs.
