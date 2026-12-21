# Browser Store Submissions Checklist — TabCopy PRO

Actionable release checklist for submitting **TabCopy PRO** MV3 packages to official browser stores while preserving the 100% local-first invariant (`INV-001`: zero network, zero telemetry, zero `nativeMessaging`).

## 1. Build Packages

```bash
python3 -B Tools/Build-Release.py
```

Outputs in the release directory:
- **Chromium (`Chrome`, `Edge`, `Brave`, `Opera`, `Vivaldi`, `Chromium`)**: `TabCopy-PRO-vX.Y.Z-Chromium.zip`
- **Firefox / Gecko (`Firefox`, `LibreWolf`, `Zen`, `Waterfox`)**: `TabCopy-PRO-vX.Y.Z-Firefox.zip`
- **Checksums**: `TabCopy-PRO-vX.Y.Z-SHA256SUMS.txt`

## 2. Privacy & Permissions Justification (Copy-Ready)

- **`tabs` / `tabGroups`**: Required to read selected tab URLs/titles/groups when the user explicitly clicks Copy, Cut, Export, or saves a Local Workspace, and to recreate them on Paste/Restore.
- **`storage`**: Stores only local user preferences (`proPrefsV1`), last 5 cut recoveries (`cutRecoveryV1`), and local workspaces (`workspacesV1`). Nothing leaves the device.
- **`clipboardRead` / `clipboardWrite` / `offscreen`**: Transfers TabCopy packets across windows/profiles/browsers without any native host or cloud server.
- **No remote code, no analytics, no accounts**: All logic is bundled locally.

## 3. Store Targets

| Store | Package | Key Review Notes |
|---|---|---|
| **Chrome Web Store** | `TabCopy-PRO-vX.Y.Z-Chromium.zip` | Single-purpose statement: local tab copy/cut/paste, export, batch open, and local workspaces. Confirm zero remote code. |
| **Microsoft Edge Add-ons** | `TabCopy-PRO-vX.Y.Z-Chromium.zip` | Reuse Chrome MV3 bundle; highlight vertical/sidebar tab compatibility. |
| **Mozilla Add-ons (AMO)** | `TabCopy-PRO-vX.Y.Z-Firefox.zip` | Attach source repository URL and build command (`python3 -B Tools/Build-Firefox.py`) if requested by reviewer. |

## 4. Pre-Submission Quality Gates

1. `npm test` — all automated tests green.
2. `npm run audit:a11y` — WCAG 2.2 AA contrast, reflow, ARIA, and 10-language parity passed.
3. `python3 -B Tools/Audit-Repo.py` — 0 privacy/secret hits and version parity verified.
