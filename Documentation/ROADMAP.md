# Roadmap History — TabCopy PRO

All planned milestones through **`1.0.0` Universal Release** and **`1.1.4` Global i18n & Cross-Profile Resilience** are complete and verified.

> **Forward Roadmap (Single Source of Truth):** See [`docs/ROADMAP.md`](../docs/ROADMAP.md) (`PKG-001` .. `PKG-006`, `v1.2.0` -> `v1.4.0`) and the full systemic audit in [`docs/audit/CHECKPOINT.md`](../docs/audit/CHECKPOINT.md).

| Version | Milestone | Scope | Status |
|---|---|---|---|
| `0.9.9` | Runtime Reliability Audit | Fixed 5 runtime edge cases + headless AHK `#Warn` fix | **Completed** |
| `0.9.10` | **Fast-Flow Runtime** | Pre-warmed standby UIA worker, `0 ms` held-Ctrl dispatch, `350 ms` cooperative paste wait, inactive window clicks, single-session `write-verify` | **Completed** |
| `0.10.0` | **PRO-01 + Download** | Multi-scope export (5 scopes) × 7 formats (URLs, Text, Markdown, formula-safe CSV, JSON PRO v1) + Blob file download | **Completed** |
| `0.10.1` | **Architecture Modernization** | Removed legacy `NativeHost`, `nativeMessaging`, `move.js`, and historical bloat; added standalone `.exe` compilation with `TabCopy.ico` and Start with Windows (default ON) | **Completed** |
| `0.11.0` | **PRO-02 — Batch Open URLs** | 3rd popup tab **Open URLs**: plain URLs, Title+URL, Markdown links, `[Group]`/`# Group` blocks, JSON PRO v1 roundtrip (groups, colors, pinned), line-by-line validation preview, opt-in dedup, explicit confirmation, strictly additive | **Completed** |
| `0.12.0` | **PRO-03/04 — Rich Formats & Templates** | HTML links, HTML table, BBCode (11 total formats), safe declarative custom templates (`{title}`, `{url}`, `{domain}`, `{index}`, `{group}`, `{window}`), and persisted local favorites (`proPrefsV1`) | **Completed** |
| `0.13.0` | **TC-05 — Universal Chromium Compatibility** | Full support for **Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi, and Chromium** (horizontal + vertical/sidebar tab strips and cross-browser copy/cut/paste) | **Completed** |
| `0.14.0` | **TC-06 — Mozilla Firefox & Cross-Browser Engine** | Full **Mozilla Firefox** & Gecko support (`MozillaWindowClass` in AHK, direct `navigator.clipboard` fallback with `write-verify`, graceful `tabGroups` fallback, `Tools/Build-Firefox.py` MV3 packager) | **Completed** |
| `1.0.0` | **PRO-05 — Universal Release 1.0** | Universal release packager (`Tools/Build-Release.py` + `Empacotar-Release.cmd`), GitHub Actions release asset publishing, full English + pt-BR docs, and automated QA suite | **Completed** |
| `1.0.1` | **State-of-the-Art Popup UX** | 480px desktop-grade popup redesign, segmented nav (`Alt+1/2/3`), 2+1 action grid, persisted `Auto/Light/Dark` theme toggle, and EN + PT-BR showcase banners | **Completed** |
| `1.1.0` | **Bulletproof Reliability & 10-Language i18n** | Full vertical/sidebar tab & maximized blank-bar hardening, `260 ms` cross-window activation retries, shortcut normalization, friendly popup cleanup, and 10-language i18n with English fallback | **Completed** |
| `1.1.1` | **Linux CI Hardening & TabCopy PRO Companion** | Case-sensitive Git index fix, cross-platform `python3` tests, tested `Extract-Release-Notes.py`, `ci.yml` workflow, clean **`TabCopy PRO Companion`** Windows Startup identity, and full repo parity | **Completed** |
| `1.1.2` | **Speed-of-Light Latency & Stress Engine** | Zero-allocation `WarmUia` reuse, standby survival on rapid multi-clicks + sleep/resume self-healing, `10 ms` cross-window activation + `PendingShortcutContext` fix, `5 ms`/`700 ms` idle-MV3 clipboard wait, parallelized multi-tab/multi-group extension hot path, and `193/193` stress suite | **Completed** |
| `1.1.3` | **Instant Cut on Loading Tabs & Release Sync** | Instant `Ctrl+X` on `pendingUrl` loading tabs (`Extension/instant-cut.js`), automated GitHub Releases changelog sync workflow | **Completed** |
| `1.1.4` | **100% 10-Language Extension + Companion & SSO Redirect Resilience** | Full 10-language Companion (`CompanionI18n.ahk`), mid-cut SSO/HTTP redirect resilience, `250 ms` orphan offscreen recovery, `203/203` Windows + Linux CI suite, and PROMPT-BASE v3.1 governance | **Completed** |
| `1.2.0` | **Gold-Standard UX, WCAG 2.2 AA, Local Workspaces & CI A11y Gate** | `PKG-001`..`PKG-006`: WCAG 2.2 AA Light/Dark tokens, `320px` reflow, Undo-First recovery, Clipboard Peek, Export filter, Skip-open URLs, 4th `Workspaces` tab (`Alt+4`), `Audit-A11y.mjs` CI gate, sanitized diagnostic summary, WinGet template, `201` keys ? 10 locales, `217/217` tests | **Completed** |
