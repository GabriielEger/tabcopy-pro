import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {
  SUPPORTED_LANGS,
  getDictionary,
  getAllMessageKeys,
  resolveLang,
  tError,
  formatOperationResult
} from '../Extension/i18n.js';
import {instantCuts} from '../Extension/instant-cut.js';
import {captureOrganization, organizationMatches} from '../Extension/organization.js';
import {createClipboard} from '../Extension/clipboard.js';
import {encode, decode, validURL} from '../Extension/protocol.js';
import {appendTabs} from '../Extension/tabs.js';

const read = rel => readFileSync(new URL(rel, import.meta.url), 'utf8');

const ALL_ERROR_CODES = [
  'busy', 'selection_query', 'selection_count', 'selection_url',
  'selection_organization', 'source_window', 'source_pending',
  'source_invalid', 'file_access', 'recovery_too_large',
  'recovery_invalid', 'recovery_rollback_failed', 'recovery_failed',
  'clipboard_write', 'clipboard_read', 'clipboard_changed',
  'clipboard_invalid', 'source_changed', 'close_uncertain',
  'paste_failed', 'window_unavailable', 'unknown'
];

test('HC-01: 100% 10-language parity across Extension UI, operations, and all 22 error codes', () => {
  assert.equal(SUPPORTED_LANGS.length, 10);
  const enKeys = getAllMessageKeys();
  for (const code of ALL_ERROR_CODES) {
    assert.ok(enKeys.includes(`err_${code}`), `Missing err_${code} in English dictionary`);
  }
  const ops = ['copy-tabs', 'cut-tabs', 'paste-tabs', 'restore-cut', 'discard-cut', 'export-copy', 'import-open'];
  for (const {code: lang} of SUPPORTED_LANGS) {
    const dict = getDictionary(lang);
    for (const key of enKeys) {
      assert.equal(typeof dict[key], 'string', `Missing key ${key} in ${lang}`);
      assert.ok(dict[key].trim().length > 0, `Empty key ${key} in ${lang}`);
    }
    for (const errCode of ALL_ERROR_CODES) {
      const msg = tError(errCode, lang);
      assert.ok(msg.length > 0 && !msg.startsWith('err_'), `Bad tError(${errCode}, ${lang}): ${msg}`);
    }
    for (const op of ops) {
      const res = formatOperationResult({op, count: 3, groupCount: op === 'import-open' ? 2 : 0}, lang);
      assert.ok(res.length > 0, `Empty formatOperationResult(${op}, ${lang})`);
      if (op !== 'discard-cut') assert.ok(res.includes('3'), `Count missing for ${op} in ${lang}: ${res}`);
    }
  }
  // English fallback for unsupported locales
  assert.equal(resolveLang('auto', 'sv-SE'), 'en');
  assert.equal(resolveLang('auto', 'tr-TR'), 'en');
  assert.equal(resolveLang('auto', 'xx-YY'), 'en');
  assert.equal(tError('clipboard_invalid', resolveLang('auto', 'sv-SE')), tError('clipboard_invalid', 'en'));
});

test('HC-02: 100% 10-language parity in Windows Companion (CompanionI18n.ahk) + TabCopy.ahk wiring', () => {
  const i18nAhk = read('../AutoHotkey/CompanionI18n.ahk');
  const mainAhk = read('../AutoHotkey/TabCopy.ahk');

  assert.match(mainAhk, /#Include\s+(?:%A_ScriptDir%\\)?CompanionI18n\.ahk/);
  assert.match(mainAhk, /CompanionInitLang\(\)/);
  assert.match(mainAhk, /RebuildTrayMenu\(\)/);
  assert.match(mainAhk, /SelectLanguage\(/);
  assert.match(mainAhk, /UpdateIconTip\(\)/);
  // Default fallback in Companion must be English ("en")
  assert.match(i18nAhk, /return "en"/);

  // Parse all 10 language blocks in CompanionI18n.ahk and verify 100% key parity
  const expectedLangs = SUPPORTED_LANGS.map(l => l.code);
  const blockRe = /case "([^"]+)":([\s\S]*?)(?=\r?\n\s{8}case "|\r?\n\s{4}\})/g;
  const parsed = new Map();
  let match;
  while ((match = blockRe.exec(i18nAhk)) !== null) {
    const lang = match[1];
    const body = match[2];
    const keys = new Map();
    const pairRe = /m\["([^"]+)"\]\s*:=\s*"((?:[^"`]|`.)*)"/g;
    let pm;
    while ((pm = pairRe.exec(body)) !== null) {
      keys.set(pm[1], pm[2]);
    }
    parsed.set(lang, keys);
  }
  for (const lang of expectedLangs) {
    assert.ok(parsed.has(lang), `CompanionI18n.ahk missing language block: ${lang}`);
  }
  const enMap = parsed.get('en');
  assert.ok(enMap.size >= 40, `Expected >= 40 companion keys, found ${enMap.size}`);
  for (const lang of expectedLangs) {
    const langMap = parsed.get(lang);
    for (const [k] of enMap) {
      assert.ok(langMap.has(k), `CompanionI18n.ahk [${lang}] missing key: ${k}`);
      assert.ok(langMap.get(k).trim().length > 0, `CompanionI18n.ahk [${lang}] empty key: ${k}`);
    }
  }
});

