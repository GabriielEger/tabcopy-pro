import test from 'node:test';
import assert from 'node:assert/strict';
import {formatExport} from '../Extension/export-formats.js';
import {SUPPORTED_LANGS, getDictionary, t} from '../Extension/i18n.js';
import {encode} from '../Extension/protocol.js';

function makeEl(id = '') {
  return {
    id, disabled: false, checked: false, hidden: false,
    value: '', children: [], handlers: {}, dataset: {},
    attributes: {}, textContent: '', innerHTML: '', tabIndex: 0, focused: false,
    addEventListener(type, fn) { this.handlers[type] = fn; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k]; },
    focus() { this.focused = true; },
    click() { if (!this.disabled) return this.handlers.click?.(); },
    append(...items) { this.children.push(...items); },
    replaceChildren() { this.children = []; this.textContent = ''; },
    get childElementCount() { return this.children.length; }
  };
}

test('TST-007a: popup performs 0 automatic clipboard reads on open; explicit Clipboard Peek click displays counts only', async () => {
  const ids = [
    'copy','cut','paste','status','selection-count','recovery-list','recovery-count',
    'recovery-undo','recovery-undo-msg','recovery-undo-btn','shortcuts','diagnostic',
    'copy-outcome','file-access','file-settings','bridge-warning','help-toggle','help-panel',
    'clipboard-peek-text','clipboard-peek-btn','tip-inline-text',
    'theme-toggle','theme-icon','lang-select','tab-transfer','tab-export','tab-import',
    'panel-transfer','panel-export','panel-import','export-scope','export-format',
    'export-template-wrap','export-template','export-filter','export-dedup','export-sort','export-preview',
    'export-summary','export-note','export-status','export-copy','export-download',
    'import-input','import-dedup','import-skip-open','import-summary','import-errors','import-open',
    'import-status','import-paste-clip','import-clear'
  ];
  const dom = Object.fromEntries(ids.map(id => [id, makeEl(id)]));
  dom['panel-export'].hidden = true;
  dom['panel-import'].hidden = true;
  dom['help-panel'].hidden = true;
  dom['recovery-undo'].hidden = true;
  dom['export-scope'].value = 'selected';
  dom['export-format'].value = 'url';

  const sent = [];
  globalThis.document = {
    documentElement: {dataset: {}, lang: 'en'},
    getElementById: id => dom[id] || null,
    querySelectorAll: sel => {
      if (sel === 'button[data-command]') return [dom.copy, dom.cut, dom.paste];
      return [];
    },
    createElement: () => makeEl(),
    addEventListener() {}
  };
  globalThis.window = {getSelection: () => null, addEventListener() {}};
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: {platform: 'MacIntel', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)', language: 'en-US'},
    configurable: true
  });
  globalThis.chrome = {
    runtime: {
      id: 'tabcopy-test',
      getURL: () => 'chrome-extension://tabcopy-test/',
      sendMessage: async msg => {
        sent.push(msg);
        if (msg.operation === 'clipboard-peek') {
          return {ok: true, hasPacket: true, count: 4, groupCount: 2};
        }
        if (msg.operation === 'import-preview') {
          return {ok: true, count: 1, groupCount: 0, removedDuplicates: 0, skippedOpen: 2, errorCount: 0, errors: []};
        }
        return {ok: true};
      }
    },
    windows: {getCurrent: async () => ({id: 1})},
    tabs: {query: async () => [{id: 10, url: 'https://example.com'}], onHighlighted: {addListener() {}}},
    commands: {getAll: async () => []},
    storage: {
      local: {get: async () => ({proPrefsV1: {lang: 'en'}}), set: async () => {}},
      session: {get: async () => ({})},
      onChanged: {addListener() {}}
    },
    extension: {isAllowedFileSchemeAccess: async () => true}
  };

  try {
    await import(`../Extension/popup.js?pkg003=${Date.now()}`);
    await new Promise(r => setTimeout(r, 25));

    // Zero automatic clipboard reads on popup open (INV-003 / OBJ-005)
    assert.equal(sent.filter(m => m.operation === 'clipboard-peek' || m.operation === 'clipboard-read-text').length, 0);

    // Non-Windows OS swaps readiness hint to tipNonWindows
    assert.equal(dom['tip-inline-text'].textContent, t('tipNonWindows', null, 'en'));

    // Explicit click on Clipboard Peek triggers on-demand check
    await dom['clipboard-peek-btn'].click();
    assert.equal(sent.filter(m => m.operation === 'clipboard-peek').length, 1);
    assert.equal(dom['clipboard-peek-text'].textContent, t('peekReadyGroups', {n: 4, g: 2}, 'en'));

    // Open URLs: skipOpen checkbox forwards to import-preview and renders skippedOpen badge
    dom['tab-import'].click();
    dom['import-skip-open'].checked = true;
    dom['import-input'].value = 'https://a.example\nhttps://b.example';
    await dom['import-skip-open'].handlers.change();
    const previewCall = sent.findLast(m => m.operation === 'import-preview');
    assert.equal(previewCall?.options?.skipOpen, true);
    assert.ok(dom['import-summary'].textContent.includes(t('importSkippedOpen', {n: 2}, 'en')));
  } finally {
    if (prevNav) Object.defineProperty(globalThis, 'navigator', prevNav);
    else delete globalThis.navigator;
  }
});

