# Reliability & Safety Guarantees — TabCopy PRO

## Core Runtime Contracts

1. **Zero Interference Outside the Tab Strip**
   - `Ctrl+C`, `Ctrl+X`, and `Ctrl+V` remain 100% native in web pages, text inputs, editors, DevTools, and the address bar.
   - Contextual interception arms **only** after a completed stationary left-click (`<= 10 DIP`) on a verified horizontal tab strip, vertical/sidebar tab strip (`TabRectValid()`), or empty tab-bar caption region (`CaptionCandidate()` verified via `WM_NCHITTEST == HTCAPTION`).
   - Once armed by a valid click, the cursor can move anywhere on screen — `TabIntent()` checks window identity, geometry, and the **3,000 ms monotonic** timer from mouse-button release without requiring the mouse to stay on the tab bar.
   - The intent window is single-use (1 operation per click) and immediately invalidated on scroll, typing, focus loss, or another click.

2. **Cross-Browser & Cross-Window Activation Resilience**
   - Supports **Chrome, Edge, Brave, Opera, Vivaldi, Chromium** (`Chrome_WidgetWin_1`) and **Mozilla Firefox, LibreWolf, Zen, Waterfox** (`MozillaWindowClass`).
   - `CompleteClickProof()` uses crisp `10 ms` activation retries (up to `260 ms` total from click release), and `PendingShortcutContext()` honors the same `260 ms` activation window so rapid shortcuts immediately after clicking an inactive browser window queue cleanly and never drop.
   - `Extension/keyboard-bridge.js` normalizes browser-specific shortcut formatting (`normalizeShortcut()`) while strictly rejecting Bitwarden's `Ctrl+Shift+L`, `Ctrl+Shift+Y`, and `Ctrl+Shift+N`.

3. **Process & COM/UIA Isolation**
   - No `IUIAutomation2` or COM calls ever run on the main AHK hook thread.
   - All UIA recognition executes in an isolated `ProofWorker.exe` (**TabCopy PRO Companion Worker**) child process supervised by `ProofSupervisor.ahk` with a Windows Job Object (`KILL_ON_JOB_CLOSE`), `WM_POWERBROADCAST` sleep/resume self-healing, and zero-allocation `WarmUia` reuse across clicks.

4. **Speed-of-Light Latency Budget**
   - Pre-warmed standby worker keeps UIA recognition under `< 1 ms` dispatch overhead (0% idle CPU, zero polling) and survives rapid multi-select clicks (`< 250 ms`) without cold respawns.
   - `SendChord` dispatches in `0 ms` even while `Ctrl` is physically held down (4-event chord).
   - `WaitClipboardFresh` polls every `5 ms` (up to `700 ms` cooperative ceiling) so warm pastes fire in `0–5 ms` while idle MV3 service-worker wake-ups never fail.
   - Parallelized `captureOrganization()`, `organizationMatches()`, and multi-group reconstruction keep 50-tab transfers fast; single-session `write-verify` verifies clipboard writes in one offscreen lifecycle (or direct `navigator.clipboard` read-back on Firefox).

5. **Instant-Cut Safety Net (FIFO Recovery)**
   - Before `Ctrl+X` writes to the clipboard or closes any tab, the full tab list and group metadata are persisted to `chrome.storage.local` (`cutRecoveryV1`).
   - Keeps a rotating FIFO queue of the **5 most recent cuts** per profile (8 MB UTF-8 cap).
   - If clipboard write or tab closure fails or is uncertain, no silent retry occurs and the recovery entry remains inspectable and restorable from the popup.

6. **Security & Privacy**
   - 100% local execution — no remote servers, no analytics, no `<all_urls>` host permissions, no Native Messaging host.
   - CSV export neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, tab, CR); HTML and BBCode exports escape unsafe markup.
   - Multi-window export automatically excludes incognito windows and credential-bearing URLs.
