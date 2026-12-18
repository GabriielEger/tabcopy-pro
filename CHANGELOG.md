# Changelog

All notable changes to **TabCopy PRO** are documented in this file.
Versioning follows **Semantic Versioning (SemVer)** on the road to `1.0.0`.

## [0.10.1] — Architecture Modernization & Legacy Purge
### Removed
- **Zero NativeHost:** removed legacy `NativeHost/` (Go source, binaries, PowerShell installer), `Instalar-Host.cmd`, `Extension/native-broker.js`, `Extension/move.js`, `Extension/local-guard.js`, and the `nativeMessaging` permission from `manifest.json`.
- Removed dead legacy pending-transfer UI (`#transfer`, `#finish`, `#cancel`, `#move-outcome`) from `popup.html` and `popup.js`.
- Purged ~200+ redundant historical cycle snapshots (`Documentation/History/`, `ReferenceEvidence/`, stale logs, `00_COMECE_AQUI.md`, `AGENTS.md`, `SHA256SUMS.txt`) now superseded by Git history.

### Added
- **Standalone Windows `.exe` compilation** (`Compilar-TabCopy.cmd` / `Tools/Build-AhkExe.ps1` / `Tools/Build-Icon.py`) generating `AutoHotkey/TabCopy.exe` and `AutoHotkey/ProofWorker.exe` with the official multi-resolution `AutoHotkey/TabCopy.ico` icon — runs completely independently of AutoHotkey.
- **Start with Windows (default ON):** `TabCopy.exe` creates/maintains a user-level Startup shortcut (`TabCopy PRO.lnk`) with a tray menu toggle (**Iniciar com o Windows**).
- Consolidated modern documentation in `Documentation/`: `ARCHITECTURE.md`, `RELIABILITY.md`, `ROADMAP.md`, `TESTING.md`, and `PRO-Spec.md`.
- Restored universal browser compatibility (`TC-05` Edge/Brave/Opera/Vivaldi + `TC-06` Firefox) into the pre-`1.0.0` roadmap.

### Verified
- `162/162` automated Node tests passing with zero failures.

---

## [0.10.0] — PRO-01: Multi-Scope Export & Direct File Download
### Added
- Pure capture module `Extension/export-snapshot.js` supporting 5 scopes: **Selected**, **Active tab**, **Current group** (with explicit `active-ungrouped` fallback), **Current window**, and **All windows** (excluding incognito and credential-bearing URLs).
- Pure formatting module `Extension/export-formats.js` supporting 7 formats: **URLs**, **Title + URL (1 line)**, **Title + URL (2 lines)**, **Titles only**, **Markdown**, **Formula-injection-safe CSV**, and **JSON PRO v1** (with tab group metadata), plus opt-in deduplication and alphabetical sorting.
- Reorganized popup UI with **Transfer | Export** tabs, live preview, **Copy**, and **Download file** via Blob (`tabcopy-export.*`).
- Automated test suite `Tests/pro-export.test.js`.

---

## [0.9.10] — Fast-Flow Runtime
### Improved
- **Pre-warmed standby UIA worker** (`ProofWorker.ahk --standby` + `ProofSupervisor.ahk`): `< 1 ms` dispatch, 0% idle CPU, automatic cleanup via Windows Job Object, and cold fallback.
- **Zero-wait dispatch & held-Ctrl 4-event chord:** `WaitRelease()` waits only for interfering modifiers (`Alt`/`Shift`/`Win`) and dispatches immediately even while `Ctrl` is held down.
- **Cooperative rapid paste:** `WaitClipboardFresh(previous, hwnd, 350)` waits up to 350 ms for `Ctrl+C`/`Ctrl+X` to finish publishing before `Ctrl+V`.
- **Inactive Chrome window clicks:** immediate tab-strip clicks on unfocused Chrome windows work smoothly while preserving strict foreground confirmation before dispatch.
- **Single-session `write-verify`:** unified write + readback verification in one offscreen document lifecycle.
- **Fast-click tolerance:** `SameClick` micro-movement threshold calibrated from `5 DIP` to `10 DIP`.

---

## [0.9.9] — Runtime Reliability Audit
### Fixed
- Guarded stale/orphaned offscreen clipboard probe timeouts against unhandled promise rejections.
- Fixed headless AutoHotkey v2 `#Warn` modal popup (`Regions := Map()`) in isolated worker and test harnesses.
- Hardened epoch checks and IPC bounds validation in `ProofWire.ahk` and `ProofSupervisor.ahk`.
