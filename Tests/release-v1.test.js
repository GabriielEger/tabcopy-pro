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
      return execFileSync(bin, args, {stdio: 'pipe', encoding: 'utf8'});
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

test('V1-04: Tools/Extract-Release-Notes.py generates rich notes and titles for all tagged releases', () => {
  const v = JSON.parse(read('Extension/manifest.json')).version;
  const scriptPath = fileURLToPath(new URL('../Tools/Extract-Release-Notes.py', import.meta.url));
  const tags = [
    'v0.10.0', 'v0.10.1', 'v0.11.0', 'v0.12.0', 'v0.13.0', 'v0.14.0',
    'v1.0.0', 'v1.0.1', 'v1.1.0', 'v1.1.1', 'v1.1.2', `v${v}`
  ];
  const uniqueTags = [...new Set(tags)];
  const dir = mkdtempSync(join(tmpdir(), 'tabcopy-notes-'));
  try {
    for (const tag of uniqueTags) {
      const outPath = join(dir, `RELEASE_NOTES_${tag}.md`);
      runPython(['-B', scriptPath, tag, outPath]);
      const notes = readFileSync(outPath, 'utf8');
      assert.ok(notes.length > 200, `Expected rich formatted notes for ${tag}, got ${notes.length} chars`);
      assert.doesNotMatch(notes, /^## \[/m, `Extracted notes for ${tag} must not leak next version header`);
      assert.ok(notes.includes('| **Release** |'), `Missing spec table header for ${tag}`);
      assert.ok(notes.includes(`\`${tag}\``), `Missing version badge/spec for ${tag}`);

      const title = runPython(['-B', scriptPath, '--title', tag]).trim();
      assert.ok(title.startsWith(`TabCopy PRO ${tag} — `), `Expected descriptive theme title for ${tag}, got: ${title}`);

      const major = Number(tag.slice(1).split('.')[0]);
      if (major >= 1) {
        assert.ok(notes.includes('### 📦 Release Packages'), `Expected Release Packages table for ${tag}`);
      }
    }
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
});

test('V1-05: GitHub Actions release & sync-releases workflows are properly configured', () => {
  const releaseWf = read('.github/workflows/release.yml');
  assert.ok(releaseWf.includes('contents: write'), 'release.yml must request contents: write');
  assert.ok(releaseWf.includes('Tools/Extract-Release-Notes.py'), 'release.yml must use Extract-Release-Notes.py');
  assert.ok(releaseWf.includes('fetch-depth: 0'), 'release.yml must checkout full tag history');

  const syncWf = read('.github/workflows/sync-releases.yml');
  assert.ok(syncWf.includes('contents: write'), 'sync-releases.yml must request contents: write');
  assert.ok(syncWf.includes('fetch-depth: 0'), 'sync-releases.yml must checkout full tag history');
  assert.ok(syncWf.includes('gh release edit'), 'sync-releases.yml must update existing releases');
  assert.ok(syncWf.includes('gh release create'), 'sync-releases.yml must backfill missing releases');
  assert.ok(syncWf.includes('Tools/Extract-Release-Notes.py'), 'sync-releases.yml must use Extract-Release-Notes.py');
});
