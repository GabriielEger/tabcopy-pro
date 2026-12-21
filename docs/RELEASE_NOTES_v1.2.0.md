# TabCopy PRO v1.2.0

A landmark polish and capability release completing the full v5.0 GOLD systemic UI/UX, accessibility, and reliability roadmap — keeping TabCopy PRO 100% local-first with zero network requests and zero telemetry.

### Added
- **Local Workspaces (`Alt+4`)**: Save, restore, and export named local tab collections preserving groups, colors, collapsed state, and pinned tabs (up to 30 snapshots / 4 MB local limit, JSON PRO v1 export, Undo-First deletion).
- **On-Demand Clipboard Peek**: Optional check bar under Paste reporting only aggregated tab/group counts on click — zero automatic clipboard reads on popup open and zero URL/title exposure.
- **Quick Export Filter & Skip Already-Open URLs**: Live text/domain/group filter in Export and a persisted toggle in Open URLs to skip URLs already open in the current window.
- **Single-Tab Reopen & Undo-First Recovery**: Click any URL inside Cut Recovery to reopen it individually; replaced blocking confirmation dialogs with a fail-safe 6 s / `Ctrl+Z` Undo toast.
- **Sanitized Diagnostic Summary & WinGet Template**: Copy a privacy-safe diagnostic JSON summary from the Help panel (zero URLs, titles, or clipboard data), plus an optional WinGet manifest template and store submission checklist.
- **Automated CI Accessibility Gate**: Zero-dependency WCAG 2.2 AA contrast, 320 px reflow, ARIA wiring, and 10-language parity check on every push and PR.

### Improved
- **WCAG 2.2 AA & 320 px Reflow**: Upgraded Light/Dark semantic tokens, reduced-motion support, keyboard arrow navigation across all 4 tabs, Escape-to-close Help panel, and synced theme icon.
- **10-Language Parity**: Expanded extension localization to 201 keys across all 10 languages with OS-aware readiness hints for macOS/Linux.

### Quick Install
- **Chromium (`Chrome`, `Edge`, `Brave`, `Opera`, `Vivaldi`, `Chromium`)**: Extract `TabCopy-PRO-1.2.0-Chromium.zip` and load unpacked in `chrome://extensions`.
- **Firefox / Gecko (`Firefox`, `LibreWolf`, `Zen`, `Waterfox`)**: Install or load `TabCopy-PRO-1.2.0-Firefox.zip`.
- **Windows Full (Extension + Companion `.exe`)**: Extract `TabCopy-PRO-1.2.0-Windows-Full.zip` and launch `Iniciar-TabCopy.cmd`.

Verified with 217/217 automated tests, WCAG 2.2 AA + 10-language gate, and privacy/hygiene audit (0 hits).
