import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createClipboard} from '../Extension/clipboard.js';
import {captureOrganization} from '../Extension/organization.js';

const root = new URL('../', import.meta.url);
const ahk = readFileSync(new URL('../AutoHotkey/TabCopy.ahk', import.meta.url), 'utf8');

test('TC06-01: AHK supports Mozilla Firefox and Gecko forks (MozillaWindowClass)', () => {
  assert.ok(ahk.includes('"MozillaWindowClass"'), 'Expected MozillaWindowClass in IsSupportedBrowserWindow');
  for (const proc of ['firefox.exe', 'librewolf.exe', 'zen.exe', 'waterfox.exe']) {
    assert.ok(ahk.includes(`"${proc}"`), `Expected ${proc} in IsSupportedBrowserWindow`);
  }
});

test('TC06-02: clipboard.js falls back cleanly to navigator.clipboard when chrome.offscreen is absent (Firefox)', async () => {
  let stored = '';
  const fakeNavClip = {
    async writeText(val) { stored = val; },
    async readText() { return stored; }
  };
  const clip = createClipboard({directClipboard: fakeNavClip});
  const firefoxApi = {runtime: {}}; // No offscreen API
  const written = await clip('write-verify', 'TABCOPY::{"test":1}', firefoxApi);
  assert.equal(written, 'TABCOPY::{"test":1}');
  const read = await clip('read', undefined, firefoxApi);
  assert.equal(read, 'TABCOPY::{"test":1}');
});

test('TC06-03: Firefox clipboard fallback fails closed with stage=verify if clipboard mutates after write', async () => {
  const fakeNavClip = {
    async writeText() {},
    async readText() { return 'DIFFERENT_VALUE'; }
  };
  const clip = createClipboard({directClipboard: fakeNavClip});
  await assert.rejects(
    () => clip('write-verify', 'EXPECTED', {runtime: {}}),
    err => err.stage === 'verify'
  );
});

test('TC06-04: captureOrganization degrades safely when tabGroups API is unavailable', async () => {
  const apiNoGroups = {};
  const tabs = [
    {url: 'https://mozilla.example/', pinned: true, groupId: -1, windowId: 1},
    {url: 'https://firefox.example/', pinned: false, groupId: 42, windowId: 1}
  ];
  const records = await captureOrganization(apiNoGroups, tabs);
  assert.equal(records.length, 2);
  assert.equal(records[0].pinned, true);
  assert.equal(records[0].group, null);
  assert.equal(records[1].group, null);
});

import {fileURLToPath} from 'node:url';

function runPython(args) {
  const candidates = process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python'];
  let lastErr;
  for (const bin of candidates) {
    try {
      return execFileSync(bin, args, {stdio: 'pipe'});
    } catch (err) {
      if (err?.code === 'ENOENT') { lastErr = err; continue; }
      throw err;
    }
  }
  throw lastErr;
}

test('TC06-05: Tools/Build-Firefox.py generates valid Firefox MV3 manifest without offscreen permission', () => {
  const scriptPath = fileURLToPath(new URL('../Tools/Build-Firefox.py', import.meta.url));
  runPython(['-B', scriptPath]);
  const ffManifestPath = new URL('../dist/firefox/manifest.json', import.meta.url);
  assert.ok(existsSync(ffManifestPath), 'dist/firefox/manifest.json should exist');
  const ffManifest = JSON.parse(readFileSync(ffManifestPath, 'utf8'));
  assert.equal(ffManifest.manifest_version, 3);
  assert.equal(ffManifest.permissions.includes('offscreen'), false);
  assert.equal(ffManifest.permissions.includes('nativeMessaging'), false);
  assert.deepEqual(ffManifest.background.scripts, ['background.js']);
  assert.equal(ffManifest.background.type, 'module');
  assert.equal(ffManifest.background.service_worker, undefined);
  assert.ok(ffManifest.browser_specific_settings?.gecko?.id);
  assert.ok(ffManifest.browser_specific_settings?.gecko?.strict_min_version);
  assert.equal(existsSync(new URL('../dist/firefox/offscreen.html', import.meta.url)), false);
});

test('TC06-06: Firefox popup shortcuts button uses openShortcutSettings/about:addons and instant-cut maps stage=verify', () => {
  const popupSrc = readFileSync(new URL('../Extension/popup.js', import.meta.url), 'utf8');
  assert.ok(popupSrc.includes('moz-extension://'), 'Expected Firefox detection in popup.js');
  assert.ok(popupSrc.includes('openShortcutSettings'), 'Expected Firefox commands.openShortcutSettings() support');
  assert.ok(popupSrc.includes('about:addons'), 'Expected Firefox about:addons fallback');
  const cutSrc = readFileSync(new URL('../Extension/instant-cut.js', import.meta.url), 'utf8');
  assert.ok(cutSrc.includes("e?.stage==='verify'?'clipboard_changed'"), 'Expected stage=verify -> clipboard_changed mapping');
});
