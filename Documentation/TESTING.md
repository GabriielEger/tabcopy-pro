# Testing & Verification — TabCopy PRO

## 1. Automated Test Suite (Node.js 22+ & Python 3, Windows + Linux CI)

```powershell
npm test
```

Runs **193 automated tests** covering protocol encoding/decoding, tab group & pinned organization, instant-cut FIFO recovery, single-session clipboard `write-verify` (Chromium + Firefox fallback), multi-scope export (11 formats + templates), batch URL import, 10-language i18n & English fallback, popup UI flow, keyboard bridge normalization, release packaging + changelog extraction, mass cross-profile stress & latency benchmarks (`Tests/speed-and-stress.test.js`), and static/contract invariants for AutoHotkey v2.

Every push to `main` and every `v*` release tag is also verified on **`ubuntu-latest`** via `.github/workflows/ci.yml` and `.github/workflows/release.yml`.

## 2. Native Windows AutoHotkey v2 Verification

Run directly in Windows (outside sandboxed shells):

```powershell
AutoHotkey64.exe AutoHotkey\TabCopy.ahk --self-test
AutoHotkey64.exe Tests\ProofSupervisorIntegration.ahk
```

## 3. Standalone Executable Compilation

```powershell
.\Compilar-TabCopy.cmd
```

Generates `AutoHotkey/TabCopy.ico` (7 sizes: 16–256 px) and compiles standalone `AutoHotkey/TabCopy.exe` (**TabCopy PRO Companion**) and `AutoHotkey/ProofWorker.exe` (**TabCopy PRO Companion Worker**) using `Ahk2Exe.exe`.

## 4. Quick Manual QA Checklist

1. Load `Extension/` in `chrome://extensions` (Developer mode) or `dist/firefox/` in Firefox, and run `AutoHotkey/TabCopy.exe`.
2. Confirm the TabCopy PRO tray icon appears, **Iniciar com o Windows** is checked by default, and Task Manager → Startup Apps lists **`TabCopy PRO Companion`**.
3. Click a tab (horizontal or vertical/sidebar) or blank tab-bar space, move the mouse anywhere, and press `Ctrl+C` / `Ctrl+X` within 3 s → click the tab strip in another window, profile, or browser → press `Ctrl+V`. Verify order, pinned tabs, and tab groups.
4. Confirm normal `Ctrl+C`/`Ctrl+X`/`Ctrl+V` inside web page text inputs and the address bar works natively.
5. Open the popup → switch languages in the header selector (including `Auto (System)`) → test **Transfer**, **Export** (live preview, Copy, Download file), and **Open URLs**.
