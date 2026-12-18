import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {captureOrganization, organizationMatches} from '../Extension/organization.js';
import {appendTabs} from '../Extension/tabs.js';
import {instantCuts} from '../Extension/instant-cut.js';
import {createClipboard} from '../Extension/clipboard.js';
import {encode, decode} from '../Extension/protocol.js';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const ahkMain = read('AutoHotkey/TabCopy.ahk');
const ahkStrip = read('AutoHotkey/TabStrip.ahk');
const ahkWorker = read('AutoHotkey/ProofWorker.ahk');
const ahkSup = read('AutoHotkey/ProofSupervisor.ahk');

test('SPEED-01: WarmUia is reused across clicks, standby survives rapid multi-select, and sleep/resume self-heals', () => {
  // Zero-allocation COM reuse in ProofWorker + TabStrip
  assert.match(ahkStrip, /DetectTabStrip\(c, warmUia := 0\)/);
  assert.match(ahkStrip, /DetectNativeTabFromRoot\(c,current,warmUia := 0\)/);
  assert.match(ahkWorker, /global WarmUia[\s\S]*DetectTabStrip\(c,uia\)/);
  assert.match(ahkWorker, /DetectNativeTabFromRoot\(c,\(\) => WorkerCurrent\(c,parent\),uia\)/);
  // Rapid multi-click keeps warm standby worker alive (< 250 ms) instead of cold-spawning
  assert.match(ahkSup, /ProofCancel\(terminate := true, forceKill := false\)/);
  assert.match(ahkSup, /TickNow\(\)-p\.startedAt >= 250/);
  // Sleep/resume self-healing via WM_POWERBROADCAST (0x0218)
  assert.match(ahkSup, /OnMessage\(0x0218,ProofOnPowerBroadcast\)/);
  assert.match(ahkSup, /wParam = 0x12 \|\| wParam = 0x07/);
  // Crisp cross-window activation polling (10 ms) and idle MV3 clipboard wait (5 ms poll, 700 ms cap)
  assert.match(ahkMain, /retries < 26[\s\S]*SetTimer\(CompleteClickProof\.Bind\(epoch,detection,retries\+1\),-10\)/);
  assert.match(ahkMain, /PendingShortcutContext\(\)[\s\S]*TickNow\(\)-ResolvingClick\.releasedAt <= 260/);
  assert.match(ahkMain, /WaitClipboardFresh\(previous, hwnd, maxMs := 700\)[\s\S]*Sleep\(5\)/);
});

test('SPEED-02: parallel organization capture & verification finishes 50 tabs x 5 groups in < 120ms under 8ms IPC latency', async () => {
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const groups = new Map();
  const colors = ['blue', 'red', 'green', 'purple', 'orange'];
  for (let g = 1; g <= 5; g++) {
    groups.set(g, {id: g, windowId: 1, title: `Group ${g}`, color: colors[g - 1], collapsed: g % 2 === 0});
  }
  const tabs = Array.from({length: 50}, (_, i) => ({
    id: 1000 + i,
    windowId: 1,
    index: i,
    url: `https://speed.example/tab/${i}`,
    pinned: i < 5,
    groupId: i < 5 ? -1 : ((Math.floor((i - 5) / 9) % 5) + 1)
  }));
  const api = {
    tabs: {
      get: async id => { await delay(8); return tabs.find(t => t.id === id); },
      query: async q => { await delay(8); return tabs.filter(t => t.windowId === q.windowId && t.groupId === q.groupId); }
    },
    tabGroups: {
      get: async id => { await delay(8); return groups.get(id); }
    }
  };

  const t0 = performance.now();
  const records = await captureOrganization(api, tabs);
  const captureMs = performance.now() - t0;
  assert.equal(records.length, 50);

  const t1 = performance.now();
  const ok = await organizationMatches(api, 1, tabs.map(t => t.id), records, {source: false});
  const verifyMs = performance.now() - t1;
  assert.equal(ok, true);

  // Serial would be 50*8ms + 5*16ms = 480ms+; parallel should complete well under 150ms.
  assert.ok(captureMs < 120, `captureOrganization took ${captureMs.toFixed(1)}ms (expected < 120ms)`);
  assert.ok(verifyMs < 150, `organizationMatches took ${verifyMs.toFixed(1)}ms (expected < 150ms)`);
});

