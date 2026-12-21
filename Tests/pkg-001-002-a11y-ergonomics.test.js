import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {instantCuts} from '../Extension/instant-cut.js';
import {BINDINGS} from '../Extension/keyboard-bridge.js';
import {SUPPORTED_LANGS, getDictionary, formatOperationResult} from '../Extension/i18n.js';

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
function parseVars(cssBlock) {
  const out = {};
  for (const m of cssBlock.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

test('TST-001: popup.css Light & Dark tokens meet WCAG 2.2 AA contrast (>=4.5:1 text, >=3.0:1 UI borders)', () => {
  const css = fs.readFileSync(new URL('../Extension/popup.css', import.meta.url), 'utf8');
  const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
  const darkMatch = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);
  assert.ok(rootMatch && darkMatch, 'Light and Dark token blocks must exist');
  const light = parseVars(rootMatch[1]);
  const dark = parseVars(darkMatch[1]);

  // Text & primary contrast >= 4.5:1
  assert.ok(contrast('#ffffff', light['primary-bg']) >= 4.5, 'Light primary button contrast');
  assert.ok(contrast(light['primary-ink'], light['surface-elevated']) >= 4.5, 'Light active tab contrast');
  assert.ok(contrast(light['muted'], light['bg']) >= 4.5, 'Light muted/footer contrast');
  assert.ok(contrast('#ffffff', dark['primary-bg']) >= 4.5, 'Dark primary button contrast');
  assert.ok(contrast(dark['primary-ink'], dark['surface-elevated']) >= 4.5, 'Dark active tab contrast');
  assert.ok(contrast(dark['muted'], dark['bg']) >= 4.5, 'Dark muted/footer contrast');

  // Non-text UI control borders >= 3.0:1 (WCAG 1.4.11)
  assert.ok(contrast(light['border-control'], light['surface']) >= 3.0, 'Light control border contrast');
  assert.ok(contrast(dark['border-control'], dark['surface']) >= 3.0, 'Dark control border contrast');

  // Footer must not reduce opacity below 1
  const footerBlock = css.match(/footer\s*\{[^}]*\}/g)?.at(-1) || '';
  assert.equal(/opacity\s*:\s*0\./.test(footerBlock), false, 'footer must not dim opacity below 1');
});

