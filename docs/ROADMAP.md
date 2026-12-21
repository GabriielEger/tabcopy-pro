# Definitive Roadmap — TabCopy PRO

Canonical, dependency-ordered roadmap derived from the systemic UI/UX, accessibility, and reliability audit ([docs/audit/CHECKPOINT.md](./audit/CHECKPOINT.md)).

## Current Baseline (`v1.1.4`)

- Universal MV3 WebExtension supporting 10 browsers (Chrome, Edge, Brave, Opera, Vivaldi, Chromium, Firefox, LibreWolf, Zen, Waterfox).
- Standalone Windows Companion (`TabCopy.exe` + `ProofWorker.exe`, Windows Startup name **TabCopy PRO Companion**) with isolated UIA worker, horizontal/vertical tab-bar support, and zero `nativeMessaging`.
- 100% 10-language localization across both Extension (`160` keys × `10` locales, 0 missing) and Windows Companion.
- Cross-profile loading-tab `Ctrl+X` with mid-cut SSO/HTTP redirect resilience and `250 ms` orphan offscreen recovery.
- `203` automated tests passing on Windows and Linux (`ubuntu-latest`), automated GitHub Actions CI/Release packaging, provenance attestation, and SHA-256 verification.

## Definitive Execution Roadmap (`PKG-001` .. `PKG-006`)

| Package | Target | Status | Dependencies | Scope & Verification |
|---|---|---|---|---|
| **`PKG-001`** | `v1.2.0` | **Completed** (`d6451c7`) | None | **WCAG 2.2 AA & UI Craft Foundation**: `OKLCH` semantic tokens (`>= 4.5:1` text / `>= 3.0:1` UI borders in Light & Dark), `320px`–`480px` responsive reflow, `prefers-reduced-motion`, `tablist` arrow/Home/End + roving `tabindex`, `.chip >= 26px`, `#theme-icon` SVG sync, `.help-drawer` extracted from flex row, `role="alert"` on errors (`TST-001..003`). |
| **`PKG-002`** | `v1.2.0` | **Completed** (`d6451c7`) | `PKG-001` (preferred) | **Undo-First Recovery & Worker Hygiene**: Replace blocking `window.confirm()` with fail-safe `6s` / `Ctrl+Z` Undo-First discard (closing popup before `6s` cancels discard, preserving `INV-002`), clickable single-tab reopen in Cut Recovery, `150ms` debounced IPC on `#export-template` and `#import-input`, structured `{message, meta}` in `background.js` (`TST-004..006`). |
| **`PKG-003`** | `v1.2.1` | **Completed** (`e6a45f2`) | `PKG-001`, `PKG-002` | **Transfer & Batch Ergonomics**: On-demand `Clipboard Peek` button next to `Paste` (metadata only, zero URL exposure, zero auto-read on open), `Skip already-open tabs` toggle in `Open URLs`, quick text/domain filter in `Export`, and OS/shortcuts-aware readiness hint (`TST-007..008`). |
| **`PKG-004`** | `v1.3.0` | **Completed** (`42d4218`) | `PKG-001`, `PKG-002` | **Local Workspaces (`workspacesV1`)**: 4th segmented tab (`Alt+4`, 2×2 grid on `<= 380px`), save/restore named local tab collections preserving groups, colors, collapsed state, and pins (`30` snapshots / `4 MB` UTF-8 cap), JSON export, Undo-First delete (`TST-009`). |
| **`PKG-005`** | `v1.3.1` | **Completed** (`b6a58d8`) | `PKG-001`, `PKG-002`, `PKG-003` | **CI A11y Gates & Store Readiness**: Fail-closed `Tools/Audit-A11y.mjs` gate (`npm run audit:a11y`) wired into `.github/workflows/ci.yml` + `docs/STORE-SUBMISSIONS.md` checklist for Chrome Web Store, Microsoft Edge Add-ons, and Mozilla Add-ons (AMO) (`TST-010`). |
| **`PKG-006`** | `v1.4.0` | **Completed** (`b6a58d8`) | `PKG-003` (preferred) | **Windows Companion Ergonomics**: 100% sanitized diagnostic summary export (`Extension/diagnostic-summary.js` + Help panel button, strictly zero URLs/titles/clipboard) and optional WinGet manifest template (`Packaging/winget/GabriielEger.TabCopyPRO.yaml`) (`TST-010`). |

## Protected Invariants (`INV-001` .. `INV-006`)

- **`INV-001` — Local-First Forever**: Zero network requests, zero remote telemetry, zero `nativeMessaging`.
- **`INV-002` — Fail-Closed `Ctrl+X`**: No tab is ever closed before `cutRecoveryV1` persistence and verified clipboard write (including `pendingUrl` loading tabs across SSO redirects).
- **`INV-003` — Speed-of-Light Latency**: Single-flight lock without cosmetic delays, `WarmUia` reuse in Companion, `250 ms` orphan probe, deterministic tab order.
- **`INV-004` — Bitwarden-Safe Defaults**: Default shortcuts stay `Ctrl+Shift+K/U/X` (never colliding with `L/Y/N`).
- **`INV-005` — Universal Parity**: 10 browsers (6 Chromium + 4 Gecko) and 10 languages with English fallback.
- **`INV-006` — AHK v2 & Git Integrity**: `ClearIntent(*)` / `#HotIf IntentActive()` preserved; `TabCopy.ahk` in LF; `CompanionI18n.ahk` in UTF-8 BOM + LF with no space before `;`; published `v*` tags are immutable.

## Audit & Specification Artifacts

- [docs/audit/01-AUDIT-FOUNDATION.md](./audit/01-AUDIT-FOUNDATION.md) — Scope, tasks (`TSK-001..007`), inventories (`SFC-`, `CMP-`, `SCN-`), 7 A11y probes, Gate `G0`.
- [docs/audit/02-DIAGNOSIS-AND-CONCEPT.md](./audit/02-DIAGNOSIS-AND-CONCEPT.md) — Empirical evidence (`EVD-001..010`), defects (`FND-001..010`), opportunities (`OPP-001..006`), decisions (`DEC-001..003`), Gates `G1–G2`.
- [docs/audit/03-SPEC-ROADMAP-AND-GATES.md](./audit/03-SPEC-ROADMAP-AND-GATES.md) — Executable specs, `OKLCH` token diff, state machines, `PKG-001..006`, `TST-001..010`, adversarial review (`OBJ-001..005`), Gates `G3–G4`.
- [docs/audit/PROTOTYPE.html](./audit/PROTOTYPE.html) — Interactive Before/After (`v1.1.4` vs `v1.2+`), Light/Dark, `320px`/`480px` micro-prototype.
