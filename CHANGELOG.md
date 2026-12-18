# Changelog

All notable changes to **TabCopy PRO** are documented in this file.
This project follows **Keep a Changelog** conventions and **Semantic Versioning (SemVer)**.

## [Unreleased]

## [1.1.2] - 2026-12-18
### Performance & Reliability (Speed-of-Light Engine)
- **Zero-Allocation Warm UIA Reuse (`AutoHotkey/TabStrip.ahk`, `ProofWorker.ahk`):** `DetectTabStrip()` and `DetectNativeTabFromRoot()` now reuse the pre-warmed `WarmUia` COM instance initialized at standby startup instead of re-instantiating `ComObject` + timeouts on every click.
- **Standby Worker Survival on Rapid Multi-Clicks + Sleep/Resume Self-Healing (`AutoHotkey/ProofSupervisor.ahk`):**
  - Rapid multi-clicks (such as `Ctrl+Click` multi-selecting tabs) no longer kill `ProofWorker.exe` mid-flight when a proof is `< 250 ms` old — keeping `< 1 ms` warm dispatch intact instead of falling back to cold process spawn.
  - Added `WM_POWERBROADCAST` (`0x0218`) handler to automatically verify/re-warm the standby worker after Windows sleep/hibernation with 0% idle CPU, and tightened respawn delay from `200–400 ms` to `50 ms`.
- **Cross-Window / Entering-Chrome Fast Shortcut Fix (`AutoHotkey/TabCopy.ahk`):**
  - `PendingShortcutContext()` now honors the `260 ms` OS foreground activation grace window (matching `ProofStillCurrent` and `CompleteClickProof`), preventing fast `Ctrl+C`/`Ctrl+X`/`Ctrl+V` presses right after clicking an inactive Chrome/Edge/Brave/Firefox window from dropping.
  - Tightened `CompleteClickProof()` activation polling from `25 ms` to **`10 ms`** (up to `26` retries = `260 ms`), cutting cross-window activation latency by 2.5×.
- **Idle MV3 Service-Worker Wake-Up Resilience (`AutoHotkey/TabCopy.ahk`):**
  - `WaitClipboardFresh()` now polls every **`5 ms`** (reacting in 0–5 ms when warm) with a **`700 ms`** cooperative budget so rapid `Ctrl+C` → `Ctrl+V` after long browser inactivity smoothly absorbs MV3 service-worker cold starts.
- **Parallelized Multi-Tab & Multi-Group Extension Hot Path (`Extension/organization.js`, `tabs.js`, `instant-cut.js`):**
  - Parallelized `captureOrganization()`, `organizationMatches()` (concurrent `tabs.get` + `tabGroups.get` + member queries), `tabs.js` multi-group reconstruction, and `instant-cut.js` pre-flight `checkNavigationAccess` + recovery read — delivering up to **10×–20× faster** multi-tab & multi-group transfers.

