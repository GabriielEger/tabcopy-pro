import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  createWorkspacesStore,
  workspaceToJsonExport,
  WORKSPACES_KEY,
  MAX_WORKSPACES
} from '../Extension/workspaces.js';
import {parseImportText} from '../Extension/import-parser.js';
import {SUPPORTED_LANGS, getDictionary} from '../Extension/i18n.js';

const TEST_ORIGIN = 'https://example.com';
const tabUrl = slug => `${TEST_ORIGIN}/${slug}`;

function createMockBrowserEnv(initialTabs = [], initialGroups = []) {
  const storage = {};
  let nextTabId = 100;
  let nextGroupId = 50;
  let tabs = initialTabs.map(t => ({...t}));
  const groups = new Map(initialGroups.map(g => [g.id, {...g}]));

  const api = {
    storage: {
      local: {
        get: async key => {
          if (typeof key === 'string') return {[key]: storage[key]};
          return {...storage};
        },
        set: async obj => { Object.assign(storage, obj); }
      }
    },
    tabs: {
      query: async q => tabs.filter(t => (q.windowId === undefined || t.windowId === q.windowId) && (q.groupId === undefined || t.groupId === q.groupId) && (!q.highlighted || t.highlighted)),
      create: async opts => {
        const tab = {
          id: nextTabId++,
          windowId: opts.windowId,
          url: opts.url,
          title: opts.url,
          pinned: Boolean(opts.pinned),
          groupId: -1,
          incognito: false,
          index: opts.index ?? tabs.length
        };
        tabs.splice(tab.index, 0, tab);
        tabs.forEach((t, idx) => { t.index = idx; });
        return {...tab};
      },
      get: async id => {
        const found = tabs.find(t => t.id === id);
        if (!found) throw Error('Tab not found');
        return {...found};
      },
      group: async ({tabIds, createProperties}) => {
        const gid = nextGroupId++;
        groups.set(gid, {id: gid, windowId: createProperties?.windowId ?? 1, title: '', color: 'grey', collapsed: false});
        for (const id of tabIds) {
          const t = tabs.find(x => x.id === id);
          if (t) t.groupId = gid;
        }
        return gid;
      }
    },
    tabGroups: {
      get: async id => {
        const g = groups.get(id);
        if (!g) throw Error('Group not found');
        return {...g};
      },
      update: async (id, props) => {
        const g = groups.get(id) || {id};
        Object.assign(g, props);
        groups.set(id, g);
        return {...g};
      }
    },
    extension: {isAllowedFileSchemeAccess: async () => true}
  };

  return {
    api,
    storage,
    getTabs: () => tabs,
    getGroups: () => [...groups.values()],
    clearTabs: () => { tabs = []; }
  };
}

test('TST-009a: save & restore workspace with 8 tabs, 2 colored groups, and 2 pinned tabs; JSON roundtrip works', async () => {
  const initialGroups = [
    {id: 10, windowId: 1, title: 'Docs', color: 'blue', collapsed: false},
    {id: 20, windowId: 1, title: 'Reviews', color: 'purple', collapsed: true}
  ];
  const initialTabs = [
    {id: 1, windowId: 1, index: 0, url: tabUrl('pin-1'), title: 'Pin 1', pinned: true, groupId: -1, incognito: false},
    {id: 2, windowId: 1, index: 1, url: tabUrl('pin-2'), title: 'Pin 2', pinned: true, groupId: -1, incognito: false},
    {id: 3, windowId: 1, index: 2, url: tabUrl('doc-1'), title: 'Doc 1', pinned: false, groupId: 10, incognito: false},
    {id: 4, windowId: 1, index: 3, url: tabUrl('doc-2'), title: 'Doc 2', pinned: false, groupId: 10, incognito: false},
    {id: 5, windowId: 1, index: 4, url: tabUrl('doc-3'), title: 'Doc 3', pinned: false, groupId: 10, incognito: false},
    {id: 6, windowId: 1, index: 5, url: tabUrl('pr-1'), title: 'PR 1', pinned: false, groupId: 20, incognito: false},
    {id: 7, windowId: 1, index: 6, url: tabUrl('pr-2'), title: 'PR 2', pinned: false, groupId: 20, incognito: false},
    {id: 8, windowId: 1, index: 7, url: tabUrl('plain'), title: 'Plain', pinned: false, groupId: -1, incognito: false}
  ];

  const env = createMockBrowserEnv(initialTabs, initialGroups);
  env.storage.cutRecoveryV1 = [{id: 'keep-me'}];
  const store = createWorkspacesStore(env.api);

  const saved = await store.save(1, {name: 'Sprint Q1', scope: 'window'});
  assert.equal(saved.count, 8);
  assert.equal(saved.groupCount, 2);
  assert.equal(saved.pinnedCount, 2);
  assert.equal(saved.workspace.name, 'Sprint Q1');
  assert.deepEqual(env.storage.cutRecoveryV1, [{id: 'keep-me'}]);

  // JSON export roundtrips cleanly through import-parser
  const jsonText = workspaceToJsonExport(saved.workspace);
  const reparsed = parseImportText(jsonText);
  assert.equal(reparsed.count, 8);
  assert.equal(reparsed.groupCount, 2);

  // Close all tabs and restore workspace
  env.clearTabs();
  const restored = await store.restore(1, saved.workspace.id);
  assert.equal(restored.count, 8);
  assert.equal(restored.groupCount, 2);

  const nowTabs = env.getTabs();
  assert.equal(nowTabs.length, 8);
  assert.equal(nowTabs.filter(t => t.pinned).length, 2);
  const newGroupIds = new Set(nowTabs.map(t => t.groupId).filter(id => id >= 0));
  assert.equal(newGroupIds.size, 2);

  // Delete removes only the targeted workspace
  await store.remove(saved.workspace.id);
  assert.equal((await store.list()).length, 0);
});

