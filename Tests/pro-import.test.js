import test from 'node:test';
import assert from 'node:assert/strict';
import {parseImportText, isImportableUrl} from '../Extension/import-parser.js';
import {formatExport} from '../Extension/export-formats.js';

test('PRO-I01: parses plain URLs, Title+URL, 2-line Title/URL, Markdown links and [Group]/# Group blocks', () => {
  const input = [
    '[Trabalho]',
    'https://alpha.example/one',
    'Docs — https://beta.example/docs',
    '- [GitHub Repo](https://gamma.example/repo)',
    '',
    '# Estudos',
    'Artigo Interessante',
    'https://delta.example/article'
  ].join('\n');

  const res = parseImportText(input);
  assert.equal(res.ok, true);
  assert.equal(res.count, 4);
  assert.equal(res.groupCount, 2);
  assert.equal(res.errorCount, 0);
  assert.equal(res.records[0].group.title, 'Trabalho');
  assert.equal(res.records[2].url, 'https://gamma.example/repo');
  assert.equal(res.records[3].group.title, 'Estudos');
  assert.equal(res.records[3].url, 'https://delta.example/article');
});

test('PRO-I02: roundtrip JSON PRO v1 preserves groups, colors, collapsed state and pinned tabs', () => {
  const snapshot = {
    scope: 'window',
    windows: [{
      label: 'Janela 1',
      groups: [{ref: 'g1', title: 'Dev', color: 'purple', collapsed: true}],
      tabs: [
        {url: 'https://pin.example/', title: 'Pin', pinned: true, groupRef: null, groupTitle: ''},
        {url: 'https://a.example/', title: 'A', pinned: false, groupRef: 'g1', groupTitle: 'Dev'},
        {url: 'https://b.example/', title: 'B', pinned: false, groupRef: 'g1', groupTitle: 'Dev'}
      ]
    }]
  };
  const exported = formatExport(snapshot, {format: 'json'});
  const parsed = parseImportText(exported.text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.sourceFormat, 'json-v1');
  assert.equal(parsed.count, 3);
  assert.equal(parsed.groupCount, 1);
  assert.equal(parsed.records[0].pinned, true);
  assert.equal(parsed.records[0].group, undefined);
  assert.equal(parsed.records[1].group.title, 'Dev');
  assert.equal(parsed.records[1].group.color, 'purple');
  assert.equal(parsed.records[1].group.collapsed, true);
  assert.equal(parsed.records[1].group.key, parsed.records[2].group.key);
});

test('PRO-I03: rejects TABCOPY:: internal packets, unsafe schemes, credentialed URLs and malformed lines', () => {
  const internal = parseImportText('TABCOPY::{"app":"TabCopy","protocol":1,"urls":["https://a.example/"]}');
  assert.equal(internal.ok, false);
  assert.equal(internal.sourceFormat, 'channel-a-blocked');

  const jsUrl = 'javascript' + ':alert(1)';
  const credUrl = 'https://' + 'user:secret' + '@private.example/';
  const mixed = [
    'https://safe.example/',
    jsUrl,
    'data:text/html,<h1>x</h1>',
    'chrome://settings',
    credUrl,
    'not a valid url line'
  ].join('\n');
  const res = parseImportText(mixed);
  assert.equal(res.ok, true);
  assert.equal(res.count, 1);
  assert.equal(res.records[0].url, 'https://safe.example/');
  assert.equal(res.errorCount, 5);
  assert.equal(isImportableUrl(jsUrl).ok, false);
  assert.equal(isImportableUrl(credUrl).ok, false);
});

test('PRO-I04: opt-in deduplication removes duplicate URLs cleanly while preserving order', () => {
  const input = 'https://a.example/\nhttps://b.example/\nhttps://a.example/\n';
  const kept = parseImportText(input, {dedup: false});
  assert.equal(kept.count, 3);
  assert.equal(kept.removedDuplicates, 0);

  const deduped = parseImportText(input, {dedup: true});
  assert.equal(deduped.count, 2);
  assert.equal(deduped.removedDuplicates, 1);
  assert.deepEqual(deduped.records.map(r => r.url), ['https://a.example/', 'https://b.example/']);
});

test('PRO-I05: background import-open requires explicit confirmation and never closes existing tabs', async () => {
  const created = [], removed = [];
  let onMessage;
  globalThis.chrome = {
    storage: {session: {get: async () => ({}), set: async () => {}, remove: async () => {}}},
    runtime: {id: 'mock', getURL: s => 'chrome-extension://mock/' + s, onMessage: {addListener: fn => onMessage = fn}},
    tabs: {
      query: async () => [{id: 1, windowId: 7, index: 0, url: 'https://existing.example/', pinned: false}],
      create: async t => { created.push(t.url); return {id: 100 + created.length, windowId: t.windowId, url: t.url}; },
      remove: async ids => removed.push(...ids)
    },
    action: {setBadgeBackgroundColor: async () => {}, setBadgeText: async () => {}, setTitle: async () => {}},
    commands: {onCommand: {addListener: () => {}}}
  };
  try {
    await import('../Extension/background.js?pro-import=' + Date.now());
    const sender = {id: 'mock', url: 'chrome-extension://mock/popup.html'};
    const send = (operation, options, confirmed = false) => new Promise(resolve =>
      assert.equal(onMessage({target: 'worker', operation, windowId: 7, options, confirmed}, sender, resolve), true)
    );

    const preview = await send('import-preview', {text: 'https://one.example/\nhttps://two.example/'});
    assert.equal(preview.ok, true);
    assert.equal(preview.count, 2);
    assert.deepEqual(created, []);

    const blocked = await send('import-open', {text: 'https://one.example/'}, false);
    assert.equal(blocked.ok, false);
    assert.deepEqual(created, []);

    const opened = await send('import-open', {text: 'https://one.example/\nhttps://two.example/'}, true);
    assert.equal(opened.ok, true);
    assert.deepEqual(created, ['https://one.example/', 'https://two.example/']);
    assert.deepEqual(removed, []);
  } finally {
    delete globalThis.chrome;
  }
});
