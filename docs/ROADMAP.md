# Roadmap — TabCopy PRO

## Current Baseline (`v1.1.4`)

- Universal MV3 WebExtension supporting 10 browsers (Chrome, Edge, Brave, Opera, Vivaldi, Chromium, Firefox, LibreWolf, Zen, Waterfox).
- Standalone Windows Companion (`TabCopy.exe` + `ProofWorker.exe`) with isolated UIA worker, horizontal/vertical tab-bar support, and zero `nativeMessaging`.
- 100% 10-language localization across both Extension and Windows Companion.
- Cross-profile loading-tab `Ctrl+X` with mid-cut SSO/HTTP redirect resilience and 250 ms orphan offscreen recovery.
- 203 automated tests passing on Windows and Linux (`ubuntu-latest`), automated GitHub Actions CI, Release packaging, and SHA-256 verification.

## Prioritized Next Fronts

1. **Store Submissions (v1.2.x)**:
   - Publish signed builds to Chrome Web Store, Microsoft Edge Add-ons, and Mozilla Add-ons (AMO).
   - Automate store metadata and screenshot validation.
2. **Workspace & Session Enhancements (v1.2.x)**:
   - Optional workspace snapshot presets (save/restore named local tab collections in `chrome.storage.local`).
   - Enhanced batch-import duplicate detector with preview diff before opening tabs.
3. **Companion Ergonomics (v1.3.x)**:
   - Optional portable MSIX/Winget manifest for streamlined Windows installation alongside the standalone `.exe`.
   - Expanded diagnostic summary export (still strictly zero URLs / zero clipboard content).

## Architectural Decisions

- **Local-First Forever**: No cloud sync, no telemetry, no remote dependencies.
- **Zero NativeHost**: All cross-profile and cross-browser transfers remain clipboard-backed (`TABCOPY::` Channel A).
- **Immutable Tags**: Published `v*` tags are never moved or force-pushed; all post-release fixes advance SemVer (`vX.Y.(Z+1)`).