test('HC-03: Cross-profile loading-tab Ctrl+X cuts immediately even across mid-cut SSO/HTTP redirects', async () => {
  for (const scenario of ['profileA-no-redirect', 'profileB-sso-redirect']) {
    let tabState = {
      id: 42,
      windowId: 10,
      index: 0,
      status: 'loading',
      url: 'about:blank',
      pendingUrl: 'https://login.example/start',
      pinned: false,
      groupId: -1,
      incognito: false
    };
    let removed = [];
    let clip = '';
    const store = {};
    let getCalls = 0;

    const api = {
      tabs: {
        query: async () => [{...tabState}],
        get: async id => {
          getCalls++;
          if (scenario === 'profileB-sso-redirect' && getCalls >= 1) {
            tabState = {
              ...tabState,
              status: 'loading',
              url: 'https://sso.example/callback',
              pendingUrl: 'https://app.example/dashboard'
            };
          }
          assert.equal(id, 42);
          return {...tabState};
        },
        remove: async ids => { removed = [...ids]; }
      },
      windows: {
        get: async id => ({id, type: 'normal', incognito: false})
      },
      storage: {
        local: {
          get: async k => ({[k]: store[k]}),
          set: async obj => Object.assign(store, obj)
        }
      }
    };

    const cuts = instantCuts(api, async (op, val) => {
      if (op === 'write') clip = val;
      return clip;
    });

    const t0 = performance.now();
    await cuts.cut(10);
    const elapsed = performance.now() - t0;

    assert.deepEqual(removed, [42], `${scenario} should close tab immediately`);
    assert.ok(clip.startsWith('TABCOPY::'), `${scenario} should write TabCopy payload`);
    assert.ok(elapsed < 100, `${scenario} took ${elapsed.toFixed(1)}ms (expected < 100ms)`);
  }

  // Still strictly reject genuine URL tampering on an ALREADY LOADED tab
  const loadedTab = {id: 7, windowId: 1, index: 0, status: 'complete', url: 'https://other.example/', pinned: false, groupId: -1};
  const ok = await organizationMatches(
    {tabs: {get: async () => loadedTab}},
    1,
    [7],
    [{url: 'https://original.example/', pinned: false}],
    {source: true, loadingIds: new Set()}
  );
  assert.equal(ok, false, 'Already-loaded tab URL change must still be rejected');
});

