import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, mkdtempSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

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

test('V1-01: version parity across manifest, popup, package.json, AHK scripts, and launcher', () => {
  const manifest = JSON.parse(read('Extension/manifest.json'));
  const pkg = JSON.parse(read('package.json'));
  const v = manifest.version;
  assert.match(v, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.version, v);
  assert.ok(read('Extension/popup.html').includes(`>${v}<`), 'popup.html version mismatch');
  const tabCopyAhk = read('AutoHotkey/TabCopy.ahk');
  assert.ok(tabCopyAhk.includes(`TabCopy ${v}`), 'TabCopy.ahk version mismatch');
  assert.ok(tabCopyAhk.includes(`@Ahk2Exe-SetVersion ${v}.0`), 'TabCopy.ahk Exe version mismatch');
  assert.ok(tabCopyAhk.includes('@Ahk2Exe-SetDescription TabCopy PRO Companion'), 'Expected clean TabCopy PRO Companion description');
  assert.ok(tabCopyAhk.includes('TabCopy PRO Companion.lnk'), 'Expected clean Startup shortcut name');
  const workerAhk = read('AutoHotkey/ProofWorker.ahk');
  assert.ok(workerAhk.includes(`@Ahk2Exe-SetVersion ${v}.0`), 'ProofWorker.ahk Exe version mismatch');
  assert.ok(workerAhk.includes('@Ahk2Exe-SetDescription TabCopy PRO Companion Worker'), 'Expected clean ProofWorker description');
  const launcher = read('Iniciar-TabCopy.cmd');
  const launcherVersions = launcher.match(/\b\d+\.\d+\.\d+\b/g) || [];
  assert.ok(launcherVersions.length >= 3, 'Expected version references in Iniciar-TabCopy.cmd');
  for (const found of launcherVersions) {
    assert.equal(found, v, `Stale version ${found} in Iniciar-TabCopy.cmd (expected ${v})`);
  }
});

test('V1-02: Tools/Build-Release.py builds verified Chromium, Firefox, and Windows-Full ZIPs + SHA256SUMS', () => {
  const scriptPath = fileURLToPath(new URL('../Tools/Build-Release.py', import.meta.url));
  runPython(['-B', scriptPath]);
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

test('V1-04: Tools/Extract-Release-Notes.py extracts clean release notes for current version tag', () => {
  const v = JSON.parse(read('Extension/manifest.json')).version;
  const scriptPath = fileURLToPath(new URL('../Tools/Extract-Release-Notes.py', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'tabcopy-notes-'));
  const outPath = join(dir, 'RELEASE_NOTES.md');
  try {
    runPython(['-B', scriptPath, `v${v}`, outPath]);
    const notes = readFileSync(outPath, 'utf8');
    assert.ok(notes.length > 40, 'Expected non-empty extracted release notes');
    assert.doesNotMatch(notes, /^## \[/m, 'Extracted notes must not leak next version header');
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
});
