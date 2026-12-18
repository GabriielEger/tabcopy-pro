# Reliability & Safety Guarantees — TabCopy PRO

## Core Runtime Contracts

1. **Zero Interference Outside the Tab Strip**
   - `Ctrl+C`, `Ctrl+X`, and `Ctrl+V` remain 100% native in web pages, text inputs, editors, DevTools, and the address bar.
   - Contextual interception arms **only** after a completed stationary left-click (`<= 10 DIP`) on a verified tab-strip or empty tab-bar region.
   - The intent window is strictly **3,000 ms monotonic** from mouse-button release, single-use (1 operation per click), and immediately invalidated on scroll, typing, focus loss, or another click.

2. **Process & COM/UIA Isolation**
   - No `IUIAutomation2` or COM calls ever run on the main AHK hook thread.
   - All UIA recognition executes in an isolated `ProofWorker.exe` child process supervised by `ProofSupervisor.ahk` with a Windows Job Object (`KILL_ON_JOB_CLOSE`) and a hard deadline anchored to the original click release.

3. **Fast-Flow Latency Budget**
   - Pre-warmed standby worker keeps UIA recognition under `< 1 ms` dispatch overhead (0% idle CPU, zero polling).
   - `SendChord` dispatches immediately even while `Ctrl` is physically held down (4-event chord).
   - `WaitClipboardFresh` waits cooperatively up to `350 ms` on rapid `Ctrl+V` after `Ctrl+C`/`Ctrl+X` to avoid stale-clipboard races without blind retries.
   - Single-session `write-verify` in `offscreen.js` verifies clipboard writes in one offscreen document lifecycle.

4. **Instant-Cut Safety Net (FIFO Recovery)**
   - Before `Ctrl+X` writes to the clipboard or closes any tab, the full tab list and group metadata are persisted to `chrome.storage.local` (`cutRecoveryV1`).
   - Keeps a rotating FIFO queue of the **5 most recent cuts** per profile (8 MB UTF-8 cap).
   - If clipboard write or tab closure fails or is uncertain, no silent retry occurs and the recovery entry remains inspectable and restorable from the popup.

5. **Security & Privacy**
   - 100% local execution — no remote servers, no analytics, no `<all_urls>` host permissions, no Native Messaging host.
   - Bitwarden-safe internal bridge defaults (`Ctrl+Shift+K/U/X`, never `L/Y/N`).
   - CSV export neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, tab, CR).
   - Multi-window export automatically excludes incognito windows and credential-bearing URLs.
