# Changelog — TabCopy PRO

All notable changes to this project are documented in this file following a lean semantic versioning track toward `1.0.0`.

## [0.10.0] — PRO-01: Multi-Scope & Multi-Format Export + File Download
### Added
- **`Extension/export-snapshot.js`**: isolated tab capture across 5 scopes (`selected`, `active`, `group`, `window`, `all`), preserving visual order, distinguishing homonym tab groups by exact `groupId`, explicit `active-ungrouped` fallback, and excluding incognito windows and credential-bearing URLs.
- **`Extension/export-formats.js`**: 7 export formats — URLs, Title + URL (1 and 2 lines), Titles only, Markdown (escaping brackets and parentheses), formula-injection-safe CSV (`=`, `+`, `-`, `@`, `\t`, `\r`), and JSON PRO v1 (`schema: "tabcopy-export"`), plus opt-in exact-URL deduplication and title sorting.
- **Export Tab in Popup (`popup.html`, `popup.css`, `popup.js`)**: **Transfer | Export** tab navigation keeping Transfer as default, live tab/group/window counts, faithful preview, **Copy** button, and **Download file** via Blob (no extra permissions).
- **`Tests/pro-export.test.js`**: automated test coverage for `PRO-E01`–`PRO-E04`, `PRO-E07`, and `PRO-X01` (212/212 Node tests passing).

## [0.9.10] — Fast-Flow Runtime
### Improved
- **Pre-warmed UIA Worker (`--standby`)**: `ProofWorker.ahk` keeps `IUIAutomation2` loaded in an isolated child process (0% idle CPU, zero polling, Windows Job Object cleanup), cutting per-click latency from `150–500+ ms` to `< 1 ms`.
- **Zero-Wait Dispatch (`0 ms`)**: `WaitRelease()` only waits for interfering modifiers (`Alt`/`Shift`/`Win`); `SendChord()` emits a compact 4-event chord when `Ctrl` is already physically held.
- **Cooperative `Ctrl+V` Freshness Wait**: `WaitClipboardFresh()` waits up to 350 ms in 15 ms steps (immediately cancellable on window switch) before aborting a rapid paste.
- **Inactive Chrome Window Clicks**: `MouseUp()` uses `Context(true)` with a single 25 ms OS activation grace window in `CompleteClickProof()`, while preserving strict foreground focus gating.
- **Single-Session `write-verify`**: `offscreen.js`, `clipboard.js`, and `instant-cut.js` write and verify the clipboard inside one offscreen session on `Ctrl+X`.
- **Fast-Click Micro-Move Tolerance**: `SameClick()` calibrated from `5 DIP` to `10 DIP` in `TabStrip.ahk`.

## [0.9.9] — Deep Runtime Reliability Audit
### Fixed
- Moved `CreateProcessW(..., CREATE_SUSPENDED)` outside `Critical("On")` in `ProofSupervisor.ahk`.
- Disarmed `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` in `ProofCancel(false)` on normal completion.
- Separated `proof-context-lost` from real timeouts/failures in diagnostic counters.
- Clamped `elapsedMs`/`firstMs` in `ProofWireEncode` against 32-bit `A_TickCount` wrap.
- Attached `.catch()` handlers to losing `Promise.race` promises in `clipboard.js` and `native-broker.js`.
- Initialized `Regions := Map()` in headless AHK v2 scripts to prevent `#Warn` modal dialogs.

## [0.9.8] — Baseline Resilient Runtime
- Full COM/UIA isolation in a child process per pending click (`ProofSupervisor.ahk`, `ProofWorker.ahk`, `ProofWire.ahk`).
- Offscreen renderer probe/preflight and coalesced diagnostic storage writes outside the single-flight lock.
- Local FIFO cut recovery of up to 5 batches (8 MB UTF-8 cap) in `chrome.storage.local`.
