import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {buildSanitizedDiagnosticSummary} from '../Extension/diagnostic-summary.js';
import {SUPPORTED_LANGS, getDictionary} from '../Extension/i18n.js';

test('TST-010a: Tools/Audit-A11y.mjs gate exits 0 and reports PASSED', () => {
  const out = execFileSync(process.execPath, ['Tools/Audit-A11y.mjs'], {
    cwd: new URL('..', import.meta.url),
    encoding: 'utf8'
  });
  assert.match(out, /A11y\/i18n Gate PASSED/);
});

test('TST-010b: buildSanitizedDiagnosticSummary strips URLs and guarantees zero clipboard/title leakage', () => {
  const summary = buildSanitizedDiagnosticSummary({
    version: '1.1.4',
    browser: 'chromium',
    platform: 'Win32',
    lang: 'pt-BR',
    theme: 'dark',
    shortcutsReady: true,
    recoveryCount: 2,
    workspaceCount: 3,
    lastOperation: 'copy-tabs',
    lastOk: true,
    lastCode: 'copied'
  });

  assert.equal(summary.schema, 'tabcopy-diagnostic-v1');
  assert.deepEqual(summary.localCounts, {cutRecoveryEntries: 2, savedWorkspaces: 3});
  assert.equal(summary.privacy.urlsIncluded, false);
  assert.equal(summary.privacy.titlesIncluded, false);
  assert.equal(summary.privacy.clipboardIncluded, false);
  assert.equal(summary.privacy.telemetrySent, false);

  const injected = buildSanitizedDiagnosticSummary({
    version: 'https://secret.example/token',
    lastCode: 'file:///C:/secret.html'
  });
  const json = JSON.stringify(injected);
  assert.equal(json.includes('secret.example'), false);
  assert.equal(json.includes('secret.html'), false);
});

test('TST-010c: store submission guide, WinGet template, CI gate, and PKG-006 i18n parity exist', () => {
  const ci = fs.readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.match(ci, /npm run audit:a11y/);
  assert.ok(fs.existsSync(new URL('../docs/STORE-SUBMISSIONS.md', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../Packaging/winget/GabriielEger.TabCopyPRO.yaml', import.meta.url)));

  for (const lang of SUPPORTED_LANGS) {
    const dict = getDictionary(lang);
    for (const key of ['diagCopyBtn', 'diagCopied', 'diagCopyErr']) {
      assert.equal(typeof dict[key], 'string', `Missing ${key} in ${lang}`);
      assert.ok(dict[key].length > 0, `Empty ${key} in ${lang}`);
    }
  }
});
