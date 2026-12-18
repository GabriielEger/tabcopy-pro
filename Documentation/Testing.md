# Testing & Verification — TabCopy PRO

## 1. Automated Test Suite (Node.js 22+)

```powershell
npm test
```

Covers protocol encoding/decoding, tab group & pinned organization, instant-cut FIFO recovery, single-session clipboard `write-verify`, multi-scope export (PRO-01), popup UI flow, keyboard bridge safety, and static/contract invariants for AutoHotkey v2.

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

Generates `AutoHotkey/TabCopy.ico` (7 sizes: 16–256 px) and compiles standalone `AutoHotkey/TabCopy.exe` and `AutoHotkey/ProofWorker.exe` using `Ahk2Exe.exe`.

## 4. Quick Manual QA Checklist

1. Load `Extension/` in `chrome://extensions` (Developer mode) and run `AutoHotkey/TabCopy.exe`.
2. Confirm the TabCopy PRO tray icon appears and **Iniciar com o Windows** is checked by default.
3. Click a tab (or multi-select with `Ctrl+Click` / `Shift+Click`) → press `Ctrl+C` or `Ctrl+X` within 3 s → click the tab strip in another window/profile → press `Ctrl+V`. Verify order, pinned tabs, and tab groups.
4. Confirm normal `Ctrl+C`/`Ctrl+X`/`Ctrl+V` inside web page text inputs and the address bar works natively.
5. Open the popup → **Exportar** tab → verify live preview, **Copiar**, and **Baixar arquivo** across scopes and formats.