test('TST-002: popup.css & popup.html enforce 320px reflow, prefers-reduced-motion, >=24px chips, alerts, and button types', () => {
  const css = fs.readFileSync(new URL('../Extension/popup.css', import.meta.url), 'utf8');
  const html = fs.readFileSync(new URL('../Extension/popup.html', import.meta.url), 'utf8');

  assert.match(css, /width:\s*min\(480px,\s*100vw\)/);
  assert.match(css, /min-width:\s*320px/);
  assert.match(css, /@media\s*\(max-width:\s*380px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\.chip\s*\{[^}]*min-height:\s*2[4-9]px/);

  // Every <button> has explicit type="button"
  const buttons = [...html.matchAll(/<button\b([^>]*)>/g)];
  assert.ok(buttons.length >= 15);
  for (const [, attrs] of buttons) {
    assert.match(attrs, /\btype="button"/, `Missing type="button" on <button ${attrs}>`);
  }

  // Urgent errors have role="alert"
  assert.match(html, /id="bridge-warning"[^>]*role="alert"/);
  assert.match(html, /id="import-errors"[^>]*role="alert"/);
  assert.match(html, /id="recovery-undo"[^>]*role="alert"/);

  // Help drawer is extracted out of flex .utility-bar
  assert.equal(html.includes('<details class="help-drawer">'), false);
  assert.match(html, /id="help-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="help-panel"/);
  assert.match(html, /id="help-panel"[^>]*hidden/);
});

test('TST-003 & TST-006: tablist keyboard arrows/roving tabindex, Escape help close, theme-icon sync, and 150ms input debounce', async () => {
  class El {
    constructor(id = '') {
      this.id = id; this.disabled = false; this.checked = false; this.hidden = false;
      this.value = ''; this.children = []; this.handlers = {}; this.dataset = {};
      this.attributes = {}; this.textContent = ''; this.innerHTML = ''; this.tabIndex = 0; this.focused = false;
    }
    addEventListener(type, fn) { this.handlers[type] = fn; }
    setAttribute(k, v) { this.attributes[k] = String(v); }
    getAttribute(k) { return this.attributes[k]; }
    focus() { this.focused = true; }
    click() { if (!this.disabled) this.handlers.click?.(); }
    append(...items) { this.children.push(...items); }
    replaceChildren() { this.children = []; this.textContent = ''; }
    get childElementCount() { return this.children.length; }
  }

  const ids = [
    'copy','cut','paste','status','selection-count','recovery-list','recovery-count',
    'recovery-undo','recovery-undo-msg','recovery-undo-btn','shortcuts','diagnostic',
    'copy-outcome','file-access','file-settings','bridge-warning','help-toggle','help-panel',
    'theme-toggle','theme-icon','lang-select','tab-transfer','tab-export','tab-import',
    'panel-transfer','panel-export','panel-import','export-scope','export-format',
    'export-template-wrap','export-template','export-dedup','export-sort','export-preview',
    'export-summary','export-note','export-status','export-copy','export-download',
    'import-input','import-dedup','import-summary','import-errors','import-open',
    'import-status','import-paste-clip','import-clear'
  ];
  const dom = Object.fromEntries(ids.map(id => [id, new El(id)]));
  dom['panel-export'].hidden = true;
  dom['panel-import'].hidden = true;
  dom['help-panel'].hidden = true;
  dom['recovery-undo'].hidden = true;
  dom['export-scope'].value = 'selected';
  dom['export-format'].value = 'template';
  dom['export-template'].value = '{title}';

  let docKeydown;
  const sent = [];
  globalThis.document = {
    documentElement: { dataset: {} },
    getElementById: id => dom[id],
    querySelectorAll: s => s === 'button[data-command]' ? [dom.copy, dom.cut, dom.paste] : [],
    createElement: tag => Object.assign(new El(), { tagName: tag }),
    addEventListener: (type, fn) => { if (type === 'keydown') docKeydown = fn; }
  };
  globalThis.window = { getSelection: () => ({ toString: () => '' }), addEventListener: () => {} };
  globalThis.chrome = {
    windows: { getCurrent: async () => ({ id: 7, type: 'normal' }) },
    tabs: { query: async () => [{ id: 1 }], onHighlighted: { addListener: () => {} } },
    commands: { getAll: async () => Object.entries(BINDINGS).map(([name, shortcut]) => ({ name, shortcut })) },
    storage: {
      session: { get: async () => ({}) },
      local: { get: async () => ({ proPrefsV1: { lang: 'en', theme: 'auto' }, cutRecoveryV1: [] }), set: () => {} },
      onChanged: { addListener: () => {} }
    },
    runtime: {
      sendMessage: async m => {
        sent.push(m);
        if (m.operation === 'clipboard-read-text') return { ok: true, text: 'https://example.com' };
        return { ok: true, count: 1, text: 'https://example.com', errors: [], errorCount: 0, groupCount: 0, removedDuplicates: 0 };
      }
    }
  };

  try {
    await import('../Extension/popup.js?a11y=1');
    await new Promise(r => setImmediate(r));

    // Theme icon SVG sync: auto -> dark -> light -> auto
    assert.equal(dom['theme-icon'].dataset.mode, 'auto');
    const autoSvg = dom['theme-icon'].innerHTML;
    dom['theme-toggle'].click();
    assert.equal(dom['theme-icon'].dataset.mode, 'dark');
    assert.notEqual(dom['theme-icon'].innerHTML, autoSvg);
    dom['theme-toggle'].click();
    assert.equal(dom['theme-icon'].dataset.mode, 'light');

    // Help toggle & Escape closes and returns focus
    dom['help-toggle'].click();
    assert.equal(dom['help-panel'].hidden, false);
    assert.equal(dom['help-toggle'].getAttribute('aria-expanded'), 'true');
    docKeydown({ key: 'Escape', preventDefault: () => {} });
    assert.equal(dom['help-panel'].hidden, true);
    assert.equal(dom['help-toggle'].focused, true);

    // Tablist ArrowRight / End / Home roving tabindex
    dom['tab-transfer'].handlers.keydown({ key: 'ArrowRight', preventDefault: () => {} });
    assert.equal(dom['tab-export'].getAttribute('aria-selected'), 'true');
    assert.equal(dom['tab-export'].tabIndex, 0);
    assert.equal(dom['tab-transfer'].tabIndex, -1);
    dom['tab-export'].handlers.keydown({ key: 'End', preventDefault: () => {} });
    assert.equal(dom['tab-import'].getAttribute('aria-selected'), 'true');
    assert.equal(dom['tab-import'].tabIndex, 0);

    // 150ms debounce on #import-input: 5 rapid input events -> 1 IPC call
    sent.length = 0;
    for (let i = 0; i < 5; i++) {
      dom['import-input'].value = `https://example.com/${i}`;
      dom['import-input'].handlers.input();
    }
    assert.equal(sent.filter(m => m.operation === 'import-preview').length, 0, 'Must debounce input');
    await new Promise(r => setTimeout(r, 200));
    assert.equal(sent.filter(m => m.operation === 'import-preview').length, 1, 'Should coalesce to 1 IPC call');

    // Paste button skips debounce (0ms)
    sent.length = 0;
    await dom['import-paste-clip'].handlers.click();
    await new Promise(r => setImmediate(r));
    assert.equal(sent.filter(m => m.operation === 'import-preview').length, 1, 'Paste triggers immediate preview');
  } finally {
    for (const k of ['document', 'window', 'chrome']) delete globalThis[k];
  }
});

test('TST-005 & TST-006: instantCuts.restoreOne reopens 1 tab keeping batch intact; background.js uses structured meta without PT-BR regex', async () => {
  const created = [];
  const stored = {
    cutRecoveryV1: [{
      id: 'batch-1',
      at: 1000,
      state: 'closed',
      records: [
        { url: 'https://one.example/', pinned: false, group: null },
        { url: 'https://two.example/', pinned: true, group: null }
      ]
    }]
  };
  const api = {
    windows: { get: async id => ({ id, type: 'normal', incognito: false }) },
    tabs: {
      query: async () => [...created],
      get: async id => created.find(t => t.id === id),
      create: async opts => {
        const tab = { id: created.length + 1, windowId: opts.windowId, index: created.length, url: opts.url, pinned: Boolean(opts.pinned), incognito: false, groupId: -1 };
        created.push(tab);
        return tab;
      }
    },
    storage: { local: { get: async () => stored, set: async () => {} } },
    extension: { isAllowedFileSchemeAccess: async () => true }
  };
  const cuts = instantCuts(api, async () => '');
  const res = await cuts.restoreOne(9, 'batch-1', 1);
  assert.equal(res.count, 1);
  assert.equal(created.length, 1);
  assert.equal(created[0].url, 'https://two.example/');
  assert.equal(created[0].pinned, true);
  assert.equal(stored.cutRecoveryV1.length, 1, 'Recovery batch must remain intact');

  await assert.rejects(() => cuts.restoreOne(9, 'batch-1', 99), /Recuperação inválida/);

  // Structured meta in background.js (no PT-BR regex)
  const bg = fs.readFileSync(new URL('../Extension/background.js', import.meta.url), 'utf8');
  assert.equal(bg.includes('extractMeta'), false, 'extractMeta regex helper should be removed');
  assert.match(bg, /operation === 'restore-cut-one'/);

  // 10-language i18n parity check for new keys
  for (const lang of SUPPORTED_LANGS) {
    const dict = getDictionary(lang);
    for (const key of ['recoveryPendingDiscard', 'recoveryUndoBtn', 'recoveryDiscardCanceled', 'recoveryReopenOneTitle', 'opReopenedOne']) {
      assert.ok(dict[key], `Missing ${key} in ${lang}`);
    }
    assert.ok(formatOperationResult({ op: 'restore-cut-one', count: 1 }, lang).length > 0);
  }
});
