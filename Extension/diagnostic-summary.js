/**
 * Builds a 100% sanitized diagnostic summary safe for local copy/export.
 * Privacy invariant (INV-001 / TST-010): strictly ZERO URLs, ZERO page titles,
 * ZERO clipboard contents, and ZERO personal paths.
 */
export function buildSanitizedDiagnosticSummary({
  version = 'unknown',
  browser = 'unknown',
  platform = 'unknown',
  lang = 'en',
  theme = 'auto',
  shortcutsReady = null,
  recoveryCount = 0,
  workspaceCount = 0,
  lastOperation = null,
  lastOk = null,
  lastCode = null,
  generatedAt = new Date().toISOString()
} = {}) {
  const cleanStr = (val, fallback = 'unknown', max = 48) => {
    const s = String(val ?? '').replace(/https?:\/\/\S+|file:\/\/\S+/gi, '[redacted]').replace(/[\r\n\t]+/g, ' ').trim();
    return s ? s.slice(0, max) : fallback;
  };
  const cleanInt = val => (Number.isInteger(val) && val >= 0 ? val : 0);

  return {
    app: 'TabCopy PRO',
    schema: 'tabcopy-diagnostic-v1',
    generatedAt: cleanStr(generatedAt, '', 40),
    version: cleanStr(version),
    browser: cleanStr(browser),
    platform: cleanStr(platform),
    language: cleanStr(lang, 'en', 16),
    theme: ['auto', 'light', 'dark'].includes(theme) ? theme : 'auto',
    shortcutsReady: typeof shortcutsReady === 'boolean' ? shortcutsReady : null,
    localCounts: {
      cutRecoveryEntries: cleanInt(recoveryCount),
      savedWorkspaces: cleanInt(workspaceCount)
    },
    lastCommand: lastOperation ? {
      operation: cleanStr(lastOperation, 'unknown', 32),
      ok: typeof lastOk === 'boolean' ? lastOk : null,
      code: lastCode ? cleanStr(lastCode, '', 40) : null
    } : null,
    privacy: {
      urlsIncluded: false,
      titlesIncluded: false,
      clipboardIncluded: false,
      telemetrySent: false
    }
  };
}
