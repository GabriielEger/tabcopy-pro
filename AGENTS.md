# AGENTS.md — TabCopy PRO Operational Guide

## 1. Architecture Map

- **`Extension/`**: Universal MV3 WebExtension (Chromium + Firefox source).
  - `background.js`: Service worker, command routing, single-flight execution, live language sync, localized badge feedback.
  - `instant-cut.js`, `organization.js`, `tabs.js`, `protocol.js`: Fail-closed copy/cut/paste engine, tab groups, pinned tabs, loading-tab `pendingUrl` & mid-cut redirect resilience, `TABCOPY::` packet codec.
  - `clipboard.js`, `offscreen.html`, `offscreen.js`: Chromium Offscreen API + Firefox `navigator.clipboard` fallback, 250 ms orphan probe recovery.
  - `pro-export.js`, `pro-import.js`, `i18n.js`, `popup.html`, `popup.js`, `popup.css`: 3-tab PRO popup, 11 export formats, multi-format importer, 10-language i18n engine (EN default fallback).
- **`AutoHotkey/`**: Windows Companion (AutoHotkey v2 -> standalone `TabCopy.exe` + `ProofWorker.exe`).
  - `TabCopy.ahk`: Tray app, click-intent engine, cross-browser tab-strip routing (10 Chromium/Gecko browsers), live Language submenu.
  - `CompanionI18n.ahk`: 10-language companion dictionary (UTF-8 with BOM, LF, single-line assignments, never use space before `;` inside strings).
  - `TabStrip.ahk`, `ProofSupervisor.ahk`, `ProofWorker.ahk`, `ProofWire.ahk`: Isolated UIA worker & horizontal/vertical tab-bar geometry proof.
- **`Tests/`**: Automated Node.js test suite (`node --test Tests/*.test.js`, 203+ tests including cross-profile and 50k-tick state-machine stress tests).
- **`Tools/`**: Release packager (`Build-Release.py`), Firefox MV3 builder (`Build-Firefox.py`), release notes extractor (`Extract-Release-Notes.py`), repo hygiene auditor (`Audit-Repo.py`), AHK compiler (`Build-AhkExe.ps1`), icon/asset generators, and `Publicar-GitHub.cmd`.
- **`docs/` & `Documentation/`**: Canonical governance (`docs/INDEX.md`, `docs/ROADMAP.md`, `docs/STATE.json`) and deep technical specs (`Documentation/`).

## 2. Non-Negotiable Invariants & Guardrails

- **Local-first & zero NativeHost**: Never introduce telemetry, remote calls, or `nativeMessaging`.
- **Fail-closed safety**: Never close tabs on cut before clipboard write + verification + recovery persistence succeed. Never skip or silence failing tests.
- **Bitwarden-safe shortcuts**: Default extension commands stay `Ctrl+Shift+K/U/X` (never collide with `L/Y/N`).
- **AHK v2 invariants**:
  - Preserve `ClearIntent(*)` and `#HotIf IntentActive()` contract and LF (`\n`) line endings in `AutoHotkey/TabCopy.ahk`.
  - Keep `AutoHotkey/CompanionI18n.ahk` encoded as UTF-8 with BOM + LF, using single-line assignments (avoid AHK v2 16 KB expression limit) and **never** placing whitespace before `;` inside string literals.
- **Cross-platform CI**: All tests in `Tests/*.test.js` must pass on both Windows and Linux (`ubuntu-latest`, `LANG=en_US.UTF-8`). Never rely on OS default locale in tests; pin `proPrefsV1.lang` explicitly when asserting localized strings.
- **Privacy & secrets**: Never commit user-specific absolute paths, tokens, keys, `.env` files, or local `.ini`/`.exe` runtime artifacts. Use generic fixtures (e.g., `C:\Workspace\Demo\...`).
- **Git immutability**: Never rewrite published history (`rebase`/`reset --hard`/`push --force`) or move/delete published `v*` tags. Bump to `vX.Y.(Z+1)` for follow-up fixes.

## 3. Exact Commands

```bash
# Run full test suite (Windows & Linux)
npm test

# Run repository hygiene, privacy, version-sync & EOL audit
python3 -B Tools/Audit-Repo.py

# Build release ZIPs (Chromium, Firefox, Windows-Full) + SHA256SUMS.txt
python3 -B Tools/Build-Release.py

# Verify checksums on Linux / Git Bash
(cd dist && sha256sum -c TabCopy-PRO-*-SHA256SUMS.txt)
```

Windows standalone `.exe` compilation (requires AutoHotkey v2 + Ahk2Exe):
```cmd
Compilar-TabCopy.cmd
```

## 4. Session Continuity Protocol

1. Read `docs/STATE.json`, `docs/ROADMAP.md`, and `CHANGELOG.md` before starting changes.
2. Keep version parity across `Extension/manifest.json`, `package.json`, `Extension/popup.html`, `AutoHotkey/TabCopy.ahk`, `AutoHotkey/ProofWorker.ahk`, `Iniciar-TabCopy.cmd`, `README.md`, `README.pt-BR.md`, `CHANGELOG.md`, and `docs/STATE.json`.
3. Run `npm test` and `python3 -B Tools/Audit-Repo.py` before every commit.
4. Keep commits atomic (Conventional Commits) and leave `git status --short` clean before publishing.