test('TST-009b: fail-closed enforcement of 30-workspace cap and 4 MB UTF-8 quota', async () => {
  const oneTab = [{id: 1, windowId: 1, index: 0, url: TEST_ORIGIN, title: 'Example', pinned: false, groupId: -1, incognito: false}];
  const env = createMockBrowserEnv(oneTab);
  const store = createWorkspacesStore(env.api);

  // Seed 30 workspaces -> 31st save fails closed with workspace_limit
  env.storage[WORKSPACES_KEY] = Array.from({length: MAX_WORKSPACES}, (_, i) => ({
    id: `ws-${i}`, name: `WS ${i}`, savedAt: Date.now(), tabCount: 1, groupCount: 0, pinnedCount: 0,
    records: [{url: TEST_ORIGIN, pinned: false, group: null}]
  }));
  await assert.rejects(() => store.save(1, {name: 'Overflow'}), err => err.code === 'workspace_limit');
  assert.equal(env.storage[WORKSPACES_KEY].length, MAX_WORKSPACES);

  // Seed 1 huge workspace near 4 MB -> next save fails closed with workspace_quota
  env.storage[WORKSPACES_KEY] = [{
    id: 'ws-big', name: 'Big', savedAt: Date.now(), tabCount: 1, groupCount: 0, pinnedCount: 0,
    records: [{url: TEST_ORIGIN, title: 'x'.repeat(4 * 1024 * 1024 - 100), pinned: false, group: null}]
  }];
  await assert.rejects(() => store.save(1, {name: 'QuotaHit'}), err => err.code === 'workspace_quota');
  assert.equal(env.storage[WORKSPACES_KEY].length, 1);
});

test('TST-009c & OBJ-001: popup.css 4-tab layout reflows to 2x2 <=380px and all 10 locales define 22 PKG-004 keys', () => {
  const css = fs.readFileSync(new URL('../Extension/popup.css', import.meta.url), 'utf8');
  const html = fs.readFileSync(new URL('../Extension/popup.html', import.meta.url), 'utf8');

  assert.match(css, /grid-template-columns:\s*repeat\(4,\s*1fr\)/);
  assert.match(css, /@media\s*\(max-width:\s*380px\)[\s\S]*grid-template-columns:\s*repeat\(2,\s*1fr\)/);
  assert.match(html, /id="tab-workspaces"[^>]*role="tab"[^>]*aria-controls="panel-workspaces"/);
  assert.match(html, /id="workspace-undo"[^>]*role="alert"/);

  const keys = [
    'tabWorkspaces', 'wsTitle', 'wsNamePlaceholder', 'wsSaveBtn', 'wsEmpty',
    'wsIdle', 'wsSaving', 'wsRestoring', 'wsRestoreBtn', 'wsExportJsonBtn',
    'wsDeleteBtn', 'wsPendingDelete', 'wsDeleteCanceled', 'wsSavedOp',
    'wsRestoredOp', 'wsDeletedOp', 'wsExportedJson', 'wsPinnedCount',
    'err_workspace_limit', 'err_workspace_quota', 'err_workspace_empty', 'err_workspace_not_found'
  ];
  for (const lang of SUPPORTED_LANGS) {
    const dict = getDictionary(lang);
    for (const key of keys) {
      assert.equal(typeof dict[key], 'string', `Missing ${key} in ${lang}`);
      assert.ok(dict[key].length > 0, `Empty ${key} in ${lang}`);
    }
  }
});