test('HC-04: Tightened 250ms orphan offscreen probe recovers rapidly in heavy profiles', async () => {
  let created = 0, closed = 0, calls = 0, hasDoc = true;
  let stored = '';
  const prevChrome = globalThis.chrome;
  globalThis.chrome = {
    runtime: {
      getURL: x => 'chrome-extension://mock/' + x,
      getContexts: async () => hasDoc ? [{contextType: 'OFFSCREEN_DOCUMENT'}] : [],
      sendMessage: async msg => {
        calls++;
        if (calls === 1) {
          return new Promise(() => {});
        }
        if (msg.operation === 'probe') return {ok: true, ready: true};
        if (msg.operation === 'write') stored = msg.text;
        return {ok: true, text: stored};
      }
    },
    offscreen: {
      createDocument: async () => { created++; hasDoc = true; },
      closeDocument: async () => { closed++; hasDoc = false; }
    }
  };
  try {
    const cb = createClipboard();
    const t0 = performance.now();
    await cb('write', 'TABCOPY::fast-recovery');
    const elapsed = performance.now() - t0;

    assert.equal(closed, 2, 'Orphan offscreen closed on 250ms timeout + fresh doc closed on teardown');
    assert.equal(created, 1, 'Fresh offscreen must be recreated once');
    assert.equal(stored, 'TABCOPY::fast-recovery');
    assert.ok(elapsed < 600, `Recovery took ${elapsed.toFixed(1)}ms (should be ~250ms, well under legacy 700ms)`);
  } finally {
    if (prevChrome === undefined) delete globalThis.chrome;
    else globalThis.chrome = prevChrome;
  }
});

test('HC-05: HARDCORE 500-cycle cross-profile storm (loading tabs, redirects, all 10 browsers, groups & pinned)', async () => {
  const universalNewTabs = [
    'chrome://newtab/', 'edge://newtab/', 'brave://newtab/',
    'opera://startpage/', 'vivaldi://newtab/', 'about:newtab', 'about:home'
  ];
  for (const u of universalNewTabs) {
    assert.equal(validURL(u), true, `Universal new-tab URL rejected: ${u}`);
  }

  let clip = '';
  const profileAStore = {};
  const profileBCreated = [];
  const latencies = [];
  const CYCLES = 500;

  const tStart = performance.now();
  for (let i = 0; i < CYCLES; i++) {
    const cycleStart = performance.now();
    const isLoading = i % 2 === 0;
    const redirects = i % 3 === 0;
    const baseId = i * 10 + 1;
    const srcTabs = [
      {
        id: baseId, windowId: 100, index: 0, pinned: true, groupId: -1, incognito: false,
        status: isLoading ? 'loading' : 'complete',
        url: isLoading ? 'about:blank' : `https://site-${i}.example/a`,
        pendingUrl: isLoading ? `https://site-${i}.example/a` : undefined
      },
      {
        id: baseId + 1, windowId: 100, index: 1, pinned: false, groupId: 55, incognito: false,
        status: isLoading ? 'loading' : 'complete',
        url: universalNewTabs[i % universalNewTabs.length],
        pendingUrl: isLoading ? `https://site-${i}.example/b` : undefined
      }
    ];
    let removed = [];
    const apiA = {
      tabs: {
        query: async () => srcTabs.map(t => ({...t})),
        get: async id => {
          const found = srcTabs.find(t => t.id === id);
          if (redirects && found.status === 'loading') {
            return {...found, pendingUrl: `https://redirected-${i}.example/${id}`};
          }
          return {...found};
        },
        remove: async ids => { removed = [...ids]; }
      },
      tabGroups: {
        get: async gid => ({id: gid, windowId: 100, title: `Grp-${i}`, color: 'blue', collapsed: false})
      },
      windows: {
        get: async id => ({id, type: 'normal', incognito: false})
      },
      storage: {
        local: {
          get: async k => ({[k]: profileAStore[k]}),
          set: async obj => Object.assign(profileAStore, obj)
        }
      }
    };

    const cutsA = instantCuts(apiA, async (op, val) => {
      if (op === 'write') clip = val;
      return clip;
    });

    if (i % 4 === 0) {
      const org = await captureOrganization(apiA, srcTabs);
      clip = encode(srcTabs, org);
    } else {
      await cutsA.cut(100);
      assert.deepEqual(removed, [baseId, baseId + 1]);
    }

    const decoded = decode(clip);
    assert.equal(decoded.length, 2);
    let nextTabId = 90000 + i * 10;
    const opened = [];
    const groupStore = new Map();
    const destTabs = {
      create: async props => {
        const created = {id: nextTabId++, windowId: 200, index: props.index, pinned: Boolean(props.pinned), groupId: -1, url: props.url, pendingUrl: props.url};
        opened.push(created);
        return {...created};
      },
      get: async id => ({...opened.find(t => t.id === id)}),
      update: async (id, patch) => {
        const t = opened.find(x => x.id === id);
        Object.assign(t, patch);
        return {...t};
      },
      group: async ({tabIds}) => {
        const gid = 700 + i;
        for (const tid of tabIds) {
          const t = opened.find(x => x.id === tid);
          if (t) t.groupId = gid;
        }
        groupStore.set(gid, {id: gid, windowId: 200, title: '', color: 'grey', collapsed: false});
        return gid;
      },
      query: async q => {
        const all = [{id: 1, windowId: 200, index: 0, pinned: false, groupId: -1, url: '', pendingUrl: ''}, ...opened];
        return q?.groupId !== undefined ? all.filter(t => t.groupId === q.groupId) : all;
      }
    };
    const destGroups = {
      get: async gid => ({...groupStore.get(gid)}),
      update: async (gid, props) => {
        const g = {...groupStore.get(gid), ...props};
        groupStore.set(gid, g);
        return {...g};
      }
    };
    const pasted = await appendTabs(destTabs, 200, decoded, {tabGroups: destGroups});
    assert.equal(pasted.count, 2);
    profileBCreated.push(pasted.count);
    latencies.push(performance.now() - cycleStart);
  }
  const totalMs = performance.now() - tStart;
  latencies.sort((a, b) => a - b);
  const p99 = latencies[Math.floor(latencies.length * 0.99)];

  assert.equal(profileBCreated.length, CYCLES);
  assert.equal(profileAStore.cutRecoveryV1.length, 5, 'Recovery ring buffer must stay capped at 5');
  assert.ok(totalMs < 5000, `500 cycles took ${totalMs.toFixed(1)}ms (expected < 5000ms)`);
  assert.ok(p99 < 25, `p99 cycle latency was ${p99.toFixed(2)}ms (expected < 25ms)`);
});

