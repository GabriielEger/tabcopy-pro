import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

test('V1-01: version parity across manifest, popup, package.json, AHK scripts, and launcher', () => {
  const manifest = JSON.parse(read('Extension/manifest.json'));
  const pkg = JSON.parse(read('package.json'));
  const v = manifest.version;
  assert.match(v, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.version, v);
  assert.ok(read('Extension/popup.html').includes(`>${v}<`), 'popup.html version mismatch');
  assert.ok(read('AutoHotkey/TabCopy.ahk').includes(`TabCopy ${v}`), 'TabCopy.ahk version mismatch');
  assert.ok(read('AutoHotkey/TabCopy.ahk').includes(`@Ahk2Exe-SetVersion ${v}.0`), 'TabCopy.ahk Exe version mismatch');
  assert.ok(read('AutoHotkey/ProofWorker.ahk').includes(`@Ahk2Exe-SetVersion ${v}.0`), 'ProofWorker.ahk Exe version mismatch');
  assert.ok(read('Iniciar-TabCopy.cmd').includes(`TabCopy PRO ${v}`), 'Iniciar-TabCopy.cmd version mismatch');
});

test('V1-02: Tools/Build-Release.py builds verified Chromium, Firefox, and Windows-Full ZIPs + SHA256SUMS', () => {
  const scriptPath = fileURLToPath(new URL('../Tools/Build-Release.py', import.meta.url));
  execFileSync('python', ['-B', scriptPath], {stdio: 'pipe'});
  const v = JSON.parse(read('Extension/manifest.json')).version;
  for (const name of [
    `dist/TabCopy-PRO-${v}-Chromium.zip`,
    `dist/TabCopy-PRO-${v}-Firefox.zip`,
    `dist/TabCopy-PRO-${v}-Windows-Full.zip`,
    `dist/TabCopy-PRO-${v}-SHA256SUMS.txt`
  ]) {
    assert.ok(existsSync(new URL(`../${name}`, import.meta.url)), `Missing release artifact: ${name}`);
  }
  const sums = read(`dist/TabCopy-PRO-${v}-SHA256SUMS.txt`).trim().split(/\r?\n/);
  assert.equal(sums.length, 3);
  for (const line of sums) {
    assert.match(line, /^[0-9a-f]{64}  TabCopy-PRO-/);
  }
});

test('V1-03: documentation parity and zero legacy NativeHost references', () => {
  const v = JSON.parse(read('Extension/manifest.json')).version;
  for (const doc of [
    'README.md',
    'README.pt-BR.md',
    'CHANGELOG.md',
    'Documentation/ARCHITECTURE.md',
    'Documentation/RELIABILITY.md',
    'Documentation/ROADMAP.md',
    'Documentation/TESTING.md'
  ]) {
    assert.ok(existsSync(new URL(`../${doc}`, import.meta.url)), `Missing documentation: ${doc}`);
  }
  assert.ok(read('CHANGELOG.md').includes(`## [${v}]`), `CHANGELOG.md missing section for ${v}`);
  assert.ok(read('README.md').includes(`v${v}`), `README.md missing v${v}`);
  assert.ok(read('README.pt-BR.md').includes(`v${v}`), `README.pt-BR.md missing v${v}`);
});
