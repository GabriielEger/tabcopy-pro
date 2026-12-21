# Changelog

> **TabCopy PRO** — Universal local-first browser tab transfer, export, and batch-open suite.  
> Follows **Semantic Versioning (SemVer 2.0.0)** and **Keep a Changelog** conventions.

### Release History at a Glance

| Version | Date | Release Theme | Key Highlights |
| :--- | :---: | :--- | :--- |
| **[1.2.0](#120---2026-12-21)** | 2026-12-21 | ✨ WCAG 2.2 AA, Workspaces & 0 ms Tab-Band | Local Workspaces (`Alt+4`), Undo-First recovery, on-demand Clipboard Peek (in Help), Export filter, Skip-open URLs, 0 ms horizontal tab-band cache + rapid consecutive shortcuts, CI A11y + anti-mojibake gate & 204 keys × 10 locales |
| **[1.1.4](#114---2026-12-18)** | 2026-12-18 | 🌍 100% 10-Language Extension + Companion & Hardcore Stress | Full 10-language Windows Companion tray/dialog i18n, localized Extension operations/errors, loading-tab SSO redirect resilience, 250 ms offscreen recovery & 203-test hardcore stress suite |
| **[1.1.3](#113---2026-12-18)** | 2026-12-18 | ⚡ Instant Cut on Loading Tabs & Release Sync | Zero-wait `Ctrl+X` on loading tabs (`pendingUrl`), redesigned Changelog & automated GitHub Release sync |
| **[1.1.2](#112---2026-12-18)** | 2026-12-18 | ⚡ Speed-of-Light Engine | Warm UIA reuse, rapid multi-click worker survival, 5 ms clipboard poll, 10×–20× parallel IPC |
| **[1.1.1](#111---2026-12-18)** | 2026-12-18 | 🛠️ Clean Identity & Linux CI | `TabCopy PRO Companion` Startup identity, fixed GitHub Actions CI/Release, version parity |
| **[1.1.0](#110---2026-12-18)** | 2026-12-18 | 🌍 10-Language i18n & Bulletproof UX | Auto OS language (English default) + 10 languages, vertical/tall tab-strip hardening |
| **[1.0.1](#101---2026-12-18)** | 2026-12-18 | 🎨 State-of-the-Art Popup UI | Spacious `480px` desktop layout, segmented nav, 2+1 action grid, Auto/Light/Dark theme |
| **[1.0.0](#100---2026-12-18)** | 2026-12-18 | 🚀 Universal 1.0 Launch | Automated Chromium, Firefox & Windows-Full ZIP bundles + SHA-256 checksums |
| **[0.14.0](#0140---2026-12-18)** | 2026-12-18 | 🦊 Mozilla Firefox & Gecko | Native Firefox/LibreWolf/Zen/Waterfox support + Firefox MV3 packager |
| **[0.13.0](#0130---2026-12-18)** | 2026-12-18 | 🌐 Universal Chromium & Vertical Tabs | Chrome, Edge, Brave, Opera, Vivaldi & Chromium + horizontal/vertical tab bars |
| **[0.12.0](#0120---2026-12-18)** | 2026-12-18 | 🧩 11 Export Formats & Templates | HTML Links/Table, BBCode, safe custom templates (`{title}`, `{url}`, `{group}`), saved prefs |
| **[0.11.0](#0110---2026-12-18)** | 2026-12-18 | 📥 Batch Open URLs | 3-tab popup, smart multi-format URL/Markdown/JSON PRO importer, Channel C security |
| **[0.10.1](#0101---2026-12-18)** | 2026-12-18 | 📦 Standalone `.exe` & Zero NativeHost | Zero-dependency compiled `TabCopy.exe`, Start with Windows, removed legacy Go NativeHost |
| **[0.10.0](#0100---2026-12-18)** | 2026-12-18 | 📤 Multi-Scope PRO Export | 5 export scopes, 7 formats (Markdown, safe CSV, JSON PRO v1), live preview & file download |
| **[0.9.10](#0910---2026-12-18)** | 2026-12-18 | ⚡ Standby UIA Worker | Pre-warmed `< 1 ms` worker, 0% idle CPU, zero-wait chord dispatch, rapid paste sync |
| **[0.9.9](#099---2026-12-18)** | 2026-12-18 | 🔒 Stability Hardening | Offscreen timeout guards, headless AHK v2 `#Warn` fix, IPC epoch validation |

## [Unreleased]

## [1.2.0] - 2026-12-21
> **Gold-Standard UX, WCAG 2.2 AA, Local Workspaces & 0 ms Horizontal Tab-Band Engine** — Completes the full v5.0 GOLD systemic audit roadmap (`PKG-001`..`PKG-006`) plus hardcore companion & i18n hardening with zero network requests and zero telemetry.

### Added
- **CI A11y/i18n + Anti-Mojibake Gate & Store Checklist (`PKG-005`)**: Added zero-dependency `Tools/Audit-A11y.mjs` (`npm run audit:a11y`) wired into both `.github/workflows/ci.yml` and `.github/workflows/release.yml`, enforcing WCAG 2.2 AA contrast, `480px`/`320px` layout & reflow, ARIA wiring, 10-language parity, placeholder parity, and UTF-8 anti-mojibake checks, plus `docs/STORE-SUBMISSIONS.md`.
- **Sanitized Diagnostic Export & WinGet Template (`PKG-006`)**: Added `Extension/diagnostic-summary.js` and a **Copy diagnostic summary** button inside the Help panel (strictly zero URLs, titles, or clipboard content), plus optional `Packaging/winget/GabriielEger.TabCopyPRO.yaml` manifest template.
- **Local Workspaces (`workspacesV1` — `PKG-004`)**: New 4th segmented tab (`Alt+4`, 2×2 grid on `<= 380px`) to save, restore, and export named local tab collections (preserving groups, colors, collapsed state, and pinned tabs) with fail-closed `30` snapshots / `4 MB` UTF-8 limits, JSON PRO v1 export, and `6s` / `Ctrl+Z` Undo-First deletion.
- **On-Demand Clipboard Peek (`PKG-003`)**: Optional check bar inside the **Help** panel (keeping `Transfer` uncluttered) that reports only aggregated tab/group counts on click (0 automatic clipboard reads on popup open, zero URL/title exposure).
- **Quick Export Filter & Skip Already-Open URLs (`PKG-003`)**: Live text/domain/group filter in `Export` (`150 ms` debounce) and persisted `Skip already open` toggle in `Open URLs`.
- **Single-Tab Reopen & Undo-First Cut Recovery (`PKG-002`)**: Click any URL inside a Cut Recovery entry to reopen it individually; replaced blocking `window.confirm()` with a fail-safe `6s` / `Ctrl+Z` Undo-First toast (`pagehide`/`beforeunload` cancels deletion).
- **Systemic Audit & Definitive Roadmap**: Added complete v5.0 GOLD audit artifacts in `docs/audit/` (`README.md`, `CHECKPOINT.md`, `01..03`, `PROTOTYPE.html`) and canonical `docs/ROADMAP.md` (`PKG-001`..`PKG-006`).

### Improved
- **0 ms Horizontal Tab-Band Cache & Rapid Consecutive Shortcuts (`AutoHotkey/TabCopy.ahk`)**: Added per-window `ProvenTabBands` caching (strictly bounded to horizontal top tab strips so vertical/sidebar tabs never false-positive on page content), atomic 6-event hardware scan-code `Ctrl+Shift` chord dispatch, and 3-second monotonic re-arming for rapid consecutive `Ctrl+C`/`Ctrl+X`/`Ctrl+V` presses.
- **WCAG 2.2 AA Accessibility & Crisp Desktop Layout (`PKG-001`)**: Preserved the spacious `480px` desktop 2+1 Transfer layout, upgraded Light & Dark semantic tokens (`>= 4.5:1` text, `>= 3.4:1` control borders), `<= 380px` reflow, `prefers-reduced-motion`, roving `tabindex` + `ArrowLeft/Right/Home/End` tablist navigation, `Escape` help drawer close, `#theme-icon` SVG sync, and `role="alert"` on urgent errors.
- **100% 10-Language Error & UI Parity (`PKG-002`–`PKG-006`)**: Replaced brittle PT-BR regex parsing with structured `{message, meta}` responses, migrated all Workspace/Export/Import/Clipboard errors to localized `OperationError` codes, added OS-aware readiness hints on non-Windows platforms, and expanded `Extension/i18n.js` to **204 keys × 10 locales** (100% UTF-8 verified).

### Verified
- **217/217** automated tests passing (`Tests/*.test.js`), **65,510-iteration** hardcore stress audit PASSED, `npm run audit:a11y` PASSED (0 mojibake), and `Tools/Audit-Repo.py` PASSED (0 privacy/secret hits).

## [1.1.4] - 2026-12-18
> **100% 10-Language Extension + Companion Localization, Cross-Profile Loading Redirect Resilience & Hardcore Stress Suite** — Every tray menu, dialog, status message, badge tooltip, and error across both the Extension and Windows Companion now speaks all 10 languages seamlessly, while cross-profile `Ctrl+X` cuts stay instant even during mid-load SSO/HTTP redirects.

### 🌍 100% Complete Localization (Extension + Windows Companion)
- **Windows Companion 10-Language Engine (`AutoHotkey/CompanionI18n.ahk`, `AutoHotkey/TabCopy.ahk`):** Added a complete 10-language engine (`en`, `pt-BR`, `es`, `fr`, `de`, `it`, `ja`, `zh-CN`, `ko`, `ru`) with automatic Windows UI language detection (`GetUserDefaultUILanguage`), **English (`en`)** default fallback, a live **Language** submenu in the system tray (instant menu/tooltip rebuild with zero restart), and persistence in `Keyboard.ini`.
- **Full Extension Operation, Badge & Error Localization (`Extension/i18n.js`, `background.js`, `popup.js`):** Localized all 7 operation result messages, service-worker badge tooltips (live-synced with `proPrefsV1.lang`), and all 22 diagnostic error codes from `operation-status.js` across all 10 languages.

### ⚡ Cross-Profile Speed-of-Light Reliability
- **Mid-Cut Loading-Tab Redirect Resilience (`Extension/instant-cut.js`, `Extension/organization.js`):** Added `loadingIds` tracking so in-flight HTTP/SSO/cookie redirects during page load in another profile never abort `Ctrl+X` with `source_changed`, while preserving strict URL immutability on already-loaded tabs.
- **3× Faster Orphan Offscreen Recovery (`Extension/clipboard.js`):** Tightened the orphan offscreen renderer probe budget from `700 ms` to **`250 ms`** for faster recovery in heavy multi-extension profiles.

### ✅ Verified
- Added hardcore stress & localization parity suite `Tests/hardcore-stress.test.js` (`HC-01`–`HC-06`: 100% 10-language Extension + Companion parity, cross-profile loading-tab SSO redirect cut resilience, `250 ms` offscreen recovery, 500-cycle cross-profile storm across all 10 browsers, and 50,000-tick randomized Companion state-machine stress).
- `203/203` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.1.4` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.1.3] - 2026-12-18
> **Instant Cut on Loading Tabs & Automated GitHub Release Sync** — `Ctrl+X`, `Ctrl+C`, and `Ctrl+V` now work at full speed even while tabs are still loading, paired with visually redesigned Changelogs and automated backfill across all GitHub Releases.

### ⚡ Performance & Reliability
- **Zero-Wait `Ctrl+X` on Loading Tabs (`Extension/instant-cut.js`, `Extension/organization.js`):** Removed the legacy `source_pending` block so cutting tabs that are still loading (`tab.pendingUrl`) executes immediately using `tab.pendingUrl || tab.url` — matching `Ctrl+C` and Export behavior while still rejecting unsafe schemes (`javascript:`, `data:`, etc.) and incognito tabs.
- **Seamless Loading-to-Committed & Initializing-Tab Verification (`Extension/organization.js`):** `organizationMatches()` no longer aborts when `tab.pendingUrl` is present on source tabs or when freshly pasted destination tabs are still initializing (`url === '' && pendingUrl === ''`).
- **Universal Browser New-Tab & Internal Loading Pages (`Extension/protocol.js`):** Extended safe internal page allowlist to `edge://`, `brave://`, `opera://`, `vivaldi://`, and `about:newtab` / `about:home` (in addition to `chrome://` and `about:blank`) so selecting a newly opened or loading browser page never blocks `Ctrl+C` or `Ctrl+X`.
- **Same-Profile Rapid Shortcut Handoff (`Extension/background.js`):** When a different shortcut (e.g., `Ctrl+V` right after `Ctrl+C` or `Ctrl+X`) arrives during the final milliseconds of offscreen/storage cleanup in the same profile, the worker performs a bounded micro-handoff (`<= 160 ms`) instead of dropping it with `busy`, while duplicate same-command spam stays blocked.
- **Parallel Popup Startup & Firefox Parity (`Extension/popup.js`, `clipboard.js`, `instant-cut.js`):** Hydrates preferences and active window metadata concurrently so popup controls unlock immediately; routes Firefox's **Browser shortcuts** button to `browser.commands.openShortcutSettings()` / `about:addons` and maps `navigator.clipboard` `stage: 'verify'` mismatches to `clipboard_changed`.

### ✨ Added
- **Redesigned Changelog & Rich GitHub Release Notes (`CHANGELOG.md`, `Tools/Extract-Release-Notes.py`):** Added a Release History at a Glance overview table, release themes, structured icon sections, release-spec headers, package tables for `v1.0.0+`, and automatic GitHub compare links (`--title` + formatted Markdown output).
- **Automated All-Releases Sync Workflow (`.github/workflows/sync-releases.yml`):** Automatically creates and updates GitHub Releases for every `v*` tag (`v0.10.0` through latest) whenever `CHANGELOG.md` or `Tools/Extract-Release-Notes.py` changes, keeping titles, formatted changelogs, `--latest` marker, and release ZIP assets permanently in sync.

### ✅ Verified
- Added loading-tab cut tests in `Tests/instant-cut.test.js` and `Tests/operation-reliability.test.js`, `SPEED-05` in `Tests/speed-and-stress.test.js`, `TC06-06` in `Tests/firefox-compat.test.js`, and all-tag release-note & workflow verification (`V1-04`, `V1-05`) in `Tests/release-v1.test.js`.
- `197/197` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.1.3` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.1.2] - 2026-12-18
> **Speed-of-Light Engine** — Sub-millisecond UIA reuse, resilient sleep/resume & idle MV3 wake-ups, and 10×–20× faster parallel multi-tab & multi-group transfers.

### ⚡ Performance & Latency
- **Zero-Allocation Warm UIA Reuse (`AutoHotkey/TabStrip.ahk`, `ProofWorker.ahk`):** `DetectTabStrip()` and `DetectNativeTabFromRoot()` now reuse the pre-warmed `WarmUia` COM instance initialized at standby startup instead of re-instantiating `ComObject` and timeouts on every click.
- **Parallelized Multi-Tab & Multi-Group Extension Hot Path (`Extension/organization.js`, `tabs.js`, `instant-cut.js`):** Parallelized `captureOrganization()`, `organizationMatches()` (concurrent `tabs.get` + `tabGroups.get` + member queries), `tabs.js` multi-group reconstruction, and `instant-cut.js` pre-flight `checkNavigationAccess` + recovery reads — delivering up to **10×–20× faster** multi-tab & multi-group transfers.
- **2.5× Faster Cross-Window Activation Polling (`AutoHotkey/TabCopy.ahk`):** Tightened `CompleteClickProof()` activation polling from `25 ms` to **`10 ms`** (up to `26` retries = `260 ms`) for snappier window-to-window switching.

### 🛡️ Reliability & Fixed
- **Standby Worker Survival on Rapid Multi-Clicks (`AutoHotkey/ProofSupervisor.ahk`):** Rapid multi-clicks (such as `Ctrl+Click` multi-selecting tabs) no longer kill `ProofWorker.exe` mid-flight when a proof is `< 250 ms` old — preserving `< 1 ms` warm dispatch instead of falling back to a cold process spawn.
- **Windows Sleep / Hibernation Self-Healing (`AutoHotkey/ProofSupervisor.ahk`):** Added a `WM_POWERBROADCAST` (`0x0218`) handler to automatically verify and re-warm the standby worker after Windows sleep/resume with 0% idle CPU, and tightened respawn delay from `200–400 ms` to **`50 ms`**.
- **Cross-Window / Entering-Browser Shortcut Guard (`AutoHotkey/TabCopy.ahk`):** `PendingShortcutContext()` now honors the `260 ms` OS foreground activation grace window (matching `ProofStillCurrent` and `CompleteClickProof`), preventing fast `Ctrl+C` / `Ctrl+X` / `Ctrl+V` presses right after clicking an inactive browser window from dropping.
- **Idle MV3 Service-Worker Wake-Up Resilience (`AutoHotkey/TabCopy.ahk`):** `WaitClipboardFresh()` now polls every **`5 ms`** (reacting in 0–5 ms when warm) with a **`700 ms`** cooperative budget so rapid `Ctrl+C` → `Ctrl+V` after long inactivity smoothly absorbs MV3 service-worker cold starts.

### ✅ Verified
- Added mass stress & latency suite `Tests/speed-and-stress.test.js` (`SPEED-01`–`SPEED-04`: 50-tab × 5-group parallel IPC benchmark, 120 rapid cross-profile Copy/Cut/Paste cycles with idle cold wakes & orphan renderers, and 10,000 randomized cross-window/multi-click state-machine simulations).
- `193/193` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.1.2` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.1.1] - 2026-12-18
> **Clean Windows Identity & Automated Linux CI** — Polished `TabCopy PRO Companion` startup branding, rock-solid GitHub Actions CI/Release pipelines, and strict cross-file version parity.

### 🛡️ Reliability & Fixed
- **GitHub Actions Linux CI & Release Pipeline (`.github/workflows/release.yml`, `ci.yml`, `Tests/`):**
  - Fixed case-sensitive Git index paths for `Documentation/ARCHITECTURE.md`, `Documentation/RELIABILITY.md`, and `Documentation/TESTING.md` that previously caused `V1-03` to fail on `ubuntu-latest`.
  - Fixed cross-platform Python invocation (`python3` on Linux/macOS, `python` on Windows) in `Tests/firefox-compat.test.js` and `Tests/release-v1.test.js`, and added `actions/setup-python@v5` to the release workflow.
  - Replaced inline workflow shell parsing with a unit-tested `Tools/Extract-Release-Notes.py` extractor and added `.github/workflows/ci.yml` running `npm test` + `Build-Release.py` on every push to `main` and pull request.
- **Stale Launcher Version & Manifest Localization (`Iniciar-TabCopy.cmd`, `Extension/manifest.json`, `Extension/popup.js`):**
  - Fixed stale `1.0.1` version strings in `Iniciar-TabCopy.cmd` and hardened `Tools/Build-Release.py` + `Tests/release-v1.test.js` to reject any mismatched version numbers across all files.
  - Standardized `Extension/manifest.json` command descriptions to English (`Copy selected tabs`, `Paste tabs`, `Cut and close selected tabs`) to match the extension's English default.
  - Removed the remaining hardcoded Portuguese `copyOutcomes` map in `Extension/popup.js` in favor of unified diagnostic messages.

### 🔄 Changed
- **Clean Windows Startup App Identity (`TabCopy PRO Companion`):**
  - Renamed the compiled executable description from `"TabCopy PRO Contextual Tab-Strip Accelerator"` to **`TabCopy PRO Companion`** (`TabCopy.exe`) and **`TabCopy PRO Companion Worker`** (`ProofWorker.exe`), with company metadata set to `TabCopy PRO`.
  - Updated the Windows Startup shortcut to `TabCopy PRO Companion.lnk` with automatic cleanup of the legacy `TabCopy PRO.lnk` shortcut to prevent duplicate entries in Task Manager Startup Apps.
- **Repository & Documentation Modernization:**
  - Added `AutoHotkey/*.exe` to `.gitignore` and automatic cleanup of stale `dist/TabCopy-PRO-*` bundles in `Tools/Build-Release.py`.
  - Synchronized `Documentation/ARCHITECTURE.md`, `RELIABILITY.md`, `ROADMAP.md`, `TESTING.md`, `README.md`, and `README.pt-BR.md` with `v1.1.1`.

### ✅ Verified
- `189/189` automated Node tests passing with 0 failures (`npm test`), including `V1-04` (`Tools/Extract-Release-Notes.py`) and `TabCopy PRO Companion` metadata checks.
- Universal `1.1.1` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.1.0] - 2026-12-18
> **10-Language i18n & Bulletproof Cross-Browser Reliability** — Automatic OS language detection with English default, 10 world languages, and hardened tab-strip recognition across vertical, sidebar, and maximized windows.

### ✨ Added
- **Multi-Language i18n Engine (`Extension/i18n.js`) — 10 World Languages:**
  - Automatically follows the OS/browser system language by default (`Auto`), falling back cleanly to **English** whenever the system locale is not in the supported list.
  - Built-in compact **Language Selector** in the popup header with **English** and **Português (Brasil)** highlighted at the top, plus **Español, Français, Deutsch, Italiano, 日本語, 简体中文, 한국어, and Русский** — instant live UI translation persisted in `proPrefsV1.lang`.
- **Reliability & i18n QA Suite (`Tests/reliability-v11.test.js`):** Verifies vertical/sidebar tab rectangle bounds (`V11-01`), cross-window activation retry bounds & `[hidden]` CSS guard (`V11-02`), cross-browser shortcut format normalization (`V11-03`), and full 10-language key parity + English default fallback (`V11-04`).

### 🛡️ Reliability & Fixed
- **Vertical / Sidebar Tab Recognition (`AutoHotkey/TabStrip.ahk`):** Introduced `TabRectValid()` for both point-hit and root-fallback proofs so vertical/sidebar tabs below `y = 75 DIP` in Edge, Brave, Vivaldi, Opera, and Firefox/Zen are reliably recognized while strictly rejecting document/web areas.
- **Maximized & Tall Blank Tab-Strip Detection (`AutoHotkey/TabStrip.ahk`):** `CaptionCandidate()` now adapts top margin by window state (`mode = 1 ? 1 : 6`) and supports modern tab bars up to `56 DIP` tall without matching resize edges or window controls.
- **Cross-Window & Cross-Browser Activation Race (`AutoHotkey/TabCopy.ahk`):** `CompleteClickProof()` upgraded to bounded `25 ms` activation polls (up to `260 ms` total) instead of a single `25 ms` retry, preventing dropped clicks when switching between Chrome, Edge, Brave, Opera, Vivaldi, and Firefox.
- **Shortcut Normalization (`Extension/keyboard-bridge.js`):** Normalizes modifier ordering and casing (`Shift+Ctrl+k`, `Control+Shift+U`) while keeping Bitwarden's `Ctrl+Shift+L/Y/N` strictly blocked.
- **Popup Hidden Warning Leak & UX Cleanup (`Extension/popup.css`, `popup.html`, `popup.js`):** Added global `[hidden] { display: none !important; }`, fixed false-positive red warning on custom shortcuts, and replaced heavy technical diagnostics with a clean 1-line utility footer (`Browser shortcuts` + collapsible `Help`).

### ✅ Verified
- `188/188` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.1.0` release bundles and localized EN + PT-BR showcase banners rebuilt and verified.

## [1.0.1] - 2026-12-18
> **State-of-the-Art Popup UI/UX Redesign** — Spacious `480px` desktop-grade layout, elevated segmented navigation, 2+1 action grid, and persisted Auto / Light / Dark themes.

### 🎨 UI & UX
- **Spacious `480px` Desktop Layout (`Extension/popup.html`, `popup.css`, `popup.js`):** Expanded popup width to a crisp **`480px`** layout eliminating cramping and vertical scrollbars on the default **Transfer** view.
- **Segmented Navigation & Keyboard Shortcuts:** Replaced loose tab buttons with an elevated **Segmented Control** featuring crisp SVG icons and `Alt+1` / `Alt+2` / `Alt+3` keyboard navigation.
- **Scannable 2+1 Transfer Action Grid:** Redesigned **Transfer** with **Copy** + **Cut** side by side and full-width **Paste** below, paired with a live animated status dot, inline quick tip, and direct **Open browser shortcuts** link.
- **Upgraded Export & Open URLs Views:** Rebuilt **Export** into a spacious 2-column Scope/Format layout with pill toggles, live line/character counter, and icon action buttons; upgraded **Open URLs** with a clean top toolbar.
- **Persisted Theme Toggle:** Added an **Auto / Light / Dark** theme switcher stored in `proPrefsV1` along with sleek custom scrollbars.

### ✅ Verified
- `184/184` automated Node tests passing with 0 failures (`npm test`).
- Universal `1.0.1` release bundles rebuilt and verified (`npm run build:release`).

## [1.0.0] - 2026-12-18
> **Universal 1.0 Launch** — Official release supporting Chrome, Edge, Brave, Opera, Vivaldi, Chromium, and Mozilla Firefox with automated multi-browser ZIP packaging and SHA-256 verification.

### ✨ Added
- **PRO-05 Universal Release Packager (`Tools/Build-Release.py`, `Empacotar-Release.cmd`):** Verifies version parity across all 6 project files and generates `TabCopy-PRO-1.0.0-Chromium.zip`, `TabCopy-PRO-1.0.0-Firefox.zip`, `TabCopy-PRO-1.0.0-Windows-Full.zip`, and `TabCopy-PRO-1.0.0-SHA256SUMS.txt` in `dist/`.
- **Automated Release Asset Publishing (`.github/workflows/release.yml`):** Runs `npm test`, builds all universal release ZIPs + SHA-256 checksums, and attaches them automatically to GitHub Releases on `v*` tag pushes.
- **Release QA Suite (`Tests/release-v1.test.js`):** Verifies cross-file version parity (`V1-01`), release archive & checksum generation (`V1-02`), and bilingual documentation parity (`V1-03`).

### 🔄 Changed
- Finalized `README.md`, `README.pt-BR.md`, `Documentation/ROADMAP.md`, and `package.json` (`build:firefox`, `build:release`) for the universal `1.0.0` launch across Chrome, Edge, Brave, Opera, Vivaldi, Chromium, and Mozilla Firefox.

### ✅ Verified
- `184/184` automated Node tests passing with 0 failures (`npm test`).
- Full universal release bundle build verified (`python -B Tools/Build-Release.py`).

## [0.14.0] - 2026-12-18
> **Mozilla Firefox & Gecko Support** — Seamless native tab transfers between Chromium browsers and Firefox, LibreWolf, Zen, and Waterfox.

### ✨ Added
- **TC-06 Mozilla Firefox & Gecko Cross-Browser Support:** `TabCopy.ahk` (`IsSupportedBrowserWindow`) now detects `MozillaWindowClass` for **Mozilla Firefox (`firefox.exe`)**, **LibreWolf (`librewolf.exe`)**, **Zen (`zen.exe`)**, and **Waterfox (`waterfox.exe`)**, enabling native `Ctrl+C` / `Ctrl+X` / `Ctrl+V` tab transfers between Chromium browsers and Firefox.
- **Cross-Browser Clipboard Engine (`Extension/clipboard.js`):** Automatically uses `navigator.clipboard` directly with `write-verify` integrity checks when `chrome.offscreen` is absent (Firefox MV3), while preserving single-session offscreen verification on Chromium.
- **Graceful `tabGroups` Fallback (`Extension/organization.js`):** Degrades cleanly without throwing when `tabGroups` is unavailable on older Firefox builds.
- **Firefox MV3 Packager (`Tools/Build-Firefox.py`):** Generates a ready-to-load Firefox MV3 build in `dist/firefox/` with `browser_specific_settings.gecko`, ES-module `background.scripts`, and Firefox-clean permissions (without `offscreen`).
- Automated test suite `Tests/firefox-compat.test.js` (`TC06-01`–`TC06-05`).

### ✅ Verified
- `181/181` automated Node tests passing with 0 failures.

## [0.13.0] - 2026-12-18
> **Universal Chromium & Vertical Tab Bars** — Native support for Edge, Brave, Opera, Vivaldi, and Chromium alongside left/right vertical tab bars.

### ✨ Added
- **TC-05 Universal Chromium Compatibility:** `TabCopy.ahk` (`IsSupportedBrowserWindow`) now natively detects and accelerates **Google Chrome (`chrome.exe`)**, **Microsoft Edge (`msedge.exe`)**, **Brave (`brave.exe`)**, **Opera (`opera.exe`)**, **Vivaldi (`vivaldi.exe`)**, and **Chromium (`chromium.exe`)**, enabling instant cross-browser `Ctrl+C` / `Ctrl+X` / `Ctrl+V` with full group and pinned-tab preservation.
- **Vertical & Sidebar Tab Bar Support:** Updated `IsTabStripCandidate` to cover both horizontal top tab bars and left/right vertical tab bars (Edge, Brave, Vivaldi) while still enforcing strict UIA `Tab` / `TabItem` ancestry and rejecting `Document` / `Edit`.
- Automated test suite `Tests/universal-chromium.test.js` (`TC05-01`–`TC05-04`).

### ✅ Verified
- `176/176` automated Node tests passing with 0 failures.

## [0.12.0] - 2026-12-18
> **11 Export Formats, Custom Templates & Saved Favorites** — Expanded export engine with HTML/BBCode, safe declarative token templates, and persisted user preferences.

### ✨ Added
- **PRO-03 Rich Export Formats:** Added **HTML Links (`<a>`)**, **HTML Table**, and **BBCode** (all safely escaped against HTML/XSS and BBCode bracket injection), expanding the export engine to **11 formats**.
- **PRO-04 Safe Declarative Custom Templates:** Added single-pass token template rendering supporting `{title}`, `{url}`, `{domain}`, `{index}`, `{group}`, and `{window}` with zero code execution and clickable variable chips in the popup.
- **Persisted Local Favorites (`proPrefsV1`):** Automatically remembers your preferred export scope, format, dedup/sort flags, custom template, and import dedup setting in `chrome.storage.local`.
- Automated test suite `Tests/pro-templates.test.js` (`PRO-T01`–`PRO-T05`).

### ✅ Verified
- `172/172` automated Node tests passing with 0 failures.

## [0.11.0] - 2026-12-18
> **Batch Open URLs & 3-Tab Popup** — Smart multi-format importer with live validation, Markdown/JSON PRO group restoration, and strict Channel C security.

### ✨ Added
- **PRO-02 Batch Open URLs (`Extension/import-parser.js`):** Parses plain URLs, Title + URL (1-line and 2-line), Markdown links (`- [Title](url)`), `[Group]` / `# Group` headers, and full **JSON PRO v1** roundtrip preserving tab groups, colors, collapsed state, and pinned tabs.
- **3-Tab Popup UI (`Transfer | Export | Open URLs`):** Added the **Open URLs** tab with live validation count, Paste from Clipboard button, opt-in deduplication, line-by-line error preview, and explicit **Open N tabs** confirmation button.
- **Strict Channel C Security:** Rejects `TABCOPY::` internal packets, unsafe schemes (`javascript:`, `data:`, `chrome:`, etc.), and credential-bearing URLs (`user:pass@`); strictly additive — never closes existing tabs.
- Automated test suite `Tests/pro-import.test.js` (`PRO-I01`–`PRO-I05`).

### ✅ Verified
- `167/167` automated Node tests passing with 0 failures.

## [0.10.1] - 2026-12-18
> **Standalone Windows `.exe` & Zero NativeHost** — Self-contained compiled executables with Start-with-Windows tray toggle and complete removal of legacy Go NativeHost bloat.

### ✨ Added
- **Standalone Windows `.exe` Pipeline:** `Compilar-TabCopy.cmd`, `Tools/Build-AhkExe.ps1`, and `Tools/Build-Icon.py` generate a multi-resolution `AutoHotkey/TabCopy.ico` (16–256 px) and compile `AutoHotkey/TabCopy.exe` + `AutoHotkey/ProofWorker.exe` so the companion runs with zero AutoHotkey installation required.
- **Start with Windows (Default ON):** `TabCopy.exe` automatically registers a user-level Startup shortcut with a live **Start with Windows** toggle in the system tray.
- **Automated GitHub Releases:** `.github/workflows/release.yml` automatically publishes formatted GitHub Releases from this changelog whenever a `v*` tag is pushed.
- **Modern Documentation Suite:** Consolidated `Documentation/` into `ARCHITECTURE.md`, `RELIABILITY.md`, `ROADMAP.md`, `TESTING.md`, and `PRO-Spec.md`, with English-default `README.md` and Portuguese (BR) `README.pt-BR.md`.

### 🔄 Changed
- `ProofSupervisor.ahk` now launches `ProofWorker.exe` directly when compiled (`A_IsCompiled`), preserving full process/COM isolation without `AutoHotkey64.exe`.
- `Iniciar-TabCopy.cmd` prefers standalone `AutoHotkey/TabCopy.exe` automatically, falling back to AutoHotkey v2 when uncompiled.
- `Tests/ahk-auto.test.js` dynamically verifies version parity between `Extension/manifest.json` and `AutoHotkey/TabCopy.ahk`.
- Restored universal browser compatibility (`TC-05` Chromium family + `TC-06` Firefox) into the pre-`1.0.0` roadmap.

### 🧹 Removed
- **Zero NativeHost:** Removed legacy `NativeHost/` (Go source, binaries, PowerShell installer), `Instalar-Host.cmd`, `Extension/native-broker.js`, `Extension/move.js`, `Extension/local-guard.js`, and the `nativeMessaging` permission from `Extension/manifest.json` (now 6 minimal permissions).
- Removed dead legacy pending-transfer UI (`#transfer`, `#finish`, `#cancel`, `#move-outcome`) from `popup.html` and `popup.js`.
- Purged 200+ redundant historical cycle snapshots (`Documentation/History/`, `ReferenceEvidence/`, stale logs, `00_COMECE_AQUI.md`, `AGENTS.md`, `SHA256SUMS.txt`) now superseded by Git history.

### ✅ Verified
- `162/162` automated Node tests passing with 0 failures.

## [0.10.0] - 2026-12-18
> **PRO-01 Multi-Scope & Multi-Format Export** — Export tabs from 5 scopes into 7 clean formats with live preview, deduplication, sorting, and one-click file download.

### ✨ Added
- **PRO-01 Multi-Scope Export (`Extension/export-snapshot.js`):** 5 scopes (**Selected**, **Active tab**, **Current group** with explicit `active-ungrouped` fallback, **Current window**, **All windows** excluding incognito and credential-bearing URLs).
- **PRO-01 Multi-Format Serialization (`Extension/export-formats.js`):** 7 formats (**URLs**, **Title + URL 1/2 lines**, **Titles only**, **Markdown**, **Formula-injection-safe CSV**, **JSON PRO v1** with tab groups), plus opt-in deduplication and alphabetical sorting.
- **Tabbed Popup UI:** Organized **Transfer | Export** interface with live preview, **Copy**, and direct Blob **Download file** (`tabcopy-export.*`).
- Automated test suite `Tests/pro-export.test.js`.

## [0.9.10] - 2026-12-18
> **Standby UIA Worker & Zero-Wait Dispatch** — Pre-warmed `< 1 ms` UIA worker with 0% idle CPU, held-Ctrl chord dispatch, and cooperative rapid paste.

### ⚡ Performance & Latency
- **Pre-Warmed Standby UIA Worker (`ProofWorker.ahk --standby`, `ProofSupervisor.ahk`):** `< 1 ms` dispatch, 0% idle CPU, Windows Job Object cleanup, and automatic cold fallback.
- **Zero-Wait Dispatch & Held-Ctrl 4-Event Chord:** `WaitRelease()` waits only for interfering modifiers (`Alt`/`Shift`/`Win`) and dispatches immediately even while `Ctrl` is held down.
- **Cooperative Rapid Paste:** `WaitClipboardFresh(previous, hwnd, 350)` waits up to 350 ms for `Ctrl+C` / `Ctrl+X` publication before `Ctrl+V`.

### 🛡️ Reliability & Fixed
- **Inactive Window Clicks:** Immediate tab-strip clicks on unfocused Chrome windows work smoothly while preserving strict foreground confirmation before dispatch.
- **Single-Session `write-verify`:** Unified write + readback verification in one offscreen document lifecycle.
- **Fast-Click Tolerance:** `SameClick` micro-movement threshold calibrated from `5 DIP` to `10 DIP`.

## [0.9.9] - 2026-12-18
> **Core Stability Hardening** — Guarded offscreen timeouts, headless AHK v2 `#Warn` fixes, and strict IPC epoch bounds validation.

### 🛡️ Reliability & Fixed
- Guarded stale/orphaned offscreen clipboard probe timeouts against unhandled promise rejections.
- Fixed headless AutoHotkey v2 `#Warn` modal popup (`Regions := Map()`) in isolated worker and test harnesses.
- Hardened epoch checks and IPC bounds validation in `ProofWire.ahk` and `ProofSupervisor.ahk`.

[Unreleased]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.1.4...v1.2.0
[1.1.4]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/GabriielEger/tabcopy-pro/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v0.14.0...v1.0.0
[0.14.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/GabriielEger/tabcopy-pro/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/GabriielEger/tabcopy-pro/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/GabriielEger/tabcopy-pro/releases/tag/v0.10.0
