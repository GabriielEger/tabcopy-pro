# TabCopy PRO v1.2.0

A landmark polish and capability release completing the full v5.0 GOLD systemic UI/UX, accessibility, and reliability roadmap — keeping TabCopy PRO 100% local-first with zero network requests and zero telemetry.

### Added
- **Local Workspaces (`Alt+4`)**: Save, restore, and export named local tab collections preserving groups, colors, collapsed state, and pinned tabs (up to 30 snapshots / 4 MB local limit, JSON PRO v1 export, Undo-First deletion).
- **On-Demand Clipboard Peek**: Optional check bar inside the **Help** panel (keeping `Transfer` crisp and uncluttered) reporting only aggregated tab/group counts on click — zero automatic clipboard reads on popup open and zero URL/title exposure.
- **Quick Export Filter & Skip Already-Open URLs**: Live text/domain/group filter in Export and a persisted toggle in Open URLs to skip URLs already open in the current window.
- **Single-Tab Reopen & Undo-First Recovery**: Click any URL inside Cut Recovery to reopen it individually; replaced blocking confirmation dialogs with a fail-safe 6 s / `Ctrl+Z` Undo toast.
- **Sanitized Diagnostic Summary & WinGet Template**: Copy a privacy-safe diagnostic JSON summary from the Help panel (zero URLs, titles, or clipboard data), plus an optional WinGet manifest template and store submission checklist.
- **Automated CI Accessibility & Anti-Mojibake Gate**: Zero-dependency WCAG 2.2 AA contrast, reflow, ARIA wiring, 10-language parity, and UTF-8 anti-mojibake check on every push, PR, and release.

### Improved
- **0 ms Horizontal Tab-Band Cache & Consecutive Shortcuts (Windows Companion)**: Per-window horizontal tab-strip band caching (strictly guarded against vertical/sidebar false positives), atomic 6-event hardware scan-code `Ctrl+Shift` chord dispatch, and 3-second re-arming for rapid consecutive `Ctrl+C` / `Ctrl+X` / `Ctrl+V` presses.
- **WCAG 2.2 AA & Crisp `480px` Layout**: Upgraded Light/Dark semantic tokens, reduced-motion support, keyboard arrow navigation across all 4 tabs, Escape-to-close Help panel, and synced theme icon.
- **100% 10-Language Parity**: Expanded extension localization to 204 keys across all 10 languages with fully localized Workspace/Export/Import/Clipboard errors and OS-aware readiness hints for macOS/Linux.

### Quick Install
- **Chromium (`Chrome`, `Edge`, `Brave`, `Opera`, `Vivaldi`, `Chromium`)**: Extract `TabCopy-PRO-1.2.0-Chromium.zip` and load unpacked in `chrome://extensions`.
- **Firefox / Gecko (`Firefox`, `LibreWolf`, `Zen`, `Waterfox`)**: Install or load `TabCopy-PRO-1.2.0-Firefox.zip`.
- **Windows Full (Extension + Companion `.exe`)**: Extract `TabCopy-PRO-1.2.0-Windows-Full.zip` and launch `Iniciar-TabCopy.cmd`.

Verified with 217/217 automated tests, 65,510-iteration hardcore stress audit, WCAG 2.2 AA + 10-language anti-mojibake gate, and privacy/hygiene audit (0 hits).
