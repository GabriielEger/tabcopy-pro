# Systemic UI/UX & Reliability Audit — TabCopy PRO

This folder is the canonical home of the **v5.0 GOLD** systemic audit, architectural reconception, interactive prototype, and executable roadmap (`PKG-001` .. `PKG-006`) for **TabCopy PRO**.

## Files in This Folder

| File | Purpose |
|---|---|
| [`CHECKPOINT.md`](./CHECKPOINT.md) | Executive status, approved gates (`G0`–`G4`), and live implementation tracker. |
| [`01-AUDIT-FOUNDATION.md`](./01-AUDIT-FOUNDATION.md) | Layer 1 (Modules `01–04`): scope, tasks (`TSK-001..007`), inventories (`SFC-`, `CMP-`, `SCN-`), 7 A11y probes, Gate `G0`. |
| [`02-DIAGNOSIS-AND-CONCEPT.md`](./02-DIAGNOSIS-AND-CONCEPT.md) | Layer 2 (Modules `05–08`): empirical evidence (`EVD-001..010`), protected invariants (`INV-001..006`), defects (`FND-001..010`), opportunities (`OPP-001..006`), decisions (`DEC-001..003`), Gates `G1–G2`. |
| [`03-SPEC-ROADMAP-AND-GATES.md`](./03-SPEC-ROADMAP-AND-GATES.md) | Layer 3 (Modules `09–16`): executable specs, `OKLCH` token diff, state machines, roadmap (`PKG-001..006`), tests (`TST-001..010`), adversarial review (`OBJ-001..005`), Gates `G3–G4`. |
| [`PROTOTYPE.html`](./PROTOTYPE.html) | Interactive Before/After (`v1.1.4` vs `v1.2+`), Light/Dark, `320px`/`480px` micro-prototype. |

## Implementation Progress

- **`PKG-001`** (WCAG 2.2 AA tokens, `320px` reflow, `tablist` keyboard, reduced motion, `#theme-icon` sync, help drawer): **Completed** (`d6451c7`).
- **`PKG-002`** (Undo-First `6s`/`Ctrl+Z` fail-safe recovery, single-tab reopen, `150ms` IPC debounce, structured `{message, meta}`): **Completed** (`d6451c7`).
- **`PKG-003`** (On-demand Clipboard Peek, OS readiness hint, `Export` quick filter, `Open URLs` skip already open): **Completed** (`e6a45f2`).
- **`PKG-004`** (Local Workspaces `workspacesV1`, 4th tab `Alt+4`, 30 snapshots / 4 MB cap, Undo-First delete): **Completed** (`42d4218`).
- **`PKG-005`** (CI A11y/i18n Gate + browser store submission checklist): **Completed** (`b6a58d8`).
- **`PKG-006`** (Sanitized diagnostic summary export + WinGet manifest template): **Completed** (`b6a58d8`).

See [`docs/ROADMAP.md`](../ROADMAP.md) for the consolidated roadmap table and protected invariants (`INV-001..006`).
