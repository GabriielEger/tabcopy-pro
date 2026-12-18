import test from 'node:test';
import assert from 'node:assert/strict';
import {captureExportSnapshot, exportableURL} from '../Extension/export-snapshot.js';
import {formatExport} from '../Extension/export-formats.js';

function mockApi({windows, tabs, groups = new Map()}) {
  return {
    windows: {
      get: async id => windows.find(w => w.id === id),
      getAll: async () => windows.map(w => ({...w, tabs: tabs.filter(t => t.windowId === w.id)}))
    },
    tabs: {
      query: async q => tabs.filter(t =>
        (q.windowId === undefined || t.windowId === q.windowId) &&
        (!q.highlighted || t.highlighted) &&
        (!q.active || t.active) &&
        (q.groupId === undefined || t.groupId === q.groupId)
      )
    },
    tabGroups: {
      get: async id => groups.get(id)
    }
  };
}

test('PRO-E01: scopes exact, homonym groups stay distinct, ungrouped active falls back explicitly, all windows excludes incognito', async () => {
  const groups = new Map([
    [10, {id: 10, title: 'Pesquisa', color: 'blue', collapsed: false}],
    [20, {id: 20, title: 'Pesquisa', color: 'red', collapsed: true}]
  ]);
  const windows = [
    {id: 1, type: 'normal', incognito: false},
    {id: 2, type: 'normal', incognito: false},
    {id: 3, type: 'normal', incognito: true}
  ];
  const badScheme = 'javascript' + ':alert(1)';
  const tabs = [
    {id: 101, windowId: 1, index: 0, url: 'https://a.example/', title: 'A', highlighted: true, active: true, pinned: true, groupId: 10},
    {id: 102, windowId: 1, index: 1, url: 'https://b.example/', title: 'B', highlighted: false, active: false, pinned: false, groupId: 10},
    {id: 103, windowId: 1, index: 2, url: 'https://c.example/', title: 'C', highlighted: true, active: false, pinned: false, groupId: 20},
    {id: 104, windowId: 1, index: 3, url: badScheme, title: 'Bad', highlighted: true, active: false, pinned: false, groupId: -1},
    {id: 201, windowId: 2, index: 0, url: 'https://d.example/', title: 'D', highlighted: false, active: true, pinned: false, groupId: -1},
    {id: 301, windowId: 3, index: 0, url: 'https://secret.example/', title: 'Secret', highlighted: true, active: true, pinned: false, groupId: -1}
  ];
  const api = mockApi({windows, tabs, groups});

  const sel = await captureExportSnapshot(api, 1, 'selected');
  assert.equal(sel.totalTabs, 2);
  assert.equal(sel.skipped, 1);
  assert.equal(sel.totalGroups, 2);
  assert.deepEqual(sel.windows[0].groups.map(g => g.ref), ['g1', 'g2']);

  const grp = await captureExportSnapshot(api, 1, 'group');
  assert.equal(grp.totalTabs, 2);
  assert.deepEqual(grp.windows[0].tabs.map(t => t.url), ['https://a.example/', 'https://b.example/']);
  assert.equal(grp.fallbackReason, null);

  const ungrouped = await captureExportSnapshot(api, 2, 'group');
  assert.equal(ungrouped.totalTabs, 1);
  assert.equal(ungrouped.fallbackReason, 'active-ungrouped');

  const all = await captureExportSnapshot(api, 2, 'all');
  assert.equal(all.totalWindows, 2);
  assert.equal(all.windows[0].label, 'Janela atual');
  assert.equal(all.windows[1].label, 'Janela 2');
  assert.equal(all.windows.flatMap(w => w.tabs).some(t => t.url.includes('secret')), false);
});