test('TST-007b: background clipboard-peek returns metadata only and import-open skips already open tabs without closing any', async () => {
  const tabsInput = [
    {url: 'https://other.example.com/c', title: 'Secret C', index: 0, pinned: true},
    {url: 'https://docs.example.com/a', title: 'Secret A', index: 1, pinned: false},
    {url: 'https://docs.example.com/b', title: 'Secret B', index: 2, pinned: false}
  ];
  const recordsInput = [
    {url: 'https://other.example.com/c', pinned: true, group: null},
    {url: 'https://docs.example.com/a', pinned: false, group: {key: 0, title: 'Work', color: 'blue', collapsed: false}},
    {url: 'https://docs.example.com/b', pinned: false, group: {key: 0, title: 'Work', color: 'blue', collapsed: false}}
  ];
  const packetText = encode(tabsInput, recordsInput);

  const createdUrls = [];
  const removedTabs = [];
  let messageListener;
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: {clipboard: {readText: async () => packetText}},
    configurable: true
  });
  globalThis.chrome = {
    runtime: {
      id: 'tabcopy-bg-test',
      getURL: p => `chrome-extension://tabcopy-bg-test/${p}`,
      onInstalled: {addListener() {}},
      onStartup: {addListener() {}},
      onMessage: {addListener(fn) { messageListener = fn; }},
      sendMessage: async () => ({ok: true})
    },
    commands: {onCommand: {addListener() {}}},
    tabs: {
      query: async () => [
        {id: 1, windowId: 7, url: 'https://already-open.example/page', title: 'Open', incognito: false, groupId: -1, pinned: false, index: 0}
      ],
      create: async opts => {
        createdUrls.push(opts.url);
        return {id: 100 + createdUrls.length, windowId: opts.windowId, url: opts.url, incognito: false, groupId: -1, pinned: false};
      },
      get: async id => ({id, windowId: 7, incognito: false, groupId: -1, pinned: false}),
      remove: async ids => { removedTabs.push(ids); },
      update: async () => ({}),
      group: async () => 50
    },
    tabGroups: {query: async () => [], update: async () => ({})},
    windows: {getCurrent: async () => ({id: 7}), getAll: async () => [{id: 7}]},
    storage: {
      local: {get: async () => ({}), set: async () => {}},
      session: {get: async () => ({}), set: async () => {}},
      onChanged: {addListener() {}}
    },
    action: {setBadgeText: async () => {}, setBadgeBackgroundColor: async () => {}}
  };

  await import(`../Extension/background.js?pkg003=${Date.now()}`);
  assert.equal(typeof messageListener, 'function');

  const sendWorker = msg => new Promise(resolve => {
    messageListener(msg, {id: 'tabcopy-bg-test', url: 'chrome-extension://tabcopy-bg-test/popup.html'}, resolve);
  });

  try {
    // Clipboard peek: metadata only, zero URLs/titles/raw text leaked
    const peekRes = await sendWorker({target: 'worker', operation: 'clipboard-peek'});
    assert.deepEqual(peekRes, {ok: true, hasPacket: true, count: 3, groupCount: 1});
    const peekJson = JSON.stringify(peekRes);
    assert.equal(peekJson.includes('docs.example.com'), false);
    assert.equal(peekJson.includes('Secret A'), false);

    // Import preview with skipOpen: true
    const inputText = 'https://already-open.example/page\nhttps://new-tab.example/1';
    const prevRes = await sendWorker({
      target: 'worker',
      operation: 'import-preview',
      windowId: 7,
      options: {text: inputText, dedup: false, skipOpen: true}
    });
    assert.equal(prevRes.ok, true);
    assert.equal(prevRes.count, 1);
    assert.equal(prevRes.skippedOpen, 1);

    // Import open with skipOpen: true opens only the new URL and closes 0 tabs
    const openRes = await sendWorker({
      target: 'worker',
      operation: 'import-open',
      windowId: 7,
      confirmed: true,
      options: {text: inputText, dedup: false, skipOpen: true}
    });
    assert.equal(openRes.ok, true);
    assert.deepEqual(createdUrls, ['https://new-tab.example/1']);
    assert.equal(removedTabs.length, 0);
  } finally {
    if (prevNav) Object.defineProperty(globalThis, 'navigator', prevNav);
    else delete globalThis.navigator;
  }
});

