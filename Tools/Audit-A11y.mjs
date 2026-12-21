#!/usr/bin/env node
/**
 * Fail-closed static WCAG 2.2 AA, reflow, ARIA, and 10-language i18n parity gate.
 * Zero external dependencies — runs identically on Windows, macOS, and Linux CI.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {SUPPORTED_LANGS, getDictionary, getAllMessageKeys} from '../Extension/i18n.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = fs.readFileSync(path.join(ROOT, 'Extension/popup.css'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'Extension/popup.html'), 'utf8');

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function parseVars(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

// 1. WCAG 2.2 AA contrast tokens (Light & Dark)
const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
const darkMatch = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);
assert(rootMatch && darkMatch, 'Missing Light or Dark :root token block in popup.css');
if (rootMatch && darkMatch) {
  const light = parseVars(rootMatch[1]);
  const dark = parseVars(darkMatch[1]);
  const textChecks = [
    ['Light primary button', '#ffffff', light['primary-bg'], 4.5],
    ['Light active tab', light['primary-ink'], light['surface-elevated'], 4.5],
    ['Light muted/footer', light['muted'], light['bg'], 4.5],
    ['Light control border', light['border-control'], light['surface'], 3.0],
    ['Dark primary button', '#ffffff', dark['primary-bg'], 4.5],
    ['Dark active tab', dark['primary-ink'], dark['surface-elevated'], 4.5],
    ['Dark muted/footer', dark['muted'], dark['bg'], 4.5],
    ['Dark control border', dark['border-control'], dark['surface'], 3.0],
  ];
  for (const [label, fg, bg, min] of textChecks) {
    assert(fg && bg, `Missing hex token for ${label}`);
    if (fg && bg) {
      const ratio = contrast(fg, bg);
      assert(ratio >= min, `${label} contrast ${ratio.toFixed(2)}:1 < ${min}:1`);
    }
  }
}

// 2. Desktop popup width (480px prevents Chromium MV3 collapse to 320px), narrow breakpoint, reduced motion, target size, footer opacity
assert(/width:\s*480px/.test(css), 'Missing width: 480px for Chromium MV3 popup');
assert(/min-width:\s*480px/.test(css), 'Missing min-width: 480px for Chromium MV3 popup');
assert(/@media\s*\(max-width:\s*380px\)/.test(css), 'Missing <=380px breakpoint');
assert(/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css), 'Missing prefers-reduced-motion guard');
assert(/\.chip\s*\{[^}]*min-height:\s*2[4-9]px/.test(css), 'Missing >=24px target height on .chip');
const footerBlock = css.match(/footer\s*\{[^}]*\}/g)?.at(-1) || '';
assert(!/opacity\s*:\s*0\./.test(footerBlock), 'Footer must not reduce opacity below 1');

// 3. HTML button types, alert roles, tablist wiring
const buttons = [...html.matchAll(/<button\b([^>]*)>/g)];
assert(buttons.length >= 18, `Expected >=18 buttons in popup.html, found ${buttons.length}`);
for (const [, attrs] of buttons) {
  assert(/\btype="button"/.test(attrs), `Missing type="button" on <button ${attrs.trim()}>`);
}
for (const id of ['bridge-warning', 'import-errors', 'recovery-undo', 'workspace-undo']) {
  assert(new RegExp(`id="${id}"[^>]*role="alert"`).test(html), `Missing role="alert" on #${id}`);
}
for (const tab of ['transfer', 'export', 'import', 'workspaces']) {
  assert(new RegExp(`id="tab-${tab}"[^>]*role="tab"[^>]*aria-controls="panel-${tab}"`).test(html), `Missing ARIA tab wiring for #tab-${tab}`);
  assert(new RegExp(`id="panel-${tab}"[^>]*role="tabpanel"[^>]*aria-labelledby="tab-${tab}"`).test(html), `Missing ARIA tabpanel wiring for #panel-${tab}`);
}

// 4. 10-language i18n parity + anti-mojibake UTF-8 gate
const baseKeys = getAllMessageKeys();
const enDict = getDictionary('en');
const extractPh = (s) => (String(s).match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join(',');
const questionKeys = new Set(['recoveryConfirmDiscard']);
for (const lang of SUPPORTED_LANGS) {
  const dict = getDictionary(lang);
  for (const key of baseKeys) {
    const val = dict[key];
    assert(typeof val === 'string' && val.length > 0, `Missing/empty i18n key '${key}' in locale '${lang}'`);
    if (typeof val === 'string' && val.length > 0) {
      assert(!val.includes('\uFFFD'), `UTF-8 replacement char (U+FFFD) in '${lang}.${key}'`);
      assert(!/\?{2,}/.test(val), `Mojibake '??+' detected in '${lang}.${key}': ${val}`);
      assert(!/[A-Za-zÀ-ÿ]\?[A-Za-zÀ-ÿ]/.test(val), `Mojibake mid-word '?' detected in '${lang}.${key}': ${val}`);
      assert(!/\s\?\s/.test(val), `Mojibake separator ' ? ' detected in '${lang}.${key}': ${val}`);
      if (!questionKeys.has(key)) {
        assert(!/\?$/.test(val.trim()), `Unexpected trailing '?' (possible corrupted ellipsis) in '${lang}.${key}': ${val}`);
      }
      assert(extractPh(val) === extractPh(enDict[key]), `Placeholder mismatch in '${lang}.${key}'`);
    }
  }
}

if (errors.length) {
  console.error(`A11y/i18n Gate FAILED (${errors.length} issue(s)):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`A11y/i18n Gate PASSED: 8 WCAG contrast checks, ${buttons.length} typed buttons, 4 tablist panels, ${SUPPORTED_LANGS.length} locales x ${baseKeys.length} keys (0 mojibake).`);