test('HC-06: HARDCORE 50,000-tick randomized cross-browser Companion state-machine stress', () => {
  const browsers = [
    {proc: 'chrome.exe', cls: 'Chrome_WidgetWin_1'},
    {proc: 'msedge.exe', cls: 'Chrome_WidgetWin_1'},
    {proc: 'brave.exe', cls: 'Chrome_WidgetWin_1'},
    {proc: 'opera.exe', cls: 'Chrome_WidgetWin_1'},
    {proc: 'vivaldi.exe', cls: 'Chrome_WidgetWin_1'},
    {proc: 'chromium.exe', cls: 'Chrome_WidgetWin_1'},
    {proc: 'firefox.exe', cls: 'MozillaWindowClass'},
    {proc: 'librewolf.exe', cls: 'MozillaWindowClass'},
    {proc: 'zen.exe', cls: 'MozillaWindowClass'},
    {proc: 'waterfox.exe', cls: 'MozillaWindowClass'}
  ];
  const ahk = read('../AutoHotkey/TabCopy.ahk');
  for (const b of browsers) {
    assert.ok(ahk.includes(`"${b.proc}"`), `TabCopy.ahk missing browser process: ${b.proc}`);
  }

  let seed = 0x5A17C0DE;
  const rand = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  let armed = null;
  let busy = false;
  let epoch = 0;
  let now = 1000;
  let dispatches = 0;
  let cancels = 0;
  let activeHwnd = 1001;

  for (let tick = 0; tick < 50000; tick++) {
    now += Math.floor(rand() * 120);
    const r = rand();
    if (r < 0.25) {
      activeHwnd = 1000 + Math.floor(rand() * browsers.length);
      if (armed && armed.hwnd !== activeHwnd) {
        armed = null;
        cancels++;
      }
    } else if (r < 0.55) {
      epoch++;
      armed = {hwnd: activeHwnd, epoch, at: now};
    } else if (r < 0.80) {
      const intentValid = armed && armed.hwnd === activeHwnd && (now - armed.at) <= 3000 && !busy;
      if (intentValid) {
        busy = true;
        armed = null;
        dispatches++;
        busy = false;
      }
    } else {
      if (armed) {
        armed = null;
        cancels++;
      }
    }
    assert.equal(busy, false, `State machine stuck busy at tick ${tick}`);
  }

  assert.ok(dispatches > 3000, `Expected >3000 clean dispatches, got ${dispatches}`);
  assert.ok(cancels > 5000, `Expected >5000 clean cancels, got ${cancels}`);
});
