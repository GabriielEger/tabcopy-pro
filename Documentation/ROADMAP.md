# Roadmap to `1.0.0` — TabCopy PRO

Clean SemVer roadmap from the current `0.10.1` architecture through full **universal browser compatibility** and the `1.0.0` release.

| Version | Milestone | Scope | Status |
|---|---|---|---|
| `0.9.9` | Runtime Reliability Audit | Fixed 5 runtime edge cases + headless AHK `#Warn` fix | Completed |
| `0.9.10` | **Fast-Flow Runtime** | Pre-warmed standby UIA worker, `0 ms` held-Ctrl dispatch, `350 ms` cooperative paste wait, inactive window clicks, single-session `write-verify` | Completed |
| `0.10.0` | **PRO-01 + Download** | Multi-scope export (5 scopes) × 7 formats (URLs, Text, Markdown, formula-safe CSV, JSON PRO v1) + Blob file download | Completed |
| `0.10.1` | **Architecture Modernization** | Removed legacy `NativeHost`, `nativeMessaging`, `move.js`, and historical bloat; added standalone `.exe` compilation with `TabCopy.ico` and Start with Windows (default ON) | **Current** |
| `0.11.0` | **PRO-02 — Batch Open URLs** | 3rd popup tab **Open URLs**: plain URLs, Title+URL, Markdown links, `[Group]`/`# Group` blocks, JSON PRO v1 roundtrip (groups, colors, pinned), line-by-line validation preview, opt-in dedup, explicit confirmation, never closes existing tabs | **Next** |
| `0.12.0` | **PRO-03/04 — Rich Formats & Templates** | Rich HTML link (`text/html` + `text/plain`), HTML table, BBCode, safe declarative custom templates (`{title}`, `{url}`, `{domain}`, `{index}`, `{group}`, `{window}`), and persisted local defaults/favorites | Planned |
| `0.13.0` | **TC-05 — Universal Chromium Compatibility** | 100% functional support for **Microsoft Edge, Brave, Opera, and Vivaldi** (multi-browser AHK/UIA tab-strip detection including vertical/sidebar tabs, Chromium API/group parity, and seamless cross-browser copy/cut/paste) | Planned |
| `0.14.0` | **TC-06 — Mozilla Firefox & Cross-Browser Engine** | Full **Mozilla Firefox** support (`manifest.firefox.json` / WebExtensions compatibility layer for clipboard, background scripts, tab groups, and AHK Firefox UIA tab-strip detection + Chromium ↔ Firefox transfer) | Planned |
| `1.0.0` | **PRO-05 — Universal Release 1.0** | End-to-end QA matrix across Chrome, Edge, Brave, Opera, Vivaldi, and Firefox, verified release bundles (Chromium + Firefox + standalone Windows `.exe`), and v1.0 launch | Planned |

## Post-1.0 Candidates
- `PRO-S01`: Local saved session manager (named snapshots & restore).
- Optional right-click context menu actions (opt-in only, to avoid unnecessary manifest permissions).