test('PRO-E02/E03/E07: formats handle Markdown parens, CSV formula injection, JSON PRO v1 without real IDs, dedup and sort opt-in', () => {
  assert.equal(exportableURL('https://' + 'user:pass' + '@a.example/'), false);
  assert.equal(exportableURL('https://a.example/a_(b)#frag'), true);

  const snapshot = {
    scope: 'window',
    fallbackReason: null,
    totalTabs: 3,
    totalGroups: 1,
    totalWindows: 1,
    skipped: 0,
    windows: [{
      label: 'Janela atual',
      groups: [{ref: 'g1', title: '=CMD()', color: 'blue', collapsed: false}],
      tabs: [
        {url: 'https://z.example/a_(b)', title: '[Docs] =SUM(A1)', pinned: true, groupRef: 'g1', groupTitle: '=CMD()'},
        {url: 'https://a.example/', title: 'Alpha, "Beta"', pinned: false, groupRef: null, groupTitle: ''},
        {url: 'https://a.example/', title: 'Alpha Dup', pinned: false, groupRef: null, groupTitle: ''}
      ]
    }]
  };

  // Default keeps duplicates and visual order
  const md = formatExport(snapshot, {format: 'markdown'});
  assert.equal(md.count, 3);
  assert.equal(md.removedDuplicates, 0);
  assert.match(md.text, /- \[\\\[Docs\\\] =SUM\(A1\)\]\(<https:\/\/z\.example\/a_\(b\)>\)/);

  // CSV escapes quotes, commas, and prefixes formula-injection cells
  const csv = formatExport(snapshot, {format: 'csv'});
  assert.match(csv.text, /^window,group,pinned,title,url\n/);
  assert.match(csv.text, /'=CMD\(\)/);
  assert.match(csv.text, /"Alpha, ""Beta"""/);

  // JSON PRO v1 has schema, version 1, local refs only, never TABCOPY:: or real IDs
  const json = formatExport(snapshot, {format: 'json', dedup: true, sort: 'title'});
  assert.equal(json.count, 2);
  assert.equal(json.removedDuplicates, 1);
  assert.doesNotMatch(json.text, /TABCOPY::/);
  const parsed = JSON.parse(json.text);
  assert.equal(parsed.schema, 'tabcopy-export');
  assert.equal(parsed.version, 1);
  assert.deepEqual(parsed.windows[0].tabs.map(t => t.url), ['https://z.example/a_(b)', 'https://a.example/']);
});

test('PRO-X01: background export-preview and export-copy preserve pendingMove and never mutate tabs', async () => {
  let clip = '', open = false, onMessage;
  const storage = {pendingMove: {id: 'legacy-1', windowId: 1, expires: Date.now() + 60000, tabs: [{url: 'https://keep.example/'}]}};
  const tabs = [
    {id: 1, windowId: 1, index: 0, url: 'https://one.example/', title: 'One', highlighted: true, active: true, pinned: false, groupId: -1},
    {id: 2, windowId: 1, index: 1, url: 'https://two.example/', title: 'Two', highlighted: true, active: false, pinned: false, groupId: -1}
  ];
  const area = {get: async k => ({[k]: structuredClone(storage[k])}), set: async x => Object.assign(storage, structuredClone(x)), remove: async k => delete storage[k]};
  globalThis.chrome = {
    extension: {isAllowedFileSchemeAccess: async () => true},
    storage: {session: area, local: area},
    windows: {get: async id => ({id, type: 'normal', incognito: false}), getAll: async () => [{id: 1, type: 'normal', incognito: false, tabs}]},
    runtime: {
      id: 'mock',
      getURL: s => 'chrome-extension://mock/' + s,
      getContexts: async () => (open ? [{}] : []),
      sendMessage: async m => { if (m.operation === 'write') clip = m.text; return {ok: true, text: clip}; },
      onMessage: {addListener: f => (onMessage = f)}
    },
    offscreen: {createDocument: async () => (open = true), closeDocument: async () => (open = false)},
    tabs: {query: async q => tabs.filter(t => t.windowId === q.windowId && (!q.highlighted || t.highlighted)), remove: async () => assert.fail('export must never remove tabs')},
    action: {setBadgeBackgroundColor: async () => {}, setBadgeText: async () => {}, setTitle: async () => {}},
    commands: {onCommand: {addListener: () => {}}}
  };
  try {
    await import('../Extension/background.js?proExportTest');
    const sender = {id: 'mock', url: 'chrome-extension://mock/popup.html'};
    const send = msg => new Promise(resolve => assert.equal(onMessage({target: 'worker', ...msg}, sender, resolve), true));

    const prev = await send({operation: 'export-preview', windowId: 1, options: {scope: 'selected', format: 'markdown'}});
    assert.equal(prev.ok, true);
    assert.equal(prev.count, 2);
    assert.equal(clip, ''); // preview does not touch clipboard

    const copied = await send({operation: 'export-copy', windowId: 1, options: {scope: 'selected', format: 'url'}});
    assert.equal(copied.ok, true);
    assert.equal(clip, 'https://one.example/\nhttps://two.example/');
    assert.equal(storage.pendingMove.id, 'legacy-1'); // pendingMove untouched
  } finally {
    delete globalThis.chrome;
  }
});