### Verified
- Added mass stress & latency suite `Tests/speed-and-stress.test.js` (`SPEED-01`–`SPEED-04`: 50-tab × 5-group parallel IPC benchmark, 120 rapid cross-profile Copy/Cut/Paste cycles with idle cold wakes & orphan renderers, and 10,000 randomized cross-window/multi-click state-machine simulations).
- `193/193` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.1.2` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.1.1] - 2026-12-18
### Fixed
- **GitHub Actions Release & Linux CI Pipeline (`.github/workflows/release.yml`, `ci.yml`, `Tests/`):**
  - Fixed case-sensitive Git index paths for `Documentation/ARCHITECTURE.md`, `Documentation/RELIABILITY.md`, and `Documentation/TESTING.md` that previously caused `V1-03` to fail on `ubuntu-latest`.
  - Fixed cross-platform Python invocation (`python3` on Linux/macOS, `python` on Windows) in `Tests/firefox-compat.test.js` and `Tests/release-v1.test.js`, and added `actions/setup-python@v5` to the release workflow.
  - Replaced inline workflow script with a unit-tested `Tools/Extract-Release-Notes.py` extractor and added a dedicated `.github/workflows/ci.yml` workflow running `npm test` + `Build-Release.py` on every push to `main` and pull request.
- **Stale Launcher Version & Manifest Localization (`Iniciar-TabCopy.cmd`, `Extension/manifest.json`, `Extension/popup.js`):**
  - Fixed stale `1.0.1` version strings in `Iniciar-TabCopy.cmd` and hardened `Tools/Build-Release.py` + `Tests/release-v1.test.js` to reject any mismatched version numbers across all files.
  - Standardized `Extension/manifest.json` command descriptions to English (`Copy selected tabs`, `Paste tabs`, `Cut and close selected tabs`) to match the extension's English default.
  - Removed the remaining hardcoded Portuguese `copyOutcomes` map in `Extension/popup.js` in favor of unified diagnostic messages.

### Changed
- **Clean Windows Startup App Identity (`TabCopy PRO Companion`):**
  - Renamed the compiled executable description from `"TabCopy PRO Contextual Tab-Strip Accelerator"` to **`TabCopy PRO Companion`** (`TabCopy.exe`) and **`TabCopy PRO Companion Worker`** (`ProofWorker.exe`), with company metadata set to `TabCopy PRO`.
  - Updated the Windows Startup shortcut to `TabCopy PRO Companion.lnk` and added automatic cleanup of the legacy `TabCopy PRO.lnk` shortcut to prevent duplicate entries in Task Manager Startup Apps.
- **Repository & Documentation Modernization:**
  - Added `AutoHotkey/*.exe` to `.gitignore` and auto-cleanup of stale `dist/TabCopy-PRO-*` bundles in `Tools/Build-Release.py`.
  - Brought `Documentation/ARCHITECTURE.md`, `RELIABILITY.md`, `ROADMAP.md`, `TESTING.md`, `README.md`, and `README.pt-BR.md` fully in sync with `v1.1.1` (universal Chromium + Firefox, 10-language i18n, `TabCopy PRO Companion`, and Linux CI).

### Verified
- `189/189` automated Node tests passing with 0 failures (`npm test`), including `V1-04` (`Tools/Extract-Release-Notes.py`) and `TabCopy PRO Companion` metadata checks.
- Universal `1.1.1` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.1.0] - 2026-12-18
### Added
- **Multi-Language i18n Engine (`Extension/i18n.js`) — 10 World Languages:**
  - Automatically follows the OS/browser system language by default (`Auto`), falling back to **English** whenever the system locale is not in the supported list.
  - Built-in compact **Language Selector** in the popup header with **English** and **Português (Brasil)** highlighted at the top, plus **Español, Français, Deutsch, Italiano, 日本語, 简体中文, 한국어, and Русский** — instant live UI translation persisted in `proPrefsV1.lang`.
- **Reliability & i18n QA Suite (`Tests/reliability-v11.test.js`):** verifies vertical/sidebar tab rectangle bounds (`V11-01`), cross-window activation retry bounds & `[hidden]` CSS guard (`V11-02`), cross-browser shortcut format normalization (`V11-03`), and full 10-language key parity + English default fallback (`V11-04`).

### Fixed
- **Vertical / Sidebar Tab Recognition (`AutoHotkey/TabStrip.ahk`):** introduced `TabRectValid()` for both point-hit and root-fallback proofs so vertical/sidebar tabs below `y = 75 DIP` in Edge, Brave, Vivaldi, Opera, and Firefox/Zen are reliably recognized while strictly rejecting document/web areas.
- **Maximized & Tall Blank Tab-Strip Detection (`AutoHotkey/TabStrip.ahk`):** `CaptionCandidate()` now adapts top margin by window state (`mode = 1 ? 1 : 6`) and supports modern tab bars up to `56 DIP` tall without matching resize edges or window controls.
- **Cross-Window & Cross-Browser Activation Race (`AutoHotkey/TabCopy.ahk`):** `CompleteClickProof()` now uses bounded `25 ms` activation polls (up to `260 ms` total) instead of a single `25 ms` retry, preventing dropped clicks when switching between Chrome, Edge, Brave, Opera, Vivaldi, and Firefox.
- **Shortcut Normalization (`Extension/keyboard-bridge.js`):** normalizes modifier ordering and casing (`Shift+Ctrl+k`, `Control+Shift+U`) while keeping Bitwarden's `Ctrl+Shift+L/Y/N` strictly blocked.
- **Popup Hidden Warning Leak & UX Cleanup (`Extension/popup.css`, `popup.html`, `popup.js`):** added global `[hidden] { display: none !important; }`, fixed false-positive red warning on custom shortcuts, and replaced heavy technical diagnostics with a clean 1-line utility footer (`Browser shortcuts` + collapsible `Help`).

### Verified
- `188/188` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.1.0` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.0.1] - 2026-12-18
### Changed
- **State-of-the-Art Popup UI/UX Redesign (`Extension/popup.html`, `popup.css`, `popup.js`):**
  - Expanded popup width to a crisp **`480px`** desktop-grade layout eliminating cramping and vertical scrollbars on the default **Transfer** view.
  - Replaced loose tab buttons with an elevated **Segmented Control** featuring crisp SVG icons and `Alt+1` / `Alt+2` / `Alt+3` keyboard navigation.
  - Redesigned **Transfer** into a scannable **2+1 action grid** (**Copy** + **Cut** side by side, full-width **Paste** below), live animated status dot, inline quick tip, and direct **Open browser shortcuts** action inside Diagnostics.
  - Upgraded **Export** to a spacious 2-column Scope/Format layout with pill toggles, live line/character counter, and crisp icon action buttons; upgraded **Open URLs** with a clean top toolbar.
  - Added a persisted **Theme Toggle** (`Auto` / `Light` / `Dark`) stored in `proPrefsV1` and sleek custom scrollbars.

### Verified
- `184/184` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.0.1` release bundles rebuilt and verified (`npm run build:release`).

## [1.0.0] - 2026-12-18
### Added
- **PRO-05 Universal Release Packager (`Tools/Build-Release.py` & `Empacotar-Release.cmd`):** verifies version parity across all 6 project files and builds verified `TabCopy-PRO-1.0.0-Chromium.zip`, `TabCopy-PRO-1.0.0-Firefox.zip`, `TabCopy-PRO-1.0.0-Windows-Full.zip`, and `TabCopy-PRO-1.0.0-SHA256SUMS.txt` in `dist/`.
- **Automated Release Asset Publishing (`.github/workflows/release.yml`):** runs `npm test`, builds all universal release ZIPs + SHA-256 checksums, and attaches them automatically to GitHub Releases on `v*` tag push.
- **Release QA Suite (`Tests/release-v1.test.js`):** verifies cross-file version parity (`V1-01`), release archive & checksum generation (`V1-02`), and bilingual documentation parity (`V1-03`).

### Changed
- Finalized `README.md`, `README.pt-BR.md`, `Documentation/ROADMAP.md`, and `package.json` (`build:firefox`, `build:release`) for the universal `1.0.0` launch across Chrome, Edge, Brave, Opera, Vivaldi, Chromium, and Mozilla Firefox.

### Verified
- `184/184` automated Node tests passing with 0 failures (`npm test`).
- Full universal release bundle build verified (`python -B Tools/Build-Release.py`).

## [0.14.0] - 2026-12-18
### Added
- **TC-06 Mozilla Firefox & Gecko Cross-Browser Support:** `TabCopy.ahk` (`IsSupportedBrowserWindow`) now detects `MozillaWindowClass` for **Mozilla Firefox (`firefox.exe`)**, **LibreWolf (`librewolf.exe`)**, **Zen (`zen.exe`)**, and **Waterfox (`waterfox.exe`)**, enabling native `Ctrl+C`/`Ctrl+X`/`Ctrl+V` tab transfers between Chromium browsers and Firefox.
- **Cross-Browser Clipboard Engine (`Extension/clipboard.js`):** automatically uses `navigator.clipboard` directly with `write-verify` integrity checks when `chrome.offscreen` is absent (Firefox MV3), while preserving single-session offscreen verification on Chromium.
- **Graceful `tabGroups` Fallback (`Extension/organization.js`):** degrades cleanly without throwing when `tabGroups` is unavailable on older Firefox builds.
- **Firefox MV3 Packager (`Tools/Build-Firefox.py`):** generates a ready-to-load Firefox MV3 build in `dist/firefox/` with `browser_specific_settings.gecko`, ES-module `background.scripts`, and Firefox-clean permissions (without `offscreen`).
- Automated test suite `Tests/firefox-compat.test.js` (`TC06-01`–`TC06-05`).

### Verified
- `181/181` automated Node tests passing with 0 failures.

## [0.13.0] - 2026-12-18
### Added
- **TC-05 Universal Chromium Compatibility:** `TabCopy.ahk` (`IsSupportedBrowserWindow`) now natively detects and accelerates **Google Chrome (`chrome.exe`)**, **Microsoft Edge (`msedge.exe`)**, **Brave (`brave.exe`)**, **Opera (`opera.exe`)**, **Vivaldi (`vivaldi.exe`)**, and **Chromium (`chromium.exe`)**, enabling instant cross-browser `Ctrl+C`/`Ctrl+X`/`Ctrl+V` with full group/pinned preservation.
- **Vertical & Sidebar Tab Bar Support:** updated `IsTabStripCandidate` to cover both horizontal top tab bars and left/right vertical tab bars (Edge, Brave, Vivaldi) while still enforcing strict UIA `Tab`/`TabItem` ancestry and rejecting `Document`/`Edit`.
- Automated test suite `Tests/universal-chromium.test.js` (`TC05-01`–`TC05-04`).

### Verified
- `176/176` automated Node tests passing with 0 failures.

## [0.12.0] - 2026-12-18
### Added
- **PRO-03 Rich Export Formats:** added **HTML Links (`<a>`)**, **HTML Table**, and **BBCode** (all safely escaped against HTML/XSS and BBCode bracket injection), expanding the export engine to **11 formats**.
- **PRO-04 Safe Declarative Custom Templates:** added single-pass token template rendering supporting `{title}`, `{url}`, `{domain}`, `{index}`, `{group}`, and `{window}` with zero code execution and clickable variable chips in the popup.
- **Persisted Local Favorites (`proPrefsV1`):** automatically remembers your preferred export scope, format, dedup/sort flags, custom template, and import dedup setting in `chrome.storage.local`.
- Automated test suite `Tests/pro-templates.test.js` (`PRO-T01`–`PRO-T05`).

### Verified
- `172/172` automated Node tests passing with 0 failures.

## [0.11.0] - 2026-12-18
### Added
- **PRO-02 Batch Open URLs (`Extension/import-parser.js`):** parses plain URLs, Title + URL (1-line and 2-line), Markdown links (`- [Title](url)`), `[Group]` / `# Group` headers, and full **JSON PRO v1** roundtrip preserving tab groups, colors, collapsed state, and pinned tabs.
- **3-Tab Popup UI (`Transferir | Exportar | Abrir URLs`):** added the **Abrir URLs** tab with live validation count, Paste from Clipboard button, opt-in deduplication, line-by-line error preview, and explicit **Abrir N abas** confirmation button.
- **Strict Channel C Security:** rejects `TABCOPY::` internal packets, unsafe schemes (`javascript:`, `data:`, `chrome:`, etc.), and credential-bearing URLs (`user:pass@`); strictly additive — never closes existing tabs.
- Automated test suite `Tests/pro-import.test.js` (`PRO-I01`–`PRO-I05`).

### Verified
- `167/167` automated Node tests passing with 0 failures.

## [0.10.1] - 2026-12-18
### Added
- **Standalone Windows `.exe` pipeline:** `Compilar-TabCopy.cmd`, `Tools/Build-AhkExe.ps1`, and `Tools/Build-Icon.py` generate a multi-resolution `AutoHotkey/TabCopy.ico` (16–256 px) and compile `AutoHotkey/TabCopy.exe` + `AutoHotkey/ProofWorker.exe` so the accelerator runs with zero AutoHotkey installation required.
- **Start with Windows (default ON):** `TabCopy.exe` automatically registers a user-level Startup shortcut (`TabCopy PRO.lnk`) with a live **Iniciar com o Windows** toggle in the system tray.
- **Automated GitHub Releases:** `.github/workflows/release.yml` automatically publishes a formatted GitHub Release from this changelog whenever a `v*` tag is pushed.
- **Modern Documentation Suite:** consolidated `Documentation/` into `ARCHITECTURE.md`, `RELIABILITY.md`, `ROADMAP.md`, `TESTING.md`, and `PRO-Spec.md`, with English-default `README.md` and Portuguese (BR) `README.pt-BR.md`.

### Changed
- `ProofSupervisor.ahk` now launches `ProofWorker.exe` directly when compiled (`A_IsCompiled`), preserving full process/COM isolation without `AutoHotkey64.exe`.
- `Iniciar-TabCopy.cmd` prefers standalone `AutoHotkey/TabCopy.exe` automatically, falling back to AutoHotkey v2 when uncompiled.
- `Tests/ahk-auto.test.js` dynamically verifies version parity between `Extension/manifest.json` and `AutoHotkey/TabCopy.ahk`.
- Restored universal browser compatibility (`TC-05` Chromium family + `TC-06` Firefox) into the pre-`1.0.0` roadmap.

### Removed
- **Zero NativeHost:** removed legacy `NativeHost/` (Go source, binaries, PowerShell installer), `Instalar-Host.cmd`, `Extension/native-broker.js`, `Extension/move.js`, `Extension/local-guard.js`, and the `nativeMessaging` permission from `Extension/manifest.json` (now 6 minimal permissions).
- Removed dead legacy pending-transfer UI (`#transfer`, `#finish`, `#cancel`, `#move-outcome`) from `popup.html` and `popup.js`.
- Purged ~200+ redundant historical cycle snapshots (`Documentation/History/`, `ReferenceEvidence/`, stale logs, `00_COMECE_AQUI.md`, `AGENTS.md`, `SHA256SUMS.txt`) now superseded by Git history.

### Verified
- `162/162` automated Node tests passing with 0 failures.

## [0.10.0] - 2026-12-18
### Added
- **PRO-01 Multi-Scope Export (`Extension/export-snapshot.js`):** 5 scopes (**Selected**, **Active tab**, **Current group** with explicit `active-ungrouped` fallback, **Current window**, **All windows** excluding incognito and credential-bearing URLs).
- **PRO-01 Multi-Format Serialization (`Extension/export-formats.js`):** 7 formats (**URLs**, **Title + URL 1/2 lines**, **Titles only**, **Markdown**, **Formula-injection-safe CSV**, **JSON PRO v1** with tab groups), plus opt-in deduplication and alphabetical sorting.
- **Tabbed Popup UI:** organized **Transfer | Export** interface with live preview, **Copy**, and direct Blob **Download file** (`tabcopy-export.*`).
- Automated test suite `Tests/pro-export.test.js`.

## [0.9.10] - 2026-12-18
### Improved
- **Pre-warmed standby UIA worker** (`ProofWorker.ahk --standby` + `ProofSupervisor.ahk`): `< 1 ms` dispatch, 0% idle CPU, Windows Job Object cleanup, and automatic cold fallback.
- **Zero-wait dispatch & held-Ctrl 4-event chord:** `WaitRelease()` waits only for interfering modifiers (`Alt`/`Shift`/`Win`) and dispatches immediately even while `Ctrl` is held down.
- **Cooperative rapid paste:** `WaitClipboardFresh(previous, hwnd, 350)` waits up to 350 ms for `Ctrl+C`/`Ctrl+X` publication before `Ctrl+V`.
- **Inactive window clicks:** immediate tab-strip clicks on unfocused Chrome windows work smoothly while preserving strict foreground confirmation before dispatch.
- **Single-session `write-verify`:** unified write + readback verification in one offscreen document lifecycle.
- **Fast-click tolerance:** `SameClick` micro-movement threshold calibrated from `5 DIP` to `10 DIP`.

## [0.9.9] - 2026-12-18
### Fixed
- Guarded stale/orphaned offscreen clipboard probe timeouts against unhandled promise rejections.
- Fixed headless AutoHotkey v2 `#Warn` modal popup (`Regions := Map()`) in isolated worker and test harnesses.
- Hardened epoch checks and IPC bounds validation in `ProofWire.ahk` and `ProofSupervisor.ahk`.