test('TST-008: formatExport filter matches title, domain, and group title while pruning unused groups', () => {
  const snapshot = {
    windows: [{
      label: 'Window 1',
      groups: [
        {ref: 'g1', title: 'Research', color: 'blue', collapsed: false},
        {ref: 'g2', title: 'Shopping', color: 'green', collapsed: false}
      ],
      tabs: [
        {url: 'https://developer.mozilla.org/en-US/', title: 'MDN Web Docs', groupRef: 'g1', groupTitle: 'Research', pinned: false},
        {url: 'https://github.com/GabriielEger/tabcopy-pro', title: 'TabCopy PRO Repo', groupRef: 'g1', groupTitle: 'Research', pinned: true},
        {url: 'https://store.example.com/cart', title: 'Cart', groupRef: 'g2', groupTitle: 'Shopping', pinned: false}
      ]
    }]
  };

  const byDomain = formatExport(snapshot, {format: 'url', filter: 'github.com'});
  assert.equal(byDomain.count, 1);
  assert.equal(byDomain.text, 'https://github.com/GabriielEger/tabcopy-pro');

  const byGroupJson = formatExport(snapshot, {format: 'json', filter: 'shopping'});
  assert.equal(byGroupJson.count, 1);
  const parsed = JSON.parse(byGroupJson.text);
  assert.equal(parsed.windows[0].groups.length, 1);
  assert.equal(parsed.windows[0].groups[0].title, 'Shopping');

  const byTitle = formatExport(snapshot, {format: 'title', filter: 'mdn'});
  assert.equal(byTitle.count, 1);
  assert.equal(byTitle.text, 'MDN Web Docs');

  const noMatch = formatExport(snapshot, {format: 'url', filter: 'nonexistent-xyz'});
  assert.equal(noMatch.count, 0);
  assert.equal(noMatch.text, '');
});

test('PKG-003 i18n parity: all 10 locales define every new PKG-003 key', () => {
  const keys = [
    'peekIdle', 'peekBtn', 'peekChecking', 'peekReady', 'peekReadyGroups',
    'peekEmpty', 'peekErr', 'tipNonWindows', 'skipOpenTabs',
    'importSkippedOpen', 'exportFilterPlaceholder'
  ];
  for (const lang of SUPPORTED_LANGS) {
    const dict = getDictionary(lang);
    for (const key of keys) {
      assert.equal(typeof dict[key], 'string', `Missing ${key} in ${lang}`);
      assert.ok(dict[key].length > 0, `Empty ${key} in ${lang}`);
    }
  }
});
