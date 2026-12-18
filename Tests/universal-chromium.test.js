import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {encode, decode} from '../Extension/protocol.js';

const ahk = readFileSync(new URL('../AutoHotkey/TabCopy.ahk', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../Extension/manifest.json', import.meta.url), 'utf8'));

test('TC05-01: AHK supports all major Chromium browsers (Chrome, Edge, Brave, Opera, Vivaldi, Chromium)', () => {
  for (const proc of ['chrome.exe', 'msedge.exe', 'brave.exe', 'opera.exe', 'vivaldi.exe', 'chromium.exe']) {
    assert.ok(ahk.includes(`"${proc}"`), `Expected ${proc} in IsSupportedBrowserWindow`);
  }
  assert.match(ahk, /BrowserHwnd\(\)\s*\{[\s\S]*IsSupportedBrowserWindow\(hwnd\)/);
  assert.match(ahk, /BrowserUnderPointer\(\)\s*\{[\s\S]*IsSupportedBrowserWindow\(root\)/);
});

test('TC05-02: tab-strip candidate prefilter supports both horizontal and vertical/sidebar tab bars', () => {
  assert.match(ahk, /IsTabStripCandidate\(c\)\s*\{[\s\S]*c\.y <= 70 \|\| c\.x <= 260 \|\| c\.x >= c\.w-260/);
});

test('TC05-03: manifest stays universally Chromium MV3 compatible with zero nativeMessaging or browser-locked keys', () => {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.permissions.includes('nativeMessaging'), false);
  assert.deepEqual([...manifest.permissions].sort(), ['clipboardRead', 'clipboardWrite', 'offscreen', 'storage', 'tabGroups', 'tabs']);
});

test('TC05-04: Channel A TABCOPY:: packet is browser-agnostic for cross-browser Chromium copy/paste', () => {
  const tabs = [
    {index: 0, url: 'https://edge.example/', pinned: true},
    {index: 1, url: 'https://brave.example/', pinned: false}
  ];
  const records = [
    {url: 'https://edge.example/', pinned: true, group: null},
    {url: 'https://brave.example/', pinned: false, group: {key: 1, title: 'Cross', color: 'cyan', collapsed: false}}
  ];
  const packet = encode(tabs, records);
  const decoded = decode(packet);
  assert.equal(decoded.length, 2);
  assert.equal(decoded[0].url, 'https://edge.example/');
  assert.equal(decoded[0].pinned, true);
  assert.equal(decoded[1].url, 'https://brave.example/');
  assert.equal(decoded[1].group.title, 'Cross');
  assert.equal(decoded[1].group.color, 'cyan');
});