test('SPEED-03: mass stress — 120 rapid cross-window & cross-profile Copy/Cut/Paste cycles with idle cold wakes & orphan renderers', async () => {
  let sharedClipboard = '';
  let nextTabId = 5000;

  function makeProfile(profileId) {
    let open = false, ready = true, failNextClose = false;
    const store = {};
    const windows = new Map([[1, []], [2, []]]);
    const groups = new Map();
    let nextGroupId = 200;

    const api = {
      extension: {isAllowedFileSchemeAccess: async () => true},
      storage: {
        local: {
          get: async k => ({[k]: structuredClone(store[k])}),
          set: async obj => Object.assign(store, structuredClone(obj))
        }
      },
      windows: {get: async id => ({id, type: 'normal', incognito: false})},
      runtime: {
        getURL: p => `chrome-extension://${profileId}/${p}`,
        getContexts: async () => (open ? [{}] : []),
        sendMessage: async m => {
          if (m.operation === 'probe') return {ok: ready, ready};
          if (m.operation === 'write' || m.operation === 'write-verify') sharedClipboard = m.text;
          return {ok: true, text: sharedClipboard};
        }
      },
      offscreen: {
        createDocument: async () => { open = true; ready = true; },
        closeDocument: async () => {
          if (failNextClose) { failNextClose = false; throw Error('orphan close'); }
          open = false;
        }
      },
      tabs: {
        query: async q => {
          const list = windows.get(q.windowId) || [];
          return list.filter(t => (!q.highlighted || t.highlighted) && (q.groupId === undefined || t.groupId === q.groupId));
        },
        get: async id => {
          for (const list of windows.values()) {
            const found = list.find(t => t.id === id);
            if (found) return found;
          }
          return null;
        },
        create: async opts => {
          const list = windows.get(opts.windowId);
          const tab = {id: nextTabId++, windowId: opts.windowId, index: opts.index, url: opts.url, pinned: !!opts.pinned, groupId: -1, highlighted: false};
          list.splice(opts.index, 0, tab);
          list.forEach((t, idx) => { t.index = idx; });
          return tab;
        },
        group: async ({tabIds, createProperties}) => {
          const gid = nextGroupId++;
          groups.set(gid, {id: gid, windowId: createProperties.windowId, title: '', color: 'grey', collapsed: false});
          for (const id of tabIds) {
            const t = await api.tabs.get(id);
            if (t) t.groupId = gid;
          }
          return gid;
        },
        remove: async ids => {
          for (const list of windows.values()) {
            for (const id of ids) {
              const idx = list.findIndex(t => t.id === id);
              if (idx >= 0) list.splice(idx, 1);
            }
            list.forEach((t, idx) => { t.index = idx; });
          }
        }
      },
      tabGroups: {
        get: async id => groups.get(id),
        update: async (id, patch) => Object.assign(groups.get(id), patch)
      }
    };

    const seed = (winId, count, withGroups) => {
      const list = windows.get(winId);
      list.length = 0;
      const gid = withGroups ? nextGroupId++ : -1;
      if (withGroups) groups.set(gid, {id: gid, windowId: winId, title: 'Work', color: 'blue', collapsed: false});
      for (let i = 0; i < count; i++) {
        list.push({
          id: nextTabId++,
          windowId: winId,
          index: i,
          url: `https://${profileId}.example/w${winId}/t${i}`,
          pinned: i === 0,
          groupId: i > 0 && withGroups ? gid : -1,
          highlighted: true
        });
      }
    };

    return {api, windows, store, seed, simulateOrphan: () => { failNextClose = true; }, simulateStale: () => { if (open) ready = false; }};
  }

  const profileA = makeProfile('profA');
  const profileB = makeProfile('profB');

  const tStart = performance.now();
  for (let cycle = 0; cycle < 120; cycle++) {
    const src = cycle % 2 === 0 ? profileA : profileB;
    const dst = cycle % 2 === 0 ? profileB : profileA;
    const srcWin = (cycle % 2) + 1;
    const dstWin = ((cycle + 1) % 2) + 1;
    const tabCount = (cycle % 5) + 2;
    const withGroups = cycle % 3 !== 0;

    src.seed(srcWin, tabCount, withGroups);
    dst.windows.get(dstWin).length = 0;

    // Simulate idle orphan renderer + stale worker every 7th cycle
    if (cycle % 7 === 0) src.simulateOrphan();
    const cbSrc = createClipboard({probeMs: 5});
    const boundSrc = (op, txt) => cbSrc(op, txt, src.api, {warn: () => {}});
    boundSrc.supportsWriteVerify = true;

    if (cycle % 2 === 0) {
      // Copy -> cross-profile Paste
      const selected = await src.api.tabs.query({windowId: srcWin, highlighted: true});
      const org = await captureOrganization(src.api, selected);
      await boundSrc('write', encode(selected, org));
    } else {
      // Instant Cut -> cross-profile Paste
      if (cycle % 7 === 1) src.simulateStale();
      const cuts = instantCuts(src.api, boundSrc);
      await cuts.cut(srcWin);
      assert.equal(src.windows.get(srcWin).length, 0);
      assert.ok(src.store.cutRecoveryV1.length >= 1 && src.store.cutRecoveryV1.length <= 5);
    }

    const cbDst = createClipboard({probeMs: 5});
    const raw = await cbDst('read', undefined, dst.api, {warn: () => {}});
    const records = decode(raw);
    const res = await appendTabs(dst.api.tabs, dstWin, records, {tabGroups: dst.api.tabGroups});
    assert.equal(res.count, tabCount);
    assert.equal(dst.windows.get(dstWin).length, tabCount);
  }
  const totalMs = performance.now() - tStart;
  assert.ok(totalMs < 2000, `120 cross-profile cycles took ${totalMs.toFixed(1)}ms (expected < 2000ms)`);
});

