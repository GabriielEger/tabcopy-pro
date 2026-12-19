# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.1.x` | Yes |
| `< 1.1.0` | No |

## Architecture & Privacy Guarantees

TabCopy PRO is **100% local-first**:

- Zero network requests, zero analytics, zero telemetry, and zero external servers.
- Zero `nativeMessaging` host: the browser extension and the optional Windows Companion communicate exclusively through local clipboard packets (`TABCOPY::`) and browser-scoped shortcuts.
- Strict URL validation blocks executable or unsafe schemes (`javascript:`, `data:`, `vbscript:`, `blob:`, credentialed URLs) on both copy/cut and batch import.
- Recovery history (`cutRecoveryV1`) stays strictly local inside `chrome.storage.local` of the originating browser profile and is never synced or exported implicitly.

## Reporting a Vulnerability

If you discover a security or privacy issue, please report it privately via the **Security -> Advisories** tab on the official GitHub repository (`https://github.com/GabriielEger/tabcopy-pro`) rather than opening a public issue. Include reproduction steps, affected browser/OS version, and expected vs. actual behavior.