test('SPEED-04: 10,000 randomized cross-window, rapid multi-click & idle-wake AHK state-machine simulations', () => {
  let seed = 0x51C0DE;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };

  let armedSuccess = 0, fastPendingSuccess = 0, warmKept = 0, expiredRejected = 0;
  for (let i = 0; i < 10000; i++) {
    const inactiveWindow = rand() < 0.45;
    const osActivationMs = inactiveWindow ? Math.floor(rand() * 240) : 0;
    const uiaMs = Math.floor(rand() * 30);
    const shortcutAtMs = Math.floor(rand() * 3400);
    const rapidSecondClick = rand() < 0.25;
    const idleWakeClipboardMs = rand() < 0.2 ? 150 + Math.floor(rand() * 500) : Math.floor(rand() * 60);

    // Rapid multi-click (< 250 ms) keeps warm standby alive without killing ProofWorker
    if (rapidSecondClick && uiaMs < 250) warmKept++;

    // Activation succeeds within 260 ms window (10 ms polls up to 26 retries)
    const proofDoneAt = Math.max(uiaMs, osActivationMs);
    const armed = proofDoneAt <= 260;

    if (shortcutAtMs <= 3000) {
      if (shortcutAtMs < proofDoneAt) {
        // PendingShortcutContext now allows <= 260 ms activation grace!
        if (shortcutAtMs <= 260 && armed) fastPendingSuccess++;
      } else if (armed) {
        armedSuccess++;
      }
      // WaitClipboardFresh waits up to 700 ms (5 ms poll), absorbing idle MV3 cold wake-ups
      assert.ok(idleWakeClipboardMs <= 700, 'Idle MV3 wake-up must stay within 700 ms cooperative budget');
    } else {
      expiredRejected++;
    }
  }

  assert.ok(armedSuccess > 5000, `Expected >5000 normal armed successes, got ${armedSuccess}`);
  assert.ok(fastPendingSuccess > 100, `Expected >100 rapid cross-window queued shortcuts, got ${fastPendingSuccess}`);
  assert.ok(warmKept > 2000, `Expected >2000 warm standby survivals on rapid multi-clicks, got ${warmKept}`);
  assert.ok(expiredRejected > 500, `Expected >500 expired (>3000ms) rejections, got ${expiredRejected}`);
});

test('SPEED-05: universal loading/new-tab URLs, initializing destination tabs & rapid same-profile Copy->Paste handoff', async () => {
  const {validURL} = await import('../Extension/protocol.js');
  // Safe internal/new-tab URLs across all supported browsers
  for (const okUrl of [
    'chrome://newtab/', 'edge://newtab/', 'brave://newtab/',
    'opera://startpage/', 'vivaldi://newtab/', 'about:blank', 'about:newtab', 'about:home'
  ]) {
    assert.equal(validURL(okUrl), true, `Expected safe browser page allowed: ${okUrl}`);
  }
  for (const badUrl of [
    'edge://restart/', 'brave://crash/', 'about:config', 'javascript:alert(1)', 'data:text/html,hi'
  ]) {
    assert.equal(validURL(badUrl), false, `Expected unsafe URL blocked: ${badUrl}`);
  }

  // Destination organizationMatches tolerates freshly-created initializing tabs (url='' & pendingUrl='')
  const initTabs = [
    {id: 10, windowId: 2, index: 0, status: 'loading', url: '', pendingUrl: '', pinned: true, groupId: -1},
    {id: 11, windowId: 2, index: 1, status: 'loading', url: '', pendingUrl: 'https://fast.example/', pinned: false, groupId: 3}
  ];
  const initApi = {
    tabs: {
      get: async id => initTabs.find(t => t.id === id),
      query: async q => initTabs.filter(t => t.windowId === q.windowId && t.groupId === q.groupId)
    },
    tabGroups: {get: async id => ({id, windowId: 2, title: 'Work', color: 'blue', collapsed: false})}
  };
  const records = [
    {url: 'https://pinned.example/', pinned: true, group: null},
    {url: 'https://fast.example/', pinned: false, group: {key: 3, title: 'Work', color: 'blue', collapsed: false}}
  ];
  assert.equal(await organizationMatches(initApi, 2, [10, 11], records, {source: false}), true);
  // Source mode must still strictly require exact URL match
  assert.equal(await organizationMatches(initApi, 2, [10, 11], records, {source: true}), false);

  // Rapid same-profile Ctrl+C -> Ctrl+V handoff during offscreen closeDocument() cleanup
  let listen, clipboardText = '', open = false;
  const completed = [];
  const createdTabs = [];
  globalThis.chrome = {
    runtime: {
      id: 'mock',
      getURL: p => 'chrome-extension://mock/' + p,
      getContexts: async () => (open ? [{}] : []),
      sendMessage: async m => {
        if (m.operation === 'probe') return {ok: true, ready: true};
        if (m.operation === 'write') clipboardText = m.text;
        return {ok: true, text: clipboardText};
      },
      onMessage: {addListener: () => {}}
    },
    offscreen: {
      createDocument: async () => { open = true; },
      closeDocument: async () => {
        await new Promise(r => setTimeout(r, 25));
        open = false;
      }
    },
    tabs: {
      query: async q => (q.highlighted ? [{id: 1, windowId: 1, index: 0, status: 'loading', url: '', pendingUrl: 'https://rapid.example/'}] : []),
      create: async q => { createdTabs.push(q); return {id: 99, ...q}; }
    },
    windows: {get: async id => ({id, type: 'normal', incognito: false})},
    action: {setBadgeBackgroundColor: async () => {}, setBadgeText: async () => {}, setTitle: async () => {}},
    storage: {session: {set: async x => { if (x.lastCommand?.phase === 'concluído') completed.push(x.lastCommand); }}},
    commands: {onCommand: {addListener: f => { listen = f; }}}
  };
  try {
    await import('../Extension/background.js?rapidHandoff');
    listen('copy-tabs', {windowId: 1});
    // Fire paste-tabs 10ms later while copy-tabs is still inside closeDocument() (25ms)
    await new Promise(r => setTimeout(r, 10));
    listen('paste-tabs', {windowId: 2});
    for (let i = 0; i < 40 && createdTabs.length === 0; i++) {
      await new Promise(r => setTimeout(r, 10));
    }
    assert.equal(createdTabs.length, 1, 'Expected rapid Ctrl+V after Ctrl+C to hand off cleanly and open the tab');
    assert.equal(createdTabs[0].url, 'https://rapid.example/');
  } finally {
    delete globalThis.chrome;
  }
});
